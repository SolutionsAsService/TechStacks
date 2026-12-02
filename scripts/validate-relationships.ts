// Validates data/technologies/*.json and data/relationships/*.json against the schemas and the slug registry.
// Usage: npx tsx scripts/validate-relationships.ts [--group A]   (no flag: every file, plus registry coverage)
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { REGISTRY, SLUGS, REL_TYPES } from '../src/lib/data/registry';
import { technology, relationship } from '../src/lib/data/schema';

const group = process.argv.includes('--group') ? process.argv[process.argv.indexOf('--group') + 1] : null;
const problems: string[] = [];
const seenTech = new Map<string, string>();
const rels: { file: string; i: number; r: any }[] = [];
const dir = (d: string) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.json')).sort() : []);

for (const f of dir('data/technologies')) {
  const g = f.replace('.json', '');
  if (group && g !== group) continue;
  const arr = JSON.parse(readFileSync(`data/technologies/${f}`, 'utf8'));
  if (!Array.isArray(arr)) { problems.push(`${f}: not an array`); continue; }
  arr.forEach((t: any, i: number) => {
    const p = technology.safeParse(t);
    if (!p.success) { problems.push(`technologies/${f}[${i}] ${t?.slug ?? '?'}: ${p.error.issues.slice(0, 3).map((x) => x.path.join('.') + ' ' + x.message).join('; ')}`); return; }
    const reg = REGISTRY.find((r) => r.slug === p.data.slug);
    if (!reg) problems.push(`technologies/${f}: slug ${p.data.slug} is not in the registry`);
    else {
      if (reg.group !== g) problems.push(`technologies/${f}: ${p.data.slug} belongs to group ${reg.group}`);
      if (reg.category !== p.data.category) problems.push(`technologies/${f}: ${p.data.slug} category ${p.data.category} != registry ${reg.category}`);
      if (reg.name !== p.data.name) problems.push(`technologies/${f}: ${p.data.slug} name "${p.data.name}" != registry "${reg.name}"`);
    }
    if (seenTech.has(p.data.slug)) problems.push(`duplicate technology ${p.data.slug} (${seenTech.get(p.data.slug)} and ${f})`);
    seenTech.set(p.data.slug, f);
    for (const a of p.data.alternatives) if (!SLUGS.has(a)) problems.push(`technologies/${f}: ${p.data.slug} alternative ${a} is not in the registry`);
    if (p.data.alternatives.includes(p.data.slug)) problems.push(`${p.data.slug}: lists itself as an alternative`);
  });
}
for (const f of dir('data/relationships')) {
  const g = f.replace('.json', '');
  if (group && g !== group) continue;
  const arr = JSON.parse(readFileSync(`data/relationships/${f}`, 'utf8'));
  arr.forEach((r: any, i: number) => {
    const p = relationship.safeParse(r);
    if (!p.success) { problems.push(`relationships/${f}[${i}] ${r?.source}->${r?.target}: ${p.error.issues.slice(0, 2).map((x) => x.path.join('.') + ' ' + x.message).join('; ')}`); return; }
    for (const e of [p.data.source, p.data.target]) if (!SLUGS.has(e)) problems.push(`relationships/${f}[${i}]: ${e} is not in the registry`);
    if (p.data.source === p.data.target) problems.push(`relationships/${f}[${i}]: self edge ${p.data.source}`);
    if (p.data.type === 'DEPENDS_ON' && !['required', 'optional'].includes(p.data.requirement)) problems.push(`relationships/${f}[${i}] ${p.data.source}->${p.data.target}: DEPENDS_ON must be required or optional`);
    if (p.data.type === 'INTEGRATES_WITH' && p.data.requirement === 'required') problems.push(`relationships/${f}[${i}] ${p.data.source}->${p.data.target}: an integration is not a hard requirement`);
    if (p.data.confidence === 'verified' && !/^https?:\/\//.test(p.data.evidence)) problems.push(`relationships/${f}[${i}]: verified needs evidence`);
    rels.push({ file: f, i, r: p.data });
  });
}
const key = (r: any) => `${r.source}|${r.target}|${r.type}`;
const dupe = new Map<string, string>();
for (const { file, i, r } of rels) { if (dupe.has(key(r))) problems.push(`relationships/${file}[${i}]: duplicate ${key(r)} (also ${dupe.get(key(r))})`); dupe.set(key(r), `${file}[${i}]`); }
if (!group) {
  const missing = REGISTRY.filter((r) => !seenTech.has(r.slug)).map((r) => r.slug);
  if (missing.length) problems.push(`${missing.length} registry slugs have no technology file: ${missing.slice(0, 20).join(', ')}${missing.length > 20 ? '…' : ''}`);
  const connected = new Set<string>(); rels.forEach(({ r }) => { connected.add(r.source); connected.add(r.target); });
  const lonely = REGISTRY.filter((r) => !connected.has(r.slug)).map((r) => r.slug);
  if (lonely.length) problems.push(`${lonely.length} technologies have no relationship at all: ${lonely.slice(0, 20).join(', ')}`);
}
void REL_TYPES;
if (problems.length) { console.log(problems.slice(0, 80).join('\n')); console.log(`\n${problems.length} problem(s)`); process.exit(1); }
console.log(`ok: ${seenTech.size} technologies, ${rels.length} relationships${group ? ' (group ' + group + ')' : ''}`);
