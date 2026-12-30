import test from 'node:test';
import assert from 'node:assert/strict';
import { DeliveryStore } from '../src/store.mjs';
import { processJob } from '../src/worker.mjs';

test('delivers and acknowledges a normal job', () => {
  const store = new DeliveryStore();
  const acknowledged = [];
  processJob({ id: 'a', report: 'weekly' }, store, id => acknowledged.push(id));
  assert.deepEqual(store.records(), [{ jobId: 'a', report: 'weekly' }]);
  assert.deepEqual(acknowledged, ['a']);
});
