// Keyboard sounds: a recorded keyboard, the "HMX Lotus" Mechvibes pack, recorded by
// ricecloud ASMR (CC BY 4.0, see src/keyboard/CREDITS.md).
// One audio file holds every sound; the map says, for each physical key, where
// its press and its release are in that file (in milliseconds).

import audioUrl from "./keyboard/hmx-lotus.ogg?url";
import map from "./keyboard/hmx-lotus.json";

type Span = [number, number];
const KEYS = map as unknown as Record<string, [Span, Span]>;
const FALLBACK = KEYS.KeyA;

let ctx: AudioContext | null = null;
let out: GainNode;
let buffer: AudioBuffer | null = null;
let loading: Promise<void> | null = null;

/** Gets the sounds ready, so the very first key isn't silent. */
export function warmSounds() {
  if (loading) return loading;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.destination);
  }
  loading = fetch(audioUrl)
    .then((r) => r.arrayBuffer())
    .then((data) => ctx!.decodeAudioData(data))
    .then((b) => {
      buffer = b;
    })
    .catch(() => {
      loading = null; // try again next time
    });
  return loading;
}

function play([from, to]: Span, level: number) {
  if (!ctx || !buffer) return;
  if (ctx.state === "suspended") void ctx.resume();
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  // A touch of random pitch: no two keystrokes sound exactly alike.
  src.playbackRate.value = 0.96 + Math.random() * 0.08;
  const g = ctx.createGain();
  g.gain.value = level;
  src.connect(g).connect(out);
  src.start(0, from / 1000, (to - from) / 1000);
}

const held = new Set<string>();

// Only the keys that write or move through the text make a sound. Volume wheels,
// media keys, F-keys and the like stay silent.
const WRITING_KEYS = new Set([
  "Enter", "Backspace", "Delete", "Tab", "Shift", "CapsLock", "Dead",
  "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown",
]);

/** A key that writes or moves through the text (not a shortcut, not a media key). */
export function isWritingKey(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  return [...e.key].length === 1 || WRITING_KEYS.has(e.key);
}

/** Key goes down: the press. Shortcuts and held-down repeats stay silent. */
export function soundForKey(e: KeyboardEvent) {
  if (!buffer) void warmSounds();
  if (e.repeat || !isWritingKey(e)) return;
  held.add(e.code);
  play((KEYS[e.code] ?? FALLBACK)[0], 1);
}

/** Key comes back up: the softer release. */
export function soundForKeyUp(e: KeyboardEvent) {
  if (!held.delete(e.code)) return;
  play((KEYS[e.code] ?? FALLBACK)[1], 0.55);
}
