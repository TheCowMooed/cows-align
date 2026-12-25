// ---------- Stage 3: Moojave Desert ----------
// A canyon that a river has cut into red rock, with a circus in it. Its own things to do: quicksand, cacti, dynamite, a train,
// oil pumps, trampolines, burning hoops, a ride on a big ball, a merry-go-round, a big top and a shooting gallery.
// No part of it needs a spring jump or a milk boost.

// Bands of red and yellow rock that go on from one piece to the next
const strata = `
  float wavy = vWorld.y * 0.42 + 0.9 * noise3(vWorld * 0.09);
  float band = noise3(vec3(2.0, wavy, 5.0)), thin = noise3(vec3(7.0, wavy * 3.7, 1.0));
  vec3 stone = mix(${glsl(0xa8472c)}, ${glsl(0xe08a4f)}, smoothstep(0.25, 0.7, band));
  stone = mix(stone, ${glsl(0xf3c58b)}, smoothstep(0.6, 0.72, band * 0.5 + thin * 0.5));
  stone *= 0.82 + 0.2 * thin + 0.12 * noise3(vWorld * 2.4);`;
const ripples = `(0.9 + 0.045 * sin(vWorld.x * 1.6 + vWorld.z * 0.7 + 6.0 * noise3(vWorld * 0.25)) + 0.1 * noise3(vWorld * 0.6))`;
const MESA_ROCK = paintedColor(0xffffff, `${strata}
  diffuseColor.rgb = stone * mix(1.0, 0.7, clamp(vDrop / 15.0, 0.0, 1.0)) * (0.72 + 0.28 * smoothstep(0.3, 0.7, vDrop));`);
const SAND = paintedColor(0xefc583, `diffuseColor.rgb *= ${ripples};`);
const QUICKSAND = paintedColor(0xc8924e, `
  float stir = noise3(vec3(vWorld.xz * 0.45 + 1.4 * noise3(vec3(vWorld.xz * 0.3, clock * 0.15)), clock * 0.12));
  diffuseColor.rgb *= 0.74 + 0.42 * abs(fract(stir * 5.0) * 2.0 - 1.0);`);
const HOODOO = painted(new THREE.MeshLambertMaterial({ flatShading: true }), `${strata}
  float level = normalize(cross(dFdx(vWorld), dFdy(vWorld))).y;
  diffuseColor.rgb = mix(stone, ${glsl(0xefc583)} * ${ripples}, smoothstep(0.8, 0.95, abs(level)));`);
const CANYON_SLOPE = slopeLook(0xa8472c, 0xecbf7e, '0.88', '1.06', `${strata}
  diffuseColor.rgb = mix(stone, cover, smoothstep(0.66, 0.84, level + 0.16 * (rough - 0.5)));
  ${runningWater(0x1f8f92, 0x5fd0bd, 0xf6dfae)}`);
const DESERT = { color: MESA_ROCK, cap: SAND, capH: 0.34, turf: null, dust: 0xefc583, r: 0.16 };
const STRIPED = paintedColor(0xf2c230, `
  if (fract((vSpot.x + vSpot.y + vSpot.z) * 0.6) > 0.5) diffuseColor.rgb = ${glsl(0x2b2b30)};`);

// Shapes that aren't boxes have no `drop` of their own
const noDrop = g => g.setAttribute('drop', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1));
const plain = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
// A round pole from one point to another
function pole(from, to, r = 0.2) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), way = b.clone().sub(a), long = way.length();
  return new THREE.CylinderGeometry(r, r, long, 7)
    .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.divideScalar(long)))
    .translate(...a.add(b).multiplyScalar(0.5).toArray());
}
// Puts [geometry, color] parts down in a lane, as one mesh that is only for looking at. In them, x is across and -z is depth.
function fitted(lane, parts) {
  const [x, z] = lane.spot(0, 0), mesh = addMesh(merge(parts), SMOOTH, x, lane.level, z, scene);
  mesh.rotation.y = lane.yaw;
  return mesh;
}

// Hoodoos: pillars that the wind has worn thin below a wide cap
function hoodooLook(group, w, h, d) {
  const sides = 12, worn = Array.from({ length: sides }, () => pick(0.93, 1.03));
  const ring = (y, size) => worn.map((k, i) => {
    const a = i * Math.PI * 2 / sides, c = Math.cos(a), s = Math.sin(a), out = (c ** 4 + s ** 4) ** -0.25 * size * k / 2;
    return [c * out * w, y, s * out * d];
  });
  const rings = [ring(h / 2, 0.97), ring(h / 2 - 0.15, 1.02), ring(h / 2 - 1, 1), ring(h / 2 - 1.5, 0.68)];
  for (let y = h / 2 - 3.5; y > 1 - h / 2; y -= 2.6) rings.push(ring(y, pick(0.62, 0.86)));
  rings.push(ring(-h / 2, 1.05));
  addMesh(noDrop(stack(rings)), HOODOO, 0, 0, 0, group);
}
const hoodoo = (lane, x, top, depth, size) => solid(lane, x, top, depth, size, size, { look: hoodooLook });
// Cacti knock back whatever touches them. `on` is the part of a train that one rides on.
const cacti = [];
const cactusShape = merge([
  [new THREE.CylinderGeometry(0.4, 0.44, 2.5, 9).translate(0, 1.25, 0), 0x4f9a4a], [blob(0.4, 0, 2.5, 0, 1), 0x5aa853],
  ...[[-1, 1.1, 0.8], [1, 1.5, 0.6]].flatMap(([s, y, long]) => [
    [new THREE.CylinderGeometry(0.2, 0.2, 0.6, 8).rotateZ(Math.PI / 2).translate(s * 0.55, y, 0), 0x4a9145],
    [new THREE.CylinderGeometry(0.2, 0.2, long, 8).translate(s * 0.82, y + long / 2, 0), 0x4f9a4a],
    [blob(0.21, s * 0.82, y, 0, 1), 0x4a9145], [blob(0.2, s * 0.82, y + long, 0, 1), 0x5aa853]]),
  ...Array.from({ length: 30 }, (_, i) => [new THREE.ConeGeometry(0.025, 0.24, 4).rotateX(Math.PI / 2)
    .translate(0, 0.25 + (i * 7 % 30) / 30 * 2.3, 0.5).rotateY(i * 2.4), 0xfff3cf]),
  [blob(0.16, 0.08, 2.92, 0.05, 1), 0xff86b4],
]);
function cactus(lane, x, top, depth, size = 1, on = null) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top, mesh = addMesh(cactusShape, FACETED, wx, y, wz, scene);
  mesh.scale.setScalar(size);
  mesh.rotation.y = pick(0, 6);
  cacti.push({ x: wx, y, z: wz, size, on });
  return mesh;
}
function touchCacti() {
  for (const c of cacti) {
    const x = c.x + (c.on ? c.on.x - c.on.base.x : 0), z = c.z + (c.on ? c.on.z - c.on.base.z : 0);
    if (safeTime > 0 || Math.hypot(pos.x - x, pos.z - z) > 0.45 * c.size + 0.5 || pos.y > c.y + 2.8 * c.size || pos.y + height < c.y) continue;
    knock(Math.atan2(pos.x - x, pos.z - z));
    burst(pos.x, pos.y + 0.5, pos.z, 8, 0x5aa853);
    burst(pos.x, pos.y + 0.5, pos.z, 6, WHITE, 0.8);
    sfx.hit();
  }
}

