"use strict";
// The menu bars and toolbars of Internet Explorer and of folder windows, and texts of Windows.
//
// What a visitor can use here has an action. All other commands are there because Windows has
// them, and answer as Windows does if an administrator has switched them off.

const BROWSER = "Microsoft Internet Explorer";

/** A command that nobody can use here. */
const off = (label, key) => ({ label, key, action: () => restricted() });
const grey = (label, key) => ({ label, key, disabled: true });

/** The places before or after the present one, the nearest first. */
function steps(win, way) {
  const all = win.places.map((place, index) => ({ label: place.name ?? win.addressOf(place), action: () => win.go(index - win.at) }));
  return (way < 0 ? all.slice(0, win.at).reverse() : all.slice(win.at + 1)).slice(0, 9);
}

const FAVORITES = () => [off("&Add to Favorites..."), off("&Organize Favorites..."), "-", { label: "Links", items: [grey("(Empty)")] }];

const TOOLBARS = (win) => ({
  label: "&Toolbars",
  items: [
    win.part("&Standard Buttons", "toolbar"),
    win.part("&Address Bar", "addressbar"),
    off("&Links"),
    "-",
    { ...off("Lo&ck the Toolbars"), glyph: "tick" },
    off("&Customize..."),
  ],
});

const EXPLORER_BAR = (folders = off("F&olders")) => ({
  label: "&Explorer Bar",
  items: [off("&Search", "Ctrl+E"), off("&Favorites", "Ctrl+I"), off("&History", "Ctrl+H"), folders, "-", off("&Tip of the Day"), off("&Discuss")],
});

const STEPS = (win) => [
  { label: "&Back", key: "Alt+Left Arrow", disabled: !win.can(-1), action: () => win.go(-1) },
  { label: "&Forward", key: "Alt+Right Arrow", disabled: !win.can(1), action: () => win.go(1) },
];

// ---------------------------------------------------------------- Internet Explorer

const BROWSER_MENUS = [
  ["&File", (browser) => [
    { label: "&New", items: [
      { label: "&Window", key: "Ctrl+N", action: () => new Browser(browser.item) },
      "-", off("&Message"), off("&Post"), off("&Contact"), off("&Internet Call"),
    ] },
    off("&Open...", "Ctrl+O"), off("E&dit"), grey("&Save", "Ctrl+S"), off("Save &As..."),
    "-", off("Page Set&up..."), off("&Print...", "Ctrl+P"), off("Print Pre&view..."),
    "-", { label: "S&end", items: [off("&Page by E-mail..."), off("&Link by E-mail..."), off("&Shortcut to Desktop")] },
    off("&Import and Export..."),
    "-", off("P&roperties"), off("&Work Offline"), { label: "&Close", action: () => browser.win.close() },
  ]],
  ["&Edit", (browser) => [
    grey("Cu&t", "Ctrl+X"),
    { label: "&Copy", key: "Ctrl+C", disabled: !browser.selection, action: () => browser.copy() },
    grey("&Paste", "Ctrl+V"),
    "-", { label: "Select &All", key: "Ctrl+A", disabled: !browser.page, action: () => browser.selectAll() },
    "-", off("&Find (on This Page)...", "Ctrl+F"),
  ]],
  ["&View", (browser) => [
    TOOLBARS(browser), browser.part("Status &Bar", "statusbar"), EXPLORER_BAR(),
    "-", { label: "G&o To", items: [...STEPS(browser), "-", { label: "&Home Page", key: "Alt+Home", action: () => browser.home() }] },
    { label: "Sto&p", key: "Esc", disabled: !browser.loading, action: () => browser.stop() },
    { label: "&Refresh", key: "F5", action: () => browser.load() },
    "-", { label: "Te&xt Size", items: ["Lar&gest", "&Larger", "&Medium", "&Smaller", "Sm&allest"].map((label, index) => ({
      label, glyph: browser.size === index && "dot", action: () => browser.resize(index),
    })) },
    off("Enco&ding"),
    "-", off("Sour&ce"), off("Pri&vacy Report..."), off("F&ull Screen", "F11"),
  ]],
  ["F&avorites", FAVORITES],
  ["&Tools", () => [
    off("&Mail and News"), off("Pop-&up Blocker"), off("Manage &Add-ons..."), off("&Synchronize..."), off("Windows &Update"),
    "-", off("&Windows Messenger"), "-", off("Internet &Options..."),
  ]],
  ["&Help", () => [
    off("&Contents and Index", "F1"), off("Tip of the &Day"), off("For &Netscape Users"), off("Online &Support"), off("Send Feedbac&k"),
    "-", off("&About Internet Explorer"),
  ]],
];

// A tool can have a visible name, an action, a list that opens below it, and rules when it can be
// used and when it stays pressed.
const BACK = { name: "Back", named: true, action: (win) => win.go(-1), list: (win) => steps(win, -1), ready: (win) => win.can(-1) };
const FORWARD = { name: "Forward", action: (win) => win.go(1), list: (win) => steps(win, 1), ready: (win) => win.can(1) };

