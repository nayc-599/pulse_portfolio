// The small Pulse cube in the bottom right corner. What it says is in
// _data/companion.json; how it is drawn is in companion-cube.js; its box,
// bubble and buttons are styled in css/components.css (.companion).
//
// The rules it keeps:
// - It only ever sits on empty page. If text, a link, a button or a video is
//   in its corner it drops out of sight, and comes back when there is room.
// - It sits in a still circle; only the cube inside moves.
// - Its face is Happy most of the time. Other faces come with a moment (a
//   click, a hop, a spin, a line, a hover, sleep) and go back to Happy.
// - While anything about pain, alerts, falls, the threshold or the dashboard
//   is on screen it is still, silent and Calm.
// - It is hidden while a full-size viewer is open, and for the rest of the
//   visit once closed (the footer has a link to bring it back).
// - On phones it doesn't float: it sits on the top edge of the footer, on every
//   page, and only speaks when tapped. With reduced motion it never moves:
//   its face still changes.
// - Nothing about the visitor is read or stored: only which lines have been
//   said and whether it was closed, in this tab, until the tab closes.

import { drawCompanion } from './companion-cube.js';
import { clamp, lerp } from './pixel-grid.js';

const data = JSON.parse(document.getElementById('companion-lines').textContent);
const curly = (s) => s.replace(/'/g, '’');

const REST = { turn: -28, tilt: -14 };
const UNIT = 72 / 271.5;                        // CSS pixels per cube unit when the cube is 72px wide
const ARRIVE_MS = 2000;
const SPEAK_MS = 5000;
const SLEEP_MS = 120000;                        // idle this long: sleepy, then asleep
const SLEEPY_MS = 4000;
const GRAVITY = 1500;                           // px per second squared
const POP = () => (phone.matches ? 16 : 19);     // a click hop's height, in px
const VIEW = { w: 400, h: 470, foot: 340 };     // the canvas, in cube units
const QUIET = /\b(pain(ful)?|alert(s|ed|ing)?|alarm(s|ed)?|fall(s|en|ing)?|fell|threshold|dashboard)\b/i;

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 767px), (max-height: 500px) and (pointer: coarse)');
const wait = (ms, f) => setTimeout(f, ms);
const between = (a, b) => a + Math.random() * (b - a);

const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem('pulse-companion')) || {}; } catch { return store.memory; } },
  set(changes) {
    store.memory = { ...store.get(), ...changes };
    try { sessionStorage.setItem('pulse-companion', JSON.stringify(store.memory)); } catch { /* storage blocked: this page only */ }
  },
  memory: {},
};

// ------------------------------------------------------------------- markup
const el = (tag, cls, attrs = {}) => {
  const e = document.createElement(tag);
  e.className = cls;
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
};
const box = el('div', 'companion', { role: 'group', 'aria-label': 'Pulse, a small cube' });
const cube = el('button', 'companion__cube', { type: 'button', 'aria-label': 'Say hello to Pulse' });
const ring = el('span', 'companion__ring', { 'aria-hidden': 'true' });
const canvas = el('canvas', 'companion__canvas', { 'aria-hidden': 'true' });
const closeBtn = el('button', 'companion__close', { type: 'button', 'aria-label': 'Hide Pulse' });
closeBtn.textContent = '×';
const bubble = el('p', 'companion__bubble', { 'aria-hidden': 'true' });
const said = el('span', 'companion__said', { role: 'status' });   // read aloud: only lines from a click
const back = document.querySelector('[data-companion-back]');
bubble.hidden = true;
box.hidden = true;
cube.append(canvas);
box.append(ring, cube, closeBtn, bubble);
document.body.append(box, said);

// -------------------------------------------------------------------- state
let here = false;        // in its corner (or on its way in)
let arrived = false;     // the first arrival has happened, or was not needed
let closed = !!store.get().closed;
let asleep = data.page === '404';
let viewing = false;     // a full-size viewer is open
let lastActive = Date.now();
let clicks = store.get().clicks || 0;
let spoken = null;       // the line showing now: { auto }
let lift = 0;            // how far it sits above its usual place
let docked = false;      // sitting on the footer (phones)
let inView = true;       // only ever false while docked
const onScreen = new Set();
const quiet = () => onScreen.size > 0;
const free = () => here && inView && !closed && !viewing && !document.hidden;

