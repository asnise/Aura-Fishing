// Review contact sheets: renders every project in a folder (headless) and stitches them 2x2 into as few mp4 files as possible.
//   node scripts/review-sheet.mjs <folder> [seconds=18.4] [output.mp4]
// Needs the packaged editor (npm run exe) and ffmpeg on PATH. Works while an editor window is open.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderVideo } from './video-cli.mjs';

export async function reviewSheet({ folder, seconds = 18.4, output, log = console.log }) {
  folder = resolve(folder);
  output = resolve(output ?? join(folder, 'AuraReview_2x2.mp4'));
  const projects = readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(folder, entry.name, 'project.json')))
    .map(entry => ({ name: entry.name, file: join(folder, entry.name, 'project.json') }));
  if (!projects.length) throw new Error('No project.json found in ' + folder);
  if (spawnSync('ffmpeg', ['-version']).status !== 0) throw new Error('ffmpeg is required on PATH.');

  const tile = { width: 960, height: 540, fps: 30 };
  const work = join(tmpdir(), 'aura-review-' + Date.now());
  mkdirSync(work, { recursive: true });
  const tiles = [], skipped = [];
  for (const project of projects) {
    log(`Rendering ${project.name} (${tiles.length + skipped.length + 1}/${projects.length})...`);
    try {
      const out = join(work, project.name + '.mp4');
      await renderVideo({ project: project.file, out, ...tile, seconds, quality: 32, title: true });
      tiles.push(out);
    } catch (error) {
      skipped.push(`${project.name}: ${error.message}`);
      log(`  skipped - ${error.message}`);
    }
  }
  const groups = [];
  for (let i = 0; i < tiles.length; i += 4) groups.push(tiles.slice(i, i + 4));
  const written = [];
  groups.forEach((group, index) => {
    const out = groups.length === 1 ? output : output.replace(/\.mp4$/i, `_${index + 1}.mp4`);
    const padded = [...group, ...Array(4 - group.length).fill(null)];   // missing tiles stay black
    const inputs = padded.flatMap(file => (file ? ['-i', file] : ['-f', 'lavfi', '-i', `color=black:s=${tile.width}x${tile.height}:r=${tile.fps}`]));
    const filter = '[0:v][1:v]hstack=inputs=2[top];[2:v][3:v]hstack=inputs=2[bottom];[top][bottom]vstack=inputs=2,format=yuv420p[v]';
    const run = spawnSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filter, '-map', '[v]', '-t', String(seconds),
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-movflags', '+faststart', out], { stdio: 'inherit' });
    if (run.status !== 0) throw new Error('ffmpeg failed.');
    written.push({ path: out, megabytes: Number((statSync(out).size / 1_048_576).toFixed(1)), auras: group.map(file => basename(file, '.mp4')) });
    log(`Wrote ${out} (${written.at(-1).megabytes} MB)`);
  });
  rmSync(work, { recursive: true, force: true });
  return { written, skipped };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const [folder, seconds, output] = process.argv.slice(2);
  if (!folder) { console.error('Usage: node scripts/review-sheet.mjs <folder> [seconds=18.4] [output.mp4]'); process.exit(2); }
  reviewSheet({ folder, seconds: seconds ? Number(seconds) : undefined, output }).then(result => {
    if (result.skipped.length) console.log('Skipped:\n  ' + result.skipped.join('\n  '));
  }, error => { console.error(error.message); process.exit(1); });
}
