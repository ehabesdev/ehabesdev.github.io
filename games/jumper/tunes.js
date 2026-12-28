// The music, written down so that it can be read.
//
// Every word is a step: a note with its octave, "-" to hold it, or "." for silence. "|" only separates bars.
// The drums know k (low), s (snare) and h (high).

/** From post box to post box, on a bright morning. Six steps are a bar. */
const morning = {
  step: 0.165,
  voices: [
    {
      sound: "lead",
      notes: `
        a4 - d5 f#5 - d5 | e5 d5 b4 a4 - . | b4 - d5 g5 - f#5 | e5 - c#5 a4 - . |
        a4 - d5 f#5 - a5 | g5 f#5 d5 b4 - . | e5 - g5 f#5 e5 c#5 | d5 - - . . . |
        g5 - f#5 g5 - b5 | a5 - f#5 d5 - . | e5 - d5 e5 - g5 | f#5 - d5 b4 - . |
        g4 b4 d5 g5 - b5 | a5 - f#5 d5 - e5 | f#5 - e5 d5 - b4 | c#5 - e5 a5 - . |
        a4 - d5 f#5 - d5 | e5 d5 b4 a4 - . | b4 - d5 g5 - f#5 | e5 - c#5 a4 - . |
        d5 - f#5 a5 - f#5 | b5 a5 f#5 d5 - . | e5 f#5 g5 a5 - c#5 | d5 - . d5 - . `,
    },
    {
      sound: "soft",
      notes: `
        . f#4 a4 . f#4 a4 | . f#4 a4 . f#4 a4 | . g4 b4 . g4 b4 | . e4 a4 . e4 a4 |
        . f#4 a4 . f#4 a4 | . d4 f#4 . d4 f#4 | . g4 b4 . e4 a4 | . f#4 a4 f#4 - . |
        . b4 d5 . b4 d5 | . a4 d5 . a4 d5 | . g4 b4 . g4 b4 | . f#4 b4 . f#4 b4 |
        . d4 g4 . d4 g4 | . f#4 a4 . f#4 a4 | . g4 b4 . g4 b4 | . e4 a4 . e4 a4 |
        . f#4 a4 . f#4 a4 | . f#4 a4 . f#4 a4 | . g4 b4 . g4 b4 | . e4 a4 . e4 a4 |
        . f#4 a4 . f#4 a4 | . d4 f#4 . d4 f#4 | . g4 b4 . e4 a4 | . f#4 a4 f#4 - . `,
    },
    {
      sound: "bass",
      notes: `
        d3 - . a2 - . | d3 - . f#3 - . | g2 - . d3 - . | a2 - . e3 - . |
        d3 - . a2 - . | b2 - . f#3 - . | e3 - . a2 - . | d3 - . d3 - . |
        g2 - . d3 - . | d3 - . a2 - . | e3 - . b2 - . | b2 - . f#3 - . |
        g2 - . b2 - . | d3 - . a2 - . | e3 - . g2 - . | a2 - . a2 b2 c#3 |
        d3 - . a2 - . | d3 - . f#3 - . | g2 - . d3 - . | a2 - . e3 - . |
        d3 - . a2 - . | b2 - . f#3 - . | e3 - . a2 - . | d3 - . d3 - . `,
    },
    { sound: "drums", notes: "k . h s . h | k . h s h h" },
  ],
};

/** Night shift under the post office. Eight steps are a bar. */
const night = {
  step: 0.27,
  voices: [
    {
      sound: "bell",
      notes: `
        . . a4 - c5 - b4 - | a4 - - . e4 - - . | . . f4 - a4 - g4 - | e4 - - . . . . . |
        . . c5 - e5 - d5 - | c5 - - . a4 - - . | . . d5 - c5 - a4 - | b4 - g#4 - e4 - - . |
        . . a4 - c5 - b4 - | e5 - - . c5 - - . | . . a4 - f4 - a4 - | g4 - - . . . . . |
        . . f4 a4 c5 - a4 - | . . e4 g4 b4 - g4 - | . . d4 f4 a4 - f4 - | e4 - g#4 - b4 - - . `,
    },
    {
      sound: "bass",
      notes: `
        a2 - . . e3 . g3 . | a2 - . . e3 . . . | f2 - . . c3 . e3 . | c3 - . . g2 . . . |
        a2 - . . e3 . g3 . | a2 - . . c3 . . . | d3 - . . a2 . f2 . | e2 - . . b2 . . . |
        a2 - . . e3 . g3 . | a2 - . . e3 . . . | f2 - . . c3 . e3 . | c3 - . . g2 . . . |
        f2 - . . c3 . . . | e2 - . . b2 . . . | d2 - . . a2 . . . | e2 - . . g#2 . . . `,
    },
    { sound: "drums", notes: "k . . h . . h ." },
  ],
};

