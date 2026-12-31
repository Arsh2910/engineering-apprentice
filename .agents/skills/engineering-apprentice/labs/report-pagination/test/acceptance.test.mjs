import test from 'node:test';
import assert from 'node:assert/strict';
import { listPage } from '../src/page.mjs';

test('ties survive a page boundary', () => {
  const reports = [{ id: 'c', createdAt: 1 }, { id: 'b', createdAt: 2 }, { id: 'a', createdAt: 2 }];
  const first = listPage(reports, 1);
  const second = listPage(reports, 1, first.next);
  const third = listPage(reports, 1, second.next);
  assert.deepEqual([...first.items, ...second.items, ...third.items].map(r => r.id), ['a', 'b', 'c']);
  assert.equal(third.next, null);
});
