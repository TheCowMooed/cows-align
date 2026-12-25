// ---------- Stage 5: The Milkworks ----------
const CREAM = 0xfffdf2, STEEL = 0x8c9bb3, DARK_STEEL = 0x4b566b, COPPER = 0xc97f4e, ENAMEL = 0xf3f5f8, FOIL = 0xd9483b;
const PANEL = paintedColor(0xd3dbe6, `
  vec2 plate = vec2(vSpot.x + vSpot.z, vDrop), part = vec2(4.0, 3.0), at = fract(plate / part) * part, seam = min(at, part - at);
  diffuseColor.rgb *= 0.6 + 0.4 * smoothstep(0.02, 0.08, min(seam.x, seam.y));
  diffuseColor.rgb *= 1.0 - 0.4 * (1.0 - smoothstep(0.07, 0.12, length(abs(at - part * 0.5) - part * 0.5 + 0.35)));
  diffuseColor.rgb *= mix(1.0, 0.62, clamp(vDrop / 16.0, 0.0, 1.0));
  float drip = 0.5 + 1.1 * pow(noise3(vec3(plate.x * 1.3, 0.0, 5.0)), 2.0);
  if (vDrop < drip) diffuseColor.rgb = ${glsl(0xfffaf0)} * (0.86 + 0.14 * smoothstep(0.0, 0.25, drip - vDrop));`);
const TILES = paintedColor(0xffffff, `
  vec2 tile = floor(vWorld.xz + 0.01), grout = 0.5 - abs(fract(vWorld.xz) - 0.5);
  diffuseColor.rgb = mix(${glsl(0xf9fbfc)}, ${glsl(0xb9d5e8)}, mod(tile.x + tile.y, 2.0));
  diffuseColor.rgb *= 0.95 + 0.07 * hash3(vec3(tile, 1.0));
  diffuseColor.rgb *= mix(0.8, 1.0, smoothstep(0.02, 0.05, min(grout.x, grout.y)));`);
const FACTORY = { color: PANEL, cap: TILES, capH: 0.3, turf: null, dust: 0xffffff, r: 0.1 };
const CHEESE = paintedColor(0xffcf4a, `
  float hole = noise3(vSpot * 0.62 + 2.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xd9962a)}, smoothstep(0.68, 0.7, hole));
  diffuseColor.rgb *= 0.92 + 0.12 * noise3(vSpot * 3.0);`);
