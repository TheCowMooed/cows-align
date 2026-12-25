// A cow that plays on paper with the real code: goes to spots, jumps, rolls, dives and waits. Used by ridecheck.cjs and run6.cjs
module.exports = g => {
  const dt = 1 / 120, near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const bot = { t: 0, log: [], deaths: 0,
    tick(n = 1) { for (let i = 0; i < n; i++) { const { x, y, z } = g.pos; g.movePlatforms(dt); if (g.state !== 'warp') g.step(dt); bot.t += dt; if (Math.hypot(g.pos.x - x, g.pos.z - z) > 4 || Math.abs(g.pos.y - y) > 4) { bot.jumped = [x, y, z]; } if (bot.each) bot.each(); if (![g.pos.x, g.pos.y, g.pos.z, g.vel.x, g.vel.y].every(Number.isFinite)) throw new Error('broken number'); } },
    wait(sec) { g.keys.clear(); bot.tick(Math.round(sec * 120)); },
    face(to) { g.yaw = Math.atan2(-(to[0] - g.pos.x), -(to[1] - g.pos.z)); },
    // Walks toward a spot until `until` says so or it is there
    go(to, until = () => false, limit = 6) { const start = bot.t; while (bot.t - start < limit) { if (near([g.pos.x, g.pos.z], to) < 0.3 || until()) { g.keys.delete('KeyW'); return true; } bot.face(to); g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return false; } g.keys.delete('KeyW'); return false; },
    home: null, dead() { return g.safeTime > 0.98 || g.flatTime > 0; },
    press(code) { g.keys.add(code); if (code === 'Space') g.jumpBuffer = 0.12; else g.rollBuffer = 0.12; },
    // From where it stands: takes off when it is within `edge` of leaving its ground toward `to`. How: jump, kick, dive (a jump and then a dive), kickdive, boost
    // `hold` is how long Space is held. True if it lands on ground whose height is about `top`.
    leap(to, top, how = 'jump', { hold = 9, dive = 0.35, wait = null, limit = 5, run = 0 } = {}) {
      if (wait) { const s = bot.t; while (!wait() && bot.t - s < 30) { g.keys.clear(); bot.tick(); if (bot.dead()) return 'died waiting'; } if (bot.t - s >= 30) return 'waited too long'; }
      const edgeAhead = d => { const l = near([g.pos.x, g.pos.z], to) || 1, x = g.pos.x + (to[0] - g.pos.x) / l * d, z = g.pos.z + (to[1] - g.pos.z) / l * d; return !g.platforms.some(p => !p.gone && Math.abs(p.y - g.pos.y) < 0.4 && Math.abs(x - p.x) < p.w / 2 + 0.55 && Math.abs(z - p.z) < p.d / 2 + 0.55); };
      let s = bot.t; const kick = how.startsWith('kick');
      while (!edgeAhead(kick ? 3.2 : 0.25)) { bot.face(to); g.keys.add('KeyW'); bot.tick(); if (bot.dead()) return 'died on the way'; if (bot.t - s > 8) return 'no edge'; }
      if (kick) { bot.press('ShiftLeft'); g.keys.delete('ShiftLeft'); while (!edgeAhead(0.3) && g.ground) { bot.face(to); bot.tick(); if (bot.dead()) return 'died rolling'; } }
      bot.press('Space'); s = bot.t; let dove = false; const from = g.ground;
      do { bot.face(to); if (bot.t - s > hold) g.keys.delete('Space'); const l = near([g.pos.x, g.pos.z], to); if (l < 0.35 && !how.includes('dive')) g.keys.delete('KeyW'); else g.keys.add('KeyW');
        if (how.includes('dive') && !dove && bot.t - s > dive) { bot.press('ShiftLeft'); g.keys.delete('ShiftLeft'); dove = true; }
        bot.tick(); if (bot.dead()) return `died in the air (${bot.where()})`; } while ((!g.ground || bot.t - s < 0.1) && bot.t - s < limit);
      g.keys.clear(); if (!g.ground) return 'never landed'; return Math.abs(g.pos.y - top) < 0.7 ? 'ok' : `landed at ${g.pos.y.toFixed(1)}, not ${top.toFixed(1)}`;
    },
    where() { return [g.pos.x, g.pos.y, g.pos.z].map(v => v.toFixed(1)).join(', '); },
  };
  return bot;
};
