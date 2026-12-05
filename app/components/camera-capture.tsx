"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { isNativeApp, takeNativePhoto } from "@/lib/client/native-host";

type Props = {
  onCapture: (file: File) => void | Promise<void>;
  disabled?: boolean;
  /**
   * What this photo will be filed against -- a body of water's name. Named on the button AND
   * inside the camera overlay, because once the viewfinder is open the surrounding page is
   * hidden and there is otherwise nothing on screen saying which visit the shot belongs to.
   *
   * This exists because of a real misfile: on the combined multi-body capture screen every card
   * had an identical unlabelled "Take photo", so a technician shot the pool AND the spa through
   * the pool's button. Both landed on the pool's visit, the spa's visit still demanded a photo,
   * and the pool's compliance log ended up holding a picture of the spa. Left undefined on
   * single-visit forms, where the page itself is already unambiguous.
   */
  subject?: string | null;
};

/** Below this Laplacian-variance score (computed on a downscaled grayscale copy of the
 * capture) a photo is flagged as likely blurry. A heuristic, not a hard rule -- scene
 * content affects the score too (e.g. a plain pool deck has fewer edges than a busy
 * equipment pad), so this only ever warns, never blocks; "Use anyway" is always one tap
 * away. Worth revisiting after real-world use if it's flagging too many good photos. */
const BLUR_VARIANCE_THRESHOLD = 40;
const ANALYSIS_WIDTH = 200;

/** Laplacian-variance sharpness score of a captured frame: downscales to a small analysis
 * canvas (blur detection doesn't need full resolution, and this keeps the convolution
 * trivially fast), converts to grayscale, convolves with a 3x3 edge-detection kernel, and
 * returns the variance of the result -- a photo with few/soft edges (blurry) scores low,
 * one with lots of crisp edges (sharp) scores high. Returns null if analysis fails for any
 * reason (e.g. canvas API unavailable) so callers can just skip the blur check entirely
 * rather than block a real capture on a heuristic that couldn't run.
 */
function computeBlurScore(source: HTMLCanvasElement): number | null {
  try {
    const scale = ANALYSIS_WIDTH / source.width;
    const height = Math.max(1, Math.round(source.height * scale));
    const small = document.createElement("canvas");
    small.width = ANALYSIS_WIDTH;
    small.height = height;
    const ctx = small.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(source, 0, 0, ANALYSIS_WIDTH, height);
    const { data } = ctx.getImageData(0, 0, ANALYSIS_WIDTH, height);

    const width = ANALYSIS_WIDTH;
    const gray = new Float32Array(width * height);
    for (let i = 0; i < width * height; i++) {
      gray[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    }

    let sum = 0;
    let sumSq = 0;
    let count = 0;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const lap = 4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - width] - gray[idx + width];
        sum += lap;
        sumSq += lap * lap;
        count++;
      }
    }
    if (count === 0) return null;
    const mean = sum / count;
    return sumSq / count - mean * mean;
  } catch {
    return null;
  }
}

/**
 * A real getUserMedia video stream, deliberately NOT an
 * `<input type="file" accept="image/*" capture="environment">` picker. `capture` is only
 * an advisory hint per the HTML Media Capture spec -- plenty of browsers/OS combinations
 * still show a "choose from library"/"Files" option alongside "Camera" in the picker it
 * opens, and some (most desktop browsers) ignore it entirely and show a plain file
 * picker. That's a real gap for a compliance photo log that must only ever contain a
 * live-taken photo. A getUserMedia stream has no file picker in the loop at all, so
 * there's structurally no way to select an existing image -- the only output is a frame
 * captured from the live video feed.
 *
 * Requires a secure context (HTTPS, or localhost in dev) -- same requirement production
 * already meets on Vercel.
 *
 * Inside a native app shell (isNativeApp()), this bypasses getUserMedia entirely and asks
 * lib/client/native-host.ts for an OS camera capture instead -- that opens the platform's
 * own camera UI directly, with no "choose from library" option ever presented, the same
 * no-gallery guarantee as above but backed by the platform rather than a web API, and
 * without saving to the user's personal camera roll. The returned image is fed through the same
 * blur-check/review/retake UI as the web path (see loadImageIntoCanvas) rather than being
 * submitted straight through, so the experience is identical either way.
 */
/** Chrome/Android exposes optical-ish zoom on a getUserMedia track as a non-standard
 * `zoom` capability -- not in lib.dom's MediaTrackCapabilities/MediaTrackConstraintSet
 * types, hence the casts everywhere this is touched. Safari/iOS reports no `zoom`
 * capability at all (there's no web API for it there), so this feature is naturally
 * absent rather than broken on those devices -- see setupZoom's null fallback. */