const JAR_GLASS = new THREE.MeshPhongMaterial({ color: 0xd9f1ff, specular: 0xffffff, shininess: 110, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
const MILKY = painted(new THREE.MeshBasicMaterial(), `
  vec2 p = vWorld.xz * 0.16;
  float a = noise3(vec3(p + clock * 0.07, clock * 0.15)), b = noise3(vec3(p * 1.9 - clock * 0.05, 9.0 + clock * 0.1));
  diffuseColor.rgb = mix(${glsl(0xe3dac6)}, ${glsl(0xfffdf4)}, smoothstep(0.25, 0.6, a * 0.6 + b * 0.4));`);
// Milk that runs: `way` is 1 for up, or -1 for down
const runny = way => painted(new THREE.MeshBasicMaterial(), `
  float flow = noise3(vec3(vSpot.x * 1.6, vWorld.y * 0.3 - clock * ${(way * 2.6).toFixed(1)}, vSpot.z * 1.6));
  diffuseColor.rgb = mix(${glsl(0xdcd2bd)}, ${glsl(0xfffdf4)}, smoothstep(0.25, 0.55, flow));`);
const GUSHING = runny(1), POURING = runny(-1);

const lathed = (outline, sides = 32) => new THREE.LatheGeometry(outline.map(q => new THREE.Vector2(...q)), sides);
const spread = (count, use) => Array.from({ length: count }, (_, i) => use(i / count * Math.PI * 2, i));
const cylinder = (r, h, y = 0, top = r, sides = 28) => new THREE.CylinderGeometry(top, r, h, sides).translate(0, y + h / 2, 0);
// Something only for looks, put down in a lane as one mesh. In it, x is across and -z is depth.
function set(lane, parts, x, top, depth, material = SMOOTH) {
  const [wx, wz] = lane.spot(x, depth), m = addMesh(material === SMOOTH ? merge(parts) : parts, material, wx, lane.level + top, wz, scene);
  m.rotation.y = lane.yaw;
  return m;
}
// Boxes that can't be seen and fill a circle
function discOf(lane, x, top, depth, r, h, o = {}) {
  const n = r < 4 ? 3 : 6;
  return Array.from({ length: n }, (_, i) => {
    const a = (i + 0.5) / n * Math.PI / 2;
    return lane.land(x, top, depth, Math.cos(a) * r * 2.03, Math.sin(a) * r * 2.03, { h, hidden: true, turf: null, ...o });
  });
}

// ----- Conveyor belts -----
// They carry the cow along, [across, along] in the lane. A jump keeps the push.
const rubbers = {};
const rubber = speed => rubbers[speed] ??= paintedColor(0x3d4352, `
  float mark = fract((vSpot.z + abs(vSpot.x) - clock * ${speed.toFixed(2)}) / 2.4);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xffd65a)}, step(vDrop, 0.05) * step(mark, 0.24));`);
function belt(lane, x, top, depth, w, long, [across, along], speed) {
  const [dx, dz] = heading(lane, across, along);
  const p = lane.land(x, top, depth, w, long, { h: 0.8, turf: null, dust: 0x9aa4b6, look: (group, pw, h, pd) => {
    const turned = Math.abs(dx) > 0.5, far = turned ? pw : pd, wide = turned ? pd : pw, g = new THREE.Group();
    g.rotation.y = Math.atan2(dx, dz);   // built to run toward +z
    group.add(g);
    addMesh(roundedBox(wide - 0.3, h, far, 0.38), rubber(speed), 0, 0, 0, g);
    addMesh(merge([-1, 1].map(s => [plain(0.2, h - 0.1, far - 0.3, s * (wide / 2 - 0.1), -0.08, 0), STEEL])), SMOOTH, 0, 0, 0, g);
  } });
  p.pace = new THREE.Vector3(dx, 0, dz).multiplyScalar(speed);
  p.belt = p.act = true;
  return p;
}

// ----- Bottles on their way to be filled -----
// A row of squat bottles that rides across the lane on a belt, out of one machine and into another. `way` is 1 for to the right.
const JAR = 2.2, JARS = 6, JAR_LOOP = 36;   // height, how many there are in a row, and how far they go
const jarShape = color => merge([
  [lathed([[0, 0], [1.1, 0], [1.24, 0.12], [1.24, 1.2], [1, 1.55], [0.95, 1.75], [0, 1.75]], 28), CREAM],
  [lathed([[1.25, 0.35], [1.27, 0.35], [1.27, 0.85], [1.25, 0.85]], 28), color],
  [lathed([[0.95, 1.7], [1.2, 1.74], [1.23, 1.8], [1.2, 2.14], [1.1, JAR], [0, JAR]], 28), color],
  [new THREE.TorusGeometry(0.8, 0.04, 6, 28).rotateX(Math.PI / 2).translate(0, JAR, 0), 0xffffff],
]);
function jarRow(lane, top, depth, way, speed, color) {
  belt(lane, 0, top - JAR, depth, 30, 3, [way, 0], speed);
  const shape = jarShape(color), [fx, fz] = heading(lane, way, 0), [x, z] = lane.spot(-way * JAR_LOOP / 2, depth);
  for (let i = 0; i < JARS; i++) {
    const p = lane.land(-way * JAR_LOOP / 2, top, depth, 2.2, 2.2, { h: JAR, hidden: true, turf: null, dust: 0xffffff });
    p.act = true;
    rider(addMesh(shape, SMOOTH, x, lane.level + top - JAR, z, scene), [p], [fx, fz], speed, JAR_LOOP, i * JAR_LOOP / JARS);
  }
  // The machines at both ends: open below, with a curtain of rubber strips in front
  for (const s of [-1, 1]) {
    const at = s * 16.8, low = top - JAR;
    lane.land(at, low + 5, depth, 6.8, 4.4, { h: 2.3, color: PANEL, cap: color, capH: 0.3, turf: null });
    for (const side of [-1, 1]) lane.land(at, low + 2.7, depth + side * 2.05, 6.8, 0.3, { h: 3.8, color: PANEL, cap: null, turf: null });
    lane.land(s * 20.1, low + 2.7, depth, 0.3, 4.4, { h: 3.8, color: PANEL, cap: null, turf: null });
    set(lane, [...Array.from({ length: 7 }, (_, i) => [plain(0.06, 1.15, 0.48, 0, 2.15, (i - 3) * 0.54), i % 2 ? 0x2b2b30 : color]),
      ...[-1, 1].map(side => [cylinder(0.3, low + 9, -low - 9).translate(s * 2.4, -1, side * 1.4), DARK_STEEL])], s * 13.5, low, depth);
  }
}

// ----- Slices of cheese that come at the cow -----
// They stand upright on a belt, and each has a hole to go through. They come up out of the floor at `to`, and go down into it again
// at `from`. A hole is [x, height of its bottom, width, height].
const slices = [], SLICE_HIGH = 5, SLICE_DOWN = 8.5, SLOT = 3.5;
function cheeseRun(lane, top, from, to, w, speed, holes) {
  const middle = (from + to) / 2, long = to - from, [fx, fz] = heading(lane, 0, -1), [x, z] = lane.spot(0, to), turned = Math.abs(fx) > 0.5;
  belt(lane, 0, top, middle, w, long - 2 * SLOT, [0, -1], speed);
  holes.forEach(([hx, low, wide, high], i) => {
    const block = (from, to, bottom, up) => lane.land((from + to) / 2, top + up, middle + long / 2, to - from, 1, { h: up - bottom, hidden: true, turf: null, dust: 0xffcf4a });
    const parts = [block(-w / 2, hx - wide / 2, 0, SLICE_HIGH), block(hx + wide / 2, w / 2, 0, SLICE_HIGH), block(hx - wide / 2, hx + wide / 2, low + high, SLICE_HIGH)];
    if (low) parts.push(block(hx - wide / 2, hx + wide / 2, 0, low));
    for (const p of parts) p.act = true;
    const shape = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, SLICE_HIGH], [-w / 2, SLICE_HIGH]].map(q => new THREE.Vector2(...q)));
    // The hole that can be seen has round corners, and is a little bigger
    const bottom = Math.max(0.07, low - 0.1), up = low + high + 0.1, my = (bottom + up) / 2, ry = (up - bottom) / 2, rx = wide / 2 + 0.1;
    shape.holes.push(new THREE.Path(spread(36, a => {
      const c = Math.cos(a), s = Math.sin(a), r = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2;
      return new THREE.Vector2(hx + c * r * rx, my + s * r * ry);
    })));
    const m = addMesh(noDrop(new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5)), CHEESE, x, lane.level + top, z, scene);
    m.rotation.y = lane.yaw;
    const around = { x, y: lane.level + top + SLICE_HIGH, z, w: turned ? 1 : w, h: SLICE_HIGH, d: turned ? w : 1 };
    fadeOut([m], around);
    slices.push({ mesh: m, parts, around, home: m.position.clone(), fx, fz, speed, loop: long, start: i * long / holes.length, far: Infinity });
  });
  // Glass on both sides, on a steel foot that hides the slices once they are down
  for (const s of [-1, 1]) {
    const at = s * (w / 2 + 0.3);
    solid(lane, at, top + 0.05, middle, 0.6, long + 1, { color: PANEL, cap: null });
    lane.land(at, top + 7, middle, 0.4, long + 1, { h: 7, hidden: true, turf: null });
    set(lane, noDrop(plain(0.24, 6.4, long + 1, 0, 3.2, 0)), at, top, middle, JAR_GLASS).castShadow = false;
    set(lane, [[plain(0.4, 0.3, long + 1, 0, 6.5, 0), STEEL], ...Array.from({ length: 6 }, (_, i) => [plain(0.42, 6.4, 0.3, 0, 3.2, (i / 5 - 0.5) * long), STEEL])], at, top, middle);
  }
}
const smoothly = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function moveSlice(s) {
  const far = (worldTime * s.speed + s.start) % s.loop, again = far < s.far;
  const down = SLICE_DOWN * (1 - smoothly(far / SLOT) + smoothly((far - s.loop + SLOT) / SLOT));
  for (const p of s.parts) {
    shift(p, 'x', p.base.x + s.fx * far);
    shift(p, 'z', p.base.z + s.fz * far);
    shift(p, 'y', p.base.y - down);
    if (again) p.delta.set(0, 0, 0);
  }
  s.mesh.position.set(s.home.x + s.fx * far, s.home.y - down, s.home.z + s.fz * far);
  Object.assign(s.around, { x: s.mesh.position.x, y: s.mesh.position.y + SLICE_HIGH, z: s.mesh.position.z });
  s.far = far;
}

