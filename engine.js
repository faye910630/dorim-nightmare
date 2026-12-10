'use strict';
// 《朵莉姆：枯萎之夜》視覺小說引擎：畫面（480×270 像素放大）、對話、選項、恐怖特效。
// 劇本在 story.js，用 await say(...) / await choice(...) 這樣一行一行寫。

const W = 480, H = 270;
const $ = s => document.querySelector(s);
const game = $('#game'), cv = $('#cv'), g = cv.getContext('2d');
g.imageSmoothingEnabled = false;

const ASSETS = [
  'bg_desktop', 'bg_desktop_bed', 'bg_room', 'bg_room_shift', 'bg_room_crack',
  'cg_mirror_her', 'cg_mirror_other', 'cg_mirror_crack',
  'bg_corridor1', 'bg_corridor2', 'bg_corridor3', 'bg_corridor4', 'bg_corridor4_other', 'bg_corridor_break',
  'her_front', 'her_back', 'her_left', 'her_right', 'other_front', 'other_back', 'other_left', 'other_right',
  'bg_garden', 'bg_garden_eyes', 'bg_bath', 'bg_bath_flood', 'cg_tub', 'cg_tub_hand', 'cg_wardrobe', 'cg_wardrobe_eye',
  'bg_heart_sleep', 'bg_heart_knock', 'bg_heart_empty', 'bg_heart_cursor', 'bg_corridor_chase',
  'scare_face', 'it_bed_lump', 'it_teacup', 'it_note', 'it_diary_page',
];
const SOUNDS = ['nm_drone', 'nm_heart', 'nm_sting', 'nm_whisper', 'nm_step', 'nm_door', 'nm_item', 'nm_harp_rev', 'nm_glitch'];
const IMG = {}, SND = {};

// 畫面狀態
const S = {
  bg: null, spr: {},
  dark: 0, light: { x: 240, y: 150, r: 120 },
  black: 1, shake: 0, glitch: 0, noise: 0, red: 0, face: 0, faceScale: 1,
  lurk: 0, lurkA: 0, flash: 0, creep: 0, idleT: performance.now(),   // 一直在的臉
  p: 0,              // 汙染度 0～100
  name: '你', flags: {}, leftTab: 0,
};
const SAVE_KEY = 'dorim_vn';
const save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{"visits":0,"endings":[]}');
function store() { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }

// ───────────────────────── 版面：整數倍放大，字跟著放大
function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  const z = k >= 1 ? Math.floor(k) : k;
  game.style.width = W * z + 'px';
  game.style.height = H * z + 'px';
  game.style.fontSize = 11 * z + 'px';
}
addEventListener('resize', fit);
fit();

// ───────────────────────── 載入
function loadAll() {
  const ps = ASSETS.map(n => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = `assets/${n}.png`; IMG[n] = i; }));
  SOUNDS.forEach(n => { SND[n] = `assets/${n}.wav`; });
  return Promise.all([...ps, document.fonts ? document.fonts.load('11px Cubic') : null]);
}

