// Blocks. A crane lowers loads of crates into the hold of a ship, and full rows are shipped.
//
// This file has the window, the menus, the keys and the best results. The rules are in rules.js,
// the pictures in scene.js and the sounds in sounds.js.

import { COLUMNS, Game, RIM, ROWS, STAGE } from "./rules.js";
import { Harbour, Truck } from "./scene.js";
import { SOUNDS, Tune } from "./sounds.js";

const DELAY = 11; // steps until a load moves on, if an arrow key is held
const REPEAT = 3; // steps from one move to the next after that
const OPENING = 22; // steps that the hatch needs to open
const BEST = 5; // how many results are kept

const WAYS = { arrowleft: -1, arrowright: 1 };

const KEYS = [
  ["Left, Right", "Move the load"],
  ["Up or X", "Turn it clockwise"],
  ["Z", "Turn it back"],
  ["Down", "Lower it faster"],
  ["Space", "Let it go"],
  ["P or F3", "Pause"],
  ["F2", "New game"],
];

/** The same in short, beside the hold. */
const HINTS = [["← →", "Move"], ["↑", "Turn"], ["↓", "Faster"], ["Space", "Let go"], ["P", "Pause"]];

const MENUS = [
  ["&Game", (blocks) => [
    { label: "&New", key: "F2", action: () => blocks.begin() },
    { label: "&Pause", key: "F3", glyph: blocks.phase === "paused" && "tick", disabled: !["playing", "paused"].includes(blocks.phase), action: () => blocks.pause() },
    "-", { label: "Starting &Level", items: Array.from({ length: 10 }, (_, level) => ({ label: `&${level}`, glyph: blocks.start === level && "dot", action: () => blocks.begin(level) })) },
    "-", { label: "&Sound", glyph: blocks.sound && "tick", action: () => blocks.toggle("sound") },
    { label: "&Music", glyph: blocks.music && "tick", action: () => blocks.toggle("music") },
    "-", { label: "&High Scores...", action: () => blocks.showBest() },
    "-", { label: "E&xit", action: () => blocks.win.close() },
  ]],
  ["&Help", (blocks) => [{ label: "&How to Play...", action: () => blocks.explain() }]],
];

const written = (number) => number.toLocaleString("en-US");

/** The best results, the best one first. */
const results = () => memory.get("blocks.best", []);

/** The size of a crate. The window fills most of the screen, but never more than all of it. */
function cellSize() {
  const { clientWidth, clientHeight } = $("#desktop");
  const height = Math.min(clientHeight - 6, Math.max(620, clientHeight * 0.84)) - 70; // the bars and borders need 70
  const width = clientWidth - 60;
  return Math.max(12, Math.floor(Math.min(height / (ROWS + RIM + 1), width / (COLUMNS + 6))));
}

/** Show a dialog and wait until it is closed. The first element gets the focus. */
function show(title, content, owner, first) {
  return new Promise((done) => {
    const win = new Win({ title, content, dialog: true, owner, onclose: done });
    content.addEventListener("keydown", ({ key }) => key === "Escape" && win.close());
    content.addEventListener("submit", (event) => {
      event.preventDefault();
      win.close();
    });
    win.first = first;
    first.focus();
  });
}

const okay = () => el("button", { className: "push", textContent: "OK" });

export default class Blocks {
  keys = { F2: () => this.begin(), F3: () => this.pause() };
  phase = "ready"; // then "playing", "paused" or "over"
  down = new Set(); // the arrow keys that are held, the last one at the end
  held = 0; // steps since the last one of them was pressed
  wait = 0; // steps until a good result is asked for its name
  start = memory.get("blocks.level", 0);
  sound = memory.get("blocks.sound", true);
  music = memory.get("blocks.music", true);
  tune = new Tune();