// ----- Hot plates -----
// Two sets, like the fields of a chess board. One is hot while the other is cool, and a plate flickers before it gets hot.
const HEAT = 1.6, PLATE = 4.2, plates = [];
const plateIsHot = set => (worldTime / HEAT + set) % 2 < 0.96;
const HOT_PLATES = [0, 1].map(set => paintedColor(0xdbe8f3, `
  float t = mod(clock / ${HEAT.toFixed(1)} + ${set}.0, 2.0), coil = 0.5 + 0.5 * sin(length(vSpot.xz) * 9.0);
  float heat = t < 1.0 ? 1.0 - smoothstep(0.9, 1.0, t) : smoothstep(1.62, 1.68, t) * (0.35 + 0.25 * sin(clock * 38.0));
  diffuseColor.rgb *= 0.9 + 0.1 * coil;
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(${glsl(0xd92a12)}, ${glsl(0xff9a2e)}, coil), heat * (1.0 - smoothstep(0.1, 0.5, vDrop)));`));
// Rows of #, with a dot where there is no plate
function hotPlates(lane, top, from, rows) {
  const legs = [];
  rows.forEach((row, i) => [...row].forEach((c, k) => {
    if (c !== '#') return;
    const x = (k - (row.length - 1) / 2) * PLATE, depth = from + (i + 0.5) * PLATE, which = (i + k) % 2;
    const p = lane.land(x, top, depth, PLATE - 0.12, PLATE - 0.12, { h: 0.7, turf: null, dust: 0xdbe8f3, color: HOT_PLATES[which], cap: null, r: 0.16 });
    p.plate = which;
    p.back = lane.yaw;
    p.act = true;
    plates.push(p);
    legs.push([cylinder(0.75, 0.9, top - 1.55, 1.3).translate(x, 0, -depth), DARK_STEEL], [cylinder(0.42, top + 8.5, -10).translate(x, 0, -depth), i % 2 ? COPPER : STEEL]);
  }));
  fitted(lane, legs);
}
function touchPlates() {
  if (ground?.plate === undefined || safeTime > 0 || hotTime > 0) return;
  // What counts is the plate below the middle of the cow
  const under = plates.find(p => Math.abs(pos.x - p.x) < PLATE / 2 && Math.abs(pos.z - p.z) < PLATE / 2 && Math.abs(pos.y - p.y) < 0.1) ?? ground;
  if (!plateIsHot(under.plate)) return;
  knock(under.back);
  burst(pos.x, pos.y + 0.2, pos.z, 14, 0xff9a3c, 1.6);
  sfx.burn();
}

