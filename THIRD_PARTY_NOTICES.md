# Third-party notices

Recon Calculator is proprietary (see [LICENSE](LICENSE)). It includes open-source components, each under its own licence. This list is kept in step with every library that ships, with the licence read from the package itself, before every release. **Nothing here is GPL or AGPL.**

## In the app (7 December 2026)

| Component | Licence | Used for |
|---|---|---|
| Electron (and the Chromium it carries) | MIT, with Chromium's own notices (they ship with the app as `LICENSES.chromium.html`) | The window |
| fraction.js 5.3.4, by Robert Eisele | MIT (text below, read from the package's `LICENSE`) | Exact arithmetic: every number is a fraction of whole numbers |
| recon-theme (Recon Towers' own) | Recon Towers' own, proprietary | The shared looks, copied under `src/renderer/shared/theme/` and locked by `theme.lock` |

## In the Windows installer and portable file

| Component | Licence | Used for |
|---|---|---|
| NSIS 3.0.4 | zlib/libpng; its LZMA module is CPL 1.0 with an exception that lets other code link to it (read from its `COPYING`) | The installer and the portable file's wrapper |
| NSIS plug-ins that electron-builder adds (nsis7z, StdUtils, UAC, WinShell, nsProcess, SpiderBanner) | **Check**: the download has no licence files. As we understand it, nsis7z and StdUtils are LGPL and the others zlib-style; none GPL or AGPL | Unpacking and installing |
| `elevate.exe`, added by electron-builder | **Check**: no licence file in the download | Not used: the installer is per person and never asks for administrator rights |
| FFmpeg, inside Electron (`ffmpeg.dll`) | LGPL (see `LICENSES.chromium.html`) | Part of Chromium; the app plays nothing |

## In the Mac and Linux packages

The `.dmg`, `.deb` and `.tar.gz` hold the app, Electron and fraction.js as listed above, and no other library. There is no AppImage: the one electron-builder makes carries `libindicator`, which is GPL-3 (read from Ubuntu's `libindicator3-7` copyright file), and other system libraries. The `.deb` names the libraries it needs and the system supplies them.

## Used to test and build, not shipped in the app

| Component | Licence | Used for |
|---|---|---|
| playwright-core 1.65 | Apache-2.0 (read from the package) | Driving the app in the app and contrast tests |
| electron-builder 26 | MIT (read from the package) | Making the installer and the portable file |
| SymPy 1.14 (on the developer's computer only) | BSD | Working out the known answers in `test/sums.tsv` |

## Planned (not yet in the app; licences as read from npm and PyPI on 1 December 2026, to be confirmed from the shipped files)

decimal.js (MIT), Math.js (Apache-2.0), KaTeX (MIT), function-plot (MIT), MathLive (MIT), SymPy (BSD) with mpmath (**check**) and Pyodide (MPL-2.0), or Nerdamer (Apache-2.0). See the [design note](docs/design-note.md).

## fraction.js

```
MIT License

Copyright (c) 2025 Robert Eisele

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
