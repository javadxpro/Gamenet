#!/usr/bin/env node
// check-offline.mjs — اطمینان از آفلاین بودن: هیچ CDN خارجی برای کارکرد اصلی نماند
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const allowedPrefixes = [
  'https://rubika.ir',
  'https://photos.app.goo.gl',
  'https://github.com',
  'https://www.chartjs.org',
];
let failed = false;
for (const f of readdirSync(root)) {
  if (!f.endsWith('.html') && !f.endsWith('.js')) continue;
  const txt = readFileSync(resolve(root,f), 'utf8');
  // Remove comments before checking for external deps? Simpler: check for real asset tags
  // Look for <link href="https:// or <script src="https:// that are not allowed
  for (const m of txt.matchAll(/<(?:link|script)[^>]*\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (!url.startsWith('https://')) continue;
    if (allowedPrefixes.some(p=>url.startsWith(p))) continue;
    console.error(`✗ ${f}: وابستگی خارجی باقی مانده -> ${url}`);
    failed = true;
  }
  // file:// incompatible: external SVG sprite as <use href="icons.svg#...">
  // Ignore comment lines (<!-- ... -->), check only real <use ...>
  const noComments = txt.replace(/<!--[\s\S]*?-->/g, '');
  if (/href="icons\.svg/.test(noComments)) {
    console.error(`✗ ${f}: هنوز href="icons.svg دارد — باید inline شود (file:// در کروم بلاک می‌شود)`);
    failed = true;
  }
}
if (!failed) console.log("✅ offline check: هیچ وابستگی CDN خارجی برای کارکرد اصلی یافت نشد");
else process.exit(1);
