// ---------- Stage 6: The Milky Way ----------
// High above everything else. First space, where the cow falls slowly, then the ship of the aliens, and then a harder piece of every
// stage before it, which the aliens have collected. At the end, cows align.
const SPACE_Y = 420, LIGHT = 0.5;      // how high up it is, and how strong gravity is in the first part
let pull = 1, song = null;             // how strong gravity is where the cow last stood, and the tune that belongs there
const GOLD = 0xffdf5a, NEON = 0x53f2c0, LASER = 0xff3b5c, SWAP_COLORS = [0xff5a6e, 0x4d9bff];

// ----- What it is made of -----
const MOON_ROCK = painted(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), `
  diffuseColor.rgb *= 0.78 + 0.36 * noise3(vSpot * 1.1);
  diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.7, 0.74, noise3(vSpot * 0.8 + 6.0));`);
const RING_ICE = painted(new THREE.MeshLambertMaterial({ vertexColors: true }), `
  float out2 = length(vSpot.xz), band = noise3(vec3(out2 * 2.6, 1.0, 4.0));
  diffuseColor.rgb = mix(${glsl(0xb9a1e8)}, ${glsl(0xffe9c4)}, smoothstep(0.3, 0.7, band)) * (0.86 + 0.2 * noise3(vSpot * 3.0));
  diffuseColor.rgb *= 0.72 + 0.28 * smoothstep(0.03, 0.09, abs(out2 - 10.9));`);
const GAS = painted(new THREE.MeshLambertMaterial({ color: 0xffffff }), `
  float flow = vSpot.y * 0.55 + 0.5 * noise3(vec3(vSpot.xz * 0.4 + clock * 0.05, vSpot.y * 0.8));
  diffuseColor.rgb = mix(${glsl(0xe58a5a)}, ${glsl(0xffd9a0)}, 0.5 + 0.5 * sin(flow * 5.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xc65f6e)}, smoothstep(0.62, 0.7, noise3(vec3(vSpot.x * 0.3, vSpot.y * 1.1, vSpot.z * 0.3) + 8.0)));`);
const STARRY = new THREE.MeshPhongMaterial({ color: GOLD, emissive: 0x9a6b00, specular: 0xffffff, shininess: 60 });
const DECK = paintedColor(0x474a78, `
  vec2 cell = abs(fract(vWorld.xz / 2.4) - 0.5);
  float edge = max(cell.x, cell.y);
  diffuseColor.rgb *= 0.82 + 0.3 * noise3(vWorld * 0.35);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(NEON)}, 0.75 * smoothstep(0.475, 0.485, edge));`);
const DECK_SIDE = paintedColor(0x7f86b8, 'diffuseColor.rgb *= mix(1.0, 0.5, clamp(vDrop / 2.0, 0.0, 1.0));');
const SHIP_HULL = painted(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x9a8fd8, shininess: 60 }), `
  float around = atan(vSpot.x, vSpot.z) * 5.7296, far = length(vSpot.xz), seam = min(fract(around), 1.0 - fract(around)) * far * 0.17;
  float hoop = abs(fract(far / 7.0) - 0.5) * 7.0;
  diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.05, 0.12, min(seam, hoop)));`);
const GOO = painted(new THREE.MeshBasicMaterial(), `
  vec2 p = vWorld.xz * 0.2;
  float a = noise3(vec3(p + clock * 0.1, clock * 0.2)), b = noise3(vec3(p * 2.1 - clock * 0.08, 9.0 + clock * 0.3));
  diffuseColor.rgb = mix(${glsl(0x2c9a4a)}, ${glsl(0x9dff6a)}, smoothstep(0.3, 0.7, a * 0.6 + b * 0.4));
  diffuseColor.rgb += 0.35 * (1.0 - smoothstep(0.0, 0.05, abs(a - b)));`);
const LIFT_RAY = airy(`
  float rise = fract(vSpot.y * 0.22 - clock * 1.6), stripe = smoothstep(0.0, 0.5, rise) * (1.0 - smoothstep(0.5, 1.0, rise));
  diffuseColor.rgb = mix(${glsl(0x4dff9a)}, vec3(0.9, 1.0, 0.9), stripe * 0.6);
  diffuseColor.a = 0.16 + 0.26 * stripe;`);
