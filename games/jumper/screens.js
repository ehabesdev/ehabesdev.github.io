// The screens before and after a level, and the line of numbers at the top.

import { VIEW, TILE } from "./room.js";
import { drawBalloon } from "./painter.js";
import { drawDistance } from "./scenery.js";
import { picture } from "./sprites.js";
import { box, write } from "./writing.js";

const MIDDLE = VIEW / 2;
const HIGH = 240;
const FLAMES = ["#fff3b0", "#ffe27a", "#ffd34d", "#ffb83d", "#f99a35", "#f27a33", "#dd5a3a"]; // from the top of a letter down
const PAPER = "#fdf3dc";
const INK = "#5a4a6a";

export const points = (score) => `${score}`.padStart(6, "0");
const blink = (age) => age % 50 < 32;

export function drawNumbers(at, { trip, seconds, age, scene }) {
  at.drawImage(picture("mark-hero"), 8, 8);
  write(at, `*${trip.lives}`, 20, 8);
  at.drawImage(picture("mark-stamp"), 62, 8);
  write(at, `*${`${trip.stamps}`.padStart(2, "0")}`, 72, 8);
  write(at, points(trip.score), 160, 8, { align: "right" });
  at.drawImage(picture("mark-clock"), 206, 8);
  const hurry = !scene && seconds <= 30 && age % 30 < 15;
  write(at, `${seconds}`.padStart(3, "0"), 248, 8, { align: "right", colour: hurry ? "#ff6b5e" : undefined });
}

export function drawPause(at) {
  dim(at);
  write(at, "PAUSED", MIDDLE, 104, { align: "centre", size: 2, colour: FLAMES });
}

function dim(at) {
  at.save();
  at.globalAlpha = 0.55;
  box(at, "#140f24", 0, 0, VIEW, HIGH);
  at.restore();
}

/** The hero walks through the meadow, and the letters of the title hop one after the other. */
export function drawTitle(at, { age, best }) {
  const camera = age * 0.8;
  drawDistance(at, "meadow", camera, age);
  drawBalloon(at, { middle: 330 - ((age * 0.35) % 440), y: 118, feet: 150, sway: Math.sin(age / 40) * 3 });
  for (let x = -(camera % TILE); x < VIEW; x += TILE) {
    for (const y of [208, 224]) at.drawImage(picture("earth", { palette: "meadow" }), Math.round(x), y);
    at.drawImage(picture("turf", { palette: "meadow" }), Math.round(x), 208);
  }
  box(at, "k", 0, 207, VIEW, 1);
  for (const [name, place] of [["flowers", 20], ["bush", 120], ["sign", 230], ["flowers", 300], ["bush", 372]]) {
    const image = picture(name);
    at.drawImage(image, Math.round(((place - camera) % 420) + (camera % 420 > place + 40 ? 420 : 0)), 208 - image.height);
  }
  at.drawImage(picture(`small-${["walk1", "walk2", "walk3", "walk2"][(age >> 3) % 4]}`), 84, 192);

  const hop = (delay) => (index) => -7 * Math.max(0, Math.sin(age / 9 - index * 0.55 - delay)) * (age % 190 < 60 + index * 5 ? 1 : 0);
  write(at, "SUPER", MIDDLE - 48, 28, { align: "centre", size: 2, colour: "#fff8e7", wave: hop(0) });
  for (const [dx, dy, colour, outline] of [[2, 4, "#1c4f8f", "#1c4f8f"], [0, 0, FLAMES]]) {
    write(at, "JUMPER", MIDDLE + dx, 46 + dy, { align: "centre", size: 4, colour, outline, wave: hop(1) });
  }
  write(at, "THE LITTLE COURIER", MIDDLE, 92, { align: "centre", outline: "#1c4f8f" });
  if (blink(age)) write(at, "PRESS ENTER", MIDDLE, 136, { align: "centre" });
  write(at, `BEST ${points(best)}`, MIDDLE, 222, { align: "centre" });
}

