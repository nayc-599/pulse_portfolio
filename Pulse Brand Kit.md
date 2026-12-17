# Pulse brand kit

The device direction. The site is dark only and looks like the cube's own pixel screen. This file is the source of truth for `css/tokens.css` and `css/device.css`; if the two disagree, fix the code or update this file in the same change.

---

## 1. Personality

**A calm night-light with a face.**

Pulse is a contactless patient monitor: cameras and computer vision, with nothing worn by the patient. It detects pain and alerts nurses on a dashboard in real time. Fall detection is an experimental prototype. Contactless vital signs, starting with heart and breathing rate from video, are in development, along with further contactless sensors such as thermal.

The device sits on a bedside table in a dark room and watches so a nurse doesn't have to. It should feel like something you'd be fine leaving on all night: warm, quiet, a little alive. It is not a medical console, a security camera or a tech demo.

- Calm before clever. Nothing flashes, nothing competes for attention.
- One warm light in a dark room. Amber is the only colour that glows.
- Honest about what it is. A student research prototype, said plainly and often.
- Alive, not busy. The face blinks and glances, the cube turns as you scroll, and the small companion moves now and then. Nothing else moves for the sake of moving.

---

## 2. Colour

The site has one theme: dark, the device palette below (`css/tokens.css`). There is no light mode and no theme switch.

- Charts and documents with a white background (in posts and on Media) sit in a 1px line-colour frame with 12px padding on the raised surface colour, so they don't glare on the dark background. On Media, mark them with `"frame": true` in `_data/media.json`; in posts, use `<figure class="figure--framed">`.

### Palette

| Name | Hex | Role | Contrast |
|---|---|---|---|
| Background | `#1b1a17` | Page background, footer, and the end of every banner fade. Warm charcoal, not black. | |
| Surface | `#24221e` | Raised: figure panels, cards, strips, LED plates | |
| Line | `#302d28` | Quiet lines: header and footer rules | |
| Line 2 | `#423d35` | Frames, list rules, the Figure 1 connector | |
| Heading | `#e6e0d4` | Headings, a step brighter than body so they lead | 13.2:1 on background, 12.1:1 on surface |
| Body text | `#d9d2c5` | Body text and links (underlined) | 11.6:1 on background, 10.6:1 on surface |
| Muted | `#9a9387` | Labels, captions, status lines, role lines, figure step numbers | 5.7:1 on background, 5.2:1 on surface |
| Honey (accent) | `#e9bb63` | Only: the pixel face and figure icons, the small square markers, links on hover, focus rings, the active nav underline, the ECG line, the Home "See it working" button, the demo's play button and the companion's bubble border. | 9.7:1 on background |
| Dim pixel | `#998256` | Unlit pixels (at 12% opacity), so the grid stays faint but visible | |
| Status red | `#e07a5f` | "Not built yet" flags and false alarms in the threshold demo | 5.9:1 on background |
| Alarm colours | dashboard palette | Only where the dashboard itself is shown (screenshots). Never in site chrome. | |

Rules:

- The accent (honey `#e9bb63`) is rare. It marks the device (the face, figure icons, the square markers) and interaction (hover, focus, the active page, the one main button on Home). Paragraphs, labels, status lines, step numbers and role lines are never in the accent; they are Text or Muted.
- Links are body text with an underline and turn the accent colour on hover.
- There is no purple anywhere on the site. Links to Monash DeepNeuron look like every other link.
- The Monash DeepNeuron mark is used as supplied, never recoloured: the official white mark everywhere.
- Text is Text or Muted. No alpha-muted text below the ratios above.
- Lines and connectors in figures use Line 2, not the accent.
- Banners fade to the background colour: page heroes behind their text, and the home closing banner fully over its bottom 35%, so it runs into the footer with no edge, border or gap. Text on the fade measures at least 5.1:1 (heading, large text) and 7.0:1 (links) at 375, 768 and 1440px.
- The footer is the background colour, and the footer's pixel face sits straight on it with no plate.

### The cube's colours

The drawn cubes (section 5) are the only place these shades appear. They live in `js/cube-canvas.js`, because the shading is worked out for each angle.