// ───────────────────────── 繪圖
function frame() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  let sx = 0, sy = 0;
  if (S.shake > 0) { sx = (Math.random() * 2 - 1) * 7 * S.shake; sy = (Math.random() * 2 - 1) * 5 * S.shake; }
  g.translate(Math.round(sx), Math.round(sy));
  if (S.bg && IMG[S.bg]) g.drawImage(IMG[S.bg], 0, 0);
  for (const id of Object.keys(S.spr)) {
    const sp = S.spr[id], im = IMG[sp.img];
    if (!im || !im.width || sp.a <= 0) continue;
    const w = im.width * sp.scale, h = im.height * sp.scale;
    let x = Math.round(sp.x - w / 2), y = Math.round(H - sp.y - h);
    if (sp.jit) { x += Math.round((Math.random() * 2 - 1) * sp.jit); y += Math.round((Math.random() * 2 - 1) * sp.jit * 0.5); }
    g.globalAlpha = sp.a;
    if (sp.flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(im, 0, 0, w, h); g.restore(); }
    else g.drawImage(im, x, y, w, h);
    g.globalAlpha = 1;
  }
  // 黑暗：只有光圈附近看得到
  if (S.dark > 0) {
    const L = S.light, k = 1 + Math.sin(performance.now() / 90) * 0.015 + (S.p > 50 && Math.random() < 0.04 ? -0.15 : 0);
    const gr = g.createRadialGradient(L.x, L.y, L.r * 0.3 * k, L.x, L.y, L.r * 1.35 * k);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, `rgba(0,0,0,${S.dark})`);
    g.fillStyle = gr;
    g.fillRect(-10, -10, W + 20, H + 20);
  }
  if (S.red > 0) { g.fillStyle = `rgba(110,0,18,${S.red})`; g.fillRect(-10, -10, W + 20, H + 20); }
  // 汙染越深，雜訊越多、畫面越常撕裂
  const noise = Math.max(S.noise, S.p / 100 * 0.45);
  if (noise > 0) {
    const n = Math.floor(noise * 900);
    for (let i = 0; i < n; i++) {
      const v = Math.random() < 0.5 ? 0 : 200;
      g.fillStyle = `rgba(${v},${v},${v + 20},${0.25 + Math.random() * 0.3})`;
      g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1);
    }
  }
  const gl = Math.max(S.glitch, S.p > 45 && Math.random() < S.p / 2500 ? 0.6 : 0);
  if (gl > 0) {
    for (let i = 0; i < Math.ceil(gl * 8); i++) {
      const y = (Math.random() * H) | 0, h = 2 + ((Math.random() * 14) | 0), dx = ((Math.random() * 2 - 1) * 26 * gl) | 0;
      g.drawImage(cv, 0, y, W, h, dx, y, W, h);
    }
    if (Math.random() < gl * 0.3) { g.fillStyle = 'rgba(200,30,60,.18)'; g.fillRect(0, (Math.random() * H) | 0, W, 2 + Math.random() * 6); }
  }
  // Jump scare 的臉
  if (S.face > 0) {
    const im = IMG[S.faceImg || 'scare_face'], k = (im.width === W ? 1 : H * 0.92 / im.height) * S.faceScale;
    const w = im.width * k, h = im.height * k;
    g.globalAlpha = S.face;
    g.drawImage(im, Math.round((W - w) / 2 + (Math.random() * 2 - 1) * 4), Math.round((H - h) / 2 + (Math.random() * 2 - 1) * 3), w, h);
    if (Math.random() < 0.18) { g.fillStyle = 'rgba(160,0,30,.35)'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = 1;
  }
  if (S.black > 0) { g.fillStyle = `rgba(0,0,0,${S.black})`; g.fillRect(-10, -10, W + 20, H + 20); }
  drawLurk();   // 連全黑的時候也在
  requestAnimationFrame(frame);
}

// ───────────────────────── 一直在的臉：壓在文字底下、雜訊底下，看著你
// S.lurk 是想要的濃度；沒有動作太久，她會自己靠過來（S.creep）；汙染越深越常一閃而過（S.flash）
function drawLurk() {
  const now = performance.now();
  if (started && !S.ending) {
    const idle = (now - S.idleT) / 1000;
    S.creep = idle > 14 ? Math.min(0.65, (idle - 14) / 16) : 0;
    if (S.p > 15 && !S.flash && Math.random() < S.p / 90000) S.flash = now + 50 + Math.random() * 60;
  }
  const want = Math.max(S.lurk, S.creep);
  S.lurkA += (want - S.lurkA) * (want > S.lurkA ? 0.02 : 0.08);
  let a = S.lurkA;
  if (S.flash) { if (now < S.flash) a = Math.max(a, 0.6); else S.flash = 0; }
  if (a < 0.01) return;
  const im = IMG.scare_face;
  if (!im || !im.width) return;
  const breathe = 1 + Math.sin(now / 1400) * 0.025 + S.creep * 0.2;
  const k = H * 0.95 / im.height * breathe, w = im.width * k, h = im.height * k;
  // 偶爾整張臉跳一下、或往旁邊錯位
  const jx = (Math.random() < 0.04 ? (Math.random() * 2 - 1) * 10 : (Math.random() * 2 - 1) * 1.5);
  const jy = (Math.random() < 0.04 ? (Math.random() * 2 - 1) * 6 : 0);
  g.globalAlpha = Math.min(1, a * (Math.random() < 0.05 ? 0.5 : 1));
  g.imageSmoothingEnabled = false;
  g.drawImage(im, Math.round((W - w) / 2 + jx), Math.round((H - h) / 2 + jy - 18), w, h);
  g.globalAlpha = 1;
  for (let i = 0; i < 260 * a; i++) {
    const v = Math.random() < 0.5 ? 0 : 190;
    g.fillStyle = `rgba(${v},${v},${v + 15},${0.3 + Math.random() * 0.3})`;
    g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1);
  }
}
function lurk(a = 0.55) { S.lurk = a; }
function poke() {   // 玩家一動，靠過來的她就退回黑暗裡（但會晃一下）
  if (S.creep > 0.25) { S.glitch = 0.7; sfx('nm_glitch', 0.4); setTimeout(() => { S.glitch = 0; }, 160); }
  S.idleT = performance.now(); S.creep = 0;
  if (S.lurk < S.lurkA) S.lurkA = Math.max(S.lurk, S.lurkA * 0.3);
}
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, poke, true));

