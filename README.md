# The Last File

A cinematic abandoned-room `404` experience that turns any missing route into an interactive recovery sequence while preserving genuine HTTP `404` status codes.

**[Live Demo](https://thelastfile404.vercel.app/)** · **[GitHub Repository](https://github.com/Itsme2050/The-Last-File)**

---

<!-- Screenshot placeholder: save a 16:9 desktop capture of /forgotten/room/13 to docs/screenshots/hero-abandoned-room.png -->
> **Screenshot Pending:** Capture a wide desktop view of `/forgotten/room/13` and save it as `docs/screenshots/hero-abandoned-room.png` to display the hero preview here.

---

## Core Features

### 1. Cinematic 404 Experience
`NotFound.jsx` orchestrates a four-phase sequence (`dark` → `boot` → `typing` → `recovered`) that powers on a CRT terminal, streams a character-by-character transmission via `useTypedLines.js`, and concludes with `FinalEntry.jsx` (or adapts immediately under `prefers-reduced-motion`).

### 2. Interactive Abandoned-Room Environment
Visitors can click the CRT glass (`CrtMonitor.jsx`) for electromagnetic glitch feedback, flip the recovered Polaroid (`PhotoScene.jsx`) to read a handwritten note on the back, and toggle a real-time Web Audio synthesizer (`soundEffects.js`) that generates room drone, teletype clicks, and shutter snaps without external audio files.

### 3. Custom HTTP 404 Handling
`App.jsx` switches between `Home.jsx` and `NotFound.jsx` using `window.location.pathname` without a client-side router, allowing `server.js` to return HTTP `200` for `/` and `/index.html` while serving genuine HTTP `404` responses on unknown paths and missing files.

### 4. Optimized Visual Asset Generation
`scripts/generate-assets.mjs` uses deterministic seeded PRNGs to paint layered SVGs and rasterizes them with Sharp into compressed `.webp` plates (`abandoned_room.webp`, `crt_screen.webp`, `missing_room_polaroid.webp`, `photograph_back.webp`, and `og_cover.webp`) alongside self-hosted `.woff2` fonts.

---

## Technology Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **UI** | React `18.3.1` | Component state machine, refs, and custom hooks |
| **Build** | Vite `6.0.7` | Dev HMR middleware and `es2020` production bundle |
| **Server** | Node.js (`http`) | Custom local routing with genuine `404` status codes |
| **Assets** | Sharp `0.35.6` | Build-time SVG-to-WebP rasterization |
| **Audio** | Web Audio API | Real-time procedural room tone and sound effects |
| **Hosting** | Vercel | Static edge deployment via `dist/404.html` |

---

## Architecture

```mermaid
flowchart LR
    Client["Browser"] -->|"GET / or /index.html"| Server["server.js (200 OK) / Vercel CDN"]
    Client -->|"GET /unknown/path"| Server404["server.js (404) / dist/404.html"]
    Server --> App["App.jsx (Pathname Switch)"]
    Server404 --> App
    App -->|"/"| Home["Home.jsx"]
    App -->|"Other paths"| NotFound["NotFound.jsx (CRT + Polaroid + FinalEntry + Web Audio)"]
    Scripts["scripts/generate-assets.mjs (Sharp)"] -.->|"Build-time WebP"| Public["public/assets/*.webp"]
```

---

## Project Structure

```text
.
├── index.html                    # HTML shell, OG metadata, and WOFF2 font preloads
├── package.json                  # Scripts (dev, build, preview, serve, assets)
├── server.js                     # Custom Node.js HTTP server (Vite dev + dist/ preview)
├── vercel.json                   # Vercel Vite framework configuration
├── vite.config.js                # Vite build configuration (es2020, dist/)
├── public/assets/                # Generated WebP plates and self-hosted WOFF2 fonts
├── scripts/generate-assets.mjs   # Deterministic SVG + Sharp WebP generator
└── src/
    ├── App.jsx                   # Pathname-based Home vs. NotFound switch
    ├── pages/                    # Home.jsx (/) and NotFound.jsx (404 orchestrator)
    ├── components/               # CrtMonitor, PhotoScene, FinalEntry, SoundToggle, Dust, EscapeLink, Film
    ├── lib/                      # soundEffects.js, useTypedLines.js, useReducedMotion.js, useAmbientAudio.js
    └── styles/                   # global.css, home.css, experience.css
```

---

## Installation & Run

Requires **Node.js 18+** and **npm**.

```bash
git clone https://github.com/Itsme2050/The-Last-File.git
cd The-Last-File
npm install
npm run dev        # Starts custom server + Vite middleware at http://127.0.0.1:5173
```

Optional commands from `package.json`:

```bash
npm run build      # Builds dist/ and copies dist/index.html -> dist/404.html
npm run preview    # Serves dist/ via server.js --production at http://127.0.0.1:4173
npm run assets     # Regenerates WebP plates in public/assets/ and SVGs in scripts/svg/
```

---

## Deployment & HTTP 404 Behaviour

`server.js` runs **only** locally (`npm run dev` / `npm run preview`). On Vercel (`vercel.json` with `"framework": "vite"`), `npm run build` outputs `dist/index.html` and copies it to `dist/404.html` so Vercel's static CDN handles unmatched routes at the edge.

| Request | Local `server.js --production` | Live Vercel (`thelastfile404.vercel.app`) |
| :--- | :--- | :--- |
| `/` | `200` (`index.html`) | `200` (`dist/index.html`) |
| `/404` or `/forgotten/room/13` | `404` (`index.html`, `noindex`) | `404` (`dist/404.html`) |
| `/assets/abandoned_room.webp` | `200` (`image/webp`) | `200` (`image/webp`) |
| `/assets/missing.webp` | `404` (`text/plain`) | `404` |

---

## Known Limitations & Future Improvements

- **No Automated Tests:** `package.json` has no test suite for HTTP status codes or UI phase transitions; adding Playwright/HTTP integration checks in CI is a natural next step.
- **Unused Audio Hook:** `src/lib/useAmbientAudio.js` remains in `src/lib/` while `soundEffects.js` handles all active audio; it can be removed or consolidated.
- **Licensing:** `package.json` is currently marked `"private": true` without a `LICENSE` file.
