// Typography as you type, in the language of the computer.
// French: ’ « » … — the dialogue dash and the right non-breaking spaces.
// English: ‘ ’ “ ” … —. German: „ “ ‚ ’ and the spaced dash –.
// Spanish, Italian, Portuguese: their own quotes and dialogue dash.
// Japanese and Chinese: nothing, the input method already does it right.

import { EditorView } from "@codemirror/view";
import { internal } from "./elf";
import { lang, locale } from "./i18n";

const NBSP = " "; // espace insécable
const NNBSP = " "; // espace fine insécable

// After these, a quote opens; after anything else, it closes.
const OPENS = /[\s(\[—–  ]/;

type Rule = (text: string, lineBefore: string, prev: string) => { back: number; insert: string } | null;

const french: Rule = (text, lineBefore, prev) => {
  switch (text) {
    case "'":
      return { back: 0, insert: "’" };
    case '"':
      return { back: 0, insert: prev === "" || OPENS.test(prev) ? "«" + NBSP : NBSP + "»" };
    case "!":
    case "?":
    case ";":
    case ":": {
      const space = text === ":" ? NBSP : NNBSP;
      if (prev === " ") return { back: 1, insert: space + text };
      if (text === ":" && /\d/.test(prev)) return null; // 12:30
      if (/[\p{L}\p{N}»’)\]*_]/u.test(prev)) return { back: 0, insert: space + text };
      return null;
    }
    case " ":
      // A dash then a space at the start of a line: a line of dialogue.
      if (lineBefore === "-" || lineBefore === "—") return { back: lineBefore.length, insert: "—" + NBSP };
      return null;
  }
  return common(text, lineBefore, prev);
};

const english: Rule = (text, lineBefore, prev) => {
  const opening = prev === "" || OPENS.test(prev);
  switch (text) {
    case "'":
      return { back: 0, insert: opening ? "‘" : "’" };
    case '"':
      return { back: 0, insert: opening ? "“" : "”" };
  }
  return common(text, lineBefore, prev);
};

const german: Rule = (text, lineBefore, prev) => {
  const opening = prev === "" || OPENS.test(prev);
  switch (text) {
    case "'":
      return { back: 0, insert: opening ? "‚" : "’" };
    case '"':
      return { back: 0, insert: opening ? "„" : "“" };
    case "-":
      if (prev === "-") return { back: 1, insert: "–" }; // Gedankenstrich
      return null;
  }
  return common(text, lineBefore, prev);
};

/** Spanish, Italian, Portuguese: « » or “ ”, ’ for the apostrophe, and a dash
 *  for dialogue at the start of a line (glued to the words in Spanish). */
function romance(open: string, close: string, dialogue: string): Rule {
  return (text, lineBefore, prev) => {
    switch (text) {
      case "'":
        return { back: 0, insert: "’" };
      case '"':
        return { back: 0, insert: prev === "" || OPENS.test(prev) ? open : close };
      case " ":
        if (lineBefore === "-") return { back: 1, insert: dialogue };
        return null;
    }
    return common(text, lineBefore, prev);
  };
}

const common: Rule = (text, lineBefore, prev) => {
  if (text === "." && lineBefore.endsWith("..")) return { back: 2, insert: "…" };
  if (text === "-" && prev === "-") return { back: 1, insert: "—" };
  return null;
};

const none: Rule = () => null;

const RULES: Record<typeof lang, Rule> = {
  fr: french,
  en: english,
  de: german,
  es: romance("«", "»", "—"),
  it: romance("«", "»", "— "),
  pt: locale === "pt-PT" ? romance("«", "»", "— ") : romance("“", "”", "— "),
  ja: none,
  zh: none,
};
const rule = RULES[lang];

export const typography = EditorView.inputHandler.of((view, from, to, text) => {
  if (text.length !== 1 || from !== to || view.composing) return false;
  const line = view.state.doc.lineAt(from);
  const lineBefore = view.state.doc.sliceString(line.from, from);
  const r = rule(text, lineBefore, lineBefore.slice(-1));
  if (!r) return false;
  const start = from - r.back;
  view.dispatch({
    changes: { from: start, to, insert: r.insert },
    selection: { anchor: start + r.insert.length },
    userEvent: "input.type",
    annotations: internal.of(true),
    scrollIntoView: true,
  });
  return true;
});
