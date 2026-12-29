/* Torch: drawing, sound and controls */
(function () {
'use strict';
var M = window.Torch, cv = document.getElementById('c'), ctx = cv.getContext('2d');
var TOUCH = window.matchMedia('(pointer:coarse)').matches;
var world = document.createElement('canvas'); world.width = 1280; world.height = 840;
var main = ctx, wctx = world.getContext('2d'), cam = null, view = { phone: false };
function layout() {
  var w = window.innerWidth, h = window.innerHeight, phone = TOUCH && Math.min(w, h) < 600;
  view = { phone: phone, w: w, h: h, dpr: Math.min(window.devicePixelRatio || 1, 3), wide: w > h };
  document.body.classList.toggle('phone', phone);
  if (!phone) { cv.width = 1280; cv.height = 840; cv.style.width = cv.style.height = ''; cam = null; return; }
  view.ch = view.wide ? h : h - (document.getElementById('pad').offsetHeight || 80);
  cv.width = Math.round(w * view.dpr); cv.height = Math.round(view.ch * view.dpr);
  cv.style.width = w + 'px'; cv.style.height = view.ch + 'px';
  cam = null;
}
window.addEventListener('resize', layout); window.addEventListener('orientationchange', function () { setTimeout(layout, 300); });
layout();
var W = 640, H = 420, LOOKS = ['torch', 'bea', 'gus', 'nigel', 'dot', 'vince', 'kim', 'chad'], HUNG = { pinata: 1, lantern: 1 };
var img = {}, pending = 0;
function load(name) { pending++; var i = new Image(); i.onload = i.onerror = function () { pending--; }; i.src = 'img/' + name + '.png'; img[name] = i; }
load('house'); LOOKS.forEach(load); M.THINGS.forEach(function (t) { load(t[0]); load(t[0] + '_burnt'); });

var g = M.create(Date.now()), screen = 'title', best = 0, clock = 0, parts = [], endT = 0, newBest = false;
try { best = +localStorage.getItem('torch.best') || 0; } catch (e) {}

/* ---------- sound ---------- */
var ac = null, out = null, noiseBuf = null, muted = false, beatAt = 0, step = 0, crackleAt = 0;
function audio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : 0.6; out.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  beatAt = ac.currentTime + 0.1;
}
function env(vol, t, len) { var v = ac.createGain(); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + len); v.connect(out); return v; }
function tone(type, f0, f1, len, vol, when) {
  if (!ac) return; var t = when || ac.currentTime, o = ac.createOscillator(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); o.connect(env(vol, t, len)); o.start(t); o.stop(t + len);
}
function noise(filter, f0, f1, len, vol, when) {
  if (!ac) return; var t = when || ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noiseBuf; f.type = filter;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); s.connect(f); f.connect(env(vol, t, len)); s.start(t, Math.random() * 0.4); s.stop(t + len);
}
var BASS = [55, 0, 55, 82, 0, 65, 0, 73, 49, 0, 49, 73, 0, 58, 65, 0];
function music() {
  if (!ac || screen !== 'play' || g.state !== 'play') { if (ac) beatAt = ac.currentTime + 0.05; return; }
  while (beatAt < ac.currentTime + 0.15) {
    var i = step % 16;
    if (i % 4 === 0) tone('sine', 120, 45, 0.14, 0.22, beatAt);
    if (i % 4 === 2) noise('highpass', 7000, 7000, 0.05, 0.05, beatAt);
    if (i === 4 || i === 12) noise('bandpass', 1800, 1200, 0.12, 0.08, beatAt);
    if (BASS[i]) tone('triangle', BASS[i] * 2, BASS[i] * 2, 0.11, 0.09, beatAt);
    beatAt += 0.128; step++;
  }
}
var SFX = {
  flick: function () { noise('highpass', 5000, 3000, 0.04, 0.3); tone('square', 2400, 1200, 0.03, 0.08); noise('highpass', 6000, 8000, 0.25, 0.06, ac && ac.currentTime + 0.07); },
  whoosh: function () { noise('lowpass', 200, 2600, 0.6, 0.45); tone('sawtooth', 90, 220, 0.4, 0.08); },
  fizz: function () { noise('highpass', 4000, 1500, 0.2, 0.08); },
  gasp: function () { tone('sine', 380, 900, 0.22, 0.2); },
  scream: function () { tone('sawtooth', 700, 1500, 0.25, 0.09); tone('sawtooth', 1400, 800, 0.4, 0.07, ac && ac.currentTime + 0.22); },
  tap: function () { noise('bandpass', 1400, 2600, 1.2, 0.09); },
  splash: function () { noise('lowpass', 4000, 300, 0.5, 0.4); tone('sine', 300, 80, 0.2, 0.15); },
  caught: function () { [220, 207, 196, 147].forEach(function (f, i) { tone('sawtooth', f, f * 0.97, i === 3 ? 0.8 : 0.22, 0.14, ac && ac.currentTime + i * 0.2); }); },
  won: function () { [262, 330, 392, 523, 659, 784].forEach(function (f, i) { tone('square', f, f, 0.2, 0.1, ac && ac.currentTime + i * 0.11); }); }
};

