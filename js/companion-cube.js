// Draws the small corner companion (companion.js decides what it does): the
// site's cube with a chunkier face, "pulse" on its right side and the Monash
// DeepNeuron logo on its back, like our keychain. Built from the same parts
// as the large cube in cube-canvas.js, with simpler shading for its size.

import { AMBER_RGB } from './pixel-grid.js';
import { H, SCREEN, SUNK, shade, disc, stage, drawShadow, drawBody } from './cube-canvas.js';

// The faces, on a 10 x 8 grid of squares. Each row below is 12 squares wide:
// one spare column each side, for the hearts and the curious eye. Happy is the
// usual face; companion.js decides when each of the others shows.
const PITCH = 10.4;
const LEFT = -5 * PITCH, TOP = -4.2 * PITCH;
export const FACES = {
  happy:     ['.###....###.', '.###....###.', '.###....###.', '............', '............', '............', '...#....#...', '....####....'],
  grin:      ['.###....###.', '.###....###.', '.###....###.', '............', '............', '..########..', '...######...', '....####....'],
  joyful:    ['............', '.###....###.', '#...#..#...#', '............', '............', '............', '...#....#...', '....####....'],
  wink:      ['.###........', '.###........', '.###....###.', '............', '............', '............', '...#....#...', '....####....'],
  surprised: ['.###....###.', '.###....###.', '.###....###.', '.###....###.', '............', '....####....', '....#..#....', '....####....'],
  curious:   ['............', '..###...####', '..###...####', '..###...####', '........####', '............', '............', '......###...'],
  hearts:    ['............', '.#.#....#.#.', '#####..#####', '.###....###.', '..#......#..', '............', '...#....#...', '....####....'],
  dizzy:     ['.###........', '.###....###.', '.###....###.', '........###.', '............', '............', '...#.#.#....', '....#.#.#...'],
  dizzy2:    ['........###.', '.###....###.', '.###....###.', '.###........', '............', '............', '...#.#.#....', '....#.#.#...'],
  sleepy:    ['............', '.###....###.', '.###....###.', '............', '............', '............', '............', '.....##.....'],
  asleep:    ['............', '............', '.###....###.', '............', '............', '............', '............', '.....##.....'],
  calm:      ['.###....###.', '.###....###.', '.###....###.', '............', '............', '............', '............', '....####....'],
};
// Faces with the usual open eyes: these blink and glance.
const OPEN = new Set(['happy', 'grin', 'calm']);
const DARK = '#1c1a17';

// "pulse" in pixel letters, and how far down each row of them starts.
const WORD = [
  '........#........',
  '........#........',
  '###.#.#.#.###.###',
  '#.#.#.#.#.#...#.#',
  '#.#.#.#.#.###.###',
  '#.#.#.#.#...#.#..',
  '###.###.#.###.###',
  '#................',
  '#................',
];

