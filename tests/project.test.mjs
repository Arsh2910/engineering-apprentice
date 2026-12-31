import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { inspectProject, reviewDiff, validateTicket } from '../.agents/skills/engineering-apprentice/scripts/project.mjs';

test('bounded inventory reports actual manifest metadata', () => {
  const dir = mkdtempSync(join(tmpdir(), 'apprentice-project-'));
  try {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ main: 'main.js', scripts: { test: 'node --test' }, dependencies: { example: '1' } }));
    mkdirSync(join(dir, 'node_modules'));
    writeFileSync(join(dir, 'main.js'), 'export const value = 1;');
    const result = inspectProject(dir);
    assert.deepEqual(result.node, { main: 'main.js', scripts: ['test'], dependencies: ['example'], devDependencies: [] });
    assert.ok(result.paths.includes('main.js'));
    assert.ok(!result.paths.some(p => p.includes('node_modules')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('review includes staged and unstaged changes and reports non-repositories', () => {
  const dir = mkdtempSync(join(tmpdir(), 'apprentice-diff-'));
  try {
    assert.notEqual(reviewDiff(dir).status.exitCode, 0);
    const git = (...args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    assert.equal(git('init', '-q').status, 0);
    writeFileSync(join(dir, 'example.txt'), 'first\n');
    assert.equal(git('add', 'example.txt').status, 0);
    writeFileSync(join(dir, 'example.txt'), 'second\n');
    const result = reviewDiff(dir);
    assert.equal(result.status.exitCode, 0);
    assert.match(result.diffs[0].output, /second/);
    assert.match(result.diffs[1].output, /first/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('ticket validation requires concrete evidence and acceptance criteria', () => {
  const ticket = JSON.parse(readFileSync(new URL('../templates/project-ticket.json', import.meta.url)));
  assert.ok(validateTicket(ticket).length > 0);
  for (const key of ['requirements', 'constraints', 'acceptance', 'tools', 'evaluation']) ticket[key] = ['Observed behavior'];
  ticket.evidence = [{ path: 'src/main.js', observation: 'Returns an empty list for empty input' }];
  assert.deepEqual(validateTicket(ticket), []);
});
