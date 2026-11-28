# MFA media: open-captioned video with a full transcript

**Updated 28 November 2026.** The three MP4s were supplied after the note below was written, and all three stages now play. Each explainer carries **open captions** — the narration is rendered into the picture — so there is no `.vtt` side-car and none should be invented. The complete transcript still renders under every player as the text equivalent, and remains the sole content if a video cannot be fetched.

The introduction, incorrect-code retry and correct-code result each display the entire supplied script. Learners can read it inline, download a plain-text copy without leaving their practice session, skip it, or continue without waiting. Nothing autoplays and `preload="metadata"` means the media itself is fetched only when the learner starts it.

## Accessibility position

Open captions satisfy WCAG 1.2.2 (Captions, Prerecorded). axe's `video-caption` rule looks only for a `<track>` child element, so it cannot detect captions burned into the frames and reports a false positive; `e2e/shell.spec.ts` disables that single rule on the `#mfa` route and explains why. Every other rule remains enabled on every route.

**Still unverified.** The captions were confirmed present by sampling frames from each file, not by watching all three in full against the narration. Nobody has yet checked that the spoken words match the supplied `.txt` scripts, nor reviewed caption timing and coverage end to end. Release gate 4 below still applies.

## Supplied video assets

| File under `public/videos/` | Bytes | Duration | SHA-256 |
|---|---:|---:|---|
| `mfa-introduction.mp4` | 10,164,356 | 34.6s | `22054103e674e7c0915e8af0b58dd99d633baa0853a45e88cb8f3ca03268e4a6` |
| `mfa-incorrect.mp4` | 5,175,892 | 26.9s | `87f10e08d09e3ddcf6e64f035881a8940d80b40f787974b7dc1c93353f2901fd` |
| `mfa-correct.mp4` | 9,177,378 | 28.1s | `1ed99d632cc7bbc469643930c934180e8252564e90a917945c36b1f021ad8a17` |

All three are 1280x720 H.264 at 25fps with a stereo AAC narration track. `tests/media.test.ts` pins these digests, so a re-encoded or swapped asset fails before release.

**Two things to settle before submission.** Each video carries a visible **HeyGen watermark**, and PRD Round 5 recorded a decision of "no external video tool" — the team should confirm the tool, licence and watermark are acceptable for a public demo. The three files also add roughly 24 MB to the repository and the Pages deployment; they are fetched only on play, so the 3-second initial load target is unaffected.

## Asset evidence

The three `mfa-*.txt` files came from Downloads and were copied byte-for-byte. The adjacent `MfaVideo.tsx` references MP4/VTT URLs; it does not contain those assets. No identifiable original videos or caption files were found in the SafeSteps project folders or the frontend, backend and all-specs ZIP inventories. These exports contain specs and reference material, not the earlier video package. Past playback reports are not evidence for this build. Content approval is not recorded here.

| File under `public/videos/` | Bytes | SHA-256 of supplied file |
|---|---:|---|
| `mfa-introduction.txt` | 428 | `4035f44a0e8236e065c2e0a5302ddf7d8c9fcf8f42dbccc18c1aebd4421889b7` |
| `mfa-incorrect.txt` | 385 | `be3922fc677f0ab63c76deec557c0910f7693cf67632296198b4baecaf1b65d5` |
| `mfa-correct.txt` | 320 | `99724391e2c330b46aaf74ab21ce7aba974c10b1adf70d9a043979017dd0be13` |

## Local verification of the earlier transcript-only build (superseded)

The run below predates the MP4s arriving and describes the transcript-only behaviour. It is kept as evidence of that state; the assertions it mentions about absent video nodes no longer apply.

- From the frontend root: `node_modules/.bin/tsx --test tests/media.test.ts` passed. The test checks each digest, all rendered transcript lines, the Continue control, transcript-only notice, absence of video/source/track nodes and a non-root asset base.
- A Vite 6.4.6 production fixture mounted the real `Practice` MFA lesson under `/training/`. Playwright drove local Chrome 158.0.8127.38 on macOS: introduction → practice → wrong fictional code → skip incorrect explanation → retry with inbox code → correct explanation → completion. Tab/Enter activated Continue or Skip without playing media. Each of the three plain-text URLs returned HTTP 200 and exactly the expected file contents. No MP4/VTT requests or uncaught JS errors were observed.
- At a 320 CSS-pixel viewport with reduced motion, the three explanation screens had no horizontal overflow and each had zero automated axe violations in that fixture. This is a scoped check, not a full-site WCAG audit, assistive-technology user test or production deployment test.

## Restoring the originals

1. Obtain the prior frontend release from its owner. Confirm provenance, publication permission and human review of the scripts, narration, captions and any significant visual information. Do not create substitute videos, infer timestamps from the transcripts, or use unrelated files.
2. For each verified stage, stage the matching `public/videos/mfa-{stage}.mp4` in a local review build and keep the supplied `.txt` available. Opt the stage in via `stagesWithOpenCaptions` in `src/lessons/MfaMedia.tsx`. An unreviewed stage stays transcript-only. The three supplied files are already opted in; a stage whose captions are *not* burned into the picture needs a reviewed `.vtt` and a `<track>` element before it is added.
3. Update the media regression test for the restored stage: require a named native player with controls, no autoplay, a complete visible text equivalent, and either an English caption track or confirmed open captions. `tests/media.test.ts` now does this for all three supplied stages and also pins each MP4's SHA-256.
4. Test the production build under its deployment subpath. Verify the actual MP4 and WebVTT responses (not an HTML fallback), successful decoding, keyboard play/pause/seek/replay and skip, and read the captions while listening to check timing, accuracy and coverage. Confirm intro, wrong and correct branches select the right asset. Block each media URL in turn: the lesson must still show its transcript and allow progression. Record browser, hashes, reviewer, date and actual outcomes before release. Playback and caption alignment remain unverified until then.
