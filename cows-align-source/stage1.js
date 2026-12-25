// ---------- Stage 1: Grassy Plains ----------
// Made for the jump and the roll, with a single gap for a dive. The other gaps are 4 or so at most, and no step is higher than 1.8.
const BARK = painted(new THREE.MeshLambertMaterial({ vertexColors: true }), 'diffuseColor.rgb *= 0.72 + 0.4 * noise3(vec3(vSpot.x * 3.0, vSpot.y * 3.0, vSpot.z * 0.5));');
const HAYSTACK = painted(new THREE.MeshLambertMaterial({ vertexColors: true }), 'diffuseColor.rgb *= 0.75 + 0.4 * noise3(vec3(vSpot.x * 1.5, vSpot.y * 14.0, vSpot.z * 1.5));');

// Stacks of hay bales, too high to jump over. A roll, a kick or a dive breaks the bales it runs into, and whatever lies on top
// of those breaks too. Every bale is a block of its own. They are back when the cow is.
const hays = [], BALE_HIGH = 1.15, BALE_ROWS = 3, baleShapes = {};
const baleLook = tone => (group, w, h, d) => {
  const long = Math.max(w, d), thick = Math.min(w, d);
  const shape = baleShapes[[long, thick, tone]] ??= merge([
    [roundedBox(long - 0.06, h - 0.05, thick - 0.04, 0.1).clone(), [0xf0cb62, 0xe3b94f, 0xeac25a][tone]],
    ...[-1, 1].map(s => [new THREE.BoxGeometry(0.08, h - 0.03, thick).translate(s * long / 4, 0, 0), 0xb5522e]),
  ]);
  addMesh(shape, HAYSTACK, 0, 0, 0, group).rotation.y = (d > w ? Math.PI / 2 : 0) + (Math.random() < 0.5 ? Math.PI : 0);
};
function hay(lane, x, base, depth, w, long = 1.4) {
  const across = Math.max(1, Math.round(w / 1.9)), deep = Math.max(1, Math.round(long / 1.9)), wide = w / across, thick = long / deep, meshes = [];
  for (let i = 0; i < across; i++) for (let k = 0; k < deep; k++) {
    const pile = [];   // from the bottom up
    for (let row = 0; row < BALE_ROWS; row++) {
      const p = lane.land(x + (i + 0.5) * wide - w / 2, base + (row + 1) * BALE_HIGH, depth + (k + 0.5) * thick - long / 2, wide, thick,
        { h: BALE_HIGH, look: baleLook((row * 2 + i + k) % 3), turf: null, dust: 0xecc45a });
      Object.assign(p, { pile, row, fade: true });
      pile.push(p);
      hays.push(p);
      meshes.push(...p.group.children);
    }
  }
  // The whole stack turns see-through at once
  const [wx, wz] = lane.spot(x, depth), turned = Math.abs(Math.sin(lane.yaw)) > 0.5, high = BALE_HIGH * BALE_ROWS;
  fadeOut(meshes, { x: wx, y: lane.level + base + high, z: wz, w: turned ? long : w, h: high, d: turned ? w : long });
}
// Whether the cow is about to run into p. The head goes first, so it has to count too.
const reaches = (p, ahead) => overXZ(p, R + ahead) || (!p.gone && !headTucked() &&
  Math.abs(headX() - p.x) < p.w / 2 + HEAD_R + ahead && Math.abs(headZ() - p.z) < p.d / 2 + HEAD_R + ahead);
function smashHay() {
  let hit = false;
  for (const p of hays) {
    if (p.gone || pos.y >= p.y - 0.3 || pos.y + height <= p.y - p.h + 0.1 || !reaches(p, 0.35)) continue;
    hit = true;
    for (const q of p.pile.slice(p.row)) {   // this one and all on top of it
      if (q.gone) continue;
      q.gone = true;
      q.group.visible = false;
      burst(q.x, q.y - q.h, q.z, 9, q.row % 2 ? 0xd9a83f : 0xecc45a, 2.2);
    }
  }
  if (!hit) return;
  burst(pos.x + Math.sin(facing), pos.y + 0.8, pos.z + Math.cos(facing), 14, 0xecc45a, 2.4);
  sfx.smash();
}
function stackHay() {
  for (const p of hays) {
    p.gone = false;
    p.group.visible = true;
  }
}

