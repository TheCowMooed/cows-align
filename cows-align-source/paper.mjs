// Works out the layout on paper: runs only the lines that place things, with stand-ins for all graphics
import fs from 'fs';
const src = fs.readFileSync(process.argv[2] ?? 'long.html', 'utf8').replace(/\r\n/g, '\n');
const part = (from, to) => { const i = src.indexOf(from), j = src.indexOf(to, i); if (i < 0 || j < 0) throw new Error(from + ' / ' + to); return src.slice(i, j); };
const U = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : U, apply: () => U, construct: () => U, set: () => true });
class V { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } }
const THREE = new Proxy({ Vector3: V, MathUtils: U }, { get: (t, k) => t[k] ?? U });
let meshes = 0;
const code = part('const HAY = ', '// The far side of a corner').replace(/const rampShape = \(\(\) => \{[\s\S]*?\}\)\(\);/, 'const rampShape = U;').replace(/const ballShape = \(\(\) => \{[\s\S]*?\}\)\(\);/, 'const ballShape = U;')
  .replace(/const crownShape[\s\S]*?const palmShape = merge\(\[[\s\S]*?\]\);\n/, 'const crownShape = U, pineShape = U, palmShape = U;\n')
  .replace(/function makeCan[\s\S]*?\n\}\n/, 'const makeCan = () => U;\n').replace(/function makeGiantGrass[\s\S]*?\n\}\n/, 'const makeGiantGrass = () => U;\n')
  .replace(/const canLabel[\s\S]*?\}\) \}\);\n/, '').replace(/function makeTeleporter[\s\S]*?\n\}\n/, 'function makeTeleporter(x, y, z, to) { teleporters.push({ x, y, z, to }); }\n')
  + part('// The far side of a corner', '// Milk fountain') + part('// ---------- Practice areas', '// ---------- Grass, flowers');
const names = ['EARTH','TURF','ROCK','SNOW','ICE','BASALT','ASH','LAVA','PUMICE','HOT_PUMICE','CRUMBLY','LAVA_ROCK','STRAW','STONEWORK','LEAVES','PLANK','BRICKS','DARK_BRICKS','PACKED_SNOW','FLAME','STEAM','SMOOTH','FACETED','CARVED','iceBlock','iceSlab','crackedIce','oldBoards','rockSlab','pillars','launcherLook','snowLauncher','frozenPond','box','addMesh','merge','blob','cone','beam','paintedColor','painted','glowTexture','drawTexture','scene','layers','patches','instanced','glsl','mat'];
const pre = `const JET_R = 0.7, JET_HIGH = 3.4, STEAM_HIGH = 3.5, WATER_Y = -9, TICKS = 0;
const { ${names.map(n => n + ': ' + n).join(', ')} } = new Proxy({}, { get: () => U });
const localStorage = { getItem: () => null };
const platforms = [], faders = [], fadeOut = () => {}, roundedBox = () => U;
const DUST = {}, pick = (a, b) => (a + b) / 2;
function platform(x, y, z, w, d, o = {}) { const p = { x, y, z, w, h: o.h ?? 1.5, d, base: { x, y, z }, delta: { x: 0, y: 0, z: 0 }, dust: o.dust, group: U, flag: null, order: platforms.length, move: o.move, ice: o.ice, crack: o.crack, sink: o.sink, lava: o.lava, hidden: o.hidden, fade: o.fade, turf: o.turf }; platforms.push(p); return p; }
`;
export const world = new Function('U', 'THREE', 'document', pre + code + '\nreturn { platforms, stages, teleporters, jets, vents, snowballs, ramps, bellSets, peppers, winds, floods, presses, flips, cannons, pails, creams, cubes, works };')(U, THREE, U);
if (process.argv[1].endsWith('paper.mjs')) {
  const { platforms, stages } = world;
  console.log(platforms.length, 'platforms', stages.map(s => `${s.number}: ${s.cans.length} cans, goal ${Object.values(s.goal).slice(0, 3).map(v => v.toFixed(1))}`));
}
