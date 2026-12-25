// ---------- Machines of the milk factory ----------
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
const STEEL = 0x8c9bb3, DARK_STEEL = 0x4b566b, COPPER = 0xc97f4e;
const CHEESE = paintedColor(0xffcf4a, `
  float hole = noise3(vSpot * 0.62 + 2.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xd9962a)}, smoothstep(0.68, 0.7, hole));
  diffuseColor.rgb *= 0.92 + 0.12 * noise3(vSpot * 3.0);`);
const COWHIDE = paintedColor(0xfdfaf3, `
  float hide = noise3(vWorld * 0.13 + 3.0) * 0.85 + noise3(vWorld * 0.5) * 0.15;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0x2d2a30)}, smoothstep(0.515, 0.53, hide));`);

// Conveyor belts carry the cow along: 'ahead', 'back', 'left' or 'right' in a lane. A jump keeps the push.
const BELT_SPEED = 5;
const BELT = paintedColor(0x3d4352, `
  float mark = fract((vSpot.z + abs(vSpot.x) - clock * ${BELT_SPEED}.0) / 2.4);
  diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl(0xffd65a)}, step(vDrop, 0.05) * step(mark, 0.28));`);
const beltLook = dir => (group, w, h, d, p) => {
  const alongX = Math.abs(dir.x) > 0.5, long = alongX ? w : d, wide = alongX ? d : w, stilt = p.y - h - WATER_Y, g = new THREE.Group();
  g.rotation.y = Math.atan2(dir.x, dir.z);   // built to run toward +z
  group.add(g);
  addMesh(roundedBox(wide - 0.3, h, long, 0.3), BELT, 0, 0, 0, g);
  for (const s of [-1, 1]) {
    box(0.22, h + 0.14, long + 0.1, STEEL, s * (wide / 2 - 0.08), -0.02, 0, g, 0.06);
    if (stilt > 1) box(0.5, stilt, 0.5, DARK_STEEL, 0, -h / 2 - stilt / 2, s * long * 0.3, g);
  }
};
function belt(lane, x, top, depth, w, long, way) {
  const [dx, dd] = { ahead: [0, 1], back: [0, -1], left: [-1, 0], right: [1, 0] }[way];
  const [ax, az] = lane.spot(0, 0), [bx, bz] = lane.spot(dx, dd), dir = { x: bx - ax, z: bz - az };
  const p = lane.land(x, top, depth, w, long, { h: 0.8, turf: null, dust: 0x9aa4b6, look: beltLook(dir) });
  p.belt = { x: dir.x * BELT_SPEED, z: dir.z * BELT_SPEED };
  return p;
}

// Cheese presses: they shake as a warning, slam down, and go back up slowly. A cow can also ride up on top of one.
// One made for that is slower, and stays down for longer.
const presses = [], PRESS_OPEN = 4.4, PRESS_H = 1.8;
const PRESS = paintedColor(0xd9524a, `
  float low = ${PRESS_H} - vDrop, stripe = step(0.5, fract((vSpot.x + vSpot.z + vSpot.y) * 0.7));
  if (low < 0.55) diffuseColor.rgb = mix(${glsl(0x2b2b30)}, ${glsl(0xffcf3a)}, stripe);
  diffuseColor.rgb *= 0.9 + 0.12 * noise3(vSpot * 4.0);`);
function pressLook(group, w, h, d) {
  box(w, h, d, PRESS, 0, 0, 0, group, 0.08);
  box(w - 0.5, 0.06, d - 0.5, 0xf3f5f8, 0, h / 2, 0, group, 0.02);
}
function press(lane, x, top, depth, w, long, late, ride = false) {
  const p = lane.land(x, top + PRESS_OPEN + PRESS_H, depth, w, long, { h: PRESS_H, look: pressLook, turf: null, dust: 0xffffff, fade: true });
  p.press = { floor: lane.level + top, late, down: 0, every: ride ? 4.2 : 3.2, stay: ride ? 0.2 : 0.14 };
  presses.push(p);
  // The two posts that it slides along
  for (const s of [-1, 1]) solid(lane, x + s * (w / 2 + 0.42), top + PRESS_OPEN + PRESS_H + 0.7, depth, 0.7, 0.9, { color: DARK_STEEL, cap: STEEL, capH: 0.2, turf: null });
  return p;
}
// How far down a press is, from 0 to 1, at part t of its turn. It stays down for part `stay`.
const pressDrop = (t, stay) => t < 0.62 ? 0 : t < 0.66 ? ((t - 0.62) / 0.04) ** 2 : t < 0.66 + stay ? 1 : 1 - (t - 0.66 - stay) / (0.34 - stay);

