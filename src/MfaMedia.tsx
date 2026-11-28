import { useId, useState } from 'react';
import type { VideoStage } from './contracts';
import introduction from '../public/videos/mfa-introduction.txt?raw';
import correct from '../public/videos/mfa-correct.txt?raw';
import incorrect from '../public/videos/mfa-incorrect.txt?raw';

const transcripts: Record<VideoStage, string> = { introduction, correct, incorrect };
const headings: Record<VideoStage, string> = {
  introduction: 'Before the security check', incorrect: 'Check the practice code', correct: 'Security check complete',
};
// Opt in only after checking the original video and English captions together.
// An empty set makes no media requests, including metadata probes.
const captionedStages = new Set<VideoStage>();

type Props = { stage: VideoStage; onContinue: () => void };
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
  return <section aria-labelledby={titleId}>
    <h2 id={titleId}>{headings[stage]}</h2>
    <p>AI-assisted lesson. Fictional practice only.</p>
    <button type="button" onClick={onContinue}>Skip explanation</button>
    {showVideo && !captioned && <p>Local video preview. Timed captions are not available yet; the transcript is below.</p>}
    {showVideo ? <video controls playsInline preload="metadata" aria-label={headings[stage]}
      style={{ width: '100%', maxWidth: '60rem' }} src={`${asset}.mp4`} onError={() => setFailed(true)}>
      {captioned && <track kind="captions" srcLang="en" label="English" src={`${asset}.vtt`} default onError={() => setFailed(true)} />}
    </video> : <p role={failed ? 'status' : undefined}>Transcript only. No video is available for this step.</p>}
    {transcripts[stage].trim().split(/\r?\n\s*\n/).map(block => {
      const [title, ...lines] = block.split(/\r?\n/);
      return <div key={title}><h3>{title}</h3><p>{lines.join(' ')}</p></div>;
    })}
    <p><a href={`${asset}.txt`} download={`mfa-${stage}.txt`}>Download the plain-text transcript</a></p>
    <button type="button" onClick={onContinue}>Continue</button>
  </section>;
}
