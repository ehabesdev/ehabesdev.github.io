// The world of a level. It knows nothing about the screen: the same keys always give the same game.

import { BigBug, Bug, Chain, Ember, Moth, Snail, Tack, Thistle } from "./enemies.js";
import { Balloon, Cat, GiantStamp, Gondola, Lever, Mailbox, Plank } from "./fixtures.js";
import { Hero } from "./hero.js";
import { Apple, Beret, Envelope, Espresso, LooseStamp, SMALL } from "./items.js";
import { ROWS, Room, TILE } from "./room.js";
import * as scenes from "./scenes.js";
import { Splinter } from "./thing.js";

/** The things by their character in the map. levels.js explains them. */
const THINGS = {
  b: (x, y) => new Bug(x, y),
  s: (x, y) => new Snail(x, y),
  m: (x, y) => new Moth(x, y),
  t: (x, y) => new Tack(x, y),
  i: (x, y) => new Thistle(x, y),
  j: (x, y) => new Ember(x, y),
  O: (x, y) => new Chain(x, y, 1),
  Q: (x, y) => new Chain(x, y, -1),
  K: (x, y) => new BigBug(x, y),
  H: (x, y) => new Gondola(x, y, 44, 0),
  V: (x, y) => new Gondola(x, y, 0, 44),
  w: (x, y) => new Plank(x, y),
  C: (x, y) => new Mailbox(x, y),
  B: (x, y) => new Balloon(x, y),
  P: (x, y) => new GiantStamp(x, y),
  L: (x, y) => new Lever(x, y),
  D: (x, y) => new Cat(x, y),
};

const STAMPS_IN_A_CRATE = 8;

export class World {
  age = 0;
  sounds = []; // of this step
  notes = []; // points that float upwards
  bumps = []; // tiles that jump, because they were hit from below
  scene = null; // what happens by itself, while the keys do nothing
  result = ""; // "won" or "lost", at the end
  full = {}; // the stamps that are left in crates
  quake = 0; // steps for which the screen trembles

  /** trip: lives, stamps, points and power, which the hero takes along. late: start at the mailbox. */
  constructor({ rooms, tubes = {}, time }, trip, late = false) {
    this.trip = trip;
    this.time = time * 60;
    this.links = tubes;
    this.rooms = Object.values(rooms).map((plan) => new Room(plan, (character, x, y) => THINGS[character]?.(x, y)));
    this.checkpoint = late;
    const mailbox = this.rooms.flatMap(({ asleep }) => asleep).find((thing) => thing instanceof Mailbox);
    this.room = this.rooms.find((room) => (late ? room.asleep.includes(mailbox) : room.start));
    const { left, top } = late ? { left: mailbox.x, top: mailbox.feet - TILE } : this.room.start;
    this.hero = new Hero(left, top, trip.power);
    this.room.follow(this.hero);
  }

  /** The time that is left, in seconds. */
  get seconds() {
    return Math.ceil(this.time / 60);
  }

  step(keys) {
    this.age++;
    this.sounds = [];
    if (this.quake) this.quake--;
    for (const list of ["notes", "bumps"]) this[list] = this[list].filter((entry) => ++entry.age < entry.life);
    if (!this.scene) this.play(keys);
    else if (this.scene.next().done) this.scene = null;
  }

  play(keys) {
    const { hero, room } = this;
    for (const thing of room.things) if (thing.carries) this.move(thing);
    hero.step(this, keys);
    for (const thing of room.things) if (!thing.carries) this.move(thing);
    this.keepApart();
    this.collect();
    for (const thing of room.things) if (!this.scene && !thing.gone && thing.touches(hero)) thing.touch(this);
    room.follow(hero);
    if (this.scene) return;
    if (!--this.time || hero.y > ROWS * TILE || this.burns()) this.lose();
    else if (keys.down) this.enterTube();
    if (this.time === 30 * 60) this.sound("hurry");
  }

  move(thing) {
    thing.age++;
    thing.step(this);
  }

  /** Enemies that walk into each other turn around. */
  keepApart() {
    const walkers = this.room.things.filter((thing) => thing.walks && !thing.gone);
    walkers.forEach((one, index) => {
      for (const other of walkers.slice(index + 1)) {
        if (!one.touches(other)) continue;
        one.turnFrom(other);
        other.turnFrom(one);
      }
    });
  }

  /** Take the stamps that the hero touches. */
  collect() {
    const { x, y, width, height } = this.hero;
    for (const { column, row } of this.room.tilesIn(x, y, width, height)) {
      if (!this.room.tile(column, row).stamp) continue;
      this.room.set(column, row, " ");
      this.addStamp();
    }
  }

