// Italiano.

import type { Strings } from "./fr";

export const it: Strings = {
  untitled: "Senza titolo",
  placeholder: "Scrivi qualsiasi cosa. Sally non giudica.",
  words: (n: number) => `${n.toLocaleString("it-IT")} parol${n === 1 ? "a" : "e"}`,

  newFile: "Nuovo",
  open: "Apri",
  exportAs: "Esporta",
  focus: "Focus",
  typewriter: "Centrata",
  sounds: "Suoni",
  elf: "Hemingway",
  spelling: "Ortografia",
  themes: { system: "Auto", light: "Chiaro", dark: "Scuro" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Piccolo", "Medio", "Grande"],
  widths: ["Stretto", "Medio", "Largo"],

  elfBlocked: "Hemingway: F9 per disattivarlo",
  cantSave: (e: unknown) => `Impossibile salvare: ${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "Impossibile salvare il testo, ma è stata fatta una copia di sicurezza. Chiudi di nuovo per uscire."
      : "Impossibile salvare o fare una copia del testo. Copialo altrove, oppure chiudi di nuovo per uscire senza salvare.",
  cantOpen: (e: unknown) => `Impossibile aprire: ${e}`,
  gone: "Questo file non esiste più.",
  reloaded: "File ricaricato: è stato modificato altrove.",
  conflict: "Modificato anche altrove: la tua versione è conservata, l’altra è nei backup.",
  startError: (e: unknown) => `Errore all’avvio: ${e}`,
  cantExport: (e: unknown) => `Impossibile esportare: ${e}`,

  textFiles: "Testo",
  formats: { docx: "Word", txt: "Testo semplice", md: "Markdown" },
  minimize: "Riduci a icona",
  maximize: "Ingrandisci",
  close: "Chiudi",
  chapters: "Capitoli",
  text: "Testo",

  find: "Cerca",
  replaceWith: "Sostituisci con",
  prev: "Precedente (Maiusc+Invio)",
  next: "Successivo (Invio)",
  closeSearch: "Chiudi (Esc)",
  replaceOneTitle: "Sostituisci questo (Invio)",
  replaceOne: "Sostituisci",
  replaceAllTitle: "Sostituisci tutto (Ctrl+Invio)",
  replaceAll: "Tutto",
  none: "nessuno",
  replaced: (n: number) => `${n} sostituit${n === 1 ? "o" : "i"}`,
};
