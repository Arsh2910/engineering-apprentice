import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../labs/', import.meta.url);
const read = url => JSON.parse(readFileSync(url, 'utf8'));
const filled = x => typeof x === 'string' && x.trim().length > 0;
export function loadCatalog() {
  const catalog = read(new URL('catalog.json', root));
  if (!Array.isArray(catalog) || !catalog.length) throw new Error('Empty lab catalog');
  const ids = new Set();
  for (const entry of catalog) {
    if (!/^[a-z0-9-]+$/.test(entry.id) || ids.has(entry.id) || entry.lab !== entry.id || entry.ticket !== `${entry.id}/ticket.json` || !Array.isArray(entry.focus) || !entry.focus.length) throw new Error('Invalid catalog entry');
    ids.add(entry.id);
    const ticket = read(new URL(entry.ticket, root));
    if (ticket.id !== entry.id || !['context', 'problem', 'expected', 'repository'].every(k => filled(ticket[k])) || !['requirements', 'constraints', 'acceptance', 'tools', 'evaluation'].every(k => Array.isArray(ticket[k]) && ticket[k].length && ticket[k].every(filled)) || !['foundation', 'standard', 'advanced'].every(k => filled(ticket.extensions?.[k])) || !existsSync(new URL(`${entry.lab}/transfer.md`, root))) throw new Error(`Invalid ticket ${entry.id}`);
  }
  return catalog;
}
export function getTicket(id) {
  const entry = loadCatalog().find(item => item.id === id);
  if (!entry) throw new Error('Unknown lab');
  return read(new URL(entry.ticket, root));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [command, id] = process.argv.slice(2);
    if (command === 'list') console.log(JSON.stringify(loadCatalog(), null, 2));
    else if (command === 'show' && id) console.log(JSON.stringify(getTicket(id), null, 2));
    else throw new Error('Usage: node labs.mjs <list|show lab-id>');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
