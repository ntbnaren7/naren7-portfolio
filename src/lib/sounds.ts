// The site's sounds: short retro-Mac blips, synthesised with the Web Audio
// API so there are no audio files to ship. A speaker button on the profile
// banner mutes them; the choice is remembered. Browsers only allow sound
// after the visitor has touched the page, so nothing plays before that.

const storeKey = "portfolio-sound";
const listeners = new Set<() => void>();
let context: AudioContext | undefined;
let unlocked = false;

function read() {
  try {
    return localStorage.getItem(storeKey) !== "off";
  } catch {
    return true;
  }
}
let enabled = typeof localStorage === "undefined" ? true : read();

export const soundEnabled = () => enabled;

export function setSoundEnabled(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(storeKey, on ? "on" : "off");
  } catch {
    /* It still applies for this visit. */
  }
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function unlock() {
  if (unlocked) return;
  unlocked = true;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (Ctor) context = new Ctor();
  void loadClicks();
  void context?.resume().then(flushPending);
}

// The button click is a recorded click sound (see
// public/sounds/CREDITS.txt).
let clicks: AudioBuffer[] = [];
async function loadClicks() {
  const ctx = context;
  if (!ctx) return;
  for (const file of ["click.wav"]) {
    try {
      const response = await fetch(`/sounds/${file}`);
      clicks.push(await ctx.decodeAudioData(await response.arrayBuffer()));
    } catch {
      /* The synthesised tap below stands in. */
    }
  }
}
let lastTake = -1;
function sample({ ctx, out }: Out, rate: number, gain: number) {
  let take = Math.floor(Math.random() * clicks.length);
  if (take === lastTake) take = (take + 1) % clicks.length;
  lastTake = take;
  const source = ctx.createBufferSource();
  source.buffer = clicks[take];
  source.playbackRate.value = rate;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(amp).connect(out);
  source.start();
}
if (typeof window !== "undefined") {
  for (const type of ["pointerdown", "keydown", "touchstart"]) {
    window.addEventListener(type, unlock, { once: true, passive: true });
  }
}

export type Out = { ctx: BaseAudioContext; out: AudioNode };

/**
 * The output chain every sound goes through: a touch of gain, a low-pass that
 * takes the sting off any hard edges, and a compressor so a stack of sounds
 * can never clip. Exported so a sound can be rendered offline and measured.
 */
export function chain(ctx: BaseAudioContext): Out {
  const gain = ctx.createGain();
  gain.gain.value = 1.2;
  const soften = ctx.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 9000;
  const limit = ctx.createDynamicsCompressor();
  limit.threshold.value = -14;
  limit.ratio.value = 6;
  limit.attack.value = 0.002;
  limit.release.value = 0.08;
  gain.connect(soften).connect(limit).connect(ctx.destination);
  return { ctx, out: gain };
}

function bus(): Out | undefined {
  if (!enabled || !context || context.state !== "running") return undefined;
  return chain(context);
}

function tone(
  { ctx, out }: Out,
  type: OscillatorType,
  from: number,
  to: number,
  at: number,
  length: number,
  gain: number,
) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, ctx.currentTime + at);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(to, 1),
    ctx.currentTime + at + length,
  );
  amp.gain.setValueAtTime(0.0001, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + at + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + length);
  osc.connect(amp).connect(out);
  osc.start(ctx.currentTime + at);
  osc.stop(ctx.currentTime + at + length + 0.05);
}

function noise(
  { ctx, out }: Out,
  at: number,
  length: number,
  gain: number,
  from: number,
  to: number,
) {
  const frames = Math.ceil(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 3;
  filter.frequency.setValueAtTime(from, ctx.currentTime + at);
  filter.frequency.exponentialRampToValueAtTime(
    to,
    ctx.currentTime + at + length,
  );
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + length);
  source.connect(filter).connect(amp).connect(out);
  source.start(ctx.currentTime + at);
}

// A sound asked for before the browser allowed audio waits here and plays on
// the visitor's first click, tap or key press (if that comes soon enough).
let pending: { name: SoundName; at: number } | undefined;
const pendingMs = 30000;
function flushPending() {
  const wanted = pending;
  pending = undefined;
  if (wanted && Date.now() - wanted.at < pendingMs) playSound(wanted.name);
}

/** Plays a sound now, or on the first interaction if audio is still locked. */
export function playSoundWhenAllowed(name: SoundName) {
  if (!enabled) return;
  if (bus()) playSound(name);
  else if (!unlocked) pending = { name, at: Date.now() };
}

export type SoundName =
  "tick" | "click" | "pop" | "on" | "off" | "chime" | "zap" | "unzap";

/** Plays one of the site's sounds. `pitch` shifts it (1 is the original). */
export function playSound(name: SoundName, pitch = 1) {
  const b = bus();
  if (b) score(b, name, pitch);
}

