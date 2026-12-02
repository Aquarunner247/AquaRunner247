# App Review notes

What to paste into **App Store Connect → App Review Information → Notes**, and the Google Play
equivalent. Kept in the repo so it can be updated alongside the thing it describes, rather than
being rewritten from memory at submission time.

Three things decide whether this app passes review, and the notes exist to answer all three
before a reviewer has to ask:

1. **Guideline 4.2 (minimum functionality).** The iOS app is a Capacitor shell that loads
   `https://aquarunner247.com` (`capacitor.config.ts`, `server.url`). That is the shape reviewers
   reject as a repackaged website, so the native capability has to be stated up front and be
   immediately reachable.
2. **A reviewer cannot trigger the headline feature.** GPS auto-arrival fires inside a geofence
   at a pool in Las Vegas. Someone testing in Cupertino will never cross one. Without being told
   about the manual **"I've arrived"** button they will conclude the feature does not work.
3. **Guideline 3.1.1 (in-app purchase).** There is no purchase flow in the app at all right now,
   which is the simplest possible answer — but only if it is said plainly.

Put the demo credentials in App Store Connect's **Sign-In Information** fields rather than in the
notes -- they have their own fields, and keeping them out is part of how the notes fit the size
limit. Re-seed production before every submission so the demo data has a current week in it; the
checklist below says how, and it is not `npm run db:seed-app-review-org`, which seeds locally.

**Also check the agreements on the demo organization before submitting.** The gate in
`app/dashboard/layout.tsx` and `app/cpo/(app)/layout.tsx` is on the ORGANIZATION, not on the
user: `needsTermsAcceptance()` in `lib/terms-acceptance.ts` compares the organization's
`termsAcceptedVersion` against `TERMS_VERSION` and holds everyone in that organization at
`/accept-terms` until the two match. A reviewer meeting an unexplained wall on step 1 is how a
pass becomes a rejection for a reason unrelated to the app.

The seeder never writes `termsAcceptedAt` or `termsAcceptedVersion` -- it does not invent a
consent -- so a demo organization built from scratch starts null and WILL be held. Once an
admin has accepted, re-running the seeder does not undo it: the organization upsert does not
mention those fields, so an existing acceptance survives a reseed untouched. `demo-appreview-org`
accepted on 2026-11-10, which is the current `TERMS_VERSION`, so it is clear as things stand.
The wall returns only when `TERMS_VERSION` is bumped or the organization is rebuilt. Verify it
rather than assuming in either direction -- the checklist below says how.

---

## Apple asked for more information, 2026-11-28

The first submission came back as **Guideline 2.1, Information Needed** rather than a rejection
of the app. Nothing in the binary was faulted. Apple asked for six things in the Notes field plus
a screen recording, and listed 2.1 (bugs), 2.1 (demo account), 2.3.3 (screenshots), 3.1.1 (IAP)
and **3.2 (other business models)** under "Prevent Common Issues".

Two things follow from that, and both are now handled below:

- **3.2 is the one to take seriously.** It says an app "intended to be used by specific
  businesses, organizations or employees" belongs in custom distribution, not the App Store. The
  old wording here -- "It is sold to businesses; the people using it are employees of those
  businesses" -- reads exactly like that. The distinction that answers it is that AquaRunner is
  off-the-shelf: any licensed US pool-service business can buy it and onboard its own staff, so
  its users are employees of our *customers*, which is true of every field-service app on the
  Store. The notes now say so.
- **The Notes field holds 4000 BYTES**, not characters, and the block that used to live here was
  4947. It would have been cut off mid-sentence. Apple's own guidance is to attach the overflow as
  a file and reference it from the notes, so the long answers now live in a PDF.

## What to paste where

| Where in App Store Connect | What goes in it |
| --- | --- |
| App Review Information → **Notes** | The block below, verbatim. Currently 3987 of 4000 bytes |
| App Review Information → **Attachment** | `App-Review-Information.pdf`, plus the screen recording |
| App Review Information → **Sign-In Information** | `appreview@aquarunner247.com` and the password the seeder last wrote. The other four logins are named in the notes, and all five share that one password |
| App Information → **License Agreement** | The custom EULA from `https://aquarunner247.com/eula`. Left blank, Apple's standard EULA applies and the Apple-required terms in §10 are lost |
| Everything else | `APP-STORE-SUBMISSION.md`, which records every field as actually entered |

### The Notes field, verbatim

Paste exactly this. If you edit it, re-measure before pasting -- `wc -c` is the honest check, and
because the limit is in bytes a curly quote or an accent costs more than one:

