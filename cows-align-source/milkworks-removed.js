// ---------- Stage 4: The Milkworks ----------
// Every move but the spring jump, together with the machines of the factory
const works = addStage({ place: 'The Milkworks', x: 0, z: 106.5, yaw: Math.PI, style: FACTORY, color: 0xffa3c8,
  flakes: { color: 0xffffff, way: -1 }, route: 'churned', dev: 150, prize: 'Legen-dairy!' });
const puffs = [];   // steam out of the chimneys
{
  const a = works, b = a.turnRight(215), c = b.turnRight(215), d = c.turnRight(190), e = d.turnRight(165), f = e.turnRight(140);
  const sign = (lane, x, top, depth, w, high, lines) => {
    const [sx, sz] = lane.spot(x, depth);
    makeSign(sx, lane.level + top + 1.8, sz, w, high, lines, lane.yaw, 1.3);
  };
  const beam = (lane, x, top, depth, w, long) => lane.land(x, top, depth, w, long, { h: 1.1, color: COPPER });   // a bridge

  // First leg: a belt that makes a kick go farther, and belts that go sideways
  solid(a, 0, 0, 9, 28, 18);
  sign(a, -6.5, 0, 15, 4.6, 1.3, ['Belts push', 'your jumps too']);
  belt(a, 0, 0, 27, 5, 14, 'ahead');
  solid(a, 0, 0, 51, 10, 12);
  belt(a, 2, 1.2, 64, 9, 4.5, 'left');
  belt(a, -2, 2.4, 71, 9, 4.5, 'right');
  // Whipped cream to bounce on, with a milk boost on top of the bounce, and then from one to the next
  solid(a, 0, 3.4, 85, 22, 16, { checkpoint: [2.5, 6] });
  sign(a, -6.5, 3.4, 89.5, 5.4, 1.3, ['Hold Space on cream,', 'then milk boost']);
  creamPad(a, 0, 4, 89);
  solid(a, 0, 12.2, 99, 14, 12);
  creamPad(a, -2, 12, 112);
  creamPad(a, 2.5, 12.6, 120.25);
  creamPad(a, -2, 13.2, 128.5);
  // Against a belt, below presses
  solid(a, 0, 14, 143, 20, 14, { checkpoint: [2.5, 5] });
  belt(a, 0, 14, 161, 6, 22, 'back');
  [155, 161.5, 168].forEach((depth, i) => press(a, 0, 14, depth, 6, 3.6, i * 0.3));
  // Pails swinging over a narrow bridge
  solid(a, 0, 14, 176, 12, 8);
  beam(a, 0, 14, 191.75, 3, 23.5);
  [184.5, 191.5, 198.5].forEach((depth, i) => pail(a, 0, 14, depth, { late: i * 1.3, speed: 1.7 + i % 2 * 0.3 }));
  solid(a, 0, 14, 215, 24, 23, { checkpoint: [2.5, 8.5], turn: b.yaw });

  // Second leg: blocks that swap at every jump: small steps, one that takes a milk boost, and one that takes a kick
  sign(b, 6.5, 14, 9.5, 5, 1.3, ['Every jump swaps', 'the pink and blue blocks']);
  flipBlock(b, 1, 0, 14.4, 16.5);
  flipBlock(b, 0, 3, 15.6, 22.5);
  flipBlock(b, 1, -1, 16.8, 28.5);
  flipBlock(b, 0, 0, 19.9, 36, 4);
  flipBlock(b, 1, 0, 19.9, 49, 4, 6);
  solid(b, 0, 20.2, 63, 18, 12, { checkpoint: [2.5, 4.5] });
  // Milk can cannons. The second one turns: straight on, or to the can on the left.
  cannon(b, 0, 20.2, 65.5, [[0, 18, 102]]);
  solid(b, 0, 18, 104, 16, 12);
  cannon(b, 0, 18, 107, [[0, 20, 145], [-17, 20.4, 127]]);
  solid(b, -17, 20.4, 127, 6, 6);
  cannon(b, -17, 20.4, 129, [[-3, 20, 147]]);
  solid(b, 0, 20, 146, 18, 14, { checkpoint: [2.5, 5] });
  // Two big churn wheels to ride up
  bigWheel(b, 0, 21.5, 164, 6, 6, 0.55);
  bigWheel(b, 0, 26.5, 180.5, 6, 6, 0.55);
  solid(b, 0, 30, 196.75, 10, 13.5);
  solid(b, 0, 30, 215, 24, 23, { checkpoint: [2.5, 8.5], turn: c.yaw });

  // Third leg: up on top of a press, and a milk boost from there
  solid(c, 0, 30, 21, 16, 14);
  sign(c, -5.5, 30, 18, 3.8, 1, ['Ride the press up']);
  press(c, 0, 30, 24, 5, 5, 0, true);
  solid(c, 0, 39.3, 38, 14, 14, { checkpoint: [2.5, 5.5] });
  // Two belts next to each other that go opposite ways, with pails across both
  belt(c, -2.6, 39.3, 57, 4.2, 20, 'back');
  belt(c, 2.6, 39.3, 57, 4.2, 20, 'ahead');
  [52, 62].forEach((depth, i) => pail(c, 0, 39.3, depth, { late: i * 1.6, long: 6.5, speed: 1.6 }));
  solid(c, 0, 39.3, 75, 16, 12, { checkpoint: [2.5, 4.5] });
  // Small islands, each right below a press
  [88, 97, 106].forEach((depth, i) => {
    c.land([-3, 3, -3][i], 39.3, depth, 6.4, 5.4, { h: 1.4 });
    press(c, [-3, 3, -3][i], 39.3, depth, 4.6, 4.8, [0, 0.72, 0.44][i]);
  });
  solid(c, 0, 39.3, 120, 20, 15, { checkpoint: [2.5, 5.5] });
  // A bridge with walls that swap. A hop opens the next one.
  beam(c, 0, 39.3, 149, 5, 43);
  [1, 0, 1, 0, 1].forEach((side, i) => flipBlock(c, side, 0, 45.3, 136 + i * 6, 7, 1, 6));
  solid(c, 0, 39.3, 190, 24, 23, { checkpoint: [2.5, 8.5], turn: d.yaw });

  // Fourth leg: fast belts down, with a long jump off the last one
  belt(d, 0, 38.7, 22, 5, 16, 'ahead');
  belt(d, 3, 36.3, 40, 5, 14, 'ahead');
  belt(d, -3, 33.9, 57, 5, 14, 'ahead');
  solid(d, 0, 32.3, 83, 18, 14, { checkpoint: [2.5, 5] });
  // Swapping blocks with pails in between
  [1, 0, 1, 0].forEach((side, i) => flipBlock(d, side, 0, 33.1 + i * 1.1, 96 + i * 7.2, 4));
  [99.6, 106.8, 114].forEach((depth, i) => pail(d, 0, 33.7 + i * 1.1, depth, { late: i * 2, speed: 1.6 }));
  solid(d, 0, 37.3, 130, 18, 16, { checkpoint: [2.5, 6] });
  // A gap for a kick, a dive and a milk boost, past one more pail
  pail(d, 0, 37.3, 145.75, { speed: 1.5 });
  solid(d, 0, 37.3, 165, 24, 23, { checkpoint: [2.5, 8.5], turn: e.yaw });

  // Fifth leg: the whole production line, one belt after another
  belt(e, 0, 37.3, 27, 5.4, 26, 'ahead');
  [22, 33].forEach((depth, i) => press(e, 0, 37.3, depth, 5.4, 4.4, i * 0.5));
  belt(e, 0, 37.3, 57, 5.4, 24, 'ahead');
  [51, 58, 65].forEach((depth, i) => pail(e, 0, 37.3, depth, { late: i * 1.1, speed: 2 }));
  belt(e, 0, 37.3, 86, 5.4, 24, 'ahead');
  for (const depth of [81, 91]) e.land(0, 41.9, depth, 7.4, 1.4, { h: 3.35, color: 0xd9524a, cap: STEEL, capH: 0.2, fade: true });   // roll through
  solid(e, 0, 37.3, 107, 16, 12, { checkpoint: [2.5, 4.5] });
  flipBlock(e, 1, 0, 37.3, 118.5, 4);
  solid(e, 0, 37.3, 140, 24, 23, { checkpoint: [2.5, 8.5], turn: f.yaw });

  // Last leg: cream with pails in between, swapping blocks up to the biggest cannon, and a shot onto the giant cheese
  [20, 28, 36].forEach((depth, i) => creamPad(f, [-1, 1, -1][i], 37.5 + i * 0.5, depth));
  [24, 32].forEach((depth, i) => pail(f, 0, 39.9, depth, { late: i * 1.6, speed: 1.5 }));
  solid(f, 0, 39.3, 50, 16, 16, { checkpoint: [2.5, 6] });
  flipBlock(f, 1, 2.5, 40.5, 63.7);
  flipBlock(f, 0, -2.5, 41.9, 69.9);
  flipBlock(f, 1, 0, 45, 77.3);
  solid(f, 0, 45.6, 91, 20, 16, { checkpoint: [2.5, 6] });
  cannon(f, 0, 45.6, 95, [[0, 59, 131]], 32);
  f.land(0, 59, 139, 24, 24, { h: 6, color: CHEESE, cap: null, r: 0.5, dust: 0xffcf4a });
  addGoal(works, f, 0, 59, 141);

  bottles(a, [[-12, 0, 3], [-12, 0, 5], [12, 0, 14], [9, 3.4, 79], [-9, 14, 148], [-10, 14, 206], [-10, 14, 223.5]]);
  bottles(b, [[-7, 20.2, 58.5], [7.5, 20, 151], [-10, 30, 206], [-10, 30, 223.5]]);
  bottles(c, [[6.5, 30, 15.5], [-6.5, 39.3, 70.5], [9, 39.3, 114], [-10, 39.3, 181.5], [-10, 39.3, 198.5]]);
  bottles(d, [[-8, 32.3, 77.5], [8, 37.3, 124], [-10, 37.3, 156], [-10, 37.3, 173.5]]);
  bottles(e, [[-7, 37.3, 102.5], [-10, 37.3, 131], [-10, 37.3, 148.5]]);
  bottles(f, [[7, 39.3, 44], [-9, 45.6, 84.5], [9, 45.6, 84.5]]);

  addCans(works, a, [[-11, 0, 9], [0, 0, 53], [-5.5, 2.4, 71], [9.5, 3.4, 90], [5, 12.2, 101], [0, 14, 158.3], [0, 14, 188]]);
  addCans(works, b, [[3, 15.6, 22.5], [0, 19.9, 49], [-17, 20.4, 125], [3.5, 30, 199]]);
  addCans(works, c, [[0, 36.2, 24], [2.6, 39.3, 57], [3, 39.3, 97], [0, 39.3, 151]]);
  addCans(works, d, [[3, 36.3, 40], [0, 35.3, 110.4], [-7, 37.3, 127]]);
  addCans(works, e, [[0, 37.3, 57], [0, 37.3, 86]]);
  addCans(works, f, [[1, 38, 28], [-6, 39.3, 55], [0, 45, 77.3], [9, 59, 130]]);

  stagePad(a, 0, 0, 2.6, null);
  stagePad(f, 0, 59, 148.5, null);

  // The works in the middle: a tank as spotted as a cow, chimneys, and pipes out to the path
  const [mx, mz] = [-124, 230.5];
  tank(mx, mz, 15, 58, COWHIDE);
  for (const [x, z, r, top] of [[-26, 20, 6, 30], [25, 20, 7, 24], [28, -14, 5, 36]]) tank(mx + x, mz + z, r, top, mat(0xe4eaf1));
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
  for (const [lane, depth, y] of [[c, 75, 36], [d, 83, 29], [e, 107, 34], [f, 50, 36]]) {
    const [px, pz] = lane.spot(0, depth), sideways = Math.abs(Math.sin(lane.yaw)) > 0.5;
    pipe(sideways ? px : mx, sideways ? mz : pz, px, pz, y, 1.1);
    if (sideways) pipe(px, mz, mx, mz, y, 1.1); else pipe(mx, pz, mx, mz, y, 1.1);
  }
  // Two tanks at the front, where the square can see them
  for (const s of [-1, 1]) {
    const [tx, tz] = a.spot(s * 19, 8);
    tank(tx, tz, 4.4, 9, COWHIDE);
  }
}
