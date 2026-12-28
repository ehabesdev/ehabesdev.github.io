// Boxes, circles and text.

import { COLOURS } from "./art.js";
import { letter } from "./sprites.js";

/** Fill a box with a colour of art.js, or with any other one. */
export function box(at, colour, x, y, width, height) {
  at.fillStyle = COLOURS[colour] ?? colour;
  at.fillRect(x, y, width, height);
}

/** Fill a circle, but nothing below a line. */
export function disc(at, colour, x, y, radius, floor = Infinity) {
  for (let row = -radius; row < radius && y + row < floor; row++) {
    const half = Math.round(Math.sqrt(radius ** 2 - (row + 0.5) ** 2));
    box(at, colour, x - half, y + row, 2 * half, 1);
  }
}

const WHITE = COLOURS.w;

function widthOf(text, size) {
  return [...text].reduce((width, character) => width + (letter(character, WHITE).width - 1) * size, size);
}

/**
 * Write a line of text.
 *
 * colour: one, or seven for the rows of the letters.
 * align: what x is: "left", "centre" or "right".
 * wave: moves the letters up and down, it gets the number of a letter.
 */
export function write(at, text, x, y, { colour = WHITE, outline, align = "left", size = 1, wave = () => 0 } = {}) {
  const wide = widthOf(text, size);
  let left = Math.round(align === "left" ? x : align === "right" ? x - wide : x - wide / 2);
  [...text].forEach((character, index) => {
    const image = letter(character, colour, outline);
    at.drawImage(image, left, Math.round(y + wave(index)), image.width * size, image.height * size);
    left += (image.width - 1) * size;
  });
}
