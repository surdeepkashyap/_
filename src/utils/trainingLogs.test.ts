import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TRAINING_JOBS,
  appendTrainingLog,
  createInitialTrainingLogs,
  generateTrainingLogEntry,
} from './trainingLogs.ts';

test('createInitialTrainingLogs seeds systemd boot line and ordered epoch metrics', () => {
  const logs = createInitialTrainingLogs('clinical-bert', 6);
  assert.equal(logs.length, 6);
  assert.equal(logs[0].level, 'OK');
  assert.ok(logs[0].segments.some((s) => s.text.includes('systemd[1]')));
  assert.equal(logs[1].level, 'EPOCH');
  assert.equal(logs[5].level, 'VAL');
});

test('appendTrainingLog bounds ring buffer to maxLines and cycles jobs cleanly', () => {
  let logs = createInitialTrainingLogs(TRAINING_JOBS[1].id, 4);
  for (let step = 4; step < 30; step++) {
    logs = appendTrainingLog(logs, TRAINING_JOBS[1].id, step, 12);
  }
  assert.equal(logs.length, 12);
  assert.equal(logs[logs.length - 1].id, 29);

  const ckpt = generateTrainingLogEntry('rag-rerank', 7);
  assert.equal(ckpt.level, 'CKPT');
  assert.ok(ckpt.segments.some((s) => s.text.includes('/var/ml/ckpt/rag-rerank')));
});
