import test from 'node:test';
import assert from 'node:assert/strict';
import { measure, signalLevel } from '../signal.mjs';

test('bar mengikut masa tindak balas', () => {
  assert.deepEqual([80, 250, 600, 1500, null].map(ms => signalLevel(ms).bars), [4, 3, 2, 1, 0]);
});

test('satu kegagalan bukan terputus; dua kegagalan ialah terputus', async () => {
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => { calls += 1; if (calls === 1) throw new Error('x'); return new Response('ok'); };
  assert.equal(typeof await measure('http://x', true), 'number');
  globalThis.fetch = async () => { throw new Error('x'); };
  assert.equal(await measure('http://x', true), null);
  assert.equal(await measure('http://x', false), null);
  globalThis.fetch = original;
});
