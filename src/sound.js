// Short synthesised sounds: no audio file to load.
let context = null;
let enabled = true;

export const setSound = (on) => (enabled = on);

function note(frequency, { at = 0, length = 0.12, type = "sine", volume = 0.08, to = frequency } = {}) {
  if (!enabled) return;
  // Browsers only allow sound after a click, and every sound here follows one.
  context ??= new AudioContext();
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}

export const sounds = {
  click: () => note(520, { length: 0.05, type: "triangle" }),
  /** One tick for a few tokens, while a result is being written in the window. */
  write(seconds) {
    for (let at = 0; at < seconds; at += 0.045) note(700 + Math.random() * 500, { at, length: 0.025, type: "square", volume: 0.012 });
  },
  full() {
    note(150, { length: 0.16, type: "sawtooth", volume: 0.06 });
    note(110, { at: 0.17, length: 0.26, type: "sawtooth", volume: 0.06 });
  },
  forget: () => note(620, { length: 0.28, to: 90, type: "triangle" }),
  summarise: () => note(240, { length: 0.22, to: 760, type: "triangle" }),
  star: (index, at) => note([523, 659, 784][index], { at, length: 0.4, type: "triangle", volume: 0.11 }),
  win: (at) => [1047, 1319, 1568].forEach((f, i) => note(f, { at: at + i * 0.09, length: 0.5, volume: 0.07 })),
  /** Neon lights coming on: two flickers, then a hum. */
  lights() {
    for (const at of [0.35, 0.5, 0.75]) note(1900, { at, length: 0.03, type: "square", volume: 0.02 });
    note(120, { at: 0.8, length: 0.9, type: "triangle", volume: 0.05 });
  },
  fail(at = 0) {
    note(330, { at, length: 0.25, to: 290, type: "triangle", volume: 0.1 });
    note(247, { at: at + 0.26, length: 0.55, to: 165, type: "triangle", volume: 0.1 });
  },
};
