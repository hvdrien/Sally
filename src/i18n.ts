// Sally speaks the computer's language: French if the system is in French,
// English otherwise. Nothing to set. The typography follows the same language.

const fr = {
  untitled: "Sans titre",
  placeholder: "Écris n’importe quoi. Sally ne juge pas.",
  words: (n: number) => `${n.toLocaleString("fr-FR")} mot${n > 1 ? "s" : ""}`,

  newFile: "Nouveau",
  open: "Ouvrir",
  exportAs: "Exporter",
  focus: "Focus",
  typewriter: "Centrée",
  sounds: "Sons",
  elf: "Hemingway",
  spelling: "Orthographe",
  themes: { system: "Auto", light: "Clair", dark: "Sombre" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Petite", "Moyenne", "Grande"],
  widths: ["Étroit", "Moyen", "Large"],

  elfBlocked: "Hemingway : F9 pour l’enlever",
  cantSave: (e: unknown) => `Impossible d’enregistrer : ${e}`,
  cantOpen: (e: unknown) => `Impossible d’ouvrir : ${e}`,
  gone: "Ce fichier n’existe plus.",
  reloaded: "Fichier rechargé : il a été modifié ailleurs.",
  conflict: "Modifié ailleurs aussi : ta version est gardée, l’autre est dans les sauvegardes.",
  startError: (e: unknown) => `Erreur au démarrage : ${e}`,
  cantExport: (e: unknown) => `Impossible d’exporter : ${e}`,

  textFiles: "Texte",
  formats: { docx: "Word", txt: "Texte brut", md: "Markdown" },
  fileMenu: "Fichier",
  minimize: "Réduire",
  maximize: "Agrandir",
  close: "Fermer",
  chapters: "Chapitres",
  text: "Texte",

  find: "Rechercher",
  replaceWith: "Remplacer par",
  prev: "Précédent (Maj+Entrée)",
  next: "Suivant (Entrée)",
  closeSearch: "Fermer (Échap)",
  replaceOneTitle: "Remplacer celui-ci (Entrée)",
  replaceOne: "Remplacer",
  replaceAllTitle: "Tout remplacer (Ctrl+Entrée)",
  replaceAll: "Tout",
  none: "aucun",
  replaced: (n: number) => `${n} remplacé${n > 1 ? "s" : ""}`,
};

const en: typeof fr = {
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
  cantOpen: (e: unknown) => `Couldn’t open: ${e}`,
  gone: "This file no longer exists.",
  reloaded: "File reloaded: it was changed elsewhere.",
  conflict: "Changed elsewhere too: your version is kept, the other one is in the backups.",
  startError: (e: unknown) => `Startup error: ${e}`,
  cantExport: (e: unknown) => `Couldn’t export: ${e}`,

  textFiles: "Text",
  formats: { docx: "Word", txt: "Plain text", md: "Markdown" },
  fileMenu: "File",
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

// In the browser preview, ?lang=en or ?lang=fr tries the other language.
const asked = import.meta.env.DEV ? new URLSearchParams(location.search).get("lang") : null;
export const lang: "fr" | "en" = /^fr\b/i.test(asked ?? navigator.language) ? "fr" : "en";
export const t = lang === "fr" ? fr : en;

/** The few words written in index.html itself. */
export function translatePage() {
  document.documentElement.lang = lang;
  const set = (id: string, attr: string, value: string) => document.getElementById(id)?.setAttribute(attr, value);
  set("title", "title", t.fileMenu);
  set("win-min", "aria-label", t.minimize);
  set("win-max", "aria-label", t.maximize);
  set("win-close", "aria-label", t.close);
  set("outline", "aria-label", t.chapters);
}
