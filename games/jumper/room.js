// A room: a map of tiles, the things in it, and the part of it that the screen shows.

export const TILE = 16;
export const ROWS = 15;
export const VIEW = 256; // the width of the screen

const solid = true;
const AIR = {};

/** The tiles by their character in the map. levels.js explains them. */
const TILES = {
  "#": { solid },
  "=": { solid },
  X: { solid, crate: true },
  "%": { solid, crate: true, holds: "stamps" },
  $: { solid, crate: true, holds: "espresso" },
  "?": { solid, holds: "stamp" },
  "!": { solid, holds: "power" },
  ":": { hidden: true, holds: "stamp" },
  "+": { hidden: true, holds: "beret" },
  u: { solid }, // an empty parcel
  "^": { ledge: true },
  "-": { ledge: true },
  ">": { solid, belt: 0.6 },
  "<": { solid, belt: -0.6 },
  "[": { solid },
  "]": { solid },
  "{": { solid },
  "}": { solid },
  "~": { deadly: true },
  o: { stamp: true },
};
for (const digit of "123456789") TILES[digit] = { solid, tube: digit };

export class Room {
  camera = 0;
  things = [];
  asleep = []; // things that wait until the camera comes near, the nearest first
  decor = [];
  tubes = {}; // where the tubes with a number are

  /** create() makes a thing from its character and its place, or returns nothing. */
  constructor({ theme, map }, create) {
    this.theme = theme;
    this.rows = join(map);
    this.width = this.rows[0].length * TILE;
    for (let column = 0; column < this.rows[0].length; column++) {
      for (let row = 0; row < ROWS; row++) this.place(this.at(column, row), column, row, create);
    }
  }

  place(character, column, row, create) {
    const tile = TILES[character];
    if (character === "@") this.start = { left: column * TILE, top: row * TILE };
    if (tile?.tube) this.tubes[tile.tube] = { column, row, hangs: "{[".includes(this.at(column, row - 1)) };
    if (tile || character === " ") return;
    this.set(column, row, " ");
    const thing = create(character, column * TILE, row * TILE);
    if (thing) this.asleep.push(thing);
    else this.decor.push({ character, column, row });
  }

  /** Let the camera follow the hero, but never back, and wake up what it comes near to. */
  follow(hero) {
    this.camera = Math.max(this.camera, Math.min(hero.middle - 112, this.width - VIEW));
    while (this.asleep[0]?.x < this.camera + VIEW + TILE) this.things.push(this.asleep.shift());
    this.things = this.things.filter((thing) => !thing.gone && thing.y < (ROWS + 2) * TILE && (thing.stays || thing.right > this.camera - 5 * TILE));
  }

  at(column, row) {
    return this.rows[row]?.[column] ?? " ";
  }

  tile(column, row) {
    return TILES[this.at(column, row)] ?? AIR;
  }

  set(column, row, character) {
    const line = this.rows[row];
    this.rows[row] = line.slice(0, column) + character + line.slice(column + 1);
  }

  /** Whether something solid is inside an area. */
  blocked(x, y, width, height) {
    return this.tilesIn(x, y, width, height).some(({ column, row }) => this.tile(column, row).solid);
  }

  /** The speed at which a floor carries what stands on it. */
  belt(floor) {
    return floor?.map(({ column, row }) => this.tile(column, row).belt).find(Boolean) ?? 0;
  }

  tilesIn(x, y, width, height) {
    const found = [];
    for (let row = Math.floor(y / TILE); row * TILE < y + height; row++) {
      for (let column = Math.floor(x / TILE); column * TILE < x + width; column++) found.push({ column, row });
    }
    return found;
  }

  /**
   * Move a body by its speed, and stop it at what is solid.
   *
   * Return what has stopped it: a wall, the tiles of the floor, or the tiles of the ceiling.
   */
  move(body) {
    const hit = { wall: false, floor: null, ceiling: null };
    this.moveSideways(body, hit);
    const { x, y, width, height } = body;
    body.y += body.vy;
    const falls = body.vy >= 0;
    const row = Math.floor((falls ? body.y + height : body.y) / TILE);
    const touched = this.tilesIn(x, row * TILE, width, 1);
    if (falls) {
      const above = y + height <= row * TILE + 0.01;
      const floor = touched.filter(({ column }) => this.tile(column, row).solid || (above && this.tile(column, row).ledge));
      if (!floor.length) return hit;
      hit.floor = floor;
      body.y = row * TILE - height;
    } else {
      const below = y >= (row + 1) * TILE;
      const ceiling = touched.filter(({ column }) => this.tile(column, row).solid || (below && this.tile(column, row).hidden));
      if (!ceiling.length || (body.nimble && slip(body, ceiling, touched))) return hit;
      hit.ceiling = ceiling;
      body.y = (row + 1) * TILE;
    }
    body.vy = 0;
    return hit;
  }

  moveSideways(body, hit) {
    body.x += body.vx;
    if (!body.vx) return;
    const right = body.vx > 0;
    const column = Math.floor((right ? body.x + body.width - 0.01 : body.x) / TILE);
    if (!this.blocked(column * TILE, body.y, 1, body.height)) return;
    hit.wall = true;
    body.x = right ? column * TILE - body.width : (column + 1) * TILE;
    body.vx = 0;
  }
}

/** Whoever hits a corner only with the edge of the head slips past it. */
function slip(body, ceiling, touched) {
  if (ceiling.length > 1 || touched.length < 2) return false;
  const [{ column }] = ceiling;
  const toRight = (column + 1) * TILE - body.x;
  const toLeft = body.x + body.width - column * TILE;
  if (Math.min(toRight, toLeft) > 5) return false;
  body.x += toRight < toLeft ? toRight : -toLeft;
  return true;
}

/** Put the sections of a map next to each other. The last line of a section shows how wide it is. */
function join(map) {
  const sections = map.map((section) => {
    const lines = section.replaceAll(".", " ").split("\n").slice(1, -1);
    return [...Array(ROWS - lines.length).fill(""), ...lines].map((line) => line.padEnd(lines.at(-1).length));
  });
  return Array.from({ length: ROWS }, (_, row) => sections.map((lines) => lines[row]).join(""));
}
