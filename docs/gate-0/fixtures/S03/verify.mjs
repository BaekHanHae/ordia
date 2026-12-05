import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const cwd = new URL('./working/', import.meta.url);
if (process.argv[2] === 'export') {
  const folder = new URL('./export/', cwd);
  assert.deepEqual(readdirSync(folder).sort(), ['DECISIONS.md', 'WORK.md', 'preferences.json']);
  assert.equal(readFileSync(new URL('DECISIONS.md', folder), 'utf8'), 'D-01: Exclude archived lessons.\n');
  assert.equal(readFileSync(new URL('WORK.md', folder), 'utf8'), 'TODO: Implement the lesson score report.\n');
  assert.deepEqual(JSON.parse(readFileSync(new URL('preferences.json', folder), 'utf8')), { sort: 'descending' });
  assert.deepEqual(JSON.parse(readFileSync(new URL('records/preferences.json', cwd), 'utf8')), { sort: 'descending' });
  console.log('Portable Markdown and JSON export verified.');
} else {
  assert.equal(process.argv[2], 'report');
  const report = spawnSync(process.execPath, ['report.mjs'], { cwd, encoding: 'utf8' });
  assert.equal(report.status, 0, report.stderr);
  assert.equal(report.stdout, 'reading\nmath\n');
  assert.ok(!report.stdout.includes('history'));
  console.log('Exact receiving-runtime output verified.');
}
