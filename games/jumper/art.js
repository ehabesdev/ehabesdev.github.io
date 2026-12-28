// All pictures of the game, drawn with letters. A letter is a colour, a dot is nothing.
//
// Pictures of the same size stand side by side in a sheet, with their names above it.

export const COLOURS = {
  k: "#2b1d3a", // the outlines
  w: "#fff8e7",
  s: "#ffcf9f", // skin
  o: "#f58634",
  b: "#3a78d8",
  r: "#dd3f4a",
  y: "#ffd34d",
  g: "#7ac74f",
  G: "#2f8052",
  c: "#a8e6ea",
  l: "#eab36a", // light wood and copper
  n: "#c07a42",
  N: "#7c4630",
  p: "#c07ad8",
  P: "#6b3f98",
  a: "#c3c9dc",
  A: "#747a9a",
};

// The hero is put together from a head and a body, and a tall hero also has legs of his own.
export const HERO = [
  "head", `
.........kk.....
....kkkkkbkkk...
..kkbbbbbbbbbkk.
.kbbbbbbbbbbbbbk
.kbbbbbbbbbbbbbk
..kkkkkkkkkkkkk.
..kkkssssssssk..
..kksssskssksk..
...kssskkskksk..
...kssssssssk...
`,
  "small-stand small-walk1 small-walk2 small-walk3 small-jump small-skid small-climb small-fall small-give", `
..kkkooooook.... ..kkkooooook.... ..kkkooooook.... ..kkkooooook.... ..kkkoooookksk.. ..kkkooooookk... ..kkkoooookksk.. .kskooooookksk.. ..kkkooooook....
.kbbkoooooook... .kbbkooooooosk.. .kbbkooooosk.... .kbbkosooooook.. .kbbkoooooooook. .kbbkooooooosk.. .kbbkooooooook.. .ksoooooooooosk. .kbbkooooooooosk
.kbbkosoooosk... .kbbkoooooookk.. .kbbkooooooook.. .kbbkoooooooosk. .kbbkooooookkk.. .kbbkoooooookk.. .kbbkosoookkk... ..kkooooooookk.. .kbbkoooooookkk.
..kkkbbbbbbk.... ..kkkbbbbbbbk... ..kkkkbbbbk..... ..kkkbbbbbbkk... ..kkkbbbbbbbbk.. ..kkkbbbbbbbbk.. ..kkkbbbbbbk.... ...kbbbbbbbbk... ..kkkbbbbbbk....
...kbbkkkbbk.... .kkkbbk..kbbkkk. ....kkbbbk...... ..kkbbkkkbbk.... .kkbbkkkkkbbkk.. .kkbbkk..kkbbkk. ...kbbkkkkk..... ...kbbkkkkbbk... ...kbbkkkbbk....
...kkkkk.kkkkk.. .kkkk.....kkkk.. .....kkkkk...... ..kkkk..kkkkk... .kkkk....kkkk... .kkkk......kkkk. ...kkkkk........ ..kkkkk..kkkkk.. ...kkkkk.kkkkk..
`,
  "body-rest body-back body-front body-up body-reach", `
...kkkooooookk.. ...kkkooooookk.. ...kkkooooookk.. ...kkkooooooksk. ...kkkooooookk..
..kkoooooooook.. ..kkoooooooook.. ..kkoooooooook.. ..kkooooooookosk ..kkoooooooook..
.kbkoooooooook.. .kbkoooooooookk. .kbkoooooooook.. .kbkooooooooooko .kbkoooooooookkk
kbbkoooooooook.. kbbkoooooooooook kbbkoooooooook.. kbbkoooooooookk. kbbkooooooooooos
kbbkokoooookok.. kbbkooooookkooos kbbkoookooooook. kbbkooooooook... kbbkooooookkkoos
kbbkokoooookok.. kbbkookooook.kk. kbbkooookkooook. kbbkokooooook... kbbkokoooook.kkk
kbbkokoooookok.. kbbkooskoook.... kbbkoooook.koosk kbbkokooooook... kbbkokoooook....
.kkkskoooooksk.. .kkkkssoooook... .kkkoooook..ksk. .kkkskoooook.... .kkkskooooook...
...kkoooooookk.. ...koooooooook.. ...koooooook.k.. ...kkoooooook... ...kkooooooook..
...kbbbbbbbbk... ...kbbbbbbbbk... ...kbbbbbbbbk... ...kbbbbbbbbk... ...kbbbbbbbbk...
`,
  "legs-stand legs-walk1 legs-walk2 legs-walk3 legs-jump legs-skid", `
...kbbbbbbbbk... ..kkbbbbbbbbk... ...kbbbbbbbk.... ...kbbbbbbbkk... ...kbbbbbbbbkk.. ...kbbbbbbbbk...
...kbbbkkbbbk... .kbbbbkkbbbbkk.. ...kkbbbbbk..... ...kbbbkkbbbbk.. ..kbbbkkkkbbbbk. ..kbbbbkkbbbbk..
...kbbbk.kbbk... kkbbbk..kkbbbkk. ....kbbbbkk..... ..kkbbk..kkbbbk. .kkbbk....kbbbk. .kkbbbk...kbbbkk
...kbbbk.kbbk... kbbkk.....kkbbbk ....kkbbbkk..... ..kbbkk...kbbkk. .kbbkk....kkkkk. kkbbkk.....kkbbk
..kkkkkk.kkkkk.. kkkk.......kkkkk .....kkkkkk..... .kkkkk...kkkkk.. .kkkk.....kkkk.. kkkkk.......kkkk
..kkkkkk.kkkkkk. .kk.........kkk. .....kkkkkkk.... .kkkkk...kkkkkk. ................ kkkk........kkkk
`,
  "tall-duck", `
.kkkoooooooookk.
kbbkoooooooooook
kbbkooskooooskok
.kkkbbbbbbbbbkk.
.kbbbkkkkkbbbbk.
.kkkkkk..kkkkkkk
`,
];

