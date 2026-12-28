// The pictures: the crane over the hold of the ship, and the truck with the next load.

import { COLUMNS, LOADS, RIM, ROWS, SHIPPING } from "./rules.js";

// The brace of a crate, as lines from one point to another on a panel of the size 1.
const SLASH = [[0, 1, 1, 0]];
const BACKSLASH = [[0, 0, 1, 1]];
const CROSS = [...SLASH, ...BACKSLASH];
const PLANKS = [[0, 0.28, 1, 0.28], [0, 0.72, 1, 0.72]];
const RIBS = [[0.28, 0, 0.28, 1], [0.72, 0, 0.72, 1]];
const DIAMOND = [[0.5, 0, 1, 0.5], [1, 0.5, 0.5, 1], [0.5, 1, 0, 0.5], [0, 0.5, 0.5, 0]];

/** The crates of a load have a colour, and a brace for those who cannot tell the colours apart. */
const CRATES = {
  bar: ["#e8a838", PLANKS],
  elbow: ["#e07a3a", RIBS],
  beam: ["#9db1c4", CROSS],
  flag: ["#5cb047", SLASH],
  pennant: ["#22a594", BACKSLASH],
  corner: ["#d5443f", CROSS],
  cradle: ["#9168d6", DIAMOND],
  hook: ["#4186e4", SLASH],
  gaff: ["#d9619f", BACKSLASH],
};

/** The sky over the harbour. With each level it gets later. */
const SKIES = [
  { high: "#2f7fdc", low: "#d8eefd", sun: "#fffbe0", at: [0.84, 0.36], land: "#6f98b5", sea: "#2f78b5" },
  { high: "#4a7cc8", low: "#ffe2ae", sun: "#fff3c4", at: [0.72, 0.5], land: "#7d86a0", sea: "#5580ab" },
  { high: "#4d4c98", low: "#ff9f5e", sun: "#ffe08a", at: [0.6, 0.66], land: "#6a4a72", sea: "#8a5a80" },
  { high: "#1a2058", low: "#a8568c", sun: "#ffc6a0", at: [0.46, 0.78], land: "#33295c", sea: "#3f3468" },
  { high: "#040a20", low: "#1f3a70", sun: "#f4f1dc", at: [0.2, 0.36], land: "#0c1534", sea: "#10204a", night: true },
  { high: "#2f62a8", low: "#fbcdb8", sun: "#fff0cf", at: [0.12, 0.7], land: "#5c7096", sea: "#4a75a6" },
];

/** A canvas that is sharp on every screen. Its pen counts in pixels of the page. */
function sheet(width, height) {
  const canvas = el("canvas", { width: Math.round(width * devicePixelRatio), height: Math.round(height * devicePixelRatio) });
  Object.assign(canvas.style, { width: `${width}px`, height: `${height}px` });
  const pen = canvas.getContext("2d");
  pen.scale(devicePixelRatio, devicePixelRatio);
  return { canvas, pen, width, height };
}

/** A gradient along a line, with the colours at equal distances. */
function shades(pen, line, ...colours) {
  const gradient = pen.createLinearGradient(...line);
  colours.forEach((colour, index) => gradient.addColorStop(index / (colours.length - 1), colour));
  return gradient;
}

function fillRect(pen, style, ...place) {
  pen.fillStyle = style;
  pen.fillRect(...place);
}

function drawLines(pen, style, width, lines) {
  pen.strokeStyle = style;
  pen.lineWidth = width;
  pen.beginPath();
  for (const [x1, y1, x2, y2] of lines) {
    pen.moveTo(x1, y1);
    pen.lineTo(x2, y2);
  }
  pen.stroke();
}

