// Français.

export const fr = {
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
  closeUnsaved: (backedUp: boolean): string =>
    backedUp
      ? "Le texte n’a pas pu être enregistré, mais une copie de secours est faite. Fermez à nouveau pour quitter."
      : "Le texte n’a pas pu être enregistré ni copié en secours. Copiez-le ailleurs, ou fermez à nouveau pour quitter sans l’enregistrer.",
  cantOpen: (e: unknown) => `Impossible d’ouvrir : ${e}`,
  gone: "Ce fichier n’existe plus.",
  reloaded: "Fichier rechargé : il a été modifié ailleurs.",
  conflict: "Modifié ailleurs aussi : ta version est gardée, l’autre est dans les sauvegardes.",
  startError: (e: unknown) => `Erreur au démarrage : ${e}`,
  cantExport: (e: unknown) => `Impossible d’exporter : ${e}`,

  textFiles: "Texte",
  formats: { docx: "Word", txt: "Texte brut", md: "Markdown" },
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

export type Strings = typeof fr;
