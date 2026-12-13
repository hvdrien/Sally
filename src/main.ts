import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/inter/wght-italic.css";
import "@fontsource/libertinus-serif/400.css";
import "@fontsource/libertinus-serif/400-italic.css";
import "@fontsource/libertinus-serif/600.css";
import "@fontsource/ia-writer-mono/400.css";
import "@fontsource/ia-writer-mono/400-italic.css";
import "@fontsource/ia-writer-mono/700.css";
import "./style.css";

import { Compartment, EditorState, Prec } from "@codemirror/state";
import { drawSelection, EditorView, keymap, placeholder } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { listen } from "@tauri-apps/api/event";
import { open as openDialog, save as saveDialog } from "@tauri-apps/plugin-dialog";
import { check, Update } from "@tauri-apps/plugin-updater";

import {
  forgetRecent,
  pushRecent,
  recentFiles,
  saveCursor,
  savedCursor,
  saveSettings,
  settings,
  FONTS,
  SIZES,
  WIDTHS,
} from "./settings";
import { icon, IconName } from "./icons";
import { customScrollbar } from "./scrollbar";
import { setTip, tooltips } from "./tooltip";
import { rightDragMovesWindow } from "./windrag";
import { Heading, headings, markup, toggleItalic } from "./markup";
import { focusSentence } from "./focus";
import { cancelGlide, centerCaret, typewriter } from "./typewriter";
import { isWritingKey, soundForKey, soundForKeyUp, warmSounds } from "./sounds";
import { elfFilter, internal } from "./elf";
import { typography } from "./typography";
import { cjkFonts, locale, t, translatePage } from "./i18n";
import { formatOf, toDocx, toPlainText } from "./export";
import { closeSearch, openFind, openReplace, searchExtension, searchPanelOpen } from "./search";
import { selectAll } from "./select";

const win = getCurrentWindow();
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// ============================================================ small helpers

let toastTimer = 0;
function toast(text: string, ms = 1600) {
  const box = $("toast");
  box.textContent = text;
  box.hidden = false;
  // restart the little entrance animation
  box.style.animation = "none";
  void box.offsetWidth;
  box.style.animation = "";
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (box.hidden = true), ms);
}

const fileName = (p: string) => p.split(/[\\/]/).pop() ?? p;
const stem = (p: string) => fileName(p).replace(/\.(md|markdown|txt)$/i, "");
const dirOf = (p: string) => p.slice(0, Math.max(p.lastIndexOf("\\"), p.lastIndexOf("/")));
// Words, and each Chinese or Japanese character on its own (that is how they count).
const WORD_RE =
  /[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]|(?:[^\P{L}\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]|\p{N})+(?:[’'-](?:[^\P{L}\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}]|\p{N})+)*/gu;
const countWords = (s: string) => s.match(WORD_RE)?.length ?? 0;

// ============================================================ editor

const focusC = new Compartment();
const elfC = new Compartment();
const spellC = new Compartment();

// The system's own spell checker (red underlines, suggestions on right-click).
const spelling = () => EditorView.contentAttributes.of({ spellcheck: settings.spelling ? "true" : "false" });

let lastElfToast = 0;
function elfBlocked() {
  const now = Date.now();
  if (now - lastElfToast > 2500) {
    toast(t.elfBlocked);
    lastElfToast = now;
  }
}

const appKeys = Prec.high(
  keymap.of([
    { key: "Mod-i", run: toggleItalic, preventDefault: true },
  ]),
);

function extensions() {
  return [
    history(),
    drawSelection(),
    EditorView.lineWrapping,
    EditorState.allowMultipleSelections.of(false),
    placeholder(t.placeholder),
    spellC.of(spelling()),
    EditorView.contentAttributes.of({
      autocorrect: "off",
      autocapitalize: "off",
      "aria-label": t.text,
    }),
    markup,
    focusC.of(settings.focus ? focusSentence : []),
    typewriter(() => settings.typewriter),
    elfC.of(settings.elf ? elfFilter(elfBlocked) : []),
    typography,
    searchExtension,
    appKeys,
    selectAll,
    keymap.of([...historyKeymap, ...defaultKeymap]),
    EditorView.updateListener.of((u) => {
      if (u.docChanged) {
        scheduleSave();
        scheduleStats();
      }
      if (u.selectionSet || u.docChanged) {
        scheduleCursorSave();
        updateCurrentChapter();
        scheduleCount();
      }
    }),
    EditorView.domEventHandlers({
      keydown(e) {
        if (settings.sounds) soundForKey(e);
        if (isWritingKey(e)) startTyping();
        return false;
      },
      keyup(e) {
        if (settings.sounds) soundForKeyUp(e);
        return false;
      },
    }),
  ];
}

const view = new EditorView({
  parent: $("editor"),
  state: EditorState.create({ doc: "", extensions: extensions() }),
});

if (import.meta.env.DEV) (window as unknown as { sally: unknown }).sally = { view, EditorView };

// ============================================================ files

let current = ""; // full path of the open file
let eol = "\n"; // keep the file's own line endings
let lastSaved = ""; // what is on disk, as far as we know
let lastBackup = "";
let saveTimer = 0;
let saving: Promise<void> = Promise.resolve();
let closeWarnedFor: string | null = null; // the text we warned about, if any

/** True when the text on screen is not what is on disk. */
const unsaved = () => !!current && docText() !== lastSaved;

const docText = () => view.state.doc.sliceString(0, undefined, eol);

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => void save(), 700);
}

