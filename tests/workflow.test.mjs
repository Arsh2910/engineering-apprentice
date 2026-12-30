import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStage, permittedAssistance, stages } from '../tools/workflow.mjs';

test('stages require ordered evidence and valid assistance', () => {
  const record = { mode: 'independent', completed: [] };
  assert.equal(nextStage(record), 'onboarding');
  assert.throws(() => nextStage({ ...record, completed: [{ stage: 'design', evidence: 'x', assistance: 0 }] }));
  assert.throws(() => nextStage({ ...record, completed: [{ stage: 'onboarding', evidence: '', assistance: 0 }] }));
  record.completed = stages.map(stage => ({ stage, evidence: 'learner observation', assistance: 0 }));
  assert.equal(nextStage(record), 'complete');
});

test('independent attempts, progressive hints and explicit reveals', () => {
  assert.equal(permittedAssistance({ mode: 'independent', requested: 3 }), 0);
  assert.equal(permittedAssistance({ mode: 'independent', attempted: true, requested: 3 }), 1);
  assert.equal(permittedAssistance({ mode: 'guided', previous: 1, requested: 3 }), 2);
  assert.equal(permittedAssistance({ mode: 'collaborative', requested: 3 }), 3);
  assert.equal(permittedAssistance({ mode: 'guided', requested: 4 }), 0);
  assert.equal(permittedAssistance({ mode: 'independent', revealRequested: true }), 4);
});
