# ehabesdev.github.io

My projects, on a Windows XP desktop that runs in the browser: **[ehabesdev.github.io](https://ehabesdev.github.io/)**

It starts like Windows XP and asks you to log on. The projects are folders on the desktop. They hold the real files of the repositories, which are read from GitHub at that moment. A README opens in Internet Explorer, code opens in Notepad, and live demos run inside the browser window. The Start menu has some games.

## How it is made

Plain HTML, CSS and JavaScript, without a framework and without a build step. Only Doom is a compiled program.

| Path | What it is |
| --- | --- |
| `js/content.js` | What is on the desktop, and the links in the Start menu. A new project needs one line here. |
| `js/files.js` | Reads folders and files from GitHub. |
| `js/session.js` | Start, logon, log off and shutdown. |
| `js/windows.js`, `js/shell.js` | Windows, desktop, taskbar and Start menu. |
| `js/explorer.js`, `js/browser.js`, `js/notepad.js` | The programs. |
| `js/games.js`, `games/` | The games. Each one has its own folder and is loaded when it is started. |
| `saved/` | Copies of the file lists and READMEs. They are used when GitHub does not answer, because it allows a visitor only 60 requests an hour. |

To try it on your own computer, serve the folder and open `http://localhost:8080`:

```
python -m http.server 8080
```

After a project has changed, renew the copies:

```
node tools/save-files.mjs
```

## The games

| Game | Where it comes from |
| --- | --- |
| 3D Pinball | Runs on [pinball.alula.me](https://pinball.alula.me/), a [browser version](https://github.com/alula/SpaceCadetPinball) by alula of [SpaceCadetPinball](https://github.com/k4zmu2a/SpaceCadetPinball) by k4zmu2a. |
| Minesweeper | From [winXP](https://github.com/ShizukuIchi/winXP) by Shizuku Yang, [MIT License](games/minesweeper/LICENSE). |
| Solitaire | A changed copy of [solitaire](https://github.com/0xe1f/solitaire) by Akop Karapetyan, [Apache License 2.0](games/solitaire/LICENSE). |
| Super Jumper, Blocks | Made for this page, with their own graphics, levels and music. |
| Doom | The episode that id Software gave away in 1993. It runs with [doom-sokol](https://github.com/floooh/doom-sokol) by Andre Weissflog, [GPL 2.0](games/doom/LICENSE). [More about its files](games/doom/README.md). |

## Note

This is a fan project. It is not affiliated with or endorsed by Microsoft. Windows, Windows XP and Internet Explorer are trademarks of Microsoft, and the wallpaper, icons, sounds and games of Windows XP belong to Microsoft. So do the pictures of Minesweeper and of the cards in Solitaire. The licences in the table are for the programs. Doom is a trademark of id Software.
