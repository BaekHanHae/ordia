import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectStagedDocument } from '../lib/browser/ordia-auto-preview.js';

const doc = (name = 'reports/result.md', staging_text = '한글 <b>문자 그대로</b>') => ({name, staging_text, kind: 'new'});
const detail = (diff = [doc()], overrides = {}) => ({status:'finished', rc:0, mode:'act', diff, ...overrides});

test('one new or modified text snapshot is returned, never a URL', () => {
  assert.deepEqual(selectStagedDocument(detail()), {name:'reports/result.md', text:'한글 <b>문자 그대로</b>'});
  assert.deepEqual(selectStagedDocument(detail([{...doc('summary.TXT'),kind:'modified'},doc('page.html')])),
    {name:'summary.TXT',text:'한글 <b>문자 그대로</b>'});
});
test('more than one document is ambiguous, even if one is unusable', () => {
  assert.equal(selectStagedDocument(detail([doc(),doc('summary.txt','')])),undefined);
});
test('successful execution is required even if the host says finished', () => {
  for (const overrides of [{rc:1},{rc:null},{error:'runner failed'},{persist_error:'not persisted'},{status:'running'},{status:'stopped'},{status:'confirmed'},{mode:'plan'}]) {
    assert.equal(selectStagedDocument(detail(undefined,overrides)),undefined);
  }
});
test('ignored kinds, unsupported formats and non-file references do not render', () => {
  for (const item of [doc('/private/x.txt'),doc('report/../x.txt'),doc('https://example.invalid/x.md'),doc('reports/.hidden/x.md'),
    doc('summary.pdf'),{...doc(),kind:'refused'},{...doc(),kind:'unchanged'},{...doc(),memory_proposal:true}]) {
    assert.equal(selectStagedDocument(detail([item])),undefined);
  }
});
test('empty, invalid or possibly truncated snapshots require manual Result', () => {
  for (const text of ['', ' ', 'x'.repeat(20_000), 'bad\x00binary', 'bad\ufffdutf8']) {
    assert.equal(selectStagedDocument(detail([doc('report.md',text)])),undefined);
  }
});
