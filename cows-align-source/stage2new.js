// ---------- Stage 2: Frosty Peaks ----------
// On top of jumps and rolls, this one takes kicks (gaps of 8) and dives. Nothing needs a milk boost or a spring jump.

// Sheets of thin ice that a roll, a kick or a dive breaks. They are back when the cow is.
const panes = [];
// A picture of ice: clear in the middle, frost creeping in from the edges, a slanted shine, and a few thin cracks
function drawIce(c) {
  const body = c.createLinearGradient(0, 0, 0, 256);
  body.addColorStop(0, 'rgba(196, 234, 250, 0.62)');
  body.addColorStop(1, 'rgba(112, 190, 230, 0.55)');
  c.fillStyle = body;
  c.fillRect(0, 0, 256, 256);
  c.fillStyle = 'rgba(255, 255, 255, 0.17)';
  for (const [x, wide] of [[pick(50, 110), 36], [pick(160, 190), 12]]) {
    c.beginPath();
    for (const [px, py] of [[x + 60, 0], [x + 60 + wide, 0], [x - 60 + wide, 256], [x - 60, 256]]) c.lineTo(px, py);
    c.fill();
  }
  for (let i = 0; i < 150; i++) {
    const along = pick(0, 256), [x, y] = [[along, 0], [along, 256], [0, along], [256, along]][i % 4], r = pick(10, 42);
    const frost = c.createRadialGradient(x, y, 0, x, y, r);
    frost.addColorStop(0, `rgba(255, 255, 255, ${pick(0.25, 0.6)})`);
    frost.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = frost;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const crack = (x, y, way, steps) => {
    const points = [[x, y]];
    for (let i = 0; i < steps; i++) {
      way += pick(-0.45, 0.45);
      points.push([x += Math.cos(way) * 15, y += Math.sin(way) * 15]);
      if (steps > 3 && i && Math.random() < 0.4) crack(x, y, way + (Math.random() < 0.5 ? -0.8 : 0.8), 3);
    }
    // A white line with a blue one next to it, which makes it look deep
    for (const [color, wide, aside] of [['rgba(56, 134, 190, 0.45)', 2.6, 1.4], ['rgba(255, 255, 255, 0.9)', 1.3, 0]]) {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.beginPath();
      for (const [px, py] of points) c.lineTo(px + aside, py + aside);
      c.stroke();
    }
  };
  const x = pick(95, 160), y = pick(95, 160), turn = pick(0, 6);
  for (let i = 0; i < 5; i++) crack(x, y, turn + i * Math.PI * 0.4, 4 + i % 3);
}
const ICE_FACES = Array.from({ length: 3 }, () => {
  const map = drawTexture(256, 256, drawIce);
  map.offset.set(0.5, 0.5);   // the slabs have their middle at 0
  return new THREE.MeshPhongMaterial({ map, specular: 0xffffff, shininess: 90, transparent: true, depthWrite: false });
});
const ICE_RIM = new THREE.MeshPhongMaterial({ color: 0xe2f5ff, specular: 0xffffff, shininess: 90, transparent: true, opacity: 0.85 });

// An icicle with a lump of snow on top, where it grows out of whatever it hangs from. It is 1 long.
const ICICLE = new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0xdff4ff, shininess: 80 });
const hangingIce = (() => {
  const outline = [[0, -1], [0.1, -0.86], [0.2, -0.64], [0.32, -0.42], [0.46, -0.24], [0.9, -0.1], [1.1, 0], [0.8, 0.12], [0, 0.16]];
  const g = new THREE.LatheGeometry(outline.map(q => new THREE.Vector2(...q)), 7), colors = [], c = new THREE.Color();
  const snow = new THREE.Color(0xe4f0ff), clear = new THREE.Color(0xc9ecfc), tip = new THREE.Color(0x7fc6eb);
  for (let i = 0; i < g.attributes.position.count; i++) {
    const down = -g.attributes.position.getY(i);
    if (down < 0.12) c.copy(snow);
    else c.lerpColors(clear, tip, Math.max(0, down - 0.24) / 0.76);
    colors.push(c.r, c.g, c.b);
  }
  return g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
})();

