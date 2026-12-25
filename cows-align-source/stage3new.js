// ---------- Stage 4: Mount Moocano ----------
// It teaches the milk boost: up ledges too high for a jump, over long gaps, and to put out fire.

// Milk puts out the fire below the cow and right around it, for a little while
const MILK_REACH = 6, FIRE_OUT = 5;
function douse() {
  let hissed = false;
  for (const j of jets) {
    if (Math.hypot(pos.x - j.x, pos.z - j.z) > MILK_REACH || pos.y < j.y - 1 || pos.y > j.y + j.high + 5) continue;
    if (j.power > 0) {
      burst(j.x, j.y + 0.8, j.z, 4, WHITE, 1.5);
      hissed = true;
    }
    j.power = 0;
    j.out = worldTime + FIRE_OUT;
  }
  if (hissed) sfx.steam();
}
// Fires that never stop on their own, too high to jump over. `spots` are [x, depth].
// The rings around them are 0.95 out from the middle, and have to stay on the ground. `reach` is how close is too hot.
const END_REACH = 1.6;
function bonfires(lane, top, spots, high = 4.5) {
  for (const [x, depth, reach] of spots) {
    const [wx, wz] = lane.spot(x, depth), y = lane.level + top;
    addMesh(new THREE.CylinderGeometry(0.7, 0.8, 0.14, 14), mat(0x2b2430), wx, y + 0.03, wz, scene);
    fireJet(wx, y, wz, lane.yaw, 0, { high, always: true, reach });
  }
}
// A curtain of fire that shoots out of the lava, all to one clock
function curtain(lane, bottom, depth, high, late) {
  for (let i = -3; i <= 3; i++) {
    const [wx, wz] = lane.spot(i * 1.3, depth);
    fireJet(wx, lane.level + bottom, wz, lane.yaw, late, { high });
  }
}

// Hot rocks out of the volcano. A spot that grows on the ground shows where one comes down. They squash the cow flat.
const bombs = [], BOMB_EVERY = 3.8, BOMB_FALL = 1.1, BOMB_WARN = 1.2, BOMB_R = 1.3, BOMB_HIGH = 34;
const bombShape = merge([
  [blob(BOMB_R, 0, 0, 0, 1), 0x4a3d42],
  [blob(0.6, 0.75, 0.35, 0.4, 1), 0x5a4a4e], [blob(0.55, -0.7, -0.3, 0.55, 1), 0x3d3237],
  [blob(0.45, 0.3, -0.85, -0.6, 1), 0xff7a24], [blob(0.4, -0.6, 0.65, -0.65, 1), 0xff9a3c], [blob(0.38, 0.35, 0.6, 0.95, 1), 0xff7a24],
]);
function bomb(lane, x, top, depth, late) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top;
  const mark = addMesh(new THREE.CircleGeometry(BOMB_R + 0.25, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xff4a1c, transparent: true, opacity: 0, depthWrite: false }), wx, y + 0.06, wz, scene);
  mark.castShadow = mark.receiveShadow = false;
  const mesh = addMesh(bombShape, FACETED, wx, y, wz, scene), glow = new THREE.Sprite(pepperGlow);
  glow.scale.setScalar(6);
  mesh.add(glow);
  mesh.visible = false;
  bombs.push({ x: wx, y, z: wz, late, mark, mesh, t: 0 });
}
function moveBomb(b) {
  const t = (worldTime / BOMB_EVERY + b.late) % 1 * BOMB_EVERY, left = BOMB_EVERY - t, away = Math.hypot(pos.x - b.x, pos.z - b.z);
  if (t < b.t && away < 40) {   // it has just landed
    burst(b.x, b.y + 0.4, b.z, 14, 0xff9a3c, 2.4);
    if (away < 14) sfx.thud();
  }
  b.t = t;
  const warned = 1 - Math.max(0, left - 0.1) / (BOMB_FALL + BOMB_WARN);   // from 0 to 1 until it lands
  b.mark.material.opacity = warned > 0 ? 0.25 + 0.4 * warned : 0;
  b.mark.scale.setScalar(Math.max(0.05, Math.min(1, warned)));
  b.mesh.visible = left < BOMB_FALL;
  if (!b.mesh.visible) return;
  const mid = b.y + BOMB_R * 0.6 + BOMB_HIGH * left / BOMB_FALL;
  b.mesh.position.y = mid;
  b.mesh.rotation.set(worldTime * 5, worldTime * 3, 0);
  if (state === 'play' && !flying && flatTime <= 0 && safeTime <= 0 && hotTime <= 0 && away < BOMB_R + 0.3 && pos.y < mid + BOMB_R && pos.y + height > mid - BOMB_R) flatten();
}

