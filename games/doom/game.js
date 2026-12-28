// Doom, the episode that id Software gave away in 1993.
//
// The program was made for a page of its own, so it gets one in a frame: page.html. What it needs from Windows
// is in "host": see page.js. README.md tells where the files come from.

export default class Doom {
  keys = {};

  constructor() {
    const title = "DOOM Shareware";
    const frame = el("iframe", { src: "games/doom/page.html", title, allow: "autoplay", onload: () => active === this.win && frame.focus() });
    frame.host = {
      rests: () => rests(this.win),
      loudness: () => (sound.muted || rests(this.win) ? 0 : sound.volume),
      close: () => this.win.close(),
      fail: () => {
        if (!windows.includes(this.win)) return; // the visitor did not wait for it
        this.win.close();
        messageBox(title, "Cannot start Doom. It needs a network connection and a browser with WebGL 2.");
      },
      key: (event) => document.body.dispatchEvent(new KeyboardEvent("keydown", event)) || event.preventDefault(),
      touch: () => {
        closeMenus();
        toggleStart(false);
        closeVolume();
        this.win.activate();
      },
    };
    const high = between(500, Math.round($("#desktop").clientHeight * 0.8) - 60, 740); // 10 pixels around the picture are black
    this.win = new Win({
      title,
      icon: "img/icons/doom-16.png",
      content: el(
        "div",
        { className: "doom", onmousedown: (event) => event.preventDefault() }, // the keys stay with the game
        frame,
        el("footer", { className: "statusbar" }, ...["Press any key to start", "Walk: arrow keys", "Run: Shift", "Fire: Ctrl or click", "Open: Space", "Menu: Esc"].map((text) => el("span", {}, text))),
      ),
      width: Math.round(((high - 20) * 4) / 3) + 28,
      height: high + 57,
      minWidth: 348,
      minHeight: 317,
    });
    this.win.program = this;
    this.win.first = frame;
  }
}
