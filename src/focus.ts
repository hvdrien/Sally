// Focus mode: the sentence you are writing stays dark, everything else fades.

import { EditorState } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";

// A sentence = text up to its end punctuation (。！？ too), plus closing quotes and spaces.
const SENTENCE_RE = /[^.!?…。！？]*[.!?…。！？]*[\s  »”"’)\]」』）]*/g;

export function sentenceAt(state: EditorState, pos: number): { from: number; to: number } | null {
  const line = state.doc.lineAt(pos);
  const text = line.text;
  if (!text.trim()) return null;
  const offset = pos - line.from;
  let last: { from: number; to: number } | null = null;
  SENTENCE_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = SENTENCE_RE.exec(text)) && m[0].length > 0) {
    const from = m.index;
    const to = from + m[0].length;
    last = { from, to };
    if (offset >= from && offset < to) break;
  }
  if (!last) return null;
  return { from: line.from + last.from, to: line.from + last.to };
}

const lit = Decoration.mark({ class: "cm-lit" });

export const focusSentence = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet = Decoration.none;
    constructor(view: EditorView) {
      this.compute(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.selectionSet) this.compute(u.view);
    }
    compute(view: EditorView) {
      const r = sentenceAt(view.state, view.state.selection.main.head);
      this.decorations = r && r.to > r.from ? Decoration.set([lit.range(r.from, r.to)]) : Decoration.none;
    }
  },
  { decorations: (v) => v.decorations },
);
