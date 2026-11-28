import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPracticeEmailAddress } from '../src/lessons/registrationValidation';

test('practice account email accepts only the example.com domain', () => {
  for (const email of ['moonfox@example.com', 'MoonFox@EXAMPLE.COM', 'a+b@example.com']) {
    assert.equal(isPracticeEmailAddress(email), true, email);
  }
  for (const email of [
    'moonfox@gmail.com', 'moonfox@example.org', 'moonfox@mail.example.com',
    'moonfox@example.com.attacker.test', 'moonfox@sub.example.com',
    'moonfox @example.com', 'moonfox@example.com ', '@example.com',
  ]) {
    assert.equal(isPracticeEmailAddress(email), false, email);
  }
});
