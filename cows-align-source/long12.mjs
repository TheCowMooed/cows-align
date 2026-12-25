// Icicles that are part of their snow platform. Runs after long11.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const from = s.indexOf('  // Icicles under the edges of everything snowy\n'), end = "hanging, o => o.scale.set(1, pick(0.3, 1.1), 1));\n", to = s.indexOf(end, from) + end.length;
if (from < 0 || to < from) throw new Error('icicles');
s = s.slice(0, from) + `  // Icicles that grow out of the edge of the snow, in small groups. They hang on their platform, so they move and vanish with it.
  for (const p of platforms) {
    if (p.turf !== 'snow' || p.hidden) continue;
    const spots = [], longest = Math.min(1.15, p.h - 0.45);
    const covered = (x, z) => platforms.some(q => q !== p && !q.move && q.y > p.y - 0.5 && q.y - q.h < p.y - 0.5 &&
      Math.abs(p.x + x - q.x) < q.w / 2 + 0.1 && Math.abs(p.z + z - q.z) < q.d / 2 + 0.1);
    for (const alongX of [true, false]) for (const side of [-1, 1]) {
      const reach = (alongX ? p.w : p.d) / 2 - 0.25, out = side * ((alongX ? p.d : p.w) / 2 + 0.02);
      const add = (t, long) => {
        const [x, z] = alongX ? [t, out] : [out, t];
        if (Math.abs(t) < reach && !covered(x, z)) spots.push({ x, z, long, turn: alongX ? 0 : Math.PI / 2 });
      };
      for (let t = pick(0.1, 1) - reach; t < reach; t += pick(0.9, 2.1)) {
        const long = pick(0.4, 1) * longest;
        add(t, long);
        if (Math.random() < 0.6) add(t - pick(0.2, 0.32), long * pick(0.35, 0.65));
        if (Math.random() < 0.6) add(t + pick(0.2, 0.32), long * pick(0.35, 0.65));
      }
    }
    if (!spots.length || longest < 0.2) continue;
    const mesh = new THREE.InstancedMesh(hangingIce, ICICLE, spots.length), o = new THREE.Object3D();
    spots.forEach(({ x, z, long, turn }, i) => {
      const wide = 0.12 + 0.1 * long;
      o.position.set(x, p.h / 2 - 0.33, z);
      o.rotation.y = turn;
      o.scale.set(wide, long, wide * 0.75);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    });
    mesh.receiveShadow = true;
    p.group.add(mesh);
    if (p.fade) fadeOut([mesh], p);
  }
` + s.slice(to);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('icicles are part of the snow platforms');
