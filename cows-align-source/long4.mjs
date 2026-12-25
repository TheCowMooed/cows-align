// The fly key, for testing. Runs after long3.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

swap(`  #cans::before {`, `  #hud #fly { background: #2f62b5cc; }
  #cans::before {`);
swap(`<div id="hot" class="hidden"></div>`, `<div id="hot" class="hidden"></div><div id="fly" class="hidden"></div>`);
swap(`let safeTime = 0;  `, `let flying = false, flew = false, landing = false;   // the fly key: on now, used in this run, and not back on solid ground yet
let safeTime = 0;  `);
swap(`  safeTime = 1;
  spin = 1;`, `  flying = landing = false;
  safeTime = 1;
  spin = 1;`);
swap(`  time = 0;
  reached = -1;`, `  time = 0;
  flew = false;
  reached = -1;`);
swap(`  if (e.code === 'KeyR') { play(stage); return; }`, `  if (e.code === 'KeyR') { play(stage); return; }
  if (e.code === 'KeyF') { toggleFlying(); return; }`);

// Times from runs with flying in them don't count
swap(`  const first = !stage.best, record = first || time < stage.best;`, `  const first = !stage.best, record = !flew && (first || time < stage.best);`);
swap("Time: ${showTime(time)}${record ? ' (new best!)' : ''}", "Time: ${showTime(time)}${flew ? ' (flew, so not saved)' : record ? ' (new best!)' : ''}");
swap("${time < stage.dev ? ' (beaten!)' : ''}", "${!flew && time < stage.dev ? ' (beaten!)' : ''}");

swap(`const inLava = () =>`, `// The way the player is steering, as seen from the camera: x, z, and 0 if there is none
function steering() {
  const f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
  const s = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  const mx = -Math.sin(yaw) * f + Math.cos(yaw) * s, mz = -Math.cos(yaw) * f - Math.sin(yaw) * s;
  const len = Math.hypot(mx, mz);
  return [mx / (len || 1), mz / (len || 1), len];
}

// ---------- Flying, for testing ----------
// F turns it on and off. The cow goes through everything, and nothing can hurt it or be eaten.
const FLY_SPEED = 40, FLY_UP = 25, FLY_FAR = 460, FLY_HIGH = 160;
function toggleFlying() {
  if (state !== 'play') return;
  flying = !flying;
  ground = wind = null;
  gusting = low = false;
  height = H;
  rollTime = -1;
  coyote = jumpBuffer = rollBuffer = milkTime = springTime = hotTime = 0;
  spin = 1;
  jumpKind = 'normal';
  vel.set(0, 0, 0);
  if (flying) { flew = true; sfx.spring(); return; }
  sfx.appear();
  landing = true;
  lastFloor = -Infinity;   // it may drop from any height
  // Up on top of whatever it is inside of
  for (let p; p = platforms.find(p => overXZ(p, R) && pos.y < p.y && pos.y + H > p.y - p.h);) pos.y = p.y;
}
function fly(dt) {
  const [mx, mz, len] = steering(), ease = 1 - Math.exp(-7 * dt), go = len > 0 ? FLY_SPEED : 0;
  const up = (down('Space') - down('ShiftLeft', 'ShiftRight')) * FLY_UP;
  vel.x += (mx * go - vel.x) * ease;
  vel.y += (up - vel.y) * ease;
  vel.z += (mz * go - vel.z) * ease;
  if (len > 0) {
    const diff = Math.atan2(mx, mz) - facing;
    facing += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-14 * dt));
  }
  jumpKind = len > 0 ? 'dive' : 'normal';   // stretched out, like a super cow
  jumpBuffer = rollBuffer = 0;
  pos.addScaledVector(vel, dt);
  pos.y = THREE.MathUtils.clamp(pos.y, WATER_Y + 0.5, FLY_HIGH);
  const far = Math.hypot(pos.x, pos.z);
  if (far > FLY_FAR) { pos.x *= FLY_FAR / far; pos.z *= FLY_FAR / far; }
}
// Where the cow lands after flying is where it comes back to, so that one part can be tried again and again
function landHere() {
  landing = false;
  if (!stage) return;
  reached = ground.order - 1;
  spawn.set(pos.x, pos.y + 0.3, pos.z);
  spawnYaw = yaw;
}

const inLava = () =>`);
swap(`function step(dt) {
  safeTime -= dt;`, `function step(dt) {
  if (flying) { fly(dt); return; }
  safeTime -= dt;`);
swap(`  const f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown');
  const s = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
  let mx = -Math.sin(yaw) * f + Math.cos(yaw) * s;
  let mz = -Math.cos(yaw) * f - Math.sin(yaw) * s;
  const len = Math.hypot(mx, mz);
  if (len > 0) { mx /= len; mz /= len; }
`, `  const [mx, mz, len] = steering();
`);
swap(`  // Checkpoints only count going forward
`, `  if (landing && ground && !ground.move && !ground.crack && !ground.sink && !ground.lava) landHere();

  // Checkpoints only count going forward
`);
swap(`  if (hotTime <= 0) return;
  $('hot').textContent`, `  $('fly').classList.toggle('hidden', !flying && !(stage && flew));
  $('fly').textContent = flying ? 'Flying: Space up, Shift down, F to land' : 'You flew, so this time will not be saved';
  if (hotTime <= 0) return;
  $('hot').textContent`);
// A new name for the saved best time of Stage 1, so that it starts fresh
swap(`style: GRASSY, color: 0x8dff9a, dev: 60,`, `style: GRASSY, color: 0x8dff9a, route: 'fresh', dev: 40,`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('fly key added');