```text
The attached PDF answers all six items below in full and gives our 4.2, 3.1.1 and 3.2 position.

ACCOUNTS. All roles share the password in Sign-In Information. Administrator appreview@aquarunner247.com (start here); office appreview-office@aquarunner247.com; technician appreview-tech@aquarunner247.com (also -tech2@, -tech3@). The demo organization holds sample properties, a staffed route and service history, and no real customer data.

1. RECORDING: attached, captured on a physical iPhone. It begins at launch and covers the technician workflow plus the deletion screen. No registration flow exists: accounts are provisioned by us and signup is disabled in production. Deletion is shown to its confirmation dialog, not completed; confirming would delete the organization you review with. No content is shared, published or discoverable between customers, so nothing needs reporting or blocking. No paid content: nothing in the app is purchasable.

2. PURPOSE: a field-service and compliance tool for US commercial pool-maintenance companies, used by their technicians, office staff and owners. Not a consumer app. These companies must log water chemistry and safety inspections for every body of water and produce those logs for health inspectors. The app captures readings and photo proof poolside, timestamps arrival and departure by GPS, and produces an inspector-ready record per body of water.

3. SETUP AND ACCESS: none needed; sign in and begin. IMPORTANT - the headline feature cannot trigger at your location. Arrival is normally detected by GPS geofence as a technician drives to a pool in Las Vegas, which cannot happen during review, so every screen also offers a manual control:
a) Open Schedule in the bottom navigation; the route has stops today.
b) Tap any stop.
c) Tap "I've arrived" - the manual equivalent of the geofence trigger. Works anywhere.
d) Enter readings, tick checklist items, tap the camera control for a proof-of-service photo.
e) Complete the stop; a service summary is generated for the property contact.

The photo library permissions exist only because Apple's camera component links the Photos framework; the app opens the camera and never browses, imports from or saves to the library.

Account deletion (5.1.1(v)): an admin deletes the organization at Settings > Billing by typing the business name; a portal user deletes their login at "Your account". Both immediate.

4. EXTERNAL SERVICES, full list at https://aquarunner247.com/subprocessors: Supabase (US) authentication, database and file storage; Vercel (US) hosting and cookieless analytics; Stripe (US) billing, on our website only; Resend (US) email; Sentry (US) error monitoring; OpenAI via Vercel AI Gateway (US), the only AI present, used solely to extract structured data from an uploaded inspection report and a call transcript; Twilio (US) and Google Dialogflow (US) for the optional after-hours phone agent; Nominatim (Europe) geocoding; Project OSRM (Europe) route calculation; OpenStreetMap tiles; Esri ArcGIS imagery.

5. REGIONS: features are identical in every region; nothing is gated or altered by country or locale; English only. Reference content varies by US state because the law does: chemistry ranges and inspection requirements come from each state's published health code, so a Nevada property, as in this demo, is held to Nevada's numbers. Sold only in the US because the encoded rules are US state health codes, though not geo-restricted.

6. REGULATION AND THIRD-PARTY MATERIAL: we are not a regulated provider and need no authorization. This is record-keeping software: we do not inspect pools, certify operators, issue permits or make regulatory determinations. The requirements the app encodes come from each state's publicly published health code - public law, not licensed material. We claim no accreditation or affiliation with any health department or industry body, and redistribute no protected material. AquaRunner247 LLC is the developer and operator.
```

### The attachment

`App-Review-Information.pdf` is built by `scripts/build-app-review-pdf.py`, which is the source of
truth for the long-form answers -- edit the script and rebuild, rather than editing the PDF or
restating it here. It needs `reportlab`, which is not a project dependency:

```bash
python3 -m venv /tmp/arpdf && /tmp/arpdf/bin/pip install reportlab
/tmp/arpdf/bin/python scripts/build-app-review-pdf.py
```

It holds what does not fit in 4000 bytes: the full Guideline 4.2 native-capability argument, the
3.1.1 and 3.2 position, both account-deletion paths, the complete subprocessor list, and the
regional and regulatory answers.

### The screen recording

Apple wants it captured on a **physical device**, beginning at app launch, and covering
registration, login, deletion, any user-generated content and any paid content. In this app:

- There is no registration flow and no paid content, which the notes say explicitly.
- **Do not confirm the account deletion.** Open Settings → Billing, show the
  confirm-by-typing-the-business-name dialog, and cancel. Confirming it deletes the demo
  organization mid-review. The notes tell Apple that is what the recording shows and why.
- Build 1.0 (2) is already uploaded, so TestFlight internal testing is the way onto a real device
  without registering one.

## Checklist before hitting submit