// --------------------------------------------------------------- appearance
const pose = { turn: REST.turn, lean: 0, squash: 0, x: 0, hop: 0, blink: asleep ? 1 : 0, eyes: { x: 0, y: 0 } };
const speed = { turn: 0, lean: 0, squash: 0, x: 0, hop: 0 };
const goal = { turn: REST.turn, lean: 0, squash: 0, x: 0 };
const SPRING = { turn: [170, 15], lean: [190, 12], squash: [620, 24], x: [230, 17] };
let airborne = false, leaving = false, spin = null, blinkAt = null, then = null;

// The cube, and the circle it sits in. The box is the circle.
const size = () => (phone.matches ? 48 : 62);
const round = () => (phone.matches ? 68 : 88);
let drawn = '';
function draw() {
  if (document.hidden) return;                  // drawn again when the tab is back
  const unit = UNIT * size() / 72;
  const dpr = Math.min(4, devicePixelRatio || 1);
  const w = Math.round(VIEW.w * unit * dpr), h = Math.round(VIEW.h * unit * dpr);
  // The cube rises inside its canvas, so its shadow stays on the ground.
  // Below the ground (arriving and leaving) the whole canvas moves.
  const up = Math.max(0, pose.hop), down = Math.min(0, pose.hop);
  // The circle only moves when the whole companion does (to keep clear of the page).
  box.style.transform = 'translateY(' + (-lift).toFixed(2) + 'px)';
  canvas.style.transform = 'translate(' + pose.x.toFixed(2) + 'px,' + (-down).toFixed(2) + 'px)';
  const f = faceNow();
  const p = {
    turn: pose.turn, tilt: REST.tilt, lean: pose.lean, squash: pose.squash, lift: up / unit,
    face: f.face, mirror: f.mirror, eyes: f.face === 'happy' ? pose.eyes : { x: 0, y: 0 }, blink: f.face === 'happy' ? pose.blink : 0,
  };
  const key = w + JSON.stringify(p);
  if (key === drawn) return;
  drawn = key;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  drawCompanion(canvas, p, unit * dpr, VIEW.foot * unit * dpr);
}

// ------------------------------------------------------------------ faces
// One face at a time, for a moment, then back to Happy. Calm while the page
// is about pain, alerts, falls or the dashboard; sleepy, then asleep, when idle.
let mood = null;                                // { face, mirror }
let sleepyUntil = 0;
function faceNow() {
  if (quiet()) return { face: 'calm' };
  if (asleep) return { face: Date.now() < sleepyUntil ? 'sleepy' : 'asleep' };
  return mood || { face: 'happy' };
}
// A list of [face, ms] steps, shown in turn.
function show(steps, ms, mirror = false) {
  clearTimeout(show.timer);
  if (typeof steps === 'string') steps = [[steps, ms]];
  const next = (i) => {
    if (i >= steps.length) { mood = null; draw(); return; }
    mood = { face: steps[i][0], mirror };
    draw();
    show.timer = wait(steps[i][1], () => next(i + 1));
  };
  next(0);
}
const calmFace = () => { clearTimeout(show.timer); mood = null; };
const LINE_FACE = { "I'm a keychain too.": 'wink', 'Boop.': 'surprised', 'These are my people.': 'hearts' };

