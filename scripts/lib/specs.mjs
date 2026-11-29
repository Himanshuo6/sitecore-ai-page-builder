import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.ya?ml$/.test(f) ? [p] : [];
  });
}

export function loadSpec(file) {
  return { file: relative(ROOT, file).replace(/\\/g, '/'), spec: parse(readFileSync(file, 'utf8')) };
}

export function loadAll() {
  const components = walk(join(ROOT, 'specs/components')).map(loadSpec);
  const pages = walk(join(ROOT, 'specs/pages')).map(loadSpec);
  return { components, pages };
}

export function loadState() {
  const p = join(ROOT, '.sitecore/state.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : { components: {}, pages: {} };
}

export const isGenerate = (v) => v && typeof v === 'object' && 'generate' in v;
