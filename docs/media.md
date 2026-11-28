# MFA media: transcript-only delivery

The introduction, incorrect-code retry and correct-code result each display the entire supplied script. Learners can read it inline, download a plain-text copy without leaving their practice session, skip it, or continue without waiting. No player, caption control or media request is made in transcript-only mode. The text is bundled from the same files served under `public/videos/`; it remains available if the plain-text link cannot be fetched.

## Asset evidence

The three `mfa-*.txt` files came from Downloads and were copied byte-for-byte. The adjacent `MfaVideo.tsx` references MP4/VTT URLs; it does not contain those assets. No identifiable original videos or caption files were found in the SafeSteps project folders or the frontend, backend and all-specs ZIP inventories. These exports contain specs and reference material, not the earlier video package. Past playback reports are not evidence for this build. Content approval is not recorded here.

| File under `public/videos/` | Bytes | SHA-256 of supplied file |
|---|---:|---|
| `mfa-introduction.txt` | 428 | `4035f44a0e8236e065c2e0a5302ddf7d8c9fcf8f42dbccc18c1aebd4421889b7` |
| `mfa-incorrect.txt` | 385 | `be3922fc677f0ab63c76deec557c0910f7693cf67632296198b4baecaf1b65d5` |
| `mfa-correct.txt` | 320 | `99724391e2c330b46aaf74ab21ce7aba974c10b1adf70d9a043979017dd0be13` |

## Local verification (28 November 2026)

- From the frontend root: `node_modules/.bin/tsx --test tests/media.test.ts` passed. The test checks each digest, all rendered transcript lines, the Continue control, transcript-only notice, absence of video/source/track nodes and a non-root asset base.
- A Vite 6.4.6 production fixture mounted the real `Practice` MFA lesson under `/training/`. Playwright drove local Chrome 158.0.8127.38 on macOS: introduction → practice → wrong fictional code → skip incorrect explanation → retry with inbox code → correct explanation → completion. Tab/Enter activated Continue or Skip without playing media. Each of the three plain-text URLs returned HTTP 200 and exactly the expected file contents. No MP4/VTT requests or uncaught JS errors were observed.
- At a 320 CSS-pixel viewport with reduced motion, the three explanation screens had no horizontal overflow and each had zero automated axe violations in that fixture. This is a scoped check, not a full-site WCAG audit, assistive-technology user test or production deployment test.

## Restoring the originals

1. Obtain the prior frontend release from its owner. Confirm provenance, publication permission and human review of the scripts, narration, captions and any significant visual information. Do not create substitute videos, infer timestamps from the transcripts, or use unrelated files.
2. For each verified stage, stage the matching `public/videos/mfa-{stage}.mp4` and `.vtt` in a local review build. Keep the supplied `.txt` available. Opt in only that stage in `captionedStages` in `src/MfaMedia.tsx`. An incomplete or unreviewed stage stays transcript-only.
3. Update the media regression test for the restored stage: require a named native player with controls, no autoplay, the corresponding English caption track and a complete visible text equivalent. Keep the no-player assertions for missing stages.
4. Test the production build under its deployment subpath. Verify the actual MP4 and WebVTT responses (not an HTML fallback), successful decoding, keyboard play/pause/seek/replay and skip, and read the captions while listening to check timing, accuracy and coverage. Confirm intro, wrong and correct branches select the right asset. Block each media URL in turn: the lesson must still show its transcript and allow progression. Record browser, hashes, reviewer, date and actual outcomes before release. Playback and caption alignment remain unverified until then.
