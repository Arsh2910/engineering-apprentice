import { readdirSync, readFileSync, existsSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ignored = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', '.venv', 'vendor']);
export function validateTicket(ticket) {
  const errors = [];
  for (const key of ['id', 'context', 'problem', 'expected', 'repository']) {
    if (typeof ticket?.[key] !== 'string' || !ticket[key].trim()) errors.push(`${key} required`);
  }
  for (const key of ['requirements', 'constraints', 'acceptance', 'tools', 'evaluation']) {
    if (!Array.isArray(ticket?.[key]) || !ticket[key].length || ticket[key].some(x => typeof x !== 'string' || !x.trim())) errors.push(`${key} needs nonempty entries`);
  }
  if (!Array.isArray(ticket?.evidence) || !ticket.evidence.length || ticket.evidence.some(e => !e || typeof e.path !== 'string' || !e.path.trim() || typeof e.observation !== 'string' || !e.observation.trim())) errors.push('Evidence needs source paths and observations');
  if (!Array.isArray(ticket?.unknowns) || ticket.unknowns.some(x => typeof x !== 'string')) errors.push('unknowns must be a string array');
  return errors;
}
export function inspectProject(directory) {
  const root = realpathSync(resolve(directory));
  const paths = [];
  let truncated = false;
  function walk(dir, prefix, depth) {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (ignored.has(entry.name) || entry.name.startsWith('.')) continue;
      if (paths.length >= 250) { truncated = true; return; }
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        paths.push(`${path}/`);
        if (depth < 2) walk(join(dir, entry.name), path, depth + 1);
        else truncated = true;
      } else if (entry.isFile()) paths.push(path);
    }
  }
  walk(root, '', 0);
  let node = null;
  const manifest = join(root, 'package.json');
  if (existsSync(manifest)) {
    try {
      const data = JSON.parse(readFileSync(manifest, 'utf8'));
      node = { main: typeof data.main === 'string' ? data.main : null, scripts: Object.keys(data.scripts ?? {}), dependencies: Object.keys(data.dependencies ?? {}), devDependencies: Object.keys(data.devDependencies ?? {}) };
    } catch { node = { error: 'Could not parse package.json' }; }
  }
  return { root, paths, truncated, node, note: 'Bounded inventory only. Trace relevant entry points and behavior in source before making claims.' };
}

export function reviewDiff(directory) {
  const root = realpathSync(resolve(directory));
  const run = args => {
    const result = spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 });
    return { command: ['git', ...args].join(' '), exitCode: result.status, output: result.stdout ?? '', error: result.error?.message ?? (result.stderr || null) };
  };
  const status = run(['status', '--short']);
  if (status.exitCode !== 0) return { status, diffs: [] };
  return { status, diffs: [run(['diff', '--no-ext-diff', '--no-textconv', '--']), run(['diff', '--cached', '--no-ext-diff', '--no-textconv', '--'])], note: 'Untracked file contents are not included. Inspect relevant untracked files separately.' };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [command, directory] = process.argv.slice(2);
    if (command === 'ticket' && directory) {
      const errors = validateTicket(JSON.parse(readFileSync(directory, 'utf8')));
      if (errors.length) throw new Error(errors.join('\n'));
      console.log('Ticket structure valid. Verify cited evidence in the repository.');
    } else {
    if (!directory || !['inspect', 'diff'].includes(command)) throw new Error('Usage: node project.mjs <inspect|diff|ticket> <directory-or-ticket-json>');
    console.log(JSON.stringify(command === 'inspect' ? inspectProject(directory) : reviewDiff(directory), null, 2));
    }
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
