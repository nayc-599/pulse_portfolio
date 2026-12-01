// Home page hero: wake-on-input, blink, idle, and mouse-tracking face.
// Builds on the shared pixel-grid primitives rather than re-implementing them.
//
// The opening plays on the first home visit of a browser session (about
// 2.3s, once). The hero starts empty; a faint ECG line draws across its full
// width at the cube's height, with one beat at the cube; the cube fades in
// as the beat is drawn; the line fades out at the right edge and the hero
// text fades up. Phones run the same, with a quicker line. Later visits in
// the same session show everything at once and the face rests asleep until
// the first input, as before. Reduced motion: cube and text at once.
// Without JavaScript nothing is hidden and index.html shows a static lit
// face.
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
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
// The time (0..1) at which easeInOut reaches f, so the cube can start
// exactly when the line's pen reaches the beat.
function easeInOutAt(f) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (easeInOut(m) < f) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// As the page scrolls past the hero, the face tips back and drifts up a
// little: at most TILT_DEG and DRIFT_PX once the hero has scrolled away,
// eased (never snapped) towards the scroll position.
const TILT_DEG = 7;
const DRIFT_PX = 18;

// Opening timings come from tokens.css (--opening-*, --reveal-*).
const css = getComputedStyle(document.documentElement);
const ms = (name, fallback) => parseFloat(css.getPropertyValue(name)) || fallback;
const LINE_MS = ms('--opening-line', 1600);
const LINE_SM_MS = ms('--opening-line-sm', 1200);
const CUBE_MS = ms('--opening-cube', 450);
const CUBE_SCALE = parseFloat(css.getPropertyValue('--opening-cube-scale')) || 0.94;
const FADE_MS = ms('--opening-fade', 600);
const TEXT_GAP_MS = ms('--opening-text-gap', 200);
const TEXT_MS = ms('--reveal-dur', 500);

// One heartbeat on the ECG line, as (along, height) pairs: along in 0..1 of
// the beat's width, height in units of the spike (negative is up): a small
// P wave, the QRS spike (at 0.44, which sits on the cube's centre) and a T
// wave, flat either side.
const BEAT = [[0, 0], [0.08, -0.12], [0.16, 0], [0.3, 0], [0.36, 0.15], [0.44, -1], [0.52, 0.45], [0.58, 0], [0.72, 0], [0.82, -0.2], [0.92, 0], [1, 0]];

