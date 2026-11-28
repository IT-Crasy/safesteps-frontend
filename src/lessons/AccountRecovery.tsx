import { useState } from 'react';
import { Done, Intro, Step, ServiceField, progressFor, type Finish } from './primitives';
import { practiceWords, validPassphrase } from './passphrase';
import { pickupReference, type Member } from './member';

type RecoveryStep = 'intro' | 'forgot' | 'account' | 'sent' | 'message' | 'new' | 'signin' | 'done';
const stages = [
  'Before you start', 'Start recovery', 'Find the account', 'Check your inbox',
  'Read the message', 'New password', 'Sign back in', 'Done',
] as const;
const stageIndex: Record<RecoveryStep, number> = {
  intro: 0, forgot: 1, account: 2, sent: 3, message: 4, new: 5, signin: 6, done: 7,
};

/**
 * Recovery is the lesson most likely to be abandoned part-way, so the attempt
 * is deliberately disposable: all of its state is local, and the shell remounts
 * this component on any route change. Leaving mid-way discards the half-finished
 * reset rather than stranding the learner in it, and completion is only
 * recorded at the final sign-in.
 */
export function AccountRecovery({ complete, member, updateMember }: {
  complete: Finish;
  member: Member;
  updateMember: (member: Member) => void;
}) {
  const [step, setStep] = useState<RecoveryStep>('intro');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [attempt, setAttempt] = useState('');
  const [account, setAccount] = useState('');
  const [error, setError] = useState('');
  const progress = progressFor(stages, stageIndex[step]);
  const go = (next: RecoveryStep) => { setError(''); setStep(next); };

  if (step === 'intro') return (
    <Intro begin={() => setStep('forgot')} progress={progress}>
      It is pickup day for {member.book}, but your saved login is unavailable. Recover your account
      to retrieve your pickup reference. In real life, start at the official app or website, not a
      link in an unexpected message.
    </Intro>
  );

  if (step === 'forgot') return (
    <Step title="Retrieve your pickup reference" progress={progress}>
      <p>You cannot remember your library password. Start recovery on the pretend site.</p>
      <button onClick={() => go('account')}>Forgot password</button>
    </Step>
  );

  if (step === 'account') return (
    <Step title="Find the account to recover" progress={progress}>
      <p>Your reservation is linked to {member.email}. Type its address to request a reset.</p>
      <div className="membership-form">
        <ServiceField email label="Account email" value={account}
          change={value => { setAccount(value); setError(''); }} />
      </div>
      <button onClick={() => {
        if (account.trim().toLowerCase() !== member.email) setError('Check the address on your account and try again.');
        else go('sent');
      }}>Send practice reset message</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );

  if (step === 'sent') return (
    <Step title="Practice reset message ready" progress={progress}>
      <p>A fictional reset message is waiting for {member.email}. No real email was sent.</p>
      <p>Two messages mention your library account. Choose the one that matches your request.</p>
      {/* The decoy predates the request: recognising that is the whole exercise. */}
      <button onClick={() => setError('That message arrived yesterday, before your request. Leave it unopened and check the other message.')}>
        Yesterday · Urgent account reset
      </button>
      <button onClick={() => go('message')}>Just now · Your requested library reset</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );

  if (step === 'message') return (
    <Step title="Your practice inbox" progress={progress}>
      <p>From: Willow Library member services. Subject: Your requested password reset. You requested
        this reset just now. If you did not ask for a real reset, do not follow the message.</p>
      <button onClick={() => go('new')}>Reset practice password</button>
    </Step>
  );

  if (step === 'new') return (
    <Step title="Set a new practice password" progress={progress}>
      <p>Choose a fresh combination of three different practice words: {practiceWords.join(', ')}.
        Join them with hyphens. You will use it at the next step. Never use it on a real site.</p>
      <div className="membership-form">
        <ServiceField secret label="New practice password" value={password}
          change={value => { setPassword(value); setError(''); }} />
        <ServiceField secret label="Confirm replacement" value={confirmation} change={setConfirmation} />
        <small aria-live="polite">
          {confirmation && (password === confirmation ? 'Entries match.' : 'The replacement entries differ.')}
        </small>
      </div>
      <button onClick={() => {
        if (!validPassphrase(password)) setError('Type a practice password using three different practice words.');
        else if (password.toLowerCase() === member.password.toLowerCase()) setError('Choose a replacement different from your current password.');
        else if (confirmation !== password) setError('Confirm the same replacement password.');
        else go('signin');
      }}>Save practice password</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );

  if (step === 'signin') return (
    <Step title="Sign back in to the library" progress={progress}>
      <p>Type the same practice password you just saved for {member.email}.</p>
      <div className="membership-form">
        <ServiceField secret label="Sign-in password" value={attempt}
          change={value => { setAttempt(value); setError(''); }} />
      </div>
      <button onClick={() => {
        if (attempt !== password) setError('That does not match the saved practice password. Try signing in again.');
        else { updateMember({ ...member, password }); setStep('done'); complete(); }
      }}>Sign in to practice account</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );

  return (
    <Done id="recovery" title="Practice sign-in complete" progress={progress}>
      Score: 3 / 3. You found the account, reset its password and signed in with the new password.
      Your pickup reference for {member.book} is {pickupReference}.
    </Done>
  );
}
