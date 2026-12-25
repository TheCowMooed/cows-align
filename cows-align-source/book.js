// ---------- Progress and settings, kept between visits ----------
// found: stages that have been entered, cans: the ones ever eaten in each stage, sugar: the cubes in the main square,
// total: everything sugary ever eaten. The stages go by the key of their best time, so that a new route starts over.
const SAVE = 'cows-align-progress';
const saved = { found: [], cans: {}, sugar: [], total: 0, sound: 1, turn: 1 };
try { Object.assign(saved, JSON.parse(localStorage.getItem(SAVE))); } catch {}
function save() {
  try { localStorage.setItem(SAVE, JSON.stringify(saved)); } catch {}
}
const isFound = s => s.best > 0 || saved.found.includes(s.key);
const cansOf = s => saved.cans[s.key] ??= [];
// Counts one can or cube, which is number i on its list
function keep(list, i) {
  saved.total++;
  if (!list.includes(i)) list.push(i);
  save();
}

// ---------- The book (Q) ----------
let picked = 0;            // the stage it shows
let bookFrom = 'play';     // the state to go back to
let pictureDue = false;    // a new picture of that stage is wanted

const tufts = stages.map((s, i) => {
  const b = document.createElement('button');
  b.innerHTML = '<svg><use href="#tuft"/></svg><i></i>';
  b.addEventListener('click', () => { b.blur(); pickStage(i); });
  $('tufts').append(b);
  return b;
});

function objective() {
  const next = stages.find(s => !s.best);
  if (next) return isFound(next) ? `Get the Grass in ${next.place}` : `Unlock Stage ${next.number}`;
  const left = stages.reduce((n, s) => n + s.cans.length - cansOf(s).length, 0);
  if (left > 0) return `Find ${left} more ${left === 1 ? 'can' : 'cans'} of sugared grass`;
  const slow = stages.find(s => s.best >= s.dev);
  return slow ? `Beat the developer's time in ${slow.place}` : 'Thanks for Grazing!';
}

function showBook() {
  const s = stages[picked], open = isFound(s), cans = cansOf(s);
  $('where').textContent = stage ? stage.place : 'Main Square';
  $('countGrass').lastElementChild.textContent = stages.filter(s => s.best > 0).length;
  $('countSugar').lastElementChild.textContent = saved.total;
  tufts.forEach((b, i) => {
    b.className = `tuft ${stages[i].best > 0 ? 'got' : isFound(stages[i]) ? '' : 'locked'} ${i === picked ? 'on' : ''}`;
    b.title = isFound(stages[i]) ? `Stage ${i + 1}: ${stages[i].place}` : `Stage ${i + 1}: locked`;
  });
  $('book').classList.toggle('locked', !open);
  $('prize').textContent = s.best > 0 ? s.prize : open ? 'No Grass yet' : '???';
  $('about').textContent = open ? `Stage ${s.number}: ${s.place} (${GRADES[picked][0]})` : `Stage ${s.number} is locked`;
  $('times').textContent = open ? `${s.best ? `Your best ${showTime(s.best)}` : 'No time yet'}, developer ${showTime(s.dev)}` : 'Go through its gate to unlock it';
  $('tinCount').textContent = `Canned Sugared Grass ${cans.length} / ${s.cans.length}`;
  $('tins').innerHTML = s.cans.map((_, i) => `<svg${cans.includes(i) ? '' : ' class="faint"'}><use href="#tin"/></svg>`).join('');
  $('cubeCount').textContent = `Sugar cubes in the Main Square: ${saved.sugar.length} / ${cubes.length}`;
  $('go').disabled = !open;
  $('objective').lastElementChild.textContent = objective();
}
function pickStage(i) {
  picked = (i + stages.length) % stages.length;
  pictureDue = true;
  sfx.page();
  showBook();
}
function showPage(keys) {
  $('pageGrass').classList.toggle('hidden', keys);
  $('pageKeys').classList.toggle('hidden', !keys);
  $('tabGrass').classList.toggle('on', !keys);
  $('tabKeys').classList.toggle('on', keys);
}

function openBook() {
  if (state !== 'play' && state !== 'win') return;
  bookFrom = state;
  state = 'menu';   // the world stands still
  keys.clear();
  dragging = false;
  showPage(false);
  pickStage(stage ? stage.number - 1 : picked);
  $('menu').classList.remove('hidden');
}
function closeBook() {
  state = bookFrom;
  jumpBuffer = rollBuffer = 0;
  $('menu').classList.add('hidden');
}
function goToPicked() {
  if (!isFound(stages[picked])) return;
  closeBook();
  startWarp(stages[picked]);
}
function bookKey(code) {
  if (code === 'KeyQ' || code === 'Escape') closeBook();
  else if ($('pageGrass').classList.contains('hidden')) return;
  else if (code === 'ArrowLeft' || code === 'KeyA') pickStage(picked - 1);
  else if (code === 'ArrowRight' || code === 'KeyD') pickStage(picked + 1);
  else if (code === 'Enter' && document.activeElement === document.body) goToPicked();
}
$('shut').addEventListener('click', closeBook);
$('go').addEventListener('click', goToPicked);
$('tabGrass').addEventListener('click', () => { $('tabGrass').blur(); showPage(false); });
$('tabKeys').addEventListener('click', () => { $('tabKeys').blur(); showPage(true); });
for (const id of ['sound', 'turn']) {
  $(id).value = saved[id];
  $(id).addEventListener('input', () => { saved[id] = Number($(id).value); save(); });
}
$('sound').addEventListener('change', () => sfx.bell());

let filmed = 0;   // how many of the stages have been filmed for the screens in the square
// Draws the summit of a stage onto a canvas, seen from the side that its path starts on.
// It uses the canvas of the game, so the game has to be drawn again right after it.
const lens = new THREE.PerspectiveCamera(46, 1, 0.1, 900);
function takePicture({ goal, start }, canvas) {
  const { width, height } = renderer.domElement, c = canvas.getContext('2d'), { width: w, height: h } = canvas;
  const dx = start.x - goal.x, dz = start.z - goal.z, far = Math.hypot(dx, dz);
  lens.aspect = width / height;
  lens.updateProjectionMatrix();
  lens.position.set(goal.x + dx / far * 40, goal.y + 15, goal.z + dz / far * 40);
  lens.lookAt(goal.x, goal.y + 1, goal.z);
  sky.position.copy(lens.position);
  water.position.set(lens.position.x, WATER_Y, lens.position.z);
  for (const puff of smoke) puff.visible = false;   // it would hide the crater
  renderer.render(scene, lens);
  for (const puff of smoke) puff.visible = true;
  const cut = Math.min(width, height * w / h), tall = cut * h / w;
  c.drawImage(renderer.domElement, (width - cut) / 2, (height - tall) / 2, cut, tall, 0, 0, w, h);
}