const ALIEN = { color: DECK_SIDE, cap: DECK, capH: 0.24, turf: null, dust: 0x9dffd0, r: 0.12, h: 1.1 };
const SPACE = { turf: null, dust: 0xe8dcc0 };

// The same lane with other ground
const styled = (lane, style) => layout(...lane.spot(0, 0), lane.yaw, style, lane.level);

// Something round and flat to stand on. The box in its middle carries the looks, and boxes that can't be seen fill the rest of the circle.
function round(lane, x, top, depth, r, look, o = {}) {
  const n = r < 4 ? 3 : 6, middle = n >> 1, order = [middle, ...Array.from({ length: n }, (_, i) => i).filter(i => i !== middle)];
  return order.map(i => {
    const a = (i + 0.5) / n * Math.PI / 2, seen = i === middle ? { look } : { hidden: true, checkpoint: undefined, fade: undefined };
    return lane.land(x, top, depth, Math.cos(a) * r * 2.03, Math.sin(a) * r * 2.03, { h: Math.min(2.4, r * 0.45), ...o, ...seen });
  });
}
// Rocks with a flat top. `craters` are on it as [angle, how far out, size], in parts of its size.
const lump = (r, deep, sides, color, dark, craters = []) => {
  const g = lathed([[0, -deep], [r * 0.34, -deep * 0.94], [r * 0.7, -deep * 0.66], [r * 0.93, -deep * 0.32], [r * 1.03, -deep * 0.1], [r * 1.0, -0.06], [r * 0.95, 0], [0, 0]], sides), { position } = g.attributes;
  for (let i = 0; i < position.count; i++) {   // dents, but none in the top or at the seam
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i), dent = y > -0.07 ? 1 : 1 + 0.09 * Math.sin(x * 1.9 / r * 3 + y) * Math.cos(z * 2.3 / r * 3 - y * 1.3);
    position.setXYZ(i, x * dent, y, z * dent);
  }
  g.computeVertexNormals();
  return noDrop(merge([[g, color], ...craters.flatMap(([a, out, size]) => {
    const x = Math.sin(a) * out * r, z = Math.cos(a) * out * r;
    return [[new THREE.TorusGeometry(size * r, 0.07 * r * size + 0.05, 6, 24).rotateX(Math.PI / 2).scale(1, 0.55, 1).translate(x, 0, z), color], [new THREE.CircleGeometry(size * r, 24).rotateX(-Math.PI / 2).translate(x, 0.015, z), dark]];
  })]));
};
const showOnTop = (shape, material) => (group, w, h) => addMesh(shape, material, 0, h / 2, 0, group);
const CHEESY = painted(new THREE.MeshLambertMaterial({ vertexColors: true }), `
  float hole = noise3(vSpot * 0.62 + 2.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xd9962a)}, smoothstep(0.68, 0.7, hole) * step(vSpot.y, -0.05));
  diffuseColor.rgb *= 0.92 + 0.12 * noise3(vSpot * 3.0);`);
const cheeseMoon = (lane, x, top, depth, r, o) => round(lane, x, top, depth, r, showOnTop(lump(r, r * 0.85, 48, 0xffd257, 0xe0a22f, [[0.9, 0.62, 0.15], [2.4, 0.7, 0.1], [3.9, 0.55, 0.19], [5.3, 0.76, 0.12]]), CHEESY), { dust: 0xffcf4a, ...o });
const asteroid = (lane, x, top, depth, r, o) => round(lane, x, top, depth, r, showOnTop(lump(r, r * 1.05, 11, 0xa79fc4, 0x7d7599, [[1.2, 0.55, 0.2], [4.1, 0.5, 0.14]]), MOON_ROCK), { dust: 0xa79fc4, ...o });

