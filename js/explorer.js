"use strict";
// Folder windows, and what they have in common with Internet Explorer.

/** The pictures of the tools, in the order in which they are in img/luna/toolbar.png. */
const PICTURES = ["Back", "Forward", "Stop", "Refresh", "Home", "Search", "Favorites", "History", "Mail", "Print", "Edit", "Up", "Folders", "Views"];

/** A window with a menu bar, a toolbar, an address bar, a status bar, and a way back. */
class Explorer {
  places = []; // where the window has been; every place has a name
  at = -1;
  tools = [];
  keys = { F5: () => this.load(), "Alt+ArrowLeft": () => this.go(-1), "Alt+ArrowRight": () => this.go(1) };

  constructor({ kind, bar, tools, panes = [], ...options }) {
    this.icon = el("img", { alt: "" });
    this.address = el("input", { spellcheck: false, ariaLabel: "Address" });
    this.view = el("div", { className: "view" });
    this.status = el("span");
    this.content = el(
      "div",
      { className: `explorer ${kind}` },
      el(
        "div",
        { className: "bars" },
        el("div", { className: "menurow" }, menuBar(bar, this), el("span", { className: "throbber" }, el("i"))),
        el("div", { className: "toolbar" }, ...tools.map((tool) => (tool ? this.tool(tool) : el("hr")))),
        this.addressBar(),
      ),
      this.view,
      el("div", { className: "statusbar" }, this.status, ...panes),
    );
    this.win = new Win({ content: this.content, ...options });
    this.win.program = this;
  }

  /** A button of the toolbar. If it has a list, that opens below the arrow, or below all of it. */
  tool({ name, named, action, list, ready, on }) {
    const open = ({ button }) => button || dropDown(box, list(this));
    const image = el("i", { style: `--picture: ${PICTURES.indexOf(name)}` });
    const box = el(
      "span",
      { className: `tool ${named ? "named" : ""} ${action ? "" : "whole"}`, "data-tip": name },
      el("button", { tabIndex: -1, ariaLabel: name, [action ? "onclick" : "onpointerdown"]: action ? () => action(this) : open }, image, named ? el("span", {}, name) : ""),
      ...(list ? [el("button", { className: "arrow", tabIndex: -1, onpointerdown: open })] : []),
    );
    this.tools.push({ box, ready, on });
    return box;
  }

  addressBar() {
    const field = el(
      "span",
      { className: "field" },
      this.icon,
      this.address,
      el("button", { className: "combo", type: "button", tabIndex: -1, onpointerdown: ({ button }) => button || dropDown(field, this.visited(), { width: field.offsetWidth }) }),
    );
    return el(
      "form",
      {
        className: "addressbar",
        onsubmit: (event) => {
          event.preventDefault();
          if (this.address.value.trim()) this.enter(this.address.value.trim());
        },
      },
      el("label", {}, "Address"),
      field,
      el("button", { className: "go", tabIndex: -1, "data-tip": "Go to the address" }, "Go"),
    );
  }

  /** What the address bar offers: the addresses that were open in this window. */
  visited() {
    const addresses = new Map(this.places.map((place) => [this.addressOf(place), place]));
    return [...addresses].map(([label, place]) => ({ label, action: () => this.visit(place) }));
  }

