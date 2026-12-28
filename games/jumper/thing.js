// What everything in a room has in common.

import { TILE } from "./room.js";

const GRAVITY = 0.3;
const FASTEST_FALL = 4;

/** A thing has a place, a size, a speed and a look, the name of its picture. x and y are its left upper corner. */
export class Thing {
  vx = 0;
  vy = 0;
  age = 0; // steps since the camera came near
  belt = 0; // the speed of the belt below the feet
  gone = false;
  stays = false; // whether it is still there when the camera has left it behind
  behind = false; // whether it is drawn behind the tiles

  /** At first a thing stands in the middle of a tile, at the bottom. */
  constructor(left, top, width, height) {
    Object.assign(this, { x: left + (TILE - width) / 2, y: top + TILE - height, width, height });
  }

  get right() {
    return this.x + this.width;
  }

  get feet() {
    return this.y + this.height;
  }

  get middle() {
    return this.x + this.width / 2;
  }

  touches(other) {
    return this.x < other.right && this.right > other.x && this.y < other.feet && this.feet > other.y;
  }

  /** What the thing does in a step. */
  step() {}

  /** What happens as long as the hero touches it. */
  touch() {}

  /** Walk and fall, and turn at walls. Return what has stopped the thing. */
  walk(world) {
    const { vx } = this;
    this.vx += this.belt;
    const forward = this.vx * vx > 0;
    this.vy = Math.min(this.vy + GRAVITY, FASTEST_FALL);
    const hit = world.room.move(this);
    this.vx = hit.wall && forward ? -vx : vx;
    this.belt = world.room.belt(hit.floor);
    return hit;
  }
}

/** Something that falls off the screen, through everything. */
export class Falling extends Thing {
  upsideDown = true;

  constructor({ x, y, width, height, look, facing }, vx = 1, vy = -3) {
    super(0, 0, width, height);
    Object.assign(this, { x, y, look, facing, vx, vy });
  }

  step() {
    this.vy += GRAVITY;
    this.x += this.vx;
    this.y += this.vy;
  }
}

/** A splinter of a crate. */
export class Splinter extends Falling {
  upsideDown = false;
  look = "splinter";
}

/** A small cloud that is seen for a moment. */
export class Puff extends Thing {
  look = "puff-0";

  constructor(x, y) {
    super(0, 0, 0, 0);
    Object.assign(this, { x, y });
  }

  step() {
    this.look = `puff-${this.age >> 2}`;
    this.gone = this.age >= 12;
  }
}
