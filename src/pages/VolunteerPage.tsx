/**
 * For the tutors and volunteers who sit beside a learner.
 *
 * The figures are invented and labelled as such on screen. SafeSteps records
 * nothing about anybody, so a real cohort dashboard would require learner
 * tracking the brief rules out — this page shows the shape such a view could
 * take without ever collecting the data.
 */
export function VolunteerPage() {
  return (
    <>
      <p className="lede">Help someone practise without asking for their details or taking over
        the controls.</p>

      <section className="panel">
        <span className="eyebrow">Demonstration only</span>
        <h2>Synthetic group snapshot</h2>
        <p>These numbers are invented examples, not live activity. SafeSteps does not monitor
          learners.</p>
        <dl className="stats">
          <div><dt>Example group</dt><dd>5 learners</dd></div>
          <div><dt>Finished the path</dt><dd>3 of 5</dd></div>
        </dl>
      </section>

      <section className="panel">
        <h2>Try these prompts</h2>
        <ul>
          <li>Ask which activity they would like to try.</li>
          <li>If they pause, ask what they notice before offering a hint.</li>
          <li>Invite them to explain one thing they would do on a real site.</li>
        </ul>
        <a href="#learn">Open the practice lessons →</a>
      </section>
    </>
  );
}
