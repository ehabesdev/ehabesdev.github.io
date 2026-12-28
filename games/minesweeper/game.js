// Minesweeper.
//
// The rules, the measures and the pictures come from https://github.com/ShizukuIchi/winXP
// (Copyright (c) 2019 Shizuku Yang, MIT License, see the file LICENSE beside this one).
// That program is made with React, so its rules are written here for the windows of this simulator.

const LEVELS = {
  Beginner: { rows: 9, columns: 9, mines: 10 },
  Intermediate: { rows: 16, columns: 16, mines: 40 },
  Expert: { rows: 16, columns: 30, mines: 99 },
};

const ANONYMOUS = Object.fromEntries(Object.keys(LEVELS).map((level) => [level, { seconds: 999, name: "Anonymous" }]));

// the places of the pictures in cells.png, after those of the numbers from 0 to 8, and in faces.png
const PICTURES = { flag: 9, mine: 10, death: 11, misflagged: 12, unknown: 13 };
const FACES = { smile: 0, ohh: 1, dead: 2, win: 3 };

const MENUS = [
  ["&Game", (game) => [
    { label: "&New", key: "F2", action: () => game.start() },
    "-",
    ...Object.keys(LEVELS).map((level) => ({ label: `&${level}`, glyph: game.is.level === level && "tick", action: () => game.start({ level, ...LEVELS[level] }) })),
    { label: "&Custom...", glyph: game.is.level === "Custom" && "tick", action: () => game.custom() },
    "-", game.option("&Marks (?)", "marks"), game.option("Co&lor", "color"), game.option("&Sound", "sound"),
    "-", { label: "Best &Times...", action: () => game.showBest() },
    "-", { label: "E&xit", action: () => game.win.close() },
  ]],
  ["&Help", (game) => [
    off("&Contents", "F1"), off("&Search for Help on..."), off("Using &Help"),
    "-", { label: "&About Minesweeper...", action: () => game.about() },
  ]],
];

const digits = () => el("span", { className: "digits" }, el("i"), el("i"), el("i"));

/** Write a number with the pictures of the digits. The last picture is a minus. */
function write(box, number) {
  const text = number < 0 ? `-${String(-number % 100).padStart(2, "0")}` : String(Math.min(number, 999)).padStart(3, "0");
  [...box.children].forEach((digit, index) => digit.style.setProperty("--picture", text[index] === "-" ? 10 : text[index]));
}

export default class Minesweeper {
  keys = { F2: () => this.start() };
  best = memory.get("minesweeper.best", ANONYMOUS);

  /** what was set the last time */
  is = { level: "Beginner", ...LEVELS.Beginner, marks: true, color: true, sound: false, ...memory.get("minesweeper", {}) };

  constructor() {
    this.left = digits();
    this.time = digits();
    this.face = el("button", { tabIndex: -1, ariaLabel: "New game", onclick: () => this.start() });
    this.field = el("div", { className: "minefield", onmousedown: (event) => this.press(event) });
    this.win = new Win({
      title: "Minesweeper",
      icon: "img/icons/minesweeper-16.png",
      content: el("div", { className: "mines" }, menuBar(MENUS, this), el("main", {}, el("header", {}, this.left, this.face, this.time), this.field)),
      fixed: true,
      onclose: () => clearInterval(this.clock),
    });
    this.win.program = this;
    this.start();
  }

  set(changes) {
    Object.assign(this.is, changes);
    memory.set("minesweeper", this.is);
    this.field.closest("main").classList.toggle("grey", !this.is.color);
  }

  option(label, name) {
    return { label, glyph: this.is[name] && "tick", action: () => this.set({ [name]: !this.is[name] }) };
  }

  play(...notes) {
    if (this.is.sound) tones(notes);
  }

  /** Begin a new game. The mines are laid when the first cell is opened. */
  start(changes = {}) {
    this.set(changes);
    this.state = "new"; // later: started, died or won
    clearInterval(this.clock);
    this.cells = Array.from({ length: this.is.rows * this.is.columns }, () => ({ node: el("i"), state: "cover", mine: false }));
    this.field.style.setProperty("--columns", this.is.columns);
    this.field.replaceChildren(...this.cells.map(({ node }) => node));
    this.seconds = 0;
    write(this.time, 0);
    this.count();
    this.look("smile");
    this.win.fit();
  }

  look(face) {
    this.face.style.setProperty("--picture", FACES[face]);
  }

  count() {
    write(this.left, this.is.mines - this.cells.filter(({ state }) => state === "flag").length);
  }

  /** Give a cell another state, and the picture that belongs to it. */
  show(cell, state) {
    cell.state = state;
    cell.node.className = ["cover", "flag", "unknown"].includes(state) ? "" : "open";
    cell.node.style.setProperty("--picture", state === "open" ? this.around(cell) : (PICTURES[state] ?? 0));
  }

  /** The cells beside a cell. */
  near(cell) {
    const { columns } = this.is;
    const index = this.cells.indexOf(cell);
    const column = index % columns;
    return [-1, 0, 1]
      .flatMap((down) => [-1, 0, 1].map((right) => column + right >= 0 && column + right < columns && this.cells[index + down * columns + right]))
      .filter((other) => other && other !== cell);
  }

  around(cell) {
    return this.near(cell).filter(({ mine }) => mine).length;
  }

