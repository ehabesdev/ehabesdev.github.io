// Everything that can hurt the hero.

import { Falling, Thing } from "./thing.js";
import { TILE, VIEW } from "./room.js";

/** An enemy hurts the hero, except if the hero jumps on it. */
class Enemy extends Thing {
  facing = -1;
  points = 100;

  touch(world) {
    const { hero } = world;
    if (hero.express) this.knock(world, hero);
    else if (!this.spiky && this.isBelow(hero)) {
      world.reward(hero.chain, this);
      hero.bounce();
      this.stomp(world);
    } else hero.hurt(world);
  }

  isBelow(hero) {
    return hero.vy > this.vy && hero.feet - hero.vy <= this.y + 7;
  }

  stomp(world) {
    this.gone = true;
    world.add(new Falling(this, 0, 0));
  }

  /** Something hits the enemy so hard that it flies away. */
  knock(world, from) {
    this.gone = true;
    world.award(this.points, this);
    world.add(new Falling(this, from.middle < this.middle ? 1 : -1));
    world.sound("knock");
  }

  /** Turn away from another enemy. */
  turnFrom(other) {
    this.vx = Math.abs(this.vx) * (this.middle < other.middle ? -1 : 1);
  }
}

/** A bug just walks on, and falls into every hole. */
export class Bug extends Enemy {
  walks = true;
  vx = -0.5;
  flat = 0; // steps for which it still lies there

  constructor(left, top) {
    super(left, top, 13, 12);
  }

  step(world) {
    if (this.flat) this.gone = !--this.flat;
    else this.walk(world);
  }

  touch(world) {
    if (!this.flat) super.touch(world);
  }

  stomp() {
    this.flat = 30;
    this.walks = false;
  }

  knock(world, from) {
    if (!this.flat) super.knock(world, from);
  }

  get look() {
    return this.flat ? "bug-flat" : `bug-${(this.age >> 3) % 2}`;
  }
}

/** A snail turns at holes. In its shell it can be kicked, and then it sweeps away what is in front of it. */
export class Snail extends Enemy {
  walks = true;
  vx = -0.35;
  hides = 0; // steps until it looks out again
  sweeps = 0; // enemies that the shell has hit
  spared = 0; // steps in which the shell cannot hurt the one who has kicked it

  constructor(left, top) {
    super(left, top, 13, 13);
  }

  step(world) {
    if (this.spared) this.spared--;
    if (this.hides) this.rest(world);
    else if (this.slides) this.slide(world);
    else this.stroll(world);
  }

  stroll(world) {
    const { floor } = this.walk(world);
    this.facing = Math.sign(this.vx);
    const ahead = this.vx > 0 ? this.right : this.x;
    if (floor && !world.room.blocked(ahead, this.feet, 1, 1)) this.vx = -this.vx;
  }

  rest(world) {
    this.vx = 0;
    this.walk(world);
    if (--this.hides) return;
    this.vx = this.facing * 0.35;
    this.walks = true;
  }

  slide(world) {
    const { wall } = this.walk(world);
    if (wall) world.sound("bump");
    for (const other of world.room.things) {
      if (other === this || !other.knock || other.gone || !other.touches(this)) continue;
      other.points = 100 * 2 ** this.sweeps++;
      other.knock(world, this);
    }
  }

  get slides() {
    return Math.abs(this.vx) > 1;
  }

  touch(world) {
    const { hero } = world;
    if (this.spared) return;
    if (this.hides && !hero.express) this.kick(world);
    else super.touch(world);
  }

  kick(world) {
    this.vx = world.hero.middle < this.middle ? 3 : -3;
    this.hides = 0;
    this.sweeps = 0;
    this.spared = 12;
    world.award(100, this);
    world.sound("kick");
  }

  stomp() {
    this.vx = 0;
    this.hides = 420;
    this.spared = 8;
    this.walks = false;
  }

  get look() {
    if (this.slides) return `shell-${(this.age >> 2) % 4}`;
    if (this.hides) return this.hides < 90 && this.hides % 16 < 8 ? "shell-out" : "shell-0";
    return `snail-${(this.age >> 4) % 2}`;
  }
}

/** A moth flutters up and down. */
export class Moth extends Enemy {
  look = "moth-0";
  points = 200;

  constructor(left, top) {
    super(left, top, 13, 10);
    this.home = this.y;
  }

  step() {
    this.x -= 0.6;
    this.y = this.home + Math.sin(this.age / 26) * 26;
    this.look = `moth-${(this.age >> 2) % 2}`;
  }
}

/** Nobody can jump on a thumbtack. */
export class Tack extends Enemy {
  look = "tack-0";
  walks = true;
  spiky = true;
  points = 200;
  vx = -0.4;

  constructor(left, top) {
    super(left, top, 12, 13);
  }