  /** Go to what was typed into the address bar: a folder, a file or a web address. */
  async enter(typed) {
    const item = await find(typed).catch(() => null);
    if (item) openItem(item, this);
    else if (/^[\w-]+(\.[\w-]+)+(\/|$)|:\/\//.test(typed)) openAddress(typed, this);
    else {
      messageBox(
        "Address Bar",
        `Windows cannot find '${typed}'. Check the spelling and try again, or try searching for the item by clicking the Start button and then clicking Search.`,
      );
    }
  }

  get place() {
    return this.places[this.at];
  }

  can(step) {
    return !!this.places[this.at + step];
  }

  go(step) {
    if (!this.can(step)) return;
    this.at += step;
    sound.play("navigate");
    this.load();
  }

  visit(place) {
    this.places.splice(this.at + 1, Infinity, place);
    this.go(1);
  }

  /** Switch off the tools that have nothing to do in this place. */
  update() {
    for (const { box, ready, on } of this.tools) {
      box.classList.toggle("on", !!on?.(this));
      for (const button of box.children) button.disabled = !!ready && !ready(this);
    }
  }

  /** The menu item that shows or hides a part of the window. */
  part(label, name) {
    const box = $(`.${name}`, this.content);
    return { label, glyph: !box.hidden && "tick", action: () => (box.hidden = !box.hidden) };
  }
}

// ---------------------------------------------------------------- folders

/** The ways to show a folder, with the size of their pictures. */
const LOOKS = { Thumbnails: 48, Tiles: 48, Icons: 32, List: 16 };

class Folder extends Explorer {
  chosen = []; // the items that are selected
  look = "Tiles";
  unfolded = new Set(); // the folders that are open in the folder tree
  select = () => {};

  /** Open a window for a folder, with the folder tree if the visitor wants to explore. */
  constructor(item, explore = false) {
    const { clientWidth, clientHeight } = $("#desktop");
    super({
      kind: "folder",
      bar: FOLDER_MENUS,
      tools: FOLDER_TOOLS,
      width: between(560, Math.round(clientWidth * 0.69), 800),
      height: between(460, Math.round(clientHeight * 0.69), 600),
      minWidth: 300,
      minHeight: 200,
    });
    $(".statusbar", this.content).hidden = true; // as in every new folder window
    const group = (title, open) => {
      const box = el("div");
      this.pane.append(el("details", { open }, el("summary", { tabIndex: -1 }, title), box));
      return box;
    };
    this.pane = el("aside", { className: "pane", hidden: explore });
    this.tasks = group("File and Folder Tasks", true);
    this.others = group("Other Places", true);
    this.details = group("Details", false);
    this.tree = el(
      "aside",
      { className: "tree", hidden: !explore },
      el("header", {}, "Folders", el("button", { tabIndex: -1, ariaLabel: "Close", "data-tip": "Close", onclick: () => this.toggleTree() })),
      el("ul"),
    );
    this.visit(item);
  }

  get parent() {
    return this.place.parent;
  }

  addressOf(place) {
    return pathOf(place);
  }

  up() {
    this.visit(this.parent);
  }

  /** Show the folder. What is in a project comes from GitHub, so it can be there a moment later. */
  async load() {
    const item = this.place;
    this.win.name(item.name, picture(item, 16));
    this.icon.src = picture(item, 16);
    this.address.value = pathOf(item);
    const files = el("div", { className: `files ${this.look.toLowerCase()}`, tabIndex: -1 });
    if (this.win.first) this.win.first.replaceWith(files);
    else this.view.append(this.tree, this.pane, files);
    this.win.first = files;
    if (active === this.win) files.focus();
    for (let folder = item; folder; folder = folder.parent) this.unfolded.add(folder);
    this.draw();
    this.content.classList.toggle("loading", !item.folder);
    let items = [];
    try {
      items = await itemsOf(item);
    } catch {
      if (files.isConnected) messageBox(item.name, `${pathOf(item)} is not accessible.\n\nThe network path was not found.`, { owner: this.win });
    }
    if (!files.isConnected) return; // the visitor has gone on
    this.content.classList.remove("loading");
    this.select = showIcons(files, items, {
      open: (chosen) => openItem(chosen, this),
      onselect: (chosen) => this.describe(chosen),
      size: LOOKS[this.look],
    });
    this.draw();
  }

  /** Draw everything around the icons. */
  draw() {
    this.describe([]);
    this.drawTree();
    this.update();
  }

