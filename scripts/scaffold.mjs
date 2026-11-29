// Generates a Next.js (Sitecore Content SDK) rendering for a component spec, so the
// component registered via the Developer MCP has front-end code with matching field names.
// Usage: npm run scaffold -- specs/components/<file>.yaml [--force]
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { ROOT, loadSpec } from './lib/specs.mjs';

const arg = process.argv[2];
if (!arg) { console.error('Usage: npm run scaffold -- specs/components/<file>.yaml [--force]'); process.exit(1); }
const { spec } = loadSpec(resolve(ROOT, arg));

const MAP = {
  'Single-Line Text': { type: 'Field<string>', jsx: (n) => `<Text field={fields.${n}} />` },
  'Multi-Line Text': { type: 'Field<string>', jsx: (n) => `<Text tag="p" field={fields.${n}} />` },
  'Rich Text': { type: 'Field<string>', jsx: (n) => `<RichText field={fields.${n}} />` },
  Image: { type: 'ImageField', jsx: (n) => `<NextImage field={fields.${n}} />` },
  'General Link': { type: 'LinkField', jsx: (n) => `<Link field={fields.${n}} />` },
  Number: { type: 'Field<number>', jsx: (n) => `<span>{fields.${n}?.value}</span>` },
  Checkbox: { type: 'Field<boolean>', jsx: null },
  Date: { type: 'Field<string>', jsx: (n) => `<DateField field={fields.${n}} />` },
  Datetime: { type: 'Field<string>', jsx: (n) => `<DateField field={fields.${n}} />` },
};
const fields = spec.contentType.fields;
const used = new Set(fields.map((f) => MAP[f.type]?.jsx?.('x').match(/^<(\w+)/)?.[1]).filter((t) => t && t !== 'span'));
const typeImports = new Set(['Field', ...fields.map((f) => MAP[f.type]?.type?.replace(/<.*/, '')).filter(Boolean)]);

const src = `// Generated from ${arg} by scripts/scaffold.mjs. Edit freely; rerun with --force to overwrite.
import React, { JSX } from 'react';
import {
  ${[...used, ...typeImports].sort().join(',\n  ')},
} from '@sitecore-content-sdk/nextjs';

interface ${spec.name}Fields {
${fields.map((f) => `  ${f.name}${f.required ? '' : '?'}: ${MAP[f.type]?.type ?? 'Field<unknown>'};`).join('\n')}
}

type ${spec.name}Props = {
  params: { [key: string]: string };
  fields: ${spec.name}Fields;
};

export const Default = ({ params, fields }: ${spec.name}Props): JSX.Element => {
  if (!fields) {
    return <div className={\`component ${kebab(spec.name)} \${params?.styles ?? ''}\`}>${spec.name}: datasource missing</div>;
  }
  return (
    <section className={\`component ${kebab(spec.name)} \${params?.styles ?? ''}\`} id={params?.RenderingIdentifier}>
${fields.filter((f) => MAP[f.type]?.jsx).map((f) => `      <div className="${kebab(spec.name)}__${kebab(f.name)}">${MAP[f.type].jsx(f.name)}</div>`).join('\n')}
    </section>
  );
};
`;

function kebab(s) { return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(); }

const dir = join(ROOT, 'head/components');
mkdirSync(dir, { recursive: true });
const out = join(dir, `${spec.name}.tsx`);
if (existsSync(out) && !process.argv.includes('--force')) {
  console.error(`${out} exists. Pass --force to overwrite.`);
  process.exit(1);
}
writeFileSync(out, src);
console.log(`✔  wrote head/components/${spec.name}.tsx (${fields.length} fields)`);
