import { playUiClick } from '../lib/soundEffects.js';

export default function EscapeLink() {
  return (
    <a className="escape" href="/" onClick={playUiClick} aria-label="Leave the room and return to the homepage">
      <span className="escape__arrow" aria-hidden="true">
        ←
      </span>
      HOME
    </a>
  );
}