// A high fence of boards right across a path, with 1.25 of room below it: roll through
const boards = (group, w, h, d) => {
  const long = Math.max(w, d), parts = [], posts = Math.max(2, Math.round(long / 5) + 1);
  for (let i = 0; i < 4; i++) parts.push([roundedBox(long, h / 4 - 0.1, 0.16, 0.04).clone().translate(0, (i - 1.5) * h / 4, 0), i % 2 ? 0xb98552 : 0xa87446]);
  for (let i = 0; i < posts; i++) parts.push([new THREE.BoxGeometry(0.3, h + 0.1, 0.4).translate((i / (posts - 1) - 0.5) * (long - 0.3), 0, 0), 0x8a5f38]);
  addMesh(merge(parts), BARK, 0, 0, 0, group).rotation.y = d > w ? Math.PI / 2 : 0;
};
function rail(lane, x, base, depth, w) {
  lane.land(x, base + 4.2, depth, w, 0.5, { h: 2.95, look: boards, turf: null, fade: true, dust: 0xb07a48 });
  for (const at of w > 12 ? [-0.5, -0.25, 0.25, 0.5] : [-0.5, 0.5]) {
    lane.land(x + at * (w - 0.4), base + 1.25, depth, 0.4, 0.5, { h: 1.25, color: 0x8a5f38, cap: null, turf: null });
  }
}

// A hollow log lying on the ground along a lane, to roll through or to walk on top of. `top` is the height of the ground.
// The way in is too low to stand in, and the step up to its floor is low enough to roll over.
const CUT_WOOD = painted(new THREE.MeshLambertMaterial({ color: 0xe6b878 }), `
  float ring = length(vec2(vSpot.x / 1.55, (vSpot.y - 0.93) / 1.12)) + 0.015 * noise3(vSpot * 3.0);
  diffuseColor.rgb *= 0.78 + 0.22 * smoothstep(0.1, 0.4, abs(fract(ring * 14.0) - 0.5) * 2.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0x6f4a2e)}, smoothstep(0.93, 0.945, ring));`);
function hollowLog(lane, x, top, depth, long) {
  const part = (side, up, w, h) => lane.land(x + side, top + up, depth, w, long, { h, hidden: true, turf: null, dust: 0xb07a48 });
  part(0, 0.15, 2.2, 0.3);
  for (const s of [-1, 1]) part(s * 1.25, 1.4, 0.5, 1.4);
  part(0, 2.05, 2.5, 0.7);
  // Nothing grows right in front of the openings
  for (const s of [-1, 1]) lane.land(x, top + 0.04, depth + s * (long / 2 + 0.8), 3, 1.6, { h: 0.05, hidden: true, turf: null, dust: DUST.grass });

  // Two ovals, the inner one with a flat floor
  const ring = new THREE.Shape().absellipse(0, 0.93, 1.55, 1.12, 0, Math.PI * 2, false, 0);
  ring.holes.push(new THREE.Path().absellipse(0, 0.8, 1.22, 0.85, -0.871, Math.PI + 0.871, false, 0));
  const g = new THREE.ExtrudeGeometry(ring, { depth: long, steps: 12, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -long / 2);
  const { position, normal } = g.attributes, ends = g.groups[0].count, colors = [], v = new THREE.Vector3();
  const bark = new THREE.Color(0x8a6040), wood = new THREE.Color(0xc99560), deep = new THREE.Color(0x6b4830), c = new THREE.Color();
  for (let i = ends; i < position.count; i++) {
    const px = position.getX(i), py = position.getY(i), outside = Math.hypot(px / 1.55, (py - 0.93) / 1.12) > 0.97;
    if (outside) c.copy(bark);
    else c.lerpColors(wood, deep, Math.min(1, (long / 2 - Math.abs(position.getZ(i))) / 5));   // darker further in
    colors.push(c.r, c.g, c.b);
    if (outside) v.set(px / 1.55 ** 2, (py - 0.93) / 1.12 ** 2, 0).normalize();
    else if (normal.getY(i) < 0.999) v.set(-px / 1.22 ** 2, (0.8 - py) / 0.85 ** 2, 0).normalize();
    else v.set(0, 1, 0);
    normal.setXYZ(i, v.x, v.y, v.z);
  }
  const slice = (from, to) => {
    const piece = new THREE.BufferGeometry();
    for (const name of ['position', 'normal']) piece.setAttribute(name, new THREE.BufferAttribute(g.attributes[name].array.slice(from * 3, to * 3), 3));
    return piece;
  };
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top, turned = Math.abs(Math.sin(lane.yaw)) > 0.5;
  const meshes = [
    addMesh(slice(0, ends), CUT_WOOD, wx, y, wz, scene),
    addMesh(slice(ends, position.count).setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)), BARK, wx, y, wz, scene),
  ];
  for (const m of meshes) {
    m.rotation.y = lane.yaw;
    m.receiveShadow = false;   // else it would be pitch dark inside
  }
  fadeOut(meshes, { x: wx, y: y + 2.05, z: wz, w: turned ? long : 3.1, h: 2, d: turned ? 3.1 : long });
}

