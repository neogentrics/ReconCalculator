# Recon Calculator

A calculator for your own computer that **sends nothing anywhere**: plain and scientific sums, graphs, step-by-step algebra, unit conversion, loans and tax estimates. Built with Electron, for Windows, Mac and Linux.

Recon Calculator is a **Recon-branded extra app** by the Recon Towers Dev Department. It stands on its own and is not part of the writing and publishing workflow of the RT apps (Reader, Story Tracker, Press, Author Desk and Audio Studio).

[![Status](https://img.shields.io/badge/status-alpha%20in%20testing-9b1c31?style=for-the-badge&labelColor=150e22)](ROADMAP.md)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%7C%20macOS%20%7C%20Linux-1f6feb?style=for-the-badge&labelColor=150e22)](ROADMAP.md)
[![Licence](https://img.shields.io/badge/licence-proprietary-f2b417?style=for-the-badge&labelColor=150e22)](LICENSE)

> **Status: the first alpha, 0.1.0-alpha.1, is out for testing.** The plain calculator works: exact answers, history, copy, memory and the shared looks (from [recon-theme](https://github.com/neogentrics/recon-theme) v0.4.0). It is a test build for Windows, not signed, on the [releases page](https://github.com/neogentrics/ReconCalculator/releases). Nothing here is a promise of a date. See the [roadmap](ROADMAP.md).

## Documentation

- [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)
- [Design note](docs/design-note.md) · [The owner's decisions](docs/decisions.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Getting help](SUPPORT.md) · [Licence](LICENSE)

## Trying it

You need Node 22 or later. From the repository folder:

```
npm install
npm start
```

To check it:

```
npm test              the 500 sums and the other quick tests
npm run test:app      the app used by keys and keyboard (Linux without a screen: xvfb-run -a npm run test:app)
npm run test:looks    contrast in every theme and look
npm run smoke         the app starts and does a sum
npm run dist:win      a Windows installer and a portable file, in dist/
```

## What it is meant to do

The alpha has the plain calculator, history, memory and the shared looks. The rest is not built yet; the order is in the [roadmap](ROADMAP.md).

- **Private and offline:** no account, no analytics, nothing sent. A test fails if the code gains a way to the internet. The one planned exception, currency rates, is off until you turn it on.
- **Always right:** exact numbers (0.1 + 0.2 is 0.3), checked against a table of known answers on all three systems.
- **Basic, scientific and units:** keypad and keyboard, history, memory, 70 or so conversions.
- **Money:** loan and mortgage schedules, savings, tips, discounts.
- **Graphs.**
- **Show the work:** algebra and calculus answers with every step in plain words, like SymbolLab, and an honest "no steps for this" when there are none.
- **Tax estimates:** US federal income tax for one year and the quarterly payment for self-employed people. An estimate, not advice; not affiliated with the IRS.
- **The shared looks:** all of the suite's themes, an Auto choice that follows your system, and three finishes (Solid, Metallic, Glass), all checked for readable contrast.
