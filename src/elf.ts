// Mode elfe: you only move forward. Backspace still fixes the word you are
// typing, but nothing before it can be deleted or overwritten.

import { Annotation, EditorState, Transaction } from "@codemirror/state";

/** Marks Sally's own edits (typography, reloads) so the elf lets them through. */
export const internal = Annotation.define<boolean>();

export function elfFilter(onBlocked: () => void) {
  return EditorState.transactionFilter.of((tr) => {
    if (!tr.docChanged || tr.annotation(internal)) return tr;
    if (!tr.annotation(Transaction.userEvent)) return tr;

    const st = tr.startState;
    const head = st.selection.main.head;
    const line = st.doc.lineAt(head);
    // Start of the word being typed: back to the last whitespace on this line.
    let wordStart = head;
    while (wordStart > line.from && !/\s/.test(st.doc.sliceString(wordStart - 1, wordStart))) wordStart--;

    let ok = true;
    tr.changes.iterChangedRanges((fromA, toA) => {
      if (toA > fromA && (fromA < wordStart || toA > head)) ok = false;
    });
    if (ok) return tr;
    onBlocked();
    return [];
  });
}