// ----- Churns with paddles that go around -----
// A low paddle is to jump over, a high one to roll under. They knock the cow the way they are going.
const churns = [];
function churn(lane, x, top, depth, r, speed, paddles) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top, wood = 0x9a6a3e;
  discOf(lane, x, top, depth, r, 3, { dust: 0xfff3c4 });
  lane.land(x, top + 3.1, depth, 1.3, 1.3, { h: 3.1, hidden: true, turf: null });
  set(lane, [
    [lathed([[0, -12], [r * 0.45, -12], [r * 0.45, -3.6], [r * 0.94, -2.8], [r, -0.3], [r, -0.02]], 48), wood],
    ...[-0.5, -1.4, -2.4].map(at => [new THREE.TorusGeometry(r * (1.0 + at * 0.018), 0.13, 8, 56).rotateX(Math.PI / 2).translate(0, at, 0), RING_GOLD]),
    ...spread(24, a => [plain(0.08, 2.6, 0.1, Math.sin(a) * r * 0.985, -1.45, Math.cos(a) * r * 0.985), 0x7a4e2c]),
    [new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), 0xfff0b8],
    ...[0.3, 0.52, 0.74, 0.92].map((k, i) => [new THREE.RingGeometry(r * k - 0.14, r * k + 0.14, 48).rotateX(-Math.PI / 2).translate(0, 0.02, 0), i % 2 ? 0xffe28a : 0xfffaf0]),
  ], x, top, depth);
  const g = new THREE.Group();
  g.position.set(wx, y, wz);
  scene.add(g);
  const parts = [[cylinder(0.62, 3), wood], [cylinder(0.75, 0.3, 2.9), RING_GOLD], [blob(0.42, 0, 3.4, 0, 2), RING_RED]];
  for (const [turn, high] of paddles) {
    const [low, up] = high ? PADDLE_HIGH : PADDLE_LOW, color = high ? RING_BLUE : RING_RED;
    parts.push([plain(0.5, up - low, r - 1, 0, (low + up) / 2, r / 2 + 0.1).rotateY(turn), 0xc99763],
      [plain(0.56, up - low + 0.06, 1.1, 0, (low + up) / 2, r - 0.9).rotateY(turn), color]);
  }
  addMesh(merge(parts), SMOOTH, 0, 0, 0, g);
  churns.push({ g, x: wx, y, z: wz, r, speed, paddles });
}
const PADDLE_LOW = [0.1, 0.85], PADDLE_HIGH = [1.2, 2.05];
function touchPaddles() {
  if (safeTime > 0) return;
  for (const c of churns) {
    const dx = pos.x - c.x, dz = pos.z - c.z, up = pos.y - c.y;
    if (Math.hypot(dx, dz) > c.r + 0.4 || up < -0.6 || up > 3) continue;
    for (const [turn, high] of c.paddles) {
      const a = c.g.rotation.y + turn, ax = Math.sin(a), az = Math.cos(a), [low, top] = high ? PADDLE_HIGH : PADDLE_LOW;
      if (dx * ax + dz * az < 0.4 || Math.abs(dx * az - dz * ax) > 0.68 || up > top - 0.08 || up + height < low + 0.08) continue;
      const way = Math.sign(c.speed);
      knock(Math.atan2(way * az, -way * ax));
      burst(pos.x, pos.y + 0.6, pos.z, 12, 0xfff3c4, 1.6);
      sfx.hit();
      return;
    }
  }
}

