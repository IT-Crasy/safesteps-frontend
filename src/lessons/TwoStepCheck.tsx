import { useState } from 'react';
import { Done, Step, ServiceField, progressFor, type Finish } from './primitives';
import { MfaMedia } from './MfaMedia';
import { nextPracticeCode } from '../practiceCode';
import type { Member } from './member';

type MfaStep = 'introduction' | 'login' | 'practice' | 'incorrect' | 'correct' | 'done';
const stages = ['Why a second check', 'Sign in', 'Enter the code', 'Done'] as const;
// The incorrect/correct outcome screens belong to the "enter the code" stage:
// a wrong code is a retry inside the same step, not a step backwards.
const stageIndex: Record<MfaStep, number> = {
  introduction: 0, login: 1, practice: 2, incorrect: 2, correct: 2, done: 3,
};
const outcomeTitles = {
  introduction: 'Why use a second check?',
  incorrect: 'The codes did not match',
  correct: 'Code accepted',
} as const;

export function TwoStepCheck({ complete, member }: { complete: Finish; member: Member }) {
  const [step, setStep] = useState<MfaStep>('introduction');
  // Matches the code shown in the MFA explainer videos.
  const [code, setCode] = useState('482915');
  const [issued, setIssued] = useState(1);
  const [entry, setEntry] = useState('');
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const progress = progressFor(stages, stageIndex[step]);

  if (step === 'login') return (
    <Step title="Sign in to Willow Library" progress={progress}>
      <p>Your pickup notice for {member.book} is ready. On this new device, enter your member
        username, {member.username}, then enter the password you set. You can use your practice
        password manager.</p>
      <form className="membership-form" onSubmit={event => {
        event.preventDefault();
        const match = login.trim().toLowerCase() === member.username.toLowerCase() && password === member.password;
        if (match) { setNotice(''); setStep('practice'); }
        else setNotice('Check your username and practice password, then try again.');
      }}>
        <ServiceField label="Member username" value={login} change={setLogin} />
        <ServiceField label="Library practice password" value={password} change={setPassword} secret />
        <button type="button" onClick={() => {
          setPassword(member.password);
          setNotice('Saved practice password filled in.');
        }}>Fill saved password</button>
        <button type="submit">Sign in</button>
        <p role="status">{notice}</p>
      </form>
    </Step>
  );

  if (step === 'done') return (
    <Done id="mfa" title="Two-step verification complete" progress={progress}>
      Welcome back, {member.display}. Your reservation for {member.book} is ready for pickup.
      Score: 2 / 2. You signed in and verified the current code. Never share a sign-in code with
      someone who asks for it.
    </Done>
  );

  if (step !== 'practice') return (
    <Step initial={step === 'introduction'} title={outcomeTitles[step]} progress={progress}>
      <MfaMedia key={step} stage={step} onContinue={() => {
        setStep(step === 'correct' ? 'done' : step === 'introduction' ? 'login' : 'practice');
        setEntry('');
        setNotice('');
      }} />
    </Step>
  );

  function verify() {
    if (entry.length !== 6) { setNotice('Enter all six digits, then check your code.'); return; }
    if (entry === code) { setStep('correct'); complete(); } else setStep('incorrect');
  }

  /** Issuing a replacement invalidates the previous code, as a real service would. */
  function regenerate() {
    setCode(nextPracticeCode(code));
    setIssued(issued + 1);
    setEntry('');
    setOpen(true);
    setNotice('A new practice code is ready. The old one no longer works.');
  }

  return (
    <Step title="Check your practice inbox" progress={progress}>
      <p>No message leaves this page. Open the inbox and type its six digits or use the practice keypad.</p>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Open'} practice inbox
      </button>
      {open && <aside className="inbox" aria-label="Practice inbox">
        <p>Current practice code: <strong className="code">{code}</strong></p>
      </aside>}
      <button disabled={issued >= 1_000_000} onClick={regenerate}>Get a new code</button>
      <p>
        <label>Verification code<br />
          <input inputMode="numeric" autoComplete="off" value={entry}
            onChange={event => { setEntry(event.target.value.replace(/[^0-9]/g, '').slice(0, 6)); setNotice(''); }}
            onKeyDown={event => { if (event.key === 'Enter') verify(); }} />
        </label>
      </p>
      <p aria-live="polite">Digits entered: <strong className="digits">{entry || 'None'}</strong></p>
      <fieldset className="keypad">
        <legend>Practice keypad</legend>
        {Array.from('1234567890', digit => (
          <button key={digit} disabled={entry.length === 6}
            onClick={() => { setEntry(value => (value.length < 6 ? value + digit : value)); setNotice(''); }}>
            {digit}
          </button>
        ))}
      </fieldset>
      <button disabled={!entry} onClick={() => { setEntry(entry.slice(0, -1)); setNotice(''); }}>
        Delete last digit
      </button>{' '}
      <button onClick={verify}>Check code</button>
      <p role="status">{notice}</p>
    </Step>
  );
}
