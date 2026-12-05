// Every tuning number and colour for WORDQUAKE in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The stack: COLS towers of letter tiles, each at most MAX_ROWS high. A quake that finds a
 *  full tower topples it and ends the game. Play starts with START_ROWS tiles in each tower. */
export const GRID = { cols: 8, maxRows: 9, startRows: 5, cell: 70, tile: 62 };

/** Where the board sits in the field: centred, its base near the bottom. */
export const BOARD = { x: (FIELD.width - GRID.cols * GRID.cell) / 2, baseY: 668 };

/** Seconds between quakes. The wait shrinks as more words are detonated, to a floor. */
export const QUAKE = { firstWait: 12, startWait: 11, minWait: 5, wordsPerStep: 6, warnAt: 1.2 };

/** How long a wave of tiles flashes before it bursts, and the pause before the chain scan. */
export const BOOM = { flashSeconds: 0.24, settleSeconds: 0.16 };

/** Scoring: a word scores (letter values + LENGTH_BONUS per letter past the third), times the
 *  chain multiplier: your own word is x1, the first chain it sets off is x2, then x3, ... */
export const SCORE = { lengthBonus: 5, maxChainShown: 9 };

/** Chance that a fresh tile is golden and worth double. */
export const GOLD_CHANCE = 0.045;

export const PALETTE = {
  backdrop: '#120d18',
  skyTop: '#241631',
  skyBottom: '#170f22',
  ground: '#0d0912',
  panel: '#2b1d3d',
  panelEdge: '#4a3566',
  tile: '#f3e5c3',
  tileEdge: '#c9ae7e',
  tileGold: '#ffd94d',
  tileGoldEdge: '#d9a41c',
  letter: '#33231a',
  letterRare: '#0f5f6e',
  path: '#ffe45e',
  danger: '#ff5347',
  chain: '#ff9f2e',
  text: '#f5efe4',
  muted: '#b3a6c4',
  good: '#7be382',
  bad: '#ff7a6e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordquake.best';
