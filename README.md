# MusWin Website (`muswin-web`)

Static promotional site, architectural poster, and privacy policy for **MusWin** — the floating Liquid Glass music controller and synchronized LRC lyrics companion for Windows 10 & 11.

## Pages

- `index.html` — Interactive Windows 11 taskbar stage, floating `250×260` Liquid Glass player + `12px`-gapped lyrics panel demo, dual-polarity Settings window showcase (`#settings`), gesture pad, and download / local build guide (`#download`).
- `poster.html` — Print-ready Swiss architectural poster (`1680×1200` Landscape `7:5` and `1200×1680` Portrait `5:7`) with live track switching.
- `privacy.html` — Local-first Windows SMTC / UIA / Core Audio privacy policy.

## Stack

- **Zero-build static files**: Vanilla HTML, modular CSS, and browser-native JavaScript (`assets/js/app.js`, `motion.js`, `reactive-tiles.js`, `poster.js`).
- **Self-hosted typography**: Inter web fonts bundled under `assets/fonts/`.
- **WebGL mosaic backdrop**: Interactive studded Cobalt & Obsidian tile field (`assets/js/reactive-tiles.js`).

## Local Preview

Serve this directory with any static HTTP server:

```powershell
python -m http.server 8080
```

or

```powershell
npx serve .
```

## Deployment

Compatible out of the box with static hosts such as **Vercel** (deploy root directory directly) and **GitHub Pages** (`.nojekyll` is included).
