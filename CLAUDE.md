# Brand Book

**The product:** upload a client's logo, pick colours and fonts, and download a client-ready brand book and logo files.

**Who it's for:** solo freelance brand designers who lose 15–25 unpaid hours per client building the handover by hand.

**What's in it:** clients, three templates (template 1 is required at launch), suggested colours from the logo, colour and font changes, Add a page, PDF download, logo assets as PNGs, sign-up with saved clients, Pro paid in naira (clean downloads, Figma download, more than one client), and a landing page.

**What's out:** pitch deck, social posts, AI-written text, layout editing, EPS and print colours (CMYK), and studio or team features.

**When it works:** a stranger opens the live link with a sample logo and, unaided, downloads a brand book in under 15 minutes, with nothing broken or empty.

**Stage we're on:** stage 1 is built and its checks pass on a laptop: client, colours, fonts, template 1 (13 pages) and the PDF (made on the server, `src/pdf/`). It's live at https://brand-book-zeta-five.vercel.app (Vercel project `brand-book`, deploys from `main` of github.com/jeslyugo/brand-book). Stage 2 is next. Update this line when a stage's checks pass.

**Full documents:** `docs/01-problem.md`, `02-prd.md`, `03-mvp.md`, `04-flows-and-screens.md`, `05-build-plan.md`, `06-design-system.md` (the app's own look) and `07-stage-1-plan.md` (stage 1 in three checkpoints). Where they differ, `05-build-plan.md` sets scope.

## Rules

**Stack**
- React, Vite and TypeScript, deployed on Vercel.
- Laptop first: design for a laptop screen, and make sure every screen still opens and works on a phone.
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

## Before you say it's done

1. The build passes with no TypeScript errors.
2. Open the app in the browser at laptop width, then at phone width, and walk through what you changed.
3. Run the current stage's "Done when" checks from `docs/05-build-plan.md` that your change touches.
4. If the change touches pages, templates or fonts, download the PDF and check every page and every font.
5. Make sure no secret key appears anywhere in the code or the browser.
6. Say what you checked, and what you couldn't.
