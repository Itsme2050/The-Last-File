/**
 * THE LAST FILE — Interactive Web Audio Synthesizer Engine.
 *
 * Fully synthesized in real-time via Web Audio API:
 * - Vintage CRT power-on degauss thump & coil whine
 * - Teletype / terminal typing clicks
 * - "One file recovered" sci-fi anomaly alert chime
 * - Polaroid camera shutter snap & ambient reverse-swell
 * - Glitch & static electromagnetic bursts
 * - Deep analog room drone with tape warmth
 *
 * Zero external audio files required. Instant, reliable, offline-ready.
 */

let ctx = null;
let masterGain = null;
let compressor = null;
let ambientGain = null;
let ambientNodes = null;
let isAudioActive = true;
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => fn(isAudioActive));
}

export function subscribeAudio(fn) {
  listeners.add(fn);
  fn(isAudioActive);
  return () => listeners.delete(fn);
}

export function isAudioEnabled() {
  return isAudioActive;
}

function getAudioContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  ctx = new AudioCtx();

  // Dynamics compressor to prevent any clipping and add tape saturation warmth
  compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 8;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.003;
  compressor.release.value = 0.25;

  masterGain = ctx.createGain();
  masterGain.gain.value = 0.85;

  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  if (isAudioActive) {
    startAmbient(ctx);
    ambientGain.gain.setValueAtTime(0.5, ctx.currentTime);
  }

  return ctx;
}

// Automatically unlock and resume audio on first user gesture (satisfies browser autoplay policies)
function unlockAudioOnInteraction() {
  const c = getAudioContext();
  if (!c) return;
  if (c.state === 'suspended') {
    c.resume().then(() => {
      if (isAudioActive && ambientGain) {
        ambientGain.gain.setTargetAtTime(0.5, c.currentTime, 0.4);
      }
    });
  } else if (isAudioActive && ambientGain) {
    ambientGain.gain.setTargetAtTime(0.5, c.currentTime, 0.4);
  }
}

if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown', 'touchstart', 'click', 'scroll'].forEach((event) => {
    window.addEventListener(event, unlockAudioOnInteraction, { once: false, passive: true });
  });

  // Attempt initial context creation & resume if allowed by environment
  window.addEventListener('DOMContentLoaded', () => {
    try {
      unlockAudioOnInteraction();
    } catch {
      /* blocked until gesture */
    }
  });
}

/**
 * Starts continuous ambient room tone (low hum + filtered dust air).
 */
function startAmbient(context) {
  if (ambientNodes) return;

  ambientGain = context.createGain();
  ambientGain.gain.value = 0;
  ambientGain.connect(compressor);

  // 1. Two detuned sub-bass sine oscillators (54.5Hz & 55.8Hz) for slow acoustic beating
  const humLow = context.createBiquadFilter();
  humLow.type = 'lowpass';
  humLow.frequency.value = 260;

  const osc1 = context.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.value = 54.5;

  const osc2 = context.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = 55.8;

  const g1 = context.createGain();
  g1.gain.value = 0.35;
  const g2 = context.createGain();
  g2.gain.value = 0.25;

  osc1.connect(g1).connect(humLow);
  osc2.connect(g2).connect(humLow);

  // 2. Air / tape flutter noise
  const bufferLen = context.sampleRate * 3;
  const noiseBuffer = context.createBuffer(1, bufferLen, context.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < bufferLen; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99 * b0 + white * 0.05;
    b1 = 0.95 * b1 + white * 0.02;
    b2 = 0.90 * b2 + white * 0.01;
    data[i] = (b0 + b1 + b2) * 0.6;
  }
  const noiseSource = context.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const noiseFilter = context.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 380;
  noiseFilter.Q.value = 0.8;

  const noiseGain = context.createGain();
  noiseGain.gain.value = 0.18;

  noiseSource.connect(noiseFilter).connect(noiseGain);

  humLow.connect(ambientGain);
  noiseGain.connect(ambientGain);

  osc1.start();
  osc2.start();
  noiseSource.start();

  ambientNodes = { osc1, osc2, noiseSource, ambientGain };
}

