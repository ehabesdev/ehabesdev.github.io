"use strict";
// What stands between Doom and Windows. The program thinks that it has a page and the whole computer for itself.

const host = frameElement?.host;
if (!host) location.replace("../../"); // this page is of no use without the simulator

// ---------------------------------------------------------------- what the program asks for

const load = fetch;

/** Take "Load Game" and "Save Game" out of the menu. They are not finished in this program, it would wait for ever. */
function withoutSaving(program) {
  const start = new TextDecoder("latin1").decode(program).indexOf("\x01\0M_LOADG");
  if (start < 0) throw new Error("This is another program");
  program.copyWithin(start, start + 40, start + 80); // each of the six items has 20 bytes, and the last two move up
  program[start + 80] = 4; // items are left
  return program;
}

var Module = {
  canvas: document.querySelector("canvas"),
  onAbort: () => host.fail(),
  instantiateWasm(imports, done) {
    load("doom.wasm")
      .then((answer) => answer.arrayBuffer())
      .then((program) => WebAssembly.instantiate(withoutSaving(new Uint8Array(program)), imports))
      .then(({ instance }) => done(instance))
      .catch(() => host.fail());
  },
};
if (!document.createElement("canvas").getContext("webgl2")) host.fail();
addEventListener("error", () => host.close()); // this is how it ends if the visitor quits

// Its page has instruments that may not be copied. These here may.
window.fetch = (address, options) => load(address.replace("aweromgm.sf2.wasm", "music.sf2.wasm"), options);

// It rests while the keys go to something else. But if its size changes, it has to paint its picture again.
const wait = requestAnimationFrame;
let stale = false;
addEventListener("resize", () => (stale = true));
window.requestAnimationFrame = (step) =>
  wait((now) => {
    if (host.rests() && !stale) {
      requestAnimationFrame(step);
      return;
    }
    stale = false;
    step(now);
  });

// It is as loud as the taskbar says.
window.AudioContext = class extends AudioContext {
  constructor(options) {
    super(options);
    this.output = this.createGain();
    this.output.connect(super.destination);
    const follow = () => {
      this.output.gain.value = host.loudness();
      wait(follow);
    };
    follow();
  }

  get destination() {
    return this.output;
  }
};

// ---------------------------------------------------------------- keys and mouse

// While it rests, the keys are for the menu that is open.
addEventListener("keydown", (event) => {
  if (!host.rests()) return;
  event.stopImmediatePropagation();
  host.key(event);
});
addEventListener("pointerdown", host.touch, true);
addEventListener("contextmenu", (event) => event.preventDefault());

// It takes the pointer away when a game begins. Esc gives that back, but the browser keeps this key for itself.
let taken = false;
const take = Module.canvas.requestPointerLock;
Module.canvas.requestPointerLock = () => take.call(Module.canvas)?.catch(() => {}); // it tries again
const release = document.exitPointerLock;
document.exitPointerLock = () => {
  taken = false;
  release.call(document);
};
document.addEventListener("pointerlockchange", () => {
  if (document.pointerLockElement) taken = true;
  else if (taken) {
    taken = false;
    for (const type of ["keydown", "keyup"]) dispatchEvent(new KeyboardEvent(type, { key: "Escape", code: "Escape" })); // to its menu
  }
});

// Ctrl fires and W walks. Both together close the tab, so the browser has to ask first.
let firing = false;
for (const type of ["keydown", "keyup"]) addEventListener(type, ({ ctrlKey }) => (firing = ctrlKey), true);
addEventListener("blur", () => (firing = false));
addEventListener("beforeunload", (event) => firing && event.preventDefault());
