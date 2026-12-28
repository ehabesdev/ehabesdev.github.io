// The rules, without a screen. A crane lowers loads of crates into the hold of a ship.
// A row that is full from wall to wall is shipped. The game is over when a crate sticks out of the hold.

export const COLUMNS = 12;
export const ROWS = 18;
export const RIM = 3; // rows above the hold, where a new load hangs
export const SHIPPING = 28; // steps that full rows need to leave; sixty steps are a second

const FAST = 3; // steps for a row, if the crane hurries
const REST = 30; // steps that a load lies on others before the crane lets it go
const PUSHES = 12; // how often a move starts this rest again
const POINTS = [0, 40, 100, 300, 1200, 3000]; // for the rows that one load completes
export const STAGE = 10; // rows that lead to the next level

// If a load has no room to turn, it is pushed aside or up. The first place with room counts.
const NUDGES = [[0, 0], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, -2]];

/** A load as the places of its crates after no, one, two and three turns. It turns around the middle of the square. */
function load(often, ...square) {
  const turns = [];
  while (turns.length < 4) {
    turns.push(square.flatMap((row, y) => [...row].flatMap((mark, x) => (mark === "#" ? [[x, y]] : []))));
    square = square.map((_, x) => square.map((row) => row[x]).reverse().join(""));
  }
  return { often, turns };
}

/** All loads have three or five crates. The small ones come twice as often, to fill the gaps between the others. */
export const LOADS = {
  bar: load(2, "...", "###", "..."),
  elbow: load(2, "#.", "##"),
  beam: load(1, ".....", ".....", "#####", ".....", "....."),
  flag: load(1, ".##", "###", "..."),
  pennant: load(1, "##.", "###", "..."),
  corner: load(1, "#..", "#..", "###"),
  cradle: load(1, "#.#", "###", "..."),
  hook: load(1, "....", "#...", "####", "...."),
  gaff: load(1, "....", "...#", "####", "...."),
};

/** Steps until the crane lowers a load by one row: 48 on level 0, 6 on level 9, and 2 from level 19 on. */
export const pace = (level) => Math.round(level < 9 ? 48 - (level * 14) / 3 : Math.max(2, 6 - (level - 9) * 0.4));

const emptyRow = () => new Array(COLUMNS).fill(null);

export class Game {
  /** tell() hears of what happens: "land", "ship" with the number of rows, "level" and "over". */
  constructor({ level = 0, random = Math.random, tell = () => {} } = {}) {
    Object.assign(this, { start: level, level, random, tell, score: 0, lines: 0, bag: [], full: [], over: false });
    this.rows = Array.from({ length: RIM + ROWS }, emptyRow); // each place has the name of a load, or null
    this.next = this.take();
    this.bring();
  }

  /** Take a load out of the bag. An empty bag gets all loads again, in a new order. */
  take() {
    const { bag } = this;
    if (!bag.length) {
      for (const [name, { often }] of Object.entries(LOADS)) bag.push(...new Array(often).fill(name));
      for (let last = bag.length - 1; last > 0; last--) {
        const other = Math.floor(this.random() * (last + 1));
        [bag[last], bag[other]] = [bag[other], bag[last]];
      }
    }
    return bag.pop();
  }

  /** Hang the next load over the middle of the hold. */
  bring() {
    const [columns, rows] = [0, 1].map((axis) => LOADS[this.next].turns[0].map((crate) => crate[axis]));
    const x = Math.floor((COLUMNS - 1 - Math.min(...columns) - Math.max(...columns)) / 2);
    this.load = { name: this.next, turn: 0, x, y: RIM - 1 - Math.max(...rows) };
    this.next = this.take();
    this.wait = this.rest = this.pushes = 0;
  }

  /** The places of the crates of a load. */
  crates({ name, turn, x, y } = this.load) {
    return LOADS[name].turns[turn].map((crate) => [x + crate[0], y + crate[1]]);
  }

  fits(load) {
    return this.crates(load).every(([x, y]) => x >= 0 && x < COLUMNS && y < RIM + ROWS && !this.rows[y]?.[x]);
  }

  /** How many rows the load can still go down. */
  get depth() {
    let rows = 0;
    while (this.fits({ ...this.load, y: this.load.y + rows + 1 })) rows++;
    return rows;
  }

  /** Put the load into another place, if there is room. Return whether there was. */
  put(change) {
    const load = { ...this.load, ...change };
    if (!this.fits(load)) return false;
    this.load = load;
    if (this.rest && this.pushes < PUSHES) {
      this.rest = 0;
      this.pushes++;
    }
    return true;
  }

  move(way) {
    return !!this.load && this.put({ x: this.load.x + way });
  }

  /** Turn the load, clockwise if way is 1 and back if it is -1. */
  turn(way) {
    if (!this.load) return false;
    const { x, y, turn } = this.load;
    return NUDGES.some(([aside, up]) => this.put({ turn: (turn + way + 4) % 4, x: x + aside * way, y: y + up }));
  }

  /** Lower the load by a row that the player asked for. */
  lower() {
    if (!this.load || !this.put({ y: this.load.y + 1 })) return false;
    this.wait = this.rest = 0;
    this.score++;
    return true;
  }

  /** Let the load go at once. */
  drop() {
    if (!this.load) return false;
    const { depth } = this;
    this.score += 2 * depth;
    this.load.y += depth;
    this.settle();
    return true;
  }

  /** A sixtieth of a second passes. */
  step(fast = false) {
    if (this.over) return;
    if (!this.load) {
      if (!--this.shipping) this.ship();
    } else if (this.depth) {
      const time = pace(this.level);
      if (++this.wait < (fast ? Math.min(FAST, time) : time)) return;
      this.load.y++;
      this.wait = this.rest = 0;
      if (fast) this.score++;
    } else {
      this.rest += fast ? 3 : 1;
      if (this.rest >= REST) this.settle();
    }
  }

  /** The crane lets the load go. */
  settle() {
    for (const [x, y] of this.crates()) if (y >= 0) this.rows[y][x] = this.load.name;
    this.tell("land");
    this.load = null;
    this.full = [...this.rows.keys()].filter((y) => this.rows[y].every(Boolean));
    if (!this.full.length) {
      this.goOn();
      return;
    }
    this.gain = POINTS[this.full.length] * (this.level + 1);
    this.score += this.gain;
    this.lines += this.full.length;
    this.shipping = SHIPPING;
    this.tell("ship", this.full.length);
  }

  /** The full rows are gone. Those above them come down. */
  ship() {
    for (const y of this.full) {
      this.rows.splice(y, 1);
      this.rows.unshift(emptyRow());
    }
    this.full = [];
    const level = this.start + Math.floor(this.lines / STAGE);
    if (level > this.level) {
      this.level = level;
      this.tell("level");
    }
    this.goOn();
  }

  goOn() {
    this.over = this.rows.slice(0, RIM).flat().some(Boolean);
    if (this.over) this.tell("over");
    else this.bring();
  }
}