// The outline of assets/brand/mdn-mark-white.png (760 x 266), traced.
const LOGO = [
  '369,265 367,265.5 355,265.4 351,264.2 346,261.4 342,257.9 338.9,254 336.7,250 334.8,243 334.7,236 335.8,231 337.5,227 341.6,221 347.7,216 348.3,215 348.2,94 347.2,84 344.4,73 340,63 335.2,55 328,46.5 319,38.7 309.9,33 300,28.8 291,26.5 279,25.3 269,25.7 258,27.9 247.1,32 239,36.6 230,43.6 223,51 216.7,60 211.7,70 207.9,83 206.7,93 206.7,172 207,173.2 214,179.2 217.4,184 219.1,188 220.2,192 220.4,200 218.1,208 213,215.4 206,220.6 202,222.3 197,223.4 191,223.5 186,222.5 179,219.2 175,215.9 171.7,212 169,207 167.7,203 167,195 168.7,187 172.7,180 180.6,173 180.7,172 180.7,95 180.1,86 177.3,74 172.5,63 166.1,53 161,47 156.8,43 150,37.6 144,33.8 132,28.7 125,26.8 118,25.6 111,25.3 102,25.6 95,26.8 88,28.7 76,33.8 70,37.6 64.4,42 54.6,52 47.5,63 44.7,69 41.6,78 39.5,90 39.3,215 40,216.3 46,221.2 50.5,228 52.2,233 52.7,236 52.4,245 50.3,251 46.4,257 42,261 36,264.4 32,265.5 20,265.4 16,264.2 11,261.4 5,255.6 1.7,250 -0.3,243 -0.3,236 0.8,231 3.6,225 7,220.6 12.7,216 13.2,215 13.3,95 13.7,86 15.7,74 18.7,64 23.9,52 29.7,42 35.7,34 42.2,27 53,17.7 60,13 70,7.7 78,4.5 87,1.8 98,-0.3 119,-0.5 128,0.7 140,3.8 152,8.7 163,14.9 175.7,25 184.3,34 193,46.5 194,47.1 198.6,40 204.9,32 210.7,26 218,19.6 231,11 240,6.6 248,3.6 259,0.8 266,-0.3 288,-0.4 296,0.8 304,2.7 317,7.5 327,12.7 336,18.8 344,25.7 350.1,32 357.1,41 363.1,51 367.3,60 371.3,72 373.3,82 374.3,94 374.4,214 374.8,216 380,220.1 385,226.2 446,226.2 456,225.3 469,222.4 483,217.2 494,211.2 502,205.4 513.3,195 521.3,185 528.1,174 533,163 536.4,152 538.4,141 539.1,127 538.4,116 536.2,104 532.2,91 527.1,80 522.3,72 516.5,64 510.4,57 504,50.8 495,43.8 489,39.9 482,35.9 473,31.9 459,27.7 444,25.5 356,25.3 355,24.9 344,14.5 338,9.9 328,3.7 320.4,0 324,-0.5 450,-0.3 467,2.8 480,6.8 494,12.7 506,19.7 517,27.7 526,35.7 535.4,46 542.3,55 549.1,66 553.2,74 558.3,87 561.3,97 564.3,113 565.1,123 565.2,133 564.3,144 562.2,156 558.4,169 554.1,180 549,190 543.3,199 537.3,207 531,214.3 522.7,222 515,228.4 508,233.2 499,238.4 488,243.5 480,246.4 470,249.3 452,252.1 385,252.5 378,260.2 373,263.5',
  '742,265.1 727,265.5 721,263.2 716.4,260 711.8,255 708.7,249 707.4,244 707.4,235 709.5,228 713.4,222 717,218.5 720,216.5 720.6,215 720.6,93 719.3,82 716.4,72 711.2,61 705.2,52 698,44.4 691,38.6 683,33.6 675,30 664,26.8 655,25.6 645,25.6 636,26.8 625,29.9 615,34.6 605,41.7 598.3,48 591.8,56 586.6,65 581.8,77 579.9,86 579.3,93 579.2,215 580,216.5 584,219.5 587,222.6 590.4,228 592.2,233 592.8,237 592.2,246 589.4,253 585.6,258 579,263.1 573,265.5 560,265.5 556,264.4 552,262.3 548,259.2 543,253 540.7,248 539.6,243 539.6,236 540.7,231 543,226.1 545.9,222 553,215.8 553.4,199 562.3,182 567.3,169 571.2,154 573.1,139 573.3,120 571.2,103 569.2,94 566.2,84 558.5,65 563.9,52 569.9,42 575.8,34 587,22.8 596,15.7 604,10.9 613,6.6 621,3.7 628,1.8 640,-0.3 660,-0.3 675,2.6 684,5.5 692,8.9 701,13.8 708,18.7 715,24.6 723.2,33 729.4,41 734.3,49 739.3,59 742.2,67 745.2,79 746.4,88 746.7,215 747.1,216 753.1,221 756.2,225 758.3,229 759.5,233 759.4,247 757.4,252 755,255.7 751,260 746,263.4'
].map((c) => c.split(' ').map((p) => p.split(',').map(Number)));

