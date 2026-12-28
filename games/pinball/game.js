// 3D Pinball for Windows - Space Cadet.
//
// The game is not here. It runs on the page of those who brought it to the browser, and that is shown in the window:
// https://github.com/alula/SpaceCadetPinball, made from https://github.com/k4zmu2a/SpaceCadetPinball

const PAGE = "https://pinball.alula.me/";

export default class Pinball {
  keys = {};

  constructor() {
    const title = "3D Pinball for Windows - Space Cadet";
    const frame = el("iframe", { src: PAGE, title, allow: "autoplay; gamepad", scrolling: "no", onload: () => active === this.win && frame.focus() });
    this.win = new Win({
      title,
      icon: "img/icons/pinball-16.png",
      content: el(
        "div",
        { className: "pinball", onmousedown: (event) => event.preventDefault() }, // the keys stay with the game
        el("div", {}, frame),
        el("p", {}, ...["Launch: hold Space", "Flippers: Z and /", "Nudge: X, . and Up", "New game: F2", "Sound: Options"].map((text) => el("span", {}, text))),
      ),
      fixed: true,
    });
    this.win.program = this;
    this.win.first = frame;
    fetch(PAGE, { mode: "no-cors" }).catch(() => {
      if (windows.includes(this.win)) messageBox(title, "The game cannot be loaded. Check your network connection and try again.", { owner: this.win }).then(() => this.win.close());
    });
  }
}
