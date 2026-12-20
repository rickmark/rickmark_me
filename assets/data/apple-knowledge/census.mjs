// Node.js 22+. Count committed paths, not working-tree files or Git history.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [repo, out] = process.argv.slice(2);
if (!repo || !out) throw new Error('Usage: node census.mjs /path/to/apple-knowledge output-directory');
const revision = 'd4ae0dd9cc167c485ba8c7a6a255763dd00f6e7c';
const tree = execFileSync('git', ['-C', repo, 'ls-tree', '-rzl', revision], {encoding:'utf8', maxBuffer: 8*1024*1024});
const rows = ['path,mode,object_type,object_id,bytes'];
const groups = new Map();
const objects = new Set();
const counts = {revision, paths:0, blobs:0, bytes:0, links:0, submodules:0};
for (const entry of tree.split('\0').slice(0,-1)) {
  const tab = entry.indexOf('\t');
  const path = entry.slice(tab+1);
  const [mode, type, oid, length] = entry.slice(0,tab).split(/\s+/);
  if (tab < 0 || !['blob','commit'].includes(type)) throw new Error('Unexpected entry: '+path);
  const blob = type === 'blob';
  const size = blob ? Number(length) : 0;
  if (!Number.isSafeInteger(size)) throw new Error('Invalid size: '+path);
  rows.push(`"${path.replaceAll('"','""')}",${mode},${type},${oid},${blob ? size : ''}`);
  counts.paths++;
  if (!blob) { counts.submodules++; continue; }
  objects.add(oid);
  counts.blobs++;
  counts.bytes += size;
  if (mode === '120000') counts.links++;
  const parts = path.split('/');
  const dirs = [parts.length === 1 ? '(root)' : parts[0]];
  if (['_data','_packages','_docs'].includes(parts[0])) dirs.push(parts[0]+'/'+(parts.length === 2 ? '(root)' : parts[1]));
  for (const dir of dirs) {
    const group = groups.get(dir) || {paths:0,bytes:0};
    group.paths++;
    group.bytes += size;
    groups.set(dir,group);
  }
}
mkdirSync(out,{recursive:true});
writeFileSync(join(out,'repository.csv'),rows.join('\n')+'\n');
writeFileSync(join(out,'summary.json'),JSON.stringify({...counts,distinctBlobs:objects.size,groups:Object.fromEntries(groups)},null,2)+'\n');
