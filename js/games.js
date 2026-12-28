"use strict";
// What the games of the Start menu share. Each game is a module in its own folder.

/** Start a game. Its files are fetched when it is played for the first time. */
async function startGame({ name, icon }) {
  const file = (part) => new URL(`games/${icon}/game.${part}`, document.baseURI).href;
  document.body.style.cursor = "progress";
  try {
    if (![...document.styleSheets].some(({ href }) => href === file("css"))) await addStyle(file("css"));
    const { default: Game } = await import(file("js"));
    if (!$("#work").hidden) new Game(); // the visitor may have logged off
  } catch (error) {
    console.error(error);
    messageBox(name, `Cannot start ${name}. Check your network connection and try again.`);
  } finally {
    document.body.style.cursor = "";
  }
}

function addStyle(href) {
  return new Promise((done, failed) => {
    const link = el("link", { rel: "stylesheet", href, onload: done, onerror: () => (link.remove(), failed(new Error(href))) });
    document.head.append(link);
  });
}

/** Say whether a game has to rest, because the keys go to another window, a menu, a dialog or another program. */
function rests(win) {
  if (active !== win || win.minimized || menus.length || !$("#startmenu").hidden || $("#work").hidden) return true;
  return !document.hasFocus() || !win.box.contains(document.activeElement);
}

/** Call step() sixty times a second and draw() after it, until a window is closed. */
function everyFrame(win, step, draw) {
  const time = 1000 / 60;
  let last = 0;
  let due = 0;
  const next = (now) => {
    if (!windows.includes(win)) return;
    requestAnimationFrame(next);
    due = rests(win) ? 0 : Math.min(due + now - last, 100);
    last = now;
    for (; due > time - 1; due -= time) step();
    draw();
  };
  requestAnimationFrame(next);
}

/**
 * Play notes one after the other, each as [frequency, seconds] or, if it slides, [frequency, seconds, last frequency].
 * A frequency of 0 is silence.
 */
function tones(notes, { wave = "square", loudness = 0.12 } = {}) {
  const { output } = sound;
  const voice = output.context.createOscillator();
  const level = output.context.createGain();
  voice.type = wave;
  voice.connect(level).connect(output);
  let at = output.context.currentTime;
  for (const [from, length, to = from] of notes) {
    level.gain.setValueAtTime(from ? loudness : 0, at);
    if (from) voice.frequency.setValueAtTime(from, at).exponentialRampToValueAtTime(to, at + length);
    at += length;
  }
  voice.start();
  voice.stop(at);
}

/** A choice in a dialog: one of several (type "radio"), or on and off (type "checkbox"). */
const choice = (type, name, label, checked, value = "on") => el("label", {}, el("input", { type, name, checked, value }), label);

/** Choices that belong together, in a frame that has a name. */
const group = (name, ...parts) => el("fieldset", {}, el("legend", { textContent: name }), ...parts);

/**
 * Show a dialog and return a promise for what was filled in.
 *
 * It is null if the dialog was closed or cancelled, and the label of the button for all buttons but "OK".
 */
function askFor(title, owner, parts, buttons = ["OK", "Cancel"]) {
  return new Promise((done) => {
    let answer = null;
    const close = (value) => {
      answer = value;
      win.close();
    };
    const form = el(
      "form",
      {
        className: "form",
        onsubmit: (event) => (event.preventDefault(), close(Object.fromEntries(new FormData(form)))),
        onkeydown: ({ key }) => key === "Escape" && close(null),
      },
      el("main", {}, ...parts),
      el(
        "footer",
        {},
        ...buttons.map((label) =>
          label === "OK"
            ? el("button", { className: "push", textContent: label })
            : el("button", { className: "push", type: "button", textContent: label, onclick: () => close(label === "Cancel" ? null : label) }),
        ),
      ),
    );
    const win = new Win({ title, content: form, dialog: true, owner, onclose: () => done(answer) });
    win.first = $("input:checked", form) ?? $("input, .push:not([type])", form);
    win.first.focus();
    win.first.select?.();
  });
}

/** What the games keep in this browser, for example the best times. */
const memory = {
  get(key, otherwise) {
    try {
      return JSON.parse(localStorage.getItem(`xp.${key}`)) ?? otherwise;
    } catch {
      return otherwise;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(`xp.${key}`, JSON.stringify(value));
    } catch {} // the visitor may forbid it
  },
};
