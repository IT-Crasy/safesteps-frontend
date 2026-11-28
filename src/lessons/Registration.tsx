import { useState } from 'react';
import { Done, Intro, Step, progressFor, type Finish } from './primitives';
import { books, sampleMember, type Member } from './member';
import { isPracticeEmailAddress } from './registrationValidation';

/** Named steps, so an impossible transition is a type error rather than a typo. */
type RegistrationStep = 'intro' | 'form' | 'result' | 'reserved';
const stages = ['Before you start', 'Your details', 'Check your application', 'Reserve a book'] as const;
const stageIndex: Record<RegistrationStep, number> = { intro: 0, form: 1, result: 2, reserved: 3 };

const fields = ['Display name', 'Member username', 'Practice email'] as const;
const reserved = ['admin', 'librarian', 'willow'];

/**
 * Field-level reasons, in the same order as `fields`. An empty string means the
 * entry is acceptable; the exercise scores on how many are acceptable rather
 * than failing at the first problem, so a learner always sees the full picture
 * of what to fix instead of discovering problems one at a time.
 */
function review([display, username, email]: string[]): string[] {
  return [
    display.length >= 2 ? '' : 'Invent a nickname with at least two characters.',
    reserved.includes(username.toLowerCase()) ? 'That username is taken. Try a different one.'
      : /^[a-z][a-z0-9-]{2,19}$/i.test(username) ? '' : 'Use 3–20 letters, digits or hyphens, starting with a letter.',
    isPracticeEmailAddress(email) ? '' : 'Use a practice email ending in @example.com, like moonfox@example.com.',
  ];
}

export function Registration({ complete, updateMember }: { complete: Finish; updateMember: (member: Member) => void }) {
  const [step, setStep] = useState<RegistrationStep>('intro');
  const [entries, setEntries] = useState(['', '', '']);
  const [attempts, setAttempts] = useState(0);
  const [book, setBook] = useState<string>(books[0]);

  const trimmed = entries.map(entry => entry.trim());
  const [display, username, email] = trimmed;
  const problems = review(trimmed);
  const score = Math.round((100 * problems.filter(problem => !problem).length) / 3);
  const progress = progressFor(stages, stageIndex[step]);

  if (step === 'intro') return (
    <Intro begin={() => setStep('form')} progress={progress}>
      You found a book you want to borrow from Willow Library. Join its online reading club to
      reserve a copy for pickup. Invent a nickname and account details for practice.
    </Intro>
  );

  if (step === 'reserved') return (
    <Done id="register" title="Book reserved" progress={progress}>
      A copy of {book} is on hold for {display}. The library issued a temporary practice password.
      Next, secure your new account.
    </Done>
  );

  if (step === 'result') return (
    <Step title={score === 100 ? 'Practice account created' : 'Review your application'} progress={progress}>
      <p>Attempt {attempts} · {score} / 100 points</p>
      <ul>{fields.map((label, i) => <li key={label}>{label}: {problems[i] || 'Accepted'}</li>)}</ul>
      {score === 100 ? (
        <>
          <h3>Reserve your first book</h3>
          <label>Available for pickup{' '}
            <select value={book} onChange={event => setBook(event.target.value)}>
              {books.map(title => <option key={title}>{title}</option>)}
            </select>
          </label>
          <button onClick={() => {
            updateMember({ display, username, email: email.toLowerCase(), book, password: sampleMember.password });
            complete();
            setStep('reserved');
          }}>Reserve book</button>
        </>
      ) : <button onClick={() => setStep('form')}>Edit and try again</button>}
    </Step>
  );

  return (
    <Step title="Join Willow Library" progress={progress}>
      <p>Choose a made-up display name and username. Invent an email address, such as
        moonfox@example.com. Keep your real email private. All three fields must pass. Nothing is sent.</p>
      <form className="membership-form" noValidate autoComplete="off"
        onSubmit={event => { event.preventDefault(); setAttempts(n => n + 1); setStep('result'); }}>
        {fields.map((label, i) => (
          <div key={label}>
            <label htmlFor={'member-' + i}>{label}</label>
            <input id={'member-' + i} type={i === 2 ? 'email' : 'text'} maxLength={64}
              value={entries[i]} spellCheck={false} aria-describedby={'hint-' + i}
              aria-invalid={entries[i] && problems[i] ? true : undefined}
              onChange={event => setEntries(entries.map((old, j) => (i === j ? event.target.value : old)))} />
            <small id={'hint-' + i} aria-live="polite">
              {entries[i] && (problems[i] || 'Available for practice.')}
            </small>
          </div>
        ))}
        <button type="submit">Submit practice application</button>
      </form>
    </Step>
  );
}
