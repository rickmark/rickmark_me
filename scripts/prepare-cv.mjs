// Prepare the same markup as the site for offline printing, without analytics or external fonts.
import { readFile, writeFile } from 'node:fs/promises';
const source = await readFile('research/cv.html', 'utf8');
const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const css = await readFile('assets/style.css', 'utf8');
await writeFile('tmp/cv-print.html', `<!doctype html><html lang="en"><meta charset="utf-8">
<title>Rick Mark-Penwell | Research CV</title>
<style>${css}@page { size: letter; margin: 0.65in }</style>
<main>${body}</main></html>`);