// The loop only runs while something is moving.
let raf = 0, last = 0;
function run() {
  if (raf || still) { if (still) draw(); return; }
  last = 0;
  raf = requestAnimationFrame(step);
}
function step(ts) {
  raf = 0;
  const dt = last ? Math.min(0.032, (ts - last) / 1000) : 1 / 60;
  last = ts;
  let moving = false;

  if (spin) {
    spin.t = Math.min(1, spin.t + dt / 1.5);
    const t = spin.t, e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    pose.turn = REST.turn - 360 * e;
    moving = true;
    if (t === 1) { spin = null; pose.turn = REST.turn; speed.turn = 0; show([['dizzy', 330], ['dizzy2', 330], ['dizzy', 330]]); hop(150); }
  }
  for (const k in SPRING) {
    if (k === 'turn' && spin) continue;
    const [stiff, damp] = SPRING[k];
    speed[k] += ((goal[k] - pose[k]) * stiff - speed[k] * damp) * dt;
    pose[k] += speed[k] * dt;
    if (Math.abs(goal[k] - pose[k]) < 0.002 && Math.abs(speed[k]) < 0.02) { pose[k] = goal[k]; speed[k] = 0; } else moving = true;
  }
  if (airborne) {
    moving = true;
    speed.hop -= GRAVITY * dt;
    pose.hop += speed.hop * dt;
    if (leaving) {
      if (pose.hop < -round() * 1.9) { airborne = leaving = false; box.hidden = true; }
    } else if (pose.hop <= 0 && speed.hop < 0) {
      // Landing: the harder it lands, the more it squashes.
      airborne = false;
      speed.squash += clamp(-speed.hop / 80, 1, 3.4);
      speed.hop = pose.hop = 0;
      if (then) { const f = then; then = null; f(); }
    }
  }
  if (blinkAt) {
    const t = (ts - blinkAt) / 230;
    pose.blink = t >= 1 ? 0 : Math.sin(t * Math.PI);
    if (t >= 1) blinkAt = null;
    moving = true;
  }
  draw();
  if (moving && !document.hidden) raf = requestAnimationFrame(step); else last = 0;
}

// ------------------------------------------------------------------- moves
function hop(v) {
  if (still || airborne) return;
  if (!mood && !quiet() && !asleep) show('joyful', 2 * v / GRAVITY * 1000 + 300);
  airborne = true;
  speed.hop = v;
  speed.squash -= 1.2;                          // stretches a little as it jumps
  run();
}
const blink = () => { if (!still) { blinkAt = performance.now(); run(); } };
function look(x, y, ms = 900) {
  if (still) return;
  pose.eyes = { x, y };
  goal.turn = REST.turn + x * 7;
  run();
  clearTimeout(look.timer);
  look.timer = wait(ms, () => { pose.eyes = { x: 0, y: 0 }; goal.turn = REST.turn; run(); });
}
function settle() {                             // back to rest, with nothing pending
  clearTimeout(look.timer);
  clearTimeout(settle.timer);
  pose.eyes = { x: 0, y: 0 };
  Object.assign(goal, { turn: REST.turn, lean: 0, x: 0 });
  run();
}
const later = (ms, changes) => { settle.timer = wait(ms, () => { Object.assign(goal, changes); run(); }); };

// What it does when nothing is happening, and the face each one shows. Never
// the same face twice in a row; Happy is still on screen most of the time.
// `moves` (it moves the cube) and `phone` (fine when sitting on the footer).
const IDLE = [
  { face: 'happy', moves: true, phone: true, go: blink },
  { face: 'happy', moves: true, go: () => look(Math.random() < 0.6 ? -1 : 1, Math.random() < 0.3 ? -1 : 0, between(700, 1300)) },
  { face: 'happy', moves: true, go: () => { goal.lean = Math.random() < 0.5 ? -7 : 7; run(); later(850, { lean: 0 }); } },
  { face: 'joyful', moves: true, phone: true, go: () => hop(between(150, 190)) },
  { face: 'joyful', moves: true, go: () => { const d = Math.random() < 0.5 ? -5 : 4; goal.x = d; hop(90); later(900, { x: 0 }); wait(900, () => free() && !quiet() && hop(90)); } },
  { face: 'joyful', phone: true, go: () => show('joyful', 900) },
  { face: 'wink', phone: true, go: () => show('wink', 700) },
  { face: 'curious', phone: true, go: () => show('curious', 1300, Math.random() < 0.5) },
];
let idleTimer = 0, lastIdle = null;
function idle() {
  clearTimeout(idleTimer);
  if (document.hidden || closed) return;
  idleTimer = wait(between(6000, 12000), () => {
    if (free() && !quiet() && !asleep && !spoken && !spin && !airborne && !mood) {
      // With reduced motion: only the faces change. A hop shows Joyful anyway,
      // so the joyful face on its own is only for then.
      const moves = IDLE.filter((m) => m.face !== lastIdle && (still ? !m.moves : m.moves || m.face !== 'joyful') && (!docked || m.phone));
      const m = moves[Math.floor(Math.random() * moves.length)];
      if (m) { lastIdle = m.face; m.go(); }
    }
    idle();
  });
}

