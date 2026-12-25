// ---------- The wheat field, the cowbells and the alien ship: the way to stage 6 ----------
// Once the first five stages are beaten, there are golden cowbells to find on Frosty Peaks. With all of them, the bell on the cake
// calls an alien ship. It circles over the wheat of Grassy Plains, crashes there when the cow comes, and can be ridden into space.
const FIELD = { x: 27, z: -194.5, y: 5.8, half: 30, long: 60 };   // the middle of its south edge. The ground of it is part of stage 1
const crops = [];   // all of the wheat, which is only drawn from nearby

// Crop circles: where the wheat is pressed flat, and which way it lies there, or null where it still stands.
// x goes to the east and y to the north, from the middle of the south edge.
const CROP = 33;   // how far north the middle of the big circle is
function pressed(x, y) {
  const swirl = (cx, cy, way = 1) => Math.atan2(y - cy, x - cx) + way * Math.PI / 2, near = (cx, cy, r) => Math.hypot(x - cx, y - cy) < r;
  const dy = y - CROP, r = Math.hypot(x, dy);
  if (r < 8 || (r > 11 && r < 13.2)) return swirl(0, CROP, r < 8 ? 1 : -1);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, far = i % 2 ? 18.6 : 20.5, cx = Math.cos(a) * far, cy = CROP + Math.sin(a) * far, along = x * Math.cos(a) + dy * Math.sin(a);
    if (i === 6) continue;   // that one would be on the way in
    if (near(cx, cy, i % 2 ? 3.3 : 1.7)) return swirl(cx, cy);
    if (along > 13 && along < far && Math.abs(x * Math.sin(a) - dy * Math.cos(a)) < 0.5) return a;
  }
  // The way in, from the south
  if (Math.abs(x - 8) < 1.2 && y < 24) return Math.PI / 2;
  // The face of a cow
  const fx = x + 20.5, fy = y - 10.5, egg = (cx, cy, a, b) => ((fx - cx) / a) ** 2 + ((fy - cy) / b) ** 2;
  if (egg(0, 0, 5.2, 5.2) < 1) {
    const muzzle = egg(0, -2.2, 3.1, 1.9);
    if (egg(1.9, 1.5, 0.8, 0.9) < 1 || egg(-1.9, 1.5, 0.8, 0.9) < 1 || (muzzle < 1 && muzzle > 0.58) || egg(1, -2.2, 0.4, 0.5) < 1 || egg(-1, -2.2, 0.4, 0.5) < 1) return null;
    return swirl(-20.5, 10.5);
  }
  for (const s of [-1, 1]) if (egg(s * 6.6, 2.4, 1.9, 1) < 1 || egg(s * 2.5, 6, 0.75, 1.3) < 1) return swirl(-20.5 + s * 6.6, 12.9);
  // Smaller and smaller ones in the other corner
  for (const [cx, cy, size] of [[15, 6.5, 2.7], [20.3, 6.4, 2], [24.3, 8.4, 1.5], [26.6, 11.5, 1.1], [27.4, 14.5, 0.8]]) if (near(cx, cy, size)) return swirl(cx, cy);
  return null;
}
{
  const at = (x, y) => [FIELD.x + x, FIELD.y, FIELD.z - y], standing = [], flat = [], turns = [];
  for (let i = 0; i < 8200; i++) {
    const x = pick(-29.7, 29.7), y = pick(0.3, 59.7);
    if (pressed(x, y) === null) standing.push(at(x, y));
  }
  for (let i = 0; i < 26000 && flat.length < 4200; i++) {
    const x = pick(-29.7, 29.7), y = pick(0.3, 59.7), way = pressed(x, y);
    if (way !== null) { flat.push(at(x, y)); turns.push(way); }
  }
  // Three stalks that lean apart. They sway, and bend away from the cow like the grass does.
  const stem = 0xd3a840, ear = 0xf2cf66, stalk = (lean, turn, high) => [
    [new THREE.ConeGeometry(0.045, high, 3, 1, true).translate(0, high / 2, 0).rotateX(lean).rotateY(turn), stem],
    [new THREE.ConeGeometry(0.1, 0.52, 4, 1, true).translate(0, high + 0.08, 0).rotateX(lean * 1.25).rotateY(turn), ear]];
  const wheat = merge([...stalk(0.05, 0, 1.4), ...stalk(0.22, 2.1, 1.2), ...stalk(0.26, 4.3, 1.28)]);
  for (let i = 0; i < wheat.attributes.normal.count; i++) wheat.attributes.normal.setXYZ(i, 0, 1, 0);   // lit like the ground
  const straw = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  straw.onBeforeCompile = s => {
    Object.assign(s.uniforms, { clock, cowSpot });
    s.vertexShader = 'uniform float clock; uniform vec3 cowSpot;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
      float up = position.y * position.y * 0.45;
      float wind = sin(clock * 1.3 + mvPosition.x * 0.22 + mvPosition.z * 0.13) * 0.24 + sin(clock * 2.9 + mvPosition.x * 0.9) * 0.05;
      mvPosition.xz += vec2(1.0, 0.4) * wind * up;
      vec3 away = mvPosition.xyz - cowSpot;
      float press = (1.0 - smoothstep(0.4, 1.7, length(away.xz))) * step(abs(away.y), 1.8) * up;
      mvPosition.xz += normalize(away.xz + 0.001) * press * 0.8;
      mvPosition.y -= press * 0.75;
      mvPosition = modelViewMatrix * mvPosition;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  crops[0] = instanced(wheat, straw, standing, (o, color) => {
    o.scale.setScalar(pick(0.85, 1.12));
    color.setHSL(pick(0.105, 0.125), 0.3, pick(0.82, 0.98));
  });
  const lying = merge([
    [new THREE.ConeGeometry(0.05, 1.5, 3, 1, true).rotateZ(-Math.PI / 2).translate(0, 0.06, 0), stem],
    [new THREE.ConeGeometry(0.1, 0.5, 4, 1, true).rotateZ(-Math.PI / 2).translate(0.95, 0.07, 0), ear]]);
  crops[1] = instanced(lying, straw.clone(), flat, (o, color, i) => {   // a clone has no wind in it
    o.rotation.set(0, turns[i] + pick(-0.16, 0.16), pick(0, 0.09));
    color.setHSL(0.11, 0.3, pick(0.72, 0.95));
  });
  for (const m of crops) m.receiveShadow = true;
}

// ----- The cowbells -----
const goldBells = [];
{
  const a = peaks, b = a.turnRight(173.3), c = b.turnRight(246.5), d = c.turnRight(172.7);
  for (const [lane, x, y, depth] of [[a, -9, 6, 115], [b, 8, 16, 122], [c, -5, 24.6, 133], [d, 3.6, 31.4, 88.5], [peaksTop, 5.2, 0, 12.6]]) {
    const [wx, wz] = lane.spot(x, depth), wy = lane.level + y + 1.5, mesh = addMesh(bellShape, FACETED, wx, wy, wz, scene), glow = new THREE.Sprite(canGlow);
    glow.scale.setScalar(4.4);
    mesh.add(glow);
    mesh.scale.setScalar(1.6);
    beam(0.35, 9, 0xffd95a, 0.4, 0, 0.6, 0, mesh);
    goldBells.push({ x: wx, y: wy, z: wz, mesh });
  }
}
const lastStage = () => stages[stages.length - 1];
const allOthers = () => stages.every(s => s === lastStage() || isBeaten(s));
const bellIsThere = i => allOthers() && !saved.cowbells.includes(i);
function takeGoldBells() {
  goldBells.forEach((b, i) => {
    if (!bellIsThere(i) || Math.hypot(pos.x - b.x, pos.z - b.z) > 1.7 || Math.abs(pos.y + 0.8 - b.y) > 2) return;
    saved.cowbells.push(i);
    save();
    burst(b.x, b.y, b.z, 26, 0xf2c230, 1.8);
    sfx.bell();
    if (saved.cowbells.length === goldBells.length) sfx.ready();
  });
}

// ----- The alien ship -----
// Where it is and what it does: 'away', 'come' (over the square and off to the wheat), 'circle' (over the wheat), 'crash', 'down' (in the wheat),
// 'ride' (the cow is in it) or 'moon' (next to the start of stage 6, for as long as the cow is there). `t` is for how long already.
const ufo = { mode: 'away', t: 0, on: false, g: new THREE.Group(), solids: [], x: 0, y: 0, z: 0, side: new THREE.Vector3(), push: new THREE.Vector3(), hit: 9, puffs: [], next: 0 };
const UFO_DOWN = [FIELD.x, FIELD.y, FIELD.z - CROP], UFO_ROUND = 16, UFO_HIGH = 34, UFO_COMES = 6.5, UFO_FALLS = 2.3, RIDE_TIME = 9.6;
const SLIME = 0x7dff8a, UFO_LIGHT = new THREE.MeshBasicMaterial({ color: SLIME });
const UFO_METAL = painted(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xc9b8ff, shininess: 80 }), `
  float around = atan(vSpot.x, vSpot.z) * 3.8197, seam = min(fract(around), 1.0 - fract(around));
  diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.012, 0.03, seam * length(vSpot.xz) * 0.12));`);
