import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { VideoStage } from '../src/contracts';

// Fingerprints of the supplied files, not of regenerated lesson copy.
const headings: Record<VideoStage, string> = {
  introduction: 'Before the security check',
  incorrect: 'Check the practice code',
  correct: 'Security check complete',
};

// Fingerprints of the supplied MP4s, so a swapped or re-encoded asset is
// caught before it reaches a learner. Captions are burned into these files.
const video: Record<VideoStage, string> = {
  introduction: '22054103e674e7c0915e8af0b58dd99d633baa0853a45e88cb8f3ca03268e4a6',
  incorrect: '87f10e08d09e3ddcf6e64f035881a8940d80b40f787974b7dc1c93353f2901fd',
  correct: '1ed99d632cc7bbc469643930c934180e8252564e90a917945c36b1f021ad8a17',
};

const supplied: Record<VideoStage, string> = {
  introduction: '4035f44a0e8236e065c2e0a5302ddf7d8c9fcf8f42dbccc18c1aebd4421889b7',
  incorrect: 'be3922fc677f0ab63c76deec557c0910f7693cf67632296198b4baecaf1b65d5',
  correct: '99724391e2c330b46aaf74ab21ce7aba974c10b1adf70d9a043979017dd0be13',
};

test('each stage plays its open-captioned video and still shows the complete supplied transcript', async () => {
  const vite = await createServer({ base: '/training/', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    for (const stage of Object.keys(supplied) as VideoStage[]) {
      const text = readFileSync(new URL(`../public/videos/mfa-${stage}.txt`, import.meta.url), 'utf8');
      assert.equal(createHash('sha256').update(text).digest('hex'), supplied[stage]);
      const mp4 = readFileSync(new URL(`../public/videos/mfa-${stage}.mp4`, import.meta.url));
      assert.equal(createHash('sha256').update(mp4).digest('hex'), video[stage], `mfa-${stage}.mp4 changed`);
      const { MfaMedia } = await vite.ssrLoadModule('/src/MfaMedia.tsx');
      const html = renderToStaticMarkup(createElement(MfaMedia, { stage, onContinue() {} }));
      for (const line of text.trim().split(/\r?\n/).filter(Boolean)) assert.ok(html.includes(line), line);
      assert.match(html, /<button[^>]*>Continue/);

      // A native player the learner starts themselves.
      assert.match(html, /<video\b/, 'the stage must offer its video');
      assert.match(html, /\bcontrols\b/, 'the player must expose native controls');
      assert.doesNotMatch(html, /\bautoplay\b/, 'nothing may start playing on its own');
      assert.doesNotMatch(html, /\bmuted\b/, 'the narration must not be silenced by default');
      assert.ok(html.includes(`src="/training/videos/mfa-${stage}.mp4"`), 'player uses the deployment base path');
      assert.ok(html.includes(`aria-label="${headings[stage]}"`), 'the player is named');

      // Captions are burned into these MP4s, so there is no separate track to
      // attach. Guessing timings to synthesise one would be worse than the
      // captions already in the picture.
      assert.doesNotMatch(html, /<track\b/, 'captions are open, not a side-car file');
      assert.match(html, /captions on screen/i, 'the learner is told captions are in the video');

      // The transcript remains the text equivalent and the offline fallback.
      assert.ok(html.includes(`/training/videos/mfa-${stage}.txt`));
    }
  } finally { await vite.close(); }
});