// Quicksand swallows a cow that stays on it. What the cow stands on goes down, and the sand stays where it is.
const QUICK_SINK = 1.6, QUICK_RISE = 4, QUICK_DEEP = 1.3, QUICK_PACE = 0.6;
function quicksand(lane, x, top, depth, w, long) {
  const p = solid(lane, x, top, depth, w, long, { cap: QUICKSAND, dust: 0xc8924e });
  p.quick = true;
  return p;
}
function moveQuicksand(p, dt) {
  const y = ground === p ? p.y - QUICK_SINK * dt : Math.min(p.base.y, p.y + QUICK_RISE * dt);
  p.delta.y = y - p.y;
  p.y = y;
}

// Dynamite. A roll, a kick or a dive lights it, and then it blows up: `rocks` are gone, and a cow that is near is thrown high up,
// 8.8 above where it was. It is back a moment later, but the rocks only when the cow is.
const charges = [], FUSE = 1.7, CHARGE_BACK = 2.5, BLAST = 3.4, BLAST_UP = 23, CHARGE_SIZE = 1.3;
// Seven sticks tied together, each with a fuse that joins the long one
const FUSE_END = [0.52, 0.86, 0.2], stickSpots = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [0.43 * Math.cos(i * Math.PI / 3), 0.43 * Math.sin(i * Math.PI / 3)])];
const chargeShape = merge([
  ...stickSpots.flatMap(([x, z], i) => [
    [new THREE.CylinderGeometry(0.215, 0.215, CHARGE_SIZE - 0.1, 14).translate(x, 0, z), i % 2 ? 0xd63a2c : 0xc02f24],
    [new THREE.CylinderGeometry(0.17, 0.17, CHARGE_SIZE, 14).translate(x, 0, z), 0xf0d9a8],   // the ends of the paper roll
    [pole([x, CHARGE_SIZE / 2 - 0.02, z], [0, 0.84, 0], 0.025), 0xe9dcc0]]),
  ...[-0.3, 0.3].map(y => [new THREE.CylinderGeometry(0.67, 0.67, 0.15, 24).translate(0, y, 0), 0x33292a]),
  [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.8, 0], [0.08, 0.98, 0.02], [0.32, 1.02, 0.1], FUSE_END].map(q => new THREE.Vector3(...q))), 14, 0.045, 7), 0xe9dcc0],
]);
function chargeLook(group, w, h, d, p) {
  addMesh(chargeShape, SMOOTH, 0, 0, 0, group).rotation.y = pick(0, 6);
  p.spark = new THREE.Sprite(pepperGlow);
  p.spark.position.set(...FUSE_END);
  p.spark.visible = false;
  group.children[group.children.length - 1].add(p.spark);   // turned along with the fuse
}
function dynamite(lane, x, top, depth, rocks = []) {
  const p = lane.land(x, top + CHARGE_SIZE, depth, CHARGE_SIZE, CHARGE_SIZE, { h: CHARGE_SIZE, look: chargeLook, turf: null, dust: 0xc5362a });
  charges.push(p.charge = { p, rocks, left: 0, back: 0 });
}
// Boulders across the whole way, `w` wide and `high`, for dynamite to clear
const boulderShape = noDrop(new THREE.IcosahedronGeometry(0.5, 1));
function boulderLook(group, w, h, d) {
  const mesh = addMesh(boulderShape, HOODOO, 0, 0, 0, group);
  mesh.scale.set(w * 1.2, h * 1.2, d * 1.3);
  mesh.rotation.set(0, Math.floor(pick(0, 4)) * Math.PI, 0);
}
function rockPile(lane, base, depth, w, high) {
  const count = Math.round(w / 3.4), rows = Math.round(high / 2.6), rocks = [];
  for (let i = 0; i < count; i++) for (let row = 0; row < rows; row++) {
    rocks.push(lane.land(((i + 0.5) / count - 0.5) * w, base + (row + 1) * high / rows, depth, w / count, 2.6,
      { h: high / rows, look: boulderLook, turf: null, dust: 0xe08a4f, fade: true }));
  }
  return rocks;
}
function lightCharges() {
  for (const t of charges) {
    const { p } = t;
    if (t.left > 0 || p.gone || pos.y >= p.y - 0.3 || pos.y + height <= p.y - p.h + 0.1 || !reaches(p, 0.35)) continue;
    t.left = FUSE;
    p.spark.visible = true;
    sfx.fuse();
  }
}
function moveCharge(t, dt) {
  const { p } = t;
  if (t.left > 0) {
    t.left -= dt;
    p.spark.scale.setScalar(1.6 + 0.6 * Math.sin(worldTime * 50));
    p.group.scale.setScalar(1 + 0.07 * (1 - t.left / FUSE) * (1 + Math.sin(worldTime * 32)));
    if (t.left <= 0) explode(t);
  } else if (p.gone && (t.back -= dt) <= 0) {
    p.gone = false;
    p.group.visible = true;
  }
}
function explode(t) {
  const { p } = t, dx = pos.x - p.x, dz = pos.z - p.z, far = Math.hypot(dx, dz);
  calm(t);
  p.gone = true;
  p.group.visible = false;
  t.back = CHARGE_BACK;
  for (const [n, color, size] of [[22, 0xff9a3c, 3.2], [12, 0xffdf73, 2.6], [14, 0x4a3d42, 3]]) burst(p.x, p.y - 0.6, p.z, n, color, size);
  if (Math.hypot(far, pos.y - p.y) < 60) sfx.boom();
  for (const r of t.rocks) {
    if (r.gone) continue;
    r.gone = true;
    r.group.visible = false;
    burst(r.x, r.y - r.h / 2, r.z, 6, 0xe08a4f, 3.4);
  }
  if (state !== 'play' || flying || loaded || flatTime > 0 || far > BLAST || Math.abs(pos.y + 0.6 - p.y) > 2.8) return;
  const away = far < 1.3 ? 0 : 3 / far;   // straight up for a cow that stands on it
  vel.set(dx * away, BLAST_UP, dz * away);
  ground = null;
  coyote = jumpBuffer = rollBuffer = 0;
  rollTime = Math.min(rollTime, 0);
  jumpKind = 'blast';
  lastFloor = pos.y;
  spin = 0;
  squash = 0.35;
}
function calm(t) {
  t.left = 0;
  t.p.spark.visible = false;
  t.p.group.scale.setScalar(1);
}
function resetCharges() {
  for (const t of charges) {
    calm(t);
    for (const p of [t.p, ...t.rocks]) {
      p.gone = false;
      p.group.visible = true;
    }
  }
}

// Things that run along a line, out of one hiding place and into the next. The cow rides on their `parts`.
const riders = [];
const carried = new THREE.Vector3();   // a jump off the train keeps the speed of the train until the cow lands
function rider(mesh, parts, [fx, fz], speed, loop, start) {
  riders.push({ mesh, home: mesh.position.clone(), parts, fx, fz, speed, loop, start, far: Infinity });
}
function moveRider(r) {
  const far = (worldTime * r.speed + r.start) % r.loop, again = far < r.far;
  for (const p of r.parts) {
    shift(p, 'x', p.base.x + r.fx * far);
    shift(p, 'z', p.base.z + r.fz * far);
    if (again) p.delta.set(0, 0, 0);   // it is back at the start, and doesn't take the cow there
  }
  r.mesh.position.set(r.home.x + r.fx * far, r.home.y, r.home.z + r.fz * far);
  r.far = far;
}
const heading = (lane, x, depth) => { const [ax, az] = lane.spot(0, 0), [bx, bz] = lane.spot(x, depth); return [bx - ax, bz - az]; };

