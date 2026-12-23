<div align="center">

# CAS Scientific Calculator 991: Dual-Keypad Symbolic CAS & Graphing Web App

[![GitHub Repo](https://img.shields.io/badge/GitHub-Scientific--calculator-181717?style=flat&logo=github&logoColor=white)](https://github.com/pabitralenka07/Scientific-calculator)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-~7.1.2-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![Math.js](https://img.shields.io/badge/Math.js-15.3.0-2E7D32?style=flat)](https://mathjs.org/)
[![Nerdamer](https://img.shields.io/badge/Nerdamer-2.1.0-6A1B9A?style=flat)](https://nerdamer.com/)
[![Tests](https://img.shields.io/badge/Vitest-9%20passed-6E9F18?style=flat&logo=vitest&logoColor=white)](src/engine/mathEngine.test.ts)

**A mobile-friendly, retro-tactile 991EX-inspired scientific and Computer Algebra System (CAS) calculator built with React, TypeScript, Vite, Math.js, and Nerdamer.**

<!-- TODO: Add hosted Live Demo URL and screenshots once deployed -->
[Overview](#-overview) • [Key Features](#-key-features) • [Architecture](#-system-architecture) • [Quick Start](#-quick-start-local-development) • [Testing](#-testing--quality-assurance)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Quick Start (Local Development)](#-quick-start-local-development)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)
- [Author](#-author)

---

## 🚀 Overview

This project brings a dual-page scientific and symbolic CAS calculator into the browser with tactile retro styling, a `#bdcba8` sage LCD with ghost `8888888` digits, and full mobile viewport support.

- **Compute Exact & Numeric Results:** Toggle seamlessly between exact symbolic/fractional output and decimal approximations (`S⇔D`) across `DEG`, `RAD`, and `GRAD` angle modes.
- **Solve Algebra & Calculus Symbolically:** Factor, expand, simplify, differentiate, integrate, evaluate limits, and solve equations directly from the `2nd` CAS keypad.
- **Visualize & Inspect Functions:** Plot multiple `y = f(x)` curves on an interactive 2D HTML5 Canvas grapher with drag-pan, zoom, and live coordinate tracing.
- **Work Faster with Specialized Drawers:** Access a visual `1×1` to `4×4` matrix builder, 1-variable statistics, Base-N converter, physical constants, unit conversions, and searchable function catalogs.

---

## ✨ Key Features

### 1. Dual-Page Keypad & Modifier Layers

- **Page 1 (`1st`) Scientific Layout:** Mirrors a classic 991-style scientific keypad with `SHIFT` (gold) and `ALPHA` (purple) sub-legends, a 4-way D-pad (left/right cursor movement, up/down history navigation, center evaluate), `MODE`, `CALC`/`SOLVE`, `∫dx`/`d/dx`, `Logₓy`/`Σ`/`Π`, fractions, roots, trig/hyperbolic (`hyp`), `RCL`/`STO`, `ENG`, `S⇔D`, and `M+`/`M-`.
- **Page 2 (`2nd`) CAS & Linear Algebra Layout:** Switches via the `2nd`/`1st` key to expose `FACTOR`, `EXPAND`, `SIMPLY`, `GRAPH`, `∫ ■ dx`, `d/dx ■`, symbolic variables (`t`, `x`, `y`, `s`, `v`, `u`, `r`, `w`, `z`), logic/assignment operators (`=`, `≠`, `<`, `≤`, `>`, `≥`, `True`, `False`, `→`, `:=`, `/.`), matrix/vector keys (`[⋮⋮]`, `•`, `Cross`, `Det`, `Transpose`, `Rank`, `Trace`, `[ ]⁻¹`, `RowReduce`, `EiValues`, `EiVectors`), and 12 function category drawers.
- **Physical Keyboard & Clickable Cursor:** Supports keyboard input (`0-9`, `+ - * / ^ ( ) . , =`, `Enter`, `Backspace`, `Escape`, arrow keys, and letters) alongside clickable characters in the LCD expression line.

### 2. Hybrid CAS & Numerical Math Engine

- **Symbolic Algebra & Solving (`nerdamer`):** Performs `factor`, `expand`, `simplify`, `partfrac`, `pfactor`, `diff`, indefinite `integrate`, `limit`, `laplace`, variable/function assignment (`:=`), substitution (`/.`), and symbolic equation solving (`=`).
- **Numeric, Complex & Matrix Evaluation (`mathjs`):** Evaluates arithmetic, fractions, complex numbers (`a + bi`), `nPr`/`nCr`, `GCD`/`LCM`, `Pol`/`Rec`, `gamma`, `erf`, `mean`/`median`, and matrix operations (`det`, `inv`, `transpose`, `trace`, `rank`, Gauss-Jordan `rref`, and `eigs`).
- **Definite Integrals & Finite Series:** Computes numerical definite integrals `∫(expr, var, a, b)` using 200-subinterval composite Simpson's rule and evaluates finite `Sum` and `Prod` series up to 10,000 steps.
- **Smart Normalization:** Automatically handles implicit multiplication (`2Log(100)`, `2Sin(30)`, `2x`, `3(x+1)`) without breaking alphanumeric identifiers (`log10`, `c0`, `g0`, `mu0`, `eps0`), and normalizes `Ans`/`PreAns` scientific notation.

### 3. Retro Tactile LCD, Themes & Mobile UX

- **Retro Default Palette:** Styled with a `#e5e2da` page background, `#3a4049` rounded body, `#bdcba8` sage LCD with faded `8888888` ghost segments, `Share Tech Mono` typography, `#ebe7dc` number keys, `#dfa030` clear/delete keys, `#1f6f6a` operators, `#c4493a` equals key, and dark bottom key shadows.
- **Theme Switcher:** Includes `Retro Tactile (Default)`, `CalcES Dark`, and `Daylight Studio` themes persisted across sessions.
- **Responsive Mobile Support:** Uses `100dvh` layout sizing, `viewport-fit=cover` safe-area padding, `touch-action: manipulation`, and `clamp()` key/font scaling for small screens.

### 4. Interactive 2D Grapher & Tool Drawers

- **Multi-Curve 2D Plotter:** Renders multiple `y = f(x)` curves on HTML5 Canvas with adaptive gridlines, asymptote break detection, drag-to-pan, mouse-wheel/button zoom, coordinate trace crosshair, and quick presets (`Sin(x)`, `x^2 - 4`, `x^3 - 3x`, `e^(-x^2)`).
- **Interactive Tool Modals:** Includes a `1×1`–`4×4` Matrix & Vector Builder, Equation Solver, 1-Var Statistics calculator, Base-N (`DEC`/`HEX`/`BIN`/`OCT`) converter, `f(x)` Value Table generator, Scientific Constants (`CONST`), Unit Conversions (`CONV`), Variables/Memory inspector, Searchable Function Catalog, and Calculation History (`localStorage` key `cas_calc_991_state_v2`, up to 60 items).

---

## 🏗️ System Architecture

```text
+-----------------------------------------------------------------------+
|                       Browser Client (React 19)                       |
|                                                                       |
|  +------------------------+        +-------------------------------+  |
|  |   KeypadPage1 & 2      |        |        LcdDisplay.tsx         |  |
|  | (1st/2nd, SHIFT/ALPHA) |------->| (Status, Cursor, Ghost 888888)|  |
|  +-----------+------------+        +---------------+---------------+  |
|              |                                     ^                  |
|              v                                     |                  |
|  +-------------------------------------------------+---------------+  |
|  |                  App.tsx (State & Keyboard Hub)                 |  |
|  +------+-----------------------+--------------------------+-------+  |
|         |                       |                          |          |
|         v                       v                          v          |
|  +--------------+      +----------------+        +-----------------+  |
|  | GraphModal & |      | mathEngine.ts  |        |  localStorage   |  |
|  |   Modals     |      | (Normalize ->  |        | (History, Vars, |  |
|  | (Canvas 2D)  |      |  Nerdamer CAS  |        |  Theme, Config) |  |
|  +--------------+      |  / Math.js)    |        +-----------------+  |
|                        +----------------+                             |
+-----------------------------------------------------------------------+
```

---

## 💻 Technology Stack

| Layer | Technologies | Responsibility |
| :--- | :--- | :--- |
| Frontend UI | `react` (`^19.3.1`), `react-dom` (`^19.3.1`), `lucide-react` (`^1.95.0`) | Component rendering, dual-page keypads, modals, and 2D Canvas grapher |
| Language & Types | `typescript` (`~7.1.2`) | Strict static type-checking (`tsconfig.app.json`) |
| Symbolic CAS | `nerdamer` (`^2.1.0`) | Symbolic algebra (`factor`, `expand`, `simplify`, `diff`, `integrate`, `limit`, `solve`) |
| Numeric & Matrix | `mathjs` (`^15.3.0`) | Trig (`DEG`/`RAD`/`GRAD`), fractions, complex numbers, matrices, eigenvalues, stats |
| Typography | `Share Tech Mono`, `Inter` (Google Fonts) | Retro LCD monospace readout and tactile key labels |
| Build & Tooling | `vite` (`^6.4.6`), `@vitejs/plugin-react` (`^4.7.0`), `oxlint` (`^1.98.0`) | Fast HMR dev server, production bundling, and linting |
| Testing | `vitest` (`^3.2.7`) | Unit test suite for expression normalization, CAS, matrices, and graph compilation |

---

## 📂 Project Directory Structure

```text
.
├── index.html                  # HTML entry with Google Fonts & mobile viewport meta
├── package.json                # Dependencies, scripts, license, and author metadata
├── tsconfig.json               # Root TypeScript solution configuration
├── tsconfig.app.json           # App compiler options (ES2023, strict unused checks)
├── vite.config.ts              # Vite + React plugin configuration
├── .oxlintrc.json              # Oxlint rules for React, TypeScript, and OXC
├── LICENSE                     # MIT License
├── README.md                   # Project documentation
├── public/                     # Static favicon and icon SVGs
└── src/
    ├── main.tsx                # React 19 application mount
    ├── App.tsx                 # Calculator state, modifier handling, keyboard & persistence
    ├── index.css               # Retro/Dark/Light theme tokens, tactile shadows & mobile CSS
    ├── types/
    │   └── calculator.ts       # Core TypeScript types for keys, modes, modals, and history
    ├── data/
    │   ├── keypadLayout.ts     # Page 1 (1st) and Page 2 (2nd) key definitions & legends
    │   └── catalog.ts          # Constants, unit conversions, and searchable CAS function catalog
    ├── engine/
    │   ├── mathEngine.ts       # Expression normalizer, Nerdamer/Math.js evaluator & graph compiler
    │   └── mathEngine.test.ts  # Vitest unit tests for the math/CAS engine
    └── components/
        ├── CalcKey.tsx         # Tactile key button with SHIFT/ALPHA sub-legend rendering
        ├── LcdDisplay.tsx      # Status strip, clickable expression cursor & ghost 8888888 LCD
        ├── Toolbar.tsx         # Menu, theme, CAS search, settings, S⇔D, snapshot & angle unit bar
        ├── KeypadPage1.tsx     # 1st keypad with central 4-way D-pad & 5-col numeric pad
        ├── KeypadPage2.tsx     # 2nd CAS/logic/matrix keypad & 4-col category drawers
        ├── GraphModal.tsx      # Interactive 2D HTML5 Canvas function plotter
        └── Modals.tsx          # Mode, Matrix, Equation, Stat, Base-N, Table, History & Search modals
```

---

## ⚡ Quick Start (Local Development)

### Prerequisites

- **Node.js:** `v20.18.0` or newer (`npm` `10.8.2` verified locally)
- **Git:** For cloning the repository

### 1. Frontend Setup

```bash
# Clone the repository
git clone https://github.com/pabitralenka07/Scientific-calculator.git
cd Scientific-calculator

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

To expose the dev server on your local Wi-Fi network for mobile testing:

```bash
npx vite --host
```

- **Local App URL:** `http://localhost:5173/`

> No `.env` file or backend database is required—all symbolic and numeric computations run client-side, and preferences/history persist in browser `localStorage`.

---

## 🧪 Testing & Quality Assurance

Run the unit tests, TypeScript check, production build, and preview server using the commands below:

```bash
# Run math & CAS engine unit tests
npx vitest run

# Type-check and build the production bundle into dist/
npm run build

# Preview the production build locally
npm run preview

# Run Oxlint
npm run lint
```

### Observed Verification Results

- `npx vitest run`: **9 / 9 tests passed** in `src/engine/mathEngine.test.ts` (fractions, `DEG`/`RAD`/`GRAD` trig, symbolic CAS, definite integrals & limits, matrices & vectors, complex numbers & summation, `Log`/`Ln`/`2Log`/`2Sin`/scientific `Ans`, variable assignment/DMS/ENG, and graph function compilation).
- `npm run build` (`tsc -b && vite build`): exited with code `0` and emitted `dist/index.html` and bundled assets.
- `npm run lint` (`oxlint`): failed to start in the local macOS ARM64 / Node `v20.18.0` environment due to missing optional native bindings (`@oxlint/binding-darwin-arm64`).

---

## ☁️ Deployment

The app compiles into a static single-page bundle in `dist/` via `npm run build` (`tsc -b && vite build`), ready for static hosts such as GitHub Pages, Vercel, Netlify, or Cloudflare Pages.

<!-- TODO: Add hosting-specific deployment steps or configuration files (e.g., GitHub Pages workflow, vercel.json, or netlify.toml) -->

---

## 🤝 Contributing

Contributions, bug reports, and feature suggestions are welcome:

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to your branch: `git push origin feat/your-feature`
5. Open a Pull Request describing your changes and test results.

---

## 📄 License

CAS Scientific Calculator 991 is open-source software licensed under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- [Math.js](https://mathjs.org/) — Numeric, complex, fraction, unit, and matrix computation engine
- [Nerdamer](https://nerdamer.com/) — Symbolic Computer Algebra System (CAS) for JavaScript & TypeScript
- [React](https://react.dev/) & [Vite](https://vite.dev/) — UI rendering and frontend build tooling
- [Lucide React](https://lucide.dev/) — Crisp icon set for toolbar and modal controls
- [Vitest](https://vitest.dev/) — Unit testing framework
- [Share Tech Mono](https://fonts.google.com/specimen/Share+Tech+Mono) & [Inter](https://fonts.google.com/specimen/Inter) — Google Fonts typography

---

<div align="center">

### 👤 Author

**Pabitra Lenka**

[![GitHub](https://img.shields.io/badge/GitHub-pabitralenka07-181717?style=flat&logo=github)](https://github.com/pabitralenka07)
<!-- TODO: add LinkedIn / portfolio / email -->

⭐ If you find this project useful, please give it a star!

</div>
