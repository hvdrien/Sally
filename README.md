# Sally

**A free, open-source and very minimal app for writing fiction. To write, just write.**

Sally always opens the last file, right where you left off, and saves on her own. No settings panel, no sidebar, no distractions: a page, your text and a word count.

![Sally, light theme](docs/images/light.png)

[Version française](README.fr.md)

## Download

| System | File |
|---|---|
| **Windows** 10 / 11 | `Sally_x.y.z_x64-setup.exe` |
| **macOS** (Apple Silicon and Intel) | `Sally_x.y.z_universal.dmg` |
| **Linux** | `Sally_x.y.z_amd64.AppImage` or `.deb` |

All in the **[latest release](../../releases/latest)**. Once installed, Sally updates herself: she downloads the new version in the background and installs it when you close her.

> **Status:** 1.x, tested on Windows. The macOS and Linux builds are made by the same code but have not been tried on a real machine yet: reports are welcome.

> **The installers are not code-signed yet.**
> **Windows:** SmartScreen may show *Windows protected your PC*. Click *More info* → *Run anyway*.
> **macOS:** if Sally "cannot be opened" or "is damaged", right-click the app → *Open*, or run `xattr -cr /Applications/Sally.app` once.
> Each release lists the SHA-256 of its files (`Get-FileHash` on Windows, `shasum -a 256` on macOS).

## Features

- **Opens where you stopped**: same file, same place, same window size.
- **Saves by itself**, and keeps 60 dated backups of each file.
- **Chapters**: `# Title` starts a chapter, `## Title` a part. They show up as small marks on the left; hover them to jump around.
- **Typography as you type**, in your computer's language: curly quotes, dashes, ellipses, French non-breaking spaces…
- **Focus** (F6): only the sentence you are writing stays sharp. **Centred** (F7): the current line stays in the middle of the screen. **Hemingway** (F9): forward only, no deleting.
- **Keyboard sounds** (F8), from a real mechanical keyboard. They play on writing keys only, never on media keys.
- **Spelling** (off by default): your computer's spell checker; right-click for suggestions.
- **Export** (Ctrl+E) to Word, plain text or Markdown. The Word file is a sober manuscript: Times New Roman 12, 1.5 line spacing, indented paragraphs, one chapter per page, page numbers.
- **Plain `.md` files**: Obsidian, or any text editor, opens them as they are.
- **Eight languages**: English, French, Spanish, German, Italian, Portuguese, Japanese and Chinese, picked from the computer's settings. In Japanese and Chinese, Sally counts characters instead of words.
- Light and dark themes, three fonts, three widths.

![Sally, dark theme](docs/images/dark.png)

## Shortcuts

| | |
|---|---|
| **Ctrl+N** | New file |
| **Ctrl+O** | Open a file |
| **Ctrl+E** | Export: Word (.docx), plain text (.txt) or Markdown (.md), picked in the save dialog |
| **Ctrl+F** / **Ctrl+H** | Find and replace (Esc to close) |
| **Ctrl+Page Up** / **Ctrl+Page Down** | Previous / next chapter |
| **Ctrl+A** | Select the paragraph; again, the whole text |
| **Ctrl+I** | Italic |
| **Ctrl+=** / **Ctrl+−** / **Ctrl+0** | Text size |
| **Ctrl+L** | Width: narrow, medium, wide |
| **Ctrl+T** | Theme: auto, light, dark |
| **F6** | Focus |
| **F7** | Centred |
| **F8** | Keyboard sounds |
| **F9** | Hemingway |
| **F11** | Full screen |

**Hold the right mouse button and drag** anywhere to move the window.

Everything else (spelling, font, size, width, theme) is in the small menu that opens when you click the file name at the top. To rename a file, do it in your file manager: Sally only does writing.

## Writing

- `# Title`: a chapter (the `#` stays hidden unless the cursor is on the title). `## Title`: a part.
- `*text*`: italic (or Ctrl+I). The asterisks disappear when the cursor is elsewhere.
- `***` alone on a line: a scene break.
- Select a passage: the count at the bottom right gives its number of words.
- Typography follows the computer's language:
  - English: `' "` → `‘ ’ “ ”`;
  - French: `'` → `’`, `"` → `« »`, thin spaces before `! ? ;`, `...` → `…`, `--` → `—`, and `- ` at the start of a line → dialogue dash;
  - German: `"` → `„ “`, `--` → `–`;
  - Spanish, Italian, European Portuguese: `"` → `« »`; Brazilian Portuguese: `"` → `“ ”`; `- ` at the start of a line → dialogue dash;
  - Japanese and Chinese: nothing, the input method already does it.

## Where are my files?

- On first launch: `Documents\Sally\Untitled.md`.
- Backups (every 10 minutes, on open and on close, 60 copies per file), one folder per file, each copy named by its date (`2026-12-06 14-32-05.md`):
  - Windows: `%APPDATA%\app.sally.editor\backups\`
  - macOS: `~/Library/Application Support/app.sally.editor/backups/`
  - Linux: `~/.local/share/app.sally.editor/backups/`

  To go back, open the copy with Sally (Ctrl+O) and copy what you need.

Older versions of Sally, and what changed in each, are in [CHANGELOG.md](CHANGELOG.md) and the [releases](../../releases).

## Build from source

Requirements: [Node.js](https://nodejs.org), [Rust](https://rustup.rs) and the [Tauri prerequisites](https://tauri.app/start/prerequisites/).

```
npm install
npm run tauri dev      # the app, with hot reload
npm run dev            # just the editor in a browser (simulated files)
npm run tauri build    # the installer for your system
```

### Adding a language

Sally has about fifty sentences to translate, all in `src/lang/` (one file per language).

1. Copy `src/lang/en.ts` under the language code (for example `nl.ts`) and translate it.
2. Add it to `LANGS` and `DEFAULT_REGION` in `src/i18n.ts`.
3. If the language has its own quotes or dashes, add its rule in `src/typography.ts`.

To try it without changing the computer's language: `npm run dev`, then open `http://localhost:1420/?lang=nl`.

### Releasing a version

1. Describe the version at the top of `CHANGELOG.md` (`## 1.2.0`).
2. Bump the version in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`.
3. Commit, then `git tag v1.2.0` and `git push origin main v1.2.0`.
4. GitHub Actions builds Windows, macOS and Linux into a draft release, and writes its notes from `CHANGELOG.md` with the download table and the SHA-256 of each file.
5. Publish the draft on GitHub: every installed Sally picks it up at its next launch.

Updates are signed. One-time setup:

1. `npx tauri signer generate -w ~/.tauri/sally.key` (choose a password).
2. Put the content of `sally.key.pub` in `plugins.updater.pubkey` (`src-tauri/tauri.conf.json`).
3. Add to the GitHub repository secrets: `TAURI_SIGNING_PRIVATE_KEY` (the content of `sally.key`) and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

The private key must never be committed. If it is lost, the installed copies can no longer update.

## Credits

Built with Tauri 2, CodeMirror 6 and TypeScript, without a framework. Fonts: Inter, Libertinus Serif, iA Writer Mono (SIL Open Font License). Keyboard sounds: "HMX Lotus", recorded by ricecloud ASMR, [Mechvibes](https://mechvibes.com/sound-packs/hmx-lotus) pack, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/keyboard/`).

## License

[MIT](LICENSE)