function wake() {
  lastActive = Date.now();
  if (asleep && data.page === '404' && !store.get()['said-404'] && !wake.ready) return;   // the 404 page opens its eyes in its own time
  if (asleep) { asleep = false; sleepyUntil = 0; if (here && !quiet()) show('surprised', 900); else draw(); }
}
for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(type, wake, { passive: true });
setInterval(() => {
  if (document.hidden || asleep || Date.now() - lastActive < SLEEP_MS) return;
  asleep = true;
  sleepyUntil = Date.now() + SLEEPY_MS;
  calmFace();
  settle();
  draw();
  wait(SLEEPY_MS + 50, draw);
}, 1000);

// ---------------------------------------------------------- finding room
// Everything it must not cover, in page coordinates.
let solid = [];
const NOT_PAGE = 'body > header, .companion, .companion__said, .lightbox, script, style, noscript';
const CONTROLS = 'a, button, input, select, textarea, summary, video, [tabindex], .device-cube, .hero__grid, .dhero__face-static';
function survey() {
  const top = scrollY, rects = [];
  // Anything still waiting to fade up will rise into place: leave room for it.
  const rises = (e) => (e.closest('[data-reveal]:not(.is-shown), .is-revealing') ? 24 : 0);
  const add = (r, e, cost) => { if (r.width > 2 && r.height > 2) rects.push({ l: r.left, r: r.right, t: r.top + top - rises(e), b: r.bottom + top, cost }); };
  const shown = (e) => !e.closest(NOT_PAGE) && (!e.checkVisibility || e.checkVisibility());
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const n = walk.currentNode;
    if (!n.data.trim() || !shown(n.parentElement)) continue;
    range.selectNodeContents(n);
    const inLink = !!n.parentElement.closest('a');
    for (const r of range.getClientRects()) add(r, n.parentElement, inLink ? 50 : 1);
  }
  for (const e of document.querySelectorAll(CONTROLS)) if (shown(e)) add(e.getBoundingClientRect(), e, 50);
  solid = rects;
}
// How much of a box (in screen coordinates) is already taken. Links and
// buttons count for far more than text.
function taken(l, t, w, h, pad) {
  let sum = 0;
  const y = t + scrollY;
  for (const r of solid) {
    const x = Math.min(l + w + pad, r.r) - Math.max(l - pad, r.l), v = Math.min(y + h + pad, r.b) - Math.max(y - pad, r.t);
    if (x > 0 && v > 0) sum += x * v * r.cost;
  }
  return sum;
}
const GAP = () => (phone.matches ? 8 : 16);     // from the edges of the window
const header = document.querySelector('body > header');
const footer = document.querySelector('body > footer');
const ceiling = () => (header ? header.getBoundingClientRect().bottom : 0) + 8;
const width = () => document.documentElement.clientWidth;
// Where the cube's box would be if it sat `up` pixels above its usual place.
const DIP = 7;                                  // on phones the circle dips this far over the footer's top line
const spot = (up) => {
  const s = round();
  if (docked) { const d = dock.getBoundingClientRect(); return [d.right - s, d.top - s + DIP, s, s]; }
  return [width() - GAP() - s, innerHeight - GAP() - s - up, s, s];
};
const over = () => Math.max(0, footer ? innerHeight - footer.getBoundingClientRect().top : 0);   // clear of the footer
const fits = (up) => spot(up)[1] > ceiling() && !taken(...spot(up), 5);