// A big cow of stone that jumps on the spot. Every time it lands, a ring of fire goes out over the ground, to jump over.
// It gets `STOMP_FAR` from the middle, which has to be less than the way to the edge.
const stompers = [], STOMP_EVERY = 1.5, STOMP_SPEED = 12, STOMP_FROM = 3.3, STOMP_FAR = 10.9, STONE_COW = 2.2, HOP = 2.4, HOP_UP = 0.4, HOP_DOWN = 0.32;
const stoneCow = (() => {
  const parts = [], add = (w, h, d, color, x, y, z) => parts.push([new THREE.BoxGeometry(w, h, d).translate(x, y, z), color]), rock = 0x75646a, dark = 0x3d3237, hot = 0xff7a24;
  add(0.9, 0.8, 1.5, rock, 0, 0.95, 0);
  add(0.42, 0.52, 0.55, hot, 0.25, 1.1, 0.3);
  add(0.42, 0.5, 0.6, hot, -0.25, 1, -0.35);
  add(0.4, 0.42, 0.52, hot, 0.1, 1.15, -0.5);
  for (const [x, z] of [[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.55], [0.3, -0.55]]) {
    add(0.26, 0.5, 0.26, rock, x, 0.35, z);
    add(0.3, 0.15, 0.3, dark, x, 0.075, z);
  }
  add(0.6, 0.6, 0.55, rock, 0, 1.4, 0.9);
  add(0.52, 0.3, 0.25, dark, 0, 1.24, 1.25);
  for (const s of [-1, 1]) {
    add(0.12, 0.16, 0.04, 0xffd95a, s * 0.18, 1.5, 1.18);
    add(0.26, 0.14, 0.08, dark, s * 0.42, 1.54, 0.8);
    add(0.1, 0.26, 0.1, 0xb9a79c, s * 0.2, 1.82, 0.82);
  }
  return noDrop(merge(parts).translate(0, 0, 0.55).scale(STONE_COW, STONE_COW, STONE_COW));   // it tips around its back hooves
})();
const waveShape = noDrop(merge([1, 0.94].map(r => [new THREE.CylinderGeometry(r, r, 1, 72, 4, true).translate(0, 0.5, 0), WHITE])));
const WAVE = airy(`
  float lick = noise3(vec3(vWorld.x * 1.6, vWorld.y * 1.6 - clock * 7.0, vWorld.z * 1.6));
  diffuseColor.rgb = mix(${glsl(0xf2480c)}, ${glsl(0xffd95a)}, smoothstep(0.1, 0.8, lick + 0.35 - vSpot.y));
  diffuseColor.a = 0.95 * smoothstep(vSpot.y - 0.25, vSpot.y + 0.15, lick * 0.8 + 0.2);`);
