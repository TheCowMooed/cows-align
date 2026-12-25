// ----- The stage -----
const cosmos = addStage({ place: 'The Milky Way', x: 27, z: -212, level: SPACE_Y, yaw: Math.PI, style: SPACE, color: 0x6f7bff,
  route: 'stars', dev: 140, prize: 'Over the Moon', secret: true });
const dreams = { cows: [], cowsLine: null, lineGlow: null, sky: null, stars: [], lamps: [] };   // what moves only for the looks
{
  const a = cosmos, b = a.turnRight(205, 7.5), k = b.ahead(123.5, 24), back = layout(...k.spot(0, 88.4), k.yaw + Math.PI, ALIEN, k.level), n = b.turnRight(169.5, 56);
  // What was made since the last time belongs to one part, which has its own tune and gravity
  let since = platforms.length;
  const part = (tune, weight = 1) => {
    for (const p of platforms.slice(since)) Object.assign(p, { tune, pull: weight });
    since = platforms.length;
  };

  // ---- Space. First leg: asteroids, a planet with a ring, and a ride on a comet
  cheeseMoon(a, 0, 0, 8, 13);
  const [sx, sz] = a.spot(7, 13);
  cosmos.writeSign = makeSign(sx, a.level + 3, sz, 7.6, 2.6, [''], a.yaw, 1.7, `#${cosmos.color.toString(16)}`);
  const [px, pz] = a.spot(-6.3, 9);
  ufo.park = [px, a.level, pz];
  asteroid(a, 0, 1.5, 35, 3);
  asteroid(a, 4, 4, 52, 3);
  asteroid(a, -2, 6, 69, 3, { move: { axis: 'across', amp: 4, speed: 1 } });
  asteroid(a, 0, 6, 93, 4);
  {
    const top = 6, middle = 116.5, inside = 8, out = 12.5, mid = (inside + out) / 2;
    round(a, 0, top + 5.5, middle, 6, (group, w, h) => addMesh(noDrop(new THREE.SphereGeometry(6.3, 40, 28)), GAS, 0, h / 2 - 5.5, 0, group), { h: 11, fade: true });
    set(a, noDrop(merge([[lathed([[inside, -0.45], [out, -0.45], [out + 0.06, -0.2], [out, 0], [inside, 0], [inside - 0.06, -0.2], [inside, -0.45]], 72), WHITE]])), 0, top, middle, RING_ICE);
    spread(28, turn => a.land(Math.sin(turn) * mid, top, middle + Math.cos(turn) * mid, 3.5, 3.5, { h: 0.45, hidden: true }));
    for (let i = 0; i < 3; i++) orbit(a, 0, top, middle, mid, 1.05, -0.85, i / 3 * Math.PI * 2);
  }
  for (const start of [0, 39]) comet(a, [0, 134], [0, 187.5], 6.5, 11, 78, start, 1.7);
  // Rocks right above its way, to jump over
  for (const [depth, top, x, h] of [[151, 7.9, 1, 1.2], [169, 9.3, -1, 2.6]]) {
    a.land(x, top, depth, 9, 1.6, { h, dust: 0xa79fc4, look: (group, w, h) => addMesh(noDrop(merge(Array.from({ length: h > 2 ? 10 : 5 }, (_, i) =>
      [blob(pick(0.95, 1.1), (i % 5 - 2) * 1.8, h / 2 - 0.62 - 1.3 * Math.floor(i / 5), pick(-0.1, 0.1), 1, 0.62), [0x8d84ad, 0xa79fc4, 0x968db8][i % 3]]))), MOON_ROCK, 0, 0, 0, group) });
  }
  cheeseMoon(a, 0, 7.5, 205, 10, { checkpoint: [3, 6], turn: b.yaw });
  // Second leg: stars that come and go, comets that cross, and a rock below the ship
  [[0, 1, 17], [3, 2.4, 27], [-2, 3.8, 37], [-4, 5, 47], [1, 6.4, 57], [4, 7.8, 67], [0, 9, 77]].forEach(([x, top, depth], i, all) => {
    twinkle(b, x, top, depth, i * 0.43);
    if (!i) return;
    const [ax, atop, ad] = all[i - 1];
    fitted(b, [[pole([ax, atop - 0.35, -ad], [x, top - 0.35, -depth], 0.05), 0xcfd6ff]]);   // the lines of a constellation
  });
  [[86.5, 1], [98, -1], [109.5, 1]].forEach(([depth, way], i) => {
    for (let j = 0; j < 3; j++) comet(b, [-17 * way, depth], [17 * way, depth], 9.5, 5.5, 39, j * 13 + i * 5);
  });
  asteroid(b, 0, 10, 123, 6, { checkpoint: [2.5, 3.5] });
  part('space', LIGHT);

  // ---- The ship. Everything in it is measured from its lower deck, and its middle is at depth 46
  const HEART = 46, RIM = 46;
  set(k, noDrop(merge([[lathed([[0, -11.5], [12, -11.5], [26, -10], [42, -7], [50, -1.2], [52, 0.6], [50, 1.7], [46.3, 2.1], [45.7, 0], [41, -5.6], [0, -5.6]], 96), 0x8f96c4],
    ...spread(24, turn => [pole([Math.sin(turn) * 24.5, -10.2, Math.cos(turn) * 24.5], [Math.sin(turn) * 41, -7.2, Math.cos(turn) * 41], 0.22), 0x6a5fb0])])), 0, 0, HEART, SHIP_HULL);
  set(k, noDrop(new THREE.CircleGeometry(39, 64).rotateX(-Math.PI / 2)), 0, -5, HEART, GOO).castShadow = false;
  // The slime at the bottom, which nobody can stand in
  for (const p of [...discOf(k, 0, -5, HEART, 37.5, 1, { dust: SLIME }), ...[-1, 1].map(side => k.land(side * 6.4, -5, 5.5, 5.4, 8, { h: 1, hidden: true, dust: SLIME }))]) Object.assign(p, { lava: true, goo: true });
  const dome = [];
  for (let i = 0; i <= 22; i++) { const up = i / 22 * 1.5; dome.push([RIM * Math.cos(up), 2 + 28.5 * Math.sin(up)]); }
  set(k, lathed(dome, 72), 0, 0, HEART, UFO_GLASS).castShadow = false;
  set(k, [...spread(4, turn => [new THREE.TorusGeometry(RIM, 0.3, 6, 60, Math.PI).scale(1, 28.5 / RIM, 1).rotateY(turn / 2).translate(0, 2, 0), 0x6a5fb0]),
    [new THREE.TorusGeometry(RIM, 0.4, 8, 90).rotateX(Math.PI / 2).translate(0, 2, 0), 0x6a5fb0], [new THREE.TorusGeometry(3.4, 0.35, 8, 40).rotateX(Math.PI / 2).translate(0, 30.4, 0), 0x6a5fb0]], 0, 0, HEART).castShadow = false;
  spread(36, (turn, i) => {
    const [lx, lz] = k.spot(Math.sin(turn) * 50.6, HEART + Math.cos(turn) * 50.6);
    dreams.lamps.push([addMesh(new THREE.SphereGeometry(0.8, 12, 8), UFO_LIGHT.clone(), lx, k.level + 1.5, lz, scene), i]);
  });
  // Cows in glass, on both sides of the way
  for (const [x, depth] of [[-14.5, 17], [14.5, 17], [-14.5, 36], [14.5, 36], [-15, 75], [15, 75]]) {
    set(k, [[cylinder(2.5, 5.4, -5.4, 2.1), 0x5f6599], [cylinder(2.5, 0.5, 0), 0x6a5fb0], [cylinder(2.5, 0.7, 7.2), 0x6a5fb0], [cylinder(1.1, 1, 7.9), 0x5f6599]], x, 0, depth);
    set(k, new THREE.CylinderGeometry(2.3, 2.3, 6.8, 32, 1, true).translate(0, 3.8, 0), x, 0, depth, UFO_GLASS).castShadow = false;
    k.land(x, 8.4, depth, 4, 4, { h: 13, hidden: true });
    const [cx, cz] = k.spot(x, depth);
    dreams.cows.push([addMesh(caughtCow, SMOOTH, cx, k.level + 3.8, cz, scene), k.level + 3.8, depth]);
  }
  // Up through the bottom, and past the lasers
  tractor(k, 0, -13.6, 1.5, 4, 2.4, { speed: 10 });
  set(k, noDrop(merge([[lathed([[2.55, -8.6], [2.9, -8.6], [2.9, 0.1], [2.55, 0.1], [2.55, -8.6]], 40), 0x6a5fb0], [rayRing(2.75, 0x8f96c4).translate(0, -8.6, 0), WHITE], [rayRing(2.75, 0x8f96c4).translate(0, 0.1, 0), WHITE]])), 0, 0, 4, SMOOTH);
  const s = styled(k, ALIEN);
  s.land(0, 0, 20, 14, 26);
  laser(k, 0, 13, 6.8, [0.55], 2.6, 1.7);
  laser(k, 0, 19.5, 6.8, [1.35, 2.5, 3.65], 2.4, 1.3, 1);
  laser(k, 0, 25.5, 6.8, [0.55, 1.4], 2.2, 1.6, 2);
  // Every jump swaps the panels. Which side has the right color changes from row to row.
  [37.6, 44.6, 51.6, 58.6].forEach((depth, i) => {
    for (const side of [-1, 1]) swapPanel(s, side * 2.9, 0, depth, 3.4, (i + (i % 3 === 0 ? 1 : 0) + (side > 0 ? 1 : 0)) % 2);
  });
  s.land(0, 0, 75, 18, 23);
  eye(k, -6.2, 0, 7.6, 69.5, [6.4, 4.4], [1.15, 1.7], 0);
  eye(k, 6.2, 0, 7.6, 80, [6.4, 4.4], [1.4, 1.05], 4);
  // Up to a balcony, and back over the way in to the middle, where the beam to the top goes on and off
  tractor(k, 0, -1, 11.4, 88.4, 2.2);
  back.land(0, 10, 7.4, 9, 8.2, { checkpoint: [2.5, 2.4], fade: true });
  tractor(back, 0, 3, 12.6, 23, 2.2, { sway: { axis: [0, 1], amp: 7, speed: 0.95 } });
  back.land(0, 11.4, 35.6, 5.4, 5.4, { fade: true });
  tractor(back, 0, 8, 33.8, 42.4, 2.6, { speed: 11, blink: { every: 5.4, part: 0.62 } });
  styled(n, ALIEN).land(0, 0, 10.4, 14, 14.4, { checkpoint: [2.5, 4.5] });
  part('ship');

  // ---- What the aliens have collected: a harder piece of every stage. First the plains
  const plainsBit = styled(n, GRASSY), snowBit = styled(n, SNOWY), sandBit = styled(n, DESERT), ashBit = styled(n, ASHY), milkBit = styled(n, FACTORY);
  plainsBit.land(0, 0, 22.9, 3.2, 3.2, { h: 1.3, move: { axis: 'across', amp: 4.5, speed: 1.7 } });
  plainsBit.land(0, 0, 29.6, 3.2, 3.2, { h: 1.3, move: { axis: 'across', amp: -4.5, speed: 1.7 } });
  solid(plainsBit, 0, 0.5, 43.9, 9, 16.4);
  rail(plainsBit, 0, 0.5, 39, 9);
  for (const side of [-1, 1]) hay(plainsBit, side * 2.25, 0.5, 42.8, 4.5);
  rail(plainsBit, 0, 0.5, 46.4, 9);
  part('plains');
  // The peaks: a kick through ice, and icicles over a narrow sheet of it
  solid(snowBit, 0, 1, 64.2, 9, 5);
  pane(snowBit, 1, 62.7, 9, 3.6, 3);
  iceSheet(snowBit, 0, 1, 75, 3.2, 16.6);
  snowBit.land(0, 10.4, 75, 7.5, 15.4, { h: 1.4, fade: true });
  [[0.5, 70], [-0.5, 74], [0.5, 78], [-0.5, 81.6]].forEach(([x, depth], i) => icicle(snowBit, x, 1, depth, 8, i * 0.29));
  solid(snowBit, 0, 1, 88, 11, 9.4, { checkpoint: [2.5, 2.6] });
  part('peaks');
  // The desert: off trampolines through fire, and out of a cannon
  trampoline(sandBit, 0, 1, 98.6);
  hoop(sandBit, 0, 6.4, 103.1, 2.2);
  trampoline(sandBit, 0, 2, 107.6);
  hoop(sandBit, 0, 7.4, 112, 2.2);
  solid(sandBit, 0, 3, 118.8, 8, 9);
  cannon(sandBit, 0, 3, 120.4, [[0, 8, 157.6], [14, 8, 160]], 26);
  hoop(sandBit, 0, 15.6, 140.7, 3);
  solid(sandBit, 14, 8, 160, 5, 5);
  part('desert');
  // The volcano: around with the fire, and over stones that crumble
  solid(ashBit, 0, 8, 165, 10, 22);
  fireRing(ashBit, 0, 8, 168, 3, 1.8);
  crumbly(ashBit, 2, 9.5, 180.4, 3);
  crumbly(ashBit, -2.5, 11, 186.8, 3);
  crumbly(ashBit, 1.5, 12.5, 193.2, 3);
  part('moocano');
  // The Milkworks: against a belt, under four knives
  milkBit.land(0, 13.5, 200.8, 8, 6);
  belt(milkBit, 0, 13.5, 215.6, 6, 23.6, [0, -1], 4.8);
  for (let i = 0; i < 6; i++) knife(n, 13.5, 207.6 + i * 3.2, i * 0.31);
  milkBit.land(0, 13.5, 234, 14, 13.2, { checkpoint: [2.5, 4] });
  part('works');

  // ---- Cows align: golden ones that swing from side to side, each a little faster than the one before.
  // Every 24 seconds they are in line.
  const COWS = 8, ALIGN = 24, badge = drawTexture(256, 256, c => {
    c.fillStyle = '#ffdf5a';
    c.fillRect(0, 0, 256, 256);
    const oval = (x, y, rx, ry, color) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    for (const side of [-1, 1]) { oval(128 + side * 62, 92, 26, 13, '#2a2a2a'); oval(128 + side * 34, 62, 9, 19, '#fff3c4'); }
    oval(128, 122, 50, 56, '#ffffff');
    oval(106, 100, 20, 24, '#2a2a2a');
    for (const side of [-1, 1]) oval(128 + side * 21, 108, 7, 10, side > 0 ? '#2a2a2a' : '#ffffff');
    oval(128, 154, 38, 25, '#f3a6b0');
    for (const side of [-1, 1]) oval(128 + side * 13, 154, 5, 7, '#a85a68');
  }), face = new THREE.MeshLambertMaterial({ map: badge, emissive: 0x6b5200 }), star = starShape(2.35, 0.9, 0.66), cowStars = [];
  for (let i = 0; i < COWS; i++) {
    const p = n.land(0, 13.5, 246 + i * 6, 3.2, 3.2, { h: 0.8, dust: GOLD, move: { axis: 'across', amp: 4.5, speed: (5 + i) / ALIGN * Math.PI * 2, late: Math.PI / 2 }, look: (group, w, h) => {
      addMesh(star, STARRY, 0, h / 2, 0, group);
      addMesh(new THREE.CircleGeometry(1.42, 32).rotateX(-Math.PI / 2), face, 0, h / 2 + 0.02, 0, group);
    } });
    p.act = true;
    cowStars.push(p);
  }
  dreams.cowStars = cowStars;
  dreams.lineGlow = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  dreams.cowsLine = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(COWS * 3), 3)), dreams.lineGlow);
  dreams.cowsLine.frustumCulled = false;
  scene.add(dreams.cowsLine);
  cheeseMoon(n, 0, 13.5, 303.5, 10);
  part('space');

  addCans(cosmos, a, [[9.5, 0, 5], [4, 4, 52], [10.25, 6, 116.5], [-7.5, 7.5, 203]]);
  addCans(cosmos, b, [[-4, 5, 47], [4.2, 10, 123]]);
  addCans(cosmos, k, [[5.8, 0, 22], [-7.8, 0, 84.5]]);
  addCans(cosmos, n, [[3.5, 0.5, 50.5], [0, 1, 76], [14, 8, 160], [-2.5, 11, 186.8], [5.5, 13.5, 238], [7.4, 13.5, 306]]);
  addGoal(cosmos, n, 0, 13.5, 303.5);

  // ---- For the looks: a cow of stars ahead of the first leg, planets far away, and dust
  const points = [[-30, 6], [-27, 20], [-8, 23], [8, 22], [17, 27], [20, 36], [26, 36], [29, 27], [35, 21], [30, 15], [19, 15], [17, 6], [16, -10], [11, -10], [10, 4], [-14, 3], [-16, -10], [-21, -10], [-22, 4], [-37, 12], [-36, 1], [-4, -2]];
  const lines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [4, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 0], [1, 19], [19, 20], [14, 21], [21, 15]];
  const far = 292, group = new THREE.Group(), [gx, gz] = a.spot(0, far);
  group.position.set(gx, a.level + 46, gz);
  group.rotation.y = a.yaw;
  scene.add(group);
  const wire = new THREE.LineBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: 0.55, fog: false });
  const ends = new Float32Array(lines.flatMap(([from, to]) => [...points[from], 0, ...points[to], 0].map(v => v * 1.35)));
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ends, 3)), wire));
  points.forEach(([x, y], i) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: i % 3 ? 0xffffff : 0xffe9a8, transparent: true, depthWrite: false, fog: false }));
    sprite.position.set(x * 1.35, y * 1.35, 0);
    group.add(sprite);
    dreams.stars.push([sprite, i]);
  });
  dreams.sky = group;
  // Planets to look at: [lane, x, top, depth, size, material]
  for (const [lane, x, up, depth, size, material] of [[a, 62, 18, 92, 15, GAS], [a, -74, -14, 170, 19, CHEESE], [b, -58, 10, 60, 12, GAS], [n, 82, 24, 120, 22, GAS], [n, -66, -8, 210, 15, CHEESE]]) {
    set(lane, noDrop(new THREE.SphereGeometry(size, 40, 28)), x, up, depth, material);
    if (size > 14 && material === GAS) {
      const ring = set(lane, noDrop(merge([[new THREE.RingGeometry(8, 12.5, 72).rotateX(-Math.PI / 2), WHITE], [new THREE.RingGeometry(8, 12.5, 72).rotateX(Math.PI / 2), WHITE]])), x, up, depth, RING_ICE);
      ring.scale.setScalar(size / 6.6);
      ring.rotation.set(0.35, lane.yaw, 0.2);
    }
  }
  const loose = [];
  for (const [lane, long] of [[a, 200], [b, 115], [n, 300]]) for (let depth = lane === n ? 60 : 0; depth < long; depth += 5) {
    const [x, z] = lane.spot(pick(18, 46) * (Math.random() < 0.5 ? -1 : 1), depth);
    loose.push([x, lane.level + pick(-16, 22), z]);
  }
  instanced(lump(1, 1, 7, 0xffffff, 0xffffff), MOON_ROCK, loose, (o, color) => {
    o.rotation.set(pick(0, 6), pick(0, 6), pick(0, 6));
    o.scale.setScalar(pick(0.4, 2.2));
    color.setHSL(0.7, 0.16, pick(0.45, 0.7));
  });
}