const UFO_GLASS = new THREE.MeshPhongMaterial({ color: 0xb6ffd0, specular: 0xffffff, shininess: 120, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
{
  const { g } = ufo;
  g.rotation.order = 'YXZ';
  g.visible = false;
  scene.add(g);
  addMesh(noDrop(merge([
    [lathed([[0, -0.75], [1.7, -0.75], [3.1, -0.25], [5.4, 0.62], [5.55, 0.8], [5.35, 0.98], [3.3, 1.55], [2.45, 1.7], [2.4, 1.3], [0, 1.3]], 48), 0x9aa3c9],
    [new THREE.TorusGeometry(2.45, 0.14, 8, 40).rotateX(Math.PI / 2).translate(0, 1.7, 0), 0x6a5fb0],
    [new THREE.TorusGeometry(5.5, 0.12, 8, 56).rotateX(Math.PI / 2).translate(0, 0.8, 0), 0x6a5fb0],
    ...spread(3, a => [pole([Math.sin(a) * 2.2, -0.5, Math.cos(a) * 2.2], [Math.sin(a) * 3.3, -1.5, Math.cos(a) * 3.3], 0.13), 0x6a5fb0]),
    ...spread(3, a => [cylinder(0.5, 0.14, -1.6).translate(Math.sin(a) * 3.3, 0, Math.cos(a) * 3.3), 0x6a5fb0]),
  ])), UFO_METAL, 0, 0, 0, g);
  ufo.lamps = spread(12, a => addMesh(new THREE.SphereGeometry(0.24, 12, 8), UFO_LIGHT.clone(), Math.sin(a) * 4.35, 1.28, Math.cos(a) * 4.35, g));
  // The dome swings open on a hinge at the back
  ufo.dome = new THREE.Group();
  ufo.dome.position.set(0, 1.7, -2.4);
  g.add(ufo.dome);
  addMesh(new THREE.SphereGeometry(2.4, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), UFO_GLASS, 0, 0, 2.4, ufo.dome).castShadow = false;
  ufo.glow = beam(1.7, 5, SLIME, 0.5, 0, 1.4, 0, g);        // out of the cockpit, while it waits
  ufo.ray = beam(1.6, 5.5, SLIME, 0.55, 0, 0, 0, g);         // down out of its belly, to put the cow down
  ufo.ray.rotation.x = Math.PI;
  ufo.ray.position.y = -3.4;
  ufo.ray.visible = false;
  for (const [w, d, top, h] of [[10, 4.4, 0.95, 2.4], [4.4, 10, 0.95, 2.4], [7.6, 7.6, 0.95, 2.4], [5.6, 5.6, 1.55, 3]]) {
    const p = platform(0, -60, 0, w, d, { h, hidden: true, dust: 0x9aa3c9 });
    Object.assign(p, { up: top, gone: true });
    ufo.solids.push(p);
  }
  for (let i = 0; i < 18; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0x5b5766, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(sprite);
    ufo.puffs.push({ sprite, t: 9 });
  }
  // Its pilot sits next to it in the wheat, and sees stars
  const alien = ufo.alien = new THREE.Group(), green = 0x79d86a, dark = 0x55b04b;
  alien.position.set(UFO_DOWN[0] + 7.6, FIELD.y, UFO_DOWN[2] + 3.2);
  alien.rotation.y = 0.5;
  alien.visible = false;
  scene.add(alien);
  addMesh(merge([
    [blob(0.42, 0, 0.42, 0, 2, 1.15), dark],
    ...[-1, 1].flatMap(s => [[pole([s * 0.2, 0.18, 0.25], [s * 0.42, 0.13, 1], 0.12), dark], [blob(0.17, s * 0.43, 0.17, 1.05, 1), green],
      [pole([s * 0.35, 0.65, 0], [s * 0.72, 0.12, 0.12], 0.09), dark], [blob(0.12, s * 0.74, 0.12, 0.14, 1), green]]),
  ]), SMOOTH, 0, 0, 0, alien);
  const face = ufo.face = new THREE.Group();
  face.position.y = 0.85;
  alien.add(face);
  addMesh(merge([
    [blob(0.62, 0, 0.5, 0, 3, 0.92), green],
    ...[-1, 1].flatMap(s => [[blob(0.2, s * 0.25, 0.55, 0.45, 2, 1.35), 0x16202b], [blob(0.06, s * 0.21, 0.66, 0.62, 1), 0xffffff],
      [pole([s * 0.2, 0.95, 0], [s * 0.42, 1.45, -0.05], 0.035), dark], [blob(0.11, s * 0.43, 1.5, -0.05, 1), 0xffd95a]]),
    [plain(0.24, 0.04, 0.04, 0, 0.2, 0.55), 0x2f6b34],
  ]), SMOOTH, 0, 0, 0, face);
  ufo.stars = new THREE.Group();
  ufo.stars.position.y = 1.35;
  face.add(ufo.stars);
  spread(4, a => addMesh(noDrop(blob(0.1, 0, 0, 0, 0)), new THREE.MeshBasicMaterial({ color: 0xffe36b }), Math.sin(a) * 0.72, 0, Math.cos(a) * 0.72, ufo.stars));
}
function setUfo(mode) {
  ufo.mode = mode;
  ufo.t = 0;
  ufo.on = mode === 'ride';
  const [x, y, z] = mode === 'moon' ? ufo.park : UFO_DOWN, there = mode === 'down' || mode === 'moon';
  for (const p of ufo.solids) {
    p.gone = !there;
    shift(p, 'x', x);
    shift(p, 'y', y + 0.5 + p.up);
    shift(p, 'z', z);
    p.delta.set(0, 0, 0);
  }
  if (there) placeUfo(x, y + 0.5, z, mode === 'down' ? 0.09 : 0, mode === 'down' ? 0.12 : 0);
}
function placeUfo(x, y, z, tipX = 0, tipZ = 0) {
  Object.assign(ufo, { x, y, z });
  ufo.g.position.set(x, y, z);
  ufo.g.rotation.x = tipX;
  ufo.g.rotation.z = tipZ;
}
// The bell on the cake has rung, with all the cowbells found
function callUfo() {
  if (ufo.mode !== 'away') return;
  saved.called = true;
  save();
  setUfo('come');
  sfx.saucer();
  yawGoal = 0;   // look where it goes
}
const roundTheField = (turn, r, y) => [FIELD.x + Math.cos(turn) * r, y, UFO_DOWN[2] + Math.sin(turn) * r];
function moveUfo(dt) {
  ufo.t += dt;
  ufo.hit += dt;
  const { t, mode } = ufo, shaky = Math.sin(worldTime * 9) * 0.12;
  if (mode === 'come') {
    // Right over the cake, and on to where its circles begin
    const k = Math.min(1, t / UFO_COMES), a = (1 - k) ** 2, b = 2 * k * (1 - k), c = k * k, [x, y, z] = roundTheField(0, UFO_ROUND, UFO_HIGH);
    placeUfo(-70 * a + x * c, 62 * a + 22 * b + y * c + shaky * 3, 120 * a + 10 * b + z * c, -0.25 + shaky, shaky * 1.6);
    if (k === 1) setUfo('circle');
  } else if (mode === 'circle') {
    const [x, y, z] = roundTheField(t * 0.8, UFO_ROUND, UFO_HIGH + Math.sin(t * 1.7) * 2);
    placeUfo(x, y + shaky * 2, z, Math.sin(t * 2.3) * 0.2, shaky * 1.5);
    const inField = Math.abs(pos.x - FIELD.x) < FIELD.half + 1 && pos.z < FIELD.z + 1 && pos.z > FIELD.z - FIELD.long - 1 && pos.y > FIELD.y - 1;
    if (inField && !flying && state === 'play') {
      ufo.from = t * 0.8;
      setUfo('crash');
      sfx.falling();
    }
  } else if (mode === 'crash') {
    const k = Math.min(1, t / UFO_FALLS), [x, y, z] = roundTheField(ufo.from + t * 2.1, UFO_ROUND * (1 - k) ** 0.8, FIELD.y + 0.5 + (UFO_HIGH - FIELD.y) * (1 - k ** 2.2));
    placeUfo(x, y, z, Math.sin(t * 6) * 0.35, Math.cos(t * 7) * 0.35);
    if (k === 1) crashUfo();
  }
  if (mode === 'down' && stage === lastStage()) setUfo('moon');
  if (mode === 'moon' && stage !== lastStage()) setUfo('down');
}
function crashUfo() {
  const [x, y, z] = UFO_DOWN;
  setUfo('down');
  saved.crashed = true;
  save();
  ufo.hit = 0;
  for (let i = 0; i < 70; i++) toss([0xf2cf66, 0xd3a840, 0x9c6840][i % 3], x + pick(-6, 6), y + 0.3, z + pick(-6, 6), 16, pick(5, 14), 1.5, pick(1.5, 3));
  sfx.boom();
  sfx.quake2();
  // Whoever is close by gets blown away, and doesn't end up below it
  const dx = pos.x - x, dz = pos.z - z, far = Math.hypot(dx, dz);
  if (stage !== plains || flying || state !== 'play' || far > 14 || pos.y > y + 9) return;
  const way = far > 0.1 ? Math.atan2(dx, dz) : 0;
  if (far < 6.6) { pos.x = x + Math.sin(way) * 6.6; pos.z = z + Math.cos(way) * 6.6; }
  knock(way);
}
const ufoQuake = () => ufo.hit < 1.4 ? 1 - ufo.hit / 1.4 : ufo.mode === 'come' ? 0.35 * Math.sin(Math.min(1, ufo.t / UFO_COMES) * Math.PI) : ufo.on && ufo.t < 2.6 ? 0.25 : 0;

// Into the cockpit
function boardUfo() {
  if (ufo.mode !== 'down' || Math.hypot(pos.x - ufo.x, pos.z - ufo.z) > 1.9 || pos.y < ufo.y + 1.2 || pos.y > ufo.y + 5) return false;
  setUfo('ride');
  ufo.side.set(0, 0, 0);
  ufo.push.set(0, 0, 0);
  ground = wind = null;
  gusting = low = false;
  height = H;
  rollTime = -1;
  coyote = jumpBuffer = rollBuffer = milkTime = 0;
  jumpKind = 'normal';
  spin = kickTurn = 1;
  yawGoal = 0;
  sfx.load();
  sfx.saucer();
  return true;
}
// It hops, sags, and then goes up into space. It can be steered a little on the way. Up there it comes to the start of stage 6 and puts the cow down.
function rideUfo(dt) {
  const { t, side, push } = ufo, [x, y, z] = UFO_DOWN, [sx, sz] = lastStage().spot(0, 7), top = lastStage().level + 8;
  const climb = smoothly((t - 1.9) / 6.4), over = smoothly((t - 6.6) / 2.4), hop = 3.4 * smoothly(t / 0.8) - 2.2 * smoothly((t - 1) / 0.5);
  const [mx, mz] = steering(), free = climb > 0.02 && climb < 0.75 ? 1 : 0, ease = 1 - Math.exp(-3 * dt);
  push.x += (mx * 15 * free - push.x) * ease;
  push.z += (mz * 15 * free - push.z) * ease;
  side.addScaledVector(push, dt).clampLength(0, 20);
  if (!free) side.multiplyScalar(Math.exp(-3 * dt));
  const from = y + 0.5 + hop, shaky = Math.sin(worldTime * 11) * 0.06 * (1 - over);
  placeUfo(x + (sx - x) * over + side.x, from + (top - from) * climb, z + (sz - z) * over + side.z, push.z * 0.025 + shaky, -push.x * 0.025 + shaky);
  pos.set(ufo.x, ufo.y + 1.3, ufo.z);
  vel.set(0, 0, 0);
  if (Math.abs(mx) + Math.abs(mz) > 0) {
    const diff = Math.atan2(mx, mz) - facing;
    facing += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-8 * dt));
  }
  if (!dragging) pitch += ((t < 6 ? 0.42 + 0.68 * smoothly((t - 1.6) / 1.5) : 0.42) - pitch) * (1 - Math.exp(-2.2 * dt));   // down at the circles, then ahead
  jumpBuffer = rollBuffer = 0;
  if (t > 6 && yawGoal === null) yawGoal = lastStage().yaw;
  if (t < RIDE_TIME) return;
  const { y: high } = pos;
  ufo.on = false;
  enter(lastStage());
  respawn();
  pos.y = high - 3.4;
  lastFloor = spawn.y;
  setUfo('moon');
  sfx.bell();
}
// Whatever ends a ride early leaves the ship in the wheat
function leaveUfo() {
  if (ufo.on) setUfo('down');
}