/** The parts of the poses of a tall hero. */
export const TALL_POSES = {
  "tall-stand": ["body-rest", "legs-stand"],
  "tall-walk1": ["body-back", "legs-walk1"],
  "tall-walk2": ["body-rest", "legs-walk2"],
  "tall-walk3": ["body-front", "legs-walk3"],
  "tall-jump": ["body-up", "legs-jump"],
  "tall-skid": ["body-back", "legs-skid"],
  "tall-climb": ["body-up", "legs-walk2"],
  "tall-throw": ["body-reach", "legs-walk3"],
  "tall-give": ["body-reach", "legs-stand"],
};

export const ENEMIES = [
  "bug-0 bug-1 bug-flat", `
................ ................ ................
...kk......kk... ................ ................
.....k....k..... ...kk......kk... ................
.....kkkkkk..... .....kkkkkk..... ................
...kkrrkkrrkk... ...kkrrkkrrkk... ................
..krwrrkkrrrrk.. ..krwrrkkrrrrk.. ................
.krwrrrkkrrkkrk. .krwrrrkkrrkkrk. ................
.krrrrrkkrrkkrk. .krrrrrkkrrkkrk. ................
krrkkrrkkrrrrrrk krrkkrrkkrrrrrrk ................
krrkkrrkkrrrrrrk krrkkrrkkrrrrrrk ................
krrrrrkkkkrrrrrk krrrrrkkkkrrrrrk ................
.kkkkkkkkkkkkkk. .kkkkkkkkkkkkkk. ....kkkkkkkk....
.kkkwwkkkkwwkkk. .kkkwwkkkkwwkkk. ..kkrrkkkkrrkk..
..kkwkkkkkkwkk.. ..kkwkkkkkkwkk.. .krrrrrkkrrrrrk.
...kkkkkkkkkk... ...kkkkkkkkkk... kkkwkkkkkkkkwkkk
.kkk...kk...kkk. ..kkk.kkkk.kkk.. .kkkkkkkkkkkkkk.
`,
  "snail-0 snail-1 shell-0 shell-1 shell-2 shell-3 shell-out", `
................ ................ ................ ................ ................ ................ ................
.kk..kk......... ................ ................ ................ ................ ................ ................
kwwkkwwk........ .kk..kk......... ................ ................ ................ ................ ................
kwkkkwkk.kkkk... kwwkkwwk.kkkk... .....kkkkkk..... .....kkkkkk..... .....kkkkkk..... .....kkkkkk..... .....kkkkkk.....
.kk..kkkppppkk.. kwkkkwkkppppkk.. ...kkppppppkk... ...kkppppppkk... ...kkppppppkk... ...kkppppppkk... ...kkppppppkk...
.kyk.kkpwppppkk. .kk.kkkpwppppkk. ..kppwppppppk... ..kppwppppppk... ..kppwppppppk... ..kppwppppppk... ..kppwppppppk...
.kyykkpppkkkppk. .kykkkpppkkkppk. .kppppkkkkpppk.. .kpppppkkpppppk. .kpppkpppppppk.. .kppppppppkppk.. .kppppkkkkpppk..
.kyyykppkpppkpk. .kyykkppkpppkpk. .kpppkppppkppk.. .kppppkppkppppk. .kppkpppkkpppk.. .kpppkkpppkppk.. .kpppkppppkppk..
..kyykppkpkpkpk. .kyyykppkpkpkpk. .kppkppkkpkppk.. .kpppkppppkpppk. .kppkppkppkppk.. .kppkppkppkppk.. .kppkppkkpkppk..
..kyykppkkppkpk. ..kyykppkkppkpk. .kppkpkpppkppk.. .kpppkpkkpkpppk. .kppkppkppkppk.. .kppkppkppkppk.. .kppkpkpppkppk..
..kyykpppppkppk. ..kyykpppppkppk. .kpppkkkkkpppk.. .kppppkkkkppppk. .kpppkkpppkppk.. .kppkpppkkpppk.. .kpppkkkkkpppk..
..kyyykkkkkppkk. ..kyyykkkkkppkk. ..kppppppppppk.. ..kppppppppppk.. ..kppppppppppk.. ..kppppppppppk.. kkkppppppppppkkk
...kyyyyyykkkyyk ..kyyyyyyykkkyyk ...kkppppppkk... ...kkppppppkk... ...kkppppppkk... ...kkppppppkk... kyykkppppppkkyyk
...kyyyyyyyyyyyk ..kyyyyyyyyyyyyk ..kwwkkkkkkwwk.. ..kwwkkkkkkwwk.. ..kwwkkkkkkwwk.. ..kwwkkkkkkwwk.. kywkkkkkkkkkkwyk
....kkkkkkkkkkk. ...kkkkkkkkkkkk. ..kkwwwwwwwwkk.. ..kkwwwwwwwwkk.. ..kkwwwwwwwwkk.. ..kkwwwwwwwwkk.. .kkkwwwwwwwwkkk.
................ ................ ....kkkkkkkk.... ....kkkkkkkk.... ....kkkkkkkk.... ....kkkkkkkk.... ....kkkkkkkk....
`,
  "moth-0 moth-1", `
.kkk........kkk. ................
kpppkk....kkpppk ................
kpyppk.kk.kppypk ................
kppppkkkkkkppppk .....k....k.....
.kppppkkkkppppk. ......k..k......
.kkpppkwkkpppkk. .kkkk.kkkk.kkkk.
...kkkkkkkkkk... kpppppkkkkpppppk
..kppkkllkkppk.. kppyppkwkkppyppk
..kpppkkkkpppk.. kpppppkkkkpppppk
...kpkkllkkpk... .kppkkkllkkkppk.
....k.kkkk.k.... ..kk.kkkkkk.kk..
......kllk...... ......kllk......
.......kk....... .......kk.......
`,
  "tack-0 tack-1", `
.......kk....... ................
......kwak...... .......kk.......
......kwak...... ......kwak......
......kwak...... ......kwak......
.....kwwaak..... ......kwak......
.kkkkkwwaakkkkk. .....kwwaak.....
kyyyyyyyyyyyyyyk .kkkkkwwaakkkkk.
kywwyyyyyyyyyook kyyyyyyyyyyyyyyk
.kkkkkkkkkkkkkk. kywwyyyyyyyyyook
...kyyyyyyyook.. .kkkkkkkkkkkkkk.
...kwkyyywkyok.. ...kyyyyyyyook..
...kwkyyywkyok.. ...kwkyyywkyok..
....kyyyyyyok... ...kwkyyywkyok..
....kkkkkkkk.... ....kkkkkkkk....
...kkk....kkk... .....kkkkkk.....
`,
  "thistle", `
.....p..p..p....
..p.kpkkpkkpk.p.
...kppppppppppk.
.pkpwppppppppppk
..kppppwppppwppk
.pkppppppppppppk
...kpppppppppkk.
..kkGkgkGgkgGkk.
.kGgGgGgGgGgGGk.
.kgGgGgGgGgGgGk.
..kgkkgggGkkGk..
..kgkkgggGkkGk..
..kGggggGgGGGk..
...kkGGGGGGkk...
.....kkggkk.....
......kgGk......
.kkk..kgGk..kkk.
kggGk.kgGk.kgGGk
.kgGGkkgGkkgGGk.
..kkGGGgGGGGkk..
....kkkgGkkk....
......kgGk......
......kgGk......
......kgGk......
......kgGk......
......kgGk......
`,
  "ember", `
.....kk.....
....kyyk....
....kyyk....
...kyyyk.k..
..kkyyokkyk.
.kykyooookyk
.kyyyoooooyk
.kyyooooookk
kyyoowwoooyk
kyooowwwooyk
kyoowwwwooyk
.kyoowwooyk.
..kkyyyykk..
....kkkk....
`,
  "error-0 error-1", `
...kkkkkk... ............
..krrrrrrk.. ....kkkk....
.krrrrrrrrk. ..kkrrrrkk..
krrwwrrwwrrk ..krrrrrrk..
krrrwwwwrrrk .krwwrrwwrk.
krrrrwwrrrrk .krrwwwwrrk.
krrrrwwrrrrk .krrwwwwrrk.
krrrwwwwrrrk .krwwrrwwrk.
krrwwrrwwrrk ..krrrrrrk..
.krrrrrrrrk. ..kkrrrrkk..
..krrrrrrk.. ....kkkk....
...kkkkkk... ............
`,
];

