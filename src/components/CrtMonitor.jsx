import { useEffect, useRef } from 'react';
import useTypedLines from '../lib/useTypedLines.js';
import { playCrtBoot, playGlitch } from '../lib/soundEffects.js';

/* The transmission, verbatim. */
const TRANSMISSION = [
  { text: 'Searching archived files...', charDelay: 24, gap: 260 },
  { text: 'Archive location not found.', charDelay: 22, gap: 320 },
  { text: 'Searching deleted memories...', charDelay: 24, gap: 320 },
  { text: 'One file recovered.', charDelay: 26, gap: 460, tone: 'alert' },
  { text: 'Opening last memory...', charDelay: 24, gap: 620 },
  { text: '', charDelay: 0, gap: 200 },
  {
    text: 'I thought nobody would find this place again.',
    charDelay: 33,
    gap: 0,
    tone: 'quote',
  },
];

export default function CrtMonitor({ power, phase, typing, pathname, onTypingDone, reduced }) {
  const contentRef = useRef(null);
  const prevPowerRef = useRef(false);
  const { items, done } = useTypedLines(TRANSMISSION, { enabled: typing, reduced });

  useEffect(() => {
    if (power && !prevPowerRef.current) {
      playCrtBoot();
    }
    prevPowerRef.current = power;
  }, [power]);

  useEffect(() => {
    if (done) onTypingDone?.();
  }, [done, onTypingDone]);

  useEffect(() => {
    const el = contentRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items, phase]);

  const recovered = phase === 'recovered';

  return (
    <div className="crt-wrap">
      <div className="crt__shadow" aria-hidden="true" />
      <div className="crt" data-power={power ? 'on' : 'off'}>
        <div className="crt__glow" aria-hidden="true" />

        <div className="crt__case">
          <div className="crt__screen" onClick={playGlitch} title="Touch screen">
            <div className="crt__glass">
              <div className="crt__content" ref={contentRef}>
                {!recovered && (
                  <>
                    <div className="crt__boot">
                      <div className="crt__line crt__line--head">&gt; SYSTEM BOOT — UNKNOWN TERMINAL</div>
                      <div className="crt__line crt__line--welcome">WELCOME BACK.</div>
                      <div className="crt__line">Last session: 11 years ago.</div>
                      <div className="crt__line">User: UNKNOWN</div>
                      <div className="crt__line">Last file accessed: /404.jpg</div>
                      <div className="crt__line">Status: NOT DELETED.</div>
                      <div className="crt__gap" />
                      <div className="crt__line crt__line--dim">ARCHIVED LOCATION:</div>
                      <div className="crt__line crt__path">{pathname}</div>
                      <div className="crt__line crt__line--dim">FILE STATUS:</div>
                      <div className="crt__line crt__line--alert">UNRECOVERED</div>
                    </div>

                    {items.map(
                      (item, index) =>
                        item.shown !== '' && (
                          <div
                            key={index}
                            className={[
                              'crt__line',
                              item.tone === 'alert' ? 'crt__line--alert' : '',
                              item.tone === 'quote' ? 'crt__line--quote' : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {item.shown}
                          </div>
                        ),
                    )}

                    {phase !== 'dark' && (
                      <div className="crt__line" aria-hidden="true">
                        <span className="crt__cursor" />
                      </div>
                    )}
                  </>
                )}

                {recovered && (
                  <>
                    <div className="crt__line crt__line--head">&gt; ARCHIVE</div>
                    <div className="crt__gap" />
                    <div className="crt__line">
                      <span className="crt__banner">FILE RECOVERED</span>
                    </div>
                    <div className="crt__gap" />
                    <div className="crt__line crt__line--welcome">404.jpg</div>
                    <div className="crt__line crt__line--dim">1 FILE · LAST MEMORY</div>
                    <div className="crt__gap" />
                    <div className="crt__line crt__line--dim">ARCHIVED LOCATION:</div>
                    <div className="crt__line crt__path">{pathname}</div>
                    <div className="crt__gap" />
                    <div className="crt__line">OPENED.</div>
                    <div className="crt__line crt__line--dim">The photograph is on the desk.</div>
                    <div className="crt__gap" />
                    <div className="crt__line" aria-hidden="true">
                      <span className="crt__cursor" />
                    </div>
                  </>
                )}
              </div>

              <div className="crt__scan" aria-hidden="true" />
              <div className="crt__reflection" aria-hidden="true" />
              <div className="crt__flash" aria-hidden="true" />
            </div>
          </div>

          <div className="crt__chin" aria-hidden="true">
            <span className="crt__brand">UNKNOWN SYSTEMS</span>
            <span className="crt__knobs">
              <i className="crt__knob" />
              <i className="crt__knob" />
            </span>
            <span className="crt__led" />
          </div>

          <div className="crt__postit" aria-hidden="true">
            <span>You were</span>
            <span>here.</span>
            <em>☺</em>
          </div>
        </div>

        <div className="crt__stand" aria-hidden="true" />
        <div className="crt__base" aria-hidden="true" />
      </div>

      <div className="keyboard" aria-hidden="true" />

      <p className="visually-hidden">
        404. An old computer is still switched on in an abandoned room. Its screen reads: SYSTEM BOOT —
        UNKNOWN TERMINAL. WELCOME BACK. Last session: 11 years ago. User: UNKNOWN. Last file accessed:
        /404.jpg. Status: NOT DELETED. Archived location: {pathname}. File status: UNRECOVERED. It
        searches the archive, then deleted memories, and recovers a single file. The computer says: “I
        thought nobody would find this place again.”
      </p>
    </div>
  );
}