// ----- Scales -----
// Two pans on one chain: the one that the cow stands on goes down, and the other one goes up by as much.
const scales = [], PAN = 3.3, SCALE_FAR = 2.6, SCALE_SPEED = 1.7;
const panShape = merge([
  [lathed([[0, -0.5], [0.9, -0.5], [1.6, -0.3], [1.95, 0], [1.85, 0.02], [0, 0]], 36), COPPER],
  [new THREE.TorusGeometry(1.92, 0.07, 6, 36).rotateX(Math.PI / 2), 0xe8a878],
  ...spread(3, a => [pole([Math.sin(a + 0.5) * 1.88, 0, Math.cos(a + 0.5) * 1.88], [0, 4, 0], 0.045), 0xd3dbe6]),
  [blob(0.16, 0, 4, 0), 0xd3dbe6],
]);
// Each pan is [x, depth]. `stand` is where its posts are, and what spot of the bar on top each one holds: [x, depth, bar x, bar depth]
function scale(lane, top, one, two, stand) {
  const high = 9, links = [], hang = [one, two].map(([x, depth]) => {
    const p = lane.land(x, top, depth, PAN, PAN, { h: 0.45, turf: null, dust: COPPER, look: group => addMesh(panShape, SMOOTH, 0, 0.225, 0, group) });
    p.act = true;
    const [wx, wz] = lane.spot(x, depth), chain = addMesh(cylinder(0.07, 1), mat(0xd3dbe6), wx, 0, wz, scene);
    const wheel = new THREE.Group();
    wheel.position.set(wx, lane.level + top + high, wz);
    wheel.rotation.y = lane.yaw + Math.atan2(two[0] - one[0], -(two[1] - one[1])) + Math.PI / 2;
    scene.add(wheel);
    const disc = addMesh(merge([[new THREE.TorusGeometry(0.5, 0.13, 8, 24), FOIL], ...[0, 1, 2].map(i => [plain(0.94, 0.1, 0.1).rotateZ(i * Math.PI / 3), 0xffffff])]), SMOOTH, 0, 0, 0, wheel);
    links.push({ chain, disc });
    return p;
  });
  const parts = [[pole([one[0], top + high, -one[1]], [two[0], top + high, -two[1]], 0.22), DARK_STEEL]];
  for (const [x, depth, bx, bd] of stand) {
    parts.push([pole([x, -10, -depth], [x, top + high, -depth], 0.28), DARK_STEEL], [pole([x, top + high, -depth], [bx, top + high, -bd], 0.22), DARK_STEEL], [blob(0.36, x, top + high, -depth, 2), RING_GOLD]);
    lane.land(x, top + high, depth, 0.6, 0.6, { h: top + high + FLOOR, hidden: true, turf: null });
  }
  fitted(lane, parts);
  scales.push({ hang, links, off: 0, idle: 9, pulley: lane.level + top + high });
}
function moveScale(s, dt) {
  const [one, two] = s.hang, load = ground === one ? 1 : ground === two ? -1 : 0;
  s.idle = load ? 0 : s.idle + dt;
  if (load) s.off = THREE.MathUtils.clamp(s.off + load * SCALE_SPEED * dt, -SCALE_FAR, SCALE_FAR);
  else if (s.idle > 1.6) s.off -= Math.sign(s.off) * Math.min(Math.abs(s.off), 1.2 * dt);   // level again after a while
  s.hang.forEach((p, i) => {
    shift(p, 'y', p.base.y - (i ? -1 : 1) * s.off);
    const { chain, disc } = s.links[i], from = p.y + 4;
    chain.position.y = from;
    chain.scale.y = Math.max(0.01, s.pulley - from);
    disc.rotation.z = s.off / 0.5;
  });
}