// A slab of ice with chipped edges, snow along the top, and snow piled up at its foot
const paneLook = (group, w, h, d) => {
  const long = Math.max(w, d), slab = new THREE.Group(), outline = [];
  slab.rotation.y = d > w ? Math.PI / 2 : 0;
  group.add(slab);
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 7; i++) {
      const t = i * 0.155 - 0.465, edge = 0.5 - pick(0.002, 0.022);
      outline.push(new THREE.Vector2(...[[t, -edge], [edge, t], [-t, edge], [-edge, -t]][side]));
    }
  }
  const ice = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 0.34, bevelEnabled: false }).translate(0, 0, -0.17).scale(long, h, 1);
  addMesh(ice, [ICE_FACES[Math.floor(Math.random() * 3)], ICE_RIM], 0, 0, 0, slab).castShadow = false;
  const lumps = Math.round(long / 0.5);
  addMesh(merge(Array.from({ length: lumps }, (_, i) =>
    [blob(pick(0.26, 0.38), ((i + 0.5) / lumps - 0.5) * (long - 0.2), h / 2 - 0.03, pick(-0.05, 0.05), 2, 0.6), 0xf1f8ff])), SMOOTH, 0, 0, 0, slab);
  const heaps = Math.round(long / 0.6);
  addMesh(merge([-1, 1].flatMap(s => Array.from({ length: heaps }, (_, i) =>
    [blob(pick(0.3, 0.46), ((i + 0.5) / heaps - 0.5) * (long - 0.3), -h / 2 + 0.02, s * pick(0.16, 0.28), 2, 0.7), 0xf1f8ff]))), SMOOTH, 0, 0, 0, slab);
};
// `count` of them side by side, `w` wide in all
function pane(lane, bottom, depth, w, h, count) {
  for (let i = 0; i < count; i++) {
    panes.push(lane.land(((i + 0.5) / count - 0.5) * w, bottom + h, depth, w / count, 0.4, { h, look: paneLook, turf: null, dust: 0xd9f3ff }));
  }
}
// The same over water, standing on a rock that comes up out of it
function paneOnRock(lane, bottom, depth, w, h, count) {
  solid(lane, 0, bottom, depth, w + 0.4, 1.8);
  pane(lane, bottom, depth, w, h, count);
}
function smashPanes() {
  for (const p of panes) {
    if (pos.y >= p.y - 0.3 || pos.y + height <= p.y - p.h + 0.1 || !reaches(p, 0.4)) continue;
    p.gone = true;
    p.group.visible = false;
    burst(pos.x + Math.sin(facing), pos.y + 0.3, pos.z + Math.cos(facing), 26, 0xd9f3ff, 2);
    sfx.crack();
    sfx.smash();
  }
}

// Pressed flat, and back to the last flag a moment later
function flatten() {
  flatTime = 0.7;
  vel.set(0, 0, 0);
  low = false;
  height = H;
  rollTime = -1;
  spin = 1;
  jumpKind = 'normal';
  burst(pos.x, pos.y, pos.z, 16, MILK, 1.6);
  sfx.flat();
}