// A fat star with five points
const starShape = (r, deep, inner = 0.6) => new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, i) => {
  const a = i / 10 * Math.PI * 2, far = i % 2 ? r * inner : r;
  return new THREE.Vector2(Math.sin(a) * far, Math.cos(a) * far);
})), { depth: deep - 0.2, bevelThickness: 0.1, bevelSize: 0.12, bevelOffset: -0.12, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, -deep + 0.1, 0);

// ----- A cow made of boxes, for the ones that the aliens have caught -----
const caughtCow = (() => {
  const parts = [], add = (w, h, d, color, x, y, z) => parts.push([plain(w, h, d, x, y, z), color]);
  add(0.9, 0.8, 1.5, WHITE, 0, 0, 0);
  add(0.42, 0.52, 0.55, 0x2a2a2a, 0.25, 0.15, 0.3);
  add(0.42, 0.5, 0.6, 0x2a2a2a, -0.25, 0.05, -0.35);
  add(0.4, 0.2, 0.35, 0xf3a6b0, 0, -0.45, -0.3);
  for (const [x, z] of [[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]]) {
    add(0.24, 0.5, 0.24, WHITE, x, -0.6, z);
    add(0.26, 0.15, 0.26, 0x2a2a2a, x, -0.88, z);
  }
  add(0.6, 0.6, 0.55, WHITE, 0, 0.45, 0.9);
  add(0.52, 0.3, 0.25, 0xf3a6b0, 0, 0.29, 1.25);
  for (const s of [-1, 1]) {
    add(0.1, 0.15, 0.04, 0x2a2a2a, s * 0.18, 0.55, 1.18);
    add(0.26, 0.14, 0.08, 0x2a2a2a, s * 0.42, 0.59, 0.8);
    add(0.09, 0.22, 0.09, 0xe8d9b0, s * 0.2, 0.85, 0.82);
  }
  return merge(parts);
})();

// ----- Comets to ride -----
// They fly from one spot to another, over and over: they flare up at the start, wait there for `wait` seconds, and burn out at the end. A jump keeps their speed.
const comets = [];
const cometHead = lump(2.3, 2.1, 10, 0xbfeaff, 0x86c8ee, [[1, 0.5, 0.2]]);
const COMET_TAIL = airy(`
  float along = clamp(vSpot.z / 11.0, 0.0, 1.0), lick = noise3(vec3(vSpot.xy * 1.6, vSpot.z * 0.55 - clock * 5.0));
  diffuseColor.rgb = mix(vec3(0.95, 1.0, 1.0), ${glsl(0x4aa8ff)}, smoothstep(0.0, 0.6, along));
  diffuseColor.a = 0.8 * smoothstep(along - 0.1, along + 0.3, lick);`);
const tailShape = noDrop(new THREE.CylinderGeometry(0.4, 2.2, 11, 18, 8, true).rotateX(Math.PI / 2).translate(0, 0, 5.5));   // away from the head, toward +z
function comet(lane, from, to, top, speed, loop, start, wait = 0) {
  const [fx, fz] = heading(lane, to[0] - from[0], to[1] - from[1]), long = Math.hypot(fx, fz), dx = fx / long, dz = fz / long;
  const parts = round(lane, from[0], top, from[1], 2.3, (group, w, h) => {
    addMesh(cometHead, MOON_ROCK, 0, h / 2, 0, group);
    const tail = addMesh(tailShape, COMET_TAIL, 0, h / 2 - 1.1, 0, group);
    tail.rotation.y = Math.atan2(-dx, -dz);
    tail.castShadow = tail.receiveShadow = false;
  }, { dust: 0xbfeaff });
  for (const p of parts) {
    p.pace = new THREE.Vector3(dx, 0, dz).multiplyScalar(speed);
    p.act = true;
  }
  comets.push({ parts, dx, dz, long, speed, loop, start, wait: wait * speed, far: Infinity });
}
function moveComet(c) {
  const run = (worldTime * c.speed + c.start) % c.loop, far = Math.max(0, run - c.wait), again = far < c.far, size = THREE.MathUtils.clamp(Math.min(run, c.long - far) / 3, 0, 1);
  for (const p of c.parts) {
    shift(p, 'x', p.base.x + c.dx * far);
    shift(p, 'z', p.base.z + c.dz * far);
    if (again) p.delta.set(0, 0, 0);
    p.pace.set(c.dx, 0, c.dz).multiplyScalar(far > 0 ? c.speed : 0);
    p.gone = size < 0.5;
    p.group.scale.setScalar(Math.max(size, 0.001));
    p.group.visible = size > 0;
  }
  c.far = far;
}

