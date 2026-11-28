import { useEffect, useRef, type ReactNode } from 'react';
import { modules, type ModuleId } from '../contracts';
import { shortNames } from './meta';
import { StepProgress } from '../components/StepProgress';

export type Finish = () => void;

/**
 * One step of an exercise.
 *
 * Focus moves to the step heading whenever the step changes, so a screen
 * reader or keyboard user lands on the new instruction instead of being left
 * where the button used to be. The heading is keyed on `title`, not on form
 * state, so typing in a field never steals focus.
 *
 * `initial` suppresses the focus move for the first step of a lesson, because
 * the shell has already focused <main> for the route change and two focus
 * calls in one frame would fight each other.
 *
 * `progress` renders above the heading. It must stay non-focusable: the
 * keyboard end-to-end test tabs from <main> straight to the first control.
 */
export function Step({ title, initial = false, progress, children }: {
  title: string;
  initial?: boolean;
  progress?: ReactNode;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!initial) heading.current?.focus(); }, [title, initial]);
  return (
    <section>
      {progress}
      <h2 tabIndex={-1} ref={heading}>{title}</h2>
      {children}
    </section>
  );
}

/** The standing opening step: what the scenario is, before anything is asked. */
export function Intro({ children, begin, progress }: { children: ReactNode; begin: Finish; progress?: ReactNode }) {
  return (
    <Step title="Before you start" initial progress={progress}>
      <p>{children}</p>
      <button onClick={begin}>Start practice</button>
    </Step>
  );
}

/** The closing step, which always offers the next lesson by name. */
export function Done({ id, title, progress, children }: {
  id: ModuleId;
  title: string;
  progress?: ReactNode;
  children: ReactNode;
}) {
  const next = modules[modules.indexOf(id) + 1];
  return (
    <Step title={title} progress={progress}>
      <p>{children}</p>
      <a className="next-step" href={'#' + (next ?? 'progress')}>
        {next ? `Next: ${shortNames[next]}` : 'See my progress'}
      </a>
    </Step>
  );
}

/**
 * A labelled field inside a fictional service screen. `type="password"` is used
 * for practice secrets so the show/hide control has something to reveal, and
 * autocomplete is off throughout: the browser must never be invited to store
 * or suggest a real credential on these forms.
 */
export function ServiceField({ label, value, change, secret = false, email = false }: {
  label: string;
  value: string;
  change: (value: string) => void;
  secret?: boolean;
  email?: boolean;
}) {
  return (
    <label>{label}
      <input type={secret ? 'password' : email ? 'email' : 'text'} value={value}
        autoComplete="off" spellCheck={false} maxLength={80}
        onChange={event => change(event.target.value)} />
    </label>
  );
}

/** Builds the step indicator for a lesson from its stage list. */
export function progressFor(labels: readonly string[], index: number) {
  return <StepProgress labels={labels} index={index} />;
}