// Icicles that grow, shake, and then drop onto the spot that is getting dark below them. They squash the cow flat.
const icicles = [], ICICLE_EVERY = 3.2, ICICLE_LONG = 2.6, ICICLE_SHAKES = 1.4, ICICLE_DROPS = 2.2;
const icicleShape = hangingIce.clone().scale(0.75, ICICLE_LONG, 0.75);
function icicle(lane, x, top, depth, high, late) {
  const [wx, wz] = lane.spot(x, depth), y = lane.level + top;
  const mark = addMesh(new THREE.CircleGeometry(0.95, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x24406e, transparent: true, opacity: 0, depthWrite: false }), wx, y + 0.06, wz, scene);
  mark.castShadow = mark.receiveShadow = false;
  icicles.push({ lane, x: wx, y, z: wz, high, late, mark, mesh: addMesh(icicleShape, ICICLE, wx, y + high, wz, scene) });
}
function moveIcicle(i) {
  const t = (worldTime / ICICLE_EVERY + i.late) % 1 * ICICLE_EVERY, down = 15 * Math.max(0, t - ICICLE_DROPS) ** 2;
  const landed = down >= i.high - ICICLE_LONG, away = Math.hypot(pos.x - i.x, pos.z - i.z);
  if (landed && i.mesh.visible && away < 25) {
    burst(i.x, i.y, i.z, 10, 0xd9f3ff, 1.6);
    if (away < 9) sfx.crack();
  }
  const top = i.y + i.high - down, shaking = t > ICICLE_SHAKES && !down;
  i.mesh.visible = !landed;
  i.mesh.scale.setScalar(Math.min(1, 0.05 + t * 1.2));
  i.mesh.position.set(i.x + (shaking ? Math.sin(worldTime * 70) * 0.07 : 0), top, i.z);
  i.mark.material.opacity = landed ? 0 : Math.min(0.55, Math.max(0, t - ICICLE_SHAKES) * 0.8);
  if (down && !landed && state === 'play' && !flying && flatTime <= 0 && safeTime <= 0 && away < 1 && pos.y < top && pos.y + height > top - ICICLE_LONG) flatten();
}

// Curling stones that slide from side to side and push the cow along
const curlingShape = merge([
  [new THREE.CylinderGeometry(1.5, 1.5, 0.85, 24).translate(0, -0.12, 0), 0x98a2b3],
  [new THREE.CylinderGeometry(1.53, 1.53, 0.22, 24).translate(0, -0.12, 0), 0x5f6876],
  [new THREE.CylinderGeometry(1.15, 1.45, 0.24, 24).translate(0, 0.42, 0), 0xd9483b],
  [new THREE.BoxGeometry(0.3, 0.16, 1.4).translate(0, 0.62, 0), 0xf2c230],
]);
const curling = (lane, base, depth, late) => lane.land(0, base + 1.2, depth, 3, 3,
  { h: 1.15, look: group => addMesh(curlingShape, SMOOTH, 0, 0, 0, group), turf: null, dust: 0xffffff, move: { axis: 'across', amp: 7, speed: 0.8, late } });

function resetPeaks() {
  for (const p of panes) {
    p.gone = false;
    p.group.visible = true;
  }
}

const peaks = addStage({ place: 'Frosty Peaks', x: -84, z: 22.5, yaw: Math.PI / 2, style: SNOWY, color: 0x8ddcff,
  flakes: { color: 0xffffff, way: 1 }, route: 'summit', dev: 90, prize: 'Ice Cream of the Crop' });
