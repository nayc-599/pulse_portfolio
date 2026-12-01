// Home page hero: wake-on-input, blink, idle, and mouse-tracking face.
// Builds on the shared pixel-grid primitives rather than re-implementing them.
//
// The opening plays on the first home visit of a browser session (about 2s,
// once): the face goes from dim to fully lit, a faint ECG line draws from
// the face towards the headline with one beat near its start, then the line
// fades while the hero text fades up. On phones (face above the text) there
// is no line: the face lights and the text fades in. Later visits in the
// same session show the text at once and the face rests asleep until the
// first input, as before. Reduced motion: face lit and text shown at once.
// Without JavaScript the copy is never hidden and index.html shows a static
// lit face.
//
// Device layout: the face sits left of the text (stacked under 768px), so
// the grid is sized by viewport width (13 / 9 / 7px cells) rather than by
// the hero's height.

import { makeGrid, paint, face, clamp, lerp, glancesOnOwn, makeGlance } from './pixel-grid.js';

// Debug override: ?intro=1 always plays the opening, ignoring the session
// flag and reduced motion. Harmless, so it stays in.
let FORCE_INTRO = false;
try { FORCE_INTRO = new URLSearchParams(window.location.search).get('intro') === '1'; } catch { /* old browser */ }

const PLAYED_KEY = 'pulse-hero-played';
function openingWanted() {
  let played = false;
  try { played = sessionStorage.getItem(PLAYED_KEY) === '1'; } catch { /* storage blocked: play */ }
  try { sessionStorage.setItem(PLAYED_KEY, '1'); } catch { /* fine */ }
  return FORCE_INTRO || !played;
}

// hero.js used to step by a fixed 1/60 per frame, which slows on low-fps
// devices. It now steps by real elapsed time; this rescales a per-frame
// lerp fraction to match, so at a steady 60fps nothing changes.
const follow = (k, dt) => 1 - Math.pow(1 - k, dt * 60);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// As the page scrolls past the hero, the face tips back and drifts up a
// little: at most TILT_DEG and DRIFT_PX once the hero has scrolled away,
// eased (never snapped) towards the scroll position.
const TILT_DEG = 7;
const DRIFT_PX = 18;

// Opening timings come from tokens.css (--opening-*, --reveal-*).
const css = getComputedStyle(document.documentElement);
const ms = (name, fallback) => parseFloat(css.getPropertyValue(name)) || fallback;
const LIGHT_MS = ms('--opening-light', 350);
const LINE_MS = ms('--opening-line', 1200);
const FADE_MS = ms('--opening-fade', 600);
const TEXT_MS = ms('--reveal-dur', 500);
const SHIFT_PX = ms('--reveal-shift', 16);
const DIM = 0.3;                         // the face's brightness before it lights (its asleep level)

// One heartbeat on the ECG line, as (along, height) pairs: along in 0..1 of
// the beat's width, height in units of the spike (negative is up): a small
// P wave, the QRS spike and a T wave, flat either side.
const BEAT = [[0, 0], [0.08, -0.12], [0.16, 0], [0.3, 0], [0.36, 0.15], [0.44, -1], [0.52, 0.45], [0.58, 0], [0.72, 0], [0.82, -0.2], [0.92, 0], [1, 0]];

