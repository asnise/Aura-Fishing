import assert from 'node:assert/strict';
import test from 'node:test';
import * as h from '../../../build/aura-particle-editor/app/hierarchy.js';
import { createLayer, createProject, parseProject } from '../../../build/aura-particle-editor/app/model.js';

const make = (name, extra = {}) => Object.assign(createLayer('sprite'), { name, position: [0, 0, 0] }, extra);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

test('child position follows parent translation and rotation about Y', () => {
  const parent = make('p', { position: [10, 1, 0], rotation: 90 });
  const child = make('c', { position: [2, 0, 0], parent: parent.id, rotation: 15 });
  const world = h.computeWorlds([parent, child]).get(child.id);
  near(world.position[0], 10); near(world.position[2], 2); near(world.position[1], 1);
  near(world.rotation, 105);
});

test('hidden parent hides children', () => {
  const parent = make('p', { visible: false });
  const child = make('c', { parent: parent.id });
  assert.equal(h.computeWorlds([parent, child]).get(child.id).visible, false);
});

test('reparent keeps the world position and refuses loops', () => {
  const a = make('a', { position: [5, 0, 0], rotation: 30 });
  const b = make('b', { position: [1, 2, 3] });
  const layers = [a, b];
  const before = h.computeWorlds(layers).get(b.id);
  assert.ok(h.reparent(layers, b.id, a.id, null, h.computeWorlds(layers)));
  const after = h.computeWorlds(layers).get(b.id);
  for (let i = 0; i < 3; i++) near(after.position[i], before.position[i]);
  near(after.rotation, before.rotation);
  assert.equal(h.reparent(layers, a.id, b.id, null), false);
  assert.equal(h.reparent(layers, a.id, a.id, null), false);
});

test('flatten is tree order and cloneSubtree gives fresh ids', () => {
  const a = make('a'), c = make('c', { parent: a.id }), b = make('b');
  const rows = h.flatten([a, b, c]);
  assert.deepEqual(rows.map(row => [row.layer.name, row.depth]), [['a', 0], ['c', 1], ['b', 0]]);
  assert.deepEqual(h.flatten([a, b, c], new Set([a.id])).map(row => row.layer.name), ['a', 'b']);
  const copies = h.cloneSubtree([a, b, c], a.id);
  assert.equal(copies.length, 2);
  assert.notEqual(copies[0].id, a.id);
  assert.equal(copies[1].parent, copies[0].id);
});

test('parent survives a project round trip and bad parents are rejected', () => {
  const project = createProject();
  const a = make('a'), c = make('c', { parent: a.id });
  project.layers.push(a, c);
  assert.equal(parseProject(JSON.parse(JSON.stringify(project))).layers[1].parent, a.id);
  const loop = JSON.parse(JSON.stringify(project)); loop.layers[0].parent = c.id;
  assert.throws(() => parseProject(loop), /loop/);
  const missing = JSON.parse(JSON.stringify(project)); missing.layers[1].parent = 'nope';
  assert.throws(() => parseProject(missing), /does not match/);
});

test('layers that follow the player turn with the player facing; children inherit the turn', () => {
  const group = make('g', { position: [0, 4, -2], follow: 'character' });
  const star = make('s', { parent: group.id, position: [1, 0, 0] });
  const front = h.computeWorlds([group, star], 0);
  near(front.get(group.id).position[2], -2);
  const turned = h.computeWorlds([group, star], 180);
  near(turned.get(group.id).position[2], 2);          // behind the player is now +Z
  near(turned.get(star.id).position[0], -1);          // the child's offset turned too
  near(turned.get(group.id).rotation, 180);
  const fixed = make('w', { position: [0, 4, -2] });
  near(h.computeWorlds([fixed], 180).get(fixed.id).position[2], -2);   // world layers stay put
});