let peaksTop;   // its last leg, and the height of the summit there
{
  const a = peaks, b = a.turnRight(173.3), c = b.turnRight(246.5), d = c.turnRight(172.7), e = d.turnRight(182);   // the first lap, and on
  const f = e.turnRight(108), g = f.turnRight(76), h = g.turnRight(50), gate = h.turnRight(38);                        // the second, up to the top
  // The same lanes, higher up. The parts that belong together share one.
  const a2 = a.ahead(0, 2.8), b1 = b.ahead(0, 2.8), b2 = b.ahead(0, 6.8), b3 = b.ahead(0, 9.6), c1 = c.ahead(0, 9.6), c2 = c.ahead(0, 14.4);
  const d1 = d.ahead(0, 24.4), d2 = d.ahead(0, 24.8), e1 = e.ahead(0, 28);
  const say = (lane, x, top, depth, ...lines) => {
    const [sx, sz] = lane.spot(x, depth);
    makeSign(sx, lane.level + top + 1.95, sz, 4.4, 1.3, lines, lane.yaw, 1.3);
  };

  // A narrow sheet of ice on rock piers at `feet`, and an arch of ice over a path that is too low to walk under: roll through
  const track = (lane, x, top, depth, w, long, feet = [0]) => {
    iceSheet(lane, x, top, depth, w, long);
    for (const side of feet) solid(lane, x + side, top - 0.6, depth, 2.4, 2.4, { cap: null, turf: null });
  };
  const arch = (lane, x, top, depth) => {
    for (const s of [-1, 1]) solid(lane, x + s * 2.75, top + 1.3, depth, 1.1, 1.3, { cap: null, turf: null });
    iceSheet(lane, x, top + 4.2, depth, 6.6, 1.3, { h: 2.95, ice: false, fade: true });
  };

  // First leg: kicks from island to island, with gaps of 8, each a little higher
  solid(a, 0, 0, 12, 28, 24);
  iceSheet(a, 8, 0.05, 12, 8, 8, { h: 0.4, look: frozenPond });
  say(a, -5, 0, 20, 'Shift, then Space:', 'kick');
  solid(a, 0, 1.2, 37.65, 14, 11.3);
  solid(a, -17, 2, 38.3, 4, 4);   // off to the left, with a can
  solid(a, 4, 2.4, 55.8, 8, 9);
  solid(a, -2, 3.6, 72.8, 8, 9);
  solid(a, 2, 4.8, 89.8, 8, 9);
  // A wall with thin ice on top to dive through, and then the same over the water.
  // Over water, the ground in front of the ice is as narrow as what is behind it, so every sheet leads somewhere.
  solid(a2, 0, 3.2, 110.3, 22, 16, { checkpoint: [2.5, 5.5] });
  solid(a2, 0, 3.4, 121.3, 10, 6);
  say(a2, -5, 3.2, 105.5, 'In the air, Shift:', 'dive through ice');
  a2.mound(0, 4.4, 110, 22, 1.4, 3.2);
  pane(a2, 4.4, 110, 22, 3.2, 4);
  paneOnRock(a2, 2.6, 127.5, 12, 5, 2);
  solid(a2, 0, 3.2, 134.8, 10, 8);
  paneOnRock(a2, 2.6, 142, 12, 5, 2);
  solid(a2, 0, 4.2, 148.8, 10, 7);
  paneOnRock(a2, 3.6, 157, 12, 5, 2);
  solid(a2, 0, 5, 173.3, 24, 23, { checkpoint: [2.5, 8.5], turn: b.yaw });

  // Second leg: a curling rink, cracked ice up a steep part, and kicks onto blocks that move
  solid(b1, 0, 4.95, 37, 20, 44);
  iceSheet(b1, 0, 5, 37, 18.4, 42.4, { h: 0.4, look: frozenPond });
  [0, 2.2, 4, 5.5].forEach((late, i) => curling(b1, 5, 23 + i * 8, late));
  const [rx, rz] = b1.spot(0, 54);
  [[3.6, 0xd9483b], [2.6, 0xffffff], [1.6, 0x4fa3f7], [0.7, 0xffffff]].forEach(([r, color], i) => {
    addMesh(new THREE.CylinderGeometry(r, r, 0.02, 32), mat(color), rx, b1.level + 5.03 + i * 0.012, rz, scene).castShadow = false;
  });
  solid(b1, 0, 5, 72, 20, 18, { checkpoint: [2.5, 6.5] });
  cracked(b, 0, 8.6, 86, 3.2);
  cracked(b, 3, 10.2, 92, 3.2);
  cracked(b, -1, 11.8, 98, 3.2);
  cracked(b, 2, 13.4, 104.2, 3.2);
  solid(b2, 0, 7.4, 126, 22, 22, { checkpoint: [2.5, 8.5] });
  b2.mound(8, 9.2, 122, 4, 4, 7.4);
  b2.mound(8.5, 11, 129, 4, 4, 7.4);
  b.land(0, 15.4, 148, 6, 6, { h: 1.4, move: { axis: 'across', amp: 5, speed: 0.9 } });
  b.land(0, 16.6, 162, 6, 6, { h: 1.4, move: { axis: 'across', amp: -5, speed: 0.9 } });
  solid(b3, 0, 8.2, 180, 20, 14, { checkpoint: [2.5, 4.5] });
  // Walls to hide behind between gusts
  const bridge = b3.ahead(187, 8.2);
  solid(bridge, 0, 0, 7.5, 5, 15);
  solid(bridge, 0, 0, 25, 5, 13);
  solid(bridge, 0, 0, 41.5, 5, 13);
  windy(bridge, 0, 0, 48, 5, [8, 22.5, 40]);
  solid(b3, 0, 8.2, 246.5, 24, 23, { checkpoint: [2.5, 8.5], turn: c.yaw });

  // Third leg: up a run that snowballs roll down
  ballRun(c1, 8.2, 12, 60, 9, [23, 36, 48]);
  solid(c1, 0, 8.2, 71, 26, 22, { checkpoint: [6, 6.5] });
  // Three cowbells to ring for the way on: a kick to the left, over cracked ice to the right, and up two blocks
  solid(c1, -23.5, 8.9, 73, 5, 5);
  cracked(c1, 17, 8.6, 65, 3);
  cracked(c1, 22, 9.2, 68, 3);
  solid(c1, 27.5, 9.8, 72, 5, 5);
  c1.mound(8, 10.3, 78.5, 4, 4, 8.2);
  c1.mound(9, 12.4, 72, 4, 4, 8.2);
  cowbells(c1, [[-23.5, 8.9, 73], [27.5, 9.8, 72], [9, 12.4, 72]],
    [[-2, 19.2, 86.5], [2, 20.6, 92], [-2, 22, 97.5], [1, 23.4, 103]].map(([x, top, depth]) => ice(c, x, top, depth, 3.4, 3.4)));
  solid(c2, 0, 10.2, 114.5, 20, 14, { checkpoint: [2.5, 4.5] });
  // A track of ice that winds up from side to side, with arches to roll under
  track(c, -5, 24.6, 130, 3.6, 10);
  arch(c, -5, 24.6, 128.5);
  track(c, 0, 25.6, 138.7, 13.6, 3.4, [-4.5, 4.5]);
  track(c, 5, 26.6, 147.4, 3.6, 10);
  arch(c, 5, 26.6, 146);
  track(c, 0, 27.6, 156.1, 13.6, 3.4, [-4.5, 4.5]);
  solid(c, 0, 28.6, 172.7, 24, 23, { checkpoint: [2.5, 8.5], turn: d.yaw });

  // Fourth leg: long beams of ice, a cave with icicles, and pillars that rise and sink
  ice(d, 0, 29.4, 21, 3.4, 13);
  ice(d, 4.5, 30.4, 38, 3.4, 13);
  solid(d1, 0, 7, 62.5, 22, 18, { checkpoint: [2.5, 6.5] });
  solid(d1, 0, 7, 88, 12, 25);
  d1.land(0, 16.5, 88, 16, 25, { h: 1.5, fade: true });
  for (const s of [-1, 1]) for (const depth of [78, 98]) solid(d1, s * 7.3, 15, depth, 1.6, 1.6);
  for (let row = 0; row < 5; row++) for (const col of [-1, 0, 1]) icicle(d1, col * 3.6, 7, 79.5 + row * 4.5, 8, (row * 0.23 + (col + 1) * 0.36) % 1);
  solid(d2, 0, 8, 114, 22, 19, { checkpoint: [2.5, 6.5] });
  [[1.5, 33.6, 134], [-1.5, 34.4, 147], [1.5, 35.2, 160]].forEach(([x, top, depth], i) =>
    d.land(x, top, depth, 5, 5, { h: top + 1.5 + FLOOR, move: { axis: 'up', amp: 1.5, speed: 1.2, late: i * 2.1 } }));
  solid(d, 0, 36, 182, 24, 23, { checkpoint: [2.5, 8.5], turn: e.yaw });

  // Second lap: a kick into a dive, one more sheet of ice, and then up ledges on the side of the mountain
  say(e, -5, 36, 8.5, 'Kick,', 'then dive');
  solid(e1, 0, 7, 31, 16, 10);
  solid(e1, 0, 7.2, 38.5, 8, 5);
  paneOnRock(e1, 6.4, 46, 10, 5, 2);
  solid(e1, 0, 7.8, 55, 8, 8);
  solid(e, 1, 37.3, 71, 9, 14);
  solid(e, 1, 38.8, 88, 9, 10);
  solid(e, 0, 40, 108, 14, 14, { checkpoint: [2.5, 4.5], turn: f.yaw });
  // Ice right across the ledge, and a gap for a kick and a dive
  solid(f, 0, 41.5, 23, 11, 22);
  pane(f, 41.5, 28, 11, 3.6, 3);
  solid(f, 1, 42.7, 49, 9, 14);
  solid(f, 0, 43.3, 76, 14, 14, { checkpoint: [2.5, 4.5], turn: g.yaw });
  cracked(g, 0, 44.8, 13, 3.2);
  cracked(g, 1.5, 46.3, 19.5, 3.2);
  cracked(g, -1, 47.8, 26, 3.2);
  solid(g, 1, 49.2, 37, 9, 12);
  solid(g, 0, 49.2, 50, 14, 14);
  solid(h, 1, 50.7, 17, 9, 10);
  solid(h, 1, 52.5, 26.5, 9, 9);
  solid(h, 0, 52.5, 38, 14, 14);
  solid(gate, 0, 54.3, 12.5, 9, 11);
  solid(gate, 0, 56.1, 25, 14, 14);
  peaksTop = gate.ahead(7.5, 56.1);

  // The mountain around all of that, with water from the melting snow. The river is as high as fits under the path.
  const [cx, cz] = gate.spot(0, 25);
  const m = newMountain({ west: -307.5, east: -40, north: -275, south: 60, x: cx, z: cz, y: 56.1, half: 7, steep: 1.4, material: SNOW_SLOPE, dust: 0xffffff, splash: 0xbfe8ff });
  const wide = list => list.map(([depth, river, right = 15.5]) => [depth, river, 13.5, right]), narrow = list => list.map(([depth, river]) => [depth, river, 8, 8]);
  way(m, a, 173.3, wide([[0, -3], [24, -2.5], [32, -1.6], [60, -0.6], [94, 1.6], [102, 3], [124, 3.4], [161, 4], [173.3, 5]]), { from: 1, cool: 23 });
  way(m, b, 246.5, wide([[0, 5], [60, 5], [84, 5.4], [106, 10.5], [115, 11.4], [137, 12], [165, 13.4], [173, 14.8], [187, 15], [235, 15], [246.5, 15.2]]));
  way(m, c, 172.7, wide([[0, 15.2], [60, 15.2], [63, 15.2, 32], [81, 15.3, 32], [84, 15.6], [104, 20], [121, 21.5], [161, 24.5], [172.7, 25.6]]), { climb: 0.2, reach: 80 });
  way(m, d, 182, wide([[0, 25.6], [53, 26.6], [71, 28], [100, 28.4], [123, 30], [170, 32.6], [182, 33]]), { fall: 2.2 });
  way(m, e, 108, [...wide([[0, 33], [60, 33.4]]), ...narrow([[64, 34.4], [93, 36], [108, 37.2]])], { climb: 0.3, fall: 2.2 });
  way(m, f, 76, narrow([[0, 37.2], [12, 38.4], [42, 39.5], [69, 40.4], [76, 40.6]]), { climb: 0.3 });
  way(m, g, 50, narrow([[0, 40.6], [11, 41.5], [31, 46], [50, 46.5]]), { climb: 0.1 });
  way(m, h, 38, narrow([[0, 46.5], [12, 47.6], [22, 49], [38, 49.8]]), { climb: 0.1 });
  way(m, gate, 18, [[0, 49.8, 6.5, 6.5], [18, 51, 6.5, 6.5]], { from: 8, to: 0, climb: 0.1 });
  stream(m, cx - 6, cz + 3, -1, 0, 126);
  stream(m, cx - 3, cz - 6, 0, -1, 186);
  stream(m, cx + 4, cz + 6, 0, 1, 130);
  stream(m, ...h.spot(0, 10), 1, 0, 95);
  stream(m, ...a.spot(-12, 28), 0, 1, 22);   // the end of the river, to the sea
  raiseMountain(m);
  forest(m, pineShape, 110);

  plant(a, pineShape, [[-11, 0, 4], [-12.5, 0, 17], [12.5, 0, 3.5], [12.6, 0, 21]]);
  plant(a2, pineShape, [[-9.5, 3.2, 104], [9.5, 3.2, 104], [-10, 5, 165], [-10, 5, 183]]);
  plant(b1, pineShape, [[-9, 5, 65], [9, 5, 79]]);
  plant(b2, pineShape, [[-9.5, 7.4, 118], [-9.5, 7.4, 135]]);
  plant(b3, pineShape, [[-8.5, 8.2, 185], [8.5, 8.2, 175], [-10, 8.2, 238.5], [-10, 8.2, 256]]);
  plant(c1, pineShape, [[-11.5, 8.2, 62], [-11.5, 8.2, 80.5]]);
  plant(c2, pineShape, [[-8.5, 10.2, 109], [8.5, 10.2, 119.5]]);
  plant(c, pineShape, [[-10, 28.6, 182]]);
  plant(d1, pineShape, [[9, 7, 56], [-9.5, 7, 69]]);
  plant(d2, pineShape, [[-9.5, 8, 106.5], [9.5, 8, 121.5]]);
  plant(d, pineShape, [[-10, 36, 173], [-10, 36, 191]]);
  plant(e, pineShape, [[-5.5, 40, 113.5]]);
  plant(f, pineShape, [[-5.5, 43.3, 81.5]]);
  plant(peaksTop, pineShape, [[-5.8, 0, 11.8]]);

  // A snow cow by the first field
  const [sx, sz] = a.spot(-9, 9);
  const snowCow = addMesh(merge([
    [blob(0.95, 0, 0.8, 0, 2), 0xf4f9ff], [blob(0.7, 0, 1.95, 0, 2), 0xf4f9ff], [blob(0.5, 0, 2.85, 0.05, 2), 0xf4f9ff],
    [blob(0.27, 0, 2.72, 0.42, 2, 0.7), 0xf3a6b0], [blob(0.06, 0.18, 3.0, 0.48), 0x222222], [blob(0.06, -0.18, 3.0, 0.48), 0x222222],
    [cone(0.08, 0.35, 0.25, 3.4, 0), 0xe8d9b0], [cone(0.08, 0.35, -0.25, 3.4, 0), 0xe8d9b0],
    [new THREE.TorusGeometry(0.46, 0.1, 8, 20).rotateX(Math.PI / 2).translate(0, 2.42, 0), 0xd9483b],
  ]), SMOOTH, sx, 0, sz, scene);
  snowCow.rotation.y = a.yaw - 0.4;
  platform(sx, 3.2, sz, 1.5, 1.5, { h: 3.2, hidden: true });

  addCans(peaks, a, [[8, 0.05, 12], [-17, 2, 38.3], [-2, 3.6, 72.8]]);
  addCans(peaks, a2, [[9, 3.2, 115.5]]);
  addCans(peaks, b1, [[8.5, 5, 55]]);
  addCans(peaks, b, [[3, 10.2, 92], [0, 17.4, 155]]);
  addCans(peaks, b2, [[8.5, 11, 129]]);
  addCans(peaks, b3, [[1.2, 8.2, 212]]);
  addCans(peaks, c1, [[-3, 8.2, 30], [-10, 8.2, 78]]);
  addCans(peaks, c, [[0, 25.6, 138.7], [5, 26.6, 151]]);
  addCans(peaks, d, [[4.5, 30.4, 38], [-1.5, 36, 147]]);
  addCans(peaks, d1, [[-9, 7, 62], [0, 7, 99]]);
  addCans(peaks, e1, [[2.5, 7.8, 57.5]]);
  addCans(peaks, e, [[4.5, 38.8, 89]]);
  addCans(peaks, f, [[4, 42.7, 50]]);
  addCans(peaks, g, [[1.5, 46.3, 19.5]]);
  addCans(peaks, h, [[4.5, 50.7, 17]]);
  addGoal(peaks, peaksTop, 0, 0, 17.5);

  stagePad(a, 0, 0, 2.6, null);
}