function animateUfo(dt) {
  const { mode, g, t } = ufo, broken = ['come', 'circle', 'crash', 'down'].includes(mode) || (mode === 'ride' && t < 2);
  goldBells.forEach((b, i) => {
    b.mesh.visible = bellIsThere(i);
    b.mesh.rotation.y = worldTime * 1.4 + i;
    b.mesh.position.y = b.y + Math.sin(worldTime * 2.4 + i) * 0.15;
  });
  const close = camera.position.y < 260 && Math.hypot(camera.position.x - FIELD.x, camera.position.z - FIELD.z) < 340;
  for (const m of crops) m.visible = close;
  g.visible = mode !== 'away';
  ufo.alien.visible = saved.crashed === true;
  if (!g.visible) return;
  g.rotation.y = mode === 'down' ? 0.7 : mode === 'moon' ? 0 : g.rotation.y + dt * (mode === 'ride' ? 0.5 + 2 * smoothly((t - 1.5) / 2) : 2.4);
  ufo.lamps.forEach((m, i) => {
    const lit = mode === 'down' ? Math.random() < 0.2 && i % 3 === 0 : (worldTime * 9 - i) % 12 % 6 < 3;
    m.material.color.set(lit ? [SLIME, 0xff7ad9, 0xffe36b][i % 3] : 0x3c3a5c);
  });
  const open = mode === 'down' ? 1 : 0;
  ufo.dome.rotation.x += (-1.9 * open - ufo.dome.rotation.x) * (1 - Math.exp(-6 * dt));
  ufo.glow.visible = mode === 'down';
  ufo.glow.material.opacity = 0.4 + 0.15 * Math.sin(worldTime * 4);
  ufo.ray.visible = (mode === 'moon' && t < 0.01) || (mode === 'ride' && t > RIDE_TIME - 1.4);
  ufo.face.rotation.set(0.12 * Math.sin(worldTime * 1.7), 0, 0.2 * Math.sin(worldTime * 1.1));
  ufo.stars.rotation.y = worldTime * 2.6;
  // Smoke, one puff after another
  ufo.next -= dt;
  if (broken && ufo.next <= 0) {
    ufo.next = mode === 'down' ? 0.28 : 0.09;
    const p = ufo.puffs.shift();
    p.t = 0;
    p.sprite.position.set(ufo.x + pick(-1, 1) + (mode === 'down' ? 3.6 : 0), ufo.y + 1.2, ufo.z + pick(-1, 1));
    ufo.puffs.push(p);
  }
  for (const p of ufo.puffs) {
    p.t += dt;
    const k = Math.min(1, p.t / (mode === 'down' ? 4 : 1.6));
    p.sprite.visible = k < 1;
    p.sprite.position.y += dt * 3;
    p.sprite.position.x += dt * 0.8;
    p.sprite.scale.setScalar(2 + k * 6);
    p.sprite.material.opacity = 0.6 * (1 - k);
  }
}