// ───────────────────────── 小工具
let SPEED = 1;   // 測試用快轉
const sleep = s => new Promise(r => setTimeout(r, s * 1000 / SPEED));
const wait = sleep;
function tween(obj, key, to, sec) {
  const from = obj[key], t0 = performance.now();
  return new Promise(res => {
    (function step() {
      const k = Math.min(1, (performance.now() - t0) / (sec * 1000 / SPEED || 1));
      obj[key] = from + (to - from) * k;
      if (k < 1) setTimeout(step, 16); else res();
    })();
  });
}
const fade = (to, sec = 1) => tween(S, 'black', to, sec);
function bg(name) { S.bg = name; }
function show(id, img, o = {}) {
  S.spr[id] = Object.assign({ img, x: 240, y: 66, scale: 3, a: 1, jit: 0, flip: false }, S.spr[id] || {}, o, { img });
}
function hide(id) { delete S.spr[id]; }
function pollute(v) { S.p = Math.max(0, Math.min(100, S.p + v)); }
function title(t) { document.title = t; }
function dark(v, light) { S.dark = v; if (light) S.light = Object.assign({}, S.light, light); }

// 聲音
const playing = {};
let bgmEl = null;
function sfx(n, vol = 0.8, rate = 1) {
  const a = new Audio(SND[n]);
  a.volume = Math.max(0, Math.min(1, vol));
  a.playbackRate = rate;
  a.play().catch(() => {});
  return a;
}
function bgm(n, vol = 0.5) {
  if (bgmEl) bgmEl.pause();
  if (!n) { bgmEl = null; return; }
  bgmEl = new Audio(SND[n]);
  bgmEl.loop = true;
  bgmEl.volume = vol;
  bgmEl.play().catch(() => {});
}
function bgmVol(v) { if (bgmEl) bgmEl.volume = Math.max(0, Math.min(1, v)); }
let heartTimer = null;
function heartbeat(interval) {
  clearInterval(heartTimer);
  if (interval > 0) heartTimer = setInterval(() => sfx('nm_heart', 0.35 + S.p / 250), interval * 1000);
}

// ───────────────────────── 對話
const box = $('#box'), nameEl = $('#name'), textEl = $('#text');
let advance = null;
function onAdvance() { if (advance) advance(); }
game.addEventListener('click', e => { if (!e.target.closest('button,input')) onAdvance(); });
addEventListener('keydown', e => { if (['Space', 'Enter', 'KeyZ', 'NumpadEnter'].includes(e.code) && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); onAdvance(); } });

function fill(s) {
  const now = new Date();
  const hh = now.getHours(), mm = String(now.getMinutes()).padStart(2, '0');
  const period = hh < 5 ? '凌晨' : hh < 12 ? '早上' : hh < 18 ? '下午' : '晚上';
  return s.replaceAll('{name}', S.name).replaceAll('{time}', `${period} ${hh % 12 || 12}:${mm}`).replaceAll('{visits}', save.visits);
}

