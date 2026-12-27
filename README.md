# ehabesdev.github.io

My projects, on a Windows XP desktop that runs in the browser: **[ehabesdev.github.io](https://ehabesdev.github.io/)**

It starts like Windows XP and asks you to log on. The projects are folders on the desktop. They hold the real files of the repositories, which are read from GitHub at that moment. A README opens in Internet Explorer, code opens in Notepad, and live demos run inside the browser window.

## How it is made

Plain HTML, CSS and JavaScript, without a framework and without a build step.

| Path | What it is |
| --- | --- |
| `js/content.js` | What is on the desktop, and the links in the Start menu. A new project needs one line here. |
| `js/files.js` | Reads folders and files from GitHub. |
| `js/session.js` | Start, logon, log off and shutdown. |
| `js/windows.js`, `js/shell.js` | Windows, desktop, taskbar and Start menu. |
| `js/explorer.js`, `js/browser.js`, `js/notepad.js` | The programs. |
| `saved/` | Copies of the file lists and READMEs. They are used when GitHub does not answer, because it allows a visitor only 60 requests an hour. |

To try it on your own computer, serve the folder and open `http://localhost:8080`:

```
python -m http.server 8080
```

After a project has changed, renew the copies:

```
node tools/save-files.mjs
```

## Note

This is a fan project. It is not affiliated with or endorsed by Microsoft. Windows, Windows XP and Internet Explorer are trademarks of Microsoft, and the wallpaper, icons and sounds of Windows XP belong to Microsoft.
