# CLAUDE.md

Carter Kowel's personal site. See README.md for where content lives and how to add projects.

## Stack

- Jekyll, built by **GitHub Pages' classic builder** from `master` (Jekyll 3.10, Liquid 4, kramdown GFM). Only GitHub Pages' whitelisted plugins work; none are enabled in `_config.yml`. Avoid Jekyll 4-only features (e.g. collection `sort_by`).
- **Plain CSS, no Sass.** No build step, no npm, no frameworks. Vanilla JS only.
- Collections: `_projects` (output, `/projects/:name/`) and `_experience` (no output; rendered into `/experience/` (`group: work`) and the "Leadership and teams" section of `/education/` (`group: leadership` or `team`, e.g. UBC Solar) via `_includes/role.html`. There is no separate Leadership page).
- `planning/` holds raw photos, video and design notes. It is git-ignored and in `exclude`. Never link to it from the site.
- Work on a branch and merge to `master` only when Carter is happy. `master` is live.

## Design rules

Carter chose the **Spotlight** style (option 6 of the eight in `planning/styles/`, kept for reference). Keep it restrained and specific. It should not look like a template or AI-generated.

- Tokens are in `:root` in `assets/css/site.css`. Light: page `--paper #F4F5F7`, surfaces `--sheet #FFF`, ink `#14181D`, copper accent `#C8823C` (`--accent-ink #9A5B1E` when copper is text). Dark soldermask panels (`--panel #121518`) hold the Garage instrument visuals and stay dark in both themes (Carter likes that). The home-page carousel (`.spot`) does **not**: Carter doesn't want it dark in light mode, so it remaps the `--panel-*` tokens to `--sheet`/`--ink`/`--rule` and follows the theme. Scope channel colours `--ch1..4` are yellow, cyan, magenta and blue, and in the Garage visuals LED current is always ch4. `assets/css/garage.css` relies on these token names, so keep them.
- Dark mode: every colour token is redefined under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and again under `:root[data-theme="dark"]`. The header toggle sets `data-theme` and stores it in `localStorage`.
- Type: Overpass for text (headings 800, tight tracking), Overpass Mono for small labels (dates, tags, counters).
- Home page: intro with photo and chips, then a **project spotlight carousel** of the 6 newest projects (by `date`, or the 6 newest not vibe coded while Hide slop is on; uses each project's `card`, `thumb`, `detail` and optional `short`). Auto-advance runs on a CSS progress bar, pauses on hover and focus, and is off under `prefers-reduced-motion`. No project is featured above the others. `card_fit: contain` shows the whole card on the panel instead of cropping it to 4:3 (Garage's tall photo, Jumbleberry's wide card); `thumb_bg` letterboxes a non-4:3 thumbnail in that colour.
- Projects page is split into **Hardware** and **Software** sections by each project's `section` key. `areas` is a short fixed list shown as copper-dot labels: PCB design, Electronics, Mechanical, Firmware, Software, Vibe coded. Use "Vibe coded", not "AI-assisted": Carter wants to be upfront about it. Tools go in `tags`. Add filter chips over `areas` only once there are about 12 projects.
- **Hide slop** (Carter's name for it; keep it): a switch under the projects page intro (`slop_switch: true` in `projects.html`, rendered by `_layouts/page.html`) and in the carousel's top bar (`_includes/slop-switch.html`). On, it hides every project with `Vibe coded` in its `areas`: rows on the projects page (a `slop-note` line says what's hidden, with "Show them") and slides in the carousel. Off by default; the choice is stored in `localStorage` (`hideSlop`) and the head script sets `html.hide-slop` before paint. `home.html` also renders the older non-vibe-coded projects the second list needs (`data-extra`); `site.js` picks the rotation.
- Labels: `interactive: true` means the demo runs on this site (Garage). `demo: <url>` means a live demo elsewhere: it shows a "Live demo" label and a "Try it" link in the carousel.
- Experience on the home page is a chronological timeline sorted by each role's `start` (YYYY-MM). Every role has a `logo` key pointing at `assets/img/logos/tile-<logo>.png` (rounded tiles that work in both themes). Source logos and one-colour variants are in `planning/styles/img/logos*`.
- Links get a neutral grey underline, with copper only on hover. Never underline in the accent (Carter says it reads as spell-check marks).
- The Garage thumbnail is the lit photo (`assets/img/garage/card.jpg`, `thumb.jpg`, from IMG_3241). Don't use the night shot (IMG_3234): its bottom LED is too bright.
- Avoid gradients, glassmorphism, emoji, icon-plus-blurb card grids and stock illustrations.
- Copy is first person and plain, with no marketing language. Keep Carter's facts and wording. Fix typos, but don't invent details (dates, locations, numbers).
- Must hold: works at 390px width with no horizontal scroll, `prefers-reduced-motion` honoured (no autoplay or animated flows), visible focus styles, alt text on content images.

## Building locally

Ruby lives in WSL (user-level, via micromamba in `~/jekyll-env`; gems in `~/jekyll-gems`). Build with the same gems GitHub Pages uses:

```sh
wsl -d Ubuntu -- bash -lc 'export PATH=~/jekyll-env/bin:$PATH; cd "<repo path under /mnt/c>"; bundle exec jekyll serve -d ~/site-out --force_polling'
```

Build output goes outside the repo because the repo sits in a synced folder.

## Garage page (`_projects/garage.html`)

- The interactive bench in `assets/js/garage.js` was ported from `planning/garage-mockup.html` and now matches the built board. **Real values:** VREF 2.5 V (10k/10k divider), R18 200 kΩ, R14 1 MΩ, 10 kΩ comparator pull-up, RG 49.9 kΩ series gate resistor, C1 10 µF and R4 100 kΩ in parallel from gate to GND, 200 Ω LED resistors, ~15 mA per string, 8 parallel strings per tier (120 mA), 3 tiers on a 500 mA USB budget. The gate charges toward ~3.1 V (τ ≈ 0.37 s) and discharges with τ ≈ 0.33 s; it never reaches 5 V. There is **no D1 and no R16** on the final board, so the fade is a plain RC on both edges (never "asymmetric", "snap dark" or "cut off fast"). **Illustrative:** FSR curve (4.8 MΩ·g / F), car weights, sensor noise and the gate-to-LED-current curve. Pip's mass puts it exactly on the 2.5 V no-hysteresis threshold; if VREF or R18 change, retune it.
- Don't frame the design as "no microcontroller". The Bring-up, silkscreen, fabrication, gallery and "What I'd do next" sections were removed at Carter's request.
- The "How a tier lights up" demo must fit in one laptop viewport at 100% zoom (about 620 px tall at 1366×768): schematic and scope on the left; tier view, car buttons and hysteresis toggle on one row, status text and only the active step on the right. Below 60em it stacks.
- The real build has **red** LEDs, black housings and steel-coloured standoffs. The visuals match that rather than the mockup's warm-white LEDs.
- Never use the part number "ECB-0109A-1"; it belongs to a different project.
- Red LEDs, Vf ≈ 2 V (that's what makes 15 mA through 200 Ω from 5 V). USB-C plugs into the bottom tier.
- The back of each board has "DRINK HERE" coaster art (it shows in IMG_3240/3241). Carter isn't sure it's professional enough, so keep it out of photos and copy unless he asks.
- If Altium schematic images are added, fix the schematic to match the rework first (flipped MOSFET footprint, moved resistors).
- Ideas not built yet: SolidWorks model via `<model-viewer>` (needs a GLB export), Gerbers via tracespace `pcb-stackup`, before/after rework photos.
- Requested next: a PCB render linked to the schematic, so hovering a part in the animated schematic highlights it on the board (and vice versa). Needs Carter's Altium render(s) and a pick-and-place file for part positions.

## Jumbleberry Fields (`_projects/jumbleberry-fields.md`)

- The project is its own GitHub Pages site (repo `carterkowel/webkinz`) that owns the `/webkinz/` path on this domain. Never create a `/webkinz/` folder or page here. Link to it, and load `card.png` from the live site rather than copying files in.
- Always label it an unofficial fan project, not affiliated with or endorsed by Webkinz or Ganz. No Webkinz artwork or logos, and no screenshots of the game except the helper demo clip (`assets/video/jbf-helper.mp4` and its poster), which Carter approved to show the helper working on a real game. `card.png` is original art.
- Bramble Dice (Carter's own game) is embedded on the project page: the `<bramble-dice>` web component, with `jbf-engine.js`, `leaderboard-config.js` and `bramble-dice.js` loaded in that order from the live site via `extra_js`, plus a small script that passes this site's `data-theme` to its `theme` attribute. Don't copy the scripts in. The helper (live camera, QR) stays a link.
- The leaderboard's Firebase key only allows `carterkowel.github.io`, so it won't load on a local preview, and a custom domain here would need adding there.

## Transit Wrapped (`_projects/transit-wrapped.md`)

- "Usage so far" sits right after the opening: stat cards (Jumbleberry's style), then a donut. Carter picked it from three mockups in `planning/transit-wrapped/usage-stats/`.
- **Live counts:** `assets/js/transit-wrapped.js` reads `GET https://transittracker-production.up.railway.app/api/live-stats` (`{"wrappeds", "trips_analyzed"}`; open CORS, no cache) into every `[data-live]` element, including the title block's "Wrappeds made". The HTML holds rounded fallbacks (`1,250+`, `350,000+`) with a matching `data-floor`, so the page still reads right if the backend is shut down. If you raise a fallback, raise its `data-floor` too. It fetches with `no-store` on load, on `pageshow` (back/forward cache) and on `visibilitychange`. It keeps what's on screen if the request fails, takes over 3 s, or returns anything but a positive whole number at or above the floor and the number shown. Numbers are exact with thousands separators. There is no count-up; a rise gets a brief copper highlight. The "Live" tag only appears once the API has answered.
- "Wrappeds made" counts Wrappeds, not people (a Compare on one phone makes two). Keep it apart from the people counts (4,000+ checked out the site, 1,000+ got their Wrapped), which are fixed text. Carter removed the note under the cards that explained this; don't add it back.
- "How people found it" holds fixed estimates from Dec 1–12, 2026 analytics. At Carter's request, Word of mouth (66%) is a link texted or typed in (42%) plus searched for it on Google (24%). Other (5%) is QR code business cards (3%) plus Facebook and other (2%). The donut colours (copper, blue, magenta, grey) were checked with the dataviz validator in both themes. Each colour belongs to its source. The source showing is the hovered one (CSS `:has`), else the tapped or focused one (`data-active`, set in `transit-wrapped.js`), else word of mouth. It picks the donut's centre label and the picture beside the table (`[data-p]`), and the other slices and rows dim (`[data-k]`). The picture column keeps one height so nothing moves.
- Pictures (`assets/img/projects/transit-wrapped/found-*`): Reddit is Carter's two posts (r/UBC, r/simonfraser), Instagram the Poster summary card, Other his business card. Word of mouth should be the share sheet; it shows the landing page (`found-link.jpg`) until Carter sends a share-sheet screenshot. Don't make one by running the app against the production backend: it would add to the live Wrapped count.

## moneyTracker (`_projects/moneytracker.md`)

- First built Jun – Aug 2025, rebuilt Dec 2026 (`years: "2025–2026"`). At Carter's request `date` stays 2025-08-01, so it sorts by the first version, not the rebuild. Copy is Carter's; don't add numbers or claims beyond it.
- It reads statement files you download. Never say it connects to bank accounts. BMO is CSV and PDF; Scotiabank is CSV only (never say it reads Scotiabank PDFs).
- All images are from the live demo, which uses made-up data. The hero is the animated `tour.webp`; under reduced motion the page shows `overview-light.webp` instead (`image_still`). The tour still shows the menu from before the Month in review update; Carter wants it left as it is for now. Card and thumbnail are the top-left 4:3 crop of the light overview (the left 2400×1800 of the original). Screenshots are WebP at quality 90, the card and thumbnail at 88.
- Originals are in `planning/moneytracker/`: 2880×1800 desktop PNGs, the 2400×2532 phone pair and the tour GIF. Spares from the current demo: the dark versions of Month in review, Your cards in use, the merchant page and the card comparison; the Help page; and Month in review on a phone, light and dark separately (1170×2532). Older spares from before the Month in review update: monthly chart, budget, split, dark transactions, and phone shots of the habits and the overview.
- Once the deskBuddy page is live (not before), add the bullet "The eating-out score also goes to my desk gadget over MQTT, so I see it without opening the app." with "desk gadget" linked to `/projects/deskbuddy/`, and add paho-mqtt to "Built with".

## deskBuddy (`_projects/deskbuddy.html`)

- A Garage-style custom page, and an ongoing build (Dec 2026, `date: 2026-12-01`). It is **not** vibe coded: never add "Vibe coded" to its areas. Copy comes from Carter's project summary; don't add numbers or claims beyond it, the rev A schematic or the Gerbers.
- It loads `garage.css` and then `deskbuddy.css`: it reuses Garage's sections, bench, scope and `.pcb` board styles, so changes to those in `garage.css` show up here too. `deskbuddy.js` runs the board and the auto-reset bench (it doesn't load `garage.js`).
- **The board** (`_includes/deskbuddy/board.html`): Altium renders of both sides (`assets/img/deskbuddy/board-{bottom,top}.webp`, 659×681; the 55 mm board is the 659 px square from y = 22, and the strip above holds the USB-C shell). The bottom render is seen from below, so it's mirrored. Parts and outlines are in `_data/deskbuddy_pcb.yml`, measured from the renders and checked against the Gerbers. Source renders, the Gerbers and `Gerber.zip` are in `planning/deskbuddy/`.
- **How one cable flashes it** (`_includes/deskbuddy/reset.html`): real rev A parts. Q6 and Q7 are SS8050 with 10 kΩ base resistors (R17, R25). Q7: base from DTR, emitter on RTS, collector on EN. Q6: base from RTS, emitter on DTR, collector on IO0. EN and IO0 each have a 100 kΩ pull-up (R4, R1) and 0.1 µF (C15, C16), so τ = 10 ms. Line timing follows esptool's classic reset and hard reset. The chip's start and reset thresholds are approximate. The scope plays a 250 ms capture 10× slower; under reduced motion it draws at once.
- Rev A erratum: the CP2102N's VDD pin has no decoupling; rev B adds 1 µF and 0.1 µF. Keep button GPIO numbers off the page: the schematic PDF and the firmware's `config.h` disagree about BUT_RIGHT.
- The money score comes from moneyTracker over MQTT/TLS via a broker (not the HTTP poll in the older `PLAN.md`).
- Carter's project summary is out of date in two places: reading is logged with a button press for each book he finishes (not a daily check-in), and nothing comes from Hevy (the Shortcut doesn't connect to it).
- The proof of concept (the prototype) was written by Claude, not Carter, and the page should say so plainly. Still never add "Vibe coded" to the areas: the production firmware is his own work. Its screens (`poc-*.png`, 128×128, shown at 2× with `image-rendering: pixelated`) are from its PC build and show the old placeholder pet (the prototype's is a turtle now). Keep them unless Carter sends new ones.
- The prototype also has six mini-games that aren't in the real firmware. Don't list them as a deskBuddy feature; if Carter wants them mentioned, say they're vibe-coded prototype work.
- No build log: Carter doesn't want one on the portfolio.
- Carousel: Carter's 13 tags make the slide tall, so keep `detail` to about three lines or the whole carousel grows and other cards crop.
- To add: the firmware GitHub link once it's public, the SolidWorks enclosure render, photos of the assembled board, and pet art when it exists.

## Door Unlocker (`_projects/door-unlocker.html`)

- A Garage-style custom page like deskBuddy's. It loads `garage.css` and then `door-unlocker.css`; `door-unlocker.js` runs the board view and the Try it demo (it doesn't load `garage.js`).
- The project is its own GitHub Pages site (repo `carterkowel/doorUnlocker`) that owns `/doorUnlocker/` on this domain. Never create a `/doorUnlocker/` folder or page here, and don't copy its files in. The demo imports `/doorUnlocker/js/virtual-door.js` and frames the real phone app at `/doorUnlocker/?embed=1`. This site shares its origin with that app, so keep third-party scripts off the site.
- **Try it:** the firmware's door logic ported to JavaScript (checked against the C++), an in-page stand-in for the broker, and the real app in embed mode, signing with a public demo key the real door rejects. Its delays are 15 s and 30 s; the real defaults are 60 s and 120 s, and the copy says so. `door-unlocker.js` checks `API_VERSION` (1): when the doorUnlocker repo raises it, update the page to match. A plain `jekyll serve` has no `/doorUnlocker/`, so preview with `planning/door-unlocker/preview.py` and test with `planning/door-unlocker/tests/du_e2e.mjs`.
- **The board:** drawings of rev A from its Gerbers (1080×660, 12 px/mm), not renders. The back is seen from below, so it's mirrored. Parts are in `_data/door_unlocker_pcb.yml`, and `leds.webp` lays the lit icons over the front. Sources and scripts are in `planning/door-unlocker/source/`. If Altium renders replace them, redo the part outlines, the viewBox, `leds.webp` and the demo's button and LED positions.
- Not labelled "Vibe coded", for now (Carter, Dec 23 2026). Firmware v2 and the phone app were written with Claude, but Carter hasn't decided how the label and Hide slop should treat hardware projects with vibe-coded firmware. Ask Carter before adding it.
- `date: 2026-12-22` (firmware v2 and the app): Carter chose it over July, when the breadboard prototype first worked.
- Rev A has not been built, and firmware v2 and the app haven't run on hardware: don't say they run the door until Carter says so. Rev A's soldermask covers the icons (rev B opens it), so don't say rev A's icons light up.
- To add as the build goes on (Carter's plan): CAD renders and more on the mechanical side, videos of it working, and photos. Add Mechanical to `areas` once the page covers it.
