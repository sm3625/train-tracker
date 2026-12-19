# Data licensing, tile terms and trademarks for an ad-supported Trackside

Sources Trackside uses (from `worker/README.md`, `worker/src/`, `index.html`): Amtraker API (`api-v3.amtraker.com/v3/trains`); GTFS/GTFS-RT from Metrolink (gbsdigital.us, key), Caltrain via 511.org (key), MTA LIRR + Metro-North, SEPTA Regional Rail, MBTA Commuter Rail, MARC (MDOT MTA S3), VRE, Tri-Rail, South Shore Line (ETA SPOT S3), UTA FrontRunner, RTD commuter rail, Metra (key), NJ Transit rail (developer account); basemap tiles from OpenFreeMap (`tiles.openfreemap.org`, OpenMapTiles schema, OSM data), rendered with MapLibre GL. The project's own README already flags: "Metrolink's terms limit the feed to internal use… ask Metrolink for written permission first."

## Amtraker API (and underlying Amtrak / VIA / Brightline data)

### Takeaway
Amtraker's data is licensed ODC-By 1.0, which allows commercial use, but now requires prominent attribution (bottom-right of a map) and a User-Agent; the deadline for existing projects was Oct 31, 2026, so Trackside should already comply. Amtrak itself has no public API or data license, so the upstream data has no explicit commercial permission; risk is low-to-medium and unquantified.

