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
 * Captions gate the video, deliberately.
 *
 * The three narrated MP4s ship in public/videos, but no timed caption track
 * was supplied with them. Playing narrated video without captions would fail
 * WCAG 1.2.2 for exactly the learners this project exists to serve, so a stage
 * is only opted in here after someone has checked the original video and its
 * English captions together. An empty set also means the component issues no
 * media request at all, not even a metadata probe — which is what keeps the
 * journey's network log empty.
 *
 * To add one: ship public/videos/mfa-<stage>.vtt, verify it against the
 * narration, then add that stage to this set. docs/media.md holds the handoff.
 */
const captionedStages = new Set<VideoStage>();

type Props = { stage: VideoStage; onContinue: () => void };

/** Remounts on every stage change so transcript state never leaks across steps. */
export function MfaMedia(props: Props) {
  return <StageMedia key={props.stage} {...props} />;
}

function StageMedia({ stage, onContinue }: Props) {
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  const captioned = captionedStages.has(stage);
  const localPreview = import.meta.env.DEV && import.meta.env.VITE_PREVIEW_MFA === 'true';
  const showVideo = (captioned || localPreview) && !failed;
  const asset = `${import.meta.env.BASE_URL}videos/mfa-${stage}`;

  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId}>{headings[stage]}</h2>
      <p className="media-note">AI-assisted lesson. Fictional practice only.</p>
      {/* Offered before the content, so nobody has to scroll past an
          explanation they do not want. */}
      <button type="button" onClick={onContinue}>Skip explanation</button>
      {showVideo && !captioned && (
        <p className="media-note">Local video preview. Timed captions are not available yet; the transcript is below.</p>
      )}
      {showVideo ? (
        <video controls playsInline preload="metadata" aria-label={headings[stage]}
          src={`${asset}.mp4`} onError={() => setFailed(true)}>
          {captioned && <track kind="captions" srcLang="en" label="English" src={`${asset}.vtt`} default
            onError={() => setFailed(true)} />}
        </video>
      ) : (
        <p className="media-note" role={failed ? 'status' : undefined}>
          Transcript only. No video is available for this step.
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
