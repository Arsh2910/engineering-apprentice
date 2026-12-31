import test from 'node:test';
import assert from 'node:assert/strict';
import { listPage } from '../src/page.mjs';

test('pages distinct timestamps without mutating input', () => {
  const reports = [{ id: 'b', createdAt: 1 }, { id: 'a', createdAt: 2 }];
  const first = listPage(reports, 1);
  assert.deepEqual(first.items.map(x => x.id), ['a']);
  const second = listPage(reports, 1, first.next);
  assert.deepEqual(second.items.map(x => x.id), ['b']);
  assert.equal(second.next, null);
  assert.deepEqual(reports.map(x => x.id), ['b', 'a']);
});