// Pink and blue blocks. One color is solid and the other is only an outline, and every jump off the ground swaps them.
const flips = [];
let flipSide = 0;
const FLIP = [0xff86b4, 0x4fa3f7];
const flipGhost = FLIP.map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, depthWrite: false }));
const flipLines = FLIP.map(color => new THREE.LineBasicMaterial({ color }));
const flipLook = side => (group, w, h, d, p) => {
  p.whole = new THREE.Group();
  p.ghost = new THREE.Group();
  group.add(p.whole, p.ghost);
  box(w, h, d, FLIP[side], 0, 0, 0, p.whole, 0.14);
  box(w - 0.6, 0.06, d - 0.6, 0xffffff, 0, h / 2, 0, p.whole, 0.02);
  if (h > 2) fadeOut(p.whole.children, p);   // walls can get between the camera and the cow
  const shape = new THREE.BoxGeometry(w, h, d);
  addMesh(shape, flipGhost[side], 0, 0, 0, p.ghost).castShadow = false;
  p.ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(shape), flipLines[side]));
};
function showFlip(p) {
  p.gone = p.flip !== flipSide;
  if (!p.whole) return;
  p.whole.visible = !p.gone;
  p.ghost.visible = p.gone;
}
// side: 0 for pink, 1 for blue
function flipBlock(lane, side, x, top, depth, w = 3.4, long = w, h = 1) {
  const p = lane.land(x, top, depth, w, long, { h, look: flipLook(side), turf: null, dust: FLIP[side] });
  p.flip = side;
  flips.push(p);
  showFlip(p);
  return p;
}

// Milk can cannons. The cow gets in by touching one, and Space fires it at the spot it is aimed at, given as
// [x, top, depth]. With more than one spot, it turns from one to the next. `up` is the upward speed of the shot.
const cannons = [], AIM_TIME = 1.4;
const churnShape = merge([
  [new THREE.LatheGeometry([[0, 0], [1.02, 0], [1.08, 0.12], [1.02, 0.24], [1.02, 1.45], [1.1, 1.52], [0.72, 2.05], [0.72, 2.3], [0.92, 2.4], [0.92, 2.56], [0.6, 2.56], [0.6, 1.9]]
    .map(q => new THREE.Vector2(...q)), 24), 0xd3dbe6],
  [new THREE.TorusGeometry(1.05, 0.09, 8, 28).rotateX(Math.PI / 2).translate(0, 0.7, 0), 0xd9524a],
  [new THREE.CylinderGeometry(0.6, 0.6, 0.05, 20).translate(0, 1.9, 0), 0x2b2b30],
]);
const mountShape = merge([
  [new THREE.CylinderGeometry(1.35, 1.5, 0.3, 24).translate(0, 0.15, 0), 0x4b566b],
  ...[-1, 1].flatMap(s => [
    [new THREE.BoxGeometry(0.22, 1.5, 0.9).translate(s * 1.24, 0.9, 0), 0x8c9bb3],
    [new THREE.CylinderGeometry(0.3, 0.3, 0.3, 14).rotateZ(Math.PI / 2).translate(s * 1.3, 1.35, 0), 0xf2c230],
  ]),
]);
function cannon(lane, x, top, depth, aims, up = 22) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top, g = new THREE.Group();
  g.position.set(wx, y, wz);
  g.scale.setScalar(Math.max(1, up / 24));   // the ones that shoot higher are bigger
  scene.add(g);
  addMesh(mountShape, SMOOTH, 0, 0, 0, g);
  const can = new THREE.Group();
  can.position.y = 1.35;
  can.rotation.x = 0.62;
  g.add(can);
  addMesh(churnShape, SMOOTH, 0, -1, 0, can);
  const shots = aims.map(([ax, atop, adepth]) => {
    const [tx, tz] = lane.spot(ax, adepth), far = Math.hypot(tx - wx, tz - wz);
    const drop = up * up / 60 - (lane.level + atop - y - 0.9);                               // from the top of the arc to the spot
    const time = up / 30 + (drop < 10.4 ? Math.sqrt(drop / 15) : 0.8333 + (drop - 10.4) / 25);   // falling stops getting faster at 25
    return { yaw: Math.atan2(tx - wx, tz - wz), speed: far / time, time };
  });
  g.rotation.y = shots[0].yaw;
  cannons.push({ x: wx, y, z: wz, g, shots, up, wait: 0 });
}
const aimOf = c => c.shots[Math.floor(worldTime / AIM_TIME) % c.shots.length];

