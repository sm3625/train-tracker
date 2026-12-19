# Ads in the Capacitor-wrapped Trackside app (iOS + Android): plugins, setup, store rules, pitfalls

Research date: 2026-12-19. Local project facts were read from `app/package.json`, `app/capacitor.config.json`, `app/README.md`, `app/ios/App/App/PrivacyInfo.xcprivacy`, `worker/wrangler.toml` and `index.html` (nothing was edited).

**Local project baseline, relevant to everything below:**
- Capacitor **8.5.3** (`@capacitor/core`, `ios`, `android`, `cli` ^8.5.3). The plugins are app, geolocation, haptics, local-notifications, push-notifications and community/contacts. No ad SDK is installed.
- `capacitor.config.json`: `ios.contentInset: "never"`, and the `SystemBars` plugin uses `insetsHandling: "native"` with viewport-fit `cover`. The page draws edge to edge under the safe areas. `index.html` already positions `.regions` and `.maptools` with `env(safe-area-inset-top)` and pads the bottom sheet with `env(safe-area-inset-bottom)`.
- The existing iOS `PrivacyInfo.xcprivacy` declares `NSPrivacyTracking = false` and an empty `NSPrivacyTrackingDomains`. Its collected data types (email, phone, user ID, contacts, …) are all marked app functionality and not tracking.
- Website: `SITE_URL = "https://trackside-pearl.vercel.app/"` (worker/wrangler.toml). Bundle id: `io.github.sm3625.trackside`.

---

## 1. Options: which ad SDK/plugin, and why web ad tags inside the WebView are not the path

### Takeaway
The standard route is `@capacitor-community/admob`, which the Capacitor docs recommend. It draws native Google Mobile Ads views over the WebView. Because Trackside is on Capacitor 8, it must use the plugin's **v8 line (8.5.1 is the latest)**, not the 9.x `latest` tag, which requires Capacitor 9. Pasting AdSense tags into `index.html` and letting them render inside the app's WebView is not an approved way to monetize an app. Google requires the Google Mobile Ads SDK, or the WebView API for Ads for web content, and the WebView API doesn't fit a page loaded from `capacitor://localhost`.

