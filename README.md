# Itta!

"I went!" in Japanese. A travel stamp-rally app: places you save from TikTok or Instagram reels become planned stamps in a stamp book for each country, and you collect them by going there.

## Run it

Open `index.html` in a browser. Everything is in that one file (HTML, CSS and JavaScript), with no build step and no dependencies.

Accounts, friends and the AI place finder only work when the app is opened from its Claude link. Opened as a plain file, stamps are saved in that browser only.

## Features

- Destination search with a book-opening intro, plus location and notification permissions
- City map with planned and collected stamps, suggested places, routes and long-press; a swipeable strip of nearest saves, grouped pins, double-tap zoom and an "Open now" filter
- Country stamp books with a cover for each country and unique stamp designs
- Rarity: Rare (sunrise, after dark, first of the trip), Epic (gold landmarks), Ultra rare
- Opening hours, collections, and saves along your route
- Directions (walk, train and bus, car) with Google Maps and Apple Maps hand-off, Plan my day routes, and a step estimate
- Trip recap story with a shareable sticker
- Friends: usernames and friend codes, activity feed, reactions, sending places, leaderboard, achievements

## Versions

v1.20: an easier map. A strip of cards along the bottom shows your nearest planned stamps (walking time and open or closed). Swipe it and the map glides to each place; tap a pin and the strip jumps to its card (tap the pin again, or the card, to open it). Saves that would overlap when you're zoomed out become a little stack of their stamp pins, fanned out (up to three show); tap the stack to zoom in. Double-tap the map to zoom in there, and a quick flick keeps the map gliding. A new "Open now" chip hides places that are closed right now (collected stamps stay). Smooth movement: stacks keep their shape while you pinch or glide and only split once the map settles, with new pins and stacks easing in; zooming to a stack eases in and out; the map waits for a strip swipe to come to rest before moving; and the map redraws less often during glides. Respects reduced motion.
v1.19: steadier map zoom. Pinching then lifting one finger no longer throws the map back to where it was before the zoom (the drag restarted from the old spot at the old scale, so it jumped and moved about 3x too fast). The spot under your fingers now stays put while you pinch, two-finger drags pan the map, the zoom is anchored to the map's top-left corner on every browser (Safari included), and Safari's own page zoom is blocked on the map.
v1.18: directions. Tap Directions on a place card or a nearby alert to see the real walking, train and bus, or car route and time drawn on your map, then hand off to Google Maps or Apple Maps (Apple first on iPhone) for turn-by-turn. Plan my day (in "Where are you going?") picks several saves and orders them into a short walking route with numbered stops; it moves on to the next stop each time you stamp one. Place cards show the real walking time. While you walk with location on, Itta! counts about how many steps you took (GPS distance at walking pace ÷ an average stride, since websites can't read the phone's step counter) and shows it on the trip card, ready for the trip recap later. Routes come from `api/route.mjs` (Geoapify Routing, same `GEOAPIFY_API_KEY`); train and bus times are labelled as rough. In the Claude artifact, directions use a straight-line guess plus the map apps.
v1.17: reels with several places. When a reel shows more than one place (a café list, a food crawl, a day plan), the place finder now returns all of them (up to 10) and you get a list to pick from: tick the ones you want, or Select all, then add them in one go. Places already in your book are greyed out. A reel about one place works as before. The "Where is it?" box is gone: you just paste the link and the app reads the reel itself (a screenshot is still optional, behind "+ Add a screenshot"). Text shared from Android's share menu is still passed along behind the scenes. `/api/find` now returns `places[]` (the first place stays at the top level too), and its time limit is 60 seconds.
v1.16: a friendlier first open. New users get four short swipeable slides explaining how Itta! works, then a spotlight tour of the home screen (trip, map, +, stamp book, Book and Friends tabs) that hands over to the "Share your first reel" tip. Replay it any time from Profile › Replay the guide. People who already set up the app don't see it. The Save a reel sheet is simpler: just the link and an optional "Where is it?", with the screenshot tucked behind "+ Add a screenshot" and example reels behind a link.
v1.15: the place finder reads the reel. On the Vercel site, a TikTok or Instagram link alone is enough: the server opens the reel and reads its caption, creator, location tag and cover image, Claude (Sonnet) names the place, and Geoapify pins it. If the reel doesn't name the place, Claude searches the web with the caption's clues. The card shows why it picked the place.
v1.14: log back in. On the Vercel site you now pick a password when you create your profile, and "I already have an account" logs in with username + password on any phone. Your stamp book is backed up privately to your account (only you can read it, location never included), so it comes back when you log in. Existing accounts can add a password in Profile › Set a password. Log out now really logs out. There is no password reset yet.
v1.13: smoother map. While you drag or pinch, the map slides and scales what's already drawn instead of redrawing everything each frame (0 full redraws per drag, was about 30), then redraws once you stop. Spare tiles around the edges, a steadier zoom level, old tiles kept until new ones load, no tile fade-in flicker, and + / − glide (instant with reduced motion).
v1.12: install it like an app. On the Vercel site, "Add to Home Screen" (iPhone: Safari › Share; Android: Chrome menu) gives Itta! its own icon and full screen. On Android, once it's added, Itta! shows up in the share menu: sharing a TikTok or Instagram reel opens "Save a reel" with the link and caption filled in. iPhones don't allow this for websites. The database setup is saved in `supabase/docs.sql`. Icons from Pratham's version.
v1.11: a real street map on the Vercel site. Geoapify map tiles (OpenStreetMap data) are fetched through `api/tile.mjs` so the key stays secret, cached by Vercel for 30 days, and drawn under the stamps with the cream paper look. If tiles can't load, the hand-drawn paper map stays. Map code adapted from Pratham's Netlify version.
v1.10: accounts and friends on the Vercel site, stored in Supabase (project `xlvuiosaoxejyjvdnyvn`, Tokyo). Each browser gets its own account automatically; you pick a username. Database rules make sure people can only change their own data, and places you send are only visible to you and the friend.
v1.9: the Vercel site (itta-five.vercel.app) gets the AI place finder through `api/find.mjs`. The Anthropic key is set in Vercel's environment variables, never in the code. Accounts and friends still need the Claude artifact.

v1.8: performance pass. Tabs are cached, live updates are targeted, reactions update in place, off-screen map markers are skipped, and hidden tabs are pre-built when the app is idle.
