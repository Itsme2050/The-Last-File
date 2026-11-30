import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    document.title = 'The Last File — an archive that should not exist';
  }, []);

  return (
    <main className="home">
      <img
        className="home__photo"
        src="/assets/abandoned_room.webp"
        alt=""
        width="1920"
        height="1080"
        fetchpriority="high"
        decoding="async"
      />
      <div className="home__veil" aria-hidden="true" />

      <div className="home__main">
        <p className="home__eyebrow">Archive 404 · sealed</p>
        <h1 className="home__title">
          The Last File
          <em>an archive that should not exist</em>
        </h1>
        <p className="home__lede">
          Eleven years ago this site was taken offline and every page was deleted. One room stayed
          powered on, with one file still open. Nobody came back for it. You can step inside, if you
          want to.
        </p>
        <div className="home__actions">
          <a className="btn btn--primary" href="/404">
            Enter the room <span aria-hidden="true">→</span>
          </a>
          <a className="btn btn--ghost" href="/forgotten/room/13">
            Open a page that never existed
          </a>
        </div>
      </div>

      <footer className="home__foot">
        <span>No tracking · no autoplay · the story works silently</span>
        <span>404 · the archive is still open</span>
      </footer>
    </main>
  );
}
