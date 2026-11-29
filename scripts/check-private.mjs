// Privacy guard: fails if any file that git would commit contains details of
// your Sitecore environment (tenant hostnames, item/component GUIDs, or the
// names of your real sites taken from your local, git-ignored specs).
// Runs in CI and, after `npm run setup-hooks`, before every commit.
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadAll } from './lib/specs.mjs';

const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
// Tracked + staged + new-but-not-ignored files = everything a commit could contain.
const files = [...new Set([...git('ls-files'), ...git('ls-files', '--others', '--exclude-standard')])]
  .filter((f) => !/^(node_modules\/|package-lock\.json$)/.test(f) && existsSync(join(ROOT, f)));

const PUBLIC_HOSTS = new Set(['edge-platform.sitecorecloud.io', 'marketer.sitecorecloud.io']);
const EXAMPLE_SITES = new Set(['skatepark', 'my-site']);
const localSites = [...new Set(loadAll('specs').components.map(({ spec }) => spec?.site))]
  .filter((s) => s && !EXAMPLE_SITES.has(s));

const rules = [
  { name: 'tenant hostname', re: /\b[a-z0-9-]+\.sitecorecloud\.io\b/gi, allow: (m) => PUBLIC_HOSTS.has(m.toLowerCase()) },
  { name: 'Sitecore ID (GUID)', re: /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi },
  ...localSites.map((s) => ({ name: `your site name "${s}"`, re: new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi') })),
];

const hits = [];
for (const f of files) {
  if (f === 'scripts/check-private.mjs') continue;
  const lines = readFileSync(join(ROOT, f), 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const r of rules)
      for (const m of line.matchAll(r.re))
        if (!r.allow?.(m[0])) hits.push(`${f}:${i + 1}  ${r.name}: ${m[0]}`);
  });
}

if (hits.length) {
  console.error('✖  These files would share details of your Sitecore environment:\n');
  hits.forEach((h) => console.error('   ' + h));
  console.error('\nMove that content into specs/, docs/site-conventions/ or .sitecore/ (all git-ignored),');
  console.error('or replace it with a generic example such as "my-site".');
  process.exit(1);
}
console.log(`✔  No Sitecore environment details in ${files.length} shareable file(s).`);
