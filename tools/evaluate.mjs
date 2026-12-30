import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const dimensions = ['investigation', 'comprehension', 'decisions', 'implementation', 'testing', 'ai-verification', 'interview'];
const levels = ['unassessed', 'developing', 'demonstrated'];
const modes = ['independent', 'guided', 'collaborative'];
const text = value => typeof value === 'string' && value.trim().length > 0;
const assistance = value => Number.isInteger(value) && value >= 0 && value <= 4;

export function validateSession(session) {
  const errors = [];
  if (!session || typeof session !== 'object') return ['Session must be an object'];
  if (!text(session.ticket)) errors.push('ticket is required');
  if (!modes.includes(session.mode)) errors.push('invalid mode');
  if (!Array.isArray(session.activities)) errors.push('activities must be an array');
  else session.activities.forEach((activity, i) => {
    if (!text(activity?.name) || !assistance(activity?.assistance)) errors.push(`activity ${i}: name and assistance 0–4 required`);
  });
  const seen = new Set();
  if (!Array.isArray(session.assessments)) errors.push('assessments must be an array');
  else session.assessments.forEach((assessment, i) => {
    if (!dimensions.includes(assessment?.dimension) || seen.has(assessment?.dimension)) errors.push(`assessment ${i}: invalid or duplicate dimension`);
    seen.add(assessment?.dimension);
    if (!levels.includes(assessment?.level)) errors.push(`assessment ${i}: invalid level`);
    if (assessment?.level !== 'unassessed' && (!text(assessment?.evidence) || !text(assessment?.source) || !text(assessment?.rationale) || !['low', 'medium', 'high'].includes(assessment?.confidence))) errors.push(`assessment ${i}: evidence, source, rationale and confidence required`);
  });
  if (typeof session.transfer?.unseen !== 'boolean' || typeof session.transfer?.evidence !== 'string' || !assistance(session.transfer?.assistance)) errors.push('transfer requires unseen, evidence and assistance 0–4');
  if (session.transfer?.unseen && !text(session.transfer?.evidence)) errors.push('unseen transfer requires evidence');
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (!process.argv[2]) throw new Error('Usage: node tools/evaluate.mjs <session.json>');
    const session = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    const errors = validateSession(session);
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(JSON.stringify({ ticket: session.ticket, competencies: dimensions.map(dimension => session.assessments.find(a => a.dimension === dimension) ?? { dimension, level: 'unassessed' }), activities: session.activities, transfer: session.transfer }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
