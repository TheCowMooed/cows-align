// The music on paper: plays every tune against a stand-in for the browser's audio, and looks for wrong numbers and sour notes
const src = require('fs').readFileSync('long.check.mjs', 'utf8');
const code = src.slice(src.indexOf('// ---------- Moosic ----------'), src.indexOf("for (const type of ['pointerdown', 'keydown']) {"));
const bad = [], played = []; let made = 0;
const okay = (what, v) => { if (!Number.isFinite(v)) bad.push(what + ' ' + v); };
const param = name => { let last = -1; const at = (kind, v, t) => { okay(name + ' value', v); okay(name + ' time', t); if (kind === 'exp' && v <= 0) bad.push(name + ' ramps to ' + v); if (t < last - 1e-9) bad.push(`${name} goes back in time ${last} > ${t}`); last = Math.max(last, t); };
  return { log: [], value: 0, setValueAtTime(v, t) { if (v <= 0) bad.push(name + ' starts at ' + v); at('set', v, t); this.log.push(v); }, exponentialRampToValueAtTime(v, t) { at('exp', v, t); this.log.push(v); }, setTargetAtTime(v, t) { okay('target', v); okay('target time', t); } }; };
const node = kind => { made++; return { kind, gain: param('gain'), frequency: param('frequency'), detune: param('detune'), connect(o) { if (!o) bad.push('connects to nothing'); return o; }, disconnect() {}, start(t, off, long) { okay('start', t); this.t = t; }, stop(t) { okay('stop', t); if (t <= this.t) bad.push('stops before it starts'); played.push([this.t, t, this]); } }; };
const audio = { state: 'running', currentTime: 0, sampleRate: 800, destination: node('end'), createOscillator: () => node('osc'), createGain: () => node('gain'), createBiquadFilter: () => node('filter'), createDynamicsCompressor: () => Object.assign(node('press'), { threshold: {}, ratio: {}, knee: {} }), createBufferSource: () => node('noise'), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
const saved = { music: 0.6 };
const moosic = new Function('audio', 'saved', 'setTimeout', code + '\nreturn moosic;')(audio, saved, f => f());
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
for (const [name, tune] of Object.entries(moosic.TUNES)) {
  let sour = 0, strong = 0, low = 999, high = 0; const where = [];
  tune.bars.forEach((bar, b) => bar.notes.forEach((n, s) => { if (!n) return; low = Math.min(low, n.n); high = Math.max(high, n.n);
    if (s % (tune.steps === 6 ? 6 : 4)) return; strong++; const c = bar.chords[Math.floor(s / tune.steps * bar.chords.length)], pcs = c.kind.map(k => (c.root + k) % 12);
    if (!pcs.includes(n.n % 12)) { sour++; where.push(`part ${bar.name} bar ${bar.i + 1} step ${s + 1}: ${NAMES[n.n % 12]} on ${pcs.map(p => NAMES[p]).join(' ')}`); } }));
  played.length = 0; made = 0; const t0 = audio.currentTime, long = tune.bars.length * tune.steps * tune.sec, dt = 1 / 60;
  for (let t = 0; t < long; t += dt) { audio.currentTime += dt; moosic.play(name, false); }
  let most = 0; for (let t = t0; t < t0 + long; t += 0.05) most = Math.max(most, played.filter(p => p[0] <= t && p[1] > t).length);
  console.log(`${name.padEnd(8)} ${tune.bars.length} bars, ${long.toFixed(0)} s, notes ${NAMES[low % 12]}${Math.floor(low / 12) - 1} to ${NAMES[high % 12]}${Math.floor(high / 12) - 1}, ${(played.length / long).toFixed(0)} voices a second, at most ${most} at once, strong beats off the chord: ${sour} of ${strong}`);
  [...new Set(where)].forEach(w => console.log('    ' + w));
}
moosic.play('lift', true); moosic.cheer(); for (let i = 0; i < 400; i++) { audio.currentTime += 1 / 60; moosic.play('works', i > 300); }
saved.music = 0; for (let i = 0; i < 30; i++) { audio.currentTime += 1 / 60; moosic.play('works', false); } const was = made; for (let i = 0; i < 60; i++) { audio.currentTime += 1 / 60; moosic.play('works', false); } console.log('slider at zero plays:', made - was);
saved.music = 0.5; audio.currentTime += 100; const m = made; moosic.play('works', false); audio.currentTime += 100; moosic.play('works', false); console.log('back after 100 s away, catches up with', made - m, 'nodes');
console.log('places:', [null, 1, 2, 3, 4, 5].map(n => moosic.of(n && { number: n })).join(' '), '; wrong numbers:', bad.length, [...new Set(bad)].slice(0, 6).join(' | '));