const root = document.querySelector('.hero');
if (root) {
  const gridEl = root.querySelector('.hero__grid');
  const innerEl = root.querySelector('.dhero__inner');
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
  // Its line and timings are set on its first frame (see drawLine).
  let opening = !rm && grid && faceEl && openingWanted() ? { t0: null, line: null, shown: false } : null;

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

  // The ECG line: across the hero's full width at the cube's vertical
  // centre, its beat's spike on the cube's centre, measured from where the
  // cube actually is. It is a full-size layer at the back of the hero (see
  // .hero__ecg). The dot grid is mostly see-through, so the line is also
  // cut where the cube is: a mask hides it inside the cube's bounds, faded
  // in with the cube (setCut), so the beat is seen being drawn and the cube
  // takes its place. Returns the line and when (in ms) the pen reaches the
  // beat.
  function drawLine(gridRect, rootRect) {
    const W = root.clientWidth;
    const cx = gridRect.left - rootRect.left + gridRect.width / 2;
    const y = gridRect.top - rootRect.top + gridRect.height / 2;
    const amp = gridRect.height * 0.16;            // the spike's height
    const bw = Math.min(180, gridRect.width * 0.5); // the beat's width
    const bx = cx - 0.44 * bw;                     // where the beat starts
    const at = (h) => (y + h * amp).toFixed(1);
    let d = 'M0 ' + at(0) + ' L' + bx.toFixed(1) + ' ' + at(0);
    for (const [a, h] of BEAT) d += ' L' + (bx + a * bw).toFixed(1) + ' ' + at(h);
    d += ' L' + W + ' ' + at(0);

    const NS = 'http://www.w3.org/2000/svg';
    const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    const svg = el('svg', { class: 'hero__ecg', 'aria-hidden': 'true', focusable: 'false' });
    // The cut: white shows the line, the black box (the cube's bounds, a
    // few px wider for the dots' glow) hides it, by the cube's opacity.
    const pad = 4;
    const mask = el('mask', { id: 'hero-ecg-cut', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: root.clientHeight });
    mask.appendChild(el('rect', { x: 0, y: 0, width: W, height: root.clientHeight, fill: '#fff' }));
    const cut = el('rect', {
      x: (gridRect.left - rootRect.left - pad).toFixed(1), y: (gridRect.top - rootRect.top - pad).toFixed(1),
      width: (gridRect.width + 2 * pad).toFixed(1), height: (gridRect.height + 2 * pad).toFixed(1),
      fill: '#000', 'fill-opacity': 0,
    });
    mask.appendChild(cut);
    const defs = el('defs', {});
    defs.appendChild(mask);
    svg.appendChild(defs);
    const path = el('path', { d, mask: 'url(#hero-ecg-cut)' });
    svg.appendChild(path);
    root.insertBefore(svg, innerEl);
    const len = path.getTotalLength();
    path.style.strokeDasharray = len.toFixed(1);
    path.style.strokeDashoffset = len.toFixed(1);
    const lineMs = window.innerWidth < 768 ? LINE_SM_MS : LINE_MS;
    return { svg, path, len, lineMs, beatAt: easeInOutAt(clamp(bx / len, 0, 1)) * lineMs, setCut: (v) => cut.setAttribute('fill-opacity', v.toFixed(3)) };
  }

  function fadeLine(line) {
    if (!line) return;
    const svg = line.svg;
    const a = svg.animate([{ opacity: getComputedStyle(svg).opacity }, { opacity: 0 }], { duration: FADE_MS, easing: 'ease-out', fill: 'forwards' });
    a.onfinish = () => svg.remove();
  }

  // The copy fades up (its transition is in device.css).
  function showText() {
    if (!opening || opening.shown) return;
    opening.shown = true;
    document.documentElement.classList.remove('hero-opening');
  }

  // The cube back to its own styles (the opening sets them inline).
  function settleFace() {
    faceEl.style.opacity = '';
    faceEl.style.scale = '';
  }

  // Straight to the end: line gone, cube and text shown.
  function finishOpening() {
    if (!opening) return;
    if (opening.line) opening.line.svg.remove();
    opening.line = null;
    settleFace();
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

    if (opening && rect) {
      if (opening.t0 === null) { opening.t0 = ts; opening.line = drawLine(rect, rootRect); }
      const t = ts - opening.t0;
      const L = opening.line;
      // 1. The line draws left to right.
      if (!L.faded) L.path.style.strokeDashoffset = (L.len * (1 - easeInOut(clamp(t / L.lineMs, 0, 1)))).toFixed(1);
      // 2. The cube fades in and grows as the pen reaches the beat.
      const appear = easeOut(clamp((t - L.beatAt) / CUBE_MS, 0, 1));
      faceEl.style.opacity = appear.toFixed(3);
      faceEl.style.scale = (CUBE_SCALE + (1 - CUBE_SCALE) * appear).toFixed(4);
      L.setCut(appear);                              // the line gives way to the cube
      glowOp *= appear;
      // 3. At the right edge the line fades out.
      if (t >= L.lineMs && !L.faded) { L.faded = true; fadeLine(L); }
      // 4. Just after, the text fades up, the scroll cue with it.
      const textAt = L.lineMs + TEXT_GAP_MS;
      if (t >= textAt) showText();
      cueOp *= opening.shown ? clamp((t - textAt) / TEXT_MS, 0, 1) : 0;
      if (opening.shown && t >= textAt + TEXT_MS && t >= L.lineMs + FADE_MS) { settleFace(); opening = null; }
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
    // end state. A change of width would strand the line, so that ends the
    // opening too. (Height alone doesn't: phones resize as the address bar
    // moves.)
    window.addEventListener('pageshow', (e) => { if (e.persisted) finishOpening(); });
    let lastW = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; finishOpening(); } });

    if (opening) {
      // The cube arrives awake, eyes open and fully lit; no blink until the
      // opening is over. It starts hidden (inline, so it holds once the
      // head script's class is gone).
      state.awake = true;
      state.blink = 0;
      state.bright = state.brightT = 0.93;
      state.blinkAt = Date.now() + LINE_MS + TEXT_GAP_MS + TEXT_MS + 4000 + Math.random() * 4000;
      faceEl.style.opacity = '0';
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