// ----- Moons that go around on the ring of a planet -----
const orbits = [];
const littleMoon = noDrop(merge([[blob(1, 0, 0, 0, 3), 0xe9e4f5], [blob(0.3, 0.6, 0.55, 0.42, 2), 0xb9b0cf], [blob(0.34, -0.5, 0.2, 0.68, 2), 0xb9b0cf], [blob(0.26, 0.1, 0.72, -0.62, 2), 0xb9b0cf]]));
function orbit(lane, x, top, depth, out, r, speed, late) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top + r, mesh = addMesh(littleMoon, SMOOTH, wx, y, wz, scene);
  mesh.scale.setScalar(r);
  orbits.push({ x: wx, y, z: wz, out, r, speed, late, mesh });
}
function moveOrbit(o) {
  const a = worldTime * o.speed + o.late;
  o.mesh.position.set(o.x + Math.sin(a) * o.out, o.y, o.z + Math.cos(a) * o.out);
  o.mesh.rotation.set(0, a, worldTime * o.out * Math.abs(o.speed) / o.r * 0.3);
}

// ----- Stars that twinkle: there for a while, then gone. They go on one after another. -----
const twinkles = [], TWINKLE_EVERY = 4.2, TWINKLE_ON = 0.6;
const stepStar = starShape(2.15, 0.7);
function twinkle(lane, x, top, depth, late) {
  const p = lane.land(x, top, depth, 3, 3, { h: 0.6, look: (group, w, h) => addMesh(stepStar, STARRY, 0, h / 2, 0, group), dust: GOLD });
  p.act = true;
  const glow = new THREE.Sprite(canGlow);
  glow.scale.setScalar(6.5);
  p.group.add(glow);
  twinkles.push({ p, late });
}
function moveTwinkle({ p, late }) {
  const t = ((worldTime / TWINKLE_EVERY - late) % 1 + 1) % 1, off = t >= TWINKLE_ON;
  p.gone = off;
  // Small while it is off, so that it can be seen where it will be, and it flickers before it goes
  const size = off ? 0.16 : t < 0.05 ? 0.16 + 0.84 * t / 0.05 : t < TWINKLE_ON - 0.14 ? 1 : 0.9 + 0.1 * Math.sin(worldTime * 45);
  p.group.scale.setScalar(size);
  p.group.rotation.y = off ? worldTime * 2 : 0;
}

