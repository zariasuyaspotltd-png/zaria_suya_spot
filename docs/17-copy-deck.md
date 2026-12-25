# Zaria Suya Spot website: copy deck

Version 0.1, 12 December 2026
Milestone 6. This is the single source of truth for every word on the site. The copy deck in 04-design-brief.md, section 6, now points here. tests/copy_checks.py reads this file.

Items marked [C1] to [C6] are facts or approvals we still need. They are listed in section 9. A production build fails if any marker is still in the copy.

## 1. Voice and rules

- Plain, short and warm. It sounds like a person at the grill, not a brochure.
- Sentence case. Typographic apostrophes and quotation marks are applied at build. Naira written as ₦5,000, unit after the price.
- Nigerian English with British spelling. No idioms.
- Never invented: no numbers, quotes, awards, claims about ingredients, history or how the food is made. Only what the client has told us.
- Banned: em dashes, exclamation marks, hype words (best, authentic, mouth-watering, sizzling, delicious, famous, legendary, finest, ultimate, perfect), the master prompt's vague phrases (revolutionise, unlock your potential, elevate, cutting-edge, seamless, world-class, empowering, next-generation), slogans in threes, "not just X, it is Y".
- Budgets: headline 8 words or fewer, support line 10 or fewer, button 3 or fewer, helper text 8 or fewer, field error 12 or fewer, status message 20 or fewer, page copy 450 words or fewer excluding the menu data and the privacy page. Average sentence 15 words or fewer.

## 2. Page copy

