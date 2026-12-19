# Web ads for Trackside: networks, entry requirements, and integration into a single-file static SPA

Researched 2026-12-19. Sources are mostly vendor and Google help pages; where only forum or blog evidence exists, it is flagged.

**Repo facts these notes rely on** (read from `/Users/shauryamittal/Desktop/traintracker`, nothing edited):
- `index.html` is about 1.08 MB and carries its CSP in a `<meta http-equiv="Content-Security-Policy">` tag (line 8). Today the policy is `script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://challenges.cloudflare.com`, `img-src 'self' data: blob:`, `frame-src https://challenges.cloudflare.com https://trackside-pearl.vercel.app`, a restricted `connect-src`, `object-src 'none'` and `base-uri 'none'`.
- MapLibre, d3 and topojson load with SRI `integrity=` hashes (lines 14, 1998–2000).
- The site has no analytics or ad code.
- `privacy.html` makes explicit promises: "No ads, no tracking, no selling" and "There is no analytics or advertising code" (line 63), "Trackside does not use advertising or tracking cookies" (line 71), "I don't share it for advertising" (line 119). It also has a children-under-13 section (line 136), and the contact email is still `CONTACT_EMAIL_TODO`.
- **There is also a Capacitor native app** (`app/capacitor.config.json`, appId `io.github.sm3625.trackside`, `webDir: "www"`). The same web UI runs inside an iOS/Android WebView. This matters a lot for AdSense (see Q1).
- The production URL is `trackside-pearl.vercel.app`. `vercel.app` **is on the Public Suffix List** (checked against publicsuffix.org/list/public_suffix_list.dat, which lists `vercel.app` and `vercel.dev` under "Vercel, Inc").

---

## Q1. Google AdSense: eligibility, ads.txt, approval, Auto vs manual, placement near maps, WebView

### Takeaway
AdSense is the default choice, but Trackside is a poor fit for it today. Three things stand in the way. First, a `*.vercel.app` URL is widely reported to be rejected, so buy a custom domain first. Second, a full-screen map with little text is the kind of site that gets "low value / insufficient content" rejections. Third, the same HTML ships inside the Capacitor app, where AdSense code is banned unless you integrate Google's WebView API for Ads through the Mobile Ads SDK. Placing ads next to map controls also carries a real accidental-click policy risk.