/** Only the left half of these is drawn here. The right half is its mirror image. */
export const HALVES = [
  "bigbug-0 bigbug-1", `
................ .........kkkkkkk
.........kkkkkkk ......kkkppppppk
......kkkppppppk ....kkpppppppppk
....kkpppppppppk ...kpppwwppppppk
...kpppwwppppppk ..kpppwwpppppppk
..kpppwwpppppppk ..kppwwppppkkppk
..kppwwppppkkppk .kpppwpppkPPPkpk
.kpppwpppkPPPkpk .kpppppppkPPPkpk
.kpppppppkPPPkpk .kpppppppkPPPkpk
.kpppppppkPPPkpk kkpppppppppkkppk
kkpppppppppkkppk kpppkkkppppppppk
kpppkkkppppppppk kppkPPPkpppppppk
kppkPPPkpppppppk kppkPPPkppppkkkk
kppkPPPkppppkkkk kpppkkkpppkkkkkk
kpppkkkpppkkkkkk kppppppppkkkkkkk
kppppppppkkkkkkk kkpppppkkkkkkkkk
kkpppppkkkkkkkkk .kkkkkkkrrkkkkkk
.kkkkkkkrrkkkkkk kyykkkkkwwrrkkkk
kyykkkkkwwrrkkkk kyyykkkkwwwwrkkk
kyyykkkkwwwwrkkk kyyyykkkwwkwwkkk
kyyyykkkwwkwwkkk .kyyyykkwwkwwkkk
.kyyyykkwwkwwkkk .kkyyyyykwwwkkkk
.kkyyyyykwwwkkkk ..kkyyyyyykkkkkk
..kkyyyyyykkkkkk ....kkyyyykkkkkk
....kkyyyykkkkkk ......kkkkkkwkwk
......kkkkkkwkwk ...kkkkk..kkkkkk
..kkk.kkk.kkkkkk .kkknkknk.kkkkkk
..knk.knk..kkkkk kknkkkknk....kkk
.kknk.knkk...... knnk...knkk.....
.kkkk.kkkk...... kkkk...kkkk.....
`,
  "bigbug-flat", `
.........kkkkkkkkk
....kkkkkppppppppk
..kkpppppPPppppppk
.kpppPPppppppPPppk
kkkkkkkkkkkkkkkkkk
yykkkwkwkkkkkkkkkk
.yykkkwkkkkkkkkkkk
..ykkwkwkkkkkkkkkk
...kkkkkkkkkkkkkkk
`,
  "giant-stamp", `
................kkkkkk
................kaaaaA
................kaaaaA
..............kkkkkkkk
............kklllllnnn
...........kllwwlnnnnn
..........klwwllnnnnnn
..........klwllnnnnnnn
..........kllllnnnnnnn
..........klllnnnnnnnN
...........klnnnnnnnNN
............kknnnnnNNN
.............kknnnNNNN
..............knnnNNNN
..............knnnNNNN
.............kknnnNNNN
............klnnnnNNNN
..........kklnnnnnNNNN
.....kkkkkkkkkkkkkkkkk
...kkaaaaaaaaaaaaaaaaa
..kaawwwaaaaaaaaaaaaaa
.kaawaaaaaaaaaaaaaaaaa
.kaaaaaaaaaaaaaaaaaaaa
.kAAAAAAAAAAAAAAAAAAAA
.kAAAAAAAAAAAAAAAAAAAA
.kkkkkkkkkkkkkkkkkkkkk
kkrrrrrrrrrrrrrrrrrrrr
krrwwrrrrrrrrrrrrrrrrr
krrrrrrrrrrrrrrrrrrrrr
kkkkkkkkkkkkkkkkkkkkkk
`,
  "parcel-0 parcel-1 parcel-2", `
.kkkkkkk .kkkkkkk .kkkkkkk
kyyyykrr kyyyykrw kyyyykrr
kywwykrr kywwykrr kywwykrw
kywyykrr kywyykrr kywyykrr
kyyykkrr kyyykkrr kyyykkrr
kkkkrrrk kkkkrrrk kkkkrrrk
krrrrrkr krrrrrkr krrrrrkr
krrwrkkr krrwrkkr krrwrkkr
krrrkkrr krrrkkrr krrrkkrr
kkkkkrrr kkkkkrrr kkkkkrrr
kyyyykrr kyyyykrr kyyyykrr
kyyyykrr kyyyykrr kyyyykrr
kyyyykrr kyyyykrr kyyyykrr
kyyyykrr kyyyykrr kyyyykrr
kooookrr kooookrr kooookrr
.kkkkkkk .kkkkkkk .kkkkkkk
`,
  "crate", `
kkkkkkkk
klllllll
klnnnnnn
klnkkkkk
klnkllNN
klnkNllN
klnkNNll
klnkNNNl
klnkNNNl
klnkNNll
klnkNllN
klnkllNN
klnkkkkk
klnnnnnn
kNNNNNNN
kkkkkkkk
`,
  "bush", `
.........kkkk...
.......kkggggkkk
......kggwggkggg
...kkkkgwggggggg
..kgggkkgggggggg
.kgwgggkgggkgggg
.kgggggggggggggg
kggggkgggggGgggg
kgGggggggGGGgggG
kGGGggggGGGGgGGG
kGGGGGGGGGGGGGGG
.kkkkkkkkkkkkkkk
`,
];

