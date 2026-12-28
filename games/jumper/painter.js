// Draws the world of a level.

import { AIRMAIL } from "./items.js";
import { ROWS, TILE, VIEW } from "./room.js";
import { PLACES, drawDistance } from "./scenery.js";
import { picture } from "./sprites.js";
import { box, disc, write } from "./writing.js";

const TURNING = [1, 2, 1, 0, 0, 0, 0, 0, 0, 0]; // a stamp turns, but most of the time it shows its heart
const BOUNCE = [0, 3, 5, 6, 6, 5, 4, 3, 2, 1, 0, 0]; // how high a tile jumps that was hit from below

/** The pictures that belong to the scenery, by their character in the map, with their place in the tile. */
const DECOR = {
  f: { name: "flowers", low: 16 },
  y: { name: "bush", low: 16 },
  S: { name: "sign", low: 16 },
  l: { name: "lamp", low: 16, glow: 8 },
  c: { name: "crystal", low: 16 },
  W: { name: "window", low: 32 },
  T: { name: "torch", low: 16, frames: 2, glow: 6 },
  F: { name: "banner", low: 16 },
};

export function drawWorld(at, world) {
  const { room, hero, age } = world;
  const camera = Math.round(room.camera);
  drawDistance(at, room.theme, camera, age);
  at.save();
  at.translate(-camera, world.quake ? (world.quake % 4) - 2 : 0);
  for (const { character, column, row } of room.decor) if (near(column * TILE, camera)) drawDecor(at, DECOR[character], column, row, world);
  drawTrunks(at, room, camera);
  const [behind, before] = [room.things.filter((thing) => thing.behind), room.things.filter((thing) => !thing.behind)];
  for (const thing of behind) drawThing(at, thing, world);
  if (hero.behind) drawHero(at, world);
  drawTiles(at, world, camera);
  for (const thing of before) drawThing(at, thing, world);
  if (!hero.behind) drawHero(at, world);
  for (const { text, x, y, age: old } of world.notes) write(at, text, x, y - 10 - old * 0.6, { align: "centre" });
  if (!world.scene && world.entrance) drawHint(at, hero, age);
  at.restore();
}

const near = (x, camera) => x > camera - 3 * TILE && x < camera + VIEW + 2 * TILE;

/** Draw a picture that stands with its middle on a point. */
function stand(at, image, middle, feet) {
  at.drawImage(image, Math.round(middle - image.width / 2), Math.round(feet - image.height));
}

function drawDecor(at, decor, column, row, { room, age }) {
  if (!decor) return;
  const name = decor.frames ? `${decor.name}-${((age >> 3) + column) % decor.frames}` : decor.name;
  const image = picture(name, { palette: room.theme });
  const [middle, feet] = [(column + 0.5) * TILE, row * TILE + decor.low];
  if (decor.glow) drawGlow(at, middle, feet - image.height + decor.glow, 24 + Math.round(2 * Math.sin(age / 9 + column)));
  stand(at, image, middle, feet);
}

/** The light around a lamp. */
function drawGlow(at, x, y, radius) {
  at.save();
  at.globalAlpha = 0.09;
  for (const size of [radius, radius * 0.7, radius * 0.4]) disc(at, "#ffc85a", x, y, Math.round(size));
  at.restore();
}

// ---------------------------------------------------------------- tiles

function drawTiles(at, world, camera) {
  const { room, age } = world;
  const first = Math.floor(camera / TILE) - 1;
  for (let row = 0; row < ROWS; row++) {
    for (let column = first; column <= first + VIEW / TILE + 2; column++) {
      const character = room.at(column, row);
      if (character === " ") continue;
      const bump = world.bumps.find((tile) => tile.column === column && tile.row === row);
      drawTile(at, room, character, column, row, age, column * TILE, row * TILE - (bump ? BOUNCE[bump.age] : 0));
    }
  }
}

function drawTile(at, room, character, column, row, age, x, y) {
  const show = (name, options) => at.drawImage(picture(name, options), x, y);
  const { theme } = room;
  if (character === "#") drawGround(at, room, column, row, x, y);
  else if (character === "=") show("block", { palette: `${theme} blocks` });
  else if ("X%$".includes(character)) show("crate");
  else if ("?!".includes(character)) show(`parcel-${[0, 0, 0, 0, 1, 2, 1, 0][(age >> 3) % 8]}`);
  else if (character === "u") show("empty");
  else if (character === "-") drawBoard(at, room, column, row, x, y);
  else if (character === "^") show(room.at(column - 1, row) !== "^" ? "crown-left" : room.at(column + 1, row) !== "^" ? "crown-right" : "crown", { palette: theme });
  else if (character === "o") at.drawImage(picture(`stamp-${TURNING[((age >> 3) + column) % TURNING.length]}`), x + 2, y + 1);
  else if (character === "~") drawLiquid(at, PLACES[theme].liquid, room.at(column, row - 1) === "~", x, y, age);
  else if ("<>".includes(character)) drawBelt(at, character === ">" ? 1 : -1, x, y, age);
  else if (character === "{") show("tube", { palette: "glass" });
  else if (character === "[" || /\d/.test(character)) show("tube-mouth", { palette: "glass", upsideDown: "{[".includes(room.at(column, row - 1)) });
}

