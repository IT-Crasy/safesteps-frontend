import { useEffect, useRef, useState } from 'react';

/**
 * Text size, the tutor link, the privacy statement and session reset.
 *
 * Reset is confirmed because it is the one irreversible action in the app, and
 * focus moves to the cancel button so a keyboard user cannot clear their
 * session with a stray second Enter. Declining returns focus to where it came
 * from.
 */
export function SiteFooter({ large, toggleText, onReset }: {
  large: boolean;
  toggleText: () => void;
  onReset: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const resetButton = useRef<HTMLButtonElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (confirming) cancelButton.current?.focus(); }, [confirming]);

  return (
    <footer>
      <div className="wrap">
        <div className="footer-tools">
          <button className="text-size" onClick={toggleText} aria-pressed={large}>
            <b aria-hidden="true">Aa</b> Larger text
          </button>
          <a href="#volunteer">For tutors</a>
        </div>

        <div className="footer-privacy">
          <h2>Private practice</h2>
          <p>Choices and progress stay in this tab. If connected, the coach sends only the lesson,
            question type and reading level. It never sends practice passwords or codes.</p>
        </div>

        {confirming ? (
          <div className="reset-confirm">
            <p>Clear this session’s progress, confidence ratings and text setting?</p>
            <button ref={cancelButton} onClick={() => {
              setConfirming(false);
              requestAnimationFrame(() => resetButton.current?.focus());
            }}>Keep practising</button>{' '}
            <button onClick={() => { setConfirming(false); onReset(); }}>Yes, reset session</button>
          </div>
        ) : (
          <button ref={resetButton} onClick={() => setConfirming(true)}>Reset session</button>
        )}
      </div>
    </footer>
  );
}
