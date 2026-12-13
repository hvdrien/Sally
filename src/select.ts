// Ctrl+A, one step at a time: the paragraph first, then the whole text.
// The page doesn't move an inch, and Escape gives the caret back its place.

import { Annotation, SelectionRange, StateField } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";

/** Marks the selections made here: "grow" for Ctrl+A, "back" for Escape.
    Centred mode doesn't follow them. */
export const inPlace = Annotation.define<"grow" | "back">();

/** The selection as it was before Ctrl+A, as long as nothing else has changed it. */
export const beforeSelectAll = StateField.define<SelectionRange | null>({
  create: () => null,
  update(value, tr) {
    if (tr.docChanged) return null;
    if (tr.annotation(inPlace) === "grow") return value ?? tr.startState.selection.main;
    return tr.selection ? null : value;
  },
});

/** Whole paragraphs; everything if that is already the case (or on an empty line). */
function grow(view: EditorView): boolean {
  const { doc, selection } = view.state;
  const { from, to } = selection.main;
  let anchor = doc.lineAt(from).from;
  let head = doc.lineAt(to).to;
  if (anchor === from && head === to) {
    anchor = 0;
    head = doc.length;
  }
  view.dispatch({ selection: { anchor, head }, annotations: inPlace.of("grow"), userEvent: "select" });
  return true;
}

function back(view: EditorView): boolean {
  const before = view.state.field(beforeSelectAll);
  if (!before) return false;
  view.dispatch({ selection: { anchor: before.head }, annotations: inPlace.of("back"), userEvent: "select" });
  return true;
}

export const selectAll = [
  beforeSelectAll,
  keymap.of([
    { key: "Mod-a", run: grow },
    { key: "Escape", run: back },
  ]),
];
