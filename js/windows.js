"use strict";
// Windows, their buttons on the taskbar, and message boxes.

const EDGES = ["n", "s", "w", "e", "nw", "ne", "sw", "se"];
const windows = []; // in the order of their buttons on the taskbar
let active = null;
let layer = 1; // the z-index of the window on top
let opened = 0;

class Win {
  /**
   * Open a window that shows an element.
   *
   * fixed: keeps the size of its content.
   * dialog: is fixed too, has only a close button and none on the taskbar.
   * owner: the window that has to wait until this one is closed.
   */
  constructor({ title = "", icon, content, width, height, minWidth = 250, minHeight = 160, dialog = false, fixed = dialog, owner = null, onclose = () => {} }) {
    Object.assign(this, { minWidth, minHeight, dialog, fixed, owner, onclose, content, minimized: false, maximized: false });
    const button = (name, action) => el("button", { className: name, ariaLabel: name, "data-tip": name, tabIndex: -1, onclick: action });
    this.button = el(
      "button",
      { className: "task", tabIndex: -1, onclick: () => (active === this ? this.minimize() : this.activate()) },
      el("img", { alt: "" }),
      el("span"),
    );
    this.bar = el(
      "header",
      {
        className: "titlebar",
        onpointerdown: (event) => this.move(event),
        ondblclick: ({ target }) => target.closest("button") || (closeMenus(), target.matches("img") ? this.close() : this.toggle()),
      },
      el("img", { alt: "", draggable: false, onpointerdown: (event) => event.button || this.menu(this.box.offsetLeft + 4, this.box.offsetTop + 30) }),
      el("span"),
      ...(dialog ? [] : [button("Minimize", () => this.minimize()), button("Maximize", () => this.toggle())]),
      button("Close", () => this.close()),
    );
    this.box = el(
      "section",
      { className: "window", tabIndex: -1, role: "dialog" },
      this.bar,
      content,
      ...(fixed ? [] : EDGES.map((edge) => el("i", { className: `edge ${edge}`, onpointerdown: (event) => this.resize(event, edge) }))),
    );
    this.box.win = this;
    // Before all else, because a page in a frame takes the focus, and that closes the menus.
    this.box.addEventListener("pointerdown", () => (this.waiting ? this.waiting.blink() : this.activate()), true);
    this.box.classList.toggle("dialog", dialog);
    this.box.classList.toggle("fixed", fixed);
    if (fixed && !dialog) $(".Maximize", this.bar).disabled = true;
    for (const part of [this.bar, this.button]) part.addEventListener("contextmenu", ({ clientX, clientY }) => this.menu(clientX, clientY));
    this.name(title, icon);

    const desktop = $("#desktop");
    desktop.append(this.box);
    if (dialog) {
      this.put({
        x: Math.round((desktop.clientWidth - this.box.offsetWidth) / 2),
        y: Math.round((desktop.clientHeight - this.box.offsetHeight) / 2),
      });
      owner?.wait(this);
    } else {
      width = fixed ? this.box.offsetWidth : Math.min(width, desktop.clientWidth - 40);
      height = fixed ? this.box.offsetHeight : Math.min(height, desktop.clientHeight - 40);
      const step = 26 * (opened++ % 8); // each window a little below the last one
      const free = { x: Math.max(0, desktop.clientWidth - width), y: Math.max(0, desktop.clientHeight - height) };
      this.put({ x: Math.min(free.x, Math.round(free.x / 3) + step), y: Math.min(free.y, Math.round(free.y / 4) + step), width, height });
      windows.push(this);
      $("#tasks").append(this.button);
    }
    this.activate();
  }

  name(title, icon) {
    this.title = title;
    this.button.dataset.tip = title;
    this.box.ariaLabel = title;
    for (const part of [this.bar, this.button]) {
      $("span", part).textContent = title;
      $("img", part).hidden = !icon;
      if (icon) $("img", part).src = icon;
    }
  }

  put(place) {
    this.place = { ...this.place, ...place };
    const { x, y, width, height } = this.place;
    this.box.style.left = `${x}px`;
    this.box.style.top = `${y}px`;
    if (this.fixed) return;
    this.box.style.width = `${width}px`;
    this.box.style.height = `${height}px`;
  }

  /** Keep all of the window on the screen, after that has got another size. */
  fit() {
    const { clientWidth, clientHeight } = $("#desktop");
    const { x, y } = this.place;
    const { width, height } = this.fixed ? { width: this.box.offsetWidth, height: this.box.offsetHeight } : this.place;
    this.put({ width: Math.min(width, clientWidth), height: Math.min(height, clientHeight) });
    this.put({ x: between(0, x, clientWidth - width), y: between(0, y, clientHeight - height) });
  }

  move(event) {
    if (event.button || this.maximized || event.target.closest("button, img")) return;
    const { x, y } = this.place;
    const { clientWidth, clientHeight } = $("#desktop");
    drag(event, (_, __, now) => {
      // The pointer of Windows cannot leave the screen, so the title bar always stays within reach.
      this.put({
        x: x + between(0, now.clientX, clientWidth) - event.clientX,
        y: y + between(0, now.clientY, clientHeight) - event.clientY,
      });
    });
  }

  resize(event, edge) {
    if (event.button) return;
    const { x, y, width, height } = this.place;
    drag(event, (dx, dy) => {
      const wide = Math.max(this.minWidth, width + (edge.includes("w") ? -dx : edge.includes("e") ? dx : 0));
      const high = Math.max(this.minHeight, height + (edge.includes("n") ? -dy : edge.includes("s") ? dy : 0));
      this.put({
        x: edge.includes("w") ? x + width - wide : x,
        y: edge.includes("n") ? y + height - high : y,
        width: wide,
        height: high,
      });
    });
  }

