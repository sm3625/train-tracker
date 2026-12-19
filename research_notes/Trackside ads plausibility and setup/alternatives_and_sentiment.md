# User sentiment toward ads in transit/tracker apps, and monetization alternatives for Trackside

Research date: 2026-12-19. Scope: US/Canada, small free unofficial train tracker (web + Capacitor iOS/Android), solo developer. Many sources are app store listings, vendor blogs or third-party aggregators; reliability is flagged inline.

## How do riders and railfans react to ads in transit/tracker apps?

### Takeaway
The Amtrak-tracker niche is crowded with free indie apps that advertise "no ads" as a headline feature, so ads put Trackside at a disadvantage against direct substitutes. The big transit apps that avoid backlash (Transit) do it by having no ads and paywalling extras. The apps with the loudest ad complaints (Flightradar24, Moovit) use full-screen or interstitial formats. Small trackers that add a banner don't appear to draw much visible backlash, but the evidence is thin.

### Cited Findings
- **Competing Amtrak trackers market "no ads" as a selling point.** TrackWatch (iPhone) says it has "no ads, no account, no data collection" and has in-app purchases. Trakam says it has no ads. TrainTrax.live (web) says "No ads, accounts, or tracking", free and with no login. — [TrackWatch App Store](https://apps.apple.com/us/app/trackwatch-amtrak-trains/id6794655346); [Trakam](https://apps.flymedia.us/trakam/); [TrainTrax.live](https://www.traintrax.live/) (via search-result summary of self-descriptions)
- **Amtraker (Piero Maddaleni), the best-known community tracker, is listed as an "easy and free to use" Amtrak, VIA Rail and Brightline tracker.** Its API is credited by other apps such as Train Tracker Pro. I couldn't confirm whether it has ads or a tip jar. — [Amtraker App Store](https://apps.apple.com/us/app/id6758903803); [Train Tracker Pro](https://apps.apple.com/us/app/id6746733002)
- **One indie tracker did add ads.** TrainTrack, a small indie Amtrak tracker, says in its v1.0.1 notes (06/16/2024) that it "Added ads to support the developer". Its privacy label lists third-party advertising data (User ID, Device ID, Advertising Data). It is rated 4.6/5 from 12 ratings, and none of the visible reviews mention ads. The sample is too small to show tolerance. — [TrainTrack App Store](https://apps.apple.com/us/app/traintrack-train-tracker/id6503912524)
- **Another indie tracker uses donation prompts.** AmTrack (Quinn Patwardhan) release notes say donors no longer receive donation prompts. — [AmTrack App Store](https://apps.apple.com/us/app/id6449875541) (via search summary)
- **Transit (Transit App Inc.) avoids ads.** Its FAQ says "We don't blast you with ads" and that it doesn't sell user data. It monetizes through Royale, a subscription. — [Transit Royale FAQ](https://help.transitapp.com/article/362-royale-faq)
- **Transit's freemium limits are what draw complaints.** A Dec 2024 r/transit thread titled "The Transit app is getting obnoxious" is about Royale upsells and paywalled lines. Commenters defended the app because it has no ads, and some noted that their agencies give riders free Royale. I couldn't load the thread itself, so this comes from search snippets. — [r/transit thread (mirror)](https://axebps-redlib.hf.space/r/transit/comments/1heflqa/the_transit_app_is_getting_obnoxious/m24ky0e/?context=3)
- **Flightradar24 draws repeated complaints about intrusive full-screen ads.** Trustpilot reviewers say the ads are "deliberately designed to be difficult to close". An App Store review is titled "Ads make app unusable", and aggregators report that even paying subscribers complain. Reviewers also object to features moving behind Silver/Gold. Some long-time Silver subscribers are happy. — [Trustpilot](https://fr-be.trustpilot.com/review/www.flightradar24.com); [App Store](https://apps.apple.com/us/app/id382233851?l=en-us); aggregator summary at [justuseapp](https://justuseapp.com/en/app/382233851/flightradar24-flugradar/reviews) (aggregators are lower reliability)
- **Moovit:** aggregator summaries describe heavy ad complaints, but those pages look like AI-generated review digests. Treat as weak evidence. — [OnClarity Moovit](https://www.onclarity.com/leaderboard/insight/moovit)
- **Citymapper added ads "after years without them"** and now sells ad removal as its Club subscription (see the hybrid-model section). — [TechCrunch 2023](https://techcrunch.com/2023/05/02/citymapper-lowers-the-paywall-for-premium-features-but-keeps-a-monthly-subscription-for-removing-ads)
- **Railfan legacy tools have been free for years.** Dixieland Software's Amtrak Status Maps is described as "a free service". Railfans have been used to free, ad-light hobby tools for a long time. — [CleanTechnica 2013](https://cleantechnica.com/2013/10/11/transit-ease-amtraks-interactive-google-powered-real-time-ish-status-map/); [Amtrak Unlimited forum thread](https://amtraktrains.com/threads/status-of-amtrak-status-maps-dixielandsoftware.55747/page-5)

### Inferences
- Trackside can be replaced in one tap by several free, ad-free trackers, some of which run on the same community data sources. An intrusive ad format is more likely to send users to a competitor than to bring in meaningful revenue.
- Complaints focus on full-screen or interstitial ads, ads that are hard to dismiss, and ads that persist after paying. Upsell nags are a second source, as in Transit's case. A small static banner is far less likely to cause backlash.
- "No ads, no tracking" is a positioning claim competitors use. If Trackside adds tracking-based ad SDKs, it also gives up the privacy claim and needs an "Advertising / third-party tracking" privacy label on iOS. This is inferred from the TrainTrack label.

### Gaps
- I didn't retrieve any direct r/Amtrak, r/railfans, r/nycrail or r/androidapps threads about ads in train trackers. The search returned app listings instead of Reddit.
- I couldn't confirm Amtraker's monetization (ads, tips or none).
- I found no quantitative data, such as rating drops or churn, measuring the effect of adding ads to a small transit utility.

## Alternatives and their real-world results (freemium, one-time unlock, tips, affiliates, sponsorships, data licensing)

### Takeaway
Freemium subscriptions convert about 2% of downloads at the median. Tip jars convert far less, often well under 1%, but they fit an enthusiast audience and add no UX friction. Rail-ticket affiliate income in the US/Canada is weak because neither Amtrak nor VIA Rail runs a clear public affiliate program. Hotel affiliates (Expedia up to ~4%) are the realistic travel-affiliate option.

### Cited Findings
**Subscriptions / freemium benchmarks (RevenueCat)**
- **Download-to-paid by Day 35 (2026 report):** hard-paywall apps have a median of 10.7%, down from 12.1% in 2025. Freemium apps have a median of 2.1% (2.2% / 2.18% in 2025). — [RevenueCat 2026 benchmarks blog](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026); [Rocketship summary of 2025 report](https://www.rocketshiphq.com/revenuecat-state-of-subscription-apps-2025-summary/)
- **Trial-to-paid:** trials of 17–32 days convert at a 42.5% median, versus 25.5% for trials under 4 days. The 2025 category trial-to-paid median for Travel was reported at 48.7% (secondary source). — [RevenueCat 2026 blog](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026); [Subscription Insider on 2025 report](https://subscriptioninsider.com/article-type/news/revenuecats-state-of-subscription-apps-2025-report-ais-dominance-retention-challenges-and-the-shift-away-from-pure-subscriptions)
- **Cancellation timing:** 35% of annual-plan cancellations happen in Month 1. Google Play billing errors cause 31% of cancellations, versus 14% on the App Store. Top-quartile apps grew MRR 80%+ year on year, while bottom-quartile apps lost more than 33%. — [RevenueCat 2026 blog](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)
- **Broad in-app purchase rate:** an AppsFlyer study of more than 100M devices found only about 5.2% of mobile users ever make an in-app purchase. — [Braze IAP stats](https://www.braze.com/blog/in-app-purchase-stats/); [Quartz](https://qz.com/720635/almost-nobody-pays-for-virtual-goods-in-apps-but-those-who-do-shell-out-a-lot) (older data)

**Transit-app precedents**
- **Transit Royale:** priced by region (annual plans "come down to a couple bucks a month" with a one-week trial). It unlocks full departures and vehicle tracking for all lines, more trip results, themes, icons and map icons. Free users keep the trip planner (3 results), at least 3 lines plus nearby lines, accounts and favorites. Transit also offers free "community subscriptions" for riders who can't pay, and some agencies sponsor free Royale for their riders. — [Transit Royale FAQ](https://help.transitapp.com/article/362-royale-faq)
- **Citymapper Club:** launched in 2023 at $2.99/month or $19.99/year with premium features plus no ads. It was later restructured so all premium features became free and Club became purely ad removal, at $1.49/month or $9.99/year. Via acquired Citymapper in March 2023, in what one source called "widely regarded as a fire sale". — [TechCrunch](https://techcrunch.com/2023/05/02/citymapper-lowers-the-paywall-for-premium-features-but-keeps-a-monthly-subscription-for-removing-ads); [Oversharing](https://oversharing.substack.com/p/via-acquires-citymapper); [Bloomberg](https://www.bloomberg.com/news/articles/2023-03-16/citymapper-journey-planning-app-sold-to-transit-tech-company-via)
- **Flightradar24:** free tier with ads, plus Silver/Gold subscriptions. Users complain when features move behind the paywall, and the company "reserves the right to change the contents of the subscription plans without advance notice". — [Flightradar24 premium](https://www.flightradar24.com/premium/); [FR24 blog on Gold](https://www.flightradar24.com/blog/inside-flightradar24/going-for-gold-exploring-some-of-our-favorite-flightradar24-subscription-features/)
- **TrackWatch:** a direct Amtrak competitor that is ad-free with in-app purchases, an example of the "pro features, no ads" model in this niche. — [TrackWatch App Store](https://apps.apple.com/us/app/trackwatch-amtrak-trains/id6794655346)

**Tip jars / donations**
- **RevenueCat on tip jars:** they "can be surprisingly effective when done right in a beloved product", and the post gives an implementation guide, but no conversion numbers. — [RevenueCat tip jar post](https://www.revenuecat.com/blog/engineering/building-a-tip-jar-feature-with-revenuecat)
- **One Buy Me a Coffee data point:** one indie maker reported a conversion of 1/4206 (about 0.023%) of visitors. This is an anecdote, not a benchmark. — [Indie Hackers](https://www.indiehackers.com/post/1-4206-conversion-rate-on-buy-me-a-coffee-1ed21a2288)
- **Donation prompts in the niche:** AmTrack, an indie Amtrak tracker, uses donation prompts and stops showing them to people who have donated. — [AmTrack App Store](https://apps.apple.com/us/app/id6449875541)

**Affiliates**
- **Amtrak:** I found no official public affiliate program. Amtrak's own pages cover travel-agent commissions only: base commission only to National Account Partner agencies, 8–10% on Amtrak Vacations and group tickets, and nothing for bookings made on Amtrak.com. Third-party listings claim a "5–10%" affiliate program, and Cuelinks shows its Amtrak campaign as "paused by the advertiser". Treat these as unreliable. — [Amtrak Travel Agent Commissions](https://amtrak.com/travel-agent-commissions); [Amtrak Travel Agent Resource Center](https://www.amtrak.com/travel-agent-resource-center); [Shopper.com](https://shopper.com/partnerships/amtrak-com-affiliate-program); [Cuelinks](https://www.cuelinks.com/campaigns/amtrak-affiliate-program)
- **VIA Rail:** I found no public affiliate program. Its distribution runs through Expedia Affiliate Network (an old partnership renewal), AccesRail (IATA agents) and affinity discounts (CAA 10%, CFIB). VIA's sponsorship group "is not taking new requests until further notice". — [VIA sponsorships](https://corpo.viarail.ca/en/community-engagement/partnership-sponsorship/request); [Breaking Travel News](https://www.breakingtravelnews.com/news/article/expedia-affiliate-network-and-via-rail-canada-renew-partnership/); [AccesRail](https://accesrail.com/partners/via-rail-canada/); [CAA](https://www.caa.ca/news/caa-and-via-rail-canada-partner-to-help-make-travelling-more-rewarding/)
- **Omio:** sources conflict on the rate: 6% flat (Travelpayouts), 2–8% (Lasso/Affilimate) or 1.6% (vCommission), with a 30-day cookie. Omio's own page says payouts depend on market and ROI. Omio's strength is Europe, and I couldn't confirm Amtrak/VIA inventory or US payout. — [Omio affiliate](https://www.omio.co.uk/affiliate); [Travelpayouts](https://www.travelpayouts.com/en/offers/omio-affiliate-program); [Affilimate](https://affilimate.com/programs/omio-affiliate-program/); [vCommission](https://www.vcommission.com/blog/publishers/how-to-monetize-international-travel-traffic-with-omio-affiliate-program/)
- **Wanderu:** I found no affiliate information.
- **Expedia Group (official):** up to 4% per eligible booking, varying by product. It pays after the stay completes, has a US$30 monthly minimum and a 7-day cookie. — [Expedia partner program](https://partner.expediagroup.com/en-us/solutions/explore-our-affiliate-program); [Expedia creator help: commission](https://help.creator.expediagroup.com/hc/en-us/articles/15187327581591-What-commission-will-I-earn)
- **Booking.com:** I found no official rate. Third-party sites say "around 4%" or "25–40% of Booking's commission", and these conflict. — [UpPromote directory](https://uppromote.com/affiliate-directory/expedia-group/) (third-party)

**Sponsorships / data licensing**
- **Agency sponsorship precedent:** transit agencies pay to give riders free Royale, a B2B model rather than ad sales. — [Transit Royale FAQ](https://help.transitapp.com/article/362-royale-faq)
- **The Amtraker API is reused by other apps** (credited by Train Tracker Pro). Community tracker data gets consumed downstream, but I found no evidence that it's paid. — [Train Tracker Pro](https://apps.apple.com/app/id6746733002)

### Inferences
- **Order-of-magnitude example (illustrative arithmetic only, not a sourced figure):** with 10,000 monthly active app users, 2% freemium conversion is about 200 payers. At about $10–20/year that's roughly $2–4k/year gross before store fees. Tips at well under 1% would be about $100s/year. That is enough to cover Cloudflare/Vercel/Apple fees ($99/yr) but not a salary.
- An "Amtrak tickets" affiliate isn't available through a clean public program, so a "Book on Amtrak" link earns nothing. Hotel affiliates at destination stations (Expedia/Booking) are the realistic affiliate route, with low volume (4% of a stay after completion, 7-day cookie).
- For a railfan audience, the Transit Royale and TrackWatch pattern (core tracking free and ad-free, extras paid) plus a "supporter" tip jar matches community norms better than ads.
- Pro features that might suit Trackside (my suggestions): extended history or trip logs, delay alerts or push notifications, custom themes or icons, offline timetables, multiple saved trips, "friend arrivals". Mirroring Transit's community-subscription idea would counter perceived greed.

### Gaps
- I found no reliable benchmark for what percentage of a utility app's users tip in-app. GitHub Sponsors, Ko-fi and Patreon numbers for railfan or transit tools also weren't found.
- RevenueCat Travel/Navigation category download-to-paid numbers weren't retrieved (the full report is gated).
- I found no data on one-time "remove ads / pro" unlock conversion versus subscription for small utilities.
- Wanderu's affiliate terms weren't found. I couldn't confirm whether Omio sells Amtrak/VIA tickets.

## Hybrid models: web-only ads, ads with paid removal, single banner / "sponsored by", ethical ads

### Takeaway
The common hybrid is free with ads plus a cheap ad-removal tier (Citymapper Club, Flightradar24). For a small web audience, privacy-respecting contextual networks like EthicalAds pay about $2.50 CPM, and AdMob banners pay about $0.50–1.50 eCPM in Tier-1 countries. Either way, revenue is tiny at hobby-app scale.

### Cited Findings
- **Citymapper's settled model:** free app with ads, plus $1.49/month ($9.99/year) to remove them. The premium features were made free. — [TechCrunch](https://techcrunch.com/2023/05/02/citymapper-lowers-the-paywall-for-premium-features-but-keeps-a-monthly-subscription-for-removing-ads)
- **Flightradar24's hybrid (ads plus paid tiers) draws complaints** when paying users still see ads or must re-buy after app changes. One reported case: a user who had paid for an ad-free version was moved to a new version that required fresh payment. — [justuseapp aggregator](https://justuseapp.com/en/app/382233851/flightradar24-flugradar/reviews); [Trustpilot](https://pt.trustpilot.com/review/www.flightradar24.com) (aggregator-level reliability)
- **EthicalAds (privacy-first, contextual, no tracking):** 70% revenue share to publishers and "around $2.50 per 1,000 pageviews" for mostly US/EU traffic, with a mix of CPC and CPM. A third party reports a $50 minimum payout. EthicalAds targets developer and tech audiences, so a rail site's fit or acceptance is uncertain. — [EthicalAds publisher guide](https://www.ethicalads.io/publisher-guide/); [EthicalAds publisher policy](https://ethicaladsio.readthedocs.io/publisher-policy/); [EthicalAds calculator](https://www.ethicalads.io/publishers/calculator/)
- **AdMob banners:** about $0.50–1.50 eCPM in Tier-1 countries (US, UK, CA, AU, etc.) and about $0.20–0.80 globally, according to Playwire, a monetization vendor (not Google data). AdMob's eCPM Trends report lets you benchmark against same-category peers. — [Playwire AdMob eCPM benchmarks](https://www.playwire.com/blog/admob-ecpm-benchmarks-what-publishers-should-expect); [AdMob help: eCPM trends](https://support.google.com/admob/answer/10979428?hl=en)
- **Collapsible banners:** an AdMob case study claims they raised one utility app's eCPM by 50%. This is vendor marketing. — [AdMob case study](https://admob.google.com/home/resources/collapsible-banners-boost-device-infos-ecpm-by-50-percent/)

### Inferences
- **Illustrative math:** 100k monthly pageviews at $2.50 CPM is about $250/month on EthicalAds. 100k banner impressions at $1 eCPM is about $100/month on AdMob. Small tracker audiences are likely below this.
- If ads are used at all, the lowest-risk pattern is: web only (where users are more accustomed to ads and there are no App Store privacy-label changes), one contextual non-tracking slot outside the map, removable with a one-time unlock or a supporter tier. A "Sponsored by [rail-related business]" slot sold directly could match or beat network CPMs at small scale, but I found no data.
- Paying to remove ads must remove them permanently and across platforms. Breaking that promise is a recurring Flightradar24 grievance.

### Gaps
- I found no source on direct-sold rail sponsorships (e.g., rail museums, railfan publications like Trains magazine, excursion railroads, rail photography gear) or their rates.
- I found no data on Carbon Ads or BuySellAds rates for non-developer niches.

## Best practices for ad placement in map-centric / real-time apps

### Takeaway
Google's own AdMob and Play policies forbid interstitials that appear unexpectedly or interfere with navigating core content, and they recommend banners over interstitials for utility apps. For a live train map, any ad should be static, off the map canvas, and absent during time-critical moments like checking a departure or catching a train.

### Cited Findings
- **AdMob disallows interstitials that interfere with navigating or interacting with the app's core content**, and ads that appear unexpectedly (e.g., on app open or after a page loads). — [AdMob interstitial guidance](https://support.google.com/admob/answer/6201362?hl=en); [Ad Manager disallowed interstitials](https://support.google.com/admanager/answer/6309309)
- **Interstitials belong only at "logical breaks in between your app's content"**, preloaded. Launch interstitials need a splash page, and they're discouraged. — [Google blog: updated guidance](https://blog.google/products/admob/updated-guidance-on-implementing-admob/); [Google blog: splash pages](https://blog.google/products/admob/using-splash-pages-to-avoid-unexpected-launch-interstitials/)
- **Google Play's "Better ad experiences" policy** prohibits unexpected full-screen interstitials, especially "when the user has chosen to do something else". — [Play policy](https://support.google.com/googleplay/android-developer/answer/12271244)
- **AdMob advises that for utility apps where interstitials don't fit, a banner may be the better format.** — [AdMob best practices](https://support.google.com/admob/answer/6201350?hl=en)
- **Users react badly to full-screen ads that are hard to close** (Flightradar24 evidence above). — [Trustpilot](https://fr-be.trustpilot.com/review/www.flightradar24.com)

### Inferences (design recommendations for Trackside)
- **Never use interstitials, app-open ads or rewarded video.** Users open Trackside while about to catch a train, so any delay costs trust.
- **Never place ads on the map canvas or over train markers or popups.** Put a single banner or native card in low-urgency surfaces: the bottom of the station list, the trip-planner results footer, the "about" or settings area, or the web sidebar.
- **Suppress ads entirely** when the user has an active or imminent trip, on the departure board, or during plan-a-trip flows. Show them only when browsing or railfanning.
- **Frequency cap:** one slot per screen, no auto-refresh faster than about 60 seconds, no animation or autoplay. Respect reduced-motion and dark mode.
- **Label clearly** ("Sponsored", "Ads keep Trackside free — remove for $X"). Pair with a one-tap supporter or remove-ads purchase.
- **Prefer contextual, non-tracking ads** (EthicalAds or direct sponsors) to avoid ATT prompts and iOS "data used to track you" labels, and to keep the privacy positioning that competitors use.
- **Watch for regressions:** track app-store rating, retention and uninstall rates for 30 days after launch.

### Gaps
- I found no published UX study specific to ads in real-time map or transit apps. The recommendations above come from platform policies and the complaint patterns.
- I found no official AdMob or Play guidance specific to navigation or map apps.