// The longest train in the west: it never ends. Cars come out of the rock at depth 0 and go into it at depth `loop`.
// Heights are above the rails. Low cars are 2.4 high, and the roof of a boxcar is 3.7.
const CAR_LONG = 9.4, CAR_NEXT = 11.8, TRAIN_SPEED = 7.5;
const running = [
  [plain(4, 0.4, 9.2, 0, 0.98, 0), 0x3b3f47], [plain(0.4, 0.24, 11.8, 0, 0.98, 0), 0x2b2b30],
  ...[-3.6, -2.2, 2.2, 3.6].flatMap(z => [
    ...[-1.5, 1.5].map(x => [new THREE.CylinderGeometry(0.55, 0.55, 0.24, 16).rotateZ(Math.PI / 2).translate(x, 0.55, z), 0x55585f]),
    [new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6).rotateZ(Math.PI / 2).translate(0, 0.55, z), 0x2b2b30]]),
];
const ribs = (high, color) => [-4.5, -2.7, -0.9, 0.9, 2.7, 4.5].flatMap(z => [-1, 1].map(s => [plain(0.14, high, 0.28, s * 2.3, 1.18 + high / 2, z), color]));
const openCar = (color, rib, load) => [...running, [plain(4.5, 1.1, CAR_LONG, 0, 1.73, 0), color], ...ribs(1.1, rib), [plain(4.6, 0.12, CAR_LONG, 0, 2.34, 0), load]];
const boxCar = (color, rib) => [...running, [plain(4.5, 2.3, CAR_LONG, 0, 2.33, 0), color], ...ribs(2.3, rib), [plain(4.8, 0.24, CAR_LONG, 0, 3.58, 0), 0x6b5b52],
  ...[-1, 1].flatMap(s => [[plain(0.12, 1.9, 2.4, s * 2.28, 2.3, 0), rib], [plain(0.16, 0.12, 5, s * 2.32, 3.3, 0), 0x2b2b30]])];
// What each looks like, and what there is to stand on: [x, top, how far ahead of the middle, width, length]
const CARS = {
  flat: [merge(openCar(0xa5673f, 0x7c4a2c, 0xc99763)), [[0, 2.4, 0, 4.6, CAR_LONG]]],
  sand: [merge(openCar(0x4f7f86, 0x365d63, 0xefc583)), [[0, 2.4, 0, 4.6, CAR_LONG]]],
  coal: [merge([...openCar(0x4b4f59, 0x33363d, 0x26262b), ...Array.from({ length: 22 }, (_, i) =>
    [blob(pick(0.4, 0.62), pick(-1.7, 1.7), 2.3, -4.2 + i * 0.4, 0, 0.5), i % 3 ? 0x2b2b30 : 0x3d3d45])]), [[0, 2.5, 0, 4.6, CAR_LONG]]],
  red: [merge(boxCar(0xb5432f, 0x8a2f20)), [[0, 3.7, 0, 4.8, CAR_LONG]]],
  green: [merge(boxCar(0x4d7a4b, 0x365a36)), [[0, 3.7, 0, 4.8, CAR_LONG]]],
  engine: [merge([...running,
    [new THREE.CylinderGeometry(1.15, 1.15, 6, 20).rotateX(Math.PI / 2).translate(0, 1.9, -1.6), 0x2f3a46],
    ...[-4.4, -2.6, -0.6].map(z => [new THREE.CylinderGeometry(1.2, 1.2, 0.2, 20).rotateX(Math.PI / 2).translate(0, 1.9, z), 0xe0b43c]),
    [new THREE.CylinderGeometry(0.5, 0.28, 1.3, 14).translate(0, 3.8, -3.6), 0x2b2b30], [new THREE.CylinderGeometry(0.56, 0.56, 0.16, 14).translate(0, 4.45, -3.6), 0xe0b43c],
    [blob(0.42, 0, 3.05, -1.2, 2), 0xe0b43c], [blob(0.3, 0, 2.5, -4.75, 2), 0xfff3c4],
    [plain(4.2, 2.2, 3, 0, 2.28, 3.05), 0xb5432f], [plain(4.4, 0.24, 3.3, 0, 3.58, 3.05), 0x2f3a46],
    ...[-1, 1].map(s => [plain(0.1, 0.9, 1.4, s * 2.12, 2.7, 3.05), 0xbfe3ee]),
    [new THREE.CylinderGeometry(0.2, 1.7, 1.2, 4, 1).rotateY(Math.PI / 4).scale(1.1, 1, 0.6).translate(0, 0.75, -4.9), 0xe0b43c]]),
    [[0, 3.7, -3.05, 4.4, 3.3], [0, 3.05, 1.6, 2.4, 6], [0, 4.5, 3.6, 0.9, 0.9]]],
};
function train(lane, rail, kinds) {
  const loop = kinds.length * CAR_NEXT, y = lane.level + rail;
  kinds.forEach((kind, i) => {
    const [shape, tops] = CARS[kind], [x, z] = lane.spot(0, 0), mesh = addMesh(shape, SMOOTH, x, y, z, scene);
    mesh.rotation.y = lane.yaw;
    const parts = tops.map(([px, top, ahead, w, long]) => lane.land(px, rail + top, ahead, w, long, { h: top - 1, hidden: true, turf: null, dust: 0xc99763 }));
    const way = heading(lane, 0, 1);
    for (const p of parts) p.pace = new THREE.Vector3(way[0], 0, way[1]).multiplyScalar(TRAIN_SPEED);
    rider(mesh, parts, way, TRAIN_SPEED, loop, i * CAR_NEXT);
    if (kind === 'sand') for (const s of [-1, 1]) mesh.attach(cactus(lane, s * 1.2, rail + 2.4, s * 2.4, 0.95, parts[0]));
  });
}
// The bridge of beams that its rails are on. A cow that falls between two cars can stand on it, up to depth `safe`.
function trestle(lane, rail, from, to, safe, down = 10) {
  const long = to - from, middle = (from + to) / 2, wood = 0x8a5a38, parts = [];
  for (const x of [-1.5, 1.5]) {
    parts.push([plain(0.16, 0.2, long, x, rail - 0.1, -middle), 0x9aa4b6], [plain(0.45, 0.6, long, x, rail - 0.68, -middle), 0x6f452a]);
  }
  for (let at = from + 0.8; at < to; at += 1.7) parts.push([plain(4.4, 0.2, 0.6, 0, rail - 0.3, -at), at % 2 < 1 ? wood : 0x7a4e30]);
  for (let at = from + 5; at < to; at += 9.7) {
    const top = rail - 1, foot = top - down;
    for (const s of [-1, 1]) parts.push([pole([s * 1.6, top, -at], [s * 3.6, foot, -at], 0.26), wood], [pole([s * 1.7, top - 0.4, -at], [-s * 3.1, top - down * 0.75, -at], 0.15), 0x6f452a]);
    parts.push([plain(4.8, 0.45, 0.5, 0, top, -at), wood], [plain(5.8, 0.36, 0.36, 0, top - down * 0.5, -at), wood]);
  }
  fitted(lane, parts);
  lane.land(0, rail, (from + safe) / 2, 3.6, safe - from, { h: 0.8, hidden: true, turf: null, dust: 0xb07a48 });
}
// The mouth of a tunnel, on a wall at this depth
function portal(lane, rail, depth) {
  const hole = new THREE.Shape([[-2.9, 0], [2.9, 0], [2.9, 3.4]].map(q => new THREE.Vector2(...q))).absellipse(0, 3.4, 2.9, 1.8, 0, Math.PI);
  const [x, z] = lane.spot(0, depth), dark = addMesh(new THREE.ShapeGeometry(hole), new THREE.MeshBasicMaterial({ color: 0x1b100d, side: THREE.DoubleSide }), x, lane.level + rail, z, scene);
  dark.rotation.y = lane.yaw;
  dark.castShadow = dark.receiveShadow = false;
  fitted(lane, [...[-1, 1].map(s => [plain(0.6, 5.2, 0.5, s * 3.1, rail + 2.6, -depth), 0x8a5a38]), [plain(7.6, 0.6, 0.6, 0, rail + 5.3, -depth), 0x7a4e30]]);
}
// A striped beam across the rails, to roll under on the roof of a boxcar
function lowBeam(lane, bottom, depth) {
  lane.land(0, bottom + 0.9, depth, 9.4, 0.7, { h: 0.9, color: STRIPED, cap: null, turf: null });
  fitted(lane, [-1, 1].map(s => [plain(0.5, 14, 0.5, s * 4.45, bottom - 6.4, -depth), 0x8a5a38]));
}

