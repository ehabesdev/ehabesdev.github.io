"use strict";
// Internet Explorer. It shows files and pages of the owner. Other sites do not allow to be shown
// inside of another page, so they open in a tab of the real browser.

/** Say how an address can be shown. */
function route(address) {
  if (!URL.canParse(address)) return { kind: "error" };
  const url = new URL(address);
  if (url.hostname === `${OWNER}.github.io`) return { kind: "page" };
  if (url.hostname !== "github.com") return { kind: "outside" };
  const [owner, repo, view, , ...path] = decodeURIComponent(url.pathname).split("/").filter(Boolean);
  if (owner !== OWNER || !repo) return { kind: "outside" };
  if (!view) return { kind: "file", repo, path: "" };
  if (view !== "blob" || !path.length) return { kind: "outside" };
  return { kind: /\.(?:png|gif|jpe?g|svg|webp)$/i.test(url.pathname) ? "image" : "file", repo, path: path.join("/") };
}

/** Make links and pictures of a file from GitHub work in another place. */
function complete(html, repo, path) {
  const page = new DOMParser().parseFromString(html, "text/html");
  const folder = path.slice(0, path.lastIndexOf("/") + 1);
  for (const link of page.querySelectorAll("a[href]")) {
    const address = link.getAttribute("href");
    if (!address.startsWith("#")) link.href = new URL(address, `https://github.com/${OWNER}/${repo}/blob/HEAD/${folder}`);
  }
  for (const source of page.querySelectorAll("picture > source")) source.remove(); // for dark pages, and this one is light
  for (const image of page.querySelectorAll("img[src]")) {
    image.src = new URL(image.getAttribute("src"), raw(repo, folder));
  }
  for (const formula of page.querySelectorAll("math-renderer")) formula.innerHTML = formula.textContent.replaceAll("$", "");
  return page.body.innerHTML;
}

class Browser extends Explorer {
  turn = 0; // counts the pages, so that a late answer does not replace a newer page
  page = null; // the document that is shown, if we may look into it
  size = 2; // of the text, from 0 (largest) to 4

  constructor(item) {
    const { clientWidth, clientHeight } = $("#desktop");
    super({
      kind: "browser",
      bar: BROWSER_MENUS,
      tools: BROWSER_TOOLS,
      panes: [
        el("span", { className: "progress" }, el("i")),
        ...["", "", "", "", ""].map(() => el("span", { className: "slot" })),
        el("span", { className: "zone" }, el("img", { src: "img/icons/internet-16.png", alt: "" }), "Internet"),
      ],
      title: BROWSER,
      icon: "img/icons/html-16.png",
      width: between(640, Math.round(clientWidth * 0.68), 1100),
      height: between(420, Math.round(clientHeight * 0.84), 860),
      minWidth: 360,
      minHeight: 260,
      onclose: () => this.turn++, // nothing has to be shown any more
    });
    this.item = item;
    this.icon.src = "img/icons/html-16.png";
    const { name, page, project, path } = item;
    if (page) this.start = { address: page, name };
    else if (path === "README.md") this.start = { address: `https://github.com/${OWNER}/${project.repo}`, name: project.name };
    else this.start = { address: `https://github.com/${OWNER}/${project.repo}/blob/HEAD/${encoded(path)}`, name };
    this.home();
  }

  home() {
    this.visit(this.start);
  }

  addressOf(place) {
    return place.address;
  }

  /** Set the size of the text, from 0 (largest) to 4 (smallest). */
  resize(size) {
    this.size = size;
    if (this.page) this.page.documentElement.style.fontSize = `${[130, 115, 100, 88, 76][size]}%`;
  }

  get selection() {
    return this.page?.getSelection().toString();
  }

  copy() {
    navigator.clipboard.writeText(this.selection);
  }

  selectAll() {
    this.page.getSelection().selectAllChildren(this.page.body);
  }

  async load() {
    const turn = ++this.turn;
    const { place } = this;
    const { address } = place;
    const { kind, repo, path } = route(address);
    this.address.value = address;
    this.busy(true);
    this.report(address, turn);
    this.update();
    try {
      let title = place.name;
      if (kind === "page") {
        title = (await this.showPage(address)) || title || address;
      } else if (kind === "file") {
        const html = complete(await readPage(repo, path), repo, path);
        if (turn !== this.turn) return;
        title ??= path || repo;
        await this.showText(html, title);
        if (turn === this.turn) this.jump(new URL(address).hash);
      } else if (kind === "image") {
        title ??= path.split("/").at(-1);
        await this.showText(`<img src="${raw(repo, path)}" alt="">`, title, "picture");
      } else throw new Error(`${address} cannot be shown here`);
      if (turn !== this.turn) return;
      place.name = title;
    } catch {
      if (turn !== this.turn) return;
      place.name = "Cannot find server";
      await this.showText(UNREACHABLE, place.name, "unreachable");
    }
    this.win.name(`${place.name} - ${BROWSER}`, "img/icons/html-16.png");
    this.busy(false);
  }

