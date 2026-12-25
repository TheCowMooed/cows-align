// The way to stage 6 on paper: bells, the call, the crash, the ride, and what happens when it is broken off
const { execFileSync } = require('child_process');
if (!process.env.STORE) { const g = require('./whole.cjs'), store = {}; g.stages.slice(0, 5).forEach(s => { store[s.key] = 60; }); store['cows-align-progress'] = JSON.stringify({ opened: true, found: g.stages.slice(0, 5).map(s => s.key), lobby: 'picnic' }); const run = require('child_process').spawnSync(process.execPath, [__filename], { env: { ...process.env, STORE: JSON.stringify(store) }, encoding: 'utf8' }); console.log(run.stdout + run.stderr.slice(0, 1500)); process.exit(run.status); }
const g = require('./whole.cjs'), bot = require('./bot6.cjs')(g), { pos, ufo, saved } = g;
const cake = () => { g.play(null); pos.set(0, 15, 22.5); bot.tick(); g.bigBell.userData.swing = 0; };
console.log('starts with:', g.objective(), '| ship', ufo.mode);
g.bigBell.userData.swing = 0; cake(); console.log('bell without cowbells: ship', ufo.mode);
g.goldBells.forEach((b, i) => {
  const under = g.platforms.filter(p => !p.gone && Math.abs(p.x - b.x) < p.w / 2 && Math.abs(p.z - b.z) < p.d / 2 && Math.abs(p.base.y - (b.y - 1.5)) < 0.05), blocked = g.platforms.filter(p => !p.gone && Math.abs(p.x - b.x) < p.w / 2 + 0.4 && Math.abs(p.z - b.z) < p.d / 2 + 0.4 && p.y > b.y - 1.2 && p.y - p.h < b.y + 0.5);
  g.play(g.peaks); pos.set(b.x + 0.5, b.y - 1.4, b.z); g.vel.set(0, 0, 0); bot.tick(10); console.log(`bell ${i + 1}: ground under it ${under.length > 0}, something in it ${blocked.length > 0}, got ${saved.cowbells.length}`, '|', g.objective());
});
cake(); console.log('bell with cowbells: ship', ufo.mode, '| called', saved.called, '|', g.objective());
const path = []; for (let i = 0; i < 8; i++) { path.push([ufo.x, ufo.y, ufo.z].map(v => v.toFixed(0)).join(',')); bot.wait(1); } console.log('flies', path.join('  '), '->', ufo.mode);
g.play(g.plains); pos.set(35, 5.9, -172); bot.wait(0.3); console.log('stage', g.stage?.place, 'at', bot.where());
const log = (name, r) => console.log(name.padEnd(26), r, '| cow', bot.where(), '| ship', ufo.mode, ufo.t.toFixed(1));
log('daisy 1', bot.leap([35, -185.1], 5.9)); log('daisy 2', bot.leap([35, -190.5], 6)); log('field', bot.leap([35, -199], 5.8));
bot.go([28, -224], () => ufo.mode === 'down', 8); log('crash', ''); bot.wait(1.5); log('after it', `quake ${ufo.hit.toFixed(1)}`);
const far = Math.hypot(pos.x - ufo.x, pos.z - ufo.z); console.log('cow is', far.toFixed(1), 'from it; solids there:', ufo.solids.every(p => !p.gone));
bot.go([ufo.x + 6.4, ufo.z], undefined, 9); let s = bot.t; g.keys.clear();
while (!ufo.on && bot.t - s < 6) { bot.face([ufo.x, ufo.z]); g.keys.add('KeyW'); if (g.ground) bot.press('Space'); bot.tick(); } g.keys.clear(); log('aboard', ufo.on);
const ys = []; let k = 0; s = bot.t; g.keys.add('KeyD'); while (ufo.on && bot.t - s < 15) { if (k++ % 120 === 0) ys.push(`${pos.y.toFixed(0)}(${(pos.x - 27).toFixed(0)},${(pos.z + 227.5).toFixed(0)})`); bot.tick(); } g.keys.clear(); console.log('ride:', ys.join(' '), 'took', (bot.t - s).toFixed(1));
log('arrived', g.stage?.place); bot.wait(2); log('landed', `ground ${!!g.ground}, pull ${g.pull}, song ${g.song}, clock starts ${g.time}`); console.log('found', saved.found.includes(g.cosmos.key), '|', g.objective());
g.play(g.plains); bot.wait(0.2); log('back in stage 1', '');
const board = () => { pos.set(ufo.x, ufo.y + 2, ufo.z); g.vel.set(0, 0, 0); bot.tick(3); return ufo.on; };
g.play(g.plains); pos.set(27, 9, -227); console.log('boards', board()); bot.wait(3); g.play(g.plains); bot.wait(1); log('R in the middle of a ride', `on ${ufo.on}`);
console.log('boards', board()); bot.wait(3); g.play(null); bot.wait(1); log('L in the middle of a ride', `on ${ufo.on}`);
g.play(g.plains); console.log('boards', board()); bot.wait(3); g.toggleFlying(); bot.wait(0.5); log('F in the middle of a ride', `on ${ufo.on} flying ${g.flying}`); g.toggleFlying(); 
g.play(null); bot.wait(0.5); g.flying = true; g.toggleFlying(); bot.wait(0.1);
g.play(g.cosmos); bot.wait(1); log('book to stage 6', `ground ${!!g.ground}`); g.animate(0.016); g.showBook(); g.takePicture(g.cosmos, { width: 1, height: 1, getContext: () => ({ drawImage() {} }) }); g.animate(0.016); console.log('night', g.night.value, 'far', g.camera.far, 'camera y', g.camera.position.y.toFixed(0));
g.play(null); g.animate(0.016); console.log('night in the square', g.night.value, 'far', g.camera.far, '| sounds', JSON.stringify(g.calls));
