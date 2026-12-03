import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanTemplate, templatePattern, templateRoot, resultsMatcher, DEFAULT_RESULTS_PATH } from '../plugins/engineering-team/scripts/qa-layout.mjs';

test('a template becomes a pattern for the paths it can resolve to', () => {
  const p = templatePattern('plans/{epic}/{story}/{date}-{sha8}-results.md');
  assert.ok(p.test('plans/CLOUD-1/CLOUD-2/2026-11-18-ab12cd34-results.md'));
  assert.ok(!p.test('plans/CLOUD-1/2026-11-18-ab12cd34-results.md'), 'one folder short');
  assert.ok(!p.test('plans/CLOUD-1/CLOUD-2/2026-11-18-ab12-results.md'), 'sha8 is eight hex digits');
  assert.ok(!p.test('plans/CLOUD-1/CLOUD-2/2026-11-18-ab12cd34-resultsXmd'), 'the dot is literal');
  assert.ok(!p.test('plans/a/b/2026-11-18-ab12cd34-results.md/extra'), 'anchored');
});

test('the default results template is the layout the plugin always used', () => {
  assert.equal(DEFAULT_RESULTS_PATH, 'runs/{date}-{ticket}/report.md');
  const m = resultsMatcher(() => undefined);
  assert.ok(m.matches('runs/2026-10-12-X-1/report.md'));
  assert.ok(!m.matches('runs/2026-10-12-X-1/notes.md'));
  assert.equal(m.root, 'runs/');
});

test('an unusable template counts as unset', () => {
  for (const bad of ['', '/abs/x.md', '../x.md', 'a/../x.md', 'C:/x.md', 'plans/', 'plans/{nope}/x.md', 'plans/{epic/x.md', 'a//b.md']) {
    assert.equal(cleanTemplate(bad), null, bad);
  }
  assert.equal(cleanTemplate('./plans/{epic}/x.md'), 'plans/{epic}/x.md');
  assert.equal(resultsMatcher((k) => (k === 'qa_results_path' ? '../x/{date}.md' : undefined)).template, DEFAULT_RESULTS_PATH);
});

test('the folder a template starts in stops at the first token', () => {
  assert.equal(templateRoot('plans/{epic}/{story}/r.md'), 'plans/');
  assert.equal(templateRoot('{epic}/r.md'), '');
  assert.equal(templateRoot('a/b/{date}-r.md'), 'a/b/');
});

test('the matcher accepts the multi-story template and the old place alongside the main one', () => {
  const get = (k) => ({ qa_results_path: 'plans/{epic}/{story}/{date}-{sha8}-results.md', qa_multi_results_path: 'plans/{epic}/{date}-{sha8}-results.md' })[k];
  const m = resultsMatcher(get);
  assert.ok(m.matches('plans/E-1/S-1/2026-11-18-ab12cd34-results.md'));
  assert.ok(m.matches('plans/E-1/2026-11-18-ab12cd34-results.md'));
  assert.ok(m.matches('runs/2026-11-18-X/report.md'));
  assert.ok(!m.matches('plans/E-1/S-1/audit-plan.md'));
});
