import type { Route } from '../session';
import { Icon } from '../components/Icon';
import { isLesson, navigation } from './routes';

/**
 * Skip link, masthead, primary navigation and the standing practice notice.
 *
 * Text size and the tutor link live up here rather than in the footer: a
 * learner who needs larger text needs it before they start reading, not after
 * they have scrolled past everything. Both sit outside the <nav> landmark, so
 * the primary navigation stays the only one on the page.
 *
 * The notice is part of the shell rather than any one page because the brief
 * requires a clearly identifiable training environment: there is no route from
 * which a learner can lose sight of the fact that none of this is real.
 */
export function Masthead({ route, focusMain, large, toggleText }: {
  route: Route;
  focusMain: () => void;
  large: boolean;
  toggleText: () => void;
}) {
  return (
    <>
      <a className="skip" href="#main"
        onClick={event => { event.preventDefault(); focusMain(); }}>Skip to main content</a>

      <header>
        <div className="wrap mast">
          <a href="#home" className="brand">
            <span className="brand-icon"><Icon name="shield" /></span>SafeSteps AI
          </a>
          <div className="mast-tools">
            <button className="text-size" onClick={toggleText} aria-pressed={large}>
              <b aria-hidden="true">Aa</b> Larger text
            </button>
            <a href="#volunteer">For tutors</a>
          </div>
        </div>
        <nav aria-label="Main navigation">
          <div className="wrap nav-links">
            {navigation.map(([id, label]) => (
              <a key={id} href={'#' + id}
                aria-current={route === id || (isLesson(route) && id === 'learn') ? 'page' : undefined}>
                {label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <div className="notice">
        <div className="notice-inner">
          <Icon name="alert" size={22} />
          <p>Practice only — never use your real personal details.</p>
        </div>
      </div>
    </>
  );
}
