// ---------- Mountains ----------
// The slopes of a mountain are one function of the place, made to fit around the path, so the path winds up it on a ledge.
// Lava or water runs down it: in a river below the platforms, and in streams that cross it.
//   west, east, north, south: the part of the world that it is in
//   x, z, y, half, steep: its top, half as wide as that is, and how steep it is around it. hole: there is a crater in it
//   material, dust, splash, burns: what it looks like, and what the cow meets on it
//   slope: gives how high it is somewhere, for land that is no mountain. It takes the place of the top.
const mountains = [], STREAM = 2.4;   // half as wide as a stream
const mountainHere = (x, z) => mountains.find(m => x >= m.west && x <= m.east && z >= m.north && z <= m.south);
function newMountain(o) {
  const m = { ways: [], streams: [], steep: 1.1, ...o };
  mountains.push(m);
  return m;
}
// A stretch of the ledge. `at` lists [depth, height of the river, room on the left, room on the right], and the left is the side
// of the sea. The river may never drop on the way up. `climb` is how steep the mountain goes on to the right, for `reach` units,
// `fall` is how steep it is on the left, and the river starts at depth `cool`.
function way(m, lane, long, at, { from = at[0][2], to = at[at.length - 1][2], climb = 0.5, reach = 25, fall = 1.5, cool = -Infinity } = {}) {
  m.ways.push({ lane, long, at, from: -from, to: long + to, climb, reach, fall, cool, middle: lane.where(m.x, m.z)[0] });
}
function beside(w, x, z) {
  const [across, depth] = w.lane.where(x, z), on = Math.min(w.to, Math.max(w.from, depth));
  let i = 1;
  while (i < w.at.length - 1 && w.at[i][0] < on) i++;
  const p = w.at[i - 1], q = w.at[i], t = Math.min(1, Math.max(0, (on - p[0]) / (q[0] - p[0])));
  const [river, left, right, wall] = [1, 2, 3, 4].map(k => p[k] + (q[k] - p[k]) * t);   // only a canyon has a wall
  const out = Math.hypot(Math.max(0, across < 0 ? -across - left : across - right), depth - on);   // how far off the ledge
  return { river, out, depth, wall, uphill: across > 0 && across < w.middle && depth >= 0 && depth <= w.long };
}
// How high the mountain is somewhere, without the streams, and how far that is from the path and the top
function slopeAt(m, x, z) {
  if (m.slope) return m.slope(m, x, z);
  const dx = Math.abs(x - m.x), dz = Math.abs(z - m.z);
  if (m.hole && Math.max(dx, dz) < m.half - 2.5) return [m.y - 16, 0];   // inside the crater
  const rim = Math.hypot(Math.max(0, dx - m.half), Math.max(0, dz - m.half));
  let high = m.y - 0.6 - m.steep * rim, low = Infinity, near = rim;
  for (const w of m.ways) {
    const { river, out, uphill } = beside(w, x, z);
    low = Math.min(low, river + 2.4 * out);   // cliffs, never over the ledge itself
    near = Math.min(near, out);
    // A low bank on the left, and then down to the sea
    high = Math.max(high, uphill ? river + w.climb * Math.min(out, w.reach) : river + Math.min(out * 0.8, 1.8) - w.fall * Math.max(0, out - 3));
  }
  const rough = 0.5 * Math.sin(x * 0.31 + 2 * Math.sin(z * 0.23)) + 0.5 * Math.sin(z * 0.37 + 2 * Math.sin(x * 0.19));
  return [Math.min(high, low, m.y - 0.6) + rough * Math.min(near * 0.35, 2.2), near];
}
// A stream from x, z on, in the channel that it has cut. `beds` is how high it is at every step, and that never goes up: where the
// ground does, the channel is deeper. It runs into the river of each ledge that it comes to, and on out of it.
const wander = far => 2 * Math.sin(far * 0.13) * Math.min(1, far / 10);
function stream(m, x, z, wayX, wayZ, long) {
  const beds = [];
  for (let far = 0, bed = Infinity; far <= long; far++) {
    const off = wander(far), [high, near] = slopeAt(m, x + wayX * far - wayZ * off, z + wayZ * far + wayX * off);
    beds.push(bed = Math.min(bed - 0.03, near ? high - 0.7 : high));
  }
  m.streams.push({ x, z, wayX, wayZ, long, beds });
}
function downStream(s, x, z) {
  const rx = x - s.x, rz = z - s.z, far = rx * s.wayX + rz * s.wayZ;
  if (far < 0 || far >= s.long) return null;
  const i = Math.floor(far);
  return { side: Math.abs(rz * s.wayX - rx * s.wayZ - wander(far)), bed: s.beds[i] + (s.beds[i + 1] - s.beds[i]) * (far - i) };
}
function mountainAt(x, z) {
  const m = mountainHere(x, z);
  if (!m) return -Infinity;
  let [high, near] = slopeAt(m, x, z);
  if (near) for (const s of m.streams) {
    const at = downStream(s, x, z);
    if (at && at.side < 12) high = Math.min(high, at.bed + 1.6 * Math.max(0, at.side - STREAM));
  }
  return high;
}
// 1 where lava or water runs
function runsAt(m, x, z) {
  for (const w of m.ways) {
    const { out, depth } = beside(w, x, z);
    if (out === 0) return depth > w.cool ? 1 : 0;
  }
  return m.streams.some(s => (downStream(s, x, z)?.side ?? 9) < STREAM + 0.2) ? 1 : 0;
}
// Both looks get where it runs as vDrop, from 0 to 1
const slopeLook = (rock, cover, from, to, runs) => painted(new THREE.MeshLambertMaterial({ flatShading: true }), `
  float level = abs(normalize(cross(dFdx(vWorld), dFdy(vWorld))).y);
  float rough = noise3(vWorld * 0.5);
  float layer = noise3(vec3(vWorld.xz * 0.04, vWorld.y * 0.55 + rough * 1.2));
  vec3 bare = ${glsl(rock)} * (0.62 + 0.5 * layer + 0.16 * noise3(vWorld * 3.0));
  vec3 cover = ${glsl(cover)} * mix(${from}, ${to}, noise3(vWorld * 0.5 + 9.0));
  float running = vDrop + 0.5 * (noise3(vWorld * 0.7 + 3.0) - 0.5);
  ${runs}`);