// ----- Fountains that the cow's own milk drives -----
// A cookie floats on one. Every milk boost above it sends it 5 higher, and the pressure runs out slowly.
const fountains = [], FOUNTAIN_UP = 5, FOUNTAIN_LEAK = 0.9;
const cookieShape = (r, thick = 0.7) => merge([
  [lathed([[0, 0], [r - 0.3, 0], [r, thick * 0.35], [r - 0.06, thick * 0.75], [r - 0.35, thick], [0, thick]], 40), 0xd09a55],
  ...spread(Math.round(r * 5), (a, i) => { const at = r * (0.25 + 0.6 * (i * 0.618 % 1)); return [blob(0.22 + 0.06 * (i % 3), Math.sin(a * 3) * at, thick - 0.04, Math.cos(a * 3) * at, 1, 0.5), 0x4d2c1c]; }),
  ...spread(Math.round(r * 4), a => [blob(0.16, Math.sin(a) * (r - 0.08), thick * 0.5, Math.cos(a) * (r - 0.08)), 0x4d2c1c]),
]);
function fountain(lane, x, top, depth, size, high) {
  const p = lane.land(x, top, depth, size, size, { h: 0.7, turf: null, dust: 0xd09a55, look: group => addMesh(cookieShape(size * 0.56), SMOOTH, 0, -0.35, 0, group) });
  const [wx, wz] = lane.spot(x, depth), from = lane.level + top - 3.2;
  p.act = true;
  const jet = addMesh(noDrop(cylinder(1.15, 1, 0, 1.15)), GUSHING, wx, from, wz, scene);
  const foam = addMesh(merge(spread(11, (a, i) => [blob(0.62 + 0.14 * (i % 3), Math.sin(a) * 1.35, -0.25, Math.cos(a) * 1.35, 1, 0.8), i % 2 ? 0xffffff : CREAM])), SMOOTH, wx, from, wz, scene);
  // The pipe it comes out of, with a cow on it to show whose milk it takes
  set(lane, [[cylinder(1.5, top + 6.6, -10), STEEL], [cylinder(2, 0.8, top - 3.8), DARK_STEEL], [cylinder(1.8, 0.5, top - 5.6), COPPER], [cylinder(1.8, 0.5, top - 9), COPPER]], x, 0, depth);
  fountains.push({ p, jet, foam, from, high, goal: 0, off: 0, speed: 0, size });
}
function moveFountain(f, dt) {
  f.goal = Math.max(0, f.goal - FOUNTAIN_LEAK * dt);
  f.speed += (THREE.MathUtils.clamp((f.goal - f.off) * 4, -3, 6.5) - f.speed) * (1 - Math.exp(-6 * dt));
  f.off = THREE.MathUtils.clamp(f.off + f.speed * dt, 0, f.high);
  shift(f.p, 'y', f.p.base.y + f.off);
  const bottom = f.p.y - f.p.h, wobble = 1 + 0.05 * Math.sin(worldTime * 9);
  f.jet.scale.set(wobble, bottom - f.from, wobble);
  f.foam.position.y = bottom;
  f.foam.rotation.y = worldTime * 1.4;
}
// Called when the cow does a milk boost
function pourMilk() {
  for (const f of fountains) {
    const { p } = f, up = pos.y - p.y;
    if (Math.max(Math.abs(pos.x - p.x), Math.abs(pos.z - p.z)) > f.size / 2 + 1.2 || up < -1 || up > 7) continue;
    f.goal = Math.min(f.high, Math.max(f.goal, f.off) + FOUNTAIN_UP);
    burst(p.x, p.y, p.z, 14, CREAM, 2);
    sfx.steam();
  }
}

// ----- A glass pipe that the cow flies through -----
const tubes = [], TUBE_R = 1.5;
let piped = null;   // the pipe the cow is in, and how far along
function tube(points, speed, held) {
  const curve = new THREE.CatmullRomCurve3(points.map(q => new THREE.Vector3(...q))), long = curve.getLength(), path = curve.getSpacedPoints(Math.round(long * 2));
  addMesh(new THREE.TubeGeometry(curve, Math.round(long), TUBE_R, 18), JAR_GLASS, 0, 0, 0, scene).castShadow = false;
  const parts = [], face = new THREE.Vector3(0, 0, 1);
  const ringAt = (i, r, thick, color) => {
    const at = path[i], way = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.min(i, path.length - 2)]).normalize();
    parts.push([new THREE.TorusGeometry(r, thick, 8, 26).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(face, way)).translate(at.x, at.y, at.z), color]);
  };
  for (let i = 12; i < path.length - 6; i += 18) ringAt(i, TUBE_R, 0.12, COPPER);
  ringAt(0, TUBE_R + 0.15, 0.32, FOIL);
  ringAt(path.length - 1, TUBE_R + 0.15, 0.32, FOIL);
  for (const [k, x, z] of held) {   // a strut from this part of the way to a spot at the same height, or else straight down to the milk
    const at = path[Math.round(k * (path.length - 1))];
    parts.push([pole([at.x, at.y - TUBE_R, at.z], x === undefined ? [at.x, -10, at.z] : [x, at.y - TUBE_R - 1.5, z], 0.3), DARK_STEEL]);
  }
  addMesh(merge(parts), SMOOTH, 0, 0, 0, scene);
  tubes.push({ path, long, speed });
}
function getInTube() {
  const t = tubes.find(({ path: [at] }) => Math.hypot(pos.x - at.x, pos.z - at.z) < 1.5 && Math.abs(pos.y + 0.7 - at.y) < 1.8);
  if (!t) return;
  piped = { tube: t, far: 0, speed: 12 };
  ground = wind = null;
  gusting = low = false;
  height = H;
  rollTime = -1;
  coyote = jumpBuffer = rollBuffer = milkTime = 0;
  jumpKind = 'dive';   // stretched out
  sfx.shoot();
}
function rideTube(dt) {
  const { path, long, speed } = piped.tube, last = path.length - 1;
  piped.speed += (speed - piped.speed) * (1 - Math.exp(-1.6 * dt));
  piped.far += piped.speed * dt;
  const k = Math.min(piped.far / long * last, last - 1e-4), i = Math.floor(k), way = path[i + 1].clone().sub(path[i]).normalize();
  pos.copy(path[i]).lerp(path[i + 1], k - i);
  pos.y -= 0.6;
  vel.copy(way).multiplyScalar(8);
  facing = Math.atan2(way.x, way.z);
  yawGoal = facing + Math.PI;
  lastFloor = pos.y;
  jumpBuffer = rollBuffer = 0;
  if (Math.random() < dt * 40) toss(CREAM, pos.x, pos.y + 0.5, pos.z, 3, pick(0, 2), 0.5, 1.5);
  if (piped.far < long) return;
  piped = null;
  vel.set(way.x * 11, 4, way.z * 11);
  jumpKind = 'shot';
  spin = 0;
  burst(pos.x, pos.y, pos.z, 18, CREAM, 1.8);
}

