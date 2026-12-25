# Project memory: Zaria Suya Spot website

This file is the project's working memory. Read it before every session. Update it during every session. Do not delete entries. If something changes, add a new line and mark the old one as superseded.

Last updated: 25 December 2026

## How to use this file

- Confirmed facts come from the client or from Usman at Sonmalan Technologies. They are safe to use.
- Unverified facts come from public listings or third-party pages. Do not publish them until they move to Confirmed.
- Open questions need an answer from the named owner. Do not guess the answer.
- Decisions have an ID, a date and a reason. A later decision can supersede an earlier one.
- Format for new entries: a short line, the date, and the source.

## Project snapshot

- Client: Zaria Suya Spot, a suya business in Zaria, Kaduna State, Nigeria. The client is a friend of Usman.
- Builder: Sonmalan Technologies (Usman). Phone and WhatsApp 09031520418, email sonmalantechnologies@gmail.com, sonmalan.github.io.
- Phase 1: a static website (home page, privacy page, 404) with a Ken Burns photograph hero, big type and a premium, minimal design. Phase 2 comes later.
- Stage now: milestones 1 to 6 approved. Milestone 7 (development) in progress and paused for a handoff: CSS, data, media, fonts, icons and link-preview images are done. JavaScript, the build script, checks and the milestone 7 report are not written (see docs/06 and the handoff note). Nothing is built, and nothing will be until Usman gives the go-ahead. Hosting is Hostinger and the site will have a Formspree form (8 December 2026).
- No move, new address or new-location content for now (10 December 2026).

## Confirmed facts

| Fact | Value | Source, date |
|---|---|---|
| Display name | Zaria Suya Spot | Menu card and Google listing, 6 December 2026 |
| Website domain | https://zariasuyaspot.com | User supplied, 25 December 2026 |
| Name on menu card | "Zaria suya spot ltd" | Menu card, 6 December 2026 |
| Business email and form recipient | zariasuyaspotltd@gmail.com | Usman, 7 December 2026. Confirmed as the form recipient on 10 December 2026. |
| Business name | Zaria Suya Spot Ltd | Usman, 9 December 2026. The owner chose this form on 10 December 2026, for the site and the Google listing. |
| Phone for calls and WhatsApp | 08132018431, the same number for both | Usman, 9 December 2026 |
| Opening hours, current shop | 6pm to 12am every day | Usman, 9 December 2026 |
| Logo | Navy ribbon "Zaria Suya" over a yellow crescent, raster on white | File sent by Usman, 6 and 7 December 2026 |
| Phone on the menu card | 08132018431 | Menu card |
| Google review link | https://g.page/r/CeGfUuHHAxoiEBE/review | Message from the business, 6 December 2026 |

### Menu as given

| Group | Item | Description | Price in naira | Note |
|---|---|---|---|---|
| Suya | Steak suya | Special beef | 500 | Per stick, confirmed 9 and 10 December 2026 |
| Suya | Liver and kidney suya | Price per stick | 1,000 | Per stick, reconfirmed 10 December 2026 |
| Kilishi and dambun nama | Kilishi | Kebab | 5,000 to 20,000 per pack | 9 December 2026: packs start from 5k up to 20k. Supersedes the earlier 10,000 and 20,000. Sizes in between are not stated. |
| Kilishi and dambun nama | Dambun nama | Meat floss | 1,000 to 20,000 per pack | 9 December 2026: packs start from 1k up to 20k. Supersedes the earlier 2,000, 5,000, 10,000 and 20,000. |
| Grills | Grilled fish | Specially mixed with fried potatoes | 6,000 | |
| Grills | Local chicken | Vegetables included | 5,000 | |
| Grills | Grilled chicken | Vegetables included | 7,000 | |
| Other | Noodles | Served with fried egg and chicken wings | Left out | 9 December 2026: left out of the menu for now, at the client's request |
| Other | Tea | Made from fresh leaves, preferably served hot | 1,000 | |

## Unverified facts

| Fact | Value | Source | To verify with |
|---|---|---|---|
| Address | 5a Zaria-Sokoto Road, Zaria | Public listing aggregator, 6 December 2026 | Client |
| Coordinates | 11.1443759, 7.6756896 | Google Maps link redirect, 6 December 2026 | Client, and again after the move |
| Google rating | About 3.9 from about 426 reviews | Public listing aggregator, 6 December 2026 | The live Google listing at build time |
| Second phone number | +234 903 565 8078 | Public listing aggregator | Dropped on 9 December 2026: the client uses 08132018431 for everything |
| Popular items | Chicken suya and the yaji spice are praised in reviews | Review highlights on listing sites | Client |
| Atmosphere | Relaxed evening spot | Review highlights on listing sites | Client |

## Decisions

