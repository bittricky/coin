# Coin

A spinning gold coin rendered in [Three.js](https://threejs.org/), with tinted rays, rising sparks, and bloom. Built with [LiquidJS](https://liquidjs.com/) templating and [Vite](https://vite.dev/).

Drag to spin, tap to bless.

## Getting Started

Requires Node.js 22 and pnpm.

```bash
pnpm install
pnpm run dev     # http://localhost:3000
pnpm run build   # outputs to dist/
```

## Project Structure

```
.
├── assets/
│   └── gold.js              # Three.js coin scene (<holy-coin> custom element)
├── config/
│   └── coin.json            # Local section settings (theme editor stand-in)
├── sections/
│   └── coin.liquid          # Section markup + {% schema %}
├── templates/
│   └── holy.liquid          # Page template
├── style.css
├── postcss.config.cjs
└── vite.config.js           # Vite config + Liquid rendering plugin
```

`vite.config.js` renders `templates/holy.liquid` as a virtual `index.html`, so there is no separate build step. In dev, edits to `.liquid` or `config/*.json` files trigger a full reload.

## Settings

Edit `config/coin.json`:

| Setting       | Description                               | Default                       |
| ------------- | ----------------------------------------- | ----------------------------- |
| `full_screen` | Fill the viewport                         | `true`                        |
| `height`      | Height in px when `full_screen` is false  | `560`                         |
| `spin_speed`  | Idle spin speed (0–20)                    | `7`                           |
| `hint`        | Text shown at the bottom (blank to hide)  | `DRAG TO SPIN · TAP TO BLESS` |

## Scripts

| Script             | Description                       |
| ------------------ | --------------------------------- |
| `pnpm run dev`     | Start the dev server              |
| `pnpm run build`   | Build to `dist/`                  |
| `pnpm run preview` | Preview the production build      |
| `pnpm run clean`   | Remove `dist/`                    |
