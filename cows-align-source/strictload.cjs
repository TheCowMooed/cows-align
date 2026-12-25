// Loads the game with the strict stand-ins and lets a few frames go by in every place. PAGE=file.mjs for another version
process.env.STRICT = '1';
let g; try { g = require('./whole.cjs'); } catch (e) { const at = e.stack.split('\n').filter(l => /<anonymous>:\d+/.test(l)).slice(0, 6).map(l => l.match(/at (\S+) .*<anonymous>:(\d+):/)?.slice(1).join(':')).join(' < '); console.log('CRASH while loading:', e.message, '| lines (minus 2 for the file):', at); process.exit(1); }
const { notes } = require('./strict3.cjs'); console.log('loaded', g.platforms.length, 'platforms;', notes.length, 'notes'); notes.slice(0, 12).forEach(n => console.log('  ', n));
module.exports = g;
if (require.main !== module) return;
// A few frames in every place, with everything that moves going around
const step = (name, f) => { try { f(); console.log('ok  ', name); } catch (e) { const at = e.stack.split('\n').filter(l => /<anonymous>:\d+/.test(l)).slice(0, 5).map(l => l.match(/at (\S+) .*<anonymous>:(\d+):/)?.slice(1).join(':')).join(' < '); console.log('CRASH', name + ':', e.message, '|', at); } };
const frames = n => { for (let i = 0; i < n; i++) { for (let j = 0; j < 2; j++) { g.movePlatforms(1 / 120); if (g.state !== 'warp') g.step(1 / 120); } g.animate(1 / 60); } };
step('main square', () => { g.play(null); frames(60); });
for (const s of g.stages) step(s.place, () => { g.play(s); frames(60); });
for (const mode of ['circle', 'down', 'moon', 'away']) step('ship: ' + mode, () => { g.play(g.plains); g.setUfo(mode); frames(60); });
step('calling the ship', () => { g.setUfo('away'); g.callUfo(); frames(500); });
step('its crash', () => { g.play(g.plains); g.pos.set(g.ufo.x + 6, 6, g.ufo.z + 12); frames(300); });
step('ride', () => { g.pos.set(g.ufo.x, g.ufo.y + 2, g.ufo.z); frames(700); });
step('all along stage 6', () => { g.play(g.cosmos); for (const p of g.platforms.filter(p => p.y > 380 && !p.gone)) { g.pos.set(p.x, p.y + 0.1, p.z); g.vel.set(0, 0, 0); g.flatTime = 0; frames(6); } });
step('jumping in stage 6', () => { g.play(g.cosmos); for (let i = 0; i < 900; i++) { if (i % 50 === 0) g.jumpBuffer = 0.12; if (i % 70 === 0) g.rollBuffer = 0.12; g.keys.add('KeyW'); frames(1); } g.keys.clear(); });
step('book', () => { for (let i = 0; i < 3; i++) g.showBook(); });
step('objective', () => g.objective());
step('frame of the page', () => { for (let i = 1; i < 20; i++) g.frame(performance.now() + i * 16); });
console.log(notes.length, 'notes'); notes.slice(0, 9).forEach(n => console.log('  ', n));
