// Gives every aura project an in-game light (scene.light) tinted from its own layer colors.
//   node scripts/set-lights.mjs <folder> [...] [--force]     (existing scene.light is kept unless --force)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const force = process.argv.includes('--force');
const folders = process.argv.slice(2).filter(arg => !arg.startsWith('--')).map(item => resolve(item));
if (!folders.length) { console.error('Usage: node set-lights.mjs <folder> [...] [--force]'); process.exit(2); }

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
function toHsl([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function fromHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}

let changed = 0;
for (const folder of folders) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name, 'project.json');
    if (!entry.isDirectory() || !existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const project = JSON.parse(text);
    project.scene ??= {};
    if (project.scene.light && !force) { console.log(entry.name.padEnd(28), 'kept'); continue; }
    // Weighted vote: tinted layers (not plain white) by saturation; fall back to the scene glow color.
    let best = null;
    for (const layer of project.layers ?? []) {
      if (layer.kind === 'group' || !/^#[0-9a-f]{6}$/i.test(layer.color ?? '')) continue;
      const [h, s, l] = toHsl(rgb(layer.color));
      if (s < 0.25 || l < 0.2) continue;
      const score = s * (layer.opacity ?? 1);
      if (!best || score > best.score) best = { h, s, score };
    }
    const [gh, gs] = toHsl(rgb(/^#[0-9a-f]{6}$/i.test(project.scene.glow ?? '') ? project.scene.glow : '#6688ff'));
    const [h, s] = best ? [best.h, best.s] : [gh, Math.max(gs, 0.6)];
    project.scene.light = { enabled: true, color: fromHsl(h, Math.max(0.55, s), 0.62), brightness: 2.2, range: 18 };
    const indent = /^\{\r?\n\t/.test(text) ? '\t' : 2;
    writeFileSync(file, JSON.stringify(project, null, indent) + (text.endsWith('\n') ? '\n' : ''));
    changed++;
    console.log(entry.name.padEnd(28), project.scene.light.color);
  }
}
console.log(changed + ' project(s) updated.');
