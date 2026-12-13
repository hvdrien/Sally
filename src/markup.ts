// Sally's tiny "markdown": titles, italics (and bold, if a file already has some),
// and scene breaks. The file keeps the plain characters; the screen hides them.

import { searchPanelOpen } from "@codemirror/search";
import { EditorState, Range } from "@codemirror/state";
import {
  Decoration,
  DecorationSet,
  EditorView,
  ViewPlugin,
  ViewUpdate,
  WidgetType,
} from "@codemirror/view";
import { beforeSelectAll } from "./select";

export const HEADING_RE = /^(#{1,6})[ \t]+(?=\S)/;
export const SCENE_RE = /^[ \t]*(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|⁂)[ \t]*$/;
// *italique*, **gras**, ***les deux***, and the _underscore_ variants.
export const EMPH_RE =
  /(?<![*\\])(\*{1,3})(?![\s*])(.*?[^\s*\\])\1(?!\*)|(?<![\p{L}\p{N}_\\])(_{1,2})(?![\s_])(.*?[^\s_\\])\3(?![\p{L}\p{N}_])/gu;

class SceneWidget extends WidgetType {
  toDOM() {
    const span = document.createElement("span");
    span.className = "cm-scene-glyph";
    span.textContent = "*  *  *";
    return span;
  }
  eq() {
    return true;
  }
  ignoreEvent() {
    return false;
  }
}
const sceneWidget = new SceneWidget();
const hide = Decoration.replace({});
const markerShown = Decoration.mark({ class: "cm-mk" });
const headingMark = Decoration.mark({ class: "cm-hmark" });
const sceneLine = Decoration.line({ class: "cm-scene" });
const headingLines = [1, 2, 3, 4, 5, 6].map((n) =>
  Decoration.line({ class: `cm-h cm-h${Math.min(n, 3)}` }),
);
const emphMarks: Record<number, Decoration> = {
  1: Decoration.mark({ class: "cm-em" }),
  2: Decoration.mark({ class: "cm-strong" }),
  3: Decoration.mark({ class: "cm-em cm-strong" }),
};

/** Is the caret there? (A search going through the text doesn't count, nor does
    Ctrl+A: the markers would pop up all over and push the text around.) */
function touches({ state, hasFocus }: EditorView, from: number, to: number) {
  if (!hasFocus && searchPanelOpen(state)) return false;
  const before = state.field(beforeSelectAll, false);
  return (before ? [before] : state.selection.ranges).some((r) => r.from <= to && r.to >= from);
}

function build(view: EditorView): DecorationSet {
  const { state } = view;
  const out: Range<Decoration>[] = [];

  for (const { from, to } of view.visibleRanges) {
    for (let pos = from; pos <= to; ) {
      const line = state.doc.lineAt(pos);
      const text = line.text;
      pos = line.to + 1;
      if (!text) continue;

      if (SCENE_RE.test(text)) {
        out.push(sceneLine.range(line.from));
        if (touches(view, line.from, line.to)) out.push(markerShown.range(line.from, line.to));
        else out.push(Decoration.replace({ widget: sceneWidget }).range(line.from, line.to));
        continue;
      }

      const h = HEADING_RE.exec(text);
      if (h) {
        out.push(headingLines[h[1].length - 1].range(line.from));
        // The "#" stays hidden; it only shows, faintly and in the margin,
        // while the caret is on the title (so it can still be edited).
        const end = line.from + h[0].length;
        out.push((touches(view, line.from, line.to) ? headingMark : hide).range(line.from, end));
      }

      EMPH_RE.lastIndex = 0;
      for (const m of text.matchAll(EMPH_RE)) {
        const marker = m[1] ?? m[3];
        const start = line.from + m.index!;
        const end = start + m[0].length;
        const n = marker.length;
        const shown = touches(view, start, end);
        out.push((shown ? markerShown : hide).range(start, start + n));
        out.push(emphMarks[n].range(start + n, end - n));
        out.push((shown ? markerShown : hide).range(end - n, end));
      }
    }
  }
  return Decoration.set(out, true);
}

export const markup = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = build(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged)
        this.decorations = build(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);

// --- Outline ---------------------------------------------------------------

export interface Heading {
  level: number;
  text: string;
  pos: number;
}

export function headings(state: EditorState): Heading[] {
  const list: Heading[] = [];
  const doc = state.doc;
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    if (line.text.charCodeAt(0) !== 35 /* # */) continue;
    const m = HEADING_RE.exec(line.text);
    if (!m) continue;
    const level = m[1].length;
    if (level > 2) continue; // chapters and parts only
    const text = line.text.slice(m[0].length).replace(/[*_]+/g, "").trim();
    list.push({ level, text, pos: line.from });
  }
  return list;
}

// --- Ctrl+I -----------------------------------------------------------------

/** Wraps the selection in *…*, or unwraps it if it is already in italics. */
export function toggleItalic(view: EditorView): boolean {
  const { state } = view;
  const r = state.selection.main;
  const line = state.doc.lineAt(r.head);

  // Inside an existing italic span? Remove its markers.
  EMPH_RE.lastIndex = 0;
  for (const m of line.text.matchAll(EMPH_RE)) {
    const marker = m[1] ?? m[3];
    if (marker.length !== 1) continue;
    const start = line.from + m.index!;
    const end = start + m[0].length;
    if (r.from >= start && r.to <= end) {
      view.dispatch({
        changes: [
          { from: start, to: start + 1 },
          { from: end - 1, to: end },
        ],
        userEvent: "input.format",
      });
      return true;
    }
  }

  if (r.empty) {
    view.dispatch({
      changes: { from: r.from, insert: "**" },
      selection: { anchor: r.from + 1 },
      userEvent: "input.format",
    });
  } else {
    // Keep surrounding spaces outside the markers: "*mot*" not "* mot *".
    const text = state.sliceDoc(r.from, r.to);
    const lead = text.length - text.trimStart().length;
    const trail = text.length - text.trimEnd().length;
    const from = r.from + lead;
    const to = r.to - trail;
    if (to <= from) return true;
    view.dispatch({
      changes: [
        { from, insert: "*" },
        { from: to, insert: "*" },
      ],
      selection: { anchor: from + 1, head: to + 1 },
      userEvent: "input.format",
    });
  }
  return true;
}
