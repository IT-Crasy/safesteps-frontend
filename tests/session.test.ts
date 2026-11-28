import assert from 'node:assert/strict';
import test from 'node:test';
import { sessionReducer, freshSession, routeFor } from '../src/session';

test('completion is unique and immutable; reset clears every session setting', () => {
  const initial = freshSession();
  const once = sessionReducer(initial, {type:'complete', id:'mfa'});
  assert.deepEqual(initial.done, []);
  assert.deepEqual(sessionReducer(once, {type:'complete', id:'mfa'}).done, ['mfa']);
  const after = sessionReducer(sessionReducer(sessionReducer(once, {type:'before', value:2}), {type:'after', value:4}), {type:'text', value:true});
  assert.deepEqual(sessionReducer(after, {type:'reset'}), initial);
});
test('unknown hashes safely return home', () => {
  assert.equal(routeFor('#recovery'), 'recovery');
  assert.equal(routeFor('#unexpected'), 'home');
});