| ID | Date | Decision | Reason |
|---|---|---|---|
| D-001 | 7 Dec 2026 | Phase 1 is a static site. Upgrade later. | Usman's instruction. Fast, cheap, simple. |
| D-002 | 7 Dec 2026 | Plain HTML, CSS and a little JavaScript with one Node build script. No framework. | One page and two data files. A framework adds nothing. |
| D-003 | 7 Dec 2026 | Superseded by D-014. Hosting on Cloudflare Pages with a GitHub repository. | Free, fast, supports a headers file. |
| D-004 | 7 Dec 2026 | Hero has one headline and one button, Order on WhatsApp. | Usman's UX rules. |
| D-005 | 7 Dec 2026 | One left edge for all text. No centred text. No right-hand price column. | Usman's UX rules. |
| D-006 | 7 Dec 2026 | Fonts: Archivo 800 for display and Public Sans for text, self-hosted. Test Big Shoulders Display against Archivo on the real hero before locking. | Plain, sign-painter feel. Not a common generated-site default. |
| D-007 | 7 Dec 2026 | Colours from the client's logo: navy, deep navy, yellow, ash, white. Sample the final logo file to fix the hex values. | The brand colours win. |
| D-008 | 7 Dec 2026 | No emojis, no gradients, no stock photos in production, no invented numbers. Placeholder photographs on staging only, see D-035. | Usman's rule: it must not look AI-generated. |
| D-009 | 7 Dec 2026 | Preferred-sources button is built behind a flag, default off, until the domain shows in Google's tool. | Google decides eligibility. The feature is for Top Stories, which is news. |
| D-010 | 7 Dec 2026 | Full meta suite generated from site.config.json, including Open Graph, Twitter, geo, icons and manifest. | Usman's SEO requirement. |
| D-011 | 7 Dec 2026 | Analytics: Cloudflare Web Analytics, cookieless. Changed on 8 Dec 2026: now optional and off until the client chooses, since hosting moved to Hostinger. | No consent banner. Revisit for events. |
| D-012 | 7 Dec 2026 | Superseded by D-034. The pause-video control is a small text link under the hero button. | WCAG 2.2.2 needs it. It is the one exception to the one-button rule. Needs client approval. |
| D-013 | 7 Dec 2026 | Do not mark up the client's own reviews as structured data. | Google has not allowed self-serving reviews for local businesses. Recheck the current guidance. |
| D-014 | 8 Dec 2026 | Hosting is Hostinger, not Cloudflare Pages. Supersedes D-003. | Usman's instruction. |
| D-015 | 8 Dec 2026 | The site gets a form, handled by Formspree. This reverses the PRD non-goal of "no forms". | Usman's instruction. |
| D-016 | 8 Dec 2026 | Spam control for the form: honeypot field, Formspree's own filtering and domain restriction. No visible captcha widget. | Keeps the page quiet and avoids extra third-party scripts. Confirm which options the client's Formspree plan allows. |
| D-017 | 8 Dec 2026 | Headers, redirects, caching and the 404 page are set in a .htaccess file on Hostinger, not in _headers and _redirects. | Hostinger runs LiteSpeed, which reads .htaccess. Confirm that header rules apply on the client's plan and survive a cache purge. |
| D-018 | 8 Dec 2026 | The form must work as a plain HTML POST with JavaScript off. JavaScript only adds inline success and error messages. | Opera Mini and low-end phones. Keeps the JavaScript budget small. |
| D-019 | 8 Dec 2026 | Superseded by D-045. The form is its own band after the reviews, with three fields. | Keeps the page quiet and WhatsApp as the main route. |
| D-020 | 8 Dec 2026 | The JavaScript budget rises from 3 KB to 4 KB gzipped, to cover the form handler. | One small script for the video and the form. Superseded by D-038. |
| D-021 | 8 Dec 2026 | First deploys are manual: upload dist/ and .htaccess to public_html by File Manager or SFTP. Automate later. | Few changes expected. Hostinger's Git deploy expects built files in the repository. |
| D-022 | 8 Dec 2026 | The Master Website Design and Development Prompt is the universal standard. Approved project documents override it. Rules from Usman or the client are binding. Our drafts are not approved until Usman or the client approves them. | Usman's instruction. See docs/06. |
| D-023 | 8 Dec 2026 | Work runs in ten milestones. After each one I report and wait for Usman's okay. I move on only if it is tested and has no bugs. | Usman's instruction. |
| D-024 | 8 Dec 2026 | No building until the client information is in and Usman gives the go-ahead. The earlier suggestion to set up the repository and tooling now is on hold until milestone 7. | Usman's instruction. |
| D-025 | 8 Dec 2026 | The master prompt wins over earlier project drafts, except: the hero headline stays much bigger, other pages open in a new window, the form error styling is my call, and brand personality uses my recommendation. | Usman's decision. See docs/06, section 3. |
| D-026 | 8 Dec 2026 | Type scale is the master prompt's. Hero headline is fluid 56 to 152 px. Menu item names H4 22. Group titles, prices and the hero support line H3 28. | C1 and C2. |
| D-027 | 8 Dec 2026 | Radius 6 px on buttons and inputs, 10 px on images. Spacing from the master prompt's approved values, section padding 80, 96 and 128 px. Container 1440 px. | C3, C4 and C5. Supersedes the 4 px radius and the 192 px spacing. |
| D-028 | 8 Dec 2026 | Header has the logo and up to four text links (Menu, Gallery, Enquiry, Visit). No hamburger. The hero keeps one button. | C9. Master prompt needs working navigation. Supersedes the logo-only header. |
| D-029 | 8 Dec 2026 | A complete Privacy Policy page, opening in a new tab, with link text that says so. No Terms page. | C8. The form collects personal data. W3C G201. |
| D-030 | 8 Dec 2026 | The enquiry form sits on a white surface. Errors use danger red #B3261E with a plain sentence and a 2 px field border. The light-surface button is navy with white text. | C7, decided by me at Usman's request. |
| D-031 | 8 Dec 2026 | Brand personality: minimal, with the plainness of a roadside sign board. Industry research done. | C12 and C13. See docs/07. |
| D-032 | 8 Dec 2026 | Superseded by D-041. The story band is about the yaji, written from the owner's words only. | Usman: do something about the yaji. |
| D-033 | 8 Dec 2026 | Confirmed by Usman: other pages open in a different tab (the Privacy Policy). | Closes Q-30. Builds on D-029. |
| D-034 | 9 Dec 2026 | The hero is a Ken Burns sequence of three or four photographs. No video. The pause link reads Pause motion. | Usman's decision. Lighter than video. Spec in docs/10. Supersedes the video background and D-012. |
| D-035 | 9 Dec 2026 | Dummy restaurant food photographs are allowed as placeholders on staging only. Labelled, listed in a manifest, and a production build fails if any remain. | Usman's decision. The master prompt forbids placeholders in a finished site, so the limits matter. |
| D-036 | 9 Dec 2026 | Brand personality is premium and minimal. Animation is clean and working, within the tokens in docs/10, section 3. | Usman: it must look premium with clean working animation. |
| D-037 | 9 Dec 2026 | Responsive: the full set of media queries, 280 to 3840 px, em-based breakpoints, an automated sweep and real-device tests. | Usman: the layout must not break on any device. |
| D-038 | 9 Dec 2026 | Script budget 6 KB gzipped and CSS 20 KB gzipped. | Covers the hero sequence, entrances and the form. |
| D-039 | 9 Dec 2026 | The business name shown is Zaria Suya Spot Ltd. The title tag must be rewritten to fit 60 characters. | Usman, 9 December 2026. The Google listing says Zaria Suya Spot, so Q-32 stays open. |
| D-040 | 9 Dec 2026 | Menu v1 leaves out noodles and chicken suya. Kilishi and dambun nama are price ranges per pack. Steak suya is 500 per stick. | Client answers, 9 December 2026. |
| D-041 | 10 Dec 2026 | No yaji content. The story band is removed. Docs/08 is withdrawn. | Usman: not using any yaji. Supersedes D-032. |
| D-042 | 10 Dec 2026 | No moving or new-address content. FR-10, the move notice and the new-location config are removed. | Usman: forget the moving address. |
| D-043 | 10 Dec 2026 | The business name is Zaria Suya Spot Ltd everywhere, site and Google listing. Closes Q-32. | The owner chose it. The Google Business Profile name should be edited to match. |
| D-044 | 10 Dec 2026 | The form recipient is zariasuyaspotltd@gmail.com. | Usman, 10 December 2026. |
| D-045 | 10 Dec 2026 | The enquiry form has five fields: name, phone, topic, optional date, message. Spec in docs/11. | Usman asked for a professional form from the business information. Supersedes D-019. |
| D-046 | 10 Dec 2026 | Milestones 1 and 2 approved on condition of the corrections, which were made. Milestone 3 started. | Usman, 10 December 2026. |
| D-047 | 10 Dec 2026 | All links to web pages open in a new tab and say so. Links to WhatsApp and the phone are hand-offs and stay in the same tab. | Builds on D-029 and D-033. |
| D-048 | 11 Dec 2026 | Milestone 3 approved by Usman. Moving to milestone 4. | Usman, 11 December 2026. |
| D-049 | 11 Dec 2026 | The supplied logo is the logo. In milestone 5 we make flat, light-on-dark and square versions from it, and the owner approves them. | Usman: I already gave you the logo. |
| D-050 | 11 Dec 2026 | Delivery and payment are dropped. No address field in the form. | Usman, 11 December 2026. |
| D-051 | 11 Dec 2026 | Social links and photographs will be provided later. Placeholders cover staging. | Usman, 11 December 2026. |
| D-052 | 11 Dec 2026 | UX strategy decisions U1 to U9 are proposed in docs/13 and wait for approval. | Milestone 4 gate. |
| D-053 | 11 Dec 2026 | Milestone 4 approved by Usman, and decisions U1 to U9 approved. | Usman, 11 December 2026. |
| D-054 | 11 Dec 2026 | Colours sampled from the supplied logo: navy #121F5A, yellow #F1D70F, derived navy-deep #0B1439, ash #E8E9ED, muted #5C627A. Supersedes the estimates. | Milestone 5. Proposed as DS1, awaiting approval. |
| D-055 | 11 Dec 2026 | Flat and light-on-dark logo versions and a ZS square mark are drawn from the supplied logo, in assets/logo. | Milestone 5. DS2 to DS4. The owner approves them (Q-41). |
| D-056 | 11 Dec 2026 | Archivo 800 at width 85 and Public Sans 400 to 700 confirmed. Big Shoulders Display rejected for lacking tabular figures. Fonts total 30.5 KB. | Milestone 5. DS5. |
| D-057 | 11 Dec 2026 | Hausa text deferred. None of the candidate fonts has the letters ɓ ɗ ƙ ƴ. | Milestone 5. DS6. |
| D-058 | 11 Dec 2026 | The short-viewport rule (U6) applies at a height of 36em or less in any orientation, because the real logo needs 96 px of width. | Milestone 5 correction. Wider than the version approved, so it needs reconfirming. |
| D-059 | 11 Dec 2026 | Focus ring is 3 px with a 3 px offset everywhere. | Consistency fix in milestone 5. |
| D-060 | 12 Dec 2026 | Milestone 5 approved by Usman. DS1 to DS7 and the widened U6 are treated as approved with it. The owner's approval of the logo versions is still open (Q-41). | Usman, 12 December 2026. |
| D-061 | 12 Dec 2026 | docs/17-copy-deck.md is the single source of truth for every string. The copy deck in the design brief points to it. | Milestone 6. |
| D-062 | 12 Dec 2026 | The Reviews band is left out at launch unless real customer comments are supplied with permission. Leave a review sits in the Visit band and the footer. The Story section is not used. | Milestone 6. The master prompt forbids invented reviews. |
| D-063 | 12 Dec 2026 | Home title: Zaria Suya Spot Ltd | Suya, kilishi and grills in Zaria (55 characters). Description 146 characters. | Milestone 6. Supersedes the long example title. |
| D-064 | 12 Dec 2026 | A complete Privacy Policy is drafted in docs/17, section 7, for the owner and a legal check. It makes no compliance claim. | Milestone 6. Q-23. |
| D-065 | 12 Dec 2026 | The tea description is restored to the client's own words, preferably served hot. | A copy check caught a changed word that was also a banned one. |
| D-066 | 12 Dec 2026 | Milestone 6 approved by Usman, including the copy deck, the headline, the midnight wording and the logo versions as a package. The owner has not separately confirmed the logo versions (Q-41 stays open). | Usman, 12 December 2026. |
| D-067 | 12 Dec 2026 | Go-ahead to build (milestone 7) given by Usman. | Usman: "Go to next milestone". |
| D-068 | 12 Dec 2026 | Temporary latitude: decide what is right for the project even where the master prompt says otherwise, for now, and log every deviation. Nothing fake may reach production. | Usman, 12 December 2026. |
| D-069 | 14 Dec 2026 | Deviation: esbuild is used only to minify CSS and JavaScript at build time. No bundling, no framework. | Smaller, safer than hand-written minifiers. The TRD said no bundler. |
| D-070 | 14 Dec 2026 | Deviation: placeholder photographs are generated procedurally (skewers of meat over glowing coals) because real food photographs cannot be downloaded in the build environment. Staging only, labelled Placeholder, blocked in production. | Usman approved dummy photographs on staging. |
| D-071 | 14 Dec 2026 | Deviation: the staging build shows three clearly labelled placeholder quotes in the Reviews band so the layout can be tested. Production omits the band unless real comments with permission are supplied. | Latitude in D-068. |
| D-072 | 14 Dec 2026 | The project lives in a normal working folder with node_modules (the outputs folder cannot hold symlinks) and is synced to the outputs folder with tar. | Environment limit. |
| D-073 | 14 Dec 2026 | Build work was paused at Usman's request so a context transfer block and a zip of all files could be made. Milestone 7 is in progress, not finished. | Usman, 14 December 2026. |
| D-074 | 19 Dec 2026 | src/js/main.js written (hero sequence, entrance reveals, enquiry form). 2.5 KB gzipped minified against the 6 KB budget. Tested with 15 jsdom tests in tests/js/main.test.mjs. Not tested in a real browser. | Milestone 7 build step, awaiting Usman's review. |
| D-075 | 19 Dec 2026 | layout.css: `.hero__slide.is-leaving` now also sets `opacity: 1`, so the leaving slide stays solid while the next one fades in over it. Without it both slides fade at once and the navy background shows through mid-fade. | Cross-fade correctness. |
| D-076 | 19 Dec 2026 | The Pause motion button carries the Play label in a `data-play` attribute, written from copy key hero.play, so the string is not typed in the script. The script reads the Pause label from the button text. | One fact in one place. |
| D-077 | 19 Dec 2026 | package.json test script changed to `node --test tests/js/*.test.mjs`, because Node 22 does not accept a directory path. | Node 22 behaviour. |
| D-078 | 19 Dec 2026 | The date field is limited to today or later by the min attribute and to 12 months ahead by the script, using the single message "Choose today or a later date." A date more than 12 months away gets that same message. | docs/11 has one date message only. See Q-48. |
| D-079 | 19 Dec 2026 | Usman gave standing permission to finish the project. Milestones 7 to 9 were completed and tested in one pass. Milestone 10 (ten-role review) was done as a self-review only, see docs/19. | Usman's message of 19 December 2026. |
| D-080 | 19 Dec 2026 | build.mjs, check.mjs, dev.mjs written. Production build blocks on: placeholder siteUrl, localhost, missing Formspree id, unverified location, open copy markers, placeholder photographs, and flags that are not implemented. | Rules in docs/17 and docs/06. |
| D-081 | 19 Dec 2026 | No Reviews band is built until config.reviews holds real comments. No placeholder testimonials, even on staging. | Master prompt trust rule. |
| D-082 | 19 Dec 2026 | The back-to-home link on the privacy, thank-you and 404 pages opens in the same tab. Only the Privacy Policy links open a new tab. | The copy deck gives no new-tab wording for it. |
| D-083 | 19 Dec 2026 | Form tail (button, status, note, WhatsApp line) grouped in div.form__actions. Phone pattern escaped for the v flag. Hero pause link on its own line. See docs/19 for all fixes. | Found in the real-browser test. |
| D-084 | 19 Dec 2026 | The .htaccess www rule redirects to the exact host in siteUrl, not always to the apex. | Avoids a redirect loop with the canonical URL. |
| D-085 | 19 Dec 2026 | docs/master-prompt.md and docs/execution-framework.md written from the addendum. | Action item in the context transfer. |
| D-086 | 20 Dec 2026 | Added a local build (npm run build:local) with relative paths. It writes preview/ and a root index.html that open by double-click. dist/ (absolute paths) only works on a web server. Found when Usman opened dist/index.html and saw a blank page. | Usability fault in the first delivery. |
| D-087 | 20 Dec 2026 | Real photographs from Images.zip replace every placeholder. Mapping in docs/21. Placeholder images and make-placeholders.py removed. | Usman's brief of 20 December 2026. |
| D-088 | 20 Dec 2026 | Header is fixed with the nav on the right (replaces the nav-under-logo layout of docs/10). Phone menu is a hamburger panel. | Usman's brief. |
| D-089 | 20 Dec 2026 | Menu redesigned as category sections with photo cards. Menu item names now use the owner's capitalisation. Tea has no card photograph because none was supplied. | Usman's brief. |
| D-090 | 20 Dec 2026 | Hero headline line-height 0.92 raised to 1.04. Cause of the suspected text collision. | Descenders touched the next line. |
| D-091 | 20 Dec 2026 | A branch location exists (Zango, Sabon Gari). This SUPERSEDES the earlier decision that the move and a second address were dropped. The branch has no map, coordinates, phone or hours. | Usman's brief. |
| D-092 | 20 Dec 2026 | Main address confirmed by Usman: No. 5A, Opposite Aifass Motel, Sokoto Road, MTD, Zaria, with the supplied Google Maps embed. location.verified set to true, marker C1 closed. Q-35 (MTD) and Q-43 closed. | Usman's message. |
| D-093 | 20 Dec 2026 | Favicons and app icons are made from the original logo artwork, not the ZS monogram. Link-preview image rebuilt from the real grill photograph. | Usman's brief. |
| D-094 | 20 Dec 2026 | CSP gains frame-src https://www.google.com for the map. Privacy page gains an Embedded map row. | Map embed. |
| D-095 | 20 Dec 2026 | Footer credit reads "Website crafted by Sonmalan Technologies" and links to https://sonmalan.github.io/start/. | Usman's brief. |
| D-096 | 22 Dec 2026 | Pause motion toggles its label only. aria-pressed removed. Q-48 closed. | Avoids announcing the state twice. |
| D-097 | 22 Dec 2026 | Branch opening hours are the same as the main location (Usman). Added to the page and to the branch structured data. | Usman's message. |
| D-098 | 22 Dec 2026 | Tea card uses an original illustration (src/media/generated/tea.svg) because no photograph was supplied and none can be downloaded here. | Usman asked for an image there. |
| D-099 | 22 Dec 2026 | scripts/enhance.py cleans and enlarges the small hero photographs. Real 2560 px originals are still preferred. | Usman asked for HD. |
| D-100 | 22 Dec 2026 | Added: open-now badge, per-item WhatsApp order links, sticky and highlighted category links, hero progress bars and entrance, gallery mosaic with lightbox. Headline is not animated, to keep LCP fast. | Usman approved. |
| D-101 | 22 Dec 2026 | Date needed field accepts any date from today. Hero slides 2 to 4 carry a valid placeholder src. | Fixes from the review of weaknesses. |
| D-102 | 22 Dec 2026 | Ken Burns zoom raised to 1.2 with larger, per-photograph drift. Reduced-motion visitors get the cross-fade slideshow only. | The effect was too faint and was switched off by reduced-motion settings. |
| D-103 | 22 Dec 2026 | Open-now badge uses a green pulsing dot when open and red when closed, switching on the minute at 18:00 and 00:00 Nigerian time. | Usman's request. |
| D-104 | 22 Dec 2026 | Tea card uses Usman's photograph (products/Tea.png, enhanced). Gallery rotates photographs between tiles every 6 seconds. Form returns empty 7 seconds after success. Favicon enlarged. | Usman's request. |
| D-105 | 22 Dec 2026 | Hero holds still only for keyboard focus. Play always resumes. Pause now also stops the zoom (animation-play-state !important). | Bug reported by Usman. |
| D-106 | 22 Dec 2026 | Gallery rotation no longer stops for a resting mouse or for reduced motion. Added a Pause photo changes button. Fade-out rule made stronger than the reveal rule. | Bug reported by Usman. |
| D-107 | 22 Dec 2026 | Reduced motion keeps a gentle 10 percent zoom (kb-gentle), no pan. This deliberately differs from the strict reading of the setting, so owners can see the effect. One CSS line removes it. | Usman asked for the zoom. |
| D-108 | 22 Dec 2026 | Map: no transform around it, fixed heights, reload on resize. Form: credentials omit, console diagnostics, plain-post fallback on a 4xx answer or when opened from a file. | Bugs reported by Usman. |
| D-109 | 24 Dec 2026 | The logo is the image supplied on 24 December 2026, used as is (cut-out PNG and WebP plus a keyline version for dark backgrounds). The traced SVG logos and the ZS monogram are retired. Brand colours re-sampled from it: navy #142261, deep navy #0E1948, yellow #EED407. | Usman: use this exact logo without fail. |
| D-110 | 24 Dec 2026 | Phone and WhatsApp for the whole website: 08146051704 (+2348146051704). Supersedes the earlier number (Q-37). | Usman. |
| D-111 | 24 Dec 2026 | Steak Suya is 1,000 naira per stick. | Usman. |
| D-112 | 24 Dec 2026 | RC No. 1391865 shown in the hero, footer, privacy page and structured data. | Usman. |
| D-113 | 24 Dec 2026 | Hero and gallery Pause/Play are icon buttons with an accessible name that changes. | Usman. |
| D-114 | 24 Dec 2026 | FAQ section, llms.txt, richer sitemap and robots, security.txt, humans.txt, one JSON-LD graph with Menu and FAQPage, search-intent regexes and URL-variant redirects (src/data/seo.json). | Usman asked for an SEO and GEO suite. |

