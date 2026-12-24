# App Privacy and Data safety answers (draft for Dan)

These are suggested answers for Apple's App Privacy section and Google Play's Data safety form. They are drafted from the code on 2026-12-04, from this branch (PR #40, which has the same app code as `main` plus the first-tap sound fix).

**Nothing has been entered into App Store Connect or Play Console.** Dan answers these forms himself, and his answers must match the privacy policy.

## What the code does with data

| Check | Where | Result |
|---|---|---|
| Saved data | `js/store.js` | One `localStorage` key, `bsp:v1`, holding the language, sound settings, stars, the current map and owned products. It stays on the device. The grown-ups area has a **Reset stars** button (`js/main.js`, two taps; it calls `store.reset()`), which clears only the stars. Deleting the app removes everything. The in-app privacy text says the same: "You can also clear the stars in the grown-ups area." |
| Network requests | `js/`, `index.html`, `css/` | No remote URL in any of them. The only `fetch` is `audio/manifest.json` (`js/audio.js`), a file inside the app. `sw.js` (offline cache) runs only on the website: the test suite checks the native app has no service worker. |
| SDKs | `package.json` | Capacitor (core, iOS, Android, App plugin) and `@capacitor-community/text-to-speech`. No analytics, ads, crash reporting, Firebase or sign-in. |
| Text-to-speech | `js/audio.js` | Lines without a recorded clip are read by the device's own text-to-speech through the plugin. The app sends the text to the operating system, not to a server. |
| Android permissions | `android/app/src/main/AndroidManifest.xml` | `INTERNET` only (Capacitor's web view declares it). No `AD_ID`, no location. `allowBackup="false"`. |
| iOS privacy manifest | `ios/App/App/PrivacyInfo.xcprivacy` | No tracking, no tracking domains, no collected data types, no required-reason APIs. The app's Swift files (`AppDelegate`, `SceneDelegate`, `ViewController`, `UnlocksPlugin`) don't call `UserDefaults` or the other required-reason APIs. |
| Purchases (iOS) | `ios/App/App/UnlocksPlugin.swift` | StoreKit 2 (`Transaction.currentEntitlements`, `Transaction.updates`) on the device. The app keeps only the list of owned product IDs in `bsp:v1`. It sends nothing to any server of Dan's: there isn't one. |
| Purchases (Android) | `main` | None. The `Unlocks` plugin exists only on iOS, so every story and prayer is open. PR #33 would add Google Play Billing. |
| Links out | `js/main.js` | The only external link is the donate button. `DONATE_URL` is empty in `js/config.js`, and the button is never shown in the native app (`!isNativeApp()`). |
| Grown-ups gates | `js/main.js` | The grown-ups area needs a 3-second press and hold (`parentGate`). Purchases need a times-table question written out in words (`mathGate`). |

## Apple: App Privacy

| Question | Suggested answer | Why |
|---|---|---|
| Do you or your third-party partners collect data from this app? | **No, we do not collect data from this app.** | Nothing leaves the device. Apple counts data as collected only when it is sent off the device where the developer or a partner can get to it. |
| Tracking | None | No identifiers, no third-party SDKs, no ATT prompt. |
| Privacy Policy URL | https://dan8nod.github.io/bible-story-pals/privacy.html | |
| Privacy Choices URL | Leave empty | Optional |

**Needs Dan:**

- **Check the purchases answer.** StoreKit sends purchases to Apple, not to Dan. The suggested answer assumes that doesn't count as collection by this app. Confirm this against Apple's "App Privacy Details" page before submitting.
- **Fix the privacy page first.** On `main`, `privacy.html` still says "No in-app purchases in version 1.0", which is wrong for the iOS build: it sells stories. PRs #17 and #34 rewrite the page. Merge one of them before submitting to the App Store.

## Google Play: Data safety

| Question | Suggested answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** |
| Is all of the user data collected by your app encrypted in transit? | Not asked once you answer No |
| Do you provide a way for users to request that their data is deleted? | Not asked once you answer No |
| Privacy policy | https://dan8nod.github.io/bible-story-pals/privacy.html |

These match `docs/google-play.md` and the privacy page on `main`, which is true for the Android build today.

**Needs Dan, only if PR #33 (Google Play Billing) ships on Android:**

- Decide whether purchase history has to be declared in the Data safety form. Play Billing runs through Google Play, and this app still sends nothing to a server of Dan's. Check Google's Data safety help page, then decide.
- The privacy page from PR #17/#34 talks about App Store purchases. It then needs a line about Google Play purchases.

**Until PR #33 ships:** when #17 or #34 merges, the page needs a line saying that the Android app has no purchases, so it doesn't describe the wrong store. `docs/google-play.md` already notes this.

## Other Play App content answers (from `docs/google-play.md`, checked against the code)

| Form | Answer | Checked |
|---|---|---|
| Ads | No ads | No ad SDK in `package.json`, no ad code in `js/` |
| App access | All functionality is available without special access | No sign-in anywhere |
| Advertising ID | No | No `AD_ID` permission in the manifest |
| Target audience | 5 and under, 6–8 | Families policy: no ads, no accounts, no data, no location, no identifiers |
| Content rating (IARC) | Answer None or No throughout; expect Everyone | Read the two judgment calls in `docs/app-store-listing.md` first (David the Brave, The Good Samaritan) |

## Kids category (Apple) and Families (Play): what the code shows

- **No third-party analytics or advertising:** none in `package.json`, and nothing loaded from the network.
- **No links out of the app in the native build:** the donate button is hidden (see above).
- **Purchases behind a parental gate:** every purchase button goes through `unlockFlow`, which asks the times-table question (`mathGate`) first.
- **Grown-ups area behind a gate:** the 3-second hold (`parentGate`). It holds the privacy text, settings, talking tips and Bible references. On iOS it also holds the purchase offers and Restore purchases.
- **No accounts, no personal information, no location, no identifiers.**

**Not checked here:** whether App Review accepts a 3-second hold as an "adult-level task" for the grown-ups area. Nothing behind that gate leaves the app, and its purchase buttons still ask the times-table question, so the hold may be enough. That is App Review's call.
