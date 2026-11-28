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

Update the credentials block before every submission, and re-run
`npm run db:seed-app-review-org -- --apply` against production so the demo data has a current
week in it.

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

## Paste-ready notes

> **What this app is**
>
> AquaRunner 24/7 Pro is a field-service tool for commercial pool maintenance companies. Their
> technicians use it on phones at pool sites to record water chemistry, chemical dosing,
> safety-checklist items and photographic proof of service, and to produce the logs that state
> health departments require for public pools. It is sold to businesses; the people using it are
> employees of those businesses.
>
> **Demo account**
>
> Username: appreview@aquarunner247.com
> Password: kept out of this repo on purpose. It is in the password manager under "AquaRunner demo review account" — paste it straight into the store console.
>
> This is a dedicated demo organization with sample properties and two weeks of sample service
> history. It contains no real customer data.
>
> **Please note: the app's core feature cannot trigger at your location, but there is a manual
> path**
>
> Arrival at a stop is normally detected automatically by geofence when a technician drives to a
> customer's pool in Las Vegas. That cannot happen during review, so every screen also offers a
> manual control. To see the full workflow:
>
> 1. Sign in with the account above. If a screen headed **"Please review our agreements"**
>    appears, tap **"I agree and accept"** — it is shown once to an account administrator who
>    has not yet accepted the current Terms of Service, and it is the only thing between the
>    login and the dashboard.
> 2. Open **Schedule** from the bottom navigation. The demo route has five stops scheduled today.
> 3. Tap any stop to open it.
> 4. Tap **"I've arrived"**. This is the manual equivalent of the geofence trigger and works
>    anywhere in the world.
> 5. Enter water chemistry readings, tick checklist items, and tap the camera control to take a
>    proof-of-service photo. The camera is used directly — the app never reads the photo library.
> 6. Complete the stop. A service summary is generated for the property's contact.
>
> **Native capabilities (re: Guideline 4.2)**
>
> The app is not a wrapped website. It uses iOS capabilities that a browser cannot provide, and
> they are central to the product rather than decorative:
>
> - **Background location** drives automatic arrival and departure logging. A technician visits
>   around nine pools in a working day, sometimes more than twenty, driving between them with the
>   phone locked or showing Maps; the app detects arrival at each geofenced site and timestamps
>   it without the technician touching the phone, and detects leaving a site that was not
>   finished so the office is alerted. This is why the app requests "Always" location,
>   and the persistent iOS location indicator is expected behaviour.
> - **Camera** captures proof-of-service photos at the poolside, including a blur check so a
>   technician is told to retake an unusable photo before leaving the site.
> - **Push notification permission** is requested on Android to support the foreground service
>   that background location requires.
> - **Offline queueing** holds readings and photos taken in pump rooms with no signal and
>   synchronises them when connectivity returns.
>
> **In-app purchase (re: Guideline 3.1.1)**
>
> There is no purchase of any kind available in this app. Accounts are provisioned directly by us
> for business customers; self-service signup is disabled and no payment processing is configured
> in the production environment. A reviewer cannot reach a purchase screen because none exists.
>
> Subscriptions are sold business-to-business outside the app, under Guideline 3.1.3(c)
> (Enterprise Services) — the app is sold directly to organizations for use by their employees,
> not to individual consumers.
>
> **Account deletion (re: Guideline 5.1.1(v))**
>
> Account deletion is available inside the app:
>
> - An administrator deletes the whole organization account at **Settings → Billing**, at the
>   bottom of the page, confirming by typing the business name.
> - An individual portal user deletes their own login at **Your account** in the portal
>   navigation.
>
> Both delete immediately. Health-department compliance logs are retained afterwards because the
> record belongs to the body of water rather than to the service company, and this is disclosed
> in the deletion dialog and in our Privacy Policy.
>
> **Privacy**
>
> Privacy Policy: https://aquarunner247.com/privacy
> Terms: https://aquarunner247.com/terms
> End User License Agreement: https://aquarunner247.com/eula
>
> Location data is used only to timestamp arrival at and departure from a scheduled work site.
> The app reads location continuously while a technician has an unfinished route open, but only
> the single position fix that records an arrival is transmitted to our servers and stored. A
> departure is derived on the device and transmitted as a timestamp with no position attached,
> so the service visit shows how long it took. The intervening positions are evaluated on the
> device and discarded. We do not build a continuous location
> trail, and we do not use location for advertising.

---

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