// ----- Beams that lift the cow -----
// They hold it on the way up, let go at the top, and keep it floating there. `sway` moves one back and forth: { axis: [across, along], amp, speed, late }.
// `blink` turns it on and off: { every, part, late }, where `part` is how much of the time it is on.
const tractors = [];
const rayRing = (r, color) => merge([[new THREE.TorusGeometry(r, 0.2, 10, 40).rotateX(Math.PI / 2), color], ...spread(8, a => [blob(0.2, Math.sin(a) * (r + 0.28), 0, Math.cos(a) * (r + 0.28), 1), 0xffffff])]);
function tractor(lane, x, low, high, depth, r, { speed = 9, sway = null, blink = null } = {}) {
  const [wx, wz] = lane.spot(x, depth), g = new THREE.Group(), long = high - low;
  g.position.set(wx, lane.level + low, wz);
  scene.add(g);
  const ray = addMesh(noDrop(new THREE.CylinderGeometry(r, r, long, 32, 1, true).translate(0, long / 2, 0)), LIFT_RAY, 0, 0, 0, g);
  ray.castShadow = ray.receiveShadow = false;
  addMesh(rayRing(r, 0x6a5fb0), SMOOTH, 0, 0, 0, g);
  const way = sway ? heading(lane, ...sway.axis) : [0, 0];
  tractors.push({ x: wx, z: wz, home: [wx, wz], low: lane.level + low, high: lane.level + high, r, speed, sway, blink, way, ray, g, dx: 0, dz: 0, power: true });
}
function moveTractor(b) {
  if (b.sway) {
    const off = Math.sin(worldTime * b.sway.speed + (b.sway.late ?? 0)) * b.sway.amp, x = b.home[0] + b.way[0] * off, z = b.home[1] + b.way[1] * off;
    Object.assign(b, { dx: x - b.x, dz: z - b.z, x, z });
    b.g.position.x = x;
    b.g.position.z = z;
  }
  if (!b.blink) return;
  const t = (worldTime / b.blink.every + (b.blink.late ?? 0)) % 1, soon = (1 - t) * b.blink.every < 0.6;
  b.power = t < b.blink.part;
  b.ray.visible = b.power || (soon && Math.sin(worldTime * 60) > 0);
  const wide = b.power ? 1 : 0.2;   // a thin one flickers before it comes on
  b.ray.scale.set(wide, 1, wide);
}
// Lifts the cow if it is in one. Comes after gravity, and makes up for that.
function liftCow(dt) {
  const b = tractors.find(b => b.power && pos.y > b.low - 1 && pos.y < b.high + 0.4 && Math.hypot(pos.x - b.x, pos.z - b.z) < b.r);
  if (!b || jumpKind === 'dive' && vel.y > -2) return;   // a dive goes right through
  if (jumpKind !== 'steam') sfx.lift();
  const goal = Math.min(b.speed, (b.high - pos.y) * 5);
  vel.y += GRAVITY * pull * dt + (goal - vel.y) * (1 - Math.exp(-7 * dt));
  jumpKind = 'steam';
  rollTime = Math.min(rollTime, 0);
  coyote = 0;
  pos.x += b.dx;
  pos.z += b.dz;
  const far = Math.hypot(pos.x - b.x, pos.z - b.z), most = b.r - 1;
  if (pos.y > b.high - 1.6 || far <= most) return;
  const ease = 1 - Math.exp(-14 * dt);
  pos.x += (b.x + (pos.x - b.x) / far * most - pos.x) * ease;
  pos.z += (b.z + (pos.z - b.z) / far * most - pos.z) * ease;
  vel.x *= 1 - ease;
  vel.z *= 1 - ease;
}

// ----- Lasers -----
// Bars of light across a lane that slide back and forth along it. `heights` are measured from the floor: low ones are to jump over,
// and high ones to roll under.
const lasers = [];
const LASER_CORE = new THREE.MeshBasicMaterial({ color: 0xffe3e8 }), LASER_GLOW = new THREE.MeshBasicMaterial({ color: LASER, transparent: true, opacity: 0.45, depthWrite: false });
function laser(lane, top, depth, half, heights, amp, speed, late = 0) {
  const [wx, wz] = lane.spot(0, depth), g = new THREE.Group(), y = lane.level + top, tall = Math.max(...heights) + 0.5;
  g.position.set(wx, y, wz);
  g.rotation.y = lane.yaw;
  scene.add(g);
  const bar = r => merge(heights.map(up => [new THREE.CylinderGeometry(r, r, half * 2, 8).rotateZ(Math.PI / 2).translate(0, up, 0), WHITE]));
  for (const [r, material] of [[0.05, LASER_CORE], [0.16, LASER_GLOW]]) {
    const m = addMesh(bar(r), material, 0, 0, 0, g);
    m.castShadow = m.receiveShadow = false;
  }
  addMesh(merge([-1, 1].flatMap(s => [[plain(0.4, tall, 0.4, s * (half + 0.15), tall / 2, 0), 0x6a5fb0], [plain(0.7, 0.3, 0.9, s * (half + 0.15), 0.05, 0), 0x3a3c63],
    ...heights.map(up => [blob(0.2, s * (half - 0.02), up, 0, 1), LASER])])), SMOOTH, 0, 0, 0, g);
  lasers.push({ lane, depth, at: depth, half, heights: heights.map(up => y + up), amp, speed, late, g });
}
function moveLaser(l) {
  l.at = l.depth + Math.sin(worldTime * l.speed + l.late) * l.amp;
  [l.g.position.x, l.g.position.z] = l.lane.spot(0, l.at);
}

