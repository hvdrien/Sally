# Sally

Un éditeur de texte gratuit et open source, ultra minimaliste. Pour écrire, juste écrire.

Sally ouvre toujours le dernier fichier, là où tu t'étais arrêté. Elle enregistre toute seule.
Pas de panneau de réglages, pas de correcteur, pas de distractions.
Sally parle la langue de ton ordinateur (français ou anglais) et se rouvre à la même place, à la même taille.

## Raccourcis

| | |
|---|---|
| **Ctrl+N** | Nouveau fichier |
| **Ctrl+O** | Ouvrir un fichier |
| **Ctrl+F** / **Ctrl+H** | Rechercher et remplacer (Échap pour fermer) |
| **Ctrl+I** | Italique |
| **Ctrl+=** / **Ctrl+−** / **Ctrl+0** | Taille du texte |
| **Ctrl+L** | Largeur : étroit, moyen, large |
| **Ctrl+T** | Thème : auto, clair, sombre |
| **F6** | Focus : seule la phrase en cours reste nette |
| **F7** | Centrée : la ligne en cours reste au milieu |
| **F8** | Sons du clavier |
| **F9** | Hemingway : on avance, on ne peut pas effacer |
| **F11** | Plein écran |

**Clic droit maintenu + glisser** n'importe où : déplace la fenêtre.

Tout le reste (police sans serif, serif ou mono, récents…) est dans le petit menu qui s'ouvre en cliquant sur le nom du fichier, en haut. Pour renommer un fichier, fais-le dans l'explorateur : Sally ne s'occupe que d'écrire.

## Écrire

- `# Titre` : un chapitre (le `#` reste caché, sauf quand le curseur est sur le titre). `## Titre` : une partie. Ils apparaissent dans les traits à gauche ; survole-les pour naviguer.
- `*texte*` : italique (ou Ctrl+I). Les astérisques disparaissent quand le curseur n'est pas dessus.
- `***` seul sur une ligne : un changement de scène.
- La typographie se fait toute seule, dans la langue de l’ordinateur. En français : `'` → `’`, `"` → `« »`, espaces fines avant `! ? ;`, `...` → `…`, `--` → `—`, et `- ` en début de ligne → tiret de dialogue. En anglais : `' "` → `‘ ’ “ ”`, `...` → `…`, `--` → `—`.

Les fichiers sont de simples `.md` : Obsidian (et n'importe quel éditeur) les lit sans problème.

## Où sont mes fichiers ?

- Au premier lancement : `Documents\Sally\Sans titre.md`.
- Sauvegardes automatiques (toutes les 10 minutes, à l'ouverture et à la fermeture, 60 copies par fichier) :
  `%APPDATA%\app.sally.editor\backups\`

## Développer

Prérequis : [Node.js](https://nodejs.org), [Rust](https://rustup.rs) et les [prérequis Tauri](https://tauri.app/start/prerequisites/).

```
npm install
npm run tauri dev      # l'appli, avec rechargement à chaud
npm run dev            # juste l'éditeur dans un navigateur (fichiers simulés)
npm run tauri build    # l'installeur Windows
```

Pile : Tauri 2, CodeMirror 6, TypeScript sans framework. Polices : Inter, Libertinus Serif, iA Writer Mono (SIL Open Font License). Icônes : `src/icons/`. Sons du clavier : « HMX Lotus », enregistré par ricecloud ASMR, pack [Mechvibes](https://mechvibes.com/sound-packs/hmx-lotus), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/keyboard/`).

## Licence

MIT
