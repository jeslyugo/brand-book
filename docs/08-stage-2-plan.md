# Stage 2 plan: three checkpoints

This is stage 2 of [05-build-plan.md](05-build-plan.md), split into three checkpoints. Each one ends with a stop, so the result can be checked in the browser before the next one starts. The app's own screens follow [06-design-system.md](06-design-system.md).

Stage 2 is built on the `stage-2` branch. That branch starts from `agent/my-brands`, which already has template 2 and the "All brands" list, so stage 2 also includes those two pieces.

## Checkpoint 1: sign up, sign in, and clients saved in Supabase

**Build:**
- **Supabase:** the project `brand-book` in Paris (eu-west-3).
  - The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env.local` locally, and from Vercel's environment settings when deployed.
  - Only the publishable key ever reaches the browser.
- **Sign up and sign in:** one screen with email and password only.
  - "Confirm email" is turned off, so signing up signs you in at once and no email is sent.
  - Wrong password, a used email or a short password each get a plain message.
  - Sign out is in the brands list.
- **Clients table, made with the Supabase connector:** `public.clients` has these columns:
  - `id`
  - `user_id`, which points to the signed-in person
  - `name`
  - `logo`, which holds the logo as a data URL plus its kind, proportion and file name
  - `brand`, which holds the colours, font pair, template and, later, the added pages
  - `created_at` and `updated_at`
- **Who sees what:**
  - Row Level Security is on, and forced.
  - One policy per action (read, add, change, delete) lets a signed-in person reach only rows where `user_id` is their own id.
  - Signed-out visitors (`anon`) get no access to the table at all.
  - There is an index on (`user_id`, `updated_at`), so the list loads in order quickly.
- **Saving:**
  - Every change saves itself a moment later, as it does today, but now to Supabase.
  - The editor says "Saved", "Saving…" or "Couldn't save. We'll keep trying." next to the template name.
  - "All brands" lists your clients from Supabase.
- **Keep your stage 1 client:**
  - The first time you sign in on a browser, any brands that browser was holding are copied into your account. That covers both the one in the open tab and the "All brands" list kept in the browser.
  - Then the browser copy is cleared, so they aren't copied twice.

**Done when:**
- Signing up with a new email and password signs you in at once, and no email is sent.
- After you sign out, sign back in and open a saved client, every choice is as you left it.
- A second account can't see or change the first account's clients, in the app or by calling the database directly with its own session.
- A brand made before sign-in shows up in your account after you first sign in.
- On a phone, the sign-in screen, the list and the editor all work.

**Decided:**
- For now, logos are stored in the row. One query then gives the list everything it needs to draw the covers, and the 5 MB upload limit keeps rows within bounds.
- If lists get slow with many large PNGs, logos move to Supabase Storage. Storage would need its own access rules.

## Checkpoint 2: Add a page, and Logo assets

**Build:**
- **Add a page:** each template file draws three ready-made layouts: Letterhead, Email signature and Logo on colour (`src/templates/layouts.ts`).
  - Each layout is a page component that reads the template's tokens, so it takes on that template's look.
  - Adding one inserts it after the current page, and it gets its page number from its place in the list.
  - It appears in the contents page and the PDF.
  - Its text fields are edited in a new "Page" tile.
  - Added pages can be removed or moved up and down.
  - Added pages and their text are saved with the client.
- **Logo assets:** a panel that shows the logo in full colour, black, white and as an icon, each on a background where it can be seen. No downloads yet.
  - Black and white keep the logo's white details cut out (`src/lib/logoVersions.tsx`), on screen and in the PDF.
  - The icon is the logo's symbol when it sits apart from the name; otherwise it is the whole logo in a square.

- **Download menu:** the Download button opens a menu: PDF, or PNG pages (a zip with one PNG per page, at twice the page size, made on the server from the same pages as the PDF and streamed out). "Add a page" is also in the editor header.

**Done when:**
- Adding a ready-made layout gives a page in the template's look, with the next page number, and it appears in the contents.
- Opening the logo assets shows full colour, black, white and icon versions, with white details still cut out.

## Checkpoint 3: PNG downloads, "Made with Brand Book", and Choose template

**Build:**
- **PNG downloads:**
  - From Logo assets, download colour, black and white PNGs at stated sizes, for example 500, 1000 and 2000 px wide.
  - Each has a transparent background and is drawn from the SVG or PNG in the browser.
  - They come as one zip, with files named like `client-logo-white-1000px.png`.
- **"Made with Brand Book":** a small mark on every page of the downloaded PDF, added on the server, so the browser can't remove it. Stage 3 turns it off for Pro. Until then, every account gets the mark.
- **Choose template:** after naming the client and adding the logo, a step shows each template's cover drawn with this client's logo and colours, and you pick one.
  - The switch in the editor stays, for changing your mind later.

**Done when:**
- Downloaded PNGs open at the stated size with a transparent background.
- Every page of a downloaded PDF carries the mark.
- A new client goes through Choose template, and the book opens in the template that was picked.