// Moves to the nearest clear place in its corner, or out of sight.
function place(settled) {
  if (closed || !arrived) return;
  if (docked) {
    if (!here) { here = true; lift = 0; airborne = leaving = false; pose.hop = speed.hop = 0; box.hidden = false; draw(); }
    return;
  }
  const base = over();
  let up = null;
  if (here && lift >= base && (lift === base || settled === false) && fits(lift)) up = lift;
  else if (fits(base)) up = base;
  else if (settled) for (let d = 8; d <= 96 && up === null; d += 8) if (fits(base + d)) up = base + d;
  if (viewing) up = null;
  if (up === null) return here ? leave() : undefined;
  if (here) { if (up !== lift) { lift = up; draw(); } }
  else if (settled) enter(up);
}
function enter(up) {
  here = true;
  lift = up;
  leaving = false;
  box.hidden = false;
  // Too busy a moment for a hop, or too high up to come from the bottom edge.
  if (still || quiet() || up > 0 || enter.instant) {
    airborne = false;
    pose.hop = speed.hop = 0;
    enter.instant = false;
    draw();
    if (!still) box.animate([{ opacity: 0 }, { opacity: 1 }], 160);
    greet();
    return;
  }
  const depth = round() * 1.5;
  if (!still) ring.animate([{ opacity: 0 }, { opacity: 1 }], 300);
  pose.hop = -depth;
  airborne = true;
  speed.hop = Math.sqrt(2 * GRAVITY * (depth + 22));
  then = greet;
  draw();
  run();
}
function leave() {
  hush();
  here = false;
  spin = null;
  then = null;
  settle();
  if (still || docked || quiet() || lift > 0 || viewing || closed || document.hidden) { airborne = leaving = false; box.hidden = true; return; }
  leaving = airborne = true;
  speed.hop = -420;
  ring.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = (e) => e.target.cancel();
  run();
}

// ----------------------------------------------------------------- talking
// The bubble goes on one line beside or above the cube, or wrapped above it:
// the first that covers nothing. A line somebody clicked for always shows, in
// the place that covers least.
function showBubble(text, must) {
  bubble.style.left = bubble.style.top = '0';
  bubble.textContent = text;
  bubble.hidden = false;
  bubble.style.visibility = 'hidden';
  const [x, y, s] = spot(lift), room = width() - 2 * GAP();
  const options = [];
  if (docked) {
    // Beside the cube, always fully on screen, at the height that is clearest.
    bubble.style.maxWidth = (x - 12 - 16) + 'px';
    bubble.style.width = 'max-content';
    const w = Math.ceil(bubble.offsetWidth), h = bubble.offsetHeight;
    for (const d of [0, 8, 16, 24, 32, -8, -16, -24]) {
      const t = clamp(y + s * 0.42 - h / 2 + d, ceiling(), innerHeight - 8 - h);
      options.push({ l: x - 12 - w, t, w, h, wrap: w + 1 });
    }
  } else for (const wrap of [null, 176, 132]) {
    bubble.style.width = wrap ? wrap + 'px' : 'max-content';
    bubble.style.maxWidth = room + 'px';
    const w = Math.ceil(bubble.offsetWidth), h = bubble.offsetHeight;
    if (!wrap && x - 12 - w > 8) options.push({ l: x - 12 - w, t: y + s * 0.38 - h / 2, w, h, wrap });
    options.push({ l: Math.max(GAP(), Math.min(x + s / 2 - w / 2, width() - GAP() - w)), t: y - 28 - h, w, h, wrap });
    if (wrap && x - 12 - w > 8) options.push({ l: x - 12 - w, t: y + s * 0.38 - h / 2, w, h, wrap });
  }
  let best = null;
  for (const o of options) {
    if (o.t < ceiling()) continue;
    o.cost = taken(o.l, o.t, o.w, o.h, 4);
    if (!best || o.cost < best.cost) best = o;
    if (!o.cost) break;
  }
  if (!best || (best.cost && !must)) { bubble.hidden = true; return null; }
  bubble.style.width = best.wrap ? best.wrap + 'px' : 'max-content';
  // Placed from the box's own corner, so it moves with the cube.
  bubble.style.left = (best.l - x) + 'px';
  bubble.style.top = (best.t - y) + 'px';
  bubble.style.visibility = '';
  return best;
}
function say(text, auto) {
  if (!free() || quiet()) return false;
  const at = showBubble(curly(text), !auto);
  if (!at) return false;
  spoken = { auto, at, y: scrollY };
  box.classList.add('is-talking');
  if (!auto) { said.textContent = ''; wait(50, () => { said.textContent = curly(text); }); }
  clearTimeout(say.timer);
  say.timer = wait(SPEAK_MS, hush);
  return true;
}
function hush() {
  clearTimeout(say.timer);
  spoken = null;
  bubble.hidden = true;
  box.classList.remove('is-talking');
}
// A clicked line also goes as soon as the visitor scrolls or clicks elsewhere.
addEventListener('pointerdown', (e) => { if (spoken && !spoken.auto && !box.contains(e.target)) hush(); }, { passive: true });
const greeted = () => !!store.get()['said-' + data.page];
// The page's own line, once a visit: by itself on larger screens.
function greet() {
  if (greeted() || phone.matches || greet.waiting) return;
  if (data.page === '404' && asleep) return;
  greet.waiting = true;
  wait(500, () => {
    greet.waiting = false;
    if (!greeted() && data.line && say(data.line, true)) { store.set({ ['said-' + data.page]: true }); if (LINE_FACE[data.line]) show(LINE_FACE[data.line], 1600); hop(150); }
  });
}

