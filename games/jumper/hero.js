// The hero: a little courier who runs, jumps, ducks and throws paper planes.

import { AIRMAIL, PaperPlane, SMALL, TALL } from "./items.js";
import { TILE } from "./room.js";
import { Thing } from "./thing.js";

// All speeds are in pixels a step, and there are sixty steps in a second.
const WALK = { speed: 1.5, push: 0.05 };
const RUN = { speed: 2.6, push: 0.065 };
const FRICTION = 0.07;
const SKID = 0.14;
const FALL = 0.45;
const FASTEST_FALL = 4.5;
const PATIENCE = 6; // so many steps a jump may be pressed too early or too late

const HEIGHT = [14, 26, 26]; // small, tall and with airmail

export class Hero extends Thing {
  nimble = true;
  facing = 1;
  held = {}; // the keys of the step before
  air = 0; // steps since the hero stood on something
  wish = 0; // steps for which a jump that was pressed too early still counts
  lift = 0; // the gravity as long as the jump is held
  chain = 0; // enemies that were hit without touching the ground
  stride = 0; // how far the hero has walked, for the legs
  throwing = 0;
  immune = 0; // steps left, after an enemy has hurt the hero
  express = 0; // steps left in which nothing can hurt the hero
  ducks = false;
  pose = ""; // set by scenes, otherwise it follows from what the hero does
  ride = null; // the platform below the feet

  constructor(left, top, power) {
    super(left, top, 10, HEIGHT[power]);
    this.power = power;
  }

  step(world, keys) {
    const pressed = (key) => keys[key] && !this.held[key];
    this.duck(world.room, keys);
    this.walk(keys, this.ducks && !this.squeezed(world.room));
    if (pressed("jump")) this.wish = PATIENCE;
    if (this.wish && this.air < PATIENCE) this.jump(world);
    if (pressed("run") && this.power === AIRMAIL && !this.ducks) this.throwPlane(world);
    this.vy = Math.min(this.vy + (keys.jump && this.vy < 0 ? this.lift : FALL), FASTEST_FALL);
    this.go(world);
    for (const counter of ["wish", "throwing", "immune", "express"]) this[counter] = Math.max(0, this[counter] - 1);
    this.held = { ...keys };
  }

  walk(keys, stays) {
    const way = stays ? 0 : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const { speed, push } = keys.run ? RUN : WALK;
    const pace = Math.abs(this.vx);
    this.skids = way * this.vx < 0;
    if (this.skids) this.vx += way * SKID;
    else if (way && pace <= speed) this.vx = way * Math.min(speed, pace + push);
    else if (!this.air) this.vx = Math.sign(this.vx) * Math.max(0, pace - FRICTION);
    if (way) this.facing = way;
    this.stride = this.vx ? this.stride + Math.abs(this.vx) : 0;
  }

  jump(world) {
    const pace = Math.abs(this.vx);
    this.vy = -(4.2 + 0.32 * pace);
    this.lift = 0.125 + 0.012 * pace;
    this.air = PATIENCE;
    this.wish = 0;
    this.ride = null;
    world.sound(this.power ? "jump-tall" : "jump");
  }

  /** Jump off the back of an enemy, higher if the key is held. */
  bounce() {
    this.vy = this.held.jump ? -4.8 : -3;
    this.lift = 0.14;
    this.chain++;
  }

  go(world) {
    const { room } = world;
    const { feet, vx, vy } = this;
    this.vx += this.belt;
    const { floor, ceiling, wall } = room.move(this);
    this.vx = wall ? 0 : vx;
    this.belt = room.belt(floor);
    this.ride = floor || vy < 0 ? null : this.platform(room, feet);
    if (ceiling) world.bump(ceiling.sort((a, b) => this.farFrom(a) - this.farFrom(b))[0]);
    if (floor || this.ride) this.air = this.chain = 0;
    else this.air++;
    const { x } = this;
    this.x = Math.min(Math.max(x, room.camera), room.width - this.width);
    if (this.x !== x) this.vx = 0;
  }

  /** Stand on a platform, if the feet have come down on one. */
  platform(room, feet) {
    const below = room.things.find((thing) => thing.carries && this.x < thing.right && this.right > thing.x && feet <= thing.y + 4 && this.feet >= thing.y);
    if (!below) return null;
    this.y = below.y - this.height;
    this.vy = 0;
    return below;
  }

  farFrom({ column }) {
    return Math.abs(this.middle - (column + 0.5) * TILE);
  }

  duck(room, keys) {
    if (!this.power) this.ducks = false;
    else if (!this.air) this.ducks = !!keys.down || (this.ducks && this.squeezed(room));
    this.resize(this.ducks ? HEIGHT[SMALL] : HEIGHT[this.power]);
  }

  /** Whether there is no room to stand up. */
  squeezed(room) {
    return room.blocked(this.x, this.feet - HEIGHT[TALL], this.width, HEIGHT[TALL]);
  }

  resize(height) {
    this.y += this.height - height;
    this.height = height;
  }

  become(power) {
    this.power = power;
    this.resize(HEIGHT[power]);
  }

  /** An enemy takes away what the hero has got from the last parcel. */
  hurt(world) {
    if (this.immune || this.express) return;
    if (this.power) world.shrink();
    else world.lose();
  }

  throwPlane(world) {
    if (world.room.things.filter((thing) => thing instanceof PaperPlane).length >= 2) return;
    world.add(new PaperPlane(this));
    world.sound("throw");
    this.throwing = 12;
  }

  get look() {
    const size = this.power ? "tall" : "small";
    return `${size}-${this.pose || this.move}`;
  }

  get move() {
    if (this.ducks) return "duck";
    if (this.throwing) return "throw";
    if (this.air) return "jump";
    if (this.skids) return "skid";
    if (!this.vx) return "stand";
    return ["walk1", "walk2", "walk3", "walk2"][Math.floor(this.stride / 9) % 4];
  }
}
