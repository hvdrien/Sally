// Development only: fakes Sally's native side in a normal browser.
// Files live in localStorage under "sally.mockfs".

import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";

const SAMPLE = `# Le bonnet

Sally avait trouvé le bonnet dans une boîte à chaussures, entre deux lettres jamais envoyées et un ticket de cinéma.

Il était rouge, un peu trop grand, et il sentait la poussière et le *sucre brûlé*. Elle l'a mis sans réfléchir. Puis elle s'est assise et elle a écrit, sans s'arrêter, jusqu'à ce que la nuit tombe.

***

Le lendemain, elle ne se souvenait de rien. Les pages, elles, se souvenaient de tout.

# La route

Ils sont partis tôt. Personne n'a parlé pendant la première heure : il y avait trop de brouillard, et trop de choses à ne pas dire.

## Le pont

*Ne regarde pas en bas*, pensa-t-elle. Évidemment, elle regarda.
`;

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

export function installBrowserMock() {
  mockWindows("main");
  mockIPC((cmd, args) => {
    const a = (args ?? {}) as Record<string, string>;
    const f = files();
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
      case "plugin:event|listen":
        return Math.floor(Math.random() * 1e6);
      default:
        return null;
    }
  });
}
