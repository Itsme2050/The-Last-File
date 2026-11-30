import { forwardRef } from 'react';

const PhotoScene = forwardRef(function PhotoScene({ revealed, flipped, onFlip }, ref) {
  return (
    <section
      className={`photo${revealed ? ' photo--revealed' : ''}`}
      id="photograph"
      ref={ref}
      aria-labelledby="photo-heading"
    >
      <div className="photo__inner">
        <div className="photo__figure">
          <div className="polaroid-stage">
          <button
            type="button"
            className={`polaroid${flipped ? ' polaroid--flipped' : ''}`}
            onClick={onFlip}
            aria-expanded={flipped}
            aria-label={
              flipped
                ? 'Turn the photograph back over to look at the empty room again'
                : 'Turn over the recovered photograph to read what is written on the back'
            }
          >
            <span className="polaroid__face polaroid__face--front" aria-hidden={flipped}>
              <span className="polaroid__window">
                <img
                  className="polaroid__image"
                  src="/assets/missing_room_polaroid.webp"
                  alt="A faded brown photograph of an empty abandoned room: a wooden chair with its back to us, a half-open door letting a pale light through, and a dim window on the left."
                  width="880"
                  height="1080"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="polaroid__caption">This place... again?</span>
            </span>

            <span className="polaroid__face polaroid__face--back" aria-hidden={!flipped}>
              <img
                className="polaroid__paper"
                src="/assets/photograph_back.webp"
                alt=""
                width="880"
                height="1080"
                loading="lazy"
                decoding="async"
              />
              <span className="polaroid__writing">
                <span className="handwriting__line">DON&rsquo;T LOOK FOR ME.</span>
                <span className="handwriting__line">FIND YOUR WAY HOME.</span>
                <span className="handwriting__line">Some places are better left forgotten.</span>
              </span>
            </span>
          </button>
          </div>
        </div>

        <div className="photo__copy">
          <p className="photo__eyebrow mono">RECOVERED FILE · 404.JPG</p>
          <h2 className="photo__headline" id="photo-heading">
            THIS PHOTOGRAPH WAS TAKEN THE DAY THE PAGE DISAPPEARED.
          </h2>
          <p className="photo__sub">Nobody remembers who took it.</p>
          <p className="photo__signature mono">EXPOSURE UNKNOWN · 11 YEARS AGO</p>

          {flipped ? (
            <p className="photo__after">
              [ THE FILE HAS BEEN READ ]
              <em>The handwriting is yours.</em>
            </p>
          ) : (
            <button type="button" className="photo__prompt" onClick={onFlip}>
              <span className="photo__prompt-bar" aria-hidden="true" />
              [ CLICK THE PHOTOGRAPH TO DISCOVER MORE ]
            </button>
          )}
        </div>
      </div>
    </section>
  );
});

export default PhotoScene;