// pose: turn and tilt in degrees; lean (a tilt to one side, degrees); lift
// (height off the ground, in cube units); squash (0 = none, 0.1 = a tenth
// shorter); face (a name in FACES) and mirror (flipped left to right); eyes
// {x, y} in face squares, for glances; blink 0..1.
// scale: canvas pixels per cube unit; foot: where the ground is on the canvas.
export function drawCompanion(canvas, pose, scale, foot) {
  const g = canvas.getContext('2d');
  if (!g) return;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, canvas.width, canvas.height);
  const cx = canvas.width / 2;

  const ground = stage(g, 0, pose.tilt, scale, cx, foot - H * scale);
  const high = Math.min(1, Math.max(0, pose.lift) / 110);
  drawShadow(ground, 0.6 * (1 - 0.6 * high), 168 * (1 - 0.18 * high));

  const view = stage(g, pose.turn, pose.tilt, scale, cx, foot - H * scale);
  const { path, fill, faces } = view;
  // Squash and lean about the point where it stands.
  g.translate(0, H - Math.max(0, pose.lift));
  g.rotate(pose.lean * Math.PI / 180);
  g.scale(1 + pose.squash * 0.6, 1 - pose.squash);
  g.translate(0, -H);

  drawBody(view);

  if (faces([0, 0, H], [0, 0, 1])) {
    // A thin ring and the screen set back inside it.
    const z = H - SUNK;
    fill(disc(0, 0, H, SCREEN + 7, 48), shade(0.8));
    g.save();
    path(disc(0, 0, H, SCREEN + 5, 48));
    g.clip();
    fill(disc(0, 0, z, SCREEN + 2, 48), DARK);
    // Thin lines between the squares, where there are enough pixels for them.
    const gap = PITCH * scale >= 4 ? 0.9 : 0;
    const square = (col, row, w = 1, h = 1) => {
      const x = LEFT + col * PITCH, y = TOP + row * PITCH;
      fill([[x, y, z], [x + w * PITCH - gap, y, z], [x + w * PITCH - gap, y + h * PITCH - gap, z], [x, y + h * PITCH - gap, z]], 'rgb(' + AMBER_RGB + ')');
    };
    const name = FACES[pose.face] ? pose.face : 'happy', open = OPEN.has(name);
    FACES[name].forEach((row, r) => {
      if (open && r === 0 && pose.blink > 0.25) return;     // closing: the top row goes first
      if (open && r === 2 && pose.blink > 0.6) return;      // closed: one flat row
      const eye = open && r < 4;
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== '#') continue;
        const col = pose.mirror ? 10 - i : i - 1;
        square(col + (eye ? pose.eyes.x : 0), r + (eye ? pose.eyes.y : 0));
      }
    });
    g.restore();
    fill(disc(74, -76, H, 9, 24), shade(0.82));
    fill(disc(74, -76, H, 7, 24), '#171512');
  }

  if (faces([H, 0, 0], [1, 0, 0])) {
    const p = 8.4, z0 = WORD[0].length * p / 2, y0 = -WORD.length * p / 2 + 4;
    for (let r = 0; r < WORD.length; r++) {
      for (const run of WORD[r].matchAll(/#+/g)) {
        // Rows overlap a hair, so the letters have no seams.
        const a = z0 - run.index * p, b = a - run[0].length * p, y = y0 + r * p;
        fill([[H, y, a], [H, y, b], [H, y + p + 0.4, b], [H, y + p + 0.4, a]], DARK);
      }
    }
  }

  if (faces([0, 0, -H], [0, 0, -1])) {
    const k = 148 / 760;
    g.beginPath();
    for (const c of LOGO) {
      c.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...view.project([(380 - x) * k, (y - 133) * k, -H])));
      g.closePath();
    }
    g.fillStyle = '#12100e';
    g.fill('evenodd');
  }
}