const root = document.querySelector('.hero');
if (root) {
  const gridEl = root.querySelector('.hero__grid');
  const copyEl = root.querySelector('.hero__copy');
  const titleEl = root.querySelector('.dhero__title');
  const glowEl = root.querySelector('.hero__glow');
  const cueEl = root.querySelector('.hero__cue');
  const faceEl = root.querySelector('.dhero__face');

  const rm = !FORCE_INTRO && !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const grid = makeGrid(gridEl, 24, true);

  const state = {
    blink: 1, blinkAt: 0, blinking: 0,
    bright: 0.30, brightT: 0.30,
    mouse: { cx: 0, cy: 0 },
    eye: { x: 0, y: 0, tx: 0, ty: 0 },
    awake: false,
    lastInput: Date.now(),
    time: 0,
    lastTs: 0,
    heroCell: null,
    glowSize: 460,
    tilt: 0, tiltShown: 0,
  };
  // Touch screens: no pointer to follow, so the eyes glance around slowly.
  const glance = !rm && glancesOnOwn() ? makeGlance() : null;

  // The opening's clock and state, or null once it is over (or not wanted).
  // textAt is when the copy fades up: after the line on desktop, straight
  // after the face lights on phones.
  let opening = !rm && grid && openingWanted() ? { t0: null, line: null, lineTried: false, textAt: Infinity, shown: false } : null;

  function fitHero() {
    if (!grid || !gridEl) return;
    const hdr = document.querySelector('header');
    const hh = hdr ? Math.round(hdr.getBoundingClientRect().height) : 0;
    const avail = Math.max(360, window.innerHeight - hh);
    root.style.minHeight = avail + 'px';
    root.style.paddingTop = (avail < 620 ? 30 : 48) + 'px';
    root.style.paddingBottom = (avail < 620 ? 96 : 132) + 'px';

    const vw = window.innerWidth;
    const cell = vw < 768 ? 7 : vw < 1024 ? 9 : 13;
    if (cueEl) {
      const rule = cueEl.lastElementChild;
      if (rule) rule.style.height = (avail < 620 ? 28 : 46) + 'px';
      cueEl.style.bottom = (avail < 620 ? 26 : 36) + 'px';
    }
    if (state.heroCell !== cell) {
      state.heroCell = cell;
      gridEl.style.gridTemplateColumns = 'repeat(24, ' + cell + 'px)';
      gridEl.style.gridAutoRows = cell + 'px';
      if (glowEl) {
        const sz = Math.round(460 * (cell / 11));
        state.glowSize = sz;
        glowEl.style.width = sz + 'px';
        glowEl.style.height = sz + 'px';
      }
    }
  }

  // The glow sits on the grid's centre, not at a fixed share of the section
  // (the copy below the grid pushes it above the section's middle).
  // Positioned by transform alone (left/top pinned at 0), so moving it
  // every frame never triggers layout. The rects are passed in, measured
  // before any style writes.
  function placeGlow(gridRect, rootRect) {
    if (!glowEl) return;
    const half = state.glowSize / 2;
    const gx = gridRect.left - rootRect.left + gridRect.width / 2;
    const gy = gridRect.top - rootRect.top + gridRect.height / 2;
    glowEl.style.transform = 'translate(' + (gx - half).toFixed(1) + 'px,' + (gy - half).toFixed(1) + 'px)';
  }

  // The ECG line: from just right of the face to just short of the
  // headline, at the headline's height (kept within the face's middle
  // band), drawn left to right. Only where the gap is wide enough to read
  // as a line (desktop: about 70px); tablets and phones skip it.
  function drawLine() {
    if (window.innerWidth < 768 || !titleEl || !grid) return null;
    const r = root.getBoundingClientRect();
    const g = gridEl.getBoundingClientRect();
    const t = titleEl.getBoundingClientRect();
    const x0 = g.right - r.left + 10;
    const x1 = t.left - r.left - 14;
    const w = x1 - x0;
    if (w < 56) return null;
    // The copy is still shifted down by the reveal offset; measure without it.
    const titleMid = t.top + t.height / 2 - SHIFT_PX;
    const y = clamp(titleMid, g.top + g.height * 0.2, g.bottom - g.height * 0.2) - r.top;
    const amp = Math.min(12, g.height * 0.04);   // the spike's height, in proportion to a short line
    const bw = Math.min(30, w * 0.4);       // the beat's width
    const bx = w * 0.12;                    // near the start of the line
    let d = 'M0 ' + amp + ' L' + bx.toFixed(1) + ' ' + amp;
    for (const [a, h] of BEAT) d += ' L' + (bx + a * bw).toFixed(1) + ' ' + (amp + h * amp).toFixed(1);
    d += ' L' + w.toFixed(1) + ' ' + amp;

    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hero__ecg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', w.toFixed(1));
    svg.setAttribute('height', (2 * amp).toFixed(1));
    svg.style.left = x0.toFixed(1) + 'px';
    svg.style.top = (y - amp).toFixed(1) + 'px';
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    root.appendChild(svg);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len.toFixed(1);
    path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: LINE_MS, easing: 'linear', fill: 'both' });
    return svg;
  }

  function fadeLine(svg) {
    if (!svg) return;
    const a = svg.animate([{ opacity: getComputedStyle(svg).opacity }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => svg.remove();
  }

  // The copy fades up (its transition is in device.css).
  function showText() {
    if (!opening || opening.shown) return;
    opening.shown = true;
    document.documentElement.classList.remove('hero-opening');
    fadeLine(opening.line);
  }

  // Straight to the end: face lit, line gone, text shown.
  function finishOpening() {
    if (!opening) return;
    if (opening.line) opening.line.remove();
    opening.line = null;
    showText();
    opening = null;
  }

  function wake() {
    if (state.awake) return;
    state.awake = true;
    state.brightT = 1;
  }

  function frame(ts) {
    const now = Date.now();
    const dt = state.lastTs ? clamp((ts - state.lastTs) / 1000, 0, 0.1) : 1 / 60;   // capped so a background tab doesn't jump
    state.lastTs = ts;
    state.time += dt;
    const idle = state.awake && (now - state.lastInput > 30000);

    if (now > state.blinkAt) { state.blinking = 1; state.blinkAt = now + 4000 + Math.random() * 4000; }
    if (state.blinking > 0) { state.blinking -= dt * 60 / 14; if (state.blinking < 0) state.blinking = 0; }

    const closed = idle || !state.awake;
    const target = closed ? 1 : Math.sin(clamp(state.blinking, 0, 1) * Math.PI);
    state.blink = lerp(state.blink, target, follow(closed ? 0.05 : 0.35, dt));

    // Measured before this frame writes any styles.
    let rect = null, rootRect = null;
    if (grid && grid.el) {
      rect = grid.el.getBoundingClientRect();
      rootRect = root.getBoundingClientRect();
      const dx = (state.mouse.cx - (rect.left + rect.width / 2)) / (window.innerWidth / 2);
      const dy = (state.mouse.cy - (rect.top + rect.height / 2)) / (window.innerHeight / 2);
      state.eye.tx = clamp(dx * 2.2, -2, 2);
      state.eye.ty = clamp(dy * 1.6, -1.5, 1.5);
    }
    if (glance) {
      const at = glance(now);
      state.eye.tx = at.x * 2;
      state.eye.ty = at.y * 1.5;
    }
    // How far the hero has scrolled away, 0..1 (read with the rects above,
    // before this frame writes any styles).
    const away = clamp(window.scrollY / Math.max(1, root.offsetHeight), 0, 1);
    const eyeK = glance ? 0.06 : 0.35;               // a glance is slower than following the pointer
    state.eye.x = lerp(state.eye.x, state.eye.tx, follow(eyeK, dt));
    state.eye.y = lerp(state.eye.y, state.eye.ty, follow(eyeK, dt));

    const breath = 0.5 + 0.5 * Math.sin(state.time * 2 * Math.PI / 10);
    state.brightT = !state.awake ? 0.30 : idle ? 0.34 : 0.86 + 0.14 * breath;
    state.bright = lerp(state.bright, state.brightT, follow(0.05, dt));

    let glowOp = state.awake ? (idle ? 0.32 : 0.55 + breath * 0.45) : 0.22;
    let cueOp = state.awake ? 0.45 + breath * 0.4 : 0.25;

    if (opening) {
      if (opening.t0 === null) opening.t0 = ts;
      const t = ts - opening.t0;
      // 1. The face lights, dim to its resting brightness.
      const lit = easeInOut(clamp(t / LIGHT_MS, 0, 1));
      state.bright = lerp(DIM, state.brightT, lit);
      glowOp *= lit;
      // 2. Then the line draws (desktop), or straight on to the text (phones).
      if (t >= LIGHT_MS && !opening.lineTried) {
        opening.lineTried = true;
        opening.line = drawLine();
        opening.textAt = LIGHT_MS + (opening.line ? LINE_MS : 0);
      }
      // 3. The line fades as the text fades up; the cue comes in with it.
      if (t >= opening.textAt) showText();
      cueOp *= opening.shown ? clamp((t - opening.textAt) / TEXT_MS, 0, 1) : 0;
      if (opening.shown && t >= opening.textAt + Math.max(FADE_MS, TEXT_MS)) opening = null;
    }

    face(grid, { dx: state.eye.x, dy: state.eye.y, blink: state.blink, flat: 0 });
    paint(grid, grid.buf, state.bright);

    // Scroll tilt, on the face's column.
    state.tilt = lerp(state.tilt, away, follow(0.12, dt));
    if (faceEl && Math.abs(state.tilt - state.tiltShown) > 0.0005) {
      state.tiltShown = state.tilt;
      faceEl.style.transform = state.tilt < 0.001 ? ''
        : 'perspective(900px) translateY(' + (-DRIFT_PX * state.tilt).toFixed(2) + 'px) rotateX(' + (TILT_DEG * state.tilt).toFixed(2) + 'deg)';
    }

    if (rect) placeGlow(rect, rootRect);
    if (glowEl) glowEl.style.opacity = glowOp.toFixed(3);
    if (cueEl) cueEl.style.opacity = cueOp.toFixed(3);
  }

  fitHero();
  window.addEventListener('resize', fitHero);
  if (glowEl) {
    // The glow is placed by transform from here on (see placeGlow).
    glowEl.style.left = '0px';
    glowEl.style.top = '0px';
    glowEl.style.willChange = 'transform, opacity';
  }

  if (rm || !grid) {
    state.awake = true; state.bright = 1; state.blink = 0;
    if (grid) {
      face(grid, { dx: 0, dy: 0, blink: 0, flat: 0 });
      paint(grid, grid.buf, 1);
    }
    if (glowEl) glowEl.style.opacity = '0.6';
    if (cueEl) cueEl.style.opacity = '0.7';
    // No frame loop here, so place the glow now and again whenever the
    // layout can shift: on resize, and once web fonts have set the copy.
    const placeStatic = () => { if (gridEl) placeGlow(gridEl.getBoundingClientRect(), root.getBoundingClientRect()); };
    placeStatic();
    window.addEventListener('resize', placeStatic);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeStatic);
  } else {
    const onAny = () => { state.lastInput = Date.now(); wake(); };
    const onMove = (e) => { state.lastInput = Date.now(); wake(); state.mouse.cx = e.clientX; state.mouse.cy = e.clientY; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onAny, { passive: true });
    window.addEventListener('keydown', onAny);

    // Back/forward from the bfcache resumes this page exactly as it was
    // left, possibly mid-opening, without re-running this script: show the
    // end state. A resize while the line is up would strand it, so that
    // ends the opening too. (Not otherwise: phones fire resize as the
    // address bar moves.)
    window.addEventListener('pageshow', (e) => { if (e.persisted) finishOpening(); });
    window.addEventListener('resize', () => { if (opening && opening.line) finishOpening(); });

    if (opening) {
      // The opening's face is awake from the start, eyes open; no blink
      // until it is over.
      state.awake = true;
      state.blink = 0;
      state.bright = DIM;
      state.blinkAt = Date.now() + LIGHT_MS + LINE_MS + FADE_MS + 4000 + Math.random() * 4000;
    } else {
      setTimeout(wake, 4500);
    }

    // One frame now, so the first paint is the face rather than an empty grid.
    const loop = (ts) => { frame(ts); requestAnimationFrame(loop); };
    frame(performance.now());
    requestAnimationFrame(loop);
  }

  // The head script hides the copy for the opening; with no opening to run
  // (a later visit, reduced motion), show it now.
  if (!opening) document.documentElement.classList.remove('hero-opening');
} else {
  document.documentElement.classList.remove('hero-opening');
}
