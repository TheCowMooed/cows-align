// The book that Q opens. Runs after long5.mjs, on long.html
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };
swap(`</style>\n</head>`, fs.readFileSync('book.css', 'utf8') + `</style>\n</head>`);
swap(`\n<script type="module">`, fs.readFileSync('book.html', 'utf8') + `\n<script type="module">`);
swap(`// ---------- Input ----------`, fs.readFileSync('book.js', 'utf8') + `// ---------- Input ----------`);

// Shift alone rolls now
swap(`  if (['ShiftLeft', 'ShiftRight', 'KeyQ'].includes(e.code)) rollBuffer = 0.12;`, `  if (['ShiftLeft', 'ShiftRight'].includes(e.code)) rollBuffer = 0.12;`);
swap(`  if (e.ctrlKey || e.metaKey || e.altKey) return;`, `  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (state === 'menu') { if (!e.repeat) bookKey(e.code); return; }`);
swap(`  if (e.code === 'KeyL') { play(null); return; }`, `  if (e.code === 'KeyQ') { openBook(); return; }
  if (e.code === 'KeyL') { play(null); return; }`);
swap(`['Shift or Q: roll']`, `['Shift: roll']`);
swap(`'Too high? Jump, Shift or Q,'`, `'Too high? Jump, Shift,'`);
swap(`'Spring jump: jump, Shift or Q,'`, `'Spring jump: jump, Shift,'`);

// Saving
swap(`let state = 'play', time = 0, worldTime = 0;   // state: 'play', 'warp' (being teleported) or 'win'`,
`let state = 'play', time = 0, worldTime = 0;   // state: 'play', 'warp' (being teleported), 'win' or 'menu' (the book is open)`);
swap(`function startRun(s) {
  stage = s;`, `function startRun(s) {
  stage = s;
  if (!saved.found.includes(s.key)) { saved.found.push(s.key); save(); }`);
swap(`  for (const t of stage.cans) if (touches(t, 1.2)) {
    t.eaten = true;`, `  for (const t of stage.cans) if (touches(t, 1.2)) {
    t.eaten = true;
    if (!flew) keep(cansOf(stage), stage.cans.indexOf(t));`);
swap(`    c.eaten = true;
    c.mesh.visible = false;`, `    c.eaten = true;
    c.mesh.visible = false;
    keep(saved.sugar, cubes.indexOf(c));`);
swap(`'You flew, so this time will not be saved'`, `'You flew, so this run will not be saved'`);
swap(`'Step on a teleporter to start a stage'`, `'Step on a teleporter to start a stage. Q: your grass'`);

// Settings
swap(`  audio ??= new AudioContext();`, `  if (!saved.sound) return;
  audio ??= new AudioContext();`);
swap(`gain.gain.exponentialRampToValueAtTime(volume, t + 0.03);`, `gain.gain.exponentialRampToValueAtTime(volume * saved.sound, t + 0.03);`);
swap(`  yaw -= e.movementX * 0.006;
  pitch = THREE.MathUtils.clamp(pitch + e.movementY * 0.005, 0.08, 1.3);`, `  yaw -= e.movementX * 0.006 * saved.turn;
  pitch = THREE.MathUtils.clamp(pitch + e.movementY * 0.005 * saved.turn, 0.08, 1.3);`);
swap(`  steam: () => {`, `  page: () => { tone('triangle', 520, 760, 0.08, 0.08); },
  steam: () => {`);

// Nothing moves while the book is open
swap(`  const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;

  const steps = Math.max(1, Math.ceil(dt * 120));`, `  const reading = state === 'menu', dt = reading ? 0 : Math.min(Math.max((now - last) / 1000, 0), 0.05);
  last = now;
  if (reading && pictureDue) {
    pictureDue = false;
    takePicture(stages[picked], $('view'));
  } else if (!stage && filmed < films.length && worldTime > 0.3) {
    takePicture(stages[filmed], films[filmed].image);
    films[filmed++].needsUpdate = true;
  }

  const steps = reading ? 0 : Math.max(1, Math.ceil(dt * 120));`);
fs.writeFileSync('long.html', s);
fs.writeFileSync('long.check.mjs', s.slice(s.indexOf('<script type="module">') + 22, s.lastIndexOf('</script>')));
console.log('book added');
