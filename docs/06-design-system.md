# Brand Book: design system (the app's own look)

This is how **the app** looks: Home, the step screens, the editor, sign-up, Pro and the landing page. It is **not** how the brand books look. Each book template has its own tokens (see CLAUDE.md, "Templates"), and a client's colours never leak into the app's chrome, or the app's into the book.

**The idea in one line:** a calm light-grey canvas, soft white cards with big round corners, one near-black anchor, and a single lime accent for the one thing to do next. The app stays quiet so the client's logo and colours are the loudest thing on screen.

**Borrow the feel, never copy a brand.** From the references we take moods: roundness, a black anchor, one bright accent, big numbers, small mono labels. We don't take any logo, icon set, illustration, exact layout, product name or wording from them.

---

## 1. Colours

| Token | Value | Use | Why (from the references) |
|---|---|---|---|
| `--canvas` | `#EEEEEC` | Page background | Every light reference (timesheet, workflow and fitness screens) sits on a soft grey, not white, so the white cards float. |
| `--surface` | `#FFFFFF` | Cards, panels, inputs | The white cards in the workflow and fitness screens read as "the thing to look at". |
| `--surface-sunken` | `#F6F6F5` | Tiles inside a card, table header, hover rows | The timesheet screen nests a paler tile inside a white panel to group without lines. |
| `--ink` | `#141414` | Text, primary buttons, the sidebar | The near-black sidebar and frame (timesheet, workflow) and black cards (fitness) anchor each layout. |
| `--ink-muted` | `#6B6B70` | Labels, secondary text (≥ 4.5:1 on white and canvas) | Grey labels beside dark values ("Projects 3", "12 active") keep data scannable. |
| `--ink-subtle` | `#A3A3A8` | Placeholders, disabled, chart gridlines only | The faint "/8h" and "/3" suffixes show how quiet tertiary text can be. Never for text that must be read. |
| `--line` | `#E4E4E2` | Hairlines, input borders, dividers | The references barely use borders; when they do it's a whisper. |
| `--accent` | `#C3F25C` | The one main action per screen, selected state, progress | The lime ring in the timesheet screen and the lime hearts in the fitness screen: one bright colour that means "this". |
| `--accent-ink` | `#141414` | Text and icons on lime | Lime is light; only dark text passes contrast on it. |
| `--accent-soft` | `#EAFBC8` | Selected rows, lime tags | The lime tags in the timesheet table. |
| `--info-soft` | `#CDEBFA` | Info tags and notes | The pale blue bars and tags in the timesheet and dark dashboard. |
| `--warn` | `#FF7A2F` | Warnings, "unsaved", Pro nudges | The orange in the workflow avatar and the savings card is used for "pay attention". |
| `--danger` | `#E5484D` | Errors, destructive actions, count badges | The red notification badge in the workflow screen. |
| `--success` | `#2FA84F` | Saved, download ready | The green SLA line and progress bar. |

Rules:
- **One lime thing per screen.** If two things are lime, one of them is wrong.
- No gradients and no glass blur in the app. The glowing orange and frosted screens are mood, not system; the app has to stay fast and print-neutral.
- Light only at launch. The near-black is used as an anchor (sidebar, a dark card, the primary button), not as a dark mode.

## 2. Fonts (all bundled, all open licence)

| Role | Font | Weights | Why |
|---|---|---|---|
| **Headings** and big numbers | **Geist** (SIL OFL) | 500, 600 | The big "Activity", "96%" and "87" are a tight, plain grotesk with near-geometric rounds. Geist has that shape and stays crisp at 40px+ with tight tracking. |
| **Body** and UI | **Inter** (SIL OFL) | 400, 500, 600 | Labels and tables run at 12–15px. Inter's tall x-height and tabular figures (`font-feature-settings: "tnum"`) keep hex codes and step counts lined up, like the times in the timesheet table. |
| **Eyebrow labels** (small caps only) | **Geist Mono** (SIL OFL) | 500 | "ATHLETIC SCORE", "TODAY'S WORKOUT" and "NEXT DEPOSIT" are tiny spaced-out mono labels sitting over big values. Used only for eyebrows and hex codes, never for sentences. |

