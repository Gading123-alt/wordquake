// WORDQUAKE's rules and state, with no drawing and no browser in it: eight towers of letter
// tiles, the path the player is spelling, the detonation waves and the chain scan that sets
// off the words the falling tiles land on, and the quake timer that shoves a new row in from
// below. step() advances one fixed step and returns what happened as bit flags, so the caller
// can react (sound, announcements) without the world knowing about screens.
import { BOARD, BOOM, GOLD_CHANCE, GRID, QUAKE, SCORE } from './config.js';
import { isPrefix, isWord, LETTER_BAG, LETTER_VALUES, VOWELS } from './words.js';

export const EVENT_WORD = 1;
export const EVENT_CHAIN = 2;
export const EVENT_QUAKE = 4;
export const EVENT_WARN = 8;
export const EVENT_OVER = 16;
export const EVENT_INVALID = 32;

/** The centre of the cell at column c, row r (rows count up from the base), in field pixels. */
export function tileCentre(c, r) {
  return { x: BOARD.x + c * GRID.cell + GRID.cell / 2, y: BOARD.baseY - r * GRID.cell - GRID.cell / 2 };
}

const NEIGHBOURS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

export function createWorld(random) {
  const state = {
    columns: [],
    score: 0,
    wordsFound: 0,
    bestMult: 1,
    longestWord: '',
    over: false,
    mode: 'play',
    selection: [],
    quakeIn: QUAKE.firstWait,
    quakeWait: QUAKE.firstWait,
    warned: false,
    boom: null,
    settleT: 0,
    boomInfo: null,
    feed: [],
    banner: { text: '', t: 0 },
  };

  function drawLetter(columnLetters) {
    // Two consonants in a row at the top of a tower earn it a vowel: towers stay spellable.
    const top = columnLetters.slice(-2);
    if (top.length === 2 && !VOWELS.has(top[0]) && !VOWELS.has(top[1])) {
      return 'aeiou'[Math.floor(random() * 5)];
    }
    return LETTER_BAG[Math.floor(random() * LETTER_BAG.length)];
  }

  function makeTile(columnLetters) {
    const letter = drawLetter(columnLetters);
    return { letter, value: LETTER_VALUES[letter], gold: random() < GOLD_CHANCE, fall: 0 };
  }

  function tileAt(c, r) {
    if (c < 0 || c >= GRID.cols) return null;
    const column = state.columns[c];
    if (r < 0 || r >= column.length) return null;
    return column[r];
  }

  function wordPoints(tiles, wordLength, mult) {
    let sum = 0;
    for (const tile of tiles) sum += tile.value * (tile.gold ? 2 : 1);
    return (sum + SCORE.lengthBonus * Math.max(0, wordLength - 3)) * mult;
  }

  function pushFeed(line) {
    state.feed.unshift(line);
    if (state.feed.length > 5) state.feed.length = 5;
  }

  /**
   * Every word the settled towers spell right now: contiguous runs of 3+ letters along a row
   * or up a column that are in the dictionary. Returns the union of their tiles and the
   * longest word found, or null when the board is quiet.
   */
  function scanChains() {
    const found = new Map();
    let longest = '';
    const claim = (cells, word) => {
      if (word.length > longest.length) longest = word;
      for (const cell of cells) found.set(`${cell.c},${cell.r}`, cell);
    };
    // Rows: a row exists at height r wherever a tower reaches it; a run breaks at a gap.
    for (let r = 0; r < GRID.maxRows; r += 1) {
      for (let c0 = 0; c0 < GRID.cols; c0 += 1) {
        if (tileAt(c0, r) === null) continue;
        let text = '';
        for (let c1 = c0; c1 < GRID.cols && c1 < c0 + 8; c1 += 1) {
          const tile = tileAt(c1, r);
          if (tile === null) break;
          text += tile.letter;
          if (text.length >= 3 && isWord(text)) {
            const cells = [];
            for (let c = c0; c <= c1; c += 1) cells.push({ c, r });
            claim(cells, text);
          }
        }
      }
    }
    // Columns: runs up a single tower.
    for (let c = 0; c < GRID.cols; c += 1) {
      const height = state.columns[c].length;
      for (let r0 = 0; r0 < height; r0 += 1) {
        let text = '';
        for (let r1 = r0; r1 < height && r1 < r0 + 8; r1 += 1) {
          text += state.columns[c][r1].letter;
          if (text.length >= 3 && isWord(text)) {
            const cells = [];
            for (let r = r0; r <= r1; r += 1) cells.push({ c, r });
            claim(cells, text);
          }
        }
      }
    }
    if (found.size === 0) return null;
    return { cells: [...found.values()], word: longest };
  }

  /** Start a detonation wave: the given cells flash, then burst when step() runs the timer down. */
  function startWave(cells, word, mult) {
    const tiles = cells.map(({ c, r }) => tileAt(c, r)).filter((tile) => tile !== null);
    state.boom = { cells, word, mult, points: wordPoints(tiles, word.length, mult), t: BOOM.flashSeconds };
    state.lastMult = mult;
    state.mode = 'boom';
  }

  /** The flashing wave bursts: score it, take the tiles out, let everything above fall. */
  function applyWave(events) {
    const boom = state.boom;
    state.boom = null;
    state.score += boom.points;
    if (boom.mult > state.bestMult) state.bestMult = boom.mult;
    const gone = new Set(boom.cells.map(({ c, r }) => `${c},${r}`));
    const burstTiles = [];
    for (let c = 0; c < GRID.cols; c += 1) {
      const column = state.columns[c];
      let removedBelow = 0;
      const kept = [];
      for (let r = 0; r < column.length; r += 1) {
        if (gone.has(`${c},${r}`)) {
          burstTiles.push({ c, r, letter: column[r].letter, gold: column[r].gold });
          removedBelow += 1;
        } else {
          column[r].fall += removedBelow * GRID.cell;
          kept.push(column[r]);
        }
      }
      state.columns[c] = kept;
    }
    let cx = 0;
    let cy = 0;
    for (const tile of burstTiles) {
      const centre = tileCentre(tile.c, tile.r);
      cx += centre.x;
      cy += centre.y;
    }
    state.boomInfo = {
      tiles: burstTiles,
      points: boom.points,
      word: boom.word,
      mult: boom.mult,
      x: burstTiles.length > 0 ? cx / burstTiles.length : FIELD_CENTRE_X,
      y: burstTiles.length > 0 ? cy / burstTiles.length : 300,
    };
    pushFeed(`${boom.mult > 1 ? `CHAIN x${boom.mult}  ` : ''}${boom.word.toUpperCase()}  +${boom.points}`);
    if (boom.mult >= 2) {
      state.banner = { text: `CHAIN x${boom.mult}!`, t: 1.1 };
      events |= EVENT_CHAIN;
    }
    state.mode = 'settle';
    state.settleT = BOOM.settleSeconds;
    return events;
  }

  const FIELD_CENTRE_X = 640;

  /** A quake: every tower grows one tile from below, or the tallest tower topples. */
  function doQuake(events) {
    for (const column of state.columns) {
      if (column.length >= GRID.maxRows) {
        state.over = true;
        state.mode = 'over';
        pushFeed('THE TOWER FALLS!');
        return events | EVENT_OVER;
      }
    }
    for (let c = 0; c < GRID.cols; c += 1) {
      const column = state.columns[c];
      const tile = makeTile(column.map((t) => t.letter));
      tile.fall = -GRID.cell;
      column.unshift(tile);
    }
    state.quakeWait = Math.max(
      QUAKE.minWait,
      QUAKE.startWait - Math.floor(state.wordsFound / QUAKE.wordsPerStep) * 0.5,
    );
    state.quakeIn = state.quakeWait;
    state.warned = false;
    pushFeed('QUAKE! New row rises');
    events |= EVENT_QUAKE;
    const chain = scanChains();
    if (chain !== null) startWave(chain.cells, chain.word, 1);
    return events;
  }

  function step(dt) {
    let events = 0;
    for (const column of state.columns) {
      for (const tile of column) {
        if (tile.fall > 0) tile.fall = Math.max(0, tile.fall - dt * 1100);
        else if (tile.fall < 0) tile.fall = Math.min(0, tile.fall + dt * 1100);
      }
    }
    if (state.banner.t > 0) state.banner.t = Math.max(0, state.banner.t - dt);
    if (state.mode === 'boom') {
      state.boom.t -= dt;
      if (state.boom.t <= 0) events = applyWave(events);
    } else if (state.mode === 'settle') {
      state.settleT -= dt;
      if (state.settleT <= 0) {
        const chain = scanChains();
        if (chain !== null) startWave(chain.cells, chain.word, state.lastMult + 1);
        else {
          state.mode = 'play';
          state.lastMult = 0;
        }
      }
    } else if (state.mode === 'play' && !state.over) {
      state.quakeIn -= dt;
      if (!state.warned && state.quakeIn <= QUAKE.warnAt) {
        state.warned = true;
        events |= EVENT_WARN;
      }
      if (state.quakeIn <= 0) events = doQuake(events);
    }
    return events;
  }

  // ---- the player's path ----

  function selectionWord() {
    return state.selection.map(({ c, r }) => state.columns[c][r].letter).join('');
  }

  function selectionPoints() {
    const word = selectionWord();
    if (word.length < 3 || !isWord(word)) return 0;
    const tiles = state.selection.map(({ c, r }) => state.columns[c][r]);
    return wordPoints(tiles, word.length, 1);
  }

  function beginSelection(c, r) {
    if (state.mode !== 'play' || tileAt(c, r) === null) return false;
    state.selection = [{ c, r }];
    return true;
  }

  function extendSelection(c, r) {
    const selection = state.selection;
    if (selection.length === 0) return beginSelection(c, r);
    const last = selection[selection.length - 1];
    if (last.c === c && last.r === r) return true;
    const before = selection[selection.length - 2];
    if (before !== undefined && before.c === c && before.r === r) {
      selection.pop();
      return true;
    }
    if (selection.some((cell) => cell.c === c && cell.r === r)) return false;
    if (Math.abs(c - last.c) > 1 || Math.abs(r - last.r) > 1) return false;
    if (tileAt(c, r) === null) return false;
    selection.push({ c, r });
    return true;
  }

  function submitSelection() {
    const word = selectionWord();
    if (word.length < 3) {
      state.selection = [];
      return 0;
    }
    if (!isWord(word)) {
      state.selection = [];
      return EVENT_INVALID;
    }
    const cells = state.selection;
    state.selection = [];
    state.wordsFound += 1;
    if (word.length > state.longestWord.length) state.longestWord = word;
    state.lastMult = 1;
    startWave(cells, word, 1);
    return EVENT_WORD;
  }

  /** Keyboard play: a letter key reaches for a tile, next to the path's end when there is one. */
  function typeLetter(letter) {
    if (state.mode !== 'play') return false;
    const selection = state.selection;
    if (selection.length === 0) {
      for (let c = 0; c < GRID.cols; c += 1) {
        for (let r = state.columns[c].length - 1; r >= 0; r -= 1) {
          if (state.columns[c][r].letter === letter) return beginSelection(c, r);
        }
      }
      return false;
    }
    const last = selection[selection.length - 1];
    for (const [dc, dr] of NEIGHBOURS) {
      const c = last.c + dc;
      const r = last.r + dr;
      const tile = tileAt(c, r);
      if (tile !== null && tile.letter === letter && !selection.some((cell) => cell.c === c && cell.r === r)) {
        selection.push({ c, r });
        return true;
      }
    }
    return false;
  }

  function backspace() {
    state.selection.pop();
  }

  function clearSelection() {
    state.selection = [];
  }

  // ---- setting up a game ----

  /** The best word path on the board right now (longest, then worth most), or null. */
  function findPathWord() {
    let best = null;
    const visit = (c, r, path, text) => {
      if (text.length >= 3 && isWord(text)) {
        const tiles = path.map((cell) => state.columns[cell.c][cell.r]);
        const points = wordPoints(tiles, text.length, 1);
        if (best === null || text.length > best.word.length || (text.length === best.word.length && points > best.points)) {
          best = { path: [...path], word: text, points };
        }
      }
      if (text.length >= 8) return;
      const last = path[path.length - 1];
      for (const [dc, dr] of NEIGHBOURS) {
        const nc = last.c + dc;
        const nr = last.r + dr;
        const tile = tileAt(nc, nr);
        if (tile === null) continue;
        if (path.some((cell) => cell.c === nc && cell.r === nr)) continue;
        const next = text + tile.letter;
        if (!isPrefix(next)) continue;
        path.push({ c: nc, r: nr });
        visit(nc, nr, path, next);
        path.pop();
      }
    };
    for (let c = 0; c < GRID.cols; c += 1) {
      for (let r = 0; r < state.columns[c].length; r += 1) {
        visit(c, r, [{ c, r }], state.columns[c][r].letter);
      }
    }
    return best;
  }

  /** A path that spells exactly `word`, or null: used to stage the screenshot scenes. */
  function findPathFor(word) {
    let found = null;
    const visit = (path, index) => {
      if (found !== null) return;
      if (index === word.length) {
        found = [...path];
        return;
      }
      const last = path[path.length - 1];
      for (const [dc, dr] of NEIGHBOURS) {
        const nc = last.c + dc;
        const nr = last.r + dr;
        const tile = tileAt(nc, nr);
        if (tile === null || tile.letter !== word[index]) continue;
        if (path.some((cell) => cell.c === nc && cell.r === nr)) continue;
        path.push({ c: nc, r: nr });
        visit(path, index + 1);
        path.pop();
        if (found !== null) return;
      }
    };
    for (let c = 0; c < GRID.cols && found === null; c += 1) {
      for (let r = 0; r < state.columns[c].length && found === null; r += 1) {
        if (state.columns[c][r].letter === word[0]) visit([{ c, r }], 1);
      }
    }
    return found;
  }

  function reroll(cells) {
    for (const { c, r } of cells) {
      const column = state.columns[c];
      const letters = column.map((t) => t.letter);
      letters[r] = '';
      column[r] = makeTile(letters.filter((l) => l !== ''));
    }
  }

  function reset() {
    state.columns = [];
    for (let c = 0; c < GRID.cols; c += 1) {
      const column = [];
      for (let r = 0; r < GRID.startRows; r += 1) column.push(makeTile(column.map((t) => t.letter)));
      state.columns.push(column);
    }
    state.score = 0;
    state.wordsFound = 0;
    state.bestMult = 1;
    state.longestWord = '';
    state.over = false;
    state.mode = 'play';
    state.selection = [];
    state.quakeIn = QUAKE.firstWait;
    state.quakeWait = QUAKE.firstWait;
    state.warned = false;
    state.boom = null;
    state.boomInfo = null;
    state.feed = [];
    state.banner = { text: '', t: 0 };
    state.lastMult = 0;
    // A fresh board must start quiet (no word already spelled) but playable (one to find).
    for (let tries = 0; tries < 60; tries += 1) {
      const chain = scanChains();
      if (chain !== null) {
        reroll(chain.cells);
        continue;
      }
      if (findPathWord() !== null) break;
      const c = Math.floor(random() * GRID.cols);
      const r = Math.floor(random() * state.columns[c].length);
      reroll([{ c, r }]);
    }
  }

  reset();
  return {
    state, reset, step,
    tileAt, selectionWord, selectionPoints,
    beginSelection, extendSelection, submitSelection,
    typeLetter, backspace, clearSelection,
    findPathWord, findPathFor, scanChains,
  };
}
