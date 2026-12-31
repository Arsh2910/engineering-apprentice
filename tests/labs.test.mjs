import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

test('both reference implementations pass acceptance in isolated copies', () => {
  const dir = mkdtempSync(join(tmpdir(), 'apprentice-labs-'));
  try {
    for (const [lab, reference, target] of [['job-delivery', 'reference-worker.mjs', 'worker.mjs'], ['report-pagination', 'reference-page.mjs', 'page.mjs']]) {
      const source = fileURLToPath(new URL(`../.agents/skills/engineering-apprentice/labs/${lab}/`, import.meta.url));
      const copy = join(dir, lab);
      cpSync(source, copy, { recursive: true });
      copyFileSync(join(copy, 'evaluator', reference), join(copy, 'src', target));
      const result = spawnSync(process.execPath, ['--test', 'test/baseline.test.mjs', 'test/acceptance.test.mjs'], { cwd: copy, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stdout + result.stderr);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