// Giant daisies on long stems, which sink slowly under the cow
const daisyShape = merge([
  ...Array.from({ length: 10 }, (_, i) => [new THREE.SphereGeometry(1, 12, 8).scale(1.1, 0.16, 0.55).translate(1.35, 0.08, 0).rotateY(i * Math.PI / 5), i % 2 ? 0xffffff : 0xf1f4ff]),
  [new THREE.CylinderGeometry(0.85, 1, 0.42, 20).translate(0, 0.06, 0), 0xffc62e],
  [new THREE.CylinderGeometry(0.17, 0.22, 18, 8).translate(0, -9, 0), 0x4f9e3f],
  ...[-1, 1].map(s => [new THREE.SphereGeometry(1, 10, 6).scale(1.2, 0.1, 0.45).rotateZ(s * 0.5).translate(s * 1.1, -4 - s, 0), 0x5fb04a]),
]);
const daisy = (lane, x, top, depth) =>
  lane.land(x, top, depth, 3.4, 3.4, { h: 0.5, look: group => addMesh(daisyShape, SMOOTH, 0, 0, 0, group), sink: true, turf: null, dust: 0xffffff });

// Stumps of big trees
const stumpLook = (group, w, h) => {
  const r = w * 0.56;
  addMesh(merge([
    [new THREE.CylinderGeometry(r, r * 1.2, h, 14), 0x8a6040],
    ...[0.93, 0.68, 0.64, 0.38, 0.34].map((part, i) => [new THREE.CylinderGeometry(r * part, r * part, 0.04, 20).translate(0, h / 2 + 0.004 * i, 0), i % 2 ? 0xb98552 : 0xe0ad6c]),
  ]), BARK, 0, 0, 0, group);
};
const stump = (lane, x, top, depth) => solid(lane, x, top, depth, 3, 3, { look: stumpLook, turf: null, dust: 0xb07a48 });