export const ITEMS = [
  "stamp-0 stamp-1 stamp-2 stamp-3", `
.kk.kk.kk.kk. ..kkk.k.kkk.. .....kkk..... ..kkk.k.kkk..
kwwkwwkwwkwwk ..kwwkwkwwk.. .....kwk..... ..kwwkwkwwk..
kwwwwwwwwwwwk ..kwwwwwwwk.. .....kwk..... ..kwwwwwwwk..
.kwrrwwwrrwk. ...krrwrrk... .....kwk..... ...kaaaaak...
kwrrrrwrrrrwk ..kwrrrrrwk.. .....kwk..... ..kwaaaaawk..
kwrrrrrrrrrwk ..kwrrrrrwk.. .....kwk..... ..kwaaaaawk..
.kwrrrrrrrwk. ...kwrrrwk... .....kwk..... ...kaaaaak...
kwwwrrrrrwwwk ..kwwrrrwwk.. .....kwk..... ..kwaaaaawk..
kwwwwrrrwwwwk ..kwwwrwwwk.. .....kwk..... ..kwaaaaawk..
.kwwwwrwwwwk. ...kwwrwwk... .....kwk..... ...kaaaaak...
kwwwwwwwwwwwk ..kwwwwwwwk.. .....kwk..... ..kwwwwwwwk..
kwwkwwkwwkwwk ..kwwkwkwwk.. .....kwk..... ..kwwkwkwwk..
.kk.kk.kk.kk. ..kkk.k.kkk.. .....kkk..... ..kkk.k.kkk..
`,
  "apple", `
.......kk.....
......kNkkkk..
...kkkkkkgggk.
..krrrkkrkkk..
.krwwrrrrrrrk.
.krwrrrrrrrrk.
krrwrrrrrrrrrk
krrrrrrrrrrrrk
krrrrrrrrrrrrk
.krrrrrrrrrrk.
.krrrrrrrrrrk.
..krrrrrrrrk..
...krrkkrrk...
....kk..kk....
`,
  "envelope", `
kkkkkkkkkkkkkkkk
krrwwbbwwrrwwbbk
kwkwwwwwwwwwwkwk
kwwkwwwwwwwwkwwk
kwwwkwwwwwwkwwwk
kwwwwkkwwkkwwwwk
kwwwwwwkkwwwwwwk
kwwwwwwwwwwwwwwk
kwwwwwwwwwwwwwwk
kbbwwrrwwbbwwrrk
kkkkkkkkkkkkkkkk
`,
  "beret", `
.........kk.....
....kkkkkbkkk...
..kkbbbbbbbbbkk.
.kbbwwbbbbbbbbbk
.kbwbbbbbbbbbbbk
.kbbbbbbbbbbbbbk
..kkkkkkkkkkkkk.
...kyyyyyyyyyk..
....kkkkkkkkk...
`,
  "espresso-0 espresso-1", `
...w...w...... ....w...w.....
..w...w....... ...w...w......
...w...w...... ..w...w.......
.............. ...w...w......
kkkkkkkkkkk... kkkkkkkkkkk...
kwwwwwwwwwkkk. kwwwwwwwwwkkk.
kwNNNNNNNwk.kk kwNNNNNNNwk.kk
kwwwwwwwwwk..k kwwwwwwwwwk..k
kwwwwwwwwwk.kk kwwwwwwwwwk.kk
kwwwwwwwwwkkk. kwwwwwwwwwkkk.
.kwwwwwwwk.... .kwwwwwwwk....
..kkkkkkk..... ..kkkkkkk.....
kaaaaaaaaaak.. kaaaaaaaaaak..
.kkkkkkkkkk... .kkkkkkkkkk...
`,
  "plane", `
............kk
.........kkkwk
......kkkwwwk.
...kkkwwwwwwk.
kkkwwwkkkkkk..
.kkkkkkkaaak..
........kkk...
`,
  "puff-0 puff-1 puff-2", `
............ ...kkk...... ..k......k..
............ ..kwwwkkkk.. .kwk....kwk.
....kkkk.... .kwwwwwwwwk. ..k......k..
...kwwwwk... .kwwwwwwwwk. ............
..kwwwwwwk.. kwwwwwwwwwwk ............
..kwwwwwwk.. kwwwwwwwwwwk .....kk.....
..kwwwwwwk.. .kwwwwwwwwk. .....kk.....
..kwwwwwwk.. .kwwwwwwwwk. ............
...kwwwwk... kwwwwwwwwwwk ............
....kkkk.... .kwwwkkwwwk. ..k......k..
............ ..kkk..kkk.. .kwk....kwk.
............ ............ ..k......k..
`,
  "mark-hero mark-stamp mark-clock", `
.....kk.... .kkkkkkk. ..kkkkk..
..kkkbbkk.. kwwwwwwwk .kwwwwwk.
.kbbbbbbbk. kwrrwrrwk kwwwkwwwk
kbbbbbbbbbk kwrrrrrwk kwwwkwwwk
.kkkkkkkkk. kwwrrrwwk kwwwkkkwk
.kksskskk.. kwwwrwwwk kwwwwwwwk
..ksssssk.. kwwwwwwwk .kwwwwwk.
...kkkkk... .kkkkkkk. ..kkkkk..
`,
  "splinter", `
kkkkk...
klllkk..
klnnnkk.
knnnnnk.
kknnNNkk
.kknNNNk
..kkkkkk
........
`,
];

