# Changelog

## Unreleased

- Added: a Linux AppImage, beside the `.deb` and the `.tar.gz`. CI starts it and runs the app test on it.
- Changed: a release tag now publishes the Windows, Mac and Linux files together, with one list of checksums. CI builds and tests all three before it publishes any.
- Changed: the Windows installer no longer includes the WinShell plug-in (its licence is unclear) or `elevate.exe`. The shortcuts are the same.
- Changed: Preferences has sections (Appearance, Numbers, Settings file) with a list to choose from, is as tall as the section on show, and closes when you click outside it, like RT Markdown Reader's and RT Story Tracker's.
- Added: the Crystal look (cut and bright), beside Solid, Metallic and Glass, in Preferences and the View menu. From recon-theme 0.5.0.
- Changed: buttons, the keys included, take a colour from across the wheel from the theme's own, so they stand apart from what is behind them in every theme and look (recon-theme 0.5.0). The `=` key keeps the theme's main colour.
- Changed: Clear history is a standard button like the others. In Glass a dialog keeps more of its own colour, so that the notes in Help stay readable over the coloured keys.
- Added: the window opens at the size, place and monitor it was last on, and on the main screen if that monitor is gone.
- Added: a decimal comma and a thousands separator (none, the other mark, or a space), in Preferences. History is saved the same way whatever you choose, so old sums keep their meaning.
- Added: export and import settings as a file, from the File menu or Preferences.
- Changed: a number starting with 0 is no longer read as grouped thousands, so "0,125" is refused instead of meaning 125.
- Added: Mac (`.dmg`) and Linux (`.deb`, `.tar.gz`) packages, built and tested by CI. They are not signed, and releases don't publish them yet.
- Changed: the CI workflow's actions are pinned to full commit ids.
- Added: screen readers are told each keypad key, and the sum and its answer in words. History entries are read the same way.
- Added: large text, in Preferences or the View menu.
- Changed: the third-party notices now give the licence of each Windows installer part, read from its author, and include the LGPL text.

### 0.1.0-alpha.3 (7 December 2026, test build)

- Added: a menu bar (File, Edit, View, Help) like the other Recon Towers apps.
- Changed: Theme, Look and the number of digits are now in Preferences (Ctrl+,). Theme and Look are also in the View menu.

### 0.1.0-alpha.2 (7 December 2026, test build)

- Fixed: the theme menu has room for its longest name (Auto now reads "Auto (system)"), and the window opens a little wider.
- Fixed: Help opens at its top.
- Fixed: dragging across the keys no longer highlights their labels.
- Fixed: the numbers on the keys and the display grow with a large window.

### 0.1.0-alpha.1 (7 December 2026, test build)

- The calculator: keypad and keyboard, whole sums typed or pasted, exact answers, percent, brackets, plus-minus, and errors in words.
- History kept on this computer, with one button to clear it and a switch to turn it off. Copy the answer or the whole sum. Memory (M+, M−, MR, MC).
- All the shared themes with Auto and the three finishes; digits shown can be chosen.
- A Windows installer (per person, no administrator rights) and a portable file. Neither is signed.

### Before it

- The plan: [roadmap](ROADMAP.md), [design note](docs/design-note.md) and [decisions](docs/decisions.md), written 1 December 2026.
- Step zero: exact arithmetic with 500 known answers checked against SymPy, and the calculator's screens measured for contrast in every theme and look ([results](docs/design-note.md#9-step-zero-results)).
- The skeleton: policy files, issue forms, the shared theme at recon-theme v0.4.0 (`scripts/theme-sync.mjs`, `theme.lock`), a window that draws the theme picker from the shared list and refuses every web request, tests, and CI on Windows, Mac and Linux.
