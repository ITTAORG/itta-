# Itta! design

The source of truth for how Itta! looks and feels. Every screen, colour, font and motif here was chosen on purpose. Build from this file, and update it when the team agrees on a change.

Status: **draft, in progress.** Foundations are agreed in principle; screens are being designed one by one. Nothing here is built yet: the live app still uses the v1 look (coral, cream) until each screen is redone.

## The idea in one line

A collectible travel stamp book. **Stamps are always the hero.** Tickets, postmarks, postcards and stickers are the supporting cast that make it feel like real travel paper, never the main show.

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
| Vermilion | `#E8452C` | **Big moments only:** welcome, the stamping moment, trip recap. Never for everyday buttons |
| Sage | `#557A5C` | Collected and progress (kept from v1) |

- Everyday screens are Mist and Card with Sea text and Harbour actions.
- Vermilion fills the whole screen only for big moments.
- Each **country** gets its own two-colour tint for its stamp art (for example Japan: harbour blue and vermilion; Morocco: blue and terracotta; Mexico: pink and green). The app chrome stays Harbour.

### Type

| Role | Font | Notes |
|---|---|---|
| Headings, stamp names | Playfair Display 700 | Kept from v1 |
| Body, buttons, labels | Plus Jakarta Sans 500 / 700 / 800 | Kept from v1. Small caps labels: 11 to 12px, 800, letter-spacing .12em |
| Handwritten accent | Caveat 600 | Tiny moments only: "Itta!", photo captions, notes. Never for buttons or anything you must read |
| Codes on stamps and tickets | DM Mono 500 | Dates, prices, ticket numbers (`TYO · 15 DEC`, `¥80`) |

### Stamps

**Every stamp is fully illustrated, at every tier.** Art is a flat-colour scene (sky, landmark, ground, small details) in the country's tint, inside a white perforated edge, with the place name in Playfair and a value in DM Mono.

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

### Supporting motifs

Used sparingly, decided screen by screen: postmark waves and date circles, ticket notches and barcodes, diamond dividers, star rows, paper grain. To be confirmed in context.

## Screens

### 1. Welcome and login

Shown **the first time only**. Returning people open straight to the map.

**The stamp plane.** The opening is one continuous flight that carries you into the app:

1. On Mist paper, illustrated stamps from around the world drop in one by one.
2. They fly together and assemble into a **plane made of stamps** (each tile is a tiny real stamp). "Itta!" in Playfair appears below, with "I went!" in Caveat, vermilion and slightly tilted. No other copy.
3. **Start collecting** (Harbour button). The plane takes off, leaving a dashed Harbour flight path, and the screen moves on.
4. Sign-up (below).
5. The plane flies into "Where are you headed?" (screen 2).

- **What the plane is made of:** like the ticket-plane reference, but only **postage stamps**. No tickets, postcards or stickers. It is a plane silhouette (top view, pointing up, swept wings, tail) packed edge to edge with overlapping illustrated stamps:
  - each stamp has a perforated edge, a mini scene and a value in a different currency (¥80, €2, 5 DH)
  - sizes and angles are random (±22°)
  - the stamps are trimmed cleanly to the silhouette, with a thin white outline around the plane
- **Personal:** for new people the plane uses generic world stamps. Once someone has collected stamps, the plane is built from **their own stamps**, which also works for the recap.
- The plane is **only for the welcome flight**. It is not the logo or app icon.
- Plane colour: to be confirmed (many-colour pastels like the reference, or Harbour colours).
- With reduced motion turned on, show the finished plane with no flight, and use simple fades between steps.

**Sign-up: passport page (simple).** A passport page on Sea navy with:

- an optional round photo spot
- @username and password
- an "Issued" date postmark that stamps itself when you finish

Button: "Issue my passport". No extra fields and no decorative code lines.

**Log in.** "I have an account" opens the same passport page titled "Welcome back", with just username and password. One look for both.

- **Plane colour:** many-colour pastels like the reference (pink, yellow, sky, mint, coral, lilac), each stamp with a white perforated edge.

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

- **Cover:** travel-poster style. A big illustrated scene of the country in its tint (for Japan, Mt. Fuji and the sun), a white title band at the bottom with the country in Playfair, and a small DM Mono line (`日本 · 0 / 24 STAMPS`). Final look to be refined from the team's reference pictures.
- **Opening:**
  1. After "Fly to…", the stamp plane flies onto the closed cover and shrinks into a **small stamp-plane emblem** on it. Every country book carries this mark.
  2. The cover swings open.
- **First page:**
  - the city name (Playfair) with a progress count in DM Mono (`0 / 6`)
  - planned stamps as faint pencil outlines, three per row
  - an **"Arrived Tokyo"** vermilion date postmark stamped at a tilt in the corner
- **Permissions:** right after the book opens, **Pon asks** in one short card for location (to collect stamps when you're there) and alerts (to nudge you when you're near a saved place). Two clear choices, never blocking. You can say no and still use "I'm here".

### Still to design

4. Map
5. Place card
6. Stamping moment
7. Book tab
8. Country stamp book
9. Saving a reel
10. Plan my day
11. Friends and trips
12. Profile
13. Trip recap and sticker