  constructor() {
    const cell = cellSize();
    this.harbour = new Harbour(cell);
    this.truck = new Truck(Math.round(cell * 0.66));
    const { canvas, top, wall } = this.harbour;
    Object.assign(canvas, {
      tabIndex: 0,
      ariaLabel: "The hold of the ship",
      onkeydown: (event) => this.press(event),
      onkeyup: ({ key }) => this.down.delete(key.toLowerCase()),
      onblur: () => this.leave(),
    });
    this.sign = el("p", { role: "status" });
    this.hatch = el("div", { className: "hatch", onclick: () => this.go() }, this.sign);
    this.hatch.style.inset = `${top}px ${wall}px ${wall}px`;
    this.values = { score: el("output"), level: el("output"), lines: el("output"), best: el("output") };
    this.stage = el("i");

    const { score, level, lines, best } = this.values;
    const box = (name, ...content) => el("fieldset", {}, el("legend", {}, name), ...content);
    this.win = new Win({
      title: "Blocks",
      icon: "img/icons/blocks-16.png",
      content: el(
        "div",
        { className: "blocks", onmousedown: (event) => event.preventDefault() }, // the keys stay with the game
        menuBar(MENUS, this),
        el(
          "main",
          {},
          el("div", { className: "harbour" }, canvas, this.hatch),
          el(
            "aside",
            {},
            box("Next", this.truck.canvas),
            box("Score", score),
            box("Level", level, el("span", { className: "stage", "data-tip": "Lines on the way to the next level" }, this.stage)),
            box("Lines", lines),
            box("High score", best),
            box("Keys", el("dl", {}, ...HINTS.flatMap(([key, use]) => [el("dt", {}, key), el("dd", {}, use)]))),
          ),
        ),
      ),
      fixed: true,
    });
    this.win.program = this;
    this.win.first = canvas;
    canvas.focus();
    this.game = new Game({ level: this.start });
    this.say("Blocks", "Load the ship!", "Press Enter to start");
    everyFrame(this.win, () => this.step(), () => this.draw());
  }

  // ---------------------------------------------------------------- the course of a game

  begin(level = this.start) {
    if (this.wait) {
      this.wait = 1; // first the last result
      return;
    }
    this.start = level;
    memory.set("blocks.level", level);
    this.game = new Game({ level, tell: (what, rows) => this.hear(what, rows) });
    this.harbour.reset();
    this.tune = new Tune();
    this.down.clear();
    this.open();
    this.harbour.note(`Level ${level}`, RIM + 5);
  }

  open() {
    this.phase = "playing";
    this.opening = OPENING;
    this.hatch.classList.add("open");
    this.play("hatch");
  }

  /** Shut the hatch and write a title and more lines on it. */
  say(...lines) {
    this.sign.replaceChildren(...lines.map((line, index) => el(index ? "span" : "b", {}, line)));
    this.hatch.classList.remove("open");
  }

  pause() {
    if (this.phase === "paused") this.open();
    else if (this.phase === "playing") {
      this.halt();
      this.play("hatch");
    }
  }

  halt() {
    this.phase = "paused";
    this.say("Paused", "Press P to go on");
  }

  /** Begin, or go on after a pause. */
  go() {
    if (this.phase === "paused") this.pause();
    else if (this.phase !== "playing") this.begin();
  }

  /** The keys go to another window or program now, so the game waits without a sound. */
  leave() {
    this.down.clear();
    if (this.phase === "playing") this.halt();
  }

  step() {
    this.harbour.step(this.game);
    this.truck.step(this.game);
    if (this.wait && --this.wait === 0) this.finish();
    if (this.phase !== "playing" || (this.opening && --this.opening)) return;
    const way = [...this.down].reduce((last, key) => WAYS[key] ?? last, 0);
    if (way && ++this.held >= DELAY && (this.held - DELAY) % REPEAT === 0) this.move(way);
    this.game.step(this.down.has("arrowdown"));
    if (this.music) this.tune.step(this.game.level);
  }

  draw() {
    const { score, level, lines } = this.game;
    this.harbour.draw(this.game);
    this.truck.draw();
    if (this.shown === `${score} ${lines} ${level}`) return;
    this.shown = `${score} ${lines} ${level}`;
    const best = Math.max(score, results()[0]?.score ?? 0);
    for (const [name, value] of Object.entries({ score, level, lines, best })) this.values[name].value = written(value);
    this.stage.style.clipPath = `inset(0 ${100 - (lines % STAGE) * (100 / STAGE)}% 0 0)`;
  }