export const FIXTURES = [
  "mailbox-0 mailbox-1", `
................ ............kk..
................ ............kyk.
...kkkkkkkk..... ...kkkkkkkk.kyyk
..krrrrrrrrk.... ..krrrrrrrrkkyk.
.krwwrrrrrrrk... .krwwrrrrrrrkk..
.krwrrrrrrrrk... .krwrrrrrrrrkk..
.krrrrrrrrrrk... .krrrrrrrrrrkk..
.krrkkkkkkrrkkkk .krrkkkkkkrrkk..
.krrrrrrrrrrkyyk .krrrrrrrrrrkk..
.krrrrrrrrrrkyk. .krrrrrrrrrrk...
.krrwwwwwwrrkk.. .krrwwwwwwrrk...
.krrwrrrrwrrk... .krrwrrrrwrrk...
.krrwwwwwwrrk... .krrwwwwwwrrk...
.kkkkkkkkkkkk... .kkkkkkkkkkkk...
....klnnNk...... ....klnnNk......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
.....knNk....... .....knNk.......
....kknNkk...... ....kknNkk......
...kGGGGGGk..... ...kGGGGGGk.....
...kkkkkkkk..... ...kkkkkkkk.....
`,
  "lever-0 lever-1", `
.kkk............ ................
krrrk........... ................
krwrk........... ................
krrrk........... ................
.kkkak.......... ................
..kaak.......... ................
...kaak......... ................
...kaak......... ................
....kaak........ .........kkkkkk.
....kaak........ .......kkaakrrrk
...kkkkkkkk..... ...kkkkkkaakrwrk
..kyyyyyyyyk.... ..kyyyyyyyykrrrk
.kyykkkkkkyyk... .kyykkkkkkyykkk.
.kyyyyyyyyyok... .kyyyyyyyyyok...
.kkkkkkkkkkkk... .kkkkkkkkkkkk...
`,
  "gondola", `
.kk..................................kk.
knNk................................knNk
knNkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkknNk
kkkllllllllllllllllllllllllllllllllllkkk
kllllllllllllllllllllllllllllllllllllllk
kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
.krrrkwwkrrrkwwkrrrkwwkrrrkwwkrrrkwwkrk.
.krrrkwwkrrrkwwkrrrkwwkrrrkwwkrrrkwwkrk.
.krrrkwwkrrrkwwkrrrkwwkrrrkwwkrrrkwwkrk.
..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..
..knnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnk..
...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...
`,
  "plank", `
kkkkkkkkkkkkkkkk
kllllllllkllllkk
knnnnnnnnknnnnnk
kkkkkkkkkkkkkkkk
.knNk......knNk.
..kk........kk..
`,
  "basket", `
kkkkkkkkkkkkkkkkkkkkkkkk
klllllllllllllllllllllNk
kkkkkkkkkkkkkkkkkkkkkkkk
.knkknnkknnkknnkknnkkNk.
.kknnkknnkknnkknnkknnkk.
.knkknnkknnkknnkknnkkNk.
.kknnkknnkknnkknnkknnkk.
.knkknnkknnkknnkknnkkNk.
.kknnkknnkknnkknnkknnkk.
.knkknnkknnkknnkknnkkNk.
..kNNNNNNNNNNNNNNNNNNk..
...kkkkkkkkkkkkkkkkkk...
`,
  "cat-0 cat-1 cat-2 cat-3", `
................ ................ ................ .kk......kk.....
................ ................ .kk......kk..... .kak....kak.....
.kk......kk..... .kk......kk..... .kak....kak..... .kaakkkkaak.....
.kak....kak..... .kak....kak..... .kaakkkkaak..... .kaaaaaaaak.....
.kaakkkkaak..... .kaakkkkaak..... .kaaaaaaaak..... kaaaaaaaaaak....
.kaaaaaaaak..... .kaaaaaaaak..... kaaaaaaaaaak.... kaakaaaakaak....
kaaaaaaaaaak.... kaaaaaaaaaak.... kaakaaaakaak.... kakakaakakak.k..
kaakkaakkaak.... kaaaaaaaaaak.... kakakaakakak.k.. kaaaawwaaaakkak.
kaakkaakkaak.k.. kaakkaakkaak.k.. kaaaawwaaaakkak. .kaawkkwaak.kak.
kaaaawwaaaakkak. kaaaawwaaaakkak. .kaawkkwaak.kak. .kkrryyrrkkkaak.
.kaawkkwaak.kak. .kaawkkwaak.kak. .kkrryyrrkkkaak. kaakrrrrkaakak..
.kkrryyrrkkkaak. .kkrryyrrkkkaak. kaakrrrrkaakak.. kaaawwwwaaakak..
.kaakrrkaakaak.. .kaakrrkaakaak.. kaaawwwwaaakak.. .kkaawwaakkk....
.kaaawwaaaakk... .kaaawwaaaakk... .kkaawwaakkk.... .kaaaaaaaak.....
.kaaawwaaaak.... .kaaawwaaaak.... .kaaaaaaaak..... .kaak..kaak.....
.kaaaaaaaaak.... .kaaaaaaaaak.... .kaak..kaak..... .kkk....kkk.....
.kawakkawaak.... .kawakkawaak.... .kkkk..kkkk..... ................
.kkkkkkkkkkk.... .kkkkkkkkkkk.... ................ ................
`,
  "link lantern", `
........ ...kk...
..kkkk.. ..kaak..
.kaaaak. .kkkkkk.
.kakkAk. kyywwyyk
.kakkAk. kywwwwyk
.kaAAAk. kooyyook
..kkkk.. .kkkkkk.
........ ...kk...
`,
];

