// Renders the tunes to samples with a small copy of the browser's oscillators, filters and gains, to measure how loud things are
const src = require('fs').readFileSync('long.check.mjs', 'utf8'), RATE = 22050;
const code = src.slice(src.indexOf('// ---------- Moosic ----------'), src.indexOf("for (const type of ['pointerdown', 'keydown']) {"));
const sfxCode = src.slice(src.indexOf('function tone(type'), src.indexOf('// ---------- Moosic ----------'));
class Param { constructor(v) { this.value = v; this.e = []; } setValueAtTime(v, t) { this.e.push([t, v, 0]); } exponentialRampToValueAtTime(v, t) { this.e.push([t, v, 1]); } setTargetAtTime() {}
  at(t) { const e = this.e; if (!e.length) return this.value; let i = e.length - 1; while (i >= 0 && e[i][0] > t) i--; if (i < 0) return e[0][1]; const n = e[i + 1]; if (n && n[2]) return e[i][1] * (n[1] / e[i][1]) ** ((t - e[i][0]) / (n[0] - e[i][0])); return e[i][1]; } }
let voices = [];
const mk = kind => ({ kind, gain: new Param(1), frequency: new Param(350), detune: new Param(0), threshold: {}, ratio: {}, knee: {}, connect(o) { this.to = o; return o; }, disconnect() {}, start(t) { this.t = t; if (this.kind !== 'osc' || this.to.kind === 'filter') voices.push(this); }, stop(t) { this.end = t; } });
const audio = { state: 'running', currentTime: 0, sampleRate: 100, destination: mk('end'), createOscillator: () => mk('osc'), createGain: () => mk('gain'), createBiquadFilter: () => mk('filter'), createDynamicsCompressor: () => mk('press'), createBufferSource: () => mk('noise'), createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
const saved = { music: 1, sound: 1 }, moosic = new Function('audio', 'saved', 'setTimeout', code + '\nreturn moosic;')(audio, saved, f => 0);
const sfx = new Function('audio', 'saved', 'AudioContext', sfxCode + '\nreturn sfx;')(audio, saved, 0);
const render = (list, from, sec) => { const buf = new Float32Array(Math.ceil(sec * RATE));
  for (const v of list) { const f = v.to, g = f.to, end = v.end ?? v.t + 0.35; let ph = 0, z1 = 0, z2 = 0, c = null; const a = Math.max(0, Math.floor((v.t - from) * RATE)), b = Math.min(buf.length, Math.floor((end - from) * RATE));
    for (let i = a; i < b; i++) { const t = from + i / RATE; if (!c || (i - a) % 32 === 0) { const w = 2 * Math.PI * Math.min(f.frequency.at(t), RATE * 0.45) / RATE, al = Math.sin(w) / 2, cs = Math.cos(w), a0 = 1 + al; const lp = (f.type ?? 'lowpass') === 'lowpass', hp = f.type === 'highpass';
        c = lp ? [(1 - cs) / 2 / a0, (1 - cs) / a0, (1 - cs) / 2 / a0] : hp ? [(1 + cs) / 2 / a0, -(1 + cs) / a0, (1 + cs) / 2 / a0] : [al / a0, 0, -al / a0]; c.push(-2 * cs / a0, (1 - al) / a0, v.kind === 'osc' ? v.frequency.at(t) : 0, g.gain.at(t)); }
      ph = (ph + c[5] / RATE) % 1; const x = v.kind === 'noise' ? Math.random() * 2 - 1 : v.type === 'sine' ? Math.sin(2 * Math.PI * ph) : v.type === 'square' ? (ph < 0.5 ? 1 : -1) : v.type === 'sawtooth' ? 2 * ph - 1 : 1 - 4 * Math.abs(ph - 0.5);
      const y = c[0] * x + z1; z1 = c[1] * x - c[3] * y + z2; z2 = c[2] * x - c[4] * y; buf[i] += y * c[6]; } } return buf; };
const db = v => (20 * Math.log10(v + 1e-9)).toFixed(1).padStart(6), rms = b => Math.sqrt(b.reduce((n, v) => n + v * v, 0) / b.length), peak = b => b.reduce((n, v) => Math.max(n, Math.abs(v)), 0);
voices = []; sfx.jump(); let b = render(voices, 0, 0.18); console.log('jump sound   ', 'average', db(rms(b)), 'peak', db(peak(b))); voices = []; sfx.moo(); b = render(voices, 0, 1.4); console.log('moo sound    ', 'average', db(rms(b)), 'peak', db(peak(b)));
console.log('music before the slider; the start value makes it about 6 less. Per part: line alone, backing alone, both, peak');
for (const [name, tune] of Object.entries(moosic.TUNES)) { const seen = new Set();
  tune.bars.forEach((bar, k) => { if (bar.i !== 0) return; const by = bar.notes.find(n => n)?.by.name ?? '?', id = bar.name + by; if (seen.has(id)) return; seen.add(id);
    const play = (line, back) => { voices = []; let t = 0; const g = mk('gain'); for (let q = 0; q < 4; q++) { const br = tune.bars[(k + q) % tune.bars.length]; for (let s = 0; s < tune.steps; s++) { const n = br.notes[s]; if (line && n) n.by(g, t, n.n, n.long * tune.sec * 0.95, tune.vol * n.more); if (back) tune.back(g, t, s, br.chords[Math.floor(s / tune.steps * br.chords.length)], br, tune.sec); t += tune.sec; } } return render(voices, 0, t); };
    const L = play(1, 0), B = play(0, 1), all = play(1, 1); console.log(`${name.padEnd(8)} ${bar.name} ${by.padEnd(8)}`, db(rms(L)), db(rms(B)), db(rms(all)), db(peak(all))); }); }
