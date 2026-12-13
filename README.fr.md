<p align="center">
  <img src="docs/images/sally.svg" width="320" alt="Sally.">
</p>

<p align="center">
  <b>Un éditeur de texte gratuit et open source, ultra minimaliste, pour écrire de la fiction.</b><br>
  Pour écrire, juste écrire.
</p>

<p align="center">
  <a href="../../releases/latest"><b>Télécharger</b></a> ·
  <a href="#ce-que-fait-sally">Ce que fait Sally</a> ·
  <a href="#raccourcis">Raccourcis</a> ·
  <a href="#mes-fichiers-et-les-sauvegardes">Tes fichiers</a> ·
  <a href="README.md">English version</a>
</p>

<br>

Sally ouvre toujours le dernier fichier, là où tu t'étais arrêté, et enregistre toute seule. Pas de panneau de réglages, pas de barre latérale, pas de distractions : une page, ton texte et un compteur de mots.

<table>
  <tr>
    <td><img src="docs/images/light.png" alt="Sally, thème clair"></td>
    <td><img src="docs/images/dark.png" alt="Sally, thème sombre"></td>
  </tr>
</table>

## Télécharger

| Système | Fichier |
|---|---|
| **Windows** 10 / 11 | `Sally_x.y.z_x64-setup.exe` |
| **macOS** (Apple Silicon et Intel) | `Sally_x.y.z_universal.dmg` |
| **Linux** | `Sally_x.y.z_amd64.AppImage` ou `.deb` |

Tout est dans la **[dernière version](../../releases/latest)**. Une fois installée, Sally se met à jour toute seule : elle télécharge la nouvelle version en arrière-plan et l'installe quand tu la fermes.

> [!NOTE]
> **1.x, testée sur Windows.** Les versions macOS et Linux sont construites à partir du même code mais n'ont pas encore été essayées sur une vraie machine : les retours sont bienvenus.

> [!WARNING]
> **Les installeurs ne sont pas encore signés.**
> **Windows :** SmartScreen peut afficher *Windows a protégé votre ordinateur*. Clique sur *Informations complémentaires* → *Exécuter quand même*.
> **macOS :** si Sally « ne peut pas être ouverte » ou « est endommagée », clic droit sur l'app → *Ouvrir*, ou lance une fois `xattr -cr /Applications/Sally.app`.
> Chaque version donne le SHA-256 de ses fichiers (`Get-FileHash` sous Windows, `shasum -a 256` sous macOS).

## Ce que fait Sally

**Ne jamais perdre un mot**
- **Se rouvre là où tu t'es arrêté** : même fichier, même endroit, même taille de fenêtre.
- **Enregistre toute seule**, et garde 60 copies datées de chaque fichier. Si l'enregistrement échoue, Sally ne se ferme pas sans te prévenir.
- **De simples fichiers `.md`** : Obsidian, ou n'importe quel éditeur, les lit tels quels.

**Écrire**
- **Chapitres** : `# Titre` commence un chapitre, `## Titre` une partie. Ils apparaissent en petits traits à gauche ; survole-les pour naviguer.
- **La typographie se fait toute seule**, dans la langue de l'ordinateur : guillemets, tirets, points de suspension, espaces fines…
- **Orthographe** (éteinte par défaut) : le correcteur de l'ordinateur souligne les fautes ; clic droit pour les suggestions.
- **Exporter** (Ctrl+E) en Word, texte brut ou Markdown. Le Word est un manuscrit sobre : Times New Roman 12, interligne 1,5, alinéas, un chapitre par page, pages numérotées.

**Rester dans le texte**
- **Focus** (F6) : seule la phrase en cours reste nette.
- **Centrée** (F7) : la ligne en cours reste au milieu de l'écran.
- **Hemingway** (F9) : on avance, on ne peut pas effacer.
- **Sons du clavier** (F8), enregistrés sur un vrai clavier mécanique. Seulement sur les touches d'écriture, jamais sur les touches multimédia.

**À ta façon**
- **Huit langues** : français, anglais, espagnol, allemand, italien, portugais, japonais et chinois, choisies d'après l'ordinateur. En japonais et en chinois, Sally compte les caractères au lieu des mots.
- Thèmes clair et sombre, trois polices, trois largeurs.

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

## Mes fichiers et les sauvegardes

- Au premier lancement : `Documents\Sally\Sans titre.md`.
- Sauvegardes automatiques (toutes les 10 minutes, à l'ouverture et à la fermeture, 60 copies par fichier), un dossier par fichier, chaque copie nommée par sa date (`2026-12-06 14-32-05.md`) :
  - Windows : `%APPDATA%\app.sally.editor\backups\` (colle ce chemin dans la barre de l'explorateur)
  - macOS : `~/Library/Application Support/app.sally.editor/backups/`
  - Linux : `~/.local/share/app.sally.editor/backups/`

  Pour revenir en arrière, ouvre la copie avec Sally (Ctrl+O) et recopie ce qu'il te faut.

Les anciennes versions de Sally, et ce qui a changé dans chacune, sont dans [CHANGELOG.md](CHANGELOG.md) et les [releases](../../releases).

## Développer

Prérequis : [Node.js](https://nodejs.org), [Rust](https://rustup.rs) et les [prérequis Tauri](https://tauri.app/start/prerequisites/).

```
npm install
npm run tauri dev      # l'appli, avec rechargement à chaud
npm run dev            # juste l'éditeur dans un navigateur (fichiers simulés)
npm run tauri build    # l'installeur pour ton système
```

<details>
<summary><b>Ajouter une langue</b></summary>

<br>

Sally n’a qu’une cinquantaine de phrases à traduire, toutes dans `src/lang/` (un fichier par langue).

1. Copier `src/lang/en.ts` sous le code de la langue (par exemple `nl.ts`) et traduire les textes.
2. L’ajouter à `LANGS` et à `DEFAULT_REGION` dans `src/i18n.ts`.
3. Si la langue a ses propres guillemets ou tirets, ajouter sa règle dans `src/typography.ts`.

Pour essayer sans changer la langue de l’ordinateur : `npm run dev`, puis ouvrir `http://localhost:1420/?lang=nl`.

</details>

<details>
<summary><b>Publier une version</b></summary>

<br>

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

</details>

## Crédits

Fait avec Tauri 2, CodeMirror 6 et TypeScript, sans framework. Polices : Inter, Libertinus Serif, iA Writer Mono (SIL Open Font License). Sons du clavier : « HMX Lotus », enregistré par ricecloud ASMR, pack [Mechvibes](https://mechvibes.com/sound-packs/hmx-lotus), licence [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/keyboard/`).

## Licence

Le code est sous licence [MIT](LICENSE). Le personnage de Sally, ses dessins et les icônes ne le sont pas : tous droits réservés ([ARTWORK.md](ARTWORK.md)).
