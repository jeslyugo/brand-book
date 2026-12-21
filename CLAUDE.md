# Brand Book

**The product:** upload a client's logo, pick colours and fonts, and download a client-ready brand book and logo files.

**Who it's for:** solo freelance brand designers who lose 15–25 unpaid hours per client building the handover by hand.

**What's in it:** clients, three templates (template 1 is required at launch), suggested colours from the logo, colour and font changes, Add a page, PDF download, logo assets as PNGs, sign-up with saved clients, Pro paid in naira (clean downloads, Figma download, more than one client), and a landing page.

**What's out:** pitch deck, social posts, AI-written text, layout editing, EPS and print colours (CMYK), and studio or team features.

**When it works:** a stranger opens the live link with a sample logo and, unaided, downloads a brand book in under 15 minutes, with nothing broken or empty.

**Stage we're on:** stage 1 is done. Stage 2 is next: sign-up and sign-in, saved clients, Add a page, and the logo assets as PNGs. Update this line when a stage's checks pass.

**What the app has now:**
- Live at https://brand-book-zeta-five.vercel.app. Vercel project `brand-book` deploys every push to `main` of github.com/jeslyugo/brand-book (public).
- New client: a name and an SVG or PNG logo (up to 5 MB), or the sample logo. Colours are suggested from the logo.
- Editor: change 2–5 colours (name, hex, picker, reset to the logo's colours), pick one of 6 bundled font pairs, and see a readability check.
- Template 1: 13 pages (cover, contents, logo, construction, clear space, wrong uses, palette, colours in use, typography, type sizes, business card, social post, back cover), all reading its tokens.
- Download PDF: a 13-page A4 landscape PDF made on the server (`src/pdf/`, `api/pdf.js`), with the client's fonts inside.
- All brands: every brand is saved in this browser (IndexedDB, `src/brands.ts`) and listed with its cover; open, start a new one, or delete one. No sign-in yet, so the list isn't on other devices.
- Two templates, with a Template 1 / Template 2 switch in the editor header.

**Full documents:** `docs/01-problem.md`, `02-prd.md`, `03-mvp.md`, `04-flows-and-screens.md`, `05-build-plan.md`, `06-design-system.md` (the app's own look) and `07-stage-1-plan.md` (stage 1 in three checkpoints). Where they differ, `05-build-plan.md` sets scope.

## Rules

**Stack**
- React, Vite and TypeScript, deployed on Vercel.
- Laptop first: design for a laptop screen, and make sure every screen still opens and works on a phone.
- On every screen size the book stays in view while the controls change it: three columns from 1400 px, book and controls side by side from 1024 px, and below that the book on top with the controls in tabs.
- The PDF is made on the server from the same page components as the preview, and it refuses to download rather than fall back to another font.
- Supabase for data and sign-in: email and password only, with "Confirm email" turned off. The app never sends email.
- Payments in naira go through Paystack. They start and are confirmed on the server. Never trust the browser for whether someone is Pro.
- Secret keys go only into Vercel's environment settings. Never put them in code, in `.env` files that get committed, or in the browser bundle.

**Templates**
- Each template is one file: a design system (colours, fonts and spacing, as tokens) and its list of pages.
- Every page and every ready-made layout reads the tokens, never fixed values. A layout added to a template takes on that template's look.
- A page added later takes its place and its page number from the list.

**Colours**
- SVG: read its fill colours.
- PNG: sample its pixels, ignore see-through and near-white ones, and group similar colours.
- Suggest them as the client's colours; the designer can change any of them.
- If text on a colour would be hard to read, switch it to the template's light or dark colour.

**The app's look**
- The app's own screens follow `docs/06-design-system.md`: its colours, fonts, type sizes, spacing, corners and buttons. The brand book templates don't; they use their own tokens.

**Fonts, icons and scroll bars**
- Bundle every font with the app, so the PDF never falls back to another font.
- Use Lucide icons everywhere.
- Hide every scroll bar.

**Talking to me**
- When I must do something by hand, end your message with short numbered steps.

## Before you say it's done

1. The build passes with no TypeScript errors.
2. Open the app in the browser at laptop width (1440 and 1280), tablet width (1024 and 768), then phone width, and walk through what you changed.
3. Run the current stage's "Done when" checks from `docs/05-build-plan.md` that your change touches.
4. If the change touches pages, templates or fonts, download the PDF and check every page and every font.
5. Make sure no secret key appears anywhere in the code or the browser.
6. Say what you checked, and what you couldn't.