const BROWSER_TOOLS = [
  BACK,
  FORWARD,
  { name: "Stop", action: (browser) => browser.stop() },
  { name: "Refresh", action: (browser) => browser.load() },
  { name: "Home", action: (browser) => browser.home() },
  null,
  { name: "Search", named: true, action: () => restricted() },
  { name: "Favorites", named: true, action: () => restricted() },
  { name: "History", action: () => restricted() },
  null,
  { name: "Mail", list: () => [off("&Read Mail"), off("&New Message..."), off("Send a &Link..."), off("Send &Page..."), "-", off("Read N&ews")] },
  { name: "Print", action: () => restricted() },
  { name: "Edit", action: () => restricted() },
];

// ---------------------------------------------------------------- folders

const VIEWS = (folder) => [
  ...["T&humbnails", "Tile&s", "Ico&ns", "&List"].map((label) => {
    const look = label.replace("&", "");
    return { label, glyph: folder.look === look && "dot", action: () => folder.show(look) };
  }),
  off("&Details"),
];

const FOLDER_MENUS = [
  ["&File", (folder) => [
    ...(folder.chosen.length === 1 ? [{ label: "&Open", bold: true, action: () => openItem(folder.chosen[0], folder) }, "-"] : []),
    off("Ne&w"),
    "-", ...["Create &Shortcut", "&Delete", "Rena&me"].map((label) => (folder.chosen.length ? off(label) : grey(label))), off("P&roperties"),
    "-", { label: "&Close", action: () => folder.win.close() },
  ]],
  ["&Edit", (folder) => [
    grey("&Undo", "Ctrl+Z"),
    "-", ...[["Cu&t", "Ctrl+X"], ["&Copy", "Ctrl+C"]].map((item) => (folder.chosen.length ? off(...item) : grey(...item))), grey("&Paste", "Ctrl+V"), grey("Paste &Shortcut"),
    "-", ...["Copy To &Folder...", "Mo&ve To Folder..."].map((label) => (folder.chosen.length ? off(label) : grey(label))),
    "-", { label: "Select &All", key: "Ctrl+A", action: () => folder.select(() => true) },
    { label: "&Invert Selection", action: () => folder.select((item) => !folder.chosen.includes(item)) },
  ]],
  ["&View", (folder) => [
    TOOLBARS(folder), folder.part("Status &Bar", "statusbar"),
    EXPLORER_BAR({ label: "F&olders", glyph: !folder.tree.hidden && "tick", action: () => folder.toggleTree() }),
    "-", ...VIEWS(folder),
    "-", { label: "Arrange &Icons by", items: [off("&Name"), off("&Size"), off("&Type"), off("&Modified"), "-", off("Show in &Groups"), off("&Auto Arrange"), off("A&lign to Grid")] },
    "-", off("&Choose Details..."), off("Customize This &Folder..."),
    { label: "G&o To", items: [...STEPS(folder), { label: "&Up One Level", disabled: !folder.parent, action: () => folder.up() }] },
    { label: "&Refresh", key: "F5", action: () => folder.load() },
  ]],
  ["F&avorites", FAVORITES],
  ["&Tools", () => [off("Map &Network Drive..."), off("&Disconnect Network Drive..."), off("&Synchronize..."), "-", off("Folder &Options...")]],
  ["&Help", () => [off("&Help and Support Center"), "-", off("Is this copy of Windows &legal?"), off("&About Windows")]],
];

const FOLDER_TOOLS = [
  BACK,
  FORWARD,
  { name: "Up", action: (folder) => folder.up(), ready: (folder) => !!folder.parent },
  null,
  { name: "Search", named: true, action: () => restricted() },
  { name: "Folders", named: true, action: (folder) => folder.toggleTree(), on: (folder) => !folder.tree.hidden },
  null,
  { name: "Views", list: VIEWS },
];

/** The commands in the blue pane of a folder window: label and picture, for what is selected. */
const TASKS = {
  none: [["Make a new folder", "new-folder"], ["Publish this folder to the Web", "publish"], ["Share this folder", "share"]],
  file: [
    ["Rename this file", "rename"], ["Move this file", "move"], ["Copy this file", "copy"], ["Publish this file to the Web", "publish"],
    ["E-mail this file", "mail"], ["Print this file", "print"], ["Delete this file", "delete"],
  ],
  folder: [
    ["Rename this folder", "rename"], ["Move this folder", "move"], ["Copy this folder", "copy"], ["Publish this folder to the Web", "publish"],
    ["Share this folder", "share"], ["E-mail this folder's files", "mail"], ["Delete this folder", "delete"],
  ],
  several: [
    ["Move the selected items", "move"], ["Copy the selected items", "copy"], ["Publish the selected items to the Web", "publish"],
    ["E-mail the selected items", "mail"], ["Delete the selected items", "delete"],
  ],
  bin: [["Empty the Recycle Bin", "empty"], ["Restore all items", "restore"]],
};

// ---------------------------------------------------------------- Notepad