cube.addEventListener('click', () => {
  if (quiet() || !free()) return;
  wake.ready = true;
  wake();
  clicks += 1;
  const lines = data.clicks;
  let text = data.line;
  if (greeted() || !text) {
    const next = (store.get().next || 0) % lines.length;
    text = lines[next];
    store.set({ next: next + 1 });
  } else store.set({ ['said-' + data.page]: true });
  store.set({ clicks });
  say(text, false);
  show(LINE_FACE[text] || 'grin', 1600);
  if (still) return;
  // A hop that lifts the top of the cube about 8px above the circle.
  const v = Math.sqrt(2 * GRAVITY * POP());
  if (clicks % 4 === 0 && !spin) { settle(); spin = { t: 0 }; hop(v); } else hop(v);
});
cube.addEventListener('pointerenter', (e) => {
  if (e.pointerType !== 'mouse' || quiet() || !free() || spin) return;
  if (asleep || (mood && mood.face !== 'curious')) return;
  const r = cube.getBoundingClientRect(), left = e.clientX < r.left + r.width / 2;
  show('curious', 1100, left);
  goal.turn = REST.turn + (left ? -7 : 7);
  run();
  clearTimeout(look.timer);
  look.timer = wait(1100, () => { goal.turn = REST.turn; run(); });
});
box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && spoken) hush(); });

closeBtn.addEventListener('click', (e) => {
  closed = true;
  store.set({ closed: true });
  said.textContent = '';
  leave();
  back.hidden = false;
  if (e.detail === 0) back.focus({ preventScroll: true });   // closed by keyboard: focus goes to the way back
});
back.addEventListener('click', (e) => {
  closed = false;
  arrived = true;
  store.set({ closed: false });
  back.hidden = true;
  survey();
  place(true);
  idle();
  if (e.detail === 0 && here) cube.focus({ preventScroll: true });
});

