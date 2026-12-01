// Home page hero: wake-on-input, blink, idle, and mouse-tracking face.
// Builds on the shared pixel-grid primitives rather than re-implementing them.
//
// The intro (hero-cube.js: a shutter opens at screen centre onto the dot
// cube, which glides into the face's place, turns and settles into the
// face) plays once per browser session. Scrolling, clicking, pressing a key
// or resizing during it skips straight to the final state. Later visits in
// the same session show the final layout at once: the text is there, and
// the face rests asleep until the first input, as before. Reduced motion
// shows the final state with no motion at all.
//
// Device layout: the face sits left of the text (stacked under 768px), so
// the grid is sized by viewport width (13 / 9 / 7px cells) rather than by
// the hero's height, and the cube glides from screen centre to the left.

import { makeGrid, paint, face, clamp, lerp, glancesOnOwn, makeGlance } from './pixel-grid.js';
import { createCubeIntro, INTRO_SECONDS } from './hero-cube.js';

// Debug override: ?intro=1 always plays the full intro, ignoring the
// session flag and reduced motion. Harmless, so it stays in.
let FORCE_INTRO = false;
try { FORCE_INTRO = new URLSearchParams(window.location.search).get('intro') === '1'; } catch { /* old browser */ }

const PLAYED_KEY = 'pulse-hero-played';
function introWanted() {
  let played = false;
  try { played = sessionStorage.getItem(PLAYED_KEY) === '1'; } catch { /* storage blocked: play */ }
  try { sessionStorage.setItem(PLAYED_KEY, '1'); } catch { /* fine */ }
  return FORCE_INTRO || !played;
}

// hero.js used to step by a fixed 1/60 per frame, which slows on low-fps
// devices. It now steps by real elapsed time; this rescales a per-frame
// lerp fraction to match, so at a steady 60fps nothing changes.
const follow = (k, dt) => 1 - Math.pow(1 - k, dt * 60);

// As the page scrolls past the hero, the face tips back and drifts up a
// little: at most TILT_DEG and DRIFT_PX once the hero has scrolled away,
// eased (never snapped) towards the scroll position.
const TILT_DEG = 7;
const DRIFT_PX = 18;