  /** Something has happened in the hold. */
  hear(what, rows) {
    const { game, harbour } = this;
    if (what === "land") {
      this.play("land", harbour.land(game) > 2);
      this.down.delete("arrowdown"); // the next load does not hurry, too
    } else if (what === "ship") {
      harbour.note(`+${written(game.gain)}`, Math.min(...game.full));
      this.play("ship", rows);
    } else if (what === "level") {
      harbour.note(`Level ${game.level}`, RIM + 5);
      this.play("level");
    } else {
      this.phase = "over";
      if (game.score && this.place < BEST) this.wait = 75;
      this.say("The hold is full", `${written(game.lines)} lines, ${written(game.score)} points`, "Press Enter to play again");
      this.play("over");
    }
  }

  // ---------------------------------------------------------------- the keys

  press(event) {
    const { game } = this;
    const key = event.key.toLowerCase();
    const action = {
      arrowleft: () => this.move(-1),
      arrowright: () => this.move(1),
      arrowdown: () => game.lower(),
      arrowup: () => this.turn(1),
      x: () => this.turn(1),
      z: () => this.turn(-1),
      " ": () => game.drop(),
      p: () => this.pause(),
      enter: () => this.go(),
    }[key];
    if (!action || event.ctrlKey || event.altKey || event.metaKey || menus.length || !$("#startmenu").hidden) return;
    event.preventDefault();
    if (event.repeat || (this.phase !== "playing" && !["p", "enter"].includes(key))) return;
    if (key in WAYS) {
      this.down.delete(key); // so that it goes to the end
      this.held = 0;
    }
    if (key.startsWith("arrow")) this.down.add(key);
    action();
  }

  move(way) {
    if (this.game.move(way)) this.play("move");
  }

  turn(way) {
    if (this.game.turn(way)) this.play("turn");
  }

  // ---------------------------------------------------------------- sounds

  play(name, ...details) {
    if (this.sound) SOUNDS[name](...details);
  }

  toggle(name) {
    this[name] = !this[name];
    memory.set(`blocks.${name}`, this[name]);
  }

  // ---------------------------------------------------------------- dialogs

  explain() {
    const ok = okay();
    const content = el(
      "form",
      { className: "blocks-dialog" },
      el("p", {}, "The crane lowers crates into the hold. Fill a row from wall to wall, and it is shipped."),
      el("p", {}, "The more rows a load completes, the more points you get. Every ten rows lead to the next level, and the crane gets faster. The game is over when a crate sticks out of the hold."),
      el("table", {}, ...KEYS.map(([key, use]) => el("tr", {}, el("th", {}, key), el("td", {}, use)))),
      el("footer", {}, ok),
    );
    return show("How to Play", content, this.win, ok);
  }

  /** How many of the best results are better than this one. */
  get place() {
    return results().filter(({ score }) => score >= this.game.score).length;
  }

  /** Ask for a name and keep the result. */
  async finish() {
    const { place } = this;
    const { score, lines, level } = this.game;
    this.play("best");
    const name = el("input", { value: memory.get("blocks.name", ""), maxLength: 20, ariaLabel: "Your name" });
    const text = `${written(score)} points! This is ${place ? `number ${place + 1} of the best results` : "the best result so far"}.`;
    await show("High Score", el("form", { className: "blocks-dialog" }, el("p", {}, text), el("p", {}, "Please enter your name:"), name, el("footer", {}, okay())), this.win, name);
    if (name.value.trim()) memory.set("blocks.name", name.value.trim());
    memory.set("blocks.best", results().toSpliced(place, 0, { name: name.value.trim() || "Anonymous", score, lines, level }).slice(0, BEST));
    if (windows.includes(this.win)) this.showBest(place);
  }

  /** Show the best results. One of them can be new. */
  showBest(fresh) {
    const best = results();
    const ok = okay();
    const rows = Array.from({ length: BEST }, (_, index) => {
      const { name = "", score, lines, level } = best[index] ?? {};
      const numbers = [score, lines, level].map((number) => el("td", {}, number === undefined ? "" : written(number)));
      return el("tr", { className: index === fresh ? "fresh" : "" }, el("td", {}, `${index + 1}.`), el("td", {}, name), ...numbers);
    });
    const head = el("tr", {}, ...["", "Name", "Score", "Lines", "Level"].map((name) => el("th", {}, name)));
    return show("High Scores", el("form", { className: "blocks-dialog" }, el("table", { className: "best" }, head, ...rows), el("footer", {}, ok)), this.win, ok);
  }
}
