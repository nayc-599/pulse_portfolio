// Draws the Pulse cube on a 2D canvas: a box with softly rounded edges, a
// recessed round screen with the pixel face, a small camera hole and a soft
// shadow underneath. No libraries. device-cube.js decides when to draw.
//
// Units are the cube's own: it is 200 wide, centred on 0,0,0, with x to the
// right, y down and z towards the viewer. The canvas shows 360 units.
// The corner companion (companion-cube.js) is built from the same parts.

import { face, AMBER_RGB } from './pixel-grid.js';

const VIEW = 360;
export const H = 100;                                  // half the cube's width
const R = 10;                                   // corner radius: 5% of the width
const STEPS = 12;                               // facets per rounded edge
const EYE = 900;                                // viewing distance
const HORIZON = -13;                            // eye height, from the cube's centre
export const SCREEN = 70;                              // screen radius: 70% of the front
export const SUNK = 3;                                 // how far back the screen sits
const N = 18;                                   // the face's grid

const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const rgba = (c, a = 1) => 'rgba(' + c + ',' + a + ')';

// Matte off-white, lit from the top left of the front. The light turns with
// the cube, so the top is always lightest, the front mid and the sides dark.
const LIGHT = unit([-0.22, -0.80, 0.56]);
const TONES = [[-1, [92, 86, 77]], [-0.2, [136, 129, 118]], [0.25, [160, 153, 141]], [0.56, [202, 195, 181]], [0.80, [223, 216, 202]], [1, [228, 221, 208]]];
function tone(n) {
  const t = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
  let i = 1;
  while (i < TONES.length - 1 && t > TONES[i][0]) i++;
  const [a, from] = TONES[i - 1], [b, to] = TONES[i];
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return from.map((x, j) => Math.round(x + (to[j] - x) * k));
}

// The body: a small sphere pulled apart to the eight corners, so the faces,
// edges and corners share every point and cannot leave a gap.
const BODY = (() => {
  const c = H - R, out = [], around = [], up = [];
  const rad = (d) => d * Math.PI / 180;
  for (let i = 0; i < 4; i++) for (let k = 0; k <= STEPS; k++) around.push([i, rad((i + k / STEPS) * 90)]);
  for (let s = 0; s < 2; s++) for (let k = 0; k <= STEPS; k++) up.push([s, rad((s - 1 + k / STEPS) * 90)]);
  const sx = [1, -1, -1, 1], sz = [1, 1, -1, -1];
  const point = ([s, la], [i, lo]) => {
    const n = [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
    return { n, p: [sx[i] * c + R * n[0], (s ? c : -c) + R * n[1], sz[i] * c + R * n[2]] };
  };
  for (let a = 0; a < up.length - 1; a++) {
    for (let b = 0; b < around.length; b++) {
      const b1 = (b + 1) % around.length;
      const q = [point(up[a], around[b]), point(up[a], around[b1]), point(up[a + 1], around[b1]), point(up[a + 1], around[b])];
      out.push({ p: q.map((v) => v.p), n: unit([0, 1, 2].map((j) => q.reduce((m, v) => m + v.n[j], 0))) });
    }
  }
  for (const y of [-H, H]) out.push({ p: [[-c, y, -c], [c, y, -c], [c, y, c], [-c, y, c]], n: [0, Math.sign(y), 0] });
  for (const q of out) {
    q.mid = [0, 1, 2].map((j) => q.p.reduce((m, v) => m + v[j], 0) / 4);
    q.fill = rgba(tone(q.n));
  }
  return out;
})();

const FRONT = tone([0, 0, 1]);
export const shade = (k) => rgba(FRONT.map((x) => Math.min(255, Math.round(x * k))));

const lit = { n: N, buf: new Float32Array(N * N) };
face(lit, {});

export const disc = (cx, cy, z, r, n = 72) => Array.from({ length: n }, (_, i) => {
  const t = i / n * 2 * Math.PI;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t), z];
});

