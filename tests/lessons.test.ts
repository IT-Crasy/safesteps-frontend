import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextPracticeCode } from '../src/practiceCode.ts';

test('replacement practice codes have six digits and do not repeat, including across wrap-around', () => {
  let code = '999999';
  const seen = new Set([code]);
  for (let n = 0; n < 100; n++) {
    code = nextPracticeCode(code);
    assert.match(code, /^\d{6}$/);
    assert.ok(!seen.has(code));
    seen.add(code);
  }
});
