# Stage 1 plan: three checkpoints

Stage 1 of [05-build-plan.md](05-build-plan.md), split into three checkpoints. Each ends with a stop so the result can be checked in the browser before the next one starts. The app's own screens follow [06-design-system.md](06-design-system.md); the main screen is direction C, "Tiles" (section 8). There is no `docs/direction.png`, so section 8 and the canvas are the reference.

Stage 1 has no sign-in or saving: the client lives in this browser tab (kept in session storage, so a refresh doesn't lose it; closing the tab does).

## Checkpoint 1: a client, its colours and fonts, and the first four pages

**Build:**
- The app: React, Vite and TypeScript; the design system's tokens as CSS variables; Geist, Geist Mono and Inter bundled; scroll bars hidden; Lucide icons.
- **New client:** a name and an SVG logo (drop or pick a file, or "Try a sample logo"). SVGs are cleaned (no scripts, event handlers, outside links or embedded HTML) and shown as an image, never as live markup. Other file types and broken SVGs get the messages from 04-flows-and-screens.md.
- **Suggested colours:** read the SVG's fills (fill and stop-color attributes, style attributes, `<style>` rules); group near-identical colours; suggest up to five, most used first, at least two.
- **Editor (direction C):** pages on the left, the page in the middle, tiles on the right: Colours (pick a swatch, change its name and hex, add or remove, 2–5), Fonts (6 bundled pairs), Readability.
- **Template 1 as one file:** its tokens (light and dark colours, spacing, type scale, page size) and its list of pages. Pages read tokens and the client's choices only, never fixed values. First pages: Cover, Logo, Colours, Typography, numbered from the list.
- **Text on colour:** wherever text sits on a brand colour, it switches to the template's light or dark colour, whichever reads better.

**Done when (stage 1 checks this touches):** the SVG fills are suggested; changing a colour updates every page using it; dark colours get light text; a font pair changes every page; the app opens and every step is reachable on a phone.

## Checkpoint 2: the rest of template 1

**Built:**
- Template 1 is now 13 pages, laid out on a 12-column grid with one fixed style each for kicker, headline, standfirst, body and caption, and full-colour pages spaced through the book: Cover, Contents, The logo, Logo construction, Clear space and size, Wrong ways to use the logo, Colour palette, Colours in use, Typography, Type sizes, Business card, Social post, Back cover.
- New tokens: the grid, a tint and a guide colour, a reading width, and the fixed logo rules (clear space, minimum print and screen sizes).
- **PNG logos** (stage 1 needs them): pixels are sampled, see-through and near-white ones ignored, similar colours grouped; a solid white background is made see-through from the edges in, so white inside the logo stays.

**Left out for now:** a story page and a one-line description (not asked for in this checkpoint; the book has no empty pages without them).

**Done when:** every page is filled with nothing empty or broken; the PNG check from stage 1 passes.

## Checkpoint 3: the PDF download

**Build:**
- "Download PDF" makes an A4 landscape PDF of every page, with the bundled fonts embedded and text kept as text.
- Loading and error states from 04-flows-and-screens.md ("Making your brand book…", "We couldn't make the PDF…").
- **Approach (decided):** made on the server. The Vercel function `api/pdf.js` (code in `src/pdf/`) renders the same page components to one HTML file with the client's two fonts inlined, opens it in headless Chrome with scripts and network off, and saves a 13-page PDF at the page token size (A4 landscape). If either font fails to load it refuses, rather than ship a fallback. On a laptop the dev server answers `/api/pdf` with the local Chrome.
- Variable fonts are embedded by Chrome as glyph shapes with a text map: they look exact and the text can be selected and searched; static fonts (Syne, Space Grotesk, DM Serif, Instrument Serif) embed as normal fonts.
- Limit: a request over 4.4 MB (a very large logo) is refused before sending, with a message, because Vercel caps requests at 4.5 MB.

**Done when:** the PDF opens with every page, the same fonts, the same colours as the preview, and no blank pages; changing the font pair changes the PDF too. Then the stage line in CLAUDE.md moves on.