| Part | Colour |
|---|---|
| Top, front, left and right side | about `rgb(223,216,202)`, `rgb(202,195,181)`, `rgb(160,153,141)`, `rgb(136,129,118)` |
| Screen, camera and lettering | `#1c1a17` and close to it |
| Face | Honey, as everywhere else |

---

## 3. Type

| Font | Role |
|---|---|
| Pixelify Sans 600 | The "Pulse" wordmark only. Never headings, never body. |
| General Sans 400 / 500 | Headings, body, labels, buttons, navigation. Headings at 500, never heavier. |
| (no monospace) | There is no monospace on the site or the dashboard. Data (figure numbers, weeks, times, values) uses General Sans with tabular figures (`font-variant-numeric: tabular-nums`). |

- Everything is General Sans in sentence case: section labels, eyebrows, status words, subheadings, meta lines, figure numbers and code.
- Figure captions are one line of General Sans, muted, sentence case: `Figure 1 · Two branches · both run live, end to end`.
- Use ` · ` between parts of a label or metadata line (`Build log · 7 Oct 2026 · 5 min read`). Use normal punctuation in sentences.
- Eyebrows are short page or section names only ("The project", "Build log", "Team", "Media"), never an organisation name. Same style everywhere: 8px marker, 14px General Sans 500, sentence case, heading colour, 9px gap, 18px above the heading.
- Dates: "7 October 2026" in prose and headings; "7 Oct 2026" in compact meta lines, cards and labels (three-letter months, so "Sep").
- Weeks: "Week 8" everywhere, including Media meta lines ("Video · 1:03 · Week 5").
- Units: a space before the unit, lower case: "8 cm", "30 fps", "400 ms".
- Quotes: curly ’ “ ” in visible text. The build converts them (`eleventy.config.js`, smartQuotes), leaving code, scripts and attributes alone.
- Names: "Monash DeepNeuron" in full in visible text (never "MDN" or "Deep Neuron"); "Pulse"; page names Home, Project, Journal, Media, Team, Contact everywhere.
- Long reading on dark: body at 18px or more, line-height about 1.6, about 70 characters per line.
- Headline scale: `clamp(38px, 5.4vw, 58px)` for the home hero and page titles, `-0.03em` tracking.
- Smallest text: 14px. The one exception is the header's two small lines, which stay at 13px.

---

## 4. The face

The face is the brand: two square eyes and a smile made of square pixels. `face()` in `js/pixel-grid.js` draws it on a 24 x 24 grid, 18 x 18 on the cubes and 11 x 11 on the 404 page. The eyes are always two 3 x 3 blocks.

### Two smiles

**The Home smile** is a soft curve with dimmer pixels where it falls between two rows (`#` full, `+` dimmer, `-` faint):
```
. # + . . . . . . . . + # .
. . + # + . . . . + # + . .
. . . - # # # # # # - . . .
. . . . . - - - - . . . . .
```

**The flat smile** is a flat row with one pixel raised at each end. Every pixel is the same full amber, with no point or dip in the middle:
```
. . # . . . . . . . . # . .
. . . # # # # # # # # . . .
```

| Where | Smile |
|---|---|
| The large face in the Home hero, with or without JavaScript | Home smile |
| The cubes on Home and Project | Flat, 6 pixels along the bottom |
| 32px and 48px favicons, Apple icon, social preview | Flat, 8 pixels along the bottom |
| 404 page (eyes closed) | Flat, 3 pixels along the bottom |
| The companion | Flat, 4 larger pixels along the bottom |
| 16px favicon, and the small header, footer and Team faces | Their own 5 x 5 face, with a straight mouth |

Use the Home smile only in the Home hero. Anything new uses the flat smile.

### How it moves

