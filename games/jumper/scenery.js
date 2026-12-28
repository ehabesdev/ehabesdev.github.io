// The places: their colours, and what is seen in the distance.
//
// The distance is made of layers. Each is 512 pixels wide, repeats, and moves slower than the level.

import { addPalette, picture } from "./sprites.js";
import { box, disc as round } from "./writing.js";

const WIDE = 512;
const HIGH = 240;

// Mountains, each with the place of its peak, its height and its slope.
const ALPS = [[38, 122, 1.1], [92, 134, 0.9], [152, 100, 0.85], [206, 128, 1], [268, 116, 1.1], [352, 104, 0.9], [404, 130, 0.9], [462, 118, 1]];
const RIDGE = [[60, 150, 0.7], [212, 138, 0.6], [300, 158, 0.8], [390, 148, 0.7], [490, 152, 0.8]];

/**
 * For each place: the colours of its ground and of its blocks, each dark, middle and light, the tiles,
 * the liquid, and the layers from far to near. In a dark place the outlines of the figures are lighter.
 */
export const PLACES = {
  meadow: {
    tones: ["#80492f", "#b26f3d", "#d3965a"],
    blocks: ["#7c4630", "#c98a4b", "#eab36a"],
    ground: "earth",
    top: "turf",
    liquid: ["#2f6fc4", "#4a97e0", "#d9f3f7"],
    layers: [
      { speed: 0, paint: (at) => sky(at, ["#58b4ea", "#7cc6ee", "#a2d8f1", "#c8e9f0", "#eef6df"], 190) },
      { speed: 0.06, drift: 0.05, paint: (at) => clouds(at, ["#fffdf2", "#d5ebf3"], [[60, 62, 17], [214, 40, 12], [330, 74, 20], [455, 50, 14]]) },
      { speed: 0.14, paint: (at) => mountains(at, "#9db4df", "#f3f7fb", "#86a0d2", ALPS) },
      { speed: 0.28, paint: farHills },
      { speed: 0.48, paint: nearHills },
    ],
  },

  evening: {
    tones: ["#4d3050", "#74496a", "#96658a"],
    blocks: ["#4f3352", "#8a5a76", "#b98495"],
    ground: "earth",
    top: "turf",
    liquid: ["#2a3f86", "#3c5cae", "#b9c8f0"],
    layers: [
      { speed: 0, paint: (at) => (sky(at, ["#1e2456", "#2f3273", "#4b428c", "#76549a", "#b0699b", "#e98f8a", "#ffc58a"], 200), stars(at, 60, 90), moon(at, 196, 52)) },
      { speed: 0.06, drift: 0.04, paint: (at) => clouds(at, ["#8a62a4", "#6a4f97"], [[90, 92, 14], [280, 70, 18], [430, 100, 13]]) },
      { speed: 0.16, paint: (at) => hills(at, "#4a3a7c", "#5c478c", 156, [[14, 2, 0.1], [7, 5, 0.4]]) },
      { speed: 0.34, paint: (at) => (hills(at, "#332c63", "#423873", 178, [[12, 3, 0.3], [5, 7, 0]]), trees(at, "#282252", 178, [[12, 3, 0.3], [5, 7, 0]])) },
    ],
  },

  sunset: {
    tones: ["#6b3a45", "#9c5a4c", "#c98563"],
    blocks: ["#7c4630", "#c98a4b", "#eab36a"],
    ground: "earth",
    top: "turf",
    liquid: ["#2a3f86", "#3c5cae", "#b9c8f0"],
    layers: [
      { speed: 0, paint: (at) => (sky(at, ["#4a3a8a", "#7a4a9a", "#b3569a", "#e56f86", "#f8956c", "#ffbe6b", "#ffe08a"], 215), sun(at, 176, 128, 40)) },
      { speed: 0.05, drift: 0.05, paint: (at) => clouds(at, ["#f7a28c", "#d9738f"], [[50, 58, 15], [170, 88, 11], [300, 48, 19], [440, 78, 13]]) },
      { speed: 0.14, paint: (at) => mountains(at, "#a4568f", "#a4568f", "#93498a", RIDGE) },
      { speed: 0.26, paint: (at) => forest(at, "#7b3f80", "#8d4a88", 176, 34) },
      { speed: 0.44, paint: (at) => forest(at, "#552e68", "#673a75", 206, 46) },
    ],
  },

  cave: {
    dark: true,
    tones: ["#22405a", "#356681", "#5d9bab"],
    blocks: ["#3b3f66", "#6a7199", "#a3aecb"],
    ground: "rock",
    top: null,
    liquid: ["#1d4d7a", "#2f7aa8", "#a8e6ea"],
    layers: [
      { speed: 0, paint: (at) => fill(at, "#141226") },
      { speed: 0.2, paint: (at) => cavern(at, "#1d1a38", 92, 158, 0.2) },
      { speed: 0.4, paint: (at) => (cavern(at, "#28244a", 54, 190, 0.6), pipes(at)) },
    ],
  },

  cellar: {
    dark: true,
    tones: ["#4a2f45", "#6f4a5d", "#98707a"],
    blocks: ["#7c4630", "#c98a4b", "#eab36a"],
    ground: "wall",
    top: null,
    liquid: ["#1d4d7a", "#2f7aa8", "#a8e6ea"],
    layers: [{ speed: 0, paint: (at) => (fill(at, "#1d1528"), shelves(at)) }],
  },

  castle: {
    dark: true,
    tones: ["#34324f", "#565678", "#8386a6"],
    blocks: ["#3a3550", "#6d6886", "#a5a0bb"],
    ground: "wall",
    top: "slab",
    liquid: ["#c8362f", "#f0702c", "#ffe08a"],
    layers: [
      { speed: 0, paint: (at) => fill(at, "#17142a") },
      { speed: 0.5, paint: (at) => (stones(at, "#1f1b36", "#272242"), columns(at)) },
    ],
  },
};

