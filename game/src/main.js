// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the tile pattern. ?shot=start|play|chain|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_INVALID, EVENT_OVER, EVENT_QUAKE, EVENT_WARN, EVENT_WORD, tileCentre } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';
import { PALETTE } from './config.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

/** Burst particles and a floating score where a wave of tiles just detonated. */
function celebrate(info) {
  for (const tile of info.tiles) {
    const centre = tileCentre(tile.c, tile.r);
    renderer.burst(centre.x, centre.y, tile.gold ? PALETTE.tileGold : PALETTE.tile, 9, [tile.letter]);
  }
  renderer.popup(info.x, info.y - 14, `+${info.points}`, {
    color: info.mult >= 2 ? PALETTE.chain : PALETTE.text,
    size: info.mult >= 2 ? 38 : 30,
  });
}

function runShot(name) {
  const scene = stageShot(name, world);
  for (const info of scene.effects) celebrate(info);
  const hud = { word: world.selectionWord(), points: world.selectionPoints(), valid: world.selectionPoints() > 0 };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, hud);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let lastBoomInfo = null;

  // Screen readers (and anyone watching the page's text) hear the screen changes and events.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    lastBoomInfo = null;
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Spell a word of three or more letters.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${world.state.score}. Best ${best}.`);
  }

  function submitSelection() {
    const events = world.submitSelection();
    if (events & EVENT_WORD) announce(`Detonating ${world.state.feed.length > 0 ? '' : ''}a word.`);
    else if (events & EVENT_INVALID) {
      audio.invalid();
      renderer.shake(3);
      announce('Not a word.');
    }
  }

  const input = createInput(
    canvas,
    (x, y) => renderer.pick(x, y, world.state),
    {
      onPress(cell) {
        audio.unlock();
        if (screen !== SCREEN_PLAY) {
          startGame();
          return;
        }
        if (world.beginSelection(cell.c, cell.r)) audio.select();
      },
      onDrag(cell) {
        if (screen !== SCREEN_PLAY) return;
        const before = world.state.selection.length;
        world.extendSelection(cell.c, cell.r);
        if (world.state.selection.length !== before) audio.select();
      },
      onRelease() {
        if (screen === SCREEN_PLAY && world.state.selection.length > 0) submitSelection();
      },
      onLetter(letter) {
        audio.unlock();
        if (screen === SCREEN_PLAY && world.typeLetter(letter)) audio.select();
      },
      onBackspace() {
        if (screen === SCREEN_PLAY) world.backspace();
      },
    },
  );

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      announce(audio.toggleMute() ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      } else if (screen === SCREEN_PLAY && world.state.selection.length > 0) submitSelection();
    } else if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
  }

  function stepWorld() {
    const events = world.step(STEP);
    const info = world.state.boomInfo;
    if (info !== null && info !== lastBoomInfo) {
      lastBoomInfo = info;
      celebrate(info);
      if (info.mult >= 2) {
        audio.chain(info.mult);
        renderer.shake(3);
        announce(`Chain x${info.mult}! ${info.word.toUpperCase()} plus ${info.points}.`);
      } else {
        audio.pop();
      }
    }
    if (events & EVENT_QUAKE) {
      audio.quake();
      renderer.shake(5);
      announce('Quake! A new row rises.');
    } else if (events & EVENT_WARN) {
      audio.warn();
      announce('Quake coming.');
    }
    if (events & EVENT_OVER) {
      audio.over();
      renderer.shake(9);
      endGame();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const frameSeconds = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      accumulator += frameSeconds;
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        stepWorld();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.update(frameSeconds);
    const hud = { word: world.selectionWord(), points: world.selectionPoints(), valid: world.selectionPoints() > 0 };
    renderer.draw(world.state, screen, best, hud);
  }

  // Leaving the tab pauses a running game rather than letting the towers grow unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('WORDQUAKE. Spell a word, start an earthquake. Press Space or click to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

// A testing hook, present only when the page is opened with ?debug=1: it lets an automated
// play-test reach the world and drive a real game. Ordinary play never sets it.
if (params.get('debug')) window.__wordquake = { world };