function stomper(lane, x, top, depth) {
  const [wx, wz] = lane.spot(x, depth), [bx, bz] = lane.spot(x, depth + 0.55 * STONE_COW), [hx, hz] = lane.spot(x, depth - 0.55 * STONE_COW), y = lane.level + top, high = 0.8;
  lane.mound(x, top + high, depth, 4.6, 4.6, top, { look: pillars, turf: null, dust: 0xa39599 });
  // What there is to bump into reaches down into the ground, so that nothing can get below the cow while it is up
  const p = lane.land(x, top + high + 3, depth, 2.2, 4, { h: 3 + HOP, hidden: true, turf: null, dust: 0xa39599 });
  const mesh = addMesh(stoneCow, PUMICE, bx, y + high, bz, scene), wave = new THREE.Group();
  mesh.rotation.order = 'YXZ';
  mesh.rotation.y = lane.yaw;   // looks back at whoever comes along the path
  wave.position.set(wx, y + 0.03, wz);
  scene.add(wave);
  const fire = addMesh(waveShape, WAVE, 0, 0, 0, wave), glow = addMesh(new THREE.RingGeometry(0.88, 1.03, 72).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: 0.75, depthWrite: false }), 0, 0, 0, wave);
  for (const m of [fire, glow]) m.castShadow = m.receiveShadow = false;
  stompers.push({ p, x: wx, y, z: wz, hx, hz, hooves: y + high, mesh, wave, t: 0, r: 0 });
}
function moveStomper(s) {
  const t = worldTime % STOMP_EVERY, left = STOMP_EVERY - t, away = Math.hypot(pos.x - s.x, pos.z - s.z);
  if (t < s.t && away < 40) {   // its hooves have just come down
    burst(s.hx, s.hooves + 0.2, s.hz, 10, 0xff9a3c, 2.2);
    burst(s.mesh.position.x, s.hooves + 0.2, s.mesh.position.z, 10, 0xff9a3c, 2.2);
    if (away < 24) sfx.thud();
  }
  s.t = t;
  // Down on its knees, up in the air, and flat for a moment when it lands
  const part = left < HOP_DOWN ? left / HOP_DOWN : Math.max(0, HOP_DOWN + HOP_UP - left) / HOP_UP, up = 1 - (1 - part) ** 2;
  const crouch = up > 0 ? 0 : THREE.MathUtils.smoothstep(HOP_DOWN + HOP_UP + 0.25 - left, 0, 0.25);
  s.mesh.position.y = s.hooves + HOP * up;
  s.mesh.rotation.x = -0.2 * up;
  s.mesh.scale.y = 1 - 0.2 * crouch - 0.28 * Math.exp(-11 * t);
  shift(s.p, 'y', s.p.base.y + HOP * up);
  const r = STOMP_FROM + STOMP_SPEED * t;
  s.r = r < STOMP_FAR ? r : 0;
  s.wave.visible = s.r > 0;
  if (s.r) s.wave.scale.set(r, 1.1 * Math.min(1, (STOMP_FAR - r) * 1.2), r);
}
function touchStomps() {
  if (safeTime > 0 || hotTime > 0) return;
  for (const s of stompers) {
    const dx = pos.x - s.x, dz = pos.z - s.z;
    if (!s.r || Math.abs(Math.hypot(dx, dz) - s.r) > 0.45 || pos.y > s.y + 0.8 || pos.y < s.y - 1) continue;
    knock(Math.atan2(dx, dz));
    burst(pos.x, pos.y + 0.5, pos.z, 14, 0xff9a3c, 1.6);
    sfx.burn();
    return;
  }
}

const volcano = addStage({ place: 'Mount Moocano', x: 84, z: 22.5, yaw: -Math.PI / 2, style: ASHY, color: 0xffa25e,
  flakes: { color: 0xff7a24, way: -1 }, route: 'spiral', was: 3, dev: 120, prize: 'Well Done' });