/** The address on an envelope tells where the way leads. */
export function drawCard(at, { number, name, trip, age }) {
  box(at, "#120d20", 0, 0, VIEW, HIGH);
  const [x, y] = [44, 48 + Math.round(60 * Math.max(0, 1 - age / 14) ** 2)];
  const [wide, high] = [168, 96];
  box(at, PAPER, x, y, wide, high);
  for (let dx = 0; dx < wide; dx += 8) {
    const colour = ["#dd3f4a", PAPER, "#3a78d8", PAPER][(dx / 8) % 4];
    for (let row = 0; row < 5; row++) {
      box(at, colour, x + Math.min(dx + row, wide - 8), y + row, 8, 1);
      box(at, colour, x + Math.min(dx + 5 - row, wide - 8), y + high - 1 - row, 8, 1);
    }
  }
  const stamp = picture("stamp-0");
  at.drawImage(stamp, x + wide - 36, y + 12, stamp.width * 2, stamp.height * 2);
  for (const ring of [15, 12]) circle(at, "#8c7fa6", x + wide - 44, y + 34, ring);
  for (let line = 0; line < 3; line++) box(at, "#8c7fa6", x + wide - 78, y + 28 + 5 * line, 22, 1);
  const plain = { colour: INK, outline: PAPER };
  write(at, `ROUTE ${number}`, x + 12, y + 14, plain);
  write(at, "TO", x + 12, y + 50, plain);
  name.split(/ (?=THE POST)/).forEach((part, line) => {
    write(at, part, x + 12, y + 62 + 12 * line, { ...plain, colour: "#2b1d3a" });
  });
  at.drawImage(picture("small-stand"), MIDDLE - 26, 164);
  write(at, `* ${trip.lives}`, MIDDLE - 2, 170);
}

function circle(at, colour, x, y, radius) {
  for (let step = 0; step < 6 * radius; step++) {
    const angle = (step / (3 * radius)) * Math.PI;
    box(at, colour, Math.round(x + Math.cos(angle) * radius), Math.round(y + Math.sin(angle) * radius), 1, 1);
  }
}

export function drawGameOver(at, { trip, record, age }) {
  box(at, "#120d20", 0, 0, VIEW, HIGH);
  write(at, "RETURN TO SENDER", MIDDLE, 64, { align: "centre", colour: "#a79bc4" });
  write(at, "GAME OVER", MIDDLE, 84, { align: "centre", size: 2, colour: FLAMES });
  write(at, `SCORE ${points(trip.score)}`, MIDDLE, 122, { align: "centre" });
  if (record && blink(age)) write(at, "A NEW BEST!", MIDDLE, 138, { align: "centre", colour: "#ffd34d" });
  at.drawImage(picture("small-fall"), MIDDLE - 8, 164);
}

/** The letter that was carried through all levels is short. */
export function drawEnd(at, { trip, record, age }) {
  box(at, "#1b1640", 0, 0, VIEW, HIGH);
  for (let star = 0; star < 70; star++) if ((star + (age >> 4)) % 9) box(at, star % 4 ? "#7f78c0" : "#fff8e7", (star * 97) % VIEW, (star * 53) % HIGH, 1, 1);
  const rise = Math.round(130 * Math.max(0, 1 - age / 40) ** 2);
  box(at, "#cbbf9f", 31, 25 + rise, 200, 112);
  box(at, PAPER, 28, 22 + rise, 200, 112);
  for (const y of [54, 82, 100, 118]) box(at, "#e6dabc", 38, y + rise, 180, 1);
  const ink = { colour: INK, outline: PAPER };
  write(at, "DEAR CAT,", 42, 45 + rise, ink);
  write(at, "HELLO, WORLD!".slice(0, Math.max(0, (age - 50) >> 3)), 42, 64 + rise, { size: 2, colour: "#dd3f4a", outline: PAPER });
  write(at, "COME OUT AND PLAY.", 42, 91 + rise, ink);
  write(at, "YOUR FRIENDS", 42, 109 + rise, ink);
  if (age < 190) return;
  at.drawImage(picture("small-give"), 178, 118);
  at.drawImage(picture(`cat-${2 + ((age >> 3) % 2)}`), 198, 116);
  write(at, "THE END", MIDDLE, 154, { align: "centre", size: 2, colour: FLAMES });
  write(at, `SCORE ${points(trip.score)}`, MIDDLE, 182, { align: "centre" });
  if (record && blink(age)) write(at, "A NEW BEST!", MIDDLE, 198, { align: "centre", colour: "#ffd34d" });
  write(at, "THANK YOU FOR PLAYING", MIDDLE, 220, { align: "centre", colour: "#a79bc4" });
}

/** Black closes around a point, or opens. open goes from 0 to 1. */
export function drawIris(at, x, y, open) {
  if (open >= 1) return;
  const radius = Math.round(open * 280);
  for (let row = 0; row < HIGH; row += 2) {
    const half = Math.abs(row - y) < radius ? Math.round(Math.sqrt(radius ** 2 - (row - y) ** 2)) : 0;
    box(at, "#120d20", 0, row, Math.max(0, Math.round(x) - half), 2);
    box(at, "#120d20", Math.round(x) + half, row, VIEW, 2);
  }
}
