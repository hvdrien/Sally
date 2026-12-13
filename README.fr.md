# Sally

**Un éditeur de texte gratuit et open source, ultra minimaliste, pour écrire de la fiction. Pour écrire, juste écrire.**

Sally ouvre toujours le dernier fichier, là où tu t'étais arrêté. Elle enregistre toute seule.
Pas de panneau de réglages, pas de distractions.
Sally parle la langue de ton ordinateur (français, anglais, espagnol, allemand, italien, portugais, japonais ou chinois), se rouvre à la même place, à la même taille, et se met à jour toute seule quand tu la fermes.

![Sally, thème clair](docs/images/light.png)

[English version](README.md)

## Télécharger

| Système | Fichier |
|---|---|
| **Windows** 10 / 11 | `Sally_x.y.z_x64-setup.exe` |
| **macOS** (Apple Silicon et Intel) | `Sally_x.y.z_universal.dmg` |
| **Linux** | `Sally_x.y.z_amd64.AppImage` ou `.deb` |

Tout est dans la **[dernière version](../../releases/latest)**. Une fois installée, Sally se met à jour toute seule : elle télécharge la nouvelle version en arrière-plan et l'installe quand tu la fermes.

> **État :** 1.x, testée sur Windows. Les versions macOS et Linux sont construites à partir du même code mais n'ont pas encore été essayées sur une vraie machine : les retours sont bienvenus.

> **Les installeurs ne sont pas encore signés.**
> **Windows :** SmartScreen peut afficher *Windows a protégé votre ordinateur*. Clique sur *Informations complémentaires* → *Exécuter quand même*.
> **macOS :** si Sally « ne peut pas être ouverte » ou « est endommagée », clic droit sur l'app → *Ouvrir*, ou lance une fois `xattr -cr /Applications/Sally.app`.
> Chaque version donne le SHA-256 de ses fichiers (`Get-FileHash` sous Windows, `shasum -a 256` sous macOS).

## Raccourcis

| | |
|---|---|
| **Ctrl+N** | Nouveau fichier |
| **Ctrl+O** | Ouvrir un fichier |
| **Ctrl+E** | Exporter : Word (.docx), texte brut (.txt) ou Markdown (.md), au choix dans la fenêtre d'enregistrement |
| **Ctrl+F** / **Ctrl+H** | Rechercher et remplacer (Échap pour fermer) |
| **Ctrl+Page↑** / **Ctrl+Page↓** | Chapitre précédent / suivant |
| **Ctrl+A** | Sélectionner le paragraphe ; encore une fois, tout le texte |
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

Tout le reste (orthographe, police, taille, largeur, thème) est dans le petit menu qui s'ouvre en cliquant sur le nom du fichier, en haut. Pour renommer un fichier, fais-le dans l'explorateur : Sally ne s'occupe que d'écrire.

## Écrire

- `# Titre` : un chapitre (le `#` reste caché, sauf quand le curseur est sur le titre). `## Titre` : une partie. Ils apparaissent dans les traits à gauche ; survole-les pour naviguer, ou Ctrl+Page↑ / Ctrl+Page↓.
- `*texte*` : italique (ou Ctrl+I). Les astérisques disparaissent quand le curseur n'est pas dessus.
- `***` seul sur une ligne : un changement de scène.
- Sélectionne un passage : le compteur en bas à droite donne son nombre de mots.
- La typographie se fait toute seule, dans la langue de l’ordinateur :
  - français : `'` → `’`, `"` → `« »`, espaces fines avant `! ? ;`, `...` → `…`, `--` → `—`, et `- ` en début de ligne → tiret de dialogue ;
  - anglais : `' "` → `‘ ’ “ ”` ;
  - allemand : `"` → `„ “`, `--` → `–` ;
  - espagnol, italien, portugais du Portugal : `"` → `« »` ; portugais du Brésil : `"` → `“ ”` ; `- ` en début de ligne → tiret de dialogue ;
  - japonais et chinois : rien, la méthode de saisie s’en charge déjà.
