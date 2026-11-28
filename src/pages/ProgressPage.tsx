import { modules, type ModuleId } from '../contracts';
import { lessons } from '../lessons/meta';
import { Confidence } from '../components/Confidence';
import { Icon } from '../components/Icon';
import type { Session } from '../session';

export function ProgressPage({ session, rate }: { session: Session; rate: (score: number) => void }) {
  const remaining: ModuleId[] = modules.filter(id => !session.done.includes(id));
  const delta = session.before !== null && session.after !== null ? session.after - session.before : null;

  return (
    <>
      <div className="panel">
        <h2>{session.done.length} of {modules.length} lessons complete</h2>
        <progress value={session.done.length} max={modules.length} aria-label="Lessons completed" />
        <p>{remaining.length
          ? 'Come back to any lesson while this tab stays open.'
          : 'You have finished the full practice path. You can revisit any lesson.'}</p>
        {remaining.length > 0 && (
          <>
            <h3>Still to practise</h3>
            <ul className="remaining">
              {remaining.map(id => <li key={id}><a href={'#' + id}>{lessons[id].name}</a></li>)}
            </ul>
          </>
        )}
      </div>

      {/* Finishing the path is worth marking. Deliberately not a live region:
          the confidence delta below owns the only status announcement here. */}
      {!remaining.length && (
        <section className="panel finished">
          <h2><Icon name="check" /> You practised every lesson</h2>
          <p>You created an account, chose a passphrase, passed a second sign-in check, recovered
            your access and turned away three suspicious requests — without using a single real
            detail.</p>
          <p>On a real website the same five habits apply: invent what you can, keep one password
            per account, expect a second check, start recovery from the official site, and check
            anything unexpected through a service you already trust.</p>
          <a className="primary" href="#knowledge">Read the published guidance</a>
        </section>
      )}

      <section className="panel">
        <h2>Your confidence check</h2>
        <p>Before practice: {session.before === null ? 'Not set' : `${session.before} out of 5`}.
          {session.before === null && <> <a href="#home">Set a starting rating</a></>}</p>
        <Confidence when="after" value={session.after} choose={rate} />
        <p role="status">{delta === null
          ? 'Choose both ratings to see your change.'
          : `Confidence change: ${delta > 0 ? '+' : ''}${delta} ${Math.abs(delta) === 1 ? 'point' : 'points'}.`}</p>
      </section>
    </>
  );
}
