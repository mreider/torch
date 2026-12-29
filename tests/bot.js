/* A patient player that only flicks when nobody can see it. It should be able to burn the whole party. */
const M = require('../game.js');
const dt = 1 / 30;
function play(seed) {
  const g = M.create(seed);
  let want = null;
  for (let i = 0; i < 30 * 900 && g.state === 'play'; i++) {
    const p = g.player, b = g.guests[0];
    const list = g.things.filter(t => t.state === 'ok');
    if (g.hair.state === 'ok' && b.stair === null) list.push({ hair: true, floor: b.floor, x: b.x - b.face * 18 });
    want = list.sort((a, c) => (Math.abs(a.floor - p.floor) * 400 + Math.abs(a.x - p.x)) - (Math.abs(c.floor - p.floor) * 400 + Math.abs(c.x - p.x)))[Math.floor(g.t / 25) % Math.max(1, list.length)];
    const input = {};
    if (p.lighting <= 0 && want) {
      if (p.stair !== null) input[want.floor ? 'up' : 'down'] = true;
      else if (p.floor !== want.floor) { if (M.roomAt(p.floor, p.x)[2] === 392) input[want.floor ? 'up' : 'down'] = true; else input.dx = p.x < 340 ? 1 : -1; }
      else if (Math.abs(p.x - want.x) > 8) input.dx = p.x < want.x ? 1 : -1;
      else {
        // read what a player can see: who is here, who is about to turn, who is about to walk in
        const me = M.where(p), room = M.ROOMS[me.floor].find(r => r[0] === me.room), x = M.pos(p).x;
        const soon = g.guests.some(q => {
          const a = M.where(q), at = M.pos(q).x, here = a.floor === me.floor && a.room === me.room;
          if (here) return M.sees(g, q) || (q.warn > 0 && Math.abs(x - at) < M.T.sight) || q.state === 'alarm' || q.state === 'fill' || (q.moving && (x - at) * q.face > -30 && (x - at) * q.face < M.T.sight + 30);
          const near = a.floor === me.floor && (at < room[1] ? room[1] - at : at - room[2]) < 90;
          return near && (q.moving || q.state === 'fill' || q.state === 'alarm') && (x - at) * q.face > 0;
        });
        if (!soon && M.reachable(g)) input.fire = true;
      }
    }
    M.update(g, input, dt);
  }
  return { state: g.state, t: Math.round(g.t), burned: g.things.filter(t => t.state === 'done').length + (g.hair.state === 'done') };
}
const res = []; for (let s = 1; s <= 30; s++) res.push(play(s * 7919));
const won = res.filter(r => r.state === 'won');
console.log('won', won.length, 'of 30; average burned', (res.reduce((a, r) => a + r.burned, 0) / 30).toFixed(1), '; median win time', won.map(r => r.t).sort((a, b) => a - b)[won.length >> 1]);
if (!won.length) process.exit(1);
