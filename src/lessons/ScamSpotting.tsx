import { useState } from 'react';
import { Done, Intro, Step, progressFor, type Finish } from './primitives';
import { scenarios } from './scenarios';
import { pickupReference, type Member } from './member';

type ScamStep = 'intro' | 'inbox' | 'question' | 'verify' | 'right' | 'notice' | 'pickup' | 'done';
const stages = [
  'Before you start', 'Message 1 of 3', 'Message 2 of 3', 'Message 3 of 3',
  'Your pickup notice', 'Collect your book',
] as const;

export function ScamSpotting({ complete, member }: { complete: Finish; member: Member }) {
  const [step, setStep] = useState<ScamStep>('intro');
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [error, setError] = useState('');
  const item = scenarios[index];

  // The three message screens share one stage each; the notice and the pickup
  // desk are the last two.
  const stage = step === 'intro' ? 0
    : step === 'notice' ? 4
    : step === 'pickup' || step === 'done' ? 5
    : 1 + index;
  const progress = progressFor(stages, stage);

  if (step === 'intro') return (
    <Intro begin={() => setStep('inbox')} progress={progress}>
      Before you collect {member.book}, three messages arrive about your reservation. Check each
      request through a trusted service. None contains a working link or phone number.
    </Intro>
  );

  if (step === 'inbox') return (
    <Step title="Your practice phone" progress={progress}>
      <p>{item.preview}</p>
      <button onClick={() => setStep('question')}>{item.open}</button>
    </Step>
  );

  if (step === 'verify') return (
    <Step title={item.service} progress={progress}>
      <p>{item.record}</p>
      <button onClick={() => setStep('right')}>{item.action}</button>
    </Step>
  );

  if (step === 'right') return (
    <Step title="Safe choice" progress={progress}>
      <p>{item.why}</p>
      <button onClick={() => {
        setChoice('');
        if (index === scenarios.length - 1) setStep('notice');
        else { setIndex(index + 1); setStep('inbox'); }
      }}>{index === scenarios.length - 1 ? 'Read pickup notice' : 'Next scenario'}</button>
    </Step>
  );

  if (step === 'notice') return (
    <Step title="One more pickup notice" progress={progress}>
      <blockquote>Your book is ready. Collect it at the Willow Library desk during opening hours.</blockquote>
      <p>You have already seen a matching reservation in your library account. What would you do?</p>
      {/* A genuine notice still deserves a check. Reporting it unread is the
          mistake this final screen exists to surface. */}
      <button onClick={() => setError('An unexpected message deserves a check. Compare the notice with your reservation before reporting it.')}>
        Report without checking
      </button>
      <button onClick={() => { setError(''); setStep('pickup'); }}>Open my library reservation</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );

  if (step === 'pickup') return (
    <Step title="Willow Library pickup desk" progress={progress}>
      <p>Reservation for {member.display}: {member.book}. Show your practice pickup reference
        {' '}{pickupReference} to collect the book.</p>
      <button onClick={() => { complete(); setStep('done'); }}>Show pickup reference</button>
    </Step>
  );

  if (step === 'done') return (
    <Done id="scams" title="Scam practice complete" progress={progress}>
      You collected {member.book}. Score: 4 / 4. You verified the genuine pickup notice and checked
      three suspicious requests without giving away information, money or access.
    </Done>
  );

  return (
    <Step title={`Scenario ${index + 1} of ${scenarios.length}: ${item.title}`} progress={progress}>
      <blockquote>{item.message}</blockquote>
      <fieldset>
        <legend>What would you do?</legend>
        {item.choices.map(value => (
          <p key={value}>
            <label>
              <input type="radio" name="response" checked={value === choice}
                onChange={() => { setChoice(value); setError(''); }} />
              {' '}{value}
            </label>
          </p>
        ))}
      </fieldset>
      <button onClick={() => {
        if (!choice) setError('Choose a response first.');
        else if (choice !== item.safe) setError(item.hint);
        else { setError(''); setStep('verify'); }
      }}>Check response</button>
      {error && <p role="alert">{error}</p>}
    </Step>
  );
}
