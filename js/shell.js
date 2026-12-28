"use strict";
// The desktop, the taskbar and the Start menu.

/** Fill the desktop. The Recycle Bin is in the corner, as on every new computer. */
function openDesktop() {
  showIcons($("#icons"), HOME.folder, { open: openItem, movable: true });
  const [bin, ...others] = $("#icons").children;
  settle($("#icons"), others);
  putIntoCorner(bin);
}

function putIntoCorner(icon) {
  const box = $("#icons");
  put(icon, box.clientWidth, box.clientHeight, box, [...box.children]); // no other icon gets this cell
  icon.classList.add("corner");
}

/** Order the icons by a property, or as they were in the beginning. Those of Windows come first. */
function arrangeIcons(key) {
  const place = ({ item }) => HOME.folder.indexOf(item);
  const icons = [...$("#icons").children];
  icons.sort((a, b) => (key && !a.item.system && !b.item.system ? a.item[key].localeCompare(b.item[key]) : place(a) - place(b)));
  settle($("#icons"), icons);
}

/** Draw the icons again. They stay where they are. */
async function refreshDesktop() {
  $("#icons").style.visibility = "hidden";
  await sleep(60);
  $("#icons").style.visibility = "";
}

function closeDesktop() {
  toggleStart(false);
  for (const box of document.querySelectorAll(".window")) box.win.close();
}

$("#icons").addEventListener("pointerdown", ({ target, currentTarget }) => target === currentTarget && deactivate());
$("#icons").addEventListener("contextmenu", ({ target, currentTarget, clientX, clientY }) => target === currentTarget && openMenu(DESKTOP_MENU(), clientX, clientY));

// If the desktop gets another size, or is shown again, keep everything on it within reach.
new ResizeObserver(() => {
  const { clientWidth, clientHeight, children } = $("#icons");
  if (!clientWidth) return; // another screen is shown
  const icons = [...children];
  for (const icon of icons) {
    if (icon.matches(".corner")) putIntoCorner(icon);
    else put(icon, icon.cell[0] * CELL, icon.cell[1] * CELL, $("#icons"), icons);
  }
  for (const { win } of document.querySelectorAll(".window")) win.fit();
}).observe($("#icons"));

// ---------------------------------------------------------------- all windows at once

/** Put the open windows into places, which a function returns for the number of a window. */
function arrange(place) {
  const open = windows.filter((win) => !win.minimized);
  const { clientWidth, clientHeight } = $("#desktop");
  open.forEach((win, index) => {
    if (win.maximized) win.toggle();
    win.put(place(index, open.length, clientWidth, clientHeight));
    win.activate();
  });
}

/** Put each window a little below the last one, and start again at the top before they leave the screen. */
const cascade = () =>
  arrange((index, _, width, height) => {
    const step = 26 * (index % (Math.floor((height * 0.25) / 26) + 1));
    return { x: step, y: step, width: Math.round(width * 0.75), height: Math.round(height * 0.75) };
  });

/** Tile the windows one below the other, or side by side. From four on they get several columns or rows. */
const tile = (aside) =>
  arrange((index, count, width, height) => {
    const groups = Math.floor(Math.sqrt(count));
    const group = Math.min(groups - 1, Math.floor(index / Math.floor(count / groups)));
    const first = group * Math.floor(count / groups);
    const size = group === groups - 1 ? count - first : Math.floor(count / groups); // the last group takes the rest
    const across = { start: group / groups, part: 1 / groups };
    const along = { start: (index - first) / size, part: 1 / size };
    const [level, upright] = aside ? [along, across] : [across, along];
    return {
      x: Math.round(level.start * width),
      y: Math.round(upright.start * height),
      width: Math.round(level.part * width),
      height: Math.round(upright.part * height),
    };
  });

let hidden = []; // the windows that "Show the Desktop" has minimized

function showDesktop() {
  const open = windows.filter((win) => !win.minimized);
  if (open.length) {
    hidden = open;
    for (const win of open) win.minimize(true);
  } else for (const win of hidden) if (windows.includes(win)) win.activate();
}

$("#tasks").addEventListener("contextmenu", ({ target, currentTarget, clientX, clientY }) => target === currentTarget && openMenu(TASKBAR_MENU(), clientX, clientY));

// ---------------------------------------------------------------- the Start menu

function toggleStart(open = $("#startmenu").hidden) {
  const closes = !open && !$("#startmenu").hidden;
  $("#startmenu").hidden = !open;
  $("#start").classList.toggle("open", open);
  $("#start").ariaExpanded = open;
  if (closes) active?.focus();
}

$("#start").addEventListener("pointerdown", (event) => {
  if (event.button) return;
  closeVolume();
  toggleStart();
});
$("#start").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  toggleStart();
});
addEventListener("pointerdown", ({ target }) => target.closest("#startmenu, #start") || toggleStart(false), true);
addEventListener("blur", () => toggleStart(false));
addEventListener("keydown", ({ key }) => key === "Escape" && toggleStart(false));

$("#logoff").addEventListener("click", () => {
  toggleStart(false);
  askLogOff();
});
$("#turnoff").addEventListener("click", () => {
  toggleStart(false);
  askTurnOff();
});

// The links are where Windows has the browser and the mail program. They leave this computer, so they get a new tab.
$("#links").append(
  ...LINKS.map(({ name, about, address, icon }) =>
    el(
      "li",
      {},
      el(
        "a",
        { href: address, target: address.startsWith("http") ? "_blank" : "", rel: "noopener", draggable: false, onclick: () => toggleStart(false) },
        el("img", { src: picture({ icon }, 32), alt: "", draggable: false }),
        el("b", {}, name),
        el("span", {}, about),
      ),
    ),
  ),
);

$("#games").append(
  ...GAMES.map((game) => {
    const start = () => {
      toggleStart(false);
      startGame(game);
    };
    return el("li", {}, el("button", { onclick: start }, el("img", { src: picture(game, 24), alt: "", draggable: false }), el("b", {}, game.name)));
  }),
);

for (const picture of document.querySelectorAll(".account img")) picture.src = ACCOUNT.picture;
for (const name of document.querySelectorAll(".account b")) name.textContent = ACCOUNT.name;

// ---------------------------------------------------------------- the clock and the volume

function tick() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  $("#clock").dataset.tip = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  setTimeout(tick, 60_000 - (now % 60_000));
}
tick();

function closeVolume() {
  if ($("#volume").hidden) return;
  $("#volume").hidden = true;
  active?.focus();
}

function setVolume() {
  const muted = $("#mute").checked;
  sound.adjust($("#level").value / 100, muted);
  $("#speaker img").src = `img/icons/${muted ? "muted" : "volume"}-16.png`;
}

$("#speaker").addEventListener("click", () => ($("#volume").hidden ? ($("#volume").hidden = false) : closeVolume()));
addEventListener("pointerdown", ({ target }) => target.closest("#volume, #speaker") || closeVolume(), true);
addEventListener("blur", closeVolume);
$("#level").addEventListener("input", setVolume);
$("#level").addEventListener("change", () => sound.play("ding"));
$("#mute").addEventListener("change", setVolume);
