import { forwardRef } from 'react';

const FinalEntry = forwardRef(function FinalEntry({ shown, pathname, onReplay }, ref) {
  return (
    <section className={`final${shown ? ' final--shown' : ''}`} ref={ref} aria-labelledby="final-heading">
      {shown && (
        <div className="final__panel">
          <div className="final__eyebrow mono">
            <span>FINAL ARCHIVE ENTRY</span>
            <span>404</span>
          </div>

          <div className="final__lines">
            <p id="final-heading">Everyone who entered this room left something behind.</p>
            <p>You found the last file.</p>
            <p>Now leave before it remembers you.</p>
          </div>

          <p className="final__twist">You are the last file.</p>

          <div className="final__actions">
            <a className="btn btn--primary" href="/">
              RETURN HOME <span aria-hidden="true">→</span>
            </a>
            <button type="button" className="final__replay" onClick={onReplay}>
              [ REPLAY THE MEMORY ]
            </button>
          </div>

          <div className="final__meta mono">
            <span>
              REQUESTED <code>{pathname}</code>
            </span>
            <span>
              RESPONSE <code>404 NOT FOUND</code>
            </span>
            <span>
              ARCHIVE <code>SEALED 11 YEARS AGO</code>
            </span>
          </div>
        </div>
      )}
    </section>
  );
});

export default FinalEntry;