// Oil pumps that nod like a cow, and have the head of one. A board to ride on hangs from it, over the lane.
// `side` is where the pump stands: 1 on the right, -1 on the left. Its legs go down by `down`.
const pumps = [], PUMP_REACH = 6.5, PUMP_HANG = 5.5;
const pumpShape = merge([
  [plain(11.4, 0.7, 0.7, -0.6, 0, 0), 0xd9a13a], [new THREE.CylinderGeometry(0.4, 0.4, 1.5, 12).rotateX(Math.PI / 2), 0x3b3f47],
  [new THREE.CylinderGeometry(1.2, 1.2, 0.9, 18).rotateX(Math.PI / 2).translate(4.6, -0.5, 0), 0x3b3f47],
  [plain(1.9, 1.8, 1.5, -6.5, 0.1, 0), 0xffffff], [plain(0.9, 0.9, 1.3, -7.7, -0.3, 0), 0xf3a6b0],
  ...[-1, 1].flatMap(s => [[plain(0.4, 0.4, 0.8, -6.1, 0.6, s * 1.1), 0x2a2a2a], [plain(0.25, 0.6, 0.25, -6.3, 1.25, s * 0.5), 0xe8d9b0],
    [plain(0.1, 0.35, 0.3, -7.48, 0.45, s * 0.42), 0x2a2a2a], [plain(0.1, 0.18, 0.2, -8.16, -0.2, s * 0.32), 0xa85a68]]),
]);
function pump(lane, x, top, depth, { amp = 2.4, speed = 1.7, late = 0, side = 1, down = 24 } = {}) {
  const p = lane.land(x, top, depth, 3.2, 3.2, { h: 0.7, color: PLANK, cap: null, turf: null, dust: 0xb07a48, move: { axis: 'up', amp, speed, late } });
  const ends = [-1.3, 1.3].flatMap(a => [-1.3, 1.3].map(b => [pole([a, 0.35, b], [0, PUMP_HANG, 0], 0.05), 0x3b3f47]));
  addMesh(merge(ends), SMOOTH, 0, 0, 0, p.group);
  const [wx, wz] = lane.spot(x + side * PUMP_REACH, depth), y = lane.level + top + PUMP_HANG, g = new THREE.Group();
  g.position.set(wx, y, wz);
  g.rotation.y = lane.yaw + (side > 0 ? 0 : Math.PI);
  scene.add(g);
  const nod = addMesh(pumpShape, SMOOTH, 0, 0, 0, g);
  addMesh(merge([-1, 1].flatMap(a => [-1, 1].map(b => [pole([0, 0, b * 0.7], [a * 2.2, -down, b * 1.5], 0.24), 0x8c3b2a]))), SMOOTH, 0, 0, 0, g);
  pumps.push({ p, nod });
}
function movePump({ p, nod }) {
  nod.rotation.z = -Math.asin((p.y - p.base.y) / PUMP_REACH);
}

// A shooting gallery: rows of tin ducks that go from side to side. They come from behind striped boards at both ends.
const DUCK_SIDE = 11.25;
const duckShape = merge([   // it swims toward +x, with a target on each side
  [new THREE.CylinderGeometry(1.75, 1.35, 1.4, 20).scale(1.06, 1, 0.92).translate(0, -0.72, 0), 0xffcf3a],
  [new THREE.CylinderGeometry(1.5, 1.5, 0.08, 20).scale(1.06, 1, 0.92), 0xffe27a],
  [new THREE.ConeGeometry(0.6, 1.3, 8).rotateZ(1).translate(-1.9, -0.1, 0), 0xf2b92a],
  [new THREE.CylinderGeometry(0.34, 0.45, 1, 10).translate(1.7, 0.2, 0), 0xffcf3a], [blob(0.62, 1.8, 0.95, 0, 2), 0xffcf3a],
  [new THREE.ConeGeometry(0.26, 0.7, 8).rotateZ(-Math.PI / 2).translate(2.6, 0.85, 0), 0xf47a2a],
  ...[-1, 1].flatMap(s => [[blob(0.1, 2.15, 1.1, s * 0.45, 1), 0x2a2a2a],
    ...[[0.62, 0xd9483b], [0.42, 0xffffff], [0.2, 0xd9483b]].map(([r, color], i) => [new THREE.CylinderGeometry(r, r, 0.12, 20).rotateX(Math.PI / 2).translate(0, -0.65, s * (1.5 + i * 0.05)), color])]),
]);
function duckRow(lane, top, depth, way, speed) {
  for (let i = 0; i < 3; i++) {
    const [x, z] = lane.spot(-way * DUCK_SIDE, depth), mesh = addMesh(duckShape, SMOOTH, x, lane.level + top, z, scene);
    mesh.rotation.y = lane.yaw + (way > 0 ? 0 : Math.PI);
    const p = lane.land(-way * DUCK_SIDE, top, depth, 3.6, 3.2, { h: 1.4, hidden: true, turf: null, dust: 0xffcf3a });
    rider(mesh, [p], heading(lane, way, 0), speed, DUCK_SIDE * 2, i * DUCK_SIDE * 2 / 3);
  }
  fitted(lane, Array.from({ length: 12 }, (_, i) =>   // waves in front of them
    [new THREE.CylinderGeometry(0.85, 0.85, 0.16, 16).rotateX(Math.PI / 2).translate((i - 5.5) * 1.6, top - 1.7, 1.95 - depth), i % 2 ? 0x3f8fd8 : 0x5aa9ea]));
}
const TENT = paintedColor(0xd9483b, 'if (fract((vSpot.x + vSpot.z) * 0.4) > 0.5) diffuseColor.rgb = vec3(0.98, 0.95, 0.88);');
function gallery(lane, top, from, to) {
  for (const s of [-1, 1]) lane.land(s * (DUCK_SIDE + 0.65), top + 4, (from + to) / 2, 6.4, to - from, { h: 9, color: TENT, cap: 0xf2c230, capH: 0.3, turf: null, fade: true });
}