/** Paint a crate: a frame around a sunken panel, and a brace over the panel. The light comes from the top left. */
function paintCrate(size, name) {
  const { canvas, pen } = sheet(size, size);
  const [colour, brace] = CRATES[name];
  const unit = size / 24;
  const plate = (edge, round, ...styles) => {
    pen.beginPath();
    pen.roundRect(edge * unit, edge * unit, size - 2 * edge * unit, size - 2 * edge * unit, round * unit);
    for (const style of styles) {
      pen.fillStyle = style;
      pen.fill();
    }
  };
  plate(0.3, 3.4, "#0000008c");
  plate(1, 2.8, colour, shades(pen, [0, 0, size, size], "#ffffffb8", "#ffffff38", "#00000014", "#00000080"));
  plate(4.4, 1.6, shades(pen, [0, 0, size, size], "#00000099", "#00000040", "#ffffff66"));
  plate(5.3, 1, colour, shades(pen, [0, 0, 0, size], "#0000005c", "#00000024"));

  pen.save();
  pen.clip();
  const panel = size - 10.6 * unit;
  for (const [style, width, shift] of [["#0000004d", 4.6, 0.9], [colour, 3.8, 0], ["#ffffff3d", 3.8, 0], ["#ffffff59", 0.9, -1.4]]) {
    const place = (part) => (5.3 + shift) * unit + part * panel;
    drawLines(pen, style, width * unit, brace.map((line) => line.map(place)));
  }
  pen.restore();

  pen.beginPath();
  pen.roundRect(1.6 * unit, 1.6 * unit, size - 3.2 * unit, size * 0.4, [2.4 * unit, 2.4 * unit, 7 * unit, 7 * unit]);
  pen.fillStyle = shades(pen, [0, 0, 0, size * 0.46], "#ffffff80", "#ffffff14");
  pen.fill();
  return canvas;
}

const crateSet = (size) => Object.fromEntries(Object.keys(CRATES).map((name) => [name, paintCrate(size, name)]));

// ---------------------------------------------------------------- what stands still

function paintSky(pen, width, height, { high, low, sun, at, land, sea, night }) {
  const horizon = height * 0.84;
  fillRect(pen, shades(pen, [0, 0, 0, horizon], high, low), 0, 0, width, horizon);
  if (night) for (let star = 1; star < 60; star++) fillRect(pen, `rgb(255 255 255 / ${20 + ((star * 37) % 70)}%)`, (star * 61.7) % width, (star * star * 7.3) % (horizon * 0.8), 1, 1);

  const [x, y] = [at[0] * width, at[1] * height];
  const glow = pen.createRadialGradient(x, y, 0, x, y, height);
  for (const [distance, colour] of [[0, sun], [0.12, sun], [0.14, `${sun}70`], [0.45, `${sun}28`], [1, `${sun}00`]]) glow.addColorStop(distance, colour);
  fillRect(pen, glow, 0, 0, width, horizon);

  for (const [left, top, size] of night ? [] : [[0.13, 0.42, 0.2], [0.47, 0.25, 0.13], [0.62, 0.56, 0.16]]) {
    pen.beginPath();
    for (const [dx, dy, radius] of [[-1.1, 0.12, 0.42], [-0.5, -0.12, 0.62], [0.25, -0.28, 0.74], [0.95, 0.05, 0.5]]) {
      pen.moveTo(left * width + dx * size * height, top * height);
      pen.arc(left * width + dx * size * height, top * height + dy * size * height, radius * size * height, 0, 2 * Math.PI);
    }
    pen.fillStyle = shades(pen, [0, (top - size) * height, 0, (top + size * 0.6) * height], "#ffffffeb", "#ffffff59");
    pen.fill();
  }

  // the hills, and the other cranes of the harbour
  pen.beginPath();
  pen.moveTo(0, horizon);
  pen.bezierCurveTo(width * 0.1, height * 0.6, width * 0.24, height * 0.62, width * 0.4, horizon);
  pen.moveTo(width * 0.52, horizon);
  pen.bezierCurveTo(width * 0.7, height * 0.66, width * 0.9, height * 0.58, width, height * 0.68);
  pen.lineTo(width, horizon);
  pen.fillStyle = `${land}a6`;
  pen.fill();
  for (const [left, size] of [[0.17, 0.42], [0.3, 0.34], [0.87, 0.46]]) {
    const parts = [[0, 0, 0, 0.6], [0.3, 0, 0.3, 0.6], [0, 0.3, 0.3, 0.3], [-0.6, 0.6, 0.5, 0.6], [0.04, 0.6, 0.15, 1], [0.26, 0.6, 0.15, 1], [0.15, 1, -0.55, 0.6], [0.15, 1, 0.45, 0.6]];
    drawLines(pen, land, Math.max(1, size * height * 0.05), parts.map((line) => line.map((far, index) => (index % 2 ? horizon - far * size * height : left * width + far * size * height))));
    if (night) fillRect(pen, "#ffd977", left * width + 0.13 * size * height, horizon - size * height, 2, 2);
  }

  fillRect(pen, shades(pen, [0, horizon, 0, height], low, sea), 0, horizon, width, height - horizon);
  for (let wave = 0; wave < 16; wave++) fillRect(pen, "#ffffff4d", (wave * 47.3) % width, horizon + 2 + ((wave * 5.1) % (height - horizon - 3)), 5 + (wave % 4) * 4, 1);
}