| Key | Copy | Note |
|---|---|---|
| hero.h1 | Suya, off the grill in Zaria. | Approved by Usman on 12 December 2026 |
| hero.support | Open every day, 6pm to midnight. | U1 and U2. Approved by Usman on 12 December 2026 |
| hero.button | Order on WhatsApp | |
| hero.pause | Pause motion | Accessible name and tooltip of the pause button (icon only) |
| hero.play | Play motion | Accessible name and tooltip when paused |
| hero.rc | RC No. 1391865 | Company registration number supplied by Usman on 24 December 2026 |
| footer.rc | RC No. 1391865 | Same number as hero.rc |
| faq.h2 | Questions people ask | |
| faq.q1 | Where is Zaria Suya Spot? | |
| faq.a1 | We have two locations in Zaria. The main location is at No. 5A, Opposite Aifass Motel, Sokoto Road, MTD, Zaria. The branch is by ITN Mosque, close to Daula Restaurant, Zango, Sabon Gari, Zaria. | Addresses as supplied by Usman |
| faq.q2 | What time does Zaria Suya Spot open? | |
| faq.a2 | We open every day, 6pm to midnight, at both locations. | |
| faq.q3 | How much is suya? | |
| faq.a3 | Steak suya and liver and kidney suya are ₦1,000 per stick. | |
| faq.q4 | Do you sell kilishi and dambun nama? | |
| faq.a4 | Yes. Kilishi, also spelled kilichi, is ₦5,000 to ₦20,000 per pack. Dambun nama, also called meat floss, is ₦1,000 to ₦20,000 per pack. | Spelling variants help people who search for them |
| faq.q5 | What else is on the menu? | |
| faq.a5 | Grilled fish at ₦6,000, local chicken at ₦5,000, grilled chicken at ₦7,000, and tea at ₦1,000. | |
| faq.q6 | How do I order? | |
| faq.a6 | Message us on WhatsApp or call 0814 605 1704. You can also use the Order link on any menu item, or send an enquiry with the form on this page. | |
| menu.h2 | Menu | |
| menu.intro | Suya by the stick. Kilishi and dambun nama by the pack. Grilled chicken, fish and tea too. | Replaces the old hero support line |
| menu.button | Order on WhatsApp | After the last menu group |
| gallery.h2 | Gallery | Section appears only when real photographs exist |
| enquiry.h2 | Send an enquiry | |
| enquiry.intro | Ask a question or tell us what you need. | |
| visit.h2 | Find us | |
| visit.address | 5a Zaria-Sokoto Road, Zaria, Kaduna State | Footer wording, supplied by Usman on 20 December 2026 |
| visit.hours | Open every day, 6pm to midnight. | Same wording as the hero |
| visit.directions | Get directions | |
| visit.call | Call 0814 605 1704 | |
| visit.whatsapp | Order on WhatsApp | |
| visit.review | Leave a review | Used here when there is no Reviews band |
| visit.directions.main | Directions to the main location | |
| visit.directions.branch | Directions to the branch | |
| visit.main.title | Main location | Supplied by Usman on 20 December 2026 |
| visit.main.address | No. 5A, Opposite Aifass Motel, Sokoto Road, MTD, Zaria. | Supplied by Usman on 20 December 2026 |
| visit.branch.title | Branch location | Supplied by Usman on 20 December 2026 |
| visit.branch.address | By ITN Mosque, close to Daula Restaurant, Zango, Sabon Gari, Zaria. | Supplied by Usman on 20 December 2026 |
| visit.map.title | Map showing the Zaria Suya Spot main location | Accessible name of the map frame |
| visit.map.caption | The map shows the main location. | |
| nav.open | Open navigation menu | Accessible name of the phone menu button |
| nav.close | Close navigation menu | |
| menu.jump | Menu categories | Accessible name of the category links |
| status.open | Open now. Closes at midnight. | Shown by the script from Zaria time (UTC+1, no daylight saving) |
| status.closed | Closed now. Opens at 6pm. | |
| menu.order | Order | Visible text of the order link on each menu card |
| menu.order.label | Order {item} on WhatsApp | Accessible name. {item} is replaced by the item name |
| gallery.open | View larger photograph | Accessible name prefix of each gallery link |
| gallery.pause | Pause photo changes | Accessible name and tooltip of the gallery pause button (icon only) |
| gallery.play | Play photo changes | |
| lightbox.close | Close | |
| lightbox.prev | Previous photograph | |
| lightbox.next | Next photograph | |
| footer.name | Zaria Suya Spot Ltd | |
| footer.privacy | Privacy Policy (opens in a new tab) | |
| footer.credit | Website crafted by Sonmalan Technologies (opens in a new tab) | Wording supplied by Usman on 20 December 2026. Links to sonmalan.github.io/start |
| footer.copyright | © 2026 Zaria Suya Spot Ltd | Year set at build |
| notfound.h1 | Page not found | |
| notfound.body | This page does not exist or has moved. | |
| notfound.link | Go to the home page | |
| thanks.h1 | Thank you. | Only if the Formspree plan allows a redirect |
| thanks.body | We have your message. | |
| thanks.link | Go to the home page | |

The Reviews band has no copy yet. It needs two or three real customer comments with the customers' permission (optional, not a blocker). Until then the band is left out, and "Leave a review" sits in the Visit band and the footer. The Story section is not used.

## 3. Navigation, buttons and links

| Label | Where | Type |
|---|---|---|
| Menu | Header, footer | Link |
| Gallery | Header, footer, only when the section exists | Link |
| Enquiry | Header, footer | Link |
| Visit | Header, footer | Link |
| Order on WhatsApp | Hero, after the menu | Button |
| Order on WhatsApp | Enquiry, Visit, footer | Link |
| Get directions | Visit, footer | Button in Visit, link in footer |
| Call 0814 605 1704 | Visit, footer | Link |
| Leave a review | Visit band, or the Reviews band if it exists | Link |
| Privacy Policy (opens in a new tab) | Enquiry note, footer | Link |
| Pause motion | Hero | Text control |
| Play motion | Hero, while paused | Text control |
| Go to the home page | 404 page, thank-you page | Link |

WhatsApp message, pre-filled: "Hello Zaria Suya Spot Ltd, I would like to order: " (it ends with a colon and a space so the visitor types the order).

