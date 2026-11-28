// Perpetual Crimson-Rose Tri-Star: turns the three stars into billboards, lowers them to head / shoulder height and puts
// them in one group that follows the player's facing (so the stars always stay behind the player). Also adds shimmer,
// orbiting satellites and local sparkles. Run from the repo root (build the editor first):
//   node tools/particle-editor/scripts/tristar-billboards.mjs
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const app = 'file:///' + join(root, 'build', 'aura-particle-editor', 'app').replace(/\\/g, '/') + '/';
const { createLayer, parseProject } = await import(app + 'model.js');
const { upsertKey, getProp } = await import(app + 'anim.js');

const file = join(root, 'assets', 'vfx', 'Out', 'PerpetualCrimsonRoseTriStar', 'project.json');
const project = parseProject(JSON.parse(readFileSync(file, 'utf8')));
const find = name => {
  const layer = project.layers.find(item => item.name === name);
  if (!layer) throw new Error('Layer not found: ' + name);
  return layer;
};
const formation = find('Tri-Star Formation');
if (formation.follow === 'character') { console.log('Already upgraded.'); process.exit(0); }

const backups = join(root, 'build', 'aura-project-backups');
mkdirSync(backups, { recursive: true });
const backup = join(backups, 'PerpetualCrimsonRoseTriStar.before-billboard.json');
if (!existsSync(backup)) copyFileSync(file, backup);

const D = project.duration;
const TAU = Math.PI * 2;
const dropTrack = (layer, property) => { layer.tracks = layer.tracks.filter(track => track.property !== property); };

function sine(layer, property, amplitude, period, { base = getProp(layer, property), phase = 0 } = {}) {
  dropTrack(layer, property);
  const cycles = Math.max(1, Math.round(D / period));
  const steps = 8 * cycles;
  for (let i = 0; i <= steps; i++) {
    const time = (i * D) / steps;
    const angle = (TAU * cycles * time) / D + phase;
    const key = upsertKey(layer, property, time, base + amplitude * Math.sin(angle), 'free');
    key.inSlope = key.outSlope = ((amplitude * TAU * cycles) / D) * Math.cos(angle);
  }
}
function spin(layer, from, degrees) {
  dropTrack(layer, 'rotation');
  layer.rotation = from;
  upsertKey(layer, 'rotation', 0, from, 'linear');
  upsertKey(layer, 'rotation', D, from + degrees, 'linear');
}
const add = (layer, parent, index = project.layers.length) => { layer.parent = parent ? parent.id : null; project.layers.splice(index, 0, layer); return layer; };

function sprite(name, assetId, parent, { size, color = '#ffffff', opacity = 0.9, blend = 'add', bias = 0, position = [0, 0, 0] }) {
  const layer = createLayer('sprite', assetId);
  Object.assign(layer, { name, size: [...size], color, opacity, blend, position: [...position] });
  layer.timing.duration = D; layer.timing.fadeIn = 0.15; layer.timing.fadeOut = 0.2;
  layer.sprite.plane = 'billboard'; layer.sprite.depthBias = bias;
  return add(layer, parent, project.layers.indexOf(parent) + 1 + project.layers.filter(item => item.parent === parent.id).length);
}

// ---- assets ------------------------------------------------------------------------------------------------------
if (!project.assets.some(asset => asset.id === 'sparkle-45')) {
  project.assets.push({ id: 'sparkle-45', name: 'ASSET_T02_R2C1 | 45-degree diagonal star sparkle', path: 'textures/ASSET_T02_R2C1.png', matte: 'rgba' });
}

// ---- the group that follows the player ----------------------------------------------------------------------------
formation.name = 'Star Halo (follows player)';
formation.follow = 'character';
formation.position = [0, 0, 0];          // character frame: +Z is where the player faces, so -Z is behind
dropTrack(formation, 'position.y');
sine(formation, 'rotation', 7, 6);       // the whole arc sways a little behind the player

// head / shoulder height, behind the player
const stars = [
  { name: 'Center Star', at: [0, 4.9, -2.7], scale: 0.38, phase: 0, orbit: 2.3, orbitSpin: 360 },
  { name: 'Left Star', at: [-2.7, 3.6, -2.1], scale: 0.34, phase: Math.PI / 2, orbit: 1.6, orbitSpin: -360 },
  { name: 'Right Star', at: [2.7, 3.6, -2.1], scale: 0.34, phase: Math.PI, orbit: 1.6, orbitSpin: 360 },
];
const depth = { 'Outer crimson halo': 0, 'Churning nebula': 0.04, 'Iris orbital ring': 0.08, 'Gazing 4-point cross': 0.14, 'Prismatic pupil glint': 0.18 };