type ZoomCapability = { min: number; max: number; step: number };
type ZoomState = ZoomCapability & { value: number };

export function CameraCapture({ onCapture, disabled, subject }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [preview, setPreview] = useState<{ dataUrl: string; isLikelyBlurry: boolean } | null>(null);
  const [zoom, setZoom] = useState<ZoomState | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // A ref, not only state: two taps 200ms apart both run before React re-renders, so a disabled
  // button alone let one photo upload twice (seen in production on Android, 2026-12-04).
  const confirmingRef = useRef(false);
  const [confirming, setConfirming] = useState(false);

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setZoom(null);
  }

  /** Reads the live track's zoom range (if the browser/camera combo exposes one) right
   * after the stream starts, so the slider only ever appears when it'll actually do
   * something -- no point showing a zoom control that silently no-ops. */
  function setupZoom(stream: MediaStream) {
    const track = stream.getVideoTracks()[0];
    const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & { zoom?: ZoomCapability }) | undefined;
    const zoomCap = capabilities?.zoom;
    if (!track || !zoomCap || zoomCap.max <= zoomCap.min) {
      setZoom(null);
      return;
    }
    const settings = track.getSettings?.() as (MediaTrackSettings & { zoom?: number }) | undefined;
    setZoom({ ...zoomCap, value: settings?.zoom ?? zoomCap.min });
  }

  function applyZoom(value: number) {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    // Best-effort -- if the browser rejects the constraint mid-stream for some reason,
    // leaving the slider at the requested value (rather than snapping back) is less
    // jarring, and the next drag will just try again.
    track.applyConstraints({ advanced: [{ zoom: value } as unknown as MediaTrackConstraintSet] }).catch(() => {});
    setZoom((z) => (z ? { ...z, value } : z));
  }

  /** Draws a fully-loaded image (the native camera's output) onto canvasRef and runs it
   * through the same blur check / review-screen path as a live getUserMedia frame, so
   * confirmPhoto's canvas.toBlob at the end works identically regardless of which capture
   * path produced the pixels. */
  function loadImageIntoCanvas(dataUrl: string): Promise<void> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
          resolve();
          return;
        }
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d")?.drawImage(img, 0, 0);
        const blurScore = computeBlurScore(canvas);
        setPreview({ dataUrl: canvas.toDataURL("image/jpeg", 0.9), isLikelyBlurry: blurScore != null && blurScore < BLUR_VARIANCE_THRESHOLD });
        resolve();
      };
      img.onerror = () => resolve();
      img.src = dataUrl;
    });
  }

  /** Each call launches the OS camera UI fresh -- unlike getUserMedia there's no
   * persistent stream to leave running behind the scenes, so "Retake" just calls this
   * again rather than reusing anything. */
  async function captureNative() {
    try {
      // Null means the technician backed out of the OS camera UI -- a normal exit, not an
      // error state, so the sheet closes silently rather than accusing them of denying
      // permission. Telling those two apart is native-host.ts's job now.
      const dataUrl = await takeNativePhoto({ quality: 90 });
      if (!dataUrl) {
        closeCamera();
        return;
      }
      await loadImageIntoCanvas(dataUrl);
    } catch {
      setError("Camera access was denied or is unavailable. Enable camera permission for this app and try again.");
    }
  }

  async function openCamera() {
    setError(null);
    setPreview(null);
    setOpen(true);

    if (isNativeApp()) {
      await captureNative();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access isn't available in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setupZoom(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError("Camera access was denied or is unavailable. Enable camera permission for this site and try again.");
    }
  }

  function closeCamera() {
    stopStream();
    setOpen(false);
    setError(null);
    setPreview(null);
  }

  /** Draws the current frame and shows a review step (with a blur warning if it looks
   * soft) instead of submitting immediately -- the stream stays alive so "Retake" is
   * instant, no re-requesting camera permission. */
  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current || video.videoWidth === 0) return;
    setCapturing(true);
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blurScore = computeBlurScore(canvas);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturing(false);
    setPreview({ dataUrl, isLikelyBlurry: blurScore != null && blurScore < BLUR_VARIANCE_THRESHOLD });
  }

  function retake() {
    setPreview(null);
    // No live stream to fall back to on native -- get a fresh frame the same way the
    // initial capture did.
    if (isNativeApp()) {
      void captureNative();
    }
  }

  async function confirmPhoto() {
    const canvas = canvasRef.current;
    if (!canvas || confirmingRef.current) return;
    confirmingRef.current = true;
    setConfirming(true);
    try {
      // toBlob on a full-resolution frame takes long enough for a second tap to land.
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
      if (!blob) return;
      const file = new File([blob], `photo-${Date.now()}.jpg`, { type: "image/jpeg" });
      stopStream();
      setOpen(false);
      setPreview(null);
      await onCapture(file);
    } finally {
      confirmingRef.current = false;
      setConfirming(false);
    }
  }

  // Release the camera if the component unmounts mid-capture (e.g. navigating away).
  useEffect(() => stopStream, []);

  return (
    <>
      <button type="button" onClick={() => void openCamera()} disabled={disabled} className="app-btn-primary-sm mt-3">
        {subject ? `Take photo of ${subject}` : "Take photo"}
      </button>

      {open
        ? createPortal(
            // Portaled to document.body rather than rendered in place -- several ancestor
            // cards in this app use .app-card's backdrop-blur-sm, and CSS backdrop-filter
            // establishes a new containing block for `position: fixed` descendants per
            // spec. A fixed dialog left in-tree under one of those cards ends up pinned to
            // that CARD's box instead of the viewport (confirmed while building this --
            // the overlay rendered as a small inline block instead of covering the
            // screen). Portaling to <body> sidesteps the issue regardless of where this
            // component is ever mounted, rather than relying on no ancestor ever using a
            // blur/filter/transform.
            <div className="fixed inset-0 z-50 flex flex-col bg-brand-ink" role="dialog" aria-modal="true" aria-label="Camera">
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{preview ? "Review photo" : "Take photo"}</p>
                  {/* The subject stays visible through both the viewfinder and the review step --
                      the review step especially, since that's the last chance to notice the photo
                      is about to be filed against the wrong body of water. */}
                  {subject ? <p className="truncate text-xs text-brand-accent">{subject}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={closeCamera}
                  className="rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20"
                >
                  Cancel
                </button>
              </div>

              <div className="relative min-h-0 flex-1 overflow-hidden">
                {error ? (
                  <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white">{error}</div>
                ) : preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview.dataUrl} alt="Captured preview" className="h-full w-full object-cover" />
                ) : isNativeApp() ? (
                  // The native camera is a separate OS-level screen presented on top of
                  // this WebView -- there's nothing of ours to show underneath it while
                  // it's open, just a placeholder for the brief moment before/after.
                  <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white">Opening camera…</div>
                ) : (
                  <video ref={videoRef} playsInline autoPlay muted className="h-full w-full object-cover" />
                )}
                {/* Only rendered when the live track itself reports a usable zoom range
                    (see setupZoom) -- absent on iOS/Safari and plenty of Android cameras
                    too, so this has to stay conditional rather than always-on. Not shown
                    during review (no live track to adjust) or on native, where the OS's
                    own camera screen already has its own zoom control. */}
                {zoom && !preview ? (
                  <div className="absolute inset-x-6 bottom-4 flex items-center gap-2 rounded-full bg-black/40 px-4 py-2 backdrop-blur-sm">
                    <span className="text-xs font-medium text-white">−</span>
                    <input
                      type="range"
                      aria-label="Zoom"
                      min={zoom.min}
                      max={zoom.max}
                      step={zoom.step || 0.1}
                      value={zoom.value}
                      onChange={(e) => applyZoom(Number(e.target.value))}
                      className="h-1.5 flex-1 accent-white"
                    />
                    <span className="text-sm font-medium text-white">+</span>
                  </div>
                ) : null}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {preview?.isLikelyBlurry ? (
                <div className="mx-4 mb-3 rounded-lg border border-brand-warn/40 bg-brand-warnFill px-3 py-2 text-center text-sm font-medium text-brand-warn">
                  This looks blurry — retake for a clearer shot?
                </div>
              ) : null}

              <div className="flex items-center justify-center gap-4 px-4 py-6">
                {preview ? (
                  <>
                    <button type="button" onClick={retake} disabled={confirming} className="app-btn-secondary-sm">
                      Retake
                    </button>
                    <button type="button" onClick={() => void confirmPhoto()} disabled={confirming} className="app-btn-primary-sm">
                      {preview.isLikelyBlurry ? "Use anyway" : "Use photo"}
                    </button>
                  </>
                ) : isNativeApp() ? null : (
                  <button
                    type="button"
                    onClick={capture}
                    disabled={!!error || capturing}
                    aria-label="Capture photo"
                    className="h-16 w-16 shrink-0 rounded-full border-4 border-white bg-white/20 transition active:bg-white/40 disabled:opacity-50"
                  />
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
