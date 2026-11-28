import { strict as assert } from 'node:assert';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import type { VideoStage } from '../src/contracts';

// Fingerprints of the supplied files, not of regenerated lesson copy.
const supplied: Record<VideoStage, string> = {
  introduction: '4035f44a0e8236e065c2e0a5302ddf7d8c9fcf8f42dbccc18c1aebd4421889b7',
  incorrect: 'be3922fc677f0ab63c76deec557c0910f7693cf67632296198b4baecaf1b65d5',
  correct: '99724391e2c330b46aaf74ab21ce7aba974c10b1adf70d9a043979017dd0be13',
};

test('each stage offers its complete supplied transcript without requiring a video or an interaction', async () => {
  const vite = await createServer({ base: '/training/', optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    for (const stage of Object.keys(supplied) as VideoStage[]) {
      const text = readFileSync(new URL(`../public/videos/mfa-${stage}.txt`, import.meta.url), 'utf8');
      assert.equal(createHash('sha256').update(text).digest('hex'), supplied[stage]);
      const { MfaMedia } = await vite.ssrLoadModule('/src/MfaMedia.tsx');
      const html = renderToStaticMarkup(createElement(MfaMedia, { stage, onContinue() {} }));
      for (const line of text.trim().split(/\r?\n/).filter(Boolean)) assert.ok(html.includes(line), line);
      assert.match(html, /<button[^>]*>Continue/);
      assert.match(html, /transcript only/i);
      assert.doesNotMatch(html, /<(video|source|track)\b/);
      assert.ok(html.includes(`/training/videos/mfa-${stage}.txt`));
    }
  } finally { await vite.close(); }
});