for (const [name, { tones, blocks }] of Object.entries(PLACES)) {
  addPalette(name, { 1: tones[0], 2: tones[1], 3: tones[2] });
  addPalette(`${name} blocks`, { 1: blocks[0], 2: blocks[1], 3: blocks[2] });
}
// By night the grass is blue.
addPalette("evening", { 1: "#4d3050", 2: "#74496a", 3: "#96658a", g: "#4f8f8a", G: "#2b5a72", w: "#8fc7b0" });
addPalette("sunset", { 1: "#6b3a45", 2: "#9c5a4c", 3: "#c98563", g: "#f0a040", G: "#b4553f", w: "#ffe08a" });

/** Draw what is behind a level. age moves the clouds. */
export function drawDistance(at, place, camera, age) {
  for (const layer of PLACES[place].layers) {
    layer.picture ??= make(layer.paint);
    const x = Math.round(-camera * layer.speed - age * (layer.drift ?? 0)) % WIDE;
    at.drawImage(layer.picture, x, 0);
    if (x + WIDE < 256) at.drawImage(layer.picture, x + WIDE, 0);
  }
}

function make(paint) {
  const canvas = new OffscreenCanvas(WIDE, HIGH);
  paint(canvas.getContext("2d"));
  return canvas;
}

// ---------------------------------------------------------------- what the layers are made of

const fill = (at, colour) => box(at, colour, 0, 0, WIDE, HIGH);

/** Bands of colour. Where two meet, their dots mix. */
function sky(at, colours, horizon) {
  const band = Math.ceil(horizon / colours.length);
  colours.forEach((colour, index) => {
    box(at, colour, 0, index * band, WIDE, HIGH);
    if (!index) return;
    at.fillStyle = colour;
    for (const [up, gap] of [[2, 2], [4, 4], [7, 8]]) {
      for (let x = (up % 4) / 2; x < WIDE; x += gap) at.fillRect(x, index * band - up, 1, 1);
    }
  });
}