// 文字混亂：汙染越深，敘述越破碎（重複、我／你互換、挖空、別的聲音插話）
const VOICES = ['（醒醒。）', '（不要醒。）', '（你在看嗎？）', '（是你。）', '（……還給我。）', '（我也在看你。）', '（{name}。）', '（不要回頭。）'];
function chaos(s) {
  const p = S.p;
  if (p < 20 || s.length < 3) return [s];
  if (Math.random() < 0.1 + p * 0.002) { const c = Math.max(2, s.length >> 1); s = s.slice(0, c) + '……' + s.slice(0, c) + '……' + s.slice(c); }
  if (p >= 40 && s.includes('我') && Math.random() < 0.1 + p * 0.002) { const i = s.indexOf('我'); s = s.slice(0, i) + '你' + s.slice(i + 1); }
  if (p >= 55 && s.length > 5 && Math.random() < 0.25) { const a = [...s]; for (let k = 0; k < 1 + (p / 35 | 0); k++) a[(Math.random() * a.length) | 0] = '　'; s = a.join(''); }
  const out = [s];
  if (p >= 35 && Math.random() < 0.06 + p * 0.0015) out.push(fill(VOICES[(Math.random() * VOICES.length) | 0]));
  return out;
}

let liveTimer = null;
async function line(who, raw, o = {}) {
  const s0 = fill(raw);
  const parts = o.raw ? [s0] : chaos(s0);
  for (let i = 0; i < parts.length; i++) await typeLine(i === 0 ? who : '', parts[i], o);
}
function typeLine(who, s, o) {
  return new Promise(res => {
    box.hidden = false;
    box.classList.remove('done');
    nameEl.textContent = who || '';
    textEl.className = (o.cls || '');
    textEl.textContent = '';
    const chars = [...s];
    let n = 0, done = false;
    const speed = (o.speed || 1) * 34 * SPEED;
    clearInterval(liveTimer);
    const tick = setInterval(() => {
      n++;
      textEl.textContent = chars.slice(0, n).join('');
      if (n % 2 === 0 && !o.silent) blip();
      if (n >= chars.length) finish();
    }, 1000 / speed);
    function finish() {
      clearInterval(tick);
      done = true;
      textEl.textContent = s;
      box.classList.add('done');
      // 汙染很深時，字會偷偷壞掉
      if (S.p >= 45) liveTimer = setInterval(() => {
        if (Math.random() < 0.08 + S.p / 600) {
          const a = [...s]; a[(Math.random() * a.length) | 0] = '醒';
          textEl.textContent = a.join('');
          setTimeout(() => { if (done) textEl.textContent = s; }, 90);
        }
      }, 120);
      if (o.auto) setTimeout(() => { if (advance === next) next(); }, o.auto * 1000);
    }
    function next() {
      if (!done) { finish(); return; }
      advance = null;
      clearInterval(liveTimer);
      res();
    }
    advance = next;
  });
}
let blipT = 0;
function blip() {
  const now = performance.now();
  if (now - blipT < 70) return;
  blipT = now;
}
const say = (who, text, o) => line(who, text, o);   // 角色說話
const nar = (text, o) => line('', text, o);          // 旁白
function hideBox() { box.hidden = true; }

// 把畫面上的一句話「改寫」成另一句（字一個一個被換掉）
function rewrite(who, from, to, o = {}) {
  return new Promise(async res => {
    await typeLine(who, fill(from), Object.assign({ auto: 0.9 }, o));
    advance = null;
    const a = [...fill(from)], b = [...fill(to)];
    const len = Math.max(a.length, b.length);
    sfx('nm_glitch', 0.4);
    for (let i = 0; i < len; i++) {
      a[i] = b[i] || '';
      textEl.textContent = a.join('') + (i < len - 1 ? '▌' : '');
      await sleep(0.05);
    }
    textEl.textContent = b.join('');
    box.classList.add('done');
    advance = () => { advance = null; res(); };
  });
}

