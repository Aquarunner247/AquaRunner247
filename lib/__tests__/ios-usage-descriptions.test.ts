import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";

/**
 * @capacitor/camera refuses to open the camera unless EVERY key in its own
 * CameraPropertyListKeys enum is present in Info.plist -- including the two photo-library
 * keys, which this app does not otherwise need. checkUsageDescriptions() runs before the
 * camera is touched, so a missing key means getPhoto() rejects, iOS never shows a
 * permission prompt, and no row for the app appears under Settings. There is no crash and
 * no console warning on the device: the only symptom is the app's own catch-all error.
 *
 * That shipped in 1.0 (2). NSPhotoLibraryAddUsageDescription was missing, the camera was
 * dead for every tester, and it read as a denied permission rather than as a build defect.
 *
 * Reading the required keys out of the plugin's source rather than restating them here is
 * the point: a plugin upgrade that adds a fourth key fails this test instead of failing on
 * a technician's phone.
 */
const CAMERA_TYPES = "node_modules/@capacitor/camera/ios/Sources/CameraPlugin/CameraTypes.swift";
const INFO_PLIST = "ios/App/App/Info.plist";

describe("iOS usage descriptions", () => {
  it("carries every Info.plist key @capacitor/camera demands before it will open the camera", () => {
    // node_modules is not checked in, so a CI job that skipped install has nothing to read.
    if (!existsSync(CAMERA_TYPES)) return;

    const enumBody = readFileSync(CAMERA_TYPES, "utf8").match(
      /enum CameraPropertyListKeys: String, CaseIterable \{([\s\S]*?)\n\}/,
    )?.[1];
    expect(enumBody, `could not find CameraPropertyListKeys in ${CAMERA_TYPES}`).toBeTruthy();

    const required = [...enumBody!.matchAll(/case \w+ = "([^"]+)"/g)].map((m) => m[1]!);
    // Guards against the regex silently matching an empty enum after an upstream rewrite.
    expect(required.length).toBeGreaterThanOrEqual(3);

    const plist = readFileSync(INFO_PLIST, "utf8");
    for (const key of required) {
      expect(plist, `${INFO_PLIST} is missing <key>${key}</key>`).toContain(`<key>${key}</key>`);
    }
  });

  it("gives every usage description a purpose string with an actual reason in it", () => {
    // Apple rejects a bare or templated purpose string under 5.1.1, and these four are each
    // explaining something non-obvious -- background location, or a photo-library key the app
    // only carries because the camera component links the framework.
    const plist = readFileSync(INFO_PLIST, "utf8");
    const pairs = [...plist.matchAll(/<key>(NS\w*UsageDescription)<\/key>\s*<string>([^<]*)<\/string>/g)];
    expect(pairs.length).toBeGreaterThanOrEqual(4);
    for (const [, key, value] of pairs) {
      expect(value!.length, `${key} is too short to be a real explanation`).toBeGreaterThan(60);
    }
  });
});