for (const star of stars) {
  const holder = find(star.name);
  holder.follow = 'world';
  holder.position = [...star.at];
  dropTrack(holder, 'position.y');
  sine(holder, 'position.y', 0.12, 3, { base: star.at[1], phase: star.phase });

  const members = project.layers.filter(layer => layer.parent === holder.id);
  for (const layer of members) {
    layer.size = layer.size.map(value => Number((value * star.scale).toFixed(3)));
    layer.sprite.plane = 'billboard';
    layer.sprite.tilt = 0;
    const part = layer.name.split(' | ')[1];
    layer.sprite.depthBias = depth[part] ?? 0;
  }
  const halo = find(`${star.name} | Outer crimson halo`);
  const cross = find(`${star.name} | Gazing 4-point cross`);
  sine(halo, 'size.w', halo.size[0] * 0.08, 3, { base: halo.size[0], phase: star.phase });
  sine(halo, 'size.h', halo.size[1] * 0.08, 3, { base: halo.size[1], phase: star.phase });
  sine(cross, 'size.w', cross.size[0] * 0.06, 1.5, { base: cross.size[0], phase: star.phase });
  sine(cross, 'size.h', cross.size[1] * 0.06, 1.5, { base: cross.size[1], phase: star.phase });

  // shimmer: a second, diagonal sparkle that pulses opposite the cross, so the star twinkles as an 8-point burst
  const shimmer = sprite(`${star.name} | Diagonal shimmer`, 'sparkle-45', holder, { size: [cross.size[0] * 0.78, cross.size[1] * 0.78], color: '#ffe3ee', opacity: 0.8, bias: 0.12 });
  spin(shimmer, 45, -360);
  sine(shimmer, 'opacity', 0.35, 1.5, { base: 0.55, phase: star.phase + Math.PI });

  // satellites: three small sparkles orbiting the star (the group turns about Y, billboards stay camera-facing)
  const orbit = createLayer('sprite', null);
  Object.assign(orbit, { name: `${star.name} | Orbit`, size: [1, 1], position: [0, 0, 0] });
  orbit.timing.duration = D;
  add(orbit, holder);
  spin(orbit, 0, star.orbitSpin);
  for (let i = 0; i < 3; i++) {
    const angle = (i * TAU) / 3;
    const satellite = sprite(`${star.name} | Satellite ${i + 1}`, 'ambient-sparkles', orbit, {
      size: [0.5, 0.5], color: i === 1 ? '#ffd6e6' : '#ffb3cc', opacity: 0.9, bias: 0.1,
      position: [Math.cos(angle) * star.orbit, Math.sin(angle * 2) * 0.35, Math.sin(angle) * star.orbit],
    });
    sine(satellite, 'size.w', 0.12, 1.5, { base: 0.5, phase: angle });
    sine(satellite, 'size.h', 0.12, 1.5, { base: 0.5, phase: angle });
    sine(satellite, 'opacity', 0.25, 1.5, { base: 0.7, phase: angle });
  }
}

// Sparkle emitters around each star instead of one big cloud
const source = find('Field | Starlight sparkles');
const center = find('Center Star');
source.parent = center.id;
source.position = [0, 0, 0];
source.emitter.radius = 2.2;
for (const [name, key] of [['Left Star', 'L'], ['Right Star', 'R']]) {
  const copy = structuredClone(source);
  copy.id = crypto.randomUUID();
  copy.name = `Field | Starlight sparkles ${key}`;
  copy.parent = find(name).id;
  copy.emitter.radius = 1.5;
  copy.emitter.seed += key === 'L' ? 11 : 23;
  project.layers.splice(project.layers.indexOf(source) + 1, 0, copy);
}
const motes = find('Field | Celestial stardust motes');
motes.parent = formation.id;
motes.position = [0, 4.1, -2.3];
motes.emitter.radius = 2.6;

parseProject(JSON.parse(JSON.stringify(project))); // must still validate
writeFileSync(file, JSON.stringify(project, null, 2) + '\n');
console.log(`Tri-Star upgraded: ${project.layers.length} layers. Backup: ${backup}`);