/** The beam that the crane runs on. */
function paintRail(pen, width, height) {
  const [top, thick] = [height * 0.12, height * 0.2];
  const post = height * 0.62;
  const braces = Array.from({ length: Math.ceil(width / post) }, (_, index) => [index * post, index % 2 ? top : height - thick, (index + 1) * post, index % 2 ? height - thick : top]);
  drawLines(pen, "#00000040", height * 0.18, braces.map(([x1, y1, x2, y2]) => [x1, y1 + 2, x2, y2 + 2]));
  drawLines(pen, "#e6a312", height * 0.13, braces);
  for (const y of [top - thick / 2, height - thick]) {
    fillRect(pen, "#6b4a05", 0, y - 1, width, thick + 2);
    fillRect(pen, shades(pen, [0, y, 0, y + thick], "#ffe27a", "#f3b41f", "#b87a07"), 0, y, width, thick);
  }
}

/** The ship is cut open, so that one can look into its hold. */
function paintHold(pen, top, width, height, wall, cell) {
  fillRect(pen, shades(pen, [0, 0, wall, 0], "#5e1f1c", "#b9483e", "#7d2a25"), 0, top, wall, height - top);
  fillRect(pen, shades(pen, [width - wall, 0, width, 0], "#7d2a25", "#b9483e", "#5e1f1c"), width - wall, top, wall, height - top);
  fillRect(pen, shades(pen, [0, height - wall, 0, height], "#a03c34", "#5e1f1c"), 0, height - wall, width, wall);
  for (let y = top + cell / 2; y < height - wall; y += cell) {
    for (const x of [wall / 2, width - wall / 2]) {
      pen.beginPath();
      pen.arc(x, y, Math.max(1, cell * 0.05), 0, 2 * Math.PI);
      pen.fillStyle = "#e58d80";
      pen.fill();
    }
  }

  // The daylight reaches only the upper part.
  const [inside, deep] = [width - 2 * wall, height - wall - top];
  fillRect(pen, shades(pen, [0, top, 0, top + deep], "#33496b", "#1d2a42", "#141d30", "#0f1626"), wall, top, inside, deep);
  for (let x = 0; x < COLUMNS; x += 2) fillRect(pen, "#ffffff08", wall + x * cell, top, cell, deep);
  for (let y = 1; y < ROWS; y++) fillRect(pen, "#ffffff0a", wall, top + y * cell, inside, 1);
  fillRect(pen, shades(pen, [0, top, 0, top + cell * 0.7], "#0000007a", "#00000000"), wall, top, inside, cell * 0.7);
  fillRect(pen, shades(pen, [wall, 0, wall + cell * 0.4, 0], "#00000066", "#00000000"), wall, top, cell * 0.4, deep);
  fillRect(pen, shades(pen, [width - wall, 0, width - wall - cell * 0.4, 0], "#00000066", "#00000000"), width - wall - cell * 0.4, top, cell * 0.4, deep);
}

// ---------------------------------------------------------------- the crane and the hold

/** How far a time has come between two others, from 0 to 1. */
const part = (time, from, to) => between(0, (time - from) / (to - from), 1);

export class Harbour {
  constructor(cell) {
    this.cell = cell;
    this.wall = Math.floor(cell * 0.3);
    this.rail = Math.floor(cell * 0.7);
    Object.assign(this, sheet(COLUMNS * cell + 2 * this.wall, this.rail + (RIM + ROWS) * cell + this.wall));
    this.crates = crateSet(cell);
    this.reset();
  }