const NOTEPAD_MENUS = [
  ["&File", (notepad) => [
    { label: "&New", key: "Ctrl+N", action: () => notepad.clear() },
    off("&Open...", "Ctrl+O"), off("&Save", "Ctrl+S"), off("Save &As..."),
    "-", off("Page Set&up..."), off("&Print...", "Ctrl+P"),
    "-", { label: "E&xit", action: () => notepad.win.close() },
  ]],
  ["&Edit", (notepad) => [
    { label: "&Undo", key: "Ctrl+Z", action: () => notepad.edit("undo") },
    "-", { label: "Cu&t", key: "Ctrl+X", disabled: !notepad.selection, action: () => notepad.edit("cut") },
    { label: "&Copy", key: "Ctrl+C", disabled: !notepad.selection, action: () => notepad.edit("copy") },
    { label: "&Paste", key: "Ctrl+V", action: () => notepad.paste() },
    { label: "De&lete", key: "Del", disabled: !notepad.selection, action: () => notepad.edit("delete") },
    "-", off("&Find...", "Ctrl+F"), off("Find &Next", "F3"), off("&Replace...", "Ctrl+H"), notepad.wraps ? grey("&Go To...", "Ctrl+G") : off("&Go To...", "Ctrl+G"),
    "-", { label: "Select &All", key: "Ctrl+A", action: () => notepad.edit("selectAll") },
    { label: "Time/&Date", key: "F5", action: () => notepad.edit("insertText", now()) },
  ]],
  ["F&ormat", (notepad) => [{ label: "&Word Wrap", glyph: notepad.wraps && "tick", action: () => notepad.wrap() }, off("&Font...")]],
  ["&View", (notepad) => [notepad.wraps ? grey("&Status Bar") : off("&Status Bar")]],
  ["&Help", () => [off("&Help Topics"), "-", off("&About Notepad")]],
];

// ---------------------------------------------------------------- the desktop

/** The menu of an icon. */
const ICON_MENU = (item, open) => {
  const first = { label: "&Open", bold: true, action: () => open(item) };
  const explore = { label: "E&xplore", action: () => new Folder(item, true) };
  if (item === BIN) return [first, explore, grey("Empty Recycle &Bin"), "-", off("Create &Shortcut"), "-", off("P&roperties")];
  return [
    first, ...(isFolder(item) ? [explore, off("S&earch..."), "-", off("S&haring and Security...")] : [off("Open Wit&h...")]),
    "-", off("Se&nd To"),
    "-", off("Cu&t"), off("&Copy"),
    "-", off("Create &Shortcut"), off("&Delete"), off("Rena&me"),
    "-", off("P&roperties"),
  ];
};

const DESKTOP_MENU = () => [
  { label: "Arrange &Icons By", items: [
    ...["&Name", "&Size", "&Type", "&Modified"].map((label) => ({ label, action: () => arrangeIcons(label === "&Name" && "name") })),
    "-", off("&Auto Arrange"), { ...off("A&lign to Grid"), glyph: "tick" },
    "-", { label: "Show &Desktop Icons", glyph: !$("#icons").classList.contains("empty") && "tick", action: () => $("#icons").classList.toggle("empty") },
    off("Loc&k Web Items on Desktop"),
    "-", off("Run Desktop &Cleanup Wizard"),
  ] },
  { label: "R&efresh", action: refreshDesktop },
  "-", grey("&Paste"), grey("Paste &Shortcut"),
  "-", { label: "Ne&w", items: [
    off("&Folder"), off("&Shortcut"), "-", off("Briefcase"), off("Bitmap Image"), off("WordPad Document"), off("Rich Text Document"),
    off("Text Document"), off("Wave Sound"), off("Compressed (zipped) Folder"),
  ] },
  "-", off("P&roperties"),
];

const TASKBAR_MENU = () => {
  const [some, open] = [windows.length, windows.some((win) => !win.minimized)];
  return [
    { label: "&Toolbars", items: [off("&Address"), off("&Links"), off("Language bar"), off("&Desktop"), off("&Quick Launch"), "-", off("&New Toolbar...")] },
    "-", { label: "Ca&scade Windows", disabled: !open, action: cascade },
    { label: "Tile Windows &Horizontally", disabled: !open, action: () => tile(false) },
    { label: "Tile Windows V&ertically", disabled: !open, action: () => tile(true) },
    { label: open || !some ? "&Show the Desktop" : "&Show Open Windows", disabled: !some, action: showDesktop },
    "-", off("Task &Manager"),
    "-", { ...off("&Lock the Taskbar"), glyph: "tick" }, off("P&roperties"),
  ];
};

/** What Internet Explorer shows if it cannot show a page. */
const UNREACHABLE = `
<main>
  <h1>The page cannot be displayed</h1>
  The page you are looking for is currently unavailable. The Web site might be experiencing technical
  difficulties, or you may need to adjust your browser settings.
  <hr>
  <p>Please try the following:</p>
  <ul>
    <li>Click the Refresh button, or try again later.</li>
    <li>If you typed the page address in the Address bar, make sure that it is spelled correctly.</li>
    <li>To check your connection settings, click the <b>Tools</b> menu, and then click <b>Internet Options</b>.</li>
  </ul>
  <h2>Cannot find server or DNS Error<br>Internet Explorer</h2>
</main>`;
