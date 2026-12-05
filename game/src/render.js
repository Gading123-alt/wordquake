// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred. WORDQUAKE is drawn in flat shapes and
// canvas text: parchment letter tiles on a dark volcanic field, a glowing fault line under
// the towers, the player's path lit up across the tiles, and panels that carry the rules —
// the how-to panel on the title screen, and a short "the twist" panel beside the board, so
// anyone looking at a still frame can see how the game works.
import { BOARD, FIELD, FONT, GRID, PALETTE } from './config.js';
import { createRandom } from './random.js';
import { tileCentre } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const DANGER_ROWS = GRID.maxRows - 2;

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const particles = [];
  const popups = [];
  let shakeT = 0;
  let shakeMag = 0;
  let time = 0;

  // A fixed starfield of dust motes over the volcanic dark, the same on every visit.
  const motes = [];
  {
    const random = createRandom(20261206);
    for (let i = 0; i < 90; i += 1) {
      motes.push({ x: random() * FIELD.width, y: random() * FIELD.height, r: 1 + random() * 2, a: 0.05 + random() * 0.16 });
    }
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align = 'left', weight = 400) {
    const key = `${weight}:${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight} ${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  // ---- effects the game loop feeds ----

  function burst(x, y, color, count = 14, letters = []) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 90 + Math.random() * 320;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        t: 0, life: 0.55 + Math.random() * 0.5,
        color, size: 3 + Math.random() * 5,
        letter: letters.length > 0 && i < letters.length ? letters[i] : null,
      });
    }
  }

  function popup(x, y, value, { color = PALETTE.text, size = 30 } = {}) {
    popups.push({ x, y, value, color, size, t: 0, life: 1.0 });
  }

  function shake(magnitude) {
    shakeMag = Math.max(shakeMag, magnitude);
    shakeT = 0.35;
  }

  function update(dt) {
    time += dt;
    if (shakeT > 0) shakeT = Math.max(0, shakeT - dt);
    if (shakeT === 0) shakeMag = 0;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.t += dt;
      if (p.t >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.vy += 950 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let i = popups.length - 1; i >= 0; i -= 1) {
      const p = popups[i];
      p.t += dt;
      p.y -= 44 * dt;
      if (p.t >= p.life) popups.splice(i, 1);
    }
  }

  // ---- the field ----

  function drawBackdrop() {
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(1, PALETTE.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = '#ffffff';
    for (const mote of motes) {
      context.globalAlpha = mote.a;
      context.beginPath();
      context.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    // The ground and its glowing fault line, the crack the quakes come from.
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, BOARD.baseY, FIELD.width, FIELD.height - BOARD.baseY);
    const fault = context.createLinearGradient(BOARD.x - 60, 0, BOARD.x + GRID.cols * GRID.cell + 60, 0);
    fault.addColorStop(0, 'rgba(255,83,71,0)');
    fault.addColorStop(0.5, 'rgba(255,120,40,0.95)');
    fault.addColorStop(1, 'rgba(255,83,71,0)');
    context.fillStyle = fault;
    context.fillRect(BOARD.x - 60, BOARD.baseY, GRID.cols * GRID.cell + 120, 3);
  }

  function drawDangerLine(state) {
    const tall = state.columns.some((column) => column.length >= DANGER_ROWS);
    const y = BOARD.baseY - GRID.maxRows * GRID.cell;
    context.save();
    context.strokeStyle = tall ? PALETTE.danger : 'rgba(255,83,71,0.35)';
    context.lineWidth = 2;
    context.setLineDash([10, 8]);
    if (tall) context.lineDashOffset = -time * 30;
    context.beginPath();
    context.moveTo(BOARD.x - 8, y);
    context.lineTo(BOARD.x + GRID.cols * GRID.cell + 8, y);
    context.stroke();
    context.restore();
    if (tall) {
      context.textBaseline = 'bottom';
      text('DANGER LINE', BOARD.x + GRID.cols * GRID.cell + 14, y + 4, 17, PALETTE.danger, 'left', 700);
    }
  }

  function drawTiles(state) {
    const flashing = new Set();
    if (state.boom !== null) for (const cell of state.boom.cells) flashing.add(`${cell.c},${cell.r}`);
    const selected = new Map();
    state.selection.forEach((cell, index) => selected.set(`${cell.c},${cell.r}`, index));

    // The lit path under the tiles, joining the centres of the spelled word.
    if (state.selection.length > 1) {
      context.save();
      context.strokeStyle = PALETTE.path;
      context.globalAlpha = 0.5;
      context.lineWidth = 13;
      context.lineJoin = 'round';
      context.lineCap = 'round';
      context.shadowColor = PALETTE.path;
      context.shadowBlur = 16;
      context.beginPath();
      state.selection.forEach((cell, index) => {
        const centre = tileCentre(cell.c, cell.r);
        if (index === 0) context.moveTo(centre.x, centre.y);
        else context.lineTo(centre.x, centre.y);
      });
      context.stroke();
      context.restore();
    }

    for (let c = 0; c < GRID.cols; c += 1) {
      const column = state.columns[c];
      for (let r = 0; r < column.length; r += 1) {
        const tile = column[r];
        const key = `${c},${r}`;
        const x = BOARD.x + c * GRID.cell + (GRID.cell - GRID.tile) / 2;
        const y = BOARD.baseY - (r + 1) * GRID.cell + (GRID.cell - GRID.tile) / 2 - tile.fall;
        const isFlashing = flashing.has(key);
        const order = selected.get(key);
        context.save();
        if (isFlashing) {
          const phase = 1 + 0.1 * Math.sin(time * 46);
          context.translate(x + GRID.tile / 2, y + GRID.tile / 2);
          context.scale(phase, phase);
          context.translate(-(x + GRID.tile / 2), -(y + GRID.tile / 2));
        }
        context.fillStyle = order !== undefined ? PALETTE.path : tile.gold ? PALETTE.tileGold : PALETTE.tile;
        context.strokeStyle = tile.gold ? PALETTE.tileGoldEdge : PALETTE.tileEdge;
        context.lineWidth = 2;
        roundRect(context, x, y, GRID.tile, GRID.tile, 11);
        context.fill();
        context.stroke();
        if (isFlashing) {
          context.fillStyle = 'rgba(255,255,255,0.55)';
          roundRect(context, x, y, GRID.tile, GRID.tile, 11);
          context.fill();
        }
        context.textBaseline = 'middle';
        text(
          tile.letter.toUpperCase(),
          x + GRID.tile / 2,
          y + GRID.tile / 2 + 1,
          34,
          tile.value >= 8 ? PALETTE.letterRare : PALETTE.letter,
          'center',
          800,
        );
        context.textBaseline = 'alphabetic';
        text(String(tile.gold ? tile.value * 2 : tile.value), x + GRID.tile - 8, y + GRID.tile - 7, 15, PALETTE.letter, 'right', 700);
        if (tile.gold) text('*', x + 8, y + 17, 17, PALETTE.letter, 'left', 800);
        if (order !== undefined) {
          context.fillStyle = PALETTE.letter;
          context.beginPath();
          context.arc(x + 13, y + 13, 10, 0, Math.PI * 2);
          context.fill();
          context.textBaseline = 'middle';
          text(String(order + 1), x + 13, y + 14, 13, PALETTE.path, 'center', 800);
          context.textBaseline = 'alphabetic';
        }
        context.restore();
      }
    }
  }

  function drawHud(state, best) {
    context.textBaseline = 'top';
    text(`SCORE ${state.score}`, 24, 16, 27, PALETTE.text, 'left', 700);
    text(`WORDS ${state.wordsFound}`, FIELD.width / 2, 16, 27, PALETTE.text, 'center', 700);
    text(`BEST ${best}`, FIELD.width - 24, 16, 27, PALETTE.text, 'right', 700);
    // The quake meter along the bottom: it fills toward the next quake and burns red late.
    const x0 = BOARD.x;
    const width = GRID.cols * GRID.cell;
    const fraction = Math.min(1, Math.max(0, 1 - state.quakeIn / state.quakeWait));
    context.textBaseline = 'alphabetic';
    text('NEXT QUAKE', x0, 706, 16, state.warned ? PALETTE.danger : PALETTE.muted, 'left', 700);
    context.fillStyle = 'rgba(255,255,255,0.14)';
    roundRect(context, x0 + 118, 692, width - 118, 13, 6);
    context.fill();
    context.fillStyle = state.warned ? PALETTE.danger : PALETTE.chain;
    if (fraction > 0.01) {
      roundRect(context, x0 + 118, 692, (width - 118) * fraction, 13, 6);
      context.fill();
    }
  }

  function drawWordPanel(state, hud) {
    const x = 20;
    const y = 120;
    const width = 316;
    context.fillStyle = 'rgba(20,12,30,0.72)';
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    roundRect(context, x, y, width, 296, 14);
    context.fill();
    context.stroke();
    context.textBaseline = 'top';
    text('YOUR WORD', x + 20, y + 16, 19, PALETTE.muted, 'left', 700);
    if (hud.word.length === 0) {
      text('Drag across tiles,', x + 20, y + 52, 22, PALETTE.text);
      text('or type the letters.', x + 20, y + 82, 22, PALETTE.text);
    } else {
      text(hud.word.toUpperCase(), x + 20, y + 50, 37, PALETTE.text, 'left', 800);
      if (hud.word.length < 3) text('Words need 3+ letters', x + 20, y + 100, 20, PALETTE.muted);
      else if (hud.valid) text(`Detonates for ${hud.points} points`, x + 20, y + 100, 20, PALETTE.good, 'left', 700);
      else text('Not a word — try another path', x + 20, y + 100, 20, PALETTE.bad);
    }
    text('WHAT HAPPENED', x + 20, y + 146, 19, PALETTE.muted, 'left', 700);
    state.feed.forEach((line, index) => {
      text(line, x + 20, y + 178 + index * 26, 19, index === 0 ? PALETTE.text : PALETTE.muted);
    });
    if (state.feed.length === 0) text('Nothing yet. Make a word!', x + 20, y + 178, 19, PALETTE.muted);
  }

  function drawTwistPanel() {
    const x = FIELD.width - 336;
    const y = 120;
    const width = 316;
    context.fillStyle = 'rgba(20,12,30,0.72)';
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 1;
    roundRect(context, x, y, width, 296, 14);
    context.fill();
    context.stroke();
    context.textBaseline = 'top';
    text('THE TWIST', x + 20, y + 16, 19, PALETTE.chain, 'left', 700);
    const lines = [
      'Your word detonates. The tiles',
      'above it crash down — and if they',
      'land spelling new words, those',
      'detonate too: CHAIN x2, x3, x4…',
      '',
      'CONTROLS',
      'Drag or type: spell a word',
      'Release or Enter: detonate it',
      'Backspace: unpick · P: pause',
      'M: sound on/off',
      'Gold tiles pay double',
    ];
    lines.forEach((line, index) => {
      const heading = line === 'CONTROLS';
      text(line, x + 20, y + 48 + index * 22, heading ? 17 : 19, heading ? PALETTE.chain : PALETTE.text, 'left', heading ? 700 : 400);
    });
  }

  function drawBanner(state) {
    if (state.banner.t <= 0) return;
    const scale = 1 + 0.25 * Math.min(1, state.banner.t);
    context.save();
    context.translate(FIELD.width / 2, 168);
    context.scale(scale, scale);
    context.globalAlpha = Math.min(1, state.banner.t / 0.25);
    context.textBaseline = 'middle';
    context.textAlign = 'center';
    context.lineWidth = 10;
    context.strokeStyle = 'rgba(20,8,0,0.85)';
    const label = state.banner.text;
    context.font = `800 66px ${FONT}`;
    context.strokeText(label, 0, 0);
    text(label, 0, 0, 66, PALETTE.chain, 'center', 800);
    context.restore();
    context.textBaseline = 'alphabetic';
  }

  function drawEffects() {
    for (const p of particles) {
      context.globalAlpha = Math.max(0, 1 - p.t / p.life);
      if (p.letter !== null) {
        context.textBaseline = 'middle';
        text(p.letter.toUpperCase(), p.x, p.y, 22, p.color, 'center', 800);
        context.textBaseline = 'alphabetic';
      } else {
        context.fillStyle = p.color;
        context.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    context.globalAlpha = 1;
    for (const p of popups) {
      context.globalAlpha = Math.max(0, 1 - (p.t / p.life) ** 2);
      context.textBaseline = 'middle';
      text(p.value, p.x, p.y, p.size, p.color, 'center', 800);
      context.textBaseline = 'alphabetic';
    }
    context.globalAlpha = 1;
  }

  function drawPanel(title, lines, prompt, titleColor = PALETTE.text) {
    // Dim the field first, so the board behind the panel never fights its text.
    context.fillStyle = 'rgba(8,5,14,0.58)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const width = 760;
    const lineHeight = 31;
    const height = 118 + lines.length * lineHeight + 74;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2 - 10;
    context.fillStyle = 'rgba(30,19,46,0.94)';
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(context, x, y, width, height, 20);
    context.fill();
    context.stroke();
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 76, 56, titleColor, 'center', 800);
    lines.forEach((line, index) => {
      text(line, FIELD.width / 2, y + 122 + index * lineHeight, 22, PALETTE.muted, 'center');
    });
    const pulse = 0.75 + 0.25 * Math.sin(time * 4);
    context.globalAlpha = pulse;
    text(prompt, FIELD.width / 2, y + height - 30, 25, PALETTE.chain, 'center', 700);
    context.globalAlpha = 1;
  }

  const TITLE_LINES = [
    'Spell a word. Start an earthquake.',
    'Drag across neighbouring tiles — or just type — to spell 3+ letters.',
    'Your word DETONATES and the tiles above crash down.',
    'If the fallen tiles land spelling new words, they detonate too:',
    'CHAIN x2, x3, x4… the longer the chain, the bigger the score.',
    'But every few seconds a QUAKE shoves a new row up from below.',
    'A tower at the red line when it hits falls. Gold tiles pay double.',
  ];

  /** Paint one frame: the field, then the HUD and panels for the screen the game is on. */
  function draw(state, screen, best, hud) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    let dx = 0;
    let dy = 0;
    if (shakeT > 0) {
      dx = (Math.random() * 2 - 1) * shakeMag * (shakeT / 0.35);
      dy = (Math.random() * 2 - 1) * shakeMag * (shakeT / 0.35);
    }
    context.setTransform(view.scale, 0, 0, view.scale, view.x + dx * view.scale, view.y + dy * view.scale);
    drawBackdrop();
    drawDangerLine(state);
    drawTiles(state);
    drawEffects();
    if (screen === SCREEN_TITLE) {
      drawPanel('WORDQUAKE', TITLE_LINES, 'Click or press Space to play', PALETTE.chain);
      return;
    }
    drawHud(state, best);
    drawWordPanel(state, hud);
    drawTwistPanel();
    drawBanner(state);
    if (screen === SCREEN_PAUSED) drawPanel('Paused', ['The towers will wait for you.'], 'Press P to resume');
    else if (screen === SCREEN_OVER) {
      drawPanel('THE TOWER FELL', [
        `Score ${state.score}   ·   Best ${best}`,
        `Words detonated: ${state.wordsFound}`,
        state.longestWord !== '' ? `Longest word: ${state.longestWord.toUpperCase()}` : 'Longest word: —',
        state.bestMult >= 2 ? `Biggest chain: x${state.bestMult}` : 'Biggest chain: none — set one off!',
        '',
      ], 'Click or press Space to play again', PALETTE.danger);
    }
  }

  /** Turn a pointer position into a board cell {c, r}, or null when it misses every tile. */
  function pick(clientX, clientY, state) {
    const ratio = window.devicePixelRatio || 1;
    const fx = (clientX * ratio - view.x) / view.scale;
    const fy = (clientY * ratio - view.y) / view.scale;
    const c = Math.floor((fx - BOARD.x) / GRID.cell);
    const r = Math.floor((BOARD.baseY - fy) / GRID.cell);
    if (c < 0 || c >= GRID.cols || r < 0) return null;
    if (state === undefined || state.columns[c] === undefined || r >= state.columns[c].length) return null;
    return { c, r };
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, pick, burst, popup, shake, update };
}