export function toggleAudio() {
  const c = getAudioContext();
  if (!c) return false;

  if (c.state === 'suspended') {
    c.resume();
  }

  isAudioActive = !isAudioActive;
  startAmbient(c);

  const t = c.currentTime;
  if (isAudioActive) {
    ambientGain.gain.cancelScheduledValues(t);
    ambientGain.gain.setTargetAtTime(0.5, t, 0.8);
    playCrtBoot();
  } else {
    ambientGain.gain.cancelScheduledValues(t);
    ambientGain.gain.setTargetAtTime(0, t, 0.3);
  }

  notify();
  return isAudioActive;
}

export function enableAudioIfAllowed() {
  if (isAudioActive) return;
  const c = getAudioContext();
  if (!c || c.state === 'suspended') return;
  isAudioActive = true;
  startAmbient(c);
  ambientGain.gain.setTargetAtTime(0.5, c.currentTime, 0.8);
  notify();
}

/**
 * CRT Turn-on effect: Degauss coil punch + high voltage coil whine + switch relay click.
 */
export function playCrtBoot() {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const t = c.currentTime;

  // 1. Mechanical switch click
  const clickOsc = c.createOscillator();
  const clickGain = c.createGain();
  clickOsc.type = 'square';
  clickOsc.frequency.setValueAtTime(1400, t);
  clickOsc.frequency.exponentialRampToValueAtTime(120, t + 0.015);
  clickGain.gain.setValueAtTime(0.35, t);
  clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
  clickOsc.connect(clickGain).connect(compressor);
  clickOsc.start(t);
  clickOsc.stop(t + 0.02);

  // 2. Heavy Degauss Coil thump (60Hz resonant sub boom that slowly decays)
  const degauss = c.createOscillator();
  const degaussGain = c.createGain();
  const degaussFilter = c.createBiquadFilter();
  degauss.type = 'sawtooth';
  degauss.frequency.setValueAtTime(75, t + 0.01);
  degauss.frequency.exponentialRampToValueAtTime(38, t + 0.7);

  degaussFilter.type = 'lowpass';
  degaussFilter.frequency.setValueAtTime(320, t + 0.01);
  degaussFilter.frequency.exponentialRampToValueAtTime(80, t + 0.6);

  degaussGain.gain.setValueAtTime(0.001, t);
  degaussGain.gain.linearRampToValueAtTime(0.65, t + 0.03);
  degaussGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

  degauss.connect(degaussFilter).connect(degaussGain).connect(compressor);
  degauss.start(t + 0.01);
  degauss.stop(t + 0.9);

  // 3. Cathode tube power sweep (rising high whistle)
  const whine = c.createOscillator();
  const whineGain = c.createGain();
  whine.type = 'sine';
  whine.frequency.setValueAtTime(180, t + 0.02);
  whine.frequency.exponentialRampToValueAtTime(4200, t + 0.35);
  whine.frequency.exponentialRampToValueAtTime(2800, t + 0.7);

  whineGain.gain.setValueAtTime(0.001, t + 0.02);
  whineGain.gain.linearRampToValueAtTime(0.12, t + 0.25);
  whineGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);

  whine.connect(whineGain).connect(compressor);
  whine.start(t + 0.02);
  whine.stop(t + 0.8);
}

/**
 * Terminal teletype click sound per character/key stroke.
 */
let lastKeyTime = 0;
export function playKeyClick(tone = 'normal') {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const now = performance.now();
  if (now - lastKeyTime < 24) return; // limit rapid fire clicks
  lastKeyTime = now;

  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();

  const isAlert = tone === 'alert';
  const isQuote = tone === 'quote';

  osc.type = isAlert ? 'sawtooth' : isQuote ? 'triangle' : 'square';

  const baseFreq = isAlert ? 920 : isQuote ? 640 : 1600 + (Math.random() * 400 - 200);
  osc.frequency.setValueAtTime(baseFreq, t);
  osc.frequency.exponentialRampToValueAtTime(240, t + 0.016);

  filter.type = 'bandpass';
  filter.frequency.value = isAlert ? 1800 : 2800;
  filter.Q.value = 1.2;

  gain.gain.setValueAtTime(isAlert ? 0.22 : 0.09, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.016);

  osc.connect(filter).connect(gain).connect(compressor);
  osc.start(t);
  osc.stop(t + 0.02);
}

