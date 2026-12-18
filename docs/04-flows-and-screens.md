# Brand Book: flows and screens

Read with [01-problem.md](01-problem.md), [02-prd.md](02-prd.md) and [03-mvp.md](03-mvp.md). Screens and states cover **Now**, plus a test-only **Price** screen that isn't in the MVP doc.

⛔ = where someone could stop or get stuck.

## 1. The main flow

1. The designer opens the link and lands on **Home**.
   ⛔ They can't tell what Brand Book makes, so they leave.
2. They click "Make a brand book".
3. On **Upload**, they drop in their client's logo as an SVG.
   ⛔ They only have a PNG or JPG to hand.
   ⛔ The SVG is broken or too large.
4. On **Brand**, they type the name and description, then edit the starter story.
   ⛔ They stare at the story box and don't know what to write.
5. On **Colours**, they type 2–5 hex codes.
   ⛔ A code is mistyped, or they enter only one.
6. On **Fonts**, they pick one of 6 pairs.
   ⛔ None of the pairs matches the brand's real fonts.
7. On **Price**, they see what Pro would cost and answer "Yes, I'd pay" or "Not now". Nothing is charged; both go on.
   ⛔ They think they must pay and leave.
8. On **Download**, they click "Download brand book", then "Download logo pack".
   ⛔ The PDF takes too long, or fails.
   ⛔ The browser blocks the second download.
9. They send both files to the client.

⛔ **At any step:** closing the tab loses their work; there's no saving in Now.

## 2. More flows (not in the MVP)

These are Later in 03-mvp.md: sketched only, with no screens or states yet.

**Adding a page from a ready-made layout**
1. They click "Add a page" and choose a layout, such as "Tone of voice".
2. They fill in its fields; the page joins the book.

**Coming back to a saved client**
1. They sign in and open a client's brand book, as they left it.
2. They change something and download again.

**Paying for Pro**
1. They reach a Pro-only feature and see the price.
2. They pay at checkout and return with Pro unlocked.

## 3. Screens

| Screen | What's on it | The one thing they do |
|---|---|---|
| **Home** | One line on what Brand Book makes; a "Make a brand book" button | Start |
| **Upload** | A drop zone; "SVG only"; a Next button | Add the logo |
| **Brand** | Name field; one-line description; story box with starter text | Describe the brand |
| **Colours** | 5 hex code fields (2 required), each with a swatch | Set the palette |
| **Fonts** | 6 font pairs, each shown with the brand name | Pick a pair |
| **Price** | "Brand Book Pro: $29/month"; what Pro adds; "Yes, I'd pay" and "Not now" | Answer the price question |
| **Download** | Two buttons: brand book PDF, logo pack zip; "Make another" | Download both files |

Every screen after Home has Back and shows "Step 2 of 6".

## 4. States

**Home**
- Empty: Given a first visit, then they see "Turn a finished logo into a client-ready brand book" and "Make a brand book".
- Loading: Given a slow connection, when the page loads, then the line and button appear first.
- Error: Given the site is down, then they see "Something went wrong. Try again in a minute."
- Done: Given they click "Make a brand book", then Upload opens.

**Upload**
- Empty: Given no logo yet, then they see "Drop your logo here (SVG only)" and Next is disabled.
- Loading: Given a valid SVG, when they drop it, then they see "Reading your logo…" for under 3 seconds.
- Error: Given a PNG or JPG, then they see "Brand Book needs an SVG. In Illustrator: File → Export → SVG."
- Error: Given a broken or over-5 MB SVG, then they see "We couldn't read this SVG. Try exporting it again."
- Done: Given a readable SVG, then they see their logo and Next is enabled.

**Brand**
- Empty: Given Brand opens, then the story box says "[Brand name] helps … by …" ready to edit.
- Loading: none; nothing is fetched.
- Error: Given the name is blank, when they click Next, then they see "Add the brand name; it goes on the cover."
- Done: Given a name and description, when they click Next, then Colours opens with the story saved.

**Colours**
- Empty: Given Colours opens, then they see "Add 2 to 5 brand colours as hex codes, like #1A1A1A."
- Loading: none.
- Error: Given an invalid code, when they leave the field, then they see "That's not a hex code. Use 6 characters after #."
- Error: Given only one code, when they click Next, then they see "Add at least 2 colours."
- Done: Given 2–5 valid codes, when they click Next, then Fonts opens.

**Fonts**
- Empty: Given Fonts opens, then they see 6 pairs showing the brand name, none selected.
- Loading: Given fonts are still loading, then they see "Loading fonts…".
- Error: Given fonts fail to load, when time runs out, then they see "Fonts didn't load. Try again."
- Done: Given they pick a pair, when they click Next, then Price opens.

**Price**
- Empty: Given Price opens, then they see "Brand Book Pro: $29/month. Would you pay this? Your files are free either way."
- Loading: none.
- Error: Given the answer fails to record, then Download still opens.
- Done: Given they click either button, then their answer is counted and Download opens.

**Download**
- Empty: Given Download opens, then they see "Your brand book is ready" and two download buttons.
- Loading: Given they click "Download brand book", when the PDF builds, then they see "Making your brand book… (about 10 seconds)".
- Error: Given the PDF fails, when it times out, then they see "We couldn't make the PDF. Try again; your answers are kept."
- Error: Given the browser blocks the second download, then they see "Your browser blocked the download. Allow downloads for this site."
- Done: Given both files have downloaded, then they see "Both files are downloaded" and "Make another".

## 5. Screen map

```
Home → Upload → Brand → Colours → Fonts → Price → Download
         ↑   ←Back    ←Back     ←Back   ←Back  ←Back    │
         └──────────────── Make another ────────────────┘

Download → brand-book.pdf
Download → logo-pack.zip
```
