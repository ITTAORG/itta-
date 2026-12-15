# Itta!

"I went!" in Japanese. Itta! is a travel stamp-rally app made for our design-thinking class in Tokyo. You save places from TikTok or Instagram reels, and each one becomes a **planned stamp** in that country's **stamp book**. When you go there and check in (with "I'm here" or GPS), the stamp is **collected** with an inked stamping animation.

Target user: tourists, not locals. The core problem: saved reels get lost and never visited.

## Tools

- **One file, no build.** The whole app is `index.html`: plain HTML, CSS and JavaScript. No framework, bundler or npm packages. Don't add libraries.
- **Hosting.** It's published as a Claude artifact. Shared features use the artifact capabilities through `window.claude.use(name)`:
  - `user`: the Claude account (id, name, avatar)
  - `db`: shared store for profiles, friends, published stamps, sends and reactions
  - `sample`: the AI place finder that reads a reel's link, caption or screenshot
  - `downloads`: saving and sharing the trip sticker
  - `window.claude` can arrive late, so always go through `waitClaude()`. Never check for it only once at load.
- **Vercel site.** `main` also deploys to https://itta-five.vercel.app. There is no `window.claude` there, so when the address ends in `.vercel.app` (`ON_WEB`) the place finder calls `/api/find` instead. `/api/find` first opens the reel (TikTok page data and oEmbed; Instagram's public captioned embed) to read the caption, creator, location tag and cover image; only `tiktok.com` and `instagram.com` links are opened. Claude (`ANTHROPIC_MODEL`, default `claude-sonnet-5-5`) names the place; if the reel doesn't, a second pass uses Claude's web search; Geoapify then pins it. On preview links only, `GET /api/find?url=…` runs a lookup in the browser for testing (never on the live site). TikTok and Instagram can change their pages at any time, so re-test with real links if results drop. Its key is `ANTHROPIC_API_KEY` in Vercel › Settings › Environment Variables, never in the code. Accounts and friends use Supabase on the Vercel site (see below). Sticker downloads fall back to a normal link. The street map comes from `/api/tile` (`drawTiles()`, only when `ON_WEB`), using `GEOAPIFY_API_KEY`; tiles sit under the stamps with `mix-blend-mode: multiply`, the OpenStreetMap · Geoapify credit must stay visible on the map, and the paper map is the fallback. Directions come from `/api/route` (`?points=lat,lng|…&mode=walk|transit|drive`, also `GEOAPIFY_API_KEY`): the route is drawn on the map and Google Maps / Apple Maps links take over for turn-by-turn. Train and bus times from Geoapify are rough, so the app says so and points to the map apps. Off the Vercel site, directions fall back to a straight-line guess plus the map-app links. Steps (`S.steps`) are an estimate from GPS distance at walking pace, never the phone's step counter.
- **Supabase (Vercel site only).** Project `xlvuiosaoxejyjvdnyvn` (Tokyo). One table, `public.docs` (`col`, `id`, `owner`, `data`), stands in for the artifact's `db`; the code that talks to it is the "web build" section near `waitClaude()`, with plain `fetch`, no Supabase library. Each browser signs in anonymously (Authentication › "Allow anonymous sign-ins" must stay on). Row-level security enforces the privacy rules: you can only write your own documents, usernames must point at you, `sends` are visible only to sender and recipient, and `trips`/`tripme` only to that trip's members. **Joint trips:** `trips/t<10 chars>` is made by the creator (name, city, members, dates); `tripme/<trip>.<you>` holds what you add (places, 👍 votes, trip stamps, steps, photo paths). Trip photos ("Itta! moments", back camera plus a selfie with the stamp on top) go to the private Storage bucket `trip-photos` at `<trip>/<you>/…jpg`; only the Vercel site has photos. Friends' updates arrive by checking every 8 seconds. **Logging in:** new profiles pick a password; `set_login()` (a database function, see `supabase/docs.sql`) stores it as a bcrypt hash on the person's own account, with an internal login email `username@users.itta.invalid` that never receives mail. "I already have an account" logs in with username + password. No password reset exists. **Backup:** `vault/<uid>` holds a private copy of the stamp book (no location); only its owner can read it. `pullVault()` merges it in after login. The publishable key in the code is meant to be public; never put the secret or service-role key in the code.
- **How things connect.** Merging into `main` deploys the Vercel site; every pull request gets a preview link. Preview links and the live site share the same Supabase database. Database changes are not deployed from GitHub: run them in Supabase, then update `supabase/docs.sql` to match. The Claude artifact is separate and only changes when someone republishes it.
- **Install and share (Vercel site).** The head adds the manifest and icons only when `ON_WEB`. Android's share menu opens `/?url=&text=&title=`; the app waits for the map, then opens "Save a reel" with the fields filled in.
- **Local data.** Each person's stamps are kept in `localStorage` under `itta-app-v1`. Saving is debounced (`save()` then `flush()`).
- **Fonts.** Playfair Display for headings, Plus Jakarta Sans for body text, from Google Fonts.