## Open questions

| # | Question | Owner | Status |
|---|---|---|---|
| Q-01 | Exact business name: Zaria Suya Spot, Zaria Suya Spot Ltd, or another? Is "Mtd" part of the name or the area? | Client | Closed 9 Dec 2026: Zaria Suya Spot Ltd (D-039). MTD treated as the area. |
| Q-02 | Which number is for calls and which for WhatsApp? | Client | Closed 9 Dec 2026: 08132018431 for both |
| Q-03 | Opening hours at the new place. | Client | Closed 10 Dec 2026: dropped with the move (D-042) |
| Q-04 | New address and move date. | Client | Closed 10 Dec 2026: dropped (D-042) |
| Q-05 | Is steak suya 500 naira per stick? What is the noodles price? | Client | Closed 9 Dec 2026: 500 per stick. Noodles left out (D-040) |
| Q-06 | What do the kilishi and dambun nama prices stand for? | Client | Closed 9 Dec 2026: packs, as ranges (D-040). Optional follow-up Q-34 |
| Q-07 | Is chicken suya sold? | Client | Closed 9 Dec 2026: left out for now (D-040) |
| Q-08 | Domain wanted. Does the client own one? | Client | Open |
| Q-09 | Instagram, Facebook and TikTok links | Client | Open, to be provided later |
| Q-10 | Logo | Client | Closed 11 Dec 2026: the supplied logo is the logo (D-049) |
| Q-11 | Delivery, shipping and payment methods | Client | Closed 11 Dec 2026: not needed (D-050) |
| Q-12 | Price, payment terms, delivery date, revision rounds, domain and hosting ownership | Usman and client | Open |
| Q-13 | Approve the headline "Suya, off the grill in Zaria." | Client | Closed 12 Dec 2026: approved by Usman (D-066) |
| Q-14 | Is the client happy to show a Google rating number? | Client | Open |
| Q-15 | Does the client approve the Pause motion text link in the hero? | Client | Open |
| Q-16 | Photographs: who shoots them and when? No video is needed. | Client and Usman | Open, to be provided later |
| Q-17 | What is the form for, and which fields? | Client | Provisional answer in docs/11. Owner approval is Q-36. |
| Q-18 | Which email receives form submissions? | Client | Closed 10 Dec 2026: zariasuyaspotltd@gmail.com (D-044) |
| Q-19 | Who owns the Formspree account, the client or Sonmalan? Which plan? The free plan allows 50 submissions a month and keeps 30 days. | Usman and client | Open |
| Q-20 | Which Hostinger plan, and who holds the hPanel login? Is the domain bought through Hostinger or elsewhere? | Usman and client | Open |
| Q-21 | Deploy method on Hostinger: upload to public_html by File Manager or FTP, or auto-deploy from GitHub? | Usman | Open |
| Q-22 | Does the header rule block in .htaccess work on the client's plan? Test early. | Usman | Open |
| Q-23 | Is a short privacy line needed under the form, given what it collects? Check Nigeria Data Protection Act obligations. | Usman | Open |
| Q-24 | Approve or change the recommended resolutions for conflicts C1 to C15 in docs/06, section 3 | Usman | Closed 8 Dec 2026, see D-025 to D-031 |
| Q-25 | Form error colour: yellow text, or a light coral danger token? (conflict C7) | Usman | Closed 8 Dec 2026, see D-025 to D-031 |
| Q-26 | Add a real Privacy Policy page for the form? (conflict C8) | Usman | Closed 8 Dec 2026, see D-025 to D-031 |
| Q-27 | Start an industry reference review in milestone 5? (conflict C12) | Usman | Closed 8 Dec 2026, see D-025 to D-031 |
| Q-28 | Approve the brand personality: minimal, with the plainness of a roadside sign board? (conflict C13) | Usman | Closed 8 Dec 2026, see D-025 to D-031 |
| Q-29 | Okay on milestone 1, project understanding | Usman | Closed 10 Dec 2026, see D-046 |
| Q-30 | Confirm the reading of "pages must open in a different window": the Privacy Policy and any other internal page open in a new tab. | Usman | Closed 8 Dec 2026, see D-033 |
| Q-31 | Yaji questions for the owner. | Client | Closed 10 Dec 2026: dropped (D-041) |
| Q-32 | Which form of the name goes on the site and the Google listing? | Usman and client | Closed 10 Dec 2026: Zaria Suya Spot Ltd (D-043) |
| Q-33 | Who collects the placeholder photographs, and from which source? | Usman | Open |
| Q-34 | Optional: which pack sizes sit between the minimum and maximum for kilishi and dambun nama? | Client | Open |
| Q-35 | Confirm that MTD is the area name and not part of the business name. | Client | Open |
| Q-36 | The owner confirms the form's topic list and the optional date field (docs/11). | Client | Open |
| Q-37 | Does the owner reply to enquiries by phone call or WhatsApp? It may change the success wording. | Client | Open |
| Q-38 | Edit the Google Business Profile name to Zaria Suya Spot Ltd so it matches the site (NAP consistency). | Client and Usman | Open |
| Q-39 | Approve or change the UX decisions U1 to U9 in docs/13, section 11 | Usman | Closed 11 Dec 2026: all approved (D-053). U6 was later widened, see Q-42 |
| Q-40 | Verify the map pin (11.1443759, 7.6756896) with the owner before launch, and get a Place ID if possible | Usman and client | Open |
| Q-41 | The owner approves the flat, light-on-dark and square logo versions in assets/logo | Client | Open |
| Q-42 | Approve or change DS1 to DS7 in docs/15 and reconfirm the widened U6 | Usman | Closed 12 Dec 2026: approved with milestone 5 (D-060) |
| Q-43 | Confirm the exact address wording for the page (5a Zaria-Sokoto Road, Zaria, Kaduna State) | Client | Open |
| Q-44 | The owner approves "midnight" as the wording for closing time (U2) | Client | Closed 12 Dec 2026: approved by Usman (D-066) |
| Q-45 | Two or three real customer comments, with permission, for a Reviews band | Client | Open |
| Q-46 | Agree the retention statement in the Privacy Policy with the owner | Usman and client | Open |
| Q-47 | Approve the whole copy deck in docs/17 | Usman | Closed 12 Dec 2026: approved (D-066) |
| Q-48 | Pause motion button changes its text and also uses aria-pressed. Screen reader guidance says a toggle button should keep a fixed label with aria-pressed, or change the label and drop aria-pressed, not both. Choose one. Also: should the date message mention the 12 month limit? | Usman | Open |

