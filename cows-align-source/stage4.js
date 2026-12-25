// ---------- Stage 4: The Milkworks ----------
const works = addStage({ place: 'The Milkworks', x: 0, z: 106.5, yaw: Math.PI, style: FACTORY, color: 0xffa3c8,
  flakes: { color: 0xffffff, way: -1 }, route: 'first', dev: 180, prize: 'Legen-dairy!' });
const puffs = [];   // steam out of the chimneys
{
  const a = works, b = a.turnRight(230, 12.6), c = b.turnRight(240, 6), d = c.turnRight(215, 20), e = d.turnRight(192, 12);
  const f = e.turnRight(175, -6), g = f.turnRight(152, 14), h = g.turnRight(135);
  const sign = (lane, x, top, depth, w, high, lines) => {
    const [sx, sz] = lane.spot(x, depth);
    makeSign(sx, lane.level + top + 1.8, sz, w, high, lines, lane.yaw, 1.3);
  };
  const beam = (lane, x, top, depth, w, long) => lane.land(x, top, depth, w, long, { h: 1.1, color: COPPER });   // a bridge

  // First leg: belts that help, belts that fight back, and belts that go sideways
  solid(a, 0, 0, 9, 28, 18);
  belt(a, 0, 0, 27, 5, 14, 'ahead');
  belt(a, 0, 0.6, 43, 5, 12, 'back');
  belt(a, 2, 1.6, 55, 9, 4.5, 'left');
  belt(a, -2, 2.8, 62, 9, 4.5, 'right');
  // Whipped cream to bounce on, first high up a wall and then from one to the next
  solid(a, 0, 3.4, 75, 22, 16, { checkpoint: [2.5, 6] });
  sign(a, -5.5, 3.4, 78.5, 4.6, 1.3, ['Cream bounces.', 'Hold Space: higher']);
  creamPad(a, 0, 4, 79);
  solid(a, 0, 9.4, 91, 16, 10);
  creamPad(a, -2, 9.2, 101);
  creamPad(a, 2.5, 9.8, 108.5);
  creamPad(a, -2, 10.4, 116);
  // Cheese presses over a belt
  solid(a, 0, 12.6, 128, 20, 14, { checkpoint: [2.5, 5] });
  belt(a, 0, 12.6, 151, 6, 30, 'ahead');
  [142, 151, 160].forEach((depth, i) => press(a, 0, 12.6, depth, 6, 4.4, i * 0.36 % 1));
  // Pails swinging over a narrow bridge
  solid(a, 0, 12.6, 174, 20, 14, { checkpoint: [2.5, 5] });
  beam(a, 0, 12.6, 199.5, 3, 35);
  [188, 195.5, 203, 210.5].forEach((depth, i) => pail(a, 0, 12.6, depth, { late: i * 1.3, speed: 1.7 + i % 2 * 0.3 }));
  solid(a, 0, 12.6, 230, 24, 22, { checkpoint: [2.5, 8], turn: b.yaw });
  cornerSign(a, 12.6, 239.5);

  // Second leg: blocks that swap at every jump
  sign(b, 6.5, 0, 9.5, 5, 1.3, ['Every jump swaps', 'the pink and blue blocks']);
  flipBlock(b, 1, 0, 0.4, 16.5);
  flipBlock(b, 0, 3, 1.6, 22.5);
  flipBlock(b, 1, -1, 2.8, 28.5);
  flipBlock(b, 0, -4, 4, 34.5);
  flipBlock(b, 1, 0, 5.2, 40.5);
  solid(b, 0, 6.2, 52, 18, 12, { checkpoint: [2.5, 4.5] });
  // Long ones that need a roll jump, and take the pails along
  flipBlock(b, 1, 0, 6.2, 66, 3, 6);
  flipBlock(b, 0, 0, 6.2, 80, 3, 6);
  flipBlock(b, 1, 0, 6.2, 94, 3, 6);
  solid(b, 0, 6.2, 108, 16, 12, { checkpoint: [2.5, 4.5] });
  // Milk can cannons. The second one turns: straight on, or to the can on the left.
  cannon(b, 0, 6.2, 110.5, [[0, 4, 147]]);
  solid(b, 0, 4, 149, 16, 12, { checkpoint: [2.5, 4.5] });
  cannon(b, 0, 4, 152, [[0, 6, 190], [-17, 6.4, 172]]);
  solid(b, -17, 6.4, 172, 6, 6);
  cannon(b, -17, 6.4, 174, [[-3, 6, 192]]);
  solid(b, 0, 6, 191, 18, 14, { checkpoint: [2.5, 5] });
  belt(b, 0, 6, 207.5, 4.5, 15, 'back');
  pail(b, 0, 6, 207.5, { speed: 2 });
  belt(b, 1.5, 6.6, 221.5, 9, 4.5, 'left');
  solid(b, 0, 6, 240, 24, 22, { checkpoint: [2.5, 8], turn: c.yaw });
  cornerSign(b, 6, 249.5);

  // Third leg: up on top of a press
  solid(c, 0, 0, 21, 16, 14);
  sign(c, -5.5, 0, 18, 3.8, 1, ['Ride the press up']);
  press(c, 0, 0, 24, 5, 5, 0, true);
  solid(c, 0, 6, 38, 14, 14, { checkpoint: [2.5, 5.5] });
  // Two belts next to each other that go opposite ways, with pails across both
  belt(c, -2.6, 6, 57, 4.2, 20, 'back');
  belt(c, 2.6, 6, 57, 4.2, 20, 'ahead');
  [52, 62].forEach((depth, i) => pail(c, 0, 6, depth, { late: i * 1.6, long: 6.5, speed: 1.6 }));
  solid(c, 0, 6, 75, 16, 12, { checkpoint: [2.5, 4.5] });
  creamPad(c, 0, 6.6, 78.5);
  // Small islands, each right below a press
  solid(c, 0, 12.4, 90, 14, 11, { checkpoint: [2.5, 4] });
  [102, 111, 120].forEach((depth, i) => {
    c.land([-3, 3, -3][i], 12.4, depth, 6.4, 5.4, { h: 1.4 });
    press(c, [-3, 3, -3][i], 12.4, depth, 4.6, 4.8, [0, 0.72, 0.44][i]);
  });
  solid(c, 0, 12.4, 134, 20, 15, { checkpoint: [2.5, 5.5] });
  // Up over belts that push to the side
  ['right', 'left', 'right', 'left'].forEach((way, i) => belt(c, i % 2 ? 2 : -2, 13.6 + i * 1.6, 146.5 + i * 7.5, 9, 4, way));
  creamPad(c, 0, 18.4, 177);
  creamPad(c, -4, 18.6, 185);
  creamPad(c, 2, 18.8, 193.5);
  solid(c, 0, 20, 215, 24, 22, { checkpoint: [2.5, 8], turn: d.yaw });
  solid(c, 0, 20, 201, 8, 5);
  cornerSign(c, 20, 224.5);

  // Fourth leg: fast belts down, with a long jump off the last one
  belt(d, 0, -0.6, 22, 5, 16, 'ahead');
  belt(d, 3, -3, 40, 5, 14, 'ahead');
  belt(d, -3, -5.4, 57, 5, 14, 'ahead');
  solid(d, 0, -7, 83, 18, 14, { checkpoint: [2.5, 5] });
  // Swapping blocks with pails in between
  [1, 0, 1, 0].forEach((side, i) => flipBlock(d, side, 0, -6.2 + i * 1.1, 96 + i * 7.2, 4));
  [99.6, 106.8, 114].forEach((depth, i) => pail(d, 0, -5.6 + i * 1.1, depth, { late: i * 2, speed: 1.6 }));
  solid(d, 0, -2, 128, 18, 12, { checkpoint: [2.5, 4.5] });
  // Up a zigzag of cream
  creamPad(d, 0, -1.4, 131.5);
  creamPad(d, 3.5, 3.6, 138.5);
  creamPad(d, -3.5, 8, 142.5);
  creamPad(d, 3, 12.4, 146.5);
  solid(d, 0, 14.4, 160, 14, 14, { checkpoint: [2.5, 5.5] });
  belt(d, 0, 13.4, 174, 5, 8, 'back');
  solid(d, 0, 12, 192, 24, 22, { checkpoint: [2.5, 8], turn: e.yaw });
  cornerSign(d, 12, 201.5);

  // Fifth leg: from can to can, high above the sea
  const perch = (x, top, depth) => solid(e, x, top, depth, 3.6, 3.6);
  cannon(e, 0, 0, 8, [[-6, 4, 45]]);
  perch(-6, 4, 45);
  cannon(e, -6, 4, 45, [[8, 2, 82], [-17, 4.4, 68]]);
  perch(8, 2, 82);
  solid(e, -17, 4.4, 68, 6, 6);
  cannon(e, -17, 4.4, 70, [[8, 2, 82]]);
  cannon(e, 8, 2, 82, [[0, -6, 118]]);
  solid(e, 0, -6, 120, 20, 16, { checkpoint: [2.5, 6] });
  // Against a belt, below presses
  belt(e, 0, -6, 140, 6, 22, 'back');
  [134, 140.5, 147].forEach((depth, i) => press(e, 0, -6, depth, 6, 3.6, i * 0.3));
  solid(e, 0, -6, 157.5, 14, 9, { checkpoint: [2.5, 3] });
  solid(e, 0, -6, 175, 24, 22, { checkpoint: [2.5, 8], turn: f.yaw });
  cornerSign(e, -6, 184.5);

  // Sixth leg: a bridge with walls that swap. A hop opens the next one.
  beam(f, 0, 0, 32, 5, 38);
  [1, 0, 1, 0, 1].forEach((side, i) => flipBlock(f, side, 0, 6, 20 + i * 6, 7, 1, 6));
  solid(f, 0, 0, 59, 16, 12, { checkpoint: [2.5, 4.5] });
  // Cream with pails in between
  [70, 78, 86].forEach((depth, i) => creamPad(f, [-1, 1, -1][i], 0.2 + i * 0.5, depth));
  [74, 82].forEach((depth, i) => pail(f, 0, 2.6, depth, { late: i * 1.6, speed: 1.5 }));
  // Two presses to ride up
  solid(f, 0, 2, 98, 16, 14, { checkpoint: [2.5, 5.5] });
  press(f, 0, 2, 102, 4.6, 4.6, 0, true);
  solid(f, 0, 8, 115, 14, 13);
  press(f, 0, 8, 119, 4.6, 4.6, 0.5, true);
  solid(f, 0, 14, 130, 14, 11, { checkpoint: [2.5, 4] });
  solid(f, 0, 14, 152, 24, 22, { checkpoint: [2.5, 8], turn: g.yaw });
  cornerSign(f, 14, 161.5);

  // Seventh leg: the whole production line, one belt after another
  belt(g, 0, 0, 27, 5.4, 26, 'ahead');
  [22, 33].forEach((depth, i) => press(g, 0, 0, depth, 5.4, 4.4, i * 0.5));
  belt(g, 0, 0, 57, 5.4, 24, 'ahead');
  [51, 58, 65].forEach((depth, i) => pail(g, 0, 0, depth, { late: i * 1.1, speed: 2 }));
  belt(g, 0, 0, 86, 5.4, 24, 'ahead');
  for (const depth of [81, 91]) g.land(0, 4.6, depth, 7.4, 1.4, { h: 3.35, color: 0xd9524a, cap: STEEL, capH: 0.2, fade: true });   // roll through
  solid(g, 0, 0, 107, 16, 12, { checkpoint: [2.5, 4.5] });
  flipBlock(g, 1, 0, 0, 118.5, 4);
  solid(g, 0, 0, 135, 24, 22, { checkpoint: [2.5, 8], turn: h.yaw });
  cornerSign(g, 0, 144.5);

  // Last leg: swapping blocks up to the biggest cannon, and a shot onto the giant cheese
  [[1, 2.5, 1.2], [0, -2.5, 2.6], [1, 2.5, 4], [0, -2.5, 5.4]].forEach(([side, x, top], i) => flipBlock(h, side, x, top, 17.5 + i * 6.2));
  solid(h, 0, 6.6, 48, 20, 16, { checkpoint: [2.5, 6] });
  cannon(h, 0, 6.6, 52, [[0, 20, 88]], 32);
  h.land(0, 20, 96, 24, 24, { h: 6, color: CHEESE, cap: null, r: 0.5, dust: 0xffcf4a });
  addGoal(works, h, 0, 20, 98);

  bottles(a, [[-12, 0, 3], [-12, 0, 5], [12, 0, 14], [9, 3.4, 69], [-9, 12.6, 133], [9, 12.6, 133.5], [-10, 12.6, 221], [-10, 12.6, 238.5]]);
  bottles(b, [[-7, 6.2, 47.5], [7.5, 6, 196], [-10, 6, 231], [-10, 6, 248.5]]);
  bottles(c, [[6.5, 0, 15.5], [-6.5, 6, 70.5], [9, 12.4, 128], [-10, 20, 206], [-10, 20, 223.5]]);
  bottles(d, [[-8, -7, 77.5], [8, -2, 123.5], [-6, 14.4, 154.5], [-10, 12, 183], [-10, 12, 200.5]]);
  bottles(e, [[-9, -6, 113.5], [-10, -6, 166], [-10, -6, 183.5]]);
  bottles(f, [[7, 0, 54.5], [-7, 2, 92.5], [-10, 14, 143], [-10, 14, 160.5]]);
  bottles(g, [[-7, 0, 102.5], [-10, 0, 126], [-10, 0, 143.5]]);
  bottles(h, [[-9, 6.6, 41.5], [9, 6.6, 41.5]]);

  addCans(works, a, [[-11, 0, 14], [-5.5, 2.8, 62], [9.5, 3.4, 81], [0, 9.4, 91], [0, 12.6, 146.5], [0, 12.6, 199.3]]);
  addCans(works, b, [[3, 1.6, 22.5], [0, 6.2, 80], [-17, 6.4, 170], [5, 6.6, 221.5]]);
  addCans(works, c, [[0, 6.2, 24], [2.6, 6, 57], [3, 12.4, 111], [-5, 16.8, 161.5]]);
  addCans(works, d, [[3, -3, 40], [0, -4, 110.4], [-3.5, 8.8, 142.5]]);
  addCans(works, e, [[-17, 4.4, 66], [0, -6, 143.7]]);
  addCans(works, f, [[0, 0, 35], [1, 0.7, 78], [5.5, 8, 111]]);
  addCans(works, g, [[0, 0, 57], [0, 0, 86]]);
  addCans(works, h, [[-2.5, 2.6, 23.7], [9, 20, 87]]);

  stagePad(a, 0, 0, 2.6, null);
  stagePad(h, 0, 20, 105.5, null);

  // The works in the middle: a tank as spotted as a cow, chimneys, and pipes out to the path
  const [mx, mz] = [-124, 230.5];
  tank(mx, mz, 15, 58, COWHIDE);
  for (const [x, z, r, top] of [[-26, 20, 6, 30], [25, 22, 7, 24], [28, -14, 5, 36]]) tank(mx + x, mz + z, r, top, mat(0xe4eaf1));
  for (const [x, z] of [[-20, -16], [-27, -10], [-20, -4]]) {
    const top = 96 + x + z;
    addMesh(new THREE.CylinderGeometry(1.5, 2.2, top - WATER_Y, 20), mat(0xd9524a), mx + x, (top + WATER_Y) / 2, mz + z, scene);
    addMesh(new THREE.TorusGeometry(1.6, 0.3, 8, 24).rotateX(Math.PI / 2), mat(0xffffff), mx + x, top, mz + z, scene);
    for (let i = 0; i < 7; i++) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffffff, transparent: true, depthWrite: false }));
      scene.add(sprite);
      puffs.push({ sprite, x: mx + x, y: top, z: mz + z, late: i / 7 });
    }
  }
  for (const [lane, depth, under] of [[e, 120, -9], [f, 98, -1.5], [g, 107, -3], [h, 48, 3]]) {
    const [px, pz] = lane.spot(0, depth), y = lane.level + under, sideways = Math.abs(Math.sin(lane.yaw)) > 0.5;
    pipe(sideways ? px : mx, sideways ? mz : pz, px, pz, y, 1.1);
    if (sideways) pipe(px, mz, mx, mz, y, 1.1); else pipe(mx, pz, mx, mz, y, 1.1);
  }
  // Two tanks at the front, where the square can see them
  for (const s of [-1, 1]) {
    const [tx, tz] = a.spot(s * 19, 8);
    tank(tx, tz, 4.4, 9, COWHIDE);
  }
}
stagePad(volcanoTop, 4, 10.1, 41, works);