/* ---------- controls ---------- */
var keys = {}, fireQueued = false, padHeld = false;
var KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', Enter: 'fire', ' ': 'fire' };
function press() {
  audio();
  if (screen === 'title') { if (!pending) start(); }
  else if (g.state === 'play') fireQueued = true;
  else if (g.t - endT > 1) start();
}
function start() { g = M.create(Date.now()); screen = 'play'; parts = []; endT = 0; newBest = false; fireQueued = false; }
window.addEventListener('keydown', function (e) {
  var k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (e.key === 'm' || e.key === 'M') { muted = !muted; if (out) out.gain.value = muted ? 0 : 0.6; return; }
  if (!k || e.ctrlKey || e.metaKey) return;
  e.preventDefault(); audio();
  if (k === 'fire') { if (!e.repeat) press(); } else keys[k] = true;
});
window.addEventListener('keyup', function (e) { var k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) keys[k] = false; });
window.addEventListener('blur', function () { keys = {}; });
Array.prototype.forEach.call(document.querySelectorAll('#pad button'), function (b) {
  var k = b.getAttribute('data-k');
  b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (k === 'fire') press(); else { audio(); keys[k] = true; } });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, function () { keys[k] = false; }); });
});
window.addEventListener('touchend', audio);
cv.addEventListener('pointerdown', function () { if (screen === 'title' || g.state !== 'play') press(); else audio(); });
function input() {
  var i = { dx: (keys.right ? 1 : 0) - (keys.left ? 1 : 0), up: keys.up, down: keys.down, fire: fireQueued };
  var pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (var n = 0; n < pads.length; n++) {
    var p = pads[n]; if (!p) continue;
    var b = function (j) { return p.buttons[j] && p.buttons[j].pressed; };
    if (p.axes[0] < -0.4 || b(14)) i.dx = -1; if (p.axes[0] > 0.4 || b(15)) i.dx = 1;
    if (p.axes[1] < -0.5 || b(12)) i.up = true; if (p.axes[1] > 0.5 || b(13)) i.down = true;
    var f = b(0) || b(2) || b(9);
    if (f && !padHeld) { press(); i.fire = fireQueued; }
    padHeld = f; break;
  }
  fireQueued = false;
  return i;
}

