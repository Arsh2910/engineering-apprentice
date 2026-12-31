import { cpSync, existsSync, mkdirSync, realpathSync, lstatSync, renameSync } from 'node:fs';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const source = fileURLToPath(new URL('../.agents/skills/engineering-apprentice/', import.meta.url));
const locations = { codex: '.agents', opencode: '.opencode', claude: '.claude' };
const [platform, project, flag, ...extra] = process.argv.slice(2);
try {
  if (!Object.hasOwn(locations, platform ?? '') || !project || (flag && !['--write', '--upgrade'].includes(flag)) || extra.length) {
    throw new Error('Usage: node tools/install.mjs <codex|opencode|claude> <existing-project> [--write|--upgrade]');
  }
  const root = realpathSync(resolve(project));
  const target = join(root, locations[platform], 'skills', 'engineering-apprentice');
  // Reject existing symlinked parent directories that resolve outside the project.
  for (const parent of [join(root, locations[platform]), dirname(target)]) {
    if (existsSync(parent)) {
      const rel = relative(root, realpathSync(parent));
      if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Destination resolves outside project');
    }
  }
  if (existsSync(target) && flag !== '--upgrade') throw new Error('Destination already exists; use --upgrade to preserve a backup');
  if (flag === '--upgrade') {
    if (!existsSync(target) || lstatSync(target).isSymbolicLink() || !lstatSync(target).isDirectory()) throw new Error('Upgrade requires an existing non-symlink skill directory');
    if (realpathSync(target) === realpathSync(source)) throw new Error('Source and destination are the same');
    const parent = join(root, locations[platform]);
    const backup = join(parent, `engineering-apprentice-backup-${randomUUID()}`);
    const stage = join(parent, `engineering-apprentice-stage-${randomUUID()}`);
    cpSync(source, stage, { recursive: true, force: false, errorOnExist: true });
    renameSync(target, backup);
    try { renameSync(stage, target); }
    catch (error) { renameSync(backup, target); throw error; }
    console.log(`Upgraded: ${target}\nPrevious copy: ${backup}`);
  }
  if (flag === '--write') {
    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, { recursive: true, force: false, errorOnExist: true });
  }
  if (flag !== '--upgrade') console.log(`${flag === '--write' ? 'Installed' : 'Preview'}: ${target}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
