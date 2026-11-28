// Gives every aura project parent groups and keyframe animation that suits its theme.
// Run once from the repo root:  node tools/particle-editor/scripts/upgrade-auras.mjs   (build the editor first)
// Originals are copied to build/aura-project-backups/ before anything is written. Re-running skips upgraded projects.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../../../build/aura-particle-editor/app/', import.meta.url));
const root = fileURLToPath(new URL('../../../', import.meta.url));
const { createLayer, parseProject } = await import(new URL('model.js', 'file:///' + app.replace(/\\/g, '/')));
const { upsertKey, getProp } = await import(new URL('anim.js', 'file:///' + app.replace(/\\/g, '/')));

const TAU = Math.PI * 2;

// ---- helpers ---------------------------------------------------------------------------------------------------
function finder(project) {
  return (name, kind) => {
    const layer = project.layers.find(item => item.name === name && (!kind || item.kind === kind));
    if (!layer) throw new Error(`Layer not found: ${name}`);
    return layer;
  };
}

/** Empty layer (no texture) that moves / rotates its children. Members keep their place in the scene. */
function group(project, name, position, members) {
  const holder = createLayer('sprite', null);
  holder.name = name;
  holder.position = [...position];
  holder.size = [1, 1];
  holder.timing.duration = project.duration;
  const first = Math.min(...members.map(member => project.layers.indexOf(member)));
  project.layers.splice(first, 0, holder);
  for (const member of members) {
    if (member.parent) continue;
    member.parent = holder.id;
    member.position = member.position.map((value, i) => Number((value - position[i]).toFixed(4)));
  }
  return holder;
}

/** Smooth looping sine (free tangents with the exact derivative, so the loop has no kink). */
function sine(project, layer, property, amplitude, period, { base = getProp(layer, property), phase = 0 } = {}) {
  const cycles = Math.max(1, Math.round(project.duration / period));
  const steps = 8 * cycles;
  for (let i = 0; i <= steps; i++) {
    const time = (i * project.duration) / steps;
    const angle = (TAU * cycles * time) / project.duration + phase;
    const key = upsertKey(layer, property, time, base + amplitude * Math.sin(angle), 'free');
    key.inSlope = key.outSlope = ((amplitude * TAU * cycles) / project.duration) * Math.cos(angle);
  }
}

/** Constant-speed turn of `degrees` over the whole loop. */
function spin(project, layer, degrees) {
  const from = layer.rotation;
  upsertKey(layer, 'rotation', 0, from, 'linear');
  upsertKey(layer, 'rotation', project.duration, from + degrees, 'linear');
}