- Only the eyes move. The mouth never shifts, stretches or bends. (The companion's faces in section 5 are the one exception.)
- **Blink:** the eyes close to one row, every 4 to 8 s.
- **Glance:** the eyes move up to 2 squares across and 1.5 down.
- **Asleep:** eyes closed, the same smile.
- **Neutral:** a straight mouth. The face never looks pained, alarmed or sad.
- The companion has its own set of faces: see section 5.

Grid rules:

- Grids sit on a Surface plate (`#24221e`, 2px radius), except the Home hero face and the footer's small face, which sit straight on the background.
- Lit pixels are the accent with a soft glow in the same colour. Unlit pixels are the dim pixel colour at 12%. The companion has no glow or unlit pixels, so its face stays crisp at 48px.
- Pixels are square, with a 1px radius on the flat grids. No circles, no gradients inside a pixel.

---

## 5. The cube and the companion

Both are drawn on a 2D canvas, with no 3D library, from the same parts in `js/cube-canvas.js`.

### The cube (Home and Project)

- An off-white cube with softly rounded edges (5% of its width). The edges are continuous, with no gaps or dark lines at any angle.
- Matte, with light from the top left: the top is lightest, the front is in the middle and the sides are darker. No shiny highlights and no black outlines.
- The round screen is 70% of the front and sits slightly back inside a thin ring. The camera is a small dark hole at the top right.
- A soft shadow underneath, just visible.
- It turns with the scroll, from -60 to 50 degrees, and is only drawn while it is on screen. With reduced motion it stays still. Without JavaScript it is a still picture (`assets/brand/device-cube.webp`).
- Screen readers hear a one-sentence description.

### The companion

A small Pulse cube that keeps visitors company, like our keychain without the loop. `js/companion-cube.js` draws it and `js/companion.js` decides what it does.

- **Look:** "pulse" in dark pixel letters on its right side and the Monash DeepNeuron logo on its back, traced from the official file. No arms, legs or outfits.
- **Circle:** it sits in a circle, so it reads as a companion: a raised dark background (#2f2c27), a 2px amber ring and a soft shadow. The circle is 88px on larger screens and 68px on phones, and the cube (62px, 48px on phones) fills most of it. The circle never moves with the cube: when the cube hops or spins it can pop above the ring. No chat icon, label or badge.
- **Where:** in the bottom right corner on larger screens, 16px from the edges. On phones it sits on the footer's top edge, on the right, dipping 7px over the line. It never floats there.
- **Arrival:** on larger screens it hops in about 2 s after the first page loads, and is already there on later pages.
- **Moves:** every 6 to 12 s it does one small thing: a blink, glance, tilt, little hop or shuffle, or a quick Wink or Curious look. On phones it only blinks, hops, winks or looks curious. Never the same face twice in a row. A click makes it hop, so the top of the cube pops about 8px above the ring and lands with a slight squash, and speak. Every fourth click is a full spin. After 2 minutes with no activity it gets sleepy, then falls asleep.
- **Lines:** they are all in `_data/companion.json`. Don't add lines without asking the project lead. One line per page per visit appears by itself on larger screens. On phones it only speaks when tapped.
- **Bubble:** Surface background, 1px amber border, square corners, General Sans 14px, one short line. It goes after 5 s. A clicked line also goes on a scroll or a click elsewhere. No chat icon, text box, typing dots, badge or sound.

### The companion's faces

All on the same chunky grid of squares (`FACES` in `js/companion-cube.js`), readable at real size. Happy is on screen most of the time, and every other face goes back to Happy after its moment.

| Face | Looks like | When |
|---|---|---|
| Happy | 3x3 eyes, the flat smile with raised ends | Most of the time. Only Happy blinks and glances. |
| Big grin | A wide, filled smile | A click |
| Joyful | Eyes curved like ^ ^ | A hop |
| Wink | One eye closed to a line | Now and then, and with "I'm a keychain too." |
| Surprised | Taller eyes and a small square "o" mouth | "Boop." and waking up |
| Curious | Eyes to one side, one slightly bigger | Hovering over it (it looks towards the pointer), and now and then |
| Heart eyes | Two pixel hearts | Rare: with "These are my people." on the Team page |
| Dizzy | Eyes at different heights, a small wavy mouth | For about a second after a spin: the eyes swap heights twice |
| Sleepy, then Asleep | Half-closed eyes, then closed | After 2 minutes idle: sleepy for 4 s, then asleep until there is activity |
| Calm | Open eyes, a short flat mouth | Whenever pain, alert, fall, threshold or dashboard content is on screen |

No sad, angry, crying or pained faces. With reduced motion the faces still change, without any movement.

Rules it always keeps:

- It stays still, silent and Calm while pain, alert, fall, threshold or dashboard content is on screen. Mark those parts of a page with `data-companion-quiet`. Dashboard pictures and journal posts are picked up by their words. Page banners, the Home hero and short mentions elsewhere don't count.
- The cube never covers text, links or buttons. On larger screens it drops out of sight when there is no room. Lines that appear by themselves only show where there is space; a clicked line always shows, where it covers least.
- It is hidden while the media viewer is open.
- It can be closed for the rest of the visit, and the footer then shows "Bring Pulse back".
- It never says it is watching the visitor, and never uses their camera, microphone or data.
- It works by keyboard. Screen readers hear clicked lines, not the automatic ones. With reduced motion it stays still but can still speak, and its face still changes.

---

## 6. Shape

- **The pixel marker:** a single 8px square pixel in the accent colour (1px radius) in front of eyebrows and the hero kicker. It replaces the old sparkle everywhere.
- **Links look like links.** Almost everything that takes you somewhere is a plain text link: Text-colour text, 1px underline about 4px below, no background, border or padding box. On hover the text turns amber and an amber underline grows over it from the left. The one exception is "See it working" on Home, a solid amber button with square corners, because it is the main thing to do on that page.
- **Square corners.** Frames, cards, the bubble and buttons have no radius. Pixels keep their 1px radius, and only the drawn cubes have rounded edges.
- **Long technical detail** goes in a ruled row that opens ("How each step works"), so the main text stays short. It works without JavaScript.
- **Key facts first.** The Project page starts with the "At a glance" table.
- **Fixed layouts.** Every page keeps its sections and order. The home hero has the face on the left and text on the right (stacked under 768px).

---

## 7. Photography

- Real photos and real footage only, never illustrations or stock. Our own hardware, our own dashboard, us.
- **Grade: neutral-warm.** Slightly desaturated (about 94%), a touch warm (red up about 3%, blue down about 7%), no crush. It replaces the earlier cool, dark grade so photos sit with the amber instead of fighting it.
- Every page keeps its photo banner. Banners keep the background gradient at the text edge so Text-colour text stays at AA or better.
- Privacy before everything: no UNBC-McMaster frames, faces or data; nobody outside the team without their say; blur IDs, labels, addresses, other people's QR codes and screens; strip EXIF and XMP; originals stay in `uploads/originals/`, which is never published.

---

## 8. Motion

Two easing curves, both tokens in `css/tokens.css` with every timing below: `cubic-bezier(0.37, 0, 0.63, 1)` (`--ease`) for colour changes, and an ease-out, `cubic-bezier(0.25, 1, 0.5, 1)` (`--reveal-ease`), for anything that moves into place.

**Home opening** (`js/hero.js`), once per browser session. The hero starts empty: no cube, no text.

1. A faint ECG line (the ECG line style at 40% opacity) draws across the full width of the hero, left to right, at the cube's vertical centre: 1.6 s ease-in-out, 1.2 s on phones. It has one beat, placed from the cube's measured position so it lines up at every width.
2. As the line reaches the beat, the cube fades in and grows from 0.94 to 1 over 0.45 s.
3. At the right edge the line fades out over 0.6 s.
4. 0.2 s after the line ends, the hero text fades up on the scroll fade-up timing.

About 2.3 s in all, with no looping. The line is its own layer at the back of the hero, behind the cube and text, takes no pointer events, and is cut where the cube is (the cut fades in with the cube). Later visits in the same session show everything at once. `?intro=1` replays it, ignoring the session and reduced motion (for checking and demos). Changing the window width during it skips to the end.

**Resting face:** eyes follow the pointer (up to 2 cells across, 1.5 down). On touch screens, with no pointer to follow, they glance around slowly on their own. A blink every 4 to 8 s, brightness and glow breathing on a 10 s cycle, eyes close after 30 s with no input. On later visits in a session the face starts asleep and wakes on the first input or after 4.5 s. As the page scrolls past the hero, the face tips back up to 7° and drifts up to 18px.

**Scroll fade-ups** (`js/reveal.js`): elements marked `data-reveal` fade in and rise 16px over 500ms the first time about 15% of them is in view, and only once. Items that arrive together follow each other by 70ms; from the fifth on they arrive together, so a grid never fills slowly. Anything already on screen at load is simply shown. Page-top banner photos fade in and settle from 1.03 to 1 over 800ms once loaded.

**ECG line:** one style for every ECG trace, solid, in the accent colour (`--ecg-colour`) at 1.5px (`--ecg-stroke`), with round joins. The home opening uses it; ECG dividers use the same tokens.

**Small interactions:** a 200ms cross-fade between pages (View Transitions; browsers without it load normally). Gallery and journal images scale to 1.02 over 300ms on hover and their captions rise 3px (mouse and trackpad only). Link underlines grow from the left over 300ms.

| Duration | Use |
|---|---|
| 200ms | Page cross-fade |
| 260ms | Lightbox fade-in |
| 300ms | Image hover, caption lift, link underline |
| 400ms | Nav colour and rule |
| 450ms | Cube appearing in the home opening |
| 500ms | Scroll fade-ups, hero text |
| 600ms | Opening ECG line fading out |
| 800ms | Banner photo settle |
| 900ms | Hover colour changes |
| 1.2 s / 1.6 s | Opening ECG line drawing (phones / wider) |
| 10 s | Breath cycle (glow, brightness, scroll cue) |

- **Reduced motion:** everything shows at once. No opening, fade-ups, banner settle, image zoom, cross-fade, tilt or glancing, and the cubes and companion stay still; underlines appear without growing. The face is awake and static, with no tracking, blinks or glow animation.
- **Without JavaScript:** nothing is hidden, a static lit face stands in for the hero grid, and the cubes are still pictures. There is no companion.
- Only opacity and transforms animate, so nothing shifts the layout.
- **Allowed:** the above, the threshold slider, the media viewer, the cube's scroll rotation, and the companion's small hops, tilts and spin (section 5).
- **Not allowed** (apart from the companion): parallax, bouncing, rotating or blurring in, letter-by-letter text, autoplaying video with sound, looping background motion, animated gradients, spinners, count-ups.

---

## 9. Voice

Write the way a student would explain the project to a friend.

### Headings and intros

- A heading says what the section is about, in everyday words. If a friend would ask "what do you mean?", rewrite it.
- Prefer a short label or a plain sentence over a clever line.

| Instead of | Write |
|---|---|
| One camera, three frozen models, and a number. | How Pulse works |
| Above threshold, and only above threshold, an alert goes out. | Pulse sends an alert when the pain score passes a set level, called the threshold. |
| We train on a physiotherapy clinic and aim at a bedroom. | Our training data doesn't match a real bedroom yet. |
| Proof it's not just slides. | Photos and demos |

- Explain a technical word the first time it appears, or leave it for the "How each step works" row.
- Keep the body text of dated journal posts as it was written. If something changes later, add a short dated note instead.

### Facts and wording

- First person plural: "we". Short, normal sentences. Specific facts and numbers.
- Say what it is plainly: a research prototype built by students, not a medical device, not tested with patients.
- Describe Pulse as a contactless patient monitor: cameras and computer vision, nothing worn by the patient. It detects pain and alerts nurses on a dashboard in real time.
- Falls: "Pulse detects pain. Fall detection is an experimental prototype." Never list falls next to pain as if both work equally well.
- Device status: "Shell printed, parts in hand, hardware integration in progress." Don't say assembly has started.
- Clinical input: "Not yet. Talking to nurses is a next step." Code: "Available on request."
- Video: "The dashboard never stores video." Don't say that Pulse never stores video, because separate research tools can. If a bed's camera is on another laptop, that laptop sends its video over the local network to the main one, and the dashboard doesn't save it on either laptop.
- Call the vitals work "contactless vital signs, starting with heart and breathing rate from video", and always mark it as in development, like thermal and other contactless sensors. The pattern: "Pulse detects pain. Fall detection is an experimental prototype. Contactless vital signs, starting with heart and breathing rate from video, are in development."
- Never list vital signs next to pain and falls as if they already work (not "detects pain, falls and vital signs").
- Approved talking points on why contactless: less invasive (nothing stuck to fragile skin, nothing to wear while sleeping, no wires to get tangled in); nothing to pull off (patients who are confused or restless, for example with dementia, often remove sensors); less work for nurses (no sensors to attach, charge, reattach or clean between patients); it watches the whole person (facial expression and body movement can show signs of pain that a single sensor wouldn't). Pair them with privacy where it fits: the dashboard never stores video, and the privacy view can blur the patient on screen.
- Don't claim clinical outcomes, such as "reduces falls" or "improves recovery", until Pulse has been tested with patients.
- Don't say "video only" or "camera only": more contactless sensors are planned.
- "Nurse" in the main positioning; "carer" only for home use.
- No wordplay, aphorisms, setups and payoffs, "not X but Y" turns, rhetorical questions or lists of three for rhythm.
- Avoid: journey, unlock, seamless, empower, leverage, robust, cutting-edge, delve, game-changer, at its core, it's worth noting, under the hood.
- No em-dashes.
- Use ` · ` between parts of a label or metadata line. Use normal punctuation in sentences.

---

## 10. Accessibility

- Text at 4.5:1 or better everywhere; non-text boundaries at 3:1 where they carry meaning. The lowest text ratio on plain backgrounds is 4.7:1.
- Focus ring: 2px outline in the accent colour, 3px offset, with a gap in the background colour, so it shows on the background, the surface and photos.
- One `h1` per page, no skipped heading levels, every section labelled.
- No sideways scroll at 320px or wider.

---

## 11. Dashboard

The nurse dashboard (pulse-ai, `dashboard/frontend`, tokens in `src/app/ui/tokens.css`) uses this kit's two palettes and General Sans, with its own rule for colour: **calm stays quiet, problems are unmissable.** Semantic colour is used sparingly, and colour is never the only signal: every coloured state also has a word, an icon shape or a position.

### Dashboard colours

| Name | Dark | Light | Role | Contrast |
|---|---|---|---|---|
| Page | `#1b1a17` | `#f4f1ea` | Page background; the status bar sits on it (no separate shade) | |
| Raised | `#25231f` | `#e8e3d8` | Blocks and panels | |
| Highest | `#302d28` | `#dfd9cc` | Active tab, hovered row | |
| Heading / Body / Muted | `#e6e0d4` / `#d9d2c5` / `#9a9387` | `#2b2925` / `#4a453d` / `#5c574d` | Text | Dark: heading 13.2 / 11.9 / 10.4, body 11.6 / 10.4 / 9.1, muted 5.7 / 5.2 / 4.5 on page / raised / highest. Light: heading 12.9 / 11.3 / 10.3, body 8.4 / 7.4 / 6.8, muted 6.4 / 5.6 / 5.1 |
| OK | `#7fb08a` | `#3f774d` | Normal: small marks only | Dark 5.5:1 or more, light 3.8:1 or more on every surface (marks need 3:1) |
| Check | `#f2d14b` | `#735700` | Check-level attention only | |
| Urgent | `#ff4d5e` | `#b4142c` | Urgent only | |
| Urgent bar | `#c7283a` at 85% | same | The Urgent alarm row over video | Heading text on it 5.1:1 |
| Technical | `#5ccfe6` | `#08687c` | Technical problems only | |
| Video overlay | `#e6e0d4` at 80% | same | Face box, face mesh, tracking lines | |
| Primary button | `#cfc8bb`, page-colour text | `#4a453d`, cream text | Every primary button | 10.5:1 / 8.4:1 |
| Acknowledge | `#e6e0d4`, page-colour text | `#2b2925`, cream text | Only Acknowledge on an active alarm card: the brightest fill | 13.2:1 / 12.9:1 |

### Where colour goes

- **Calm: small marks only.** Green appears only as small marks: the live dot in each video's info bar, the dot by "All quiet" in the top bar, thin bars (repositioning under 75% of its interval, face visible 70% of the hour or more) and the faint calm zone of the pain bar. Never as a large fill, a background or big text.
- **Pain zone bar** (bed view): the calm, Check and Urgent zones tinted at about 18% all the time; the zone whose alarm is on at about 35%. The marker stays neutral, and the pain number is never coloured.
- **Live dot:** green while frames arrive, muted grey after 3 s without frames, cyan on a camera error. The state word ("Live", "No frames for 3 s") always says the same.
- **Repositioning:** green under 75% of the interval, yellow from 75% and when overdue (with the Check icon). **Signal quality:** green at 70% face-visible or more, cyan below (with "pain readings less reliable"). **Checks this shift:** neutral dots; gaps longer than the check interval in faint yellow.
- Red only for Urgent, yellow only for Check-level attention, cyan only for technical.

### Alarm emphasis

- **Urgent:** a 4px red outline inside the video (no layout shift); the alarm row over the video is a solid red bar (`#c7283a` at 85%) with heading-colour text; the icon flashes at 2 Hz (IEC 60601-1-8 high priority: 1.4 to 2.8 Hz) until acknowledged.
- **Check:** a 3px yellow outline; the alarm row stays the dark bar with the yellow icon pulsing slowly (0.5 Hz) until acknowledged.
- **Technical:** a 2px cyan outline, steady icon, no flashing.
- **Acknowledged:** the outline thins to 2px, flashing stops, the icon becomes the grey check.
- **Top bar:** "All quiet" with a small green dot, or a small pill filled in the highest open priority's colour with its icon and counts ("1 urgent · 1 check"), dark text on it.
- **Browser tab:** a coloured circle and the priority word before the title ("🔴 Urgent · (2) Pulse · Ward"), and a dot in its colour on the favicon.
- **Reduced motion:** no flashing or pulsing; colours and the thicker outlines stay.

### Other rules

- **Honey is brand only:** the "Pulse" wordmark and the pixel face in empty states. Never on video (what Pulse draws there is light neutral, so yellow on a video only ever means a Check alarm), never an alarm, a button or a focus ring.
- Navigation, buttons, switches, links, focus rings and selections use the heading, body and muted colours. Focus ring: 2px in the heading colour, 2px offset.
- Every alarm has its own icon shape (Urgent triangle, Check circle, Technical rounded square, acknowledged grey check), so priority never depends on colour.
- Info bar over video: each bed's readings sit in a solid translucent bar along the bottom of its video (`#1b1a17` at 83%), no fade, border, corners or blur. It is always dark, so it uses the dark-mode text and alarm colours in both themes. 83% is the lowest that keeps everything at AA over a white picture: labels 4.58:1, body text 6.80:1, Urgent red 3.15:1.
- Privacy view is a setting, off by default: when on, every video is blurred so patients can't be identified, nurses can still tap View camera (60 s, logged), and the face mesh (overlay dots) shows over the blur at 60%; over the real picture at 35%.
- No borders or divider lines, and no dotted or dashed lines anywhere: areas are separated by space and surface colour. Lines only where they carry meaning (the gaps between videos, alarm outlines, chart axes and thresholds as faint solid lines, the bottom edge of form fields).

## 12. Don'ts

- Don't use purple. Don't recolour the Monash DeepNeuron mark.
- Don't add a second accent colour. Amber is the only one.
- Don't use alarm colours (red, orange, green status colours) outside the dashboard.
- Don't use Pixelify Sans for anything but the "Pulse" wordmark.
- Don't use monospace, or uppercase letter-spaced labels, anywhere.
- Don't put a pixel grid straight on the background (except the Home hero and footer faces); use the Surface plate.
- Don't style links as buttons, apart from "See it working" on Home.
- Don't round frames or cards.
- Don't use the Home smile anywhere else, and don't make the face look pained, alarmed or sad.
- Don't add a chat box or sound to the companion.
- Don't put white charts or screenshots straight on the background; frame them.
- Don't use illustrations, stock photos or AI-generated images.
- Don't add parallax or new kinds of motion beyond the companion's. Entrances on scroll use `data-reveal` and its shared timing only.
- Don't add a light mode or a theme switch. The site is dark only.
- Don't call Pulse a medical device, imply it has been tested with patients, or overstate what runs live.
- Don't write em-dashes.

### Media gallery

- Every tile is just the image, 4:3, filled edge to edge (`object-fit: cover`) with no frame, border or background. Each item's focal point is `focus` in `_data/media.json`. The full uncropped image shows in the viewer.
- Under each tile: the caption in General Sans 14px body colour on one line (cut with an ellipsis if longer), with the label in 14px muted beside it ("Video · 1:03 · Week 5", "Screenshot · simulated data · Week 10").
- Video tiles carry a small round play button, bottom left, 12px in.
- Screenshots of the dashboard (a dark UI) are used as they are, edge to edge, with no frame or shadow.
