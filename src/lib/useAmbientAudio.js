import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Optional room tone. Audio is NEVER started automatically: it only exists after
 * the visitor presses the sound control, which is also the gesture browsers
 * require before an AudioContext may run.
 */
export default function useAmbientAudio() {
  const [on, setOn] = useState(false);
  const graph = useRef(null);

  const build = useCallback(() => {
    if (graph.current) return graph.current;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;

    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // two detuned low sine tones = slow electric hum
    const hum = ctx.createGain();
    hum.gain.value = 0.5;
    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.value = 320;
    hum.connect(lowFilter).connect(master);

    const oscA = ctx.createOscillator();
    oscA.type = 'sine';
    oscA.frequency.value = 54.5;
    const oscB = ctx.createOscillator();
    oscB.type = 'sine';
    oscB.frequency.value = 55.9;
    const gA = ctx.createGain();
    gA.gain.value = 0.35;
    const gB = ctx.createGain();
    gB.gain.value = 0.22;
    oscA.connect(gA).connect(hum);
    oscB.connect(gB).connect(hum);

    // filtered noise = dust and distant air
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 2.4;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 420;
    noiseFilter.Q.value = 0.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.5;
    noise.connect(noiseFilter).connect(noiseGain).connect(master);

    // very slow swell so the room breathes
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(master.gain);

    oscA.start();
    oscB.start();
    noise.start();
    lfo.start();

    graph.current = { ctx, master };
    return graph.current;
  }, []);

  const toggle = useCallback(() => {
    const node = build();
    if (!node) return;
    const { ctx, master } = node;
    const next = !on;
    setOn(next);
    if (next) {
      ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.055, ctx.currentTime, 1.1);
    } else {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
    }
  }, [build, on]);

  useEffect(() => {
    return () => {
      if (graph.current) graph.current.ctx.close();
      graph.current = null;
    };
  }, []);

  return { on, toggle };
}