/** Fill a circle. At the border of a layer the rest is at the other side. */
function disc(at, colour, x, y, radius, floor) {
  for (const shift of [0, WIDE, -WIDE]) round(at, colour, x + shift, y, radius, floor);
}

/** A cloud is a row of puffs with a flat base. */
function clouds(at, [light, shadow], list) {
  const puffs = [[-1.3, 0.2, 0.6], [-0.5, -0.25, 0.85], [0.45, -0.05, 0.75], [1.25, 0.25, 0.55]];
  for (const [x, y, size] of list) {
    const base = Math.round(0.45 * size);
    for (const [colour, lift] of [[shadow, 0], [light, 3]]) {
      for (const [dx, dy, radius] of puffs) disc(at, colour, Math.round(x + dx * size), Math.round(y + dy * size) - lift, Math.round(radius * size), y + base - lift);
    }
  }
}

/** Rough peaks, the highest behind the others. The side away from the light is darker. */
function mountains(at, colour, snow, shade, peaks) {
  const foot = 200; // below that the hills hide them
  for (const [middle, top, slope] of [...peaks].sort((a, b) => a[1] - b[1])) {
    const half = Math.ceil((foot - top) / slope);
    for (let away = -half; away <= half; away++) {
      const x = (middle + away + WIDE) % WIDE;
      const rough = Math.abs(away) > 4 ? 3 * Math.sin(x / 3.1) + 2 * Math.sin(x / 7.3) : 0;
      const snowline = top + 20 + ((x * 5) % 7);
      for (let row = Math.round(top + Math.abs(away) * slope + rough); row < foot; row += 2) {
        const deep = row - top;
        const lit = away < deep * 0.12 + 7 * Math.sin(deep / 11) + ((row >> 1) % 3);
        box(at, row < snowline && (lit || row % 8 < 4) ? snow : lit ? colour : shade, x, row, 1, 2);
      }
    }
  }
}

/** The height of a hilly line. Each wave has a height, a number of repeats and a shift. */
const line = (x, base, waves) => Math.round(waves.reduce((y, [height, count, shift]) => y - height * Math.sin(2 * Math.PI * ((count * x) / WIDE + shift)), base));

function hills(at, colour, edge, base, waves) {
  for (let x = 0; x < WIDE; x++) {
    const y = line(x, base, waves);
    box(at, edge, x, y, 1, 3);
    box(at, colour, x, y + 3, 1, HIGH);
  }
}

/** Little round trees along a hilly line. */
function trees(at, colour, base, waves) {
  for (let x = 6; x < WIDE; x += 14 + ((x * 7) % 23)) {
    const size = 4 + ((x * 5) % 4);
    const y = line(x, base, waves);
    box(at, colour, x - 1, y - 6, 2, 10);
    disc(at, colour, x, y - 5 - size, size);
  }
}

const FAR = [[13, 2, 0.05], [6, 5, 0.3]];
const NEAR = [[15, 3, 0.55], [6, 4, 0.1]];

function farHills(at) {
  hills(at, "#8fcfa6", "#b2e0b0", 160, FAR);
  for (const [x, size] of [[34, 5], [44, 4], [168, 5], [178, 6], [190, 4], [305, 5], [398, 4], [408, 6], [484, 5]]) {
    const y = line(x, 160, FAR);
    box(at, "#6aa88c", x, y - 2, 1, 6);
    disc(at, "#6fb894", x, y - size, size);
  }
  at.globalAlpha = 0.75;
  at.drawImage(picture("mill"), 236, line(248, 160, FAR) - 30);
  at.drawImage(picture("cottage"), 88, line(98, 160, FAR) - 15);
  at.globalAlpha = 1;
}

