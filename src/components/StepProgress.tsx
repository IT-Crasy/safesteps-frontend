/**
 * "Where am I in this task?" — the question a learner with low digital
 * confidence asks most often, and the one the original build never answered.
 *
 * Deliberately non-interactive. The keyboard end-to-end test tabs from <main>
 * directly to the first control of the exercise, so a focusable element here
 * would change the pinned tab order. The stage name is plain text rather than
 * a live region: it changes on the same interaction that moves focus to the
 * new step heading, and announcing both would talk over the heading.
 */
export function StepProgress({ labels, index }: { labels: readonly string[]; index: number }) {
  const position = Math.min(Math.max(index, 0), labels.length - 1);
  return (
    <div className="step-progress">
      <p>Step {position + 1} of {labels.length} — {labels[position]}</p>
      <div className="step-track" aria-hidden="true">
        {labels.map((label, i) => (
          <span key={label} className={i === position ? 'is-active' : i < position ? 'is-past' : ''} />
        ))}
      </div>
    </div>
  );
}
