/**
 * The before/after confidence check. Optional by design: the PRD treats it as
 * a self-assessment, never a gate on practising.
 */
export function Confidence({ when, value, choose }: {
  when: 'before' | 'after';
  value: number | null;
  choose: (score: number) => void;
}) {
  const title = when === 'before'
    ? 'How confident do you feel before practising?'
    : 'How confident do you feel after practising?';
  return (
    <fieldset className="confidence">
      <legend>{title}</legend>
      <p>Optional. Choose from 1 (not confident yet) to 5 (very confident).</p>
      <div className="scores">
        {[1, 2, 3, 4, 5].map(score => (
          <label key={score}>
            <input type="radio" name={when} value={score} checked={value === score}
              onChange={() => choose(score)} />
            <span>{score}</span>
          </label>
        ))}
      </div>
      <p className="scale-ends" aria-hidden="true"><span>Not confident yet</span><span>Very confident</span></p>
    </fieldset>
  );
}
