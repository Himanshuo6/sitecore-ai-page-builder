// Validates every spec against its JSON schema and checks cross-references
// (page -> component -> field). Exit code 1 on any error; CI runs this on every PR.
import Ajv from 'ajv';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadAll, specsDir } from './lib/specs.mjs';

const ajv = new Ajv({ allErrors: true, useDefaults: true, allowUnionTypes: true });
const schema = (n) => JSON.parse(readFileSync(join(ROOT, 'schemas', n), 'utf8'));
const checkComponent = ajv.compile(schema('component.schema.json'));
const checkPage = ajv.compile(schema('page.schema.json'));

const { components, pages } = loadAll();
const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

// Components are keyed by site + name: two sites may both have a "Testimonial".
const key = (site, name) => `${site}/${name}`;
const byName = new Map();
for (const { file, spec } of components) {
  if (!checkComponent(spec)) checkComponent.errors.forEach((e) => err(file, `${e.instancePath || '/'} ${e.message}`));
  const k = key(spec?.site, spec?.name);
  if (byName.has(k)) err(file, `duplicate component "${k}" (also in ${byName.get(k).file})`);
  byName.set(k, { file, spec });
  const names = (spec?.contentType?.fields ?? []).map((f) => f.name);
  const dup = names.find((n, i) => names.indexOf(n) !== i);
  if (dup) err(file, `duplicate field "${dup}"`);
}

const pageNames = new Set();
for (const { file, spec } of pages) {
  if (!checkPage(spec)) { checkPage.errors.forEach((e) => err(file, `${e.instancePath || '/'} ${e.message}`)); continue; }
  if (pageNames.has(spec.name)) err(file, `duplicate page name "${spec.name}"`);
  pageNames.add(spec.name);
  if (spec.environment === 'production') warnings.push(`${file}: targets PRODUCTION, so agents will ask for explicit confirmation`);

  for (const [ph, refs] of Object.entries(spec.placeholders)) {
    refs.forEach((ref, i) => {
      const where = `placeholders.${ph}[${i}]`;
      const comp = byName.get(key(spec.site, ref.component));
      if (!comp) return err(file, `${where}: unknown component "${ref.component}" on site "${spec.site}". Add a spec, or run /sc-audit ${spec.site} to import existing ones`);
      const fields = new Map(comp.spec.contentType.fields.map((f) => [f.name, f]));
      for (const [fname, value] of Object.entries(ref.content ?? {})) {
        const f = fields.get(fname);
        if (!f) { err(file, `${where}.content.${fname}: not a field of ${ref.component} (${[...fields.keys()].join(', ')})`); continue; }
        if (typeof value === 'string' && f.maxLength && value.length > f.maxLength)
          err(file, `${where}.content.${fname}: ${value.length} chars > maxLength ${f.maxLength}`);
      }
      if (ref.items?.length) {
        const ch = comp.spec.children;
        if (!ch) err(file, `${where}.items: ${ref.component} has no child items (no "children" in its spec)`);
        else {
          if (ch.fieldsUnverified) warnings.push(`${file}: ${where} child fields of ${ref.component} are unverified; the agent will check them in Sitecore first`);
          const cf = new Map(ch.fields.map((f) => [f.name, f]));
          ref.items.forEach((item, j) => Object.entries(item).forEach(([fname, value]) => {
            const f = cf.get(fname);
            if (!f) return err(file, `${where}.items[${j}].${fname}: not a child field of ${ref.component} (${[...cf.keys()].join(', ')})`);
            if (typeof value === 'string' && f.maxLength && value.length > f.maxLength)
              err(file, `${where}.items[${j}].${fname}: ${value.length} chars > maxLength ${f.maxLength}`);
          }));
        }
      }
      if (comp.spec.datasource?.shared && ref.datasource !== undefined && ref.datasource === 'new')
        warnings.push(`${file}: ${where} ${ref.component} normally reuses a shared datasource; use datasource: reuse:<name>`);
      for (const f of fields.values())
        if (f.name === comp.spec.children?.listField) continue;
        else if (f.required && !(f.name in (ref.content ?? {})))
          warnings.push(`${file}: ${where} leaves required field ${ref.component}.${f.name} empty`);
    });
  }
}

warnings.forEach((w) => console.warn(`⚠  ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`✖  ${e}`));
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log(`✔  ${specsDir()}: ${components.length} component spec(s), ${pages.length} page spec(s) valid.`);