function animateSpace(dt) {
  for (const [m, y, late] of dreams.cows) {
    m.position.y = y + Math.sin(worldTime * 1.3 + late) * 0.35;
    m.rotation.set(Math.sin(worldTime * 0.7 + late) * 0.3, worldTime * 0.6 + late, Math.sin(worldTime * 0.9 + late) * 0.25);
  }
  for (const [m, i] of dreams.lamps) m.material.color.set(((worldTime * 8 - i) % 9 + 9) % 9 < 3 ? NEON : 0x4a3f86);
  for (const [sprite, i] of dreams.stars) sprite.scale.setScalar(5.5 + 1.6 * Math.sin(worldTime * 2.2 + i * 1.9));
  dreams.sky.visible = night.value > 0.4;
  eyes.forEach(drawEye);
  // The line between the golden cows shines the more, the better they are aligned
  const { position } = dreams.cowsLine.geometry.attributes, { cowStars } = dreams;
  let wide = 0;
  cowStars.forEach((p, i) => {
    position.setXYZ(i, p.x, p.y + 0.2, p.z);
    wide = Math.max(wide, Math.abs(p.x - cowStars[0].x));
  });
  position.needsUpdate = true;
  const aligned = wide < 1.4;
  dreams.lineGlow.opacity += ((aligned ? 1 : 0.18) - dreams.lineGlow.opacity) * (1 - Math.exp(-8 * dt));
  if (aligned && !dreams.aligned && stage === cosmos && Math.hypot(pos.x - cowStars[0].x, pos.z - cowStars[4].z) < 50) sfx.aligned();
  dreams.aligned = aligned;
}

