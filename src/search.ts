// Ctrl+F / Ctrl+H: one small card at the bottom, centred. Find and replace are
// always both there; the shortcut only decides which field gets the cursor.

import {
  closeSearchPanel,
  findNext,
  findPrevious,
  getSearchQuery,
  openSearchPanel,
  replaceAll,
  replaceNext,
  search,
  SearchQuery,
  searchPanelOpen,
  setSearchQuery,
} from "@codemirror/search";
import { EditorSelection } from "@codemirror/state";
import { EditorView, layer, Panel, RectangleMarker } from "@codemirror/view";
import { icon } from "./icons";
import { t } from "./i18n";
import { setTip } from "./tooltip";

export { searchPanelOpen };

let focusReplace = false;
let api: { focus(replace: boolean): void } | null = null;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = "") {
  const e = document.createElement(tag);
  e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(cls: string, title: string, content: string, html = false) {
  const b = el("button", cls);
  b.type = "button";
  setTip(b, title);
  b.setAttribute("aria-label", title);
  if (html) b.innerHTML = content;
  else b.textContent = content;
  // Clicking a button must not steal the focus from the field.
  b.addEventListener("mousedown", (e) => e.preventDefault());
  return b;
}

const X = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6Z" fill="currentColor"/></svg>`;

function createPanel(view: EditorView): Panel {
  const dom = el("div", "sally-search-host");
  const box = el("div", "sally-search");
  dom.appendChild(box);

  const row1 = el("div", "row");
  const lead = el("span", "lead");
  lead.innerHTML = icon("search");
  const find = el("input", "field");
  find.placeholder = t.find;
  find.setAttribute("main-field", "true");
  find.spellcheck = false;
  const count = el("span", "count");
  const prev = button("nav", t.prev, "↑");
  const next = button("nav", t.next, "↓");
  const shut = button("nav", t.closeSearch, X, true);
  row1.append(lead, find, count, prev, next, shut);

  const row2 = el("div", "row");
  const lead2 = el("span", "lead");
  lead2.textContent = "→";
  const repl = el("input", "field");
  repl.placeholder = t.replaceWith;
  repl.spellcheck = false;
  const one = button("act", t.replaceOneTitle, t.replaceOne);
  const all = button("act", t.replaceAllTitle, t.replaceAll);
  row2.append(lead2, repl, one, all);
  box.append(row1, row2);

  // Where the cursor was when the search opened: typing looks from there.
  let origin = view.state.selection.main.from;
  let note = "";

  const query = () => new SearchQuery({ search: find.value, replace: repl.value, literal: true, caseSensitive: false });
  const commit = () => {
    const q = query();
    if (!q.eq(getSearchQuery(view.state))) view.dispatch({ effects: setSearchQuery.of(q) });
  };

  const matches = () => {
    const q = getSearchQuery(view.state);
    const out: { from: number; to: number }[] = [];
    if (!q.search || !q.valid) return out;
    const cursor = q.getCursor(view.state);
    for (let r = cursor.next(); !r.done && out.length < 9999; r = cursor.next()) out.push(r.value);
    return out;
  };

  const updateCount = () => {
    if (note) {
      count.textContent = note;
      return;
    }
    const all = matches();
    const sel = view.state.selection.main;
    const i = all.findIndex((m) => m.from === sel.from && m.to === sel.to);
    count.textContent = !find.value ? "" : all.length === 0 ? t.none : i >= 0 ? `${i + 1} / ${all.length}` : `${all.length}`;
    box.classList.toggle("none", !!find.value && all.length === 0);
  };

  // As you type: jump to the first match after where you were.
  const incremental = () => {
    note = "";
    commit();
    const all = matches();
    const m = all.find((r) => r.from >= origin) ?? all[0];
    if (m) view.dispatch({ selection: { anchor: m.from, head: m.to }, scrollIntoView: true, userEvent: "select.search" });
    updateCount();
  };

  const go = (back: boolean) => {
    note = "";
    commit();
    (back ? findPrevious : findNext)(view);
    origin = view.state.selection.main.from;
    updateCount();
  };

  const replace = (everything: boolean) => {
    commit();
    if (everything) {
      const n = matches().length;
      replaceAll(view);
      note = n === 0 ? t.none : t.replaced(n);
    } else {
      note = "";
      replaceNext(view);
    }
    updateCount();
  };

  find.addEventListener("input", incremental);
  repl.addEventListener("input", commit);
  for (const field of [find, repl])
    field.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (field === repl) replace(e.ctrlKey || e.metaKey);
        else go(e.shiftKey);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeSearch(view);
      } else if (e.key === "Tab") {
        // Tab goes back and forth between the two fields, nowhere else.
        e.preventDefault();
        (field === find ? repl : find).focus();
      }
    });
  prev.onclick = () => go(true);
  next.onclick = () => go(false);
  shut.onclick = () => closeSearch(view);
  one.onclick = () => replace(false);
  all.onclick = () => replace(true);

  api = {
    focus(replaceField) {
      const f = replaceField ? repl : find;
      f.focus();
      f.select();
    },
  };

  return {
    dom,
    top: false,
    mount() {
      const q = getSearchQuery(view.state);
      // Selected text becomes the search, like everywhere else.
      const sel = view.state.selection.main;
      const picked = sel.empty ? "" : view.state.sliceDoc(sel.from, sel.to);
      find.value = picked && !picked.includes("\n") ? picked : q.search;
      repl.value = q.replace;
      commit();
      api?.focus(focusReplace);
      updateCount();
      document.body.classList.add("searching");
    },
    update(u) {
      if (u.selectionSet && u.transactions.some((t) => t.isUserEvent("select.pointer"))) {
        origin = u.state.selection.main.from;
        note = "";
      }
      if (u.docChanged || u.selectionSet) updateCount();
    },
    destroy() {
      api = null;
      document.body.classList.remove("searching");
    },
  };
}

