// What happens by itself, while the player watches. Each scene goes on for a step after every yield.

import { BigBug, ErrorSign } from "./enemies.js";
import { Cat, GiantStamp } from "./fixtures.js";
import { SMALL } from "./items.js";
import { TILE } from "./room.js";

const wait = function* (steps) {
  for (let step = 0; step < steps; step++) yield;
};

/** Everything stands still while the hero gets another size. */
export function* change(world, power) {
  const { hero, trip } = world;
  const before = hero.power;
  for (let step = 0; step < 40; step++) {
    hero.become(step % 10 < 5 ? before : power);
    yield;
  }
  hero.become(power);
  trip.power = power;
}

export function* lose(world) {
  const { hero, trip } = world;
  const fell = hero.y > 14 * TILE;
  world.sound("lost");
  trip.power = SMALL;
  hero.become(SMALL);
  hero.pose = "fall";
  yield* wait(fell ? 0 : 24);
  for (hero.vy = -5.2; !fell && hero.y < 17 * TILE; hero.vy += 0.2) {
    hero.y += hero.vy;
    yield;
  }
  yield* wait(fell ? 130 : 40);
  trip.lives--;
  world.result = "lost";
}

/** Slide through a tube to another place. */
export function* travel(world, { to, column }) {
  const { hero } = world;
  hero.behind = true;
  hero.ducks = false;
  hero.become(hero.power);
  hero.pose = "stand";
  hero.vx = 0;
  hero.x = (column + 1) * TILE - hero.width / 2;
  world.sound("tube");
  for (let step = 0; step < 40; step++) {
    hero.y += 1;
    yield;
  }
  yield* wait(10);

  world.room = world.rooms.find((room) => room.tubes[to]);
  const exit = world.room.tubes[to];
  const mouth = (exit.row + (exit.hangs ? 1 : 0)) * TILE;
  hero.x = (exit.column + 1) * TILE - hero.width / 2;
  hero.y = exit.hangs ? mouth - hero.height : mouth;
  world.room.follow(hero);
  world.sound("tube");
  while (exit.hangs ? hero.y < mouth : hero.feet > mouth) {
    hero.y += exit.hangs ? 1 : -1;
    yield;
  }
  hero.behind = false;
  hero.pose = "";
  hero.vy = 0;
}

/** The higher the hero has caught the ladder, the more points there are. */
export function* flyAway(world, balloon) {
  const { hero } = world;
  const height = (balloon.feet - hero.feet) / (balloon.height - hero.height); // from 0 to 1
  world.award([100, 200, 500, 1000, 2000, 5000][Math.min(5, Math.max(0, Math.floor(height * 6)))], hero);
  world.sound("ladder");
  Object.assign(hero, { vx: 0, vy: 0, facing: 1, pose: "climb", express: 0, immune: 0 });
  hero.x = balloon.middle - hero.width / 2;
  yield* wait(20);
  balloon.passenger = true;
  world.sound("won");
  while (hero.feet > balloon.y - 2) {
    hero.y -= 1.5;
    hero.stride += 1.5;
    yield;
  }
  hero.behind = true;
  hero.pose = "stand";
  for (let speed = 0; balloon.feet > -16; speed = Math.min(speed + 0.02, 1.6)) {
    balloon.y -= speed;
    hero.y -= speed;
    countTime(world);
    yield;
  }
  while (world.time) {
    countTime(world);
    yield;
  }
  yield* wait(40);
  world.result = "won";
}

/** Every second that is left is worth ten points. */
function countTime(world) {
  if (!world.time) return;
  world.time = Math.max(0, world.time - 60);
  world.trip.score += 10;
  if (world.age % 4 === 0) world.sound("tick");
}

/** The big bug runs at the hero, but the giant stamp is faster. */
export function* stampBug(world) {
  const { hero, room } = world;
  const find = (Kind) => room.things.find((thing) => thing instanceof Kind);
  const [stamp, bug] = [find(GiantStamp), find(BigBug)];
  room.things = room.things.filter((thing) => !(thing instanceof ErrorSign));
  Object.assign(hero, { vx: 0, facing: -1, pose: "stand" });
  world.sound("lever");
  yield* wait(20);

  const [top, floor] = [stamp.y, 13 * TILE];
  const place = hero.middle - 70;
  for (let ready = false; !ready; ) {
    const above = stamp.slide(place, 3);
    ready = (!bug || bug.charge(world, place)) && above;
    yield;
  }
  for (let speed = 0; stamp.feet < floor; speed += 0.6) {
    stamp.y = Math.min(stamp.y + speed, floor - stamp.height);
    yield;
  }
  world.quake = 24;
  world.sound("slam");
  if (bug) {
    world.award(bug.points, bug);
    bug.squash();
  }
  yield* wait(50);
  for (; stamp.y > top; stamp.y -= 1.5) yield;
  world.note(bug ? "BUG FIXED!" : "NO BUGS LEFT", bug ?? hero);
  world.sound("won");
  while (world.time) {
    countTime(world);
    yield;
  }
  yield* wait(40);
  yield* deliver(world);
}

/** The hero walks to the cat and gives it the letter. */
function* deliver(world) {
  const { hero, room } = world;
  const cat = [...room.asleep, ...room.things].find((thing) => thing instanceof Cat);
  hero.pose = "";
  while (hero.right < cat.x - 20) {
    hero.step(world, { right: true });
    yield* moving(world, 1);
  }
  Object.assign(hero, { vx: 0, pose: "give" });
  yield* wait(40);
  cat.happy = true;
  world.sound("life");
  yield* moving(world, 170);
  world.result = "won";
}

/** All things but the hero go on for some steps. */
function* moving(world, steps) {
  for (let step = 0; step < steps; step++) {
    for (const thing of world.room.things) world.move(thing);
    world.room.follow(world.hero);
    yield;
  }
}