  /** Fill the blue pane and the status bar for the items that are selected. */
  describe(chosen) {
    const { place, parent } = this;
    const [one, ...more] = this.chosen = chosen;
    const line = (label, icon, action = restricted) => el("button", { tabIndex: -1, onclick: () => action() }, el("img", { src: picture({ icon }, 16), alt: "" }), label);
    const tasks = place === BIN ? TASKS.bin : more.length ? TASKS.several : one ? (isFolder(one) ? TASKS.folder : TASKS.file) : TASKS.none;
    this.tasks.previousSibling.textContent = place === BIN ? "Recycle Bin Tasks" : "File and Folder Tasks";
    this.tasks.replaceChildren(...tasks.map((task) => line(...task)));
    this.others.replaceChildren(
      ...(parent ? [line(parent.name, parent.icon ?? "folder", () => this.up())] : []),
      line("My Documents", "documents"),
      ...(parent && place !== BIN ? [line("Shared Documents", "folder")] : []),
      line("My Computer", "computer"),
      line("My Network Places", "network"),
    );
    const about = one ?? place;
    const facts = more.length ? [] : [kindOf(about)[0], ...(about.path ? [`Size: ${sizeOf(about)}`] : [])];
    this.details.replaceChildren(el("b", {}, more.length ? `${chosen.length} items selected.` : about.name), ...facts.flatMap((fact) => [el("br"), fact]));
    this.status.textContent = chosen.length ? `${chosen.length} objects selected` : `${place.folder?.length ?? 0} objects`;
  }

  /** Draw the folder tree. A project has a "+" until somebody has looked into it. */
  drawTree() {
    const branch = (item) => {
      const inner = item.folder?.filter(isFolder);
      const open = this.unfolded.has(item);
      const state = item === HOME || inner?.length === 0 ? "none" : open ? "open" : "";
      return el(
        "li",
        {},
        el("button", { className: `box ${state}`, tabIndex: -1, ariaLabel: open ? "Collapse" : "Expand", onclick: () => this.unfold(item) }),
        el(
          "button",
          { className: `name ${item === this.place ? "selected" : ""}`, tabIndex: -1, onclick: () => item === this.place || this.visit(item) },
          el("img", { src: picture(item, 16), alt: "" }),
          el("span", {}, item.name),
        ),
        ...(open && inner?.length ? [el("ul", {}, ...inner.map(branch))] : []),
      );
    };
    $("ul", this.tree).replaceChildren(branch(HOME));
    $(".selected", this.tree)?.scrollIntoView({ block: "nearest" });
  }

  /** Open or close a folder in the tree. */
  async unfold(item) {
    if (!this.unfolded.delete(item) && (await itemsOf(item).catch(() => null))) this.unfolded.add(item);
    this.drawTree();
  }

  /** Show the folder tree in the place of the blue pane, or the pane again. */
  toggleTree() {
    this.pane.hidden = this.tree.hidden;
    this.tree.hidden = !this.pane.hidden;
    this.update();
  }

  /** Show the items in another way. */
  show(look) {
    this.look = look;
    this.load();
  }
}

/**
 * Open what an icon stands for. A folder opens in the window of the icon, if there is one.
 * Everything else gets a window of its own, but only one.
 */
function openItem(item, win) {
  const [, icon] = kindOf(item);
  const open = windows.find(({ program }) => (program?.item ?? program?.place) === item);
  if (win instanceof Folder && isFolder(item)) win.visit(item);
  else if (open) {
    open.activate();
    if (open.program instanceof Browser && open.program.place !== open.program.start) open.program.home(); // it shows another page now
  } else if (isFolder(item)) new Folder(item);
  else if (item.page || icon === "image" || endingOf(item) === "md") new Browser(item);
  else if (icon === "unknown") {
    messageBox("Windows", `Windows cannot open this file:\n\nFile: ${item.name}\n\nTo open this file, Windows needs to know what program created it.`, { icon: "warning" });
  } else new Notepad(item);
}