## 4. Menu copy

| Group | Item | Description | Price shown |
|---|---|---|---|
| Suya | Steak Suya | Special beef | ₦1,000 per stick |
| Suya | Liver and Kidney Suya | | ₦1,000 per stick |
| Kilishi and Dambun Nama | Kilishi | Kebab | ₦5,000 to ₦20,000 per pack |
| Kilishi and Dambun Nama | Dambun Nama | Meat floss | ₦1,000 to ₦20,000 per pack |
| Grills | Grilled Fish | Specially mixed with fried potatoes | ₦6,000 |
| Grills | Local Chicken | Vegetables included | ₦5,000 |
| Grills | Grilled Chicken | Vegetables included | ₦7,000 |
| Drinks | Tea | Made from fresh leaves, preferably served hot | ₦1,000 |

These are the client's own words. Pack sizes for kilishi and dambun nama are not stated (Q-34). Noodles and chicken suya are left out at the client's request.

## 5. Enquiry form copy

The fields, helper text and messages are the ones in 11-enquiry-form-spec.md. They are repeated here so every string is in one place.

| Key | Copy | Note |
|---|---|---|
| form.name.label | Your name | |
| form.phone.label | Phone number | |
| form.phone.help | We use it only to reply to you. | |
| form.topic.label | What is it about? | |
| form.topic.empty | Choose one | |
| form.topic.large | A large order | |
| form.topic.packs | Kilishi or dambun nama packs | |
| form.topic.question | A question about the menu | |
| form.topic.other | Something else | |
| form.date.label | Date needed (optional) | |
| form.date.help | Leave this empty if there is no date. | |
| form.message.label | Your message | |
| form.message.help | For an order, say what and how many. | |
| form.button | Send enquiry | |
| form.sending | Sending | Shown on the button while sending |
| form.note | Your details are used only to reply to your enquiry. | Followed by the privacy link |
| form.alt | Prefer WhatsApp? Order on WhatsApp | |
| form.success | Thank you. We have your message. | |
| form.error | Your message did not send. Check your connection and try again, or order on WhatsApp. | |
| form.toomany | Too many tries. Please wait a minute and try again. | |
| form.err.name | Enter your name. | |
| form.err.phone | Enter a phone number we can reach, for example 08012345678. | |
| form.err.topic | Choose what it is about. | |
| form.err.date | Choose today or a later date. | |
| form.err.message | Write a message. | |
| form.err.summary | Please check the fields marked above. | |

## 6. Metadata

| Page | Title | Description |
|---|---|---|
| Home | Zaria Suya Spot Ltd \| Suya, kilishi and grills in Zaria | Suya restaurant in Zaria, Kaduna State. Suya, kilishi, dambun nama and grilled chicken. Open every day, 6pm to midnight. Two locations. Order on WhatsApp. |
| Privacy Policy | Privacy Policy \| Zaria Suya Spot Ltd | How Zaria Suya Spot Ltd uses the details you send through the enquiry form on this website. |
| Page not found | Page not found \| Zaria Suya Spot Ltd | This page does not exist or has moved. |
| Thank you | Thank you \| Zaria Suya Spot Ltd | We have your message. |

Other metadata:

| Item | Value |
|---|---|
| og:site_name | Zaria Suya Spot Ltd |
| og:title and twitter:title | Same as the home title |
| og:description and twitter:description | Same as the home description |
| og:image:alt | Written from the real link-preview image. Pattern: "Suya on the grill at Zaria Suya Spot Ltd, open every day from 6pm." |
| Manifest name and short name | Zaria Suya Spot Ltd and Zaria Suya |
| apple-mobile-web-app-title | Zaria Suya |
| Structured data description | Same as the home description |
| Structured data priceRange | ₦1,000-₦20,000 |
| Link-preview image text | Suya, off the grill in Zaria. And the hours line. Large type, nothing smaller than 40 px. |