- [ ] Paste the demo password into App Store Connect directly — it is deliberately not in
      this repo, so it has to come from the password manager at submission time
- [ ] Re-run the demo seeder against production so the history is current and today reads like a
      real working week. The properties marked `semiweekly-including-today` have their route days
      resolved relative to the day you seed (`resolveWeekdays`), so a stale seed drifts them.
      It is NOT what keeps the day from being empty: Desert Oasis Managed Properties sits on all
      SEVEN weekdays precisely so no day ever is. An empty day makes `isDayFullyDone()` an
      `.every()` over no stops, so it reports the day finished, the location watcher never starts
      and the background-location disclosure never appears -- the worst thing that can happen in
      review, and it already cost a re-shoot of the Play permissions video on 2026-10-29. Never
      drop the seven-day coverage on the grounds that the seeder gets re-run anyway
- [ ] Run that seeder with an env file that points at PRODUCTION. `npm run db:seed-app-review-org`
      cannot: it hardcodes `--env-file=.env`, and `.env` holds a localhost `DATABASE_URL`, so it
      reports `Database: 127.0.0.1:5432/postgres` and would seed a laptop. Write a temporary
      `.env.production` (`.gitignore` covers `.env*`) carrying `DATABASE_URL` (the session pooler
      on :5432 -- not the IPv6-only `db.*` host, not the :6543 transaction pooler),
      `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`, and
      `DEMO_ADMIN_PASSWORD`; run
      `node --env-file=.env.production node_modules/.bin/tsx scripts/seed-app-review-org.ts --apply`,
      then delete the file. It takes about five minutes and looks hung while it works
- [ ] Sign in as the demo account on a device and walk the six steps above — if any of them has
      drifted, the notes are worse than useless
- [ ] Confirm the demo ORGANIZATION's terms acceptance is current, rather than assuming it
      either way. It is clear while `termsAcceptedVersion` equals `TERMS_VERSION`
      (`lib/terms-acceptance.ts`). Re-seeding does NOT reset it; a `TERMS_VERSION` bump or a
      rebuilt organization does. Check it without signing in:
      `select "termsAcceptedAt", "termsAcceptedVersion" from "Organization" where id = 'demo-appreview-org';`
      If it does not match, sign in as the demo ADMIN and tap **"I agree and accept"** -- it is
      AquaRunner247's own organization, so that is a real acceptance rather than one invented on
      somebody else's behalf
- [ ] Run `npx cap sync ios` on the BUILD MACHINE and read the generated
      `ios/App/App/capacitor.config.json` before archiving. Xcode does not run it, the file is
      gitignored, and whatever is sitting on that Mac is what ships. Check all seven entries in
      `packageClassList`, `appendUserAgent: "AquaRunner247App"`, `appName: "AquaRunner 247"` and
      `server.url`. A missing plugin class is silent -- the JS call just rejects
- [ ] `npx vitest run lib/__tests__/ios-usage-descriptions.test.ts`. @capacitor/camera checks
      EVERY key in its `CameraPropertyListKeys` enum before it will open the camera, including
      the two photo-library keys this app otherwise has no use for, and a missing one makes
      `getPhoto()` reject with no iOS prompt and no row under Settings. That is what killed the
      camera in 1.0 (2): `NSPhotoLibraryAddUsageDescription` was absent, and it read as a denied
      permission rather than as a build defect
- [ ] Confirm `PrivacyInfo.xcprivacy` is in Build Phases → Copy Bundle Resources
- [ ] Bundle identifiers differ by store, deliberately: **`com.aquarunner247.pro.ios`** on the
      App Store, `com.aquarunner247.pro` on Play. On 2026-11-27 `com.aquarunner247.pro` turned
      out to be registered to the free personal team (`GW2QBR9HL2`) of the same Apple ID that
      administers the LLC team, most likely by automatic signing with that team selected. A
      release was requested from Apple Developer Support, but the listing could not wait for it.
      Each ID is permanent on its store once seen, so neither changes now. Keep the Xcode
      target's Team on AquaRunner247 LLC so the personal team never claims another one
- [ ] App Store Connect privacy answers match `ios/App/App/PrivacyInfo.xcprivacy` — all linked,
      none used for tracking. **The 2026-11-11 gap is closed, rechecked 2026-11-26:** the Google
      Analytics 4 tag it referred to is no longer loaded anywhere (nothing in `app/` or `lib/`
      references gtag, googletagmanager or a measurement id), and the only client analytics left
      are `@vercel/analytics` and `@vercel/speed-insights` in the root layout, which the manifest
      covers as `ProductInteraction` and `PerformanceData`. Nothing to settle before submitting
