"use strict";
// What is on this computer. Everything that belongs to the owner and not to Windows is here.

const OWNER = "ehabesdev"; // the GitHub account whose projects are shown

const ACCOUNT = { name: "ehabesdev", picture: "img/user.png" };

// An item is a project, a web page, or a folder with more items. A project has the name of its
// repository, and maybe the page that its index.html shows.
const DESKTOP = [
  { name: "TrueRepo", repo: "truerepo" },
  { name: "Overglaze", repo: "overglaze", page: "https://ehabesdev.github.io/overglaze/" },
  { name: "Wayclear", repo: "wayclear", page: "https://ehabesdev.github.io/wayclear/" },
  { name: "Will It Tile", repo: "will-it-tile", page: "https://ehabesdev.github.io/will-it-tile/" },
  { name: "Tabledit", repo: "tabledit", page: "https://ehabesdev.github.io/tabledit/" },
  { name: "Convoteka", page: "https://ehabesdev.github.io/convoteka/" },
  { name: "ContextDock", page: "https://ehabesdev.github.io/contextdock/" },
  {
    name: "C Projects",
    folder: [
      { name: "get_next_line", repo: "get_next_line" },
      { name: "libft", repo: "libft" },
      { name: "minitalk", repo: "minitalk" },
      { name: "philosophers", repo: "philosophers" },
      { name: "printf", repo: "printf" },
      { name: "push_swap", repo: "push_swap" },
      { name: "so_long", repo: "so_long" },
    ],
  },
];

// The games in the Start menu. Each one has a folder in games/ with the name of its icon.
const GAMES = [
  { name: "3D Pinball", icon: "pinball" },
  { name: "Minesweeper", icon: "minesweeper" },
  { name: "Solitaire", icon: "solitaire" },
  { name: "Super Jumper", icon: "jumper" },
  { name: "Blocks", icon: "blocks" },
  { name: "Doom", icon: "doom" },
];

// The links in the Start menu. Their pictures are in img/icons.
const LINKS = [
  { name: "GitHub", about: "ehabesdev", address: "https://github.com/ehabesdev", icon: "github" },
  { name: "X", about: "@emir_hbs_46", address: "https://x.com/emir_hbs_46", icon: "x" },
  { name: "Instagram", about: "@emrhn.hbs", address: "https://www.instagram.com/emrhn.hbs/", icon: "instagram" },
  { name: "E-mail", about: "habes.emirhanifi@gmail.com", address: "mailto:habes.emirhanifi@gmail.com", icon: "mail" },
];