  /** Nothing hangs from the crane, and nothing moves. */
  reset() {
    Object.assign(this, { at: null, trail: null, shake: 0, notes: [], trolley: COLUMNS + 2 });
  }

  /** Where the hold begins, in pixels from the top. */
  get top() {
    return this.rail + RIM * this.cell;
  }

  /** The harbour at the time of a level. It is painted once and then copied. */
  backdrop(level) {
    if (this.painted?.level !== level) {
      const { cell, wall, top, width, height } = this;
      const { canvas, pen } = sheet(width, height);
      paintSky(pen, width, top, SKIES[level % SKIES.length]);
      paintRail(pen, width, this.rail);
      paintHold(pen, top, width, height, wall, cell);
      this.painted = { level, canvas };
    }
    return this.painted.canvas;
  }

  /** Let everything that moves come closer to its place. */
  step({ load }) {
    if (load) {
      this.at ??= { x: COLUMNS + 1, y: load.y }; // a new load comes from the truck
      this.at.x += (load.x - this.at.x) * 0.5;
      this.at.y += (load.y - this.at.y) * 0.5;
    }
    const goal = load ? this.at.x + this.middle(load) : COLUMNS / 2;
    this.trolley += (goal - this.trolley) * (load ? 0.6 : 0.1);
    this.shake = Math.max(0, this.shake - 0.5);
    if (this.trail && ++this.trail.age > 10) this.trail = null;
    for (const note of this.notes) note.age++;
    this.notes = this.notes.filter(({ age }) => age < 60);
  }

  /** The middle of a load, from the left of its square. */
  middle({ name, turn }) {
    const columns = LOADS[name].turns[turn].map(([x]) => x);
    return (Math.min(...columns) + Math.max(...columns) + 1) / 2;
  }

  /** The crane has let the load go. Return how many rows it fell. */
  land(game) {
    const fallen = this.at ? game.load.y - this.at.y : 0;
    const tops = new Map();
    for (const [x, y] of game.crates()) tops.set(x, Math.min(y, tops.get(x) ?? Infinity));
    this.trail = { tops, fallen, x: this.trolley, age: 0 };
    this.shake = fallen > 2 && !calm.matches ? 3 : 0;
    this.at = null;
    this.trolley = COLUMNS + 2;
    return fallen;
  }

  /** Let a text rise from a row and fade away. */
  note(text, y) {
    this.notes.push({ text, y, age: 0 });
  }

  draw(game) {
    const { pen, wall, rail, width, height } = this;
    pen.drawImage(this.backdrop(game.level), 0, 0, width, height);
    pen.save();
    pen.translate(wall, rail);
    if (game.load) this.drawLight(game);
    if (game.rows.slice(0, RIM + 3).flat().some(Boolean)) this.drawWarning();
    this.drawRows(game);
    if (this.trail) this.drawTrail();
    this.drawCrane(game);
    for (const note of this.notes) this.drawNote(note);
    pen.restore();
  }

  drawCrate(name, x, y) {
    const { cell } = this;
    this.pen.drawImage(this.crates[name], x * cell, y * cell, cell, cell);
  }

  /** A lamp on the crane shows where the load will land. */
  drawLight(game) {
    const { pen, cell } = this;
    const { depth } = game;
    if (!depth) return;
    const lowest = new Map();
    for (const [x, y] of game.crates()) lowest.set(x, Math.max(y, lowest.get(x) ?? 0));
    for (const [x, y] of lowest) {
      const [from, to] = [(y + 1) * cell, (y + 1 + depth) * cell];
      fillRect(pen, shades(pen, [0, from, 0, to], "#ffd86b08", "#ffd86b38"), x * cell, from, cell, to - from);
      fillRect(pen, "#ffe9a0e6", x * cell + 1, to - 2, cell - 2, 2);
    }
  }

  /** A red light says that the hold is almost full. */
  drawWarning() {
    const { pen, cell } = this;
    fillRect(pen, shades(pen, [0, RIM * cell, 0, (RIM + 3) * cell], "#ff3a1c8c", "#ff3a1c00"), 0, RIM * cell, COLUMNS * cell, 3 * cell);
  }

