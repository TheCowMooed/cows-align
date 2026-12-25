// ---------- The four corners of the square ----------
// Each has something of its own to do, and together they have every move and most of what is tricky in the stages.
const cubes = [];   // sugar cubes to collect in the square
const films = stages.map(() => drawTexture(640, 358, c => { c.fillStyle = '#8fb3ff'; c.fillRect(0, 0, 640, 358); }));
const screens = [];
let zone;           // the little island far out
{
  const block = (x, top, depth, w, d, o = ALL_PALE) => plaza.land(x, top, depth, w, d, { h: top, ...o });
  const rug = (x, depth, w, d) => { box(w, 0.05, d, DARK, x, 0.035, plaza.spot(x, depth)[1], scene, 0.02).castShadow = false; };   // darker tiles below something
  const bright = color => ({ ...ALL_PALE, color: checked(color, new THREE.Color(color).multiplyScalar(0.84).getHex()) });
  // An arch to walk under from the south to the north
  const arch = (x, top, depth, w, d, o, thick = 1.6) => {
    for (const s of [-1, 1]) {
      plaza.land(x + s * (w / 2 - 0.8), top - thick, depth, 1.6, d, { ...o, h: top - thick });
      plaza.land(x + s * (w / 2 - 1.9), top - thick, depth, 0.6, d, { ...o, h: 0.8 });
    }
    plaza.land(x, top, depth, w, d, { ...o, h: thick });
  };

  // North-west: a playground in the colors of the rainbow. It climbs from the green carpet all the way around to the deck.
  const RED = bright(0xef5a4c), ORANGE = bright(0xf58a42);
  block(-8, 1.8, 40, 5, 5, RED);
  block(-13.5, 3.6, 40, 5, 5, RED);
  for (const s of [-1, 1]) block(-19 + s * 1.8, 1.25, 40, 1.4, 5, ORANGE);   // with a tunnel to roll through
  plaza.land(-19, 5.4, 40, 5, 5, { ...ORANGE, h: 4.15 });
  arch(-28.5, 6.8, 38, 6, 6, ORANGE);
  arch(-37, 8, 29.5, 6, 6, bright(0xf9d24d));
  arch(-37, 7, 18, 7, 7, bright(0x58cf73), 3.4);
  arch(-27, 9, 14, 6, 5.5, bright(0x7cc7f7));
  arch(-18.5, 10.6, 12, 5, 5, bright(0x6a5fe0));
  // Moving slabs in between
  const slide = (x, top, depth, axis, amp, speed) => plaza.land(x, top, depth, 3, 3, { h: 0.8, color: 0x6f8ff0, cap: 0xffffff, move: { axis, amp, speed } });
  block(-8, 1.6, 29, 4, 4);
  slide(-14, 1.8, 29, 'along', 2, 1.2);
  slide(-19.5, 2.1, 29, 'across', 1.7, 1.2);
  block(-25.5, 2.4, 29, 4, 4);
  slide(-25.5, 3.4, 23.5, 'up', 1.8, 1.1);
  block(-19.5, 5, 22.5, 4, 4);

  // North-east: two big screens with couches of hay, the milk fountain, a milk bar and a pond.
  // The screens show the summits, which are filmed one by one once the game runs.
  for (const x of [16, 28.2]) {
    for (const s of [-1, 1]) block(x + s * 4.7, 1.2, 41.5, 1.2, 1.6, ALL_DARK);
    plaza.land(x, 7.6, 41.5, 11, 0.7, { ...ALL_DARK, h: 6.4 });
    const [sx, sz] = plaza.spot(x, 41.1), screen = addMesh(new THREE.PlaneGeometry(10.2, 5.7), new THREE.MeshBasicMaterial({ map: films[0] }), sx, 4.4, sz, scene);
    screen.castShadow = false;
    screens.push(screen);
  }
  for (const [x, depth, yaw] of [[21.5, 26, 0], [15.5, 31, -Math.PI / 2], [27.5, 31, Math.PI / 2]]) {
    const couch = layout(...plaza.spot(x, depth), yaw, HAY);
    couch.land(0, 0.8, 0, 4.4, 1.7, { h: 0.8 });
    couch.land(0, 1.9, -1, 4.4, 0.6, { h: 1.9 });
    for (const s of [-1, 1]) couch.land(s * 2.4, 1.3, -0.15, 0.6, 2.3, { h: 1.3 });
  }
  block(21.5, 0.7, 31, 3, 3, ALL_DARK);
  rug(24, 12, 8, 8);   // below the fountain
  // The milk bar
  block(39, 1.3, 9, 1.4, 7, ALL_DARK);
  for (const s of [-1, 1]) block(38.6, 4, 9 + s * 3.7, 0.4, 0.4, { color: 0xffffff, cap: null });
  plaza.land(39.6, 4.4, 9, 4, 8.4, { h: 0.4, turf: null, fade: true, look: (group, w, h, d) => addMesh(merge(Array.from({ length: 7 }, (_, i) =>
    [new THREE.BoxGeometry(w, h, d / 7).translate(0, 0, (i + 0.5) * d / 7 - d / 2), i % 2 ? 0xffffff : 0xf08ba5])), SMOOTH, 0, 0, 0, group) });
  bottles(plaza, [[42.4, 0, 11.4], [42.4, 0, 9], [42.4, 0, 6.6]]);
  // A frozen pond, and slippery blocks up from it
  iceSheet(plaza, 38.5, 0.09, 22, 9, 11, { h: 0.4, look: frozenPond });
  ice(plaza, 31.5, 1.6, 16.5, 3.4, 3.4);
  ice(plaza, 31.5, 3.2, 22, 3.4, 3.4);
  block(31.5, 4, 27.8, 4, 4);
  // Planks and ice that break
  block(8.5, 1.8, 35, 4, 3);
  [[9.6, 31], [7.4, 27.6]].forEach(([x, depth]) => plank(plaza, x, 2, depth, 2.4, 2.2));
  [[9.6, 24.2], [7.4, 20.8]].forEach(([x, depth]) => cracked(plaza, x, 2, depth, 2.4));
  block(8.5, 1.8, 17.2, 4, 3);

  // South-east: white pillars. Three are each one milk boost higher, up to the deck.
  block(20, 3.1, -28, 5, 5);
  block(24, 6.2, -20, 5, 5);
  block(18.5, 9.3, -12.5, 5, 5);
  block(9.5, 4.2, -29, 5.5, 5.5);   // needs a spring jump
  for (const [x, top, depth] of [[28.5, 13, -8.5], [27, 9, -30.5], [13, 6.5, -21.5]]) {
    block(x, 0.8, depth, 2.8, 2.8, ALL_DARK);
    plaza.land(x, top, depth, 1.8, 1.8, { ...ALL_PALE, h: top - 0.8 });
  }
  // Gaps of 8, 10 and 13.5
  block(6.5, 1.6, -38, 4, 4);
  block(18.25, 1.6, -38, 3.5, 4);
  block(31.75, 1.6, -38, 3.5, 4);
  block(31.75, 1.6, -20.5, 3.5, 4);
  // Fire jets, a steam vent below a high block, and a chili pepper on a stand
  rug(38.5, -9, 8, 4);
  fireRow(plaza, 0.06, -9, [36, 38.5, 41], 0);
  rug(38.5, -16, 4, 4);
  steamVent(plaza, 38.5, 0.06, -16);
  block(38.5, 5.2, -20.5, 5, 4);
  rug(38.5, -28, 6, 6);
  const [px, pz] = plaza.spot(38.5, -28);
  platform(px, 0.8, pz, 3.2, 3.2, { h: 0.8, hidden: true, dust: 0xffffff });
  addMesh(merge([[new THREE.CylinderGeometry(1.8, 2.1, 0.8, 8).translate(0, 0.4, 0), 0xf1f4ff], [new THREE.CylinderGeometry(1.3, 1.3, 0.04, 8).translate(0, 0.82, 0), 0x585b85]]), FACETED, px, 0, pz, scene);
  pepper(plaza, 38.5, 0.8, -28);

  // South-west: the machines. Belts, one each way, then blocks that swap at every jump.
  rug(-10.25, -26, 9, 16);
  belt(plaza, -8, 0.5, -26, 3.6, 14, 'ahead');
  belt(plaza, -12.5, 0.5, -26, 3.6, 14, 'back');
  block(-20, 1.4, -20, 4, 4);
  [1, 0, 1].forEach((side, i) => flipBlock(plaza, side, -20, 1.4, -24.8 - i * 4.4, 3));
  block(-20, 1.4, -38.4, 4, 4);
  // A press to ride up, or to be flattened by
  rug(-27.5, -22, 7, 5.6);
  press(plaza, -27.5, 0.06, -22, 4.4, 4.4, 0, true);
  block(-27.5, 6, -29.5, 4.4, 4.4);
  // Cream to bounce on, and a pail to dodge
  rug(-27.5, -8, 4.6, 4.6);
  creamPad(plaza, -27.5, 0.95, -8);
  block(-27.5, 6.4, -14, 4.4, 3.4);
  rug(-38, -8, 11, 5);
  pail(plaza, -38, 0.06, -8, { long: 5 });
  // Snowballs
  const slope = layout(...plaza.spot(-38.5, -13), Math.PI, STONE);
  rug(-38.5, -22.5, 8.2, 19);
  sendSnowballs(slope, 0, 1, 18, 7);
  for (const s of [-1, 1]) slope.land(s * 3.8, 0.5, 8.7, 0.5, 15.6, { h: 0.5 });
  // Wheels of cheese
  for (const [x, r] of [[-7.5, 2.4], [-13, 1.9]]) {
    const g = new THREE.CylinderGeometry(r, r, 1.5, 28).rotateX(Math.PI / 2), [wx, wz] = plaza.spot(x, -40);
    g.setAttribute('drop', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0), 1));
    addMesh(g, CHEESE, wx, r - 0.05, wz, scene);
    platform(wx, r * 2 - 0.05, wz, r * 1.7, 1.5, { h: r * 2, hidden: true, dust: 0xffcf4a });
  }

  // The cannon in the south-west shoots onto the roof of the tower, and the one up on the deck to a little island far out
  cannon(plaza, -28.5, 0, -37.5, [[-8.8, 22.8, -8.8]], 38);
  cannon(plaza, 11.2, DECK, 11.2, [[56.5, 3, 57]], 30);
  zone = plaza.land(60, 3, 60, 15, 13, { h: 3, color: PALE, cap: null, r: 0.4 });
  plaza.land(54.5, 1.8, 63, 9, 9, { h: 2.4, color: PALE, cap: null, r: 0.4 });
  plaza.land(60, 0, 60, 9, 7, { h: 2.6, color: DARK, cap: null, r: 0.4 });
  cannon(plaza, 64.5, 3, 62.5, [[0, 0, 30]], 26);
  const [cx, cz] = plaza.spot(63.5, 56.5);
  platform(cx, 6.4, cz, 1.4, 1.4, { h: 3.4, hidden: true });
  addMesh(merge([   // an awesome cactus
    [new THREE.CylinderGeometry(0.95, 0.7, 1.1, 10).translate(0, 0.55, 0), 0xf1f4ff],
    [new THREE.CylinderGeometry(0.5, 0.55, 2.8, 10).translate(0, 2.3, 0), 0x6fcf5a], [blob(0.5, 0, 3.7, 0, 2), 0x6fcf5a],
    ...[-1, 1].flatMap(s => [
      [new THREE.CylinderGeometry(0.26, 0.26, 0.9, 8).rotateZ(Math.PI / 2).translate(s * 0.75, 2.2 + s * 0.25, 0), 0x62bf4f],
      [new THREE.CylinderGeometry(0.26, 0.26, 1.2, 8).translate(s * 1.15, 2.75 + s * 0.25, 0), 0x6fcf5a], [blob(0.27, s * 1.15, 3.35 + s * 0.25, 0, 1), 0x6fcf5a]]),
    [blob(0.24, 0.15, 4.2, 0.1, 1), 0xff86b4],
  ]), SMOOTH, cx, 3, cz, scene);

  // Trees in pots
  for (const [x, depth] of [[-5.8, 22], [22, 5.6], [-31, 6], [-21, -6], [30, -5.2], [5.8, -20]]) {
    block(x, 0.7, depth, 2.2, 2.2, ALL_DARK);
    const [tx, tz] = plaza.spot(x, depth);
    tree(tx, 0.7, tz);
  }

  // Sugar cubes: a trail along every carpet, and more in places that take a trick to reach
  const cube = (x, top, depth) => {
    const [wx, wz] = plaza.spot(x, depth), mesh = box(0.42, 0.42, 0.42, sugarMat, wx, top + 0.7, wz, scene, 0.05);
    mesh.castShadow = false;
    cubes.push({ x: wx, y: top, z: wz, eaten: false, mesh });
  };
  for (let far = 18; far <= 50; far += 4) for (const [x, depth] of [[0, far], [far, 0], [0, -far], [-far, 0]]) cube(x, 0, depth);
  for (const spot of [
    [-19, 0, 40], [-19, 5.4, 40], [-28.5, 6.8, 38], [-37, 8, 29.5], [-37, 7, 18], [-27, 9, 14], [-18.5, 10.6, 12], [-19.5, 5, 22.5],   // north-west
    [16, 7.6, 41.5], [28.2, 7.6, 41.5], [21.5, 0.7, 31], [39.6, 4.4, 9], [31.5, 4, 27.8], [8.5, 1.8, 17.2], [24, 3.1, 12],            // north-east
    [18.5, 9.3, -12.5], [9.5, 4.2, -29], [18.25, 1.6, -38], [31.75, 1.6, -20.5], [38.5, 5.2, -20.5], [28.5, 13, -8.5],               // south-east
    [-20, 1.4, -38.4], [-27.5, 6, -29.5], [-27.5, 6.4, -14], [-7.5, 4.75, -40],                                                    // south-west
    [0, DECK, 0], [-11, DECK, 11], [-11, DECK, -11], [11, DECK, -11], [9, 22.8, 0], [0, 22.8, 9], [0.95, TOWER_TOP, 0.95],             // the tower
    [57, 3, 63], [60, 3, 58], [66, 3, 65.3], [52, 1.8, 65.5], [55.5, 3, 55],                                                       // the island
  ]) cube(...spot);
}