  activate() {
    if (this.waiting) {
      this.waiting.activate();
      return;
    }
    if (active !== this) {
      deactivate();
      active = this;
      this.box.style.zIndex = ++layer;
      this.box.classList.add("active");
      this.button.classList.add("active");
    }
    if (this.minimized) {
      this.minimized = false;
      this.fly(this.button.getBoundingClientRect(), this.area).then(() => {
        this.box.classList.toggle("minimized", this.minimized);
        if (active === this) this.focus();
      });
    } else this.focus();
  }

  /** Give the keys to the first part, if no part of the window has them. */
  focus() {
    const { activeElement } = document;
    if (activeElement === this.box || !this.box.contains(activeElement)) (this.first ?? this.box).focus({ preventScroll: true });
  }

  /** Wait until a dialog is closed. */
  wait(dialog) {
    this.waiting = dialog;
    for (const part of this.box.children) part.inert = !!dialog;
  }

  /** Remind the visitor of an open dialog, after a click on the window that waits for it. */
  async blink() {
    sound.play("ding");
    for (let turn = 0; turn < 6; turn++) {
      this.box.classList.toggle("active");
      await sleep(70);
    }
  }

  /** The window stays where it is until its title bar has arrived at the taskbar. */
  async minimize(quick) {
    if (this.minimized || this.dialog || this.waiting) return;
    this.minimized = true;
    if (!quick) await this.fly(this.area, this.button.getBoundingClientRect());
    this.box.classList.toggle("minimized", this.minimized); // it may be called back on the way
    if (this.minimized && active === this) activateNext();
  }

  /** Maximize the window, or give it back its size. */
  toggle() {
    if (this.fixed) return;
    const from = this.area;
    this.maximized = !this.maximized;
    $(".Maximize", this.bar).ariaLabel = $(".Maximize", this.bar).dataset.tip = this.maximized ? "Restore Down" : "Maximize";
    const arrive = () => this.box.classList.toggle("maximized", this.maximized);
    if (this.minimized) arrive();
    else this.fly(from, this.area).then(arrive);
    this.activate();
  }

  close() {
    this.waiting?.close();
    this.box.remove();
    this.button.remove();
    if (windows.includes(this)) windows.splice(windows.indexOf(this), 1);
    this.owner?.wait(null);
    if (active === this) {
      active = null;
      if (this.owner) this.owner.activate();
      else activateNext();
    }
    this.onclose();
  }

  /** Where the window is, or will be as soon as its title bar has arrived. */
  get area() {
    const { x, y } = this.place;
    const width = this.fixed ? this.box.offsetWidth : this.place.width;
    return this.maximized ? { left: 0, top: 0, width: $("#desktop").clientWidth } : { left: x, top: y, width };
  }

  /** Windows shows a title bar that flies between two places. */
  async fly(from, to) {
    if (calm.matches) return;
    const frame = ({ left, top, width }) => ({ left: `${left}px`, top: `${top}px`, width: `${width}px` });
    const ghost = this.bar.cloneNode(true);
    ghost.classList.add("ghost");
    $("#work").append(ghost);
    await ghost.animate([frame(from), frame(to)], { duration: 240 }).finished;
    ghost.remove();
  }

  /** Open the menu that every window has. */
  menu(x, y) {
    const small = this.minimized || this.maximized;
    openMenu(
      this.dialog
        ? [{ label: "&Move", disabled: true }, { label: "&Close", key: "Alt+F4", bold: true, glyph: "close", action: () => this.close() }]
        : [
            { label: "&Restore", glyph: "restore", disabled: !small, action: () => (this.minimized ? this.activate() : this.toggle()) },
            { label: "&Move", disabled: true },
            { label: "&Size", disabled: true },
            { label: "Mi&nimize", glyph: "minimize", disabled: this.minimized, action: () => this.minimize() },
            { label: "Ma&ximize", glyph: "maximize", disabled: this.maximized || this.fixed, action: () => this.toggle() },
            "-",
            { label: "&Close", key: "Alt+F4", bold: true, glyph: "close", action: () => this.close() },
          ],
      x,
      y,
    );
  }
}

/** Do what a key does in the active window, if the real browser would take the key for itself. */
function shortcut(event) {
  const action = active?.program?.keys[(event.altKey ? "Alt+" : "") + event.key];
  if (!action || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  action();
}
addEventListener("keydown", shortcut);

function deactivate() {
  active?.box.classList.remove("active");
  active?.button.classList.remove("active");
  active = null;
}

function activateNext() {
  deactivate();
  const height = (win) => +win.box.style.zIndex;
  windows
    .filter((win) => !win.minimized)
    .sort((a, b) => height(b) - height(a))[0]
    ?.activate();
}

/** Show a message and return a promise for the chosen button. */
function messageBox(title, text, { icon = "error", buttons = ["OK"], owner = active } = {}) {
  return new Promise((done) => {
    let answer = null;
    const choices = buttons.map((label) =>
      el("button", {
        className: "push",
        textContent: label,
        onclick: () => {
          answer = label;
          win.close();
        },
      }),
    );
    const content = el(
      "div",
      { className: "message" },
      el("img", { src: `img/icons/${icon}-32.png`, alt: "" }),
      el("p", { textContent: text }),
      el("footer", {}, ...choices),
    );
    const win = new Win({ title, content, dialog: true, owner, onclose: () => done(answer) });
    content.addEventListener("keydown", (event) => event.key === "Escape" && win.close());
    win.first = choices[0];
    win.first.focus();
    sound.play(icon === "error" ? "stop" : "ding");
  });
}

/** What Windows says about a command that is switched off on a computer. */
const restricted = () =>
  messageBox(
    "Restrictions",
    "This operation has been cancelled due to restrictions in effect on this computer. Please contact your system administrator.",
  );