// Full milk pails that swing across a lane on a chain, and knock the cow the way they are going
const pails = [], PAIL_R = 1;
const pailShape = merge([
  [new THREE.LatheGeometry([[0, -0.85], [0.7, -0.85], [1, 0.75], [1.08, 0.8], [1, 0.86], [0.9, 0.7], [0, 0.7]].map(q => new THREE.Vector2(...q)), 20), 0xb9c5d6],
  [new THREE.CylinderGeometry(0.92, 0.92, 0.04, 20).translate(0, 0.72, 0), 0xffffff],
  [new THREE.TorusGeometry(0.92, 0.06, 6, 20, Math.PI).translate(0, 0.78, 0), 0x4b566b],
]);
function pail(lane, x, top, depth, { long = 6, swing = 1, speed = 1.8, late = 0 } = {}) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top + 1.1 + long, g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.position.set(wx, y, wz);
  g.rotation.y = lane.yaw;
  scene.add(g);
  addMesh(pailShape, SMOOTH, 0, -long, 0, g);
  box(0.12, long - 1.6, 0.12, DARK_STEEL, 0, (1.6 - long) / 2, 0, g);
  // The frame that it hangs from
  const reach = Math.sin(swing) * long + 1.7, turned = Math.abs(Math.sin(lane.yaw)) > 0.5, beam = 2 * reach + 0.6;
  box(turned ? 0.5 : beam, 0.5, turned ? beam : 0.5, 0xd9524a, wx, y + 0.2, wz, scene);
  for (const s of [-1, 1]) {
    const [px, pz] = lane.spot(x + s * reach, depth);
    platform(px, y, pz, 0.5, 0.5, { h: y - WATER_Y, color: DARK_STEEL, cap: null, dust: 0x9aa4b6 });
  }
  pails.push({ x: wx, y, z: wz, yaw: lane.yaw, g, long, swing, speed, late, at: new THREE.Vector3(wx, y - long, wz), way: 1 });
}

// Whipped cream that bounces the cow, and higher while Space is held: 3.2 or 7.3 high
const creams = [];
const creamLook = (group, w, h, d, p) => {
  const k = w / 3;
  p.swirl = addMesh(merge([
    [new THREE.CylinderGeometry(1.5, 1.05, 0.7, 20).translate(0, -0.55, 0), 0xdca063],
    [new THREE.TorusGeometry(1.2, 0.42, 10, 28).rotateX(Math.PI / 2).translate(0, -0.05, 0), 0xfff6ea],
    [new THREE.TorusGeometry(0.78, 0.4, 10, 24).rotateX(Math.PI / 2).translate(0, 0.12, 0), 0xffffff],
    [blob(0.62, 0, 0.18, 0, 2, 0.5), 0xfff6ea],
    ...Array.from({ length: 9 }, (_, i) => [new THREE.BoxGeometry(0.09, 0.09, 0.3).rotateY(i).translate(Math.sin(i * 0.7) * (0.75 + i % 3 * 0.2), 0.42 - i % 3 * 0.05, Math.cos(i * 0.7) * (0.75 + i % 3 * 0.2)), FLIP[i % 2]]),
  ]), SMOOTH, 0, 0, 0, group);
  p.swirl.scale.setScalar(k);
};
function creamPad(lane, x, top, depth, size = 3) {
  const p = lane.land(x, top, depth, size, size, { h: 0.9, look: creamLook, turf: null, dust: 0xffffff });
  p.cream = 0;   // how much it is wobbling
  creams.push(p);
  return p;
}

// Things to look at: big bottles of milk, tanks and pipes
const bottleShape = merge([
  [new THREE.LatheGeometry([[0, 0], [0.72, 0], [0.8, 0.12], [0.8, 1.9], [0.72, 2.15], [0.42, 2.7], [0.4, 3.2], [0, 3.2]].map(q => new THREE.Vector2(...q)), 20), 0xffffff],
  [new THREE.CylinderGeometry(0.46, 0.48, 0.3, 20).translate(0, 3.3, 0), 0xd9524a],
  [new THREE.CylinderGeometry(0.815, 0.815, 0.7, 20).translate(0, 1.15, 0), 0x4fa3f7],
]);
function bottles(lane, spots) {
  for (const [x, top, depth] of spots) {
    const [wx, wz] = lane.spot(x, depth), y = lane.level + top;
    platform(wx, y + 3.4, wz, 1.4, 1.4, { h: 3.4, hidden: true, dust: 0xffffff });
    fadeOut([addMesh(bottleShape, SMOOTH, wx, y, wz, scene)], { x: wx, y: y + 3.4, z: wz, w: 1.6, h: 3.4, d: 1.6 });
  }
}
// A round tank out of the sea, with a dome on top
function tank(x, z, r, top, material) {
  const h = top - WATER_Y;
  for (const [g, m] of [
    [new THREE.CylinderGeometry(r, r, h, 40).translate(0, h / 2, 0), material],
    [new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1).translate(0, h, 0), material],
    [merge([0.12, 0.5, 0.88].map(t => [new THREE.TorusGeometry(r, 0.02 * r + 0.1, 8, 48).rotateX(Math.PI / 2).translate(0, h * t, 0), COPPER])), SMOOTH],
  ]) {
    g.setAttribute('drop', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1));
    addMesh(g, m, x, WATER_Y, z, scene);
  }
  platform(x, top + r * 0.25, z, r * 1.5, r * 1.5, { h: h + r * 0.25, hidden: true, dust: 0xffffff });
}
// A straight pipe between two points at the same height
function pipe(x1, z1, x2, z2, y, r) {
  const long = Math.hypot(x2 - x1, z2 - z1);
  addMesh(new THREE.CylinderGeometry(r, r, long, 16).rotateX(Math.PI / 2), mat(COPPER), (x1 + x2) / 2, y, (z1 + z2) / 2, scene)
    .rotation.y = Math.atan2(x2 - x1, z2 - z1);
}