// ----- Panels in two colors. Only one color is there, and every jump swaps them. -----
const swaps = [];
let swapped = 0;
const PANEL_ON = SWAP_COLORS.map(c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 }));
const PANEL_OFF = SWAP_COLORS.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 }));
function swapPanel(lane, x, top, depth, size, which) {
  const p = lane.land(x, top, depth, size, size, { h: 0.7, dust: SWAP_COLORS[which], look: (group, w, h, d, p) => {
    p.there = new THREE.Group();
    group.add(p.there);
    box(w, h, d, PANEL_ON[which], 0, 0, 0, p.there, 0.2);
    box(w - 0.9, 0.06, d - 0.9, 0xffffff, 0, h / 2, 0, p.there, 0.03);
    // Only its edges, while it is not there
    p.outline = addMesh(merge([-1, 1].flatMap(s => [[plain(w, 0.09, 0.09, 0, h / 2 - 0.05, s * (d / 2 - 0.05)), WHITE], [plain(0.09, 0.09, d, s * (w / 2 - 0.05), h / 2 - 0.05, 0), WHITE]])), PANEL_OFF[which], 0, 0, 0, group);
    p.outline.castShadow = p.outline.receiveShadow = false;
  } });
  Object.assign(p, { which, act: true });
  swaps.push(p);
}
function showPanels() {
  for (const p of swaps) {
    p.gone = p.which !== swapped;
    p.there.visible = !p.gone;
    p.outline.visible = p.gone;
  }
}
// The cow has jumped
function swapPanels() {
  if (!swaps.some(p => Math.hypot(pos.x - p.x, pos.z - p.z) < 26 && Math.abs(pos.y - p.y) < 8)) return;
  swapped = 1 - swapped;
  showPanels();
  sfx.swap(swapped);
}

// ----- Eyes that look around with a light. Whoever stays in it gets caught, and is put back at the last flag. -----
const eyes = [], EYE_R = 2.5, EYE_SEES = 0.24;
const eyeBall = merge([[blob(1.3, 0, 0, 0, 3), 0xf4fff4], [new THREE.SphereGeometry(0.78, 20, 10).scale(1, 1, 0.45).translate(0, 0, 1.06), 0x3fbf6a], [new THREE.SphereGeometry(0.42, 16, 8).scale(1, 1, 0.4).translate(0, 0, 1.36), 0x10151f],
  [blob(0.13, 0.2, 0.24, 1.48, 1), 0xffffff]]);
function eye(lane, x, top, high, depth, far, speeds, late) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top, ball = addMesh(eyeBall, SMOOTH, wx, y + high, wz, scene);
  fitted(lane, [[pole([x, top + high + 1, -depth], [x, top + high + 4.5, -depth], 0.16), 0x6a5fb0], [new THREE.SphereGeometry(1.42, 20, 8, 0, Math.PI * 2, 0, 1.1).translate(x, top + high, -depth), 0x6a5fb0]]);
  const light = new THREE.MeshBasicMaterial({ color: SLIME, transparent: true, opacity: 0.5, depthWrite: false }), haze = new THREE.MeshBasicMaterial({ color: SLIME, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  const spot = addMesh(disc(EYE_R), light, wx, y + 0.06, wz, scene), shine = addMesh(new THREE.BufferGeometry(), haze, 0, 0, 0, scene);
  // A cone from the eye to the edge of the light. Its corners are moved along every frame.
  shine.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(25 * 9), 3));
  shine.frustumCulled = false;
  for (const m of [spot, shine]) m.castShadow = m.receiveShadow = false;
  // Its light goes around over the middle of the lane, wherever it hangs
  eyes.push({ lane, y, high, depth, far, speeds, late, x: wx, z: wz, ex: wx, ez: wz, ball, spot, shine, light, haze, seen: 0 });
}
function moveEye(e) {
  const t = worldTime + e.late, [x, z] = e.lane.spot(Math.sin(t * e.speeds[0]) * e.far[0], e.depth + Math.sin(t * e.speeds[1] + 1) * e.far[1]);
  Object.assign(e, { x, z });
}
function drawEye(e) {
  if (Math.hypot(camera.position.x - e.ex, camera.position.z - e.ez) > 120) return;
  const { position } = e.shine.geometry.attributes, up = e.y + e.high;
  e.spot.position.set(e.x, e.y + 0.06, e.z);
  e.ball.lookAt(e.x, e.y, e.z);
  for (let i = 0; i < 25; i++) {
    const a = i / 25 * Math.PI * 2, b = (i + 1) / 25 * Math.PI * 2;
    position.setXYZ(i * 3, e.ex, up, e.ez);
    position.setXYZ(i * 3 + 1, e.x + Math.sin(a) * EYE_R, e.y + 0.05, e.z + Math.cos(a) * EYE_R);
    position.setXYZ(i * 3 + 2, e.x + Math.sin(b) * EYE_R, e.y + 0.05, e.z + Math.cos(b) * EYE_R);
  }
  position.needsUpdate = true;
  for (const m of [e.light, e.haze]) m.color.set(e.seen > 0 ? LASER : SLIME);
}

