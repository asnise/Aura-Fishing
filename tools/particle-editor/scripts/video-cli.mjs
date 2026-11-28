// Renders a particle project to a video file by running the packaged editor headless (no window, no dialogs).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const exe = fileURLToPath(new URL('../../../build/aura-particle-editor/AuraParticleEditor.exe', import.meta.url));

/**
 * @param {{project: string, out: string, width?: number, height?: number, fps?: number, seconds?: number, loops?: number,
 *          quality?: number, title?: boolean, grid?: boolean, mannequin?: boolean, transparent?: boolean, tier?: number}} job
 * @returns {Promise<{path: string, bytes: number}>}
 */
export function renderVideo(job) {
  if (!existsSync(exe)) return Promise.reject(new Error('The editor is not built. Run: npm run exe (in tools/particle-editor).'));
  if (!existsSync(job.project)) return Promise.reject(new Error('Project not found: ' + job.project));
  const out = resolve(job.out);
  mkdirSync(dirname(out), { recursive: true });
  const result = join(tmpdir(), `aura-export-result-${process.pid}-${Date.now()}.json`);
  const args = ['--export', resolve(job.project), '--out', out, '--result', result, '--size', `${job.width ?? 1920}x${job.height ?? 1080}`];
  for (const [flag, value] of [['--fps', job.fps], ['--seconds', job.seconds], ['--loops', job.loops], ['--quality', job.quality], ['--tier', job.tier]]) {
    if (value !== undefined) args.push(flag, String(value));
  }
  if (job.title) args.push('--title');
  if (job.grid === false) args.push('--no-grid');
  if (job.mannequin === false) args.push('--no-mannequin');
  if (job.transparent) args.push('--transparent');
  return new Promise((resolvePromise, reject) => {
    const child = spawn(exe, args, { stdio: 'ignore', windowsHide: true });
    child.on('error', reject);
    child.on('exit', () => {
      try {
        const text = readFileSync(result, 'utf8');
        rmSync(result, { force: true });
        const data = JSON.parse(text);
        if (data.error) reject(new Error(data.error)); else resolvePromise(data);
      } catch {
        reject(new Error('The editor exited without a result.'));
      }
    });
  });
}
