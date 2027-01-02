# Brand Book

**The product:** upload a client's logo, pick colours and fonts, and download a client-ready brand book and logo files.

**Who it's for:** solo freelance brand designers who lose 15–25 unpaid hours per client building the handover by hand.

**What's in it:** clients, three templates (template 1 is required at launch), suggested colours from the logo, colour and font changes, Add a page, PDF download, logo assets as PNGs, sign-up with saved clients, Pro paid in naira (clean downloads, Figma download, more than one client), and a landing page.

**What's out:** pitch deck, social posts, AI-written text, layout editing, EPS and print colours (CMYK), and studio or team features.

**When it works:** a stranger opens the live link with a sample logo and, unaided, downloads a brand book in under 15 minutes, with nothing broken or empty.

**Stage we're on:** stage 2, checkpoints 1 and 2 done (sign-in, saved clients, Add a page, logo assets, PDF or PNG pages). Checkpoint 3 is next: logo PNG downloads, "Made with Brand Book", and Choose template. Update this line when a stage's checks pass.

**What the app has now:**
- Live at https://brand-book-zeta-five.vercel.app. Vercel project `brand-book` deploys every push to `main` of github.com/jeslyugo/brand-book (public). `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are set in Vercel for Production and Preview (public values; locally in `.env.local`).
- New client: a name and an SVG or PNG logo (up to 5 MB), or the sample logo. Colours are suggested from the logo.
- Editor: change 2–5 colours (name, hex, picker, reset to the logo's colours), pick one of 6 bundled font pairs, and see a readability check.
- Sign-up and sign-in with email and password (Supabase project `brand-book`, eu-west-3). Each person's brands are saved to their account in `public.clients`, guarded by row-level security; brands from before sign-in are brought over once (`src/brands.ts`).
- All brands: the account's brands with their covers; open, start a new one, or delete one.
- Two templates (`src/templates/`), 13 pages each, all reading their tokens, with a Template 1 / Template 2 switch in the editor header.
- Add a page: Letterhead, Email signature or Logo on colour (`src/templates/layouts.ts`), after the current page; edit, move or remove it in the Page tile. Up to 12 added pages.
- Logo assets: full colour, black, white and icon. Black and white keep white details cut out (`src/lib/logoVersions.tsx`). No logo downloads yet.
- Download menu: PDF, or PNG pages as a zip, both made on the server (`src/pdf/`, `api/pdf.js`) with the client's fonts inside.

**Full documents:** `docs/01-problem.md`, `02-prd.md`, `03-mvp.md`, `04-flows-and-screens.md`, `05-build-plan.md`, `06-design-system.md` (the app's own look) and `07-stage-1-plan.md` (stage 1 in three checkpoints) and `08-stage-2-plan.md` (stage 2 in three checkpoints). Where they differ, `05-build-plan.md` sets scope.

## Environments

| Place | Where it runs | Keys live in | Corner label |
| --- | --- | --- | --- |
| Development | the laptop, `npm run dev` | `.env.local` (git ignores it) | Development |
| Staging | the `stage-3` branch on Vercel: https://brand-book-git-stage-3-chibugokoro-2637s-projects.vercel.app | Vercel, Preview | Staging |
| Production | `main` on Vercel: https://brand-book-zeta-five.vercel.app | Vercel, Production | none |

- Work goes to `stage-3` first. It reaches `main`, and so the live app, only after it's checked on staging.
- The label (`src/EnvLabel.tsx`) reads `VITE_VERCEL_ENV`, which Vercel sets when it builds. Every branch except `main` is a Preview build, so other branches' links say Staging too. The label is never in the PDF or PNG pages.
- `.env.example` names every key and where it goes, with no values, and stays in git. Add a new key there in the same commit that first uses it.
- Paystack: test keys in Preview and Production until launch day. On launch day the live keys go in Production only. Secret keys never go in `.env.local` or start with `VITE_`.
- All three places share one Supabase project for now, so an account or client changed on staging changes in the live app too.
- Staging links ask for a Vercel login.

## Payments

Not built yet. These are the rules for when it is.

- **Price:** Pro costs **15,000 naira** (1,500,000 kobo), paid once, for one year. (The $29/month in `docs/04-flows-and-screens.md` is old.)
- **Kobo:** Paystack counts in kobo, 100 kobo to a naira. Send and compare amounts in kobo, as whole numbers.
- **Test mode:** use Paystack in test mode everywhere, production included, until launch day.
- **Starting a payment:** the server starts it and sets the price and the person. Nothing from the browser decides either.
- **Checking a payment:** the server asks Paystack about it and checks all four: it is paid, in naira (NGN), for the full price, and for this person. Only then does it set "Pro until". If any check fails, nothing changes.
- **Paying again early:** the new year starts the day they pay. "Pro until" becomes one year from that payment, and any time left on the old year isn't added.
- **Never twice:** the same payment never counts twice, whether the person reloads the page, the webhook repeats, or both arrive at once. The database enforces it, with one row per Paystack reference.
- **Webhook:** it runs the same checks and sets "Pro until" the same way, so a person who closes the tab after paying still gets Pro.
- **Webhook signature:** if `PAYSTACK_WEBHOOK_SECRET` is set, check the `Paystack-Signature` header with it; if not, check `x-paystack-signature` with `PAYSTACK_SECRET_KEY`. Check the raw body before reading it, and refuse anything that doesn't match. The two headers are signed differently, so read Paystack's webhook docs before writing this.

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
