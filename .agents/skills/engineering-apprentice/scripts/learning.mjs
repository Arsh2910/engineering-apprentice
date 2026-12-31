import { readFileSync, writeFileSync, renameSync, unlinkSync, openSync, closeSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadCatalog } from './labs.mjs';

export const dimensions = ['investigation', 'comprehension', 'decisions', 'implementation', 'testing', 'ai-verification', 'communication'];
const levels = ['developing', 'demonstrated'];
const difficulties = ['foundation', 'standard', 'advanced'];
const modes = ['independent', 'guided', 'collaborative'];
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const strings = x => Array.isArray(x) && x.every(nonempty);
const assistance = x => Number.isInteger(x) && x >= 0 && x <= 4;
function requireThat(condition, message) { if (!condition) throw new Error(message); }

export function createProfile(details) {
  requireThat(details && nonempty(details.experience) && strings(details.technologies) && strings(details.domains), 'Experience, technologies and domains required');
  requireThat(modes.includes(details.mode), 'Invalid assistance mode');
  requireThat(Number.isInteger(details.minutes) && details.minutes > 0, 'Positive available minutes required');
  return { version: 1, learner: { experience: details.experience, technologies: details.technologies, domains: details.domains, mode: details.mode, minutes: details.minutes }, events: [] };
}

export function appendEvent(profile, event) {
  requireThat(profile?.version === 1 && Array.isArray(profile.events), 'Unsupported profile');
  requireThat(event && nonempty(event.id) && nonempty(event.date) && Number.isFinite(Date.parse(event.date)), 'Event id and valid date required');
  requireThat(!profile.events.some(e => e.id === event.id), 'Duplicate event id');
  if (event.type === 'assignment') {
    requireThat(nonempty(event.assignmentId) && !profile.events.some(e => e.type === 'assignment' && e.assignmentId === event.assignmentId), 'Unique assignment id required');
    requireThat(nonempty(event.ticketId) && ['lab', 'project', 'diagnostic'].includes(event.origin) && difficulties.includes(event.difficulty) && dimensions.includes(event.focus), 'Invalid assignment details');
    if (event.origin === 'project') requireThat(nonempty(event.source), 'Project assignment needs a verified source reference');
  } else {
    requireThat(profile.events.some(e => e.type === 'assignment' && e.assignmentId === event.assignmentId), 'Unknown assignment');
    requireThat(nonempty(event.evidence) && nonempty(event.source) && assistance(event.assistance), 'Evidence, source and assistance 0–4 required');
    if (event.type === 'assessment' || event.type === 'transfer') {
      requireThat(dimensions.includes(event.dimension) && levels.includes(event.level) && ['low', 'medium', 'high'].includes(event.confidence) && nonempty(event.rationale), 'Invalid assessment');
      if (event.type === 'transfer') requireThat(typeof event.unseen === 'boolean', 'Transfer must state whether it was unseen');
    } else if (event.type === 'completion') {
      requireThat(['completed', 'partial'].includes(event.outcome), 'Invalid completion outcome');
      if (event.outcome === 'completed') {
        const missing = completionReadiness(profile, event.assignmentId);
        requireThat(!missing.length, `Missing cycle evidence: ${missing.join(', ')}`);
      }
    } else {
      requireThat(event.type === 'activity' && nonempty(event.name), 'Invalid event type or activity name');
      if (event.name === 'verification') requireThat(Array.isArray(event.commands) && event.commands.length > 0 && event.commands.every(c => nonempty(c.command) && Number.isInteger(c.exitCode) && nonempty(c.result)), 'Verification needs executed commands, exit codes and results');
    }
  }
  return { ...profile, events: [...profile.events, structuredClone(event)] };
}

export function completionReadiness(profile, assignmentId) {
  const assignment = profile.events.find(e => e.type === 'assignment' && e.assignmentId === assignmentId);
  if (!assignment) return ['assignment'];
  const events = profile.events.filter(e => e.assignmentId === assignmentId);
  if (assignment.origin === 'diagnostic') return events.some(e => e.type === 'assessment' || e.type === 'activity') ? [] : ['diagnostic observation'];
  const required = ['investigation', 'design', 'attempt', 'verification', 'review', 'defence'];
  const missing = required.filter(name => !events.some(e => e.type === 'activity' && e.name === name));
  if (!events.some(e => e.type === 'transfer' && e.unseen)) missing.push('unseen transfer');
  if (!events.some(e => e.type === 'assessment')) missing.push('assessment');
  return missing;
}

export function validateProfile(profile) {
  requireThat(profile?.version === 1 && Array.isArray(profile.events), 'Unsupported profile');
  let checked = createProfile(profile.learner);
  for (const event of profile.events) checked = appendEvent(checked, event);
  return checked;
}

