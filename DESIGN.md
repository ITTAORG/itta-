# Itta! design

The source of truth for how Itta! looks and feels. Every screen, colour, font and motif here was chosen on purpose. Build from this file, and update it when the team agrees on a change.

Status: **design complete, not built yet.** Foundations and all 13 screens are agreed by the team member leading design. Changes to colours, fonts and layouts still need the whole team's OK (see CLAUDE.md). The live app still uses the v1 look (coral, cream) until each screen is rebuilt.

**Open decisions for the team:**
- who draws the final painted art (a team member or a commissioned illustrator)
- the privacy rules for joint-trip step comparisons
- the print partner and price for the A5 book

## The idea in one line

A collectible travel stamp book. **Stamps are always the hero.** Postmarks, tickets and postcards are the supporting cast that make it feel like real travel paper, never the main show.

Mood board: train-ticket rolls, illustrated postage stamps on a map, postcards with scalloped edges, landmark line drawings, coffee labels with stamp frames, sticker collages. Bold flat colour, perforated edges, postmarks, barcodes.

## Foundations

### Colour: Harbour

| Token | Hex | Use |
|---|---|---|
| Mist (paper) | `#EEF2F1` | App background, the "paper" everything sits on |
| Card | `#FFFFFF` | Cards, sheets, stamp edges |
| Sea | `#12324A` | Text, icons, ink lines in stamp art |
| Harbour | `#2D6FA3` | Primary actions, links, selected states |
| Sky | `#A8CBE3` | Soft fills, map water, progress tracks |
| Mustard | `#F2A93B` | Ticket stubs, highlights, Gold Seal accents |
| Vermilion | `#E8452C` | **The ink colour.** Postmarks, Pon's ink pad, flight paths, small badges ("I went!"), and closed or closing-soon warnings. Never a full background and never an everyday button |
| Sage | `#557A5C` | Collected and progress (kept from v1) |

- Every screen, including the big moments, is Mist and Card with Sea text and Harbour actions. No screen has a red background.
- Each **country** gets its own two-colour tint for its stamp art (for example Japan: harbour blue and vermilion; Morocco: blue and terracotta; Mexico: pink and green). The app chrome stays Harbour.

### Type

| Role | Font | Notes |
|---|---|---|
| Headings, stamp names | Playfair Display 700 | Kept from v1 |
| Body, buttons, labels | Plus Jakarta Sans 500 / 700 / 800 | Kept from v1. Small caps labels: 11 to 12px, 800, letter-spacing .12em |
| Handwritten accent | Caveat 600 | Tiny moments only: "Itta!", photo captions, notes. Never for buttons or anything you must read |
| Codes on stamps and tickets | DM Mono 500 | Dates, prices, ticket numbers (`TYO · 15 DEC`, `¥80`) |

### Stamps

**Every stamp is fully illustrated, at every tier.** Art is a hand-painted scene (sky, landmark, ground, small details) in the country's tint (see Art style), inside a white perforated edge, with the place name in Playfair and a value in DM Mono.

- Art comes from about 25 illustrated scenes by kind of place (temple, shrine, tower, ramen, café, market, park, beach, street, bar and so on), tinted per country. Famous landmarks can get their own hand-made art.
- **Planned (not yet collected):** the same art as a **faint pencil outline** (thin Sea lines at low strength, no colour) inside a dashed edge, with the place name. Collecting it inks the stamp in full colour.

### Rarity: the place sets the tier, the moment can bump it

Rarity is shown by the **frame and finish**, never by less art.

| Tier | Earned by | Frame |
|---|---|---|
| Standard | Famous spots | White perforated edge |
| First Class | Local favourites | Harbour blue inner frame |
| Gold Seal | Hidden gems | Gold foil double frame on a warm edge |
| Collector's Edition | Seasonal, once-a-year places | Vermilion and mustard frame, seasonal details (for example sakura) |

