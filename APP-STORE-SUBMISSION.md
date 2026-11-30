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

**Promotional text** (170 max — this one is 166). Editable at any time without submitting a new
version, which is why it carries the benefit line rather than anything evergreen:

> A QR code for each body of water, state compliance logs built in, and auto arrival timestamps
> logged by geofence so you know when and how long your tech was at a stop

Written by the operator, and kept over the drafted alternative because it ends on what an owner
is buying -- time-at-stop -- rather than on the mechanism. The duration claim is accurate:
geofenced departure is recorded as well as arrival, worked out on the device and stored as a time
only, which is what `NSLocationAlwaysAndWhenInUseUsageDescription` already tells the user.

**Description** (4000 max — this one is 3817):

> AquaRunner 247 is the field and office app for pool service companies running residential and commercial routes — backyard pools, apartment and HOA properties, splash pads and fountains, from one account.
>
> It is built for the field rather than adapted to it. Arrival at each stop is recorded by geofence with the phone in a pocket and the screen off, including while the app is in the background on the drive over, so the visit is logged without anyone having to remember to tap anything — and a technician outside the geofence can log the arrival by hand. Photos taken in the app are timestamped and geotagged, and a blur check flags a soft photo before the technician drives away. Pump rooms and gated properties lose signal constantly, so readings, doses and photos queue on the device and sync themselves when a connection returns.
>
> IN THE FIELD
> • The day's stops in driving order, reorderable in one tap using real driving times on real roads
> • Geofenced arrival and departure times, with a manual arrival button
> • Water chemistry readings logged against the specific body of water
> • Proof-of-service photos, timestamped, geotagged and blur-checked
> • Safety data sheets for every chemical used on a property, one tap away at the pool
> • Works through dead zones and catches up when signal returns
>
> CHEMISTRY AND DOSING
> • Dose calculations from the products you actually carry, logged in the right units automatically, so what is recorded matches what was poured
> • A pool already above its own ceiling is never told to add more — the reading is logged and the recommendation stops
> • The reading, the calculated dose and the proof of service kept together instead of in three places
>
> COMPLIANCE AND RECORDS
> • State-specific commercial compliance checklists built into the visit rather than bolted on afterwards
> • Every pool, spa, splash pad and fountain has its own complete, searchable, downloadable record, with the time each reading was taken
> • A QR code for every body of water opens the current chemical log and inspection history for an inspector or a property manager — printable and laminate-ready
> • Inspections tracked per body of water, with the inspector's contact details, the last inspection date and the report itself
> • Equipment makes, models and serial numbers filed into the right record, alongside pumps, filters, drain covers and service dates
>
> FOR THE OFFICE
> • Build routes and assign stops; run a backyard route, a commercial route or a hybrid day
> • Skipped, open and completed work visible without waiting for a paper sheet to come back at five
> • Overdue stops, open issues and out-of-range readings surface while there is still time to act on them
> • A checklist that starts as a real technician checklist, and can be edited, reordered, or switched off for one customer without changing what everyone else sees
> • Tasks with due dates and reminders, gathered into one morning email
> • Per-technician and per-pool pay rates, totalling up as visits are logged
> • Chemical cost reporting across properties
>
> FOR CUSTOMERS AND INSPECTORS
> • A service report goes out after every visit — arrival and completion time, readings, chemicals dosed, checklist and photos — without the office rebuilding the story by hand
> • A customer portal for readings, doses, photos and the full history for a property, without a phone call to the office
> • A maintenance login for a customer's own CPO that only logs, and never overwrites your technician's readings
> • Your logo, your colours and your welcome email, on the portal and on every email that reaches a customer
>
> AquaRunner 247 is for staff of a pool service company with an AquaRunner account. Accounts are created by that company's administrator rather than by signing up in the app. It is not a consumer app, and it does not sell subscriptions inside the app.

The last paragraph is load-bearing twice over: it answers Guideline 3.1.1 (no purchase flow in
the app at all) and it sets the expectation that a reviewer needs the supplied demo credentials
rather than being able to sign up. The second paragraph exists for Guideline 4.2 — the native
capability (background geofenced arrival, the camera, offline queueing) has to be stated before a
reviewer decides this is a repackaged website, which is why it sits above the feature lists
rather than inside them.

Every bullet is drawn from `app/features/page.tsx`, so the listing cannot promise something the
marketing site does not. Two things were deliberately left out: the AI phone agent, because it is
an office/telephony feature a reviewer cannot exercise in the app and unverifiable metadata is a
2.3.1 risk, and anything about pricing or plans, which would undercut the no-purchase claim.

---

## URLs

| Field | Value | Note |
| --- | --- | --- |
| Privacy Policy URL | `https://aquarunner247.com/privacy` | Required. Route is `app/privacy/page.tsx` |
| Support URL | `https://aquarunner247.com/support` | The gap is closed: `app/support/page.tsx` landed in bb9d6e5 with contact routes, what to include in a request, and links to account deletion and the legal documents |
| Marketing URL | `https://aquarunner247.com/features` | Optional. Shows a reviewer the product is real, which helps the 4.2 case |
| Account deletion | `https://aquarunner247.com/account-deletion` | Guideline 5.1.1(v). The route exists |

App Store Connect rejects a bare path or a scheme-less host in these fields -- `/features` and
`aquarunner247.com/features` are both refused. Paste the absolute `https://` URL.

Other live legal routes, if a form asks: `/terms`, `/eula`, `/dpa`, `/licenses`, `/subprocessors`,
`/consumer-terms`.

---

## Other App Store Connect answers

- **Primary category:** Business. **Secondary:** Productivity.
- **Age rating:** 4+ — no objectionable content of any kind.
- **Price:** Free. The app itself is free; the B2B subscription is sold outside it.
- **Screenshots:** shot in the app and committed. `store/app-store/iphone-6.9/` (1320 × 2868) and
  `store/app-store/iphone-6.3/` (1206 × 2622, the same five downscaled for the 6.1"/6.3" slot).
  `TARGETED_DEVICE_FAMILY = 1`, so the app is iPhone-only and Apple does not ask for iPad
  screenshots. In App Store Connect the Asset Library only lists files matching the slot you are
  on, so a set uploaded at the other size looks missing when it is not.
- **Export compliance:** asked after upload, answered in the record rather than in Xcode.
- **Privacy answers:** must match `ios/App/App/PrivacyInfo.xcprivacy` — all linked, none used for
  tracking. Settled 2026-11-26; see the checklist in `APP-REVIEW-NOTES.md`.

Claims checked against the code before being written here: background GPS arrival
(`NSLocationAlwaysAndWhenInUseUsageDescription`, the background-location disclosure), camera-only
photos (`lib/client/native-host.ts` uses `CameraSource.Camera`, never the photo library), and
offline sync (`public/sw.js`, `lib/client/offline-queue.ts`, `lib/client/use-offline-sync.ts`).