/** Writes a sound's notes onto an output chain. */
export function score(b: Out, name: SoundName, pitch = 1) {
  switch (name) {
    // A fine mechanical tick, like a menu item being passed over.
    case "tick":
      tone(b, "square", 1500 * pitch, 900 * pitch, 0, 0.018, 0.22);
      break;
    // A dry, quiet tap, like a trackpad press: a short soft thud and a
    // whisper of felt, with no pitched sweep, so it stays out of the way.
    case "click":
      if (clicks.length) {
        sample(b, pitch, 0.75);
        break;
      }
      noise(b, 0, 0.014, 1.2, 3000, 1800);
      tone(b, "sine", 420 * pitch, 240 * pitch, 0, 0.04, 1);
      break;
    // The same tap, a little rounder, for toggles and cards.
    case "pop":
      if (clicks.length) {
        sample(b, 0.9 * pitch, 0.75);
        break;
      }
      noise(b, 0, 0.012, 0.7, 2400, 1400);
      tone(b, "sine", 340 * pitch, 200 * pitch, 0, 0.055, 1);
      break;
    // Two blips: up for on, down for off.
    case "on":
      tone(b, "triangle", 660, 660, 0, 0.07, 0.22);
      tone(b, "triangle", 990, 990, 0.07, 0.1, 0.22);
      break;
    case "off":
      tone(b, "triangle", 990, 990, 0, 0.07, 0.22);
      tone(b, "triangle", 660, 660, 0.07, 0.1, 0.22);
      break;
    // A warm major chord, stacked up like a start-up chime.
    case "chime":
      [261.63, 329.63, 392, 523.25, 659.25].forEach((hz, i) => {
        tone(b, "sine", hz, hz, i * 0.05, 1.5, 0.12);
        tone(b, "triangle", hz * 2.003, hz * 2.003, i * 0.05, 0.9, 0.03);
      });
      break;
    // The zap is scored to the picture (see "Zap" in about.css, 350ms), and
    // is meant to sound like a live wire: loud and electric, not polite.
    //   0.00s  the strike: a hard crack, two big falling zaps and a 120Hz
    //          mains buzz that crackles and chatters with data-like blips
    //   0.10s, 0.20s  a fresh crack under each further jitter of the ghosts
    //   0.12s  a heavy thump as the picture swaps
    //   0.20s+ two bright notes, rising, as it settles
    case "zap":
    case "unzap": {
      // Turned down to sit with the other sounds: the notes below were
      // written at full strength, and this scales the whole thing.
      const level = b.ctx.createGain();
      level.gain.value = 0.1;
      level.connect(b.out);
      const z: Out = { ctx: b.ctx, out: level };
      // The strike.
      noise(z, 0, 0.03, 0.8, 6500, 2500);
      tone(z, "sawtooth", 5200, 260, 0, 0.16, 0.3);
      tone(z, "square", 3800, 180, 0.1, 0.14, 0.2);
      // Mains buzz, amplitude-chopped so it stutters like a bad connection.
      const t0 = b.ctx.currentTime;
      const buzz = b.ctx.createOscillator();
      const chop = b.ctx.createGain();
      const gate = b.ctx.createOscillator();
      const depth = b.ctx.createGain();
      buzz.type = "sawtooth";
      buzz.frequency.value = 120;
      gate.type = "square";
      gate.frequency.value = 38;
      depth.gain.value = 0.12;
      chop.gain.setValueAtTime(0.14, t0);
      chop.gain.linearRampToValueAtTime(0.0001, t0 + 0.3);
      gate.connect(depth).connect(chop.gain);
      buzz.connect(chop).connect(z.out);
      buzz.start(t0);
      gate.start(t0);
      buzz.stop(t0 + 0.32);
      gate.stop(t0 + 0.32);
      // Crackle and data chatter across the strike.
      for (let i = 0; i < 16; i++) {
        const at = Math.random() * 0.3;
        noise(
          b,
          at,
          0.006 + Math.random() * 0.014,
          0.9,
          3000 + Math.random() * 6000,
          5000,
        );
        if (i % 2 === 0) {
          const hz = 2000 + Math.random() * 4500;
          tone(z, "square", hz, hz, at, 0.012, 0.09);
        }
      }
      // A fresh crack under each jitter.
      for (const at of [0.1, 0.2]) {
        noise(z, at, 0.022, 0.7, 4200, 2200);
        tone(z, "sawtooth", 3000, 600, at, 0.05, 0.12);
      }
      // The swap.
      tone(z, "sine", 150, 50, 0.12, 0.2, 0.5);
      noise(z, 0.12, 0.1, 0.25, 1200, 250);
      // Settling.
      for (const [hz, at] of [
        [1318.5, 0.2],
        [1975.5, 0.255],
      ]) {
        tone(z, "sine", hz, hz, at, 0.34, 0.1);
        tone(z, "triangle", hz * 2.01, hz * 2.01, at, 0.2, 0.03);
      }
      break;
    }
  }
}