  burns() {
    const { hero, room } = this;
    return room.tilesIn(hero.x + 2, hero.feet - 6, hero.width - 4, 1).some(({ column, row }) => room.tile(column, row).deadly);
  }

  // ---------------------------------------------------------------- what can happen

  sound(name) {
    this.sounds.push(name);
  }

  add(thing) {
    this.room.things.push(thing);
  }

  award(points, { middle, y }) {
    this.trip.score += points;
    this.notes.push({ text: `${points}`, x: middle, y, age: 0, life: 45 });
  }

  /** The points for one of several enemies in a row, twice as many each time, and then a life. */
  reward(chain, thing) {
    this.sound("stomp");
    if (chain > 6) this.addLife(thing);
    else this.award(100 * 2 ** chain, thing);
  }

  addStamp() {
    this.trip.score += 50;
    this.sound("stamp");
    if (++this.trip.stamps < 100) return;
    this.trip.stamps = 0;
    this.addLife(this.hero);
  }

  addLife(thing) {
    this.trip.lives++;
    this.note("+1 LIFE", thing);
    this.sound("life");
  }

  note(text, { middle, y }) {
    this.notes.push({ text, x: middle, y, age: 0, life: 70 });
  }

  /** The hero hits a tile from below. */
  bump({ column, row }) {
    const { room, hero } = this;
    const { holds, crate, hidden } = room.tile(column, row);
    this.sound("bump");
    if (!holds && !crate) return;
    this.shake(column, row);
    if (crate && !holds && hero.power) this.smash(column, row);
    if (!holds) return;
    if (!this.stays(column, row)) room.set(column, row, "u");
    if (hidden) hero.vy = 0;
    this.open(holds, column * TILE, row * TILE);
  }

  /** What stands on a tile that is hit from below flies away. */
  shake(column, row) {
    const { room } = this;
    this.bumps.push({ column, row, age: 0, life: 12 });
    const above = { x: column * TILE, right: (column + 1) * TILE, y: row * TILE - 4, feet: row * TILE, middle: (column + 0.5) * TILE };
    for (const thing of room.things) if (thing.walks && !thing.gone && thing.touches(above)) thing.knock(this, above);
    if (!room.tile(column, row - 1).stamp) return;
    room.set(column, row - 1, " ");
    this.open("stamp", column * TILE, row * TILE);
  }

  smash(column, row) {
    this.room.set(column, row, " ");
    this.trip.score += 10;
    this.sound("smash");
    const [x, y] = [column * TILE, row * TILE];
    for (const [dx, dy, vx, vy] of [[0, 0, -1.2, -4.5], [8, 0, 1.2, -4.5], [0, 8, -0.9, -2.8], [8, 8, 0.9, -2.8]]) {
      this.add(new Splinter({ x: x + dx, y: y + dy, width: 8, height: 8 }, vx, vy));
    }
  }

  /** Whether more is left in a crate that holds several stamps. */
  stays(column, row) {
    if (this.room.tile(column, row).holds !== "stamps") return false;
    const crate = `${column} ${row}`;
    this.full[crate] = (this.full[crate] ?? STAMPS_IN_A_CRATE) - 1;
    return this.full[crate] > 0;
  }

  open(holds, x, y) {
    if (holds.startsWith("stamp")) {
      this.add(new LooseStamp(x, y));
      this.addStamp();
      return;
    }
    const Content = { power: this.hero.power === SMALL ? Apple : Envelope, espresso: Espresso, beret: Beret }[holds];
    this.add(new Content(x, y));
    this.sound("appear");
  }

  // ---------------------------------------------------------------- scenes

  grow(limit) {
    const power = Math.min(this.hero.power + 1, limit);
    this.sound("power");
    if (power > this.hero.power) this.scene = scenes.change(this, power);
  }

  shrink() {
    this.sound("shrink");
    this.hero.immune = 120;
    this.scene = scenes.change(this, this.hero.power - 1);
  }

  lose() {
    this.scene = scenes.lose(this);
  }

  board(balloon) {
    this.scene = scenes.flyAway(this, balloon);
  }

  pullLever() {
    this.scene = scenes.stampBug(this);
  }

  /** The tube on which the hero stands, if it leads somewhere. */
  get entrance() {
    const { hero, room } = this;
    if (hero.air || hero.ride) return null;
    const tubes = Object.entries(this.links).map(([from, to]) => ({ ...room.tubes[from], to }));
    return tubes.find(({ column, row }) => row * TILE === hero.feet && Math.abs(hero.middle - (column + 1) * TILE) < 10);
  }

  enterTube() {
    const { entrance } = this;
    if (entrance) this.scene = scenes.travel(this, entrance);
  }
}
