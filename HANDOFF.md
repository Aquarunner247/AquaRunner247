# Handoff — 2026-11-30

A point-in-time snapshot for whoever picks this up next, on any machine. Claude
Code keeps its own memory per machine, and that memory does not sync, so this
file is the shared record. It holds what can't be worked out from the code: what's
in flight, what was already tried, and which things look like bugs but aren't.

**This repo is public.** Nothing goes in here that you wouldn't put on the website:
no passwords, keys, connection strings or personal details.

Rewrite this file when the state below changes. A stale handoff is worse than none.

## In flight

### iOS: App Store, first submission

- **Build 1.0 (2) is uploaded, and its camera is broken.** App Store Connect app ID
  `6840409113`, display name **AquaRunner 247**, bundle `com.aquarunner247.pro.ios`.
  Found in TestFlight on 2026-12-01: tapping the camera fails and iOS never prompts, so
  no Camera row ever appears for the app under Settings. The cause is NOT a missing
  plugin registration -- `capacitor.config.json` on the build Mac is correct.
  `@capacitor/camera`'s `checkUsageDescriptions()` requires every key in its
  `CameraPropertyListKeys` enum (`NSCameraUsageDescription`,
  `NSPhotoLibraryUsageDescription`, `NSPhotoLibraryAddUsageDescription`) and rejects
  `getPhoto()` before touching the camera if any is missing. The third was absent.
  Added, with `lib/__tests__/ios-usage-descriptions.test.ts` reading the enum out of the
  plugin's own source so an upgrade that adds a fourth key fails a test instead of a
  technician's phone. **1.0 (3) was built and uploaded on 2026-12-01 and cleared delivery**, so the
  Info.plist fix is in a shipped binary. Still unverified on a device at the time
  of writing: that tapping the camera now produces an iOS permission prompt. That
  prompt is the proof, not a clean upload -- 1.0 (2) uploaded cleanly too.
- **Build 1.0 (1) was refused at delivery** (2026-11-28) with `ITMS-90683`, a
  missing `NSPhotoLibraryUsageDescription`. `@capacitor/camera` links the Photos
  framework, and Apple checks linked symbols rather than what the code calls. The
  app never touches the photo library (`takeNativePhoto` uses
  `CameraSource.Camera` with `saveToGallery: false`). Fixed in d026503, and the
  purpose string says that truthfully. "Validate App" had passed beforehand: this
  check only runs at delivery, so a clean validation proves nothing about it.
  A version/build pair is used up once uploaded, even if delivery fails, so the
  next build must be 1.0 (3) or 1.1.
- **Listing metadata, App Privacy answers, URLs and screenshots are done.** The
  copy as actually entered is in `APP-STORE-SUBMISSION.md`. App Privacy declares
  exactly the 11 types in `ios/App/App/PrivacyInfo.xcprivacy`, all linked, none
  tracking, and nothing else.
- **Still to confirm by the operator:** that App Store Connect → App Review
  Information holds the demo login `appreview@aquarunner247.com` with the *same*
  password the seeder last wrote. If they differ, the reviewer can't sign in. Also
  confirm whether the build has been *submitted for review* or only uploaded;
  that wasn't recorded.

### Android: Google Play

**Accepted.** Submitted for review on 2026-11-01, and the operator reported on
2026-12-01 that Google has accepted it (see `GOOGLE-PLAY-SUBMISSION.md` for what
was submitted). Still worth confirming in the Play Console, because nobody has
written it down here: whether the listing is actually *live* on the store or only
approved and awaiting a release rollout, and which track it landed on.

The live listing reads **"AquaRunner 247"**, confirmed by the operator
2026-12-01, so it matches the name in the background-location disclosure. That
check is closed.

## iOS decisions that look wrong and are deliberate

- **iOS and Android use different IDs.** Android, and Capacitor's `appId`, are
  `com.aquarunner247.pro`. iOS is `com.aquarunner247.pro.ios`, because `.pro` was
  already registered to the free *personal* team (`GW2QBR9HL2`) of the same Apple
  ID that runs the LLC team (`2NHB855D67`). Automatic signing most likely claimed
  it while that team was selected. A free team has no portal to delete an App ID
  from. A release was requested from Apple, but the listing couldn't wait. Both
  IDs are now permanent on their stores. `native/app.config.ts` follows the iOS ID,
  and `lib/__tests__/native-shell-config.test.ts` pins both.
- **Release is signed manually, Debug automatically.** Automatic signing *always*
  archives with a development identity and switches to distribution only at
  "Distribute App". A team with no registered devices therefore can't archive
  under automatic signing at all. Release uses an Apple Distribution certificate
  plus an App Store Connect profile, which needs no devices.
- **The signing lines in `project.pbxproj` are never committed:**
  `DEVELOPMENT_TEAM`, `CODE_SIGN_STYLE = Manual`, `CODE_SIGN_IDENTITY` and
  `PROVISIONING_PROFILE_SPECIFIER`. They're account- and machine-specific, the same
  as `org.gradle.java.home` on Android. When a real change has to land in that
  file, stage only that change: write HEAD's copy with the change applied, then
  `git hash-object -w` + `git update-index --cacheinfo`.
