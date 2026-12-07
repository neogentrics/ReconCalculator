<div align="center">

<a href="ROADMAP.md"><img src="docs/brand/banner.png" width="100%" alt="Recon Calculator by the Recon Towers Dev Department. Exact answers that stay on your computer."></a>

<br>

[![Tests](https://img.shields.io/github/actions/workflow/status/neogentrics/ReconCalculator/ci.yml?branch=main&style=for-the-badge&label=tests&labelColor=150e22)](https://github.com/neogentrics/ReconCalculator/actions/workflows/ci.yml)
[![Status](https://img.shields.io/badge/status-alpha%20in%20testing-9b1c31?style=for-the-badge&labelColor=150e22)](ROADMAP.md)
[![Platforms](https://img.shields.io/badge/windows%20%7C%20macOS%20%7C%20linux-b79cff?style=for-the-badge&labelColor=150e22)](ROADMAP.md)
[![Licence](https://img.shields.io/badge/licence-proprietary-f2b417?style=for-the-badge&labelColor=150e22)](LICENSE)

**[Download](#download)** &nbsp;·&nbsp; **[What it does](#what-it-does-now)** &nbsp;·&nbsp; **[What's next](#whats-next)** &nbsp;·&nbsp; **[Roadmap](ROADMAP.md)** &nbsp;·&nbsp; **[What's new](CHANGELOG.md)** &nbsp;·&nbsp; **[Get help](SUPPORT.md)**

</div>

<br>

A calculator for your own computer that gives exact answers and sends nothing anywhere. You won't need an account.

Recon Calculator is a **Recon**-branded extra app from the Recon Towers Dev Department. It stands on its own. It isn't part
of the writing and publishing apps (RT Markdown Reader, RT Story Tracker, RT Author Desk, RT Press and RT Audio Studio).

> **Status: the first alpha, 0.1.0-alpha.1, is out for testing.** It is the plain calculator; the rest of the
> [plan](ROADMAP.md) is still to come. Nothing here is a promise of a date.

## Download

Get it from the [releases page](https://github.com/neogentrics/ReconCalculator/releases). This test build is for Windows only.

| File | What it is |
|---|---|
| `Recon-Calculator-Setup-<version>.exe` | Installs it for you only |
| `Recon-Calculator-Portable-<version>.exe` | Nothing to install |

The files are not signed, so Windows will warn you: choose **More info**, then **Run anyway**.

### What it does now

- **Exact answers.** 0.1 + 0.2 is 0.3, checked against a table of 500 known sums.
- **Type or paste a whole sum,** with percent and brackets. Every key works from the keyboard.
- **History and memory,** kept on your computer. Clear history with one button, or turn it off.
- **Copy** the answer, or the whole sum.
- **The shared Recon Towers themes and looks,** checked for readable contrast.

### What's next

These are plans, in order. None of them is built yet.

- **Scientific and units.**
- **Money:** loan and mortgage schedules, savings, tips, discounts.
- **Graphs.**
- **Show the work:** algebra and calculus answers with each step in plain words.
- **Currency rates,** the one online feature, off until you turn it on.
- **Tax estimates:** an estimate, not advice; not affiliated with the IRS.

| | |
|---|---|
| [Roadmap](ROADMAP.md) | Every release, what is in it, and what is left for later |
| [Design note](docs/design-note.md) | The main technical choices, with the options and the reasons |
| [Decisions](docs/decisions.md) | The questions the plan needed answered, and the owner's answers |

## Trying the code

For people working on the code. You need Node 22 or later. From the repository folder:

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

## Help, security and licence

- Something wrong, or an idea: use an [issue form](https://github.com/neogentrics/ReconCalculator/issues/new/choose). A wrong answer counts: include the sum you typed.
- A security problem goes privately, as [SECURITY.md](SECURITY.md) says.
- [Contributing](CONTRIBUTING.md): the source is public, but code contributions are by invitation only.
- [Third-party notices](THIRD_PARTY_NOTICES.md): the open-source parts used, and their licences.
- Proprietary: see the [licence](LICENSE).