Bundle them as woff2 from npm (`geist`, `@fontsource-variable/inter`), self-hosted, `font-display: swap`. No Google Fonts link.

## 3. Type sizes

Laptop sizes. On phones (< 640px), `display` and `h1` step down one row; everything else stays.

| Token | Size / line | Font, weight | Tracking | Use |
|---|---|---|---|---|
| `display` | 56 / 60 | Geist 600 | -0.03em | Landing hero, the big "Ready" on Download |
| `h1` | 40 / 44 | Geist 600 | -0.025em | Screen titles ("Colours") |
| `h2` | 28 / 34 | Geist 600 | -0.02em | Card titles |
| `h3` | 20 / 26 | Geist 500 | -0.01em | Section labels inside cards |
| `body-lg` | 17 / 26 | Inter 400 | 0 | Intro lines, landing copy |
| `body` | 15 / 22 | Inter 400 | 0 | Default text, inputs |
| `small` | 13 / 18 | Inter 500 | 0 | Helper text, table cells, "Step 2 of 6" |
| `eyebrow` | 11 / 14 | Geist Mono 500, UPPERCASE | +0.12em | Labels over a value or a section |

Why: the references set big, tight headings against small, calm labels, with little in between ("Activity" over 13px rows; "87" over an 11px mono eyebrow). Big contrast in size does the work that colour and lines would otherwise do.

## 4. Spacing

Base unit 4px. Tokens: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96`.

| Where | Value | Why |
|---|---|---|
| Inside a card | 24 (laptop), 20 (phone) | The white cards in the workflow and fitness screens have generous, even padding. |
| Between cards | 16 | The timesheet panels sit close; the canvas shows as a thin gutter, which groups them as one dashboard. |
| Between sections on a screen | 48 | Big jumps separate ideas without needing rules. |
| Rows in a list | 12 vertical | The timesheet rows are compact but not cramped. |
| Max content width | 1120 | Laptop first: stays readable on a 13" screen without stretching. |

## 5. Corners

| Token | Value | Use | Why |
|---|---|---|---|
| `--r-sm` | 10 | Swatches, small thumbnails | Even small things in the references are never sharp. |
| `--r-md` | 16 | Inputs, tiles inside cards, dropdowns | The inner tiles in the timesheet screen are a step less round than their card. |
| `--r-lg` | 24 | Cards and panels | All the white cards have a big, soft radius. |
| `--r-xl` | 32 | The app shell, modals, the landing hero card | The outer frames of the timesheet and fitness screens are the roundest thing on screen. |
| `--r-pill` | 999 | Buttons, tags, segmented controls, the sidebar | Pills everywhere: "Expia" tags, "1H / 4H", the white play button, the black sidebar. |

Rule: **a thing inside another thing is less round than its parent** (inner radius ≈ outer radius minus the padding between them).

Shadows: one only, `0 1px 2px rgb(20 20 20 / 0.04), 0 8px 24px rgb(20 20 20 / 0.06)`, for floating things (menus, modals, toasts). Cards on the canvas get no shadow; the grey does the lifting, as in the references.

## 6. Buttons

All buttons are pills, Inter 500, with a Lucide icon at 18px, stroke 1.75, when they have one.

| Kind | Look | Use | Why |
|---|---|---|---|
| **Accent** | `--accent` fill, `--accent-ink` text | The one next step: "Next", "Download PDF" | The lime is the only bright thing in the timesheet screen, so the eye goes straight to it. |
| **Primary** | `--ink` fill, white text | Strong actions that aren't *the* next step: "Save", "Sign up" | The black cards and sidebar in the fitness and timesheet screens carry weight without colour. |
| **Secondary** | `--surface` fill, 1px `--line` border, `--ink` text | "Back", "Add a page", "Make another" | The white round "+" button in the fitness screen. |
| **Ghost** | No fill, `--ink-muted` text, `--surface-sunken` on hover | Inline and low-stakes actions | The quiet "Invite teammates" and "Settings" rows in the workflow screen. |
| **Danger** | `--danger` text on `--surface`, filled only in a confirm dialog | Delete client, remove page | The red badge shows red is kept for trouble. |
| **Icon** | 40px circle, `--surface-sunken` fill (or white on the dark sidebar) | Toolbar and sidebar actions | The round icon buttons in the timesheet sidebar. |

Sizes: small 32px high / 12px side padding, default 40 / 18, large 48 / 24 (landing and Download only).

States:
- Hover: fill darkens about 6% (lime → `#B5E84A`, black → `#2A2A2A`).
- Press: `scale(0.97)`, 120ms ease-out.
- Focus: 2px `--ink` ring with 2px `--canvas` gap. Always visible on keyboard focus.
- Disabled: 40% opacity, no pointer, still keeps its label.
- Loading: label stays, spinner replaces the icon, width doesn't change.

