# Pulse brand kit

The device direction. The site is dark only and looks like the cube's own pixel screen. This file is the source of truth for `css/tokens.css` and `css/device.css`; if the two disagree, fix the code or update this file in the same change.

---

## 1. Personality

**A calm night-light with a face.**

Pulse is a contactless patient monitor: cameras and computer vision, with nothing worn by the patient. It detects pain and falls today and alerts nurses on a dashboard in real time. Contactless vital signs, starting with heart and breathing rate from video, are in development, along with further contactless sensors such as thermal.

The device sits on a bedside table in a dark room and watches so a nurse doesn't have to. It should feel like something you'd be fine leaving on all night: warm, quiet, a little alive. It is not a medical console, a security camera or a tech demo.

- Calm before clever. Nothing flashes, nothing competes for attention.
- One warm light in a dark room. Amber is the only colour that glows.
- Honest about what it is. A student research prototype, said plainly and often.
- Alive, not busy. The face blinks and glances. Nothing else moves for the sake of moving.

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
| Honey (accent) | `#e9bb63` | Only: the pixel face and figure icons, the small square markers, links on hover, focus rings, the active nav underline, the ECG line. | 9.7:1 on background |
| Dim pixel | `#998256` | Unlit pixels (at 12% opacity), so the grid stays faint but visible | |
| Status red | `#e07a5f` | "Not built yet" flags and false alarms in the threshold demo | 5.9:1 on background |
| Alarm colours | dashboard palette | Only where the dashboard itself is shown (screenshots). Never in site chrome. | |

Rules:

- The accent (honey `#e9bb63`) is rare. It marks the device (the face, figure icons, the square markers) and interaction (hover, focus, the active page). Paragraphs, labels, status lines, step numbers and role lines are never in the accent; they are Text or Muted.
- Links are body text with an underline and turn the accent colour on hover.
- There is no purple anywhere on the site. Links to Monash DeepNeuron look like every other link.
- The Monash DeepNeuron mark is used as supplied, never recoloured: the official white mark everywhere.
- Text is Text or Muted. No alpha-muted text below the ratios above.
- Lines and connectors in figures use Line 2, not the accent.
- Banners fade to the background colour: page heroes behind their text, and the home closing banner fully over its bottom 35%, so it runs into the footer with no edge, border or gap. Text on the fade measures at least 5.1:1 (heading, large text) and 7.0:1 (links) at 375, 768 and 1440px.
- The footer is the background colour, and the footer's pixel face sits straight on it with no plate.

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
- Names: "Monash DeepNeuron" in full in visible text (never "MDN" or "Deep Neuron"); "Pulse"; page names Home, Project, Journal, Media, Team everywhere.
- Long reading on dark: body at 18px or more, line-height about 1.6, about 70 characters per line.
- Headline scale: `clamp(36px, 4.6vw, 54px)` for the home hero, `-0.03em` tracking, `text-wrap: balance`.

---

## 4. The face

The face is the brand. It lives on a 24 × 24 grid of square pixels (11 × 11 and 5 × 5 for small uses), drawn by `face()` in `js/pixel-grid.js`. The examples below were rendered from that function at 11 × 11 (`#` lit, `+` half-lit, `.` unlit).

**Happy** (resting)
```
. . . . . . . . . . .
. . # # # . # # # . .
. . # # # . # # # . .
. . # # # . # # # . .
. . . # . . . . # . .
. . . + # # # # + . .
. . . . . + + . . . .
```

**Blink** (every 3.5 to 8 s)
```
. . . . . . . . . . .
. . . . . . . . . . .
. . # # # . # # # . .
. . . . . . . . . . .
. . . # . . . . # . .
. . . + # # # # + . .
. . . . . + + . . . .
```

**Glance** (eyes move up to 2 cells; occasional, under a second)
```
. . . . . . . . . . .
. # # # . # # # . . .
. # # # . # # # . . .
. # # # . # # # . . .
. . . # . . . . # . .
. . . + # # # # + . .
. . . . . + + . . . .
```

**Sleepy** (eyes mostly closed and low, mouth flattening)
```
. . . . . . . . . . .
. . . . . . . . . . .
. . # # # . # # # . .
. . . . . . . . . . .
. . . + . . . . + . .
. . . # # # # # # . .
. . . . . + + . . . .
```

**Concerned** (eyes open, mouth flat)
```
. . . . . . . . . . .
. . # # # . # # # . .
. . # # # . # # # . .
. . # # # . # # # . .
. . . + + + + + + . .
. . . # # # # # # . .
. . . . . . . . . . .
```

Grid rules:

- Grids sit on a Surface plate (`#24221e`, 2px radius), except the footer's small face, which sits straight on the background.
- Lit pixels are the accent with a soft glow in the same colour; unlit pixels are the dim pixel colour at 12%.
- Pixels are square with a 1px radius. No circles, no gradients inside a pixel.

---

## 5. Shape

