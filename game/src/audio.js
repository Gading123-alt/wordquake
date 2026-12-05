// Sound from nothing but oscillators: short WebAudio blips, a rising pop for each word, an
// arpeggio that climbs with the chain multiplier, a low rumble for a quake. No audio files.
// The context is created on the first user gesture, as browsers require.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, seconds, { type = 'sine', gain = 0.12, delay = 0, slideTo = null } = {}) {
    if (muted) return;
    const ctx = ensure();
    if (ctx === null) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    /** Call from any click or key press: browsers unlock audio only after a gesture. */
    unlock() {
      ensure();
    },
    select() {
      tone(660, 0.05, { type: 'triangle', gain: 0.05 });
    },
    pop() {
      tone(320, 0.16, { type: 'triangle', gain: 0.16, slideTo: 640 });
    },
    chain(mult) {
      const base = 420 + mult * 60;
      tone(base, 0.12, { type: 'triangle', gain: 0.14 });
      tone(base * 1.25, 0.12, { type: 'triangle', gain: 0.14, delay: 0.07 });
      tone(base * 1.5, 0.2, { type: 'triangle', gain: 0.16, delay: 0.14 });
    },
    quake() {
      tone(58, 0.5, { type: 'sawtooth', gain: 0.2, slideTo: 38 });
      tone(43, 0.5, { type: 'square', gain: 0.1, delay: 0.05, slideTo: 30 });
    },
    warn() {
      tone(880, 0.07, { type: 'square', gain: 0.06 });
      tone(880, 0.07, { type: 'square', gain: 0.06, delay: 0.12 });
    },
    invalid() {
      tone(150, 0.15, { type: 'square', gain: 0.08, slideTo: 110 });
    },
    over() {
      tone(392, 0.25, { type: 'triangle', gain: 0.14 });
      tone(311, 0.25, { type: 'triangle', gain: 0.14, delay: 0.22 });
      tone(233, 0.5, { type: 'triangle', gain: 0.16, delay: 0.44 });
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
