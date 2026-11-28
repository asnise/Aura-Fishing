// node scripts/video.mjs <project.json> <out.mp4|webm> [--size 1920x1080] [--fps 30] [--seconds 18.4] [--loops 1] [--quality 16]
//                        [--title] [--no-grid] [--no-mannequin] [--transparent] [--tier 3]
import { renderVideo } from './video-cli.mjs';

const [project, out, ...rest] = process.argv.slice(2);
if (!project || !out) {
  console.error('Usage: node scripts/video.mjs <project.json> <out.mp4|webm> [--size WxH] [--fps n] [--seconds n] [--loops n] [--quality mbps] [--title] [--no-grid] [--no-mannequin] [--transparent] [--tier n]');
  process.exit(2);
}
const value = name => { const at = rest.indexOf(name); return at >= 0 ? rest[at + 1] : undefined; };
const [width, height] = (value('--size') ?? '1920x1080').split('x').map(Number);
const number = name => (value(name) === undefined ? undefined : Number(value(name)));
try {
  const result = await renderVideo({
    project, out, width, height, fps: number('--fps'), seconds: number('--seconds'), loops: number('--loops'), quality: number('--quality'),
    tier: number('--tier'), title: rest.includes('--title'), grid: rest.includes('--no-grid') ? false : undefined,
    mannequin: rest.includes('--no-mannequin') ? false : undefined, transparent: rest.includes('--transparent'),
  });
  console.log(`Saved ${result.path} (${(result.bytes / 1_048_576).toFixed(1)} MB)`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
