// The screenshot scenes behind ?shot=start|play|chain|end. Each one plays the real rules
// forward from a fresh world: a simple bot spells the best word it can find, submits it and
// lets the waves resolve, so every frame is what a real game looks like and the same seed
// always gives the same frame. The chain scene hunts for a board where one word sets off a
// chain reaction, then replays it and freezes the moment a chain wave bursts.
import { STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Step the world until it is back in play (or over), watching each step if asked. */
function resolveFully(world, watch = null) {
  let guard = 0;
  while (world.state.mode !== 'play' && world.state.mode !== 'over' && guard < 3000) {
    world.step(STEP);
    if (watch !== null) watch(world.state);
    guard += 1;
  }
}

/** Spell a found path with the real selection calls and submit it. */
function submitPath(world, path) {
  world.beginSelection(path[0].c, path[0].r);
  for (let i = 1; i < path.length; i += 1) world.extendSelection(path[i].c, path[i].r);
  return world.submitSelection();
}

/** Play `count` words as the bot would: always the best path on the board. */
function playBotWords(world, count) {
  for (let i = 0; i < count; i += 1) {
    const found = world.findPathWord();
    if (found === null) return;
    submitPath(world, found.path);
    resolveFully(world);
  }
}

function snapshot(world) {
  const s = world.state;
  return {
    columns: s.columns.map((column) => column.map((tile) => ({ ...tile, fall: 0 }))),
    score: s.score,
    wordsFound: s.wordsFound,
    bestMult: s.bestMult,
    longestWord: s.longestWord,
    feed: [...s.feed],
    quakeIn: s.quakeIn,
    quakeWait: s.quakeWait,
  };
}

function restore(world, snap) {
  const s = world.state;
  s.columns = snap.columns.map((column) => column.map((tile) => ({ ...tile })));
  s.score = snap.score;
  s.wordsFound = snap.wordsFound;
  s.bestMult = snap.bestMult;
  s.longestWord = snap.longestWord;
  s.feed = [...snap.feed];
  s.quakeIn = snap.quakeIn;
  s.quakeWait = snap.quakeWait;
  s.mode = 'play';
  s.boom = null;
  s.boomInfo = null;
  s.selection = [];
  s.banner = { text: '', t: 0 };
  s.lastMult = 0;
  s.over = false;
}

/**
 * Find a moment worth freezing: play a few words in, then try word after word until one of
 * them sets off a chain of x2 or more; restore the board to just before that word and replay
 * it, stopping the instant the chain wave bursts. Returns the boom info, or null.
 */
function stageChain(world) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    world.reset();
    playBotWords(world, 3 + (attempt % 3));
    for (let tries = 0; tries < 6; tries += 1) {
      const found = world.findPathWord();
      if (found === null) break;
      const snap = snapshot(world);
      let maxMult = 1;
      submitPath(world, found.path);
      resolveFully(world, (state) => {
        if (state.boomInfo !== null && state.boomInfo.mult > maxMult) maxMult = state.boomInfo.mult;
      });
      if (maxMult < 2) continue;
      // Replay the same word on the same board, and freeze as its chain wave bursts.
      restore(world, snap);
      submitPath(world, found.path);
      let guard = 0;
      while (guard < 3000) {
        world.step(STEP);
        guard += 1;
        const info = world.state.boomInfo;
        if (info !== null && info.mult >= 2 && world.state.mode === 'settle') break;
      }
      world.state.banner.t = Math.max(world.state.banner.t, 1.05);
      return world.state.boomInfo;
    }
  }
  return null;
}

/**
 * Set `world` to the named scene and return the screen to draw over it, the best score to
 * show, and any burst effects to prime the renderer with.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    world.reset();
    playBotWords(world, 5);
    const found = world.findPathWord();
    if (found !== null) {
      world.beginSelection(found.path[0].c, found.path[0].r);
      for (let i = 1; i < found.path.length; i += 1) world.extendSelection(found.path[i].c, found.path[i].r);
    }
    return { screen: SCREEN_PLAY, best: world.state.score, effects: [] };
  }
  if (name === 'chain') {
    const info = stageChain(world);
    if (info !== null) return { screen: SCREEN_PLAY, best: world.state.score, effects: [info] };
    return stageShot('play', world);
  }
  if (name === 'end') {
    world.reset();
    playBotWords(world, 4);
    let guard = 0;
    while (!world.state.over && guard < 20000) {
      if (world.state.mode === 'play') world.state.quakeIn = 0;
      world.step(STEP);
      guard += 1;
    }
    // Let the last quake's row finish rising, and clear any chain banner, before the frame.
    for (let i = 0; i < 40; i += 1) world.step(STEP);
    world.state.banner.t = 0;
    return { screen: SCREEN_OVER, best: world.state.score, effects: [] };
  }
  world.reset();
  return { screen: SCREEN_TITLE, best: 0, effects: [] };
}
