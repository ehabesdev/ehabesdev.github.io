"use strict";
// Helpers that all parts use: elements, dragging, sounds, tooltips and menus.

const $ = (selector, root = document) => root.querySelector(selector);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const between = (low, value, high) => Math.max(low, Math.min(value, high));
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** Create an element. A prop that starts with "on" is a listener. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name.startsWith("on")) node.addEventListener(name.slice(2), value);
    else if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children);
  return node;
}

/** Follow the pointer from a pointerdown event until the button is released. */
function drag(event, move, end = () => {}) {
  const target = event.currentTarget;
  target.setPointerCapture(event.pointerId);
  document.body.classList.add("dragging"); // a page in a frame would take the pointer away
  const follow = (now) => move(now.clientX - event.clientX, now.clientY - event.clientY, now);
  target.addEventListener("pointermove", follow);
  target.addEventListener(
    "lostpointercapture",
    () => {
      target.removeEventListener("pointermove", follow);
      document.body.classList.remove("dragging");
      end();
    },
    { once: true },
  );
}

const sound = {
  all: Object.fromEntries(
    ["startup", "logon", "logoff", "shutdown", "stop", "ding", "navigate"].map((name) => [name, new Audio(`sound/${name}.wav`)]),
  ),

  play(name) {
    this.all[name].currentTime = 0;
    this.all[name].play().catch(() => {}); // browsers allow none before the first click
  },

  adjust(volume, muted) {
    Object.assign(this, { volume, muted });
    for (const audio of Object.values(this.all)) Object.assign(audio, { volume, muted });
    if (this.gain) this.gain.gain.value = muted ? 0 : volume;
  },

  /** Where the sounds go that a game makes itself. */
  get output() {
    if (!this.gain) {
      this.gain = new AudioContext().createGain();
      this.gain.connect(this.gain.context.destination);
      this.adjust(this.volume, this.muted);
    }
    this.gain.context.resume();
    return this.gain;
  },
};
sound.adjust(0.5, false);
for (const type of ["keydown", "pointerup"]) addEventListener(type, () => sound.gain?.context.resume(), true); // Safari allows it only here

// Windows underlines the letters that choose a command only if the keyboard is used.
addEventListener("keydown", () => document.body.classList.add("keys"), true);
addEventListener("pointerdown", () => document.body.classList.remove("keys"), true);

// As in Windows, a click on a menu, a bar, a border, a message or a window that waits leaves the focus where it is.
addEventListener("mousedown", (event) => {
  const waits = event.target.closest(".window")?.win.waiting;
  const border = event.target.matches(".window, .edge");
  if (waits || border || event.target.closest(".menu, .menubar, .toolbar, .titlebar, .message, .ask, #taskbar, #off")) event.preventDefault();
});

// ---------------------------------------------------------------- tooltips

const tip = el("div", { className: "tip", hidden: true });
$("#screen").append(tip);

function hideTip() {
  clearTimeout(tip.timer);
  tip.hidden = true;
}

addEventListener("pointerover", (event) => {
  const owner = event.target.closest("[data-tip]");
  if (owner && owner === tip.owner) return; // another part of the same button, or the clock has a new text
  hideTip();
  tip.owner = owner;
  if (!owner) return;
  const at = { x: event.clientX, y: event.clientY };
  owner.onpointermove = ({ clientX, clientY }) => Object.assign(at, { x: clientX, y: clientY });
  tip.timer = setTimeout(() => {
    const label = $("span", owner);
    if (owner.matches(".task") && label.scrollWidth <= label.clientWidth) return; // the whole title is visible
    tip.textContent = owner.dataset.tip;
    tip.hidden = false;
    tip.style.left = `${between(0, at.x, innerWidth - tip.offsetWidth)}px`;
    tip.style.top = `${at.y + 21 + tip.offsetHeight > innerHeight ? at.y - tip.offsetHeight - 4 : at.y + 21}px`;
    tip.timer = setTimeout(() => (tip.hidden = true), 5000);
  }, 500);
});
addEventListener("pointerout", ({ relatedTarget }) => {
  if (relatedTarget) return;
  hideTip(); // the pointer has left the page
  tip.owner = null;
});
addEventListener("pointerdown", hideTip, true);

// ---------------------------------------------------------------- menus

const menus = []; // the open menu and its submenus

/** Write a label. The letter after "&" chooses the item. */
function mnemonic(label) {
  const [before, after] = label.split(/&(?=\w)(.*)/s);
  return after ? [before, el("u", { textContent: after[0] }), after.slice(1)] : [before];
}

/**
 * Open a menu at a point of the screen.
 *
 * An item is "-" for a line, or has a label and what it does: an action, or items for a submenu.
 * It can also be disabled or bold, name its key, and have a glyph: tick, dot, minimize, maximize,
 * restore or close.
 */