// A windmill to ride. A platform hangs on the end of each sail, and at the top it passes a round balcony.
// The balcony goes all the way around the tower. Gives its height and the depth of the middle of the tower.
const mills = [], MILL_SPEED = 0.5, SAIL = 8.5, BALCONY = 5.9, MILL_BACK = BALCONY + 2.2;
// Something round to bump into or stand on, made of boxes that share their middle
function drum(lane, top, depth, r, h, turns, dust) {
  for (const a of turns) lane.land(0, top, depth, 2 * r * Math.cos(a * Math.PI / 180), 2 * r * Math.sin(a * Math.PI / 180), { h, hidden: true, turf: null, dust });
}
function windmill(lane, base, depth) {
  const hub = base + SAIL + 0.9, parts = [], wood = 0x8a5f38;
  for (let i = 0; i < 4; i++) {
    const late = i * Math.PI / 2, add = (g, color) => parts.push([g.rotateZ(-late), color]);
    lane.land(0, hub, depth, 3, 3, { h: 0.5, color: PLANK, cap: null, turf: null, dust: 0xb07a48, move: { wheel: true, axis: 'across', amp: SAIL, speed: MILL_SPEED, late } });
    // The sail is behind its platform, so that it never goes through the cow
    add(new THREE.BoxGeometry(0.3, SAIL, 0.18).translate(0, SAIL / 2, -1.85), wood);
    add(new THREE.BoxGeometry(1.8, 6.3, 0.05).translate(1.05, 4.85, -1.85), 0xfffdf2);
    for (let k = 0; k < 7; k++) add(new THREE.BoxGeometry(2, 0.1, 0.12).translate(1.05, 1.7 + k * 1.05, -1.85), 0xd9524a);
    add(new THREE.CylinderGeometry(0.13, 0.13, 3.2, 8).rotateX(Math.PI / 2).translate(0, SAIL, -0.35), wood);
  }
  parts.push([new THREE.CylinderGeometry(0.8, 0.8, 0.6, 12).rotateX(Math.PI / 2).translate(0, 0, -1.9), 0xd9524a]);
  parts.push([new THREE.CylinderGeometry(0.3, 0.3, 3.4, 10).rotateX(Math.PI / 2).translate(0, 0, -3.5), wood]);
  const [x, z] = lane.spot(0, depth), stand = new THREE.Group();
  stand.position.set(x, lane.level + hub - 0.25, z);
  stand.rotation.y = lane.yaw;
  scene.add(stand);
  mills.push(addMesh(merge(parts), SMOOTH, 0, 0, 0, stand));

  // The tower, which goes on well above the balcony, and its roof
  const middle = depth + MILL_BACK, high = 2 * SAIL + 0.4, tall = high + 6, top = base + high, [tx, tz] = lane.spot(0, middle), ground = lane.level + base;
  drum(lane, top - 0.4, middle, 3.55, high - 0.4, [22.5, 45, 67.5], 0xffffff);
  drum(lane, base + tall + 1.5, middle, 2.9, tall + 1.5 - high, [22.5, 45, 67.5], 0xffffff);
  const tower = addMesh(merge([
    [new THREE.CylinderGeometry(2.7, 3.9, tall, 8).rotateY(Math.PI / 8).translate(0, tall / 2, 0), 0xfaf3e3],
    [new THREE.CylinderGeometry(3.85, 4, 1.6, 8).rotateY(Math.PI / 8).translate(0, 0.8, 0), 0xc97b5a],
    [new THREE.CylinderGeometry(3.3, 3.1, 0.4, 8).rotateY(Math.PI / 8).translate(0, tall, 0), wood],
    [new THREE.CylinderGeometry(0.25, 3.3, 3.6, 8).rotateY(Math.PI / 8).translate(0, tall + 2, 0), 0xd9524a],
    [blob(0.45, 0, tall + 4, 0, 2), 0xf2c230],
    // A door below and one onto the balcony, and windows
    [new THREE.BoxGeometry(1.7, 2.7, 0.3).translate(0, 1.35, 3.6), wood],
    [new THREE.BoxGeometry(1.3, 2.2, 0.3).translate(0, high + 1.1, 2.74), wood],
    ...[[5.6, 3.34], [11.5, 3.06], [high + 4.2, 2.58]].map(([y, out]) => [new THREE.BoxGeometry(1.1, 1.3, 0.3).translate(0, y, out), 0x6fb7e8]),
  ]), FACETED, tx, ground, tz, scene);
  tower.rotation.y = lane.yaw;
  fadeOut([tower], { x: tx, y: ground + tall + 3.6, z: tz, w: 5.8, h: tall + 3.6, d: 5.8 });

  // The balcony: boards that all point to the tower, on slanted beams
  drum(lane, top, middle, BALCONY, 0.4, [15, 30, 45, 60, 75], 0xb07a48);
  const boardCount = 32, turn = Math.PI * 2 / boardCount, balcony = addMesh(merge([
    ...Array.from({ length: boardCount }, (_, i) => {
      const board = new THREE.Shape().absarc(0, 0, BALCONY, i * turn, (i + 1) * turn - 0.012, false);
      board.absarc(0, 0, 2.6, (i + 1) * turn - 0.012, i * turn, true);
      return [new THREE.ExtrudeGeometry(board, { depth: 0.36, bevelEnabled: false, curveSegments: 3 }).rotateX(-Math.PI / 2).translate(0, -0.36, 0), [0xb98552, 0xa87446, 0xc6935f][i * 2 % 3]];
    }),
    [new THREE.TorusGeometry(BALCONY, 0.15, 6, 56).rotateX(Math.PI / 2).translate(0, -0.2, 0), wood],
    ...Array.from({ length: 8 }, (_, i) => [new THREE.BoxGeometry(0.3, 3.5, 0.3).rotateZ(-0.72).translate(4.25, -1.7, 0).rotateY(i * Math.PI / 4 + Math.PI / 8), wood]),
  ]), BARK, tx, ground + high, tz, scene);
  fadeOut([balcony], { x: tx, y: ground + high, z: tz, w: 2 * BALCONY, h: 0.4, d: 2 * BALCONY });
  return [top, middle];
}
const note = (lane, x, top, depth, w, text) => {
  const [sx, sz] = lane.spot(x, depth);
  makeSign(sx, lane.level + top + 1.8, sz, w, 1, [text].flat(), lane.yaw, 1.3);
};