/** Irregular flicker that loops (first and last key match). Deterministic per seed. */
function flicker(project, layer, property, base, amplitude, seed, count = 9) {
  let state = seed;
  const random = () => ((state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const first = base + (random() - 0.5) * amplitude;
  for (let i = 0; i <= count; i++) {
    const time = (i * project.duration) / count;
    upsertKey(layer, property, time, i === count ? first : i === 0 ? first : base + (random() - 0.5) * 2 * amplitude, 'auto');
  }
}

// ---- recipes, one per aura -------------------------------------------------------------------------------------
const recipes = {
  'assets/vfx/aura/MoonlitRipple'(p, L) {
    group(p, 'Moon Pool', [0, 0, 0], [L('Expanding ground ripple'), L('Accent ripple'), L('Fine water rim')]);
    const orbit = group(p, 'Moon Orbit', [0, 2.35, 0], [L('Main water orbit'), L('Lower companion trail')]);
    sine(p, orbit, 'position.y', 0.12, 6);
    sine(p, L('Fine water rim'), 'opacity', 0.1, 3, { base: 0.34 });
    sine(p, L('Lower companion trail'), 'opacity', 0.12, 3, { phase: Math.PI });
    sine(p, L('Short glints', 'emitter'), 'opacity', 0.3, 1.5, { base: 0.62 }); // moonlight twinkle
  },

  'assets/vfx/aura/TidalBloom'(p, L) {
    const core = L('Fixed core plume');
    group(p, 'Bloom Pool', [0, 0, 0], [L('Expanding ground ripple'), L('Accent ripple'), L('Fine water rim'), core,
      L('Drifting particles', 'sprite'), L('Drifting particles copy', 'sprite')]);
    sine(p, core, 'opacity', 0.07, 3, { base: 0.16 });       // the bloom breathes
    sine(p, core, 'size.w', 0.4, 6, { base: 5 });
    sine(p, core, 'size.h', 0.4, 6, { base: 5 });
    spin(p, L('Drifting particles', 'sprite'), 360);
    spin(p, L('Drifting particles copy', 'sprite'), -360);
    const tide = group(p, 'Tide Orbit', [0, 2.3, 0], [L('Main water orbit'), L('Main water orbit copy'), L('Main water orbit copy copy'),
      L('Lower companion trail'), L('Lower companion trail copy')]);
    sine(p, tide, 'position.y', 0.15, 6);                     // the tide rises and falls
    sine(p, L('Main water orbit copy'), 'opacity', 0.15, 6, { base: 0.45, phase: Math.PI });
  },

  'assets/vfx/aura/NebulaKoi'(p, L) {
    group(p, 'Koi Pond', [0, 0, 0], [L('Expanding ground ripple'), L('Accent ripple'), L('Fine water rim'),
      L('Drifting particles', 'emitter'), L('Outward water spray')]);
    const swim = group(p, 'Koi Orbit', [0, 1.4, 0], [L('Main water orbit'), L('Main water orbit copy'), L('Main water orbit copy copy'),
      L('Lower companion trail'), L('Lower companion trail copy'), L('Upper starlight trail copy')]);
    sine(p, swim, 'position.y', 0.18, 6);                     // the koi weave up and down
    spin(p, swim, -360);                                      // and circle the player
    sine(p, L('Short glints', 'emitter'), 'opacity', 0.3, 1.5, { base: 0.55 }); // star glints
    sine(p, L('Upper starlight trail copy'), 'opacity', 0.15, 3, { base: 0.52 });
  },

  'assets/vfx/aura/DragonEmperor'(p, L) {
    const compass = L('Floor | Solar compass'), seal = L('Floor | Eight-point jade seal'), inlay = L('Floor | Inner gold inlay');
    group(p, 'Floor Seal', [0, 0, 0], [compass, seal, inlay]);
    spin(p, compass, -360); spin(p, seal, 360); spin(p, inlay, -360);   // counter-turning imperial seal

    const gate = group(p, 'Dragon Gate', [0.6, 3.66, -3.55], [L('Back | Imperial dragon gate'), L('Back | Jade gate inlay'),
      L('Back | Dragon Emperor spirit'), L('Back | West jade arc'), L('Back | East jade arc')]);
    sine(p, gate, 'position.y', 0.12, 4.6);
    spin(p, L('Back | Jade gate inlay'), 360);
    sine(p, L('Back | Dragon Emperor spirit'), 'opacity', 0.1, 4.6, { base: 0.88 });

    const crown = group(p, 'Crown', [0, 5.3, 0], [L('Crown | Gold halo'), L('Crown | Sun pearl'), L('Crown | Left gold fin'),
      L('Crown | Right gold fin'), L('Crown | Apex gem'), L('Crown | Jade coronet arc')]);
    sine(p, crown, 'position.y', 0.1, 4.6);
    const pearl = L('Crown | Sun pearl');
    sine(p, pearl, 'size.w', 0.1, 2.3, { base: 1.13 }); sine(p, pearl, 'size.h', 0.1, 2.3, { base: 1.13 });
    sine(p, L('Crown | Gold halo'), 'opacity', 0.14, 4.6, { base: 0.72 });
    sine(p, L('Crown | Left gold fin'), 'rotation', 6, 4.6); sine(p, L('Crown | Right gold fin'), 'rotation', -6, 4.6);

    const west = group(p, 'West Lantern', [-3.41, 2.25, -0.33], [L('West lantern | Jade frame'), L('West lantern | Floating scale')]);
    const east = group(p, 'East Lantern', [3.32, 1.82, 0.32], [L('East lantern | Jade frame'), L('East lantern | Floating scale')]);
    sine(p, west, 'position.y', 0.15, 4.6); sine(p, east, 'position.y', 0.15, 4.6, { phase: Math.PI });
    sine(p, L('West lantern | Jade frame'), 'rotation', 4, 4.6); sine(p, L('East lantern | Jade frame'), 'rotation', -4, 4.6);
  },

  'assets/vfx/Out/CommonPerpetualAnimeFlame'(p, L) {
    const back = L('Zone A | PE_DarkInkFlameBack'), inner = L('Zone A | PE_InnerBrightFlame');
    const flame = group(p, 'Flame Body', [0, 1.9, 0], [back, inner]);
    sine(p, flame, 'position.x', 0.18, 3);                                   // the flame sways
    sine(p, inner, 'position.x', 0.1, 2, { phase: 1 });
    const pool = L('Zone B | PE_GroundGlowPool'), glow = L('Zone B | PE_CoreAmbientGlow');
    group(p, 'Flame Glow', [0, 0, 0], [pool, glow]);
    sine(p, pool, 'size.w', 0.5, 3, { base: 5.6 }); sine(p, pool, 'size.h', 0.5, 3, { base: 5.6 });
    flicker(p, glow, 'opacity', 0.42, 0.1, 11);
    const sparkles = L('Zone C | PE_StarSparkles');
    group(p, 'Flame Sparks', [0, 2.4, 0], [L('Zone C | PE_RisingDroplets'), sparkles]);
    sine(p, sparkles, 'opacity', 0.25, 1.5, { base: 0.7 });
  },

  'assets/vfx/Out/PerpetualCrimsonRoseTriStar'(p, L) {
    const spinAll = (layer, degrees) => spin(p, layer, degrees);
    group(p, 'Ground Seal', [0, 0, 0], [L('Ground | Light pool'), L('Ground | Celestial seal'), L('Ground | Rotating slash ring'), L('Ground | Angled rune slash ring')]);
    spinAll(L('Ground | Celestial seal'), 360); spinAll(L('Ground | Rotating slash ring'), -360); spinAll(L('Ground | Angled rune slash ring'), 720);

    const core = group(p, 'Prism Core', [0, 3, 0], [L('Core | Prismatic dispersion mist'), L('Core | Prismatic radial rays'),
      L('Core | Prismatic horizon sheen'), L('Core | Prismatic lens flare')]);
    sine(p, core, 'position.y', 0.1, 3);
    spinAll(L('Core | Prismatic radial rays'), 360);
    sine(p, L('Core | Prismatic lens flare'), 'opacity', 0.1, 3, { base: 0.88 });

    group(p, 'Sky Circle', [0, 14.4, -3.5], [L('Sky | Overhead celestial magic circle'), L('Sky | Inner rotating magic ring')]);
    spinAll(L('Sky | Overhead celestial magic circle'), 360); spinAll(L('Sky | Inner rotating magic ring'), -360);
    spinAll(L('Crown | Backdrop celestial wheel'), -360);

    const star = (prefix, centre, phase, nebulaSpin, ringSpin) => {
      const members = ['Outer crimson halo', 'Churning nebula', 'Iris orbital ring', 'Gazing 4-point cross']
        .concat(prefix === 'Center Star' ? ['Prismatic pupil glint'] : []).map(name => L(`${prefix} | ${name}`));
      const holder = group(p, prefix, centre, members);
      sine(p, holder, 'position.y', 0.25, 3, { phase });
      spinAll(L(`${prefix} | Churning nebula`), nebulaSpin);
      spinAll(L(`${prefix} | Iris orbital ring`), ringSpin);
      spinAll(L(`${prefix} | Gazing 4-point cross`), 90);                    // four-point cross repeats every 90 degrees
      sine(p, L(`${prefix} | Outer crimson halo`), 'opacity', 0.12, 3, { base: 0.42, phase });
      return holder;
    };
    const center = star('Center Star', [0, 10.6, -4.4], 0, 360, -360);
    const left = star('Left Star', [-7.4, 8.2, -3.6], Math.PI / 2, 360, -360);
    const right = star('Right Star', [7.4, 8.2, -3.6], Math.PI, -360, 360);
    const formation = group(p, 'Tri-Star Formation', [0, 9, -4], [center, left, right]);
    sine(p, formation, 'position.y', 0.12, 6);
    sine(p, L('Center Star | Prismatic pupil glint'), 'opacity', 0.2, 1.5, { base: 0.7 });
    sine(p, L('Field | Starlight sparkles'), 'opacity', 0.2, 1.5, { base: 0.7 });
  },

  'assets/vfx/Out/PerpetualPrismaticFrost'(p, L) {
    const ground = ['Zone B | PE_Ground_LightPool', 'Zone B | PE_Ground_FrostVortex', 'Zone B | PE_Ground_RippleRings A', 'Zone B | PE_Ground_RippleRings B',
      'Zone B | Beam_GroundFrostInner', 'Zone B | Beam_GroundFrostOuter'].map(name => L(name));
    group(p, 'Ground Frost', [0, 0, 0], ground);
    spin(p, L('Zone B | PE_Ground_FrostVortex'), 360);

    const orb = L('Zone A | PE_Core_GlacialOrb'), rays = L('Zone A | PE_Core_RadialRays'), flare = L('Zone A | PE_Core_PrismaticFlare'), sheen = L('Zone A | PE_Core_PrismaticSheen');
    const coreGroup = group(p, 'Frost Core', [0, 3.15, 0], [orb, rays, sheen, flare, L('Zone A | PE_Body_PrismMist_A'), L('Zone A | PE_Body_PrismMist_B'), L('Zone A | PE_Body_FrostWisps')]);
    sine(p, coreGroup, 'position.y', 0.12, 3);
    sine(p, orb, 'size.w', 0.3, 3, { base: 5.5 }); sine(p, orb, 'size.h', 0.3, 3, { base: 5.5 });
    spin(p, rays, -360);
    sine(p, flare, 'opacity', 0.08, 3, { base: 0.88 });
    sine(p, sheen, 'opacity', 0.1, 3, { base: 0.65, phase: Math.PI });

    const field = ['PE_Field_FrostDust', 'PE_Field_RisingStreaks', 'PE_Field_Snowflakes_A', 'PE_Field_Snowflakes_B', 'PE_Field_IceShards', 'PE_Field_DiamondGlints']
      .map(name => L(`Zone C | ${name}`));
    group(p, 'Frost Field', [0, 0, 0], field);
    sine(p, L('Zone C | PE_Field_DiamondGlints'), 'opacity', 0.2, 1.5, { base: 0.72 });
  },

  'assets/vfx/Out/PerpetualVoidViolet'(p, L) {
    const named = prefix => p.layers.filter(layer => layer.name.startsWith(prefix));
    const position = [0, 6.4, -3.2];
    const disk = group(p, 'Accretion Disk', position, named('Accretion - '));
    const horizon = L('Singularity - Event Horizon'), corona = L('Singularity - Outer Abyssal Corona'), ring = L('Singularity - Photon Sphere Ring');
    const hole = group(p, 'Singularity', position, [...named('Singularity - '), disk]);   // the disk is a child of the singularity
    sine(p, hole, 'position.y', 0.25, 4.5);
    sine(p, horizon, 'size.w', 0.35, 4.5, { base: 11.8 }); sine(p, horizon, 'size.h', 0.35, 4.5, { base: 11.8 });
    sine(p, corona, 'opacity', 0.12, 4.5, { base: 0.78 });
    spin(p, ring, 360);
    sine(p, disk, 'position.y', 0.08, 3);
    group(p, 'Void Ground', [0, 0, 0], named('Ground - '));
    spin(p, L('Ground - Counter-rotating Ink Vortex'), -360);
    sine(p, L('Ground - Abyssal Void Pool'), 'opacity', 0.08, 4.5, { base: 0.86 });
    sine(p, L('Flow - Cosmic Star Glints'), 'opacity', 0.2, 1.5, { base: 0.7 });
  },
};

// ---- run -------------------------------------------------------------------------------------------------------
const backups = join(root, 'build', 'aura-project-backups');
mkdirSync(backups, { recursive: true });
let upgraded = 0;
for (const [folder, recipe] of Object.entries(recipes)) {
  const file = join(root, folder, 'project.json');
  const project = parseProject(JSON.parse(readFileSync(file, 'utf8')));
  if (project.layers.some(layer => layer.assetId === null && layer.kind === 'sprite')) { // a group exists: already upgraded
    console.log('skip (already upgraded):', folder);
    continue;
  }
  const copy = join(backups, folder.split('/').pop() + '.project.json');
  if (!existsSync(copy)) copyFileSync(file, copy);
  recipe(project, finder(project));
  parseProject(JSON.parse(JSON.stringify(project))); // must still validate
  writeFileSync(file, JSON.stringify(project, null, 2) + '\n');
  const keys = project.layers.reduce((sum, layer) => sum + layer.tracks.reduce((n, track) => n + track.keys.length, 0), 0);
  const groups = project.layers.filter(layer => layer.assetId === null).length;
  console.log(`upgraded ${folder}: ${project.layers.length} layers, ${groups} groups, ${keys} keys`);
  upgraded++;
}
console.log(`${upgraded} project(s) upgraded. Backups: ${backups}`);
