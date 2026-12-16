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
  void context?.resume();
}
if (typeof window !== "undefined") {
  for (const type of ["pointerdown", "keydown", "touchstart"]) {
    window.addEventListener(type, unlock, { once: true, passive: true });
  }
}

type Out = { ctx: AudioContext; out: GainNode };

function bus(): Out | undefined {
  if (!enabled || !context || context.state !== "running") return undefined;
  const out = context.createGain();
  out.gain.value = 0.5;
  out.connect(context.destination);
  return { ctx: context, out };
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

export type SoundName =
  "tick" | "click" | "pop" | "on" | "off" | "chime" | "zap";

/** Plays one of the site's sounds. `pitch` shifts it (1 is the original). */
export function playSound(name: SoundName, pitch = 1) {
  const b = bus();
  if (!b) return;
  switch (name) {
    // A fine mechanical tick, like a menu item being passed over.
    case "tick":
      tone(b, "square", 1500 * pitch, 900 * pitch, 0, 0.018, 0.05);
      break;
    // The floppy-era click of a button.
    case "click":
      noise(b, 0, 0.02, 0.5, 4000, 1800);
      tone(b, "sine", 520 * pitch, 260 * pitch, 0, 0.06, 0.2);
      break;
    // A soft round "pop".
    case "pop":
      tone(b, "sine", 760 * pitch, 300 * pitch, 0, 0.11, 0.3);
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
    // A static crackle, a buzz, the thunk of a tube, then it comes back on.
    case "zap":
      noise(b, 0, 0.32, 0.8, 5000, 600);
      tone(b, "sawtooth", 62, 58, 0, 0.34, 0.16);
      tone(b, "square", 3100, 700, 0.02, 0.12, 0.05);
      tone(b, "sine", 110, 38, 0.34, 0.24, 0.5);
      noise(b, 0.55, 0.12, 0.3, 3000, 8000);
      tone(b, "sine", 1760, 1760, 0.62, 0.5, 0.1);
      tone(b, "sine", 2637, 2637, 0.66, 0.4, 0.05);
      break;
  }
}
