// The loading screen: six blocky cows bob about at night, one for every stage. When a stage is built, its cow jumps into line. Once all are aligned, the game opens.
// Runs after long26.mjs, on long.html. `long.check.mjs` stays the game without it, for the checks on paper; `long.page.mjs` is the script of the page as it is.
import fs from 'fs';
let s = fs.readFileSync('long.html', 'utf8');
const swap = (a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error(`${c} times: ${a.slice(0, 90)}`); s = s.split(a).join(b); };

// Where the cows are while they are not in line, in heights of a cow
const LOST = [-0.75, 0.55, -0.35, 0.8, -0.6, 0.4];

swap('</style>', `  /* While the game is being built */
  #loading {
    position: fixed; inset: 0; z-index: 10; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5vh;
    color: #fff; overflow: hidden; transition: opacity 0.7s 0.55s; user-select: none;
    background:
      radial-gradient(130vmax 40vmax at 50% calc(100% + 27vmax), #3f8f45 99.6%, #0000 100%),
      radial-gradient(2px 2px at 12% 18%, #fff, #0000), radial-gradient(2px 2px at 27% 9%, #fffc, #0000), radial-gradient(3px 3px at 41% 21%, #ffe9a8, #0000),
      radial-gradient(2px 2px at 58% 12%, #fffc, #0000), radial-gradient(3px 3px at 73% 24%, #fff, #0000), radial-gradient(2px 2px at 88% 10%, #ffe9a8, #0000),
      radial-gradient(2px 2px at 7% 47%, #fff9, #0000), radial-gradient(2px 2px at 93% 52%, #fff9, #0000), radial-gradient(2px 2px at 82% 66%, #fff9, #0000),
      radial-gradient(2px 2px at 18% 69%, #fff9, #0000), linear-gradient(#0c1033, #27367e 55%, #5f8fc4);
  }
  #loading.done { opacity: 0; pointer-events: none; }
  #loading h1 { margin: 0; font-size: min(11vw, 84px); line-height: 1; letter-spacing: 0.02em; text-shadow: 0 0.07em 0 #2f6b3c, 0 0 0.6em #0008; }
  #herd { --size: min(11.5vw, 92px); position: relative; display: flex; gap: calc(var(--size) * 0.3); padding: calc(var(--size) * 0.9) 0; }
  #herd::before {
    content: ""; position: absolute; top: 50%; left: calc(var(--size) * 0.5); right: calc(var(--size) * 0.5); height: 4px; margin-top: -2px; border-radius: 2px;
    background: #ffdf5a; box-shadow: 0 0 16px #ffdf5a; opacity: 0; transition: opacity 0.3s 0.3s;
  }
  #loading.done #herd::before { opacity: 1; }
  #herd div { position: relative; width: var(--size); height: var(--size); transform: translateY(calc(var(--lost) * var(--size))) rotate(var(--tilt)); opacity: 0.55; transition: transform 0.45s cubic-bezier(0.3, 1.7, 0.5, 1), opacity 0.3s; }
  #herd div.home { transform: none; opacity: 1; }
  #herd svg { display: block; width: 100%; height: 100%; overflow: visible; animation: bob 1.9s ease-in-out infinite alternate; }
  #herd div:nth-child(2n) svg { animation-delay: -1.2s; }
  #herd div:nth-child(3n) svg { animation-delay: -0.6s; }
  #herd div.home svg { animation: none; }
  @keyframes bob { from { transform: translateY(-9%); } to { transform: translateY(9%); } }
  #loads { margin: 0; font-size: 20px; font-weight: bold; text-shadow: 0 2px 0 #0006; }
  @media (prefers-reduced-motion: reduce) { #herd svg { animation: none; } #herd div, #loading { transition-duration: 0.01s; } }
</style>`);