const plains = addStage({ place: 'Grassy Plains', x: 0, z: -61.5, yaw: 0, style: GRASSY, color: 0x8dff9a, route: 'plains', dev: 34, prize: 'Plain and Simple' });
const plainsTop = plains.turnRight(109).turnRight(118).turnRight(81);   // its last leg
{
  const a = plains, b = a.turnRight(109), c = b.turnRight(118), d = plainsTop;

  // First leg: a meadow with two steps up to the next one
  solid(a, 0, 0, 14, 36, 28);
  a.mound(0, 1.8, 25, 12, 6);
  a.mound(9, 1.7, 13.5, 4.5, 4.5);
  a.mound(12.5, 3.4, 19.5, 4.5, 4.5);
  // Low fences to jump over and high ones to roll under, then a wall of hay
  solid(a, 0, 3.4, 49, 20, 42);
  fence(a, 0, 4.2, 35, 20, 0.3);
  rail(a, 0, 3.4, 42, 20);
  fence(a, 0, 4.2, 49, 20, 0.3);
  rail(a, 0, 3.4, 56, 20);
  note(a, -7.5, 3.4, 39.5, 3.6, 'Shift: roll');
  for (const x of [-7.5, -2.5, 2.5, 7.5]) hay(a, x, 3.4, 65.5, 5);
  note(a, -6, 3.4, 61, 3.6, 'Roll into hay');
  // Daisies over the water
  daisy(a, 0, 3.6, 75);
  daisy(a, 3.5, 4.4, 81);
  daisy(a, -1, 5.2, 87.2);
  daisy(a, 2, 5.8, 93.5);
  solid(a, 0, 5.8, 109, 24, 22, { checkpoint: [2.5, 8], turn: b.yaw });
  hay(a, -9, 5.8, 113, 3, 3);   // with a can in it

  // Second leg: through a hollow log, then over the water on islands that float from side to side
  hollowLog(b, 0, 5.8, 18.5, 17);   // 2 of it on the ground at each end
  solid(b, 0, 5.8, 35, 22, 20);
  b.land(0, 5.6, 50.3, 3.6, 3.6, { h: 1.2, move: { axis: 'across', amp: 4, speed: 1.1 } });
  b.land(0, 5.6, 57, 3.6, 3.6, { h: 1.2, move: { axis: 'across', amp: -4, speed: 1.1 } });
  b.land(0, 5.6, 63.7, 3.6, 3.6, { h: 1.2, move: { axis: 'across', amp: 4, speed: 1.1 } });
  solid(b, 0, 5.8, 82.75, 20, 27.5, { checkpoint: [2.5, 11.25] });
  // Two steps up a hill, and a dive down from it. The gap is 10.5: a plain jump falls just short.
  b.mound(0, 7.6, 84, 12, 6, 5.8);
  b.mound(0, 9.4, 91.75, 10, 9.5, 5.8);
  note(b, -3, 9.4, 91, 3.4, ['In the air,', 'Shift: dive']);
  solid(b, 0, 6.9, 118, 24, 22, { checkpoint: [2.5, 8], turn: c.yaw });

  // Third leg: one wall of hay after another on a narrow path, then up the stumps
  solid(c, 0, 6.9, 33, 9, 34, { checkpoint: [2.5, 14.5] });
  for (const depth of [22, 30, 38, 46]) for (const s of [-1, 1]) hay(c, s * 2.25, 6.9, depth, 4.5);
  solid(c, 8.5, 8.4, 34, 3.4, 3.4);
  stump(c, -3, 8.4, 54.6);
  stump(c, 2.5, 10, 60);
  stump(c, -2, 11.6, 65.6);
  solid(c, 0, 12.4, 81, 24, 22, { checkpoint: [2.5, 8], turn: d.yaw });
  hay(c, -9, 12.4, 87, 3, 3);   // with a can in it

  // Last leg: jump, roll, jump, roll, and a ride on the windmill to its balcony, with the grass at the door
  solid(d, 0, 12.4, 20, 8, 8);
  for (const s of [-1, 1]) hay(d, s * 2, 12.4, 20.5, 4);
  solid(d, 4, 12.4, 32, 8, 8);
  rail(d, 4, 12.4, 32.5, 8);
  solid(d, 1, 12.4, 45, 8, 10);
  for (const s of [-1, 1]) hay(d, 1 + s * 2, 12.4, 44, 4);
  rail(d, 1, 12.4, 46.6, 8);
  solid(d, 0, 12.4, 71, 30, 34, { checkpoint: [2.5, 14.5] });
  stump(d, 11, 14.2, 60);
  stump(d, 12.8, 16, 65.5);
  const [balcony, middle] = windmill(d, 12.4, 66);

  fence(a, 0, 0.8, 0.3, 35, 0.3);
  for (const s of [-1, 1]) fence(a, s * 17.7, 0.8, 14, 0.3, 27.8);
  plant(a, crownShape, [[-15, 0, 5], [15, 0, 6], [-15, 0, 22], [-8.5, 3.4, 31], [8.5, 3.4, 60], [-10, 5.8, 100], [-10, 5.8, 118]]);
  plant(b, crownShape, [[-9, 5.8, 28], [9, 5.8, 42], [-8.5, 5.8, 78], [8.5, 5.8, 73], [-10, 6.9, 109], [-10, 6.9, 127]]);
  plant(c, crownShape, [[-10, 12.4, 72], [10, 12.4, 72]]);
  plant(d, crownShape, [[-13.5, 12.4, 57], [-13.5, 12.4, 79], [13.5, 12.4, 79]]);

  addCans(plains, a, [[12.5, 3.4, 19.5], [8.5, 3.4, 45.5], [-1, 5.2, 87.2], [-9, 5.8, 113]]);
  addCans(plains, b, [[0, 5.95, 18.5, 'low'], [0, 5.6, 57], [8, 5.8, 92], [9, 6.9, 125]]);
  addCans(plains, c, [[8.5, 8.4, 34], [-2, 11.6, 65.6], [-9, 12.4, 87]]);
  addCans(plains, d, [[12.8, 16, 65.5]]);
  addGoal(plains, d, 0, balcony, middle - 4.4);   // in front of the door

  stagePad(a, 0, 0, 2.6, null);
  stagePad(d, -5, 12.4, 83.5, null);   // on the ground behind the windmill
}

