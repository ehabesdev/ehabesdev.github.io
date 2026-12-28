// Super Jumper: the window, the keys, and the way from the title to the last letter.
//
// The world (world.js) knows the rules and nothing about the screen. The painter only looks at the world.

import { playEffect } from "./effects.js";
import { openHelp } from "./help.js";
import { SMALL } from "./items.js";
import { LEVELS } from "./levels.js";
import { Music } from "./music.js";
import { drawWorld } from "./painter.js";
import * as screens from "./screens.js";
import { TUNES } from "./tunes.js";
import { World } from "./world.js";

const [WIDE, HIGH] = [256, 240];
const FRAME = { width: 8, height: 56 }; // the borders, the title bar and the menu bar of the window

const KEYS = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowDown: "down",
  KeyS: "down",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyZ: "jump",
  Space: "jump",
  KeyX: "run",
  ShiftLeft: "run",
  ShiftRight: "run",
  Enter: "start",
};

const TUNE_OF = { meadow: "morning", evening: "morning", sunset: "morning", cave: "night", cellar: "night", castle: "clockwork" };

const MENUS = [
  ["&Game", (game) => [
    { label: "&New Game", key: "F2", action: () => game.restart() },
    { label: "&Pause", key: "F3", glyph: game.paused && "tick", disabled: !game.world, action: () => game.pause() },
    "-", { label: "&Music", glyph: game.wants.music && "tick", action: () => game.toggle("music") },
    { label: "&Sounds", glyph: game.wants.sounds && "tick", action: () => game.toggle("sounds") },
    "-", { label: "E&xit", action: () => game.win.close() },
  ]],
  ["&Help", (game) => [{ label: "&How to Play...", action: () => openHelp(game.win) }]],
];

export default class Jumper {
  keys = { F2: () => this.restart(), F3: () => this.pause() };
  wants = memory.get("jumper.wants", { music: true, sounds: true });
  music = new Music();
  held = {}; // the keys that are down
  hits = new Set(); // the keys that went down since the last step
  paused = false;
  world = null; // only during a level

  constructor() {
    const canvas = el("canvas", { width: WIDE, height: HIGH });
    this.at = canvas.getContext("2d", { alpha: false });
    this.at.imageSmoothingEnabled = false;
    this.screen = el(
      "div",
      {
        className: "screen",
        tabIndex: 0,
        role: "application",
        ariaLabel: "Super Jumper",
        onkeydown: (event) => this.press(event),
        onkeyup: ({ code }) => (this.held[KEYS[code]] = false),
        onblur: () => (this.held = {}),
      },
      canvas,
    );
    const { clientWidth, clientHeight } = $("#desktop");
    const fits = (times) => WIDE * times + FRAME.width <= clientWidth - 40 && HIGH * times + FRAME.height <= clientHeight - 40;
    const times = [3, 2].find(fits) ?? Math.max(1, (clientHeight - 40 - FRAME.height) / HIGH);
    this.win = new Win({
      title: "Super Jumper",
      icon: "img/icons/jumper-16.png",
      content: el("div", { className: "jumper" }, menuBar(MENUS, this), this.screen),
      width: Math.round(WIDE * times) + FRAME.width,
      height: Math.round(HIGH * times) + FRAME.height,
      minWidth: WIDE + FRAME.width,
      minHeight: HIGH + FRAME.height,
      onclose: () => this.music.stop(),
    });
    this.win.program = this;
    this.win.first = this.screen;
    this.screen.focus();
    this.story = this.tell();
    everyFrame(this.win, () => this.step(), () => this.draw());
  }

  press(event) {
    const key = KEYS[event.code];
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.code === "KeyP" && !event.repeat) this.pause();
    if (!key) return;
    event.preventDefault();
    if (!event.repeat) this.hits.add(key);
    this.held[key] = true;
  }

  step() {
    this.lastStep = performance.now();
    if (!this.paused) {
      this.story.next();
      if (this.wants.music) this.music.beat();
    }
    this.hits.clear();
  }

  draw() {
    // Another window is in front, or the game is paused.
    if (this.paused || performance.now() - this.lastStep > 150) this.music.rest();
    this.view?.(this.at);
    if (this.paused) screens.drawPause(this.at);
  }

  pause() {
    if (this.world) this.paused = !this.paused;
  }

  restart() {
    this.paused = false;
    this.world = null;
    this.music.stop();
    this.story = this.tell(true);
  }

  toggle(what) {
    this.wants[what] = !this.wants[what];
    memory.set("jumper.wants", this.wants);
    if (!this.wants.music) this.music.rest();
  }

  // ---------------------------------------------------------------- the story: it goes on for a step after every yield

  *tell(atOnce = false) {
    if (!atOnce) yield* this.title();
    for (;;) {
      yield* this.travel();
      yield* this.title();
    }
  }

  /** Show a screen until Enter is pressed, but at least for some steps. */
  *show(draw, least = 0) {
    let age = 0;
    this.view = (at) => draw(at, age);
    while (age < least || !(this.hits.has("start") || this.hits.has("jump"))) {
      age++;
      yield;
    }
  }

  *title() {
    const best = memory.get("jumper.best", 0);
    this.music.play("morning");
    yield* this.show((at, age) => screens.drawTitle(at, { age, best }), 10);
    this.effect("mailbox");
  }

  *travel() {
    const trip = { lives: 3, stamps: 0, score: 0, power: SMALL };
    for (const [index, level] of LEVELS.entries()) {
      let late = false;
      for (;;) {
        yield* this.card(index + 1, level, trip);
        const { result, checkpoint } = yield* this.play(new World(level, trip, late));
        if (result === "won") break;
        if (!trip.lives) {
          yield* this.finish(trip, "over", screens.drawGameOver, 60);
          return;
        }
        late = checkpoint;
      }
    }
    yield* this.finish(trip, "morning", screens.drawEnd, 200);
  }

  *card(number, { name }, trip) {
    this.music.stop();
    let age = 0;
    this.view = (at) => screens.drawCard(at, { number, name: name.toUpperCase(), trip, age });
    for (; age < 130; age++) yield;
  }

  /** Play a level until it is won or lost. */
  *play(world) {
    this.world = world;
    this.jingle = false;
    let open = 0;
    this.view = (at) => {
      const { hero, room } = world;
      drawWorld(at, world);
      screens.drawNumbers(at, world);
      screens.drawIris(at, hero.middle - room.camera, Math.min(hero.y, 200), open);
    };
    while (!world.result) {
      open = Math.min(1, open + 0.04);
      world.step(this.held);
      this.listen(world);
      yield;
    }
    this.world = null;
    for (; open > 0; open -= 0.05) yield;
    return world;
  }

  /** Make the sounds of the last step, and choose the music. */
  listen(world) {
    for (const name of world.sounds) {
      if (!(name in TUNES)) {
        this.effect(name);
        continue;
      }
      this.jingle = true;
      this.music.play(name);
    }
    if (!this.jingle) this.music.play(TUNE_OF[world.room.theme]);
    this.music.speed = this.jingle ? 1 : world.hero.express ? 1.35 : world.seconds <= 30 ? 1.2 : 1;
  }

  *finish(trip, tune, draw, least) {
    const record = trip.score > memory.get("jumper.best", 0);
    if (record) memory.set("jumper.best", trip.score);
    this.music.speed = 1;
    this.music.play(tune);
    yield* this.show((at, age) => draw(at, { trip, record, age }), least);
    this.music.stop();
  }

  effect(name) {
    if (this.wants.sounds) playEffect(name);
  }
}
