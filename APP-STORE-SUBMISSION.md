# App Store submission — AquaRunner 247

App Apple ID **6840409113**. Bundle ID **`com.aquarunner247.pro.ios`** (the App Store one; Play
uses `com.aquarunner247.pro` — see `GOOGLE-PLAY-SUBMISSION.md` for why they differ).

Kept here, beside the Play equivalent, so the listing copy is updated alongside the thing it
describes rather than rewritten from memory at submission time. Review notes — the part that
decides whether this passes — live in `APP-REVIEW-NOTES.md`, not here.

---

## Listing fields

**Name** (30 max): `AquaRunner 247`

**Subtitle** (30 max): `Pool routes, logs, compliance`

**Keywords** (100 max, comma-separated, no spaces — spaces cost characters):

```
spa,technician,chemistry,chlorine,service,maintenance,inspection,dosage,cleaner,scheduling,cpo
```

Deliberately omits `pool`, `routes`, `logs` and `compliance`: Apple already indexes the name and
subtitle, so repeating those words there would waste the budget.

**Promotional text** (170 max — editable any time without a new build, unlike the description):

> Arrivals timestamp themselves while technicians log chemistry, photos and compliance sheets at
> the poolside. Admins watch the day as it happens.

**Description** (4000 max):

> AquaRunner 247 is the field and office app for pool service companies running residential and
> commercial routes.
>
> It is built for the field rather than adapted to it. Arrival at each stop is timestamped
> automatically by GPS, including while the app is in the background on the drive over, so the
> record is made without stopping to tap anything — and a technician out of geofence range can log
> the arrival by hand. Proof-of-service photos are taken with the device camera and checked for
> blur before they are accepted. Work continues when signal drops and syncs when it returns.
>
> FOR TECHNICIANS
> • The day's stops in driving order
> • Water chemistry logging with dosage calculations
> • Proof-of-service photos, with a blur check before they are accepted
> • State-specific commercial compliance log sheets
> • Automatic arrival and departure times, with a manual arrival button
>
> FOR ADMINS AND OFFICE STAFF
> • Route building and technician assignment
> • The day as it unfolds — overdue stops, open issues and out-of-range readings surface while
>   there is still time to act on them
> • Chemical cost reporting across properties
> • Automatic service reports after every visit
> • A customer self-service portal, and a QR-coded public record for each body of water
>
> AquaRunner 247 is for staff of a pool service company with an AquaRunner account. It is not a
> consumer app, and it does not sell subscriptions inside the app.

The last paragraph is load-bearing twice over: it answers Guideline 3.1.1 (no purchase flow in
the app at all) and it sets the expectation that a reviewer needs the supplied demo credentials
rather than being able to sign up. The second paragraph exists for Guideline 4.2 — the native
capability has to be stated before a reviewer decides this is a repackaged website.

---

## URLs

| Field | Value | Note |
| --- | --- | --- |
| Privacy Policy URL | `https://aquarunner247.com/privacy` | Required. Route is `app/privacy/page.tsx` |
| Support URL | `https://aquarunner247.com` | **Gap:** there is no `/support`, `/contact` or `/help` route. The landing page carries a `mailto:hello@aquarunner247.com`, which is defensible, but a dedicated support page is the safer answer |
| Marketing URL | `https://aquarunner247.com` | Optional |
| Account deletion | `https://aquarunner247.com/account-deletion` | Guideline 5.1.1(v). The route exists |

Other live legal routes, if a form asks: `/terms`, `/eula`, `/dpa`, `/licenses`, `/subprocessors`,
`/consumer-terms`.

---

## Other App Store Connect answers

- **Primary category:** Business. **Secondary:** Productivity.
- **Age rating:** 4+ — no objectionable content of any kind.
- **Price:** Free. The app itself is free; the B2B subscription is sold outside it.
- **Screenshots:** iPhone 6.9" (1320 × 2868) only. `TARGETED_DEVICE_FAMILY = 1`, so the app is
  iPhone-only and Apple does not ask for iPad screenshots. None are in the repo — the ones
  referenced in `scripts/seed-app-review-org.ts` were shot for Play and are the wrong dimensions.
  Shoot them at the Desert Oasis demo venues, which are on the route all seven weekdays.
- **Export compliance:** asked after upload, answered in the record rather than in Xcode.
- **Privacy answers:** must match `ios/App/App/PrivacyInfo.xcprivacy` — all linked, none used for
  tracking. Settled 2026-11-26; see the checklist in `APP-REVIEW-NOTES.md`.

Claims checked against the code before being written here: background GPS arrival
(`NSLocationAlwaysAndWhenInUseUsageDescription`, the background-location disclosure), camera-only
photos (`lib/client/native-host.ts` uses `CameraSource.Camera`, never the photo library), and
offline sync (`public/sw.js`, `lib/client/offline-queue.ts`, `lib/client/use-offline-sync.ts`).