function save(): Promise<void> {
  clearTimeout(saveTimer);
  saving = saving.then(async () => {
    if (!current) return;
    const text = docText();
    if (text === lastSaved) return;
    try {
      await invoke("write_text", { path: current, content: text });
      lastSaved = text;
    } catch (e) {
      toast(t.cantSave(e), 5000);
    }
  });
  return saving;
}

/** "2026-12-06 14-32-05": the name of a backup, in local time, sorts by date. */
function stamp(d = new Date()) {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}`;
}

/** Whether the text on screen is now safe in a backup. */
async function backupNow(): Promise<boolean> {
  if (!current) return true;
  const text = docText();
  if (text === lastBackup) return true;
  try {
    await invoke("backup", { path: current, content: text, stamp: stamp() });
    lastBackup = text;
    return true;
  } catch {
    /* a failed backup must never get in the way of writing */
    return false;
  }
}
setInterval(() => void backupNow(), 10 * 60 * 1000);

async function load(path: string) {
  await save();
  await backupNow();
  const raw = await invoke<string>("read_text", { path });
  eol = raw.includes("\r\n") ? "\r\n" : "\n";
  current = path;
  lastSaved = raw;
  lastBackup = raw;

  const doc = raw.replace(/\r\n/g, "\n");
  const pos = savedCursor(path);
  const anchor = pos >= 0 && pos <= doc.length ? pos : doc.length;
  view.setState(EditorState.create({ doc, selection: { anchor }, extensions: extensions() }));

  pushRecent(path);
  document.body.classList.remove("writing");
  $("title-name").textContent = stem(path);
  void win.setTitle(`${stem(path)} — Sally`);
  lastHeadings = "";
  refreshStats();
  void backupNow();
  view.focus();
  centerCaret(view, false);
}

async function openPath(path: string) {
  if (path === current) return;
  if (!(await invoke<boolean>("file_exists", { path }))) {
    forgetRecent(path);
    toast(t.gone);
    return;
  }
  try {
    await load(path);
  } catch (e) {
    toast(t.cantOpen(e), 5000);
  }
}

const FILTERS = [{ name: t.textFiles, extensions: ["md", "markdown", "txt"] }];
const withExt = (p: string) => (/\.(md|markdown|txt)$/i.test(p) ? p : p + ".md");

async function openFile() {
  closeMenu();
  const picked = await openDialog({ multiple: false, directory: false, filters: FILTERS, defaultPath: dirOf(current) });
  if (typeof picked === "string") await openPath(picked);
}

async function newFile() {
  closeMenu();
  const picked = await saveDialog({ filters: FILTERS, defaultPath: `${dirOf(current)}\\${t.untitled}.md` });
  if (!picked) return;
  const path = withExt(picked);
  // Never blank an existing file: if it exists, just open it.
  if (!(await invoke<boolean>("file_exists", { path }))) await invoke("write_text", { path, content: "" });
  await openPath(path);
}

async function exportFile() {
  closeMenu();
  if (!current) return;
  const filters = (["docx", "txt", "md"] as const).map((f) => ({ name: t.formats[f], extensions: [f] }));
  const picked = await saveDialog({ filters, defaultPath: `${dirOf(current)}\\${stem(current)}.docx` });
  if (!picked) return;
  const format = formatOf(picked);
  const path = format ? picked : picked + ".docx";
  if (path.toLowerCase() === current.toLowerCase()) return; // that's the file itself, already saved
  const doc = view.state.doc.toString();
  try {
    if (format === "txt") await invoke("write_text", { path, content: toPlainText(doc, eol) });
    else if (format === "md") await invoke("write_text", { path, content: docText() });
    else await invoke("write_bytes", { path, content: Array.from(toDocx(doc, stem(current), locale)) });
  } catch (e) {
    toast(t.cantExport(e), 5000);
  }
}

// Someone (Obsidian?) changed the file while Sally was in the background.
window.addEventListener("focus", async () => {
  if (!current) return;
  await saving;
  let disk: string;
  try {
    disk = await invoke<string>("read_text", { path: current });
  } catch {
    return; // missing: the next save will recreate it
  }
  if (disk === lastSaved) return;
  if (docText() === lastSaved) {
    const doc = disk.replace(/\r\n/g, "\n");
    const head = Math.min(view.state.selection.main.head, doc.length);
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: doc },
      selection: { anchor: head },
      annotations: internal.of(true),
    });
    lastSaved = disk;
    toast(t.reloaded);
  } else {
    await invoke("backup", { path: current, content: disk, stamp: stamp() }).catch(() => {});
    lastSaved = disk;
    await save();
    toast(t.conflict, 5000);
  }
});

let cursorTimer = 0;
function scheduleCursorSave() {
  clearTimeout(cursorTimer);
  cursorTimer = window.setTimeout(() => current && saveCursor(current, view.state.selection.main.head), 400);
}

// ============================================================ outline & stats

let outline: Heading[] = [];
let lastHeadings = "";
let statsTimer = 0;

function scheduleStats() {
  clearTimeout(statsTimer);
  statsTimer = window.setTimeout(refreshStats, 300);
}

let totalWords = 0;
let countTimer = 0;

// The words of the selection, or of the whole text when nothing is selected.
// (Not while searching: the selection is only the match then.)
function showCount() {
  countTimer = 0;
  const { main } = view.state.selection;
  const picked = !main.empty && !searchPanelOpen(view.state);
  $("count").textContent = t.words(picked ? countWords(view.state.sliceDoc(main.from, main.to)) : totalWords);
  document.body.classList.toggle("picked", picked);
}

// Follows the mouse while the selection is being dragged.
function scheduleCount() {
  if (!countTimer) countTimer = window.setTimeout(showCount, 30);
}

function refreshStats() {
  totalWords = countWords(view.state.doc.toString());
  showCount();

  outline = headings(view.state);
  const key = JSON.stringify(outline.map((h) => [h.level, h.text]));
  if (key !== lastHeadings) {
    lastHeadings = key;
    renderOutline();
  }
  updateCurrentChapter();
}

function renderOutline() {
  const nav = $("outline");
  nav.hidden = outline.length === 0;
  const toc = $("toc");
  toc.replaceChildren();
  outline.forEach((h, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `l${h.level}`;
    const tick = document.createElement("span");
    tick.className = "tick";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = h.text || t.untitled;
    b.append(tick, name);
    b.onclick = () => goToHeading(i);
    toc.appendChild(b);
  });
  currentChapter = -2;
  markLong();
}

let currentChapter = -2;
function updateCurrentChapter() {
  const head = view.state.selection.main.head;
  let idx = -1;
  for (let i = 0; i < outline.length && outline[i].pos <= head; i++) idx = i;
  if (idx === currentChapter) return;
  currentChapter = idx;
  const items = $("toc").children;
  for (let i = 0; i < items.length; i++) items[i].classList.toggle("on", i === idx);
}

// A list too long for the window (it scrolls, and spreads out without
// animation: see style.css) opens on the current chapter.
const markLong = () => $("toc").classList.toggle("long", outline.length * 26 > window.innerHeight * 0.76);
window.addEventListener("resize", markLong);
$("outline").addEventListener("mouseenter", () => {
  const toc = $("toc");
  const on = toc.querySelector<HTMLElement>(".on");
  if (on) toc.scrollTop = on.offsetTop - toc.clientHeight / 2;
});

function goToHeading(i: number) {
  if (outline[i]) goToLine(outline[i].pos);
}

/** Back: the start of this chapter, or the previous one if already there. */
function jumpChapter(dir: 1 | -1) {
  const here = view.state.doc.lineAt(view.state.selection.main.head).from;
  const list = headings(view.state);
  const h = dir > 0 ? list.find((h) => h.pos > here) : list.filter((h) => h.pos < here).pop();
  if (h) goToLine(h.pos);
}

function goToLine(pos: number) {
  const line = view.state.doc.lineAt(pos);
  // Centred mode jumps there too, then adjusts: gliding that far over lines
  // not measured yet would stop short.
  cancelGlide();
  const yMargin = settings.typewriter ? view.scrollDOM.clientHeight * 0.4 : 120;
  view.dispatch({
    selection: { anchor: line.to },
    effects: EditorView.scrollIntoView(line.from, { y: "start", yMargin }),
  });
  if (settings.typewriter) centerCaret(view);
  view.focus();
}

// ============================================================ settings

const darkQuery = matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
  const t = settings.theme === "system" ? (darkQuery.matches ? "dark" : "light") : settings.theme;
  document.documentElement.dataset.theme = t;
  void win.setTheme(settings.theme === "system" ? null : t).catch(() => {});
  applyLayout();
}
darkQuery.addEventListener("change", applyTheme);

function applyLayout() {
  const root = document.documentElement.style;
  const font = FONTS[settings.font] ?? FONTS[0];
  root.setProperty("--size", `${Math.round(SIZES[settings.size] * font.scale)}px`);
  const dark = document.documentElement.dataset.theme === "dark";
  const index = FONTS.indexOf(font);
  root.setProperty("--font", [font.family, cjkFonts?.[index], font.generic].filter(Boolean).join(", "));
  root.setProperty("--weight", String(font.weight[dark ? 1 : 0]));
  root.setProperty("--measure", `${Math.round(WIDTHS[settings.width] * font.ch)}ch`);
  document.body.classList.toggle("sally-focus", settings.focus);
  document.body.classList.toggle("sally-typewriter", settings.typewriter);
  view.requestMeasure();
  if (settings.typewriter) centerCaret(view);
}

function change(fn: () => void) {
  fn();
  saveSettings();
  applyLayout();
}

const actions = {
  sizeUp: () => change(() => (settings.size = Math.min(SIZES.length - 1, settings.size + 1))),
  sizeDown: () => change(() => (settings.size = Math.max(0, settings.size - 1))),
  sizeReset: () => change(() => (settings.size = 1)),
  sizeCycle: () => change(() => (settings.size = (settings.size + 1) % SIZES.length)),
  font: () => change(() => (settings.font = (settings.font + 1) % FONTS.length)),
  width: () => change(() => (settings.width = (settings.width + 1) % WIDTHS.length)),
  theme: () => {
    const order = ["system", "light", "dark"] as const;
    settings.theme = order[(order.indexOf(settings.theme) + 1) % order.length];
    saveSettings();
    applyTheme();
  },
  focus: () => {
    settings.focus = !settings.focus;
    view.dispatch({ effects: focusC.reconfigure(settings.focus ? focusSentence : []) });
    change(() => {});
  },
  typewriter: () =>
    change(() => (settings.typewriter = !settings.typewriter)),
  sounds: () =>
    change(() => {
      settings.sounds = !settings.sounds;
      if (settings.sounds) void warmSounds();
    }),
  elf: () => {
    settings.elf = !settings.elf;
    view.dispatch({ effects: elfC.reconfigure(settings.elf ? elfFilter(elfBlocked) : []) });
    change(() => {});
  },
  spelling: () => {
    settings.spelling = !settings.spelling;
    view.dispatch({ effects: spellC.reconfigure(spelling()) });
    change(() => {});
  },
  fullscreen: async () => {
    const fs = await win.isFullscreen();
    await win.setFullscreen(!fs);
  },
  saveNow: async () => {
    await save();
  },
};

// App shortcuts work wherever the focus is.
window.addEventListener(
  "keydown",
  (e) => {
    const mod = e.ctrlKey || e.metaKey;
    let run: (() => unknown) | null = null;
    if (mod && !e.altKey) {
      switch (e.key.toLowerCase()) {
        case "n": run = newFile; break;
        case "o": run = openFile; break;
        case "e": run = exportFile; break;
        case "s": run = actions.saveNow; break;
        case "=": case "+": run = actions.sizeUp; break;
        case "-": case "_": run = actions.sizeDown; break;
        case "f": run = () => openFind(view); break;
        case "h": run = () => openReplace(view); break;
        case "0": case "à": run = actions.sizeReset; break;
        case "l": run = actions.width; break;
        case "pageup": run = () => jumpChapter(-1); break;
        case "pagedown": run = () => jumpChapter(1); break;
        case "t": run = actions.theme; break;
        case "r": case "p": case "g": case "j": case "u": run = () => {}; break; // swallow browser shortcuts
      }
    } else if (!e.altKey) {
      switch (e.key) {
        case "F6": run = actions.focus; break;
        case "F7": run = actions.typewriter; break;
        case "F8": run = actions.sounds; break;
        case "F9": run = actions.elf; break;
        case "F11": run = actions.fullscreen; break;
        case "F5": case "F3": case "F12": run = () => {}; break;
        case "Escape":
          if (!$("menu").hidden) run = closeMenu;
          else if (searchPanelOpen(view.state)) run = () => closeSearch(view);
          break;
      }
    }
    if (run) {
      e.preventDefault();
      e.stopPropagation();
      void run();
    }
  },
  true,
);

// ============================================================ chrome: out of the way

// Everything is there when a file opens. From the first key ("writing"), the
// title bar and the chapters only come back when the mouse goes near them; the
// word count, which is only there to be read, comes back as soon as it moves.

function startTyping() {
  const { classList } = document.body;
  if (classList.contains("typing")) return;
  classList.add("typing", "writing");
  classList.remove("near-bar", "near-outline");
}

const NEAR = 36; // px around an element
function isNear(id: string, x: number, y: number) {
  const r = $(id).getBoundingClientRect();
  return x >= r.left - NEAR && x <= r.right + NEAR && y >= r.top - NEAR && y <= r.bottom + NEAR;
}
function reveal(x: number, y: number) {
  document.body.classList.toggle("near-bar", isNear("bar", x, y));
  document.body.classList.toggle("near-outline", isNear("outline", x, y));
}
document.documentElement.addEventListener("mouseleave", () =>
  document.body.classList.remove("near-bar", "near-outline"),
);

let lastMouse = { x: -1, y: -1 };
window.addEventListener("mousemove", (e) => {
  // ignore tiny jitters so a resting hand doesn't bring the interface back
  if (Math.abs(e.screenX - lastMouse.x) + Math.abs(e.screenY - lastMouse.y) < 4) return;
  lastMouse = { x: e.screenX, y: e.screenY };
  document.body.classList.remove("typing");
  reveal(e.clientX, e.clientY);
});

// ============================================================ title bar & menu

$("win-min").onclick = () => void win.minimize();
$("win-max").onclick = () => void win.toggleMaximize();
$("win-close").onclick = () => void win.close();

function closeMenu() {
  if ($("menu").hidden) return;
  $("menu").hidden = true;
  $("title").classList.remove("open");
  view.focus();
}

function menuItem(
  label: string,
  opts: { icon?: IconName; kbd?: string; check?: boolean; run: () => unknown },
) {
  const b = document.createElement("button");
  b.className = "item";
  b.type = "button";
  const lead = document.createElement("span");
  lead.className = opts.check !== undefined ? "lead check" : "lead";
  const name = opts.check !== undefined ? (opts.check ? "check" : null) : opts.icon;
  if (name) lead.innerHTML = icon(name);
  const l = document.createElement("span");
  l.className = "label";
  l.textContent = label;
  b.append(lead, l);
  if (opts.kbd) {
    const k = document.createElement("span");
    k.className = "kbd";
    k.textContent = opts.kbd;
    b.appendChild(k);
  }
  b.onclick = () => {
    void opts.run();
  };
  return b;
}

function sep() {
  const d = document.createElement("div");
  d.className = "sep";
  return d;
}

const THEME_ICON = { system: "computer", light: "sun", dark: "moon" } as const;

async function openMenu() {
  const menu = $("menu");
  const keepOpen = (fn: () => unknown) => async () => {
    await fn();
    void openMenu();
  };
  menu.replaceChildren(
    menuItem(t.newFile, { icon: "file", kbd: "Ctrl+N", run: newFile }),
    menuItem(t.open, { icon: "file-open", kbd: "Ctrl+O", run: openFile }),
    menuItem(t.exportAs, { icon: "file-export", kbd: "Ctrl+E", run: exportFile }),
    sep(),
    menuItem(t.focus, { kbd: "F6", check: settings.focus, run: keepOpen(actions.focus) }),
    menuItem(t.typewriter, { kbd: "F7", check: settings.typewriter, run: keepOpen(actions.typewriter) }),
    menuItem(t.sounds, { kbd: "F8", check: settings.sounds, run: keepOpen(actions.sounds) }),
    menuItem(t.elf, { kbd: "F9", check: settings.elf, run: keepOpen(actions.elf) }),
    menuItem(t.spelling, { check: settings.spelling, run: keepOpen(actions.spelling) }),
    sep(),
    menuItem(t.themes[settings.theme], { icon: THEME_ICON[settings.theme], kbd: "Ctrl+T", run: keepOpen(actions.theme) }),
    menuItem(t.fonts[settings.font], { icon: "font-family", run: keepOpen(actions.font) }),
    menuItem(t.sizes[settings.size], { icon: "font-size", kbd: "Ctrl+ / Ctrl−", run: keepOpen(actions.sizeCycle) }),
    menuItem(t.widths[settings.width], { icon: "expand-width", kbd: "Ctrl+L", run: keepOpen(actions.width) }),
  );
  menu.hidden = false;
  $("title").classList.add("open");
}

$("title").onclick = (e) => {
  e.stopPropagation();
  if ($("menu").hidden) void openMenu();
  else closeMenu();
};
document.addEventListener("mousedown", (e) => {
  const menu = $("menu");
  if (!menu.hidden && !menu.contains(e.target as Node) && !$("title").contains(e.target as Node)) closeMenu();
});

// ============================================================ drag & drop, closing

void getCurrentWebview().onDragDropEvent((e) => {
  if (e.payload.type === "drop" && e.payload.paths.length) void openPath(e.payload.paths[0]);
});

// A file opened (double-click, "Open with") while Sally was already running.
void listen<string>("open-file", (e) => void openPath(e.payload));

// ============================================================ updates

// A new version is fetched quietly in the background, then installed when
// Sally closes: nothing ever interrupts the writing.
let readyUpdate: Update | null = null;
async function fetchUpdate() {
  if (import.meta.env.DEV) return;
  try {
    const update = await check();
    if (!update) return;
    await update.download();
    readyUpdate = update;
  } catch {
    /* offline, or no release yet: next launch will try again */
  }
}
setTimeout(() => void fetchUpdate(), 5000);

// If the text could not be written, the first close keeps Sally open with the
// text on screen and says why; closing again quits anyway. The update waits for
// a close where everything is safely on disk.
void win.onCloseRequested(async (event) => {
  await save();
  if (current) saveCursor(current, view.state.selection.main.head);
  if (unsaved()) {
    const backedUp = await backupNow();
    // Warn again whenever the text has changed since the last warning.
    if (closeWarnedFor !== docText()) {
      closeWarnedFor = docText();
      event.preventDefault();
      toast(t.closeUnsaved(backedUp), 10000);
    }
    return;
  }
  await backupNow();
  if (readyUpdate) await readyUpdate.install({ restartAfterInstall: false }).catch(() => {});
});

window.addEventListener("contextmenu", (e) => {
  // Keep the native menu for text editing only.
  if (!(e.target as HTMLElement).closest(".cm-content, input")) e.preventDefault();
});

// ============================================================ the rest of the chrome

translatePage();
$("chev").innerHTML = icon("chevron-down");
customScrollbar(view.scrollDOM, view.contentDOM);
rightDragMovesWindow();
tooltips();
void getVersion().then((v) => setTip($("title"), `Sally ${v}`));

// ============================================================ start

async function start() {
  applyTheme();
  applyLayout();
  if (settings.sounds) void warmSounds();
  try {
    const launched = await invoke<string | null>("launch_file");
    let path = launched ?? recentFiles()[0];
    if (!path || !(await invoke<boolean>("file_exists", { path }))) path = await invoke<string>("default_file", { name: t.untitled });
    await load(path);
  } catch (e) {
    toast(t.startError(e), 6000);
  } finally {
    await win.show();
    await win.setFocus();
    view.focus();
    centerCaret(view, false);
  }
}

void start();