const root = document.querySelector('.hero');
if (root) {
  const gridEl = root.querySelector('.hero__grid');
  const copyEl = root.querySelector('.hero__copy');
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

  let intro = !rm && grid && introWanted() ? createCubeIntro(root, grid) : null;
  let introState = null;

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
    // The shutter covers the whole section, so it follows any resize.
    if (intro) intro.resize(cell);
  }

  // The glow sits on the grid's centre, not at a fixed share of the section
  // (the copy below the grid pushes it above the section's middle), offset
  // by (ox, oy) while the cube's silhouette is off-centre. Its heartbeat
  // scale pivots on the grid's centre, the point the cube pumps around and
  // the grid scales about once the face has landed, so all three share one
  // origin. The rects are passed in, measured before any style writes.
  // Positioned by transform alone (left/top pinned at 0), so moving it
  // every frame never triggers layout. The rects include the grid's own
  // transform, so the glow also follows the cube's glide into place.
  function placeGlow(gridRect, rootRect, ox, oy, scale) {
    if (!glowEl) return;
    const half = state.glowSize / 2;
    const gx = gridRect.left - rootRect.left + gridRect.width / 2;
    const gy = gridRect.top - rootRect.top + gridRect.height / 2;
    glowEl.style.transformOrigin = (half - ox).toFixed(1) + 'px ' + (half - oy).toFixed(1) + 'px';
    glowEl.style.transform = 'translate(' + (gx + ox - half).toFixed(1) + 'px,' + (gy + oy - half).toFixed(1) + 'px)'
      + (scale !== 1 ? ' scale(' + scale.toFixed(4) + ')' : '');
  }

  // Straight to the intro's final state: face in place, content visible,
  // with no fade (the copy's 2.4s transition is suspended for one change).
  function skipIntro() {
    if (!intro) return;
    intro.skip();
    intro = null;
    introState = null;
    gridEl.style.transform = '';
    gridEl.style.willChange = '';
    if (copyEl) {
      copyEl.style.transition = 'none';
      copyEl.style.opacity = '1';
      requestAnimationFrame(() => requestAnimationFrame(() => { copyEl.style.transition = ''; }));
    }
    state.blinkAt = Date.now() + 4000 + Math.random() * 4000;
  }

  function wake() {
    if (state.awake) return;
    state.awake = true;
    state.brightT = 1;
    if (copyEl) copyEl.style.opacity = '1';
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

    // Measured before the intro writes 576 cell styles this frame; reading
    // it after them would force a relayout of all of them.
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
    // Until the cube has landed the gaze is held centred: tracked eyes reach
    // grid columns 4-5 and 18-19, which are cube side-face dots, not the
    // front face the face lands from.
    const holdGaze = intro && !(introState && introState.landed);
    const eyeK = glance ? 0.06 : 0.35;               // a glance is slower than following the pointer
    state.eye.x = lerp(state.eye.x, holdGaze ? 0 : state.eye.tx, follow(eyeK, dt));
    state.eye.y = lerp(state.eye.y, holdGaze ? 0 : state.eye.ty, follow(eyeK, dt));

    const breath = 0.5 + 0.5 * Math.sin(state.time * 2 * Math.PI / 10);
    state.brightT = !state.awake ? 0.30 : idle ? 0.34 : 0.86 + 0.14 * breath;
    state.bright = lerp(state.bright, state.brightT, follow(0.05, dt));

    face(grid, { dx: state.eye.x, dy: state.eye.y, blink: state.blink, flat: 0 });

    let glowOp = state.awake ? (idle ? 0.32 : 0.55 + breath * 0.45) : 0.22;
    let cueOp = state.awake ? 0.45 + breath * 0.4 : 0.25;
    let glowX = 0, glowY = 0, glowScale = 1;
    if (intro) {
      introState = intro.frame(ts, state.bright);
      const { pulse, landed, finished, glowMul, reveal } = introState;
      if (landed) paint(grid, grid.buf, state.bright * (1 + 0.16 * pulse));
      // The grid is the wrapper the cube glides on (translate), and once the
      // face has landed it also carries the beat (scale, about its centre).
      const { offX, offY } = introState;
      const moved = Math.abs(offX) > 0.05 || Math.abs(offY) > 0.05;
      const beatScale = landed && pulse > 0.001;
      gridEl.style.transform = (moved ? 'translate(' + offX.toFixed(2) + 'px,' + offY.toFixed(2) + 'px)' : '')
        + (beatScale ? ' scale(' + (1 + 0.02 * pulse).toFixed(4) + ')' : '');
      if (reveal > 0 && copyEl && copyEl.style.opacity !== '1') copyEl.style.opacity = '1';
      glowOp = clamp(glowOp * glowMul * (1 + 0.6 * pulse), 0, 1);
      cueOp *= reveal;
      glowX = introState.cx; glowY = introState.cy;
      if (pulse > 0.001) glowScale = 1 + 0.06 * pulse;
      if (finished) { intro = null; introState = null; gridEl.style.transform = ''; gridEl.style.willChange = ''; }
    } else {
      paint(grid, grid.buf, state.bright);
    }

    // Scroll tilt, on the face's column (the intro moves the grid inside it).
    state.tilt = lerp(state.tilt, away, follow(0.12, dt));
    if (faceEl && Math.abs(state.tilt - state.tiltShown) > 0.0005) {
      state.tiltShown = state.tilt;
      faceEl.style.transform = state.tilt < 0.001 ? ''
        : 'perspective(900px) translateY(' + (-DRIFT_PX * state.tilt).toFixed(2) + 'px) rotateX(' + (TILT_DEG * state.tilt).toFixed(2) + 'deg)';
    }

    if (rect) placeGlow(rect, rootRect, glowX, glowY, glowScale);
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

  if (rm) {
    state.awake = true; state.bright = 1; state.blink = 0;
    face(grid, { dx: 0, dy: 0, blink: 0, flat: 0 });
    paint(grid, grid.buf, 1);
    if (copyEl) copyEl.style.opacity = '1';
    if (glowEl) glowEl.style.opacity = '0.6';
    if (cueEl) cueEl.style.opacity = '0.7';
    // No frame loop here, so place the glow now and again whenever the
    // layout can shift: on resize, and once web fonts have set the copy.
    const placeStatic = () => { if (gridEl) placeGlow(gridEl.getBoundingClientRect(), root.getBoundingClientRect(), 0, 0, 1); };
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
    // left, possibly mid-intro, without re-running this script. Show the
    // resting face instead of resuming the intro where it stopped.
    window.addEventListener('pageshow', (e) => { if (e.persisted) skipIntro(); });

    if (intro) {
      // Any deliberate input during the intro skips it. (Pointer movement
      // alone doesn't: it only wakes the face, as before.)
      for (const type of ['scroll', 'wheel', 'touchmove', 'pointerdown', 'keydown']) {
        window.addEventListener(type, skipIntro, { passive: true });
      }
      gridEl.style.willChange = 'transform';
      if (copyEl) copyEl.style.opacity = '0';
      window.addEventListener('resize', skipIntro, { once: true });

      // The intro's face lands awake: eyes open, full resting brightness,
      // no blink until the beat has died away. The copy is revealed when the
      // cube arrives in place (the intro's reveal), not on wake().
      state.awake = true;
      state.blink = 0;
      state.brightT = state.bright = 0.93;
      state.blinkAt = Date.now() + INTRO_SECONDS * 1000 + 4000 + Math.random() * 4000;
    } else {
      if (copyEl) { copyEl.style.transition = 'none'; copyEl.style.opacity = '1'; requestAnimationFrame(() => requestAnimationFrame(() => { copyEl.style.transition = ''; })); }
      setTimeout(wake, 4500);
    }

    // One frame now, as before, so the first paint is the face (or the
    // closed shutter) rather than an empty grid.
    const loop = (ts) => { frame(ts); requestAnimationFrame(loop); };
    frame(performance.now());
    requestAnimationFrame(loop);
  }
}

// The head script hides the copy until this runs; from here the inline
// styles above decide.
document.documentElement.classList.remove('hero-intro');
