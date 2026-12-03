// A real run found the backend IC citing design IDs in code and tests (`// SEC-1`, `(D-22)`)
// in every run, though its definition said not to: the rule sat at the bottom of a list of
// process notes. These pin where it is now and who checks it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ET = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins', 'engineering-team', 'agents');
const read = (n) => readFileSync(join(ET, `${n}.md`), 'utf8');

test('both ICs carry the shared rule, in their working agreements and not under process friction', () => {
  for (const name of ['ic-generalist', 'ic-specialist-backend']) {
    const s = read(name);
    assert.match(s, /<!-- shared:design-ids -->/, name);
    assert.match(s, /search the files you changed with the Grep tool/, name);
    const rule = s.indexOf('shared:design-ids');
    const friction = s.indexOf('## Process friction');
    assert.ok(friction < 0 || rule < friction, `${name}: the rule comes before "Process friction"`);
  }
});

test('the code-reviewer treats design IDs in code as a finding', () => {
  assert.match(read('code-reviewer'), /\*\*Design IDs in the code\.\*\*[\s\S]*is a finding/);
});

test('the tech lead briefs ICs in words, with the ID as a pointer', () => {
  assert.match(read('tech-lead'), /state each requirement or control in words and put its ID after it as a pointer/);
});
