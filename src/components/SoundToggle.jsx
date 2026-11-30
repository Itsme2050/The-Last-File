import { useEffect, useState } from 'react';
import { subscribeAudio, toggleAudio, isAudioEnabled } from '../lib/soundEffects.js';

export default function SoundToggle() {
  const [on, setOn] = useState(isAudioEnabled);

  useEffect(() => {
    return subscribeAudio(setOn);
  }, []);

  return (
    <button
      type="button"
      className={`sound ${on ? 'sound--on' : 'sound--prompt'}`}
      onClick={toggleAudio}
      aria-pressed={on}
      aria-label={on ? 'Mute sound effects and room tone' : 'Enable audio: CRT power hum, typing clicks, anomaly chime & flip sound'}
      title={on ? 'Audio active (CRT boot, typing clicks, anomaly chime, polaroid snap)' : 'Click to enable immersive CRT audio & atmospheric sounds'}
    >
      {on ? (
        <span className="sound__equalizer" aria-hidden="true">
          <span className="sound__bar sound__bar--1" />
          <span className="sound__bar sound__bar--2" />
          <span className="sound__bar sound__bar--3" />
        </span>
      ) : (
        <span className="sound__dot sound__dot--pulse" aria-hidden="true" />
      )}
      <span className="sound__label">{on ? 'AUDIO ON' : 'ENABLE SOUND 🔊'}</span>
    </button>
  );
}
