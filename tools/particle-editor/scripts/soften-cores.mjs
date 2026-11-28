// Lowers the opacity of "Core" layers (so they do not hide the character) and shrinks the in-game light range.
//   node scripts/soften-cores.mjs <folder> [...] [--opacity 0.6] [--light 0.5]    (factors, applied once: re-running multiplies again)
// Originals are copied once to build/aura-project-backups/<Name>.before-core.json.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? Number(args[args.indexOf(name) + 1]) : fallback);
const opacityFactor = option('--opacity', 0.6), lightFactor = option('--light', 0.5);
const folders = args.filter((arg, i) => !arg.startsWith('--') && !args[i - 1]?.startsWith('--')).map(item => resolve(item));
if (!folders.length) { console.error('Usage: node soften-cores.mjs <folder> [...] [--opacity 0.6] [--light 0.5]'); process.exit(2); }
const backups = join(fileURLToPath(new URL('../../../', import.meta.url)), 'build', 'aura-project-backups');
mkdirSync(backups, { recursive: true });

for (const folder of folders) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name, 'project.json');
    if (!entry.isDirectory() || !existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const project = JSON.parse(text);
    let cores = 0;
    for (const layer of project.layers ?? []) {
      if (layer.kind === 'group' || !/core/i.test(layer.name ?? '')) continue;
      layer.opacity = Number(((layer.opacity ?? 1) * opacityFactor).toFixed(3));
      for (const track of layer.tracks ?? []) {
        if (track.property === 'opacity') for (const key of track.keys) key.value = Number((key.value * opacityFactor).toFixed(3));
      }
      cores++;
    }
    const light = project.scene?.light;
    if (light) light.range = Number((light.range * lightFactor).toFixed(2));
    const copy = join(backups, entry.name + '.before-core.json');
    if (!existsSync(copy)) copyFileSync(file, copy);
    const indent = /^\{\r?\n\t/.test(text) ? '\t' : 2;
    writeFileSync(file, JSON.stringify(project, null, indent) + (text.endsWith('\n') ? '\n' : ''));
    console.log(entry.name.padEnd(28), cores + ' core layer(s)', light ? 'light range ' + light.range : '');
  }
}