// ----- The circus -----
// What moves or throws the cow is marked as an `act`: a cow that flew there doesn't start from it.
const RING_RED = 0xd9483b, RING_WHITE = 0xfbf3df, RING_BLUE = 0x2c4fa3, RING_GOLD = 0xf2c230;
function drawStar(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 5 - 0.5) * Math.PI, far = i % 2 ? r * 0.42 : r;
    c.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
  }
  c.fill();
}
const disc = r => new THREE.CircleGeometry(r, 32).rotateX(-Math.PI / 2);
const starDisc = (back, color) => new THREE.MeshLambertMaterial({ map: drawTexture(128, 128, c => {
  c.fillStyle = back;
  c.fillRect(0, 0, 128, 128);
  drawStar(c, 64, 66, 44, color);
}) });
const RED_STAR = starDisc('#d9483b', '#f2c230'), BLUE_STAR = starDisc('#24407f', '#fbf3df');
const TUB_SIDE = new THREE.MeshLambertMaterial({ map: drawTexture(512, 64, c => {
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? '#fbf3df' : '#d9483b';
    c.fillRect(i * 64, 0, 64, 64);
    drawStar(c, i * 64 + 32, 33, 19, i % 2 ? '#2c4fa3' : '#f2c230');
  }
  c.fillStyle = '#f2c230';
  c.fillRect(0, 0, 512, 6);
  c.fillRect(0, 58, 512, 6);
}) });

// Tubs like those that elephants stand on, each on a column of rock
function tub(group, w, h, d) {
  const r = w * 0.56, high = Math.min(h, 1.7);
  addMesh(new THREE.CylinderGeometry(r, r * 0.9, high, 32, 1, true), TUB_SIDE, 0, h / 2 - high / 2, 0, group);
  addMesh(new THREE.TorusGeometry(r, 0.1, 8, 36).rotateX(Math.PI / 2), mat(RING_GOLD), 0, h / 2 - 0.1, 0, group);
  if (h > high) {
    addMesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.06, 32), mat(RING_GOLD), 0, h / 2 - high, 0, group);
    box(w * 0.8, h - high, d * 0.8, MESA_ROCK, 0, -high / 2, 0, group, 0.2);
  }
  return r;
}
function tubLook(group, w, h, d) {
  addMesh(disc(tub(group, w, h, d)), RED_STAR, 0, h / 2, 0, group);
}

// Trampolines throw the cow 4.8 up, every time it lands on one
const trampolines = [], TRAMPOLINE_UP = 17;
function trampolineLook(group, w, h, d, p) {
  const r = tub(group, w, h, d);
  addMesh(disc(r * 0.98), mat(0x2b2b30), 0, h / 2 - 0.6, 0, group);
  addMesh(merge(Array.from({ length: 22 }, (_, i) => [pole([r * 0.78, 0, 0], [r, 0, 0], 0.035).rotateY(i / 22 * Math.PI * 2), 0xd3dbe6])), SMOOTH, 0, h / 2 - 0.08, 0, group);
  p.bed = addMesh(disc(r * 0.8), BLUE_STAR, 0, h / 2 - 0.05, 0, group);
}
function trampoline(lane, x, top, depth, size = 3.6) {
  const p = solid(lane, x, top, depth, size, size, { look: trampolineLook, turf: null, dust: RING_BLUE });
  p.act = true;
  p.dip = 0;
  trampolines.push(p);
}
function moveTrampoline(p, dt) {
  p.dip *= Math.exp(-6 * dt);
  p.bed.position.y = p.h / 2 - 0.05 - 0.5 * p.dip;
}
function bounceUp() {
  ground.dip = 1;
  kickDust(8, ground.dust);
  vel.y = TRAMPOLINE_UP;
  ground = null;
  coyote = jumpBuffer = 0;
  rollTime = Math.min(rollTime, 0);
  jumpKind = 'bounce';
  spin = 0;
  squash = 0.3;
  sfx.bounce();
}

// Burning hoops to go through. `y` is the height of the middle, and the poles they are on go down from there by `down`.
const hoops = [];
const HOOP_FIRE = airy(`
  float lick = noise3(vec3(vSpot.x * 1.7, vSpot.y * 1.7 - clock * 4.5, vSpot.z * 2.0 + clock));
  diffuseColor.rgb = mix(${glsl(0xf2480c)}, ${glsl(0xffd95a)}, smoothstep(0.4, 0.7, lick));
  diffuseColor.a = 0.95 * smoothstep(0.28, 0.46, lick);`);
function hoop(lane, x, y, depth, r, down = 0) {
  const [wx, wz] = lane.spot(x, depth), [ax, az] = heading(lane, 1, 0), wy = lane.level + y;
  const fire = addMesh(noDrop(new THREE.TorusGeometry(r, 0.36, 10, 44)), HOOP_FIRE, wx, wy, wz, scene);
  fire.castShadow = fire.receiveShadow = false;
  fire.rotation.y = lane.yaw;
  addMesh(new THREE.TorusGeometry(r, 0.1, 8, 44), mat(0x5b3a26), wx, wy, wz, scene).rotation.y = lane.yaw;
  if (down) {
    fitted(lane, [-1, 1].flatMap(s => [[blob(0.24, x + s * (r + 0.14), y + 0.15, -depth, 1), RING_GOLD],
      ...Array.from({ length: Math.ceil(down / 1.5) }, (_, i) => [plain(0.24, 1.5, 0.24, x + s * (r + 0.14), y - 0.75 - i * 1.5, -depth), i % 2 ? RING_WHITE : RING_RED])]));
  }
  hoops.push({ x: wx, y: wy, z: wz, ax, az, r, yaw: lane.yaw });
}
function touchHoops() {
  if (safeTime > 0 || hotTime > 0) return;
  for (const h of hoops) {
    const dx = pos.x - h.x, dz = pos.z - h.z;
    if (Math.abs(dx * h.az - dz * h.ax) > 0.5) continue;   // not in it yet, or through it
    const across = dx * h.ax + dz * h.az;
    if (![0.3, height / 2, height - 0.3].some(up => Math.abs(Math.hypot(across, pos.y + up - h.y) - h.r) < 0.5)) continue;
    knock(h.yaw);
    burst(pos.x, pos.y + 0.5, pos.z, 14, 0xff9a3c, 1.6);
    sfx.burn();
    return;
  }
}

