const assert = require('assert');
const M = require('../game.js');
const dt = 1 / 60, ok = n => console.log('ok ' + n);
const run = (g, input, secs) => { for (let i = 0; i < secs / dt && g.state === 'play'; i++) M.update(g, input, dt); };
const park = g => g.guests.forEach(q => { q.floor = 1; q.x = 600; q.state = 'idle'; q.timer = 1e9; q.face = 1; q.stair = null; });
const fresh = () => { const g = M.create(7); park(g); return g; };
const light = g => { M.update(g, { fire: true }, dt); run(g, {}, 1.2); };

{ const g = fresh(); g.player.x = 36; light(g); assert(g.things[0].state === 'fire'); ok('unseen: it lights'); }
{ const g = fresh(); g.player.x = 36; const q = g.guests[1]; q.floor = 0; q.x = 80; q.face = -1; M.update(g, { fire: true }, dt); assert(g.state === 'caught'); ok('seen: game over'); }
{ const g = fresh(); g.player.x = 36; const q = g.guests[1]; q.floor = 0; q.x = 80; q.face = 1; light(g); assert(g.state === 'play' && g.things[0].state === 'fire'); ok('their back is turned'); }
{ const g = fresh(); g.player.x = 95; const q = g.guests[1]; q.floor = 0; q.x = 130; q.face = -1; M.update(g, { fire: true }, dt); assert(g.state === 'play'); ok('walls block the view'); }
{ const g = fresh(); g.player.x = 60; light(g); assert(g.things.every(t => t.state === 'ok')); ok('nothing there: fizz'); }
{ const g = fresh(); g.player.x = 36; M.update(g, { fire: true }, dt); run(g, { dx: 1 }, 0.3); run(g, {}, 1.2); assert(g.things[0].state === 'ok'); ok('walking away cancels'); }
{ const g = fresh(); g.player.x = 36; light(g); g.player.floor = 1; g.player.x = 100; const q = g.guests[2]; q.floor = 0; q.x = 200; q.timer = 0.1; let seen = new Set(); for (let i = 0; i < 2400 && g.things[0].state === 'fire'; i++) { M.update(g, {}, dt); g.guests.forEach(x => x.fire && seen.add(x.state)); }
  assert(['alarm', 'toSink', 'fill', 'carry', 'throw'].every(s => seen.has(s)), [...seen].join()); assert(g.things[0].state === 'done' && g.score > 100); ok('a guest fetches water and puts it out'); }
{ const g = fresh(); g.player.floor = 0; g.player.x = 340; run(g, { up: true }, 3); assert(g.player.floor === 1 && g.player.stair === null); run(g, { down: true }, 3); assert(g.player.floor === 0); ok('stairs up and down'); }
{ const g = fresh(); const b = g.guests[0]; b.floor = 0; b.x = 240; b.face = 1; g.player.x = 222; light(g); assert(g.hair.state === 'fire' && b.state === 'hair'); run(g, {}, 20); assert(g.hair.state === 'done' && g.score >= 500); ok('the hairdo, from behind'); }
{ const g = fresh(); const b = g.guests[0]; b.floor = 0; b.x = 240; b.face = -1; g.player.x = 222; M.update(g, { fire: true }, dt); assert(g.state === 'caught'); ok('the hairdo, from the front'); }
for (const d of M.THINGS) assert(d[2] >= 18 && d[2] <= 622); ok('everything can be walked to');
{ const g = fresh(); g.player.x = 110; const q = g.guests[1]; q.floor = 0; q.x = 280; q.face = -1; M.update(g, { fire: true }, dt); assert(g.state === 'play'); ok('too far away to make you out'); }
{ let worst = 0; for (let s = 1; s <= 20; s++) { const g = M.create(s * 99), last = g.guests.map(() => ['', 0]); for (let i = 0; i < 60 * 180; i++) { M.update(g, {}, dt); g.guests.forEach((q, n) => { const p = M.pos(q), k = Math.round(p.x) + ',' + Math.round(p.y); if (last[n][0] === k) worst = Math.max(worst, last[n][1] += dt); else last[n] = [k, 0]; }); } }
  assert(worst < 9, 'someone stood still for ' + worst); ok('nobody stays put for long'); }
