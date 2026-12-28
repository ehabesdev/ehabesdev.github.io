// The box that explains the keys and the things in the parcels.

import { picture } from "./sprites.js";

const KEYS = [
  ["Left, Right", "or A and D", "walk"],
  ["Space", "or Z, Up", "jump: the longer you hold it, the higher"],
  ["X", "or Shift", "run, and throw paper planes if you have airmail"],
  ["Down", "or S", "duck, or enter a tube that shows an arrow"],
  ["P", "or F3", "pause"],
];

const THINGS = [
  ["parcel-0", "Hit parcels and crates from below."],
  ["stamp-0", "A hundred stamps are worth a life."],
  ["apple", "Makes you tall. A tall courier breaks crates."],
  ["envelope", "Airmail! Now you can throw paper planes."],
  ["espresso-0", "For ten seconds nothing can stop you."],
  ["bug-0", "Jump on bugs, moths and snails."],
  ["tack-0", "But never on something that is sharp."],
  ["mailbox-1", "If you fail, you start again here."],
];

/** A picture of the game in double size. */
function icon(name) {
  const image = picture(name);
  const canvas = el("canvas", { width: image.width, height: image.height });
  canvas.style.width = `${image.width * 2}px`;
  canvas.getContext("2d").drawImage(image, 0, 0);
  return canvas;
}

export function openHelp(owner) {
  const close = el("button", { className: "push", textContent: "OK", onclick: () => win.close() });
  const content = el(
    "div",
    { className: "jumper-help", onkeydown: ({ key }) => key === "Escape" && win.close() },
    el("p", { textContent: "Carry the letter to the castle, past all bugs. At the end of a level, catch the ladder of the balloon: the higher, the better." }),
    el("dl", {}, ...KEYS.flatMap(([key, others, text]) => [el("dt", {}, el("b", { textContent: key }), ` ${others}`), el("dd", { textContent: text })])),
    el("ul", {}, ...THINGS.map(([name, text]) => el("li", {}, el("span", {}, icon(name)), text))),
    el("footer", {}, close),
  );
  const win = new Win({ title: "How to Play Super Jumper", content, dialog: true, owner });
  win.first = close;
  close.focus();
}
