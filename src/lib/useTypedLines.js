import { useEffect, useState } from 'react';
import { playKeyClick, playAlertChime } from './soundEffects.js';

/**
 * Types an array of steps one character at a time, in order.
 * Each step: { text, charDelay?, delay?, gap?, className?, tone? }
 * `steps` must be a stable reference (module constant) to avoid restarts.
 */
export default function useTypedLines(steps, { enabled, reduced }) {
  const [state, setState] = useState({ items: [], done: false });

  useEffect(() => {
    if (!enabled) {
      setState({ items: [], done: false });
      return undefined;
    }

    if (reduced) {
      setState({ items: steps.map((step) => ({ ...step, shown: step.text })), done: true });
      return undefined;
    }

    let cancelled = false;
    const timers = [];
    const wait = (ms) =>
      new Promise((resolve) => {
        const timer = setTimeout(resolve, ms);
        timers.push(timer);
      });

    setState({ items: steps.map((step) => ({ ...step, shown: '' })), done: false });

    (async () => {
      for (let index = 0; index < steps.length; index += 1) {
        const step = steps[index];
        if (step.delay) await wait(step.delay);
        if (step.tone === 'alert') {
          playAlertChime();
        }
        const charDelay = step.charDelay ?? 26;
        for (let char = 1; char <= step.text.length; char += 1) {
          if (cancelled) return;
          if (charDelay) await wait(charDelay);
          if (cancelled) return;
          playKeyClick(step.tone);
          setState((prev) => {
            const items = prev.items.slice();
            items[index] = { ...items[index], shown: step.text.slice(0, char) };
            return { ...prev, items };
          });
        }
        if (cancelled) return;
        if (step.gap) await wait(step.gap);
      }
      if (!cancelled) setState((prev) => ({ ...prev, done: true }));
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [enabled, reduced, steps]);

  return state;
}
