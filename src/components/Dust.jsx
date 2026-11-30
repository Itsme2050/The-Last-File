import { useMemo } from 'react';

/* deterministic distribution so the room is identical on every visit */
function hash(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export default function Dust({ count = 30 }) {
  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = hash(i + 1);
        const b = hash(i + 7.3);
        const c = hash(i + 19.7);
        return {
          left: `${(a * 100).toFixed(2)}%`,
          size: `${(1 + b * 2.6).toFixed(2)}px`,
          duration: `${(16 + c * 26).toFixed(1)}s`,
          delay: `${(-a * 30).toFixed(1)}s`,
          drift: `${(b * 40 - 20).toFixed(0)}px`,
          opacity: (0.18 + c * 0.4).toFixed(2),
        };
      }),
    [count],
  );

  return (
    <div className="dust" aria-hidden="true">
      {motes.map((mote, index) => (
        <span
          key={index}
          className="dust__mote"
          style={{
            left: mote.left,
            width: mote.size,
            height: mote.size,
            animationDuration: mote.duration,
            animationDelay: mote.delay,
            opacity: 0,
            '--drift': mote.drift,
            '--peak': mote.opacity,
          }}
        />
      ))}
    </div>
  );
}
