// Sally's own tooltip, in place of the system's: a small dark label with an
// arrow, for anything that has a data-tip.

const DELAY = 450; // ms before the first one
const CHAIN = 300; // ms during which the next one shows at once
const GAP = 8; // px between the element and the label, arrow included
const EDGE = 6; // px kept clear along the window's edges

export function setTip(el: HTMLElement, text: string) {
  el.dataset.tip = text;
}

export function tooltips() {
  const tip = document.createElement("div");
  tip.id = "tip";
  tip.setAttribute("aria-hidden", "true");
  tip.hidden = true;
  document.body.appendChild(tip);

  let over: HTMLElement | null = null;
  let timer = 0;
  let hiddenAt = -CHAIN;

  const show = (el: HTMLElement) => {
    // Nothing over an open menu, or for a button that has just gone.
    if (!el.isConnected || el.classList.contains("open")) return;
    tip.textContent = el.dataset.tip ?? "";
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const { offsetWidth: w, offsetHeight: h } = tip;
    const middle = r.left + r.width / 2;
    const left = Math.max(EDGE, Math.min(window.innerWidth - w - EDGE, middle - w / 2));
    const above = r.top > window.innerHeight / 2; // towards the middle of the window
    tip.classList.toggle("above", above);
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(above ? r.top - GAP - h : r.bottom + GAP)}px`;
    tip.style.setProperty("--arrow", `${Math.round(middle - left)}px`);
  };

  const hide = () => {
    clearTimeout(timer);
    if (tip.hidden) return;
    tip.hidden = true;
    hiddenAt = performance.now();
  };

  document.addEventListener("mouseover", (e) => {
    const el = (e.target as Element).closest<HTMLElement>("[data-tip]");
    if (el === over) return;
    hide();
    over = el;
    if (!el) return;
    const wait = performance.now() - hiddenAt < CHAIN ? 0 : DELAY;
    timer = window.setTimeout(() => show(el), wait);
  });
  document.documentElement.addEventListener("mouseleave", () => {
    hide();
    over = null;
  });
  // A click, a key, a scroll: the label has done its job.
  for (const type of ["pointerdown", "keydown", "wheel"])
    window.addEventListener(type, hide, { capture: true, passive: true });
  window.addEventListener("blur", hide);
}
