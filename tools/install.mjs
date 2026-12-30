import { cpSync, existsSync, mkdirSync, realpathSync } from 'node:fs';
import { dirname, join, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../.agents/skills/engineering-apprentice/', import.meta.url));
const locations = { codex: '.agents', opencode: '.opencode', claude: '.claude' };
const [platform, project, flag, ...extra] = process.argv.slice(2);
try {
  if (!Object.hasOwn(locations, platform ?? '') || !project || (flag && flag !== '--write') || extra.length) {
    throw new Error('Usage: node tools/install.mjs <codex|opencode|claude> <existing-project> [--write]');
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
  if (existsSync(target)) throw new Error('Destination already exists; refusing to overwrite');
  if (flag === '--write') {
    mkdirSync(dirname(target), { recursive: true });
    cpSync(source, target, { recursive: true, force: false, errorOnExist: true });
  }
  console.log(`${flag === '--write' ? 'Installed' : 'Preview'}: ${target}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
