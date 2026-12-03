#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sprite = readFileSync(resolve(root, 'icons.svg'), 'utf8');
// Remove version query from comment example to avoid false positives
const cleanSprite = sprite.replace('href="icons.svg#ic-', 'href="#ic-');
for (const f of readdirSync(root)) {
  if (!f.endsWith('.html')) continue;
  const p = resolve(root, f);
  let t = readFileSync(p, 'utf8');
  if (t.includes('<!-- INLINE ICONS')) continue; // already inlined
  if (!t.includes('<body')) continue;
  t = t.replace(/href="icons\.svg(?:\?v=\d+)?#/g, 'href="#');
  t = t.replace(/href='icons\.svg(?:\?v=\d+)?#/g, "href='#");
  t = t.replace(/<body[^>]*>/, (m)=> m + "\n<!-- INLINE ICONS for file:// offline (was icons.svg) -->\n" + cleanSprite + "\n");
  writeFileSync(p, t, 'utf8');
  console.log(`inlined ${f}`);
}
