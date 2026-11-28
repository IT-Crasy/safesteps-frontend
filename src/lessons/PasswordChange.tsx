import { useState } from 'react';
import { Done, Intro, Step, ServiceField, progressFor, type Finish } from './primitives';
import { passphraseHint, practiceWords, validPassphrase } from './passphrase';
import type { Member } from './member';

type PasswordStep = 'intro' | 'settings' | 'change' | 'done';
const stages = ['Before you start', 'Your settings', 'New passphrase', 'Done'] as const;
const stageIndex: Record<PasswordStep, number> = { intro: 0, settings: 1, change: 2, done: 3 };

export function PasswordChange({ complete, member, updateMember }: {
  complete: Finish;
  member: Member;
  updateMember: (member: Member) => void;
}) {
  const [step, setStep] = useState<PasswordStep>('intro');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [shown, setShown] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const old = member.password;
  const strong = validPassphrase(next) && next.toLowerCase() !== old.toLowerCase();
  // Three independent checks, reported together: the learner sees every
  // outstanding problem at once rather than one per submission.
  const checks = [current === old, strong, strong && next === repeat];
  const score = checks.filter(Boolean).length;
  const progress = progressFor(stages, stageIndex[step]);

  if (step === 'intro') return (
    <Intro begin={() => setStep('settings')} progress={progress}>
      Your reservation for {member.book} is saved. The library issued a temporary password.
      Replace it with a unique practice passphrase before checking your pickup notice.
    </Intro>
  );

  if (step === 'settings') return (
    <Step title="Your library settings" progress={progress}>
      <p>Signed in as {member.username}. Your password protects your reading list and reservations.</p>
      <button onClick={() => setStep('change')}>Change password</button>
    </Step>
  );

  if (step === 'done') return (
    <Done id="password" title="Password practice complete" progress={progress}>
      Security settings updated. Score: 3 / 3. You verified the current password, built a new
      passphrase and confirmed it.
    </Done>
  );

  return (
    <Step title="Change your library password" progress={progress}>
      <aside className="membership-card">
        <h3>Your practice password manager</h3>
        <details>
          <summary>Look up the saved library password</summary>
          <p>Current practice password: <strong>{old}</strong></p>
        </details>
        <p>Build the replacement using any three different words from Cedar, Orbit, Kettle, Tulip
          and Bridge. Join them with hyphens. Use only these practice words.</p>
      </aside>
      <form className="membership-form" noValidate onSubmit={event => {
        event.preventDefault();
        setSubmitted(true);
        if (score === 3) { updateMember({ ...member, password: next }); setStep('done'); complete(); }
      }}>
        <ServiceField label="Current practice password" value={current} change={setCurrent} secret={!shown} />
        <ServiceField label="New practice passphrase" value={next} change={setNext} secret={!shown} />
        <small aria-live="polite">{next && passphraseHint(next, old)}</small>
        <ServiceField label="Confirm new passphrase" value={repeat} change={setRepeat} secret={!shown} />
        <small aria-live="polite">
          {repeat && (repeat === next ? 'Entries match.' : 'Check both entries, including capitals.')}
        </small>
        <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)}>
          {shown ? 'Hide' : 'Show'} practice passwords
        </button>
        <button type="submit">Update password</button>
        {submitted && <p role="status">
          Checks met: {score} / 3.{' '}
          {!checks[0] && 'Look up the saved library password and check your entry. '}
          Correct any remaining fields and submit again.
        </p>}
      </form>
    </Step>
  );
}

export { practiceWords };