## Client materials

| Item | Status |
|---|---|
| Logo, raster | Received |
| Logo, original or vector | Not received |
| Menu card | Received |
| Kilishi and dambun nama prices | Received as ranges per pack on 9 December 2026 |
| Photographs | Not received. Placeholder photographs on staging meanwhile. |
| Hero video | Not needed. Ken Burns photographs replace it (9 December 2026) |
| Owner's story in his own words | Not received |
| Review quotes with permission | Not received |
| Social links | Not received |

## Research notes

What we learned on 6 and 7 December 2026, so nobody has to redo it.

Preferred sources, from Google Search Central and third-party write-ups:

- Google's button needs a script from news.google.com and an element with the attribute `google-add-preferred-source-btn`. Theme and language are set with `data-theme` and `data-lang`.
- Eligibility is decided by Google at domain or subdomain level, through its source preferences tool. The button does not create eligibility.
- It raises a site's visibility only for readers who chose that site, in Top Stories, and Google says also in AI Overviews and AI Mode. It does not affect ranking for others.
- Third-party posts say the script renders only for signed-in readers in supported locales, and that the wrapper needs an explicit width. Test both.
- One third-party page says Google renamed the feature "Favorites" on 1 December 2026. Not confirmed in Google's documentation. Check Google's documentation again before launch.
- Official page: https://developers.google.com/search/docs/appearance/preferred-sources