// ----- What all of these do to the cow. True if that ended its try. -----
function touchSpace(dt) {
  if (stage !== cosmos) return false;
  for (const e of eyes) {
    const inside = Math.hypot(pos.x - e.x, pos.z - e.z) < EYE_R + 0.2 && pos.y > e.y - 1 && pos.y < e.y + 3.4;
    e.seen = inside ? e.seen + dt : 0;
    if (e.seen < EYE_SEES || safeTime > 0) continue;
    burst(pos.x, pos.y + 0.5, pos.z, 30, SLIME, 2);
    sfx.caught();
    respawn();
    return true;
  }
  if (safeTime > 0) return false;
  const l = lasers.find(l => {
    const [x, depth] = l.lane.where(pos.x, pos.z);
    return Math.abs(x) < l.half + 0.3 && Math.abs(depth - l.at) < 0.6 && l.heights.some(up => up > pos.y - 0.1 && up < pos.y + height + 0.1);
  });
  if (l) {
    knock(l.lane.yaw);
    burst(pos.x, pos.y + 0.5, pos.z, 14, LASER, 1.6);
    sfx.zap();
    return false;
  }
  for (const o of orbits) {
    const at = o.mesh.position, way = Math.sign(o.speed), a = worldTime * o.speed + o.late;
    if (Math.hypot(pos.x - at.x, pos.y + 0.6 - at.y, pos.z - at.z) > o.r + 0.6) continue;
    knock(Math.atan2(Math.cos(a) * way, -Math.sin(a) * way));
    burst(at.x, at.y, at.z, 12, 0xe9e4f5, 1.6);
    sfx.hit();
    return false;
  }
  return false;
}
function moveSpace() {
  comets.forEach(moveComet);
  orbits.forEach(moveOrbit);
  twinkles.forEach(moveTwinkle);
  tractors.forEach(moveTractor);
  lasers.forEach(moveLaser);
  eyes.forEach(moveEye);
}
function resetSpace() {
  pull = 1;
  swapped = 0;
  showPanels();
  for (const e of eyes) e.seen = 0;
}

// ----- Night falls on the way up -----
const DAY_FOG = new THREE.Color(HORIZON), NIGHT_FOG = new THREE.Color(0x0b0920), SEE_FAR = 900, SEE_SPACE = 322;
function lightSky(y) {
  const dark = night.value = THREE.MathUtils.smoothstep(y, 150, 300), far = dark === 1 ? SEE_SPACE : SEE_FAR;
  scene.fog.color.copy(DAY_FOG).lerp(NIGHT_FOG, dark);
  scene.fog.near = 60 + 40 * dark;
  scene.fog.far = 540 - 222 * dark;
  daylight.intensity = 1.7 - 0.45 * dark;
  if (camera.far === far) return;   // in space, nothing of the ground can be seen any more
  camera.far = far;
  camera.updateProjectionMatrix();
}

