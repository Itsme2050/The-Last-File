import useAmbientAudio from '../lib/useAmbientAudio.js';

export default function SoundToggle() {
  const { on, toggle } = useAmbientAudio();

  return (
    <button
      type="button"
      className="sound"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Mute the optional room tone' : 'Enable the optional room tone (off by default)'}
      title="Room tone is optional. The story works silently."
    >
      <span className="sound__dot" aria-hidden="true" />
      {on ? 'Sound on' : 'Sound off'}
    </button>
  );
}