- **The pixel marker:** a single 8px square pixel in the accent colour (1px radius) in front of eyebrows and the hero kicker. It replaces the old sparkle everywhere.
- **No buttons for links.** Anything that takes you somewhere is a plain text link: Text-colour text, 1px underline about 4px below, no background, border or padding box. On hover the text turns amber and an amber underline grows over it from the left. Only real form buttons (the contact form's submit) keep a box: a square 1px outline that turns amber on hover.
- **Square corners.** Frames and cards have no radius. Pixels keep their 1px radius.
- **Fixed layouts.** Every page keeps its sections and order. The home hero has the face on the left and text on the right (stacked under 768px).

---

## 6. Photography

- Real photos and real footage only, never illustrations or stock. Our own hardware, our own dashboard, us.
- **Grade: neutral-warm.** Slightly desaturated (about 94%), a touch warm (red up about 3%, blue down about 7%), no crush. It replaces the earlier cool, dark grade so photos sit with the amber instead of fighting it.
- Banners keep a the background gradient at the text edge so Text-colour text stays at AA or better.
- Privacy before everything: no UNBC-McMaster frames, faces or data; nobody outside the team without their say; blur IDs, labels, addresses, other people's QR codes and screens; strip EXIF and XMP; originals stay in `uploads/originals/`, which is never published.

---

## 7. Motion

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

- **Reduced motion:** everything shows at once. No opening, fade-ups, banner settle, image zoom, cross-fade, tilt or glancing; underlines appear without growing. The face is awake and static, with no tracking, blinks or glow animation.
- **Without JavaScript:** nothing is hidden, and a static lit face stands in for the hero grid.
- Only opacity and transforms animate, so nothing shifts the layout.
- **Allowed:** the above, the threshold slider, the media viewer, the cube's scroll rotation.
- **Not allowed:** parallax, bouncing, rotating or blurring in, letter-by-letter text, autoplaying video with sound, looping background motion, animated gradients, spinners, count-ups.

---

## 8. Voice

Write the way a student would explain the project to a friend.

- First person plural: "we". Short, normal sentences. Specific facts and numbers.
- Say what it is plainly: a research prototype built by students, not a medical device, not tested with patients.
- Describe Pulse as a contactless patient monitor: cameras and computer vision, nothing worn by the patient. It detects pain and falls today and alerts nurses on a dashboard in real time.
- Call the vitals work "contactless vital signs, starting with heart and breathing rate from video", and always mark it as in development, like thermal and other contactless sensors. The pattern: "Pulse detects pain and falls today. Contactless vital signs, starting with heart and breathing rate from video, are in development."
- Never list vital signs next to pain and falls as if they already work (not "detects pain, falls and vital signs").
- Approved talking points on why contactless: less invasive (nothing stuck to fragile skin, nothing to wear while sleeping, no wires to get tangled in); nothing to pull off (patients who are confused or restless, for example with dementia, often remove sensors); less work for nurses (no sensors to attach, charge, reattach or clean between patients); it watches the whole person (facial expression and body movement show signs of pain and falls that a single sensor wouldn't). Pair them with privacy where it fits: video is never stored, and the privacy view blurs the patient on the dashboard.
- Don't claim clinical outcomes, such as "reduces falls" or "improves recovery", until Pulse has been tested with patients.
- Don't say "video only" or "camera only": more contactless sensors are planned.
- "Nurse" in the main positioning; "carer" only for home use.
- No wordplay, aphorisms, setups and payoffs, "not X but Y" turns, rhetorical questions or lists of three for rhythm.
- Avoid: journey, unlock, seamless, empower, leverage, robust, cutting-edge, delve, game-changer, at its core, it's worth noting, under the hood.
- No em-dashes.
- Use ` · ` between parts of a label or metadata line. Use normal punctuation in sentences.

---

## 9. Accessibility

- Text at 4.5:1 or better everywhere; non-text boundaries at 3:1 where they carry meaning. The lowest text ratio on any page is 5.8:1 (Muted on Surface).
- Focus ring: 2px outline in the accent colour, 3px offset, with a gap in the background colour, so it shows on the background, the surface and photos.
- One `h1` per page, no skipped heading levels, every section labelled.
- No sideways scroll at 375px.

---

## 10. Dashboard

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

## 11. Don'ts

- Don't use purple. Don't recolour the Monash DeepNeuron mark.
- Don't add a second accent colour. Amber is the only one.
- Don't use alarm colours (red, orange, green status colours) outside the dashboard.
- Don't use Pixelify Sans for anything but the "Pulse" wordmark.
- Don't use monospace, or uppercase letter-spaced labels, anywhere.
- Don't put a pixel grid straight on the background (except the footer face); use the Surface plate.
- Don't style links as buttons. Only real form buttons get a box.
- Don't round frames or cards.
- Don't put white charts or screenshots straight on the background; frame them.
- Don't use illustrations, stock photos or AI-generated images.
- Don't add parallax or new kinds of motion. Entrances on scroll use `data-reveal` and its shared timing only.
- Don't add a light mode or a theme switch. The site is dark only.
- Don't call Pulse a medical device, imply it has been tested with patients, or overstate what runs live.
- Don't write em-dashes.

### Media gallery

- Every tile is just the image, 4:3, filled edge to edge (`object-fit: cover`) with no frame, border or background. Each item's focal point is `focus` in `_data/media.json`. The full uncropped image shows in the viewer.
- Under each tile: the caption in General Sans 15px body colour, up to two lines (cut at a whole word with an ellipsis if longer), then the meta line in 13px muted ("Video · 1:03 · Week 5", "Screenshot · simulated data · Week 10").
- Video tiles carry a small round play button, bottom left, 12px in.
- Screenshots of the dashboard (a dark UI) are used as they are, edge to edge, with no frame or shadow.
