/**
 * THE LAST FILE — procedural art generator.
 *
 * No image-generation model exists in this environment, so every asset is painted
 * here as a layered SVG scene (gradients, light pools, film grain) and rasterised
 * to WebP with sharp. Output is written to public/assets/.
 *
 *   node scripts/generate-assets.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.resolve('public/assets');

/* deterministic pseudo random so re-runs are identical */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const round = (n) => Math.round(n * 100) / 100;

function grainFilter(id, freq = 0.85, octaves = 3) {
  return `<filter id="${id}" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${octaves}" seed="7" result="n"/>
    <feColorMatrix in="n" type="saturate" values="0"/>
  </filter>`;
}

function dustMotes(rand, w, h, count, tint = '#ffd9a8') {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = round(rand() * w);
    const y = round(rand() * h);
    const r = round(0.5 + rand() * 2.1);
    const o = round(0.05 + rand() * 0.4);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint}" opacity="${o}"/>`;
  }
  return out;
}

function scratches(rand, w, h, count, color, maxOpacity = 0.5) {
  let out = '';
  for (let i = 0; i < count; i++) {
    const x1 = round(rand() * w);
    const y1 = round(rand() * h);
    const len = 20 + rand() * w * 0.35;
    const ang = rand() * Math.PI * 2;
    const x2 = round(x1 + Math.cos(ang) * len);
    const y2 = round(y1 + Math.sin(ang) * len * 0.6);
    out += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${color}" stroke-width="${round(
      0.4 + rand() * 1.1,
    )}" opacity="${round(rand() * maxOpacity)}" fill="none"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ *
 * ASSET 1 — abandoned_room.webp  (1920x1080, cinematic room)
 * ------------------------------------------------------------------ */
function abandonedRoom() {
  const W = 1920;
  const H = 1080;
  const rand = rng(20110404);

  let books = '';
  const spineColors = ['#3b2a1d', '#4a3120', '#2c2117', '#553724', '#33261b', '#633f26', '#2a1d14'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 105 + shelf * 92;
    let x = 30 + rand() * 30;
    while (x < 660) {
      const bw = 12 + rand() * 26;
      const bh = 52 + rand() * 30;
      books += `<rect x="${round(x)}" y="${round(y + (82 - bh))}" width="${round(bw)}" height="${round(bh)}" rx="1.5"
        fill="${spineColors[Math.floor(rand() * spineColors.length)]}" opacity="${round(0.55 + rand() * 0.45)}"/>`;
      books += `<rect x="${round(x)}" y="${round(y + (82 - bh) + 8)}" width="${round(bw)}" height="3" fill="#c9a875" opacity="${round(
        0.1 + rand() * 0.22,
      )}"/>`;
      x += bw + 2 + rand() * 5;
    }
    books += `<rect x="18" y="${y + 82}" width="660" height="11" fill="#251a12" opacity="0.95"/>`;
  }

  let blinds = '';
  for (let i = 0; i < 26; i++) {
    const y = 52 + i * 19;
    blinds += `<rect x="1452" y="${y}" width="430" height="9" rx="3" fill="#7d8b90" opacity="${round(
      0.16 + rand() * 0.22,
    )}"/>`;
  }

  let keyboard = '';
  for (let row = 0; row < 5; row++) {
    const keys = row === 0 ? 14 : 13;
    for (let k = 0; k < keys; k++) {
      const kw = 34;
      const x = 742 + k * (kw + 5) + (row === 0 ? 18 : 0);
      const y = 646 + row * 19;
      keyboard += `<rect x="${round(x)}" y="${y}" width="${kw}" height="15" rx="3" fill="#b8a68a" opacity="${round(
        0.5 + rand() * 0.35,
      )}"/>`;
      keyboard += `<rect x="${round(x)}" y="${y}" width="${kw}" height="4" rx="2" fill="#e0d2ba" opacity="0.25"/>`;
    }
  }

  let deskGrain = '';
  for (let i = 0; i < 60; i++) {
    const y = round(700 + rand() * 370);
    const x1 = round(rand() * 1920);
    deskGrain += `<path d="M${x1} ${y} q ${round(60 + rand() * 220)} ${round(rand() * 6 - 3)} ${round(
      140 + rand() * 420,
    )} ${round(rand() * 4 - 2)}" stroke="#120c08" stroke-width="${round(0.6 + rand() * 2.2)}" fill="none" opacity="${round(
      0.1 + rand() * 0.3,
    )}"/>`;
  }

  const papers = [
    { x: 60, y: 742, w: 300, h: 210, r: -9, o: 0.5 },
    { x: 236, y: 800, w: 268, h: 190, r: 6, o: 0.34 },
    { x: 1360, y: 762, w: 320, h: 214, r: 8, o: 0.4 },
    { x: 1600, y: 826, w: 250, h: 176, r: -5, o: 0.3 },
    { x: 480, y: 900, w: 300, h: 200, r: 3, o: 0.22 },
  ]
    .map(
      (p) => `<g transform="rotate(${p.r} ${p.x + p.w / 2} ${p.y + p.h / 2})">
      <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="#cfbf9f" opacity="${p.o}"/>
      <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="none" stroke="#5a4a35" stroke-width="1.5" opacity="0.4"/>
      ${Array.from({ length: 7 }, (_, i) => {
        const lw = 40 + rand() * (p.w - 90);
        return `<rect x="${p.x + 18}" y="${p.y + 26 + i * 24}" width="${round(lw)}" height="2.5" fill="#4a3a28" opacity="${round(
          0.18 + rand() * 0.22,
        )}"/>`;
      }).join('')}
    </g>`,
    )
    .join('');

  const polaroids = [
    { x: 1288, y: 640, r: -7 },
    { x: 1552, y: 690, r: 9 },
    { x: 1440, y: 612, r: 2 },
  ]
    .map(
      (p) =>
        `<g transform="rotate(${p.r} ${p.x + 60} ${p.y + 72})" opacity="0.75">
        <rect x="${p.x}" y="${p.y}" width="120" height="146" fill="#d9cdb4"/>
        <rect x="${p.x + 8}" y="${p.y + 8}" width="104" height="104" fill="#2b2118"/>
        <rect x="${p.x + 8}" y="${p.y + 8}" width="104" height="104" fill="url(#photoFade)" opacity="0.6"/>
      </g>`,
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0806"/><stop offset="0.45" stop-color="#1b1410"/><stop offset="1" stop-color="#0b0806"/>
    </linearGradient>
    <radialGradient id="lampPool" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffd49a" stop-opacity="0.95"/>
      <stop offset="0.35" stop-color="#ffae5c" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#ff9a45" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lampHalo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffbe78" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="windowLight" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9fb2b8" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#7d929a" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6a4a2e"/>
      <stop offset="0.3" stop-color="#442e1f"/>
      <stop offset="0.72" stop-color="#2a1c13"/>
      <stop offset="1" stop-color="#150f0a"/>
    </linearGradient>
    <linearGradient id="deskGlass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffcf95" stop-opacity="0.24"/>
      <stop offset="1" stop-color="#ffcf95" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bezel" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0" stop-color="#e4d8bd"/><stop offset="0.35" stop-color="#c3b296"/>
      <stop offset="0.7" stop-color="#8f8069"/><stop offset="1" stop-color="#5e5343"/>
    </linearGradient>
    <linearGradient id="bezelSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7a6c56"/><stop offset="0.5" stop-color="#b4a488"/><stop offset="1" stop-color="#6a5c48"/>
    </linearGradient>
    <radialGradient id="screenGlow" cx="0.5" cy="0.5" r="0.65">
      <stop offset="0" stop-color="#6bff9d" stop-opacity="0.55"/>
      <stop offset="0.55" stop-color="#25a05a" stop-opacity="0.25"/>
      <stop offset="1" stop-color="#031a0c" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="photoFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0e0a07" stop-opacity="0"/><stop offset="1" stop-color="#0e0a07" stop-opacity="0.9"/>
    </linearGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.44" r="0.78">
      <stop offset="0.35" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.72" stop-color="#050302" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.95"/>
    </radialGradient>
    ${grainFilter('roomGrain', 0.7, 4)}
    <filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="soft2"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="soft3"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="bulbBlur"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#wall)"/>

  <!-- back wall detail -->
  <g opacity="0.85">${books}</g>
  <rect x="0" y="330" width="${W}" height="300" fill="#080605" opacity="0.35"/>

  <!-- window + cold light -->
  <g transform="translate(1436 34)">
    <rect x="0" y="0" width="464" height="500" fill="#0b0f10" opacity="0.9"/>
    <rect x="12" y="12" width="440" height="476" fill="#59707a" opacity="0.2"/>
    ${blinds}
    <rect x="6" y="6" width="452" height="488" fill="none" stroke="#2a2119" stroke-width="14"/>
    <rect x="228" y="0" width="10" height="500" fill="#2a2119"/>
  </g>
  <polygon points="1440,60 1900,80 1440,1000 900,1080" fill="url(#windowLight)" filter="url(#soft)" opacity="0.5"/>

  <!-- notes pinned to the wall, almost swallowed by the dark -->
  <g opacity="0.22">
    <rect x="700" y="70" width="150" height="200" fill="#7d6a52" transform="rotate(-6 775 170)"/>
    <rect x="1210" y="120" width="132" height="182" fill="#6d5c48" transform="rotate(5 1276 211)"/>
    <rect x="1180" y="60" width="176" height="50" fill="#4e4133" transform="rotate(6 1268 85)"/>
  </g>
  <rect x="0" y="0" width="1920" height="300" fill="#050403" opacity="0.45"/>
  <rect x="0" y="0" width="1920" height="640" fill="#050403" opacity="0.18"/>

  <!-- desk -->
  <path d="M0 616 L1920 600 L1920 1080 L0 1080 Z" fill="url(#desk)"/>
  <path d="M0 616 L1920 600 L1920 632 L0 650 Z" fill="#6a4b31" opacity="0.55"/>
  ${deskGrain}
  <path d="M0 700 L1920 690 L1920 760 L0 780 Z" fill="#0a0705" opacity="0.25"/>

  <!-- lamp -->
  <g>
    <circle cx="330" cy="470" r="620" fill="url(#lampHalo)" opacity="0.5"/>
    <path d="M250 690 L250 300 Q250 268 282 268 L300 268" fill="none" stroke="#1b1512" stroke-width="12"/>
    <path d="M168 712 L232 712 L246 660 L154 660 Z" fill="#1a1411"/>
    <ellipse cx="200" cy="656" rx="52" ry="14" fill="#241c17"/>
    <path d="M120 640 Q124 520 200 512 Q276 520 280 640 Z" fill="#161210"/>
    <path d="M120 640 Q124 520 200 512 Q210 516 208 528 Q150 545 146 640 Z" fill="#3a2f26" opacity="0.7"/>
    <ellipse cx="200" cy="642" rx="80" ry="18" fill="#ffe9c4"/>
    <ellipse cx="200" cy="642" rx="80" ry="18" fill="url(#lampPool)" filter="url(#bulbBlur)"/>
    <ellipse cx="200" cy="640" rx="52" ry="12" fill="#fff6e2" opacity="0.85" filter="url(#soft3)"/>
    <polygon points="120,642 280,642 640,900 60,900" fill="url(#lampPool)" opacity="0.3" filter="url(#soft)"/>
  </g>

  <!-- papers + polaroids on desk -->
  ${papers}
  ${polaroids}
  <path d="M0 616 L1920 600 L1920 700 L0 730 Z" fill="url(#deskGlass)" opacity="0.3"/>

  <!-- the place the live monitor occupies: contact shadow + warm pool -->
  <g>
    <ellipse cx="960" cy="660" rx="340" ry="52" fill="#000" opacity="0.62" filter="url(#soft2)"/>
    <ellipse cx="960" cy="740" rx="540" ry="150" fill="#ffcf9a" opacity="0.1" filter="url(#soft)"/>
    <ellipse cx="470" cy="800" rx="430" ry="180" fill="#ffb877" opacity="0.12" filter="url(#soft)"/>
    <path d="M640 780 q160 -14 320 6 q160 20 300 -4" stroke="#0c0805" stroke-width="2.4" opacity="0.35" fill="none"/>
    <path d="M700 900 q240 -22 520 2" stroke="#150d08" stroke-width="3" opacity="0.3" fill="none"/>
  </g>

  <!-- mug -->
  <g>
    <ellipse cx="614" cy="640" rx="46" ry="14" fill="#0d0a07" opacity="0.7"/>
    <rect x="572" y="540" width="86" height="100" rx="12" fill="#2a1d14"/>
    <ellipse cx="615" cy="540" rx="43" ry="14" fill="#100c09"/>
    <ellipse cx="615" cy="543" rx="34" ry="10" fill="#060403"/>
    <path d="M658 566 q34 12 0 42" stroke="#2a1d14" stroke-width="11" fill="none"/>
  </g>

  <!-- old radio -->
  <g>
    <rect x="1252" y="470" width="196" height="132" rx="10" fill="#241a12"/>
    <rect x="1266" y="484" width="168" height="60" rx="6" fill="#3a2a1e"/>
    <rect x="1276" y="494" width="70" height="40" rx="4" fill="#c8a86a" opacity="0.35"/>
    <circle cx="1380" cy="514" r="16" fill="#20160f" stroke="#54402c" stroke-width="3"/>
    <rect x="1266" y="556" width="168" height="34" fill="#120d09"/>
    <rect x="1300" y="440" width="4" height="34" fill="#3b2c20"/>
  </g>

  <!-- atmospheric light: warm pool on desk, cold spill from window, dust in the beam -->
  <ellipse cx="360" cy="760" rx="520" ry="230" fill="#ffb877" opacity="0.17" filter="url(#soft)"/>
  <ellipse cx="980" cy="720" rx="480" ry="150" fill="#ffcf9a" opacity="0.1" filter="url(#soft)"/>
  <ellipse cx="1560" cy="820" rx="420" ry="180" fill="#7f97a2" opacity="0.07" filter="url(#soft)"/>
  <path d="M60 300 L1920 260 L1920 560 L0 620 Z" fill="#000" opacity="0.22"/>
  <g>${dustMotes(rand, W, H, 300)}</g>
  <g opacity="0.5" filter="url(#soft2)">
    <circle cx="330" cy="760" r="7" fill="#ffd9a8" opacity="0.5"/>
    <circle cx="410" cy="700" r="4" fill="#ffd9a8" opacity="0.4"/>
    <circle cx="250" cy="820" r="5" fill="#ffd9a8" opacity="0.35"/>
    <circle cx="530" cy="640" r="6" fill="#ffd9a8" opacity="0.3"/>
  </g>

  <!-- grain + vignette -->
  <rect width="${W}" height="${H}" filter="url(#roomGrain)" opacity="0.2" style="mix-blend-mode:overlay"/>
  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
  <rect width="${W}" height="${H}" fill="#120b06" opacity="0.3"/>
</svg>`;
}

