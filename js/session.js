"use strict";
// From switching the computer on to switching it off.

let fresh = true; // whether nobody has logged on since the computer was switched on
let running = false; // whether the account is logged on, maybe behind the blue screen
let asleep = null; // the screen that stand by has switched off

/** Show one of the full screens: "boot", "welcome", "work" or "off". */
function scene(name) {
  for (const part of document.querySelectorAll(".scene")) part.hidden = part.id !== name;
  if (name === "work") active?.focus();
}

/**
 * Show the blue screen.
 *
 * blank: it is not drawn yet.
 * choose: it waits until the visitor clicks the account.
 * enter: it says "welcome" beside the account.
 * leave: it shows only the logo with a message below.
 */
function welcome(state, message = "To begin, click your user name") {
  $("#welcome").dataset.state = state;
  $("#message").textContent = message;
  scene("welcome");
}

/** Fetch the pictures of the style sheets and of the icons, so that none of them appears late. */
async function loadPictures() {
  const sheets = await Promise.all([...document.styleSheets].map(async ({ href }) => [href, await (await fetch(href)).text()]));
  const pictures = sheets.flatMap(([href, text]) => [...text.matchAll(/url\("(\.\..+?)"\)/g)].map(([, path]) => new URL(path, href).href));
  for (const item of [...HOME.folder, ...LINKS]) pictures.push(picture(item, 32));
  for (const game of GAMES) pictures.push(picture(game, 24));
  for (const icon of new Set(["folder", "unknown", ...Object.values(KINDS).map(([, icon]) => icon)])) pictures.push(picture({ icon }, 48));
  await Promise.allSettled([...new Set(pictures)].map((src) => Object.assign(new Image(), { src }).decode()));
}

async function boot() {
  fresh = true;
  scene("boot");
  await Promise.all([sleep(4300), Promise.race([loadPictures().catch(() => {}), sleep(15_000)])]); // the bar runs at least twice
  scene("");
  await sleep(600);
  welcome("blank");
  await sleep(200);
  $("#account small").textContent = "";
  welcome("choose");
}

async function logOn() {
  if ($("#welcome").dataset.state !== "choose" || $("#account").matches(".chosen")) return;
  $("#account").classList.add("chosen");
  await sleep(120);
  $("#account").classList.remove("chosen");
  $("#account small").textContent = "Loading your personal settings...";
  welcome("enter");
  await sleep(600);
  if (!running) sound.play(fresh ? "startup" : "logon");
  await sleep(400);
  $("#taskbar").hidden = true; // the desktop is there a little earlier
  scene("work");
  if (!running) openDesktop();
  fresh = false;
  running = true;
  await sleep(250);
  $("#taskbar").hidden = false;
}

/** Go from the desktop to the blue screen, with a sound and the messages of Windows. */
async function leave(sign, ...steps) {
  if (running) closeDesktop();
  if (!$("#work").hidden) {
    await sleep(250);
    $("#icons").replaceChildren();
    await sleep(350);
    $("#taskbar").hidden = true;
    await sleep(400);
    closeDesktop(); // somebody may have been quick enough to open a window
  }
  running = false;
  sound.play(sign);
  for (const [text, time] of steps) {
    welcome("leave", text);
    await sleep(time);
  }
}

async function logOff() {
  await leave("logoff", ["Logging off...", 3000], ["Saving your settings...", 400]);
  $("#account small").textContent = "";
  welcome("choose");
}

/** Go to the blue screen while all windows stay open. */
function switchUser() {
  const { length } = windows;
  $("#account small").textContent = length ? `${length} program${length > 1 ? "s" : ""} running` : "Logged on";
  welcome("choose");
}

async function turnOff() {
  const steps = running ? [["Logging off...", 3600], ["Saving your settings...", 500]] : [];
  await leave("shutdown", ...steps, ["Windows is shutting down...", 2500]);
  $("#off p").hidden = false;
  scene("off");
}

// ---------------------------------------------------------------- the blue dialogs

