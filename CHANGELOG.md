# Changelog

Each version, newest first. The release notes on GitHub are made from this file.

## 1.2.0

A new face for Sally, a smarter Ctrl+A, and a safer goodbye: closing can no longer lose your text.

### Changed
- **Ctrl+A in two steps**: once for the paragraph, again for the whole text. The page stays still, and Esc puts the cursor back where it was.
- **A new icon for Sally.**

### Fixed
- **Closing never loses your text.** If Sally can't save when you close it, it stays open with the text on screen and says whether a backup was made. Close again to quit anyway. A pending update waits until the text is safely saved.

## 1.1.0

A quieter page: the interface only shows up where you need it, and moving through chapters gets easier.

### Added
- **Chapters from the keyboard**: Ctrl+Page Down goes to the next chapter or part. Ctrl+Page Up goes back to the start of the current one, then to the one before.
- **Word count of a selection**: select a passage and the count at the bottom right becomes its own, live as you drag.
- **Sally's version**: rest the mouse on the file name at the top.

### Changed
- **The interface comes back by area.** Once you start writing, the title bar and the chapters only return when the mouse goes near them. The word count, which is only there to be read, returns as soon as the mouse moves.
- **A new chapter list.** Go to the marks on the left: they spread out and each gets its title, while the page fades softly underneath. A list too long for the window opens on the current chapter.
- **Even chapter marks**: all the same length, shorter for parts. The current one stands out by its colour alone.
- **New tooltips**, in Sally's own style instead of the system's.

### Removed
- The floating card around the chapter list.

### Fixed
- The fade at the top of the page now goes away while you write, like the rest of the interface.
- In Centred mode, jumping to a distant chapter could land off target.
- Searching no longer makes the text shift, in italics most of all.

## 1.0.1

First update delivered by Sally's own updater. Nothing changes in the app: if you had 1.0.0, it downloaded this version on its own and installed it when you closed it.

## 1.0.0

First public version.

### Writing
- Opens the last file where you left off, at the same window size and place; saves on its own.
- Chapters (`# Title`) and parts (`## Title`), shown as small marks on the left for jumping around.
- Italic with `*text*` or Ctrl+I, scene breaks with `***`; the markup hides when the cursor is elsewhere.
- Typography as you type, following the computer's language: curly quotes, dashes, ellipses, French non-breaking spaces, dialogue dashes.
- Find and replace (Ctrl+F / Ctrl+H).
- Word count (character count in Japanese and Chinese).

### Modes
- Focus (F6): only the current sentence stays sharp.
- Centred (F7): the current line stays in the middle of the screen.
- Hemingway (F9): forward only, no deleting.
- Keyboard sounds (F8), on writing keys only.
- Spelling, off by default: the system's spell checker.

### Files
- Plain `.md` files that any editor, Obsidian included, can open.
- Export to Word, plain text or Markdown (Ctrl+E). The Word file is a sober manuscript: Times New Roman 12, 1.5 line spacing, one chapter per page, page numbers, A4 or US Letter.
- 60 dated backups per file, every 10 minutes and on open and close.

### Everything else
- Eight languages, picked from the computer: English, French, Spanish, German, Italian, Portuguese, Japanese, Chinese.
- Light and dark themes, three fonts, three widths, text size.
- Automatic updates: downloaded in the background, installed when you close Sally. Updates are signed.
- Windows installer; macOS (universal) and Linux (AppImage, .deb) builds.
