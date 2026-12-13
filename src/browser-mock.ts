// Development only: fakes Sally's native side in a normal browser.
// Files live in localStorage under "sally.mockfs".

import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";
import { version } from "../package.json";
import { lang } from "./i18n";

const SAMPLE_FR = `# Le bonnet

Sally avait trouvé le bonnet dans une boîte à chaussures, entre deux lettres jamais envoyées et un ticket de cinéma.

Il était rouge, un peu trop grand, et il sentait la poussière et le *sucre brûlé*. Elle l'a mis sans réfléchir. Puis elle s'est assise et elle a écrit, sans s'arrêter, jusqu'à ce que la nuit tombe.

***

Le lendemain, elle ne se souvenait de rien. Les pages, elles, se souvenaient de tout.

# La route

Ils sont partis tôt. Personne n'a parlé pendant la première heure : il y avait trop de brouillard, et trop de choses à ne pas dire.

## Le pont

*Ne regarde pas en bas*, pensa-t-elle. Évidemment, elle regarda.
`;

const SAMPLE_EN = `# The hat

Sally had found the hat in a shoebox, between two letters never sent and a cinema ticket.

It was red, a little too big, and it smelled of dust and *burnt sugar*. She put it on without thinking. Then she sat down and wrote, without stopping, until night fell.

***

The next day, she remembered nothing. The pages, though, remembered everything.

# The road

They left early. Nobody spoke for the first hour: there was too much fog, and too many things not to say.

## The bridge

*Don't look down*, she thought. Of course, she looked.
`;

const SAMPLE = lang === "fr" ? SAMPLE_FR : SAMPLE_EN;

type Files = Record<string, string>;
const KEY = "sally.mockfs";
const DIR = "C:\\Users\\Moi\\Documents\\Sally\\";

function files(): Files {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
function store(f: Files) {
  localStorage.setItem(KEY, JSON.stringify(f));
}

// To try a failing disk: localStorage["sally.mockfail"] = "save" (writing fails)
// or "all" (writing and backups fail).
const failing = (what: "save" | "backup") => {
  const fail = localStorage.getItem("sally.mockfail");
  return fail === "all" || fail === what;
};

export function installBrowserMock() {
  mockWindows("main");
  mockIPC((cmd, args) => {
    const a = (args ?? {}) as Record<string, string>;
    const f = files();
    if (cmd === "write_text" && failing("save")) throw "disque plein (simulation)";
    if (cmd === "backup" && failing("backup"))
      throw "disque plein (simulation)";
    switch (cmd) {
      case "read_text":
        if (!(a.path in f)) throw "introuvable";
        return f[a.path];
      case "write_text":
        f[a.path] = a.content;
        store(f);
        return null;
      case "file_exists":
        return a.path in f;
      case "default_file": {
        const path = `${DIR}${a.name}.md`;
        if (!(path in f)) {
          f[path] = SAMPLE;
          store(f);
        }
        return path;
      }
      case "launch_file":
        return null;
      case "plugin:app|version":
        return version;
      case "backup":
      case "write_bytes":
        return null;
      case "plugin:dialog|open":
      case "plugin:dialog|save": {
        const p = window.prompt("Chemin du fichier (simulation)", `${DIR}nouveau.md`);
        return p || null;
      }
      case "plugin:window|is_fullscreen":
      case "plugin:window|is_maximized":
        return false;
      case "plugin:window|destroy":
        // A close went through: the page stands in for the window that is gone.
        (window as unknown as { sallyClosed: boolean }).sallyClosed = true;
        return null;
      default:
        return null;
    }
  }, { shouldMockEvents: true });
}