const runningWater = (deep, light, edge) => `
  if (running > 0.4) {
    vec3 flow = vec3(vWorld.x * 0.42, vWorld.y * 0.35 + clock * 0.6, vWorld.z * 0.42);
    float wave = noise3(flow) * 0.6 + noise3(flow * 2.6 + 4.0) * 0.4;
    vec3 water = mix(${glsl(deep)}, ${glsl(light)}, smoothstep(0.3, 0.65, wave));
    water = mix(water, vec3(0.93, 0.98, 1.0), 0.8 * (1.0 - smoothstep(0.012, 0.03, abs(wave - 0.5))));   // foam
    water = mix(water, vec3(0.93, 0.98, 1.0), 0.45 * (1.0 - smoothstep(0.4, 0.8, level)));                 // more of it where it falls
    diffuseColor.rgb = mix(${glsl(edge)}, water, smoothstep(0.4, 0.5, running));
  }`;
const LAVA_SLOPE = slopeLook(0x7d5349, 0x7b6b70, '0.8', '1.1', `
  diffuseColor.rgb = mix(bare, cover, smoothstep(0.6, 0.82, level + 0.2 * (rough - 0.5)));
  if (running > 0.4) {
    vec3 flow = vec3(vWorld.x * 0.32, vWorld.y * 0.3 + clock * 0.4, vWorld.z * 0.32);
    float heat = noise3(flow) * 0.55 + noise3(flow * 2.7 + 5.0) * 0.3 + noise3(flow * 7.0 + 9.0) * 0.15;
    vec3 lava = mix(${glsl(0xe2430a)}, ${glsl(0xff8c1e)}, smoothstep(0.25, 0.5, heat));
    lava = mix(lava, ${glsl(0xffdf73)}, smoothstep(0.55, 0.72, heat));
    float skin = smoothstep(0.52, 0.58, noise3(flow * 1.7 + 20.0) * 0.8 + noise3(flow * 6.0 + 2.0) * 0.2);
    float melted = smoothstep(0.4, 0.52, running);   // a dark crust along the edge
    totalEmissiveRadiance = mix(lava, ${glsl(0x7a2314)}, skin * 0.6) * melted;
    diffuseColor.rgb *= 0.35 * (1.0 - melted);
  }`);