// ------------------------------------------------- what is on the screen
// Quiet: sections marked data-companion-quiet in the page, pictures and
// videos of the dashboard or an alarm, and any part of a journal post that
// mentions these things. Banners, the Home hero and photos of the team don't count.
if ('IntersectionObserver' in window) {
  const about = [...document.querySelectorAll('main :is(img, video), article > header h1, .article-body :is(h2, h3, h4, p, li, td, figcaption)')]
    .filter((e) => !e.closest('.page-hero') && !/\bteam\b.* (talking|in conversation)/i.test(e.alt || '') && QUIET.test(e.textContent + ' ' + (e.alt || '') + ' ' + (e.getAttribute('aria-label') || '')));
  for (const e of document.querySelectorAll('[data-companion-quiet]')) about.push(e);
  const io = new IntersectionObserver((entries) => {
    const before = quiet();
    for (const e of entries) e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target);
    if (quiet() === before) return;
    cube.setAttribute('aria-disabled', String(quiet()));
    if (quiet()) { hush(); settle(); calmFace(); } else if (here) greet();
    draw();
  }, { rootMargin: '-64px 0px -8px 0px' });
  about.forEach((e) => io.observe(e));
}

let scrollTimer = 0, scrollFrame = 0;
const settled = () => { survey(); place(true); if (here) greet(); };
addEventListener('scroll', () => {
  if (spoken && !spoken.auto && Math.abs(scrollY - spoken.y) > 3) hush();
  if (docked) return;
  clearTimeout(scrollTimer);
  scrollTimer = wait(160, settled);
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    place(false);
    if (spoken && here && taken(spoken.at.l, spoken.at.t, spoken.at.w, spoken.at.h, 2) > spoken.at.cost) hush();
  });
}, { passive: true });
const changed = () => { clearTimeout(scrollTimer); scrollTimer = wait(120, () => { drawn = ''; hush(); settled(); draw(); }); };
addEventListener('resize', changed);
if ('ResizeObserver' in window) {
  let h = 0;
  new ResizeObserver(() => { const now = document.body.scrollHeight; if (h && now !== h) changed(); h = now; }).observe(document.body);
}
new MutationObserver(() => {
  const open = !!document.querySelector('.lightbox:not([hidden])');
  if (open === viewing) return;
  viewing = open;
  if (viewing) place(false); else settled();
}).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(raf); raf = 0; clearTimeout(idleTimer); clearTimeout(settle.timer); } else { lastActive = Date.now(); drawn = ''; draw(); settle(); idle(); }
});
// Coming back with the browser's Back button: closed or not may have changed.
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  const now = !!store.get().closed;
  if (now !== closed) { closed = now; back.hidden = !closed; if (closed) leave(); else settled(); }
});

// ------------------------------------------------------------------ phones
// The companion moves between its corner and the footer's top edge when the
// window crosses the phone size.
const dock = el('div', 'companion-dock');
let dockSeen = !('IntersectionObserver' in window);
footer.before(dock);
function mount() {
  docked = phone.matches;
  hush();
  settle();
  box.hidden = true;
  here = false;
  lift = 0;
  inView = !docked || dockSeen;
  (docked ? dock : document.body).append(box);
  if (arrived) settled();
}
if ('IntersectionObserver' in window) {
  new IntersectionObserver((entries) => {
    dockSeen = entries[entries.length - 1].isIntersecting;
    if (!docked) return;
    inView = dockSeen;
    if (!inView) hush();
    else if (data.page === '404' && asleep) openEyes(1400);
  }, { rootMargin: '0px 0px 20px 0px' }).observe(dock);
}
function openEyes(ms) {
  if (openEyes.waiting) return;
  openEyes.waiting = true;
  wait(ms, () => { wake.ready = true; wake(); wait(700, greet); });
}

// ------------------------------------------------------------------- start
function start() {
  mount();
  phone.addEventListener('change', mount);
  const first = !store.get().met && !docked;
  const begin = () => {
    arrived = true;
    enter.instant = !first;
    store.set({ met: true });
    survey();
    place(true);
    if (data.page === '404' && asleep && !docked) openEyes(first ? 1600 : 1400);
    if (data.page === '404' && asleep && docked && inView) openEyes(1400);
    idle();
  };
  if (closed) { back.hidden = false; arrived = true; return; }
  if (first) wait(ARRIVE_MS, begin); else (document.fonts && document.fonts.ready ? document.fonts.ready.then(begin) : begin());
}
if (document.readyState === 'complete') start(); else addEventListener('load', start);
