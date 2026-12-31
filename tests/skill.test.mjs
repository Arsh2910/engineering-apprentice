import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { loadCatalog, getTicket } from '../.agents/skills/engineering-apprentice/scripts/labs.mjs';
import { summarizeOrders } from '../.agents/skills/engineering-apprentice/diagnostics/order-summary.mjs';
import { permittedAssistance } from '../.agents/skills/engineering-apprentice/scripts/guidance.mjs';

const skill = new URL('../.agents/skills/engineering-apprentice/', import.meta.url);
test('skill frontmatter and referenced files exist', () => {
  const text = readFileSync(new URL('SKILL.md', skill), 'utf8');
  assert.match(text, /^---\r?\nname: engineering-apprentice\r?\ndescription: .+\r?\n---/);
  for (const [, path] of text.matchAll(/`((?:references|labs|scripts)\/[^`]+)`/g)) assert.ok(existsSync(new URL(path, skill)), path);
  for (const entry of loadCatalog()) {
    assert.equal(getTicket(entry.id).id, entry.id);
    assert.ok(existsSync(new URL(`labs/${entry.lab}/README.md`, skill)));
    assert.ok(existsSync(new URL(`labs/${entry.lab}/evaluator/`, skill)));
  }
  assert.throws(() => getTicket('unknown'));
});

test('diagnostic supports concrete behavior checks', () => {
  assert.deepEqual(summarizeOrders([]), { count: 0, totalCents: 0 });
  assert.deepEqual(summarizeOrders([{ status: 'complete', totalCents: 120 }, { status: 'pending', totalCents: 500 }]), { count: 1, totalCents: 120 });
});

test('assistance changes by mode without revealing a solution implicitly', () => {
  assert.equal(permittedAssistance({ mode: 'independent', requested: 3 }), 0);
  assert.equal(permittedAssistance({ mode: 'guided', requested: 3, previous: 1 }), 2);
  assert.equal(permittedAssistance({ mode: 'collaborative', requested: 3 }), 3);
  assert.equal(permittedAssistance({ mode: 'independent', revealRequested: true }), 4);
});
