// The real wipe and its button, with a stand-in for the storage and the page
const src = require('fs').readFileSync('long.check.mjs', 'utf8');
const block = src.slice(src.indexOf('function wipe()'), src.indexOf('// ---------- Scene ----------'));
const store = {}; const api = { getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const localStorage = new Proxy(store, { get: (t, k) => api[k] ?? t[k] });
const fill = () => Object.assign(store, { 'cows-align-fresh': '2026-12-24', 'cows-align-best-plains-stage-1': '33', 'cows-align-best-summit-stage-2': '80', 'cows-align-progress': JSON.stringify({ found: ['a'], cans: { a: [1] }, sugar: [2], total: 9, sound: 0.4, turn: 2, opened: true, flown: ['a'] }), 'other-game': 'keep' });
fill(); const wipe = new Function('localStorage', block + '\nreturn wipe;')(localStorage);
console.log('opens again, nothing lost:', Object.keys(store).length === 5);
const ask = src.slice(src.indexOf('function askReset('), src.indexOf('\n}\n', src.indexOf('function askReset(')) + 3), clicks = src.split('\n').filter(l => /^\$\('reset/.test(l)).join('\n');
const el = {}, $ = id => el[id] ??= { on: {}, hidden: id === 'sure', classList: { toggle: (c, v) => { el[id].hidden = v; } }, addEventListener: (t, f) => { el[id].on[t] = f; } }; let reloads = 0;
new Function('$', 'wipe', 'location', ask + clicks)($, wipe, { reload: () => reloads++ });
const show = n => console.log(n.padEnd(8), 'button', !$('reset').hidden, 'question', !$('sure').hidden, 'reloads', reloads, 'times left', Object.keys(store).filter(k => k.includes('best')).length);
$('reset').hidden = false; $('sure').hidden = true; show('start'); el.reset.on.click(); show('reset'); el.resetNo.on.click(); show('no'); el.reset.on.click(); el.resetYes.on.click(); show('yes');
console.log(store);
