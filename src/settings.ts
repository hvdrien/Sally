// Sally's few settings. No panel: each one is a shortcut with fixed steps.

export type Theme = "system" | "light" | "dark";

export interface Settings {
  theme: Theme;
  font: number; // index into FONTS
  size: number; // index into SIZES
  width: number; // index into WIDTHS
  focus: boolean;
  typewriter: boolean;
  sounds: boolean;
  elf: boolean;
  spelling: boolean;
}

export const SIZES = [16, 18, 21]; // px (names in i18n.ts)

// Three fonts (names in i18n.ts), like iA Writer: pick one in the menu and forget about it.
// weight: [light theme, dark theme]. scale evens out the x-heights, so the
// text keeps the same apparent size when you switch. generic comes last, after
// the Japanese or Chinese fonts if Sally speaks one of those (see i18n.ts).
export const FONTS = [
  { family: '"Inter Variable", "Inter"', generic: "system-ui, sans-serif", weight: [480, 430], ch: 1, scale: 1 },
  { family: '"Libertinus Serif", Georgia', generic: "serif", weight: [400, 400], ch: 1.18, scale: 1.2 },
  { family: '"iA Writer Mono"', generic: "ui-monospace, monospace", weight: [400, 400], ch: 1.08, scale: 1 },
];
export const WIDTHS = [56, 66, 80]; // ch (names in i18n.ts)

const KEY = "sally.settings";
const RECENT_KEY = "sally.recent";
const CURSOR_KEY = "sally.cursors";

const defaults: Settings = {
  theme: "system",
  font: 0,
  size: 1,
  width: 0,
  focus: false,
  typewriter: true,
  sounds: false,
  elf: false,
  spelling: false,
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const settings: Settings = { ...defaults, ...readJSON<Partial<Settings>>(KEY, {}) };
settings.size = Math.min(Math.max(0, settings.size), SIZES.length - 1); // there used to be a fourth size

export function saveSettings() {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

// --- Last files (Sally reopens the most recent one) -------------------------

export function recentFiles(): string[] {
  return readJSON<string[]>(RECENT_KEY, []);
}

export function pushRecent(path: string) {
  const list = recentFiles().filter((p) => p.toLowerCase() !== path.toLowerCase());
  list.unshift(path);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
}

export function forgetRecent(path: string) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(recentFiles().filter((p) => p !== path)));
}

// --- Cursor position per file -----------------------------------------------

export function savedCursor(path: string): number {
  return readJSON<Record<string, number>>(CURSOR_KEY, {})[path] ?? -1;
}

export function saveCursor(path: string, pos: number) {
  const cursors = readJSON<Record<string, number>>(CURSOR_KEY, {});
  cursors[path] = pos;
  localStorage.setItem(CURSOR_KEY, JSON.stringify(cursors));
}