function nearHills(at) {
  hills(at, "#5fb56c", "#8ed072", 188, NEAR);
  for (let x = 0; x < WIDE; x += 3) {
    const y = line(x, 188, NEAR);
    for (let row = 14; row < 60; row += 13) box(at, "#54a868", (x + row * 5) % WIDE, y + row, 2, 2);
  }
  for (const [x, size] of [[20, 8], [34, 6], [130, 7], [246, 9], [262, 7], [278, 6], [372, 8], [470, 7], [484, 9]]) {
    const y = line(x, 188, NEAR);
    box(at, "#4c7f52", x - 1, y - 3, 3, 8);
    disc(at, "#3f9560", x, y - size, size);
    disc(at, "#57ad68", x - 1, y - size - 1, size - 2);
  }
}

/** Crowns of trees, one beside the other. */
function forest(at, colour, light, base, size) {
  for (let x = 0; x < WIDE; x += size) {
    const y = base + ((x * 13) % 17) - 8;
    for (const [shade, lift] of [[light, 2], [colour, 0]]) {
      disc(at, shade, x, y - lift, Math.round(size * 0.42));
      disc(at, shade, x + Math.round(size * 0.45), y + 7 - lift, Math.round(size * 0.36));
    }
  }
  box(at, colour, 0, base, WIDE, HIGH);
}

function sun(at, x, y, size) {
  disc(at, "#ffd987", x, y, size);
  disc(at, "#fff0b8", x, y, size - 4);
  ["#f8956c", "#ffbe6b"].forEach((colour, index) => box(at, colour, x - size, y + 12 + index * 11, 2 * size, 2 + index));
}

function moon(at, x, y) {
  disc(at, "#fff6d8", x, y, 15);
  disc(at, "#efe0b8", x + 5, y - 3, 3);
  disc(at, "#efe0b8", x - 5, y + 5, 2);
}

function stars(at, count, below) {
  for (let star = 0; star < count; star++) box(at, star % 4 ? "#c9c2ee" : "#fff8e7", (star * 97) % WIDE, (star * 53) % below, 1, 1);
}

/** Rock hangs from above and stands below. */
function cavern(at, colour, top, bottom, shift) {
  for (let x = 0; x < WIDE; x++) {
    const spike = (count, turn) => Math.abs(((count * x) / WIDE + turn) % 1 - 0.5) * 2;
    box(at, colour, x, 0, 1, Math.round(top - 26 * spike(7, shift) - 14 * spike(17, 0)));
    box(at, colour, x, Math.round(bottom + 24 * spike(6, shift) + 10 * spike(19, 0.3)), 1, HIGH);
  }
}

/** The tubes of the post, far away. */
function pipes(at) {
  for (const [y, height] of [[104, 9], [122, 6]]) {
    box(at, "#0f0d1e", 0, y - 1, WIDE, height + 2);
    box(at, "#5b3f52", 0, y, WIDE, height);
    box(at, "#8a5f62", 0, y + 1, WIDE, 2);
    for (let x = 20; x < WIDE; x += 64) box(at, "#8a5f62", x, y - 2, 6, height + 4);
  }
}

/** Letters that nobody has ever fetched. */
function shelves(at) {
  for (let y = 40; y < 200; y += 32) {
    box(at, "#33233c", 0, y + 24, WIDE, 4);
    for (let x = 4; x < WIDE; x += 9) {
      const height = 9 + ((x * y) % 9);
      box(at, ["#2c1f38", "#382742", "#302540"][(x + y) % 3], x, y + 24 - height, 6, height);
    }
  }
}

function stones(at, dark, light) {
  for (let y = 0; y < HIGH; y += 20) {
    for (let x = (y / 20) % 2 ? -16 : 0; x < WIDE; x += 32) {
      box(at, light, x + 1, y + 1, 30, 18);
      box(at, dark, x + 3, y + 3, 28, 16);
    }
  }
}

function columns(at) {
  for (let x = 40; x < WIDE; x += 128) {
    box(at, "#100e20", x - 1, 0, 26, HIGH);
    box(at, "#2f2a4c", x, 0, 24, HIGH);
    box(at, "#3d3760", x + 3, 0, 5, HIGH);
    box(at, "#231f3b", x + 17, 0, 7, HIGH);
    for (const y of [44, 196]) box(at, "#3d3760", x - 4, y, 32, 6);
  }
}
