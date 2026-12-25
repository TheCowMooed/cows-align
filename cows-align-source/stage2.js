// ---------- Stage 2: Frosty Peaks ----------
const peaks = addStage({ place: 'Frosty Peaks', x: -84, z: 22.5, yaw: Math.PI / 2, style: SNOWY, color: 0x8ddcff,
  flakes: { color: 0xffffff, way: 1 }, route: 'twisty', dev: 120, prize: 'Ice Cream of the Crop' });
let peaksTop;   // its last leg, and the height of the summit there
{
  const a = peaks, b = a.turnRight(209), c = b.turnRight(200), d = c.turnRight(176), e = d.turnRight(153, 29.2), f = e.turnRight(100, 8.4);
  const lowGate = (lane, x, top, depth, w) => iceSheet(lane, x, top + 4.8, depth, w, 1.2, { h: 3.55, ice: false, fade: true });   // roll through
  // A slippery bridge with snow along both sides, resting on a rock pier that shows below it
  const iceBridge = (lane, top, from, to, w) => {
    const middle = (from + to) / 2, long = to - from;
    iceSheet(lane, 0, top, middle, w, long);
    solid(lane, 0, top - 0.45, middle, w + 1, 1.8);
    for (const s of [-1, 1]) {
      const [x, z] = lane.spot(s * (w / 2 - 0.05), middle), turned = Math.abs(Math.sin(lane.yaw)) > 0.5;
      box(turned ? long : 0.4, 0.24, turned ? 0.4 : long, SNOW, x, lane.level + top, z, scene, 0.11);
    }
  };
  // Ledges of a tower: snow, with ice or cracked ice in between
  const ledges = (lane, kinds) => (i, x, top, depth) => {
    const kind = kinds[i % kinds.length];
    if (kind === 'ice') ice(lane, x, top, depth, 3, 3);
    else if (kind === 'cracked') cracked(lane, x, top, depth, 3);
    else lane.land(x, top, depth, 3, 3, { h: 0.9 });
  };

  // First leg: a frozen pond and slippery blocks
  solid(a, 0, 0, 9, 28, 18);
  iceSheet(a, 7, 0.05, 9.5, 9, 8, { h: 0.4, look: frozenPond });
  ice(a, 3, 0, 24, 3.6, 3.6);
  ice(a, -1, 0.7, 31, 3.6, 3.6);
  ice(a, -5, 1.4, 38.5, 3.6, 3.6);
  ice(a, 1, 2.8, 45.5, 3.6, 3.6);
  ice(a, 6.5, 4.2, 52, 3.6, 3.6);
  // The island off to the right needs a long jump
  solid(a, 0, 4.2, 64, 20, 14, { checkpoint: [2.5, 5] });
  solid(a, 20.5, 4.8, 64, 5, 5);
  // Cracked ice
  [-3, 4, -4, 4, 0].forEach((x, i) => cracked(a, x, 5.2 + i * 1.4, 76 + i * 6.5, 2.8));
  // An ice bridge with two low gates: roll through
  solid(a, 0, 11, 108.5, 9, 6, { checkpoint: [3, 1.5] });
  iceBridge(a, 11, 111.5, 126, 3);
  for (const depth of [116, 122]) lowGate(a, 0, 11, depth, 6);
  // A mound that takes a spring jump
  solid(a, 0, 11, 137, 24, 22, { checkpoint: [2.5, 8] });
  a.mound(8.5, 15.2, 141, 5, 5, 11);
  makeSign(a.spot(0, 139)[0], 12.8, a.spot(3.6, 0)[1], 4.6, 1.3, ['Spring jump: jump, Shift or Q,', 'then Space as you land'], a.yaw, 1.3);
  // Up around a tower, and down over cracked ice
  const a2 = a.ahead(148, 11);
  tower(a2, 0, 13, 8, 10, ledges(a2, ['snow', 'snow', 'ice']), { checkpoint: [2.6, 2.6] });
  cracked(a2, 2, 16, 24.2, 3);
  cracked(a2, -2.5, 11, 31, 3);
  cracked(a2, 2, 6, 37.8, 3);
  ice(a2, -1.5, 2.6, 44, 3, 3);
  solid(a, 0, 11, 209, 24, 22, { checkpoint: [2.5, 8], turn: b.yaw });
  cornerSign(a, 11, 218.5);

  // Second leg: snowballs, then up a wall by way of a sliding ice block
  ballRun(b, 11, 12, 54, 9, [25, 38]);
  solid(b, 0, 11, 65, 26, 22, { checkpoint: [6, 6.5] });
  b.mound(-9, 13.2, 61, 4, 4, 11);
  b.mound(-9.5, 15.4, 68.5, 4, 4, 11);
  b.mound(9, 14.2, 66, 2.4, 2.4, 11);
  ice(b, 0, 16.2, 70, 4, 4, { move: { axis: 'across', amp: 4, speed: 1 } });
  solid(b, 0, 18.4, 83, 14, 14, { checkpoint: [2.5, 5] });
  // Ice floes swinging past each other
  ice(b, 0, 18.4, 97, 4, 4, { move: { axis: 'across', amp: 6, speed: 1.1 } });
  ice(b, 0, 19, 105.5, 4, 4, { move: { axis: 'across', amp: -6, speed: 1.1 } });
  ice(b, 4, 20.4, 113, 3, 3);
  solid(b, 0, 20, 128, 24, 22, { checkpoint: [2.5, 8] });
  // Narrow ice that winds from side to side, with low gates, then an ice lift
  const b2 = b.ahead(139, 20);
  iceSheet(b2, -5, 0, 8.5, 3, 10);
  lowGate(b2, -5, 0, 8.5, 6);
  iceSheet(b2, 0, -0.8, 17.2, 13, 3);
  iceSheet(b2, 5, -1.6, 25.7, 3, 10);
  lowGate(b2, 5, -1.6, 25.7, 6);
  iceSheet(b2, 0, -2.4, 34.2, 13, 3);
  ice(b2, -4.5, -0.8, 41, 3.4, 3.4, { move: { axis: 'up', amp: 2, speed: 1.3 } });
  ice(b2, 1.5, 0.4, 46.4, 2.8, 2.8);
  solid(b, 0, 20, 200, 24, 22, { checkpoint: [2.5, 8], turn: c.yaw });
  cornerSign(b, 20, 209.5);

  // Third leg: a gap for a long jump into a dive, or the ferry, and cracked ice on the way down
  ice(c, -6, 19.8, 18.5, 3, 3, { move: { axis: 'along', amp: 3.2, speed: 0.9 } });
  solid(c, 0, 20, 28, 5, 5);
  cracked(c, 5, 19.4, 35.5, 2.8);
  cracked(c, -2, 18.2, 40.5, 2.8);
  cracked(c, 4, 17, 46, 2.8);
  solid(c, 0, 15, 53, 5, 5);
  // Two ice lifts that go opposite ways
  ice(c, -4, 15.8, 61, 3.4, 3.4, { move: { axis: 'up', amp: 2, speed: 1.4 } });
  ice(c, 3, 16.6, 68.5, 3.4, 3.4, { move: { axis: 'up', amp: -2, speed: 1.4 } });
  solid(c, 0, 17, 83, 24, 20, { checkpoint: [2.5, 8] });
  ridge(c, 24, 17, 82, 9, 7);
  c.mound(-10, 18.6, 90.5, 3.2, 3.2, 17);
  solid(c, 0, 20.2, 104, 24, 22, { checkpoint: [2.5, 8] });
  // Ice steps up, then a slide back down
  const c2 = c.ahead(115, 20.2);
  ice(c2, -3, 1.8, 5.5, 3, 3);
  ice(c2, 2.5, 3.6, 10.5, 3, 3);
  ice(c2, -2.5, 5.4, 15.5, 3, 3);
  solid(c2, 0, 7.2, 23, 9, 8, { checkpoint: [2.5, 2.5] });
  iceSheet(c2, 0, 5.6, 31.5, 5, 8);
  iceSheet(c2, 3.5, 3.8, 39.5, 5, 7);
  lowGate(c2, 3.5, 3.8, 39.5, 8);
  iceSheet(c2, -1, 2, 46.5, 5, 5.5);
  solid(c, 0, 20.2, 176, 24, 22, { checkpoint: [2.5, 8], turn: d.yaw });
  cornerSign(c, 20.2, 185.5);

  // Fourth leg: a narrower snowball run, then up a cliff
  ballRun(d, 20.2, 12, 50, 8, [21, 30, 39]);
  solid(d, 0, 20.2, 61, 26, 22, { checkpoint: [6, 6.5] });
  d.mound(9, 22.4, 58, 3.6, 3.6, 20.2);
  cracked(d, 10, 24.4, 65, 3.8);
  ice(d, 0, 25.2, 67, 4, 4, { move: { axis: 'across', amp: 4, speed: 1 } });
  d.mound(-9.5, 27, 67, 3, 3, 20.2);
  solid(d, 0, 29.2, 83, 24, 22, { checkpoint: [2.5, 8] });
  // A bridge in the wind, with walls to hide behind between gusts
  const d2 = d.ahead(94, 29.2);
  solid(d2, 0, 0, 7.5, 5, 15);
  solid(d2, 0, 0, 25, 5, 13);
  solid(d2, 0, 0, 41.5, 5, 13);
  windy(d2, 0, 0, 48, 5, [8, 22.5, 40]);
  solid(d, 0, 29.2, 153, 26, 22, { checkpoint: [2.5, 2], turn: e.yaw });
  cornerSign(d, 29.2, 162.5);

  // Fifth leg: two big wheels to ride, then a line of cracked ice with low gates over it
  bigWheel(e, 0, 2, 23, 6, 6, 0.55);
  bigWheel(e, 0, 7, 39.5, 6, 6, 0.55);
  solid(e, 0, 8.4, 55, 20, 14, { checkpoint: [2.5, 4.5] });
  for (let i = 0; i < 6; i++) cracked(e, i % 2 ? 1.2 : -1.2, 8.4, 65 + i * 4.2, 2.8);
  for (const depth of [73.4, 81.8]) lowGate(e, 0, 8.4, depth, 7);
  solid(e, 0, 8.4, 100, 24, 22, { checkpoint: [2.5, 8], turn: f.yaw });
  cornerSign(e, 8.4, 109.5);

  // Last leg: ring three cowbells to get a bridge, then a wheel, and up around the summit
  ice(f, 0, 0.6, 16.5, 3.4, 3.4);
  solid(f, 0, 1.5, 30, 18, 18, { checkpoint: [2.5, 6.5] });
  ice(f, -13, 3.3, 27, 3.2, 3.2);
  cracked(f, -18, 5.1, 31, 3);
  solid(f, -23.5, 6.9, 35, 4.5, 4.5);
  ice(f, 14.5, 2, 30, 3.4, 3.4, { move: { axis: 'along', amp: 5, speed: 1.1 } });
  solid(f, 22, 3, 30, 4.5, 4.5);
  f.mound(7.3, 3.7, 26.5, 3, 3, 1.5);
  f.mound(6.5, 5.9, 33, 4.5, 4, 1.5);
  cowbells(f, [[-23.5, 6.9, 35], [22, 3, 30], [6.5, 5.9, 33]],
    [-2.5, 2.5, -2.5, 2.5, 0].map((x, i) => ice(f, x, 1.8 + i * 0.3, 42.5 + i * 5, 3.4, 3.4)));
  solid(f, 0, 3, 73, 20, 14, { checkpoint: [2.5, 4.5] });
  bigWheel(f, 0, 8, 89.5, 5.5, 5, 0.6);
  solid(f, 0, 13, 112, 28, 26, { checkpoint: [2.5, 11.5] });
  const summit = tower(f, 13, 112, 14, 10, ledges(f, ['snow', 'ice', 'snow', 'cracked']));
  peaksTop = f.ahead(93, summit);

  plant(a, pineShape, [[-11, 0, 4], [-12, 0, 13], [-6, 0, 15], [12.5, 0, 3.5], [12.6, 0, 16], [-8, 4.2, 69], [8, 4.2, 69.5], [-10, 11, 128], [-10, 11, 146], [-10, 11, 200], [-10, 11, 218]]);
  plant(b, pineShape, [[-11, 11, 56], [11, 11, 57], [5.5, 18.4, 88], [-10, 20, 137], [-10, 20, 119], [-10, 20, 191], [-10, 20, 209]]);
  plant(c, pineShape, [[-10, 17, 75], [10.5, 17, 74.5], [-10, 20.2, 113], [10, 20.2, 95], [-10, 20.2, 185]]);
  plant(d, pineShape, [[-11, 20.2, 53], [11, 20.2, 52.5], [-10, 29.2, 75], [10, 29.2, 75], [-9.5, 29.2, 91], [9.5, 29.2, 91.5], [-11, 29.2, 161]]);
  plant(e, pineShape, [[8, 8.4, 60], [-8, 8.4, 50], [-10, 8.4, 109]]);
  plant(f, pineShape, [[-7.5, 1.5, 23], [8, 3, 78], [-12.3, 13, 101], [12.3, 13, 101], [-12.3, 13, 123], [12.3, 13, 123]]);

  // A snow cow by the first field
  const [sx, sz] = a.spot(-7, 8.5);
  const snowCow = addMesh(merge([
    [blob(0.95, 0, 0.8, 0, 2), 0xf4f9ff], [blob(0.7, 0, 1.95, 0, 2), 0xf4f9ff], [blob(0.5, 0, 2.85, 0.05, 2), 0xf4f9ff],
    [blob(0.27, 0, 2.72, 0.42, 2, 0.7), 0xf3a6b0], [blob(0.06, 0.18, 3.0, 0.48), 0x222222], [blob(0.06, -0.18, 3.0, 0.48), 0x222222],
    [cone(0.08, 0.35, 0.25, 3.4, 0), 0xe8d9b0], [cone(0.08, 0.35, -0.25, 3.4, 0), 0xe8d9b0],
    [new THREE.TorusGeometry(0.46, 0.1, 8, 20).rotateX(Math.PI / 2).translate(0, 2.42, 0), 0xd9483b],
  ]), SMOOTH, sx, 0, sz, scene);
  snowCow.rotation.y = a.yaw - 0.4;
  platform(sx, 3.2, sz, 1.5, 1.5, { h: 3.2, hidden: true });

  addCans(peaks, a, [[7, 0.05, 9.5], [1, 2.8, 45.5], [20.5, 4.8, 64], [4, 9.4, 95.5], [8.5, 15.2, 141]]);
  addCans(peaks, a2, [[-2.6, 22.1, 15.6], [-2.5, 11, 31]]);
  addCans(peaks, b, [[-3, 11, 31.5], [3, 11, 46], [9, 14.2, 66], [4, 20.4, 113]]);
  addCans(peaks, b2, [[0, -0.8, 17.2], [1.5, 0.4, 46.4]]);
  addCans(peaks, c, [[-2, 18.2, 40.5], [7, 17, 82, 'low'], [10, 17, 90.5]]);
  addCans(peaks, c2, [[2.5, 3.6, 10.5], [-1, 2, 46.5]]);
  addCans(peaks, d, [[2.5, 20.2, 34.5], [10, 24.4, 65], [-9.5, 27, 67], [1.8, 29.2, 119]]);
  addCans(peaks, e, [[0, 13, 39.5], [8, 8.4, 52]]);
  addCans(peaks, f, [[-18, 5.1, 31], [0, 13, 123.8]]);
  addGoal(peaks, peaksTop, 0, 0, 17.5);

  stagePad(a, 6, 0, 2.6, null);
}
