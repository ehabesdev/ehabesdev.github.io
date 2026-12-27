// Save a copy of what the simulator reads from GitHub, for visitors whom GitHub answers no more: the
// list of the files in each project, its README, and the files that this links to.
// Run it after a project has changed: node tools/save-files.mjs
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const content = await readFile(new URL("js/content.js", root), "utf8");
const { OWNER, DESKTOP } = new Function(`${content}; return { OWNER, DESKTOP };`)();
const saved = [];

async function ask(question, kind = "") {
  const headers = { Accept: `application/vnd.github${kind}+json`, "User-Agent": "save-files" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const answer = await fetch(`https://api.github.com/repos/${OWNER}/${question}`, { headers });
  if (!answer.ok) throw new Error(`GitHub answered ${answer.status} for ${question}`);
  return answer.text();
}

for (const { repo } of DESKTOP.flatMap((item) => item.folder ?? [item]).filter((item) => item.repo)) {
  const { tree } = JSON.parse(await ask(`${repo}/git/trees/HEAD?recursive=1`));
  const paths = tree.map(({ path }) => path);
  saved.push([`${repo}/tree.json`, JSON.stringify({ tree: tree.map(({ path, type, size }) => ({ path, type, size })) })]);

  const pages = ["README.md"];
  for (const page of pages) {
    const html = await ask(`${repo}/contents/${page.split("/").map(encodeURIComponent).join("/")}`, ".html");
    saved.push([`${repo}/${page}.html`, html]);
    for (const [, link] of html.matchAll(/<a\b[^>]*? href="([^"#?]+)/g)) {
      const { host, pathname } = new URL(link, `http://here/${page}`);
      const next = decodeURIComponent(pathname.slice(1));
      if (host === "here" && paths.includes(next) && !pages.includes(next) && !/\.(?:png|gif|jpe?g|svg|webp)$/i.test(next)) pages.push(next);
    }
  }
}

await rm(new URL("saved/", root), { recursive: true, force: true }); // only after all could be read
for (const [name, text] of saved) {
  const file = fileURLToPath(new URL(`saved/${name}`, root));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, text);
}
console.log(`${saved.length} files saved`);
