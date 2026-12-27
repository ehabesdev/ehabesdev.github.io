"use strict";
// Notepad. It shows the files that are plain text.

/** The time and the date, as Windows writes them into a text. */
const now = () => new Date().toLocaleString("en-US", { hour: "numeric", minute: "2-digit", month: "numeric", day: "numeric", year: "numeric" }).replace(/(.+), (.+)/, "$2 $1");

class Notepad {
  keys = { F5: () => this.edit("insertText", now()) };

  constructor(item) {
    const { clientWidth, clientHeight } = $("#desktop");
    this.item = item;
    this.text = el("textarea", { spellcheck: false, wrap: "off", ariaLabel: item.name, readOnly: true }); // until the file is there
    this.win = new Win({
      title: `${item.name} - Notepad`,
      icon: "img/icons/notepad-16.png",
      content: el("div", { className: "notepad" }, menuBar(NOTEPAD_MENUS, this), this.text),
      width: between(480, Math.round(clientWidth * 0.55), 760),
      height: between(320, Math.round(clientHeight * 0.65), 560),
      minWidth: 220,
      minHeight: 120,
    });
    this.win.program = this;
    this.win.first = this.text;
    this.text.focus();
    this.load();
  }

  async load() {
    const { item } = this;
    let text = "";
    try {
      const answer = await fetch(raw(item.project.repo, item.path));
      if (!answer.ok) throw new Error(answer.status);
      text = await answer.text();
    } catch {
      if (this.item === item && windows.includes(this.win)) messageBox("Notepad", `Cannot find the ${item.name} file.`, { icon: "warning", owner: this.win });
    }
    if (this.item !== item) return; // the visitor has started a new text
    this.text.value = text;
    this.text.readOnly = false;
    this.text.setSelectionRange(0, 0);
  }

  /** Start with an empty sheet. */
  clear() {
    this.text.value = "";
    this.text.readOnly = false;
    this.item = null;
    this.win.name("Untitled - Notepad", "img/icons/notepad-16.png");
  }

  get selection() {
    return this.text.selectionStart < this.text.selectionEnd;
  }

  /** Do what the menu "Edit" offers. The browser knows how, and can also undo it. */
  edit(command, text) {
    this.text.focus();
    document.execCommand(command, false, text);
  }

  paste() {
    navigator.clipboard.readText().then((text) => this.edit("insertText", text), () => {}); // the visitor may forbid it
  }

  get wraps() {
    return this.text.wrap === "soft";
  }

  wrap() {
    this.text.wrap = this.wraps ? "off" : "soft";
  }
}