**Segmented control** (template picker, laptop/phone preview): a `--surface-sunken` pill track with a white pill for the selected item, from the "1H / 4H / 24H" switch in the workflow screen.

## 7. Small things that carry the feel

- **Eyebrow over a value.** A Geist Mono eyebrow above a big Geist value ("COLOURS / 5", "PAGES / 12") is the app's signature pattern, from the fitness and savings screens.
- **Tags** are pills, 24px high, `small` text on a soft fill (`--accent-soft`, `--info-soft`, peach `#FFE2D1` for warnings), as in the timesheet table.
- **The dark sidebar** on laptop: a near-black pill holding round icon buttons, as in the timesheet screen. On phone it becomes a bottom bar with the same icons.
- **Icons:** Lucide only, stroke 1.75, 18px in buttons, 20px in the sidebar.
- **Scroll bars:** hidden everywhere (CLAUDE.md rule).
- **Motion:** 120–200ms, ease-out; nothing bounces. The references feel still and confident.

## 8. The main screen (the editor): direction C, "Tiles"

Chosen on 18 December 2026 from three directions. The mock-up is on the canvas "Brand Book main screen: three directions" (https://claude.ai/artifact/6BRgcWtuVSUcgqpVhYGuJs), artboard C · Tiles.

- **Header:** a Geist Mono eyebrow ("BRAND BOOK · TEMPLATE 1") over the client's name at `display` size. On the right, "Logo files" (secondary) and "Download PDF" (accent, large), the screen's one lime thing.
- **Three columns on a laptop:**
  - **Left, pages (220–280px):** a white card with a "PAGES / 12" eyebrow and count, one row per page (mono number and name), the current page on `--accent-soft`, and "Add a page" (secondary) at the bottom.
  - **Middle, the book (takes the rest):** the current page on a white card, at A4 landscape (1.414 : 1), `--r-sm` corners and a hairline border. It shows the client's colours and fonts only; no app tokens inside the page.
  - **Right, controls (300–380px):** a stack of separate tiles, each an eyebrow over a big value:
    - **Colours:** "COLOURS / 5", a "From the logo" tag, a row of round swatches (the selected one gets a black ring), and below it the selected colour's name, role and hex button.
    - **Fonts:** "FONTS" over the pair's name, a large "Aa" in the heading font, and a segmented control to switch pairs.
    - **Readability:** a near-black tile with a lime tick that says whether all text on all colours is easy to read.
- **No dark sidebar on this screen.** The book gets the room instead; the sidebar in section 7 is for other screens, such as Clients.
- **Still to place:** the Template 1 / 2 / 3 switch. The mock-up only names the template in the eyebrow.

**By screen size** (the book always stays on screen while the controls change it):
- **1400 px and wider:** pages list, book, tiles. The editor fits the screen height, and each column scrolls on its own.
- **1024–1399 px (small laptops, iPad landscape):** book and tiles. The pages list becomes a strip of numbered chips under the book.
- **Up to 1023 px (iPad portrait, phone):** book on top, then Colours, Fonts and Readability as tabs. Held upright on a screen at least 700 px tall, the controls panel scrolls under its tabs. Otherwise the whole screen scrolls.
