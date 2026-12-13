// Deutsch.

import type { Strings } from "./fr";

export const de: Strings = {
  untitled: "Unbenannt",
  placeholder: "Schreib einfach drauflos. Sally urteilt nicht.",
  words: (n: number) => `${n.toLocaleString("de-DE")} ${n === 1 ? "Wort" : "Wörter"}`,

  newFile: "Neu",
  open: "Öffnen",
  exportAs: "Exportieren",
  focus: "Fokus",
  typewriter: "Zentriert",
  sounds: "Tastentöne",
  elf: "Hemingway",
  spelling: "Rechtschreibung",
  themes: { system: "Auto", light: "Hell", dark: "Dunkel" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Klein", "Mittel", "Groß"],
  widths: ["Schmal", "Mittel", "Breit"],

  elfBlocked: "Hemingway: F9 zum Ausschalten",
  cantSave: (e: unknown) => `Speichern fehlgeschlagen: ${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "Der Text konnte nicht gespeichert werden, aber eine Sicherung wurde angelegt. Erneut schließen zum Beenden."
      : "Der Text konnte weder gespeichert noch gesichert werden. Kopiere ihn woandershin oder schließe erneut, um ohne Speichern zu beenden.",
  cantOpen: (e: unknown) => `Öffnen fehlgeschlagen: ${e}`,
  gone: "Diese Datei existiert nicht mehr.",
  reloaded: "Datei neu geladen: Sie wurde anderswo geändert.",
  conflict: "Auch anderswo geändert: Deine Version bleibt, die andere liegt in den Sicherungen.",
  startError: (e: unknown) => `Fehler beim Start: ${e}`,
  cantExport: (e: unknown) => `Export fehlgeschlagen: ${e}`,

  textFiles: "Text",
  formats: { docx: "Word", txt: "Nur Text", md: "Markdown" },
  minimize: "Minimieren",
  maximize: "Maximieren",
  close: "Schließen",
  chapters: "Kapitel",
  text: "Text",

  find: "Suchen",
  replaceWith: "Ersetzen durch",
  prev: "Zurück (Umschalt+Eingabe)",
  next: "Weiter (Eingabe)",
  closeSearch: "Schließen (Esc)",
  replaceOneTitle: "Diesen ersetzen (Eingabe)",
  replaceOne: "Ersetzen",
  replaceAllTitle: "Alle ersetzen (Strg+Eingabe)",
  replaceAll: "Alle",
  none: "keine",
  replaced: (n: number) => `${n} ersetzt`,
};
