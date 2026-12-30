import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const stages = ['onboarding', 'diagnostic', 'repository', 'ticket', 'requirements', 'investigation', 'design', 'implementation', 'verification', 'review', 'interview', 'transfer', 'evaluation'];
const modes = ['independent', 'guided', 'collaborative'];
const present = value => typeof value === 'string' && value.trim().length > 0;

// A record is an ordered list of completed stages with learner evidence.
export function nextStage(record) {
  if (!record || !modes.includes(record.mode) || !Array.isArray(record.completed)) throw new Error('Valid mode and completed array required');
  if (record.completed.length > stages.length) throw new Error('Too many stages');
  record.completed.forEach((item, index) => {
    if (item?.stage !== stages[index] || !present(item.evidence)) throw new Error(`Stage ${index} must be ${stages[index]} with evidence`);
    if (!Number.isInteger(item.assistance) || item.assistance < 0 || item.assistance > 4) throw new Error(`Invalid assistance at stage ${index}`);
  });
  return stages[record.completed.length] ?? 'complete';
}

// The learner may explicitly request a solution in any mode.
export function permittedAssistance({ mode, attempted = false, requested = 0, revealRequested = false, previous = 0 }) {
  if (!modes.includes(mode) || !Number.isInteger(requested) || requested < 0 || requested > 4 || !Number.isInteger(previous) || previous < 0 || previous > 4) throw new Error('Invalid assistance request');
  if (revealRequested) return 4;
  if (requested === 4) return previous;
  if (mode === 'independent' && !attempted) return previous;
  if (mode === 'collaborative') return Math.max(previous, requested);
  return Math.max(previous, Math.min(requested, previous + 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!process.argv[2]) throw new Error('Usage: node tools/workflow.mjs <workflow-record.json>');
    console.log(nextStage(JSON.parse(readFileSync(process.argv[2], 'utf8'))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
