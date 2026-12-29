/* Torch: the rules. No drawing here, so it can be tested in node. */
(function (root) {
'use strict';
var FLOOR_Y = [378, 222];
var ROOMS = [
  [['porch', 10, 100], ['living', 100, 300], ['hall', 300, 392], ['dining', 392, 510], ['kitchen', 510, 630]],
  [['bedroom', 10, 190], ['bath', 190, 300], ['landing', 300, 392], ['study', 392, 510], ['guest', 510, 630]]
];
var STAIR = { x0: 314, x1: 380 };
var SINKS = [{ floor: 0, x: 590, face: 1 }, { floor: 1, x: 228, face: -1 }];
/* what burns: name, floor, x, height above the floor */
var THINGS = [['mailbox', 0, 36, 0], ['wreath', 0, 84, 26], ['poster', 0, 128, 46], ['news', 0, 216, 17], ['scarf', 0, 372, 13],
  ['cloth', 0, 446, 0], ['pinata', 0, 492, 56], ['towels', 0, 550, 29], ['curtain', 1, 44, 24], ['laundry', 1, 150, 0],
  ['tp', 1, 240, 6], ['papers', 1, 455, 22], ['lantern', 1, 582, 58]];
var GUESTS = [['bea', 0, 240], ['gus', 0, 480], ['nigel', 1, 420], ['dot', 1, 120], ['vince', 0, 180], ['kim', 0, 560]];
var T = { speed: 82, climb: 0.75, reach: 17, flick: 0.55, hairFlick: 0.4, fizz: 0.3, guestSpeed: 26, sight: 120, hairReach: 34, warn: 0.55,
  burnOut: 25, smell: 6, fill: 1.4, throwTime: 0.7 };

function roomAt(floor, x) { var list = ROOMS[floor]; for (var i = 0; i < list.length; i++) if (x < list[i][2]) return list[i]; return list[list.length - 1]; }
function where(a) { var f = a.stair === null ? a.floor : (a.stair < 0.5 ? 0 : 1); return { floor: f, room: a.stair === null ? roomAt(f, a.x)[0] : (f ? 'landing' : 'hall') }; }
function pos(a) { return a.stair === null ? { x: a.x, y: FLOOR_Y[a.floor] } : { x: STAIR.x0 + (STAIR.x1 - STAIR.x0) * a.stair, y: FLOOR_Y[0] + (FLOOR_Y[1] - FLOOR_Y[0]) * a.stair }; }
function sameRoom(a, floor, x) { var w = where(a); return w.floor === floor && w.room === roomAt(floor, x)[0]; }
function random(g) { g.seed = (g.seed * 1664525 + 1013904223) >>> 0; return g.seed / 4294967296; }

function create(seed) {
  var g = { seed: seed >>> 0 || 1, t: 0, state: 'play', score: 0, lit: 0, events: [], pops: [] };
  g.player = { floor: 0, x: 62, stair: null, face: 1, moving: false, lighting: 0, lightFor: 0, target: null };
  g.things = THINGS.map(function (d) { return { kind: d[0], floor: d[1], x: d[2], lift: d[3], state: 'ok', burn: 0, helper: null }; });
  g.guests = GUESTS.map(function (d, i) { return { look: d[0], floor: d[1], x: d[2], stair: null, face: i % 2 ? 1 : -1, state: 'idle', timer: 1 + i * 0.4, warn: 0, goal: null, fire: null, moving: false }; });
  g.hair = { kind: 'hair', state: 'ok', burn: 0 };
  return g;
}

/* can this guest see Torch right now? same room, on the side they face, and no further than the light cone reaches */
function sees(g, q) {
  if (q.state === 'hair' || (q.look === 'bea' && g.hair.state === 'fire')) return false;
  var a = where(q), b = where(g.player);
  if (a.floor !== b.floor || a.room !== b.room) return false;
  var ahead = (pos(g.player).x - pos(q).x) * q.face;
  return ahead > -3 && ahead < T.sight;
}

/* one step towards floor/x, taking the stairs when needed; true when there */
function walk(a, goal, speed, dt) {
  a.moving = true;
  if (a.stair !== null) {
    var up = goal.floor === 1;
    a.face = up ? 1 : -1;
    a.stair += (up ? 1 : -1) * T.climb * (speed / T.speed) * dt * 1.4;
    if (a.stair >= 1 || a.stair <= 0) { a.floor = a.stair >= 1 ? 1 : 0; a.x = a.floor ? STAIR.x1 : STAIR.x0; a.stair = null; }
    return false;
  }
  var x = a.floor === goal.floor ? goal.x : (a.floor ? STAIR.x1 : STAIR.x0), d = x - a.x, step = speed * dt;
  if (Math.abs(d) > 0.5) a.face = d > 0 ? 1 : -1;
  if (Math.abs(d) > step) { a.x += step * a.face; return false; }
  a.x = x;
  if (a.floor !== goal.floor) { a.stair = a.floor ? 0.999 : 0.001; return false; }
  a.moving = false;
  return true;
}
function pathLength(a, goal) {
  var p = where(a);
  return p.floor === goal.floor ? Math.abs(pos(a).x - goal.x) : Math.abs(pos(a).x - (p.floor ? STAIR.x1 : STAIR.x0)) + 170 + Math.abs(goal.x - (goal.floor ? STAIR.x1 : STAIR.x0));
}
function nearestSink(a) { return pathLength(a, SINKS[0]) < pathLength(a, SINKS[1]) ? SINKS[0] : SINKS[1]; }
function calm(g, q) {
  q.state = 'idle'; q.timer = 0.8 + random(g) * 1.5; q.fire = null; q.goal = null; q.moving = false;
  if (q.stair !== null) { var up = q.face > 0 ? 1 : 0; q.state = 'walk'; q.goal = { floor: up, x: up ? STAIR.x1 : STAIR.x0 }; }   /* nobody parties on the stairs */
}
function pop(g, floor, x, lift, text) { g.pops.push({ floor: floor, x: x, lift: lift, text: text, t: 0 }); }

function respond(g, q, thing) {
  q.state = 'alarm'; q.timer = 0.7; q.fire = thing; q.moving = false; q.warn = 0; thing.helper = q;
  g.events.push('gasp');
}
function putOut(g, thing) {
  if (thing.state !== 'fire') return;
  var pts = 100 + Math.floor(thing.burn * 20);
  thing.state = 'done'; thing.helper = null; g.score += pts; g.events.push('splash'); pop(g, thing.floor, thing.x, thing.lift + 40, '+' + pts);
}

function guest(g, q, dt) {
  var speed = T.guestSpeed + g.lit * 0.8, f = q.fire;
  q.moving = false;
  if (q.state === 'hair') {                                      /* her own hair: straight to a sink */
    g.hair.burn += dt;
    if (!q.goal) q.goal = nearestSink(q);
    if (walk(q, q.goal, speed * 2.2, dt)) {
      q.timer -= dt;
      if (q.timer <= 0) { g.hair.state = 'done'; var pts = 500 + Math.floor(g.hair.burn * 30); g.score += pts; g.events.push('splash'); pop(g, q.floor, q.x, 70, '+' + pts); calm(g, q); }
    }
    return;
  }
  if (f && f.state !== 'fire') { calm(g, q); return; }           /* it burned out before they got back */
  if (q.state === 'alarm') { q.timer -= dt; if (q.timer <= 0) { q.face = f.x > pos(q).x ? 1 : -1; q.state = 'toSink'; q.goal = nearestSink(q); } return; }
  if (q.state === 'toSink') { if (walk(q, q.goal, speed * 2.6, dt)) { q.state = 'fill'; q.timer = T.fill; q.face = q.goal.face; g.events.push('tap'); } return; }
  if (q.state === 'fill') { q.timer -= dt; if (q.timer <= 0) { q.state = 'carry'; var side = f.x > 600 || (f.x > 40 && q.x < f.x) ? -22 : 22; q.goal = { floor: f.floor, x: f.x + side }; } return; }
  if (q.state === 'carry') { if (walk(q, q.goal, speed * 2.2, dt)) { q.state = 'throw'; q.timer = T.throwTime; q.face = f.x > q.x ? 1 : -1; } return; }
  if (q.state === 'throw') { q.timer -= dt; if (q.timer <= 0) { putOut(g, f); calm(g, q); } return; }

  /* partying: stand about, look round, wander. Every turn is announced with a short "?" */
  if (q.warn > 0) { q.warn -= dt; if (q.warn <= 0) { if (q.goal && q.state === 'walk') q.face = q.goal.floor === q.floor ? (q.goal.x > q.x ? 1 : -1) : q.face; else q.face = -q.face; } return; }
  if (q.state === 'walk') { if (walk(q, q.goal, speed, dt)) { calm(g, q); q.timer = Math.max(1.2, 2.6 - g.lit * 0.1) + random(g) * 1.5; } return; }
  q.timer -= dt;
  if (q.timer > 0) return;
  /* at most one look round, then they move on, to another room, preferably a quiet one */
  if (!q.turned && random(g) < 0.3) { q.turned = true; q.warn = T.warn; q.timer = 1 + random(g) * 1.5; return; }
  q.turned = false;
  var here = where(q), crowd = function (f, r) { return g.guests.filter(function (o) { var w = o.goal ? { floor: o.goal.floor, room: roomAt(o.goal.floor, o.goal.x)[0] } : where(o); return o !== q && w.floor === f && w.room === r[0]; }).length; };
  var pick = function () { var f, r; do { f = random(g) < 0.72 ? here.floor : 1 - here.floor; r = ROOMS[f][Math.floor(random(g) * ROOMS[f].length)]; } while (f === here.floor && r[0] === here.room); return [f, r]; };
  var a = pick(), b = pick(), best = crowd(a[0], a[1]) <= crowd(b[0], b[1]) ? a : b, floor = best[0], room = best[1];
  q.goal = { floor: floor, x: room[1] + 16 + random(g) * (room[2] - room[1] - 32) };
  q.state = 'walk';
  var dir = floor === q.floor ? q.goal.x - q.x : (floor ? STAIR.x0 : STAIR.x1) - q.x;
  if (dir * q.face < 0) q.warn = T.warn;
}

function bea(g) { return g.guests[0]; }
/* what the lighter would catch from here: a flammable thing, or her hair from behind */
function reachable(g) {
  var p = g.player, b = bea(g);
  if (g.hair.state === 'ok' && b.stair === null && b.floor === p.floor && Math.abs(b.x - p.x) < T.hairReach && (p.x - b.x) * b.face < 0 && roomAt(b.floor, b.x)[0] === roomAt(p.floor, p.x)[0]) return g.hair;
  for (var i = 0; i < g.things.length; i++) { var t = g.things[i]; if (t.state === 'ok' && t.floor === p.floor && Math.abs(t.x - p.x) <= T.reach) return t; }
  return null;
}
function ignite(g, what) {
  g.lit++; what.state = 'fire'; what.burn = 0; g.events.push('whoosh');
  if (what === g.hair) { var b = bea(g); if (b.fire) b.fire.helper = null; b.fire = null; b.state = 'hair'; b.goal = null; b.timer = 1.0; b.warn = 0; g.events.push('scream'); }
}

function player(g, input, dt) {
  var p = g.player, dx = input.dx || 0, dy = input.up ? 1 : input.down ? -1 : 0;
  p.moving = false;
  if (input.fire && p.lighting <= 0 && p.stair === null) {
    p.target = reachable(g);
    p.lighting = p.lightFor = p.target === g.hair ? T.hairFlick : p.target ? T.flick : T.fizz;
    g.events.push('flick');
  }
  if (dx || dy) p.lighting = 0;                                  /* walking off puts the flame away */
  if (p.stair !== null) {
    var d = dy || dx;
    if (d) {
      p.moving = true; p.face = d > 0 ? 1 : -1; p.stair += d * T.climb * dt;
      if (p.stair >= 1 || p.stair <= 0) { p.floor = p.stair >= 1 ? 1 : 0; p.x = p.floor ? STAIR.x1 : STAIR.x0; p.stair = null; }
    }
    return;
  }
  var canClimb = roomAt(p.floor, p.x)[2] === 392 && ((dy > 0 && p.floor === 0) || (dy < 0 && p.floor === 1));
  if (canClimb) {
    var foot = p.floor ? STAIR.x1 : STAIR.x0;
    if (Math.abs(p.x - foot) <= T.speed * dt) { p.x = foot; p.stair = p.floor ? 0.999 : 0.001; }
    else { p.face = foot > p.x ? 1 : -1; p.x += p.face * T.speed * dt; }
    p.moving = true;
    return;
  }
  if (dx) { p.face = dx > 0 ? 1 : -1; p.x = Math.max(18, Math.min(622, p.x + p.face * T.speed * dt)); p.moving = true; }
}

function update(g, input, dt) {
  if (g.state !== 'play') { g.t += dt; return; }
  g.t += dt;
  player(g, input || {}, dt);
  g.guests.forEach(function (q) { guest(g, q, dt); });
  var p = g.player;
  if (p.lighting > 0) {
    var watcher = g.guests.filter(function (q) { return sees(g, q); })[0];
    if (watcher) { g.state = 'caught'; g.watcher = watcher; watcher.state = 'shock'; watcher.warn = 0; watcher.moving = false; p.lighting = 0; g.events.push('caught'); return; }
    p.lighting -= dt;
    if (p.lighting <= 0) {
      var t = p.target;
      if (t && reachable(g) === t) ignite(g, t); else { g.events.push('fizz'); var at = pos(p); pop(g, p.floor, at.x + p.face * 12, 34, 'x'); }
      p.target = null;
    }
  }
  g.things.forEach(function (t) {
    if (t.state !== 'fire') return;
    t.burn += dt;
    if (!t.helper) {
      var free = g.guests.filter(function (q) { return (q.state === 'idle' || q.state === 'walk') && q.stair === null; });
      var near = free.filter(function (q) { return sameRoom(q, t.floor, t.x) && ((t.x - q.x) * q.face > 0 ? t.burn > 0.8 : t.burn > 2.2); })[0];
      if (!near && t.burn > T.smell) near = free.sort(function (a, b) { return pathLength(a, t) - pathLength(b, t); })[0];
      if (near) respond(g, near, t);
    }
    if (t.burn >= T.burnOut) { var pts = 100 + Math.floor(t.burn * 20); t.state = 'done'; t.helper = null; g.score += pts; pop(g, t.floor, t.x, t.lift + 40, '+' + pts); }
  });
  g.pops = g.pops.filter(function (o) { o.t += dt; return o.t < 1.2; });
  if (g.hair.state === 'done' && g.things.every(function (t) { return t.state === 'done'; })) {
    var bonus = Math.max(0, 5000 - Math.floor(g.t) * 10); g.score += bonus; g.bonus = bonus; g.state = 'won'; g.events.push('won');
  }
}

var api = { create: create, update: update, sees: sees, reachable: reachable, where: where, pos: pos, roomAt: roomAt, ROOMS: ROOMS, FLOOR_Y: FLOOR_Y, STAIR: STAIR, SINKS: SINKS, THINGS: THINGS, T: T };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Torch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