- [ ] Google Play Data Safety form — answer it from the table in `GOOGLE-PLAY-SUBMISSION.md`,
      **not** by mirroring the iOS types. The two are supposed to differ in one direction (Play
      asks about sharing, and an address collected in the app reaches Nominatim, which is not a
      service provider) and to agree everywhere else

## iOS build settings, settled 2026-11-26

Four things in the Xcode project were wrong or missing for a first submission and are now fixed
in the repo. Listed here because each one is invisible until a build is already uploaded.

- **Run `npx cap sync ios` before you archive.** This is the one that would have shipped a
  rejection. `ios/App/App/capacitor.config.json` is what the binary actually loads;
  `capacitor.config.ts` is only the source a human edits, and it is `cap copy` that renders one
  into the other. The generated file is gitignored, so a clean checkout has none and makes a
  correct one — but **archiving in Xcode does not run `cap copy`**, so whatever stale copy is
  sitting on the build machine is what ships. On this machine, on 2026-11-26, that copy predated
  `appendUserAgent` entirely: a build from it would not have identified itself to the server,
  `isNativeShellUserAgent()` would have returned false, and `/portal/subscribe` would have
  offered Stripe checkout inside the app — a consumer single-user purchase, precisely what
  3.1.3(c)'s enterprise exemption does not cover. It was also missing `AppPlugin` from
  `packageClassList`, which on iOS means `@capacitor/app` never registers and its app-state
  listeners fail. `lib/__tests__/native-shell-config.test.ts` now compares whichever generated
  copies exist against the source, so on a machine that has built once, forgetting the sync is
  loud instead of silent.
- **`TARGETED_DEVICE_FAMILY` was `"1,2"`** — iPhone and iPad. Now `"1"`. iPad would have
  required a second full set of screenshots and put the app in front of a reviewer on a form
  factor no technician uses. It can be added later without a new listing.
- **`UIRequiredDeviceCapabilities` was `armv7`**, the Cordova-era template default. armv7 is
  32-bit and every device running an iOS version Capacitor 8 supports dropped 32-bit execution,
  so as a *required* capability it described hardware no shipping iPhone has. Now `arm64`.
- **`ITSAppUsesNonExemptEncryption` was absent.** Without it App Store Connect asks the
  export-compliance question on every upload and holds the build until it is answered by hand.
  Set to `false`: the app's only cryptography is HTTPS to our own origin plus Apple's keychain
  and TLS, which is the standard exemption.

- **`CODE_SIGN_IDENTITY` was `"iPhone Developer"`** on both project-level configurations,
  Release included. That is the legacy name for a *development* signing identity, so automatic
  signing went looking for an iOS App **Development** provisioning profile when archiving rather
  than a distribution one -- and Apple will not issue a development profile to a team with no
  registered devices. Both lines are now gone, but **that alone does not fix the archive**
  (checked 2026-11-27): under `CODE_SIGN_STYLE = Automatic`, Xcode *always* archives with
  Apple Development and a development profile, then re-signs with Apple Distribution only at
  Organizer → Distribute App. `xcodebuild -showBuildSettings -configuration Release` confirms
  `CODE_SIGN_IDENTITY = Apple Development` with no override present. So a team with zero
  registered devices cannot archive under automatic signing at all, whatever the scheme says
  (the `App` scheme is Xcode-autogenerated, with no `.xcscheme` on disk, and its Archive action
  uses Release). Two ways through: register one device (plug in any iPhone and pick it as the
  run destination once), or sign Release manually with an Apple Distribution certificate and an
  App Store Connect provisioning profile, which needs no devices.

Still to do on the Mac, and only there: open `ios/App/App.xcodeproj`, set the signing team
(`CODE_SIGN_STYLE` is `Automatic` and no `DEVELOPMENT_TEAM` is committed, deliberately — it is
account-specific), then Product → Archive. `MARKETING_VERSION` is `1.0` and
`CURRENT_PROJECT_VERSION` is `1`; the Play build is at versionCode 5 but the two stores number
independently, so 1 is correct for a first App Store upload.

## If it gets rejected anyway

The most likely rejection is **4.2**, and the answer is a screen recording rather than an
argument: record a technician's day — arrival, readings, photo capture, offline queueing — and
reply with it. Reviewers respond to seeing the native behaviour far better than to a description
of it.

The second most likely is a **background location** challenge, asking why "Always" is needed.
The answer is in the notes above and in `Info.plist`'s usage string: the technician is driving
with the phone locked, and the whole point is that arrival is recorded without them touching the
phone. An app that only logged location while in the foreground would not do the job.
