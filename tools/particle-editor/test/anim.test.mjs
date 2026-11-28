import assert from 'node:assert/strict';
import test from 'node:test';
import * as anim from '../../../build/aura-particle-editor/app/anim.js';
import { createLayer, createProject, parseProject } from '../../../build/aura-particle-editor/app/model.js';

const track = (...pairs) => ({ property: 'opacity', keys: pairs.map(([time, value, mode = 'auto']) => anim.makeKey(time, value, mode)) });

test('evalTrack holds ends, interpolates, and honours linear / step', () => {
  const linear = track([0, 0, 'linear'], [2, 1, 'linear']);
  assert.equal(anim.evalTrack(linear, -1), 0);
  assert.equal(anim.evalTrack(linear, 3), 1);
  assert.ok(Math.abs(anim.evalTrack(linear, 1) - 0.5) < 1e-9);
  const step = track([0, 0, 'step'], [1, 1, 'step']);
  assert.equal(anim.evalTrack(step, 0.99), 0);
  assert.equal(anim.evalTrack(step, 1), 1);
});

test('auto tangents do not overshoot a peak', () => {
  const peak = track([0, 0], [1, 1], [2, 0]);
  for (let t = 0; t <= 2; t += 0.05) assert.ok(anim.evalTrack(peak, t) <= 1 + 1e-9);
  assert.ok(Math.abs(anim.evalTrack(peak, 1) - 1) < 1e-9);
});

test('switching to free keeps the curve shape', () => {
  const layer = createLayer('sprite');
  anim.upsertKey(layer, 'opacity', 0, 0); anim.upsertKey(layer, 'opacity', 1, 0.8); anim.upsertKey(layer, 'opacity', 2, 0.2);
  const t = layer.tracks[0];
  const before = anim.evalTrack(t, 0.5);
  anim.setMode([layer], new Set(t.keys.map(key => anim.refString({ layerId: layer.id, property: 'opacity', keyId: key.id }))), 'free');
  assert.ok(Math.abs(anim.evalTrack(t, 0.5) - before) < 1e-9);
});

test('withTracks overrides animated properties and leaves the source alone', () => {
  const layer = createLayer('emitter');
  anim.upsertKey(layer, 'position.y', 0, 0); anim.upsertKey(layer, 'position.y', 2, 4, 'linear');
  anim.upsertKey(layer, 'emitter.rate', 0, 10);
  const view = anim.withTracks(layer, 1);
  assert.ok(Math.abs(view.position[1] - 2) < 0.6 && view.position[1] > 0);
  assert.equal(view.emitter.rate, 10);
  assert.equal(layer.position[1], 0.15);
  assert.equal(anim.withTracks(createLayer('sprite'), 1).tracks.length, 0);
});

test('keys merge, move, copy and paste', () => {
  const layer = createLayer('sprite');
  const a = anim.upsertKey(layer, 'opacity', 0, 0.1), b = anim.upsertKey(layer, 'opacity', 1, 0.9);
  const refs = new Set([anim.refString({ layerId: layer.id, property: 'opacity', keyId: b.id })]);
  b.time = 0; anim.normalizeTracks(layer, refs);
  assert.equal(layer.tracks[0].keys.length, 1);
  assert.equal(layer.tracks[0].keys[0].value, 0.9);
  const clip = anim.copyKeys([layer], refs);
  const pasted = anim.pasteKeys([layer], clip, 2);
  assert.equal(pasted.length, 1);
  assert.equal(layer.tracks[0].keys.length, 2);
  assert.equal(anim.deleteKeys([layer], new Set(pasted)), 1);
  void a;
});

test('tracks survive a project round trip and are validated', () => {
  const project = createProject();
  const layer = createLayer('ribbon');
  anim.upsertKey(layer, 'ribbon.radius', 0, 1); anim.upsertKey(layer, 'ribbon.radius', 3, 2);
  project.layers.push(layer);
  const parsed = parseProject(JSON.parse(JSON.stringify(project)));
  assert.equal(parsed.layers[0].tracks[0].keys.length, 2);
  const bad = JSON.parse(JSON.stringify(project));
  bad.layers[0].tracks[0].property = 'emitter.rate';
  assert.throws(() => parseProject(bad), /animatable/);
  const dup = JSON.parse(JSON.stringify(project));
  dup.layers[0].tracks[0].keys[1].time = 0;
  assert.throws(() => parseProject(dup), /same time/);
});
