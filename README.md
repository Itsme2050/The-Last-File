# The Last File

An interactive, abandoned-room `404` experience that transforms a conventional Page Not Found screen into a self-contained narrative sequence while preserving genuine HTTP `404` status semantics.

[![Live Demo](https://img.shields.io/badge/Live_Demo-thelastfile404.vercel.app-9dff7a?style=flat-square&labelColor=100d0b)](https://thelastfile404.vercel.app/)
[![React](https://img.shields.io/badge/React-18.3.1-e8ddc9?style=flat-square&labelColor=100d0b)](./package.json)
[![Vite](https://img.shields.io/badge/Vite-6.0.7-e8ddc9?style=flat-square&labelColor=100d0b)](./vite.config.js)
[![Node.js](https://img.shields.io/badge/Server-Node.js_HTTP-e8ddc9?style=flat-square&labelColor=100d0b)](./server.js)
[![Sharp](https://img.shields.io/badge/Assets-Sharp_%2B_SVG-e8ddc9?style=flat-square&labelColor=100d0b)](./scripts/generate-assets.mjs)
[![HTTP 404](https://img.shields.io/badge/404_Semantics-Genuine_HTTP_404-ff5c61?style=flat-square&labelColor=100d0b)](./server.js)

- **Live Demo:** <https://thelastfile404.vercel.app/>
- **Repository:** <https://github.com/Itsme2050/The-Last-File>

### What Makes This Project Different

Most single-page applications handle unknown URLs with a client-side catch-all route that returns HTTP `200 OK` ("soft 404"). **The Last File** separates HTTP status ownership from UI rendering:

- Local development and preview run through a custom Node.js HTTP server (`server.js`) that serves `/` and `/index.html` with `200`, serves static files from `dist/` or Vite middleware, and answers any unknown application route with HTTP `404`.
- Production builds (`npm run build`) duplicate `dist/index.html` to `dist/404.html` so Vercel's static edge serves the exact same React experience with HTTP `404` on missing paths.
- Visual plates (`abandoned_room.webp`, `crt_screen.webp`, `missing_room_polaroid.webp`, `photograph_back.webp`, `og_cover.webp`) are procedurally generated from deterministic SVGs and rasterized via Sharp, while all sound effects and ambient room tone are synthesized in real time using the Web Audio API.

---

## Table of Contents

1. [Visual Showcase](#visual-showcase)
2. [Core Features](#core-features)
3. [Technical Architecture](#technical-architecture)
4. [Custom HTTP Behaviour](#custom-http-behaviour)
5. [Project Structure](#project-structure)
6. [Setup and Deployment](#setup-and-deployment)
7. [Engineering Quality](#engineering-quality)
8. [Limitations and Future Roadmap](#limitations-and-future-roadmap)
9. [Credits and Licensing](#credits-and-licensing)

---

## Visual Showcase

> **Note:** Screenshot assets are not yet committed to the repository. Capture the views listed below and store them under `docs/screenshots/` to populate this gallery.

| Scene | What to Capture | Target File Path |
| :--- | :--- | :--- |
| **Main Cinematic Landing Experience** | `/` (`Home.jsx`) showing the abandoned room backdrop, typography, and entry actions | `docs/screenshots/01-landing-home.png` |
| **Abandoned Room Environment** | `/forgotten/room/13` during `boot` / `typing` showing the CRT monitor, sticky note, dust motes, and `ARCHIVED LOCATION` | `docs/screenshots/02-abandoned-room.png` |
| **Interactive Elements** | Polaroid front (`missing_room_polaroid.webp`) and flipped back (`photograph_back.webp`) with handwritten note | `docs/screenshots/03-interactive-polaroid.png` |
| **Responsive Mobile Experience** | Mobile viewport (`<= 640px` / `<= 1023px`) showing stacked layout, `EscapeLink`, and `SoundToggle` | `docs/screenshots/04-mobile-responsive.png` |
| **Custom 404 Experience** | `FinalEntry` reveal (*"You are the last file."*) alongside browser DevTools Network tab confirming HTTP `404` | `docs/screenshots/05-custom-404-network.png` |

---

## Core Features

### 1. Archive Entrance (`src/pages/Home.jsx`)
- Renders over `abandoned_room.webp` with a radial vignette veil and subtle CSS drift (`homeDrift`).
- Provides two direct entry paths into the `404` experience: `/404` (*"Enter the room"*) and `/forgotten/room/13` (*"Open a page that never existed"*).

### 2. Four-Phase Timed Narrative (`src/pages/NotFound.jsx`)
- Reads `window.location.pathname` directly from `App.jsx` and sets `document.title` to `404 — The Last File · ${pathname}`.
- Progresses automatically through four states:
  1. `dark` (0–650 ms): Darkened room before CRT power-on.
  2. `boot` (650 ms): CRT powers on (`data-power="on"`), triggers `playCrtBoot()`, and prints `SYSTEM BOOT — UNKNOWN TERMINAL` with the requested `pathname` marked `UNRECOVERED`.
  3. `typing` (3000 ms): `useTypedLines` streams 7 transmission steps character by character, ending on `"I thought nobody would find this place again."`
  4. `recovered`: Switches the CRT to `FILE RECOVERED` (`404.jpg`), reveals `PhotoScene`, and smoothly scrolls the Polaroid into view.
- **Guaranteed Completion:** If the visitor does not click the Polaroid, `NotFound.jsx` automatically reveals `FinalEntry` after `AUTOMATIC_FINAL_DELAY` (`15000` ms; `6000` ms under reduced motion).

### 3. Interactive CRT & Flippable Polaroid (`CrtMonitor.jsx`, `PhotoScene.jsx`)
- Clicking `.crt__screen` triggers `playGlitch()` for tactile electromagnetic static feedback.
- Clicking the Polaroid button toggles `flipped`, plays `playPolaroidFlip(next)`, updates `aria-expanded` and `aria-hidden` on front/back faces, and reveals the handwritten note (`DON'T LOOK FOR ME. FIND YOUR WAY HOME. Some places are better left forgotten.`).

### 4. Final Archive Entry & Non-Trapping Escape (`FinalEntry.jsx`, `EscapeLink.jsx`)
- `FinalEntry` displays the closing message (*"You are the last file."*), requested `pathname`, `RESPONSE 404 NOT FOUND`, a **RETURN HOME** link (`/`), and a **[ REPLAY THE MEMORY ]** button that resets state (`run + 1`, `phase = 'dark'`) and scrolls back to top.
- `EscapeLink` (`← HOME`) remains fixed in the top-right corner throughout the experience.

### 5. Real-Time Web Audio Synthesizer (`src/lib/soundEffects.js`, `SoundToggle.jsx`)
- Synthesizes all audio via the Web Audio API routed through a `DynamicsCompressorNode`:
  - Continuous room tone: two detuned sub-bass sine oscillators (`54.5 Hz`, `55.8 Hz`) and bandpass/lowpass filtered brown-like noise.
  - Event SFX: `playCrtBoot`, `playKeyClick`, `playAlertChime`, `playPolaroidFlip`, `playGlitch`, and `playUiClick`.
- Audio state starts active (`isAudioActive = true`) and unlocks on the first user interaction (`pointerdown`, `keydown`, `touchstart`, `click`, `scroll`) to comply with browser autoplay policies. `SoundToggle` provides a persistent mute/unmute control.

### 6. Deterministic Atmosphere (`Dust.jsx`, `Film.jsx`)
- `Dust.jsx` computes 34 particle positions, sizes, and drift durations using a deterministic trigonometric hash so the room looks consistent across visits.
- `Film.jsx` overlays a subtle SVG `feTurbulence` grain and radial vignette.

---

## Technical Architecture

### 1. Application Architecture

```mermaid
flowchart TD
    Entry["index.html -> src/main.jsx"] --> App["src/App.jsx (Pathname Switch)"]
    App -->|"pathname === '/' or '/index.html'"| Home["src/pages/Home.jsx"]
    App -->|"Any other pathname"| NotFound["src/pages/NotFound.jsx"]
    App --> Film["src/components/Film.jsx"]

    NotFound --> Escape["EscapeLink.jsx"]
    NotFound --> Sound["SoundToggle.jsx + soundEffects.js"]
    NotFound --> Dust["Dust.jsx"]
    NotFound --> CRT["CrtMonitor.jsx + useTypedLines.js"]
    NotFound --> Photo["PhotoScene.jsx"]
    NotFound --> Final["FinalEntry.jsx"]
    NotFound --> Reduced["useReducedMotion.js"]
```

### 2. User Interaction Flow

```mermaid
stateDiagram-v2
    [*] --> Home: "GET / (HTTP 200)"
    Home --> Dark: "Click /404 or /forgotten/room/13 (HTTP 404)"
    [*] --> Dark: "Direct visit to any missing path (HTTP 404)"

    Dark --> Boot: "650 ms timer (immediate if reduced motion)"
    Boot --> Typing: "3000 ms timer -> useTypedLines()"
    Typing --> Recovered: "onTypingDone() + 1800 ms"

    Recovered --> Flipped: "User clicks Polaroid"
    Recovered --> FinalShown: "15000 ms automatic fallback"
    Flipped --> FinalShown: "1200 ms timer"

    FinalShown --> Dark: "Click [ REPLAY THE MEMORY ]"
    FinalShown --> Home: "Click RETURN HOME -> /"
```

### 3. HTTP Request & 404 Response Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as server.js (Local Node HTTP)
    participant V as Vite Middleware / dist/

    B->>S: GET / or /index.html
    S->>V: Transform or read index.html
    S-->>B: 200 OK (text/html, cache-control: no-store)

    B->>S: GET /assets/abandoned_room.webp
    S->>V: Vite middleware (dev) or serveStatic(dist/)
    S-->>B: 200 OK (image/webp)

    B->>S: GET /assets/missing.webp
    Note over S: path.extname !== '' (looksLikeFile)
    S-->>B: 404 Not Found (text/plain: "Not found")

    B->>S: GET /forgotten/room/13
    Note over S: No extension, not in HOME_PATHS
    S->>V: Transform or read index.html
    S-->>B: 404 Not Found (text/html, x-robots-tag: noindex)
```

### 4. Asset Generation Workflow

```mermaid
flowchart LR
    Script["scripts/generate-assets.mjs"] -->|"rng(seed) + SVG builders"| SVGs["4 Layered SVGs"]
    SVGs -->|"sharp(..., { density: 144 }).webp()"| WebP["public/assets/*.webp"]
    WebP -->|"abandoned_room.webp crop + gradient"| OG["public/assets/og_cover.webp (1200x630)"]
    SVGs -->|"writeFile()"| Archive["scripts/svg/*.svg"]
```

### Role of Each Core Technology

| Technology | Actual Usage in This Repository |
| :--- | :--- |
| **React (`18.3.1`)** | Manages the `NotFound` state machine (`phase`, `typing`, `typingDone`, `flipped`, `finalShown`, `run`), scroll refs, and custom hooks (`useTypedLines`, `useReducedMotion`). |
| **Vite (`6.0.7`)** | Compiles JSX/CSS into `dist/` (`target: 'es2020'`, `assetsInlineLimit: 2048`) and runs in `middlewareMode: true` (`appType: 'custom'`) inside `server.js` during `npm run dev`. |
| **Node.js (`server.js`)** | Owns HTTP routing in both dev and `--production` preview so missing app paths return HTTP `404` instead of Vite's default `200` SPA fallback. |
| **Sharp (`0.35.6`)** | Used in `scripts/generate-assets.mjs` (devDependency) to rasterize procedural SVGs into `.webp` files and generate `og_cover.webp`. Not used at runtime. |

---

## Custom HTTP Behaviour

### Local Node.js Server (`server.js`) vs. Vercel Production

`server.js` is **only** used for local development (`npm run dev`) and local production preview (`npm run preview`). On Vercel (`https://thelastfile404.vercel.app/`), `server.js` does **not** run; Vercel's static CDN serves the `dist/` output produced by `npm run build`.

| Request Type | Local `server.js` (`dev` & `--production`) | Live Vercel (`thelastfile404.vercel.app`) |
| :--- | :--- | :--- |
| **Homepage (`/`)** | `200 OK` (`index.html`) | `200 OK` (`dist/index.html`) |
| **`/index.html`** | `200 OK` (`index.html`) | `200 OK` (`dist/index.html`) |
| **Valid Static Asset (`/assets/abandoned_room.webp`)** | `200 OK` (`image/webp`; immutable cache in `--production`) | `200 OK` (`image/webp`) |
| **Unknown App Route (`/404`, `/forgotten/room/13`)** | `404 Not Found` (`index.html`, `cache-control: no-store`, `x-robots-tag: noindex`) | `404 Not Found` (`dist/404.html` copied from `dist/index.html` at build time) |
| **Missing Static File (`/assets/missing.webp`)** | `404 Not Found` (`text/plain`: `Not found`) | `404 Not Found` |

---

## Project Structure

```text
.
├── index.html                          # Document shell, OG tags, font preloads
├── package.json                        # Scripts (dev, build, preview, serve, assets)
├── server.js                           # Custom Node.js HTTP server with 404 routing
├── vercel.json                         # Vercel Vite framework configuration
├── vite.config.js                      # Vite build target (es2020) and output settings
├── public/
│   ├── favicon.svg                     # SVG icon
│   └── assets/
│       ├── abandoned_room.webp         # 1920x1080 room backdrop
│       ├── crt_screen.webp             # 1400x1040 CRT glass texture
│       ├── missing_room_polaroid.webp  # 1000x1000 Polaroid front plate
│       ├── og_cover.webp               # 1200x630 Open Graph preview image
│       ├── photograph_back.webp        # 880x1080 Polaroid back paper
│       └── fonts/                      # Self-hosted Playfair Display, IBM Plex Mono, Caveat
├── scripts/
│   ├── generate-assets.mjs             # Procedural SVG + Sharp WebP generator
│   └── svg/                            # Raw SVG sources saved alongside WebP outputs
└── src/
    ├── App.jsx                         # Pathname switch between Home and NotFound
    ├── main.jsx                        # React 18 root mount and CSS imports
    ├── components/
    │   ├── CrtMonitor.jsx              # Terminal boot, transmission log, FILE RECOVERED view
    │   ├── Dust.jsx                    # 34 deterministic floating dust motes
    │   ├── EscapeLink.jsx              # Persistent top-right "← HOME" link
    │   ├── Film.jsx                    # Fixed film grain and vignette overlay
    │   ├── FinalEntry.jsx              # Closing narrative panel and replay trigger
    │   ├── PhotoScene.jsx              # Flippable Polaroid photograph and note
    │   └── SoundToggle.jsx             # Fixed bottom-right audio mute/unmute toggle
    ├── lib/
    │   ├── soundEffects.js             # Web Audio synthesizer and gesture unlock
    │   ├── useAmbientAudio.js          # Standalone opt-in ambient audio hook (unused)
    │   ├── useReducedMotion.js         # prefers-reduced-motion listener hook
    │   └── useTypedLines.js            # Cancellable async typewriter hook
    ├── pages/
    │   ├── Home.jsx                    # Landing page (/)
    │   └── NotFound.jsx                # 404 experience orchestrator
    └── styles/
        ├── global.css                  # @font-face rules, CSS custom properties, base UI
        ├── home.css                    # Landing page layout and responsive rules
        └── experience.css              # Room, CRT, Polaroid, and FinalEntry styles
```

---

## Setup and Deployment

### Prerequisites

- **Node.js** 18+ (verified on Node v24.12.0)
- **npm**

### Commands (Verified Against `package.json`)

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Regenerate WebP and SVG assets in public/assets/ and scripts/svg/
npm run assets

# 3. Start local dev server (Vite middleware + genuine HTTP 404s)
npm run dev
# -> http://127.0.0.1:5173

# 4. Build for production (outputs dist/ and copies dist/index.html -> dist/404.html)
npm run build

# 5. Preview the production build locally
npm run preview
# (or: npm run serve)
# -> http://127.0.0.1:4173
```

### Environment Variables

No `.env` file or API keys are required. `server.js` optionally reads:
- `PORT` (defaults to `5173` in dev, `4173` in `--production`)
- `HOST` (defaults to `127.0.0.1`)

### Vercel Deployment

[`vercel.json`](./vercel.json) specifies `{ "framework": "vite" }`. Vercel runs `npm run build`, publishes `dist/`, and automatically serves `dist/404.html` with HTTP `404` for unmatched routes.

---

## Engineering Quality

- **Responsive Design:**
  - `home.css` adapts at `@media (max-width: 640px)` (stacks action buttons, adjusts image focal point, centers footer).
  - `experience.css` includes breakpoints at `@media (max-width: 1023px)`, `@media (max-width: 380px)`, and short desktop viewports `@media (min-width: 1024px) and (max-height: 700px)`.
- **Accessibility:**
  - `:focus-visible` outline (`2px solid var(--crt)`), `.visually-hidden` live status region (`role="status"`, `aria-live="polite"`), semantic `aria-label` / `aria-expanded` / `aria-pressed` attributes, and `prefers-reduced-motion` support across CSS (`global.css`, `home.css`, `experience.css`) and JS (`useReducedMotion.js`).
- **Asset & Font Optimization:**
  - Self-hosted `.woff2` fonts preloaded in `index.html` with `font-display: swap`.
  - Pre-compressed `.webp` plates with `fetchpriority="high"` on the hero room image and `loading="lazy"` on Polaroid images.
- **Error Handling:**
  - `server.js` catches malformed `decodeURIComponent` paths, prevents path traversal outside `DIST` (`if (!file.startsWith(DIST)) return false`), handles `HEAD` requests, and catches async handler errors with HTTP `500`.
  - `soundEffects.js` guards against missing `AudioContext` and catches suspended-context errors before user gesture.
- **Browser Compatibility:**
  - Vite targets `es2020`. Core visual and narrative flow works even if Web Audio is unavailable or muted.

---

## Limitations and Future Roadmap

### Current Limitations
- **No Automated Test Suite:** `package.json` has no unit, integration, or end-to-end test scripts.
- **Unused Hook:** `src/lib/useAmbientAudio.js` is present in `src/lib/` but not wired into any component (`soundEffects.js` is used instead).
- **No Screenshot Assets Committed:** Visual showcase placeholders await captured screenshots in `docs/screenshots/`.
- **Missing License Declaration:** `package.json` is marked `"private": true` without a `license` field or `LICENSE` file.

### Future Improvements
- Add an automated HTTP status and end-to-end UI test suite (e.g., Playwright) to verify `200`/`404` responses and phase transitions in CI.
- Remove or integrate `src/lib/useAmbientAudio.js` to eliminate dead code.
- Add explicit `LICENSE` metadata if the repository is intended for open-source reuse.

---

## Credits and Licensing

- **Author:** [Itsme2050 (Imtesal Ahmad)](https://github.com/Itsme2050)
- **Repository:** <https://github.com/Itsme2050/The-Last-File>
- **License:** No open-source license file is currently present; `package.json` specifies `"private": true`.
