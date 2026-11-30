import { useCallback, useEffect, useRef, useState } from 'react';
import CrtMonitor from '../components/CrtMonitor.jsx';
import Dust from '../components/Dust.jsx';
import EscapeLink from '../components/EscapeLink.jsx';
import FinalEntry from '../components/FinalEntry.jsx';
import PhotoScene from '../components/PhotoScene.jsx';
import SoundToggle from '../components/SoundToggle.jsx';
import useReducedMotion from '../lib/useReducedMotion.js';
import { playPolaroidFlip, playGlitch, playUiClick } from '../lib/soundEffects.js';

/* How long the archive waits before revealing itself if nobody touches the photo. */
const AUTOMATIC_FINAL_DELAY = 15000;

export default function NotFound({ pathname }) {
  const reduced = useReducedMotion();
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState('dark'); // dark -> boot -> typing -> recovered
  const [typing, setTyping] = useState(false);
  const [typingDone, setTypingDone] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [finalShown, setFinalShown] = useState(false);

  const photoRef = useRef(null);
  const finalRef = useRef(null);

  useEffect(() => {
    document.title = `404 — The Last File · ${pathname}`;
  }, [pathname]);

  /* ---------- the automatic film: lights, power, transmission ---------- */
  useEffect(() => {
    if (reduced) {
      // the same story, without the waiting: text appears at once and the
      // page still advances by itself
      setPhase('boot');
      setTyping(true);
      return undefined;
    }

    const timers = [
      setTimeout(() => setPhase('boot'), 650),
      setTimeout(() => {
        setPhase('typing');
        setTyping(true);
      }, 3000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [run, reduced]);

  const handleTypingDone = useCallback(() => setTypingDone(true), []);

  /* the screen settles on FILE RECOVERED, then the photograph is revealed */
  useEffect(() => {
    if (!typingDone) return undefined;
    const timer = setTimeout(() => setPhase('recovered'), reduced ? 2600 : 1800);
    return () => clearTimeout(timer);
  }, [typingDone, reduced]);

  /* gentle drift down to the photograph */
  useEffect(() => {
    if (phase !== 'recovered') return undefined;
    const timer = setTimeout(() => {
      photoRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, reduced]);

  /* the final entry always arrives, even for a visitor who never clicks */
  useEffect(() => {
    if (phase !== 'recovered') return undefined;
    if (flipped) {
      const timer = setTimeout(() => setFinalShown(true), reduced ? 0 : 1200);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setFinalShown(true), reduced ? 6000 : AUTOMATIC_FINAL_DELAY);
    return () => clearTimeout(timer);
  }, [phase, flipped, reduced]);

  /* after a flip, give the handwriting time to land before moving on */
  useEffect(() => {
    if (!flipped) return undefined;
    const timer = setTimeout(
      () => finalRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }),
      6200,
    );
    return () => clearTimeout(timer);
  }, [flipped, reduced]);

  /* otherwise, nudge to the ending once it appears */
  useEffect(() => {
    if (!finalShown || flipped) return undefined;
    const timer = setTimeout(
      () => finalRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }),
      1100,
    );
    return () => clearTimeout(timer);
  }, [finalShown, flipped, reduced]);

  const replay = useCallback(() => {
    playGlitch();
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    setRun((value) => value + 1);
    setPhase('dark');
    setTyping(false);
    setTypingDone(false);
    setFlipped(false);
    setFinalShown(false);
  }, [reduced]);

  const toggleFlip = useCallback(() => {
    setFlipped((value) => {
      const next = !value;
      playPolaroidFlip(next);
      return next;
    });
  }, []);

  const announcement = finalShown
    ? 'Final archive entry. Everyone who entered this room left something behind. You found the last file. Now leave before it remembers you. You are the last file.'
    : flipped
      ? 'The photograph is turned over. Handwritten on the back: Don’t look for me. Find your way home. Some places are better left forgotten.'
      : phase === 'recovered'
        ? 'File recovered. A photograph is lying on the desk.'
        : '';

  return (
    <main className="experience">
      <EscapeLink />
      <SoundToggle />

      <section className="room" aria-label="An abandoned room with a computer that is still switched on">
        <img
          className="room__photo"
          src="/assets/abandoned_room.webp"
          alt=""
          width="1920"
          height="1080"
          fetchpriority="high"
          decoding="async"
        />
        <div className="room__lamp" aria-hidden="true" />
        <div className="room__cold" aria-hidden="true" />
        <div className="room__shade" aria-hidden="true" />
        <div className="room__foot" aria-hidden="true" />
        <Dust count={34} />

        <div className="room__inner">
          <div className="intro">
            <p className="intro__404">404</p>
            <h1 className="intro__title">Page Not Found</h1>
            <div className="intro__rule" aria-hidden="true" />
            <p className="intro__lede">
              The page you&rsquo;re looking for never existed&hellip; or maybe it never wanted to be found.
            </p>
            <div className="intro__path">
              <span className="mono">ARCHIVED LOCATION</span>
              <code title={pathname}>{pathname}</code>
            </div>
            <div className="intro__actions">
              <a className="btn btn--ghost" href="/" onClick={playUiClick}>
                <span aria-hidden="true">←</span> Return home
              </a>
            </div>
          </div>

          <CrtMonitor
            key={run}
            power={phase !== 'dark'}
            phase={phase}
            typing={typing}
            pathname={pathname}
            onTypingDone={handleTypingDone}
            reduced={reduced}
          />
        </div>
      </section>

      <PhotoScene
        ref={photoRef}
        revealed={phase === 'recovered'}
        flipped={flipped}
        onFlip={toggleFlip}
      />

      <FinalEntry ref={finalRef} shown={finalShown} pathname={pathname} onReplay={replay} />

      <p className="visually-hidden" role="status" aria-live="polite">
        {announcement}
      </p>
    </main>
  );
}
