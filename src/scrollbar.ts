// A thin, quiet scrollbar of our own: it shows up when you scroll or come near
// the right edge, and disappears the rest of the time.

import { cancelGlide } from "./typewriter";

export function customScrollbar(scroller: HTMLElement, content: HTMLElement) {
  const track = document.createElement("div");
  track.id = "scrollbar";
  const thumb = document.createElement("div");
  thumb.className = "thumb";
  track.appendChild(thumb);
  document.body.appendChild(track);

  let hideTimer = 0;
  const show = () => {
    track.classList.add("visible");
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      if (!dragging && !track.matches(":hover")) track.classList.remove("visible");
    }, 1100);
  };

  let thumbH = 0;
  const layout = () => {
    const { scrollHeight, clientHeight, scrollTop } = scroller;
    if (scrollHeight <= clientHeight + 1) {
      track.hidden = true;
      return;
    }
    track.hidden = false;
    const trackH = track.clientHeight;
    thumbH = Math.max(32, (clientHeight / scrollHeight) * trackH);
    const top = (scrollTop / (scrollHeight - clientHeight)) * (trackH - thumbH);
    thumb.style.height = `${thumbH}px`;
    thumb.style.transform = `translateY(${top}px)`;
  };

  scroller.addEventListener(
    "scroll",
    () => {
      layout();
      show();
    },
    { passive: true },
  );
  new ResizeObserver(layout).observe(content);
  new ResizeObserver(layout).observe(scroller);

  // Near the right edge: reveal it so it can be grabbed.
  window.addEventListener("mousemove", (e) => {
    if (window.innerWidth - e.clientX < 28) show();
  });

  // Dragging the thumb.
  let dragging = false;
  let startY = 0;
  let startTop = 0;
  thumb.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    cancelGlide();
    dragging = true;
    startY = e.clientY;
    startTop = scroller.scrollTop;
    thumb.setPointerCapture(e.pointerId);
    track.classList.add("dragging");
  });
  thumb.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const ratio = (scroller.scrollHeight - scroller.clientHeight) / (track.clientHeight - thumbH);
    scroller.scrollTop = startTop + (e.clientY - startY) * ratio;
  });
  const stop = () => {
    dragging = false;
    track.classList.remove("dragging");
    show();
  };
  thumb.addEventListener("pointerup", stop);
  thumb.addEventListener("pointercancel", stop);

  // Clicking the track jumps there.
  track.addEventListener("pointerdown", (e) => {
    if (e.target !== track || e.button !== 0) return;
    cancelGlide();
    const rect = track.getBoundingClientRect();
    const ratio = (e.clientY - rect.top - thumbH / 2) / (rect.height - thumbH);
    scroller.scrollTo({ top: ratio * (scroller.scrollHeight - scroller.clientHeight), behavior: "smooth" });
  });

  layout();
  return layout;
}
