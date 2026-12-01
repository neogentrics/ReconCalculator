# Third-party notices

Recon Calculator is proprietary (see [LICENSE](LICENSE)). It includes open-source components, each under its own licence. This list is kept in step with every library that ships, with the licence read from the package itself, before every release. **Nothing here is GPL or AGPL.**

## In the skeleton (1 December 2026)

| Component | Licence | Used for |
|---|---|---|
| Electron (and the Chromium it carries) | MIT, with Chromium's own notices (they ship with the app as `LICENSES.chromium.html`) | The window |
| recon-theme (Recon Towers' own) | Recon Towers' own, proprietary | The shared looks, copied under `src/renderer/shared/theme/` and locked by `theme.lock` |

## Planned (not yet in the app; licences as read from npm and PyPI on 1 December 2026, to be confirmed from the shipped files)

decimal.js (MIT), fraction.js (MIT), Math.js (Apache-2.0), KaTeX (MIT), function-plot (MIT), MathLive (MIT), SymPy (BSD) with mpmath (**check**) and Pyodide (MPL-2.0), or Nerdamer (Apache-2.0). See the [design note](docs/design-note.md).
