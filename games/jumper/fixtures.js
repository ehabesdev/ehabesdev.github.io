// What stands in a level: platforms, the mailbox, the balloon, the giant stamp and its lever.

import { BigBug } from "./enemies.js";
import { Thing } from "./thing.js";
import { TILE } from "./room.js";

/** Something that carries the hero. */
class Platform extends Thing {
  carries = true;

  glide({ hero, room }, dx, dy) {
    this.x += dx;
    this.y += dy;
    if (hero.ride !== this) return;
    if (!room.blocked(hero.x + dx, hero.y, hero.width, hero.height)) hero.x += dx;
    hero.y = this.y - hero.height;
  }
}

/** A gondola swings from side to side, or up and down. */
export class Gondola extends Platform {
  look = "gondola";

  constructor(left, top, wide, high) {
    super(left, top, 40, 10);
    Object.assign(this, { wide, high, home: { x: this.x, y: this.y } });
  }

  step(world) {
    const swing = Math.sin(this.age / 48);
    this.glide(world, this.home.x + swing * this.wide - this.x, this.home.y + swing * this.high - this.y);
  }
}

/** A loose plank falls soon after the hero has stepped on it. */
export class Plank extends Platform {
  look = "plank";
  loose = 0; // steps since then

  constructor(left, top) {
    super(left, top, TILE, 8);
    this.y = top;
  }

  step(world) {
    if (world.hero.ride === this && !this.loose) world.sound("creak");
    if (world.hero.ride === this || this.loose) this.loose++;
    if (this.loose > 22) this.vy = Math.min(this.vy + 0.12, 3.5);
    this.glide(world, 0, this.vy);
  }
}

/** After a mishap the hero starts again at the mailbox. */
export class Mailbox extends Thing {
  look = "mailbox-0";

  constructor(left, top) {
    super(left, top, 12, 24);
  }

  step(world) {
    if (!world.checkpoint && world.hero.x >= this.x) {
      world.checkpoint = true;
      world.sound("mailbox");
    }
    this.look = `mailbox-${world.checkpoint ? 1 : 0}`;
  }
}

/** The balloon takes the hero to the next level. From the basket hangs a ladder. */
export class Balloon extends Thing {
  look = "balloon";
  passenger = false;

  constructor(left, top) {
    super(left, top, 8, 112);
  }

  step() {
    if (!this.passenger) this.sway = Math.sin(this.age / 40) * 2;
  }

  touch(world) {
    world.board(this);
  }
}

/** The giant stamp hangs on a rail below the ceiling, always above the big bug. */
export class GiantStamp extends Thing {
  look = "giant-stamp";
  stays = true;

  constructor(left, top) {
    super(left, top, 44, 30);
    this.home = this.middle;
  }

  /** Slide towards a place, not faster than some pixels. Return whether the stamp is there. */
  slide(middle, speed) {
    const way = middle - this.middle;
    this.x += Math.sign(way) * Math.min(speed, Math.abs(way));
    return Math.abs(way) <= speed;
  }

  step({ room }) {
    const bug = room.things.find((thing) => thing instanceof BigBug);
    if (bug) this.slide(bug.middle, 0.3);
  }
}

/** The lever lets the giant stamp fall. */
export class Lever extends Thing {
  look = "lever-0";

  constructor(left, top) {
    super(left, top, 10, 14);
  }

  touch(world) {
    if (this.look === "lever-1") return;
    this.look = "lever-1";
    world.pullLever();
  }
}

/** Somebody in the castle has never got a letter. */
export class Cat extends Thing {
  look = "cat-0";
  happy = false;

  constructor(left, top) {
    super(left, top, 14, 16);
  }

  step() {
    this.look = this.happy ? `cat-${2 + ((this.age >> 3) % 2)}` : `cat-${this.age % 160 < 8 ? 1 : 0}`;
  }
}