// A big ball that rolls along two rails while the cow stands on it, and for a moment more while it jumps. Then it rolls back.
const bigBalls = [], RIDE_R = 2.2, RIDE_SPEED = 6.2, RIDE_BACK = 10, RIDE_WAIT = 1.1;
const BALL_SKIN = new THREE.MeshLambertMaterial({ map: drawTexture(512, 256, c => {
  for (let i = 0; i < 8; i++) {
    c.fillStyle = ['#d9483b', '#fbf3df', '#2c4fa3', '#f2c230'][i % 4];
    c.fillRect(i * 64, 0, 64, 256);
  }
  c.fillStyle = '#fbf3df';
  c.fillRect(0, 100, 512, 56);
  for (let i = 0; i < 8; i++) drawStar(c, i * 64 + 32, 129, 22, i % 2 ? '#d9483b' : '#2c4fa3');
}) });
function ballLook(group, w, h, d, p) {
  p.ball = addMesh(new THREE.SphereGeometry(RIDE_R, 36, 24), BALL_SKIN, 0, h / 2 - RIDE_R, 0, group);
}
function ballRide(lane, top, from, to) {
  const p = lane.land(0, top, from, 2.6, 2.6, { h: 1.2, look: ballLook, turf: null, dust: RING_WHITE }), [fx, fz] = heading(lane, 0, 1);
  p.act = true;
  p.pace = new THREE.Vector3();   // a jump off it keeps its speed, as on the train
  bigBalls.push({ p, fx, fz, long: to - from, far: 0, speed: 0, idle: 9, axis: new THREE.Vector3(fz, 0, -fx) });
  const y = top - RIDE_R - Math.sqrt(RIDE_R ** 2 - 1) - 0.15, start = from - 2.5, end = to + 2.5, parts = [];
  for (const x of [-1, 1]) parts.push([plain(0.3, 0.3, end - start, x, y, -(start + end) / 2), RING_GOLD]);
  for (let at = start + 0.6, i = 0; at < end; at += 1.8, i++) parts.push([plain(2.9, 0.2, 0.5, 0, y - 0.25, -at), i % 2 ? RING_WHITE : RING_RED]);
  for (let at = start + 3.5; at < end; at += 6.5) {
    for (const s of [-1, 1]) parts.push([pole([s, y - 0.3, -at], [s * 2.8, y - 10, -at], 0.2), RING_RED], [pole([s * 1.2, y - 1.4, -at], [-s * 2.3, y - 7.6, -at], 0.12), RING_WHITE]);
  }
  fitted(lane, parts);
}
function moveBigBall(b, dt) {
  const { p } = b;
  b.idle = ground === p ? 0 : b.idle + dt;
  b.speed += ((b.idle < RIDE_WAIT ? RIDE_SPEED : -RIDE_BACK) - b.speed) * (1 - Math.exp(-5 * dt));
  b.far += b.speed * dt;
  if (b.far <= 0 || b.far >= b.long) {
    b.far = THREE.MathUtils.clamp(b.far, 0, b.long);
    b.speed = 0;
  }
  shift(p, 'x', p.base.x + b.fx * b.far);
  shift(p, 'z', p.base.z + b.fz * b.far);
  p.pace.set(b.fx, 0, b.fz).multiplyScalar(b.speed);
  p.ball.quaternion.setFromAxisAngle(b.axis, b.far / RIDE_R);
}

// A merry-go-round with cows to stand on, `out` from its middle
const carousels = [];
function carousel(lane, x, top, depth, { count = 5, out = 6, speed = 0.9 } = {}) {
  const [wx, wz] = lane.spot(x, depth), colors = [RING_RED, RING_BLUE, RING_GOLD, 0x3f9e57, 0x8a4fc0];
  solid(lane, x, top + 2, depth, 3, 3, { look: tubLook, turf: null, dust: RING_RED });
  const parts = [[new THREE.CylinderGeometry(1.95, 1.95, 0.4, 28).translate(0, -0.95, 0), RING_GOLD]];
  for (let i = 0; i < count; i++) {
    const turn = i / count * Math.PI * 2, put = g => g.rotateY(-turn).translate(Math.cos(turn) * out, 0, Math.sin(turn) * out);
    parts.push([pole([1.6, -0.95, 0], [out, -0.8, 0], 0.17).rotateY(-turn), RING_WHITE],
      ...[[new THREE.CylinderGeometry(1.3, 1.1, 0.75, 26).translate(0, -0.42, 0), colors[i % 5]], [new THREE.CylinderGeometry(1.38, 1.38, 0.12, 26).translate(0, -0.06, 0), RING_WHITE],
        [plain(0.85, 0.75, 0.7, 0, 0.3, 1.55), 0xffffff], [plain(0.68, 0.38, 0.32, 0, 0.12, 2), 0xf3a6b0], [plain(0.14, 0.14, 0.9, 0, -0.2, -1.6), 0xffffff],
        ...[-1, 1].flatMap(s => [[plain(0.1, 0.16, 0.08, s * 0.24, 0.42, 1.92), 0x2a2a2a], [plain(0.34, 0.18, 0.16, s * 0.55, 0.5, 1.5), 0x2a2a2a], [plain(0.12, 0.3, 0.12, s * 0.26, 0.8, 1.5), 0xe8d9b0]]),
      ].map(([g, color]) => [put(g), color]));
  }
  const wheel = addMesh(merge(parts), SMOOTH, wx, lane.level + top, wz, scene);
  const seats = Array.from({ length: count }, () => lane.land(x, top, depth, 2.2, 2.2, { h: 0.8, hidden: true, turf: null, dust: RING_WHITE }));
  carousels.push({ wheel, seats, x: wx, z: wz, out, speed });
}
function moveCarousel({ wheel, seats, x, z, out, speed }) {
  const turn = worldTime * speed;
  wheel.rotation.y = -turn;
  seats.forEach((p, i) => {
    const at = turn + i / seats.length * Math.PI * 2;
    shift(p, 'x', x + Math.cos(at) * out);
    shift(p, 'z', z + Math.sin(at) * out);
  });
}

// The big top: a striped tent over the path. The way in and the way out are burning hoops, not in line with each other.
const TENT_TOP = painted(new THREE.MeshLambertMaterial({ color: RING_RED, flatShading: true, side: THREE.DoubleSide }),
  'if (fract(atan(vSpot.x, vSpot.z) * 1.2732 + 0.25) > 0.5) diffuseColor.rgb = vec3(0.98, 0.95, 0.88);');
const flagPole = (x, y, z, high) => [[pole([x, y, z], [x, y + high, z], 0.07), 0x8a5a38], [plain(1.1, 0.6, 0.05, x + 0.6, y + high - 0.35, z), RING_BLUE], [blob(0.14, x, y + high, z, 1), RING_GOLD]];
function tentLook(group, w, h, d) {
  box(w, h, d, RING_GOLD, 0, 0, 0, group);
  addMesh(noDrop(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1, true).rotateY(Math.PI / 4)), TENT_TOP, 0, h / 2 + 2.75, 0, group).scale.set(w, 5.5, d);
  addMesh(merge(flagPole(0, h / 2 + 5.2, 0, 2.2)), SMOOTH, 0, 0, 0, group);
}
function bigTop(lane, base, from, to, w) {
  const o = { color: TENT, cap: null, turf: null, dust: RING_RED, fade: true }, middle = (from + to) / 2, high = 5.2, r = 2.1, hole = r + 0.1;
  for (const s of [-1, 1]) lane.land(s * (w / 2 - 0.3), base + high, middle, 0.6, to - from, { h: high, ...o });
  for (const [depth, at] of [[from + 0.3, -4], [to - 0.3, 4]]) {
    const left = at - hole + w / 2 - 0.6, right = w / 2 - 0.6 - at - hole;   // how wide the wall is on both sides of the hoop
    lane.land(at - hole - left / 2, base + high, depth, left, 0.6, { h: high, ...o });
    lane.land(at + hole + right / 2, base + high, depth, right, 0.6, { h: high, ...o });
    lane.land(at, base + 0.5, depth, hole * 2, 0.6, { h: 0.5, ...o });
    hoop(lane, at, base + 2.7, depth, r);
  }
  lane.land(0, base + high + 0.5, middle, w + 1.6, to - from + 1.6, { h: 0.5, look: tentLook, turf: null, dust: RING_RED, fade: true });
  const [x, z] = lane.spot(0, middle);
  addMesh(disc(3.6), RED_STAR, x, lane.level + base + 0.03, z, scene).castShadow = false;
}
// A bunch of balloons, tied down
const bunch = (lane, x, top, depth) => fitted(lane, [[-0.7, 3.1, 0.1], [0.6, 3.4, 0.3], [0, 4, -0.2], [-0.3, 3.3, -0.8], [0.7, 3.9, -0.7]].flatMap(([dx, up, dz], i) => [
  [new THREE.IcosahedronGeometry(0.46, 2).scale(1, 1.2, 1).translate(x + dx, top + up, dz - depth), [RING_RED, RING_GOLD, 0x5aa9ea, 0x67c96b, 0xff86b4][i]],
  [pole([x, top, -depth], [x + dx, top + up - 0.5, dz - depth], 0.02), 0xf4f4f4]]));

