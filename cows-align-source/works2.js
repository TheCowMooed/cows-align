
// ----- The stage -----
// The way that milk goes: bottles, cheese, heat, churns, scales, a pipe, the fridge, butter, and up inside a giant bottle.
// It is reached through the hatch in the main square, once all other stages are beaten: that is what `secret` means.
const works = addStage({ place: 'The Milkworks', x: 166, z: -58, yaw: 0, style: FACTORY, color: 0xc77dff,
  flakes: { color: 0xffffff, way: -0.25 }, route: 'bottled', dev: 100, prize: 'Legen-dairy', secret: true });
const puffs = [];   // steam out of the chimneys
const canLook = (group, w, h) => {
  const r = w * 0.56, y = h / 2;
  addMesh(merge([
    [lathed([[0, y - 6.4], [r * 0.95, y - 6.4], [r, y - 6.2], [r, y - 1.9], [r * 1.05, y - 1.75], [r * 0.74, y - 1.1], [r * 0.74, y - 0.7], [r, y - 0.55], [r, y - 0.06], [r * 0.94, y], [0, y]], 36), 0xd3dbe6],
    [new THREE.TorusGeometry(r * 1.01, 0.12, 8, 36).rotateX(Math.PI / 2).translate(0, y - 3.2, 0), FOIL],
    ...[-1, 1].map(s => [new THREE.TorusGeometry(0.5, 0.1, 8, 16).translate(s * r * 0.95, y - 1.7, 0), DARK_STEEL]),
    [cylinder(r * 0.5, h - 6.4, -y), DARK_STEEL],
  ]), SMOOTH, 0, 0, 0, group);
};
const milkCan = (lane, x, top, depth, size) => solid(lane, x, top, depth, size, size, { look: canLook, turf: null, dust: 0xd3dbe6 });
// A round tank out of the milk, with a dome on top
function tank(x, z, r, top, material) {
  const h = top + 10;
  for (const [g, m] of [
    [noDrop(cylinder(r, h, 0, r, 40)), material],
    [noDrop(new THREE.SphereGeometry(r, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1).translate(0, h, 0)), material],
    [merge([0.12, 0.5, 0.88].map(t => [new THREE.TorusGeometry(r, 0.02 * r + 0.1, 8, 48).rotateX(Math.PI / 2).translate(0, h * t, 0), COPPER])), SMOOTH],
  ]) addMesh(g, m, x, -10, z, scene);
  platform(x, top + r * 0.3, z, r * 1.5, r * 1.5, { h: h + r * 0.3, hidden: true, dust: 0xffffff });
}
// Teleporters lead to a room under the start, with the sign of the stage and a lift. The lift leaves when the cow stands on it,
// and the clock starts at the top. `t` goes from 0 at the bottom to 1 at the top, `go` is which way it moves, and while it is `on` the clock waits.
const lift = { p: null, rails: null, t: 1, go: 0, wait: 0, on: false }, LIFT_DOWN = 7.4, LIFT_TIME = 3, ON_LIFT = 2.85;
// Up at the top, or down in the room together with the cow
function callLift(ride) {
  Object.assign(lift, { t: ride ? 0 : 1, go: 0, wait: 0, on: ride });
  if (ride) {
    const [x, z] = works.spot(0, -0.5);
    pos.set(x, 0.3 - LIFT_DOWN, z);
  }
  moveLift(0);
}
function inLiftRoom() {
  const [x, depth] = works.where(pos.x, pos.z);
  return pos.y < -1 && Math.abs(x) < 9 && depth > -3 && depth < 14;
}
function moveLift(dt) {
  const { p, rails } = lift, off = Math.max(Math.abs(pos.x - p.x), Math.abs(pos.z - p.z)), inside = !flying && inLiftRoom();
  if (lift.t === 0) {
    lift.wait = off < ON_LIFT && (ground === p || lift.wait > 0) ? lift.wait + dt : 0;   // hopping on it is fine
    if (lift.wait > 0.3 || (!lift.on && !inside)) {   // or somebody flew out, and it closes the hole again
      lift.go = 1;
      if (inside) sfx.thud();
    }
  }
  if (lift.t === 1 && inside) lift.go = -1;   // comes back for a cow that got in there some other way
  if (lift.go > 0 || off > 4.2) lift.t = THREE.MathUtils.clamp(lift.t + lift.go * dt / LIFT_TIME, 0, 1);   // never down onto the cow
  if (lift.t === (lift.go > 0 ? 1 : 0)) lift.go = 0;
  shift(p, 'y', p.base.y - LIFT_DOWN * (1 - THREE.MathUtils.smoothstep(lift.t, 0, 1)));
  // Rails that come up for the ride, so that nobody walks off it into the ceiling
  rails.scale.y = Math.max(0.001, Math.min(1, lift.t * 14, (1 - lift.t) * 9));
  rails.visible = lift.go > 0;
  if (lift.go > 0 && off < 4 && pos.y > p.y - 0.3 && pos.y < p.base.y) {
    pos.x = THREE.MathUtils.clamp(pos.x, p.x - ON_LIFT, p.x + ON_LIFT);
    pos.z = THREE.MathUtils.clamp(pos.z, p.z - ON_LIFT, p.z + ON_LIFT);
  }
  if (lift.on && (lift.t === 1 || pos.y > p.base.y + 0.1)) {   // on top, or it jumped out early
    lift.on = false;
    sfx.bell();
  }
}
// The things on the milk and the lid of the way in, which move with it
const fill = {};
{
  const a = works, b = a.turnRight(178), c = b.turnRight(146), d = c.turnRight(166), e = d.turnRight(72);
  const jar = layout(bottle.x, bottle.z, 0, { turf: null, dust: 0xd09a55 });   // around the middle of the bottle

  // First leg: bottles that ride across, each row the other way
  // The floor of the start is the ceiling of a room. All around that room turns see-through when it is in the way.
  const LAMP = new THREE.MeshBasicMaterial({ color: 0xfff0a0 }), DOWN = -LIFT_DOWN;
  for (const [x, depth, w, d] of [[0, 0.5, 24, 9], [0, 16, 24, 8], [-7.75, 8.5, 8.5, 7], [7.75, 8.5, 8.5, 7]]) a.land(x, 0, depth, w, d, { h: 1, fade: true });
  const roomWall = (x, depth, w, d, lamps) => solid(a, x, -1, depth, w, d, { fade: true, look: (group, w, h, d) => {
    box(w, h, d, PANEL, 0, 0, 0, group);
    if (lamps) addMesh(merge(lamps.map(g => [g, 0xffffff])), LAMP, 0, 0, 0, group).castShadow = false;
  } });
  roomWall(0, -3.5, 24, 1);
  for (const s of [-1, 1]) roomWall(s * 10.5, 5.5, 3, 17, [plain(0.1, 0.3, 14, s * -1.5, 3.3, 0)]);
  roomWall(0, 17, 24, 6, [-1, 1].map(s => plain(0.3, 5, 0.1, s * 7.4, 1.4, 3)));
  // Its floor, with a pit that the lift rests in
  for (const [x, depth, w, d] of [[0, 1, 18, 8], [0, 13, 18, 2], [-6.25, 8.5, 5.5, 7], [6.25, 8.5, 5.5, 7]]) a.land(x, DOWN, depth, w, d, { h: 1.3 });
  a.land(0, DOWN - 1.25, 8.5, 7, 7, { h: 0.35, color: 0x34355a, cap: null });
  for (const y of [0, DOWN]) set(a, [-1, 1].flatMap(s => [[plain(7.6, 0.05, 0.3, 0, 0.02, s * 3.7), 0xf2c230], [plain(0.3, 0.05, 7.6, s * 3.7, 0.02, 0), 0xf2c230]]), 0, y, 8.5);
  set(a, plain(4, 0.05, 5, 0, 0.03, 0), 0, DOWN, 1.2, COWHIDE);   // a rug
  for (const [x, depth] of [[-6.2, 3], [6.2, 3], [-7.7, 12.7], [7.7, 12.7]]) {   // grass in pots
    set(a, [[lathed([[0, 0], [0.5, 0], [0.75, 1], [0.85, 1], [0.85, 1.2], [0.65, 1.2], [0.6, 1.05], [0, 1.05]]), 0x4f7fc4],
      ...spread(9, (turn, i) => [new THREE.ConeGeometry(0.11, 1.5 + i % 3 * 0.35, 5).translate(0, 0.8, 0).rotateX(0.12 + i % 2 * 0.22).rotateY(turn).translate(0, 1.1, 0), i % 2 ? 0x5fae45 : 0x7fce62])], x, DOWN, depth);
    a.land(x, DOWN + 1.1, depth, 1.3, 1.3, { h: 1.1, hidden: true });
  }
  const [signX, signZ] = a.spot(0, 13.85);
  works.writeSign = makeSign(signX, -3.3, signZ, 11, 3.74, [''], a.yaw, 0, `#${works.color.toString(16)}`);
  lift.p = a.land(0, 0, 8.5, 6.9, 6.9, { h: 1.2, turf: null, dust: 0xc4ccd8, look: (group, w, h, d) => {
    box(w, h, d, 0x34355a, 0, 0, 0, group);
    addMesh(merge([...[-1, 1].flatMap(s => [[plain(w - 0.5, 0.06, 0.25, 0, h / 2, s * (d / 2 - 0.4)), 0xf2c230], [plain(0.25, 0.06, d - 0.5, s * (w / 2 - 0.4), h / 2, 0), 0xf2c230]]),
      [new THREE.RingGeometry(1.9, 2.15, 40).rotateX(-Math.PI / 2).translate(0, h / 2 + 0.03, 0), 0xc77dff]]), SMOOTH, 0, 0, 0, group);
    lift.rails = addMesh(merge([-1, 1].flatMap(s => [...[0.55, 1.1].flatMap(y => [[plain(w - 0.1, 0.1, 0.1, 0, y, s * (d / 2 - 0.08)), 0xf2c230], [plain(0.1, 0.1, d - 0.1, s * (w / 2 - 0.08), y, 0), 0xf2c230]]),
      ...[-1, 1].map(k => [plain(0.18, 1.2, 0.18, s * (w / 2 - 0.08), 0.6, k * (d / 2 - 0.08)), STEEL])])), SMOOTH, 0, h / 2, 0, group);
  } });
  const [liftX, liftZ] = a.spot(0, 8.5);
  works.start.set(liftX, 0.3, liftZ);
  [[1, 4, 0x4fa3f7], [-1, 5, 0xf2c230], [1, 4.5, 0x46b04f], [-1, 6, 0xff86b4], [1, 5.5, FOIL]].forEach(([way, speed, color], i) =>
    jarRow(a, 0.8 + i * 0.55, 25.2 + i * 6.4, way, speed, color));
  solid(a, 0, 3.4, 60.6, 16, 11);
  // Slices of cheese that come at the cow: a hole to roll through, a window to jump through, and one high up
  cheeseRun(a, 3.4, 66.1, 116.1, 8.4, 3, [[-2.4, 0, 2.6, 1.4], [2.2, 1.3, 2.8, 2.2], [2.4, 0, 2.4, 1.4], [0, 2.1, 3.4, 2.1], [-2.2, 1.2, 2.8, 1.6]]);
  solid(a, 0, 3.4, 124, 18, 14.2, { checkpoint: [2.5, 5] });
  // Hot plates, two sets that take turns
  hotPlates(a, 4, 131.7, ['###', '###', '#.#', '.#.', '.#.', '#.#', '###', '.#.']);
  solid(a, 0, 5, 178, 24, 23, { checkpoint: [2.5, 8.5], turn: b.yaw });

  // Second leg: two churns, the second one with paddles to jump over and to roll under
  churn(b, 0, 6.4, 23.2, 8.6, 1.5, [[0, false], [Math.PI, false]]);
  churn(b, 0, 7.8, 44, 8.6, -1.7, [[0, false], [Math.PI, false], [Math.PI / 2, true], [-Math.PI / 2, true]]);
  solid(b, 0, 9.2, 61, 16, 11.6, { checkpoint: [2.5, 4] });
  // Scales. The ledge after them is 4.2 up, too high for a milk boost from a pan that is level: let the other one come up first.
  scale(b, 9.2, [-3.6, 70.7], [3.6, 70.7], [[-6.6, 70.7, -3.6, 70.7], [6.6, 70.7, 3.6, 70.7]]);
  solid(b, 0, 13.4, 77.3, 9, 4.8);
  scale(b, 13.4, [0, 83.5], [0, 90], [[4.4, 86.75, 0, 86.75]]);
  solid(b, 0, 17.6, 96.5, 9, 4.8);
  scale(b, 17.6, [-4.6, 102.8], [4.6, 102.8], [[-7.6, 102.8, -4.6, 102.8], [7.6, 102.8, 4.6, 102.8]]);
  solid(b, 0, 21.8, 112.2, 16, 10.2, { checkpoint: [2.5, 3.5] });
  // A milk boost up onto a can, and a kick off it
  milkCan(b, 0, 25.2, 123.8, 3.2);
  solid(b, 0, 25.2, 146, 24, 23, { checkpoint: [2.5, 8.5], turn: c.yaw });

  // Third leg: up on fountains that the cow's milk drives, and into the pipe
  fountain(c, 0, 25.2, 16.6, 5.6, 8.4);
  solid(c, 0, 34.4, 25, 10, 6.6);
  fountain(c, 0, 34.4, 33, 4.6, 10.4);
  solid(c, 0, 45.6, 44, 16, 13.4);
  const [tx, tz] = [290, -122];   // the tank that the pipe winds around
  tube([[312, 47.3, -189], [312, 47.3, -182], [311, 45, -172], [307.5, 37, -158], [300, 27, -144.5], [292.5, 22.5, -136.8],
    ...Array.from({ length: 18 }, (_, i) => { const t = i / 17, turn = (205 + 515 * t) / 180 * Math.PI; return [tx + Math.sin(turn) * 12.5, 21 + 12.6 * t, tz + Math.cos(turn) * 12.5]; }),
    [299, 34, -107.3], [307.5, 34, -101.5], [311.6, 34, -93], [312, 34, -83]], 40,
    [[0.13], [0.24], ...[0.36, 0.45, 0.54, 0.63, 0.72, 0.8].map(k => [k, tx, tz]), [0.93]]);
  solid(c, 0, 32, 166, 24, 23, { checkpoint: [2.5, 8.5], turn: d.yaw });

  // Fourth leg: between two fridges, up on their drawers
  for (const s of [-1, 1]) fridge(d, s, 53, 12.3, 59.7);
  const FOOD = [0xffe27a, 0xf59ab0, 0x9ad07a, 0xffcf4a, 0xc99763, 0xb79af0];
  [0, 1, 2, 3, 5, 6, 7, 8, 9].forEach((i, k) => drawer(d, (i < 4 ? i % 2 : (i + 1) % 2) ? 1 : -1, 33.1 + i * 1.1, 15 + i * 4.5, i < 4 ? i * 0.85 : 1.2 + (i - 5) * 0.85, FOOD[k % 6]));
  milkCan(d, 0, 37.5, 33, 3.4);
  solid(d, 0, 44, 72, 24, 23, { checkpoint: [2.5, 8.5], turn: e.yaw });

  // Last leg: slippery butter with knives that cut it, and the way into the bottle
  e.land(0, 44, 29.5, 5, 31, { h: 2.2, color: BUTTER, cap: null, r: 0.4, ice: true, turf: null, dust: 0xffe27a });
  set(e, [[plain(7, 0.5, 33, 0, -2.45, 0), ENAMEL], [plain(7.6, 0.24, 33.6, 0, -2.2, 0).scale(1, 1, 1), 0x6fa8dc], ...[-10, 10].map(z => [cylinder(0.9, 52, -54.6).translate(0, 0, z), STEEL])], 0, 44, 29.5);
  [20, 26.5, 33, 39.5].forEach((depth, i) => knife(e, 44, depth, i * 0.28));
  solid(e, 0, 44, 52.4, 16, 10.4, { checkpoint: [2.5, 3.5] });

  // Inside of the bottle. A bar of chocolate through the way in, and then up while the milk comes.
  const bar = (group, w, h, d) => {
    box(w, h - 0.3, d, 0x5b3523, 0, -0.15, 0, group, 0.12);
    addMesh(merge(Array.from({ length: 18 }, (_, i) => [plain(1.36, 0.34, 1.76, (i % 3 - 1) * 1.6, h / 2 - 0.17, (Math.floor(i / 3) - 2.5) * 1.96), 0x6f432d])), SMOOTH, 0, 0, 0, group);
  };
  jar.land(0, bottle.floor, -14, 5, 12, { h: 1, look: bar, dust: 0x6f432d });
  const at = (angle, r) => [Math.sin(angle / 180 * Math.PI) * r, -Math.cos(angle / 180 * Math.PI) * r];   // the angle goes from the way in, to the right
  const straws = [];
  const rung = (angle, r, up, size, kind) => {
    const [x, depth] = at(angle, r), top = bottle.floor + up;
    const look = {
      cookie: group => addMesh(cookieShape(size * 0.56), SMOOTH, 0, -0.35, 0, group),
      wafer: (group, w, h, d) => addMesh(merge([[plain(w, 0.26, d, 0, 0.17, 0), 0xe0a95e], [plain(w - 0.1, 0.2, d - 0.1, 0, -0.04, 0), 0xfff0dc], [plain(w, 0.2, d, 0, -0.23, 0), 0xd0964c],
        ...[-1, 0, 1].flatMap(i => [[plain(0.1, 0.08, d, i * w * 0.3, 0.31, 0), 0xc08440], [plain(w, 0.08, 0.1, 0, 0.31, i * d * 0.3), 0xc08440]])]), SMOOTH, 0, 0, 0, group),
      cube: (group, w, h, d) => { box(w, h, d, 0xffffff, 0, 0, 0, group, 0.2); box(w - 0.5, 0.05, d - 0.5, 0xe8f1fa, 0, h / 2, 0, group, 0.02); },
    }[kind];
    const p = jar.land(x, top, depth, size, size, { h: kind === 'cube' ? 1.6 : 0.7, look, crack: kind === 'wafer', dust: kind === 'cube' ? 0xffffff : 0xd09a55,
      move: kind === 'cube' ? { axis: 'up', amp: 1.1, speed: 1.6 } : undefined });
    p.fade = true;   // so that the camera isn't kept out
    if (kind !== 'cube') {   // a straw that holds it
      const [wx, wd] = at(angle, bottleR(top) - 0.2);
      straws.push([pole([x, top - 0.45, -depth], [wx, top - 0.45, -wd], 0.17), [FOIL, 0x4fa3f7, 0x46b04f, 0xf2c230][straws.length % 4]]);
    }
    return p;
  };
  bottle.rungs = [
    [50, 9, 2.1, 3.6, 'cookie'], [100, 9, 4.3, 3.2, 'cookie'], [150, 9, 6.5, 2.6, 'cookie'],
    [195, 8.2, 8.6, 3, 'wafer'], [240, 8, 10.7, 3, 'wafer'],
    [290, 7.5, 12.8, 4, 'cookie'], [110, 7.5, 12.4, 4, 'cookie'],          // a kick straight across
    [160, 8.5, 15.9, 3, 'cookie'], [205, 8.5, 18, 2.6, 'cookie'],          // a milk boost up to the first of these
    [250, 8.5, 20.4, 2.6, 'cube'], [300, 8.5, 22.3, 2.6, 'cookie'], [345, 8, 24.4, 3, 'wafer'],
    [35, 6.4, 27.9, 2.8, 'cookie'], [100, 4.8, 30.1, 2.4, 'cookie'], [180, 3.9, 32.3, 2.4, 'wafer'],   // another milk boost, and where it gets narrow
    [270, 3.4, 34.5, 2.4, 'cookie'], [0, 3.6, 36.6, 2.4, 'cookie'], [100, 3.5, 38.6, 2.4, 'cookie'],
  ].map(q => rung(...q));
  rung(20, 11, 14.6, 2, 'cookie');   // only for the can
  addMesh(merge(straws), SMOOTH, bottle.x, 0, bottle.z, scene);
  for (let i = 0; i < 28; i++) {
    const [x, depth] = at(i / 28 * 360, 7.25);
    jar.land(x, bottle.rim, depth, 1.3, 1.3, { h: 0.8, hidden: true, dust: 0xffffff });
  }
  // The lid of foil next to it, with the grass
  jar.land(0, bottle.rim, 13.5, 10.8, 10.8, { h: 0.5, dust: FOIL, look: group => addMesh(merge([
    [lathed([[0, -0.25], [6.3, -0.25], [6.55, -0.7], [6.7, -0.7], [6.45, 0.18], [6.1, 0.25], [0, 0.25]], 48), FOIL],
    ...spread(40, a => [plain(0.24, 0.8, 0.3, 0, -0.25, 6.58).rotateY(a), 0xb8352b]),
    [new THREE.TorusGeometry(4.6, 0.1, 6, 48).rotateX(Math.PI / 2).translate(0, 0.22, 0), 0xe8685c],
  ]), SMOOTH, 0, 0, 0, group) });
  set(jar, [[pole([0, bottle.rim - 3, -6.8], [0, bottle.rim - 0.6, -12], 0.3), STEEL]], 0, 0, 0);
  addGoal(works, jar, 0, bottle.rim, 11.3);
  stagePad(jar, 0, bottle.rim, 15.7, null);

  // The bottle itself: glass, a label spotted like a cow, and the milk in it
  const wall = Array.from({ length: 13 }, (_, i) => { const y = bottle.shoulder + (bottle.up - bottle.shoulder) * i / 12; return [bottleR(y), y]; });
  const outline = out => [[bottle.r + out, -10], [bottle.r + out, 20], [bottle.r + out, 45], ...wall.map(([r, y]) => [r + out, y]), [bottle.neck + out, bottle.rim - 0.9]];
  addMesh(lathed(outline(0.2), 64), JAR_GLASS, bottle.x, 0, bottle.z, scene).castShadow = false;
  addMesh(noDrop(new THREE.CylinderGeometry(bottle.r + 0.4, bottle.r + 0.4, 30, 64, 1, true).translate(0, 21, 0)), COWHIDE, bottle.x, 0, bottle.z, scene);
  addMesh(merge([
    [new THREE.TorusGeometry(7.2, 0.45, 12, 56).rotateX(Math.PI / 2).translate(0, bottle.rim - 0.45, 0), 0xcfeaf6],
    ...[6, 36].map(y => [new THREE.TorusGeometry(bottle.r + 0.4, 0.3, 8, 64).rotateX(Math.PI / 2).translate(0, y, 0), 0x4fa3f7]),
    [new THREE.TorusGeometry(2.8, 0.3, 10, 40).translate(0, bottle.floor + 2.7, bottle.r + 0.2), STEEL],
  ]), SMOOTH, bottle.x, 0, bottle.z, scene);
  const FILLING = painted(new THREE.MeshBasicMaterial(), `
    if (vWorld.y > brim) discard;
    diffuseColor.rgb = mix(${glsl(0xe3dac6)}, ${glsl(0xfffdf4)}, smoothstep(0.2, 0.6, noise3(vWorld * 0.22 + vec3(0.0, clock * -0.3, 0.0))));`);
  const paint = FILLING.onBeforeCompile;
  FILLING.onBeforeCompile = s => { paint(s); s.uniforms.brim = brim; s.fragmentShader = 'uniform float brim;\n' + s.fragmentShader; };
  addMesh(lathed(outline(-0.35), 64), FILLING, bottle.x, 0, bottle.z, scene).castShadow = false;
  fill.top = addMesh(new THREE.CircleGeometry(1, 56).rotateX(-Math.PI / 2), MILKY, bottle.x, bottle.level, bottle.z, scene);
  fill.top.castShadow = false;
  fill.door = addMesh(merge([[new THREE.CylinderGeometry(2.7, 2.7, 0.3, 40).rotateX(Math.PI / 2), FOIL], [new THREE.TorusGeometry(1.7, 0.12, 8, 36).translate(0, 0, 0.18), 0xffffff]]), SMOOTH, bottle.x, 0, bottle.z + bottle.r + 0.55, scene);
  fill.loops = Array.from({ length: 9 }, (_, i) => addMesh(new THREE.TorusGeometry(0.7, 0.3, 10, 22).rotateX(Math.PI / 2 + 0.2), mat([0xf2c230, 0xff86b4, 0x9ad07a][i % 3]), bottle.x, 0, bottle.z, scene));

  addCans(works, a, [[-9, 0, 16], [16.8, 5.8, 50.8], [6.5, 3.4, 63.5], [7, 3.4, 120], [-4.2, 4, 142.2], [0, 4, 146.4], [-9, 5, 185]]);
  addCans(works, b, [[5.8, 6.4, 23.2], [-5.8, 7.8, 44], [3.5, 13.4, 77.3], [-3.5, 17.6, 96.5], [6.5, 21.8, 115], [9, 25.2, 153]]);
  addCans(works, c, [[4, 34.4, 25], [-6.5, 45.6, 47], [9, 32, 173]]);
  addCans(works, d, [[0, 37.5, 33], [9, 44, 79]]);
  addCans(works, e, [[1.7, 44, 36.2], [-6.5, 44, 55.5]]);
  addCans(works, jar, [[...at(20, 11), 0], [...at(110, 7.5), 0], [4.2, 0, 15.5]].map(([x, depth, low], i) => i < 2 ? [x, bottle.floor + [14.6, 12.4][i], depth] : [x, bottle.rim, low]));

  stagePad(a, 0, 0, -0.6, null);

  // A pan full of milk under all of it, with cookies in it
  const [west, east, north, south] = [140, 338, -262, -35];
  const oblong = (out, r) => {
    const s = new THREE.Shape(), [x1, x2, y1, y2] = [west - out, east + out, -south - out, -north + out];
    s.moveTo(x1 + r, y1).lineTo(x2 - r, y1).absarc(x2 - r, y1 + r, r, -Math.PI / 2, 0).lineTo(x2, y2 - r).absarc(x2 - r, y2 - r, r, 0, Math.PI / 2)
      .lineTo(x1 + r, y2).absarc(x1 + r, y2 - r, r, Math.PI / 2, Math.PI).lineTo(x1, y1 + r).absarc(x1 + r, y1 + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  addMesh(new THREE.ShapeGeometry(oblong(0.5, 14)).rotateX(-Math.PI / 2), MILKY, 0, WATER_Y + 0.2, 0, scene).castShadow = false;
  const edge = oblong(1.6, 15.6);
  edge.holes.push(new THREE.Path(oblong(0, 14).getPoints(10)));
  addMesh(merge([[new THREE.ExtrudeGeometry(edge, { depth: 4, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2), 0x4f7fc4]]), SMOOTH, 0, WATER_Y - 1.2, 0, scene);
  for (const [x, z, r] of [[196, -132, 5], [205, -106, 3.4], [262, -98, 4.2], [270, -176, 5], [208, -156, 3], [330, -140, 3.6], [150, -196, 3.2], [232, -196, 4], [190, -168, 2.6]]) {
    addMesh(cookieShape(r, 1), SMOOTH, x, WATER_Y - 0.25, z, scene).rotation.set(0.05, x, 0.04);
  }

  // Tanks and chimneys inside of the path, and copper pipes that pour milk back into the pan
  tank(tx, tz, 9, 40, COWHIDE);
  for (const [x, z, r, top, spotted] of [[206, -202, 8, 32, true], [222, -208, 5.5, 25], [195, -190, 5, 21], [262, -206, 7, 28, true], [276, -196, 5, 38], [250, -196, 4.5, 22]]) {
    tank(x, z, r, top, spotted ? COWHIDE : mat(0xe4eaf1));
  }
  for (const s of [-1, 1]) tank(...a.spot(s * 19, 6), 4.2, 8, COWHIDE);   // at the start
  const pipes = [], pours = [];
  for (const [x, z, y, dx, dz, long] of [[206, -202, 18, -1, 0, 16], [195, -190, 9, 0, 1, 14], [262, -206, 15, 0, 1, 15], [276, -196, 24, 1, 0, 14], [tx, tz, 8, 0, 1, 18], [222, -208, 13, 1, 0, 12]]) {
    const ex = x + dx * long, ez = z + dz * long;
    pipes.push([pole([x, y, z], [ex, y, ez], 1), COPPER], [blob(1.15, ex, y, ez, 2), COPPER], [cylinder(1, 1.6, y - 1.6).translate(ex, 0, ez), COPPER],
      [new THREE.TorusGeometry(1.1, 0.16, 8, 24).rotateX(Math.PI / 2).translate(ex, y - 1.6, ez), DARK_STEEL]);
    pours.push([cylinder(0.75, y - 1.6 + 9.2, -9.2, 0.7, 14).translate(ex, 0, ez), 0xffffff]);
  }
  pipes.push([pole([206, 27, -202], [222, 22, -208], 0.6), COPPER], [pole([262, 22, -206], [250, 18, -196], 0.6), COPPER], [pole([276, 30, -196], [262, 24, -206], 0.6), COPPER]);
  addMesh(merge(pipes), SMOOTH, 0, 0, 0, scene);
  addMesh(merge(pours), POURING, 0, 0, 0, scene).castShadow = false;
  for (const [x, z, top] of [[214, -192, 46], [270, -212, 50], [216, -216, 40]]) {
    addMesh(new THREE.CylinderGeometry(1.4, 2.1, top + 10, 20), mat(FOIL), x, (top - 10) / 2, z, scene);
    addMesh(new THREE.TorusGeometry(1.5, 0.3, 8, 24).rotateX(Math.PI / 2), mat(0xffffff), x, top, z, scene);
    for (let i = 0; i < 6; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffffff, transparent: true, depthWrite: false }));
      scene.add(sprite);
      puffs.push({ sprite, x, y: top, z, late: i / 6 });
    }
  }
}
// Steam out of the chimneys, the milk in the bottle and what floats on it, and the lid that shuts its way in
let shut = 0;
function animateWorks(dt) {
  if (Math.hypot(camera.position.x - bottle.x, camera.position.z - bottle.z) > 420) return;
  for (const { sprite, x, y, z, late } of puffs) {
    const t = (worldTime * 0.08 + late) % 1;
    sprite.position.set(x + t * 9, y + 1 + t * 16, z - t * 4);
    sprite.scale.setScalar(3 + t * 12);
    sprite.material.opacity = 0.55 * (1 - t) * Math.min(1, t * 8);
  }
  const { level } = bottle, wide = bottleR(level) - 0.35;
  fill.top.position.y = level;
  fill.top.scale.set(wide, 1, wide);
  fill.loops.forEach((m, i) => {
    const turn = i * 2.4 + worldTime * 0.12, out = (0.25 + 0.65 * (i * 0.618 % 1)) * (wide - 1);
    m.position.set(bottle.x + Math.sin(turn) * out, level + 0.12 + 0.08 * Math.sin(worldTime * 2 + i), bottle.z + Math.cos(turn) * out);
  });
  shut += ((bottle.on ? 1 : 0) - shut) * (1 - Math.exp(-7 * dt));
  fill.door.position.y = bottle.floor + 2.7 + 6 * (1 - shut);
}