## Folders

```
index.html   the whole app
api/find.mjs the AI place finder for the Vercel site (no packages)
api/tile.mjs street map tiles for the Vercel site (Geoapify, key stays on the server)
api/route.mjs directions for the Vercel site (Geoapify Routing: path, distance, time)
vercel.json  sends /api/tile/z/x/y to api/tile.mjs
manifest.webmanifest, icon*.png, icon.svg, apple-touch-icon.png   "Add to Home Screen" and the Android share menu (Vercel site)
supabase/docs.sql   record of the Supabase table and privacy rules (not applied automatically)
README.md    what it is and how to run it
CLAUDE.md    this file
```

`index.html` is organised into commented sections, in this order:

1. **Styles:** one `<style>` block per screen
2. **Screens:** login (stamp-plane welcome, then the passport sign-up), intro ("Where are you headed?" world map of city stamps), book opening (Pon asks for location and alerts), home (map, Book, Friends, Profile tabs), country stamp book, sheets, place card, modals, trip recap, share
3. **Script:**
   - helpers and opening hours
   - stamp motifs (`ICON`) and per-country frame styles (`CSTYLE`)
   - `stamp()`, book covers (`CTRY`, `cover()`)
   - cities and suggested places (`CITIES`, `RAW`/`RECS`, `GOLD`)
   - state, map, routes, nearby alerts, place card, stamping
   - collections, Book tab, country book, coach marks, trip recap
   - saving reels, sticker
   - accounts and friends, achievements, Profile tab, keyboard, boot

## Team rules

**Design**

- Use the design system only:
  - Coral `#D85A4B` (brand)
  - Sage `#557A5C` (progress and collected)
  - Cream `#FAF7F1` (paper)
  - Charcoal `#2E2E2E` (text)
- Don't change the colours, fonts, name or layouts without agreeing it as a team first.
- It should feel like a collectible paper passport: organised and fun, never childish.

**Code**

- **Never push to `main`.** Make a branch, open a pull request, and get it merged.
- **Keep it fast.**
  - Re-render only what changed: there are cache keys for the Book, Friends and Profile tabs.
  - Build the map from layers.
  - Map gestures call `live()` (CSS transform on the svg, no redraw); `draw()` does the real redraw when the gesture settles. Measure the map with `mapRect()`, never `svg.getBoundingClientRect()` (the svg may be mid-transform).
  - No animations that loop forever in lists.
  - Respect `prefers-reduced-motion`.
- **Keep it accessible.**
  - Buttons get labels.
  - Text must be readable.
  - Tap targets are at least 44 px.
  - Esc closes the top layer.
- **Write copy in plain English.** Short, friendly, and no jargon.

**Privacy**

- Friends see collected stamps only: place, date, time and rarity.
- **Joint trips** are the one exception, and only for the friends you invite to that trip: they see the places you share to it, 👍 votes, stamps collected during the trip, and trip photos. Nobody else does, including your other friends.
- Notes, other unvisited saves and live location are never shared.
- Trip photos are kept in a private storage bucket that only trip members can open.
- Location is used live and never stored.

**Honesty**

- Suggested places and opening hours are examples and may be wrong.
- Paid spots are labelled "Sponsored · example" until they're real.

**Before opening a pull request, test the whole journey:**

- sign-in
- picking a city
- saving a reel
- the map
- the country book
- stamping
- the recap and sticker
- friends and reactions
- switching tabs back and forth

There should be no console errors. Bump the version in `<title>` and add a line to the README.

## Who owns what

The owner reviews pull requests that touch their area.

| Area | What it covers | Owner |
|---|---|---|
| Product and concept | Itta! idea, user research, personas, priorities | _TBD_ |
| Design system | Colours, type, layouts, mascot | _TBD_ |
| Stamps and books | Stamp designs, country styles, covers, rarity | _TBD_ |
| Map and location | Map, routes, nearby alerts, GPS check-in | _TBD_ |
| Saving reels | Share flow, AI place finder, suggested places | _TBD_ |
| Trip recap and sharing | Recap story, Traveller ID, sticker | _TBD_ |
| Friends and accounts | Login, usernames, feed, reactions, sending places, achievements | _TBD_ |
| Performance and testing | Speed, accessibility, end-to-end checks | _TBD_ |

## Planned

- Real GPS check-in alongside "I'm here"
- Suggested places becoming paid placements