The thank-you page and the 404 page carry `noindex`.

## 7. Privacy Policy

A complete page, written from what we know. It is a draft for the owner and for a legal check against the Nigeria Data Protection Act 2023 (Q-23). The page does not claim compliance. Markers [C5] and [C6] stand where the owner decides.

H1: Privacy Policy

| Heading | Text |
|---|---|
| Intro | This page explains how Zaria Suya Spot Ltd (RC No. 1391865) uses the details you send through the enquiry form on this website. Last updated: 24 December 2026. |
| What we collect | When you send an enquiry, we collect your name, your phone number, what your enquiry is about, an optional date and your message. We collect nothing else through this website. |
| Why | We use these details only to reply to your enquiry. |
| Who handles it | The form is run by Formspree, an online form service. Formspree receives what you send and passes it to us by email at zariasuyaspotltd@gmail.com. Formspree's own privacy policy explains how it handles data. [C5] |
| How long | Formspree keeps submissions for a limited time that depends on its plan. We keep the emails we receive for as long as we need them to reply to you. [C6] |
| Embedded map | The map in the Find us section is provided by Google Maps. Google may set cookies or collect technical data when the map loads. We do not control that. |
| Cookies | This website does not set cookies of its own. |
| Your choices | You can ask us what details we hold about you, or ask us to delete your message. Email zariasuyaspotltd@gmail.com or call 0814 605 1704. |
| Contact | Zaria Suya Spot Ltd (RC No. 1391865), 5a Zaria-Sokoto Road, Zaria, Kaduna State. Email zariasuyaspotltd@gmail.com. Phone 0814 605 1704. |
| Changes | If how we use your details changes, we will update this page and the date above. |

If analytics or Google's preferred-sources button is switched on, the Cookies row must be rewritten to say so.

## 8. Accessibility text

| Item | Text |
|---|---|
| Page language | en-NG. Any Hausa word gets lang="ha". |
| Skip link | Skip to main content |
| Header logo link, accessible name | Zaria Suya Spot Ltd, back to the top |
| Header navigation label | Main navigation |
| Footer navigation label | Footer |
| Logo image alt (the logo sits inside a link that already has a name) | Empty |
| Hero photographs | Decorative. Empty alt, hidden from assistive technology. |
| Gallery photograph alt, pattern | A sentence saying what is shown and where. Example: "Skewers of suya over charcoal at Zaria Suya Spot Ltd." Written from each real photograph. No "image of". Under 125 characters. |
| Link to a new tab | The words "(opens in a new tab)" are part of the visible link text |
| Pause motion control | A button whose visible text changes between Pause motion and Play motion. No aria-pressed, because the label already states the state (decision D-096). |
| Form status line | A live region, polite |
| Error messages | Linked to their field with aria-describedby. The field has aria-invalid while in error. |
| Section headings | Every section has an h2 and is labelled by it |
| Menu | One h3 per group, then a list of items |

## 9. Open items

Status as of 14 December 2026. Only C1 and C6 block a production build.

| ID | What is needed | Question | Who |
|---|---|---|---|
| C1 | Confirm the exact address wording and the map pin. Blocks production. | Q-40 and Q-43 | Client and Usman |
| C2 | Approve the headline. Resolved: approved by Usman on 12 December 2026. | Q-13 | Done |
| C3 | Approve "midnight" as the closing time wording. Resolved: approved by Usman on 12 December 2026. | Q-44 | Done |
| C4 | Two or three real customer comments, with permission, for a Reviews band. Optional, not a blocker. | Q-45 | Client |
| C5 | Add a link to Formspree's privacy policy after checking it. Do before launch. | Q-23 | Usman |
| C6 | Agree the retention statement with the owner and check it against the Nigeria Data Protection Act. Blocks production. | Q-23 and Q-46 | Usman and client |
| C7 | Approve the whole copy deck. Resolved: approved by Usman on 12 December 2026. | Q-47 | Done |
