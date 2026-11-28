// Aura Particle Editor MCP server (stdio, no dependencies). Lets an AI agent render effects to video files directly:
//   particle_list_projects, particle_export_video, particle_review_sheet.
// Register in .mcp.json:  "ParticleEditor": { "command": "node", "args": ["tools/particle-editor/scripts/mcp.mjs"] }
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { reviewSheet } from './review-sheet.mjs';
import { renderVideo } from './video-cli.mjs';

const number = (description, extra = {}) => ({ type: 'number', description, ...extra });
const tools = [
  {
    name: 'particle_list_projects',
    description: 'List the particle projects (folders containing project.json) inside a folder such as assets/vfx/aura.',
    inputSchema: { type: 'object', properties: { folder: { type: 'string', description: 'Absolute folder path.' } }, required: ['folder'] },
  },
  {
    name: 'particle_export_video',
    description: 'Render one particle project to an MP4 (H.264) or WebM video and save it directly, with no dialog. Runs headless, so it works while the editor is open.',
    inputSchema: {
      type: 'object',
      properties: {
        project: { type: 'string', description: 'Absolute path of the project.json.' },
        out: { type: 'string', description: 'Absolute output path ending in .mp4 or .webm.' },
        seconds: number('Fixed length in seconds (the effect loops inside it). Omit to use loops x project duration.'),
        loops: number('Number of passes when seconds is omitted. Default 1.'),
        width: number('Default 1920.'), height: number('Default 1080.'), fps: number('Default 30.'),
        quality: number('Bitrate in Mbps at 1080p. Default 16.'),
        title: { type: 'boolean', description: 'Write the effect name on the video.' },
        grid: { type: 'boolean' }, mannequin: { type: 'boolean' },
        transparent: { type: 'boolean', description: 'WebM with alpha (when supported).' },
        tier: number('Quality tier 1-3. Default 3.'),
      },
      required: ['project', 'out'],
    },
  },
  {
    name: 'particle_review_sheet',
    description: 'Render every project in a folder and stitch them 2x2 (four auras per 1920x1080 mp4) so the Art team reviews a few files instead of many. Needs ffmpeg.',
    inputSchema: {
      type: 'object',
      properties: {
        folder: { type: 'string', description: 'Folder whose sub-folders contain project.json, e.g. assets/vfx/aura.' },
        seconds: number('Length of each sheet in seconds (10-20 recommended). Default 18.4.'),
        output: { type: 'string', description: 'Output mp4 path. Default: AuraReview_2x2.mp4 inside the folder (numbered when there are several sheets).' },
      },
      required: ['folder'],
    },
  },
];

async function call(name, args) {
  if (name === 'particle_list_projects') {
    const folder = resolve(args.folder);
    return readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isDirectory() && existsSync(join(folder, entry.name, 'project.json'))).map(entry => entry.name);
  }
  if (name === 'particle_export_video') return renderVideo(args);
  if (name === 'particle_review_sheet') return reviewSheet({ folder: args.folder, seconds: args.seconds, output: args.output, log: () => undefined });
  throw new Error('Unknown tool: ' + name);
}

const reply = (id, result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
const fail = (id, code, message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');

createInterface({ input: process.stdin }).on('line', async line => {
  if (!line.trim()) return;
  let message;
  try { message = JSON.parse(line); } catch { return; }
  const { id, method, params } = message;
  if (id === undefined) return;   // notifications need no answer
  try {
    if (method === 'initialize') {
      reply(id, { protocolVersion: params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'particle-editor', version: '1.0.0' } });
    } else if (method === 'tools/list') {
      reply(id, { tools });
    } else if (method === 'tools/call') {
      try {
        const data = await call(params.name, params.arguments ?? {});
        reply(id, { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
      } catch (error) {
        reply(id, { content: [{ type: 'text', text: error instanceof Error ? error.message : String(error) }], isError: true });
      }
    } else if (method === 'ping') {
      reply(id, {});
    } else {
      fail(id, -32601, 'Method not found: ' + method);
    }
  } catch (error) {
    fail(id, -32603, error instanceof Error ? error.message : String(error));
  }
});