// ───────────────────────── 選項
const choicesEl = $('#choices');
function choice(opts, o = {}) {
  return new Promise(res => {
    hideBox();
    if (o.prompt) {   // 選項上方留一句提示
      box.hidden = false; box.classList.remove('done');
      nameEl.textContent = ''; textEl.className = 'dim'; textEl.textContent = fill(o.prompt);
    }
    choicesEl.innerHTML = '';
    let over = false, timer = null;
    const finish = v => { if (over) return; over = true; clearTimeout(timer); choicesEl.innerHTML = ''; hideBox(); res(v); };
    if (o.timeout) {   // 限時：時間到就替你決定（timeoutValue）
      const bar = document.createElement('div');
      bar.className = 'tbar';
      bar.style.animationDuration = (o.timeout / SPEED) + 's';
      choicesEl.appendChild(bar);
      timer = setTimeout(() => finish(o.timeoutValue), o.timeout * 1000 / SPEED);
    }
    opts.forEach((op, i) => {
      if (op.if && !op.if()) return;
      const b = document.createElement('button');
      b.textContent = fill(op.t);
      if (op.hover) {   // 滑鼠移上去，字就變了
        b.addEventListener('mouseenter', () => { b.textContent = fill(op.hover); sfx('nm_glitch', 0.15); });
        b.addEventListener('mouseleave', () => { b.textContent = fill(op.t); });
      }
      if (op.dodge) {   // 會躲開你的選項
        let moves = 0;
        b.addEventListener('mouseenter', () => {
          if (moves++ > 3) return;
          b.style.left = ((Math.random() * 2 - 1) * 30) + '%';
          b.style.top = ((Math.random() * 2 - 1) * 1.5) + 'em';
        });
      }
      b.addEventListener('click', e => {
        e.stopPropagation();
        if (over) return;
        if (op.p) pollute(op.p);
        finish(op.v !== undefined ? op.v : i);
      });
      choicesEl.appendChild(b);
    });
    if (o.force !== undefined) forceChoose(o.force, o.forceDelay || 3);
  });
}