// ----- Drawers of a giant fridge -----
// They come out of the wall, stay for a while, and go back in. The wall takes whoever is still on one off it.
const drawers = [], DRAWER_EVERY = 3.6, DRAWER_LONG = 4.6, FRIDGE_AT = 5.2;
const FRIDGE = paintedColor(0xeaf3f7, `
  vec2 door = vec2(vSpot.x * step(abs(vSpot.x), 2.9) + vSpot.z, vDrop), part = vec2(9.0, 6.0), at = fract(door / part) * part, seam = min(at, part - at);
  diffuseColor.rgb *= 0.72 + 0.28 * smoothstep(0.03, 0.1, min(seam.x, seam.y));
  if (at.x > 0.7 && at.x < 0.95 && at.y > 1.2 && at.y < 4.8) diffuseColor.rgb = ${glsl(0x8c9bb3)};
  diffuseColor.rgb *= mix(1.0, 0.72, clamp(vDrop / 40.0, 0.0, 1.0));`);
function fridge(lane, side, top, from, to) {
  solid(lane, side * (FRIDGE_AT + 3), top, (from + to) / 2, 6, to - from, { color: FRIDGE, cap: ENAMEL, capH: 0.4, r: 0.4 });
}
// `side` is -1 for left. `late` is how many seconds after the first one it comes out.
function drawer(lane, side, top, depth, late, food) {
  const [fx, fz] = heading(lane, side, 0), w = 3.4;
  const p = lane.land(side * (FRIDGE_AT - DRAWER_LONG / 2), top, depth, DRAWER_LONG, w, { h: 1.2, turf: null, dust: food, look: group => {
    const g = new THREE.Group();
    g.rotation.y = lane.yaw;
    group.add(g);
    const front = -side * DRAWER_LONG / 2;
    addMesh(merge([
      [plain(DRAWER_LONG, 0.9, w - 0.1, 0, -0.15, 0), 0xc4d4de], [plain(DRAWER_LONG - 0.5, 0.36, w - 0.5, 0, 0.42, 0), food],
      ...[-1, 1].map(s => [plain(DRAWER_LONG, 0.3, 0.14, 0, 0.44, s * (w / 2 - 0.09)), ENAMEL]),
      [plain(0.2, 1.2, w, front - Math.sign(front) * 0.1, 0, 0), ENAMEL], [plain(0.16, 0.18, 1.5, front + Math.sign(front) * 0.1, 0.2, 0), STEEL],
    ]), SMOOTH, 0, 0, 0, g);
  } });
  p.act = true;
  drawers.push({ p, fx, fz, late: late / DRAWER_EVERY });
}
function moveDrawer({ p, fx, fz, late }) {
  const t = ((worldTime / DRAWER_EVERY - late) % 1 + 1) % 1;
  const back = (smoothly((t - 0.52) / 0.14) - smoothly((t - 0.86) / 0.14)) * (DRAWER_LONG - 0.12);
  shift(p, 'x', p.base.x + fx * back);
  shift(p, 'z', p.base.z + fz * back);
}

// ----- Butter, and the knives that cut it -----
const BUTTER = painted(new THREE.MeshPhongMaterial({ color: 0xffe27a, specular: 0x888866, shininess: 60 }), `
  diffuseColor.rgb *= 0.95 + 0.08 * noise3(vSpot * 1.4);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xf0bd45)}, smoothstep(0.3, 2.4, vDrop) * 0.7);`);
