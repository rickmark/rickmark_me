// Node.js 22+. Run with the path to a local hack-different/apple-knowledge clone.
// Reads committed files only. The working tree and current branch are irrelevant.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const revision = 'd4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c';
const repo = process.argv[2];
if (!repo) throw new Error('Usage: node inventory.mjs /path/to/apple-knowledge > devices.csv');
const git = (...args) => execFileSync('git', ['-C', repo, ...args], {maxBuffer: 8 * 1024 * 1024});
const files = git('ls-tree', '-r', '--name-only', '-z', revision, '_data/devices/')
  .toString().split('\0').filter(file => file.endsWith('.yaml'));
if (!files.length) throw new Error('No device files at pinned revision');
const rows = ['model,prefix,bytes,sha256'];
for (const file of files) {
  const match = /^_data\/devices\/(([A-Za-z]+)\d+,\d+)\.yaml$/.exec(file);
  if (!match) throw new Error('Unexpected path: ' + file);
  const [, model, prefix] = match;
  const bytes = git('show', revision + ':' + file);
  const labels = [...bytes.toString().matchAll(/^model: (.+)$/gm)];
  if (labels.length !== 1 || labels[0][1] !== model) throw new Error('Check model label: ' + file);
  rows.push(`"${model}",${prefix},${bytes.length},${createHash('sha256').update(bytes).digest('hex')}`);
}
console.log(rows.join('\n'));