  stop() {
    this.turn++;
    this.busy(false);
  }

  /** Say in the status bar, step by step, what Internet Explorer does while a page is loading. */
  async report(address, turn) {
    const site = URL.canParse(address) ? new URL(address).hostname : address;
    for (const text of [`Finding site: ${site}`, `Connecting to site ${site}`, "Web site found. Waiting for reply...", `Opening page ${address}...`]) {
      if (turn !== this.turn || !this.loading) return;
      this.status.textContent = text;
      await sleep(250);
    }
  }

  /** Show a page of the owner. Return a promise for its title, which is null for a foreign page. */
  showPage(address) {
    this.page = null;
    const listen = () => frame.contentDocument && this.listen(frame.contentDocument);
    const frame = el("iframe", { src: address, allow: "autoplay; clipboard-write; fullscreen; gamepad", onload: listen }); // the page may go on to another one
    return this.show(frame).then(() => {
      try {
        return frame.contentDocument.title;
      } catch {
        return null; // the simulator runs at another address than the page, as in a trial at home
      }
    });
  }

  /** Show HTML in a frame of its own, so that its style and that of Windows do not mix. It cannot run scripts. */
  showText(html, title, kind = "") {
    const frame = el("iframe");
    this.show(frame);
    const page = frame.contentDocument;
    const style = (name) => `<link rel="stylesheet" href="${new URL(`css/${name}.css`, document.baseURI)}">`;
    page.open();
    page.write(`<!doctype html><meta http-equiv="Content-Security-Policy" content="script-src 'none'">${style("scroll")}${style("page")}<body class="${kind}">${html}`);
    const shown = new Promise((done) => frame.addEventListener("load", done, { once: true }));
    page.close();
    page.title = title;
    this.page = page;
    this.resize(this.size);
    this.listen(page);
    page.addEventListener("mouseover", (event) => {
      if (!this.loading) this.status.textContent = event.target.closest?.("a[href]")?.href ?? "Done";
    });
    return shown;
  }

  /** Put a new frame in place of the old one, so that the real browser does not count a step. */
  show(frame) {
    const shown = new Promise((done) => frame.addEventListener("load", done, { once: true }));
    this.view.replaceChildren(frame);
    this.win.first = frame;
    const busy = menus.length || !$("#startmenu").hidden || !$("#volume").hidden; // they close if the focus goes to a frame
    if (active === this.win && !busy) frame.focus();
    return shown;
  }

  /** Clicks and keys in a frame are not seen outside of it. */
  listen(page) {
    page.addEventListener("click", (event) => this.click(event));
    page.addEventListener("keydown", (event) => document.body.dispatchEvent(new KeyboardEvent("keydown", event)) || event.preventDefault());
    page.addEventListener("pointerdown", () => {
      closeMenus();
      toggleStart(false);
      closeVolume();
      this.win.activate();
    });
  }

  /** Follow a link, unless the page or the real browser knows better what to do with it. */
  click(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || !/^https?:$/.test(link.protocol) || link.hasAttribute("download") || event.defaultPrevented || event.ctrlKey || event.shiftKey || event.metaKey) return;
    const [here, there] = [link.baseURI, link.href].map((address) => address.split("#")[0]);
    if (here === there && !this.page) return; // a part of a live page
    event.preventDefault();
    if (here === there) this.jump(link.hash);
    else openAddress(link.href, this);
  }

  /** Go to a part of the page. GitHub names the parts in links beside the headings, which are hidden here. */
  jump(hash) {
    const name = decodeURIComponent(hash.slice(1));
    const part = name && (this.page.getElementById(`user-content-${name}`) ?? this.page.getElementById(name));
    if (part) (part.closest(".markdown-heading") ?? part).scrollIntoView();
  }

  busy(loading) {
    this.loading = loading;
    if (!loading) this.status.textContent = "Done";
    this.content.classList.toggle("loading", loading);
  }
}

/** Go to an address, in the window where it was chosen if that can show it. */
function openAddress(typed, win) {
  const address = typed.includes("://") ? typed : `https://${typed}`;
  if (route(address).kind === "outside") open(address, "_blank", "noopener");
  else if (win instanceof Browser) win.visit({ address });
  else new Browser({ page: address });
}
