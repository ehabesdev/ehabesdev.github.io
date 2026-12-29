"use strict";
// The files on this computer. Those of the projects are read from GitHub.

const encoded = (path) => path.split("/").map(encodeURIComponent).join("/");
const raw = (repo, path) => `https://raw.githubusercontent.com/${OWNER}/${repo}/HEAD/${encoded(path)}`;

const answers = new Map(); // what was read from GitHub so far

/**
 * Ask GitHub about a repository. Return a promise for the answer.
 *
 * GitHub answers a visitor only 60 times an hour. Then the copy that is saved here has to do.
 */
function askGitHub(question, copy, kind = "") {
  const get = async (address, options) => {
    const answer = await fetch(address, options);
    if (!answer.ok) throw new Error(`${answer.status} for ${address}`);
    return answer.text();
  };
  if (!answers.has(copy)) {
    const asking = get(`https://api.github.com/repos/${OWNER}/${question}`, {
      headers: { Accept: `application/vnd.github${kind}+json` },
      signal: AbortSignal.timeout(6000),
    }).catch(() => get(`saved/${copy}`));
    asking.catch(() => answers.delete(copy));
    answers.set(copy, asking);
  }
  return answers.get(copy);
}

/** Return a promise for the HTML that GitHub makes of a file. Without a path it is the README. */
const readPage = (repo, path) => askGitHub(`${repo}/${path ? `contents/${encoded(path)}` : "readme"}`, `${repo}/${path || "README.md"}.html`, ".html");

// ---------------------------------------------------------------- folders

const BIN = { name: "Recycle Bin", icon: "bin", folder: [], system: true };

/** The folder that holds everything on the desktop. */
const HOME = { name: "Desktop", icon: "desktop", folder: [BIN, ...DESKTOP], system: true };

/** Tell the items in a folder where they are. */
function adopt(parent) {
  for (const item of parent.folder) {
    item.parent = parent;
    if (item.folder) adopt(item);
  }
}
adopt(HOME);

const isFolder = ({ folder, repo }) => !!(folder || repo);

/** Return a promise for what is in a folder. A project is read when somebody looks into it. */
async function itemsOf(item) {
  if (!item.folder) {
    const answer = await askGitHub(`${item.repo}/git/trees/HEAD?recursive=1`, `${item.repo}/tree.json`);
    if (!item.folder) unpack(item, JSON.parse(answer).tree);
  }
  return item.folder;
}

/** Put the files of a repository into a project. GitHub names each folder before what is in it. */
function unpack(project, tree) {
  project.folder = [];
  const folders = new Map([["", project]]);
  for (const { path, type, size } of tree) {
    const cut = path.lastIndexOf("/");
    const parent = folders.get(path.slice(0, Math.max(cut, 0)));
    const item = { name: path.slice(cut + 1), parent };
    if (type === "tree") folders.set(path, Object.assign(item, { folder: [] }));
    else Object.assign(item, { project, path, size });
    if (project.page && /^(?:docs\/|src\/ui\/)?index\.html$/.test(path)) item.page = project.page;
    parent.folder.push(item);
  }
  for (const { folder } of folders.values()) {
    folder.sort((a, b) => isFolder(b) - isFolder(a) || a.name.localeCompare(b.name, "en", { numeric: true }));
  }
}

const DESKTOP_PATH = `C:\\Documents and Settings\\${ACCOUNT.name}\\Desktop`;

/** Where an item is, as the address bar writes it. */
function pathOf(item) {
  if (item.system) return item.name;
  return `${item.parent === HOME ? DESKTOP_PATH : pathOf(item.parent)}\\${item.name}`;
}

/** Return a promise for the item at a path, or for nothing. Windows does not mind capitals. */
async function find(path) {
  const same = (one, other) => one.toLowerCase() === other.toLowerCase();
  const system = [HOME, BIN].find(({ name }) => same(name, path));
  if (system || !same(path.slice(0, DESKTOP_PATH.length), DESKTOP_PATH)) return system;
  let item = HOME;
  for (const part of path.slice(DESKTOP_PATH.length).split("\\").filter(Boolean)) {
    item = isFolder(item) && (await itemsOf(item)).find(({ name }) => same(name, part));
    if (!item) return null;
  }
  return item;
}

// ---------------------------------------------------------------- kinds of files

/** What Windows calls a kind of file, and its picture. All other files are plain text. */
const KINDS = {
  html: ["HTML Document", "html"],
  md: ["MD File", "html"],
  txt: ["Text Document", "text"],
  css: ["Cascading Style Sheet Document", "style"],
  js: ["JScript Script File", "script"],
  png: ["PNG Image", "image"],
  gif: ["GIF Image", "image"],
  jpg: ["JPEG Image", "image"],
  svg: ["SVG File", "image"],
};

const NO_TEXT = /^(?:woff2?|[to]tf|ico|zip|gz|7z|pdf|exe|dll|jar|apk|mp[34]|wav|ogg|webm|db)$/;

const endingOf = ({ name }) => /\.([^.]+)$/.exec(name)?.[1].toLowerCase() ?? "";

function kindOf(item) {
  if (item.system) return ["System Folder"];
  if (isFolder(item)) return ["File Folder", "folder"];
  if (item.page) return KINDS.html;
  const ending = endingOf(item);
  return KINDS[ending] ?? [ending ? `${ending.toUpperCase()} File` : "File", NO_TEXT.test(ending) ? "unknown" : "text"];
}

/** The picture of an item, in 16, 32 or 48 pixels. */
const picture = (item, size) => `img/icons/${item.icon ?? kindOf(item)[1]}-${size}.png`;

/** What a folder window says below the name of a file. */
const captionOf = (item) => [kindOf(item)[0], ...(item.path ? [`${Math.ceil(item.size / 1024).toLocaleString("en-US")} KB`] : [])].join("\n");

/** The size of a file, with three digits. */
function sizeOf({ size }) {
  if (size < 1024) return `${size} bytes`;
  const large = size / 1024 >= 1000;
  return `${(size / 1024 ** (large ? 2 : 1)).toPrecision(3)} ${large ? "MB" : "KB"}`;
}
