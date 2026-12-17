// Device cube (partials/device-cube.njk), used on the Project page and the
// home page: turns with the scroll. The drawing itself is in cube-canvas.js.
//
// A cube is only redrawn while it is on screen, the tab is visible and its
// angle or size has changed. With reduced motion it stays at its resting
// angle.

import { drawCube } from './cube-canvas.js';

const REST = -60;                               // degrees
const TURN = 110;                               // over one pass up the screen

const roots = [...document.querySelectorAll('.device-cube')];
const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const visible = new Set();

function angle(root) {
  if (reduceMotion) return REST;
  const r = root.getBoundingClientRect();
  const span = window.innerHeight + r.height;
  const t = Math.max(0, Math.min(1, (window.innerHeight - r.top) / span));
  return REST + t * TURN;
}

function draw(root) {
  const canvas = root.querySelector('canvas');
  // Real screen pixels, so it stays sharp on high-resolution screens.
  const px = Math.round(canvas.clientWidth * Math.min(4, window.devicePixelRatio || 1));
  const deg = angle(root).toFixed(2);
  const key = px + '/' + deg;
  if (!px || root.dataset.drawn === key) return;
  root.dataset.drawn = key;
  if (canvas.width !== px) canvas.width = canvas.height = px;
  drawCube(canvas, Number(deg));
}

let frame = 0;
function update() {
  if (frame || document.hidden || !visible.size) return;   // nothing to see: no work
  frame = requestAnimationFrame(() => {
    frame = 0;
    visible.forEach(draw);
  });
}

if (roots.length) {
  roots.forEach(draw);                          // ready before it is scrolled to
  if ('IntersectionObserver' in window) {
    // The margin covers the part of the canvas that draws past the box.
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      update();
    }, { rootMargin: '60px 0px' });
    roots.forEach((root) => io.observe(root));
  } else {
    roots.forEach((root) => visible.add(root));
  }
  if (!reduceMotion) window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);    // also fires when the page is zoomed
  document.addEventListener('visibilitychange', update);
}
