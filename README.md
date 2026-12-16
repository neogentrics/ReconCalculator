<div align="center">

<a href="ROADMAP.md"><img src="docs/brand/banner.png" width="100%" alt="Recon Calculator by the Recon Towers Dev Department. Exact answers that stay on your computer."></a>

<br>

[![Status: alpha in testing](docs/brand/badges/status.svg)](ROADMAP.md)
[![Windows, macOS and Linux](docs/brand/badges/platforms.svg)](ROADMAP.md)
[![Licence: proprietary](docs/brand/badges/licence.svg)](LICENSE)

**[Download](#download)** &nbsp;·&nbsp; **[What it does](#what-it-does-now)** &nbsp;·&nbsp; **[What's next](#whats-next)** &nbsp;·&nbsp; **[Roadmap](ROADMAP.md)** &nbsp;·&nbsp; **[What's new](CHANGELOG.md)** &nbsp;·&nbsp; **[Get help](SUPPORT.md)**

</div>

<br>

A calculator for your own computer that gives exact answers and sends nothing anywhere. You won't need an account. (The one exception is an update check: it asks you the first time, you can switch it off, and all it sends is a request for the list of released versions.)

Recon Calculator is a **Recon**-branded extra app from the Recon Towers Dev Department. It stands on its own. It isn't part
of the writing and publishing apps (RT Markdown Reader, RT Story Tracker, RT Author Desk, RT Press and RT Audio Studio).

> **Status: alpha, out for testing.** It is the plain calculator; the rest of the
> [plan](ROADMAP.md) is still to come. Nothing here is a promise of a date.

## Download

Get it from the [releases page](https://github.com/neogentrics/ReconCalculator/releases). Each release has files for Windows, Mac and Linux.

| File | What it is |
|---|---|
| `Recon-Calculator-Setup-<version>.exe` | Windows: installs it for you only |
| `Recon-Calculator-Portable-<version>.exe` | Windows: nothing to install |
| `Recon-Calculator-<version>-mac-arm64.dmg`, `-mac-x64.dmg` | Mac: Apple Silicon, and Intel |
| `Recon-Calculator-<version>-linux-x86_64.AppImage` | Linux: make it executable and run it |
| `Recon-Calculator-<version>-linux-amd64.deb` | Linux: Debian and Ubuntu |
| `Recon-Calculator-<version>-linux-x64.tar.gz` | Linux: unpack and run `recon-calculator` |

The files are not signed, so Windows will warn you: choose **More info**, then **Run anyway**. On a Mac, macOS blocks the first launch because the app is not notarised; allow it once in System Settings, under Privacy & Security.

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
npm run dist:linux    an AppImage, a .deb and a .tar.gz
npm run dist:mac      disk images for Intel and Apple Silicon (on a Mac)
```

## Help, security and licence

- Something wrong, or an idea: use an [issue form](https://github.com/neogentrics/ReconCalculator/issues/new/choose). A wrong answer counts: include the sum you typed.
- A security problem goes privately, as [SECURITY.md](SECURITY.md) says.
- [Contributing](CONTRIBUTING.md): the source is public, but code contributions are by invitation only.
- [Third-party notices](THIRD_PARTY_NOTICES.md): the open-source parts used, and their licences.
- Proprietary: see the [licence](LICENSE).
