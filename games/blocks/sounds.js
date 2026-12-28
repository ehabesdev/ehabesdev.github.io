// The sounds and the music. Both are made while they play.

/** Play a tone that swells and fades away. It can slide to another frequency. */
function tone(frequency, length, { wave = "triangle", loudness = 0.2, to = frequency, after = 0, swell = 0.004 } = {}) {
  const { output } = sound;
  const at = output.context.currentTime + after;
  const voice = output.context.createOscillator();
  const level = output.context.createGain();
  voice.type = wave;
  voice.frequency.setValueAtTime(frequency, at);
  voice.frequency.exponentialRampToValueAtTime(to, at + length);
  level.gain.setValueAtTime(0.001, at);
  level.gain.exponentialRampToValueAtTime(loudness, at + swell);
  level.gain.exponentialRampToValueAtTime(0.001, at + length);
  voice.connect(level).connect(output);
  voice.start(at);
  voice.stop(at + length);
}

let hiss = null; // a second of noise

/** Play noise that fades away. The pitch makes it sound like wood or like steel. */
function noise(pitch, length, loudness, after = 0) {
  const { output } = sound;
  const { context } = output;
  if (!hiss) {
    hiss = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const samples = hiss.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = 2 * Math.random() - 1;
  }
  const at = context.currentTime + after;
  const voice = new AudioBufferSourceNode(context, { buffer: hiss });
  const filter = new BiquadFilterNode(context, { type: "bandpass", frequency: pitch, Q: 0.8 });
  const level = context.createGain();
  level.gain.setValueAtTime(loudness, at);
  level.gain.exponentialRampToValueAtTime(0.001, at + length);
  voice.connect(filter).connect(level).connect(output);
  voice.start(at, Math.random() * 0.5, length);
}

/** The frequency of a note like A4. */
const pitch = ([letter, octave]) => 440 * 2 ** (("C D EF G A B".indexOf(letter) + 12 * octave - 57) / 12);

const chime = (notes, gap, options) => notes.split(" ").forEach((note, index) => tone(pitch(note), 0.35, { ...options, after: index * gap }));

/** The horn of the ship. */
function horn(length, after = 0) {
  for (const frequency of [98, 123.5, 147.5]) tone(frequency, length, { wave: "sawtooth", loudness: 0.07, swell: 0.12, after });
}

export const SOUNDS = {
  move: () => tone(300, 0.03, { wave: "square", loudness: 0.03 }),
  turn: () => tone(380, 0.07, { to: 560, loudness: 0.12 }),

  land(hard) {
    tone(hard ? 130 : 160, 0.16, { wave: "sine", to: 45, loudness: hard ? 0.5 : 0.25 });
    noise(700, 0.08, hard ? 0.4 : 0.2);
  },

  ship(rows) {
    noise(2400, 0.35, 0.12, 0.08);
    chime(["C5 E5", "C5 E5 G5", "C5 E5 G5 C6", "G4 C5 E5 G5 C6", "G4 C5 E5 G5 C6 E6"][rows - 1], 0.07, { loudness: 0.16 });
    if (rows > 3) horn(1.1, 0.35);
  },

  level: () => chime("E6 E6", 0.22, { wave: "sine", loudness: 0.2 }), // the bell of the ship

  hatch() {
    noise(320, 0.3, 0.3);
    tone(75, 0.18, { wave: "sine", to: 50, loudness: 0.3, after: 0.24 });
  },

  over() {
    chime("G4 E4 C4 G3", 0.16, { loudness: 0.18 });
    horn(1.3, 0.6);
  },

  best: () => chime("C5 C5 C5 E5 G5 E5 G5 C6", 0.11, { loudness: 0.16 }),
};

// A bar has eight eighths: a note, "-" if the last one goes on, or "." for silence.
const MELODY = `
  E4 G4 C5 -  B4 C5 G4 -   A4 C5 E5 -  D5 C5 A4 -   F4 A4 C5 -  D5 C5 A4 F4  G4 -  B4 D5 B4 -  .  .
  E4 G4 C5 -  B4 C5 G4 -   A4 C5 E5 -  G5 E5 C5 -   D5 -  F5 D5 B4 -  D5 B4  C5 -  -  G4 C5 -  .  .
  A4 -  A4 C5 F5 -  E5 D5  E5 -  C5 G4 E4 -  G4 -   F4 A4 D5 -  C5 A4 F4 -   G4 A4 B4 C5 D5 -  .  .
  E5 -  G5 E5 C5 -  G4 -   A4 -  C5 E5 A5 -  E5 -   F5 E5 D5 C5 B4 C5 D5 B4  C5 -  E5 -  C5 -  .  .`.trim().split(/\s+/);

// The bass has four notes for each bar.
const CHORDS = { C: "C3 G3 E3 G3", Am: "A2 E3 C3 E3", F: "F2 C3 A2 C3", G: "G2 D3 B2 D3", Dm: "D3 A2 F3 A2" };
const BASS = "C Am F G C Am G C F C Dm G C Am G C".split(" ").flatMap((chord) => CHORDS[chord].split(" "));

/** The music goes on with the steps of the game, so it rests when the game does. */
export class Tune {
  time = 0;
  at = 0;

  /** On higher levels it is played faster. */
  step(level) {
    if (this.time-- > 0) return;
    const eighth = Math.max(8, 14 - Math.floor(level / 3));
    const note = MELODY[this.at];
    if (note !== "-" && note !== ".") {
      const rest = MELODY.slice(this.at + 1).findIndex((other) => other !== "-");
      tone(pitch(note), ((rest + 1) * eighth) / 60 + 0.15, { loudness: 0.09 });
    }
    if (this.at % 2 === 0) tone(pitch(BASS[this.at / 2]), 0.3, { loudness: 0.1 });
    this.at = (this.at + 1) % MELODY.length;
    this.time = eighth - 1;
  }
}
