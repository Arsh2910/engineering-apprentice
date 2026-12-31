import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createProfile, appendEvent, validateProfile, reportProfile, recommend } from '../.agents/skills/engineering-apprentice/scripts/learning.mjs';
import { listPage } from '../.agents/skills/engineering-apprentice/labs/report-pagination/evaluator/reference-page.mjs';

const learner = { experience: 'beginner', technologies: ['JavaScript'], domains: ['backend'], mode: 'independent', minutes: 45 };
const catalog = JSON.parse(readFileSync(new URL('../.agents/skills/engineering-apprentice/labs/catalog.json', import.meta.url)));
let counter = 0;
const event = fields => ({ id: `event-${++counter}`, date: '2026-12-30T12:00:00Z', ...fields });
const assign = (p, id) => appendEvent(p, event({ type: 'assignment', assignmentId: id, ticketId: `project-${id}`, origin: 'project', source: 'src/example.mjs', difficulty: 'standard', focus: 'testing' }));
const observation = (p, id, fields = {}) => appendEvent(p, event({ type: 'assessment', assignmentId: id, dimension: 'testing', level: 'demonstrated', assistance: 0, confidence: 'medium', evidence: 'Designed a boundary test', source: 'test notes', rationale: 'Checks the observed boundary', ...fields }));
const complete = (p, id) => {
  for (const name of ['investigation', 'design', 'attempt', 'verification', 'review', 'defence']) {
    p = appendEvent(p, event({ type: 'activity', assignmentId: id, name, assistance: 0, evidence: 'Synthetic test observation', source: 'fixture', ...(name === 'verification' ? { commands: [{ command: 'node --test', exitCode: 0, result: 'Fixture passed' }] } : {}) }));
  }
  p = appendEvent(p, event({ type: 'transfer', assignmentId: id, dimension: 'communication', level: 'demonstrated', assistance: 1, confidence: 'medium', evidence: 'Synthetic transfer explanation', source: 'fixture', rationale: 'Fixture evidence', unseen: true }));
  return appendEvent(p, event({ type: 'completion', assignmentId: id, outcome: 'completed', assistance: 0, evidence: 'Review completed', source: 'session notes' }));
};

test('beginner receives a foundation task and unobserved skills stay unassessed', () => {
  const p = createProfile(learner);
  assert.equal(reportProfile(p).competencies.filter(c => c.status === 'unassessed').length, 7);
  assert.equal(recommend(p, catalog).difficulty, 'foundation');
  assert.equal(recommend(p, catalog).ticketId, 'job-delivery');
});

test('intermediate learner with guided testing gets targeted support', () => {
  let p = createProfile({ ...learner, experience: 'intermediate' });
  p = assign(p, 'one');
  assert.equal(recommend(p, catalog).resume, 'one');
  p = observation(p, 'one', { level: 'developing', assistance: 2 });
  p = complete(p, 'one');
  const next = recommend(p, catalog);
  assert.equal(next.ticketId, 'report-pagination');
  assert.equal(next.focus, 'testing');
  assert.equal(next.mode, 'guided');
  assert.equal(next.difficulty, 'foundation');
});

test('experienced learner needs distinct independent evidence and unseen transfer', () => {
  let p = createProfile({ ...learner, experience: 'experienced' });
  p = complete(observation(assign(p, 'one'), 'one'), 'one');
  p = observation(assign(p, 'two'), 'two');
  assert.equal(reportProfile(p).competencies.find(c => c.dimension === 'testing').status, 'observed');
  p = appendEvent(p, event({ type: 'transfer', assignmentId: 'two', dimension: 'testing', level: 'demonstrated', assistance: 0, confidence: 'medium', evidence: 'Explained a new boundary', source: 'transfer notes', rationale: 'Applied the idea to new inputs', unseen: true }));
  p = complete(p, 'two');
  const c = reportProfile(p).competencies.find(c => c.dimension === 'testing');
  assert.equal(c.status, 'repeated-independent-evidence');
  assert.ok(c.change);
  assert.equal(recommend(p, catalog).difficulty, 'advanced');
  p = observation(p, 'two', { level: 'developing', assistance: 2 });
  assert.equal(reportProfile(p).competencies.find(c => c.dimension === 'testing').status, 'observed');
});

test('reject invalid or duplicate evidence and handle another language', () => {
  let p = createProfile({ ...learner, technologies: ['Python'] });
  assert.equal(recommend(p, catalog).ticketId, null);
  assert.throws(() => observation(p, 'missing'));
  p = assign(p, 'one');
  assert.throws(() => assign(p, 'one'));
  assert.throws(() => observation(p, 'one', { assistance: 7 }));
  assert.throws(() => appendEvent(p, event({ type: 'completion', assignmentId: 'one', outcome: 'completed', assistance: 0, evidence: 'x', source: 'x' })), /Missing cycle evidence/);
  assert.throws(() => appendEvent(p, event({ type: 'activity', assignmentId: 'one', name: 'verification', assistance: 0, evidence: 'x', source: 'x' })), /executed commands/);
  assert.throws(() => validateProfile({ ...p, version: 99 }));
});

test('guided activity cannot be reported as independent assessment', () => {
  let p = assign(createProfile(learner), 'one');
  p = appendEvent(p, event({ type: 'activity', assignmentId: 'one', name: 'investigation', assistance: 3, evidence: 'Detailed guidance provided', source: 'session' }));
  p = observation(p, 'one');
  assert.equal(reportProfile(p).competencies.find(c => c.dimension === 'testing').latestIndependent, false);
});

test('local CLI persists across processes and rejects invalid updates', () => {
  const dir = mkdtempSync(join(tmpdir(), 'learning-test-'));
  try {
    const file = join(dir, 'profile.json');
    const input = join(dir, 'input.json');
    const path = fileURLToPath(new URL('../.agents/skills/engineering-apprentice/scripts/learning.mjs', import.meta.url));
    const run = (...args) => spawnSync(process.execPath, [path, ...args], { encoding: 'utf8' });
    writeFileSync(input, JSON.stringify(learner));
    assert.equal(run('init', file, input).status, 0);
    assert.notEqual(run('init', file, input).status, 0);
    writeFileSync(input, JSON.stringify(event({ type: 'assignment', assignmentId: 'lab1', ticketId: 'job-delivery', origin: 'lab', difficulty: 'foundation', focus: 'investigation' })));
    assert.equal(run('add', file, input).status, 0);
    const before = readFileSync(file, 'utf8');
    assert.notEqual(run('add', file, input).status, 0);
    assert.equal(readFileSync(file, 'utf8'), before);
    const result = run('report', file);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).assignments.length, 1);
    assert.equal(JSON.parse(run('recommend', file).stdout).resume, 'lab1');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('pagination reference preserves ties, boundaries and input', () => {
  const rows = [{ id: 'b', createdAt: 2 }, { id: 'a', createdAt: 2 }, { id: 'c', createdAt: 1 }];
  const first = listPage(rows, 1);
  const second = listPage(rows, 1, first.next);
  const third = listPage(rows, 1, second.next);
  assert.deepEqual([...first.items, ...second.items, ...third.items].map(r => r.id), ['a', 'b', 'c']);
  assert.equal(third.next, null);
  assert.deepEqual(rows.map(r => r.id), ['b', 'a', 'c']);
  assert.deepEqual(listPage([], 1), { items: [], next: null });
});