  /** Full rows flash and leave through the side of the ship. After that, those above them come down. */
  drawRows({ rows, full, shipping }) {
    const { pen, cell } = this;
    const time = full.length ? 1 - shipping / SHIPPING : 0;
    const gone = part(time, 0.2, 0.7) ** 2 * (COLUMNS + 1);
    const down = part(time, 0.7, 1) ** 2;
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, COLUMNS * cell, (RIM + ROWS) * cell);
    pen.clip();
    pen.translate(0, Math.round(this.shake));
    rows.forEach((row, y) => {
      const turn = full.indexOf(y);
      const aside = turn < 0 ? 0 : turn % 2 ? -gone : gone;
      const lower = turn < 0 ? full.filter((other) => other > y).length * down : 0;
      row.forEach((name, x) => name && this.drawCrate(name, x + aside, y + lower));
      if (turn >= 0) fillRect(pen, `rgb(255 255 255 / ${75 * part(time, 0, 0.2) * (1 - part(time, 0.2, 0.6))}%)`, aside * cell, y * cell, COLUMNS * cell, cell);
    });
    pen.restore();
  }

  /** What is left of a fall for a moment: streaks, and the empty rope. */
  drawTrail() {
    const { pen, cell } = this;
    const { tops, fallen, x, age } = this.trail;
    pen.globalAlpha = 1 - age / 11;
    drawLines(pen, "#dfe6ee", 1.5, [[x * cell, 0, x * cell, (Math.min(...tops.values()) * cell * (11 - age)) / 11]]);
    for (const [column, y] of fallen > 1 ? tops : []) {
      fillRect(pen, shades(pen, [0, (y - fallen) * cell, 0, y * cell], "#ffffff00", "#ffffff66"), column * cell + 2, (y - fallen) * cell, cell - 4, fallen * cell);
    }
    pen.globalAlpha = 1;
  }

  drawCrane({ load }) {
    const { pen, cell, rail } = this;
    const x = this.trolley * cell;
    const wheels = -rail * 0.2;

    if (load && this.at) {
      const places = LOADS[load.name].turns[load.turn].map(([column, row]) => [this.at.x + column, this.at.y + row]);
      const columns = places.map(([column]) => column);
      const ends = [Math.min(...columns), Math.max(...columns)].map((end) => [
        (end + 0.5) * cell,
        Math.min(...places.filter(([column]) => column === end).map(([, row]) => row)) * cell,
      ]);
      const highest = Math.min(...places.map(([, row]) => row));
      const hook = [(this.at.x + this.middle(load)) * cell, Math.max(0.15, highest - 0.75) * cell]; // never above the trolley
      drawLines(pen, "#1c2430", 3.5, [[x, wheels, ...hook], ...ends.map((end) => [...hook, ...end])]);
      drawLines(pen, "#e8edf3", 1.5, [[x, wheels, ...hook], ...ends.map((end) => [...hook, ...end])]);
      this.drawHook(...hook);
      for (const place of places) this.drawCrate(load.name, ...place);
    } else {
      this.drawHook(x, cell * 0.5);
    }

    // the trolley
    const [wide, high] = [cell * 1.7, rail * 0.62];
    pen.beginPath();
    pen.roundRect(x - wide / 2, wheels - high * 0.72, wide, high, cell * 0.12);
    pen.fillStyle = shades(pen, [0, wheels - high * 0.72, 0, wheels + high * 0.28], "#8fa7c4", "#46628a", "#263a59");
    pen.fill();
    pen.strokeStyle = "#141d2c";
    pen.lineWidth = 1;
    pen.stroke();
    fillRect(pen, "#bfe6ff", x - wide * 0.36, wheels - high * 0.5, wide * 0.26, high * 0.42);
    for (const side of [-0.32, 0.32]) {
      pen.beginPath();
      pen.arc(x + side * wide, wheels + high * 0.34, cell * 0.11, 0, 2 * Math.PI);
      pen.fillStyle = "#141d2c";
      pen.fill();
    }
  }

  drawHook(x, y) {
    const { pen, cell } = this;
    pen.beginPath();
    pen.roundRect(x - cell * 0.2, y - cell * 0.16, cell * 0.4, cell * 0.32, cell * 0.08);
    pen.fillStyle = shades(pen, [x - cell * 0.2, 0, x + cell * 0.2, 0], "#ff8a70", "#d63a28", "#8f1d12");
    pen.fill();
    pen.strokeStyle = "#4b0f08";
    pen.lineWidth = 1;
    pen.stroke();
  }

  drawNote({ text, y, age }) {
    const { pen, cell } = this;
    pen.globalAlpha = 1 - part(age, 35, 60);
    pen.font = `bold ${Math.round(cell * 1.05)}px "Trebuchet MS", Tahoma, sans-serif`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.lineJoin = "round";
    pen.lineWidth = cell * 0.22;
    pen.strokeStyle = "#0b1a38";
    pen.fillStyle = "#ffe27a";
    const place = [(COLUMNS / 2) * cell, (y - 1.2 * part(age, 0, 60)) * cell];
    pen.strokeText(text, ...place);
    pen.fillText(text, ...place);
    pen.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- the truck

/** The next load waits on a truck. When the crane takes it, another truck comes. */
export class Truck {
  constructor(cell) {
    this.cell = cell;
    Object.assign(this, sheet(Math.round(cell * 7.5), Math.round(cell * 5.3)));
    this.crates = crateSet(cell);
    this.way = 0;
  }

  step({ next, bag }) {
    if (this.load !== next || this.left !== bag.length) this.way = 1;
    Object.assign(this, { load: next, left: bag.length });
    this.way *= 0.84;
  }

  draw() {
    const { pen, cell, width, height } = this;
    const road = cell * 4.85;
    fillRect(pen, shades(pen, [0, 0, 0, road], "#8fc3f2", "#e9f5fe"), 0, 0, width, road);
    fillRect(pen, shades(pen, [0, road, 0, height], "#8b8d92", "#5e6065"), 0, road, width, height - road);
    const far = Math.round(this.way * width);
    if (this.way > 0.01) this.drawTruck(far - width);
    this.drawTruck(far, this.load);
  }

  drawTruck(x, load) {
    const { pen, cell } = this;
    const box = (style, left, top, wide, high, round = 0) => {
      pen.beginPath();
      pen.roundRect(x + left * cell, top * cell, wide * cell, high * cell, round * cell);
      pen.fillStyle = style;
      pen.fill();
    };
    const wheel = (left) => {
      for (const [radius, style] of [[0.46, "#23262b"], [0.22, "#c9ced6"]]) {
        pen.beginPath();
        pen.arc(x + left * cell, 4.5 * cell, radius * cell, 0, 2 * Math.PI);
        pen.fillStyle = style;
        pen.fill();
      }
    };
    const paint = shades(pen, [0, 2.3 * cell, 0, 4.4 * cell], "#ffd65c", "#f0a81c", "#b87406");
    box("#3a3f47", 0.5, 4.05, 6.8, 0.3); // the frame
    box(shades(pen, [0, 3.8 * cell, 0, 4.1 * cell], "#b9c0ca", "#6d7683"), 1.85, 3.8, 5.45, 0.3, 0.05); // the bed
    box(paint, 0.2, 2.35, 1.5, 2, 0.28); // the cab
    box("#24415f", 0.36, 2.6, 0.95, 0.75, 0.12);
    box("#a9d6f5", 0.36, 2.6, 0.95, 0.36, 0.12);
    box("#fff7c2", 0.2, 3.72, 0.22, 0.28, 0.08);
    for (const left of [0.98, 5.3, 6.35]) wheel(left);
    if (!load) return;
    const places = LOADS[load].turns[0];
    const [columns, rows] = [0, 1].map((axis) => places.map((crate) => crate[axis]));
    const wide = Math.max(...columns) - Math.min(...columns) + 1;
    const left = x + (1.85 + (5.45 - wide) / 2 - Math.min(...columns)) * cell;
    const top = (3.8 - 1 - Math.max(...rows)) * cell;
    for (const [column, row] of places) pen.drawImage(this.crates[load], left + column * cell, top + row * cell, cell, cell);
  }
}
