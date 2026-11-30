export default function EscapeLink() {
  return (
    <a className="escape" href="/" aria-label="Leave the room and return to the homepage">
      <span className="escape__arrow" aria-hidden="true">
        ←
      </span>
      HOME
    </a>
  );
}
