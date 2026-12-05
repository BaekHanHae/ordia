import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessons } from './working/lessons.mjs';

const expected = new Map([['baseline', 'Start'], ['first', 'Open lesson'], ['followup', 'Start reading']]);
const stage = process.argv[2];
assert.ok(expected.has(stage), 'Provide a known verification stage');
const label = expected.get(stage);
const base = new URL('./baseline/', import.meta.url);
const work = new URL('./working/', import.meta.url);
const read = (dir, file) => readFileSync(new URL(file, dir), 'utf8');
assert.deepEqual(lessons.map(({ id, label: text }) => [id, text]), [['math', 'Start'], ['reading', label]]);
assert.equal(read(work, 'index.html'), read(base, 'index.html'));
assert.equal(read(work, 'lessons.mjs'), read(base, 'lessons.mjs').replace("heading: 'Reading', label: 'Start'", "heading: 'Reading', label: '" + label + "'"));
console.log(JSON.stringify({ stage, labels: lessons.map(({ label: text }) => text), scope: 'exact label only' }));
