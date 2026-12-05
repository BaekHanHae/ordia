import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countCompleted } from './lesson-count.mjs';

test('counts completed lessons among mixed items', () => {
  assert.equal(countCompleted([
    { completed: true },
    { completed: false },
    { completed: true },
  ]), 2);
});

test('returns zero when all items are incomplete', () => {
  assert.equal(countCompleted([
    { completed: false },
    { completed: false },
  ]), 0);
});

test('returns zero for empty input', () => {
  assert.equal(countCompleted([]), 0);
});
