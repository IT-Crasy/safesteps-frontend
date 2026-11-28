import { useId, useState } from 'react';
import type { VideoStage } from '../contracts';
import introduction from '../../public/videos/mfa-introduction.txt?raw';
import correct from '../../public/videos/mfa-correct.txt?raw';
import incorrect from '../../public/videos/mfa-incorrect.txt?raw';

const transcripts: Record<VideoStage, string> = { introduction, correct, incorrect };
const headings: Record<VideoStage, string> = {
  introduction: 'Before the security check',
  incorrect: 'Check the practice code',
  correct: 'Security check complete',
};

/**
 * Stages whose video may be shown to a learner.
 *
 * A stage is listed here only once someone has checked that its captions are
 * present and correct. All three supplied MP4s carry **open captions** — the
 * narration is rendered into the picture itself — which is why this component
 * ships no <track> element: there is no separate caption file to attach, and
 * inventing one by guessing timings against the transcript would be worse than
 * the captions already burned in.
 *
 * Open captions satisfy WCAG 1.2.2. axe's `video-caption` rule cannot see them
 * because it only looks for a <track> child, so it reports a false positive on
 * this element; e2e/shell.spec.ts disables that single rule on the MFA route
 * and says why. Every other accessibility rule stays on.
 *
 * A stage left out of this set falls back to transcript-only, and so does any
 * stage whose video fails to load.
 */
const stagesWithOpenCaptions = new Set<VideoStage>(['introduction', 'correct', 'incorrect']);

type Props = { stage: VideoStage; onContinue: () => void };

/** Remounts on every stage change so no player or error state leaks across steps. */
export function MfaMedia(props: Props) {
  return <StageMedia key={props.stage} {...props} />;
}

function StageMedia({ stage, onContinue }: Props) {
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  const playable = stagesWithOpenCaptions.has(stage) && !failed;
  const asset = `${import.meta.env.BASE_URL}videos/mfa-${stage}`;

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{headings[stage]}</h2>
      <p className="media-note">AI-assisted lesson. Fictional practice only.</p>
      {/* Offered before the content, so nobody has to sit through an
          explanation they do not want in order to reach the exercise. */}
      <button type="button" onClick={onContinue}>Skip explanation</button>
      {playable ? (
        <>
          {/* No autoplay and no preload of the media itself: the learner
              decides when to spend the bandwidth, and nothing starts talking
              at someone who did not ask it to. */}
          <video controls playsInline preload="metadata" aria-label={headings[stage]}
            src={`${asset}.mp4`} onError={() => setFailed(true)} />
          <p className="media-note">This video has captions on screen. The full transcript is
            below, and you can read it instead of watching.</p>
        </>
      ) : (
        <p className="media-note" role={failed ? 'status' : undefined}>
          {failed
            ? 'The video could not be loaded, so this step is transcript only.'
            : 'Transcript only. No video is available for this step.'}
        </p>
      )}
      <div className="transcript">
        {transcripts[stage].trim().split(/\r?\n\s*\n/).map(block => {
          const [title, ...lines] = block.split(/\r?\n/);
          return <div key={title}><h3>{title}</h3><p>{lines.join(' ')}</p></div>;
        })}
      </div>
      <p><a href={`${asset}.txt`} download={`mfa-${stage}.txt`}>Download the plain-text transcript</a></p>
      <button type="button" onClick={onContinue}>Continue</button>
    </section>
  );
}
