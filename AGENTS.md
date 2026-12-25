# Agent instructions: Zaria Suya Spot website

You are working on a one-page static website for Zaria Suya Spot, a suya business in Zaria, Nigeria. Sonmalan Technologies builds it. Read this file fully before you touch anything.

Copy this file's contents into CLAUDE.md as the single line `@AGENTS.md` if your tool reads CLAUDE.md instead.

## Read first, in this order

1. memory.md: the facts, decisions and open questions. It is the source of truth.
2. docs/06-standards-and-milestones.md: which rules win, the conflicts waiting for a decision, and which milestone we are in.
3. docs/01-PRD.md: what we are building and why.
4. docs/04-design-brief.md: how it must look and read.
5. docs/02-TRD.md: how it is built.
6. docs/03-site-flow.md and docs/05-implementation-plan.md: order of work. docs/10-responsive-and-motion-spec.md: hero motion, responsive rules and placeholders. docs/11-enquiry-form-spec.md: the form. docs/13-ux-strategy.md: interaction states, link targets and flows. docs/15-design-system.md and tokens/tokens.css: the authoritative tokens and components. docs/17-copy-deck.md: every word on the site. docs/11-enquiry-form-spec.md: the enquiry form.

If two documents disagree, memory.md wins, then the design brief for anything visual, then the TRD for anything technical. Tell the user about the conflict and fix the losing document.

## Precedence and milestones

- The Master Website Design and Development Prompt is the universal quality standard. Approved project documents override it where they conflict. Rules from the client or Usman are always binding. Our own drafts are not approved until Usman or the client approves them. See docs/06.
- Work runs in ten milestones: understanding, requirements validation, information architecture, UX strategy, brand and visual system, content, development, optimisation, quality assurance, agency review.
- Finish one milestone, report it in the format in docs/06, section 6, and stop. Do not start the next until the user says okay. Move on only if the milestone is tested and has no bugs.
- Do not build anything (repository, tooling, code, assets) until milestones 1 to 6 are approved and the user gives the go-ahead.
- If the documents conflict or information is missing, document it and ask. Do not assume.

## The rules that matter most

1. Never invent a fact. Business name, phone numbers, address, hours, prices, units, review text, ratings, the owner's story and social links come from the client or from memory.md. If a fact is missing, leave a visible placeholder in the source, ask the user, and do not guess. Placeholders must never reach a production build.
2. The site must not look or read as AI-generated. The banned list in docs/04-design-brief.md, section 5, is binding. Check every change against it.
3. The hero has exactly one button: Order on WhatsApp. The only other control in the hero is the small text link that pauses the motion. The header has a quiet row of up to four text links. They are links, not buttons.
4. One left edge. Every heading, paragraph, price, button and link starts on the same left edge. No centred text. No right-aligned price column.
5. Space before decoration. If something feels cramped, add space. If something feels empty, leave it.
6. Real over decorative. Real photographs, real quotes, real numbers, or nothing. Placeholder food photographs are allowed on staging only, as docs/10, section 5, describes, and must never reach production. No stock images in production. No icons used as decoration. No emojis anywhere, including code comments, commit messages and copy.
7. One fact lives in one place. Facts are in src/data/site.config.json and src/data/menu.json. Templates read them. If you type the same fact twice in source, stop and fix it.
8. Do not add dependencies, frameworks, animation libraries, icon packs, analytics scripts or fonts that the TRD does not list. Ask first.

## Stack and constraints

- Static HTML, CSS and a little vanilla JavaScript. One Node build script. No framework, no bundler, no CSS framework.
- JavaScript budget: 6 KB gzipped. The site, including the enquiry form, must work with JavaScript off.
- Fonts: Archivo (display, weight 800) and Public Sans (text), self-hosted woff2.
- Colours, type sizes, spacing and radius come from tokens/tokens.css, copied to src/css/tokens.css at build. Never edit the copy. No raw hex values anywhere else. No gradients, shadows or blurs.
- Radius: 6 px on buttons and inputs, 10 px on images. Nothing else has a radius.
- Type sizes follow the master prompt scale in the design brief. The hero headline is the only exception.
- Spacing uses the approved values only: 8, 16, 24, 32, 40, 48, 64, 80, 96, 128. Container maximum width 1440 px.
- Performance budgets are in the TRD, section 8. A change that breaks a budget is not done.
- Hosting is Hostinger (LiteSpeed). Built files go to public_html. Headers, redirects, caching and the 404 page are in public/.htaccess. Do not add inline scripts or inline styles, because the content security policy forbids them.
- The enquiry form uses Formspree. See the section below.
- Links to other pages on this site open in a new tab: `target="_blank"`, `rel="noopener"`, and visible link text ending in (opens in a new tab).

## Commands

These exist once phase 1 of the implementation plan is complete. Until then, build them first.