const STAND_BY = ["&Stand By", "Puts your computer in a low-power state so that you can quickly resume your Windows session."];
const TURN_OFF = ["T&urn Off", "Shuts down Windows so that you can safely turn off the computer."];
const RESTART = ["&Restart", "Shuts down Windows and then starts Windows again."];
const SWITCH_USER = [
  "&Switch User",
  "Lets another user log on while your programs and files remain open.\n\n(You can also switch users by pressing the Windows logo key + L.)",
];
const LOG_OFF = ["&Log Off", "Closes your programs and ends your Windows session."];
const BUTTONS = [STAND_BY, TURN_OFF, RESTART, SWITCH_USER, LOG_OFF]; // as in img/luna/session.png

/** What red, green and blue become when the colours are gone. Measured on the original, which gets darker too. */
const GREY = [
  [0.125, 0.637, 0.187, 0, -0.037],
  [0.076, 0.696, 0.18, 0, -0.038],
  [0.072, 0.634, 0.24, 0, -0.036],
];

/** Take the colours out of everything behind a dialog, step by step. */
async function fade(dialog) {
  await sleep(1600);
  for (let rest = 1; rest && dialog.isConnected; await sleep(200)) {
    rest = rest > 0.03 ? rest * 0.82 : 0;
    const rows = GREY.map((row, y) => row.map((part, x) => part + rest * ((x === y) - part)).join(" "));
    $("#fading feColorMatrix").setAttribute("values", `${rows.join(" ")} 0 0 0 1 0`);
    $("#screen").classList.add("fading");
  }
}

/** Let the visitor choose, with the mouse or with the letters that are underlined. */
function ask(title, choices) {
  return new Promise((done) => {
    const finish = (answer) => {
      dialog.remove();
      active?.focus();
      $("#screen").classList.remove("fading");
      done(answer);
    };
    const press = (event) => {
      const choice = choices.find(([label]) => label.split("&")[1][0].toLowerCase() === event.key.toLowerCase());
      if (!choice && event.key !== "Escape") return;
      event.stopPropagation(); // the same key would wake the computer up again
      finish(choice);
    };
    const dialog = el(
      "div",
      { className: "ask", role: "dialog", ariaLabel: title, onkeydown: press },
      el(
        "div",
        {},
        el("header", {}, title),
        el(
          "main",
          {},
          ...choices.map((choice) => {
            const [label, about] = choice;
            const name = label.replace("&", "");
            return el(
              "button",
              { onclick: () => finish(choice) },
              el("i", { style: `--picture: ${BUTTONS.indexOf(choice)}` }),
              el("span", {}, ...mnemonic(label)),
              el("span", { className: "balloon" }, el("b", {}, name), about),
            );
          }),
        ),
        el("footer", {}, el("button", { className: "push", onclick: () => finish() }, "Cancel")),
      ),
    );
    $("#screen").append(dialog);
    $("main button", dialog).focus();
    fade(dialog);
  });
}

async function askLogOff() {
  const answer = await ask("Log Off Windows", [SWITCH_USER, LOG_OFF]);
  if (answer === SWITCH_USER) switchUser();
  if (answer === LOG_OFF) logOff();
}

async function askTurnOff() {
  const answer = await ask("Turn off computer", [STAND_BY, TURN_OFF, RESTART]);
  if (answer === TURN_OFF) turnOff();
  if (answer === RESTART) {
    await turnOff();
    scene("");
    await sleep(1200);
    boot();
  }
  if (answer === STAND_BY) {
    asleep = $(".scene:not([hidden])").id;
    $("#off p").hidden = true;
    scene("off");
  }
}

/** Any key or click switches the computer on again, or wakes it up. */
function wake() {
  if ($("#off").hidden) return;
  if (asleep) scene(asleep);
  else boot();
  asleep = null;
}

$("#account").addEventListener("click", logOn);
$("#shutdown").addEventListener("click", askTurnOff);
addEventListener("pointerdown", wake);
addEventListener("keydown", (event) => {
  if (!$("#off").hidden) event.preventDefault(); // the key does nothing else
  wake();
});

boot();