export function reportProfile(input) {
  const profile = validateProfile(input);
  const independentObservation = event => event.level === 'demonstrated' && event.assistance === 0 && event.confidence !== 'low' && (event.type === 'transfer' ? event.unseen : !profile.events.some(e => e.type === 'activity' && e.assignmentId === event.assignmentId && e.assistance > 0));
  const competencies = dimensions.map(dimension => {
    const history = profile.events.filter(e => ['assessment', 'transfer'].includes(e.type) && e.dimension === dimension);
    const independent = history.filter(independentObservation);
    const assignments = [...new Set(independent.map(e => e.assignmentId))];
    const transfer = independent.some(e => e.type === 'transfer' && e.unseen);
    const latest = history.at(-1) ?? null;
    const latestIndependent = latest ? independentObservation(latest) : false;
    const status = !history.length ? 'unassessed' : assignments.length >= 2 && transfer && latestIndependent ? 'repeated-independent-evidence' : 'observed';
    const previous = history.slice(0, -1).findLast(e => e.assignmentId !== latest?.assignmentId) ?? null;
    const change = previous ? { previous: previous.id, current: latest.id, assistanceBefore: previous.assistance, assistanceNow: latest.assistance, levelBefore: previous.level, levelNow: latest.level } : null;
    return { dimension, status, latest, latestIndependent, change, independentAssignments: assignments, history };
  });
  return { learner: profile.learner, assignments: profile.events.filter(e => e.type === 'assignment'), completions: profile.events.filter(e => e.type === 'completion'), competencies, strengths: competencies.filter(c => c.status === 'repeated-independent-evidence').map(c => c.dimension), observedGaps: competencies.filter(c => c.latest?.level === 'developing').map(c => c.dimension), assistanceHistory: profile.events.filter(e => e.type !== 'assignment').map(({ assignmentId, type, assistance, source }) => ({ assignmentId, type, assistance, source })) };
}

export function recommend(input, catalog) {
  const report = reportProfile(input);
  requireThat(Array.isArray(catalog) && catalog.length > 0, 'Lab catalog required');
  const latestAssignment = report.assignments.at(-1);
  if (latestAssignment && !report.completions.some(c => c.assignmentId === latestAssignment.assignmentId && c.outcome === 'completed')) {
    return { resume: latestAssignment.assignmentId, ticketId: latestAssignment.ticketId, focus: latestAssignment.focus, difficulty: latestAssignment.difficulty, mode: report.learner.mode, rationale: 'Finish or explicitly close the current assignment before starting another.' };
  }
  const ordered = [...report.competencies].sort((a, b) => {
    const rank = c => c.latest?.level === 'developing' ? 0 : c.status === 'repeated-independent-evidence' ? 1 : c.status === 'observed' ? 2 : 3;
    return rank(a) - rank(b);
  });
  const familiar = report.learner.technologies.map(t => t.toLowerCase());
  if (familiar.length && !familiar.some(t => ['javascript', 'typescript', 'js', 'ts', 'node.js', 'node'].includes(t))) {
    return { ticketId: null, focus: ordered[0].dimension, rationale: 'Bundled labs use JavaScript. Offer a project ticket in the learner’s familiar stack or ask whether they want to use a lab.' };
  }
  for (const competency of ordered) {
    const candidates = catalog.filter(lab => lab.focus.includes(competency.dimension) && !report.assignments.some(a => a.ticketId === lab.id));
    if (!candidates.length) continue;
    const repeated = competency.status === 'repeated-independent-evidence';
    const desired = repeated ? 'advanced' : competency.latest ? 'standard' : 'foundation';
    const lab = candidates[0];
    const highAssistance = competency.latest?.assistance >= 2;
    return { ticketId: lab.id, ticket: lab.ticket, focus: competency.dimension, difficulty: highAssistance ? 'foundation' : desired, mode: highAssistance ? 'guided' : 'independent', rationale: competency.status === 'unassessed' ? 'Gather initial practical evidence.' : repeated ? 'Try a less structured assignment after repeated independent evidence.' : 'Collect another independent observation in this area.', adjust: repeated ? 'Hide optional guidance and introduce ambiguity.' : highAssistance ? 'Offer conceptual hints, then reduce guidance after an attempt.' : 'Require a hypothesis and verification evidence.' };
  }
  return { ticketId: null, focus: ordered[0].dimension, rationale: 'Bundled assignments exhausted for observed priorities. Choose a fresh project ticket grounded in inspected code.' };
}

function readJson(path) { return JSON.parse(readFileSync(path, 'utf8')); }
function appendFile(path, event) {
  const lock = `${path}.lock`;
  const fd = openSync(lock, 'wx');
  const temp = `${path}.${randomUUID()}.tmp`;
  try {
    const updated = appendEvent(validateProfile(readJson(path)), event);
    writeFileSync(temp, JSON.stringify(updated, null, 2) + '\n', { flag: 'wx' });
    renameSync(temp, path);
  } finally {
    closeSync(fd);
    unlinkSync(lock);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [command, path, input] = process.argv.slice(2);
    requireThat(path && ['init', 'add', 'report', 'recommend'].includes(command), 'Usage: node learning.mjs <init|add|report|recommend> <profile-file> [input-json]');
    if (command === 'init') {
      requireThat(input, 'Learner details JSON required');
      writeFileSync(path, JSON.stringify(createProfile(readJson(input)), null, 2) + '\n', { flag: 'wx' });
    } else if (command === 'add') {
      requireThat(input, 'Event JSON required');
      appendFile(path, readJson(input));
    } else if (command === 'report') console.log(JSON.stringify(reportProfile(readJson(path)), null, 2));
    else {
      const catalog = loadCatalog();
      console.log(JSON.stringify(recommend(readJson(path), catalog), null, 2));
    }
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
