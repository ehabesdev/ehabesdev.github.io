// Plays the tunes. Nothing here is recorded: every note is made at the moment it is heard.

import { TUNES } from "./tunes.js";

const HALF_TONES = { c: 0, "c#": 1, d: 2, "d#": 3, eb: 3, e: 4, f: 5, "f#": 6, g: 7, "g#": 8, ab: 8, a: 9, "a#": 10, bb: 10, b: 11 };

/** How the voices sound: the share of the wave that is up, how loud it is, and how fast a note fades. */
const VOICES = {
  lead: { up: 0.25, loud: 0.05, fade: 0.5 },
  soft: { up: 0.5, loud: 0.018, fade: 0.25 },
  bell: { up: 0.5, loud: 0.04, fade: 0.9, echo: 3 },
  bass: { loud: 0.12, fade: 0.8 },
  drums: { loud: 0.05 },
};
const DRUMS = { k: { pitch: 110, length: 0.09 }, s: { noise: 1800, length: 0.09 }, h: { noise: 7000, length: 0.03 } };

const AHEAD = 0.12; // seconds that are planned in advance

/** The frequency of a note such as "f#4". */
function pitch(note) {
  const [, name, octave] = note.match(/^([a-g][#b]?)(\d)$/);
  return 440 * 2 ** ((HALF_TONES[name] - 9) / 12 + (octave - 4));
}

/** The steps of a voice: each has a note and the number of steps for which it sounds, or is empty. */
function read(notes) {
  const words = notes.split(/[\s|]+/).filter(Boolean);
  return words.map((word, index) => {
    if (word === "-" || word === ".") return null;
    let length = 1;
    while (words[index + length] === "-") length++;
    return { note: word, length };
  });
}

const scores = Object.fromEntries(
  Object.entries(TUNES).map(([name, tune]) => [name, { ...tune, voices: tune.voices.map(({ sound: voice, notes }) => ({ voice, steps: read(notes) })) }]),
);

export class Music {
  name = null;
  next = 0; // when the next step is due
  speed = 1;

  /** Start a tune, if it is not already playing. */
  play(name) {
    if (this.name === name) return;
    this.stop();
    this.name = name;
    this.at = 0;
  }

  stop() {
    this.name = null;
    this.rest();
  }

  /** Be silent, but go on from here later. */
  rest() {
    this.level?.disconnect();
    this.level = null;
  }

  /** Plan the notes that are due soon. The game calls this in every step. */
  beat() {
    const score = scores[this.name];
    if (!score) return;
    const { context } = sound.output;
    if (!this.level) {
      this.level = context.createBiquadFilter();
      Object.assign(this.level, { type: "lowpass" }).frequency.value = 4200; // softer than the bare waves
      this.level.connect(sound.output);
      this.next = context.currentTime + 0.05;
    }
    const step = score.step / this.speed;
    if (this.next < context.currentTime) this.next = context.currentTime + 0.05; // the page was hidden, and the clock went on
    for (; this.next < context.currentTime + AHEAD; this.next += step) {
      for (const { voice, steps } of score.voices) {
        const entry = steps[this.at % steps.length];
        if (entry) this.sing(voice, entry, step);
      }
      this.at++;
      if (score.once && this.at >= score.voices[0].steps.length) {
        this.name = null;
        return;
      }
    }
  }

  sing(voice, { note, length }, step) {
    const { up, loud, fade, echo } = VOICES[voice];
    if (voice === "drums") {
      drum(this.level, this.next, DRUMS[note], loud);
      return;
    }
    const time = length * step;
    tone(this.level, this.next, pitch(note), time, { up, loud, fade });
    if (echo) tone(this.level, this.next + echo * step, pitch(note), time, { up, loud: loud * 0.35, fade });
  }
}

/** Play one note. Without up it is a triangle, otherwise a pulse. */
function tone(target, at, frequency, time, { up, loud, fade }) {
  const { context } = target;
  const wave = context.createOscillator();
  const level = context.createGain();
  if (up) wave.setPeriodicWave(pulse(context, up));
  else wave.type = "triangle";
  wave.frequency.value = frequency;
  level.gain.setValueAtTime(0, at);
  level.gain.linearRampToValueAtTime(loud, at + 0.006);
  level.gain.exponentialRampToValueAtTime(loud * 0.3, at + 0.006 + fade);
  level.gain.setTargetAtTime(0, at + time * 0.9, 0.015);
  wave.connect(level).connect(target);
  wave.start(at);
  wave.stop(at + time + 0.1);
}

function drum(target, at, { pitch: low, noise, length }, loud) {
  const { context } = target;
  const level = context.createGain();
  level.gain.setValueAtTime(noise ? loud : loud * 3, at);
  level.gain.exponentialRampToValueAtTime(0.0005, at + length);
  level.connect(target);
  if (noise) {
    hiss(level, at, length, noise);
    return;
  }
  const wave = context.createOscillator();
  wave.frequency.setValueAtTime(low, at);
  wave.frequency.exponentialRampToValueAtTime(low / 3, at + length);
  wave.connect(level);
  wave.start(at);
  wave.stop(at + length);
}

let grains = null; // a second of noise

/** Noise around a frequency, which may slide to another one. */
export function hiss(target, at, length, from, to = from) {
  const { context } = target;
  if (!grains) {
    grains = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = grains.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  }
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  source.buffer = grains;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  source.connect(filter).connect(target);
  source.start(at);
  source.stop(at + length);
}

const pulses = new Map();

/** The wave of old consoles: up for a part of the time, and down for the rest. */
function pulse(context, up) {
  if (!pulses.has(up)) {
    const size = 24;
    const [real, imaginary] = [new Float32Array(size), new Float32Array(size)];
    for (let n = 1; n < size; n++) real[n] = (4 / (n * Math.PI)) * Math.sin(Math.PI * n * up);
    pulses.set(up, context.createPeriodicWave(real, imaginary));
  }
  return pulses.get(up);
}