function drawGround(at, room, column, row, x, y) {
  const { ground, top } = PLACES[room.theme];
  const outside = (x, y) => x < 0 || x * TILE >= room.width || y < 0 || y >= ROWS;
  const same = (dx, dy) => outside(column + dx, row + dy) || room.at(column + dx, row + dy) === "#";
  at.drawImage(picture(ground, { palette: room.theme }), x, y);
  if (!same(0, -1)) {
    if (top) at.drawImage(picture(top, { palette: room.theme }), x, y);
    box(at, "k", x, y - (top === "turf" ? 1 : 0), TILE, 1);
  }
  if (!same(0, 1)) box(at, "k", x, y + 15, TILE, 1);
  if (!same(-1, 0)) box(at, "k", x, y, 1, TILE);
  if (!same(1, 0)) box(at, "k", x + 15, y, 1, TILE);
}

function drawBoard(at, room, column, row, x, y) {
  at.drawImage(picture("board"), x, y);
  if (room.at(column - 1, row) !== "-") box(at, "k", x, y, 1, 6);
  if (room.at(column + 1, row) !== "-") box(at, "k", x + 15, y, 1, 6);
}

function drawLiquid(at, [deep, shallow, foam], covered, x, y, age) {
  if (covered) {
    box(at, deep, x, y, TILE, TILE);
    return;
  }
  for (let dx = 0; dx < TILE; dx++) {
    const top = 4 + Math.round(1.6 * Math.sin((x + dx) / 5 + age / 14));
    box(at, foam, x + dx, y + top, 1, 2);
    box(at, shallow, x + dx, y + top + 2, 1, 4);
    box(at, deep, x + dx, y + top + 6, 1, 10 - top);
  }
}

/** The arrows on a belt move as fast as the belt. */
function drawBelt(at, way, x, y, age) {
  at.drawImage(picture("belt"), x, y);
  const shift = Math.floor(age * 0.6) % 8;
  for (let dy = 0; dy < 6; dy++) {
    const slant = Math.round(Math.abs(dy - 2.5));
    for (let dx = 0; dx < TILE; dx++) {
      const place = way > 0 ? dx : TILE - 1 - dx;
      if ((place + slant - shift + 8) % 8 < 2) box(at, "a", x + dx, y + 1 + dy, 1, 1);
    }
  }
}

const trunks = new WeakMap(); // the trunks of a room

/** Every treetop has a trunk, and a broad one has two. */
function findTrunks(room) {
  const found = [];
  room.rows.forEach((line, row) => {
    for (const { 0: crown, index } of line.matchAll(/\^+/g)) {
      const parts = crown.length > 8 ? [0.25, 0.75] : [0.5];
      for (const part of parts) found.push({ x: Math.round((index + crown.length * part) * TILE - TILE / 2), row });
    }
  });
  return found;
}

function drawTrunks(at, room, camera) {
  if (!trunks.has(room)) trunks.set(room, findTrunks(room));
  for (const { x, row } of trunks.get(room)) {
    if (!near(x, camera)) continue;
    for (let y = row * TILE + 8; y < ROWS * TILE; y += TILE) at.drawImage(picture("trunk", { palette: "shade" }), x, y);
  }
}

// ---------------------------------------------------------------- things

function drawThing(at, thing, { age, room }) {
  if (thing.look === "balloon") drawBalloon(at, thing);
  if (thing.look === "gondola") drawRopes(at, thing);
  if (thing.look === "giant-stamp") drawRail(at, thing);
  if (thing.spots) drawChain(at, thing);
  if (!thing.look || thing.look === "balloon" || (thing.dazed && age % 4 < 2)) return;
  const palette = PLACES[room.theme].dark ? "dark" : "plain";
  const image = picture(thing.look, { palette, mirrored: thing.facing > 0, upsideDown: thing.upsideDown, quarters: thing.quarters });
  const shake = thing.loose && thing.loose < 22 ? (age >> 1) % 2 : 0;
  stand(at, image, thing.middle + shake, thing.feet);
}

/** While the hero cannot be hurt, the picture blinks or changes its colours. */
function drawHero(at, world) {
  const { hero, age } = world;
  if (hero.immune && age % 6 < 3) return;
  const quick = hero.express > 90 ? 2 : 3;
  const palette = hero.express ? ["plain", "hot1", "hot2", "hot3"][(age >> quick) % 4] : hero.power === AIRMAIL ? "airmail" : "plain";
  stand(at, picture(hero.look, { palette, mirrored: hero.facing < 0 }), hero.middle, hero.feet);
  if (hero.pose === "give") stand(at, picture("envelope"), hero.middle + 14, hero.feet - 2);
}

