# Brand Book: product requirements

Read with [01-problem.md](01-problem.md).

## 1. Vision

In a year, a freelance designer finishes a logo in the morning and hands over the full brand package that afternoon.
Brand Book does the repeat work; the designer keeps every creative decision.

## 2. The product in one line

Upload your logo, pick colours and fonts, and download a client-ready brand book and logo pack in under 15 minutes.

## 3. Who it is for

**First:** the solo freelance brand designer selling a fixed-price "logo plus brand kit", who loses 15–25 unpaid hours per client on the handover.

**Later:** small studios wanting consistent handovers, then the clients receiving the books.

## 4. The appetite

Four classes, Wednesday 9 to Wednesday 16 December. The time is fixed; what we build bends to fit it.

## 5. The main job

**When** a client has approved my logo, **I want to** turn it into a brand book and a full set of logo files in one sitting, **so I can** hand everything over the same day.

**The flow:**

1. The designer lands on the home page and sees an example brand book.
2. They click "Make a brand book" and upload their logo as an SVG.
3. They type the brand name and a one-line business description.
4. They confirm 2–5 brand colours.
5. They pick a heading font and a body font.
6. AI drafts the brand story and logo rules; the designer edits any line.
7. They preview every page.
8. They download the brand book PDF and the logo pack zip.

## 6. Features

**Upload a logo.** As a freelance designer, I want to upload my logo as an SVG, so that I don't re-export it.
*Done when:* Given a valid SVG, when I upload it, then I see it within 3 seconds; any other file type asks for an SVG.

**Set colours.** As a freelance designer, I want to choose the brand colours, so that the book shows my exact palette.
*Done when:* Given an uploaded logo, when I open the colour step, then its colours are suggested and I can change them or add hex codes, up to five.

**Set fonts.** As a freelance designer, I want to choose a heading and body font, so that the book uses the brand's type.
*Done when:* Given the font step, when I pick two fonts, then every preview page uses them.

**AI-drafted text.** As a freelance designer, I want the brand story and logo rules drafted, so that I edit instead of writing from scratch.
*Done when:* Given a brand name and description, when I reach the text step, then a draft appears within 20 seconds and every line is editable.

**Preview.** As a freelance designer, I want to see every page first, so that I never send something unchecked.
*Done when:* Given all steps are complete, when I open the preview, then I see every page as it will print.

**Download the brand book.** As a freelance designer, I want a PDF, so that I can send it straight to my client.
*Done when:* Given a finished preview, when I click download, then I get an 8–12 page landscape PDF: cover, story, logo, clear space, logo don'ts, colours, typography, contact.

**Download the logo pack.** As a freelance designer, I want every logo version in one zip, so that clients stop asking for "the white version".
*Done when:* Given an uploaded logo, when I download the pack, then the zip holds SVG, PNG and PDF files in colour, black and white, in clearly named folders.

## 7. What is out

- **Pitch deck and social posts:** they hurt less. The deck comes next if this works.
- **Accounts and saved projects:** one sitting is enough to test the idea.
- **Payment:** a landing page tests willingness to pay first.
- **More templates or layout editing:** one polished layout beats five rough ones.
- **EPS files and print colours (CMYK):** rarely needed, and hard to get right.

## 8. Rabbit holes

| Could eat our time | The simpler way |
|---|---|
| Handling every kind of SVG | Accept clean SVGs; show a clear error for the rest. |
| Detecting colours perfectly | Suggest colours found in the SVG; the designer confirms. |
| Supporting any font | Offer 12 hand-picked Google Fonts pairs. |
| Pixel-perfect PDF layout | Build pages in HTML and print them to PDF from one template. |
| Perfect AI writing | One short prompt per section; the designer edits. |

## 9. When it works

**Stranger test:** someone new opens the live link with a sample SVG logo and, unaided, downloads both files in under 15 minutes. Both open with nothing broken or empty.

**Two numbers after launch:**
1. **Completion:** the share of people who upload a logo and download a brand book. Aim: 40%+.
2. **Return use:** the share of designers who make a second brand book within 30 days. Aim: 20%+.

## 10. The riskiest guess

**Designers will trust the brand book enough to send it to a paying client.** If they won't, nothing else matters.

**Test it first:** before building, make 3 brand books by hand from real designers' logos with the planned template and AI-drafted text, and ask if they'd send them. It passes if 2 of 3 would, with light edits.
