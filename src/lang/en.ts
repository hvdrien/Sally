// English.

import type { Strings } from "./fr";

export const en: Strings = {
  untitled: "Untitled",
  placeholder: "Write anything. Sally doesn’t judge.",
  words: (n: number) => `${n.toLocaleString("en-US")} word${n === 1 ? "" : "s"}`,

  newFile: "New",
  open: "Open",
  exportAs: "Export",
  focus: "Focus",
  typewriter: "Centered",
  sounds: "Sounds",
  elf: "Hemingway",
  spelling: "Spelling",
  themes: { system: "Auto", light: "Light", dark: "Dark" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Small", "Medium", "Large"],
  widths: ["Narrow", "Medium", "Wide"],

  elfBlocked: "Hemingway: F9 to turn it off",
  cantSave: (e: unknown) => `Couldn’t save: ${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "Couldn’t save the text, but a backup was made. Close again to quit."
      : "Couldn’t save or back up the text. Copy it somewhere else, or close again to quit without saving.",
  cantOpen: (e: unknown) => `Couldn’t open: ${e}`,
  gone: "This file no longer exists.",
  reloaded: "File reloaded: it was changed elsewhere.",
  conflict: "Changed elsewhere too: your version is kept, the other one is in the backups.",
  startError: (e: unknown) => `Startup error: ${e}`,
  cantExport: (e: unknown) => `Couldn’t export: ${e}`,

  textFiles: "Text",
  formats: { docx: "Word", txt: "Plain text", md: "Markdown" },
  minimize: "Minimize",
  maximize: "Maximize",
  close: "Close",
  chapters: "Chapters",
  text: "Text",

  find: "Find",
  replaceWith: "Replace with",
  prev: "Previous (Shift+Enter)",
  next: "Next (Enter)",
  closeSearch: "Close (Esc)",
  replaceOneTitle: "Replace this one (Enter)",
  replaceOne: "Replace",
  replaceAllTitle: "Replace all (Ctrl+Enter)",
  replaceAll: "All",
  none: "none",
  replaced: (n: number) => `${n} replaced`,
};
