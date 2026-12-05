// Keyboard and pointer input. Dragging across tiles (or typing letters) builds the word
// path through callbacks; one-shot presses (start or restart, pause, mute) are queued as
// bit flags and taken once by the loop, so a press between two frames is never lost and
// never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

/**
 * `pick(clientX, clientY)` turns a pointer position into a board cell {c, r} or null.
 * `hands` receives the path-building gestures: onPress(cell), onDrag(cell), onRelease().
 */
export function createInput(canvas, pick, hands) {
  let actions = 0;
  let dragging = false;

  canvas.addEventListener('pointerdown', (event) => {
    const cell = pick(event.clientX, event.clientY);
    if (cell !== null) {
      dragging = true;
      canvas.setPointerCapture(event.pointerId);
      hands.onPress(cell);
    } else {
      actions |= ACTION_CONFIRM;
    }
    event.preventDefault();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const cell = pick(event.clientX, event.clientY);
    if (cell !== null) hands.onDrag(cell);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    hands.onRelease();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (event.code === 'Backspace') {
      hands.onBackspace();
    } else if (/^Key[A-Z]$/.test(event.code)) {
      hands.onLetter(event.code.slice(3).toLowerCase());
    } else return;
    event.preventDefault();
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