/** A little arrow shows that this tube can be entered. */
function drawHint(at, hero, age) {
  const [x, y] = [Math.round(hero.middle), Math.round(hero.y) - 22 + ((age >> 3) % 2)];
  for (let row = 0; row < 8; row++) {
    const half = row < 4 ? 2 : 8 - row;
    box(at, "k", x - half - 1, y + row, 2 * half + 2, 2);
  }
  for (let row = 1; row < 8; row++) {
    const half = row < 4 ? 1 : 7 - row;
    box(at, "y", x - half, y + row, 2 * half, 1);
  }
}

function drawChain(at, { spots, middle, y }) {
  box(at, "k", middle - 5, y + 3, 10, 10);
  box(at, "A", middle - 4, y + 4, 8, 8);
  box(at, "a", middle - 3, y + 5, 3, 3);
  spots.forEach((spot, index) => {
    const image = picture(index < spots.length - 1 ? "link" : "lantern");
    at.drawImage(image, Math.round(spot.x - 4), Math.round(spot.y - 4));
  });
}

/** A gondola hangs on a rope, or runs along one. */
function drawRopes(at, { x, y, right, wide, home }) {
  const top = Math.round(y) - 26;
  const middle = Math.round((x + right) / 2);
  if (wide) box(at, "k", Math.round(home.x) - wide, top, right - x + 2 * wide, 2);
  else box(at, "k", middle - 1, 0, 2, top);
  for (let step = 0; step < 26; step++) {
    const spread = Math.round((step * 17) / 26);
    box(at, "k", middle - 1 - spread, top + step, 2, 1);
    box(at, "k", middle - 1 + spread, top + step, 2, 1);
  }
  box(at, "k", middle - 4, top - 3, 8, 7);
  box(at, "y", middle - 3, top - 2, 6, 5);
}

/** The giant stamp hangs on a chain, and the chain runs along a rail. */
function drawRail(at, { middle, y, home }) {
  const [x, top] = [Math.round(middle), 3 * TILE];
  box(at, "k", home - 201, top - 1, 402, 6);
  box(at, "#747a9a", home - 200, top, 400, 2);
  box(at, "#54487c", home - 200, top + 2, 400, 2);
  box(at, "k", x - 7, top - 2, 14, 9);
  box(at, "A", x - 6, top - 1, 12, 7);
  box(at, "a", x - 5, top, 10, 2);
  for (let link = top + 7; link < y + 4; link += 5) {
    box(at, "k", x - 3, link, 6, 5);
    box(at, link % 2 ? "a" : "A", x - 1, link, 2, 5);
  }
}

const STRIPES = [["#f58634", "#d9642a", "#ffab5e"], ["#fff8e7", "#d8cfd8", "#ffffff"]];
let envelope = null;

/** The envelope of the balloon: round, with stripes from top to bottom. */
function makeEnvelope() {
  const [radius, high] = [30, 68];
  const canvas = new OffscreenCanvas(2 * radius + 2, high + 1);
  const at = canvas.getContext("2d");
  const half = (y) => (y < radius ? Math.sqrt(radius ** 2 - (radius - y) ** 2) : radius * Math.cos(((y - radius) / (high - radius)) * 1.22));
  for (let y = 0; y < high; y++) {
    const width = half(y + 0.5);
    for (let x = -Math.round(width) - 1; x <= Math.round(width); x++) {
      const across = (x + 0.5) / width; // from -1 to 1
      const edge = Math.abs(x + 0.5) > width - 1 || y === 0 || y === high - 1;
      const stripe = Math.floor(((Math.asin(Math.max(-1, Math.min(1, across))) / Math.PI + 0.5) * 7) % 7);
      const [base, dark, light] = STRIPES[stripe % 2];
      box(at, edge ? "k" : across > 0.55 ? dark : across < -0.45 && across > -0.8 && y < 34 ? light : base, radius + 1 + x, y, 1, 1);
    }
  }
  const letter = picture("envelope");
  at.drawImage(letter, radius + 1 - letter.width / 2, 24);
  return canvas;
}

/** Draw the balloon with its basket, and the ladder that hangs from it. */
export function drawBalloon(at, { middle, y, feet, sway = 0 }) {
  envelope ??= makeEnvelope();
  const x = Math.round(middle);
  const top = Math.round(y + sway);
  for (let rung = top; rung < feet; rung += 8) {
    box(at, "k", x - 5, rung, 10, 3);
    box(at, "l", x - 4, rung + 1, 8, 1);
  }
  for (const side of [-6, 4]) {
    box(at, "k", x + side, top, 2, feet - top);
    box(at, "l", x + side, top, 1, feet - top);
  }
  for (const side of [-11, -5, 4, 10]) box(at, "k", x + side, top - 24, 1, 14);
  stand(at, picture("basket"), x, top + 1);
  at.drawImage(envelope, x - 31, top - 88);
}