  /** Follow the mouse from the moment when a button is pressed. Two buttons, or the middle one, stand for a cell and all beside it. */
  press(event) {
    event.preventDefault();
    if (this.state === "died" || this.state === "won") return;
    const under = ({ target }) => this.cells.find(({ node }) => node === target);
    if (event.buttons === 2) {
      this.mark(under(event));
      return;
    }
    const several = event.buttons !== 1 || event.shiftKey;
    const lit = (cell) => (cell ? [cell, ...(several ? this.near(cell) : [])] : []);
    const light = (cells) => this.cells.forEach((cell) => cell.node.classList.toggle("pressed", cells.includes(cell) && ["cover", "unknown"].includes(cell.state)));
    this.held?.abort();
    this.held = new AbortController();
    const { signal } = this.held;
    this.look("ohh");
    light(lit(under(event)));
    addEventListener("mousemove", (now) => light(lit(under(now))), { signal });
    addEventListener(
      "mouseup",
      (now) => {
        this.held.abort();
        light([]);
        this.look("smile");
        const cell = under(now);
        if (cell) several ? this.openAround(cell) : this.open([cell]);
      },
      { signal },
    );
  }

  mark(cell) {
    const next = { cover: "flag", flag: this.is.marks ? "unknown" : "cover", unknown: "cover" }[cell?.state];
    if (next) this.show(cell, next);
    this.count();
  }

  /** Open all cells beside an open one, if as many flags are there as its number says. */
  openAround(cell) {
    const near = this.near(cell);
    if (cell.state === "open" && near.filter(({ state }) => state === "flag").length === this.around(cell)) this.open(near);
  }

  open(cells) {
    cells = cells.filter(({ state }) => ["cover", "unknown"].includes(state));
    if (!cells.length) return;
    if (this.state === "new") this.lay(cells[0]);
    const mines = cells.filter(({ mine }) => mine);
    if (mines.length) {
      this.end("died", mines);
      return;
    }
    while (cells.length) {
      const cell = cells.pop();
      if (cell.state === "open" || cell.state === "flag") continue;
      this.show(cell, "open");
      if (!this.around(cell)) cells.push(...this.near(cell)); // nothing is near, so the cells beside it open too
    }
    if (this.cells.every(({ mine, state }) => mine || state === "open")) this.end("won");
  }

  /** Lay the mines, but none into the first cell. */
  lay(first) {
    const free = this.cells.filter((cell) => cell !== first);
    for (let count = this.is.mines; count; count--) free.splice(Math.floor(Math.random() * free.length), 1)[0].mine = true;
    this.state = "started";
    const tick = () => {
      if (this.win.minimized || $("#work").hidden || this.seconds === 999) return;
      write(this.time, ++this.seconds);
      this.play([1200, 0.02]);
    };
    tick();
    this.clock = setInterval(tick, 1000);
  }

  end(state, deadly = []) {
    this.state = state;
    clearInterval(this.clock);
    this.look(state === "won" ? "win" : "dead");
    for (const cell of this.cells) {
      if (state === "won") cell.mine && this.show(cell, "flag");
      else if (deadly.includes(cell)) this.show(cell, "death");
      else if (cell.mine && cell.state !== "flag") this.show(cell, "mine");
      else if (!cell.mine && cell.state === "flag") this.show(cell, "misflagged");
    }
    if (state === "died") this.play([220, 0.12, 110], [160, 0.12, 80], [110, 0.35, 40]);
    else {
      this.count();
      this.play([523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.25]);
      if (this.seconds < this.best[this.is.level]?.seconds) this.record();
    }
  }

  // ---------------------------------------------------------------- dialogs

  async record() {
    const { level } = this.is;
    const { seconds } = this;
    const text = `You have the fastest time for ${level.toLowerCase()} level. Please enter your name.`;
    const answer = await askFor("Congratulations", this.win, [el("div", { className: "record" }, el("p", { textContent: text }), el("input", { type: "text", name: "name", value: this.best[level].name, maxLength: 32, ariaLabel: "Name" }))], ["OK"]);
    this.keep({ ...this.best, [level]: { seconds, name: answer?.name || "Anonymous" } });
    if (windows.includes(this.win)) this.showBest();
  }

  keep(best) {
    this.best = best;
    memory.set("minesweeper.best", best);
  }

  async showBest() {
    const rows = Object.entries(this.best).flatMap(([level, { seconds, name }]) => [`${level}:`, `${seconds} seconds`, name].map((text) => el("span", { textContent: text })));
    const answer = await askFor("Fastest Mine Sweepers", this.win, [el("div", { className: "best" }, ...rows)], ["Reset Scores", "OK"]);
    if (answer !== "Reset Scores") return;
    this.keep(ANONYMOUS);
    this.showBest();
  }

  async custom() {
    const line = (label, name) => el("label", {}, label, el("input", { type: "number", name, value: this.is[name] }));
    const answer = await askFor("Custom Field", this.win, [el("div", { className: "custom" }, line("Height:", "rows"), line("Width:", "columns"), line("Mines:", "mines"))]);
    if (!answer) return;
    const rows = between(9, Math.trunc(answer.rows), 24);
    const columns = between(9, Math.trunc(answer.columns), 30);
    this.start({ level: "Custom", rows, columns, mines: between(10, Math.trunc(answer.mines), Math.min(667, (rows - 1) * (columns - 1))) });
  }

  about() {
    messageBox("About Minesweeper", "Minesweeper\nMade from the winXP project by Shizuku Yang (MIT License)\ngithub.com/ShizukuIchi/winXP", { icon: "information", owner: this.win });
  }
}
