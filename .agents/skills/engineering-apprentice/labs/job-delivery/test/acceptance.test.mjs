import test from 'node:test';
import assert from 'node:assert/strict';
import { DeliveryStore } from '../src/store.mjs';
import { processJob } from '../src/worker.mjs';

test('retry after acknowledgment failure records one delivery', () => {
  const store = new DeliveryStore();
  const job = { id: 'a', report: 'weekly' };
  assert.throws(() => processJob(job, store, () => { throw new Error('ack lost'); }), /ack lost/);
  const acknowledgments = [];
  processJob(job, store, id => acknowledgments.push(id));
  assert.deepEqual(store.records(), [{ jobId: 'a', report: 'weekly' }]);
  assert.deepEqual(acknowledgments, ['a']);
});

test('distinct jobs still deliver independently', () => {
  const store = new DeliveryStore();
  for (const id of ['a', 'b']) processJob({ id, report: 'weekly' }, store, () => {});
  assert.deepEqual(store.records().map(record => record.jobId), ['a', 'b']);
});