const SNOW_SLOPE = slopeLook(0x7089b8, 0xeaf3ff, '0.93', '1.03', `
  diffuseColor.rgb = mix(bare, cover, smoothstep(0.42, 0.56, level + 0.16 * (rough - 0.5)));
  ${runningWater(0x2f93dc, 0x74cdf4, 0xcdeafc)}`);
function raiseMountain(m) {
  const step = 2.5, wide = Math.round((m.east - m.west) / step) + 1, long = Math.round((m.south - m.north) / step) + 1;
  const spots = [], runs = [], faces = [];
  for (let j = 0; j < long; j++) for (let i = 0; i < wide; i++) {
    const x = m.west + i * step, z = m.north + j * step;
    spots.push(x, Math.max(mountainAt(x, z), WATER_Y - 5), z);
    runs.push(runsAt(m, x, z));
  }
  for (let j = 0; j < long - 1; j++) for (let i = 0; i < wide - 1; i++) {
    const a = j * wide + i, b = a + wide, c = a + 1, d = b + 1;
    if ([a, b, c, d].every(k => spots[k * 3 + 1] < WATER_Y - 1)) continue;   // all under water
    faces.push(a, b, c, c, b, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  g.setAttribute('drop', new THREE.Float32BufferAttribute(runs, 1));
  g.setIndex(faces);
  g.computeVertexNormals();
  addMesh(g, m.material, 0, 0, 0, scene).castShadow = false;
}
// Trees all over the slopes, but not near the path, in a stream or on a cliff. They are only for looking at.
// `deep` is how far down in the ground they stand.
function forest(m, shape, count, deep = 1.2) {
  const spots = [];
  for (let tries = 0; tries < count * 40 && spots.length < count; tries++) {
    const x = pick(m.west + 2, m.east - 2), z = pick(m.north + 2, m.south - 2), [high, near] = slopeAt(m, x, z);
    if (high < 0 || near < 4.5 || Math.max(Math.abs(slopeAt(m, x + 1, z)[0] - high), Math.abs(slopeAt(m, x, z + 1)[0] - high)) > 1.7) continue;
    if (m.streams.some(s => (downStream(s, x, z)?.side ?? 99) < 9) || spots.some(p => Math.hypot(p[0] - x, p[2] - z) < 5)) continue;
    spots.push([x, high, z]);
  }
  const trees = new THREE.InstancedMesh(shape, FACETED, spots.length), one = new THREE.Object3D();
  spots.forEach(([x, y, z], i) => {
    const size = pick(1, 1.8);
    one.position.set(x, y - deep * size, z);
    one.rotation.y = pick(0, 6);
    one.scale.setScalar(size);
    one.updateMatrix();
    trees.setMatrixAt(i, one.matrix);
  });
  trees.castShadow = trees.receiveShadow = true;
  scene.add(trees);
}
// Keeps the cow out of a mountain: it slides down along the steep parts. True once it has come down where it is flat.
function hitMountain() {
  for (let i = 0; i < 8; i++) {
    const over = mountainAt(pos.x, pos.z) - pos.y;
    if (over <= 0) return false;
    const gx = (mountainAt(pos.x + 0.4, pos.z) - mountainAt(pos.x - 0.4, pos.z)) / 0.8;
    const gz = (mountainAt(pos.x, pos.z + 0.4) - mountainAt(pos.x, pos.z - 0.4)) / 0.8, steep = Math.hypot(gx, gz);
    if (!(steep > 0.9)) return !ground;
    const push = Math.min(over / steep + 0.02, 0.6) / steep, into = (vel.x * gx + vel.z * gz) / steep ** 2;
    pos.x -= gx * push;
    pos.z -= gz * push;
    if (into > 0) {
      vel.x -= gx * into;
      vel.z -= gz * into;
    }
  }
  return false;
}
// The part of a lava river that the cow can land on, or run on while it is too hot to burn. The mountain shows what it looks like.
const river = (lane, top, from, to, w) =>
  lane.land(0, top, (from + to) / 2, w, to - from, { h: 3, look: () => {}, turf: null, lava: true, dust: 0xff9a3c });