Why generated sites look generated, from design write-ups and the frontend-design guidance:

- Models produce the average of their training data: default indigo, Inter, gradient text, glass cards, identical rounded cards, emoji icons, eyebrow labels, fake stats, invented testimonials.
- The tells keep moving. A cream background with a serif and tiny grey text is now a tell too. A ban list helps, but real content and choices you can explain protect more.
- Writing gives it away as quickly as design: "not just X, it's Y", slogans in threes, hype words.

Video and performance, from web.dev and Chrome for Developers (superseded on 9 December 2026 by the Ken Burns hero, D-034):

- Use `autoplay muted loop playsinline`, a poster, and explicit width and height. A poster counts as an LCP candidate. Do not lazy-load the hero video. Strip the audio track. Respect reduced motion.

Favicons and previews:

- A small set is enough: favicon.ico, an SVG icon, a 180 px Apple icon, 192 and 512 px manifest icons and a maskable icon. Open Graph images should be 1200 by 630. Keep the file small for WhatsApp.

Local business markup:

- Use a Restaurant type with address, geo, hours, phone, cuisine and a menu link. Keep it in step with the visible page.

## Hostinger and Formspree notes

Researched 8 December 2026.

Hostinger:

- Static files go in public_html. Options: upload with File Manager or FTP, or connect GitHub for auto-deploy on static and PHP sites (Hostinger docs, Git page).
- Hostinger runs LiteSpeed, which reads .htaccess. There is no _headers or _redirects file. Headers, redirects, caching rules and a custom 404 page go in .htaccess. One forum thread reports security headers disappearing after a LiteSpeed cache purge on WordPress. Test on this site after every purge.
- Hostinger has a Cache Manager and an optional CDN in hPanel. After each deploy, purge the cache so visitors see the new version.
- Free SSL is included for every domain.
- There is no preview-URL system like Cloudflare Pages. Plan a staging subdomain with password protection and a noindex rule, and confirm what hPanel offers.

