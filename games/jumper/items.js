// What comes out of parcels and crates, and what the hero throws.

import { Puff, Thing } from "./thing.js";
import { TILE, VIEW } from "./room.js";

/** What the hero is, and becomes with an apple and an airmail envelope. */
export const SMALL = 0;
export const TALL = 1;
export const AIRMAIL = 2;

/** Something that rises out of a parcel before it does anything else. */
class Content extends Thing {
  behind = true;
  rises = TILE; // pixels that are left

  step(world) {
    if (this.rises) {
      this.y -= 0.5;
      this.rises -= 0.5;
      return;
    }
    this.behind = false;
    this.live(world);
  }

  live() {}

  touch(world) {
    if (this.rises > TILE / 2) return;
    this.gone = true;
    this.give(world);
  }
}

/** A stamp jumps out and is the hero's at once. */
export class LooseStamp extends Content {
  look = "stamp-0";
  vy = -4;

  constructor(left, top) {
    super(left, top - TILE, 12, 14);
  }

  step() {
    this.vy += 0.25;
    this.y += this.vy;
    this.look = `stamp-${(this.age >> 1) % 4}`;
    this.gone = this.age > 28;
  }

  touch() {}
}

/** An apple rolls away. It makes the hero tall. */
export class Apple extends Content {
  look = "apple";

  constructor(left, top) {
    super(left, top, 13, 13);
  }

  live(world) {
    this.vx ||= 1;
    this.walk(world);
  }

  get quarters() {
    return this.rises ? 0 : Math.floor(this.x / 11) % 4;
  }

  give(world) {
    world.award(1000, this);
    world.grow(TALL);
  }
}

/** With the airmail envelope the hero can throw paper planes. */
export class Envelope extends Content {
  look = "envelope";

  constructor(left, top) {
    super(left, top, 14, 12);
  }

  give(world) {
    world.award(1000, this);
    world.grow(AIRMAIL);
  }
}

/** One more beret is one more courier. */
export class Beret extends Content {
  look = "beret";

  constructor(left, top) {
    super(left, top, 14, 11);
  }

  live(world) {
    this.vx ||= 1;
    this.walk(world);
  }

  give(world) {
    world.addLife(this);
  }
}

/** Nothing can stop a courier who has had an espresso. */
export class Espresso extends Content {
  look = "espresso-0";

  constructor(left, top) {
    super(left, top, 13, 13);
  }

  live(world) {
    this.vx ||= 1.2;
    const { floor } = this.walk(world);
    if (floor) this.vy = -4.4;
    this.look = `espresso-${(this.age >> 3) % 2}`;
  }

  give(world) {
    world.award(1000, this);
    world.hero.express = 600;
    world.sound("power");
  }
}

export class PaperPlane extends Thing {
  look = "plane";

  constructor({ middle, y, facing, vx }) {
    super(0, 0, 12, 6);
    Object.assign(this, { x: middle - 6 + facing * 6, y: y + 9, vx: facing * 3 + vx / 2, facing });
  }

  step(world) {
    const { room } = world;
    this.vy = Math.cos(this.age / 7) * 0.7;
    const { wall, floor, ceiling } = room.move(this);
    const enemy = room.things.find((thing) => thing.knock && !thing.gone && thing.touches(this));
    enemy?.knock(world, this);
    this.gone = !!(enemy || wall || floor || ceiling);
    if (this.gone) world.add(new Puff(this.middle, this.y + 3));
    else if (this.x > room.camera + VIEW || this.right < room.camera) this.gone = true;
  }
}
