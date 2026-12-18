# Agent notes: template 2

Branch: `agent/template-2` (pushed to GitHub). Not merged into `main`, so the live site still shows template 1 only.

## What I did

- **`src/templates/template2.tsx`**: one file with template 2's own tokens and the same 13 pages as template 1 (same ids, titles and sections, in the same order).
  - **Its look:** modular. An 8-column grid. The page number and title sit in a left column, with the content in rounded modules beside it, and a thin bar across the top carries the section and page number.
  - **Colours:** cooler greys and a blue for construction guides.
  - **Type and logo:** bigger, tighter headlines and small spaced labels, with more clear space around the logo (50% of its height).
  - **Pacing:** a cover in the main colour, a dark contents page and a dark back cover.
  - Every page reads the tokens and the client's colours and fonts, with no fixed values. It only uses the chosen font pair, so no new fonts.
- **Template switch:** a "Template 1 | Template 2" switch in the editor header, next to New client.
  - On a phone it spans the full width.
  - The choice is saved with the client in the tab, and older clients open on Template 1.
- **The PDF follows the switch.** The server checks the template name it is sent.
- **Template list:** `src/templates/index.ts` lists both templates.
- **Template 1 is unchanged:** `git diff main -- src/templates/template1.tsx` is empty.
- **Commits:** one per page, each pushed, plus fixes. Two fixes along the way:
  - I removed the naira sign (₦) from the type sample. Not every bundled font has it, so the PDF would have fallen back to another font for that one character.
  - On the Type sizes page, the samples now shrink to fit wide heading fonts (Syne cut them off before).

## What I checked

- **Build:** `npm run build` passes with no TypeScript errors.
- **PDF, made through the dev server** (`/api/pdf` with template 2):
  - Fraunces + Inter: 13 pages, A4 landscape, and the only fonts inside are Fraunces and Inter.
  - Syne + Manrope with a dark navy main colour, a near-white second colour and a red: 13 pages, and the only fonts inside are Syne and Manrope.
  - I looked at every page of both PDFs. Nothing is blank or empty.
  - Text on the navy colour turns light, and text on the near-white colour stays dark.
  - The near-white colour gets a thin edge so it can be seen.
- **Stage 1 "Done when" checks for template 2:**
  - Changing a colour updates every page: checked in the preview and in both PDFs.
  - A dark colour behind text switches it to the light colour: checked in the preview and the PDF.
  - The picked font pair is used on every page and in the PDF: checked.
  - The PDF has every page, the same fonts and no blank pages: checked.
  - On a phone, the app loads and every step is reachable: checked at 375 px, including the switch.
  - Suggested colours from SVG and PNG logos: unchanged. Template 2 uses the same colour code as template 1.
- **Screen sizes:** checked the switch and the book at 1440, 1280, 1024, 768 and 375 px. The choice survives a page reload.
- **Secrets:** no secret keys anywhere in the code, the build or tracked files. `Image reference/` and `.impeccable/` are still not tracked.

## What I couldn't check

- **The PDF on Vercel for this branch.** Vercel makes a preview link for each pushed branch, but it may ask you to sign in, so I only tested the PDF locally. The server code is the same as on `main`, plus the template check.
- **A real upload through the file picker.** I used the client already open in the browser tab and the sample logo in the PDF tests.
- **Your test client.** The "Adobe" client open in my browser tab had a white third colour. I reset its colours to the logo's while testing, so that white colour is gone. It only lived in that tab.

## What you must check on Friday

1. **Open the branch's preview link** from Vercel (Deployments → `agent/template-2`), or run it locally with `git checkout agent/template-2`.
2. **Flip between Template 1 and Template 2** with a real client of yours. Do you like template 2's look? It is the main thing I can't judge for you.
3. **Download a Template 2 PDF from the preview link** and look at every page, especially:
   - **Wrong ways to use the logo:** do the six examples make sense for your logo?
   - **Colours in use:** is the 100-square proportions grid clear?
4. **Try a long client name and a wide logo** in Template 2. I tested a square logo and a mid-length name.
5. **If you're happy, merge `agent/template-2` into `main`.** Then:
   - Update CLAUDE.md: "What the app has now" should say there are two templates.
   - In `docs/06-design-system.md`, mark "the Template 1 / 2 / 3 switch" as placed (it is in the editor header).