function openMenu(items, x, y, { level = 0, owner = null, width = 0, onclose = () => {} } = {}) {
  const first = !menus.length;
  closeMenus(level);
  const box = el("menu", { className: "menu" });
  const menu = { box, level, owner, onclose, rows: [], current: null };

  for (const item of items) {
    if (item === "-") {
      box.append(el("li", { className: "line" }));
      continue;
    }
    const row = el("li", { className: `item ${item.glyph ?? ""}` }, el("span", {}, ...mnemonic(item.label)), el("kbd", {}, item.key ?? ""));
    for (const state of ["disabled", "bold"]) row.classList.toggle(state, !!item[state]);
    row.classList.toggle("more", !!item.items);
    const entry = { row, item };
    row.addEventListener("pointerenter", () => {
      select(menu, entry);
      clearTimeout(menu.timer);
      menu.timer = setTimeout(() => (item.items ? openSubmenu(menu, entry) : closeMenus(level + 1)), 400);
    });
    row.addEventListener("pointerup", () => choose(menu, entry));
    menu.rows.push(entry);
    box.append(row);
  }

  menus.push(menu);
  $("#screen").append(box);
  box.classList.toggle("fade", first);
  if (width) box.style.width = `${width}px`;
  const { width: wide, height: high } = box.getBoundingClientRect();
  if (x + wide > innerWidth) x = Math.max(0, owner && level ? owner.getBoundingClientRect().left - wide : innerWidth - wide);
  if (y + high > innerHeight) y = Math.max(0, level || !owner ? y - high : owner.getBoundingClientRect().top - high);
  box.style.left = `${x}px`;
  box.style.top = `${y}px`;
  return menu;
}

function select(menu, entry) {
  menu.current?.row.classList.remove("selected");
  menu.current = entry;
  entry?.row.classList.add("selected");
}

function openSubmenu(menu, entry) {
  if (entry.item.disabled) return null;
  const { right, top } = entry.row.getBoundingClientRect();
  return openMenu(entry.item.items, right - 3, top - 3, { level: menu.level + 1, owner: entry.row });
}

function choose(menu, entry) {
  if (!entry || entry.item.disabled) return;
  if (entry.item.items) {
    openSubmenu(menu, entry);
    return;
  }
  closeMenus();
  entry.item.action?.();
}

function closeMenus(level = 0) {
  while (menus.length > level) {
    const menu = menus.pop();
    clearTimeout(menu.timer);
    menu.box.remove();
    menu.onclose();
  }
}

/** Move through the open menu with the keyboard. Return whether the key was used. */
function menuKey(event) {
  const menu = menus.at(-1);
  if (!menu) return false;
  const { rows, current, level } = menu;
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (step) {
    const start = current ? rows.indexOf(current) : step > 0 ? -1 : rows.length;
    select(menu, rows[(start + step + rows.length) % rows.length]);
  } else if (event.key === "Escape" || (event.key === "ArrowLeft" && level)) {
    closeMenus(level);
  } else if (event.key === "Enter" || (event.key === "ArrowRight" && current?.item.items)) {
    const submenu = current?.item.items && openSubmenu(menu, current);
    if (submenu) select(submenu, submenu.rows[0]);
    else choose(menu, current);
  } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    menu.owner?.dispatchEvent(new CustomEvent("neighbour", { detail: event.key === "ArrowRight" ? 1 : -1 }));
  } else {
    const entry = rows.find(({ row }) => $("u", row)?.textContent.toLowerCase() === event.key.toLowerCase());
    if (!entry) return false;
    choose(menu, entry);
  }
  return true;
}

/** Create a menu bar from names and functions that return the items for the owner of the bar. */
function menuBar(bar, owner) {
  const show = (index) => {
    const [button, [, items]] = [box.children, bar].map((list) => list[(index + bar.length) % bar.length]);
    const { left, bottom } = button.getBoundingClientRect();
    openMenu(items(owner), left, bottom, { owner: button, onclose: () => button.classList.remove("open") });
    button.classList.add("open");
  };
  const box = el(
    "nav",
    { className: "menubar" },
    ...bar.map(([label], index) =>
      el(
        "button",
        {
          tabIndex: -1,
          onpointerdown: ({ button, currentTarget }) => button || (currentTarget.classList.contains("open") ? closeMenus() : show(index)),
          onpointerenter: () => $(".open", box) && show(index),
          onneighbour: ({ detail }) => show(index + detail),
        },
        ...mnemonic(label),
      ),
    ),
  );
  return box;
}

/** Open a menu below an element, or close it again. */
function dropDown(owner, items, options) {
  if (menus[0]?.owner === owner) {
    closeMenus();
    return;
  }
  const { left, bottom } = owner.getBoundingClientRect();
  openMenu(items, left, bottom, { owner, ...options });
}

addEventListener("keydown", (event) => {
  if (menuKey(event)) event.preventDefault();
});
addEventListener("pointerdown", (event) => menus.some(({ box, owner }) => box.contains(event.target) || owner?.contains(event.target)) || closeMenus(), true);
addEventListener("blur", () => closeMenus()); // a click into a page in a frame
addEventListener("contextmenu", (event) => event.target.closest("input, textarea") || event.preventDefault());