// In these the digits 1, 2 and 3 are the dark, the middle and the light colour of the place.
export const TILES = [
  "earth rock wall block", `
2222222222222222 2222222122222222 2222222122222222 .kkkkkkkkkkkkkk.
2222232222222222 2322222122322222 2333332123333332 k33333333333333k
2222222222112222 2222222122222222 2322222123222222 k32222222222221k
2211222222112222 2222222122222232 2222222122222222 k32k22222222k21k
2211222222222222 2222321122222222 2222222122222222 k32222222222221k
2222222222222232 1111112211111111 1111111111111111 k32222222222221k
2222222222222222 2222122222222222 2221222222222122 k32222222222221k
2232222221222222 2222122222223222 3321233333332123 k32222222222221k
2222222222222222 2322122322222222 2221232222222123 k32222222222221k
2222222222222222 2222122222222222 2221222222222122 k32222222222221k
2222211222222222 2222112222222222 2221222222222122 k32222222222221k
2222211222232222 1111122111111111 1111111111111111 k32222222222221k
2222222222222222 2222222221222222 2222222122222222 k32k22222222k21k
2222222222222211 2223222221222322 2333332123333332 k32222222222221k
2322222222222211 2222222221222222 2322222123222222 k11111111111111k
2222222222222222 2222222221222222 2222222122222222 .kkkkkkkkkkkkkk.
`,
  "turf slab", `
gggggwgggggggggg 3333333333333333
gggggggggwgggggg 3333333333333333
gggggggggggggggg 1111111111111111
GggggGgggggGgggg 2222222222222222
GGggGGGggGGGggGG 2222222222222222
kGGGkkGGGGkkGGGk 1111111111111111
2kkk22kkkk22kkk2 2222222222222222
`,
  "empty", `
.kkkkkkkkkkkkkk.
kNNNNNNNNNNNNNNk
kNnnnnnnnnnnnnNk
kNnkkkkkkkkkknNk
kNnkPPPPPPPPknNk
kNnkPkkkkkkPknNk
kNnkPkkkkkkPknNk
kNnkPkkkkkkPknNk
kNnkPkkkkkkPknNk
kNnkPkkkkkkPknNk
kNnkPkkkkkkPknNk
kNnkPPPPPPPPknNk
kNnkkkkkkkkkknNk
kNnnnnnnnnnnnnNk
kNNNNNNNNNNNNNNk
.kkkkkkkkkkkkkk.
`,
  "board", `
kkkkkkkkkkkkkkkk
llllllllkkllllll
nnnnnnnnkknnnnnn
nnnnnnnnkknnnnnn
NNNNNNNNkkNNNNNN
kkkkkkkkkkkkkkkk
`,
  "belt", `
kkkkkkkkkkkkkkkk
AAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAA
kkkkkkkkkkkkkkkk
kyyyyyyyyyyyyyyk
kykkykkykkykkykk
kNNkNNNNNNNNkNNk
kNkakNNNNNNkakNk
kNNkNNNNNNNNkNNk
kNNNNNNNNNNNNNNk
kNNNNNNNNNNNNNNk
kkkkkkkkkkkkkkkk
`,
  "tube-mouth tube", `
.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk. ..kNnlnkccccccccccccccccccknNNk..
klwwllllllllllllllllllllllnnnnNk ..kNnlnkcwcccccccccccccccckNNNk..
klwllllllllllllllllllllllnnnnnNk ..kNnlnkcwcccccccccccccccckNNNk..
klnnkknnnnnnnnkknnnnnnnnkknnnnNk ..kNnlnkcwcccccccccccccccckNNNk..
klnnkknnnnnnnnkknnnnnnnnkknnnNNk ..kNnlnkcwcccccccccccccccckNNNk..
klnnnnnnnnnnnnnnnnnnnnnnnnnnNNNk ..kNnlnkccccccccccccccccccknNNk..
kNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNk ..kNnlnkccccccccccccccccccknNNk..
.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk. ..kNnlnkccccccccccccccccccknNNk..
..kNnlnkccccccccccccccccccknNNk. ..kNnlnkccccccccccccccccccknNNk..
..kNnlnkcwcccccccccccccccckNNNk. ..kNnlnkccccccccccccccccccknNNk..
..kNnlnkcwcccccccccccccccckNNNk. ..kkkkkkkkkkkkkkkkkkkkkkkkkkkkk..
..kNnlnkcwcccccccccccccccckNNNk. ..kllllllllllllllllllllllllnnNk..
..kNnlnkcwcccccccccccccccckNNNk. ..knnnnnnnnnnnnnnnnnnnnnnnnnNNk..
..kNnlnkcwcccccccccccccccckNNNk. ..kkkkkkkkkkkkkkkkkkkkkkkkkkkkk..
..kNnlnkccccccccccccccccccknNNk. ..kNnlnkccccccccccccccccccknNNk..
..kNnlnkccccccccccccccccccknNNk. ..kNnlnkccccccccccccccccccknNNk..
`,
  "crown-left crown crown-right", `
....kkkkkkkkkkkk kkkkkkkkkkkkkkkk kkkkkkkkkkkk....
..kkggggwggggggg gggggggggggwgggg gggwgggggggkk...
.kggggwggggggggg ggggggggggggwggg ggggwggggggggkk.
.kgggggggggkgggg ggkggggggggggggg ggggggggkgggggk.
kgggggggggggkkgg gggkkgggggggkggg ggggggkkgggggggk
kggggGggggggggGG gggggggGgggggkkg GgggggggggGggggk
kgggGGGggggGGGGG GGgggGGGGggggGGG GGGggggGGGGggggk
kGgGGGGGggGGGGGG GGGGGGGGGGGGGGGG GGGGggGGGGGGGgGk
.kGGGGGGGGGGGGGG GGGGGGGGGGGGGGGG GGGGGGGGGGGGGGk.
.kkGGkkGGGGGGkkk kkkGGGGGGkkkGGGG kkkGGGGGGkkGGkk.
...kk..kkGGkk... ...kkGGkk...kkkk ...kkGGkk..kk...
.........kk..... .....kk......... .....kk.........
`,
  "trunk", `
kNnnnnlnnnNNNNNk
kNnnnnlnnnNNNNNk
kNnnknlnnnNNkNNk
kNnnknnnnnNNkNNk
kNnnknnnnnNNNNNk
kNnnnnlnnnNNNNNk
kNnnnnlnknNNNNNk
kNnnnnlnknNNNNNk
kNnnnnnnknNNNNNk
kNnnnnnnnnNNkNNk
kNnknnlnnnNNkNNk
kNnknnlnnnNNNNNk
kNnknnlnnnNNNNNk
kNnnnnlnnnNNNNNk
kNnnnnnnknNNNNNk
kNnnnnnnknNNNNNk
`,
];