// --- Highlights --------------------------------------------------------------

// CodeMirror wraps each match in a <span>, which cuts ligatures and can nudge
// the text. Sally paints the matches behind the text instead: nothing moves.
const proto = SearchQuery.prototype as unknown as { create(): { highlight: () => void } };
const create = proto.create;
proto.create = function () {
  const query = create.call(this);
  query.highlight = () => {};
  return query;
};

/** A match, cut where the line wraps. */
function rows(view: EditorView, from: number, to: number): [number, number][] {
  const first = view.coordsAtPos(from, 1);
  const last = view.coordsAtPos(to, -1);
  if (!first || !last) return [];
  if (last.top < first.bottom) return [[from, to]];
  const out: [number, number][] = [];
  const push = (a: number, b: number) => {
    const end = a + view.state.sliceDoc(a, b).trimEnd().length;
    if (end > a) out.push([a, end]);
  };
  let start = from;
  let bottom = first.bottom;
  for (let pos = from + 1; pos < to; pos++) {
    const c = view.coordsAtPos(pos, 1);
    if (!c || c.top < bottom) continue;
    push(start, pos);
    start = pos;
    bottom = c.bottom;
  }
  push(start, to);
  return out;
}

const highlights = layer({
  above: false,
  class: "cm-matches",
  update: (u) =>
    u.docChanged ||
    u.selectionSet ||
    u.viewportChanged ||
    searchPanelOpen(u.state) !== searchPanelOpen(u.startState) ||
    u.transactions.some((tr) => tr.effects.some((e) => e.is(setSearchQuery))),
  markers(view) {
    const q = getSearchQuery(view.state);
    if (!searchPanelOpen(view.state) || !q.valid) return [];
    const { main } = view.state.selection;
    const out: RectangleMarker[] = [];
    for (const range of view.visibleRanges) {
      const cursor = q.getCursor(view.state, range.from, range.to);
      for (let r = cursor.next(); !r.done; r = cursor.next()) {
        const { from, to } = r.value;
        const cls = from === main.from && to === main.to ? "cm-match on" : "cm-match";
        for (const [a, b] of rows(view, from, to))
          out.push(...RectangleMarker.forRange(view, cls, EditorSelection.range(a, b)));
      }
    }
    return out;
  },
});

export const searchExtension = [
  search({ top: false, createPanel }),
  highlights,
  // Keep matches clear of the card when the page scrolls to them.
  EditorView.scrollMargins.of((v) => (searchPanelOpen(v.state) ? { bottom: 140 } : null)),
];

function open(view: EditorView, replace: boolean) {
  focusReplace = replace;
  if (api) {
    api.focus(replace);
    return true;
  }
  return openSearchPanel(view);
}

export const openFind = (view: EditorView) => open(view, false);
export const openReplace = (view: EditorView) => open(view, true);

export function closeSearch(view: EditorView) {
  closeSearchPanel(view);
  view.focus();
}
