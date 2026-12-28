// Solitaire.
//
// The game is a copy of https://github.com/0xe1f/solitaire (Copyright 2026 Akop Karapetyan, Apache License 2.0,
// see the file LICENSE beside this one). What was changed in it is written in solitaire.js.
// This file gives it the window, the menus and the dialogs of Windows XP.

import solitaire, { DECKS } from "./solitaire.js";

const USUAL = { timed: true, statusBar: true, outlineDrag: false, drawCount: 3, scoring: "standard", deck: 9 };

const MENUS = [
  ["&Game", (game) => [
    { label: "&Deal", key: "F2", action: () => game.table.startNewGame() },
    "-", { label: "&Undo", key: "Ctrl+Z", disabled: !game.table.canUndo(), action: () => game.table.undo() },
    { label: "De&ck...", action: () => game.deck() },
    { label: "&Options...", action: () => game.options() },
    "-", { label: "E&xit", action: () => game.win.close() },
  ]],
  ["&Help", (game) => [
    off("&Contents", "F1"), off("&Search for Help on..."), off("&How to Use Help"),
    "-", { label: "&About Solitaire", action: () => game.about() },
  ]],
];

export default class Solitaire {
  keys = { F2: () => this.table.startNewGame() };

  constructor() {
    const board = el("canvas", {
      onpointerdown: (event) => this.press(event),
      ondblclick: ({ clientX, clientY }) => this.table.autoMoveAt(...this.at(clientX, clientY)),
      oncontextmenu: () => this.table.autoMoveAll(),
    });
    this.status = el("footer");
    this.win = new Win({
      title: "Solitaire",
      icon: "img/icons/solitaire-16.png",
      content: el("div", { className: "solitaire" }, menuBar(MENUS, this), board, this.status),
      width: 593,
      height: 430,
      minWidth: 537,
      minHeight: 260,
      onclose: () => {
        size.disconnect();
        sight.disconnect();
        removeEventListener("resize", fill);
        this.table.close();
      },
    });
    this.win.program = this;
    this.table = solitaire(board, { ...USUAL, ...memory.get("solitaire", {}) }, {
      onstatus: (values) => this.report(values),
      onwon: () => this.again(),
    });
    this.status.hidden = !this.table.options.statusBar;
    const fill = () => this.table.resizeCanvas();
    const size = new ResizeObserver(fill);
    size.observe(board);
    addEventListener("resize", fill); // the visitor may zoom the page
    // The clock stands still while the window is minimized.
    const sight = new MutationObserver(() => (this.win.minimized ? this.table.pause() : this.table.goOn()));
    sight.observe(this.win.box, { attributeFilter: ["class"] });
    this.win.box.addEventListener("keydown", (event) => event.ctrlKey && event.key.toLowerCase() === "z" && !this.win.waiting && this.table.undo());
  }

  at(x, y) {
    const point = this.table.toLogical(x, y);
    return [point.x, point.y];
  }

  press(event) {
    if (event.button) return;
    this.table.onPointerDown(...this.at(event.clientX, event.clientY));
    drag(event, (_, __, now) => this.table.onPointerMove(...this.at(now.clientX, now.clientY)), () => this.table.onPointerUp());
  }

  report({ score, money, elapsed }) {
    const points = money ? `${score < 0 ? "-" : ""}$${Math.abs(score)}` : score;
    this.status.textContent = [score !== null && `Score: ${points}`, elapsed !== null && `Time: ${elapsed}`].filter(Boolean).join("  ");
  }

  change(options) {
    this.table.changeOptions(options);
    this.status.hidden = !this.table.options.statusBar;
    memory.set("solitaire", this.table.options);
  }

  async options() {
    const now = this.table.options;
    const one = (name, value, label) => choice("radio", name, label, now[name] === value, value);
    const answer = await askFor("Options", this.win, [
      group("Draw", one("drawCount", 1, "Draw One"), one("drawCount", 3, "Draw Three")),
      group("Scoring", one("scoring", "standard", "Standard"), one("scoring", "vegas", "Vegas"), one("scoring", "none", "None")),
      ...[["timed", "Timed game"], ["outlineDrag", "Outline dragging"], ["statusBar", "Status bar"]].map(([name, label]) => choice("checkbox", name, label, now[name])),
    ]);
    if (answer) this.change({ drawCount: +answer.drawCount, scoring: answer.scoring, timed: !!answer.timed, statusBar: !!answer.statusBar, outlineDrag: !!answer.outlineDrag });
  }

  async deck() {
    const cards = DECKS.map(({ frames: [picture] }, index) => {
      const card = choice("radio", "deck", "", index === this.table.options.deck, index);
      card.style.backgroundPosition = `${(picture % 13) * -71}px ${Math.floor(picture / 13) * -96}px`;
      return card;
    });
    const answer = await askFor("Select Card Back", this.win, [el("div", { className: "deck" }, ...cards)]);
    if (answer) this.change({ deck: +answer.deck });
  }

  async again() {
    const answer = await messageBox("Solitaire", "Deal Again?", { icon: "question", buttons: ["Yes", "No"], owner: this.win });
    if (answer === "Yes") this.table.startNewGame();
  }

  about() {
    messageBox("About Solitaire", "Solitaire\nMade from the solitaire project by Akop Karapetyan (Apache License 2.0)\ngithub.com/0xe1f/solitaire", { icon: "information", owner: this.win });
  }
}