const smoke = [];
let crater;
{
  const a = volcano, b = a.turnRight(230), c = b.turnRight(233), d = c.turnRight(191);   // the first lap
  const e = d.turnRight(175), f = e.turnRight(132), g = f.turnRight(100), h = g.turnRight(75), gate = h.turnRight(50);   // the second, and up to the crater
  const BASALTIC = { look: pillars, turf: null, dust: 0xa39599 };
  const say = (lane, x, top, depth, ...lines) => {
    const [sx, sz] = lane.spot(x, depth);
    makeSign(sx, lane.level + top + 1.95, sz, 4.4, 1.3, lines, lane.yaw, 1.3);
  };
  const row = (half, count, depth) => Array.from({ length: count }, (_, i) => [half * (2 * i / (count - 1) - 1), depth, i % (count - 1) ? undefined : END_REACH]);

  // First leg: a cliff that takes a milk boost, with solid ground below it to try as often as it takes
  solid(a, 0, 0, 12, 30, 24);
  say(a, -5, 0, 17, 'In a dive, Space:', 'milk boost');
  solid(a, 0, 3.1, 37, 26, 26);
  a.mound(8, 6.3, 42, 4, 4, 3.1, BASALTIC);
  // A row of fire that only milk puts out
  say(a, -7, 3.1, 46, 'Milk puts', 'out fire');
  solid(a, 0, 3.1, 60, 8, 20);
  bonfires(a, 3.1, row(3, 6, 59.5));
  solid(a, 0, 3.1, 78, 20, 16, { checkpoint: [2.5, 5.5] });
  // One milk boost after another, up pillars in a lava lake
  river(a, 1.5, 86, 117, 24);
  pillar(a, -2, 3.7, 92, 4);
  pillar(a, 1.5, 6.8, 101, 4);
  pillar(a, -1.5, 9.9, 110, 4);
  solid(a, 0, 13, 128, 22, 22, { checkpoint: [2.5, 8] });
  // Stones that sink, and a cliff that takes steam and a milk boost
  river(a, 11.6, 139, 174, 24);
  [-2.5, 2.5, -2.5, 2].forEach((x, i) => sinking(a, x, 13 + i * 0.2, 145 + i * 7.5, 3.4));
  solid(a, 0, 13.6, 181.5, 18, 15, { checkpoint: [2.5, 5] });
  steamVent(a, 0, 13.6, 185);
  solid(a, 0, 20.4, 203.75, 9, 29.5);
  [197, 204, 211].forEach((depth, i) => fireRow(a, 20.4, depth, [-3.3, -1.1, 1.1, 3.3], i * 0.35 % 1));
  solid(a, 0, 20.4, 230, 24, 23, { checkpoint: [2.5, 8.5], turn: b.yaw });

  // Second leg: rings of tall fire that goes all the way around, so run around with it
  const spins = b.ahead(12, 20.4);
  river(spins, -2, 0, 44, 26);
  solid(spins, 0, 1.9, 8.25, 9.5, 9.5);
  fireRing(spins, 0, 1.9, 8.25, 1, 1.7);
  solid(spins, 3, 4.1, 21.75, 9.5, 9.5);
  fireRing(spins, 3, 4.1, 21.75, 2, -1.3);
  solid(spins, -3, 6.3, 35.25, 9.5, 9.5);
  fireRing(spins, -3, 6.3, 35.25, 2, 1.6);
  solid(b, 0, 28.8, 64, 22, 16, { checkpoint: [2.5, 6] });
  // A gap for everything the cow has: a kick, a dive and a milk boost
  river(b, 27, 72, 87.5, 24);
  solid(b, 0, 28.8, 95, 14, 15);
  // Rock that crumbles, and a pillar with steam to the highest one
  river(b, 27, 102.5, 144, 24);
  pillar(b, -3, 30, 108, 3);
  crumbly(b, 2.5, 31.4, 114.5, 3);
  crumbly(b, -2.5, 32.8, 121, 3);
  pillar(b, 1.5, 34, 128, 4);
  steamVent(b, 1.5, 34, 128);
  pillar(b, -1, 40.6, 136, 4);
  // A cow of stone that stomps rings of fire over the ground. The rocks at the sides close the way around them.
  solid(b, 0, 36, 159, 24, 30, { checkpoint: [2.5, 12.5] });
  stomper(b, 0, 36, 159);
  for (const s of [-1, 1]) b.mound(s * 10.8, 41, 159, 2.4, 3.2, 36, BASALTIC);
  // Pillars that are on fire. A milk boost above one puts it out, and drops the cow right onto it.
  river(b, 34.5, 174, 221.5, 24);
  [[0, 36, 184.7], [1.5, 36.4, 197.7], [-1.5, 36.8, 210.8]].forEach(([x, top, depth]) => {
    pillar(b, x, top, depth, 4.6);
    bonfires(b, top, [-1.25, 0, 1.25].flatMap(ahead => [-1.25, 0, 1.25].map(side => [x + side, depth + ahead, END_REACH])), 3.6);
  });
  solid(b, 0, 37, 233, 24, 23, { checkpoint: [2.5, 8.5], turn: c.yaw });

  // Third leg: small steps over the lava, with nothing that moves. The jumps are the tightest of the whole stage.
  const obby = c.ahead(0, 37);
  river(obby, -1.6, 12, 105, 26);
  // Posts, a thin beam with a rock on it, and a kick off its end
  pillar(obby, 0, 0.6, 17.3, 1.6);
  pillar(obby, 4.2, 1.8, 23.3, 1.6);
  pillar(obby, -0.8, 3.4, 28.6, 1.6);
  solid(obby, -0.8, 3.4, 38.3, 0.8, 9.8);
  obby.land(-0.8, 4.9, 38.2, 0.8, 0.8, { h: 1.5, ...BASALTIC });
  pillar(obby, 5.2, 3.6, 35.5, 1.5);   // only for the can
  solid(obby, 0, 2.4, 56, 8, 7, { checkpoint: [2.5, 2] });
  // A milk boost up, a long way across, edges to land on, and a kick all the way down
  pillar(obby, 0, 5.4, 64.7, 2.4);
  pillar(obby, -4.5, 6.2, 71.3, 1.5);
  pillar(obby, 3.6, 5.6, 75.9, 2);
  solid(obby, 0, 5.6, 81.7, 6, 0.8);
  pillar(obby, 6, 6.6, 84.5, 1.5);   // only for the can
  solid(obby, 0, 6.4, 88.9, 1.2, 4);
  solid(c, 0, 37, 113, 22, 16, { checkpoint: [2.5, 5.5] });
  // A bridge of old boards that falls behind the cow, with a fire in the middle
  river(c, 35.4, 121, 157, 24);
  for (const depth of [123.2, 127.2, 131.2, 135.2, 142.8, 146.8, 150.8, 154.8]) plank(c, 0, 37, depth, 4.6, 3.6);
  solid(c, 0, 37, 139, 5, 2.8, BASALTIC);
  bonfires(c, 37, row(1.5, 4, 139));
  solid(c, 0, 37, 165, 18, 16);
  river(c, 35.4, 173, 179.5, 24);
  solid(c, 0, 40.1, 191, 24, 23, { checkpoint: [2.5, 8.5], turn: d.yaw });

  // Fourth leg: a field that the volcano throws rocks at
  solid(d, 0, 40.1, 38, 18, 52);
  d.mound(-4.5, 41.9, 29, 7, 2, 40.1, BASALTIC);
  d.mound(4.5, 41.9, 46, 7, 2, 40.1, BASALTIC);
  [-6, 3, -1, 6, -4, 1, -7, 4, 0, -5, 5, -2, 2].forEach((x, i) => {
    const depth = 18 + i * 3.4;
    if (Math.abs(depth - 29) < 2.4 || Math.abs(depth - 46) < 2.4) return;
    bomb(d, x, 40.1, depth, i * 0.37 % 1);
    bomb(d, x > 0 ? x - 8 : x + 8, 40.1, depth + 1, (i * 0.37 + 0.5) % 1);
  });
  // Big stones that sink: the longer the cow waits on one, the higher the way up gets
  river(d, 38.4, 64, 96, 24);
  const slab = (top, depth) => d.land(0, top, depth, 5, 5, { h: 7, look: rockSlab(HOT_PUMICE), sink: true, turf: null, dust: 0xa39599 });
  slab(40.1, 71);
  pillar(d, 0, 42.6, 80, 4);
  slab(42.6, 89);
  solid(d, 0, 45.1, 105, 20, 18, { checkpoint: [2.5, 6.5] });
  // Kicks through curtains of fire
  river(d, 43, 114, 163.5, 26);
  [[0, 125.1], [1.5, 138.7], [-1.5, 152.3]].forEach(([x, depth]) => pillar(d, x, 45.1, depth, 5));
  [118.3, 131.9, 145.5, 159.1].forEach((depth, i) => curtain(d, 43, depth, 7, i * 0.3 % 1));
  solid(d, 0, 45.1, 175, 24, 23, { checkpoint: [2.5, 8.5], turn: e.yaw });

  // Second lap: three more rings of fire to get past, and then up ledges on the side of the mountain
  solid(e, 0, 45.1, 29, 9.5, 34);
  [[18, 1, 2], [29, 2, -1.4], [40, 2, 1.8]].forEach(([depth, arms, speed]) => fireRing(e, 0, 45.1, depth, arms, speed));
  solid(e, 0, 45.1, 54, 22, 16, { checkpoint: [2.5, 6] });
  solid(e, 1, 46.6, 75, 9, 16);
  solid(e, 1, 49.7, 92, 9, 18);
  [[-1.5, 88], [3.5, 92.5], [0, 97]].forEach(([x, depth], i) => bomb(e, x, 49.7, depth, i * 0.37));
  solid(e, 1, 50.4, 113, 9, 8);
  solid(e, 0, 51.4, 132, 14, 14, { checkpoint: [2.5, 4.5], turn: f.yaw });
  // Fire that comes and goes, steam up a cliff, and fire that only milk puts out
  solid(f, 1, 52.9, 16, 9, 9);
  solid(f, 1, 56, 27, 9, 13);
  solid(f, 1, 56.6, 54, 9, 25);
  [48, 55].forEach((depth, i) => fireRow(f, 56.6, depth, [-2.3, -0.1, 2.1, 4.3], i * 0.45));
  steamVent(f, 1, 56.6, 62.5);
  solid(f, 1, 63.3, 79.75, 9, 26.5);
  bonfires(f, 63.3, row(3.5, 7, 82).map(([x, ...rest]) => [x + 1, ...rest]));
  solid(f, 0, 63.3, 100, 14, 14, { checkpoint: [2.5, 4.5], turn: g.yaw });
  // Steps that crumble, and one more ring
  crumbly(g, 0, 64.6, 14, 3.4);
  crumbly(g, 1, 66, 21, 3.4);
  crumbly(g, -1, 67.4, 28, 3.4);
  solid(g, 1, 69, 41, 9.5, 14);
  fireRing(g, 1, 69, 41, 1, 1.6);
  solid(g, 1, 69.4, 62, 9, 12);
  solid(g, 0, 69.4, 75, 14, 14, { checkpoint: [2.5, 4.5], turn: h.yaw });
  solid(h, 1, 70.9, 17, 9, 10);
  solid(h, 1, 74, 32.5, 9, 21);
  [[-1, 29], [3.5, 36]].forEach(([x, depth], i) => bomb(h, x, 74, depth, i * 0.5));
  solid(h, 0, 74, 50, 14, 14);
  solid(gate, 0, 74, 15.5, 9, 17);
  // The crater, a milk boost up from there, with the grass on an island in the middle
  const top = gate.ahead(6, 77.1 - 10.1);
  solid(top, 0, 10.1, 21, 26, 6, { checkpoint: [2.5, 1], fade: true });
  solid(top, 0, 10.1, 41, 26, 6, { fade: true });
  for (const s of [-1, 1]) solid(top, s * 10, 10.1, 31, 6, 14, { fade: true });
  lavaLake(top, 8.4, 24, 38, 14);
  solid(top, 0, 10.1, 31, 5, 5);
  fireSquare(top, 0, 8.4, 31, 4.75, 5, 9);

  // The mountain around all of that. The river is level where the path crosses it, and falls in between.
  const [cx, cz] = top.spot(0, 31);
  const m = newMountain({ west: 66, east: 366, north: -20, south: 307.5, x: cx, z: cz, y: top.level + 10.1, half: 13, hole: true, material: LAVA_SLOPE, dust: 0xa39599, splash: 0xff9a3c, burns: true });
  way(m, a, 230, [[0, -3, 13.5, 15.5], [24, -2.5, 13.5, 15.5], [50, -1, 13.5, 15.5], [70, -0.5, 13.5, 15.5], [80, 1.4, 13.5, 15.5], [117, 1.4, 13.5, 15.5], [121, 9, 13.5, 15.5],
    [136, 11.5, 13.5, 15.5], [186, 11.5, 13.5, 15.5], [192, 15, 13.5, 15.5], [216, 18.3, 13.5, 15.5], [230, 18.3, 13.5, 15.5]], { from: 1, cool: 48 });
  way(m, b, 233, [[0, 18.3, 13.5, 15.5], [56, 18.3, 13.5, 15.5], [62, 25, 13.5, 15.5], [70, 26.9, 13.5, 15.5], [144, 26.9, 13.5, 15.5], [150, 32, 13.5, 15.5], [172, 34.4, 13.5, 15.5],
    [221.5, 34.4, 13.5, 15.5], [225, 35.3, 13.5, 15.5], [233, 35.3, 13.5, 15.5]]);
  way(m, c, 191, [[0, 35.3, 13.5, 13.2], [105, 35.3, 13.5, 13.2], [112, 35.3, 13.5, 15.5], [179.5, 35.3, 13.5, 15.5], [184, 37, 13.5, 15.5], [191, 37, 13.5, 15.5]]);
  way(m, d, 175, [[0, 37, 13.5, 15.5], [60, 38.3, 13.5, 15.5], [96, 38.3, 13.5, 15.5], [100, 42, 13.5, 15.5], [112, 42.9, 13.5, 15.5], [175, 42.9, 13.5, 15.5]]);
  way(m, e, 132, [[0, 42.9, 13.5, 15.5], [62, 43, 13.5, 15.5], [70, 43.8, 8, 8], [83, 44.5, 8, 8], [88, 47, 8, 8], [117, 48, 8, 8], [132, 48.5, 8, 8]], { climb: 0.3 });
  way(m, f, 100, [[0, 48.5, 8, 8], [18, 49.5, 8, 8], [24, 53, 8, 8], [60, 53.5, 8, 8], [70, 60, 8, 8], [100, 60.5, 8, 8]], { climb: 0.3 });
  way(m, g, 75, [[0, 60.5, 8, 8], [12, 61.5, 8, 8], [34, 65.5, 8, 8], [75, 66.5, 8, 8]], { climb: 0.1 });
  way(m, h, 50, [[0, 66.5, 8, 8], [20, 68, 8, 8], [26, 71, 8, 8], [50, 71, 8, 8]], { climb: 0.1 });
  way(m, gate, 24, [[0, 71, 6.5, 6.5], [24, 71.5, 6.5, 6.5]], { from: 8, to: 0, climb: 0.1 });
  // One stream down each side from the crater, and one from the end of the river to the sea
  stream(m, cx - 12, cz + 10, -1, 0, 134);
  stream(m, cx - 3, cz - 12, 0, -1, 136);
  stream(m, cx + 9, cz + 12, 0, 1, 162);
  stream(m, cx + 12, cz - 9, 1, 0, 134);
  stream(m, ...a.spot(-12, 56), 0, -1, 28);
  raiseMountain(m);

  plant(a, palmShape, [[-12.5, 0, 3], [12.5, 0, 3.5], [-12.5, 0, 21], [-10.5, 3.1, 29], [10.5, 3.1, 47.5], [-8, 3.1, 83.5], [-9, 13, 120], [9, 13, 136], [-10, 20.4, 222], [-10, 20.4, 238.5]]);
  plant(b, palmShape, [[9, 28.8, 59], [5.5, 28.8, 90], [-10, 36, 147], [10, 36, 171.5], [-10, 37, 224.5], [-10, 37, 241.5]]);
  plant(c, palmShape, [[-9.5, 37, 108], [9.5, 37, 118.5], [-7.5, 37, 160], [-10, 40.1, 182.5], [-10, 40.1, 199.5]]);
  plant(d, palmShape, [[8.5, 45.1, 98.5], [-8.5, 45.1, 111.5], [-10, 45.1, 166.5], [-10, 45.1, 183.5]]);
  plant(e, palmShape, [[-9.5, 45.1, 48.5], [9.5, 45.1, 59.5]]);
  plant(f, palmShape, [[-5.5, 63.3, 105]]);
  plant(g, palmShape, [[-5.5, 69.4, 80]]);
  plant(top, palmShape, [[-11, 10.1, 41.5], [11, 10.1, 41.5]]);

  addCans(volcano, a, [[8, 6.3, 42], [-8, 3.1, 73], [1.5, 6.8, 101], [-2.5, 13.4, 160], [0, 20.4, 200.5]]);
  addCans(volcano, spins, [[6.6, 4.1, 25.3]]);
  addCans(volcano, b, [[-5, 28.8, 98], [-1, 40.6, 136], [-7, 36, 161], [1.5, 36.4, 197.7]]);
  addCans(volcano, obby, [[5.2, 3.6, 35.5], [6, 6.6, 84.5]]);
  addCans(volcano, c, [[0, 37, 146.8], [7, 37, 168]]);
  addCans(volcano, d, [[7.5, 40.1, 52], [0, 42.6, 80], [1.5, 45.1, 138.7]]);
  addCans(volcano, e, [[3.6, 45.1, 34.5], [1, 49.7, 99]]);
  addCans(volcano, f, [[4.5, 56, 31], [1, 63.3, 89]]);
  addCans(volcano, g, [[1, 66, 21]]);
  addCans(volcano, h, [[4.5, 74, 40]]);
  addCans(volcano, top, [[10, 10.1, 31]]);
  addGoal(volcano, top, 0, 10.1, 31);

  stagePad(a, 0, 0, 2.6, null);
  stagePad(top, 0, 10.1, 41, null);

  // Smoke out of the crater
  crater = { x: cx, y: top.level + 8.4, z: cz };
  for (let i = 0; i < 16; i++) {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0x6f6669, transparent: true, depthWrite: false }));
    scene.add(puff);
    smoke.push(puff);
  }
}
