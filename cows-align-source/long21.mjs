// Forgets the player's progress, once, at the user's wish (2026-12-24). Runs after long20.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// It has to come before the stages, which read their best times as they are made
swap("// ---------- Scene ----------\n", `// ---------- A fresh start ----------
// Forgets all best times, grass, cans and cubes the first time that the game opens with this name. The settings stay.
const FRESH = '2026-12-24';
try {
  if (localStorage.getItem('cows-align-fresh') !== FRESH) {
    localStorage.setItem('cows-align-fresh', FRESH);
    const { sound = 1, turn = 1 } = JSON.parse(localStorage.getItem('cows-align-progress')) ?? {};
    for (const key of Object.keys(localStorage)) if (key.startsWith('cows-align-best-')) localStorage.removeItem(key);
    localStorage.setItem('cows-align-progress', JSON.stringify({ sound, turn }));
  }
} catch {}

// ---------- Scene ----------
`);

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long21 done');