### Cited Findings
- The Capacitor docs' Ads guide recommends Google AdMob via the "community-maintained Capacitor plugin", `@capacitor-community/admob`: install it, run `npx cap update`, and follow the plugin docs. The guide says nothing about web ads inside the WebView. — [Capacitor docs: Ads](https://next.capacitorjs.com/docs/guides/ads)
- The plugin README says: "AdMob 9.1.0 targets Capacitor 9, iOS 16 or later, and Android API 26 or later". Capacitor 8 apps should use `npm install @capacitor-community/admob@8`, and Capacitor 7 apps `@7`. 9.1.0 bundles Google Mobile Ads **Next-Gen 1.7.0** on Android and Google Mobile Ads **13.13.0** on iOS. — [capacitor-community/admob README](https://github.com/capacitor-community/admob)
- npm registry (queried 2026-12-19): `latest` = 9.1.0 (published 2026-12-16), with peerDependency `@capacitor/core >=9.0.0`. 9.0.0 came out on 2026-12-02. The newest 8.x is **8.5.1** (2026-11-28). The newest Capacitor overall is 9.2.0, and the 8.x line has reached 8.7.1. — [npm registry: @capacitor-community/admob](https://registry.npmjs.org/@capacitor-community/admob), [npm registry: @capacitor/core](https://registry.npmjs.org/@capacitor/core)
- A third-party write-up (Capawesome, dated 2026-09-10) says the community plugin's v8 line pins Google Mobile Ads SDK 25.4.x on Android and 13.6.0 on iOS, and leaves Next-Gen SDK adoption to a later major version. — [Capawesome: announcing the Capacitor AdMob plugin](https://capawesome.io/docs/blog/announcing-the-capacitor-admob-plugin/) (secondary source, and Capawesome sells a competing plugin. Treat the exact pins as unverified.)
- Supported formats in the current README: banner, interstitial, rewarded, rewarded interstitial, app open and native feed ads. iOS-only helpers cover UMP consent and App Tracking Transparency. — [capacitor-community/admob README](https://github.com/capacitor-community/admob)
- Other Capacitor AdMob plugins exist: `@capgo/capacitor-admob`, whose major version tracks Capacitor, and Capawesome's commercial AdMob plugin. — [pkgstats: @capgo/capacitor-admob](https://www.pkgstats.com/pkg:@capgo/capacitor-admob), [Capawesome blog](https://capawesome.io/docs/blog/announcing-the-capacitor-admob-plugin/)
- AppLovin MAX: no official Capacitor plugin turned up. AppLovin maintains a Cordova plugin (`cordova-plugin-applovin-max`, repo AppLovin-MAX-Cordova) that Ionic apps use. — [awesome-cordova-plugins: AppLovin](https://danielsogl.gitbook.io/awesome-cordova-plugins/plugins/plugins/applovin)
- AdMob mediation can add AppLovin as a bidding or waterfall source through Google's native adapters. That needs an AppLovin SDK Key and Report Key. — [Google: Integrate AppLovin with mediation (Android)](https://developers.google.com/admob/android/mediation/applovin)
- Policy on web ads in WebViews: developers who want to monetize AdSense or Ad Manager ads through a web content viewing frame must use an approved integration, and the WebView API for Ads is listed first. AdMob ads may sit *next to* a WebView when the Google Mobile Ads SDK is used. "Content in the WebView is subject to the same content policy requirement" as in a browser. Framing third-party content and monetizing it without the owner's permission is not allowed. — [AdSense/AdMob program policies (answer 48182)](https://support.google.com/admob/answer/48182); [Ad Manager: Technical requirements for web content viewing frames for apps](https://support.google.com/admanager/answer/6310245?hl=en)
- Google's WebView setup guide says to load content "from a network-based URL" (`load(_:)`), because cookies and page URLs only work as expected that way. It requires JavaScript, first-party cookies and inline, autoplaying video. — [Google: Set up WKWebView for ads (iOS)](https://developers.google.com/admob/ios/browser/webview)
- On a Google Groups forum, a Google advisor said Cordova apps showing web content with AdSense code should use the WebView API for Ads. This is informal, not policy. — [google-admob-ads-sdk group thread](https://groups.google.com/g/google-admob-ads-sdk/c/f0pqGvsAYvc)

### Inferences
- **Version trap:** `npm i @capacitor-community/admob` with no tag installs 9.1.0, which needs Capacitor 9, and `cap sync` or the native builds will fail or warn. Pin `@capacitor-community/admob@8`, or upgrade the whole app to Capacitor 9 first (all of its `@capacitor/*` plugins would then need their 9.x lines).
- Trackside's page is bundled and served from `capacitor://localhost` (iOS) and `https://localhost` (Android). Google's WebView API for Ads expects a network-loaded URL with a real domain for cookies and URL attribution, so AdSense tags in `index.html` are a poor fit technically and risky under the policy. The native SDK through the plugin is the realistic route. If the website at trackside-pearl.vercel.app runs AdSense, `index.html` should skip loading the AdSense script when `IN_APP` is true. That avoids double ads and the WebView policy question.
- Mediation (AppLovin, Meta and others) adds native adapter dependencies, more SKAdNetwork IDs, more privacy-manifest and Data-safety entries, and more consent partners. For a small free utility app, plain AdMob is the sensible first step. Mediation can come later through Google's native adapters, added via Podfile and Gradle in the Capacitor native projects, not through a separate Capacitor plugin.

### Gaps
- I couldn't confirm from the primary repo which exact Google SDK versions the 8.5.1 plugin bundles, or whether it supports every format that 9.x does (native feed ads may be 9.x only). Check the `v8` branch README or CHANGELOG before installing.
- I couldn't get the full list of "other supported viewing frames" from the current AdSense policy text.

---

## 2. Step-by-step setup (AdMob account → native config → app-ads.txt → test ads → banner placement over the map)

### Takeaway
You need an AdMob account with payment details verified, one AdMob *app* per platform (separate app IDs), the plugin, Info.plist and AndroidManifest entries, and an `app-ads.txt` file at the root of the developer website listed in both stores. Real ads are limited until the app is published, linked to its store listing, and through AdMob's 2–3 day readiness review. Banners are native views laid over the WebView. The page has to reserve space for them through the plugin's `SizeChanged` event, or they will cover map controls, which AdMob forbids.

### Cited Findings
**Account and app review**
- New apps must pass an "app readiness" review before they get full ad serving. The app must be **published, listed in a supported store, and linked to at least one supported store**. Linking starts the review. "Apps may experience limited ad serving" while under review. Reviews "typically take 2-3 days". New AdMob accounts must also be verified, which needs payment details. Verification usually takes up to 24 hours and rarely up to 2 weeks. Private Google Play apps can't be linked. — [AdMob Help: app readiness](https://support.google.com/admob/answer/10564477)

**Android config**
- Add `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id"/>` under `<application>` in `AndroidManifest.xml`, and define `admob_app_id` in `res/values/strings.xml`. Use the AdMob **application** ID, "not an ad unit ID". — [plugin README](https://github.com/capacitor-community/admob)
- Optional Gradle overrides in `variables.gradle` (9.x README): `mobileAdsNextGenVersion` (default 1.7.0), `userMessagingPlatformVersion` (default 4.0.0) and `androidxCoreKTXVersion`. — [plugin README raw](https://raw.githubusercontent.com/capacitor-community/admob/master/README.md)
- Apps that target Android 13+ and use the advertising ID must declare `com.google.android.gms.permission.AD_ID`. Without it, the ID comes back as zeroes. SDKs that declare it get it merged into the app manifest by default. — [Play Console Help: Advertising ID](https://support.google.com/googleplay/android-developer/answer/6048248?hl=en)

**iOS config**
- Info.plist needs `GADApplicationIdentifier` (the app ID), `SKAdNetworkItems` including Google's `cstr6suwn9.skadnetwork` plus the other buyer IDs from Google's iOS setup guide, and `NSUserTrackingUsageDescription` if you request ATT. The plugin README also shows `GADIsAdManagerApp = true`. — [plugin README](https://github.com/capacitor-community/admob)
- Google: SKAdNetwork lets Google and participating buyers attribute installs when the IDFA isn't available. Mediation partners may need extra identifiers. — [Google: iOS privacy strategies](https://developers.google.com/admob/ios/privacy/strategies)
- Troubleshooting: if CocoaPods can't resolve `Google-Mobile-Ads-SDK`, run `pod repo update` in `ios/`, then `npx cap sync ios`. — [plugin README](https://github.com/capacitor-community/admob)

**app-ads.txt**
- The developer website must be linked in the store listings: Google Play's contact details "Website", and the App Store's **Marketing URL** field. Put the file at `https://<domain>/app-ads.txt` with the line `google.com, pub-<your-publisher-id>, DIRECT, f08c47fec0942fa0`, copied from AdMob's personalized snippet. The crawler checks the host up to one subdomain level, and drops `www.` and `m.` to check the root. Redirects are allowed. Verification takes up to 24 hours. — [AdMob Help: app-ads.txt](https://support.google.com/admob/answer/9363762)

**Test ads and initialization**
- `initialize()` options: `initializeForTesting` + `testingDevices`, `tagForChildDirectedTreatment`, `tagForUnderAgeOfConsent`, `maxAdContentRating` (General/ParentalGuidance/Teen/MatureAudience), and `coarseLocationCollectionEnabled` (Android only, default false). Each ad call takes `isTesting: true` to "request a test ad". — [plugin README raw](https://raw.githubusercontent.com/capacitor-community/admob/master/README.md)
- The README's sample flow: `requestConsentInfo()` → show the consent form if `status === REQUIRED` → stop if `!canRequestAds` → `initialize()` → `showBanner()`. — [plugin README raw](https://raw.githubusercontent.com/capacitor-community/admob/master/README.md)

**Banner placement**
- Banner options: `position` is `TOP_CENTER` (default), `CENTER` or `BOTTOM_CENTER`. `margin` is in dp (Android) or points (iOS) and applies at the bottom for BOTTOM_CENTER and the top for TOP_CENTER. `adSize` defaults to `ADAPTIVE_BANNER`. The banner "sits above the WebView and can cover HTML", so you must inset your layout. `BannerAdPluginEvents.SizeChanged` reports `{width, height}`, and `getBannerSize()` returns the current size (zero when hidden or failed). `hideBanner()`, `resumeBanner()` and `removeBanner()` control it. — [plugin README raw](https://raw.githubusercontent.com/capacitor-community/admob/master/README.md)
- AdMob placement policy: banners must **not overlap app content**, float over content, pop over menus or move on scroll. That is a violation, and AdMob may "disable ad serving to your app". Placing banners next to buttons, menus or active areas is discouraged because "Close proximity of banner ads to other elements within an app is one of the biggest causes of accidental clicks". — [AdMob Help: discouraged banner implementations](https://support.google.com/admob/answer/6275345)

### Inferences
- **Trackside-specific app-ads.txt:** the developer site would be `https://trackside-pearl.vercel.app`. `vercel.app` is on the Public Suffix List, so `trackside-pearl.vercel.app` should count as the root domain and `/app-ads.txt` should be served from the Vercel deployment's root. Add `app-ads.txt` to the site build, and enter the same URL as the App Store Marketing URL and the Play "Website". Verify this by checking AdMob's app-ads.txt status after linking. A custom domain avoids any doubt. Don't use the `*.workers.dev` share host: it's the wrong domain to list as the developer site.
- **Rollout order:** (1) publish the app without ads, or keep ads behind a flag; (2) create the AdMob apps and link them to the live store listings; (3) add app-ads.txt; (4) ship the version with ads. Ads shipped before the review passes will fill poorly.
- **Placement over a full-screen map:** with `contentInset: never` and edge-to-edge layout, a BOTTOM_CENTER adaptive banner (about 50–60 pt high on phones) would cover the bottom sheet and Android's gesture bar. Listen to `SizeChanged` and set a CSS custom property, e.g. `--ad-h`. Then add it to the bottom sheet's `padding-bottom` or `bottom` and to any bottom-anchored map controls or attribution, so the WebView content ends above the ad. Check how the plugin handles the home indicator: if `margin` is 0, decide whether the banner sits above or inside `safe-area-inset-bottom`. Keep a visible gap or divider between the ad and the sheet's grab handle and tab buttons, to avoid accidental-click flags. A TOP_CENTER banner would fight `.regions`, `.maptools` and the status bar, so bottom is better. Hide the banner while full-screen dialogs or the keyboard are open, and while map gestures are active if it gets in the way. Map attribution (MapLibre/OSM) must stay visible and must not sit under the ad.
- Interstitials and app-open ads fit a live map poorly: people open it to glance at a train right now. A full-screen ad at launch or while a train is selected would hurt retention, and Play forbids unexpected interstitials (see §4). If you use any full-screen format, opt-in rewarded is the safest, e.g. "watch an ad to remove banners for 24h".

### Gaps
- I couldn't confirm that the current SKAdNetwork ID list on Google's iOS quick-start page has grown beyond `cstr6suwn9`. Copy the full list from Google's iOS "Get started" page when setting up.
- I didn't verify whether the 8.x plugin's banner `margin` already accounts for the safe area on iOS and Android edge-to-edge (Android 15+ forces edge-to-edge). Test on a notched iPhone and a gesture-nav Android device.

---

## 3. iOS: App Tracking Transparency, opt-in rates, privacy labels and Privacy Manifest

### Takeaway
ATT is only required if the app *tracks*, meaning it lets Google use the IDFA or link data across other companies' apps or sites for ads. The ATT prompt is optional: without it, AdMob still serves ads, just without the IDFA and at lower eCPMs. Either way, adding the Google Mobile Ads SDK changes Trackside's App Store privacy label. The SDK collects device ID, advertising data, coarse location from IP, product interactions, performance and crash data. If you request ATT, the existing `PrivacyInfo.xcprivacy` (`NSPrivacyTracking = false`) must be updated. The Google SDK (11.2.0+) ships its own privacy manifest.

### Cited Findings
- Apple 5.1.2(i): "You must receive explicit permission from users via the App Tracking Transparency APIs to track their activity." Apps "may not require users to enable system functionalities (such as … tracking) in order to access functionality, content, use the app, or receive monetary or other compensation". — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Google recommends "waiting for the completion callback prior to loading ads", and suggests "adding an explainer preceding the call" to the ATT request. If the user grants permission, the SDK can use the IDFA in ad requests. — [Google: iOS privacy strategies](https://developers.google.com/admob/ios/privacy/strategies)
- Plugin ATT API: `trackingAuthorizationStatus()` returns authorized/denied/notDetermined/restricted (always "authorized" on Android and web), and `requestTrackingAuthorization()` exists since 5.2.0. — [plugin README](https://github.com/capacitor-community/admob)
- Opt-in rates: Adjust puts the industry-wide ATT opt-in rate (of users shown the prompt) at **35% in Q2 2025** (34.5% in Q2 2024). Playwire, citing Adjust, gives **38% for Q1 2026**. — [Adjust: ATT opt-in rates 2025](https://www.adjust.com/blog/att-opt-in-rates-2025); [Playwire: ATT guide](https://www.playwire.com/blog/mastering-idfa-opt-in-rates-the-complete-apptrackingtransparency-guide-for-ios-apps). Older AppsFlyer data showed non-gaming above gaming (42% vs 31%, 2021). Other vendors report different numbers because they define the rate differently. — [AppsFlyer newsroom](https://www.appsflyer.com/company/newsroom/pr/post-att-growth/)
- eCPM effect, from dated sources: PubMatic (2022) found about 2.7× eCPM for traffic with an IDFA versus without on iOS 14.5+. InMobi (2021) found limit-ad-tracking traffic eCPMs 37–42% lower. — [PubMatic 2022 infographic (PDF)](https://pubmatic.com/wp-content/uploads/2022/07/IDFA-Opt-In-Impact-Infographics-2022.pdf); [InMobi ATT analysis](https://www.inmobi.com/blog/att-and-ios-14.5-impact-analysis-initial-insights)
- Google's App Store disclosure for the iOS Mobile Ads SDK (page for v13.12.0) lists: crash logs (not linked), performance data (linked to user, used for ads/analytics), **Device ID** (advertising identifier, for third-party advertising and analytics), **advertising data**, **coarse location** (including from IP), and **other product interactions** (taps, video views). — [Google: iOS App Store data disclosure](https://developers.google.com/admob/ios/privacy/data-disclosure)
- "Google Mobile Ads SDK version 11.2.0 and higher supports privacy manifest declarations". Developers remain responsible for checking their disclosures. When using mediation, use adapter and SDK versions with manifests (e.g. AppLovin ≥12.4.1). — [Google: iOS data disclosure](https://developers.google.com/admob/ios/privacy/data-disclosure); [Google Ad Manager iOS data disclosure](https://developers.google.com/ad-manager/mobile-ads-sdk/ios/privacy/data-disclosure)
- Apple requires a privacy manifest **and signature** for SDKs on its "commonly used third-party SDKs" list. Google has about 24 entries on that list (count per a third-party breakdown). — [Apple: Third-party SDK requirements](https://developer.apple.com/support/third-party-SDK-requirements); [Singular: the 86 SDKs](https://www.singular.net/blog/privacy-manifest-sdks/)
- A developer reported App Store warnings even though the 11.2.0 xcframework contained a manifest. Xcode's privacy report didn't pick it up. The thread shows no resolution. — [google-admob-ads-sdk group: App Store warning for Privacy Manifest](https://groups.google.com/g/google-admob-ads-sdk/c/X-jq7_i-Hvc)
- 2.5.18: ads "must be appropriate for the app's age rating", must "allow the user to see all information used to target them for that ad (without requiring the user to leave the app)", and must not target on sensitive data. Apps with ads must "include the ability for users to report any inappropriate or age-inappropriate ads." — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

### Inferences
- **Two iOS strategies:**
  - **(a) No ATT.** Never call `requestTrackingAuthorization`, and leave out `NSUserTrackingUsageDescription`. Ads serve without the IDFA, with lower eCPM (roughly a third to half less, per the dated figures above). The privacy label still needs the SDK's data types. Whether they're marked "used to track you" depends on how Google uses them, so read Google's disclosure page carefully. Simplest review story.
  - **(b) ATT with a soft pre-prompt.** Expect roughly 35–40% opt-in industry-wide. Revenue upside only applies to those users. Set `NSPrivacyTracking = true`, list the tracking domains, and mark the relevant data types as tracking in both the manifest and the App Store label. Never gate features on the answer (5.1.2).
  For a small utility app, (a) is defensible, and (b) adds modest revenue at the cost of another permission prompt on top of the location, notifications and contacts prompts Trackside already asks for.
- **Prompt sequencing:** Trackside already asks for location (native plugin), notifications (on first trip save) and contacts (Friends). Adding ATT at first launch would stack prompts. Google's advice is to request ATT before loading the first ad. Showing banners only after a few sessions, or only once the map has loaded, would separate the prompts.
- **Ad reporting (2.5.18):** Google's native ads carry AdChoices, which lets users see why an ad appears and report it. The guideline says the *app* must offer a way to report ads. A "Report an ad" link in Settings that opens the support email is a cheap safeguard. This is inference: I found no Apple statement on whether AdChoices alone is enough.
- Location: Trackside has precise location permission for the map. The Android plugin's `coarseLocationCollectionEnabled` defaults to false, so leave it off to keep the location story simple ("location is used on the device only", per app/README.md). The privacy policy and labels would still have to add the SDK's IP-derived coarse location, which changes the README's current claim.

### Gaps
- I couldn't load Apple's live third-party SDK list to confirm that `GoogleMobileAds` and `GoogleUserMessagingPlatform` are on it, though they almost certainly are given Google's 24 entries.
- I found no current (2025–2026) eCPM-by-ATT-status data for non-gaming or travel apps. All eCPM-impact figures are from 2021–2022.
- I didn't fetch Apple's ATT documentation directly for the exact definition of "tracking" (data linked with third-party data for targeted ads, or shared with data brokers).

---

## 4. Google Play: Data safety, Families, Ads policy, UMP consent

### Takeaway
On Play, adding AdMob means updating the Data safety form (IP address, app interactions, diagnostics and device identifiers are all collected *and shared* for advertising, analytics and fraud prevention), following the Ads policy (no unexpected interstitials, every full-screen ad closable within 15s, no fake UI, no ads outside the app), and, if serving ads in the EEA, UK or Switzerland, a Google-certified consent message through UMP. Trackside isn't aimed at children, so it should declare an adult or general target audience to stay out of the Families policy.

### Cited Findings
- **Data safety (Google Mobile Ads SDK Legacy 25.6.0):** the SDK "collects and shares the following data types *automatically*" for "advertising, analytics, and fraud prevention purposes": IP address, user product interactions (launches, taps, video views), diagnostics (crash logs, launch time, hang rate, energy) and device or other identifiers (ad ID, app set ID). Data "is encrypted in transit using the Transport Layer Security (TLS) protocol". Ad ID collection can be turned off in the manifest. — [Google: Play Data safety disclosure](https://developers.google.com/admob/android/privacy/play-data-disclosure)
- **Ads policy:** apps "cannot force a user to click an ad". Ads that interfere with use must be "easily dismissible without penalty". Not allowed: full-screen ads with no way to dismiss them, false close buttons, ads where users normally tap, and ads triggered on going home or exiting. Interstitials that "appear unexpectedly" are not allowed. Neither are full-screen video interstitials before the splash or loading screen, or full-screen interstitials that **can't be closed after 15 seconds** (opt-in rewarded and non-full-screen banners are exempt). Ads must not imitate app or OS UI (e.g. notifications), and it must be clear which app shows them. Ads must suit the content rating. — [Play Policy: Ads](https://support.google.com/googleplay/android-developer/answer/9857753)
- **Families:** apps targeting children that monetize with ads must follow the Families Ads and Monetization requirements. If children are a target audience, the app must not transmit identifiers such as the ad ID for children or users of unknown age. — [Play Policy: Ads](https://support.google.com/googleplay/android-developer/answer/9857753); [Play Console Help: Advertising ID](https://support.google.com/googleplay/android-developer/answer/6048248?hl=en)
- **UMP:** prerequisites are an approved AdMob account and a published privacy message linked to the app ID. Call `requestConsentInfoUpdate()` on **every launch**, then `loadAndShowConsentFormIfRequired()`, and check `canRequestAds()` before requesting ads. If `getPrivacyOptionsRequirementStatus()` is `REQUIRED`, the app must show a visible entry point that calls `showPrivacyOptionsForm()`. Test regions include the EEA, UK and Switzerland. Gradle dependency: `user-messaging-platform:4.0.0`. — [Google: Android privacy / UMP](https://developers.google.com/admob/android/privacy)
- Plugin equivalents: `requestConsentInfo()` (returns `canRequestAds`), `showConsentForm()`, `showPrivacyOptionsForm()` and `resetConsentInfo()`. — [plugin README](https://github.com/capacitor-community/admob)

### Inferences
- Trackside's audience is mainly the US and Canada (Amtrak, VIA, Brightline, US commuter rail). EEA, UK and CH users are probably few, but consent is still required for any that turn up. Set up a GDPR message in AdMob's Privacy & messaging, and consider a US-states message (CCPA and others). Turning off serving in Europe isn't a practical alternative. Put "Privacy choices" in Trackside's Settings screen and show it only when UMP says it's required.
- Consent is cross-platform: the same UMP flow runs on iOS, where Google recommends showing the GDPR message first, then ATT. The plugin's consent helpers are documented as iOS helpers in the README summary, so check that they also run on Android in 8.x.
- The Play Data safety form currently lists location, contacts, account data and so on for app functionality. Adding ads means also ticking "shared" for these four categories, with advertising as a purpose. If ads come out of the build, the form can be reverted.

### Gaps
- I didn't fetch the Families Ads and Monetization policy text itself, or the Play "Target audience and content" rules on mixed audiences.
- I didn't confirm whether Google still requires a *Google-certified CMP* (UMP counts as one) for EEA/UK serving as of late 2026. That requirement started in January 2024 (from general knowledge, not re-verified here).

---

## 5. Apple App Review: ad rules and the "repackaged website" (4.2) risk

### Takeaway
The ad rules (2.5.18, 3.2.2(iii), 5.1.1, 5.1.2) are easy to meet with banners. The bigger review risk for Trackside is 4.2 and 4.2.2: it's literally the website's `index.html` inside a WebView. Its native features (geolocation plugin, local and push alerts, contacts friend-finder, universal links, haptics) are what lift it above a "repackaged website". Ads don't violate 4.2, but they could make a borderline case look worse to a reviewer.

### Cited Findings
- 4.2: "Your app should include features, content, and UI that elevate it beyond a repackaged website. If your app is not particularly useful, unique, or 'app-like,' it doesn't belong on the App Store." 4.2.2: apps "shouldn't primarily be marketing materials, advertisements, web clippings, content aggregators, or a collection of links." — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 3.2.2(iii), unacceptable: "Artificially increasing the number of impressions or click-throughs of ads, as well as apps that are designed predominantly for the display of ads." — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 2.5.18: ads only in the main app binary, not in extensions, widgets, **notifications**, App Clips or watchOS apps. Interstitials must be clearly marked as ads, must not trick users into tapping, and need easily visible close or skip buttons. A way to report ads is required. — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.1(i): the privacy policy must name third parties that receive user data, "such as analytics tools, advertising networks and third-party SDKs", and confirm they give equal protection. — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Kids: 1.3 and 5.1.4 bar third-party advertising in Kids Category apps except in limited cases. — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

### Inferences
- **Does adding ads raise review risk?** Modestly. The reviewer sees a WebView app *plus* banner ads, and the 4.2 case for Trackside rests on its native features. To lower the risk, launch v1 without ads (as the AdMob readiness review requires anyway: the app must be published first), then add banners in an update. Mention the native features in App Review notes, and keep the ad small and clearly separate from the UI.
- **Trip-alert notifications must never carry ads or promotional content** (2.5.18 bans ads in notifications, and 4.5.4 bars using push for promotion without opt-in, from general knowledge).
- If home-screen widgets or a Live Activity are added later, they must stay ad-free.
- Unofficial data and trademarks (Amtrak, VIA, Brightline names, Metrolink terms limited to internal use, per app/README.md): monetizing with ads may weaken an "internal or non-commercial" reading of some feed terms. Check each data provider's terms for commercial use before turning ads on. This is inference: I didn't re-read the feed terms.

### Gaps
- No public data on rejection rates for Capacitor or WebView apps with ads versus without. Evidence is anecdotal at best, and I didn't find reliable sources.
- I only read 2.5.18 and the other guideline text up to section 5.2.5. Later sections (e.g. 5.3–5.6) weren't read, but are unlikely to affect banner ads.

---

## 6. Alternatives and complements: "Remove ads" IAP, subscriptions, tip jar, and store commissions

### Takeaway
Anything that unlocks a digital feature in the app, including "remove ads", must use Apple IAP and Google Play Billing. Tips paid in the app must also go through IAP on iOS. With both stores' small-business rates, the developer keeps about 85%. A one-time "Remove ads" purchase (or a "Supporter" tip that also removes ads) pairs naturally with banners, and accounts let the entitlement sync between web and app if you want.

### Cited Findings
- Apple 3.1.1: unlocking "features or functionality within your app (… subscriptions, … access to premium content, or unlocking a full version)" must use in-app purchase. "Apps may use in-app purchase currencies to enable customers to 'tip' the developer". — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple 3.1.3 intro: apps in that section can't encourage purchase methods other than IAP inside the app, "except for apps on the United States storefront and as set forth in 3.1.1(a) and 3.1.3(a)". — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- 5.1.1(ii): "Paid functionality must not be dependent on or require a user to grant access to this data". — [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- Apple Small Business Program: 15% commission (instead of 30%) for developers earning under $1M a year. You must enroll, and reapply each year. — [Apple: Small Business Program](https://developer.apple.com/app-store/small-business-program/); [RevenueCat: Small Business Program](https://www.revenuecat.com/blog/engineering/small-business-program)
- Google Play: 15% on the first $1M of yearly earnings, and 15% on auto-renewing subscriptions from day one. A guide checked in October 2026 says some markets (e.g. the UK) have moved to a newer schedule (10% service fee + 5% billing fee on the first $1M). — [RevenueCat: app store fees](https://www.revenuecat.com/blog/engineering/app-store-fees); [Magora: Small Business Program (Oct 2026)](https://magora-systems.com/app-store-small-business-program/)

### Inferences
- **"Remove ads" IAP:** a non-consumable on both stores. On Capacitor this needs a purchases plugin (e.g. RevenueCat's Capacitor SDK or a community in-app-purchase plugin; not researched here). Because Trackside has accounts, the worker could record the entitlement, so a purchase on one platform could remove ads on the other. Apple allows honoring purchases made elsewhere, but can't require them to be made elsewhere (3.1.3(b) multiplatform rules, from general knowledge).
- **Tip jar:** consumable IAPs ("Buy the conductor a coffee"). Simple, ad-free, and it matches the tone of a free hobby app. Many small utility apps earn as much from tips as from banners at low DAU, but I found no source for that, so treat it as a hypothesis.
- **Subscriptions** only make sense with ongoing premium value (e.g. more push alerts, history, multiple saved trips). The store review bar for subscriptions is higher (clear value, restore purchases, terms links).
- **Web vs app:** on the US storefront, after the 2025 Epic ruling reflected in the 3.1.3 wording above, iOS apps may link out to web payment. A "Support Trackside" link to a web tip page (Stripe or Ko-fi) is now possible for US users with no Apple commission. This is inference from the guideline wording, so check the current 3.1.1(a) and 3.1.3 details before relying on it.

### Gaps
- I couldn't confirm the current (Dec 2026) Google Play fee schedule for the US. The sources conflict on which markets have moved to the new fees.
- I didn't research Capacitor IAP plugins (RevenueCat Capacitor, `cordova-plugin-purchase`, Capawesome purchases) or how well they support Capacitor 8.
- No sourced revenue estimate (banner eCPM for travel and utility apps in the US/CA) was gathered here. A sibling research task may cover it.
