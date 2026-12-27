"use strict";
// Icons, on the desktop and in folder windows.

const CELL = 75; // the width and height that Windows gives to an icon

/**
 * Fill a box with icons, which can be selected with the mouse, with the keyboard, or with a frame
 * that is drawn around them.
 *
 * open: what a double click on an item does.
 * movable: whether the icons can be put to other places.
 * onselect: gets the items that are selected.
 * size: of the pictures.
 * Return a function that selects the items for which a test is true.
 */
function showIcons(box, items, { open, movable = false, onselect = () => {}, size = 32 }) {
  const icons = items.map((item) => {
    const icon = el(
      "button",
      {
        className: "icon",
        tabIndex: 0, // Safari gives the focus only to buttons with a number
        onpointerdown: (event) => press(event, icon),
        ondblclick: () => open(item),
        onkeydown: (event) => event.key === "Enter" && !menus.length && (event.preventDefault(), open(item)),
        oncontextmenu: ({ clientX, clientY }) => openMenu(ICON_MENU(item, open), clientX, clientY),
      },
      el("img", { src: picture(item, size), alt: "", draggable: false }),
      el("span", {}, el("span", { textContent: item.name }), el("small", {}, isFolder(item) ? "" : captionOf(item))),
    );
    icon.item = item;
    return icon;
  });
  const selected = () => icons.filter((icon) => icon.classList.contains("selected"));

  function mark(wanted) {
    for (const icon of icons) icon.classList.toggle("selected", wanted.includes(icon));
    onselect(wanted.map((icon) => icon.item));
  }

  function press(event, icon) {
    if (event.ctrlKey) mark(selected().includes(icon) ? selected().filter((other) => other !== icon) : [...selected(), icon]);
    else if (!selected().includes(icon)) mark([icon]);
    if (movable && !event.button) carry(event, box, icons, selected());
  }

  box.onpointerdown = (event) => {
    if (event.target !== box) return;
    mark([]);
    if (event.button) return;
    const area = box.getBoundingClientRect();
    if (event.clientX > area.left + box.clientWidth || event.clientY > area.top + box.clientHeight) return; // the scroll bar
    const frame = el("div", { className: "marquee" });
    box.append(frame);
    drag(
      event,
      (_, __, now) => {
        const x = between(area.left, now.clientX, area.right);
        const y = between(area.top, now.clientY, area.bottom);
        const [left, right] = [Math.min(x, event.clientX), Math.max(x, event.clientX)];
        const [top, bottom] = [Math.min(y, event.clientY), Math.max(y, event.clientY)];
        frame.style.cssText = `left:${left - area.left + box.scrollLeft}px;top:${top - area.top + box.scrollTop}px;width:${right - left}px;height:${bottom - top}px`;
        mark(
          icons.filter((icon) => {
            const at = icon.getBoundingClientRect();
            return at.left < right && at.right > left && at.top < bottom && at.bottom > top;
          }),
        );
      },
      () => frame.remove(),
    );
  };

  // The arrow keys go to the nearest icon in their direction.
  box.onkeydown = (event) => {
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key] ?? [];
    if (dx === undefined || menus.length || !icons.length) return;
    event.preventDefault();
    const middle = (icon) => {
      const { left, top, width } = icon.getBoundingClientRect();
      return [left + width / 2, top];
    };
    const here = icons.find((icon) => icon === document.activeElement);
    const [x, y] = here ? middle(here) : [-Infinity, -Infinity];
    const next = here
      ? icons
          .map((icon) => {
            const [ix, iy] = middle(icon);
            const ahead = (ix - x) * dx + (iy - y) * dy;
            const aside = Math.abs((ix - x) * dy) + Math.abs((iy - y) * dx);
            return { icon, ahead, cost: ahead + 3 * aside };
          })
          .filter(({ ahead }) => ahead > 1)
          .sort((a, b) => a.cost - b.cost)[0]?.icon
      : icons[0];
    if (!next) return;
    next.focus();
    mark([next]);
  };

  box.replaceChildren(...icons);
  if (movable) settle(box, icons);
  return (test) => mark(icons.filter(({ item }) => test(item)));
}

// ---------------------------------------------------------------- places on the desktop

/** Give an icon the free cell that is nearest to a place. */
function put(icon, x, y, box, icons) {
  const taken = new Set(icons.filter((other) => other !== icon && other.cell).map((other) => other.cell.join()));
  const cells = [];
  for (let column = 0; column < Math.max(1, Math.floor(box.clientWidth / CELL)); column++) {
    for (let row = 0; row < Math.max(1, Math.floor(box.clientHeight / CELL)); row++) {
      if (!taken.has([column, row].join())) cells.push([column, row]);
    }
  }
  const far = ([column, row]) => Math.hypot(column * CELL - x, row * CELL - y);
  icon.cell = cells.sort((a, b) => far(a) - far(b))[0] ?? [0, 0];
  icon.style.left = `${icon.cell[0] * CELL}px`;
  icon.style.top = `${icon.cell[1] * CELL}px`;
  icon.classList.remove("corner");
}

/** Put the icons one below the other, as many as there is room for. */
function settle(box, icons) {
  const rows = Math.max(1, Math.floor(box.clientHeight / CELL));
  for (const icon of icons) delete icon.cell;
  icons.forEach((icon, index) => put(icon, Math.floor(index / rows) * CELL, (index % rows) * CELL, box, icons));
}

/** Drag icons as Windows does: pale copies follow the mouse, and the icons go where these are left. */
function carry(event, box, icons, chosen) {
  const copies = chosen.map((icon) => icon.cloneNode(true));
  let [x, y] = [0, 0];
  drag(
    event,
    (dx, dy) => {
      if (!x && !y && Math.hypot(dx, dy) < 4) return; // a click with an unsteady hand
      [x, y] = [dx, dy];
      for (const copy of copies) {
        copy.classList.add("copy");
        copy.style.translate = `${x}px ${y}px`;
        if (!copy.isConnected) box.append(copy);
      }
    },
    () => {
      for (const copy of copies) copy.remove();
      if (!x && !y) return;
      const wanted = chosen.map((icon) => [icon.offsetLeft, icon.offsetTop]);
      for (const icon of chosen) delete icon.cell;
      chosen.forEach((icon, index) => put(icon, wanted[index][0] + x, wanted[index][1] + y, box, icons));
    },
  );
}
