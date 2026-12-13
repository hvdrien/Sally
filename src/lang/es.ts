// Español.

import type { Strings } from "./fr";

export const es: Strings = {
  untitled: "Sin título",
  placeholder: "Escribe lo que sea. Sally no juzga.",
  words: (n: number) => `${n.toLocaleString("es-ES")} palabra${n === 1 ? "" : "s"}`,

  newFile: "Nuevo",
  open: "Abrir",
  exportAs: "Exportar",
  focus: "Enfoque",
  typewriter: "Centrada",
  sounds: "Sonidos",
  elf: "Hemingway",
  spelling: "Ortografía",
  themes: { system: "Auto", light: "Claro", dark: "Oscuro" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Pequeña", "Mediana", "Grande"],
  widths: ["Estrecho", "Medio", "Ancho"],

  elfBlocked: "Hemingway: F9 para quitarlo",
  cantSave: (e: unknown) => `No se pudo guardar: ${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "No se pudo guardar el texto, pero se hizo una copia de seguridad. Cierra de nuevo para salir."
      : "No se pudo guardar ni respaldar el texto. Cópialo en otro lugar, o cierra de nuevo para salir sin guardar.",
  cantOpen: (e: unknown) => `No se pudo abrir: ${e}`,
  gone: "Este archivo ya no existe.",
  reloaded: "Archivo recargado: se modificó en otro lugar.",
  conflict: "También se modificó en otro lugar: se conserva tu versión, la otra está en las copias de seguridad.",
  startError: (e: unknown) => `Error al iniciar: ${e}`,
  cantExport: (e: unknown) => `No se pudo exportar: ${e}`,

  textFiles: "Texto",
  formats: { docx: "Word", txt: "Texto sin formato", md: "Markdown" },
  minimize: "Minimizar",
  maximize: "Maximizar",
  close: "Cerrar",
  chapters: "Capítulos",
  text: "Texto",

  find: "Buscar",
  replaceWith: "Reemplazar por",
  prev: "Anterior (Mayús+Intro)",
  next: "Siguiente (Intro)",
  closeSearch: "Cerrar (Esc)",
  replaceOneTitle: "Reemplazar este (Intro)",
  replaceOne: "Reemplazar",
  replaceAllTitle: "Reemplazar todo (Ctrl+Intro)",
  replaceAll: "Todo",
  none: "ninguno",
  replaced: (n: number) => `${n} reemplazado${n === 1 ? "" : "s"}`,
};
