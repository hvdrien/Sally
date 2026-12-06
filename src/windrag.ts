// Hold the right mouse button anywhere and drag: the window follows (like PureRef).
// A right click that doesn't move still opens the usual menu.

import { getCurrentWindow, PhysicalPosition } from "@tauri-apps/api/window";

const THRESHOLD = 4; // px before a right click becomes a drag

export function rightDragMovesWindow() {
  const win = getCurrentWindow();
  let pointer = -1;
  let start = { x: 0, y: 0 };
  let origin: { x: number; y: number } | null = null;
  let moved = false;
  let suppressMenu = false;
  let pending: { x: number; y: number } | null = null;
  let frame = 0;

  const flush = () => {
    frame = 0;
    if (pending) void win.setPosition(new PhysicalPosition(pending.x, pending.y));
    pending = null;
  };

  window.addEventListener(
    "pointerdown",
    async (e) => {
      if (e.button !== 2 || e.pointerType !== "mouse") return;
      const id = e.pointerId;
      pointer = id;
      moved = false;
      start = { x: e.screenX, y: e.screenY };
      origin = null;
      try {
        document.documentElement.setPointerCapture(id);
      } catch {
        /* the button may already be up */
      }
      if ((await win.isMaximized()) || (await win.isFullscreen())) {
        if (pointer === id) pointer = -1;
        return;
      }
      const pos = await win.outerPosition();
      if (pointer === id) origin = { x: pos.x, y: pos.y };
    },
    true,
  );

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerId !== pointer || !origin || !(e.buttons & 2)) return;
      const dx = e.screenX - start.x;
      const dy = e.screenY - start.y;
      if (!moved && Math.abs(dx) + Math.abs(dy) < THRESHOLD) return;
      if (!moved) document.body.classList.add("moving");
      moved = true;
      const k = window.devicePixelRatio || 1;
      pending = { x: Math.round(origin.x + dx * k), y: Math.round(origin.y + dy * k) };
      if (!frame) frame = requestAnimationFrame(flush);
    },
    true,
  );

  const end = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = -1;
    if (moved) suppressMenu = true;
    moved = false;
    document.body.classList.remove("moving");
    try {
      document.documentElement.releasePointerCapture(e.pointerId);
    } catch {
      /* not captured */
    }
  };
  window.addEventListener("pointerup", end, true);
  window.addEventListener("pointercancel", end, true);

  window.addEventListener(
    "contextmenu",
    (e) => {
      if (suppressMenu) {
        e.preventDefault();
        e.stopImmediatePropagation();
        suppressMenu = false;
      }
    },
    true,
  );
}