// A canvas with the cube at an angle. turn: degrees about the upright axis
// (0 = facing front, negative = turned to its right). tilt: degrees, negative
// shows the top. scale: canvas pixels per unit; x, y: where the cube's centre
// goes, in canvas pixels.
export function stage(g, turn, tilt, scale, x, y) {
  const a = turn * Math.PI / 180, b = tilt * Math.PI / 180;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const project = ([px, py, pz]) => {
    const X = px * ca + pz * sa, Z = pz * ca - px * sa;
    const k = EYE / (EYE - (py * sb + Z * cb));
    return [X * k, HORIZON + (py * cb - Z * sb - HORIZON) * k];
  };
  const path = (pts) => {
    g.beginPath();
    for (const p of pts) g.lineTo(...project(p));
    g.closePath();
  };
  const fill = (pts, style) => { path(pts); g.fillStyle = style; g.fill(); };
  const blend = (from, to, ...colours) => {
    const f = g.createLinearGradient(...project(from), ...project(to));
    colours.forEach((c, i) => f.addColorStop(i / (colours.length - 1), c));
    return f;
  };
  // Where the viewer is, as seen from the cube: which sides face us.
  const ey = HORIZON * cb + EYE * sb, ez = EYE * cb - HORIZON * sb;
  const eye = [-ez * sa, ey, ez * ca];
  const faces = (mid, n) => (eye[0] - mid[0]) * n[0] + (eye[1] - mid[1]) * n[1] + (eye[2] - mid[2]) * n[2] > 0;
  g.setTransform(scale, 0, 0, scale, x, y);
  return { g, project, path, fill, blend, faces };
}

// The soft shadow on the surface the cube stands on.
export function drawShadow({ g, project }, strength = 0.62, spread = 172) {
  const foot = project([0, H, 0]);
  g.save();
  g.translate(foot[0], foot[1] + 6);
  g.scale(1, 0.36);
  const soft = g.createRadialGradient(0, 0, spread * 0.5, 0, 0, spread);
  for (let i = 0; i <= 8; i++) { const t = i / 8; soft.addColorStop(t, 'rgba(0,0,0,' + (strength * (1 - t * t * (3 - 2 * t))).toFixed(3) + ')'); }
  g.fillStyle = soft;
  g.beginPath();
  g.arc(0, 0, spread, 0, 2 * Math.PI);
  g.fill();
  g.restore();
}

// The body bulges outwards everywhere, so the facets facing us never overlap.
// A hairline of each one's own colour closes the joins.
export function drawBody({ g, fill, faces }) {
  g.lineJoin = 'round';
  g.lineWidth = 0.7;
  for (const q of BODY) {
    if (!faces(q.mid, q.n)) continue;
    fill(q.p, q.fill);
    g.strokeStyle = q.fill;
    g.stroke();
  }
}

// The large cube on the Home and Project pages.
export function drawCube(canvas, turn, tilt = -14) {
  const g = canvas.getContext('2d');
  if (!g) return;
  const S = canvas.width / VIEW;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  const view = stage(g, turn, tilt, S, canvas.width / 2, canvas.height / 2);
  const { path, fill, blend, faces } = view;

  // 1. Shadow. 2. Body.
  drawShadow(view);
  drawBody(view);
  if (!faces([0, 0, H], [0, 0, 1])) return;

  // 3. The ring and the screen set back inside it.
  const z = H - SUNK;
  fill(disc(0, 0, H, SCREEN + 6), blend([-54, -54, H], [54, 54, H], shade(0.62), shade(0.86), shade(1.09)));
  g.save();
  path(disc(0, 0, H, SCREEN + 4.6));
  g.clip();
  fill(disc(0, 0, z, SCREEN + 4.6), shade(0.9));
  fill(disc(0, 0, z, SCREEN), '#1c1a17');
  g.clip();
  const pitch = 8, size = 7, o = -(pitch * N - 1) / 2;
  const on = [], off = [];
  for (let i = 0; i < N * N; i++) {
    const x = o + (i % N) * pitch, y = o + Math.floor(i / N) * pitch;
    (lit.buf[i] ? on : off).push([[x, y, z], [x + size, y, z], [x + size, y + size, z], [x, y + size, z]]);
  }
  for (const c of off) fill(c, 'rgba(153,130,86,0.13)');
  // The front throws a little shade on the top left of the screen.
  fill(disc(0, 0, z, SCREEN), blend([-50, -50, z], [50, 50, z], 'rgba(0,0,0,0.34)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)'));
  g.save();
  g.shadowColor = rgba(AMBER_RGB, 0.45);
  g.shadowBlur = 7 * S;
  for (const c of on) fill(c, rgba(AMBER_RGB, 0.35));
  g.restore();
  for (const c of on) fill(c, rgba(AMBER_RGB));
  g.restore();

  // 4. The camera: a small hole with a dark floor.
  const cx = 74, cy = -76;
  fill(disc(cx, cy, H, 8.6, 40), blend([cx - 6, cy - 6, H], [cx + 6, cy + 6, H], shade(0.6), shade(1.1)));
  fill(disc(cx, cy, H - 1.5, 6.4, 40), blend([cx - 5, cy - 5, H], [cx + 5, cy + 5, H], '#26231f', '#6b655b'));
  g.save();
  g.clip();
  fill(disc(cx, cy, H - 8, 5.9, 40), '#0f0e0c');
  g.restore();
}
