// Makes pictures from the letters in art.js.

import * as art from "./art.js";

/** Other colours for the same picture. */
const PALETTES = {
  plain: {},
  dark: { k: "#54487c" }, // where the usual outlines would not be seen
  airmail: { b: "#dd3f4a", o: "#fff8e7" }, // the hero as an airmail courier
  hot1: { b: "#ffd34d", o: "#dd3f4a" }, // the hero after an espresso
  hot2: { b: "#7ac74f", o: "#ffd34d" },
  hot3: { b: "#c07ad8", o: "#a8e6ea" },
  glass: { c: "rgb(168 230 234 / 45%)" },
  shade: { l: "#9a6248", n: "#7f4c40", N: "#553240", k: "#38233f" }, // the trunks stand behind everything
};

const drawings = {}; // the letters of every picture by its name

function read(sheets, mirror = false) {
  for (let index = 0; index < sheets.length; index += 2) {
    const rows = lines(sheets[index + 1]).map((row) => row.split(" "));
    sheets[index].split(" ").forEach((name, column) => {
      drawings[name] = rows.map((row) => row[column] + (mirror ? reverse(row[column]) : ""));
    });
  }
}

const lines = (text) => text.split("\n").slice(1, -1);
const reverse = (row) => [...row].reverse().join("");

read(art.HALVES, true);
for (const sheets of [art.HERO, art.ENEMIES, art.ITEMS, art.FIXTURES, art.TILES, art.DECOR, art.LETTERS]) read(sheets);

// Put the hero together.
for (const [pose, parts] of Object.entries(art.TALL_POSES)) drawings[pose] = parts.flatMap((part) => drawings[part]);
for (const pose of Object.keys(drawings)) if (/^(small|tall)-/.test(pose)) drawings[pose] = [...drawings.head, ...drawings[pose]];

/** Set the colours of a place. */
export function addPalette(name, colours) {
  PALETTES[name] = colours;
}

const pictures = new Map();

/** A picture by its name. It can be mirrored, upside down, or turned by quarters. */
export function picture(name, { palette = "plain", mirrored = false, upsideDown = false, quarters = 0 } = {}) {
  const key = [name, palette, mirrored, upsideDown, quarters].join();
  if (!pictures.has(key)) {
    let rows = drawings[name];
    if (mirrored) rows = rows.map(reverse);
    if (upsideDown) rows = rows.toReversed();
    for (let turn = 0; turn < quarters; turn++) rows = [...rows[0]].map((_, x) => rows.map((row) => row[x]).reverse().join(""));
    pictures.set(key, paint(rows, (letter) => PALETTES[palette][letter] ?? art.COLOURS[letter]));
  }
  return pictures.get(key);
}

/** A letter of the alphabet with an outline. Each of its seven rows can have its own colour. */
export function letter(character, colours, outline = art.COLOURS.k) {
  const key = [character, colours, outline].join();
  if (!pictures.has(key)) {
    const rows = drawings[character] ?? ["...."];
    const canvas = new OffscreenCanvas(rows[0].length + 2, 9);
    const context = canvas.getContext("2d");
    const dots = rows.flatMap((row, y) => [...row].map((dot, x) => ({ dot, x, y })).filter(({ dot }) => dot === "#"));
    context.fillStyle = outline;
    for (const { x, y } of dots) context.fillRect(x, y, 3, 3);
    for (const { x, y } of dots) {
      context.fillStyle = Array.isArray(colours) ? colours[y] : colours;
      context.fillRect(x + 1, y + 1, 1, 1);
    }
    pictures.set(key, canvas);
  }
  return pictures.get(key);
}

function paint(rows, colourOf) {
  const canvas = new OffscreenCanvas(rows[0].length, rows.length);
  const context = canvas.getContext("2d");
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      if (letter === ".") return;
      context.fillStyle = colourOf(letter);
      context.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}
