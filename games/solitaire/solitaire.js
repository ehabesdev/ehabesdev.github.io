/*
 * Copyright 2026 Akop Karapetyan
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * Changed by ehabesdev in December 2026, from https://github.com/0xe1f/solitaire at commit 536e94d:
 * the game is a function that gets its canvas, so that several windows can show one. The columns spread
 * over the window and the cards keep their size. Menus, dialogs, touch, the copy of the game in the address
 * and the text after a won game are gone, because the windows of this simulator take their place (game.js).
 * The right button sends all possible cards to the foundations, as in Windows XP.
 */

// --- Constants ---

const SC_VEGAS = 'vegas';
const SC_STANDARD = 'standard';
const SC_NONE = 'none';
const SC_ALL = [SC_STANDARD, SC_VEGAS, SC_NONE];

const CARD_W    = 71;     // sprite tile width  (px)
const CARD_H    = 96;     // sprite tile height (px)
const IX_EMPTY_SLOT = 77; // sprite index of the empty card slot
const IX_WASTE_RECY = 75; // sprite index of the recyclable waste slot
const IX_WASTE_DONE = 76; // sprite index of the finished waste slot
export const DECKS = [           // available decks
    { start: 0,  frames: [52] },          // diag hatch
    { start: 0,  frames: [53] },          // horiz hatch
    { start: 0,  frames: [54] },          // fish, light blue
    { start: 0,  frames: [55] },          // fish, dark blue
    { start: 0,  frames: [56] },          // plants, black
    { start: 0,  frames: [57] },          // plants, blue
    { start: 0,  frames: [60,59,58,59] }, // robot
    { start: 0,  frames: [61] },          // rose
    { start: 0,  frames: [62] },          // cone
    { start: 0,  frames: [63,64] },       // castle
    { start: 50, frames: [65,66,67,66] }, // sun & palm tree
    { start: 15, frames: [68,69,70,69] }, // hand holding cards
];
const SS_CARDS_PER_ROW = 13; // cards per row in the sprite sheet
const TIMER_INTERVAL = 250;  // timer interval (ms)

const SPRITE_URL = new URL('cards.png', import.meta.url).href;

// Suit → sprite row mapping
const SUIT_ROW = { S: 0, H: 1, C: 2, D: 3 };
const SUITS    = ['S', 'H', 'C', 'D'];
const RED_SUITS = new Set(['H', 'D']);

// Standard-scoring point deltas
const SCORE = {
    WASTE_TO_FOUND: 10,
    WASTE_TO_TAB:    5,
    TAB_FLIP:        5,
    FOUND_TO_TAB:  -15,
    RECYCLE:      -100,
};

// --- Card Utilities ---

function makeCard(suit, rank) {
    return { suit, rank, faceUp: false };
}

function cloneCard(c) {
    return { suit: c.suit, rank: c.rank, faceUp: c.faceUp };
}

function cardIsRed(c) {
    return RED_SUITS.has(c.suit);
}

function rankLabel(rank) {
    const face = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
    return face[rank] ?? String(rank);
}

function suitSymbol(suit) {
    const syms = { S: '\u2660', H: '\u2665', C: '\u2663', D: '\u2666' };
    return syms[suit];
}

/**
 * Play a game on a canvas.
 *
 * options: timed, statusBar, outlineDrag, drawCount (1 or 3), scoring (see SC_ALL) and deck (a number in DECKS).
 * onstatus is told the score and the time. onwon is called when the cards have left the table.
 */
