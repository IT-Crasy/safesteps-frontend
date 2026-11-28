import { useState } from 'react';
import { modules, type ModuleId } from '../contracts';
import { Coach } from '../coach/CoachPanel';
import { lessons } from '../lessons/meta';
import { Confidence } from '../components/Confidence';
import { Icon, Trail } from '../components/Icon';

/** The six entry points: the five lessons plus the reference library. */
const cards = [
  ['register', 'profile', 'Create an account', 'Practise registration'],
  ['password', 'lock', 'Safer passwords', 'Protect your accounts'],
  ['mfa', 'shield', 'Verify your identity', 'Practise MFA'],
  ['recovery', 'key', 'Recover an account', 'Regain access safely'],
  ['scams', 'alert', 'Spot online scams', 'Recognise suspicious requests'],
  ['knowledge', 'book', 'Knowledge hub', 'Explore real cybersecurity events'],
] as const;

/** The three promises that make practising feel safe, stated before anything is asked. */
const promises = [
  ['cloud-off', 'Nothing is sent'],
  ['lock', 'Nothing is saved'],
  ['eye', 'No sign-up needed'],
] as const;

/** Lets someone try the coach from the home page without starting a lesson. */
function HomeCoach() {
  const [moduleId, selectLesson] = useState<ModuleId>('register');
  return (
    <section className="panel home-coach">
      <h2><Icon name="chat" /> Your digital coach</h2>
      <p>Get simple explanations, real-world examples and helpful guidance.</p>
      <label>Choose a lesson
        <select value={moduleId} onChange={event => selectLesson(event.target.value as ModuleId)}>
          {modules.map(id => <option key={id} value={id}>{lessons[id].name}</option>)}
        </select>
      </label>
      <Coach key={moduleId} moduleId={moduleId} />
    </section>
  );
}

export function HomePage({ title, before, rate }: {
  title: string;
  before: number | null;
  rate: (score: number) => void;
}) {
  return (
    <>
      {/* The call to action is the first focusable element inside <main>: the
          keyboard end-to-end test tabs straight from the skip target to it. */}
      <div className="home-hero">
        <div className="hero-copy">
          <h1>{title}</h1>
          <p className="lede">Learn safely. Live confidently.</p>
          <a className="primary" href="#learn">Start learning</a>
          <ul className="trust-row">
            {promises.map(([icon, label]) => (
              <li key={label}><Icon name={icon} size={20} />{label}</li>
            ))}
          </ul>
        </div>
        <div className="hero-art"><Trail /></div>
      </div>

      <section className="panel how-it-works">
        <h2>How SafeSteps works</h2>
        <ol>
          <li><strong>Practise on a pretend service</strong><span>Willow Library looks like a real
            website but belongs to nobody. Invent any details you like.</span></li>
          <li><strong>Make mistakes safely</strong><span>Every wrong answer explains itself and
            lets you try again. There is no time limit and no score to lose.</span></li>
          <li><strong>Take the skills with you</strong><span>Each lesson ends with what to do on a
            real website, backed by published safety guidance.</span></li>
        </ol>
      </section>

      <h2>Choose where to start</h2>
      <div className="home-cards">
        {cards.map(([id, icon, name, description]) => (
          <a href={'#' + id} key={id}>
            <Icon name={icon} />
            <strong>{name}</strong>
            <span>{description}</span>
          </a>
        ))}
      </div>

      <HomeCoach />

      <section className="panel">
        <span className="eyebrow">Before you begin</span>
        <Confidence when="before" value={before} choose={rate} />
      </section>

      <p>No real sign-up. No email or text messages. Progress lasts only until you reset or
        refresh this page.</p>
    </>
  );
}
