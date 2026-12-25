// A button in the settings (Q menu) that forgets the player's progress. Runs after long23.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// ----- Forgetting, shared with the one-time wipe -----
swap(`// Forgets all best times, grass, cans and cubes the first time that the game opens with this name. The settings stay.
const FRESH = '2026-12-24';
`, `// Forgets all best times, grass, cans and cubes. The settings stay.
function wipe() {
  try {
    const { sound = 1, turn = 1 } = JSON.parse(localStorage.getItem('cows-align-progress')) ?? {};
    for (const key of Object.keys(localStorage)) if (key.startsWith('cows-align-best-')) localStorage.removeItem(key);
    localStorage.setItem('cows-align-progress', JSON.stringify({ sound, turn }));
  } catch {}
}
// It also happens by itself the first time that the game opens with this name
const FRESH = '2026-12-24';
`);
swap(`    localStorage.setItem('cows-align-fresh', FRESH);
    const { sound = 1, turn = 1 } = JSON.parse(localStorage.getItem('cows-align-progress')) ?? {};
    for (const key of Object.keys(localStorage)) if (key.startsWith('cows-align-best-')) localStorage.removeItem(key);
    localStorage.setItem('cows-align-progress', JSON.stringify({ sound, turn }));
  }
`, `    localStorage.setItem('cows-align-fresh', FRESH);
    wipe();
  }
`);

// ----- The button. It asks first, with Yes away from where the button was, so that a double click does nothing. -----
swap('        <b>F</b><span>Fly, for testing</span>\n      </div>\n', `        <b>F</b><span>Fly, for testing</span>
      </div>
      <button id="reset" class="small">Reset progress</button>
      <div id="sure" class="hidden"><button id="resetYes" class="small">Yes</button><span>Erase all grass, cans and times?</span><button id="resetNo" class="small">No</button></div>
`);
swap('gap: 0.35em 1.6em; margin: 0.9em 0 0;', 'gap: 0.18em 1.6em; margin: 0.9em 0 0;');
swap('  #objective { margin-top: 1em;', `  #menu .small { margin-top: 0.7em; padding: 0.35em 1.2em; font-size: 1.25em; font-weight: bold; border-radius: 9em; background: var(--ink); color: var(--paper); }
  #sure { display: flex; align-items: baseline; gap: 1.2em; }
  #sure span { font-size: 1.35em; font-weight: bold; }
  #menu #resetYes { background: #b8352b; color: #fff; }
  #objective { margin-top: 1em;`);
swap("  $('tabKeys').classList.toggle('on', keys);\n}\n", `  $('tabKeys').classList.toggle('on', keys);
  askReset(false);
}
function askReset(asking) {
  $('reset').classList.toggle('hidden', asking);
  $('sure').classList.toggle('hidden', !asking);
}
`);
swap("$('sound').addEventListener('change', () => sfx.bell());\n", `$('sound').addEventListener('change', () => sfx.bell());
$('reset').addEventListener('click', () => askReset(true));
$('resetNo').addEventListener('click', () => askReset(false));
$('resetYes').addEventListener('click', () => { wipe(); location.reload(); });   // the whole world starts over with it
`);

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long24 done');
