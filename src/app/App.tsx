import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import type { ModuleId } from '../contracts';
import { freshSession, routeFor, sessionReducer } from '../session';
import { Knowledge } from '../knowledge/KnowledgePanel';
import { sampleMember, type Member } from '../lessons/member';
import { HomePage } from '../pages/HomePage';
import { LearnPage } from '../pages/LearnPage';
import { LessonPage, lessonPosition } from '../pages/LessonPage';
import { ProgressPage } from '../pages/ProgressPage';
import { VolunteerPage } from '../pages/VolunteerPage';
import { Masthead } from './Masthead';
import { SiteFooter } from './SiteFooter';
import { isLesson, pageTitles } from './routes';
import { lessons } from '../lessons/meta';

export function App() {
  const [route, setRoute] = useState(() => routeFor(window.location.hash));
  const [session, dispatch] = useReducer(sessionReducer, undefined, freshSession);
  const [member, setMember] = useState<Member>(sampleMember);
  // Bumped on reset so <main> remounts and every exercise starts clean.
  const [epoch, setEpoch] = useState(0);
  const main = useRef<HTMLElement>(null);
  const title = isLesson(route) ? lessons[route].name : pageTitles[route];

  const focusMain = useCallback(() => main.current?.focus(), []);

  const reset = useCallback(() => {
    dispatch({ type: 'reset' });
    setMember(sampleMember);
    setEpoch(n => n + 1);
    window.location.replace('#home');
    setRoute('home');
  }, []);

  useEffect(() => {
    const change = () => setRoute(routeFor(location.hash));
    // Returning via the back/forward cache would restore a page whose state the
    // learner expects to be gone, so it is cleared rather than resurrected.
    const restore = (event: PageTransitionEvent) => { if (event.persisted) reset(); };
    window.addEventListener('hashchange', change);
    window.addEventListener('pageshow', restore);
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('pageshow', restore);
    };
  }, [reset]);

  // Focus and scroll position are owned here, once per route change, so no page
  // or exercise has to fight the shell for them.
  useLayoutEffect(() => {
    document.title = `${title} | SafeSteps`;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route, title, epoch]);

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('large-text', session.large);
  }, [session.large]);

  const complete = useCallback((id: ModuleId) => dispatch({ type: 'complete', id }), []);

  return (
    <>
      <Masthead route={route} focusMain={focusMain} large={session.large}
        toggleText={() => dispatch({ type: 'text', value: !session.large })} />

      <main id="main" className="wrap" tabIndex={-1} ref={main} key={`${route}-${epoch}`}>
        {route === 'home' ? (
          <HomePage title={title} before={session.before}
            rate={value => dispatch({ type: 'before', value })} />
        ) : (
          <>
            <span className="eyebrow">
              {isLesson(route) ? lessonPosition(route) : 'SafeSteps workbook'}
            </span>
            <h1>{title}</h1>
            {route === 'learn' && <LearnPage done={session.done} />}
            {isLesson(route) && (
              <LessonPage moduleId={route} member={member} updateMember={setMember}
                onComplete={complete} />
            )}
            {route === 'knowledge' && <Knowledge />}
            {route === 'progress' && (
              <ProgressPage session={session} rate={value => dispatch({ type: 'after', value })} />
            )}
            {route === 'volunteer' && <VolunteerPage />}
          </>
        )}
      </main>

      <SiteFooter key={epoch} onReset={reset} />
    </>
  );
}