const knives = [], KNIFE_EVERY = 2.3, KNIFE_HIGH = 1.6, KNIFE_UP = 4.4;
const knifeShape = merge([
  [plain(6.6, KNIFE_HIGH - 0.3, 0.26, 0, 0.15, 0), 0xdfe7ee], [plain(6.6, 0.3, 0.12, 0, 0.15 - KNIFE_HIGH / 2, 0), 0xffffff], [plain(6.7, 0.16, 0.34, 0, KNIFE_HIGH / 2, 0), STEEL],
  [new THREE.CylinderGeometry(0.42, 0.5, 4.2, 14).rotateZ(Math.PI / 2).scale(1, 1, 0.8).translate(5.5, 0.35, 0), 0x8a5a38],
  ...[4.3, 5.5, 6.7].map(x => [new THREE.CylinderGeometry(0.12, 0.12, 0.84, 10).rotateX(Math.PI / 2).translate(x, 0.35, 0), RING_GOLD]),
]);
function knife(lane, top, depth, late) {
  const p = lane.land(0, top + KNIFE_UP + KNIFE_HIGH, depth, 6.6, 0.4, { h: KNIFE_HIGH, turf: null, dust: 0xffffff, look: group => { addMesh(knifeShape, SMOOTH, 0, 0, 0, group).rotation.y = lane.yaw; } });
  p.act = p.fade = true;
  const [wx, wz] = lane.spot(0, depth), mark = addMesh(new THREE.PlaneGeometry(5, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a5a14, transparent: true, opacity: 0, depthWrite: false }), wx, lane.level + top + 0.04, wz, scene);
  mark.rotation.y = lane.yaw;
  mark.castShadow = mark.receiveShadow = false;
  knives.push({ p, lane, mark, x: wx, z: wz, floor: lane.level + top, late, down: 0 });
}
function moveKnife(k) {
  const t = (worldTime / KNIFE_EVERY + k.late) % 1, before = k.down;
  k.down = t < 0.56 ? 0 : t < 0.62 ? ((t - 0.56) / 0.06) ** 2 : t < 0.78 ? 1 : 1 - smoothly((t - 0.78) / 0.2);
  const { p } = k, falling = t >= 0.56 && t < 0.64;
  shift(p, 'y', p.base.y - k.down * KNIFE_UP);
  if (t > 0.4 && t < 0.56) p.group.position.y += Math.sin(worldTime * 60) * 0.06;
  k.mark.material.opacity = t > 0.3 && t < 0.62 ? 0.6 * Math.min(1, (t - 0.3) * 6) : 0;
  const away = Math.hypot(pos.x - k.x, pos.z - k.z);
  if (before < 1 && k.down === 1 && away < 16 && stage === works) sfx.thud();
  if (!falling || state !== 'play' || flying || flatTime > 0 || safeTime > 0) return;
  const [ax, az] = heading(k.lane, 0, 1), ahead = (pos.x - k.x) * ax + (pos.z - k.z) * az, bottom = p.y - p.h;
  if (Math.abs(ahead) < 0.7 && away < 4 && pos.y + height > bottom && pos.y < bottom + 1) flatten();
}

// ----- The giant bottle at the end -----
// It fills up while the cow climbs inside. The way in is in the south, `floor` high.
const bottle = { x: 240, z: -150, floor: 44, r: 15, neck: 6.6, shoulder: 70, up: 79, rim: 84.2, low: 42.4, full: 83, level: 42.4, on: false, rungs: [] };
const FILL_SPEED = 1.3;
const bottleR = y => bottle.r + (bottle.neck - bottle.r) * smoothly((y - bottle.shoulder) / (bottle.up - bottle.shoulder));
const brim = { value: bottle.low };
// The glass is a wall from both sides, but for the way in, which shuts once the milk comes
function keepInBottle() {
  const dx = pos.x - bottle.x, dz = pos.z - bottle.z, out = Math.hypot(dx, dz);
  if (out > 17 || out < 1 || pos.y < 30 || pos.y > bottle.rim - 0.8) return;
  if (!bottle.on && dz > 0 && Math.abs(dx) < 2.6 && pos.y > bottle.floor - 0.6 && pos.y < bottle.floor + 3.6) return;
  const wall = bottleR(pos.y + 0.7), inside = out < wall, room = R + 0.15;
  if (Math.abs(out - wall) > room) return;
  const to = wall + (inside ? -room : room);
  pos.x = bottle.x + dx / out * to;
  pos.z = bottle.z + dz / out * to;
}
const inBottleMilk = () => pos.y < bottle.level - 0.2 && pos.y > 30 && Math.hypot(pos.x - bottle.x, pos.z - bottle.z) < bottleR(pos.y);
function fillBottle(dt) {
  if (!bottle.on && ground && bottle.rungs.includes(ground)) {
    bottle.on = true;
    sfx.rumble();
  }
  if (bottle.on) bottle.level = Math.min(bottle.full, bottle.level + FILL_SPEED * dt);
  brim.value = bottle.level;
}

function moveWorks(dt) {
  for (const s of slices) moveSlice(s);
  for (const c of churns) c.g.rotation.y = worldTime * c.speed;
  for (const s of scales) moveScale(s, dt);
  for (const f of fountains) moveFountain(f, dt);
  for (const d of drawers) moveDrawer(d);
  for (const k of knives) moveKnife(k);
  fillBottle(dt);
}
// Everything as it was, when the cow comes back at a flag
function resetWorks() {
  piped = null;
  for (const f of fountains) f.goal = f.off = f.speed = 0;
  for (const s of scales) { s.off = 0; s.idle = 9; }
  bottle.on = false;
  bottle.level = bottle.low;
}