swap('<body>\n', `<body>
<div id="loading" role="status">
  <h1>Cows Align</h1>
  <svg width="0" height="0" style="position: absolute">
    <symbol id="cowFace" viewBox="0 0 64 64">
      <path fill="#e8d9b0" d="M17 2h6v12h-6zM41 2h6v12h-6z"/>
      <path fill="#2a2a2a" d="M0 17h15v9H0zM49 17h15v9H49z"/>
      <path fill="#fff" d="M14 11h36v37H14z"/>
      <path fill="#2a2a2a" d="M14 11h15v19H14z"/>
      <path fill="#fff" d="M20 19h6v9h-6z"/>
      <path fill="#2a2a2a" d="M38 19h6v9h-6z"/>
      <path fill="#f3a6b0" d="M16 34h32v18H16z"/>
      <path fill="#a85a68" d="M22 40h5v5h-5zM37 40h5v5h-5z"/>
      <path fill="#f2c230" d="M27 55h10v9H27z"/>
      <path fill="#7a5a10" d="M30 60h4v4h-4z"/>
    </symbol>
  </svg>
  <div id="herd" aria-hidden="true">${LOST.map((lost, i) => `<div style="--lost: ${lost}; --tilt: ${[-14, 9, 16, -10, 12, -17][i]}deg"><svg><use href="#cowFace"/></svg></div>`).join('')}</div>
  <p id="loads">Looking for the cows</p>
</div>
`);

// ----- What moves it on -----
swap("let THREE;\ntry {\n", `// The loading screen. \`home\` is how many of its cows are in line. It waits until that can be seen, since nothing gets drawn while the game is being built.
const loading = $('loading'), herd = [...$('herd').children];
const shown = () => new Promise(done => {
  requestAnimationFrame(() => setTimeout(done));
  setTimeout(done, 300);   // in a tab that is not in front, nothing is ever drawn
});
function loads(home, line) {
  herd.forEach((cow, i) => cow.classList.toggle('home', i < home));
  $('loads').textContent = line;
  return shown();
}

let THREE;
try {
`);
swap("  $('overlay').classList.remove('hidden');\n  throw err;\n}\n", "  $('overlay').classList.remove('hidden');\n  loading.remove();\n  throw err;\n}\n");
const before = (marker, home, line) => swap(`// ---------- ${marker} ----------\n`, `await loads(${home}, '${line}');\n\n// ---------- ${marker} ----------\n`);
before('Scene', 0, 'Painting the sky');
before('Stage 1: Grassy Plains', 0, 'Growing grass');
before('Mountains', 1, 'Piling up snow');
before('Stage 3: Moojave Desert', 2, 'Raising the big top');
before('Stage 4: Mount Moocano', 3, 'Heating up lava');
before('Stage 5: The Milkworks', 4, 'Milking');
before('The wheat field, the cowbells and the alien ship: the way to stage 6', 5, 'Hanging up the stars');
before('Main square (the lobby): a giant picnic', 5, 'Setting the picnic table');
before('Grass, flowers, rocks and icicles', 5, 'Planting flowers');
if (!s.match(/  renderer\.render\(scene, camera\);\n}\nrequestAnimationFrame\(frame\);\n<\/script>/)) throw new Error('the end has changed');
swap('  renderer.render(scene, camera);\n}\nrequestAnimationFrame(frame);\n</script>', `  renderer.render(scene, camera);
}

// Everything is there. Get the graphics card ready too, so that the game doesn't stutter later, but don't wait for that forever.
await loads(5, 'Ringing the bell');
try {
  await Promise.race([renderer.compileAsync(scene, camera), new Promise(done => setTimeout(done, 8000))]);
} catch (err) {
  console.warn(err);   // then it gets ready while playing
}
last = performance.now();
requestAnimationFrame(frame);
await shown();
await loads(6, 'Cows aligned!');
loading.classList.add('done');
setTimeout(() => loading.remove(), 1600);
</script>`);

fs.writeFileSync('long.html', s);
fs.writeFileSync('long.page.mjs', s.match(/<script type="module">([\s\S]*?)<\/script>/)[1]);
console.log('long27 done');
