<div align="center">

# THE LAST FILE

**A cinematic abandoned-room `404` experience.**

> *"Eleven years ago this site was taken offline and every page was deleted. One room stayed powered on, with one file still open."*

Instead of a dead-end error screen, any missing URL opens a sealed room: a dusty CRT terminal boots up, recovers a single file (`/404.jpg`), reveals a Polaroid on the desk, and delivers a final archive entry — all while preserving genuine HTTP `404` status semantics.

[![React](https://img.shields.io/badge/React-18.3.1-9dff7a?style=flat-square&labelColor=100d0b)](./package.json)
[![Vite](https://img.shields.io/badge/Vite-6.0.7-9dff7a?style=flat-square&labelColor=100d0b)](./vite.config.js)
[![Node.js](https://img.shields.io/badge/Server-Node.js_HTTP-9dff7a?style=flat-square&labelColor=100d0b)](./server.js)
[![Sharp](https://img.shields.io/badge/Assets-Sharp_%2B_SVG-e8ddc9?style=flat-square&labelColor=100d0b)](./scripts/generate-assets.mjs)
[![HTTP 404](https://img.shields.io/badge/404_Semantics-Genuine_HTTP_404-ff5c61?style=flat-square&labelColor=100d0b)](./server.js)

[Live Demo](https://thelastfile404.vercel.app/) · [Architecture](#technical-architecture) · [404 Routing](#how-the-custom-404-routing-works) · [Local Setup](#installation-and-local-development)

</div>

---

## Table of Contents

1. [Live Demo](#live-demo)
2. [Concept and Inspiration](#concept-and-inspiration)
3. [Core Experience and Features](#core-experience-and-features)
4. [Technical Architecture](#technical-architecture)
5. [How the Custom 404 Routing Works](#how-the-custom-404-routing-works)
6. [Technology Stack](#technology-stack)
7. [Folder Structure](#folder-structure)
8. [Asset Generation Workflow](#asset-generation-workflow)
9. [Installation and Local Development](#installation-and-local-development)
10. [Production Build and Preview](#production-build-and-preview)
11. [Vercel Deployment Configuration](#vercel-deployment-configuration)
12. [Browser Compatibility and Performance Considerations](#browser-compatibility-and-performance-considerations)
13. [Known Limitations](#known-limitations)
14. [Future Improvements](#future-improvements)
15. [Credits and License](#credits-and-license)

---

## Live Demo

- **Production URL:** <https://thelastfile404.vercel.app/>
- **Repository:** <https://github.com/Itsme2050/The-Last-File>

Navigate to `/` for the sealed archive entrance, or visit any missing path (such as `/404` or `/forgotten/room/13`) to enter the abandoned room.

---

## Concept and Inspiration

Most web applications treat a `404 Not Found` as an afterthought or a generic template. **The Last File** reframes a missing route as an unrecovered location inside an archive that was sealed eleven years ago.

- **Entry (`/`):** Presents the archive landing page (`Home.jsx`) over the abandoned room backdrop (`abandoned_room.webp`), inviting visitors to step inside (`/404` or `/forgotten/room/13`).
- **The Missing Route (`NotFound.jsx`):** Reads `window.location.pathname` directly, displays it as an `ARCHIVED LOCATION` inside an old CRT terminal, and walks the visitor through a timed, interactive recovery sequence without requiring any backend API or database.

---

## Core Experience and Features

### 1. Timed Four-Phase Room Sequence (`NotFound.jsx`)
- **Phase Progression (`dark` → `boot` → `typing` → `recovered`):**
  - `dark` (0–650 ms): The room rests in darkness before power engages.
  - `boot` (650 ms): The CRT monitor powers on (`SYSTEM BOOT — UNKNOWN TERMINAL`) and displays the requested `pathname` as `UNRECOVERED`.
  - `typing` (3000 ms): `useTypedLines` streams the transmission line by line (`Searching archived files...` → `One file recovered.` → `"I thought nobody would find this place again."`).
  - `recovered`: The terminal switches to `FILE RECOVERED` (`404.jpg`) and smoothly scrolls down to the Polaroid on the desk.

### 2. Interactive CRT & Polaroid Scene (`CrtMonitor.jsx`, `PhotoScene.jsx`)
- **Tactile CRT Monitor:** Clicking the CRT glass triggers an electromagnetic glitch sound (`playGlitch`). Includes a sticky note (`You were here.`), scanline/reflection layers, and screen-reader-accessible summary text.
- **Flippable Polaroid:** Displays `missing_room_polaroid.webp` on the front (`This place... again?`) and flips to `photograph_back.webp` on click, revealing handwritten lines (`DON'T LOOK FOR ME. FIND YOUR WAY HOME. Some places are better left forgotten.`).
- **Automatic Progression:** Even if a visitor never clicks the Polaroid, `NotFound.jsx` reveals `FinalEntry` after `AUTOMATIC_FINAL_DELAY` (`15000` ms) so the story always completes.

### 3. Final Archive Entry & Non-Trapping Escape (`FinalEntry.jsx`, `EscapeLink.jsx`)
- **Final Reveal:** Displays the closing message (*"You are the last file."*) along with the requested `pathname`, `404 NOT FOUND` metadata, a **RETURN HOME** link (`/`), and a **[ REPLAY THE MEMORY ]** reset button.
- **Persistent Escape:** `EscapeLink` (`← HOME`) stays accessible so visitors can leave the room at any point.

### 4. Real-Time Web Audio Synthesizer (`soundEffects.js`, `SoundToggle.jsx`)
- **Zero External Audio Files:** Synthesizes all audio in-browser via the Web Audio API through a `DynamicsCompressorNode`:
  - Continuous ambient room drone (detuned `54.5 Hz` & `55.8 Hz` sine hum + filtered air noise).
  - CRT power-on degauss thump & coil whine (`playCrtBoot`).
  - Per-character teletype clicks (`playKeyClick`) and anomaly alert chime (`playAlertChime`).
  - Polaroid shutter/flip snap (`playPolaroidFlip`), glitch bursts (`playGlitch`), and UI clicks (`playUiClick`).
- **Gesture-Safe Unlocking & Mute Control:** Audio is enabled by default (`isAudioActive = true`) and unlocks on the first user gesture (`pointerdown`, `keydown`, `touchstart`, `click`, `scroll`) to satisfy browser autoplay rules. `SoundToggle` lets visitors mute or unmute at any time.

### 5. Atmosphere & Accessibility (`Dust.jsx`, `Film.jsx`, `useReducedMotion.js`)
- **Deterministic Dust & Film Grain:** `Dust.jsx` renders 34 seeded floating dust motes; `Film.jsx` adds a subtle film overlay.
- **Reduced Motion Support:** `useReducedMotion` listens to `(prefers-reduced-motion: reduce)`. When enabled, `NotFound.jsx` and `useTypedLines.js` skip waiting timers, render typed lines immediately, and disable smooth scrolling.
- **Live Screen-Reader Announcements:** A `.visually-hidden` `role="status"` `aria-live="polite"` region announces key story beats as they occur.

---

## Technical Architecture

**The Last File** is a client-rendered **React 18** application bundled by **Vite 6**, paired with a custom **Node.js** HTTP server (`server.js`) and a build-time **Sharp** procedural asset generator (`scripts/generate-assets.mjs`).

```mermaid
flowchart TD
    Browser["Visitor Browser"] -->|"GET / or /index.html"| Server["server.js (Node.js HTTP)"]
    Browser -->|"GET /unknown/path"| Server
    Browser -->|"GET /assets/*.webp or /assets/fonts/*"| Server

    Server -->|"200 OK (index.html)"| App["src/App.jsx"]
    Server -->|"404 Not Found (index.html)"| App
    Server -->|"200 OK Static File"| Static["public/ or dist/"]

    App -->|"pathname === '/' or '/index.html'"| Home["src/pages/Home.jsx"]
    App -->|"Any other pathname"| NotFound["src/pages/NotFound.jsx"]

    NotFound --> CRT["CrtMonitor.jsx + useTypedLines.js"]
    NotFound --> Photo["PhotoScene.jsx"]
    NotFound --> Final["FinalEntry.jsx"]
    NotFound --> Audio["soundEffects.js + SoundToggle.jsx"]
    NotFound --> Atmos["Dust.jsx + Film.jsx + EscapeLink.jsx"]
```

### Role of Core Technologies in the Actual Implementation
- **React (`18.3.1`):** Drives the UI state machine (`phase`, `typing`, `flipped`, `finalShown`, `run`), DOM refs for timed `scrollIntoView` transitions, and custom hooks (`useTypedLines`, `useReducedMotion`).
- **Vite (`6.0.7`):** Compiles JSX/ES modules and bundles CSS/JS into `dist/` (`target: 'es2020'`, `assetsInlineLimit: 2048`), and runs in `middlewareMode: true` (`appType: 'custom'`) inside `server.js` during development.
- **Node.js (`server.js`):** Owns HTTP request routing in both development and production preview so missing application paths return a genuine `404` status code rather than Vite's default `200` SPA fallback.
- **Sharp (`0.35.6`):** Used exclusively at asset-generation time in `scripts/generate-assets.mjs` to rasterize layered procedural SVGs into compressed `.webp` textures in `public/assets/`.

---

## How the Custom 404 Routing Works

Vite's default `appType: 'spa'` fallback serves `index.html` with HTTP `200 OK` for every unknown route ("soft 404"). To ensure missing URLs return a **genuine HTTP `404`** while still rendering the React experience, routing is split cleanly between `server.js` (HTTP status) and `App.jsx` (view selection).

```mermaid
sequenceDiagram
    participant C as Client
    participant S as server.js (Node.js HTTP)
    participant V as Vite Middleware / dist/
    participant R as React (App.jsx)

    C->>S: GET /
    S->>V: Transform / Read index.html
    S-->>C: 200 OK (index.html, cache-control: no-store)
    C->>R: Mounts Home.jsx

    C->>S: GET /index.html
    S->>V: Transform / Read index.html
    S-->>C: 200 OK (index.html, cache-control: no-store)
    C->>R: Mounts Home.jsx

    C->>S: GET /forgotten/room/13
    Note over S: path.extname === '' (app route, not in HOME_PATHS)
    S->>V: Transform / Read index.html
    S-->>C: 404 Not Found (index.html, x-robots-tag: noindex)
    C->>R: Mounts NotFound.jsx with pathname

    C->>S: GET /assets/missing.webp
    Note over S: path.extname !== '' (looksLikeFile)
    S->>V: serveStatic() -> not found
    S-->>C: 404 Not Found (text/plain: "Not found")
```

### Routing Behavior (`server.js` & `vercel.json`)

| Request Path | `server.js` Behaviour | HTTP Status | Response Body |
| :--- | :--- | :--- | :--- |
| `/` | Matches `HOME_PATHS` | `200` | `index.html` (`text/html; charset=utf-8`) |
| `/index.html` | Matches `HOME_PATHS` | `200` | `index.html` (`text/html; charset=utf-8`) |
| `/assets/*`, `/favicon.svg` (existing) | Served by Vite middleware (dev) or `serveStatic` from `dist/` (prod) | `200` | Static asset with mapped MIME type |
| `/forgotten/room/13`, `/404`, any unknown app path | `looksLikeFile` is `false` and not in `HOME_PATHS` → `sendHtml(res, req, 404, pathname)` | `404` | `index.html` (`text/html`, `cache-control: no-store`, `x-robots-tag: noindex`) |
| `/missing-file.webp` (missing static file) | `looksLikeFile` is `true` (`path.extname(pathname) !== ''`) and file not found | `404` | Plain text `Not found` (`text/plain; charset=utf-8`) |

In `src/App.jsx`, there is intentionally **no client-side router**:
```jsx
const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
const isHome = pathname === '/' || pathname === '/index.html';
return (
  <>
    {isHome ? <Home /> : <NotFound pathname={pathname} />}
    <Film />
  </>
);
```

---

## Technology Stack

| Category | Technology | Version / Details | Role |
| :--- | :--- | :--- | :--- |
| **UI Framework** | React & ReactDOM | `^18.3.1` | Component rendering, state machine, lifecycle effects |
| **Build Tool** | Vite & `@vitejs/plugin-react` | `^6.0.7` / `^4.3.4` | Dev HMR middleware, ES2020 production bundle (`dist/`) |
| **HTTP Server** | Node.js (`node:http`, `node:fs`, `node:path`) | ESM (`"type": "module"`) | Custom routing, MIME types, genuine `404` status codes |
| **Asset Pipeline** | Sharp | `^0.35.6` | SVG-to-WebP rasterization and `og_cover.webp` crop |
| **Audio** | Web Audio API | Native browser API | Procedural ambient room tone, CRT boot, typing, glitch, and shutter SFX |
| **Typography** | Self-hosted WOFF2 fonts | `Playfair Display`, `IBM Plex Mono`, `Caveat` | Preloaded in `index.html` from `public/assets/fonts/` |
| **Deployment** | Vercel | `vercel.json` (`framework: vite`) | Static hosting with `dist/404.html` fallback |

*This project uses **no** backend APIs, databases, authentication, or AI runtime integrations.*

---

## Folder Structure

```text
.
├── index.html                          # HTML shell, OG metadata, font preloads
├── package.json                        # Scripts (dev, build, preview, serve, assets) & deps
├── server.js                           # Custom Node.js HTTP server (dev middleware & prod dist/)
├── vercel.json                         # Vercel framework preset ("vite")
├── vite.config.js                      # Vite config (es2020 target, dist/ outDir)
├── public/
│   ├── favicon.svg                     # Site icon
│   └── assets/
│       ├── abandoned_room.webp         # 1920x1080 room plate
│       ├── crt_screen.webp             # 1400x1040 CRT glass texture
│       ├── missing_room_polaroid.webp  # 1000x1000 Polaroid front image
│       ├── og_cover.webp               # 1200x630 Open Graph cover
│       ├── photograph_back.webp        # 880x1080 aged Polaroid back paper
│       └── fonts/                      # Self-hosted Playfair Display, IBM Plex Mono, Caveat (.woff2)
├── scripts/
│   ├── generate-assets.mjs             # Procedural SVG + Sharp WebP generator
│   └── svg/                            # Generated raw SVG sources for transparency/regeneration
└── src/
    ├── App.jsx                         # Pathname-based Home vs NotFound switch (no router)
    ├── main.jsx                        # React 18 root mount + global CSS imports
    ├── components/
    │   ├── CrtMonitor.jsx              # CRT terminal boot, transmission log, and recovery view
    │   ├── Dust.jsx                    # 34 deterministic floating dust motes
    │   ├── EscapeLink.jsx              # Persistent "← HOME" link
    │   ├── Film.jsx                    # Atmospheric film overlay
    │   ├── FinalEntry.jsx              # Closing archive entry, twist, and replay action
    │   ├── PhotoScene.jsx              # Flippable Polaroid photograph and handwritten back
    │   └── SoundToggle.jsx             # Audio mute/unmute button with equalizer state
    ├── lib/
    │   ├── soundEffects.js             # Real-time Web Audio synthesizer & gesture unlock
    │   ├── useAmbientAudio.js          # Standalone opt-in ambient audio hook
    │   ├── useReducedMotion.js         # prefers-reduced-motion media query hook
    │   └── useTypedLines.js            # Async character-by-character typewriter hook
    ├── pages/
    │   ├── Home.jsx                    # Archive entrance page (/)
    │   └── NotFound.jsx                # 404 abandoned-room orchestrator
    └── styles/
        ├── global.css                  # @font-face declarations, CSS variables, base styles
        ├── home.css                    # Home page layout and vignette
        └── experience.css              # Room, CRT monitor, Polaroid, and FinalEntry styles
```

---

## Asset Generation Workflow

All visual plates in `public/assets/` are generated deterministically by `scripts/generate-assets.mjs` without external stock imagery or runtime image APIs:

1. **Deterministic PRNG (`rng(seed)`):** Uses seeded linear congruential generators so re-running the script produces identical textures.
2. **Layered SVG Painting:** Builds four procedural SVG scenes (`abandonedRoom`, `missingRoom`, `photographBack`, `crtScreen`) with linear/radial gradients, `<feTurbulence>` film grain, dust motes, scratches, bookshelves, blinds, and paper stains.
3. **Sharp Rasterization:** Renders each SVG (`density: 144`) to `.webp` (`quality: 86`, `effort: 6`) in `public/assets/`, crops `abandoned_room.webp` to `1200x630` with a gradient composite for `og_cover.webp`, and writes the raw `.svg` sources to `scripts/svg/`.

To regenerate assets manually:

```bash
npm run assets
```

---

## Installation and Local Development

### Prerequisites

- **Node.js** (18+ recommended; uses ESM and `node:http` / `node:fs/promises`)
- **npm**

### Setup

```bash
git clone https://github.com/Itsme2050/The-Last-File.git
cd The-Last-File
npm install
```

### Start the Development Server

```bash
npm run dev
```

This runs `node server.js` in Vite middleware mode on `http://127.0.0.1:5173` (configurable via `HOST` and `PORT` environment variables).

You can verify HTTP status codes locally while the server is running:

```bash
curl -i http://127.0.0.1:5173/
curl -i http://127.0.0.1:5173/index.html
curl -i http://127.0.0.1:5173/forgotten/room/13
curl -i http://127.0.0.1:5173/assets/missing.webp
```

---

## Production Build and Preview

### Build

```bash
npm run build
```

This runs `vite build` to output `dist/`, then copies `dist/index.html` to `dist/404.html` so static hosts (such as Vercel) serve the experience on unmatched routes.

### Local Production Preview

```bash
npm run preview
# or:
npm run serve
```

Both run `node server.js --production`, serving the compiled `dist/` directory on `http://127.0.0.1:4173` with `Cache-Control: public, max-age=31536000, immutable` for `/assets/*` and genuine HTTP `404` responses for unknown routes and missing files.

---

## Vercel Deployment Configuration

[`vercel.json`](./vercel.json) configures the project with:

```json
{
  "framework": "vite"
}
```

Paired with the `npm run build` script (`vite build` + copying `dist/index.html` to `dist/404.html`):
- `/` and `/index.html` resolve to `dist/index.html` with HTTP `200`.
- Static assets under `/assets/*` and `/favicon.svg` are served from `dist/`.
- Unmatched routes fall back to `dist/404.html` via Vercel's static `404.html` convention with HTTP `404`.

---

## Browser Compatibility and Performance Considerations

- **Browser Support:** Targets `es2020` (configured in `vite.config.js`) and uses standard Web Audio API (`AudioContext` / `webkitAudioContext`), `URL`, and CSS custom properties.
- **Font Loading:** Self-hosted `.woff2` fonts (`Playfair Display`, `IBM Plex Mono`, `Caveat`) are preloaded in `index.html` with `font-display: swap` to avoid external font CDN requests.
- **Image Format & Hints:** Room and Polaroid plates are pre-rasterized to `.webp`; the hero `abandoned_room.webp` uses `fetchpriority="high"` while Polaroid images use `loading="lazy"` and `decoding="async"`.
- **Reduced Motion:** `useReducedMotion` adapts timers and scroll behavior for visitors with `prefers-reduced-motion: reduce`.
- *Note: No formal Lighthouse or Core Web Vitals measurements have been recorded in this repository.*

---

## Known Limitations

1. **Dependencies Required for Local Server:** `server.js` imports `vite` when not in `--production` mode, so `npm install` must be run before `npm run dev`.
2. **Production Preview Requires Prior Build:** Running `npm run preview` before `npm run build` will fail when reading `dist/index.html`.
3. **Vercel `404.html` Convention:** `vercel.json` does not define custom `routes` or `headers`; it relies on `npm run build` producing `dist/404.html` and Vercel's default static `404.html` handling.
4. **Unused Alternate Audio Hook:** `src/lib/useAmbientAudio.js` is present in the codebase as an opt-in room-tone hook, while `NotFound.jsx` and `SoundToggle.jsx` use `src/lib/soundEffects.js`.
5. **No Automated Test Suite:** HTTP status codes and UI transitions currently have no automated test runner in `package.json`.

---

## Future Improvements

- Add an automated integration test script (e.g., Node `test` runner or Playwright) to verify `200` / `404` HTTP headers and the five-stage UI sequence in CI.
- Add explicit `headers` (such as `X-Content-Type-Options` and `X-Robots-Tag: noindex` for `/404.html`) in `vercel.json` if stricter edge header parity with `server.js` is desired.
- Remove or consolidate the unused `src/lib/useAmbientAudio.js` hook if `src/lib/soundEffects.js` remains the sole audio engine.

---

## Credits and License

- **Author:** [Itsme2050 (Imtesal Ahmad)](https://github.com/Itsme2050)
- **Project:** [The Last File](https://github.com/Itsme2050/The-Last-File)
- **License:** Not specified in [`package.json`](./package.json) (`"private": true`, no `license` field).