/* ---------- particles ---------- */
function add(kind, x, y, vx, vy, life, size, col) { if (parts.length < 900) parts.push({ k: kind, x: x, y: y, vx: vx, vy: vy, t: 0, life: life, s: size, c: col }); }
function rnd(a, b) { return a + Math.random() * (b - a); }
var FIRE = ['#fff8d0', '#ffd84a', '#ff9a20', '#e8401c', '#8a1c18'];
function flames(x, y, wide, amount) {
  for (var i = 0; i < amount; i++) add('fire', x + rnd(-wide, wide), y + rnd(-3, 3), rnd(-6, 6), rnd(-46, -18), rnd(0.25, 0.6), rnd(2.5, 5.5));
  if (Math.random() < 0.3) add('smoke', x + rnd(-wide, wide), y - 14, rnd(-5, 9), rnd(-24, -12), rnd(1.2, 2.4), rnd(3, 6));
  if (Math.random() < 0.18) add('spark', x + rnd(-wide, wide), y, rnd(-30, 30), rnd(-80, -30), rnd(0.4, 0.9), 1, '#ffd84a');
}
function water(x0, y0, x1, y1) {
  for (var i = 0; i < 7; i++) { var T = rnd(0.28, 0.4); add('water', x0, y0, (x1 - x0) / T + rnd(-25, 25), (y1 - y0) / T - 150 * T + rnd(-25, 15), T + rnd(0, 0.12), rnd(1.5, 3), Math.random() < 0.3 ? '#e8f8ff' : '#4ab0ff'); }
}
function stepParts(dt) {
  parts = parts.filter(function (p) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'water') p.vy += 300 * dt; if (p.k === 'spark') p.vy += 110 * dt;
    return p.t < p.life;
  });
}
function px(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x * 2) / 2, Math.round(y * 2) / 2, w, h); }
function star(x, y, r, c) { px(x - r, y - 0.5, r * 2, 1, c); px(x - 0.5, y - r, 1, r * 2, c); px(x - 1, y - 1, 2, 2, '#ffffff'); }
function glow(x, y, r, rgb, a) {
  var gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
  ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function drawParts() {
  parts.forEach(function (p) {
    var k = p.t / p.life;
    if (p.k === 'smoke') { var s = p.s * (1 + k * 1.6); ctx.globalAlpha = 0.34 * (1 - k); px(p.x - s / 2, p.y - s / 2, s, s, '#a8a2c0'); ctx.globalAlpha = 1; }
    else if (p.k === 'water') { px(p.x, p.y, p.s, p.s, p.c); }
  });
  parts.forEach(function (p) {
    if (p.k !== 'fire') return;
    var k = p.t / p.life, s = p.s * (1 - k * 0.65); ctx.globalAlpha = 0.92 * (1 - k * 0.55); px(p.x - s / 2, p.y - s / 2, s, s, FIRE[Math.min(4, Math.floor(k * 4.5 + 0.6))]);
  });
  ctx.globalCompositeOperation = 'lighter';
  parts.forEach(function (p) {
    var k = p.t / p.life;
    if (p.k === 'fire') { if (k < 0.2) { ctx.globalAlpha = 0.5; px(p.x - 1, p.y - 1, 2, 2, FIRE[0]); } }
    else if (p.k === 'spark') { ctx.globalAlpha = 1 - k; star(p.x, p.y, p.s > 1 ? p.s * (1 - k) + 1 : 1.5, p.c); }
  });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

/* ---------- people and things ---------- */
function frameOf(a, isPlayer) {
  var walkF = Math.floor(clock * 9) % 4;
  if (isPlayer) {
    if (g.state === 'caught') return 17;
    if (a.stair !== null) return 15 + (a.moving ? Math.floor(clock * 8) % 2 : 0);
    if (a.lighting > 0) return 13 + Math.floor(clock * 10) % 2;
  } else {
    if (a.state === 'shock' || a.state === 'alarm') return 12;
    if (a.state === 'throw') return a.timer > M.T.throwTime * 0.55 ? 10 : 11;
    if (a.state === 'hair') return a.moving ? 2 + Math.floor(clock * 14) % 4 : 12;
    if (a.stair !== null) return 15 + Math.floor(clock * 8) % 2;
    if (a.state === 'carry') return a.moving ? 6 + walkF : 6;
  }
  return a.moving ? 2 + walkF : Math.floor(clock * 2 + a.x) % 2;
}
function drawPerson(a, look, isPlayer) {
  var p = M.pos(a), fr = frameOf(a, isPlayer), bob = !isPlayer && a.state === 'idle' && Math.floor(clock * 3.9 + a.x / 30) % 4 === 0 ? 1 : 0;
  ctx.fillStyle = 'rgba(10,4,20,.35)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 11, 2.5, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y + bob)); if (a.face < 0) ctx.scale(-1, 1);
  ctx.drawImage(img[look], fr * 40, 0, 40, 60, -20, -59, 40, 60);
  ctx.restore();
}
function cone(q) {
  if (q.stair !== null || q.state === 'hair') return;
  var p = M.pos(q), w = M.where(q), r = M.roomAt(w.floor, p.x), hot = g.player.lighting > 0 || M.sees(g, q);
  ctx.save(); ctx.beginPath(); ctx.rect(r[1], p.y - 100, r[2] - r[1], 100); ctx.clip();
  var far = p.x + q.face * 120, gr = ctx.createLinearGradient(p.x, 0, far, 0);
  var rgb = M.sees(g, q) ? '255,90,80' : '255,244,170';
  gr.addColorStop(0, 'rgba(' + rgb + ',' + (hot ? 0.3 : 0.2) + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0.04)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(p.x + q.face * 5, p.y - 44); ctx.lineTo(far, p.y - 68); ctx.lineTo(far, p.y - 4); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function bubble(x, y, ch, col) { px(x - 6, y - 13, 12, 14, '#0a0414'); px(x - 5, y - 12, 10, 12, '#fff8e8'); px(x - 1.5, y + 1, 3, 2, '#fff8e8'); label(ch, x, y - 2, 11, col, 'center', true); }
function eye(x, y) { px(x - 7, y - 4, 14, 8, '#0a0414'); px(x - 5, y - 5, 10, 10, '#0a0414'); px(x - 5, y - 3, 10, 6, '#fff8e8'); px(x - 6, y - 2, 12, 4, '#fff8e8'); px(x - 2, y - 2, 4, 4, '#e8401c'); px(x - 1, y - 1, 2, 2, '#0a0414'); }
function drawThing(t) {
  var im = img[t.kind], w = im.width, h = im.height, x = Math.round(t.x - w / 2), y = M.FLOOR_Y[t.floor] + 1 - t.lift - h;
  if (HUNG[t.kind]) px(t.x - 0.5, M.FLOOR_Y[t.floor] - 142, 1, y - (M.FLOOR_Y[t.floor] - 142) + 2, '#a6aac8');
  if (t.state === 'done') { ctx.drawImage(img[t.kind + '_burnt'], x, y); return; }
  ctx.drawImage(im, x, y);
  if (t.state === 'fire') { var k = Math.min(1, t.burn / 9), cut = Math.round(h * k); if (cut > 0) ctx.drawImage(img[t.kind + '_burnt'], 0, 0, w, cut, x, y, w, cut); }
}
function fireFx(dt) {
  g.things.forEach(function (t) {
    var im = img[t.kind], top = M.FLOOR_Y[t.floor] - t.lift - im.height;
    if (t.state === 'fire') {
      var grow = Math.min(1, 0.35 + t.burn / 3);
      flames(t.x, top + im.height * 0.75 - im.height * 0.4 * grow, im.width * 0.38 * grow, Math.round(2 + 4 * grow));
      flames(t.x, top + im.height * 0.2, im.width * 0.25 * grow, grow > 0.6 ? 2 : 0);
    } else if (t.state === 'done' && Math.random() < dt * 2.5) add('smoke', t.x + rnd(-6, 6), top + im.height * 0.4, rnd(-3, 5), rnd(-16, -8), rnd(1, 2), rnd(2, 4));
  });
  var b = g.guests[0], bp = M.pos(b);
  if (g.hair.state === 'fire') flames(bp.x - b.face * 2, bp.y - 50, 7, 4);
  else if (g.hair.state === 'done' && Math.random() < dt * 5) add('water', bp.x + rnd(-8, 8), bp.y - 46, 0, 10, 0.3, 1.5, '#4ab0ff');
  g.guests.forEach(function (q) {
    if (q.state === 'throw' && q.timer < M.T.throwTime * 0.55 && q.fire) water(q.x + q.face * 14, M.FLOOR_Y[q.floor] - 30, q.fire.x, M.FLOOR_Y[q.fire.floor] - q.fire.lift - 14);
    if (q.state === 'fill') { var s = M.SINKS[q.floor === 0 ? 0 : 1]; for (var i = 0; i < 2; i++) add('water', s.x + s.face * 22 + rnd(-1, 1), M.FLOOR_Y[q.floor] - 33, 0, rnd(20, 50), 0.18, 1.5, '#8ad0ff'); }
  });
}

/* ---------- text ---------- */
function label(s, x, y, size, col, align, noShadow) {
  ctx.font = 'bold ' + size + 'px "Courier New",monospace'; ctx.textAlign = align || 'left';
  if (!noShadow) { ctx.fillStyle = '#0a0414'; ctx.fillText(s, x + 1.5, y + 1.5); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function panel(x, y, w, h) { px(x - 2, y - 2, w + 4, h + 4, '#0a0414'); px(x, y, w, h, '#ffb020'); px(x + 2, y + 2, w - 4, h - 4, '#1a1040'); }
function burned() { return g.things.filter(function (t) { return t.state === 'done'; }).length + (g.hair.state === 'done' ? 1 : 0); }
function hud(W) {
  px(0, 0, W, 24, '#0a0414cc');
  label('SCORE ' + g.score, 10, 17, 14, '#fff8e8');
  label('BURNED ' + burned() + '/' + (g.things.length + 1), W / 2, 17, 14, '#ffb020', 'center');
  label('BEST ' + best, W - 10, 17, 14, '#8ad0ff', 'right');
}

/* ---------- the phone camera ---------- */
function camera(dt) {
  var vw = view.wide ? 400 : 240, scale = view.w / vw, vh = view.ch / scale;
  var p = M.pos(g.player), wh = M.where(g.player), room = M.roomAt(wh.floor, p.x);
  var cx = Math.max(vw / 2 - 30, Math.min(W - vw / 2 + 30, p.x));
  if (room[2] - room[1] + 12 <= vw) cx = Math.max(room[2] + 6 - vw / 2, Math.min(room[1] - 6 + vw / 2, cx));
  var top = vh >= H ? (H - vh) / 2 : Math.max(0, Math.min(H + 30 - vh, p.y + (view.wide ? 45 : 36) - vh));
  if (!cam) cam = { x: cx, y: top };
  var k = 1 - Math.exp(-dt * 9); cam.x += (cx - cam.x) * k; cam.y += (top - cam.y) * k;
  var z = scale * view.dpr;
  main.setTransform(1, 0, 0, 1, 0, 0); main.imageSmoothingEnabled = false;
  main.fillStyle = '#0b0820'; main.fillRect(0, 0, cv.width, cv.height);
  main.fillStyle = '#0e2c22'; main.fillRect(0, Math.round((H - cam.y) * z), cv.width, cv.height);
  main.drawImage(world, Math.round((vw / 2 - cam.x) * z), Math.round(-cam.y * z), Math.round(W * z), Math.round(H * z));
}

/* ---------- the frame ---------- */
function draw(dt) {
  ctx = view.phone ? wctx : main;
  ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false;
  if (pending) { px(0, 0, W, H, '#0b0820'); if (view.phone) camera(dt); return; }
  ctx.drawImage(img.house, 0, 0);
  /* party lights in the living room */
  ctx.save(); ctx.beginPath(); ctx.rect(104, 238, 192, 140); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
  ['255,60,160', '60,220,255', '255,220,60'].forEach(function (c, i) { glow(200 + Math.sin(clock * (0.9 + i * 0.35) + i * 2) * 80, 320 + Math.cos(clock * 1.3 + i) * 40, 38, c, 0.14); });
  ctx.restore(); ctx.globalCompositeOperation = 'source-over';
  g.things.forEach(drawThing);
  var left = g.things.filter(function (t) { return t.state === 'ok'; });
  if (g.state === 'play' && left.length + (g.hair.state === 'ok' ? 1 : 0) <= 2) {   /* the last two twinkle */
    if (Math.floor(clock * 3) % 3 === 0) {
      left.forEach(function (t) { star(t.x + 8, M.FLOOR_Y[t.floor] - t.lift - img[t.kind].height + 4, 4, '#ffd84a'); });
      if (g.hair.state === 'ok') { var h = M.pos(g.guests[0]); star(h.x + 7, h.y - 56, 4, '#ffd84a'); }
    }
  }
  if (g.state === 'play') g.guests.forEach(cone);
  g.guests.forEach(function (q) { drawPerson(q, q.look, false); });
  drawPerson(g.player, 'torch', true);
  fireFx(dt);

  var p = g.player, at = M.pos(p);
  if (p.lighting > 0) {
    var lx = at.x + p.face * 14, ly = at.y - 39, age = p.lightFor - p.lighting;
    if (age > 0.07) {
      var h = 7 + Math.sin(clock * 40) * 1.5;
      ctx.globalCompositeOperation = 'lighter'; glow(lx, ly - 3, 24, '255,170,50', 0.55); ctx.globalCompositeOperation = 'source-over';
      px(lx - 2, ly - h + 2, 4, h - 2, '#ff9a20'); px(lx - 1, ly - h, 2, h, '#ffd84a'); px(lx - 1, ly - 3, 2, 3, '#8ad0ff');
      if (Math.random() < 0.7) add('spark', lx, ly - 4, rnd(-45, 45), rnd(-70, -5), rnd(0.2, 0.55), rnd(1.5, 3.5), Math.random() < 0.5 ? '#ffd84a' : '#ffffff');
    } else star(lx, ly, 5, '#ffd84a');
    px(at.x - 12, at.y - 68, 24, 4, '#0a0414'); px(at.x - 11, at.y - 67, 22 * (age / p.lightFor), 2, '#ffb020');
  }
  drawParts();
  ctx.globalCompositeOperation = 'lighter';
  g.things.forEach(function (t) { if (t.state === 'fire') glow(t.x, M.FLOOR_Y[t.floor] - t.lift - 18, 70 + Math.sin(clock * 17 + t.x) * 6, '255,120,30', 0.22); });
  if (g.hair.state === 'fire') { var bp = M.pos(g.guests[0]); glow(bp.x, bp.y - 48, 55, '255,120,30', 0.35); }
  ctx.globalCompositeOperation = 'source-over';

  g.guests.forEach(function (q) {
    var a = M.pos(q), y = a.y - 62;
    if (q.state === 'alarm' || q.state === 'shock' || q.state === 'hair') bubble(a.x, y, '!', '#d8281c');
    else if (q.warn > 0) bubble(a.x, y, '?', '#3a2a80');
    else if (g.state === 'play' && M.sees(g, q)) eye(a.x, y - 4);
  });
  g.pops.forEach(function (o) {
    var y = M.FLOOR_Y[o.floor] - o.lift - o.t * 22;
    if (o.text === 'x') { if (o.t < 0.7) { ctx.globalAlpha = 1 - o.t / 0.7; px(o.x - 5, y - 3, 10, 6, '#a8a2c0'); px(o.x - 3, y - 6, 6, 12, '#a8a2c0'); ctx.globalAlpha = 1; label('✕', o.x, y + 4, 11, '#fff8e8', 'center'); } }
    else label(o.text, o.x, y, 15, '#ffd84a', 'center');
  });
  /* from here on: the screen. On phones U is the screen measured in text-sized units */
  var UW = W, UH = H, end = screen !== 'title' && g.state !== 'play';
  if (end && g.state === 'caught' && g.t - endT < 1.2) {
    var w = M.pos(g.watcher), dark = ctx.createRadialGradient((w.x + at.x) / 2, at.y - 30, 50, (w.x + at.x) / 2, at.y - 30, 230);
    dark.addColorStop(0, 'rgba(6,3,14,0)'); dark.addColorStop(1, 'rgba(6,3,14,.75)');
    ctx.fillStyle = dark; ctx.fillRect(0, 24, W, H - 24);
  }
  if (view.phone) {
    camera(dt); ctx = main;
    var u = view.wide ? Math.min(1.15, view.h / 340) : Math.min(1.25, view.w / 320);
    ctx.setTransform(view.dpr * u, 0, 0, view.dpr * u, 0, 0); UW = view.w / u; UH = view.ch / u;
  }
  var mid = UW / 2;
  hud(UW);
  /* sideways, the game-over box sits at the top so you can see who caught you */
  ctx.translate(mid - 320, !view.phone ? 0 : view.wide ? (end ? 30 - 140 : Math.max(30, UH / 2 - 90) - 112) : Math.max(30, UH / 2 - 160) - 112);

  if (screen === 'title') {
    panel(view.phone ? 182 : 170, 112, view.phone ? 276 : 300, 180);
    label('TORCH', 320, 158, 44, '#ffb020', 'center');
    label('Light up the party. Don\'t be seen.', 320, 184, view.phone ? 12 : 13, '#fff8e8', 'center');
    (TOUCH ? ['\u25C0 \u25B6   move', '\u25B2 \u25BC   stairs', 'LIGHT   lighter'] : ['ARROWS / WASD   move, stairs', 'ENTER / SPACE   lighter', 'M               sound'])
      .forEach(function (line, i) { label(line, 320, 214 + i * 18, 12, '#8ad0ff', 'center'); });
    if (Math.floor(clock * 2) % 2 === 0) label(TOUCH ? 'TAP TO START' : 'PRESS ENTER', 320, 278, 16, '#ffd84a', 'center');
  } else if (g.state !== 'play') {
    if (g.t - endT > 1) {
      var won = g.state === 'won';
      panel(182, 140, 276, 128);
      label(won ? 'PARTY\'S OVER' : 'BUSTED', 320, 176, 30, won ? '#ffd84a' : '#ff6a4a', 'center');
      label(won ? 'Time bonus ' + g.bonus : 'You were seen.', 320, 200, 13, '#fff8e8', 'center');
      label('SCORE ' + g.score + (newBest ? '  NEW BEST' : ''), 320, 226, 15, '#8ad0ff', 'center');
      label(TOUCH ? 'TAP to play again' : 'ENTER to play again', 320, 252, 12, '#fff8e8', 'center');
    }
  }
}

var last = 0;
function loop(now) {
  var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt;
  var i = input();
  if (screen === 'play' && !pending) {
    var was = g.state;
    M.update(g, i, dt);
    g.events.splice(0).forEach(function (e) { if (ac && SFX[e]) SFX[e](); });
    if (was === 'play' && g.state !== 'play') { endT = g.t; if (g.score > best) { best = g.score; newBest = true; try { localStorage.setItem('torch.best', best); } catch (e) {} } }
  }
  if (ac && (g.things.some(function (t) { return t.state === 'fire'; }) || g.hair.state === 'fire') && screen === 'play' && ac.currentTime > crackleAt) { noise('bandpass', rnd(900, 3500), 700, rnd(0.02, 0.09), rnd(0.05, 0.16)); crackleAt = ac.currentTime + rnd(0.03, 0.14); }
  music(); stepParts(dt); draw(dt);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.TorchDebug = { get game() { return g; }, start: start };
})();
