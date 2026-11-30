import { useEffect, useState } from 'react';
import { subscribeAudio, toggleAudio, isAudioEnabled } from '../lib/soundEffects.js';

export default function SoundToggle() {
  const [on, setOn] = useState(() => isAudioEnabled());

  useEffect(() => {
    return subscribeAudio(setOn);
  }, []);

  return (
    <button
      type="button"
      className={`sound ${on ? 'sound--on' : 'sound--muted'}`}
      onClick={toggleAudio}
      aria-pressed={on}
      aria-label={on ? 'Mute sound effects and room tone (sound is on by default)' : 'Unmute sound effects and room tone'}
      title={on ? 'Audio is ON by default. Click to mute.' : 'Sound is muted. Click to turn audio back on.'}
    >
      {on ? (
        <span className="sound__equalizer" aria-hidden="true">
          <span className="sound__bar sound__bar--1" />
          <span className="sound__bar sound__bar--2" />
          <span className="sound__bar sound__bar--3" />
        </span>
      ) : (
        <span className="sound__dot" aria-hidden="true" />
      )}
      <span className="sound__label">{on ? 'AUDIO ON' : 'MUTED 🔇'}</span>
    </button>
  );
}
