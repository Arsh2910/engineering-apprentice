import { pathToFileURL } from 'node:url';

export function permittedAssistance({ mode, attempted = false, requested = 0, revealRequested = false, previous = 0 }) {
  if (!['independent', 'guided', 'collaborative'].includes(mode) || !Number.isInteger(requested) || requested < 0 || requested > 4 || !Number.isInteger(previous) || previous < 0 || previous > 4) throw new Error('Invalid assistance request');
  if (revealRequested) return 4;
  if (requested === 4) return previous;
  if (mode === 'independent' && !attempted) return previous;
  if (mode === 'collaborative') return Math.max(previous, requested);
  return Math.max(previous, Math.min(requested, previous + 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode, attempt, requested, previous, reveal] = process.argv.slice(2);
    if (!['attempted', 'unattempted'].includes(attempt)) throw new Error('Usage: node guidance.mjs <mode> <attempted|unattempted> <requested 0–4> <previous 0–4> [--reveal]');
    console.log(permittedAssistance({ mode, attempted: attempt === 'attempted', requested: Number(requested), previous: Number(previous), revealRequested: reveal === '--reveal' }));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