// The canyon: high flat land with steps down to the sea, and the path at the bottom of a deep cut through it.
// `terrace` is how high the steps are at a distance from their foot.
const terrace = t => {
  const n = Math.floor(t / 6.5), part = t - n * 6.5;
  return 8.7 * n + (part < 3.2 ? 2.5 * part : 8 + 0.21 * (part - 3.2));
};
function canyonAt(m, x, z) {
  const outside = Math.hypot(Math.max(0, m.high.west - x, x - m.high.east), Math.max(0, m.high.north - z, z - m.high.south));
  let low = Infinity, near = Infinity, sum = 0, total = 0;
  for (const w of m.ways) {
    const { river, out, wall } = beside(w, x, z), close = (out + 4) ** -3;
    low = Math.min(low, river + terrace(out));
    near = Math.min(near, out);
    sum += close * (river + wall);   // the land on top is as high as the walls of whatever is close
    total += close;
  }
  const rough = 0.5 * Math.sin(x * 0.27 + 2 * Math.sin(z * 0.21)) + 0.5 * Math.sin(z * 0.33 + 2 * Math.sin(x * 0.17));
  return [Math.min(low, sum / total - terrace(outside)) + rough * Math.min(near * 0.3, 1.5), near];
}

let desertTop;   // its last leg
const desert = addStage({ place: 'Moojave Desert', x: 0, z: 106.5, yaw: Math.PI, style: DESERT, color: 0xffd27a,
  flakes: { color: 0xf3cf8e, way: 0.12 }, route: 'circus', dev: 100, prize: 'Hay Noon' });
{
  // The path winds: right, right, left, left and left again
  const left = (lane, depth) => layout(...lane.spot(0, depth), lane.yaw + Math.PI / 2, DESERT, lane.level);
  const a = desert, b = a.turnRight(173), c = b.turnRight(154), d = left(c, 140), e = left(d, 126), f = left(e, 195);
  desertTop = f;
  const say = (lane, x, top, depth, ...lines) => {
    const [sx, sz] = lane.spot(x, depth);
    makeSign(sx, lane.level + top + 1.95, sz, 4.4, 1.3, lines, lane.yaw, 1.3);
  };

  // First leg: quicksand, the second time with cacti in it
  solid(a, 0, 0, 12, 28, 24);
  quicksand(a, 0, 0, 32, 12, 16);
  solid(a, 0, 0.2, 44, 12, 8);
  quicksand(a, 0, 0, 63, 14, 30);
  for (const [x, depth] of [[-3.5, 53], [2.5, 56.5], [-1, 61], [5, 63.5], [-5.5, 65], [1.5, 69], [-3.5, 73], [4.5, 74.5]]) cactus(a, x, 0, depth);
  // Dynamite that clears the way, and dynamite that throws the cow up a cliff
  solid(a, 0, 0.4, 87, 20, 18, { checkpoint: [2.5, 6] });
  say(a, -5.5, 0.4, 85, 'Roll into', 'the dynamite');
  dynamite(a, 0, 0.4, 90.5, rockPile(a, 0.4, 94.6, 20, 7.8));
  solid(a, 0, 0.4, 105, 14, 18);
  dynamite(a, 0, 0.4, 111.6);
  solid(a, 0, 8.2, 123, 18, 18, { checkpoint: [2.5, 6.5] });
  // Kicks up hoodoos
  hoodoo(a, -2.5, 10, 141.3, 3);
  hoodoo(a, 3, 11.7, 152.2, 3);
  solid(a, 0, 13.4, 173, 24, 23, { checkpoint: [2.5, 8.5], turn: b.yaw });

  // Second leg: a trampoline, a big ball to ride through burning hoops, and a narrow ledge full of cacti
  trampoline(b, 0, 14, 18.6);
  solid(b, 0, 14.2, 35, 14, 18);
  bunch(b, -5.5, 14.2, 33);
  ballRide(b, 14.4, 46.6, 74);
  for (const depth of [54, 61.8, 69.6]) hoop(b, 0, 16.85, depth, 2.2, 10);
  solid(b, 0, 15.4, 84, 16, 15, { checkpoint: [2.5, 5] });
  solid(b, 0, 15.4, 96, 5, 9);
  quicksand(b, 0, 15.4, 108, 5, 15);
  solid(b, 0, 15.4, 120, 5, 9);
  for (const [x, depth] of [[1.3, 96], [-1.3, 102.5], [1.3, 108.5], [-1.3, 114], [1.3, 119.5]]) cactus(b, x, 15.4, depth, 0.9);
  hoop(b, 0, 18.35, 127.9, 2.2, 12);   // kicks through hoops, from a tub in between
  solid(b, 0, 16, 133.5, 3.4, 3.4, { look: tubLook, dust: RING_RED });
  hoop(b, 0, 19, 138.7, 2.2, 12);
  solid(b, 0, 16.6, 154, 24, 23, { checkpoint: [2.5, 8.5], turn: c.yaw });

  // Third leg: down onto the train, and forward over its roofs to the station
  const rail = 10.6;
  trestle(c, rail, 12, 128.5, 108);
  train(c, rail, ['flat', 'red', 'sand', 'green', 'coal', 'red', 'sand', 'engine', 'coal', 'green', 'sand', 'red']);
  portal(c, rail, 12.12);
  portal(c, rail, 128.38);
  for (const depth of [32, 46, 60, 74, 88, 102]) lowBeam(c, rail + 4.9, depth);
  c.land(6.3, rail + 2.4, 118.5, 6.6, 20, { h: 0.8, color: PLANK, cap: null, turf: null, dust: 0xb07a48 });
  fitted(c, [110, 118.5, 127].flatMap(depth => [4, 8.6].map(x => [plain(0.5, 12, 0.5, x, rail - 4.4, -depth), 0x8a5a38])));
  c.mound(7, rail + 4.2, 126.5, 4, 4, rail + 2.4, { ...HAY, turf: null });
  solid(c, 0, 16.6, 140, 24, 23, { checkpoint: [2.5, 8.5], turn: d.yaw });

  // Fourth leg: up on oil pumps, and dynamite that throws the cow onto a trampoline
  pump(d, 0, 18.6, 17.2);
  pump(d, 0, 22.6, 25.4, { late: Math.PI, side: -1 });
  pump(d, 0, 26.4, 33.6);
  solid(d, 0, 28.6, 48, 20, 16, { checkpoint: [2.5, 5.5] });
  dynamite(d, 0, 28.6, 53.6);
  trampoline(d, 0, 33.5, 62);
  solid(d, 0, 35, 82.75, 16, 25.5, { checkpoint: [2.5, 9.5] });
  hoodoo(d, 0, 36.2, 105, 3);
  solid(d, 0, 37, 126, 24, 23, { checkpoint: [2.5, 8.5], turn: e.yaw });

  // Fifth leg: a merry-go-round, two trampolines with a burning hoop between them, and the big top
  carousel(e, 0, 37.4, 22.5);
  solid(e, 0, 38, 38.25, 12, 9.5);
  bunch(e, -4.5, 38, 36);
  trampoline(e, 0, 38.2, 48.4);
  hoop(e, 0, 43.4, 53.2, 2.5, 18);
  trampoline(e, 0, 39, 57.8);
  solid(e, 0, 39.4, 73, 20, 14);
  bigTop(e, 39.4, 69.5, 79.7, 20);
  solid(e, 0, 39.4, 88, 20, 16, { checkpoint: [2.5, 5.5] });
  // The shooting gallery, and quicksand with low rock to roll under
  gallery(e, 40.6, 99, 127.5);
  duckRow(e, 39.8, 102, 1, 4.8);
  duckRow(e, 40.4, 109.5, -1, 5.6);
  duckRow(e, 41, 117, 1, 6.3);
  duckRow(e, 41.6, 124.5, -1, 7);
  solid(e, 0, 42, 137, 18, 15, { checkpoint: [2.5, 5] });
  quicksand(e, 0, 42, 162, 10, 35);
  [[152, -2], [161, 2], [170, -1]].forEach(([depth, gap]) => ridge(e, 10, 42, depth, 3, gap, MESA_ROCK));
  solid(e, 0, 43, 195, 24, 23, { checkpoint: [2.5, 8.5], turn: f.yaw });

  // Last leg: dynamite up to trampolines, a shot out of a cannon through the highest hoop, and dynamite once more, onto the
  // top of the butte. Every other time the cannon is aimed at the river.
  dynamite(f, 0, 43, 9);
  trampoline(f, 0, 49, 16.4, 3.4);
  trampoline(f, 0, 50, 25.4, 3.4);
  solid(f, 0, 51, 37.5, 9, 9);
  cannon(f, 0, 51, 38.5, [[0, 51, 64], [14, 47, 60]], 28);
  hoop(f, 0, 65.8, 51, 3.2, 26);   // at the top of the shot
  solid(f, 0, 51, 66, 16, 15, { checkpoint: [2.5, 5] });
  bunch(f, -6, 51, 62);
  hoodoo(f, -2.5, 52.6, 83, 3);
  hoodoo(f, 2.5, 54.2, 94, 3);
  solid(f, 0, 55.4, 108.5, 9, 10);
  dynamite(f, 0, 55.4, 110.5);
  solid(f, 0, 63, 128.5, 26, 26);
  addGoal(desert, f, 0, 63, 130);

  // The land around all of that, with the river. It falls all the way from the butte to the sea.
  const m = newMountain({ west: -345, east: 62, north: 64, south: 404, x: -140, z: 230, slope: canyonAt,
    high: { west: -300, east: 17, north: 120, south: 355 }, material: CANYON_SLOPE, dust: 0xefc583, splash: 0x9fe6da });
  const cut = list => list.map(([depth, river, wall]) => [depth, river, 13.5, 13.5, wall]);
  way(m, a, 173, cut([[0, -3, 0], [16, -3, 3], [48, -2.6, 11], [96, -2, 14], [112, -1.6, 15], [120, 2, 15], [173, 3.4, 17]]), { from: 1, cool: 10 });
  way(m, b, 154, cut([[0, 3.4, 17], [154, 3.8, 18]]));
  way(m, c, 140, cut([[0, 3.8, 18], [120, 4.4, 17], [140, 6, 16]]));
  way(m, d, 126, cut([[0, 6, 16], [13, 8, 15], [38, 19, 14], [44, 20.5, 14], [57, 21, 15], [73, 27, 11], [100, 28, 10], [126, 29.5, 9]]));
  way(m, e, 195, cut([[0, 29.5, 9], [90, 31.5, 8], [143, 34, 8], [180, 35, 8], [195, 36, 7]]));
  way(m, f, 141.5, cut([[0, 36, 7], [14, 36.5, 7], [58, 43, 5], [74, 44.5, 5], [113, 47, 5], [141.5, 48, 5]]));
  raiseMountain(m);
  forest(m, cactusShape, 120, 0.1);
  forest(m, merge([[blob(1.5, 0, 0.5, 0, 1, 0.7), 0xc96a3c], [blob(0.8, 1.4, 0.3, 0.6, 1, 0.8), 0xb5552f], [blob(0.9, -0.4, 1.5, 0.2, 1, 0.6), 0xe08a4f]]), 45, 0.2);

  // Cacti at the sides, out of the way
  for (const [lane, x, top, depth, size] of [[a, -12, 0, 5, 1.2], [a, 12, 0, 10, 1], [a, 11.5, 0, 21, 1.3], [a, 8.5, 0.4, 92, 1], [a, -7.5, 8.2, 128, 1.1], [a, -10, 13.4, 182, 1.2],
    [b, 6, 14.2, 41.5, 1], [b, -6.5, 15.4, 79, 1.1], [b, -10, 16.6, 163, 1.2], [c, 10, 16.6, 148, 1.2], [d, -8.5, 28.6, 43, 1.1], [d, 6.5, 35, 92, 1.1], [d, -6.5, 35, 76, 1],
    [d, 10, 37, 134.5, 1.2], [e, 8.5, 39.4, 82, 1.1], [e, -7.5, 42, 142, 1.1], [f, 6.5, 51, 60.5, 1.1], [f, 10.5, 63, 119, 1.2], [f, -10.5, 63, 137, 1.4]]) cactus(lane, x, top, depth, size);

  addCans(desert, a, [[10, 0, 14], [4.5, 0, 34], [-5.5, 0, 58], [5.2, 0, 70], [-8, 0.4, 81], [7, 8.2, 118], [3, 11.7, 152.2]]);
  addCans(desert, b, [[-5, 14.2, 41], [0, 15.4, 105.3], [6.5, 15.4, 89]]);
  addCans(desert, c, [[8.4, 13, 111], [-9.5, 16.6, 134]]);
  addCans(desert, d, [[0, 25.4, 27], [8, 28.6, 42], [6.5, 35, 76], [0, 36.2, 105]]);
  addCans(desert, e, [[0, 39.4, 22.5], [4.5, 38, 41], [0, 39.4, 74.6], [0, 41.8, 113.2], [3, 42, 165.5]]);
  addCans(desert, f, [[-6, 51, 71], [2.5, 54.2, 94], [-10, 63, 122]]);

  stagePad(a, 0, 0, 2.6, null);
}

