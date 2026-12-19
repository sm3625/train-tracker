# Ad revenue economics for a small, free US/Canada transit/train-tracking web + mobile app (Trackside)

Research date: December 2026. Most hard numbers are vendor or blog figures from 2025–2026. Few independent, audited benchmarks exist for non-gaming apps. Each number has a source next to it; anything older than 2024 is labelled.

## 1. Current (2025–2026) eCPM ranges and fill rates for US/Canada traffic, by format

### Takeaway
US and Canadian mobile traffic sits in the top pricing tier. Banners pay roughly $0.50–$1.50 eCPM, interstitials about $5–$8, and rewarded video about $15–$30. App-open ads pay several times what native ads pay. With 80%+ Tier-1 traffic, fill is high (85–95%). Utility apps price below games. Banners, the only "polite" format for a map UI, are by far the lowest-paying format.

### Cited Findings
- AdMob Tier-1 eCPM (Tier 1 = US, UK, Canada, Australia, Germany, France, Japan): banner **$0.50–$1.50**, interstitial **$5.00–$8.00**, rewarded video **$15.00–$30.00**. Global averages: banner $0.20–$0.80, interstitial $2.50–$5.00, rewarded $8–$18. Dated Sept 17, 2025. — [Playwire, AdMob eCPM Benchmarks](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect)
- Fill rate by traffic mix: 80%+ Tier-1 → **85–95%**; 50% Tier-1 → 70–85%; 20% Tier-1 → 50–70%. — [Playwire, AdMob eCPM Benchmarks](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect)
- Playwire's revenue calculator applies a **−20% adjustment for Productivity/Utility** apps and +25% for gaming, and assumes 70–90% fill. Dated Oct 1, 2025. — [Playwire, AdMob Revenue Calculator](https://www.playwire.com/blog/admob-revenue-calculator-estimate-your-apps-earning-potential)
- Indie-developer "typical" ranges: banner $0.50–$2.00, interstitial $3–$12, rewarded $8–$25, **native $2–$8**. AdMob fill 85–99%. Mediation typically adds 20–50% to eCPM. Q4 eCPMs run 40–80% above the annual average. COPPA-restricted ads earn 40–60% less. Dated Feb 1, 2026; a single author with no disclosed method. — [cos-go indie ad revenue guide](https://cos-go.com/en/blog/indie-developer-ad-revenue-optimization/)
- On the Vungle/Liftoff exchange for **non-gaming** apps, **app-open ads average ~8× the eCPM of static native ads** (second only to rewarded), and in-line ads ~2× native. No absolute dollar figures are given. Dated April 22, 2025. — [Liftoff Non-Gaming Ad Monetization Trends](https://liftoff.ai/?p=34344)
- A US app-open eCPM "yearly peak" of **$10.51 (March 2024, MonetizeMore data)** is cited in a Playwire benchmark table. It is unclear whether this covers non-gaming apps. — via search summary of [Playwire](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect); not independently verified
- An older baseline: US Android banner eCPM ≈ **$0.60** (2021–2022 data, OLD). — [Udonis](https://www.blog.udonis.co/mobile-marketing/mobile-apps/ecpms)
- Appodeal's Q4 2024 report (games-focused) found that rewarded has the highest eCPM globally, banners the lowest in every region, and interstitials dominate in North America. — [Appodeal Q4 2024 eCPM report](https://appodeal.com/blog/mobile-ecpm-report-app-ad-monetization-worldwide-performance)
- Google publishes no fixed US benchmark. AdMob's in-console "eCPM Trends" report compares an app with category peers over the last 14 days only. — [AdMob Help](https://support.google.com/admob/answer/14659812)
- Banner refresh: AdMob allows custom banner refresh of **30–150 s** (or Google-optimized, which Google recommends). Ad Manager mobile allows 30–120 s. — [AdMob Help: refresh](https://support.google.com/admob/answer/3245199); [Ad Manager Help](https://support.google.com/admanager/answer/6022114)

### Inferences
- For Trackside's mostly US/Canada audience, use roughly $0.50–$1.50 for banners and $4–$8 for interstitials (after the utility discount) as planning numbers. Assume fill near 85–95%.
- Rewarded ads pay the most per impression but need a reason for users to opt in (for example "watch an ad to unlock X for 24h"). A free tracker has few natural rewards, so impression volume would be tiny.
- App-open ads pay well but sit directly in the way of a "where is my train" check. That conflicts with the core use case (see §6 on Moovit backlash).
- Banner refresh every 30–60 s means long map-watching sessions can produce many banner impressions (e.g., a 20-minute session ≈ 20–40 impressions). This is the one place a map-heavy UI helps volume. The viewability and engagement concerns in §2 still apply.

### Gaps
- I found no published 2025–2026 US-specific absolute eCPM for **native** or **app-open** ads in **non-gaming / utility / travel** apps. AppLovin MAX and ironSource/Unity publish little non-gaming data.
- I found no Canada-only figures. Canada is lumped into Tier 1, and its eCPMs are probably somewhat below the US, but I found no source for that.
- I found no travel/navigation-category eCPM data.

## 2. Page RPM / session RPM for utility and travel/maps web traffic; effect of short sessions and map-heavy UIs

### Takeaway
No authoritative page-RPM benchmark exists for travel or "tool" sites. Blog and vendor estimates for travel content cluster around **$2–$8 page RPM** on AdSense, and premium networks claim higher. A single-page map app produces about one "pageview" per visit and has little scrollable content. Its revenue therefore depends on the number of ad slots, viewability and (allowed) refresh, not on page depth.

### Cited Findings
- Non-commercial travel content earns roughly **$4–$6 AdSense RPM**. Affiliate links to booking platforms usually earn more than display ads for travel. — [Publift, best AdSense niches](https://www.publift.com/blog/best-adsense-niches) (vendor; method undisclosed)
- Lifestyle/travel blogs: average CPC $0.10–$0.30, **RPM $2–$8**. — [Ranktracker](https://www.ranktracker.com/blog/which-niches-have-the-highest-rpm-in-adsense)
- Generic site-wide US RPM is quoted as **$20–$50** by Ranktracker and **$12–$35** by a 2026 blog. Both are unsourced and probably reflect content-heavy, high-intent sites, so they likely overstate a map tool. — [Ranktracker, payment trends by country](https://ranktracker.com/blog/adsense-payment-trends-by-country); [passiveincomeideazz 2026](https://passiveincomeideazz.blogspot.com/2026/01/adsense-rpm-explained-complete-guide.html)
- Raptive claims travel creators who switched to it in 2025 saw an average **103% RPM lift** (vendor claim). Note: networks like Raptive and Mediavine have traffic minimums, so a small hobby site would not qualify. — [Raptive travel creators](https://raptive.com/travel-creators/)
- AdSense ad-session RPM = earnings ÷ ad sessions × 1,000. A session ends after 30 min inactivity or at midnight PT. **Google said it would retire session-related metrics in AdSense from September 2025.** — [AdSense Help](https://support.google.com/adsense/answer/6373314)
- Single-page bounces lose the extra pageviews that would otherwise carry ads. Engagement time feeds into what advertisers bid. — [Ezoic](https://www.ezoic.com/blog/higher-website-rpms-mean-lower-ad-revenue)
- Ads that are not in view long enough draw lower bids (viewability). — [Clickio](https://blog.clickio.com/six-tips-to-increase-session-rpm/)
- Playwire suggests that single-purpose tools can still make meaningful revenue from one-page sessions. It recommends refreshes triggered by engagement signals (time on page, interactions) for single-page apps. — [Playwire, session RPM vs page RPM](https://www.playwire.com/blog/session-rpm-vs-page-rpm-which-metric-is-lying-to-you-about-your-real-revenue)
- Flightradar24, the closest analogue to a live-map tracker web app, runs its free tier on ads through **Google Ad Manager + Open Bidding**, not plain AdSense, at about 4 million daily users (2023). — [Google publisher story: Flightradar24](https://google.co.jp/ads/publisher/stories/flightradar24)

### Inferences
- For Trackside web, plan on **$1–$5 per 1,000 visits** with 1–2 AdSense units on a single map view. This is my estimate, below blog travel RPMs, because the app has no article content, few slots, and a mobile-heavy audience. With well-placed, policy-compliant refresh during long map sessions it could reach the $5–$10 range.
- Short "where's my train" checks (under 30 s) may not even register viewable impressions. Long railfan map sessions are where web display money would come from.
- Content-based contextual targeting will be weak because there is little text on the page. Bids rely more on audience/cookie data, which privacy limits are eroding.

### Gaps
- I found no published RPM for map/live-tracker web apps specifically.
- I could not confirm AdSense's exact current policy on refreshing ads in single-page apps (route/content changes). It needs checking against the AdSense program policies before implementation.
- I could not verify whether AdSense session metrics were actually retired in Sept 2025.

## 3. Worked examples / published revenue disclosures from indie developers

### Takeaway
Real indie disclosures are rare and mostly tiny. The best concrete one shows a ~12-DAU utility/game portfolio earning about $5/month. Indie guides put ad ARPDAU at **$0.01–$0.10** (mixed formats), and **banner-only** apps at roughly **$1–$10/day per 1,000–5,000 DAU**. Utility apps with banners land at the bottom of every range.

### Cited Findings
- Build-in-public post (April 20, 2026): a 7-app portfolio with **714 lifetime downloads, ~12 total DAU**, earned **$0.91 in month one** (Feb 2026), then about $0.19/day (~$5–6/month). Blended eCPM **$8.57**. The PDF-converter utility (371 downloads, 1 DAU, banner-heavy) made **$0.27 in 7 days**. The typing game (8 DAU, interstitial-style, 60 impressions from 66 sessions) made $0.88 in 7 days. The author's point: "the better your utility app works, the less time users spend in it." — [Build in Public: AdMob reality](https://portfolio-site-ab3.pages.dev/blog/admob-reality)
- Indie guide (Feb 2026), revenue by scale:
  - 1,000–5,000 DAU: **banner-only $1–$10/day**, mixed formats $5–$25/day ($30–$750/mo)
  - 5,000–20,000 DAU: banner-only $10–$40/day, mixed $25–$100/day ($750–$3,000/mo)
  - 20,000–100,000 DAU: mixed $100–$500/day ($3,000–$15,000/mo)
  - The same guide says many indie apps fall below these ranges, especially early on.
  - Author's own (game) case: 2-network mediation raised eCPM 35%; December revenue was ~2× January's; cutting interstitial frequency (none in first session, ≥4 min apart) **improved retention 45%**.
  - [cos-go indie ad revenue guide](https://cos-go.com/en/blog/indie-developer-ad-revenue-optimization/)
- Playwire projection for a **5,000-DAU utility app with 60% Tier-1 traffic**: optimistic $75–125/day, conservative $50–90/day, poor $25–75/day. This is a vendor projection and looks high next to the indie disclosures; it implies an ARPDAU of $0.005–$0.025. — [Playwire, AdMob eCPM Benchmarks](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect)
- Utility apps average about **0.8 sessions per user per day**, against 4–5 for games, which caps impression volume. — [Playwire, AdMob Revenue Calculator](https://www.playwire.com/blog/admob-revenue-calculator-estimate-your-apps-earning-potential)
- One reported finance app at ~13,000 DAU got ~99% of income from ads. The same source warns that apps with similar user counts earn "radically different" amounts (no dollar figure). — via [youcanbuildtech AdMob study](https://youcanbuildtech.com/studies/how-much-money-can-you-make-with-google-admob/) (search snippet; not fully verified)

### Inferences — illustrative revenue model for Trackside (my calculations, not sourced figures)
Assumptions, all stated as assumptions:
- DAU/MAU ("stickiness") of **~20%**, plausible for a commuter + railfan tool. Commuters may push it higher (30%+), occasional Amtrak riders lower (~10%). I found no source for transit-app stickiness.
- **Banner-only** mobile ARPDAU ≈ **$0.001–$0.005**. Derived from 1–3 sessions/day × 1–3 refreshed banner impressions/session × ~90% fill × $0.50–$1.50 eCPM; this matches the guide's banner-only $1–$10/day at 1k–5k DAU.
- **Banner + capped interstitial** (e.g., ≤1 per day, never before showing train data) ARPDAU ≈ **$0.005–$0.02**.
- **Web** (AdSense, 1–2 units): **$1–$5 per 1,000 visits**, assuming ~6 visits per MAU per month.

| MAU | DAU (20%) | Mobile banner-only / mo | Mobile banner + light interstitial / mo | Web display only (6 visits/MAU/mo) / mo |
|---|---|---|---|---|
| 1,000 | 200 | ~$6–$30 | ~$30–$120 | ~$6–$30 |
| 10,000 | 2,000 | ~$60–$300 | ~$300–$1,200 | ~$60–$300 |
| 50,000 | 10,000 | ~$300–$1,500 | ~$1,500–$6,000 | ~$300–$1,500 |
| 100,000 | 20,000 | ~$600–$3,000 | ~$3,000–$12,000 | ~$600–$3,000 |

- Use the lower half of each range as the realistic case. Utility-category discounts, short sessions, Apple ATT limiting iOS personalization, and indie under-performance (per the guides) all push down. Q4 lifts revenue, January drops it.
- At **1k MAU**, ads would earn coffee money (single to low double-digit dollars per month). That is probably less than Apple's $99/yr developer fee plus hosting, and not worth the UX cost.
- Break-even against typical hobby infrastructure ($20–$100/month) happens somewhere around **5k–20k MAU** with banners only.

### Gaps
- I found **no** published revenue disclosure from an indie transit or train-tracker app.
- I found no Reddit (r/androiddev, r/iOSProgramming, r/SideProject) thread with verifiable 2025–2026 DAU-plus-revenue numbers for utility apps. Searches did not surface them.

## 4. How established transit / tracker apps monetize (ads vs subscriptions; results; backlash)

### Takeaway
Dedicated transit apps in North America have largely moved **away from ads toward subscriptions and B2B/agency revenue**. Transit is ad-free with Royale, and Citymapper charges to remove ads. Moovit is the big ad-heavy exception and draws heavy ad complaints. Flightradar24 is the strongest analogue for "free live map with ads + paid tier + data sales". Indie Amtrak trackers mostly use freemium subscriptions rather than ads.

### Cited Findings
- **Transit (Montreal):** launched **Royale in 2021** at **$4.99/month or $24.99/year**. Core features stay free. Transit says it does not run ads or sell data. Agencies can gift Royale to riders. — [Mass Transit Magazine](https://www.masstransitmag.com/technology/passenger-info/mobile-applications/article/21234959/transit-launches-subscriptionbased-royale); [Royale FAQ](https://help.transitapp.com/article/362-royale-faq); [Royale factsheet (2021)](https://blog.transitapp.com/wp-content/uploads/2021/08/royale-factsheet.pdf)
  - RTD Denver announced in 2025 that agency-paid free Royale access for its riders was ending. — [RTD news 2025](https://www.rtd-denver.com/community/news/2025/free-premium-access-to-third-party-mobile-application-no-longer-available-to-rtd-customers)
- **Citymapper:** in May 2023 it made former Club features free for all and kept a **$1.49/month ($9.99/yr) subscription to remove ads** (OLD, 2023). — [TechCrunch 2023](https://techcrunch.com/2023/05/02/citymapper-lowers-the-paywall-for-premium-features-but-keeps-a-monthly-subscription-for-removing-ads)
  - 2019: **£5.8M revenue, net losses >£9M** (OLD). Via acquired it in 2023. — [Wikipedia: Citymapper](https://en.wikipedia.org/wiki/Citymapper); [Yahoo Finance](https://uk.finance.yahoo.com/news/citymapper-losses-widen-7-4m-163259079.html)
- **Moovit (Intel-owned):** runs a location-targeted display + video ad platform. — [AdExchanger](https://www.adexchanger.com/data-exchanges/location-data-is-the-main-driver-for-transit-app-moovits-new-ad-platform/)
  - Using Vungle "In-Line Ads", Moovit got **+17.8% eCPM, +18.4% revenue, +22.6% ARPDAU** (2025). — [Liftoff](https://liftoff.ai/?p=34344)
  - User backlash: reviews describe full-screen and 10-second video ads interrupting navigation. One reviewer accepts banners and "maybe a full screen ad after you've gotten to where you need to go." An AI-generated review analysis claims ~70% of feedback mentions ads; that figure is low reliability. — [Sikayetvar](https://www.sikayetvar.com/en/moovit-us/moovits-excessive-ads-interrupt-navigation-and-ruin-user-experience); [OnClarity](https://www.onclarity.com/leaderboard/insight/moovit); [Trustpilot CA](https://ca.trustpilot.com/review/moovit.com)
- **Flightradar24:** 2024 revenue **SEK 418.8M (~US$41M)**, from ads + subscriptions + B2B data. — [Wikipedia: Flightradar24](https://en.wikipedia.org/wiki/Flightradar24)
  - "Most of our users are on the free tier," funded by ads served through Google Ad Manager + Open Bidding, at ~4M daily users (2023). — [Google publisher story](https://google.co.jp/ads/publisher/stories/flightradar24)
  - Claims 1,000,000+ subscribers. — [Flightradar24 Premium](https://www.flightradar24.com/premium/)
  - In 2026 it added Opti Digital as a demand source for incremental ad revenue. — [ExchangeWire, Jan 2026](https://www.exchangewire.com/blog/2026/01/28/flightradar24-unlocks-incremental-revenue-with-opti-digital-demand-hub/)
- **Amtrak/train tracker apps:**
  - **Amtraker** is listed as a free Amtrak/VIA/Brightline tracker with a 5.0 rating. Its ad status was not confirmed. — [App Store: Amtraker](https://apps.apple.com/us/app/id6758903803)
  - **Train Tracker Pro** (OMF Solutions) is free with a subscription (weekly/monthly/yearly; 7-day trial) for live data, history, alerts and Live Activities. — [App Store: Train Tracker Pro](https://apps.apple.com/us/app/id6746733002)
  - **Amtrak Destinations** sells a **"Remove Ads" IAP for $0.99**, so it does show ads. — [App Store: Amtrak Destinations](https://apps.apple.com/app/id6450615627)

### Inferences
- The market pattern for North American transit tools is: free core, **no or minimal ads**, and money from an optional paid tier, tips, or agency/B2B deals.
- Trackside's direct competitors (Amtraker, Transit) are free and ad-light or ad-free, so adding intrusive ads risks pushing users to them.
- A **"remove ads" IAP** or small **supporter subscription** (Citymapper-style $1–$2/mo, or Amtrak Destinations' $0.99) is the common hybrid.
- At Flightradar24's scale (millions of DAU), ads clearly fund the free tier. At hobby scale, they do not move the needle the same way.

### Gaps
- I could not verify whether **Dixieland Software's "Train Tracker"** exists under that developer name, or how it monetizes. Searches returned other apps.
- Moovit's ad revenue figures are not public.
- I did not confirm Amtraker's ad status directly from the listing.

## 5. ARPDAU benchmarks for utilities / travel / navigation

### Takeaway
The only explicit figures are vendor and indie estimates of **$0.01–$0.10 ARPDAU** for ad-supported utility and indie apps. Some of these include IAP. **Banner-only** utility apps realistically land at **~$0.001–$0.005**. I found no travel- or navigation-specific ARPDAU benchmark.

### Cited Findings
- Utility apps typically earn **~$0.02–$0.10 ARPDAU** (ads + premium upgrades combined; method unknown). — [Adapty glossary](https://adapty.io/glossary/arpdau/)
- Indie ad-supported apps: **$0.01–$0.10 ARPDAU** (2026). — [cos-go guide](https://cos-go.com/en/blog/indie-developer-ad-revenue-optimization/)
- The banner-only guide figures ($1–$10/day at 1,000–5,000 DAU) imply **~$0.0002–$0.01 ARPDAU**; that is my arithmetic from [cos-go](https://cos-go.com/en/blog/indie-developer-ad-revenue-optimization/).
- Definitions differ between sources. Google's ARPDAU includes IAP as well as ads. RevenueCat's "Ad ARPDAU" uses ad-monetized customer days. Benchmarks are therefore not directly comparable. — [AdMob Help](https://support.google.com/admob/answer/10200963); [RevenueCat docs](https://www.revenuecat.com/docs/dashboard-and-metrics/charts/ad-arpdau-chart.md)
- Moovit's in-line ad test raised ARPDAU **+22.6%**, but the baseline was not disclosed. — [Liftoff](https://liftoff.ai/?p=34344)

### Inferences
- For planning, use **$0.002–$0.005 ad ARPDAU** with banners only and **$0.005–$0.02** with a light interstitial or app-open. The $0.02–$0.10 range assumes game-like session counts or full-screen-heavy ad loads that don't fit a tracker.

### Gaps
- I found no Sensor Tower / data.ai / Appfigures ARPDAU data for the Navigation or Travel categories in 2024–2026 (paywalled or not surfaced).

## 6. Effect of ads on retention, ratings and uninstalls

### Takeaway
The evidence is thin and conflicted, and most of it comes from games and ad-industry vendors. The consistent signals: **disruptive full-screen ads hurt sessions and retention**, while well-capped or opt-in ads do little harm. In transit apps specifically, intrusive ads are the dominant complaint in Moovit reviews.

### Cited Findings
- Deloitte + Google AdMob study (games): **disruptive ad features increased negative feelings, shortened sessions and raised quit rates**. 72% of gamers who saw high-quality ad experiences kept playing. — [Deloitte](https://www.deloitte.com/us/en/industries/tmt/articles/improve-mobile-game-advertising.html)
- Academic exploratory study (games): only a weak relationship between ads and user-level retention; game-specific effects dominate. — [AAAI AIIDE paper](https://ojs.aaai.org/index.php/AIIDE/article/download/12906/12754/16423)
- Vendor claim (Tapjoy, OLD/undated): completing one full-screen interstitial in week one raised 30-day retention 300% above average. This is a correlation claim from an ad vendor and is likely selection bias. — [GamesBeat](https://gamesbeat.com/?p=139366)
- Liftoff: Audiomack's app-open ads raised Tier-1 revenue per request by 50% "with no noticeable retention or churn impact" (vendor case study, 2025). — [Liftoff](https://liftoff.ai/?p=34344)
- Indie case: reducing interstitial frequency (none in the first session, ≥4 min apart) **improved retention by 45%**. — [cos-go](https://cos-go.com/en/blog/indie-developer-ad-revenue-optimization/)
- Baseline churn: more than 1 in 2 installed apps are uninstalled within 30 days, most on day one (not ad-specific). — [AppsFlyer](https://www.appsflyer.com/?p=469138)
- Over 90% of app users want a free app experience (vendor framing that favors ads over paywalls). — [Liftoff](https://liftoff.ai/?p=34344)
- Transit-specific: Moovit reviews complain of full-screen and video ads blocking navigation, covered routes, and forced app-install ads. — [Sikayetvar](https://www.sikayetvar.com/en/moovit-us/moovits-excessive-ads-interrupt-navigation-and-ruin-user-experience); [Trustpilot CA](https://ca.trustpilot.com/review/moovit.com)

### Inferences
- For a "where is my train" check, any ad shown **before** the answer (app-open, interstitial on launch) directly hurts the core job, and is the pattern users complain about in Moovit.
- A small banner placed away from the map controls, or ads only in secondary screens (trip planner results, station pages), is the low-risk option.
- An opt-in "remove ads / support the developer" purchase limits the damage to ratings.
- Small hobby apps rely on App Store ratings and word of mouth in railfan communities. A ratings drop could cost more in growth than the ads earn at under 10k MAU.

### Gaps
- I found no controlled, non-gaming study that quantifies uninstall or rating changes caused by adding ads.
- I found no data on rating changes after transit apps added ads.
