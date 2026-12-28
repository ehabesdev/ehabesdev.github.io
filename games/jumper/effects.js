// The short sounds, by their names in the world. Notes are [frequency, seconds, last frequency].

import { hiss } from "./music.js";

const square = (loudness, ...notes) => () => tones(notes, { wave: "square", loudness });
const triangle = (loudness, ...notes) => () => tones(notes, { wave: "triangle", loudness });

/** Noise that slides from one frequency to another. */
const noise = (loudness, length, from, to) => () => {
  const { output } = sound;
  const level = output.context.createGain();
  const at = output.context.currentTime;
  level.gain.setValueAtTime(loudness, at);
  level.gain.exponentialRampToValueAtTime(0.001, at + length);
  level.connect(output);
  hiss(level, at, length, from, to);
};

const both = (...sounds) => () => sounds.forEach((play) => play());

const EFFECTS = {
  jump: square(0.035, [260, 0.13, 560]),
  "jump-tall": square(0.035, [190, 0.15, 430]),
  stamp: square(0.03, [1175, 0.035], [1568, 0.035], [2093, 0.09]),
  bump: triangle(0.2, [150, 0.07, 85]),
  smash: both(noise(0.35, 0.22, 1400, 300), triangle(0.2, [180, 0.12, 60])),
  stomp: square(0.05, [420, 0.05, 210], [210, 0.06, 90]),
  kick: square(0.05, [380, 0.05, 900]),
  knock: square(0.045, [720, 0.05, 340], [340, 0.08, 120]),
  appear: square(0.03, [392, 0.05], [523, 0.05], [659, 0.05], [784, 0.05], [988, 0.09]),
  power: square(0.035, [440, 0.06], [554, 0.06], [659, 0.06], [880, 0.06], [1109, 0.06], [1319, 0.14]),
  shrink: square(0.045, [620, 0.08, 420], [420, 0.08, 270], [270, 0.14, 150]),
  life: square(0.035, [784, 0.07], [988, 0.07], [1175, 0.07], [1568, 0.14], [1319, 0.07], [1568, 0.18]),
  tube: both(noise(0.3, 0.5, 300, 2400), triangle(0.12, [330, 0.4, 130])),
  throw: noise(0.3, 0.14, 1200, 3600),
  ember: noise(0.14, 0.22, 500, 1500),
  error: square(0.035, [233, 0.07], [0, 0.03], [175, 0.12]),
  creak: triangle(0.12, [170, 0.05, 140], [140, 0.06, 185]),
  lever: both(noise(0.25, 0.08, 2600, 900), square(0.04, [330, 0.04], [196, 0.1])),
  slam: both(noise(0.5, 0.4, 700, 90), triangle(0.35, [120, 0.3, 40])),
  mailbox: triangle(0.2, [1319, 0.09], [1047, 0.09], [1568, 0.2]),
  ladder: triangle(0.2, [523, 0.05], [784, 0.09]),
  tick: triangle(0.09, [1760, 0.02]),
  hurry: square(0.04, [880, 0.09], [0, 0.05], [880, 0.09], [0, 0.05], [1175, 0.18]),
  fixed: square(0.04, [523, 0.07], [659, 0.07], [784, 0.07], [1047, 0.2]),
};

export function playEffect(name) {
  EFFECTS[name]?.();
}