- En japonais et en chinois, Sally compte les caractères au lieu des mots, et le mode Focus reconnaît `。！？`.

Les fichiers sont de simples `.md` : Obsidian (et n'importe quel éditeur) les lit sans problème.

![Sally, thème sombre](docs/images/dark.png)

**Orthographe** (dans le menu, éteinte par défaut) : le correcteur de l'ordinateur souligne les fautes ; clic droit pour les suggestions.

**Exporter** en Word donne un manuscrit sobre : Times New Roman 12, interligne 1,5, alinéas, un chapitre par page, pages numérotées.

## Ajouter une langue

Sally n’a qu’une cinquantaine de phrases à traduire, toutes dans `src/lang/` (un fichier par langue).

1. Copier `src/lang/en.ts` sous le code de la langue (par exemple `nl.ts`) et traduire les textes.
2. L’ajouter à `LANGS` et à `DEFAULT_REGION` dans `src/i18n.ts`.
3. Si la langue a ses propres guillemets ou tirets, ajouter sa règle dans `src/typography.ts`.

Pour essayer sans changer la langue de l’ordinateur : `npm run dev`, puis ouvrir `http://localhost:1420/?lang=nl`.

## Où sont mes fichiers ? Comment retrouver une ancienne version ?

- Au premier lancement : `Documents\Sally\Sans titre.md`.
- Sauvegardes automatiques (toutes les 10 minutes, à l'ouverture et à la fermeture, 60 copies par fichier) :
  `%APPDATA%\app.sally.editor\backups\` (colle ce chemin dans la barre de l'explorateur).
  Un dossier par fichier, une copie par sauvegarde, nommée par sa date : `2026-12-06 14-32-05.md`.
  Pour revenir en arrière, ouvre la copie avec Sally (Ctrl+O) et recopie ce qu'il te faut.

Les anciennes versions de Sally, et ce qui a changé dans chacune, sont dans [CHANGELOG.md](CHANGELOG.md) et les [releases](../../releases).

## Développer

Prérequis : [Node.js](https://nodejs.org), [Rust](https://rustup.rs) et les [prérequis Tauri](https://tauri.app/start/prerequisites/).

```
npm install
npm run tauri dev      # l'appli, avec rechargement à chaud
npm run dev            # juste l'éditeur dans un navigateur (fichiers simulés)
npm run tauri build    # l'installeur Windows
```

### Publier une version

1. Décrire la version en haut de `CHANGELOG.md` (`## 1.2.0`).
2. Monter le numéro de version dans `package.json`, `src-tauri/Cargo.toml` et `src-tauri/tauri.conf.json`.
3. Commiter, puis `git tag v1.2.0` et `git push origin main v1.2.0`.
4. GitHub Actions construit Windows, macOS et Linux dans un brouillon de release, et écrit ses notes à partir de `CHANGELOG.md`, avec le tableau de téléchargement et le SHA-256 de chaque fichier.
5. Publier le brouillon sur GitHub : toutes les Sally installées le voient à leur prochain lancement.

Les mises à jour sont signées. À faire une seule fois :

1. `npx tauri signer generate -w ~/.tauri/sally.key` (choisir un mot de passe).
2. Mettre le contenu de `sally.key.pub` dans `plugins.updater.pubkey` (`src-tauri/tauri.conf.json`).
3. Ajouter dans les secrets du dépôt GitHub : `TAURI_SIGNING_PRIVATE_KEY` (le contenu de `sally.key`) et `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

La clé privée ne doit jamais être commitée. Si elle est perdue, les versions déjà installées ne pourront plus se mettre à jour.

Pile : Tauri 2, CodeMirror 6, TypeScript sans framework. Polices : Inter, Libertinus Serif, iA Writer Mono (SIL Open Font License). Icônes : `src/icons/`. Sons du clavier : « HMX Lotus », enregistré par ricecloud ASMR, pack [Mechvibes](https://mechvibes.com/sound-packs/hmx-lotus), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/keyboard/`).

## Licence

MIT