### Cited Findings
**Domain / subdomain eligibility**
- Google has no official statement banning `*.vercel.app`. One developer reports that AdSense rejected all three of their `*.vercel.app` sites ("site not yet ready") and found no public case of approval. The author admits the rule "isn't published as a hard rule anywhere I can find" and infers it from rejection patterns. The post is undated but probably from 2026. — [DEV Community: Why Google AdSense will not approve a vercel.app site](https://dev.to/morinaga/why-google-adsense-will-not-approve-a-vercelapp-site-110b)
- That same post says the AdSense terms require the applicant to "own or have control of" the site, and that the usual fix is a custom domain costing about $9/yr. It also claims Mediavine, Ezoic, Media.net and Raptive require custom domains, but gives no links to back that up. — [same](https://dev.to/morinaga/why-google-adsense-will-not-approve-a-vercelapp-site-110b)
- Google's site-status help mentions that a "site or subdomain" might not yet be eligible. This suggests subdomains can be added in principle, but the page says nothing about shared hosting suffixes. — [AdSense Help: site status](https://support.google.com/adsense/answer/12170222)

**ads.txt**
- Google's crawl "will start at the root domain, and the root domain needs to return from, or redirect to, the ads.txt file." — [AdSense Help: ads.txt guide](https://support.google.com/adsense/answer/7679060?hl=en)
- If a domain is on the Public Suffix List, Google's guidance is that the ads.txt file "ha[s] to be posted on each subdomain (subdomain.example.com/ads.txt)". Root files can also use `subdomain=` referrals when IDs differ. — [Google Ad Manager Help: Declare authorized sellers](https://support.google.com/admanager/answer/9422161?hl=en), [AdSense Help 9785052](https://support.google.com/adsense/answer/9785052)
- Verified: `vercel.app` is on the PSL. In principle, then, `trackside-pearl.vercel.app/ads.txt` is the file that counts. That is a static file the developer can serve from the repo root. — [Public Suffix List](https://publicsuffix.org/list/public_suffix_list.dat)
- The ads.txt help page does not say ads won't serve without the file. It does say a 404 purges previously crawled entries. — [AdSense Help 7679060](https://support.google.com/adsense/answer/7679060?hl=en)

**Content ("low value content") rejections**
- Google's AdSense blog says approval needs enough text for reviewers and the crawler to understand each page. Sites can be flagged for too little text or as "under construction." — [Google blog: How to address 'insufficient content' disapprovals](https://blog.google/products/adsense/how-to-address-insufficient-content/)
- AdSense community replies say tool sites with only brief descriptions tend to fail the content requirement. — [AdSense Community: free tool website always denied](https://support.google.com/adsense/thread/128071230/my-free-tool-website-is-always-denied-for-adsense-i-am-wondering-if-you-can-review-the-site-with-me?hl=en)
- Google publishes no word-count or traffic minimum. Figures like "800+ words" and "20–30 posts" come from non-Google blogs and are unverified. — [toolpod.dev blog](https://toolpod.dev/blog/adsense-rejection-low-value-content), [neatforge guide](https://neatforge.pages.dev/guides/adsense-rejection-reasons-tool-sites)

**Placement / accidental clicks (key for a full-screen map)**
- The AdSense program policies call it risky to place links, play buttons, download buttons or navigation controls near ads. They also say: "Even if the layout unintentionally leads to accidental clicks, publishers may still receive a violation notification." — [AdSense Program policies](https://support.google.com/adsense/answer/1346295?hl=en)
- Ads may not draw "unnecessary or unnatural attention," and may be labeled only "Advertisements" or "Sponsored Links." — [same](https://support.google.com/adsense/answer/1346295?hl=en)
- Ads are not allowed on "screens where private communication between people is the primary focus." Trackside has friends features, so keep ads off any friend messaging or activity screens. — [same](https://support.google.com/adsense/answer/1346295?hl=en)
- A third-party summary says Google Publisher Policies bar ads on screens with no publisher content, on unfinished screens, and on screens used for alerts or navigation. I could not confirm the exact wording on Google's page in this session. — [cited via search summary; check Google Publisher Policies](https://support.google.com/publisherpolicies/answer/10502938)

**Auto ads vs manual units; SPA refresh**
- The policy says: "Publishers are not permitted to refresh a page or an element of a page without the user requesting a refresh." — [AdSense Program policies](https://support.google.com/adsense/answer/1346295?hl=en)
- Forum users report that Auto ads don't re-run on SPA navigation and only load on a full reload. — [Discourse Meta: AdSense Auto ads](https://meta.discourse.org/t/adsense-auto-ads/94104)
- Google Ad Manager (not AdSense) supports refresh that you declare, including for "single-page applications that allow the user to navigate without loading a new URL." — [Ad Manager Help: Declare inventory that refreshes](https://support.google.com/admanager/answer/6286179?hl=en)
- A 2026 blog suggests remounting the `<ins class="adsbygoogle">` container on route changes and calls it policy-compliant. That is a secondary source; Google has not confirmed it. — [coldfusion-example blog, Mar 2026](https://coldfusion-example.blogspot.com/2026/03/refreshing-adsense-ads-in-single-page.html)

**WebView / native app**
- AdSense policy: "Publishers are not permitted to distribute Google ads ... through software applications" and "AdSense code may only be implemented on web-based pages and approved WebView technologies." — [AdSense Program policies](https://support.google.com/adsense/answer/1346295?hl=en)
- The WebView API for Ads is "necessary if the web content uses AdSense code or Google Publisher Tag." On Android it needs Google Mobile Ads SDK ≥ 20.6.0, API level ≥ 21, and a manifest meta-data tag. WebView content is subject to the same content policy as the browser. — [AdMob: Integrate the WebView API for Ads (Android)](https://developers.google.com/admob/android/webview/api-for-ads)
- The WebView API does **not** pass consent collected in the app (IAB TCF v2.3 / CCPA frameworks) through to tags inside the web view. — [same page, via search summary](https://developers.google.com/admob/android/webview/api-for-ads)
- AdMob or Ad Manager ads may be shown natively *next to* a WebView if the Google Mobile Ads SDK is used. — [Ad Manager Help: web content viewing frames for apps](https://support.google.com/admanager/answer/6310245?hl=en)

### Inferences
- If ads go in at all, buy a custom domain first (e.g. via Vercel or Cloudflare Registrar) and apply with that. Applying on `trackside-pearl.vercel.app` will very likely fail, and a custom domain sidesteps the ads.txt question too.
- To pass review, the site probably needs crawlable, text-rich public pages: per-route or per-station pages, an About page, and FAQ or how-to content. The map shell alone is unlikely to be enough. A single index.html with no build step makes this awkward, so it may mean adding static HTML pages.
- The simplest compliant split is to **load the AdSense script only in the browser and skip it in the Capacitor app** (check `window.Capacitor?.isNativePlatform()`). If the app is monetized, use AdMob natively, which means new store privacy labels and possibly App Tracking Transparency on iOS. Otherwise you have to integrate the WebView API for Ads on both platforms and handle consent separately.
- **Avoid Auto ads.** They inject anchor/vignette/in-page units wherever Google chooses, which on a full-screen map means on top of or next to zoom, locate and panel controls. That is exactly the accidental-click pattern the policy flags. Use one manual unit in a fixed, reserved region, such as inside a station/train detail panel below its content, or a bottom bar with clear spacing from map controls. Do not float a unit over the map canvas.
- Treat a panel opening as a user-initiated "page view" at most. Never refresh on a timer, and don't re-request on every live position poll; the map updates trains continuously.

### Gaps
- No official Google statement on `*.vercel.app` / PSL-suffix subdomains being ineligible. The evidence is anecdotal.
- I found no official, current AdSense approval timeline. Commonly cited "days to 2–4 weeks" figures were not verified here.
- I did not find Google text specifically about ads on interactive map apps.
- I did not check iOS-specific WebView API for Ads requirements (WKWebView registration, minimum SDK) in this session.

---

## Q2. Alternatives and their entry thresholds; fit for a niche rail audience

### Takeaway
At small to mid traffic, the realistic options are AdSense (custom domain needed), Carbon (needs 10k pageviews/30 days plus a builder audience, invite-only, so a weak fit), and direct sponsorships from rail-adjacent businesses. EthicalAds needs 50k pageviews/month and targets developers. Raptive needs 25k pageviews/month, Mediavine about 50k sessions/month, and Ezoic now needs 250k monthly active users for new sites. The premium managed networks are also built for text-heavy content sites, not map apps.

### Cited Findings
- **Carbon Ads:** invitation only ("We pick publishers and advertisers by hand"), with a decision within 7 business days. You need "10,000 pageviews in the last 30 days" and readers who build things (developers, designers). Typical pay is $1.50–$2.30 CPM. Carbon is exclusive: no other ad networks on the site. The payout minimum is $20 via PayPal. FAQ last reviewed Oct 25, 2026. — [Carbon FAQ](https://carbonads.net/faq)
- **EthicalAds:** needs at least 50,000 pageviews/month, allows one EthicalAds ad per page, and expects at least 0.1% CTR. You can split traffic with another network as long as both never appear on the same page. There's no contract, and new sites serve unpaid ads until approved. — [EthicalAds Publisher FAQ](https://www.ethicalads.io/publishers/faq/), [Publisher policy](https://ethicaladsio.readthedocs.io/publisher-policy/)
- **Ezoic:** new sites need "250,000+ monthly active users." Sites monetized before Feb 19, 2026 are grandfathered. Smaller sites can try the "Ezoic Incubator Program," and AdSense approval isn't required for most sites. — [Ezoic support: requirements](https://support.ezoic.com/kb/article/getting-started-ezoics-requirements). A ppc.land piece claiming Ezoic dropped thresholds conflicts with this; Ezoic's own page wins. — [ppc.land](https://ppc.land/is-your-site-finally-ready-the-new-math-behind-premium-ad-network-approvals/)
- **Raptive:** lowered its minimum to 25,000 monthly pageviews (previously 100k). — [Search Engine Journal](https://www.searchenginejournal.com/raptive-drops-traffic-requirement-by-75-to-25000-views/558780/)
- **Mediavine:** 50,000 sessions in 30 days, with at least 50% Tier-1 traffic (per Playwire, a competitor). — [Playwire blog](https://www.playwire.com/blog/best-ad-monetization-platforms-for-health-publishers). One outlier source says 10k. Not verified on Mediavine's own site.
- **Vercel and ads:** Vercel's fair-use guidelines list "inclusion of advertisements, including but not limited to online advertising platforms like Google AdSense" as commercial use, while "Asking for Donations does not fall under commercial usage." — [Vercel Fair Use Guidelines (search excerpt)](https://vercel.com/docs/limits/fair-use-guidelines). This means donations or sponsorship links may be the low-friction path that doesn't force a Vercel plan change (see Q5).

### Inferences
- Trackside's audience is rail fans and travelers (Amtrak/VIA/Brightline/commuter riders), not developers, so Carbon and EthicalAds are a poor topical fit even with enough traffic.
- **Direct sponsorships** fit the niche best and avoid most consent and CSP complexity. A single self-hosted image plus link in a panel needs no third-party script, no cookies and no CMP. Candidates include rail travel agencies, railfan magazines and YouTube channels, model-railroad retailers, travel insurance, and hotel or booking affiliates. It is labor-intensive, though.
- Mediavine and Raptive also assume content pages with scroll depth. Even at threshold traffic, a map-first app with long dwell time and few pageviews per session is likely to show low RPM and may not be accepted.

### Gaps
- No Trackside traffic numbers were available, so I can't say which thresholds it meets.
- I did not verify Media.net or BuySellAds marketplace requirements on their own sites.
- The DEV Community claim that Mediavine, Ezoic, Media.net and Raptive require custom domains was not confirmed on those networks' sites.

---

## Q3. Technical integration in the single-file SPA

### Takeaway
Any ad network needs a CSP rewrite. AdSense "only support[s] strict CSP," which is nonce-based with `'strict-dynamic'`, and a static meta-tag file can't produce per-response nonces. The alternative is broad `https:` allowlisting, which weakens the current tight policy. Ad scripts can't use SRI. Space must be reserved up front, and failed fills should not collapse the slot. On phones, a single lazy-loaded unit in a panel is the lowest-impact option.

### Cited Findings
- AdSense's recommended CSP: `object-src 'none'; script-src 'nonce-{random}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; base-uri 'none'; report-uri …`. Google says "we only support strict CSP (option 2)" because ad-code domains change over time, and that "More restrictive policies may break without notice." It recommends testing with `Content-Security-Policy-Report-Only` first. — [AdSense Help: CSP](https://support.google.com/adsense/answer/16283098?hl=en)
- Google does not publish a domain allowlist for AdSense, deliberately. — [Report URI docs: Google AdSense](https://docs.report-uri.com/platforms/google-adsense/)
- Forum reports describe host allowlists (`pagead2.googlesyndication.com`, doubleclick in `frame-src`) still getting ads blocked. — [WebmasterWorld](https://www.webmasterworld.com/google_adsense/5029596.htm)
- GPT (Ad Manager) has its own CSP guide in the same nonce-based style. — [Google Publisher Tag: CSP](https://developers.google.com/publisher-tag/guides/content-security-policy)
- On layout shift, web.dev says "Ads are one of the largest contributors to layout shifts on the web." It recommends reserving space with `min-height` or `aspect-ratio`, sized to the smallest likely ad. It warns that collapsing reserved space "can cause just as much CLS as inserting content," so show a placeholder when no ad returns. Content injected near the top shifts layout more. — [web.dev: Optimize CLS](https://web.dev/articles/optimize-cls)

### Inferences (concrete steps for this codebase)
1. **CSP.** The current policy lives in a `<meta>` tag. Meta CSP can't use `report-uri` or `frame-ancestors`, and on a static Vercel file a nonce would be the same for every response, which defeats it. The options are:
   - (a) move CSP to a `vercel.json` header and generate nonces in Vercel Routing Middleware (adds a function invocation per page load; also commercial on Hobby, see Q5);
   - (b) use hash-based strict CSP (`'sha256-…' 'strict-dynamic'`) for the inline bootstrap scripts. That's hard with a 1 MB inline-script file that changes often, though a build step could compute the hashes;
   - (c) loosen to `script-src 'self' 'unsafe-inline' https:` plus `frame-src https:`, `img-src 'self' data: blob: https:`, and `connect-src` with `https:`. The last one is pragmatic but gives up much of today's protection, including the explicit `connect-src` allowlist that keeps account tokens from being sent to arbitrary hosts.
   
   Direct sponsorships (self-hosted image) need none of these changes beyond maybe `img-src` for a sponsor CDN.
2. **SRI.** Do not put `integrity=` on `adsbygoogle.js`, Carbon's `carbon.js`, or any CMP loader. They change without notice, and any hash would break serving. Keep SRI on MapLibre, d3 and topojson. The ad script then runs with full page privileges (same origin as the Worker auth calls). That's an inherent supply-chain trust trade-off; Google's strict-CSP guidance is aimed at XSS, not at limiting the ad script itself.
3. **Loading.** Add the ad script with `async`, and only after the map's first render and after consent is resolved. A good trigger is when the panel holding the ad unit first opens (lazy, `IntersectionObserver`). That keeps it off the critical path of a 1 MB HTML page.
4. **Slot reservation.** Use a fixed container, e.g. `min-height: 100px` for 320×100 or `aspect-ratio`, inside a panel below its content and away from map controls and tap targets. Never overlay the canvas. Keep the box on no-fill, showing a "Support Trackside" house ad or donation link instead of collapsing it. Respect `env(safe-area-inset-bottom)` since the page uses `viewport-fit=cover`.
5. **SPA "page" changes.** Since index.html has no routing, define page views as the user opening a train, station or route panel. Re-render the unit only on such user actions and rate-limit that (e.g. no more than once per 30–60 s). Never refresh on live-data polling intervals.
6. **Performance and battery.** Programmatic ad stacks add many requests, iframes and timers on phones that are already rendering a WebGL map with live polling. A single unit, loaded lazily and only in the browser, bounds the cost. Measure INP and CLS before and after; Vercel Speed Insights is available on Hobby within its event cap.
7. **Ad blockers.** Expect a share of the rail-enthusiast/tech audience to block `googlesyndication` and `carbonads`. Code must tolerate the script never loading, with no thrown errors and the placeholder shown. Self-hosted direct sponsor images are blocked far less often.

### Gaps
- No measured numbers on the extra page weight, battery or data cost of AdSense on mobile were found in this session.
- No public data found on ad-block rates for rail or transit audiences.

---

## Q4. Consent and privacy (EEA/UK/CH, US states, privacy policy, COPPA)

### Takeaway
Serving Google ads to EEA, UK or Swiss visitors requires a Google-certified CMP integrated with IAB TCF; otherwise they get only non-personalized or limited ads. For the US, AdSense supports Restricted Data Processing, GPP strings from a CMP, and GPC handling in a growing list of states. Trackside's privacy policy currently makes explicit "no ads, no tracking" promises that would have to be rewritten before any ad code ships. If the app gets ads too, the App Store and Play privacy disclosures change as well.

### Cited Findings
- A Google-certified CMP integrated with TCF has been required for personalized ads in the EEA and UK since Jan 16, 2024, and in Switzerland since Jul 31, 2024. Traffic without one may get only non-personalized or limited ads, including programmatic limited ads. Certification is not a legal compliance review. — [AdSense Help: consent management requirements](https://support.google.com/adsense/answer/13554116?hl=en), [certified CMP list](https://support.google.com/adsense/answer/13554020)
- AdSense's built-in "Privacy & messaging" tool is a Google-certified option. A vendor blog (Cookiebot, not Google) says June 2026 requirements reference TCF v2.3 plus Consent Mode v2; I could not confirm the v2.3 detail on Google's pages. — [Cookiebot blog](https://www.cookiebot.com/en/google-certified-cmp-requirement-cookiebot/)
- For US states: AdSense offers Restricted Data Processing (RDP), which can be set per request. It accepts IAB GPP strings for US National, CA, CO, CT, FL and VA, and still reads the older US Privacy String. A GPP opt-out of sale, sharing or targeted advertising triggers RDP, and RDP turns off personalization. — [AdSense Help: US state privacy laws](https://support.google.com/adsense/answer/9560818?hl=en), [Google business.safety RDP](https://business.safety.google/rdp/)
- GPC: Google turns on RDP when it receives GPC from Colorado users. A June 30, 2025 AdSense update added CT, MT, NE, NH, TX, MN, NJ and MD as states requiring GPC opt-outs to be honored. — [AdSense Help 14126816](https://support.google.com/adsense/answer/14126816?hl=en), [AdSense Help 16371792](https://support.google.com/adsense/answer/16371792?hl=en)
- The WebView API for Ads does not pass in-app consent to web tags. — [AdMob WebView API for Ads](https://developers.google.com/admob/android/webview/api-for-ads)

### Inferences
- **Consent Mode v2** mainly governs Google tags (gtag/GTM: Analytics, Ads conversion). AdSense on publisher pages relies on the TCF string from a certified CMP. If Trackside stays analytics-free, a certified CMP is the requirement and Consent Mode is secondary. The simplest compliant setup is AdSense's own Privacy & messaging GDPR message for EEA/UK/CH plus its US state regulations message, configured in the AdSense UI. That adds Google's Funding Choices script and its domains to the CSP.
- If the developer only wants US/Canada monetization, they could serve no ads at all to EEA/UK/CH (detecting region via a Cloudflare Worker header or Vercel geo) and avoid the CMP. Nothing found in this session says Google requires a CMP when no ads serve there.
- Privacy-policy changes needed:
  - remove or replace the "No ads, no tracking, no selling" and "no advertising cookies" statements;
  - name Google (or Carbon/EthicalAds) as a third party that sets cookies and uses device identifiers and IP addresses;
  - link Google's "How Google uses information from sites that use our services";
  - add a "Do Not Sell or Share" / "Your privacy choices" link plus a GPC statement for US states;
  - describe the EEA consent mechanism;
  - fill in the `CONTACT_EMAIL_TODO` placeholder.
  
  A cookie-free direct sponsor image would need only a one-line disclosure.
- COPPA: the policy already says Trackside isn't directed at children under 13. Keep it that way, and don't tag the site child-directed unless that changes. If it ever were child-directed, AdSense would have to serve non-personalized ads (general knowledge; not re-verified here).
- Canada (PIPEDA / Quebec Law 25) has its own consent expectations for tracking. Not researched in this session.

### Gaps
- I did not confirm on Google's own pages whether TCF v2.3 is required as of late 2026.
- Quebec Law 25 obligations for ad cookies were not researched.
- Whether showing a CMP only to EEA, UK and Swiss visitors (geo-gated) satisfies Google was not verified, though Google's message tool does geo-target by default.

---

## Q5. Vercel Hobby plan and ads

### Takeaway
Running ads makes the project commercial under Vercel's rules, so Trackside would need the Pro plan ($20/user/month) or a move to another host such as Cloudflare Pages, given the backend is already on Cloudflare. Asking for donations does not count as commercial use.

### Cited Findings
- Hobby teams are "restricted to non-commercial personal use only. All commercial usage of the platform requires either a Pro or Enterprise plan." The list of commercial indicators includes "inclusion of advertisements, including but not limited to online advertising platforms like Google AdSense." Affiliate linking as the primary purpose of a site is also an indicator, and "Asking for Donations does not fall under commercial usage." — [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines) (page last_updated 2026-12-15; the commercial-usage text came via search excerpt because the fetched copy collapsed those lists)
- Pro developer seats cost $20/user/month. Hobby includes 100 GB Fast Data Transfer and 1M CDN requests per month, and Vercel can pause a Hobby team that exceeds its included limits. — [Vercel Hobby plan docs](https://vercel.com/docs/plans/hobby) (last_updated 2026-11-12)
- Community moderators have described commercial use broadly, as any deployment "used for the purpose of financial gain of anyone involved." — [Vercel Community: Fair use of the Hobby plan](https://community.vercel.com/t/fair-use-of-the-hobby-plan/2725)

### Inferences
- For a free hobby app, expect $240/yr for Vercel Pro plus about $10–15/yr for a domain. That needs to be weighed against likely ad revenue; check this against the revenue estimates from other research streams.
- The backend already runs on Cloudflare Workers, and Cloudflare Pages/Workers static assets have no equivalent non-commercial clause in the free tier (not re-verified in this session). Moving the static site there could avoid the Pro requirement. It would also let a Worker inject per-request CSP nonces, which solves the strict-CSP problem in Q3.
- Donation or "support" links (Ko-fi, GitHub Sponsors, Buy Me a Coffee) are explicitly non-commercial on Vercel, require no CSP, consent or WebView changes, and fit a niche enthusiast audience.

### Gaps
- I did not re-verify Cloudflare Pages/Workers free-tier terms on commercial use or ads.
- It's unclear whether a single direct-sponsor banner counts as "advertisements" under Vercel's wording. Most likely yes, since the wording is broad.
