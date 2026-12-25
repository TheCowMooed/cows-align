// Big sheets of ice have scratches, frost and a soft shine on them, instead of rows of white dashes. Runs after long13.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
const from = s.indexOf('// Pairs of slanted streaks of light spread over a big flat piece of ice'), to = s.indexOf('// A plain slab, for bridges and gates');
if (from < 0 || to < from) throw new Error('glints');
s = s.slice(0, from) + `// What is on top of a big flat piece of ice: frost along the edge, cloudy spots, a soft shine, and scratches from skates.
// It is one picture for the whole piece, so nothing in it repeats.
function iceMarks(group, w, d, y) {
  const unit = Math.min(48, 1400 / Math.max(w, d)), wide = w * unit, long = d * unit;
  const map = drawTexture(Math.round(wide), Math.round(long), c => {
    const white = alpha => \`rgba(255, 255, 255, \${alpha})\`;
    // Only inside the shore, which has round corners
    c.beginPath();
    for (let i = 0; i < 120; i++) {
      const x = Math.cos(i * Math.PI / 60), z = Math.sin(i * Math.PI / 60), k = (x ** 6 + z ** 6) ** (-1 / 6) * 0.99;
      c.lineTo((0.5 + x * k / 2) * wide, (0.5 + z * k / 2) * long);
    }
    c.closePath();
    c.clip();
    c.strokeStyle = white(0.13);
    for (const size of [3.4, 2.5, 1.7, 1]) {
      c.lineWidth = size * unit;
      c.stroke();
    }
    for (let i = Math.ceil(w * d / 14); i > 0; i--) {
      const x = pick(0, wide), z = pick(0, long), r = pick(0.9, 3) * unit, cloud = c.createRadialGradient(x, z, 0, x, z, r);
      cloud.addColorStop(0, white(pick(0.08, 0.22)));
      cloud.addColorStop(1, white(0));
      c.fillStyle = cloud;
      c.fillRect(x - r, z - r, 2 * r, 2 * r);
    }
    // Broad bands of light that lie across it at a slant
    for (let z = pick(1, 4) * unit; z < long + wide; z += pick(9, 14) * unit) {
      const thick = pick(1.2, 2.6) * unit, shine = c.createLinearGradient(0, 0, 0, thick);
      shine.addColorStop(0, white(0));
      shine.addColorStop(0.5, white(0.22));
      shine.addColorStop(1, white(0));
      c.save();
      c.translate(0, z);
      c.rotate(-0.55);
      c.fillStyle = shine;
      c.fillRect(-wide, 0, wide * 4, thick);
      c.restore();
    }
    c.lineCap = 'round';
    for (let i = Math.ceil(w * d / 5); i > 0; i--) {
      const start = pick(0, 6.28), r = pick(1.5, 8) * unit;
      c.strokeStyle = white(pick(0.2, 0.6));
      c.lineWidth = pick(0.02, 0.05) * unit;
      c.beginPath();
      c.arc(pick(0, wide) - Math.cos(start) * r, pick(0, long) - Math.sin(start) * r, r, start, start + pick(0.15, 0.8));
      c.stroke();
    }
  });
  addMesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({
    map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }), 0, y + 0.004, 0, group).castShadow = false;
}

` + s.slice(to);
swap("  if (p.ice) addGlints(group, w * 0.8, d * 0.8, h / 2);", "  if (p.ice) iceMarks(group, w * 0.96, d * 0.96, h / 2);");
swap("  addGlints(group, w * 0.8, d * 0.8, h / 2);", "  iceMarks(group, w, d, h / 2);");
swap("  const N = 64, shore = Array.from", "  const N = Math.max(64, Math.round((w + d) * 3)), shore = Array.from");   // bigger ponds need more points
swap("so bigger pieces use addGlints instead.", "so bigger pieces use iceMarks instead.");
s = s.replace(/^const GLINT = new THREE\.MeshLambertMaterial.*\n/m, '');
if (/addGlints|\bGLINT\b/.test(s)) throw new Error('old glints left');
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('big ice has scratches and frost');