Formspree:

- A plain HTML form posting to https://formspree.io/f/FORM_ID works with no SDK and no JavaScript. The email address stays out of the page source.
- Free plan: 50 submissions a month, 30-day archive, unlimited forms. Over the limit, submissions are saved but no emails are sent until they are reprocessed. Paid plans start around 10 to 15 dollars a month. Check current pricing.
- Spam: Formshield filtering on all plans, a hidden honeypot field (_gotcha), reCAPTCHA, hCaptcha, Cloudflare Turnstile and a restrict-to-domain setting. Rate limit of 20 posts a minute per form.
- AJAX: send an Accept: application/json header to get JSON back. Older posts say this needs a paid plan and newer ones say it works across plans. Verify on the client's plan. A custom thank-you redirect may also be a paid feature. Otherwise Formspree shows its own thank-you page.
- Site policy impact: add https://formspree.io to form-action in the content security policy, and to connect-src if fetch is used.

## Ken Burns and media query notes

Researched 9 December 2026. Published guidance says still images with a CSS pan and zoom are much lighter than looping video and keep the browser relaxed, because only transforms and opacity animate. Use linear timing for the zoom, since easing looks odd. Give each image a different transform-origin so they move in different directions. Clip the frame with overflow hidden. MDN lists the media features available: width, height, aspect-ratio, orientation, resolution, hover, pointer, prefers-reduced-motion, prefers-contrast, forced-colors, prefers-color-scheme and others. prefers-reduced-data is experimental. MDN recommends em units in media queries so they respect font size settings. Full spec in docs/10.