A **special moment bumps a stamp up one tier** (Collector's Edition is the top). The moment is shown as a **postmark** cancel (circle date stamp and wavy lines) on the stamp:

- **Sunrise** and **After dark**: the stamp's sky changes colour too (dawn peach, night blue)
- **Together**: collected with a friend within the hour, shows their @name
- **First of trip**: numbered No.1

### Art style: hand-painted

All illustration (stamps, covers, endpapers, map pages, the plane) is **painterly: gouache or oil**. Visible brush edges, warm rich colour, a little paper texture. References: the Brazil travel album and the Saudi Dates cover.

- **No clean vector geometry and no generated-looking art.** Shapes are imperfect and drawn by hand.
- **The final art must be drawn by a person**, either someone on the team or a commissioned illustrator (not decided yet). This file is their brief. A person drawing it also makes clear the team owns the art, which matters because the book will be sold in print.
- The mockups made while designing only show layout and colour, not the final art.

### The stamp plane: one design everywhere

The plane must look **the same every time it appears**: on the welcome screen, in the Wrapped story, on the share sticker and as the cover emblem. One master drawing, reused, never redrawn per screen.

- **Silhouette:** top view, pointing up, swept wings, a small tail. The same outline at every size.
- **Made of:** overlapping postage stamps only, each with a white perforated edge, a mini painted scene and a value. Random sizes, angles within ±22°, trimmed cleanly to the silhouette, with a thin white outline around the plane.
- **Colours:** the many-colour pastels (pink, yellow, sky, mint, coral, lilac).
- **Personal planes:** when the plane is built from your own collected stamps (after your first trip, in Wrapped, on the sticker), each tile shows your stamp's scene, but the tile backgrounds still come from the same pastel set in the same arrangement, so it reads as the same plane.
- **Cover emblem:** the same silhouette as a solid gold-foil shape, with no tiles at that tiny size.

### Supporting motifs

Used sparingly, never competing with the stamps:

- **Postmarks:** a circle date stamp plus wavy cancel lines, in Sea or Vermilion ink. Used on collected stamps, "Arrived Tokyo", "Issued", achievements, the trip personality and the day ticket.
- **Ticket notches and perforated tear lines:** only on the day ticket and the Wrapped boarding pass.
- **Paper grain:** on the map, and as film grain in Wrapped.
- **The stamp plane:** the welcome flight, the emblem on every book cover, Wrapped and the share sticker.
- **Not used:** stickers, tape, barcodes, diamond dividers and star rows.

## Screens

### 1. Welcome and login

Shown **the first time only**. Returning people open straight to the map.

**The stamp plane.** The opening is one continuous flight that carries you into the app:

1. On Mist paper, illustrated stamps from around the world drop in one by one.
2. They fly together and assemble into a **plane made of stamps** (each tile is a tiny real stamp). "Itta!" in Playfair appears below, with "I went!" in Caveat, vermilion and slightly tilted. No other copy.
3. **Start collecting** (Harbour button). The plane takes off, leaving a dashed Harbour flight path, and the screen moves on.
4. Sign-up (below).
5. The plane flies into "Where are you headed?" (screen 2).

- **The plane** follows *The stamp plane: one design everywhere* (Foundations). Like the ticket-plane reference, but only **postage stamps**. No tickets, postcards or stickers. It is a plane silhouette (top view, pointing up, swept wings, tail) packed edge to edge with overlapping illustrated stamps:
  - each stamp has a perforated edge, a mini scene and a value in a different currency (¥80, €2, 5 DH)
  - sizes and angles are random (±22°)
  - the stamps are trimmed cleanly to the silhouette, with a thin white outline around the plane
- **Personal:** for new people the plane uses generic world stamps. Once someone has collected stamps, the plane is built from **their own stamps**, which also works for the recap.
- The plane is **only for the welcome flight**. It is not the logo or app icon.
- **Plane colour:** many-colour pastels like the reference (pink, yellow, sky, mint, coral, lilac), each stamp with a white perforated edge.
- With reduced motion turned on, show the finished plane with no flight, and use simple fades between steps.

**Sign-up: passport page (simple).** A passport page on Sea navy with:

- an optional round photo spot
- @username and password
- an "Issued" date postmark that stamps itself when you finish

Button: "Issue my passport". No extra fields and no decorative code lines.

**Log in.** "I have an account" opens the same passport page titled "Welcome back", with just username and password. One look for both.

### 2. Where are you headed?

The stamp plane flies in along its dashed path, and you pick a city on a **world map of city stamps**.

- **Map style:** an illustrated paper map with Mist/cream land and thin Sea ink outlines on a Sky sea, plus faint dashed latitude lines. Every city is its own illustrated stamp pinned on the map, tilted a few degrees, in its country's tint. The map is the same everywhere: no marks for where you've been.
- **Top (floating, Mist):**
  - "Where are you headed?" in Playfair
  - a search field with a **Map / List** switch on its right
  - region chips: All, Asia, Europe, Americas, Africa and Middle East. A chip glides the map to that region; the selected chip is Sea-filled
- **Picking a city:**
  - the stamp **lifts and grows** while the others fade slightly
  - it gets a **vermilion outline**, and a dashed vermilion flight path draws from the plane to it
  - a card rises from the bottom: the city stamp, city name (Playfair), "Country · N Pon's picks", and a full-width **Fly to Tokyo** button (Harbour)
- **List view** (also used for search results and screen readers): cities grouped by region under small-caps headers (ASIA, EUROPE, AMERICAS…). Each row shows the city stamp, the name and the country.
- **Fly to…:** the plane follows the path to the city, then bursts into stamps for screen 3.

### 3. Book opening

- **Cover system** (every country, in the app and in print). References: Assouline *Saudi Dates* (George Greaves), a vintage Agra brochure, an orange cloth travel album, a Brazil travel album, Bali and Italy/Spain map pages.
  - **Cloth** in the country colour (a fine woven texture), with a darker spine strip.
  - A **window in a shape from the country's architecture**: a round *marumado* window for Japan, a horseshoe arch for Morocco, an onion arch for India, and so on. Inside is a painted scene of the country.
  - A **gold-foil** title: the country in Playfair, with `STAMP BOOK · 日本` in small spaced capitals underneath (the name in the local script).
  - A **pattern band** along the bottom from the country's craft: *seigaiha* waves for Japan, *zellige* tiles for Morocco, and so on.
  - The small **stamp-plane emblem** in gold in the top corner (the same silhouette as the stamp plane).
- **Opening:**
  1. After "Fly to…", the stamp plane flies onto the closed cover and shrinks into a **small stamp-plane emblem** on it. Every country book carries this mark.
  2. The cover swings open.
- **First page:**
  - the city name (Playfair) with a progress count in DM Mono (`0 / 6`)
  - planned stamps as faint pencil outlines, three per row
  - an **"Arrived Tokyo"** vermilion date postmark stamped at a tilt in the corner
- **Permissions:** right after the book opens, **Pon asks** in one short card for location (to collect stamps when you're there) and alerts (to nudge you when you're near a saved place). Two clear choices, never blocking. You can say no and still use "I'm here".

### The country book in print

The stamp book is also a **physical product people can buy**: an **A5 hardcover** (148 × 210 mm) with the cloth cover above. Every page is designed as a print page first, then shown in the app.

1. **Cover** as above, with the spine showing the country and the plane emblem.
2. **Opening spread:** on the left, a patterned endpaper in the country's pattern with a cream card holding **your trip note** in Caveat and the dates in DM Mono; on the right, a full-page painting of the country.
3. **Trip map page:** a painted map of the city with your collected stamps placed where they were collected, a dashed vermilion route between them, the city name at the top, and dates plus stamp count at the bottom.
4. **Stamp pages:** every collected stamp, city by city, with name, date and postmark.
5. **Itta! moment photos (optional):** each photo next to its stamp, only if the person chooses to include them.

The opening spread and the trip map page are also the **first pages of the book in the app**, and they appear in the Wrapped recap.

Print notes: CMYK-safe colours, 3 mm bleed, art at 300 dpi or larger, no text inside the 10 mm safe margin.

### 4. Map

Layout as built in v1.28:
- a full-screen map
- a floating city card (city name, stamp count)
- floating filter chips
- a locate button (zoom buttons only on computers)
- one bottom panel: "8 places to visit · 3 open now · closest 6 min" with **Plan my day**, pulled up for the list of saves nearest first

All restyled in Harbour.

- **Map style: real streets on painted paper.** The Geoapify *Positron* tiles (already set up) are tinted into Harbour: Mist land, Sky water, soft green parks, warm white streets. A light paper-grain texture sits on top. Neighbourhood names are our own labels in **small spaced capitals** (Plus Jakarta Sans 800, letter-spacing .2em, Sea at reduced strength).
  - The streets themselves can't look brush-painted with these tiles without a map library or slowing phones down, so the painted feel comes from the colour, grain and labels.
- **Later: painted city maps.** When the illustrator paints a city map (Tokyo first), it shows when zoomed out to the whole city and fades into the real streets as you zoom in.
- **Pins (simple, round, one icon each):**
  - Planned: a white circle with a dashed Sea outline and a Sea icon for the kind of place
  - Collected: a Harbour-filled circle with a white icon, a white ring and a small vermilion check badge
  - Pon's idea: a small white circle with a Harbour "+"
  - A group of nearby saves: **2 to 3 pins slightly overlapping** like a small stack. Never a number
  - You: a Harbour dot with a white ring and a soft halo
  - The stamp art itself appears on the place card and in the book, not on the map.
- **Friends' stamps** appear on the map **only during a joint trip**, with the friend's avatar.

### 5. Place card

A **postcard**: the reason you saved the place comes first.

- **Top:** the cover photo from the reel, full width (about 45% of the card). The place's stamp sits on the photo's bottom-right corner, tilted about 5°: a pencil outline if planned, full colour with its postmark if collected.
  - With no photo (Pon's picks, ideas, places added by hand), the top shows the big stamp centred on Mist paper instead.
- **Top-right:** ✕ (close) and **•••**, which opens send to a friend, add to a trip, open the original reel, and remove from my book.
- **Body:**
  - the name in Playfair
  - "Kind · Area · Open until 17:00" (open in Sage, closing soon or closed in Vermilion)
  - **your note** in Caveat, Harbour, if you wrote one
  - your **collections** as small chips
- **Actions:**
  - **I'm here · 18 min away** (Harbour, full width), the main action
  - Directions and Share, side by side underneath
- When collected, the main button becomes the date and time collected, and the stamp shows its postmark.

### 6. Stamping moment

**Pon stamps it.** Pon stays exactly as drawn today (ink body with the face on it, round handle on top) because Pon already *is* a rubber stamp; its base is the vermilion ink pad.

On a **Mist paper** background, with the place's stamp centred as a pencil outline:

1. **Pon hops in** above the stamp.
2. **Squish:** Pon presses down (squashes a little wider and shorter), with a **haptic thump** and a soft **stamp sound** at the same instant (no sound when the phone is on silent). A Caveat "thunk!" and a few short impact lines.
3. **Pon lifts off.** The stamp is now **inked in full colour** with its **Itta! postmark** (Caveat "Itta!", date in DM Mono, wavy cancel lines). "Stamp collected!" in Playfair.
4. **Rarity reveal, First Class and above only:** the frame upgrades with a short shine and a tier tag (for example a mustard "GOLD SEAL" pill). Standard stamps skip this step.
5. **Then three choices:** **Add an Itta! moment** (photo), **Share**, and **Done**.

- With reduced motion, the stamp simply appears inked with its postmark, with no hop or squish.
- **Itta! moment photos** are offered after every stamp, not only on trips. On a joint trip they go to the trip as before. Otherwise you choose each time: **Private** (only in your book) or **Friends**.

### 7. Book tab

Top to bottom, on Mist:

1. **"Your books"** in Playfair.
2. **The current trip** on a white card:
   - the small cover
   - "ON NOW" (Harbour small caps) and "Tokyo trip"
   - "3 of 11 stamps · 4.2 km"
   - a Sage progress bar
   - **End trip** (starts the Wrapped recap)
3. **Your shelf:** country books **standing as spines** on a light wooden shelf.
   - Each spine is in the country's cloth colour, with the name in gold running down it, two thin gold rules, and the stamp-plane emblem at the bottom. Spines vary slightly in height.
   - Tapping a spine pulls the book out and opens it (screen 8).
   - A dashed "+" spine at the end starts a new trip.
4. **Print your book:** for finished trips, a card showing the cover and "Print your Morocco book · A5 hardcover".
5. **Ideas for this city:** a short row of Pon's picks to save.

The long list of every stamp grouped by area is removed. Stamps live inside each country book.

### 8. Country stamp book (inside)

The same pages in the app and in print (A5 proportion, 148 × 210).

- **Order:**
  1. opening spread (endpaper with your note + full painting)
  2. trip map page
  3. **stamp pages grouped by area** (Asakusa, Shibuya, Ueno…), with several cities in one country grouped by city first
- **Moving through it:** swipe pages sideways with a page turn, like a real book.
- **Collector's page layout:**
  - **Header:** the area name in Playfair, page count (`2 / 4`) in DM Mono, a thin rule.
  - **Stamps sit at different sizes by rarity:** Gold Seal and Collector's biggest, First Class medium, Standard smaller, each tilted a few degrees. Planned stamps are pencil outlines at the smallest size.
  - Under each collected stamp: the date and time in DM Mono, plus the tier if above Standard (`15·12 · 09:12 · GOLD SEAL`).
  - **Itta! moment photos** appear next to their stamp as a white-bordered print, tilted, with a Caveat caption. In print they're optional.
  - **Your notes** in Caveat on the page.
  - **Footer:** `JAPAN · 3` page number.
- The page is cream (`#FBF8F1`) with a soft shadow under each stamp.

### 9. Saving a reel

Opened from **+**, or straight from the TikTok or Instagram share menu. A white bottom sheet with three steps:

1. **Paste:**
   - "Save a reel" (Playfair) with a one-line helper
   - the link field showing the pasted link in DM Mono
   - Paste and Screenshot buttons side by side
   - **Find the place** (Harbour)
   - a quiet "Plan my day" link underneath
2. **Pon reads:** the stamp's pencil outline **sketches itself** line by line while Pon leans in to read. "Pon is reading the reel…" with what's happening underneath ("Checking the caption and location tag").
3. **Found:**
   - a postcard card with the reel cover photo, the creator's @name and the pencil stamp on the corner
   - the place name (Playfair), with kind and area
   - an "Add a note…" field (types in Caveat)
   - **Add to my Japan book**
   - "Not this place?" to search instead
   - **Several places in one reel:** a checklist of pencil stamps. Tick the ones you want, then add them all at once.
4. **After adding:** the pencil stamp shrinks and **flies into the book counter** (which bumps), the sheet closes, and the new **pin drops on the map** with a small bounce.

### 10. Plan my day

1. **Pick (checklist):** "Plan my day" (Playfair), "Tick places. Pon picks the order."
   - **Your saves** on a white card: a checkbox, a pencil-outline stamp, the name, and the walk time plus open status.
   - **Pon's picks** in their own **Sky-blue section** headed by Pon and "Pon's picks · Local spots near your route".
     - Each pick shows its **painted stamp** (your saves show pencil outlines), a tag (Local favourite / Famous spot), the walk time, and a **one-line reason in Caveat** ("egg sandwich since 1938").
     - The best picks come pre-ticked.
   - **Sponsored** places sit in a separate **dashed box** labelled "Sponsored · example", never mixed in with Pon's picks.
   - **Make my route · 3 stops** (Harbour).
2. **Your day, two views of the same route:**
   - **On the map while walking:** a dashed vermilion route with numbered Harbour stops. The panel shows "Your day · 3 stops", the total time and distance, a Walk / Train / Taxi switch, the ordered stops, **Start**, and Apple Maps or Google Maps.
   - **Day ticket as the summary:** a ticket titled "Your day ticket" with `TOKYO · 15 DEC · WALK · 2 H 10`.
     - One perforated segment per stop: the time in DM Mono, the name in Playfair, `STOP 1 · 8 MIN`.
     - Collected stops get a vermilion **Itta!** postmark.
     - **Shareable:** send your day ticket to friends.

### 11. Friends and joint trips

- **Friends tab:** "Friends" (Playfair) with **+ Add**.
  1. **Trips with friends:** white cards with the trip name in Playfair, dates and status in DM Mono (`15–19 DEC · ON NOW`), overlapping member avatars, and a Sage team-goal bar ("Team goal: 5 of 11 places"). Trip invites sit here too.
  2. **New stamps feed:** one white card per friend stamp, showing:
     - the painted stamp (with its rarity frame)
     - "**Ana** collected Sensō-ji" (name in the friend's colour)
     - city and time, plus the tier if above Standard
     - quick reactions 🔥 😍 and **Want to go**, which adds the place to your book as a planned stamp
     - Itta! moment photos shared with friends also appear in the feed
- The monthly leaderboard is removed.
- **A joint trip:**
  - header (`ON NOW · 15–19 DEC`, trip name)
  - a team-goal card with "8 stamps together · 2 side by side"
  - **Places to go:** who shared each, 👍 votes, + Book
  - **Team book:** painted stamps with the collector's avatar on the corner and a vermilion **TOGETHER** tag when two people collected it within the hour
  - **Itta! moments:** white-bordered photo prints, slightly tilted
  - After the trip: group awards and the group sticker, as built in v1.27
- **A friend's profile:** the same clean layout as your own profile (screen 12): avatar, stats, best stamps, achievements, and **their bookshelf**. Tap a spine to flip through their collected stamps (only collected stamps, as the privacy rules say).

### 12. Profile

Clean and social, like Instagram or Snapchat. **No coloured box.**

- **Top bar:** @username (Plus Jakarta Sans 800) on the left, a **settings gear** on the right.
- **Header:**
  - a big round avatar (76px), with a **Harbour ring when you're on a trip right now**
  - a stats row next to it: **countries · stamps · friends** (number in 800, label in 500 Soft)
  - name in Playfair and a one-line bio
  - two equal outline buttons: **Edit profile** and **Share profile**
- **Best stamps:** a row of 4 painted stamps, chosen **automatically** (rarest, then most recent).
- **Achievements:** **special stamps** with a dashed frame in their own colour (First stamp, Night owl, 3 countries, Early bird…).
- **Your shelf:** the same spines as the Book tab.
- **Settings** (behind the gear): alerts near saved places, who sees my photos (ask each time / friends / private), password and login, and **About Itta!**. The prototype disclaimer lives in About.
- A friend's profile uses the same layout, without Edit and settings.

### 13. Trip recap (Wrapped): the flight home

Tap **End trip** and the recap plays as **one story: your flight home**, with the stamp plane as the thread. Fun and a little nostalgic: soft film grain and slow gentle movement. **Sounds only, no music:** plane whoosh, stamp thunk, page turn (no sound when the phone is on silent). Story bars at the top; tap to move on.

1. **Boarding pass:** a white ticket with "BOARDING PASS", `TYO ✈ HOME` in Playfair, and `PASSENGER @RASHA · SEAT 12A` in DM Mono. Below it, **the stamp plane** (the same one as on the welcome screen, built from your own stamps) takes off. (Mist)
2. **Flying over your trip map:** the plane crosses the painted city map along your dashed vermilion route, and each collected stamp **pops** as it passes. "12 stamps". (Sky)
3. **Steps:** "48,210 steps walked" with a fun local comparison in Caveat ("that's 3 climbs up Mt. Fuji!"), the plane small over a mountain silhouette. (Mustard)
4. **Out of your window:** a plane-window frame showing your **rarest stamp** against a night sky. "OUT OF YOUR WINDOW · Your rarest: Gold Seal". (Sea)
5. **Postcards from your trip:** your Itta! moment photos as white-bordered prints, tilted. (Mist)
6. **Trip personality:** "YOUR PASSPORT SAYS" with a vermilion postmark stamped in Caveat: **The Night Owl, The Early Bird, The Foodie, The Culture Hunter, The Local** (mostly Pon's picks and hidden gems), or **The Marathoner**, with the reason underneath ("5 stamps after dark"). (Paper)
7. **Seatmates (joint trips only):** friends as seat cards (`SEAT 12A`), group awards, and **steps compared with friends** ("you walked more than Ben!"). Step comparisons appear only on joint trips. (Harbour)
8. **Landing:** the plane bursts back into stamps that fly into the closed country book, which shows your trip note from the opening page. Then the **share sticker** with **Share to story**. (Mist)

**The share sticker** (transparent background, for stories):
- five painted stamps scattered and overlapping at angles, with real perforations and their rarity frames (Gold Seal, First Class)
- an Itta! postmark and wavy cancel lines rolling across them
- the **same stamp plane** as the welcome screen, small, flying off a corner with a white dashed trail
- a Harbour label tag with a dashed inner border: **"Tokyo, stamped."** (Playfair), `12 STAMPS · 48,210 STEPS`, `15–19 DEC 2026 · @RASHA` (DM Mono)
- a cream **Itta!** pill in vermilion Caveat

**After Wrapped:** the separate **Print your Japan book** offer (A5 hardcover).
