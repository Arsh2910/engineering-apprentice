import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { validateSession } from '../tools/evaluate.mjs';
import { DeliveryStore } from '../.agents/skills/engineering-apprentice/labs/job-delivery/src/store.mjs';
import { processJob } from '../.agents/skills/engineering-apprentice/labs/job-delivery/evaluator/reference-worker.mjs';

test('empty session is valid and unobserved dimensions remain unassessed', () => {
  const session = JSON.parse(readFileSync(new URL('../templates/session.json', import.meta.url)));
  assert.deepEqual(validateSession(session), []);
  const result = spawnSync(process.execPath, ['tools/evaluate.mjs', 'templates/session.json'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).competencies.length, 7);
  assert.ok(JSON.parse(result.stdout).competencies.every(c => c.level === 'unassessed'));
});

test('assessment requires evidence and valid independence', () => {
  const session = { ticket: 'a', mode: 'guided', activities: [{ name: 'trace', assistance: 5 }], assessments: [{ dimension: 'testing', level: 'demonstrated' }], transfer: { unseen: true, evidence: '', assistance: 0 } };
  assert.equal(validateSession(session).length, 3);
  session.activities[0].assistance = 2;
  session.assessments[0] = { dimension: 'testing', level: 'demonstrated', evidence: 'Added a retry test', source: 'test/acceptance.test.mjs', rationale: 'Checks duplicate records', confidence: 'medium' };
  session.transfer.evidence = 'Explained the lost acknowledgment';
  assert.deepEqual(validateSession(session), []);
});

test('reference handles failed acknowledgment and distinct jobs', () => {
  const store = new DeliveryStore();
  const job = { id: 'a', report: 'weekly' };
  assert.throws(() => processJob(job, store, () => { throw new Error('lost'); }));
  const ack = [];
  processJob(job, store, id => ack.push(id));
  processJob({ id: 'b', report: 'monthly' }, store, id => ack.push(id));
  assert.deepEqual(store.records().map(r => r.jobId), ['a', 'b']);
  assert.deepEqual(ack, ['a', 'b']);
});

test('installer previews, copies each layout and refuses overwrite', () => {
  const root = mkdtempSync(join(tmpdir(), 'apprentice-test-'));
  try {
    const run = (...args) => spawnSync(process.execPath, ['tools/install.mjs', ...args], { encoding: 'utf8' });
    for (const [platform, folder] of [['codex', '.agents'], ['opencode', '.opencode'], ['claude', '.claude']]) {
      const target = join(root, folder, 'skills', 'engineering-apprentice', 'SKILL.md');
      assert.equal(run(platform, root).status, 0);
      assert.equal(existsSync(target), false);
      const installed = run(platform, root, '--write');
      assert.equal(installed.status, 0, installed.stderr);
      assert.match(readFileSync(target, 'utf8'), /^---\nname: engineering-apprentice\ndescription: /);
      assert.notEqual(run(platform, root, '--write').status, 0);
      writeFileSync(target, 'previous version');
      const upgrade = run(platform, root, '--upgrade');
      assert.equal(upgrade.status, 0, upgrade.stderr);
      const backup = readdirSync(join(root, folder)).find(n => n.startsWith('engineering-apprentice-backup-'));
      assert.ok(backup);
      assert.equal(readFileSync(join(root, folder, backup, 'SKILL.md'), 'utf8'), 'previous version');
      assert.match(readFileSync(target, 'utf8'), /^---\nname: engineering-apprentice/);
    }
    assert.notEqual(run('unknown', root).status, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
