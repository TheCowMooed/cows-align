// ---------- Stage 3: Mount Moocano ----------
const volcano = addStage({ place: 'Mount Moocano', x: 84, z: 22.5, yaw: -Math.PI / 2, style: ASHY, color: 0xffa25e,
  flakes: { color: 0xff7a24, way: -1 }, route: 'twisty', dev: 180, prize: 'Well Done' });
const smoke = [];
let volcanoTop;   // its summit
let crater;
{
  const a = volcano, b = a.turnRight(245), c = b.turnRight(255), d = c.turnRight(231);
  const e = d.turnRight(215, 31), f = e.turnRight(160, 5), g = f.turnRight(165, 4), h = g.turnRight(116, 0);
  const mound = (lane, x, top, depth, size, base) => lane.mound(x, top, depth, size, size, base, { look: pillars, turf: null, dust: 0xa39599 });
  // Ledges of a tower. Some crumble, and `hot` ones have a fire jet in the middle.
  const ledges = (lane, weak, hot) => (i, x, top, depth) => {
    if (hot.includes(i)) fireRow(lane, top, depth, [x], i * 0.3 % 1);
    return weak.includes(i) ? crumbly(lane, x, top, depth, 3) : lane.land(x, top, depth, 3, 3, { h: 0.9 });
  };

  // First leg: stones that sink into a lava lake
  solid(a, 0, 0, 8, 30, 16);
  lavaLake(a, -1.3, 16, 52, 26);
  sinking(a, -2, 0, 20.8, 3.4);
  sinking(a, 3, 0, 27.6, 3.4);
  sinking(a, -1.5, 0, 34.4, 3.4);
  pillar(a, 4, 0.6, 41, 3);
  sinking(a, 0, 0.4, 47.6, 3.4);
  // A cliff that only a steam vent gets the cow up, and another vent to try it on the left
  solid(a, 0, 1.2, 61, 26, 18, { checkpoint: [2.5, 7] });
  steamVent(a, 0, 1.2, 65.5);
  mound(a, -9, 6.2, 57, 3, 1.2);
  steamVent(a, -9, 1.2, 62);
  // A causeway with rows of fire jets
  solid(a, 0, 6.6, 76, 24, 12, { checkpoint: [2.5, 4.5] });
  solid(a, 0, 6.6, 98, 7, 32);
  [88, 94.5, 101, 107.5].forEach((depth, i) => fireRow(a, 6.6, depth, [-2.3, 0, 2.3], i * 0.35 % 1));
  solid(a, 0, 6.6, 125, 24, 22, { checkpoint: [2.5, 8] });
  // Boulders, then a raft between sinking stones
  const a2 = a.ahead(136, 6.6);
  ballRun(a2, 0, 0, 40, 9, [13, 26], BOULDERS);
  solid(a2, 0, 0, 48, 22, 16, { checkpoint: [6, 4] });
  lavaLake(a2, -1.3, 56, 98, 24);
  sinking(a2, -3, 0, 59.5, 3);
  raft(a2, 0, 0.6, 66.5, 3.4, { axis: 'across', amp: 4.5, speed: 1.2 });
  sinking(a2, -2.5, 0.8, 73, 3);
  pillar(a2, 3, 1.6, 79.5, 3);
  crumbly(a2, -2, 1.2, 85.5, 2.8);
  crumbly(a2, 2.5, 0.8, 91.5, 2.8);
  solid(a, 0, 6.6, 245, 24, 22, { checkpoint: [2.5, 8], turn: b.yaw });
  cornerSign(a, 6.6, 254.5);

  // Second leg: up basalt pillars. The one with a vent throws the cow to the last.
  lavaLake(b, 4.4, 12, 50, 26);
  pillar(b, -3, 8, 17.5, 2.6);
  pillar(b, 3.2, 10, 23.2, 2.6);
  pillar(b, -2.5, 12, 29, 2.6);
  pillar(b, 3, 11, 36, 3.6);
  steamVent(b, 3, 11, 36);
  pillar(b, -1.5, 15.8, 43.5, 4);
  solid(b, 0, 14, 58, 22, 16, { checkpoint: [2.5, 6] });
  // More sinking stones, smaller now, then fire again
  lavaLake(b, 13, 66, 97, 24);
  [-3, 2.5, -2.5, 2.5].forEach((x, i) => sinking(b, x, 14 + i * 0.3, 70.8 + i * 6.4, 2.8));
  solid(b, 0, 16, 104, 9, 14, { checkpoint: [2.5, 5.5] });
  fireRow(b, 16, 102.5, [-3.3, -1.1, 1.1, 3.3], 0);
  fireRow(b, 16, 107.5, [-3.3, -1.1, 1.1, 3.3], 0.5);
  solid(b, 0, 16, 126, 24, 22, { checkpoint: [2.5, 8] });
  // Up around a tower. The vent on top is for a very long dive, and the pillars on the left are the slow way down.
  const b2 = b.ahead(137, 16);
  lavaLake(b2, -3, 0, 40, 26);
  tower(b2, 0, 13, 8, 10, ledges(b2, [1, 5, 8], [3]), { look: pillars, turf: null, dust: 0xa39599, checkpoint: [2.6, 2.6] });
  steamVent(b2, 0, 22.1, 15);
  pillar(b2, -6.5, 15, 23.5, 3);
  pillar(b2, -5, 8, 31.5, 3);
  solid(b2, 0, 1, 48, 20, 16, { checkpoint: [2.5, 6] });
  // Steps with fire on each
  [3, 5, 7].forEach((top, i) => {
    solid(b2, 0, top, 61.5 + i * 11, 8, 11);
    fireRow(b2, top, 62.5 + i * 11, [-2.7, -0.9, 0.9, 2.7], i * 0.35);
  });
  lavaLake(b2, -2, 89, 107, 22);
  raft(b2, 0, 5.4, 94.5, 3.4, { axis: 'across', amp: 4, speed: 1.2 });
  crumbly(b2, -2, 3.4, 101.5, 2.8);
  solid(b, 0, 16, 255, 24, 22, { checkpoint: [2.5, 8], turn: c.yaw });
  cornerSign(b, 16, 264.5);

  // Third leg: rafts, a tunnel with fire at both ends, and a cliff with a vent
  lavaLake(c, 14.2, 12, 33, 24);
  raft(c, 0, 16.2, 17.5, 3.4, { axis: 'across', amp: 5, speed: 1.2 });
  raft(c, 0, 16.6, 26, 3.4, { axis: 'across', amp: -5, speed: 1.2 });
  solid(c, 0, 16.6, 44, 24, 22, { checkpoint: [2.5, 9] });
  ridge(c, 24, 16.6, 43, 7, -6, BASALT);
  fireRow(c, 16.6, 38.3, [-7, -5], 0);
  fireRow(c, 16.6, 47.7, [-7, -5], 0.6);
  steamVent(c, 6, 16.6, 51.5);
  solid(c, 0, 22, 64, 22, 18, { checkpoint: [2.5, 7] });
  // A gap for a dive out of the steam, or a long jump into a dive. The slow way is the raft.
  steamVent(c, 0, 22, 71.2);
  raft(c, -6.5, 22.2, 79.5, 3.2, { axis: 'along', amp: 3, speed: 0.9 });
  solid(c, 0, 23.4, 97, 24, 22, { checkpoint: [2.5, 8] });
  // Crumbling rock and a lift, then down steps with fire on each
  const c2 = c.ahead(108, 23.4);
  lavaLake(c2, -2, 0, 40, 26);
  pillar(c2, -3, 0.8, 5.5, 3);
  crumbly(c2, 2.5, 1.8, 11.5, 2.8);
  crumbly(c2, -2.5, 2.8, 17.5, 2.8);
  crumbly(c2, 2.5, 3.8, 23.5, 2.8);
  pillar(c2, 0, 4.6, 29.8, 4.6);
  fireRow(c2, 4.6, 29.8, [0], 0.3);
  raft(c2, 0, 5.8, 36.1, 3.2, { axis: 'up', amp: 1.8, speed: 1.3 });
  solid(c2, 0, 7, 47, 22, 14, { checkpoint: [2.5, 4.5] });
  [4.6, 2.3, 0].forEach((top, i) => {
    solid(c2, 0, top, 58 + i * 8, 9, 8);
    fireRow(c2, top, 58.5 + i * 8, [-3.3, -1.1, 1.1, 3.3], i * 0.35);
  });
  // Sinking stones, and a vent to a high pillar
  lavaLake(c2, -2, 78, 112, 24);
  sinking(c2, -3, 0.3, 82, 3);
  sinking(c2, 3, 0.7, 88, 3);
  pillar(c2, -2, 1.2, 94.5, 3.4);
  steamVent(c2, -2, 1.2, 94.5);
  pillar(c2, 3, 6.4, 101.5, 3.4);
  crumbly(c2, -1, 3.5, 107.3, 2.8);
  solid(c, 0, 23.4, 231, 24, 22, { checkpoint: [2.5, 8], turn: d.yaw });
  cornerSign(c, 23.4, 240.5);

  // Fourth leg: a bit of everything
  lavaLake(d, 21.6, 12, 43, 26);
  sinking(d, -3, 23.4, 17, 3);
  pillar(d, 3, 25, 23, 2.6);
  pillar(d, -2.5, 24.4, 30, 3.6);
  steamVent(d, -2.5, 24.4, 30);
  pillar(d, 3, 29.4, 36.5, 3.4);
  solid(d, 0, 27, 52, 26, 18, { checkpoint: [2.5, 7] });
  const d2 = d.ahead(61, 27);
  lavaLake(d2, -2, 0, 44, 26);
  // Rings of tall fire that goes all the way around: run around with it
  solid(d2, 0, 1.9, 8.25, 9.5, 9.5);
  fireRing(d2, 0, 1.9, 8.25, 1, 1.7);
  solid(d2, 3, 4.1, 21.75, 9.5, 9.5);
  fireRing(d2, 3, 4.1, 21.75, 2, -1.3);
  solid(d2, -3, 6.3, 35.25, 9.5, 9.5);
  fireRing(d2, -3, 6.3, 35.25, 2, 1.6);
  solid(d2, 0, 8.4, 52, 22, 16, { checkpoint: [2.5, 6] });
  // Boulders on a narrower run
  ballRun(d2, 8.4, 60, 98, 8, [70, 79, 88], BOULDERS);
  solid(d2, 0, 8.4, 106, 22, 16, { checkpoint: [6, 4.5] });
  lavaLake(d2, -1, 114, 143, 24);
  raft(d2, 0, 8, 120.5, 3.4, { axis: 'along', amp: 2.5, speed: 1 });
  pillar(d2, 0, 6.6, 129.5, 4);
  crumbly(d2, -3, 5.6, 134.5, 2.8);
  crumbly(d2, 1.5, 4.8, 139, 2.8);
  solid(d, 0, 31, 215, 24, 22, { checkpoint: [2.5, 8], turn: e.yaw });
  cornerSign(d, 31, 224.5);

  // Fifth leg: fire, and two cliffs with vents
  solid(e, 0, 0, 21, 8, 18);
  fireRow(e, 0, 17, [-2.7, -0.9, 0.9, 2.7], 0);
  fireRow(e, 0, 22, [-2.7, -0.9, 0.9, 2.7], 0.5);
  steamVent(e, 0, 0, 26.5);
  solid(e, 0, 5.4, 40, 22, 20, { checkpoint: [2.5, 8] });
  ridge(e, 22, 5.4, 40.5, 7, 6, BASALT);
  fireRow(e, 5.4, 35.8, [5, 7], 0);
  fireRow(e, 5.4, 45.2, [5, 7], 0.6);
  steamVent(e, -5, 5.4, 47.2);
  solid(e, 0, 10.8, 57, 18, 14, { checkpoint: [2.5, 4.5] });
  // Down across a lava lake to another gap for a dive out of the steam, or the raft
  lavaLake(e, -1, 64, 122, 26);
  raft(e, 0, 9.6, 71.5, 3.4, { axis: 'along', amp: 2.5, speed: 1.1 });
  pillar(e, 0, 8.4, 80.5, 4);
  [-4, 0, 4].forEach((x, i) => crumbly(e, x, 7.8 - i * 0.6, 87 + i * 5.5, 2.8));
  pillar(e, 0, 6, 105, 4);
  steamVent(e, 0, 6, 105);
  raft(e, -6, 5.6, 114.5, 3.2, { axis: 'along', amp: 4, speed: 0.9 });
  solid(e, 0, 5, 130, 20, 16, { checkpoint: [2.5, 6] });
  lavaLake(e, 3, 138, 149, 20);
  raft(e, 0, 5, 143.5, 3.4, { axis: 'across', amp: 4, speed: 1.3 });
  solid(e, 0, 5, 160, 24, 22, { checkpoint: [2.5, 8], turn: f.yaw });
  cornerSign(e, 5, 169.5);

  // Sixth leg: stairs of sinking stones, and a taller tower with lava rising around it
  lavaLake(f, -1, 12, 46, 26);
  [-3, 3, -3, 3].forEach((x, i) => sinking(f, x, 0.6 + i * 1.2, 16.5 + i * 5.5, 3));
  pillar(f, 0, 5.2, 40, 4);
  solid(f, 0, 6, 54, 22, 16, { checkpoint: [2.5, 6] });
  const rungs = [], rung = ledges(f, [2, 6, 8, 10], [4, 7]);
  flood(lavaLake(f, 2, 62, 82.6, 26, 30), rungs, 26);
  lavaLake(f, 2, 82.6, 107, 26);
  tower(f, 6, 75, 8, 12, (...at) => rungs.push(rung(...at)), { look: pillars, turf: null, dust: 0xa39599, checkpoint: [2.6, 2.6] });
  pillar(f, -4, 23, 86.5, 3);
  pillar(f, 3, 15, 94.5, 3);
  pillar(f, -3, 8.5, 101.5, 3);
  solid(f, 0, 4, 114, 20, 14, { checkpoint: [2.5, 4.5] });
  // A narrow causeway with more fire
  solid(f, 0, 4, 137.5, 6, 33);
  [127, 133.5, 140, 146.5].forEach((depth, i) => fireRow(f, 4, depth, [-2, 0, 2], i * 0.35 % 1));
  solid(f, 0, 4, 165, 24, 22, { checkpoint: [2.5, 8], turn: g.yaw });
  cornerSign(f, 4, 174.5);

  // Seventh leg: a chili pepper makes the cow too hot to burn, for a race over the lava itself.
  // Rock in the way: first with gaps on the right, the left and in the middle.
  const rocks = (x, depth, w) => g.land(x, 2.4, depth, w, 2.4, { h: 5, look: pillars, turf: null, dust: 0xa39599 });
  pepper(g, 0, 0, 9);
  lavaLake(g, -1.6, 12, 105, 26);
  rocks(-5, 22, 16);
  rocks(5, 33, 16);
  rocks(-8, 44, 10);
  rocks(8, 44, 10);
  // The second pepper, a low gap to roll through, one more wall, and two to jump over
  solid(g, 0, 0, 56, 14, 10, { checkpoint: [2.5, 3] });
  pepper(g, 0, 0, 59);
  ridge(g, 26, -1.6, 70, 4, 7, BASALT);
  rocks(5, 81, 16);
  for (const depth of [90, 97]) g.land(0, 0.4, depth, 26, 1.4, { h: 3 });
  solid(g, 0, 0, 116, 24, 22, { checkpoint: [2.5, 8], turn: h.yaw });
  cornerSign(g, 0, 125.5);

  // Last leg: three rings of fire to get past, then up the side of the mountain
  solid(h, 0, 0, 29, 9, 34);
  [[18, 1, 2], [29, 2, -1.4], [40, 2, 1.8]].forEach(([depth, arms, speed]) => fireRing(h, 0, 0, depth, arms, speed));
  const top = h.ahead(46);
  solid(top, 0, 0, 9, 26, 18, { checkpoint: [2.5, 6] });
  mound(top, 9, 2.5, 7, 3.6, 0);
  mound(top, 9.5, 5, 14, 3.2, 0);
  raft(top, 0, 6, 13.5, 3.4, { axis: 'across', amp: 4.5, speed: 1.1 });
  mound(top, -9.5, 7.9, 13.5, 3.2, 0);
  // The crater, with the grass on an island in the middle
  solid(top, 0, 10.1, 21, 26, 6, { checkpoint: [2.5, 1] });
  solid(top, 0, 10.1, 41, 26, 6);
  for (const s of [-1, 1]) solid(top, s * 10, 10.1, 31, 6, 14);
  lavaLake(top, 8.4, 24, 38, 14);
  solid(top, 0, 10.1, 31, 5, 5);
  fireSquare(top, 0, 8.4, 31, 4.75, 5, 9);

  plant(a, palmShape, [[-12.5, 0, 3], [12.5, 0, 12.5], [-12, 0, 13], [12.6, 0, 3.5], [10.5, 1.2, 55], [-10.5, 6.6, 73], [10.5, 6.6, 79], [-10, 6.6, 117], [-10, 6.6, 133.5], [-9, 6.6, 190], [-10, 6.6, 237], [-10, 6.6, 253.5]]);
  plant(b, palmShape, [[9, 14, 53], [-9, 14, 64], [-10, 16, 118], [-10, 16, 134.5], [8.5, 17, 191], [-10, 16, 247], [-10, 16, 263.5]]);
  plant(c, palmShape, [[10, 16.6, 35], [9, 22, 58], [-9, 22, 70], [-10, 23.4, 89], [-10, 23.4, 106], [9, 30.4, 160], [-10, 23.4, 223], [-10, 23.4, 239.5]]);
  plant(d, palmShape, [[-11, 27, 46], [11.5, 27, 45], [-9, 35.4, 107], [9, 35.4, 172], [-10, 31, 207], [-10, 31, 223.5]]);
  plant(e, palmShape, [[-9, 5.4, 32], [7.5, 10.8, 62], [8, 5, 125], [-10, 5, 152], [-10, 5, 168.5]]);
  plant(f, palmShape, [[9, 6, 48], [-8.5, 4, 119], [-10, 4, 157], [-10, 4, 173.5]]);
  plant(g, palmShape, [[-10, 0, 108], [-10, 0, 124.5]]);
  plant(top, palmShape, [[-11, 0, 3], [11.5, 0, 2.5], [-11, 10.1, 41.5], [11, 10.1, 41.5]]);

  addCans(volcano, a, [[-10, 0, 8.5], [4, 0.6, 41], [-9, 6.2, 57], [-2.4, 6.6, 97.7]]);
  addCans(volcano, a2, [[-2.8, 0, 20], [3, 1.6, 79.5]]);
  addCans(volcano, b, [[-2.5, 12, 29], [8, 14, 60], [0, 16, 105]]);
  addCans(volcano, b2, [[-6.5, 15, 23.5], [0, 5, 75.8]]);
  addCans(volcano, c, [[-6, 16.6, 43, 'low'], [9.5, 16.6, 50.5], [9, 22, 67]]);
  addCans(volcano, c2, [[2.5, 3.8, 23.5], [3, 6.4, 101.5]]);
  addCans(volcano, d, [[3, 29.4, 36.5], [-9, 27, 48]]);
  addCans(volcano, d2, [[6.6, 4.1, 25.3], [2.5, 8.4, 74.5]]);
  addCans(volcano, e, [[6, 5.4, 40.5, 'low'], [0, 7.2, 92.5]]);
  addCans(volcano, f, [[-2.6, 32.3, 77.6], [-3, 8.5, 101.5]]);
  addCans(volcano, g, [[-9, -1.6, 38], [9, -1.6, 76]]);
  addCans(volcano, top, [[9.5, 5, 14], [10, 10.1, 31]]);
  addGoal(volcano, top, 0, 10.1, 31);

  stagePad(a, 0, 0, 2.6, null);
  stagePad(top, -4, 10.1, 41, null);
  volcanoTop = top;

  // Lava running down the side that faces the square, and smoke out of the crater
  const [cx, cz] = top.spot(0, 31), [fx, fz] = top.spot(-13, 31), rim = top.level + 10.1;
  box(0.5, rim - WATER_Y, 5, LAVA, fx, (rim + WATER_Y) / 2 + 0.03, fz, scene, 0.2);
  crater = { x: cx, y: top.level + 8.4, z: cz };
  for (let i = 0; i < 16; i++) {
    const puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0x6f6669, transparent: true, depthWrite: false }));
    scene.add(puff);
    smoke.push(puff);
  }
}
// From each summit back to the square, and on to the next stage
stagePad(hillsTop, 4, 26.8, 94.5, peaks);
stagePad(peaksTop, -4, 0, 22.2, null);
stagePad(peaksTop, 4, 0, 22.2, volcano);