```
npm run dev       local server with rebuild
npm run media     process images
npm run build     production build into dist/
npm run check     validate meta, links, assets, config and placeholders
npm run audit     Lighthouse, accessibility and HTML validation
```

Run `npm run check` before every commit and `npm run audit` before every pull request.

## How to write code here

- Semantic HTML. One h1. Landmarks. Descriptive link text. Alt text written from the real photograph.
- CSS in cascade layers: tokens, base, layout, components. Prefer one class per component. Avoid selectors that depend on nesting depth. Check specificity so spacing rules do not cancel each other.
- Mobile first. Test at 360, 390, 768, 1024, 1440 and 1920 px wide.
- Honour `prefers-reduced-motion` and Data Saver in the hero image sequence.
- Motion follows docs/10, section 3: transform and opacity only, the duration and easing tokens, entrances only where listed, and nothing above the fold except the hero sequence.
- Layout follows docs/10, section 4: mobile first, em-based media queries, no horizontal scroll from 280 to 3840 px, and the full set of media features listed there.
- Visible focus on every interactive element. Targets at least 44 by 44 px.
- Keep files small and plain. No clever abstractions in a site this size.

## How to write words

- Use only the words in docs/17-copy-deck.md. If a string is missing, add it there first and run tests/copy_checks.py. Voice rules are in docs/04-design-brief.md, section 6. Voice: plain, short, warm. Sentence case.
- Use ₦ with a thousands comma: ₦10,000. Phone numbers in groups of four: 0814 605 1704.
- Banned: em dashes, hype words (best, authentic, mouth-watering, sizzling, elevate, crafted), vague marketing phrases (revolutionise, unlock your potential, cutting-edge, seamless, world-class, empowering, next-generation), exclamation marks, "not just X, it's Y", slogans in threes, invented statistics, invented testimonials.
- Do not write the owner's story for him. Ask for his words.
- When you edit longer text, apply the humanizer skill, then read it aloud once.

## Skills to use, and when

| Stage | Skill | Use it for |
|---|---|---|
| Before designing or restyling | frontend-design | Make a short plan, review it against the brief, then build. Spend boldness in one place. |
| Writing or reviewing any interface words | ux-copy | Button labels, messages, empty and error states, the 404 page |
| After every visible change, and before sign-off | design-critique | Structured review: first impression, usability, hierarchy, consistency, accessibility |
| Editing paragraphs of copy | humanizer | Strip patterns that read as machine-written |

## When something is unknown

1. Look in memory.md. The answer may already be there.
2. If it is not, add a line under Open questions in memory.md with who can answer it.
3. Use a placeholder such as `{{CONFIRM: opening hours}}` in the source. The build will refuse to release it.
4. Tell the user plainly what is missing. Do not fill the gap with a plausible value.

## Preferred sources button

It is behind `flags.preferredSources` and defaults to off. Do not turn it on until the final domain appears in Google's source preferences tool at https://www.google.com/preferences/source. When you turn it on, add the CSP entries the TRD, section 11, lists and test the button on a signed-in browser. Do not write the feature's name into surrounding copy.

## Enquiry form

- Five fields only, as specified in docs/11: name, phone number, topic, date needed (optional) and message. Visible labels above the fields. No placeholder text as a label, no floating labels, no visible captcha.
- Plain HTML post to Formspree. The endpoint comes from site.config.json. JavaScript only adds inline thank-you and error messages.
- Keep the hidden honeypot field named `_gotcha`, hidden off-screen with CSS, not with `display: none`.
- Copy comes from the copy deck in the design brief. Button label: Send enquiry.
- A production build must fail if the endpoint is still a placeholder.
- Never commit Formspree private keys or API tokens. The form ID in the page is public and that is fine.
- Test with a real message after every change to the form or the headers.

## Things never to do

- Do not publish a new address, phone number or hours until memory.md says they are confirmed.
- Do not add review or aggregateRating structured data for the client's own business.
- Do not remove noindex or the password from the staging site.
- Do not commit credentials, keys or the client's private messages.
- Do not use the client's current logo file directly on photographs or at small sizes. Use the approved versions.
- Do not delete anything from memory.md. Mark entries as superseded instead.

## Definition of done

A task is done when all of these hold.

- It matches the PRD, the design brief and the TRD.
- `npm run check` and `npm run audit` pass.
- It passes the banned list and the five design tests in the design brief.
- No placeholder, stock image or invented fact remains in dist/.
- memory.md records any decision made, any fact confirmed and any new question.
- The user has seen it on a real phone or the staging site, not only a desktop window.

## Commits and reviews

- Small commits with plain messages in the imperative: "Add menu renderer", "Fix hero overlay on light frames".
- One concern per pull request. Link the PRD or plan section it serves.
- A pull request that changes the look includes a phone screenshot at 390 px and at 1440 px.