/* ------------------------------------------------------------------ *
 * ASSET 2 — missing_room_polaroid.webp  (880x1080, the photograph)
 * ------------------------------------------------------------------ */
function missingRoom() {
  const W = 1000;
  const H = 1000;
  const rand = rng(19981103);

  let boards = '';
  for (let i = 0; i < 16; i += 1) {
    const y = 610 + i * 26;
    boards += `<path d="M0 ${round(y)} L1000 ${round(y - 14)}" stroke="#2b1d12" stroke-width="2.2" opacity="${round(
      0.22 + rand() * 0.32,
    )}"/>`;
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 120 + i * 130;
    boards += `<path d="M${round(x)} 1000 L${round(x + 60)} 560" stroke="#1b120b" stroke-width="1.4" opacity="${round(
      0.12 + rand() * 0.2,
    )}"/>`;
  }

  let cracks = '';
  for (let i = 0; i < 8; i += 1) {
    let x = 40 + rand() * 900;
    let d = `M${round(x)} 30`;
    for (let k = 0; k < 5; k += 1) {
      x += rand() * 26 - 13;
      d += ` L${round(x)} ${round(110 + k * 80 + rand() * 36)}`;
    }
    cracks += `<path d="${d}" stroke="#0f0a06" stroke-width="${round(0.8 + rand())}" fill="none" opacity="${round(
      0.12 + rand() * 0.26,
    )}"/>`;
  }

  let motes = '';
  for (let i = 0; i < 30; i += 1) {
    motes += `<circle cx="${round(rand() * W)}" cy="${round(140 + rand() * 720)}" r="${round(
      0.7 + rand() * 2.4,
    )}" fill="#f7ead2" opacity="${round(0.04 + rand() * 0.24)}"/>`;
  }

  let wear = '';
  for (let i = 0; i < 34; i += 1) {
    const x = round(rand() * W);
    const y = round(rand() * H);
    wear += `<path d="M${x} ${y} l${round(rand() * 60 - 30)} ${round(rand() * 18 - 9)}" stroke="${
      rand() > 0.5 ? '#e9d9ba' : '#3a2a1a'
    }" stroke-width="${round(0.4 + rand() * 1.1)}" opacity="${round(rand() * 0.2)}" fill="none"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="pWall" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="#3d2f22"/><stop offset="0.5" stop-color="#2b2017"/><stop offset="1" stop-color="#191108"/>
    </linearGradient>
    <linearGradient id="pFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#42311f"/><stop offset="0.55" stop-color="#2a1d12"/><stop offset="1" stop-color="#0b0704"/>
    </linearGradient>
    <radialGradient id="doorLight" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fdf3da" stop-opacity="0.95"/>
      <stop offset="0.4" stop-color="#e6c89e" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#c8a374" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="winGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#d3d8cf" stop-opacity="0.42"/>
      <stop offset="1" stop-color="#9aa39a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pVig" cx="0.5" cy="0.46" r="0.72">
      <stop offset="0.38" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#080502" stop-opacity="0.92"/>
    </radialGradient>
    <linearGradient id="spill" x1="0" y1="0" x2="0.1" y2="1">
      <stop offset="0" stop-color="#f9ecd0" stop-opacity="0.45"/>
      <stop offset="0.6" stop-color="#f2ddb8" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#f2ddb8" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9c2" stop-opacity="0.1"/>
      <stop offset="1" stop-color="#ffe9c2" stop-opacity="0"/>
    </linearGradient>
    ${grainFilter('pGrain', 1.1, 3)}
    <filter id="pSoft"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="pSoft2"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="pSoft3"><feGaussianBlur stdDeviation="2"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#pWall)"/>
  ${cracks}

  <!-- floor -->
  <rect x="0" y="556" width="${W}" height="${H - 556}" fill="url(#pFloor)"/>
  ${boards}
  <rect x="0" y="546" width="${W}" height="24" fill="#120c07" opacity="0.75"/>

  <!-- dim window on the left wall -->
  <g transform="translate(84 118)">
    <rect x="0" y="0" width="196" height="268" fill="#0a0806"/>
    <rect x="9" y="9" width="178" height="250" fill="#828879" opacity="0.3"/>
    <rect x="9" y="9" width="84" height="250" fill="#b3b7a7" opacity="0.13"/>
    <rect x="94" y="0" width="9" height="268" fill="#0a0806"/>
    <rect x="0" y="130" width="196" height="8" fill="#0a0806"/>
    <rect x="0" y="0" width="196" height="268" fill="none" stroke="#090705" stroke-width="12"/>
    <ellipse cx="98" cy="134" rx="200" ry="200" fill="url(#winGlow)" filter="url(#pSoft)" opacity="0.55"/>
  </g>
  <polygon points="90,376 290,376 480,1000 10,1000" fill="url(#winGlow)" opacity="0.1" filter="url(#pSoft)"/>

  <!-- half-open door with a pale light behind it -->
  <g>
    <rect x="548" y="128" width="330" height="452" fill="#0d0906"/>
    <rect x="566" y="146" width="292" height="416" fill="#1f170f"/>
    <rect x="566" y="146" width="292" height="416" fill="url(#doorLight)" opacity="0.85"/>
    <polygon points="566,146 646,146 540,562 566,562" fill="#0b0705"/>
    <polygon points="646,146 858,146 858,562 540,562" fill="#f6e6c6" opacity="0.12"/>
    <ellipse cx="704" cy="372" rx="250" ry="300" fill="url(#doorLight)" filter="url(#pSoft)"/>
    <ellipse cx="700" cy="270" rx="58" ry="140" fill="#fff8e8" opacity="0.22" filter="url(#pSoft2)"/>
    <rect x="542" y="112" width="344" height="22" fill="#080604"/>
    <path d="M566 146 L560 562" stroke="#0a0705" stroke-width="7" opacity="0.8"/>
    <polygon points="548,562 858,562 1000,1000 300,1000" fill="url(#spill)" opacity="0.62" filter="url(#pSoft)"/>
    <ellipse cx="700" cy="640" rx="230" ry="120" fill="#ffeccb" opacity="0.16" filter="url(#pSoft)"/>
  </g>

  <!-- old wooden chair, back to the room -->
  <g>
    <ellipse cx="342" cy="712" rx="168" ry="26" fill="#050302" opacity="0.78" filter="url(#pSoft2)"/>
    <path d="M392 520 L412 522 L402 704 L384 704 Z" fill="#0b0705"/>
    <path d="M276 528 L294 528 L288 700 L270 700 Z" fill="#0a0604"/>
    <path d="M258 500 L432 490 L440 528 L262 540 Z" fill="#33230f"/>
    <path d="M258 500 L432 490 L434 502 L260 512 Z" fill="#8b6a40" opacity="0.55"/>
    <path d="M262 540 L440 528 L436 544 L264 556 Z" fill="#070503"/>
    <path d="M266 544 L286 542 L278 716 L256 716 Z" fill="#1e1409"/>
    <path d="M416 534 L436 532 L430 706 L410 706 Z" fill="#0d0905"/>
    <path d="M272 372 L426 360 L432 404 L276 416 Z" fill="#140d07"/>
    <path d="M280 384 L418 374 L418 394 L280 404 Z" fill="#6b5231" opacity="0.3"/>
    <path d="M278 412 L428 400 L426 428 L278 440 Z" fill="#0a0704"/>
    <path d="M424 360 L436 358 L440 440 L428 440 Z" fill="#8a6d45" opacity="0.35"/>
    <path d="M432 440 Q436 590 420 706" stroke="#8a6d45" stroke-width="2.6" fill="none" opacity="0.3"/>
    <path d="M268 440 L278 372 L286 372 L276 440 Z" fill="#090603"/>
  </g>

  <!-- cobweb and debris -->
  <g stroke="#d9cdb2" stroke-width="0.9" opacity="0.16" fill="none">
    <path d="M858 128 Q816 178 828 244 M858 128 Q790 156 764 208 M828 244 Q778 244 748 276"/>
    <path d="M852 168 Q806 190 786 236 M836 212 Q796 228 776 264"/>
  </g>
  <path d="M760 800 l74 -22 l22 40 l-66 26 z" fill="#241809" opacity="0.75"/>
  <path d="M130 862 l96 -14 l8 34 l-90 12 z" fill="#251a0e" opacity="0.6"/>
  <path d="M806 700 q44 34 6 70 q-34 -20 -6 -70 z" fill="#170f08" opacity="0.5"/>

  <rect width="${W}" height="${H}" fill="url(#haze)" opacity="0.5"/>
  ${motes}

  <!-- aged film -->
  <rect width="${W}" height="${H}" filter="url(#pGrain)" opacity="0.32" style="mix-blend-mode:overlay"/>
  <rect width="${W}" height="${H}" fill="url(#pVig)"/>
  <rect width="${W}" height="${H}" fill="#5b3f22" opacity="0.18"/>
  ${wear}
  ${scratches(rand, W, H, 24, '#eadcc0', 0.26)}
  ${scratches(rand, W, H, 12, '#0b0704', 0.42)}
  <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#f0e2c4" stroke-width="10" opacity="0.05"/>
</svg>`;
}

/* ------------------------------------------------------------------ *
 * ASSET 3 — photograph_back.webp  (880x1080, aged paper)
 * ------------------------------------------------------------------ */
function photographBack() {
  const W = 880;
  const H = 1080;
  const rand = rng(404404);

  let fibers = '';
  for (let i = 0; i < 220; i++) {
    const x = round(rand() * W);
    const y = round(rand() * H);
    const l = 4 + rand() * 26;
    fibers += `<path d="M${x} ${y} l${round(l)} ${round(rand() * 3 - 1.5)}" stroke="${
      rand() > 0.4 ? '#b5a284' : '#f2e7cf'
    }" stroke-width="${round(0.4 + rand() * 0.7)}" opacity="${round(0.12 + rand() * 0.32)}"/>`;
  }

  let stains = '';
  for (let i = 0; i < 34; i++) {
    const cx = round(rand() * W);
    const cy = round(rand() * H);
    const r = round(20 + rand() * 150);
    stains += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${round(r * (0.5 + rand() * 0.7))}" fill="${
      rand() > 0.5 ? '#8a6a42' : '#6b5436'
    }" opacity="${round(0.04 + rand() * 0.11)}" filter="url(#bSoft)"/>`;
  }
  // coffee ring + water damage at the edges
  stains += `<ellipse cx="620" cy="300" rx="120" ry="112" fill="none" stroke="#7a5b35" stroke-width="9" opacity="0.13" filter="url(#bSoft)"/>`;
  stains += `<path d="M0 880 Q120 812 260 900 T520 1010 L520 1080 L0 1080 Z" fill="#6b5334" opacity="0.16" filter="url(#bSoft)"/>`;
  stains += `<path d="M880 120 Q800 210 860 330 L880 330 Z" fill="#6b5334" opacity="0.2" filter="url(#bSoft)"/>`;

  let prints = '';
  for (let f = 0; f < 5; f++) {
    const cx = 120 + rand() * 620;
    const cy = 160 + rand() * 780;
    const rot = rand() * 60 - 30;
    prints += `<g transform="rotate(${round(rot)} ${round(cx)} ${round(cy)})" opacity="0.16">`;
    for (let i = 0; i < 5; i++) {
      prints += `<ellipse cx="${round(cx)}" cy="${round(cy)}" rx="${round(26 + i * 13)}" ry="${round(
        34 + i * 16,
      )}" fill="none" stroke="#6d5535" stroke-width="1.1" opacity="${round(0.5 - i * 0.07)}"/>`;
    }
    prints += `<path d="M${round(cx - 12)} ${round(cy - 40)} q10 -26 24 -8" stroke="#6d5535" stroke-width="1.4" fill="none" opacity="0.5"/>`;
    prints += `<path d="M${round(cx - 30)} ${round(cy - 20)} q4 -20 18 -6" stroke="#6d5535" stroke-width="1.2" fill="none" opacity="0.4"/>`;
    prints += `</g>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0" stop-color="#e3d5b8"/>
      <stop offset="0.38" stop-color="#cdbc9b"/>
      <stop offset="0.75" stop-color="#b5a17c"/>
      <stop offset="1" stop-color="#95805d"/>
    </linearGradient>
    <radialGradient id="paperVig" cx="0.48" cy="0.42" r="0.72">
      <stop offset="0.45" stop-color="#f7ecd4" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#6d5836" stop-opacity="0.4"/>
    </radialGradient>
    ${grainFilter('bGrain', 0.8, 3)}
    <filter id="bSoft"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  ${stains}
  ${fibers}
  ${prints}

  <!-- cream border (the polaroid frame seen from behind) -->
  <rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="#f3e8d0" stroke-width="26" opacity="0.35"/>
  <rect x="42" y="42" width="${W - 84}" height="${H - 84}" fill="none" stroke="#8f7954" stroke-width="2" opacity="0.35"/>

  <!-- creases -->
  <path d="M0 372 Q220 356 440 386 T880 366" stroke="#8a7050" stroke-width="1.6" fill="none" opacity="0.35"/>
  <path d="M0 370 Q220 354 440 384 T880 364" stroke="#fff3da" stroke-width="1.2" fill="none" opacity="0.3"/>
  <path d="M604 0 Q592 260 618 520 T604 1080" stroke="#7d6544" stroke-width="1.4" fill="none" opacity="0.22"/>

  <!-- ink ghosts: old faded marks the writing sits on -->
  <g opacity="0.16" stroke="#2f3a4a" stroke-width="3.2" fill="none" stroke-linecap="round">
    <path d="M120 300 q46 -18 92 2 q40 16 92 -6"/>
    <path d="M126 336 q58 12 104 -4 q34 -10 72 4"/>
    <path d="M120 430 q52 -14 96 6 q46 14 88 -8"/>
  </g>

  ${scratches(rand, W, H, 34, '#6f5936', 0.4)}
  ${scratches(rand, W, H, 16, '#fff6e3', 0.35)}

  <!-- torn corner + edge wear -->
  <path d="M0 0 L120 0 L96 26 L118 52 L74 66 L52 40 L26 58 L0 44 Z" fill="#b9a884" opacity="0.5"/>
  <path d="M0 0 L120 0 L96 26 L118 52 L74 66 L52 40 L26 58 L0 44 Z" fill="#100d09" opacity="0.35"/>
  <rect width="${W}" height="${H}" filter="url(#bGrain)" opacity="0.16" style="mix-blend-mode:multiply"/>
  <rect width="${W}" height="${H}" fill="url(#paperVig)"/>
</svg>`;
}

/* ------------------------------------------------------------------ *
 * ASSET 4 — crt_screen.webp  (1400x1040, monitor glass close-up)
 * ------------------------------------------------------------------ */
function crtScreen() {
  const W = 1400;
  const H = 1040;
  const rand = rng(771);

  let scan = '';
  for (let y = 0; y < H; y += 4) {
    scan += `<rect x="0" y="${y}" width="${W}" height="1.6" fill="#000" opacity="${round(0.1 + rand() * 0.16)}"/>`;
  }
  let grime = '';
  for (let i = 0; i < 160; i++) {
    grime += `<circle cx="${round(rand() * W)}" cy="${round(rand() * H)}" r="${round(
      0.6 + rand() * 2.4,
    )}" fill="#dff7d8" opacity="${round(0.03 + rand() * 0.14)}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="cBezel" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0" stop-color="#e7dcc2"/><stop offset="0.4" stop-color="#c0ae90"/>
      <stop offset="0.75" stop-color="#8b7c64"/><stop offset="1" stop-color="#4f4638"/>
    </linearGradient>
    <radialGradient id="cGlass" cx="0.5" cy="0.46" r="0.62">
      <stop offset="0" stop-color="#0d3d22"/>
      <stop offset="0.55" stop-color="#06240f"/>
      <stop offset="1" stop-color="#02100a"/>
    </radialGradient>
    <radialGradient id="cBloom" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#8dffb2" stop-opacity="0.5"/>
      <stop offset="0.6" stop-color="#3fbf72" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#0a3a1e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cReflect" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/>
      <stop offset="0.45" stop-color="#ffffff" stop-opacity="0.03"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    ${grainFilter('cGrain', 0.9, 3)}
    <filter id="cSoft"><feGaussianBlur stdDeviation="30"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#cBezel)"/>
  <rect x="0" y="0" width="${W}" height="${H}" filter="url(#cGrain)" opacity="0.22" style="mix-blend-mode:overlay"/>
  <rect x="58" y="46" width="${W - 116}" height="${H - 92}" rx="56" fill="#2a241c"/>
  <rect x="72" y="60" width="${W - 144}" height="${H - 120}" rx="50" fill="url(#cGlass)"/>
  <rect x="72" y="60" width="${W - 144}" height="${H - 120}" rx="50" fill="url(#cBloom)"/>
  <rect x="72" y="60" width="${W - 144}" height="${H - 120}" rx="50" fill="none" stroke="#0b3a1e" stroke-width="14" opacity="0.5"/>
  <g clip-path="url(#none)">${scan}</g>
  <rect x="72" y="60" width="${W - 144}" height="${H - 120}" rx="50" fill="url(#cReflect)"/>
  <ellipse cx="${W * 0.34}" cy="${H * 0.24}" rx="300" ry="150" fill="#ffffff" opacity="0.05" filter="url(#cSoft)"/>
  ${grime}
  <rect x="0" y="0" width="${W}" height="${H}" fill="#000" opacity="0.12"/>
</svg>`;
}

async function render(name, svg, width) {
  const file = path.join(OUT, name);
  await sharp(Buffer.from(svg), { density: 144 })
    .resize({ width })
    .webp({ quality: 86, effort: 6 })
    .toFile(file);
  const { size } = await sharp(file).metadata();
  console.log(`wrote ${name} (${(await import('node:fs')).statSync(file).size / 1024 | 0} kB, ${width}x${size})`);
}

await mkdir(OUT, { recursive: true });

await render('abandoned_room.webp', abandonedRoom(), 1920);
await render('missing_room_polaroid.webp', missingRoom(), 1000);
await render('photograph_back.webp', photographBack(), 880);
await render('crt_screen.webp', crtScreen(), 1400);

// social cover, cropped from the room plate
await sharp(path.join(OUT, 'abandoned_room.webp'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([
    {
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0806" stop-opacity="0.55"/><stop offset="0.55" stop-color="#0b0806" stop-opacity="0.1"/><stop offset="1" stop-color="#0b0806" stop-opacity="0.85"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`,
      ),
    },
  ])
  .webp({ quality: 82 })
  .toFile(path.join(OUT, 'og_cover.webp'));
console.log('wrote og_cover.webp');

// keep the raw SVG sources next to the assets for transparency / regeneration
const srcDir = path.resolve('scripts/svg');
await mkdir(srcDir, { recursive: true });
await writeFile(path.join(srcDir, 'abandoned_room.svg'), abandonedRoom());
await writeFile(path.join(srcDir, 'missing_room_polaroid.svg'), missingRoom());
await writeFile(path.join(srcDir, 'photograph_back.svg'), photographBack());
await writeFile(path.join(srcDir, 'crt_screen.svg'), crtScreen());
console.log('done');