- **"App" in the Organizer, and in some system UI, is cosmetic.** It's
  `CFBundleName`/`PRODUCT_NAME`, which is Capacitor's target name. The home screen
  uses `CFBundleDisplayName`. Changing it needs a re-archive; nobody has asked for it.
- **No Next.js build happens before archiving.** The app is a shell around
  `server.url` (https://aquarunner247.com). Do run `npx cap sync ios` before every
  archive: Xcode doesn't run it, and the generated `capacitor.config.json` is
  what ships.
- **iOS can only be built on the Mac.** It needs Xcode, the signing certificate in
  the Mac's keychain, and the provisioning profile. On Linux, edit and commit, but
  don't expect to archive.
- **If `codesign` hangs or keeps asking for a password,** it's the per-key access
  prompt for the private key. Run `security set-key-partition-list -S
  apple-tool:,apple:,codesign: -s -k '<Mac login password>'
  ~/Library/Keychains/login.keychain-db` on the Mac, typed by the operator. That's
  the *Mac account* password, not the Apple ID one; mixing those two up is what
  went wrong last time.

## Names: two different strings

- **`AquaRunner 247`** (with a space) is the app's display name on both stores.
  Settled 2026-11-28; don't change it unless asked. It appears in `Info.plist`,
  Android `strings.xml`, `capacitor.config.ts` `appName`, the manifest, the
  background-location disclosure and email branding.
- **`AquaRunner247`** (no space) is the legal entity, "AquaRunner247 LLC". It
  appears throughout `content/legal/` and the terms screen. **Never collapse the
  two with a blanket find-and-replace.**
- **`AquaRunner247App`** is *not* a name. It's the User-Agent token the server uses
  to hide the consumer `/portal/subscribe` checkout inside the app (App Store
  guideline 3.1.3(c)). It's defined in `lib/native-shell.ts`
  (`NATIVE_SHELL_UA_TOKEN`, which `native/src/App.tsx` imports) and restated in
  `capacitor.config.ts`; the two must match exactly, and tests pin it. Changing it would
  quietly put a consumer purchase back into the app.
- Some places still say "AquaRunner 24/7 Pro" on purpose: the legal docs, `lib/email.ts`,
  older planning docs. Small open nit: the `aria-label` in
  `app/components/landing/site-chrome.tsx` still says "AquaRunner 24/7 home".
  Read `DESIGN-SYSTEM.md` before touching it.

## The demo org (what reviewers on both stores sign in to)

- Seeded against production on 2026-11-28 and verified: 13 visits that day,
  10 of them still pending. Pending stops are what keep the location watcher
  running, so the background-location disclosure is reachable. Five demo logins
  (`appreview@`, `appreview-tech@`, `-tech2@`, `-tech3@`, `appreview-office@`);
  the first one is the reviewer's.
- **`npm run db:seed-app-review-org` seeds the *local* database**, because it
  hardcodes `.env`. To seed production, follow the checklist in
  `APP-REVIEW-NOTES.md` (a temporary `.env.production`, run via `node --env-file`,
  then deleted). It takes about 5 minutes and looks hung; it isn't. Claude's
  sandbox won't run it, because it loads production credentials. The operator runs it.
- **The `/accept-terms` gate is per organization, not per user.** The demo org
  has accepted the current `TERMS_VERSION`; the gate only comes back when that
  version is bumped.
- Days ahead look thin because visits are generated the first time a day is
  viewed. That's by design; don't "fix" it.
- Still true from the November Play work: seven routes `demo-appreview-route-d1`..`d7`
  (so no weekday is empty), negative pump vacuum readings (-5..-8 inHg), and the
  inspector log opening on the *current* month, which looks blank until that
  month has a reading.

## Rules in force

- **The app is a WebView over production**, so every Vercel deploy reaches any
  reviewer instantly. Ask before pushing anything that changes runtime behaviour
  while a review is open.
- Migrations: Prisma only, applied by the operator. See `CLAUDE.md`.
- Android release bundles must be built locally: `android/keystore.properties` is
  gitignored. The next Play bundle needs a `versionCode` above the last one uploaded.

## Open, nobody has asked for these yet

- The SLA's availability numbers and Service Credit tiers.
- Whether the website brand follows the app to "AquaRunner 247".
- Attorney review of the legal docs. Stripe price env vars still use retired tier
  names and will break signup once `SIGNUPS_ENABLED` is on.
- Screenshots: `store/app-store/iphone-6.9/` (1320×2868) and `iphone-6.3/`
  (1206×2622, the same five shots downscaled for the 6.1"/6.3" slot). In App
  Store Connect, the Asset Library only shows files of the sizes the current slot
  accepts, so a set uploaded at another size looks missing. It isn't.

## Where the written-down knowledge is

| File | What it holds |
|---|---|
| `CLAUDE.md` | design system, migrations, secrets, destructive operations |
| `APP-STORE-SUBMISSION.md` | every App Store Connect field as entered |
| `APP-REVIEW-NOTES.md` | Apple review notes, the pre-submit checklist, iOS build settings |
| `GOOGLE-PLAY-SUBMISSION.md` | every Play Console answer |
| `NATIVE-REBUILD-PLAN.md` | the React Native successor to the Capacitor shell |
| `scripts/seed-app-review-org.ts` | the demo org; dry run by default |

Commit messages here carry their reasoning. `git log` is usually the fastest way
to find out why something is the way it is.