// 假游標：替你選
const cur = $('#cur');
let mx = -100, my = -100, cx = -100, cy = -100, curLag = 0, curAuto = null;
game.addEventListener('mousemove', e => { const r = game.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
function fakeCursor(on, lag = 0) { game.classList.toggle('nocur', on); curLag = lag; }
(function curLoop() {
  const tx = curAuto ? curAuto.x : mx, ty = curAuto ? curAuto.y : my;
  const k = curAuto ? 0.06 : (curLag ? 1 / (1 + curLag * 20) : 1);
  cx += (tx - cx) * k; cy += (ty - cy) * k;
  cur.style.left = cx + 'px'; cur.style.top = cy + 'px';
  requestAnimationFrame(curLoop);
})();
async function forceChoose(index, delay) {
  await sleep(delay);
  const b = choicesEl.querySelectorAll('button')[index];
  if (!b) return;
  fakeCursor(true, 0);
  const r = b.getBoundingClientRect(), gr = game.getBoundingClientRect();
  curAuto = { x: r.left - gr.left + r.width / 2, y: r.top - gr.top + r.height / 2 };
  await sleep(1.6);
  b.classList.add('hot');
  await sleep(0.4);
  curAuto = null;
  fakeCursor(false);
  if (b.isConnected) b.click();
}

// 問名字
function ask(q, def, autoText) {
  return new Promise(res => {
    hideBox();
    const el = $('#ask'), inp = $('#askin');
    $('#askq').textContent = fill(q);
    el.hidden = false;
    inp.value = '';
    setTimeout(() => inp.focus(), 50);
    if (autoText) {   // 你沒有在打字，字卻自己出來了
      inp.readOnly = true;
      (async () => {
        await sleep(1.2);
        for (const ch of autoText) { inp.value += ch; sfx('nm_glitch', 0.12); await sleep(0.32); }
        await sleep(1);
        inp.readOnly = false;
        ok();
      })();
    }
    const ok = () => {
      const v = inp.value.trim().slice(0, 8) || def;
      el.hidden = true;
      $('#askok').onclick = null; inp.onkeydown = null;
      res(v);
    };
    $('#askok').onclick = e => { e.stopPropagation(); ok(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
  });
}

// 大字標題
async function big(t, s = '', hold = 2.5) {
  hideBox();
  $('#bigt').textContent = fill(t);
  $('#bigs').textContent = fill(s);
  $('#big').classList.add('on');
  const was = S.lurk; S.lurk = Math.max(was, 0.5);
  await sleep(1 + hold);
  $('#big').classList.remove('on');
  S.lurk = was;
  await sleep(1);
}
function bigStay(t, s) { hideBox(); S.lurk = 0.6; S.ending = 1; $('#bigt').textContent = fill(t); $('#bigs').textContent = fill(s); $('#big').classList.add('on'); }

// 桌面上的時鐘（真的時間）
let clockTimer = null;
function clock(on) {
  const el = $('#clock');
  el.hidden = !on;
  clearInterval(clockTimer);
  if (!on) return;
  const tick = () => { const d = new Date(); el.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
  tick();
  clockTimer = setInterval(tick, 1000);
}

// ───────────────────────── 演出
async function flicker(n = 3) {
  for (let i = 0; i < n; i++) {
    S.black = 0.92; sfx('nm_glitch', 0.3);
    await sleep(0.05 + Math.random() * 0.08);
    S.black = 0;
    await sleep(0.06 + Math.random() * 0.18);
  }
}
async function glitch(sec = 0.5, amt = 1) {
  S.glitch = amt; sfx('nm_glitch', 0.5);
  await sleep(sec);
  S.glitch = 0;
}
// Jump scare：安靜 → 閃 → 全黑 → 臉貼上來（尖叫聲、畫面晃、撕裂）
async function scare(o = {}) {
  hideBox();
  const v = bgmEl ? bgmEl.volume : 0;
  bgmVol(0);
  heartbeat(0);
  await sleep(o.silence || 0.9);
  await flicker(3);
  S.black = 1;
  await sleep(0.45);
  sfx('nm_sting', 1); sfx('nm_glitch', 0.8);
  S.faceImg = o.img || 'scare_face';
  S.face = 1; S.faceScale = 1; S.shake = 1.1; S.glitch = 0.8;
  const t0 = performance.now();
  while (performance.now() - t0 < 1000 / SPEED) { S.faceScale = 1 + (performance.now() - t0) / 4000; await sleep(0.016); }
  S.face = 0; S.glitch = 0; S.shake = 0;
  S.lurkA = 0.7;                    // 臉不會馬上消失，會慢慢沉回黑暗裡
  await sleep(0.8);
  bgmVol(v || 0.45);
  pollute(o.p ?? 10);
}
// 一閃而過的臉（潛意識）
async function subliminal() {
  S.faceImg = 'scare_face';
  S.face = 0.55; S.faceScale = 1;
  await sleep(0.06);
  S.face = 0;
}

// 假的「網頁沒有回應」：按哪個按鈕都一樣
function crash() {
  return new Promise(res => {
    hideBox();
    const el = document.createElement('div');
    el.id = 'crash';
    el.innerHTML = '<div class="c-ico">：(</div><div class="c-t">這個網頁沒有回應</div><div class="c-s">你可以等它恢復，或是離開。</div><div class="c-b"><button>等待</button><button>離開</button></div>';
    game.appendChild(el);
    bgmVol(0); heartbeat(0);
    el.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', e => {
      e.stopPropagation();
      el.remove();
      res(i);
    }));
  });
}
function checkpoint(cp) {
  save.cp = { cp, p: S.p, name: S.name, flags: S.flags };
  store();
}
function clearCheckpoint() { delete save.cp; store(); }

// 切出分頁：標題叫你回來；回來後她會注意到
document.addEventListener('visibilitychange', () => {
  if (!started) return;
  if (document.hidden) { S._title = document.title; document.title = S.p > 30 ? `${S.name}，回來。` : '……回來。'; }
  else { S.leftTab++; if (S._title) document.title = S._title; S.lurkA = 0.85; S.idleT = performance.now(); sfx('nm_whisper', 0.5); }
});

let started = false;
async function boot(main) {
  requestAnimationFrame(frame);
  await loadAll();
  save.visits++;
  store();
  if (save.visits > 1) {
    $('#st-title').textContent = save.endings.length ? '朵莉姆：你又來了' : '朵莉姆：枯萎之夜';
    $('#st-sub').textContent = save.lastName ? `${save.lastName}，她一直在等你。` : save.endings.length ? '她一直在等你。' : '一部關於惡夢的短篇恐怖視覺小說';
  }
  const go = async (cp) => {
    $('#start').classList.add('gone');
    started = true;
    if (cp) { S.p = cp.p; S.name = cp.name; S.flags = cp.flags || {}; }
    await main(cp ? cp.cp : null);
  };
  $('#st-go').onclick = e => { e.stopPropagation(); clearCheckpoint(); go(null); };
  if (save.cp) {
    const b = $('#st-cont');
    b.hidden = false;
    b.onclick = e => { e.stopPropagation(); go(save.cp); };
  }
}
