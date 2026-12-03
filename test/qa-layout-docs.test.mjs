// The agents and setup read the QA layout keys from project.md. These pin the wording they
// depend on, as models-map.test.mjs does for the Models table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ET = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'engineering-team');
const read = (...p) => readFileSync(join(ET, ...p), 'utf8');

test('qa-specialist takes the layout from project.md and names every key and token', () => {
  const s = read('agents', 'qa-specialist.md');
  for (const key of ['qa_plan_path', 'qa_results_path', 'qa_multi_results_path']) assert.match(s, new RegExp(key));
  for (const token of ['{area}', '{ticket}', '{story}', '{epic}', '{date}', '{sha8}']) assert.ok(s.includes(token), token);
  assert.match(s, /never hard-code a path/);
  assert.match(s, /headed by the path it is saved at/);
});

test('the tech lead checks the report is where the layout says and links by permalink when asked', () => {
  const s = read('agents', 'tech-lead.md');
  assert.match(s, /qa_results_path/);
  assert.match(s, /qa_ticket_links: true/);
  assert.match(s, /blob\/<sha>\/<path>/);
  assert.match(s, /Push before you link/);
});

test('the project template documents the keys, commented out so the defaults apply', () => {
  const s = read('templates', 'team', 'project.md');
  for (const key of ['qa_plan_path', 'qa_results_path', 'qa_multi_results_path', 'qa_ticket_links']) assert.match(s, new RegExp(`^#\\s+${key}:`, 'm'), key);
});

test('init-team asks about layout, existing trees and ticket links, and scaffolds only what applies', () => {
  const s = read('skills', 'init-team', 'SKILL.md');
  assert.match(s, /How the QA team organizes plans and results/);
  assert.match(s, /whether anyone maintains it/);
  assert.match(s, /`qa_ticket_links: true`/);
  assert.match(s, /copy only `INDEX\.md`, `scripts\/` and `fixtures\/`/);
});
