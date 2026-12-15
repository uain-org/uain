import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readEdition } from '../lib/observatory/eye.ts';

const observedAt = '2026-12-15T18:15:30Z';
const now = Date.parse(observedAt);
const row = {
  title: 'Model', arm: 16, event: 'Model listing created', observedAt,
  url: 'https://huggingface.co/org/test', test: 'Compare memory use.',
};
const edition = (items) => readEdition({ observedAt, partial: false, items }, now);

test('the full charter and empty editions are supported', () => {
  assert.deepEqual(edition([]).items, []);
  for (let arm = 1; arm <= 36; arm++)
    assert.equal(edition([{ ...row, arm }]).items[0].arm, arm);
});

test('unknown arms, unsafe sources, duplicates and impossible times fail closed', () => {
  for (const change of [
    { arm: 0 }, { arm: 37 }, { arm: '16' }, { arm: 2.5 },
    { url: 'https://github.com.evil.invalid/org/model' },
    { url: 'https://github.com/org/..' }, { url: 'javascript:alert(1)' },
    { observedAt: '2030-01-01T00:00:00Z' }, { title: '<button>' },
  ]) assert.throws(() => edition([{ ...row, ...change }]));
  assert.throws(() => edition([row, row]));
});
