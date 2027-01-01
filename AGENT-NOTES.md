# Agent notes: template 3

Branch: `agent/template-3` (pushed to GitHub, started from `stage-2`, which matches `main`). Not merged, so the live site still has templates 1 and 2 only.

## Read this first

**The Choose template step doesn't exist yet, on any branch.** It is part of stage 2, checkpoint 3. Template 3 is in the shared template list (`src/templates/index.ts`), so it shows in the template chooser the app has today: the Template 1 / 2 / 3 switch in the editor header. If the new step reads that same list, as the switch does, template 3 will appear there with no extra work. I didn't build the step, because you asked to review checkpoint 3 on its own.

## What I did

- **`src/templates/template3.tsx`**: one file with template 3's own tokens, the same 13 pages as templates 1 and 2 (same ids, titles, sections and order), and its look for Letterhead, Email signature and Logo on colour.
  - **Its look:** a book of plates. Each page is a picture area running off the edges, with the title and notes underneath like a caption. The sections run down the right edge as thumb tabs, with the open one in the main colour. Square corners, no boxes.
  - **How it differs:** template 1 is airy and editorial with the title on top; template 2 is rounded modules with the title on the left.
  - **Fonts:** only the client's chosen pair, all bundled. No new fonts.
- **`/preview`** (`src/dev/Preview.tsx`): the real editor with a made-up client. No sign-in, nothing saved, and only in `npm run dev`; the built app leaves it out. The options are listed at the top of that file.
- **Small changes to make that work:** `src/main.tsx` opens `/preview` in dev, and `src/state.ts` exports its reducer.
- **Templates 1 and 2 are unchanged.**
- **Commits:** one per page, each pushed.
- **Fixed after looking:** the paper was pure white, so the page's edge vanished against the app's white card. It is now a cool off-white.

## Stage 1 checks, with template 3 on /preview

| Check | Result |
| --- | --- |
| SVG logo: its fill colours are suggested | Pass, with a real file upload |
| PNG logo: see-through and near-white ignored, similar colours grouped | Pass: two close greens, a near-white and a yellow gave one green and the yellow |
| Changing a colour updates every page using it | Pass, all 13 pages |
| Text on a dark colour turns light | Pass, and back to dark on a pale colour |
| A font pair reaches every page and the PDF | Pass |
| The PDF has every page, the same fonts, no blank pages | Pass: PDFs of 13, 16 and 25 pages |
| On a phone it loads and every step can be reached | Loads at 375 px with the switch and controls in view. The uploads and edits above were done at 1440 px, not repeated at 375 px |

Also checked:
- **Text fit:** a script measured every line of text on 534 pages for clipping and overlap. It covered all six font pairs, a long name, accents (Àdùn & Ọmọ), 2 to 5 colours, a near-white main colour, and a full book (12 added pages with the longest text allowed). No faults. I broke some pages on purpose to confirm the script notices clipping.
- **Screens:** 1440, 1280, 1024, 768 and 375 px, with nothing running off the side.
- **PNG pages:** the zip has all 16 pages of a 16-page book.
- **Templates 1 and 2** still make their PDFs.
- **Build and secrets:** the build passes, and there are no secret keys in the code or the build.

## What I couldn't check

- **Vercel.** The PDF and PNGs were only made on the laptop. The server code is unchanged.
- **Signed in.** I didn't use an account, so saving and reopening a template 3 brand is untested. It uses the same saving as templates 1 and 2.
- **Your own clients' logos,** and a print on paper.

## What you must check on Saturday

1. Run `git checkout agent/template-3`, then `npm run dev`, and open http://localhost:5173/preview.
2. Page through the book and decide if you like the look. That's the one thing I can't judge for you. `http://localhost:5173/preview?sheet` shows every page at once.
3. On **Wrong ways to use the logo**, see if "Don't place it where it gets lost" makes sense. It puts the logo on the main colour, so it only looks lost when the logo and that colour are close. Templates 1 and 2 do the same.
4. Open http://localhost:5173, sign in, open a real client, switch to Template 3, and download the PDF. Then go to All brands and open it again: it should still be on Template 3.
5. If you're happy, merge `agent/template-3`, download one PDF from the live site, and change "Two templates" to "Three templates" in CLAUDE.md.

---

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