/** The clockwork of the castle never stops. Eight steps are a bar. */
const clockwork = {
  step: 0.2,
  voices: [
    {
      sound: "lead",
      notes: `
        d4 - a4 - f4 - d4 - | e4 - f4 - e4 - . . | d4 - bb4 - g4 - d4 - | c#4 - e4 - a4 - . . |
        d4 - a4 - d5 - c5 - | bb4 - a4 - g4 - . . | f4 - e4 - g4 - f4 - | e4 - c#4 - d4 - . . |
        . . f4 g4 a4 - f4 - | . . e4 f4 g4 - e4 - | . . d4 e4 f4 - bb4 - | a4 - g#4 - a4 - . . |
        d5 - c5 - bb4 - a4 - | g4 - bb4 - a4 - f4 - | e4 - g4 - f4 - c#4 - | d4 - - - . . . . `,
    },
    {
      sound: "soft",
      notes: `
        d3 a3 f3 a3 d3 a3 f3 a3 | c#3 a3 e3 a3 c#3 a3 e3 a3 | d3 bb3 g3 bb3 d3 bb3 g3 bb3 | c#3 a3 e3 a3 c#3 a3 e3 a3 |
        d3 a3 f3 a3 d3 a3 f3 a3 | d3 bb3 g3 bb3 d3 bb3 g3 bb3 | f3 c4 a3 c4 g3 bb3 e3 bb3 | e3 a3 c#3 a3 d3 a3 f3 a3 |
        d3 a3 f3 a3 d3 a3 f3 a3 | c3 g3 e3 g3 c3 g3 e3 g3 | bb2 f3 d3 f3 bb2 f3 d3 f3 | a2 e3 c#3 e3 a2 e3 c#3 e3 |
        d3 a3 f3 a3 d3 a3 f3 a3 | d3 bb3 g3 bb3 d3 bb3 g3 bb3 | c#3 a3 e3 a3 c#3 a3 e3 a3 | d3 a3 f3 a3 d3 . . . `,
    },
    {
      sound: "bass",
      notes: `
        d2 . d2 . d2 . . d2 | a2 . a2 . a2 . . . | g2 . g2 . g2 . . g2 | a2 . a2 . a2 . c#3 . |
        d2 . d2 . d2 . . d2 | g2 . g2 . g2 . . . | f2 . f2 . c3 . . . | a2 . a2 . d2 . . . |
        d2 . d2 . d2 . . d2 | c2 . c2 . c2 . . c2 | bb1 . bb1 . bb1 . . bb1 | a1 . a1 . a1 . c#2 . |
        d2 . d2 . d2 . . d2 | g2 . g2 . g2 . . . | a2 . a2 . a2 . . . | d2 . a1 . d2 . . . `,
    },
    { sound: "drums", notes: "k . h . s . h h" },
  ],
};

const won = {
  once: true,
  step: 0.1,
  voices: [
    { sound: "lead", notes: "d5 - f#5 a5 - f#5 b5 - a5 g5 - b5 a5 - c#6 d6 - - - - - . . " },
    { sound: "soft", notes: "a4 - d5 f#5 - d5 g5 - f#5 e5 - g5 e5 - g5 f#5 - - - - - . . " },
    { sound: "bass", notes: "d3 - - d3 - - g3 - - g3 - - a3 - a2 d3 - - - - - . . " },
  ],
};

const lost = {
  once: true,
  step: 0.11,
  voices: [
    { sound: "lead", notes: "d5 . c#5 c5 . b4 bb4 - a4 - . f4 . e4 - d4 - - - . " },
    { sound: "bass", notes: "d3 . . a2 . . g2 - . a2 - . . a2 - d2 - - - . " },
  ],
};

const over = {
  once: true,
  step: 0.2,
  voices: [
    { sound: "bell", notes: "a4 - f4 - d4 - | e4 - g4 - f4 - | d4 - c#4 - e4 - | d4 - - - - ." },
    { sound: "bass", notes: "d3 - - a2 - - | c3 - - f2 - - | g2 - - a2 - - | d2 - - - - ." },
  ],
};

export const TUNES = { morning, night, clockwork, won, lost, over };
