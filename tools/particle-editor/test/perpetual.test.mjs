import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createLayer } from '../../../build/aura-particle-editor/app/model.js';
import * as preview from '../../../build/aura-particle-editor/app/render/preview.js';
import { ProjectFiles } from '../../../build/aura-particle-editor/app/server/files.js';

test('Perpetual Void-Violet opens from Examples with a fixed-size ground ring at every tier', async () => {
  const workspace = fileURLToPath(new URL('../../../', import.meta.url));
  const files = new ProjectFiles(workspace);
  assert.ok((await files.samples()).some(({ id }) => id === 'PerpetualVoidViolet'));
  const { project } = await files.sample('PerpetualVoidViolet');
  assert.equal(project.loop, true);
  const rings = project.layers.filter(layer => layer.tier === 1 && layer.kind === 'ribbon');
  assert.equal(rings.length, 2);
  assert.ok(rings.every(layer => layer.ribbon.plane === 'ground' && layer.ribbon.arc === 360 && layer.opacity > 0));
  const sprites = project.layers.filter(layer => layer.kind === 'sprite');
  assert.ok(sprites.every(layer => layer.sprite.scaleStart === layer.sprite.scaleEnd));
  assert.ok(sprites.some(layer => layer.sprite.spin > 0) && sprites.some(layer => layer.sprite.spin < 0));
  for (const layer of project.layers) {
    assert.equal(layer.timing.start, 0);
    assert.equal(layer.timing.duration, project.duration);
    assert.equal(layer.timing.fadeIn + layer.timing.fadeOut, 0);
  }
  for (const asset of project.assets) {
    const texture = await files.texture(asset.path);
    assert.equal(texture.mime, 'image/png', asset.name);
  }
});

test('prewarmed emitters keep their particles and seeds when the timeline wraps', () => {
  const e = { ...createLayer('emitter').emitter, rate: 2.4, lifetime: 1.25, prewarm: true };
  const start = preview.particleWindow(0, e, 4);
  assert.deepEqual(start, { rate: 2.5, periodBirths: 10, first: -3, last: 0, burst: 0 });
  const seam = preview.particleWindow(4, e, 4);
  assert.deepEqual(seam, { rate: 2.5, periodBirths: 10, first: 7, last: 10, burst: 0 });
  assert.equal(preview.particleWindow(0, { ...e, prewarm: false }, 4).first, 1);
});