  step(world) {
    this.walk(world);
    this.look = `tack-${(this.age >> 3) % 2}`;
  }
}

/** A thistle grows out of a tube, but not if the hero stands beside it. */
export class Thistle extends Enemy {
  behind = true;
  spiky = true;
  points = 200;
  look = "thistle";

  constructor(left, top) {
    super(left + TILE / 2, top + 26, 12, 24);
    this.home = this.y;
    this.out = 0; // pixels
    this.clock = 60;
  }

  step({ hero }) {
    const near = Math.abs(hero.middle - this.middle) < 30;
    if (near && !this.out) return;
    this.clock++;
    const time = this.clock % 210;
    this.out = Math.max(0, Math.min(time - 90, 26, 210 - time));
    this.y = this.home - this.out;
  }

  touch(world) {
    if (this.out > 4) super.touch(world);
  }
}

/** An ember leaps out of the lava. */
export class Ember extends Enemy {
  behind = true;
  spiky = true;
  look = "ember";

  constructor(left, top) {
    super(left, top + TILE, 10, 12);
    this.home = this.y;
  }

  step(world) {
    if (this.y < this.home || this.vy) {
      this.y += this.vy;
      this.vy += 0.16;
      this.upsideDown = this.vy > 0;
      if (this.y >= this.home) Object.assign(this, { y: this.home, vy: 0 });
    } else if (this.age % 130 === 40) {
      this.vy = -5.6;
      world.sound("ember");
    }
  }

  knock() {}
}

/** Links that turn around a block. At the end hangs a lantern. */
export class Chain extends Enemy {
  knock = null; // neither a paper plane nor a shell can do anything to it

  constructor(left, top, turn) {
    super(left, top, TILE, TILE);
    this.turn = turn;
    this.links = [1, 2, 3, 4, 5, 6];
  }

  /** Where the links are. */
  get spots() {
    const angle = this.turn * this.age * 0.028;
    return this.links.map((link) => ({ x: this.middle + Math.cos(angle) * link * 9, y: this.y + 8 + Math.sin(angle) * link * 9 }));
  }

  touches({ x, right, y, feet }) {
    return this.spots.some((spot) => spot.x + 3 > x && spot.x - 3 < right && spot.y + 3 > y && spot.y - 3 < feet);
  }

  touch(world) {
    world.hero.hurt(world);
  }
}

/** The big bug lives in the hall of the castle and throws errors. */
export class BigBug extends Enemy {
  look = "bigbug-0";
  spiky = true;
  stays = true;
  strength = 6; // paper planes that it can take
  points = 5000;
  dazed = 0;
  vx = -0.5;

  constructor(left, top) {
    super(left, top, 30, 28);
    this.home = this.x;
  }

  step(world) {
    if (this.dazed) this.dazed--;
    this.facing = world.hero.middle < this.middle ? -1 : 1;
    if (this.x < this.home - 56) this.vx = Math.abs(this.vx);
    if (this.x > this.home + 24) this.vx = -Math.abs(this.vx);
    const { floor } = this.walk(world);
    if (floor && this.age % 150 === 149) this.vy = -5.4;
    if (this.age % 110 === 60) {
      world.add(new ErrorSign(this));
      world.sound("error");
    }
    this.look = this.vy < 0 ? "bigbug-1" : `bigbug-${(this.age >> 3) % 2}`;
  }

  touch(world) {
    if (!world.hero.express) world.hero.hurt(world);
  }

  knock(world, from) {
    if (this.dazed) return;
    this.dazed = 20;
    world.sound("knock");
    if (--this.strength) return;
    super.knock(world, from);
    world.sound("fixed");
  }

  /** Run to a place. Return whether the bug is there. */
  charge(world, middle) {
    const way = middle - this.middle;
    const there = Math.abs(way) < 2;
    this.facing = Math.sign(way) || this.facing;
    this.vx = there ? 0 : Math.sign(way) * 1.8;
    this.look = `bigbug-${(world.age >> 2) % 2}`;
    return !!this.walk(world).floor && there;
  }

  squash() {
    Object.assign(this, { look: "bigbug-flat", points: 0, step() {}, touch() {} });
  }
}

/** A red cross in a circle, as everybody knows it from computers. */
export class ErrorSign extends Enemy {
  look = "error-0";
  spiky = true;

  constructor({ middle, y, facing }) {
    super(0, 0, 10, 10);
    Object.assign(this, { x: middle - 5 + facing * 14, y: y + 8, vx: facing * 1.5 });
  }

  step({ hero, room }) {
    this.x += this.vx;
    this.y += Math.sign(hero.feet - 8 - this.y) * 0.25;
    this.look = `error-${(this.age >> 3) % 2}`;
    this.gone = this.right < room.camera || this.x > room.camera + VIEW;
  }
}