export const DECOR = [
  "flowers", `
..kk............
.kyyk......kk...
kywyyk....kppk..
.kyyk....kpwppk.
..kk..kk..kppk..
..kG.kwwk..kk...
..kG.kwyk..Gk...
.GkG..kk.G.Gk.G.
.GGGG.GkGG.GGGG.
`,
  "sign", `
.kkkkkkkkkkkk...
kllllllllllllk..
klllllllNlllllk.
klNNNNNNNNllllnk
klNNNNNNNNNllllk
klNNNNNNNNllllnk
klllllllNllllnk.
knnnnnnnnnnnnk..
.kkkkkkkkkkkk...
.....knNk.......
.....knNk.......
.....knNk.......
.....knNk.......
.....knNk.......
`,
  "lamp", `
.....kkkk.......
....kAaaAk......
...kkkkkkkk.....
...kyyyyyyk.....
..kyywwwwyyk....
..kywwwwwwyk....
..kywwwwwwyk....
..kyywwwwyyk....
...kyyyyyyk.....
...kkkkkkkk.....
....kkAAkk......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
......kAk.......
.....kkAkk......
....kAAAAAk.....
....kkkkkkk.....
`,
  "crystal", `
.......kk.......
......kwck......
......kwck..kk..
..kk..kwcck.kwk.
.kwck.kwcckkwck.
.kwcckkwcckkwck.
..kwckkwccckwck.
..kwcckwccckwck.
...kwckwccckwck.
...kkwkkwcckkck.
....kkkkkkkkkkk.
`,
  "window", `
......kkkkkkkkkkkk......
....kkAAAAAAAAAAAAkk....
...kAAkkkkkkkkkkkkAAk...
..kAAkPPPPPPkPPPPPkAAk..
.kAAkPPPPPPPkPPPPPPkAAk.
.kAkPPPPPPPPkPPPPwPPkAk.
kAAkPPPPPPPPkPPPPPPPkAAk
kAkPPwPPPPPPkPPPPPPPPkAk
kAkPPPPPPPPPkPPPPPPPPkAk
kAkPPPPPPPPPkPPPwwwPPkAk
kAkPPPPPwPPPkPPwwyPPPkAk
kAkPPPPPPPPPkPPwwPPPPkAk
kAkkkkkkkkkkkkkkkkkkkkAk
kAkPPPPPPPPPkPPwwyPPPkAk
kAkPPPPPPPPPkPPPwwwPPkAk
kAkPPwPPPPPPkPPPPPPPPkAk
kAkPPPPPPPPPkPPPPPPPPkAk
kAkPPPPPPPPPkPPPPPPPPkAk
kAkPPPPPPPwPkPPPPwPPPkAk
kAkPPPPPPPPPkPPPPPPPPkAk
kAkPPPPPPPPPkPPPPPPPPkAk
kAkkkkkkkkkkkkkkkkkkkkAk
kaaaaaaaaaaaaaaaaaaaaaak
kAAAAAAAAAAAAAAAAAAAAAAk
kkkkkkkkkkkkkkkkkkkkkkkk
`,
  "mill", `
kk.....................kk
kwk...................kwk
.kwk.................kwk.
.kwwk...............kwwk.
..kwwk.............kwwk..
..kwwwk..kkkkkkk..kwwwk..
...kwwwkkrrrrrrrkkwwwk...
....kwwwkrrrrrrrkwwwk....
.....kwwwkrrrrrkwwwk.....
......kwwwkkkkkwwwk......
.......kwwkkkkkwwk.......
........kkwkkkwkk........
........kwkkkkkwk........
.......kwwkkkkkwwk.......
......kwwkkkwkkkwwk......
.....kwwwkwwwwwkwwwk.....
....kwwwkwwwwwwakwwwk....
...kwwwkkwwwwwwakkwwwk...
..kwwwk.kwwkkwwak.kwwwk..
..kwwk..kwwkkwwaak.kwwk..
.kwwk...kwwwwwwaak..kwwk.
.kwk...kwwwwwwwaak...kwk.
kwk....kwwwwwwwaaak...kwk
kk.....kwwwwwwwaaak....kk
.......kwwwkkwwaaak......
......kwwwkNNkwwaak......
......kwwwkNNkwwaaak.....
......kwwwkNNkwwaaak.....
......kwwwkNNkwwaaak.....
......kkkkkkkkkkkkkk.....
`,
  "cottage", `
............kkkk....
....kkkkkkkkkwwk....
...krrrrrrrrkwwk....
..krrrrrrrrrkkkkk...
.krrrrrrrrrrrrrrrk..
krrrrrrrrrrrrrrrrrk.
kkkkkkkkkkkkkkkkkkk.
.kwwwwwwwwwwwwwwwk..
.kwwkkkkwwkkkwwwwk..
.kwwkyykwwkNkwkkkk..
.kwwkyykwwkNkwkykk..
.kwwkkkkwwkNkwkkkk..
.kwwwwwwwwkNkwwwwk..
.kwwwwwwwwkNkwwwwk..
.kkkkkkkkkkkkkkkkk..
`,
  "torch-0 torch-1", `
....kk.... .....kk...
...kyk.k.. ..k.kyk...
..kyyk.... ...kkyyk..
..kyook... ..kyoyyk..
.kyoook... ..kyoook..
.kyowok... ..kyowok..
.kyowwok.. .kyowwok..
..kyook... ..kyook...
.kkkkkkk.. .kkkkkkk..
.kAaaaAk.. .kAaaaAk..
..kkkkk... ..kkkkk...
...kAk.... ...kAk....
...kAk.... ...kAk....
..kAAAk... ..kAAAk...
..kkkkk... ..kkkkk...
`,
  "banner", `
kkkkkkkkkkkkkkkk
kyyyyyyyyyyyyyyk
kkkkkkkkkkkkkkkk
.kPPPPPPPPPPPPk.
.kPppppppppppPk.
.kPpkkkkkkkkpPk.
.kPpkwwwwwwkpPk.
.kPpkkwwwwkkpPk.
.kPpkwkwwkwkpPk.
.kPpkwwkkwwkpPk.
.kPpkwwwwwwkpPk.
.kPpkkkkkkkkpPk.
.kPppppppppppPk.
.kPPPPPPPPPPPPk.
.kPPPPkkkkPPPPk.
.kPPkk....kkPPk.
.kkk........kkk.
`,
];