### Cited Findings
- "Amtraker API data is licensed under the Open Data Commons Attribution License (ODC-By) v1.0"; library code is AGPL-3.0 — [piemadd/amtrak README](https://github.com/piemadd/amtrak)
- Attribution must be visible: "hiding the attribution within your settings or FAQ is not within compliance"; interactive maps should show it bottom-right — [piemadd/amtrak README](https://github.com/piemadd/amtrak)
- Projects created before Aug 19, 2026 had until Oct 31, 2026 to comply with attribution — [piemadd/amtrak README](https://github.com/piemadd/amtrak)
- Requests without a `User-Agent` "will be blocked"; no rate limits stated; no commercial-use clause — [piemadd/amtrak README](https://github.com/piemadd/amtrak)
- README states Amtrak and its logo are trademarks of the National Railroad Passenger Corporation and the library is unrelated to Amtrak — [piemadd/amtrak README](https://github.com/piemadd/amtrak)
- Amtrak "currently doesn't have an easily-accessible API"; third-party tools reuse Track Your Train map endpoints — [mgwalker/amtrak-api](https://github.com/mgwalker/amtrak-api)
- Amtrak's site Terms of Use (updated Mar 5, 2025) prohibit spamming/flooding and unsolicited commercial communication; I found no clause specifically on reuse of train-status data — [Amtrak Web Notices & Site Terms of Use](https://www.amtrak.com/planning-booking/policies/web-notices-terms-of-use) (via search snippet, not full read)
- Commercial products already resell Amtraker-derived data (e.g. an Apify scraper) and several App Store trackers use "Amtrak" in descriptions with "not affiliated" disclaimers — [Apify](https://apify.com/parseforge/amtrak-train-tracker-scraper); [Train Tracker Pro](https://apps.apple.com/us/app/id6746733002)

### Inferences
- ODC-By permits commercial use with attribution, so ads don't breach Amtraker's license as long as the "Data: Amtraker" credit is on the map itself, not buried.
- Amtraker is a single hobbyist's free service with no SLA. Heavier traffic from a monetized app ties Trackside to it more tightly. A courtesy email to the maintainer (amtraker@piemadd.com) and a descriptive User-Agent are low-cost mitigations. Trackside's worker fetches Amtraker server-side, which caches calls.
- Amtrak's position on commercial reuse of its tracking data is untested publicly; ads raise visibility but no takedown precedent was found.

### Gaps
- Did not read VIA Rail's or Brightline's terms of use; unknown whether they restrict commercial reuse of their status data.
- Did not read Amtrak's full Terms of Use page (only search snippets).

## Commuter railroad GTFS / GTFS-RT licenses

### Takeaway
Most feeds are free for public redistribution; the specific blockers are **Metrolink** (internal business use only, no redistribution without written consent — already non-compliant even without ads), **NJ Transit** (feed "not to be relied on for any commercial purposes"), and **MTA** (data free, but "ad-sponsored applications may be charged a license fee" — that applies to using MTA IP/logos). Metra, SEPTA and 511 grant revocable redistribution licenses with no visible ban on ads.

### Cited Findings
- **MTA (LIRR, Metro-North):** "Our data feeds are free to use"; "Commercial and ad-sponsored applications may be charged a license fee"; a license is needed "to use our logos, maps, symbols or other intellectual property" — [MTA licensing info](https://www.mta.info/developers/licensing-info)
- MTA terms: you "will not state or imply in any manner that your app is licensed by MTA"; may say data was obtained from an MTA server; must show "may not be real time" if lag exceeds one minute; data "as is" — [MTA terms and conditions](https://www.mta.info/developers/terms-and-conditions)
- **NJ Transit:** service "is not to be relied on for any commercial purposes"; feeds "provided without charge to developers who agree"; no implying NJT license; may "state that they obtained the Data from NJT"; limit 100,000 requests/day; NJT may terminate "for any reason or no reason" — [NJT data feed agreement](https://developer.njtransit.com/terms/)
- NJT's developer tools page reportedly says logos and trademarks are not allowed; NJT's general site terms limit use to "non-commercial personal use" (scope vs. developer feeds unclear) — [NJT developer tools](https://njtransit.com/developer-tools); [NJT privacy & terms](https://www.njtransit.com/privacy-and-terms) (search snippets)
- **Metrolink:** license "solely for your own internal business purposes"; "You may not copy, modify, distribute, sell, or transfer the API Access" without prior written consent; terminates automatically on non-compliance — [Metrolink GTFS-RT terms](https://metrolinktrains.com/about/gtfs/gtfs-rt-terms-and-conditions/)
- Metrolink: "All users of an application shall use their own API key"; keys "should not be shared" — [Metrolink GTFS-RT access](https://metrolinktrains.com/about/gtfs/gtfs-rt-access/)
- **Metra:** "non-exclusive, limited, and revocable" right to use, reproduce and redistribute; data must be served from the licensee's own host, not Metra's servers; Metra keeps title to data — [Metra license agreement](https://metra.com/gtfs-realtime-api-key-request-license-agreement) (search snippet; page returned 403 to direct fetch)
- **SEPTA:** must accept license to download; "non-exclusive, limited and revocable right to use, reproduce, and redistribute"; no fee now but SEPTA reserves the right to add one "without prior notice"; agreement last updated March 2014 — [SEPTA developer](https://www3.septa.org/developer) (search snippet)
- **511 SF Bay (Caltrain):** agreement grants a "nonexclusive, royalty-free, worldwide, non-transferable license" to make data available to end users via the disseminator's apps, with indemnity terms; portal says data is free including for private-sector developers; agreement PDF references a branding page (511.org/branding) — [511 Data Agreement PDF](https://511.org/sites/default/files/pdfs/511_Data_Agreement_Final_0.pdf); [511 Open Data](https://511.org/open-data) (search snippets; PDF text could not be extracted)
- Existing code: Caltrain 511 token limited to 60 requests/hour (worker/README.md, internal)

### Inferences
- Ads by themselves are not banned by any feed license I could read; the exposures are (a) Metrolink redistribution in any public app, (b) NJT's "commercial purposes" language, which an ad-supported app plausibly falls under, and (c) MTA fees triggered if MTA logos/maps are used.
- Practical risk: termination of access (NJT, Metrolink, SEPTA, Metra all revocable) rather than lawsuits. Worst case is losing a railroad's trains.
- Cheap mitigations: no agency logos; "unofficial / not affiliated" disclaimer; per-source "Data: X" credits; MTA "may not be real time" notice on stale data; email NJT and Metrolink for written permission before monetizing, or drop/gate those two at launch.

### Gaps
- Not checked: MBTA (mbta.com/developers terms URL 404'd), MARC/MDOT MTA, VRE, Tri-Rail, South Shore Line/NICTD, UTA (developer.rideuta.com), RTD. Their commercial-use positions are unknown here.
- Full 511 agreement and Metra agreement text not read directly; commercial/ad clauses unconfirmed.
- No MTA fee amounts published.

## Basemap / tile provider (OpenFreeMap)

### Takeaway
OpenFreeMap's public instance explicitly allows commercial use with no view/request caps, requiring only OpenMapTiles + OpenStreetMap attribution (MapLibre adds it). Low licensing risk; the real risk is no SLA on a donation-funded service.

### Cited Findings
- "Is commercial usage allowed?" — "Yes." — [OpenFreeMap](https://openfreemap.org/)
- "there are no limits on the number of map views or requests" — [OpenFreeMap](https://openfreemap.org/)
- "Attribution is required"; OpenMapTiles and OpenStreetMap credits "are required by their licenses"; OpenFreeMap credit optional — [OpenFreeMap](https://openfreemap.org/)
- Public instance funded by donations/sponsorships; "no SLA guarantees or personalized support"; paid "OpenFreeMap Custom" exists for businesses — [OpenFreeMap](https://openfreemap.org/)

### Inferences
- Ads don't change tile cost; if traffic grows, there's no bill, but goodwill suggests sponsoring OpenFreeMap or self-hosting tiles. Ads must not cover the map's attribution control (OSM and Amtraker credits both live bottom-right).

### Gaps
- Did not compare MapTiler/Carto/Protomaps pricing; not needed unless switching providers.

## Trademarks, app-store policy and takedown precedent

### Takeaway
Using railroad names in text to say which trains are shown is ordinary nominative use; logos and names in the app's title/icon are the risky part, especially on app stores. No Amtrak takedown of a tracker was found; past agency actions (MTA schedule app, Metrolink domain name) targeted copyright claims on schedules and trademark in a domain.

### Cited Findings
- AMTRAK word mark is registered and renewed with the USPTO — [Justia trademark record](https://trademark.justia.com/760/68/amtrak-76068158.html)
- Precedent: NY MTA sent a cease-and-desist/DMCA notice against an iPhone app that published train schedules (copyright claim, ~2009) — [Cult of Mac](https://www.cultofmac.com/?p=14864); [Techdirt](https://www.techdirt.com/?p=55282)
- Precedent: in Jan 2008 Metrolink (SCRRA) sent a C&D to a fan over "Metrolink" in a website domain — [Digital Media Law Project](https://www.dmlp.org/print/1623)
- Russian Railways sued Apple over unofficial apps using its marks in the App Store — [TechCrunch](https://techcrunch.com/?p=736985)
- Apple Guideline 5.2 (Intellectual Property): apps should be submitted by the entity that owns or has licensed the IP; brand names in app name/icon/keywords are common rejection triggers — [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/); [Apple forum thread 718427](https://developer.apple.com/forums/thread/718427)
- Unofficial trackers such as "Amtraker: Track Amtrak & VIA" and "Train Tracker Pro" (with a not-affiliated disclaimer) are live on the App Store — [Amtraker app](https://apps.apple.com/us/app/id6758903803); [Train Tracker Pro](https://apps.apple.com/us/app/id6746733002)
- MTA and NJT both bar implying an official license; NJT reportedly bars logos — [MTA terms](https://www.mta.info/developers/terms-and-conditions); [NJT terms](https://developer.njtransit.com/terms/)

### Inferences
- "Trackside" as a brand avoids railroad marks in the product name, which is the main nominative-fair-use safeguard. Keep railroad names as plain text labels, no logos or brand colors mimicking agencies, and a visible "Unofficial; not affiliated with Amtrak, VIA Rail, Brightline or any railroad" line.
- Ads add commercial character, making any trademark claim marginally stronger and raising MTA's fee question, but the main precedent risk is in app stores (5.2 rejections) rather than litigation. As a website, Trackside skips store review.
- Ad networks may run ads for competing travel brands next to agency names; avoid ad copy or placements that imply sponsorship by a railroad.

### Gaps
- No found record of Amtrak, VIA or Brightline enforcing against a tracker, monetized or not; absence of evidence, not proof.
- Did not read Google Play's impersonation policy text or VIA Rail / Brightline trademark guidelines.
- Not legal advice; a short consult with a lawyer is advisable before monetizing NJT/Metrolink data.
