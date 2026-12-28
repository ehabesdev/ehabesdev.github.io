# Doom

The shareware version from 1993 with the episode "Knee-Deep in the Dead". It is loaded when the game is started from the Start menu.

| File | What it is | Licence |
| --- | --- | --- |
| `doom.js`, `doom.wasm` | [doom-sokol](https://github.com/floooh/doom-sokol), the source code of Doom made to run in a browser by Andre Weissflog. An unchanged copy from [its page](https://floooh.github.io/doom-sokol/), built on 2 July 2026 from [this version](https://github.com/floooh/doom-sokol/tree/128dbd7397cb72e124c40cd8ae58e3a387c58932). | [GPL 2.0](LICENSE) |
| `source.zip` | The source code of that version, without its two data files. | [GPL 2.0](LICENSE) |
| `doom1.wad.wasm` | `DOOM1.WAD` of version 1.9, unchanged. SHA-1: `5b2e249b9c5133ec987b3ea77596381dc0d6bc1d`. | © 1993 id Software. "The DOOM shareware wad is freely distributable." (John Carmack, [23 October 1999](https://launchpad.net/ubuntu/precise/+source/doom-wad-shareware/+copyright)) |
| `music.sf2.wasm` | The instruments for the music, a part of [TimGM6mb.sf2](https://github.com/arbruijn/TimGM6mb) by Tim Brechbill. Changed by ehabesdev in December 2026: only the instruments and samples that this music needs are left. | [GPL 2.0](LICENSE) |
| `page.html`, `page.js` | The page for the program, and what connects it with the simulator. | [GPL 2.0](LICENSE) |
| `game.js`, `game.css` | The window. | |

Saving a game is not finished in this version of the program. So `page.js` takes "Load Game" and "Save Game" out of its menu when it is loaded.

`doom1.wad.wasm` and `music.sf2.wasm` are not programs. They have this ending because web servers compress files that have it.

The program contains [TinySoundFont](https://github.com/schellingb/TinySoundFont) (MIT License, © 2017, 2018 Bernhard Schelling, based on SFZero, © 2012 Steve Folta) and [mus.h](https://github.com/mattiasgustavsson/doom-crt/blob/master/libs_win32/mus.h) (MIT License, © 2021 Mattias Gustavsson). Their licences are in `source.zip`. It also contains the [Sokol headers](https://github.com/floooh/sokol) (zlib License, © 2018 Andre Weissflog).