export default function solitaire(canvas, options, { onstatus, onwon }) {
    // --- State ---

    let ctx = canvas.getContext('2d');

    let LOGICAL_W = 0; // width of the canvas, see resizeCanvas

    // Positions. The columns are spread in resizeCanvas.
    const L = {
        STOCK_X: 0,
        STOCK_Y: 5,
        THICK_X_OFFSET: 2, // h. offset between cards added for thickness effect
        THICK_Y_OFFSET: 1, // v. offset between cards added for thickness effect
        WASTE_X: 0,
        WASTE_Y: 5,
        FOUND_X: [],
        FOUND_Y: 5,
        TAB_X:   [],
        TAB_Y:   107,
        FD_DY:   3,    // face-down card vertical offset
        FU_DY:   20,   // face-up card offset (base; auto-compressed for tall piles)
        WASTE3_DX: 14, // horizontal fan offset in Draw-3 mode
        WASTE3_DY: 1,  // vertical fan offset in Draw-3 mode
    };

    let spriteSheet = null;
    let spriteReady = false;    // true once the sprite image has loaded
    let deckFrame    = 0;       // current frame of the deck animation

    let state     = null;       // full game state object (see freshState)
    let undoState = null;       // one-level undo snapshot

    let drag = null;            // active drag descriptor or null

    // Win animation
    let winParticles = [];
    let winAnimating = false;
    let winAnimFrame = null;
    let winAbortFn   = null;    // called to stop the win animation early
    let winLastTick  = 0;
    // Trail copies live on their own canvas. The moving card is drawn every
    // frame, so it glides instead of jumping from stamp to stamp.
    let trailCanvas = null;
    let trailCtx    = null;
    // Milliseconds between trail stamps, so each copy of the card stays visible.
    const WIN_TRAIL_MS = 4;
    // Multiplier on the win-animation physics. 1 is the original pace.
    const WIN_SPEED = 2.0;

    // Timer
    let timerInterval = null;
    let timerStart = 0;
    let previouslyElapsed = -1;

    // --- Deck & Deal ---

    function freshState() {
        return {
            stock:           [],
            waste:           [],
            foundations:     [[], [], [], []],   // indexed 0-3, one per suit slot
            tableau:         [[], [], [], [], [], [], []],
            drawCount:       options.drawCount,
            scoring:         options.scoring,
            score:           options.scoring === SC_VEGAS ? -52 : 0,
            elapsed:         0,
            passes:          0,
            won:             false,
            autoCompleting:  false,
        };
    }

    function makeDeck() {
        const deck = [];
        for (const suit of SUITS) {
            for (let rank = 1; rank <= 13; rank++) {
                deck.push(makeCard(suit, rank));
            }
        }
        return deck;
    }

    function shuffle(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }

    function deal() {
        const s = freshState();
        const deck = makeDeck();
        shuffle(deck);

        // Deal tableau: column i gets i+1 cards, top card face-up
        let di = 0;
        for (let col = 0; col < 7; col++) {
            for (let row = 0; row <= col; row++) {
                const card = deck[di++];
                card.faceUp = (row === col);
                s.tableau[col].push(card);
            }
        }

        // Remaining cards go to stock, face-down
        while (di < deck.length) {
            deck[di].faceUp = false;
            s.stock.push(deck[di++]);
        }

        return s;
    }

    function deepClone(s) {
        return {
            stock:          s.stock.map(cloneCard),
            waste:          s.waste.map(cloneCard),
            foundations:    s.foundations.map(f => f.map(cloneCard)),
            tableau:        s.tableau.map(col => col.map(cloneCard)),
            drawCount:      s.drawCount,
            scoring:        s.scoring,
            score:          s.score,
            elapsed:        s.elapsed,
            passes:         s.passes,
            won:            s.won,
            autoCompleting: s.autoCompleting,
        };
    }

    // --- Move Validation ---

    function canDropOnTableau(card, colIdx) {
        const col = state.tableau[colIdx];
        if (col.length === 0) {
            return card.rank === 13;   // only Kings on empty
        }
        const top = col[col.length - 1];
        return top.faceUp &&
               cardIsRed(card) !== cardIsRed(top) &&
               card.rank === top.rank - 1;
    }

    function canDropOnFoundation(card, fi) {
        const found = state.foundations[fi];
        if (found.length === 0) {
            return card.rank === 1;  // Ace starts
        }
        const top = found[found.length - 1];
        return card.suit === top.suit && card.rank === top.rank + 1;
    }

    // Return the index of the best foundation that will accept card, or -1
    function findBestFoundation(card) {
        for (let i = 0; i < 4; i++) {
            if (canDropOnFoundation(card, i)) {
                return i;
            }
        }
        return -1;
    }

    // --- Scoring ---

    function addScore(event) {
        if (state.scoring !== SC_STANDARD) {
            return;
        }
        const delta = SCORE[event] ?? 0;
        state.score = Math.max(0, state.score + delta);
        updateStatusBar();
    }

    function addVegasScore(delta) {
        if (state.scoring !== SC_VEGAS) {
            return;
        }
        state.score += delta;
        updateStatusBar();
    }

    function computeWinBonus() {
        if (state.scoring === SC_STANDARD && options.timed && state.elapsed > 0) {
            state.score += Math.floor(700000 / state.elapsed);
            updateStatusBar();
        }
    }

    // --- Layout Helpers ---

    // Always 1 here, because the canvas has the size that is drawn
    function getScale() {
        const dpr = window.devicePixelRatio || 1;
        return (canvas.width / dpr) / LOGICAL_W;
    }

    // Logical height of the canvas
    function logicalH() {
        const dpr = window.devicePixelRatio || 1;
        return canvas.height / dpr / getScale();
    }

    // Compute the dynamic face-up reveal offset for a tableau column.
    // Compresses the pile if it would otherwise overflow the canvas.
    function faceUpDy(colIdx) {
        const pile    = state.tableau[colIdx];
        const fdCount = pile.filter(c => !c.faceUp).length;
        const fuCount = pile.filter(c => c.faceUp).length;
        const avail   = logicalH() - L.TAB_Y - CARD_H - 8;
        let dy = L.FU_DY;
        if (fuCount > 1 && fdCount * L.FD_DY + fuCount * dy > avail) {
            dy = Math.max(10, Math.floor((avail - fdCount * L.FD_DY) / fuCount));
        }
        return dy;
    }

    // --- Rendering ---

    function resizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        canvas.width  = Math.round(canvas.clientWidth  * dpr);
        canvas.height = Math.round(canvas.clientHeight * dpr);
        LOGICAL_W = canvas.clientWidth;
        const gap = Math.max(4, Math.floor((LOGICAL_W - 7 * CARD_W) / 8));
        L.TAB_X   = Array.from({ length: 7 }, (_, col) => gap + col * (CARD_W + gap));
        L.FOUND_X = L.TAB_X.slice(3);
        [L.STOCK_X, L.WASTE_X] = L.TAB_X;
        render();
    }

    function render() {
        if (!state) {
            return;
        }

        const dpr   = window.devicePixelRatio || 1;
        const scale = getScale();
        const lh    = logicalH();

        ctx.save();
        ctx.scale(scale * dpr, scale * dpr);

        if (winAnimating) {
            paintWinFrame(lh);
        } else {
            // Green felt background
            ctx.fillStyle = '#008000';
            ctx.fillRect(0, 0, LOGICAL_W, lh);

            drawBoard(lh);

            if (drag) {
                drawDragStack();
            }
        }

        ctx.restore();
    }

    function drawBoard(lh) {
        drawStock();
        drawWaste();
        drawFoundations();
        drawTableau(lh);
    }

    function canRecycle() {
        return state.scoring !== SC_VEGAS || state.passes < (state.drawCount - 1);
    }

    function drawStock(topCardOnly = false) {
        if (state.stock.length > 0) {
            const cardCount = Math.trunc((state.stock.length - 1) / 8) + 1;
            for (let i = 0; i < cardCount; i++) {
                if (!topCardOnly || i === cardCount - 1) {
                    drawBack(
                        L.STOCK_X + i * L.THICK_X_OFFSET,
                        L.STOCK_Y + i * L.THICK_Y_OFFSET,
                        (i == cardCount - 1) ? deckFrame : 0, // top card is animated
                    );
                }
            }
        } else if (!topCardOnly) {
            drawWasteSlot(L.STOCK_X, L.STOCK_Y, canRecycle());
        }
    }

    function drawWaste() {
        const wasteLen  = state.waste.length;
        const isDragged = drag && drag.src.type === 'waste';

        if (wasteLen === 0) {
            return;
        }

        // We draw some cards for thickness effect, depending on the number
        // left in the waste. Doesn't really matter what we draw - it'll be covered
        const effectCardCount = (state.drawCount === 1)
            ? Math.max(0, Math.trunc((wasteLen - 2) / 10))
            : Math.max(0, Math.trunc((wasteLen - 3) / 10));
        let offsetX = L.WASTE_X;
        let offsetY = L.WASTE_Y;
        for (let i = 0; i < effectCardCount; i++) {
            drawCard(
                state.waste[0],
                offsetX,
                offsetY
            );
            offsetX += L.THICK_X_OFFSET;
            offsetY += L.THICK_Y_OFFSET;
        }

        if (state.drawCount === 1) {
            if (!isDragged) {
                drawCard(state.waste[wasteLen - 1], offsetX, offsetY);
            }
            return;
        }

        // Draw-3: fan of up to 3 cards; only top card is playable
        const count  = Math.min(3, wasteLen);
        const start  = wasteLen - count;
        const topIdx = wasteLen - 1;

        for (let i = 0; i < count; i++) {
            const cardIdx = start + i;
            if (isDragged && cardIdx === topIdx) {
                continue;
            }
            drawCard(
                state.waste[cardIdx],
                offsetX,
                offsetY
            );
            offsetX += L.WASTE3_DX;
            offsetY += L.WASTE3_DY;
        }
    }

    function drawFoundations() {
        for (let fi = 0; fi < 4; fi++) {
            const x         = L.FOUND_X[fi];
            const y         = L.FOUND_Y;
            const pile      = state.foundations[fi];
            const isDragged = drag && drag.src.type === 'foundation' && drag.src.fi === fi;
            const visLen    = pile.length - (isDragged ? 1 : 0);

            if (visLen <= 0) {
                drawSlot(x, y);
            } else {
                drawCard(pile[visLen - 1], x, y);
            }
        }
    }

    function drawTableau(lh) {
        for (let col = 0; col < 7; col++) {
            const pile = state.tableau[col];
            const cx   = L.TAB_X[col];

            if (pile.length === 0) {
                continue;
            }

            const isDragSrc = drag && drag.src.type === 'tableau' && drag.src.col === col;
            const cutIdx    = isDragSrc ? drag.src.idx : pile.length;
            const dy        = faceUpDy(col);
            let y           = L.TAB_Y;

            for (let j = 0; j < cutIdx; j++) {
                const card = pile[j];
                card.faceUp ? drawCard(card, cx, y) : drawBack(cx, y);
                if (j < cutIdx - 1) y += pile[j].faceUp ? dy : L.FD_DY;
            }
        }
    }

    // Draw a face-up card using the sprite sheet (or vector fallback)
    function drawCard(card, x, y) {
        if (spriteReady) {
            const sx = (card.rank - 1) * CARD_W;
            const sy = SUIT_ROW[card.suit] * CARD_H;
            ctx.drawImage(spriteSheet, sx, sy, CARD_W, CARD_H, x, y, CARD_W, CARD_H);
        } else {
            drawCardFallback(card, x, y);
        }
    }

    // Draw a face-down card back
    function drawBack(x, y, frame = 0) {
        if (spriteReady) {
            const spriteIndex = DECKS[options.deck].frames[frame];
            const sx = (spriteIndex * CARD_W) % spriteSheet.width;
            const sy = Math.trunc(spriteIndex / SS_CARDS_PER_ROW) * CARD_H;
            ctx.drawImage(spriteSheet, sx, sy, CARD_W, CARD_H, x, y, CARD_W, CARD_H);
        } else {
            drawBackFallback(x, y);
        }
    }

    // Draw an empty card-slot outline; showArrow draws a recycle icon
    function drawSlot(x, y) {
        ctx.save();
        if (spriteReady) {
            const sx = (IX_EMPTY_SLOT * CARD_W) % spriteSheet.width;
            const sy = Math.trunc(IX_EMPTY_SLOT / SS_CARDS_PER_ROW) * CARD_H;
            ctx.drawImage(spriteSheet, sx, sy, CARD_W, CARD_H, x, y, CARD_W, CARD_H);
        } else {
            ctx.strokeStyle = '#004400';
            ctx.lineWidth   = 1;
            ctx.setLineDash([4, 4]);
            roundRect(x, y, CARD_W, CARD_H, 4);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        ctx.restore();
    }

    function drawWasteSlot(x, y, canRecycle) {
        ctx.save();
        if (spriteReady) {
            const spriteIndex = canRecycle ? IX_WASTE_RECY : IX_WASTE_DONE;
            const sx = (spriteIndex * CARD_W) % spriteSheet.width;
            const sy = Math.trunc(spriteIndex / SS_CARDS_PER_ROW) * CARD_H;
            ctx.drawImage(spriteSheet, sx, sy, CARD_W, CARD_H, x, y, CARD_W, CARD_H);
        } else {
            ctx.strokeStyle = '#004400';
            ctx.lineWidth   = 1;
            ctx.setLineDash([4, 4]);
            roundRect(x, y, CARD_W, CARD_H, 4);
            ctx.stroke();
            ctx.setLineDash([]);
            if (canRecycle) {
                const cx = x + CARD_W / 2;
                const cy = y + CARD_H / 2;
                ctx.strokeStyle = '#006600';
                ctx.lineWidth   = 2;
                // Circle arc
                ctx.beginPath();
                ctx.arc(cx, cy, 14, -Math.PI * 0.85, Math.PI * 0.85);
                ctx.stroke();
                // Arrow tip at the open end
                const angle = Math.PI * 0.85;
                const ax = cx + 14 * Math.cos(angle);
                const ay = cy + 14 * Math.sin(angle);
                ctx.beginPath();
                ctx.moveTo(ax - 5, ay - 2);
                ctx.lineTo(ax,     ay + 4);
                ctx.lineTo(ax + 5, ay - 2);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // Vector fallback card face (used when sprite sheet has not yet loaded)
    function drawCardFallback(card, x, y) {
        const isRed = cardIsRed(card);
        const color = isRed ? '#cc0000' : '#000000';

        ctx.fillStyle = '#ffffff';
        roundRect(x, y, CARD_W, CARD_H, 4);
        ctx.fill();
        ctx.strokeStyle = '#aaaaaa';
        ctx.lineWidth   = 1;
        ctx.stroke();

        const rl  = rankLabel(card.rank);
        const sym = suitSymbol(card.suit);

        ctx.fillStyle    = color;
        ctx.font         = 'bold 11px Arial';
        ctx.textBaseline = 'top';
        ctx.textAlign    = 'left';
        ctx.fillText(rl,  x + 3, y + 2);
        ctx.fillText(sym, x + 3, y + 15);

        // Bottom-right corner (rotated 180°)
        ctx.save();
        ctx.translate(x + CARD_W - 3, y + CARD_H - 2);
        ctx.rotate(Math.PI);
        ctx.fillText(rl,  0, 0);
        ctx.fillText(sym, 0, 13);
        ctx.restore();

        // Centre suit symbol
        ctx.font         = '26px Arial';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sym, x + CARD_W / 2, y + CARD_H / 2);

        ctx.textAlign    = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    // Vector fallback card back
    function drawBackFallback(x, y) {
        ctx.fillStyle = '#000080';
        roundRect(x, y, CARD_W, CARD_H, 4);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth   = 2;
        ctx.stroke();
        // Simple vertical stripe pattern
        ctx.strokeStyle = '#3333aa';
        ctx.lineWidth   = 1;
        for (let i = 8; i < CARD_W - 4; i += 8) {
            ctx.beginPath();
            ctx.moveTo(x + i, y + 5);
            ctx.lineTo(x + i, y + CARD_H - 5);
            ctx.stroke();
        }
    }

    // Draw the currently-dragged card stack at its current position
    function drawDragStack() {
        const cards = drag.cards;

        if (options.outlineDrag) {
            ctx.strokeStyle = 'rgba(0,0,0,0.7)';
            ctx.lineWidth   = 2;
            ctx.setLineDash([4, 4]);
            for (let i = 0; i < cards.length; i++) {
                roundRect(drag.x, drag.y + i * L.FU_DY, CARD_W, CARD_H, 4);
                ctx.stroke();
            }
            ctx.setLineDash([]);
        } else {
            ctx.save();
            ctx.translate(drag.x, drag.y);
            for (let i = 0; i < cards.length; i++) {
                drawCard(cards[i], 0, i * L.FU_DY);
            }
            ctx.restore();
        }
    }

    function ensureTrailCanvas() {
        if (trailCanvas && trailCanvas.width === canvas.width && trailCanvas.height === canvas.height) {
            return;
        }
        trailCanvas = document.createElement('canvas');
        trailCanvas.width = canvas.width;
        trailCanvas.height = canvas.height;
        trailCtx = trailCanvas.getContext('2d');
    }

    function resetTrailCanvas() {
        ensureTrailCanvas();
        trailCtx.setTransform(1, 0, 0, 1, 0, 0);
        trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
    }

    // Permanent trail copies. The on-screen card is drawn separately, every frame.
    function stampWinTrails() {
        ensureTrailCanvas();
        const now   = performance.now();
        const dpr   = window.devicePixelRatio || 1;
        const scale = getScale();
        const prev  = ctx;
        ctx = trailCtx;
        try {
            trailCtx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
            for (const p of winParticles) {
                if (p.lastStamp !== 0 && now - p.lastStamp < WIN_TRAIL_MS) {
                    continue;
                }
                drawCard(p.card, Math.round(p.x), Math.round(p.y));
                p.lastStamp = now;
            }
        } finally {
            ctx = prev;
        }
    }

    function paintWinFrame(lh) {
        ctx.fillStyle = '#008000';
        ctx.fillRect(0, 0, LOGICAL_W, lh);
        drawBoard(lh);
        stampWinTrails();
        ctx.drawImage(
            trailCanvas,
            0, 0, trailCanvas.width, trailCanvas.height,
            0, 0, LOGICAL_W, lh
        );
        for (const p of winParticles) {
            drawCard(p.card, p.x, p.y);
        }
    }

    // Helper: build a rounded-rect path (no stroke/fill; caller does that)
    function roundRect(x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x,     y + h, x,     y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x,     y,     x + r, y);
        ctx.closePath();
    }

    // --- Drag & Drop ---

    // Convert a DOM client position to logical canvas coordinates
    function toLogical(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const scl  = LOGICAL_W / rect.width;
        return {
            x: (clientX - rect.left) * scl,
            y: (clientY - rect.top)  * scl,
        };
    }

    // Return the y-positions of each card in a tableau column
    function tabCardYs(colIdx) {
        const pile = state.tableau[colIdx];
        const dy   = faceUpDy(colIdx);
        const ys   = [];
        let y      = L.TAB_Y;
        for (let j = 0; j < pile.length; j++) {
            ys.push(y);
            if (j < pile.length - 1) y += pile[j].faceUp ? dy : L.FD_DY;
        }
        return ys;
    }

    // Hit-test a logical point; returns a descriptor or null
    function hitTest(lx, ly) {
        // Tableau columns (right-to-left so rightmost column takes priority)
        for (let col = 6; col >= 0; col--) {
            const pile = state.tableau[col];
            if (pile.length === 0) continue;
            const cx = L.TAB_X[col];
            if (lx < cx || lx > cx + CARD_W) continue;

            const ys = tabCardYs(col);
            for (let j = pile.length - 1; j >= 0; j--) {
                const top    = ys[j];
                const bottom = j < pile.length - 1 ? ys[j + 1] : top + CARD_H;
                if (ly >= top && ly <= bottom) {
                    return { type: 'tableau', col, idx: j, cardX: cx, cardY: top };
                }
            }
        }

        // Waste pile top card
        if (state.waste.length > 0) {
            const count  = state.drawCount === 3 ? Math.min(3, state.waste.length) : 1;
            const topX   = L.WASTE_X + (count - 1) * L.WASTE3_DX;
            if (lx >= topX && lx <= topX + CARD_W &&
                ly >= L.WASTE_Y && ly <= L.WASTE_Y + CARD_H) {
                return { type: 'waste', cardX: topX, cardY: L.WASTE_Y };
            }
        }

        // Foundation piles
        for (let fi = 0; fi < 4; fi++) {
            const fx = L.FOUND_X[fi];
            if (lx >= fx && lx <= fx + CARD_W &&
                ly >= L.FOUND_Y && ly <= L.FOUND_Y + CARD_H) {
                return { type: 'foundation', fi, cardX: fx, cardY: L.FOUND_Y };
            }
        }

        // Stock pile
        if (lx >= L.STOCK_X && lx <= L.STOCK_X + CARD_W &&
            ly >= L.STOCK_Y && ly <= L.STOCK_Y + CARD_H) {
            return { type: 'stock' };
        }

        return null;
    }

    function onPointerDown(lx, ly) {
        // Clicking during the scatter ends it.
        if (state.won && winAnimating) {
            finishWinAnimation();
            return;
        }
        if (state.won || state.autoCompleting || drag) {
            return;
        }

        if (state && !timerInterval) {
            startTimer();
        }

        const hit = hitTest(lx, ly);
        if (!hit) {
            return;
        }

        if (hit.type === 'stock') {
            undoState = deepClone(state);
            doDrawStock();
            render();
            return;
        }

        let cards = [];
        let src   = null;

        if (hit.type === 'waste') {
            const top = state.waste[state.waste.length - 1];
            if (!top || !top.faceUp) return;
            cards = [cloneCard(top)];
            src   = { type: 'waste' };

        } else if (hit.type === 'tableau') {
            const pile = state.tableau[hit.col];
            const card = pile[hit.idx];
            if (!card || !card.faceUp) return;
            cards = pile.slice(hit.idx).map(cloneCard);
            src   = { type: 'tableau', col: hit.col, idx: hit.idx };

        } else if (hit.type === 'foundation') {
            const found = state.foundations[hit.fi];
            if (found.length === 0) return;
            cards = [cloneCard(found[found.length - 1])];
            src   = { type: 'foundation', fi: hit.fi };

        } else {
            return;
        }

        const undoBefore = undoState;
        undoState = deepClone(state);
        drag = {
            undoBefore,
            cards,
            src,
            x:       hit.cardX,
            y:       hit.cardY,
            ox:      lx - hit.cardX,
            oy:      ly - hit.cardY,
        };
        render();
    }

    function onPointerMove(lx, ly) {
        if (!drag) return;
        drag.x = lx - drag.ox;
        drag.y = ly - drag.oy;
        render();
    }

    function onPointerUp() {
        if (!drag) return;

        // Use the centre of the dragged card (not the raw pointer) for drop detection.
        // This makes it much easier to place cards accurately.
        const cx = drag.x + CARD_W / 2;
        const cy = drag.y + CARD_H / 2;
        const target = findDropTarget(cx, cy);
        const moved  = target ? commitMove(drag.src, drag.cards, target) : false;

        if (!moved) undoState = drag.undoBefore;   // cancelled drag → keep what could be undone before

        drag = null;
        render();

        if (moved) {
            checkAutoComplete();
            checkWin();
        }
    }

    // Find a valid drop target for the current drag, or return null
    function findDropTarget(lx, ly) {
        // Tableau columns
        for (let col = 0; col < 7; col++) {
            const cx   = L.TAB_X[col];
            const pile = state.tableau[col];

            // Target zone is the last visible card area (or the empty-column slot)
            let targetY = L.TAB_Y;
            if (pile.length > 0) {
                const dy = faceUpDy(col);
                for (let j = 0; j < pile.length - 1; j++) {
                    targetY += pile[j].faceUp ? dy : L.FD_DY;
                }
            }

            // Generous hit zone: 16px slack above and below the target card
            if (lx >= cx && lx <= cx + CARD_W &&
                ly >= targetY - 16 && ly <= targetY + CARD_H + 8) {
                if (drag.src.type === 'tableau' && drag.src.col === col) continue;
                if (canDropOnTableau(drag.cards[0], col)) return { type: 'tableau', col };
            }
        }

        // Foundation piles (single-card drops only)
        if (drag.cards.length === 1) {
            for (let fi = 0; fi < 4; fi++) {
                const fx = L.FOUND_X[fi];
                if (lx >= fx && lx <= fx + CARD_W &&
                    ly >= L.FOUND_Y - 8 && ly <= L.FOUND_Y + CARD_H + 8) {
                    if (canDropOnFoundation(drag.cards[0], fi)) return { type: 'foundation', fi };
                }
            }
        }

        return null;
    }

    // Apply a move to the game state and update scoring
    function commitMove(src, cards, target) {
        // Remove cards from source pile
        if (src.type === 'waste') {
            state.waste.pop();

        } else if (src.type === 'tableau') {
            state.tableau[src.col].splice(src.idx);
            flipTopTableauCard(src.col);

        } else if (src.type === 'foundation') {
            state.foundations[src.fi].pop();
            addScore('FOUND_TO_TAB');
        }

        // Place cards on target pile
        if (target.type === 'tableau') {
            for (const c of cards) {
                c.faceUp = true;
                state.tableau[target.col].push(c);
            }
            if (src.type === 'waste') addScore('WASTE_TO_TAB');

        } else if (target.type === 'foundation') {
            const c = cards[0];
            c.faceUp = true;
            state.foundations[target.fi].push(c);
            if (src.type === 'waste') addScore('WASTE_TO_FOUND');
            addVegasScore(5);
        }


        return true;
    }

    // Turn over the top face-down card in a tableau column after cards are removed
    function flipTopTableauCard(col) {
        const pile = state.tableau[col];
        if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
            pile[pile.length - 1].faceUp = true;
            addScore('TAB_FLIP');
        }
    }

    // Double-click / double-tap: auto-move the top card of src to a foundation
    function autoMoveToFoundation(src) {
        let card = null;
        if (src.type === 'waste') {
            if (state.waste.length === 0) {
                return false;
            }
            card = state.waste[state.waste.length - 1];
        } else if (src.type === 'tableau') {
            const pile = state.tableau[src.col];
            if (pile.length === 0) {
                return false;
            }
            src.idx = pile.length - 1;  // ensure we're trying to move the top card
            card = pile[src.idx];
            if (!card.faceUp) {
                return false;
            }
        }

        if (!card) {
            return false;
        }

        const fi = findBestFoundation(card);
        if (fi === -1) {
            return false;
        }

        undoState = deepClone(state);
        commitMove(src, [cloneCard(card)], { type: 'foundation', fi });
        render();
        checkAutoComplete();
        checkWin();

        return true;
    }

    // --- Stock & Waste ---

    function doDrawStock() {
        if (state.stock.length === 0) {
            recycleWaste();
            return;
        }
        const count = Math.min(state.drawCount, state.stock.length);
        for (let i = 0; i < count; i++) {
            const card = state.stock.pop();
            card.faceUp = true;
            state.waste.push(card);
        }
    }

    function recycleWaste() {
        if (!canRecycle()) {
            return;
        }

        state.passes++;
        if (state.scoring === SC_STANDARD && state.passes >= state.drawCount) {
            addScore('RECYCLE');
        }

        while (state.waste.length > 0) {
            const card = state.waste.pop();
            card.faceUp = false;
            state.stock.push(card);
        }

    }

    // --- Auto-complete & Win Detection ---

    // True when stock + waste are empty and every tableau card is face-up
    function allFaceUp() {
        if (state.stock.length > 0 || state.waste.length > 0) return false;
        for (const col of state.tableau) {
            for (const c of col) {
                if (!c.faceUp) return false;
            }
        }
        return true;
    }

    function checkAutoComplete() {
        if (state.autoCompleting || state.won) return;
        if (!allFaceUp()) return;
        state.autoCompleting = true;
        scheduleAutoStep();
    }

    function scheduleAutoStep() {
        setTimeout(runAutoStep, 50);
    }

    // Move one card per tick from tableau to foundation, then reschedule
    function runAutoStep() {
        if (!state.autoCompleting) return;

        let moved = false;
        for (let col = 0; col < 7 && !moved; col++) {
            const pile = state.tableau[col];
            if (pile.length === 0) continue;
            const card = pile[pile.length - 1];
            const fi   = findBestFoundation(card);
            if (fi !== -1) {
                pile.pop();
                state.foundations[fi].push(card);
                addVegasScore(5);
                moved = true;
            }
        }

        if (moved) {
            render();
            if (checkWin()) return;
            scheduleAutoStep();
        } else {
            state.autoCompleting = false;
        }
    }

    // Returns true if the game is now won; triggers animation
    function checkWin() {
        if (state.won) {
            return true;
        }

        const total = state.foundations.reduce((sum, f) => sum + f.length, 0);
        if (total < 52) {
            return false;
        }

        state.won = true;
        state.autoCompleting = false;

        stopTimer();
        computeWinBonus();
        startWinAnimation();

        return true;
    }

    // --- Win Animation (bouncing cards) ---

    class Particle {
        constructor(card, x, y) {
            this.card    = card;
            this.x       = x;
            this.y       = y;
            this.vx        = (Math.random() - 0.5) * 10;
            // A near-zero sideways speed would bounce in place and never exit.
            if (Math.abs(this.vx) < 1) {
                this.vx = this.vx < 0 ? -1 : 1;
            }
            this.vy        = -(Math.random() * 15 + 5);
            this.lastStamp = 0;
        }

        update(lh, step) {
            const t = step * WIN_SPEED;
            this.x  += this.vx * t;
            this.y  += this.vy * t;
            this.vy += 0.45 * t;   // gravity

            if (this.y + CARD_H >= lh) {
                this.y  = lh - CARD_H;
                this.vy = -(Math.abs(this.vy) * 0.72);
            }
        }

        isDone() {
            return this.x > LOGICAL_W || this.x < -CARD_W;
        }
    }

    function startWinAnimation() {
        // Cancel any previous win animation
        if (winAbortFn) { winAbortFn(); winAbortFn = null; }
        if (winAnimFrame) { cancelAnimationFrame(winAnimFrame); winAnimFrame = null; }

        winParticles = [];
        winAnimating = true;
        winLastTick  = 0;
        resetTrailCanvas();
        let aborted  = false;

        // Build a list of deck indices and shuffle them
        const foundationDecks = [];
        for (let fi = 0; fi < 4; fi++) {
            foundationDecks.push(fi, fi, fi, fi, fi, fi, fi, fi, fi, fi, fi, fi, fi);
        }
        shuffle(foundationDecks);

        function launchNext() {
            if (aborted || !foundationDecks.length || winParticles.length) {
                return;
            }
            const fi = foundationDecks.pop();
            const card = state.foundations[fi].pop();
            winParticles.push(new Particle(card, L.FOUND_X[fi], L.FOUND_Y));
        }
        launchNext();

        function animLoop(now) {
            if (aborted) {
                return;
            }
            if (!winLastTick) {
                winLastTick = now;
            }
            // Scale the physics to real time. A late frame used to move the
            // card by one tick and then pause, which read as jitter.
            const step = Math.min(now - winLastTick, 34) / (1000 / 60);
            winLastTick = now;

            const lh = logicalH();
            for (const p of winParticles) {
                p.update(lh, step);
            }
            winParticles = winParticles.filter(p => !p.isDone());
            // Windows launches the next card only after the one in flight is gone.
            launchNext();
            render();

            if (winParticles.length > 0 || foundationDecks.length) {
                winAnimFrame = requestAnimationFrame(animLoop);
            } else {
                finishWinAnimation();
            }
        }
        winAnimFrame = requestAnimationFrame(animLoop);

        winAbortFn = () => {
            aborted = true;
            for (let fi = 0; fi < 4; fi++) {
                state.foundations[fi] = [];
            }
        };
    }

    function finishWinAnimation() {
        if (!winAnimating) {
            return;
        }
        if (winAbortFn) {
            winAbortFn();
            winAbortFn = null;
        }
        if (winAnimFrame) {
            cancelAnimationFrame(winAnimFrame);
            winAnimFrame = null;
        }
        winParticles = [];
        winAnimating = false;
        winLastTick  = 0;
        resetTrailCanvas();
        render();
        onwon();
    }

    // --- Timer ---

    function startTimer() {
        stopTimer();
        if (!options.timed || state.scoring === SC_NONE) {
            return;
        }
        timerStart = Date.now() - state.elapsed * 1000;
        timerInterval = setInterval(tickTimer, TIMER_INTERVAL);
    }

    function stopTimer() {
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
    }

    function tickTimer() {
        state.elapsed = Math.round((Date.now() - timerStart) / 1000);
        const secondChanged = state.elapsed != previouslyElapsed;
        previouslyElapsed = state.elapsed;

        // Standard timed penalty: -2 pts every 10 seconds
        if (secondChanged && state.scoring === SC_STANDARD && state.elapsed && state.elapsed % 10 === 0) {
            state.score = Math.max(0, state.score - 2);
        }

        // Animate the deck
        const previousDeckFrame = deckFrame;
        if (DECKS[options.deck].frames.length) {
            if (DECKS[options.deck].start) {
                // sporadically triggered animation
                const animDurationSecs = Math.trunc(TIMER_INTERVAL * DECKS[options.deck].frames.length / 1000);
                const intervalSecs = (state.elapsed + animDurationSecs) % DECKS[options.deck].start;
                if (deckFrame || (secondChanged && intervalSecs === 0)) {
                    if (++deckFrame >= DECKS[options.deck].frames.length) {
                        deckFrame = 0;
                    }
                }
            } else if (++deckFrame >= DECKS[options.deck].frames.length) {
                // continuous animation
                deckFrame = 0;
            }
        }

        // Draw the top of the stock if it has changed
        if (state.stock.length && previousDeckFrame !== deckFrame) {
            const scale = getScale();
            const dpr = window.devicePixelRatio || 1;
            ctx.save();
            ctx.scale(scale * dpr, scale * dpr);
            drawStock(true);
            ctx.restore();
        }

        updateStatusBar();
    }

    function updateStatusBar() {
        onstatus({
            score: state.scoring === SC_NONE ? null : state.score,
            money: state.scoring === SC_VEGAS,
            elapsed: options.timed && state.scoring !== SC_NONE ? state.elapsed : null,
        });
    }

    // --- Game Management ---

    function startNewGame() {
        // Clean up any running win animation
        if (winAbortFn)   { winAbortFn(); winAbortFn = null; }
        if (winAnimFrame) { cancelAnimationFrame(winAnimFrame); winAnimFrame = null; }
        winParticles = [];
        winAnimating = false;
        winLastTick  = 0;
        resetTrailCanvas();
        deckFrame = 0;
        previouslyElapsed = -1;

        stopTimer();
        undoState = null;
        drag      = null;
        state     = deal();

        updateStatusBar();
        render();
    }

    function canUndo() {
        return !!undoState && !state.won && !state.autoCompleting && !drag;
    }

    function undo() {
        if (!canUndo()) return;
        state     = undoState;
        undoState = null;
        render();
        updateStatusBar();
    }

    // Send all cards that fit there to the foundations. One undo takes them all back.
    function autoMoveAll() {
        if (state.won || state.autoCompleting || drag) return;
        const before  = deepClone(state);
        const sources = [{ type: 'waste' }, ...state.tableau.map((_, col) => ({ type: 'tableau', col }))];
        let moved = false;
        while (!state.won && !state.autoCompleting && sources.some(src => autoMoveToFoundation(src))) moved = true;
        if (moved) undoState = before;
    }

    function autoMoveAt(lx, ly) {
        if (state.won || state.autoCompleting || drag) return;
        const hit = hitTest(lx, ly);
        if (hit && (hit.type === 'waste' || hit.type === 'tableau')) {
            autoMoveToFoundation({ type: hit.type, col: hit.col });
        }
    }

    function changeOptions(changes) {
        const { drawCount, scoring, timed, deck } = options;
        Object.assign(options, changes);
        if (options.deck !== deck) deckFrame = 0;
        if (options.drawCount !== drawCount || options.scoring !== scoring || options.timed !== timed) startNewGame();
        else render();
    }

    function close() {
        stopTimer();
        state.autoCompleting = false;
        if (winAbortFn) winAbortFn();
        if (winAnimFrame) cancelAnimationFrame(winAnimFrame);
    }

    // --- Start ---

    spriteSheet = new Image();
    spriteSheet.onload = () => {
        spriteReady = true;
        render();
    };
    spriteSheet.src = SPRITE_URL;

    resizeCanvas();
    startNewGame();

    return {
        options, changeOptions, startNewGame, undo, resizeCanvas, close, toLogical,
        onPointerDown, onPointerMove, onPointerUp, autoMoveAt, autoMoveAll,
        canUndo, pause: stopTimer,
        // The clock goes on only if the game has begun.
        goOn: () => { if (state.elapsed && !state.won && !state.autoCompleting) startTimer(); },
    };
}
