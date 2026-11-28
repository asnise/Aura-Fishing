// Tidies aura project folders: moves files no project.json uses into build/aura-cleanup/<stamp>/ (same relative paths, so nothing is lost).
//   node scripts/tidy-assets.mjs <folder> [...]          dry run
//   node scripts/tidy-assets.mjs <folder> [...] --apply  move
// Moved: export/ (old luma_export output; the importer plugin converts luma itself) and PNGs under textures/ or source/ that no layer references.
// Kept: project.json, README.md and the prompt/spec docs.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const apply = process.argv.includes('--apply');
const folders = process.argv.slice(2).filter(arg => !arg.startsWith('--')).map(item => resolve(item));
if (!folders.length) { console.error('Usage: node tidy-assets.mjs <folder> [...] [--apply]'); process.exit(2); }
const trash = join(root, 'build', 'aura-cleanup', new Date().toISOString().replace(/[:.]/g, "-"));
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));

let count = 0, bytes = 0;
for (const folder of folders) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const dir = join(folder, entry.name);
    if (!entry.isDirectory() || !existsSync(join(dir, 'project.json'))) continue;   // folders that are not projects are never touched
    const project = JSON.parse(readFileSync(join(dir, 'project.json'), 'utf8'));
    const used = new Set((project.assets ?? []).map(asset => normalize(join(dir, asset.path)).toLowerCase()));
    for (const file of walk(dir)) {
      const rel = relative(dir, file).split(sep).join("/");
      const stale = rel.startsWith('export/') || (/^(textures|source)\//.test(rel) && /\.png$/i.test(rel) && !used.has(normalize(file).toLowerCase()));
      if (!stale) continue;
      count++; bytes += statSync(file).size;
      if (apply) {
        const target = join(trash, relative(root, file));
        mkdirSync(dirname(target), { recursive: true });
        renameSync(file, target);
      }
    }
  }
}
console.log(`${apply ? 'Moved' : 'Would move'} ${count} file(s), ${(bytes / 1048576).toFixed(1)} MB${apply ? ' to ' + trash : ' (run with --apply)'}`);