/**
 * "One file recovered" Sci-Fi Anomaly Alert Chime.
 * Plays an ominous harmonic chime with deep cinematic sub-pulse.
 */
export function playAlertChime() {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const t = c.currentTime;

  // Harmonized dual chime chords (D5 & A5 -> D6)
  const freqs = [587.33, 880, 1174.66];
  freqs.forEach((freq, idx) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.98, t + 1.2);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.18 / (idx + 1), t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

    osc.connect(gain).connect(compressor);
    osc.start(t);
    osc.stop(t + 1.5);
  });

  // Low sub-bass impact
  const sub = c.createOscillator();
  const subGain = c.createGain();
  sub.type = 'triangle';
  sub.frequency.setValueAtTime(85, t);
  sub.frequency.exponentialRampToValueAtTime(32, t + 0.8);

  subGain.gain.setValueAtTime(0.35, t);
  subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);

  sub.connect(subGain).connect(compressor);
  sub.start(t);
  sub.stop(t + 0.9);
}

/**
 * Polaroid Flip effect: Mechanical camera shutter snap + swoosh + eerie memory swell.
 */
export function playPolaroidFlip(expanded) {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const t = c.currentTime;

  // 1. Shutter snap (short filtered burst)
  const snap = c.createOscillator();
  const snapGain = c.createGain();
  snap.type = 'sawtooth';
  snap.frequency.setValueAtTime(2200, t);
  snap.frequency.exponentialRampToValueAtTime(150, t + 0.035);

  snapGain.gain.setValueAtTime(0.4, t);
  snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

  snap.connect(snapGain).connect(compressor);
  snap.start(t);
  snap.stop(t + 0.05);

  // 2. Paper swoosh (frequency swept bandpass noise)
  const swooshLen = c.sampleRate * 0.45;
  const swooshBuf = c.createBuffer(1, swooshLen, c.sampleRate);
  const data = swooshBuf.getChannelData(0);
  for (let i = 0; i < swooshLen; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / swooshLen);
  }
  const swooshSrc = c.createBufferSource();
  swooshSrc.buffer = swooshBuf;

  const swooshFilter = c.createBiquadFilter();
  swooshFilter.type = 'bandpass';
  swooshFilter.frequency.setValueAtTime(expanded ? 450 : 950, t);
  swooshFilter.frequency.exponentialRampToValueAtTime(expanded ? 1400 : 380, t + 0.35);

  const swooshGain = c.createGain();
  swooshGain.gain.setValueAtTime(0.28, t);
  swooshGain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

  swooshSrc.connect(swooshFilter).connect(swooshGain).connect(compressor);
  swooshSrc.start(t);

  // 3. Eerie cinematic chord pad (Memory revealed)
  if (expanded) {
    const chord = [277.18, 329.63, 415.3, 493.88]; // C# minor 9th shimmer
    chord.forEach((note) => {
      const pad = c.createOscillator();
      const padGain = c.createGain();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(note, t + 0.08);

      padGain.gain.setValueAtTime(0.0001, t + 0.08);
      padGain.gain.linearRampToValueAtTime(0.09, t + 0.45);
      padGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

      pad.connect(padGain).connect(compressor);
      pad.start(t + 0.08);
      pad.stop(t + 2.3);
    });
  }
}

/**
 * Short static glitch burst when hovering anomalies or reloading memory.
 */
export function playGlitch() {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const t = c.currentTime;

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sawtooth';

  // Rapid frequency jumps like electromagnetic interference
  osc.frequency.setValueAtTime(320, t);
  osc.frequency.setValueAtTime(1420, t + 0.02);
  osc.frequency.setValueAtTime(180, t + 0.04);
  osc.frequency.setValueAtTime(880, t + 0.06);

  gain.gain.setValueAtTime(0.18, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

  osc.connect(gain).connect(compressor);
  osc.start(t);
  osc.stop(t + 0.09);
}

/**
 * Subtle tactile UI click.
 */
export function playUiClick() {
  const c = getAudioContext();
  if (!c || !isAudioActive) return;
  const t = c.currentTime;

  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(800, t);
  osc.frequency.exponentialRampToValueAtTime(120, t + 0.012);

  gain.gain.setValueAtTime(0.15, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.012);

  osc.connect(gain).connect(compressor);
  osc.start(t);
  osc.stop(t + 0.015);
}