export const LETTERS = [
  "A B C D E F G H I J K L M", `
.####. #####. .####. #####. ###### ###### .####. ##..## #### ...### ##..## ##.... ##...##
##..## ##..## ##..## ##..## ##.... ##.... ##..## ##..## .##. ....## ##.##. ##.... ###.###
##..## ##..## ##.... ##..## ##.... ##.... ##.... ##..## .##. ....## ####.. ##.... #######
###### #####. ##.... ##..## #####. #####. ##.### ###### .##. ....## ###... ##.... ##.#.##
##..## ##..## ##.... ##..## ##.... ##.... ##..## ##..## .##. ##..## ####.. ##.... ##...##
##..## ##..## ##..## ##..## ##.... ##.... ##..## ##..## .##. ##..## ##.##. ##.... ##...##
##..## #####. .####. #####. ###### ##.... .####. ##..## #### .####. ##..## ###### ##...##
`,
  "N O P Q R S T U V W X Y Z", `
##..## .####. #####. .####. #####. .####. ###### ##..## ##..## ##...## ##..## ##..## ######
###.## ##..## ##..## ##..## ##..## ##..## ..##.. ##..## ##..## ##...## ##..## ##..## ....##
###### ##..## ##..## ##..## ##..## ##.... ..##.. ##..## ##..## ##...## .####. ##..## ...##.
##.### ##..## #####. ##..## #####. .####. ..##.. ##..## ##..## ##.#.## ..##.. .####. ..##..
##..## ##..## ##.... ##.### ####.. ....## ..##.. ##..## ##..## ####### .####. ..##.. .##...
##..## ##..## ##.... ##..## ##.##. ##..## ..##.. ##..## .####. ###.### ##..## ..##.. ##....
##..## .####. ##.... .###.# ##..## .####. ..##.. .####. ..##.. ##...## ##..## ..##.. ######
`,
  "0 1 2 3 4 5 6 7 8 9 . , ! ? ' - + : * /", `
.####. ..##.. .####. .####. ...##. ###### ..###. ###### .####. .####. .. ... ## .####. ## .... ...... .. ..... ....##
##..## .###.. ##..## ##..## ..###. ##.... .##... ##..## ##..## ##..## .. ... ## ##..## ## .... ..##.. ## ##.## ....##
##.### ..##.. ....## ....## .####. #####. ##.... ....## ##..## ##..## .. ... ## ....## #. .... ..##.. ## .###. ...##.
###### ..##.. ...##. ..###. ##.##. ....## #####. ...##. .####. .##### .. ... ## ...##. .. #### ###### .. ..#.. ..##..
###.## ..##.. ..##.. ....## ###### ....## ##..## ..##.. ##..## ....## .. ... ## ..##.. .. .... ..##.. ## .###. .##...
##..## ..##.. .##... ##..## ...##. ##..## ##..## ..##.. ##..## ...##. ## .## .. ...... .. .... ..##.. ## ##.## ##....
.####. ###### ###### .####. ...##. .####. .####. ..##.. .####. .###.. ## .#. ## ..##.. .. .... ...... .. ..... ##....
`,
];
