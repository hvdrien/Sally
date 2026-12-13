// Português.

import type { Strings } from "./fr";

export const pt: Strings = {
  untitled: "Sem título",
  placeholder: "Escreva qualquer coisa. Sally não julga.",
  words: (n: number) => `${n.toLocaleString("pt-BR")} palavra${n === 1 ? "" : "s"}`,

  newFile: "Novo",
  open: "Abrir",
  exportAs: "Exportar",
  focus: "Foco",
  typewriter: "Centralizada",
  sounds: "Sons",
  elf: "Hemingway",
  spelling: "Ortografia",
  themes: { system: "Auto", light: "Claro", dark: "Escuro" },
  fonts: ["Sans serif", "Serif", "Mono"],
  sizes: ["Pequeno", "Médio", "Grande"],
  widths: ["Estreito", "Médio", "Largo"],

  elfBlocked: "Hemingway: F9 para desativar",
  cantSave: (e: unknown) => `Não foi possível salvar: ${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "Não foi possível salvar o texto, mas uma cópia de segurança foi feita. Feche de novo para sair."
      : "Não foi possível salvar nem fazer cópia do texto. Copie-o para outro lugar, ou feche de novo para sair sem salvar.",
  cantOpen: (e: unknown) => `Não foi possível abrir: ${e}`,
  gone: "Este arquivo não existe mais.",
  reloaded: "Arquivo recarregado: ele foi alterado em outro lugar.",
  conflict: "Alterado em outro lugar também: sua versão foi mantida, a outra está nos backups.",
  startError: (e: unknown) => `Erro ao iniciar: ${e}`,
  cantExport: (e: unknown) => `Não foi possível exportar: ${e}`,

  textFiles: "Texto",
  formats: { docx: "Word", txt: "Texto simples", md: "Markdown" },
  minimize: "Minimizar",
  maximize: "Maximizar",
  close: "Fechar",
  chapters: "Capítulos",
  text: "Texto",

  find: "Buscar",
  replaceWith: "Substituir por",
  prev: "Anterior (Shift+Enter)",
  next: "Próximo (Enter)",
  closeSearch: "Fechar (Esc)",
  replaceOneTitle: "Substituir este (Enter)",
  replaceOne: "Substituir",
  replaceAllTitle: "Substituir tudo (Ctrl+Enter)",
  replaceAll: "Tudo",
  none: "nenhum",
  replaced: (n: number) => `${n} substituído${n === 1 ? "" : "s"}`,
};
