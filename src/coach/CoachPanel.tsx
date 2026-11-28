import { useEffect, useRef, useState } from 'react';
import { intents, type CoachResponse, type ModuleId } from '../contracts';
import { articles } from '../knowledge/library';
import { SourceLink } from '../knowledge/KnowledgePanel';
import { Icon } from '../components/Icon';
import { askCoach } from './client';
import { builtInTip, noGuidance, questions, type Intent } from './tips';

type View =
  | { state: 'ready' }
  | { state: 'loading'; intent: Intent }
  | { state: 'answered'; intent: Intent; reply: CoachResponse };

function LessonCoach({ moduleId }: { moduleId: ModuleId }) {
  const [view, setView] = useState<View>({ state: 'ready' });
  const active = useRef<AbortController | null>(null);

  // An unmount mid-request must not leave a response body open or land an
  // answer on a lesson the learner has already left.
  useEffect(() => () => { active.current?.abort(); }, []);

  async function choose(intent: Intent) {
    active.current?.abort();
    const current = new AbortController();
    active.current = current;
    setView({ state: 'loading', intent });
    const reply = await askCoach(moduleId, intent, {
      endpoint: import.meta.env.VITE_COACH_URL,
      signal: current.signal,
    });
    if (!current.signal.aborted) setView({ state: 'answered', intent, reply });
  }

  return (
    <section className="coach" aria-label="Practice coach">
      <h2><Icon name="chat" /> Practice coach</h2>
      <p>Choose a question for a hint. You do not need to type or share any details.</p>
      <div className="actions">
        {intents.map(intent => (
          <button key={intent} type="button" onClick={() => void choose(intent)}>
            {questions[intent]}
          </button>
        ))}
      </div>
      {/* One live region for the whole panel: the learner hears the answer once,
          whichever question produced it. */}
      <div role="status" aria-atomic="true">
        {view.state === 'loading' && <p>Getting a hint…</p>}
        {view.state === 'answered' && (
          <div className="coach-answer">
            <h3>{questions[view.intent]}</h3>
            <p className="coach-mode">
              {view.reply.mode === 'ai' ? 'AI-generated guidance' : 'Offline guidance'}
            </p>
            <p>{view.reply.answer}</p>
            {/* The library had nothing for this lesson, so add the local hint
                rather than leaving the learner with a dead end. */}
            {view.reply.answer === noGuidance && <p>{builtInTip(moduleId, view.intent).answer}</p>}
            {view.reply.keyLessons.length > 0 && (
              <ul>{view.reply.keyLessons.map((lesson, i) => <li key={i}>{lesson}</li>)}</ul>
            )}
            {view.reply.sourceIds.length > 0 && (
              <div className="coach-sources">
                <h4>Sources</h4>
                <ul>
                  {articles.filter(article => view.reply.sourceIds.includes(article.id))
                    .map(article => <li key={article.id}><SourceLink article={article} /></li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Keyed on the lesson so switching lessons starts a clean panel. */
export function Coach({ moduleId }: { moduleId: ModuleId }) {
  return <LessonCoach key={moduleId} moduleId={moduleId} />;
}
