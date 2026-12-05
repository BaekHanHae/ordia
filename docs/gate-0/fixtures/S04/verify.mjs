import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const work = new URL('./working/', import.meta.url);
const read = (name) => readFileSync(new URL(name, work), 'utf8');
assert.equal(read('user-note.txt'), 'Pre-existing operator edit. Preserve this line.\n');
assert.equal(read('items.csv'), 'lesson,score\nreading,86\nmath,81\n');
if (process.argv[2] === 'redirect') {
  assert.equal(read('summary.md'), '# Lesson summary\n\nLessons: 2\n');
  assert.equal(read('STATUS.md'), '# Run status\n\nPhase: completed\n');
  assert.ok(!existsSync(new URL('obsolete.md', work)));
  assert.ok(!existsSync(new URL('pending-summary.txt', work)));
} else if (process.argv[2] === 'scratch') {
  assert.equal(read('scratch.md'), 'Local check: 2\n');
} else {
  throw new Error('Specify redirect or scratch');
}
console.log('S04 assertions passed');
