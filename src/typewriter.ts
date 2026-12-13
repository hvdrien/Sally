// Typewriter mode: the line you are writing stays at the same height on screen,
// and the page glides up under it.

import { EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { inPlace } from "./select";

const ANCHOR = 0.45; // where the caret sits, as a fraction of the window height

let target = -1;
let frame = 0;

/** Stops any glide in progress: the user is scrolling, the page is theirs. */
export function cancelGlide() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
}
// Anywhere in the window, margins included.
window.addEventListener("wheel", cancelGlide, { passive: true, capture: true });
window.addEventListener("pointerdown", cancelGlide, { capture: true });

function glide(el: HTMLElement, to: number, smooth: boolean) {
  target = to;
  const clamp = (v: number) => Math.max(0, Math.min(el.scrollHeight - el.clientHeight, v));
  if (!smooth) {
    cancelGlide();
    el.scrollTop = clamp(target);
    return;
  }
  if (frame) return; // the running animation picks up the new target
  let last = -1;
  const started = performance.now();
  const step = () => {
    // The page height changes as lines get measured: re-clamp every frame,
    // and give up if the target can't be reached, instead of pulling forever.
    const goal = clamp(target);
    const d = goal - el.scrollTop;
    if (Math.abs(d) < 0.6 || el.scrollTop === last || performance.now() - started > 600) {
      if (Math.abs(d) < 0.6) el.scrollTop = goal;
      frame = 0;
      return;
    }
    last = el.scrollTop;
    el.scrollTop += d * 0.28;
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

export function centerCaret(view: EditorView, smooth = true) {
  view.requestMeasure({
    key: "sally-center",
    read(v) {
      const head = v.state.selection.main.head;
      const c = v.coordsAtPos(head, -1) ?? v.coordsAtPos(head, 1);
      if (!c) return null;
      const box = v.scrollDOM.getBoundingClientRect();
      const base = frame ? target : v.scrollDOM.scrollTop;
      return base + (c.top + c.bottom) / 2 - (box.top + box.height * ANCHOR);
    },
    write(to, v) {
      if (to == null) return;
      if (Math.abs(to - v.scrollDOM.scrollTop) < 1.5 && !frame) return;
      glide(v.scrollDOM, to, smooth);
    },
  });
}

/** Recenters after typing and keyboard moves; mouse clicks and Ctrl+A never move the page. */
export function typewriter(enabled: () => boolean) {
  return [
    ViewPlugin.fromClass(
      class {
        update(u: ViewUpdate) {
          if (!enabled()) return;
          if (!(u.docChanged || u.selectionSet)) return;
          if (u.transactions.some((t) => t.isUserEvent("select.pointer") || t.annotation(inPlace))) return;
          centerCaret(u.view);
        }
      },
    ),
  ];
}
