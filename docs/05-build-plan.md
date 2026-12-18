# Brand Book: build plan

Read with docs 01–04. This plan sets the scope for the four classes. It goes beyond **Now** in [03-mvp.md](03-mvp.md): accounts, Add a page, PNG logos, Pro and the Figma download come forward. Where the two differ, this plan wins.

**Riskiest part, built first:** a brand book PDF from the first template that looks client-ready and keeps its fonts. Stage 1 builds it.

## Alongside every stage: templates 2 and 3

Each template is one file: its tokens (colours, fonts, spacing) and its list of pages. An agent builds templates 2 and 3 towards one goal: every page renders from the tokens alone, and the PDF matches the preview. We review each template before it ships. Neither template is required at launch; template 1 is.

## Stage 1: Wednesday 9 December

**We build:** create a client (name and logo, SVG or PNG); suggested colours read from the logo; the first template's brand book built from it; changing colours and fonts; preview; the PDF.

**Not yet:** sign-in or saving (the client lives in this browser tab), Add a page, logo assets, Pro.

**Done when:**
- Given a new client with an SVG logo, when I upload it, then I see its fill colours suggested as brand colours.
- Given a PNG logo with a transparent background, when I upload it, then near-white and see-through pixels are ignored and similar colours are grouped.
- Given suggested colours, when I change one, then every page using it updates.
- Given a dark colour behind text, when I preview, then the text switches to the light colour.
- Given a font pair, when I pick it, then every page uses it, and so does the PDF.
- Given a finished preview, when I download the PDF, then it opens with every page, the same fonts and no blank pages.
- Given the app on a phone, when I open it, then it loads and I can reach every step.

## Stage 2: Friday 11 December

**We build:** sign-up and sign-in with email and password; saved clients; Add a page from ready-made layouts; the logo assets (colour, black, white); PNG downloads.

**Not yet:** payment, clean downloads, the Figma download, a limit on clients.

**Done when:**
- Given a new email and password, when I sign up, then I'm signed in at once and no email is sent.
- Given a saved client, when I sign out, sign in and open it, then every choice is as I left it.
- Given a brand book, when I add a ready-made layout, then it takes the template's look and the next page number, and appears in the contents.
- Given a logo, when I open the logo assets, then I see colour, black and white versions.
- Given the logo assets, when I download PNGs, then each file opens at the stated size with a transparent background.

## Stage 3: Saturday 12 December

**We build:** Pro, paid in naira through Paystack. Free gets one client and downloads marked "Made with Brand Book". Pro gets clean downloads, the Figma download and more than one client. Payment starts and is confirmed on the server. Pro replaces the Price test screen in [04-flows-and-screens.md](04-flows-and-screens.md).

**Not yet:** the landing page.

**Done when:**
- Given a free account, when I download, then every page carries the "Made with Brand Book" mark.
- Given a free account with one client, when I add a second, then I'm offered Pro.
- Given the provider's test card, when I pay in naira, then I return to the app with Pro on.
- Given a payment I cancel, when I return, then Pro stays off.
- Given I change my plan in the browser's developer tools, when I download, then the mark is still there.
- Given Pro, when I download, then the files are clean, and the Figma download opens in Figma with editable text and layers.

## Stage 4: Wednesday 16 December

**We build:** the landing page; the two launch counters (logo uploaded, brand book downloaded); launch on the live link.

**Not yet:** anything from Next or Later in 03-mvp.md.

**Done when:**
- Given the live link on my laptop, when I open it, then the landing page says what Brand Book makes and starts sign-up.
- Given a stranger with a sample logo, when they use the live link unaided, then they download a brand book in under 15 minutes.
- Given the same link on a phone, when I open it, then the landing page and app load.
- Given an upload and a download, when I check the counters, then each went up by one.

## Open decisions

- **Payment provider for naira:** decided: Paystack.
- **Figma download:** an SVG per page, which Figma opens as editable layers, is my suggestion. A Figma plugin is too big for one class.