## Industry reference review

Done on 8 December 2026 and written up in docs/07. Short version: restaurant guidance agrees that name, address, phone and hours must be found at once, the menu should be real page text, and photos must be real. Nigerian street food brand work favours bold, utilitarian type and avoids clichés such as flame icons and mascots. The spice, yaji, is a strong story anchor. Most examples are portfolio concepts, not proven sites, and the restaurant statistics come from vendors, so we do not use them.

## Change log

| Date | Change |
|---|---|
| 7 Dec 2026 | Planning documents created: PRD, TRD, site flow, design brief, implementation plan, agent instructions, this file. |
| 8 Dec 2026 | Hosting changed to Hostinger (D-014). Form added with Formspree (D-015 to D-018). Open questions Q-17 to Q-23 added. These documents were patched later the same day (see the next entry). |
| 8 Dec 2026 | PRD, TRD, site flow, design brief, implementation plan and AGENTS.md patched to version 0.2 for Hostinger and the Formspree form. Added TRD section 17 (contact form) and renumbered sources to 18. Pause control moved from corner to a text link under the hero button in the TRD, to match the design brief. |
| 8 Dec 2026 | Master prompt and execution framework received. Added docs/06-standards-and-milestones.md with precedence rules, 15 conflicts and gaps, milestone status and test criteria. Banned copy list extended (em dashes, vague phrases). Milestone 1 drafted, milestone 2 in progress. Build tasks on hold until the go-ahead. |
| 8 Dec 2026 | Usman's decisions on the master prompt conflicts applied (D-025 to D-031). Documents aligned to version 0.3. Industry reference review written (docs/07). Milestone 2 done, awaiting okay. Q-24 to Q-28 closed, Q-30 added. |
| 8 Dec 2026 | Yaji content plan written (docs/08). New-tab rule confirmed (D-033). Milestone 2 consistency check run, two small defects fixed. Milestone 1 and 2 report written (docs/09). Q-30 closed, Q-31 added. |
| 9 Dec 2026 | Client answers received: name Zaria Suya Spot Ltd, 08132018431, open 6pm to 12am daily, kilishi and dambun nama as pack ranges, steak suya per stick, noodles and chicken suya left out. Decisions: Ken Burns hero instead of video, placeholder photographs on staging, premium look with clean animation, full media queries. Documents updated to version 0.4. Docs/10 written. Q-01, Q-02, Q-05, Q-06 and Q-07 closed. Q-32 to Q-35 added. |
| 10 Dec 2026 | Usman's corrections applied: steak suya 500 and suya at 1,000, both per stick, business name Zaria Suya Spot Ltd chosen by the owner, no yaji, no moving address, form recipient zariasuyaspotltd@gmail.com. Docs/11 enquiry form spec written. Documents updated to version 0.5. Docs/08 withdrawn. Milestones 1 and 2 approved. Milestone 3 done (docs/12). |
| 10 Dec 2026 | Final re-verification of milestone 3: nav rule, tap counts, conversion table, sitemap against sections, form markup ids, JSON, menu data, hex values, 40 section references, 20 open questions. One leftover (design brief said three form fields) fixed. |
| 11 Dec 2026 | Milestone 3 approved. Logo accepted as supplied. Delivery and payment dropped. Social links and photographs later. Milestone 4 written: docs/13 (UX strategy and interaction model), docs/14 (report), tests/ (fold model and checks). Form helper text shortened to meet the 8-word budget. Q-10 and Q-11 closed, Q-39 and Q-40 added. |
| 11 Dec 2026 | Milestone 4 approved with U1 to U9. Milestone 5 written: docs/15 (design system), tokens/tokens.css, logo versions and mark in assets/logo, previews in assets/preview, tests/ds_checks.py, docs/16 (report). Colours replaced with sampled values across all documents. First-screen model corrected twice (real font widths, real logo size). Q-41 and Q-42 added. |
| 12 Dec 2026 | Milestone 5 approved. Milestone 6 written: docs/17 (copy deck, metadata, privacy policy, accessibility text), tests/copy_checks.py, docs/18 (report). Tea description restored to the client's words. Q-42 closed, Q-43 to Q-47 added. |
| 14 Dec 2026 | Milestone 6 approved and the go-ahead to build given. Milestone 7 started: repo layout, data, procedural placeholders, media pipeline, fonts, icons, link-preview images, three stylesheets. Paused at Usman's request for a context transfer block and a zip. D-066 to D-073 added. Q-13, Q-44 and Q-47 closed. |
| 19 Dec 2026 | Milestone 7 resumed. src/js/main.js and tests/js/main.test.mjs written and passing. One CSS line changed (D-075). D-074 to D-078 and Q-48 added. |
| 19 Dec 2026 | Project finished to staging. Build, check and dev scripts, all HTML, real-browser sweep, axe, Lighthouse. D-079 to D-085 added. docs/19 and docs/20 written. |
| 20 Dec 2026 | Real photographs, new header and mobile menu, menu redesign, locations and map, footer, icons and link preview. D-087 to D-095. docs/21 written. |
| 22 Dec 2026 | Second round: enhanced photographs, tea illustration, new features, fixes. D-096 to D-101. |
| 22 Dec 2026 | Third round: Ken Burns, live badge, tea photograph, rotating gallery, form reset, larger favicon. D-102 to D-104. |
| 22 Dec 2026 | Fourth round: bug fixes for pause and play, gallery rotation, reduced-motion zoom, map sizing and form failover. D-105 to D-108. |
| 24 Dec 2026 | Fifth round: new logo and colours, RC number, new phone, price, icon buttons, FAQ, SEO and GEO suite. D-109 to D-114. |
