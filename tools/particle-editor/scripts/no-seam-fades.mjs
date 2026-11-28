// Removes fade in / fade out from layers that play the whole loop, so the loop point has no dip in brightness.
// Layers that only play part of the loop (bursts, flashes) keep their fades, otherwise they would pop on and off.
//   node tools/particle-editor/scripts/no-seam-fades.mjs <folder> [<folder> ...]
// Originals are copied once to build/aura-project-backups/<Name>.before-nofade.json. Only the fade numbers change.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const backups = join(root, 'build', 'aura-project-backups');
const folders = process.argv.slice(2);
if (!folders.length) { console.error('Usage: node no-seam-fades.mjs <folder> [...]'); process.exit(2); }
mkdirSync(backups, { recursive: true });

let changedProjects = 0;
for (const folder of folders.map(item => resolve(item))) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name, 'project.json');
    if (!entry.isDirectory() || !existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const project = JSON.parse(text);
    const duration = project.duration ?? 6;
    let changed = 0, kept = 0;
    for (const layer of project.layers ?? []) {
      const timing = layer.timing ?? (layer.timing = {});
      const start = timing.start ?? 0, length = timing.duration ?? 6;
      const wholeLoop = start <= 0.01 && start + length >= duration - 0.01;
      if (!wholeLoop) { if ((timing.fadeIn ?? 0.15) > 0 || (timing.fadeOut ?? 0.2) > 0) kept++; continue; }
      if (timing.fadeIn !== 0 || timing.fadeOut !== 0) changed++;
      timing.fadeIn = 0;
      timing.fadeOut = 0;
    }
    const name = basename(dirname(file));
    if (changed) {
      const copy = join(backups, name + '.before-nofade.json');
      if (!existsSync(copy)) copyFileSync(file, copy);
      const indent = /^\{\r?\n\t/.test(text) ? '\t' : 2;
      writeFileSync(file, JSON.stringify(project, null, indent) + (text.endsWith('\n') ? '\n' : ''));
      changedProjects++;
    }
    console.log(`${name.padEnd(28)} ${String(changed).padStart(3)} full-loop layers now without fades, ${String(kept).padStart(3)} partial layers keep theirs`);
  }
}
console.log(`${changedProjects} project(s) changed. Backups: ${backups}`);
