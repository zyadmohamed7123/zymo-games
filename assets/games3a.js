// ZyMo Games 3a — original implementations. Registers 36 games into global R.
// Self-contained helpers (no dependency on games.js/games2.js load order).
(function(){
'use strict';
window.R = window.R || {};
const $g = () => document.getElementById('game');
const SC = t => { const e = document.getElementById('score'); if (e) e.textContent = t; };
const RND = n => Math.random() * n | 0;
const CL = (v,a,b) => Math.max(a, Math.min(b, v));
const SH = a => a.sort(() => Math.random() - .5);
const pick = a => a[RND(a.length)];
function dv(css, html, parent){ const d = document.createElement('div'); if (css) d.style.cssText = css; if (html != null) d.innerHTML = html; (parent || $g()).appendChild(d); return d; }
function info(t){ const p = document.createElement('p'); p.innerHTML = t; $g().appendChild(p); return p; }
function BT(t, f, parent){ const b = document.createElement('button'); b.className = 'btn'; b.style.margin = '3px'; b.innerHTML = t; b.onclick = f; (parent || $g()).appendChild(b); return b; }
function CV(w,h){ const c = document.createElement('canvas'); c.width = w; c.height = h; $g().appendChild(c); return [c, c.getContext('2d')]; }
function again(){ BT('🔄 العب من جديد', () => location.reload()); }
function keyset(){ const kd = {}; addEventListener('keydown', e => { kd[e.key] = 1; if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); }); addEventListener('keyup', e => kd[e.key] = 0); return kd; }
function pad(kd, acts){ const d = dv('display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:6px');
  acts.forEach(([label,key]) => { const b = BT(label, () => {}, d); b.style.cssText += ';min-width:56px;min-height:48px;font-size:20px;touch-action:none;user-select:none';
    const on = e => { e.preventDefault(); kd[key] = 1; }, off = () => kd[key] = 0;
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }); return d; }
function ptr(c, e, w, h){ const r = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * w / r.width, (t.clientY - r.top) * h / r.height]; }
function hearts(n){ return '❤️'.repeat(Math.max(0,n)) + '🖤'.repeat(Math.max(0, 3 - n)); }
function optsOf(correct, pool, n){ n = n || 4; const s = new Set([correct]); let guard = 0;
  while (s.size < n && guard++ < 200) s.add(pick(pool)); const arr = SH([...s]); arr._answer = correct; return arr; }

const G3 = {

/* ================= 1) Platformer: 5 levels, coins, enemies, goal ================= */
'platformer-adventure'(){
  const [c,x] = CV(380,300), kd = keyset();
  let level = 1, coinsTotal = 0, lives = 3, plats, coins, foes, goalX, W, p, cam, inv, dead = 0;
  function build(L){
    W = 1250 + L * 300; plats = []; coins = []; foes = [];
    let px = 0;
    while (px < W - 260){
      const w = 170 + RND(170);
      plats.push({x:px, y:252, w:w, h:48});
      const gap = 62 + L * 7 + RND(36);
      if (Math.random() < .75) plats.push({x:px + w + gap/2 - 42, y:196 - RND(46), w:84, h:14});
      if (Math.random() < .6) plats.push({x:px + 30 + RND(Math.max(20,w-110)), y:158 - RND(40), w:88, h:14});
      px += w + gap;
    }
    plats.push({x:px, y:252, w:W - px + 200, h:48}); goalX = W - 70;
    plats.forEach(pl => { const n = 1 + RND(3);
      for (let i = 0; i < n; i++) if (Math.random() < .8) coins.push({x:pl.x + 24 + RND(Math.max(10, pl.w - 48)), y:pl.y - 26, got:0});
      if (pl.y === 252 && pl.w > 200 && pl.x > 250 && Math.random() < .75)
        foes.push({x:pl.x + 40, y:pl.y - 30, min:pl.x + 12, max:pl.x + pl.w - 40, dir:1, sp:.7 + L * .18, alive:1});
    });
    p = {x:34, y:190, vx:0, vy:0, face:1, ground:0}; cam = 0; inv = 0;
  }
  build(1);
  function hurt(){ if (inv > 0) return; lives--; inv = 90;
    if (lives <= 0){ dead = 1; SC('انتهت المغامرة! وصلت للمستوى ' + level + ' وجمعت ' + coinsTotal + ' عملة 🪙'); }
    else { p.x = Math.max(34, p.x - 160); p.y = 150; p.vy = 0; } }
  const iv = setInterval(() => { if (dead) return;
    const L = kd.ArrowLeft || kd.a, Rr = kd.ArrowRight || kd.d, J = kd.ArrowUp || kd.w || kd[' '];
    p.vx = L ? -3.4 : Rr ? 3.4 : 0; if (p.vx) p.face = Math.sign(p.vx);
    if (J && p.ground){ p.vy = -12.2; p.ground = 0; }
    const prevB = p.y + 34;
    p.vy = Math.min(14, p.vy + .55); p.x = CL(p.x + p.vx, 4, W); p.y += p.vy; p.ground = 0;
    plats.forEach(pl => { if (p.x + 24 > pl.x && p.x < pl.x + pl.w && p.vy >= 0 && prevB <= pl.y + 12 && p.y + 34 >= pl.y){ p.y = pl.y - 34; p.vy = 0; p.ground = 1; } });
    if (p.y > 330) hurt();
    coins.forEach(cn => { if (!cn.got && Math.abs(cn.x - (p.x + 13)) < 24 && Math.abs(cn.y - (p.y + 17)) < 30){ cn.got = 1; coinsTotal++; } });
    foes.forEach(f => { if (!f.alive) return; f.x += f.dir * f.sp; if (f.x < f.min || f.x > f.max) f.dir *= -1;
      if (Math.abs(f.x - p.x) < 30 && Math.abs(f.y - p.y) < 34){
        if (p.vy > 1 && p.y + 34 - f.y < 20){ f.alive = 0; p.vy = -8; coinsTotal += 2; } else hurt(); } });
    if (inv > 0) inv--;
    cam = CL(p.x - 150, 0, W - 320);
    if (p.x >= goalX){ if (level >= 5){ dead = 1; SC('🏆 بطل! خلصت الـ5 مستويات وجمعت ' + coinsTotal + ' عملة'); }
      else { level++; build(level); SC('🎉 مستوى ' + level + ' من 5'); } return; }
    const sky = x.createLinearGradient(0,0,0,300); sky.addColorStop(0,'#38bdf8'); sky.addColorStop(1,'#bae6fd');
    x.fillStyle = sky; x.fillRect(0,0,380,300);
    x.fillStyle = '#fef08a'; x.beginPath(); x.arc(338,42,24,0,7); x.fill();
    x.fillStyle = '#86efac'; for (let i = 0; i < 6; i++){ x.beginPath(); x.arc(((i*170 - cam*.3) % 560 + 560) % 560 - 80, 268, 78, 0, 7); x.fill(); }
    plats.forEach(pl => { const sx = pl.x - cam; if (sx + pl.w < 0 || sx > 380) return;
      x.fillStyle = '#92400e'; x.fillRect(sx, pl.y, pl.w, pl.h); x.fillStyle = '#22c55e'; x.fillRect(sx, pl.y, pl.w, 12); });
    x.font = '20px serif'; coins.forEach(cn => { if (!cn.got) x.fillText('🪙', cn.x - cam - 10, cn.y + 7 + Math.sin(Date.now()/300 + cn.x) * 3); });
    x.font = '30px serif'; foes.forEach(f => { if (f.alive) x.fillText('👾', f.x - cam, f.y + 28); });
    x.font = '44px serif'; x.fillText('🏁', goalX - cam, 248);
    if (!(inv > 0 && (Date.now()/120 | 0) % 2)) { x.font = '34px serif'; x.fillText('🦊', p.x - cam - 4, p.y + 32); }
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif';
    x.fillText('المستوى ' + level + '/5   🪙 ' + coinsTotal + '   ' + hearts(lives) + '   التقدم ' + Math.min(100, p.x / goalX * 100 | 0) + '%', 10, 18);
    SC('اجمع العملات، اقفز على الأعداء، ووصل للعلم 🏁');
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆ قفز','ArrowUp'],['▶','ArrowRight']]);
  info('الأسهم أو WASD للحركة والقفز، أو أزرار اللمس. 5 مستويات أصعب تدريجيًا.');
  again();
},

/* ================= 2) Tower defense: waves ================= */
'tower-defense-waves'(){
  const [c,x] = CV(380,380);
  const WP = [[-24,57],[323,57],[323,171],[57,171],[57,285],[404,285]];
  const pathCells = new Set();
  for (let i = 0; i < WP.length - 1; i++){ let [ax,ay] = WP[i], [bx,by] = WP[i+1];
    for (let t = 0; t <= 1; t += .02){ const cx = CL((ax + (bx-ax)*t) / 38 | 0, 0, 9), cy = CL((ay + (by-ay)*t) / 38 | 0, 0, 9); pathCells.add(cy*10+cx); } }
  const TYPES = [
    {name:'برج السهام 🏹', cost:50, range:92, dmg:9, rate:26, col:'#f59e0b', e:'🏹'},
    {name:'برج النار 🔥', cost:110, range:82, dmg:26, rate:55, col:'#ef4444', e:'🔥', splash:44},
    {name:'برج الثلج ❄️', cost:80, range:88, dmg:4, rate:34, col:'#38bdf8', e:'❄️', slow:1}];
  let sel = 0, gold = 170, lives = 20, wave = 0, towers = [], foes = [], shots = [], queue = 0, spawnT = 0, running = 0, over = 0, kills = 0;
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0');
  const typeBtns = TYPES.map((t,i) => { const b = BT(t.name + ' ' + t.cost + '🪙', () => { sel = i; paint(); }, bar); return b; });
  const waveBtn = BT('▶ ابدأ الموجة 1', startWave, bar);
  function paint(){ typeBtns.forEach((b,i) => b.style.outline = i === sel ? '3px solid #fff' : 'none'); }
  paint();
  function startWave(){ if (running || over) return; wave++; queue = 6 + wave * 2 + (wave % 5 === 0 ? 1 : 0); spawnT = 0; running = 1; waveBtn.textContent = 'الموجة ' + wave + ' شغالة...'; }
  c.onclick = e => { const [mx,my] = ptr(c,e,380,380), cx = mx / 38 | 0, cy = my / 38 | 0, id = cy * 10 + cx;
    const tw = towers.find(t => t.id === id);
    if (tw){ const cost = 40 + tw.lvl * 35; if (gold >= cost && tw.lvl < 4){ gold -= cost; tw.lvl++; tw.dmg *= 1.6; tw.range += 8; SC('⬆ طوّرت البرج لمستوى ' + tw.lvl); } else SC('تطوير البرج يحتاج ' + cost + '🪙 (أقصى مستوى 4)'); return; }
    if (pathCells.has(id)){ SC('مينفعش تبني على الطريق!'); return; }
    const t = TYPES[sel]; if (gold < t.cost){ SC('دهبك مش كفاية! محتاج ' + t.cost + '🪙'); return; }
    gold -= t.cost; towers.push({id, x:cx*38+19, y:cy*38+19, lvl:1, cool:0, ...t}); };
  setInterval(() => { if (over) return;
    if (running && queue > 0 && --spawnT <= 0){ spawnT = Math.max(18, 46 - wave * 2); queue--;
      const boss = wave % 5 === 0 && queue === 0;
      foes.push({x:WP[0][0], y:WP[0][1], wp:1, hp:(boss ? 14 : 1) * (26 + wave * 17), max:(boss ? 14 : 1) * (26 + wave * 17),
        sp:(boss ? .55 : .95 + Math.random() * .5) + wave * .035, slow:0, boss, e:boss ? '👹' : pick(['👾','🧌','👺','🦖'])}); }
    foes.forEach(f => { const [tx,ty] = WP[f.wp], dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx,dy), sp = f.sp * (f.slow > 0 ? .45 : 1);
      if (f.slow > 0) f.slow--;
      if (d < sp + 1){ f.wp++; } else { f.x += dx/d*sp; f.y += dy/d*sp; }
      if (f.wp >= WP.length && !f.done){ f.done = 1; lives -= f.boss ? 5 : 1; } });
    towers.forEach(t => { if (--t.cool > 0) return;
      const inR = foes.filter(f => !f.done && f.hp > 0 && Math.hypot(f.x - t.x, f.y - t.y) < t.range).sort((a,b) => b.wp - a.wp);
      if (inR.length){ t.cool = t.rate; shots.push({x:t.x, y:t.y, tgt:inR[0], dmg:t.dmg, splash:t.splash, slow:t.slow, col:t.col}); } });
    shots = shots.filter(s => { if (s.tgt.hp <= 0 || s.tgt.done) return false;
      const dx = s.tgt.x - s.x, dy = s.tgt.y - s.y, d = Math.hypot(dx,dy);
      if (d < 12){ const hit = s.splash ? foes.filter(f => Math.hypot(f.x - s.tgt.x, f.y - s.tgt.y) < s.splash) : [s.tgt];
        hit.forEach(f => { f.hp -= s.dmg; if (s.slow) f.slow = 110; }); return false; }
      s.x += dx/d*6.5; s.y += dy/d*6.5; return true; });
    foes = foes.filter(f => { if (f.hp <= 0){ gold += f.boss ? 160 : 9 + wave; kills++; return false; } return !f.done; });
    if (running && queue === 0 && !foes.length){ running = 0; gold += 30 + wave * 6;
      if (wave >= 10){ over = 1; SC('🏆 دافعت عن القلعة 10 موجات! قتلت ' + kills + ' وحش'); }
      else { waveBtn.textContent = '▶ ابدأ الموجة ' + (wave + 1); SC('🎉 خلصت الموجة ' + wave + '! مكافأة دهب، ابنِ وطوّر قبل الموجة الجاية'); } }
    if (lives <= 0){ over = 1; SC('💥 سقطت القلعة في الموجة ' + wave + '! قتلت ' + kills); }
    for (let r = 0; r < 10; r++) for (let q = 0; q < 10; q++){ x.fillStyle = (r+q) % 2 ? '#166534' : '#15803d'; x.fillRect(q*38, r*38, 38, 38); }
    x.strokeStyle = '#d6b25e'; x.lineWidth = 34; x.lineJoin = 'round'; x.beginPath();
    WP.forEach(([wx,wy],i) => i ? x.lineTo(wx,wy) : x.moveTo(wx,wy)); x.stroke();
    x.font = '34px serif'; x.fillText('🏰', 336, 300);
    towers.forEach(t => { x.fillStyle = 'rgba(255,255,255,.08)'; x.beginPath(); x.arc(t.x,t.y,t.range,0,7); x.fill();
      x.fillStyle = '#475569'; x.fillRect(t.x-15, t.y-15, 30, 30); x.font = '22px serif'; x.fillText(t.e, t.x-11, t.y+8);
      x.fillStyle = '#fbbf24'; x.font = 'bold 11px sans-serif'; x.fillText('★'.repeat(t.lvl), t.x-12, t.y-18); });
    foes.forEach(f => { x.font = (f.boss ? 44 : 28) + 'px serif'; x.fillText(f.e, f.x-14, f.y+10);
      x.fillStyle = '#111'; x.fillRect(f.x-16, f.y-24, 32, 5); x.fillStyle = '#ef4444'; x.fillRect(f.x-16, f.y-24, 32 * CL(f.hp/f.max,0,1), 5); });
    shots.forEach(s => { x.fillStyle = s.col; x.beginPath(); x.arc(s.x,s.y,4,0,7); x.fill(); });
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif';
    x.fillText('🪙 ' + gold + '   ❤️ ' + lives + '   الموجة ' + wave + '/10   قتلت ' + kills, 10, 18);
    if (!running && !over && wave === 0) SC('اختار برج واضغط على خانة خضرا للبناء، وبعدين ابدأ الموجة');
  }, 16);
  info('ابنِ أبراج على العشب (مش على الطريق)، اضغط برج موجود لتطويره. النار بتضرب منطقة، والثلج بيبطّئ. اصمد 10 موجات!');
  again();
},

/* ================= 3) Top-down racing: 3 tracks, laps, AI ================= */
'grand-prix-racing'(){
  const [c,x] = CV(380,380), kd = keyset();
  const TRACKS = [
    {name:'حلبة المدينة 🏙️', pts:[[190,60],[300,70],[330,170],[260,240],[300,320],[170,335],[70,300],[55,180],[95,95]]},
    {name:'حلبة الصحراء 🏜️', pts:[[190,45],[320,90],[300,200],[345,300],[220,340],[120,300],[45,330],[60,190],[110,120]]},
    {name:'حلبة الجبل ⛰️', pts:[[120,55],[260,45],[340,130],[250,190],[335,275],[240,345],[95,330],[45,235],[130,170],[60,110]]}];
  function sample(pts){ const out = [], n = pts.length;
    for (let i = 0; i < n; i++){ const p0 = pts[(i+n-1)%n], p1 = pts[i], p2 = pts[(i+1)%n], p3 = pts[(i+2)%n];
      for (let t = 0; t < 1; t += 1/16){ const t2 = t*t, t3 = t2*t;
        out.push([.5*((2*p1[0]) + (-p0[0]+p2[0])*t + (2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2 + (-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                  .5*((2*p1[1]) + (-p0[1]+p2[1])*t + (2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2 + (-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]); } }
    return out; }
  let unlocked = 1; try { unlocked = CL(+localStorage.zymoGpUnlock || 1, 1, 3); } catch(e){}
  let track = 0, line, car, ais, prog, lastIdx, lap, t0, finished, msg;
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0');
  const trackBtns = TRACKS.map((t,i) => BT(t.name, () => { if (i < unlocked) start(i); else SC('🔒 اخلص الحلبة اللي قبلها الأول عشان تفتح دي'); }, bar));
  function start(i){ track = i; line = sample(TRACKS[i].pts);
    const [sx,sy] = line[0], [nx,ny] = line[4];
    car = {x:sx, y:sy, a:Math.atan2(ny-sy, nx-sx), v:0};
    ais = [0,1,2].map(k => ({idx:6 + k*5, off:(k-1)*20, sp:.52 + k*.07 + track*.05, col:['#3b82f6','#22c55e','#a855f7'][k], prog:6 + k*5}));
    prog = 0; lastIdx = 0; lap = 1; t0 = Date.now(); finished = 0; msg = '';
    trackBtns.forEach((b,j) => b.style.opacity = j < unlocked ? 1 : .45);
    SC(TRACKS[i].name + ' — 3 لفات ضد 3 منافسين. دوس بنزين!'); }
  start(0);
  setInterval(() => { const N = line.length;
    if (!finished){
      const gas = kd.ArrowUp || kd.w, brake = kd.ArrowDown || kd.s;
      let near = 1e9, ni = lastIdx;
      for (let k = -14; k <= 22; k++){ const idx = (lastIdx + k + N) % N, d = Math.hypot(line[idx][0]-car.x, line[idx][1]-car.y); if (d < near){ near = d; ni = idx; } }
      let delta = ni - lastIdx; if (delta > N/2) delta -= N; if (delta < -N/2) delta += N;
      prog += delta; lastIdx = ni; lap = CL(1 + (prog / N | 0), 1, 3);
      const offroad = near > 36, vmax = offroad ? 2.1 : 4.6;
      if (gas) car.v = Math.min(vmax, car.v + .11); else car.v *= .985;
      if (brake) car.v = Math.max(-1.4, car.v - .16);
      if (offroad) car.v *= .96;
      const steer = (kd.ArrowLeft || kd.a ? -1 : 0) + (kd.ArrowRight || kd.d ? 1 : 0);
      car.a += steer * .045 * CL(Math.abs(car.v)/2.4, 0, 1) * Math.sign(car.v || 1);
      car.x = CL(car.x + Math.cos(car.a)*car.v, 14, 366); car.y = CL(car.y + Math.sin(car.a)*car.v, 14, 366);
      ais.forEach(ai => { ai.idx = (ai.idx + ai.sp) % N; ai.prog += ai.sp;
        const [ax,ay] = line[ai.idx|0];
        if (Math.hypot(ax + ai.off*.3 - car.x, ay - car.y) < 24) car.v *= .82; });
      if (prog >= N * 3){ finished = 1; const secs = ((Date.now()-t0)/1000).toFixed(1);
        const rank = 1 + ais.filter(ai => ai.prog > prog).length;
        if (track + 2 > unlocked){ unlocked = Math.min(3, track + 2); try { localStorage.zymoGpUnlock = unlocked; } catch(e){} }
        msg = '🏁 خلصت في المركز ' + rank + ' من 4 — الوقت ' + secs + ' ثانية' + (track < 2 ? ' — اتفتحت الحلبة الجاية 🔓' : ' — بطل الجائزة الكبرى 🏆');
        trackBtns.forEach((b,j) => b.style.opacity = j < unlocked ? 1 : .45); }
    }
    x.fillStyle = track === 1 ? '#d6a94f' : track === 2 ? '#365314' : '#14532d'; x.fillRect(0,0,380,380);
    const drawLine = (w,col,dash) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.setLineDash(dash || []);
      x.beginPath(); line.forEach(([lx,ly],i) => i ? x.lineTo(lx,ly) : x.moveTo(lx,ly)); x.closePath(); x.stroke(); x.setLineDash([]); };
    drawLine(76,'#e5e7eb'); drawLine(68,'#374151'); drawLine(3,'#fbbf24',[16,16]);
    const [fx,fy] = line[0]; x.save(); x.translate(fx,fy); x.rotate(Math.atan2(line[4][1]-fy, line[4][0]-fx));
    for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++){ x.fillStyle = (r+q)%2 ? '#111' : '#fff'; x.fillRect(q*8-8, r*17-34, 8, 17); } x.restore();
    const drawCar = (cx,cy,a,col) => { x.save(); x.translate(cx,cy); x.rotate(a);
      x.fillStyle = col; x.beginPath(); x.roundRect(-16,-9,32,18,6); x.fill();
      x.fillStyle = '#111827'; x.fillRect(-4,-7,12,14); x.fillStyle = '#fde68a'; x.fillRect(13,-7,4,4); x.fillRect(13,3,4,4); x.restore(); };
    ais.forEach(ai => { const i0 = ai.idx|0, [ax,ay] = line[i0], [bx,by] = line[(i0+3)%N], a = Math.atan2(by-ay,bx-ax);
      drawCar(ax - Math.sin(a)*ai.off, ay + Math.cos(a)*ai.off, a, ai.col); });
    drawCar(car.x, car.y, car.a, '#ef4444');
    const rank = 1 + ais.filter(ai => ai.prog > prog).length;
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif';
    x.fillText(TRACKS[track].name + '  لفة ' + lap + '/3  مركزك ' + rank + '/4  ' + ((Date.now()-t0)/1000|0) + 'ث', 10, 18);
    if (msg) SC(msg);
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆ بنزين','ArrowUp'],['⬇ فرامل','ArrowDown'],['▶','ArrowRight']]);
  info('الأسهم/WASD أو اللمس. الخروج عن الأسفلت بيبطّأك. اخلص حلبة عشان تفتح اللي بعدها (3 حلبات).');
  again();
},

/* ================= 4) Space shooter: waves + boss ================= */
'galaxy-defender'(){
  const [c,x] = CV(340,440), kd = keyset();
  let px = 170, hp = 5, wave = 0, score = 0, weapon = 1, bul = [], foes = [], ebul = [], drops = [], stars = [], queue = 0, spawnT = 0, boss = null, between = 0, over = 0, tick = 0, inv = 0;
  for (let i = 0; i < 70; i++) stars.push([RND(340), RND(440), 1 + Math.random()*2]);
  function nextWave(){ wave++; between = 0;
    if (wave % 5 === 0){ boss = {x:170, y:76, hp:260 + wave*60, max:260 + wave*60, t:0}; queue = 6; SC('⚠️ الزعيم وصل! دمّره يا بطل'); }
    else { queue = 8 + wave * 4; SC('الموجة ' + wave + ' — ' + queue + ' مركبة جاية'); } }
  nextWave();
  c.ontouchmove = e => { e.preventDefault(); px = ptr(c,e,340,440)[0]; };
  c.onmousemove = e => { if (e.buttons) px = ptr(c,e,340,440)[0]; };
  function hurt(){ if (inv > 0 || over) return; hp--; inv = 70; weapon = Math.max(1, weapon - 1);
    if (hp <= 0){ over = 1; SC('💥 اتدمرت مركبتك في الموجة ' + wave + '! نقاطك: ' + score); } }
  setInterval(() => { if (over) return; tick++;
    if (kd.ArrowLeft || kd.a) px -= 5; if (kd.ArrowRight || kd.d) px += 5; px = CL(px, 20, 320);
    if (inv > 0) inv--;
    if (tick % 11 === 0){ bul.push({x:px, y:392, vx:0});
      if (weapon >= 2){ bul.push({x:px-13, y:398, vx:-.7}); bul.push({x:px+13, y:398, vx:.7}); }
      if (weapon >= 3){ bul.push({x:px-22, y:404, vx:-1.6}); bul.push({x:px+22, y:404, vx:1.6}); } }
    if (queue > 0 && --spawnT <= 0){ spawnT = Math.max(22, 52 - wave*3); queue--;
      const type = pick(['sine','sine','shooter','diver']);
      foes.push({x:30+RND(280), y:-24, hp:type==='shooter'?3:2, type, t:RND(90), base:0}); foes[foes.length-1].base = foes[foes.length-1].x; }
    bul.forEach(b => { b.y -= 8.5; b.x += b.vx; }); bul = bul.filter(b => b.y > -10);
    foes.forEach(f => { f.t++;
      if (f.type === 'sine'){ f.y += 1.9; f.x = f.base + Math.sin(f.t/22)*42; }
      else if (f.type === 'diver'){ f.y += 3.1; f.x += CL(px - f.x, -1.4, 1.4); }
      else { f.y += 1.3; if (f.t % 95 === 0 && f.y > 0) ebul.push({x:f.x, y:f.y+14, vx:CL((px-f.x)/90,-2,2), vy:3.4}); }
      if (f.y > 452){ f.hp = 0; f.escaped = 1; hurt(); } });
    if (boss){ boss.t++; boss.x = 170 + Math.sin(boss.t/46)*104;
      if (boss.t % 52 === 0) for (let k = -2; k <= 2; k++) ebul.push({x:boss.x, y:boss.y+30, vx:k*1.15, vy:3.1});
      if (boss.t % 130 === 0) queue += 2; }
    bul = bul.filter(b => { let hit = false;
      foes.forEach(f => { if (!hit && f.hp > 0 && Math.hypot(b.x-f.x, b.y-f.y) < 24){ f.hp--; hit = true;
        if (f.hp <= 0 && !f.escaped){ score += 20; if (Math.random() < .16) drops.push({x:f.x, y:f.y, kind:pick(['weapon','weapon','heart'])}); } } });
      if (!hit && boss && Math.abs(b.x-boss.x) < 52 && Math.abs(b.y-boss.y) < 34){ boss.hp -= 2; hit = true;
        if (boss.hp <= 0){ score += 500; drops.push({x:boss.x, y:boss.y, kind:'heart'}); boss = null;
          SC('🏆 دمّرت الزعيم! +500 — الموجات هتكمل أصعب'); } }
      return !hit; });
    foes = foes.filter(f => f.hp > 0);
    ebul.forEach(b => { b.x += b.vx; b.y += b.vy; if (Math.hypot(b.x-px, b.y-408) < 20){ b.y = 999; hurt(); } });
    ebul = ebul.filter(b => b.y < 460);
    foes.forEach(f => { if (Math.hypot(f.x-px, f.y-408) < 32){ f.hp = 0; hurt(); } });
    drops.forEach(d => { d.y += 2.2; if (Math.hypot(d.x-px, d.y-408) < 30){ d.y = 999;
      if (d.kind === 'weapon'){ weapon = Math.min(3, weapon+1); SC('🔫 سلاحك اتطوّر لمستوى ' + weapon); }
      else { hp = Math.min(6, hp+1); SC('❤️ قلب إضافي!'); } } });
    drops = drops.filter(d => d.y < 460);
    if (!queue && !foes.length && !boss && !between){ between = 1; score += 50 * wave;
      setTimeout(() => { if (!over) nextWave(); }, 1600); SC('🎉 خلصت الموجة ' + wave + '! مكافأة ' + 50*wave); }
    x.fillStyle = '#020617'; x.fillRect(0,0,340,440);
    x.fillStyle = '#fff'; stars.forEach(s => { s[1] += s[2]; if (s[1] > 440){ s[1] = 0; s[0] = RND(340); } x.fillRect(s[0], s[1], 2, 2); });
    x.font = '32px serif'; foes.forEach(f => x.fillText(f.type==='diver' ? '🛸' : f.type==='shooter' ? '👽' : '🛰️', f.x-16, f.y+12));
    if (boss){ x.font = '84px serif'; x.fillText('🛸', boss.x-42, boss.y+30);
      x.fillStyle = '#111'; x.fillRect(60, 14, 220, 12); x.fillStyle = '#ef4444'; x.fillRect(60, 14, 220 * CL(boss.hp/boss.max,0,1), 12);
      x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.fillText('الزعيم', 152, 24); }
    x.fillStyle = '#fbbf24'; bul.forEach(b => x.fillRect(b.x-2, b.y, 4, 13));
    x.fillStyle = '#f472b6'; ebul.forEach(b => { x.beginPath(); x.arc(b.x,b.y,5,0,7); x.fill(); });
    x.font = '24px serif'; drops.forEach(d => x.fillText(d.kind==='weapon' ? '🔫' : '❤️', d.x-12, d.y));
    if (!(inv > 0 && (tick/6|0) % 2)){ x.font = '42px serif'; x.fillText('🚀', px-21, 428); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,414,340,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('الموجة ' + wave + '   النقاط ' + score + '   ' + '❤️'.repeat(Math.max(0,hp)) + '   سلاح ' + weapon + '/3', 8, 432);
  }, 16);
  info('حرّك بالأسهم أو اسحب بإصبعك — الإطلاق تلقائي. اجمع 🔫 لتطوير السلاح، واحذر الزعيم كل 5 موجات!');
  again();
},

/* ================= 5) Endless runner ================= */
'endless-runner-pro'(){
  const [c,x] = CV(380,300), kd = keyset();
  let py = 228, vy = 0, duck = 0, obs = [], coins = [], dist = 0, speed = 4.2, hp = 3, inv = 0, score = 0, over = 0, tick = 0, level = 1;
  function jump(){ if (py >= 227 && !over){ vy = -12.6; } }
  c.onclick = jump; c.ontouchstart = e => { e.preventDefault(); jump(); };
  setInterval(() => { if (over) return; tick++;
    if ((kd.ArrowUp || kd[' '] || kd.w) && py >= 227) vy = -12.6;
    duck = (kd.ArrowDown || kd.s) && py >= 227 ? 1 : 0;
    vy += duck ? 1.4 : .62; py += vy; if (py > 228){ py = 228; vy = 0; }
    dist += speed; speed = 4.2 + dist / 9000; level = 1 + (dist / 4000 | 0);
    if (tick % Math.max(34, 62 - level*3) === 0){ const kind = pick(['cactus','rock','bird','cactus','spikes']);
      obs.push({x:400, kind, w:kind==='spikes'?46:30}); }
    if (tick % 95 === 0) for (let i = 0; i < 4; i++) coins.push({x:400 + i*30, y:196 - Math.sin(i/3*Math.PI)*52, got:0});
    const ph = duck ? 26 : 44, pTop = py + 44 - ph;
    obs.forEach(o => { o.x -= speed;
      const oTop = o.kind === 'bird' ? 196 : o.kind === 'spikes' ? 256 : 232, oBot = o.kind === 'bird' ? 224 : 272;
      if (inv <= 0 && o.x < 92 && o.x + o.w > 58 && pTop < oBot && py + 44 > oTop){ hp--; inv = 95;
        if (hp <= 0){ over = 1; SC('انتهى الجري! المسافة ' + (dist/10|0) + 'م — النقاط ' + score); } } });
    obs = obs.filter(o => o.x > -60);
    coins.forEach(cn => { cn.x -= speed; if (!cn.got && Math.abs(cn.x - 75) < 30 && Math.abs(cn.y - (py+22)) < 38){ cn.got = 1; score += 10; } });
    coins = coins.filter(cn => cn.x > -30 && !cn.got);
    if (inv > 0) inv--;
    const sky = x.createLinearGradient(0,0,0,300); sky.addColorStop(0,'#f59e0b'); sky.addColorStop(.7,'#fde68a'); sky.addColorStop(1,'#fef3c7');
    x.fillStyle = sky; x.fillRect(0,0,380,300);
    x.fillStyle = '#fff7ed'; x.beginPath(); x.arc(322,52,26,0,7); x.fill();
    x.fillStyle = '#d97706'; for (let i = 0; i < 5; i++){ const mx = ((i*150 - dist*.25) % 620 + 620) % 620 - 110;
      x.beginPath(); x.moveTo(mx,272); x.lineTo(mx+60,190); x.lineTo(mx+120,272); x.fill(); }
    x.fillStyle = '#b45309'; x.fillRect(0,272,380,28);
    x.fillStyle = '#92400e'; for (let i = 0; i < 12; i++) x.fillRect(((i*44 - dist) % 440 + 440) % 440, 282, 22, 5);
    x.font = '22px serif'; coins.forEach(cn => x.fillText('🪙', cn.x-11, cn.y+8));
    obs.forEach(o => { x.font = '38px serif';
      x.fillText(o.kind==='cactus' ? '🌵' : o.kind==='rock' ? '🪨' : o.kind==='bird' ? '🦅' : '🔺🔺', o.x, o.kind==='bird' ? 224 + Math.sin(tick/6)*5 : 274); });
    if (!(inv > 0 && (tick/6|0) % 2)){ x.font = duck ? '34px serif' : '46px serif';
      x.fillText(duck ? '🦎' : '🏃', 52, py + 44); }
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif';
    x.fillText('المسافة ' + (dist/10|0) + 'م   المستوى ' + level + '   🪙 ' + score/10 + '   ' + hearts(hp), 10, 18);
    if (!over) SC('اقفز فوق الصبار والصخور، وانحنِ تحت الطيور 🦅');
  }, 16);
  pad(kd, [['⬆ اقفز','ArrowUp'],['⬇ انحنِ','ArrowDown']]);
  info('مسافة/سهم فوق أو لمس للقفز، سهم تحت للانحناء. السرعة بتزيد كل مستوى!');
  again();
},

/* ================= 6) Dungeon crawler: rooms/floors ================= */
'dungeon-crawler'(){
  const [c,x] = CV(360,360), kd = keyset();
  let floor = 1, hp = 6, coins = 0, walls, foes, key, door, loot, p, hasKey, cool = 0, inv = 0, over = 0, swing = 0;
  function build(F){
    do { walls = new Set();
      for (let i = 0; i < 10; i++){ walls.add(i); walls.add(90+i); walls.add(i*10); walls.add(i*10+9); }
      for (let i = 0; i < 13 + F; i++) walls.add((1+RND(8))*10 + 1 + RND(8));
      walls.delete(11); walls.delete(88); walls.delete(81);
      const seen = new Set([11]), q = [11];
      while (q.length){ const cur = q.pop(), r = cur/10|0, col = cur%10;
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc]) => { const n = (r+dr)*10 + col+dc;
          if (r+dr >= 0 && r+dr < 10 && col+dc >= 0 && col+dc < 10 && !walls.has(n) && !seen.has(n)){ seen.add(n); q.push(n); } }); }
      var ok = seen.has(88) && seen.has(81);
    } while (!ok);
    const free = []; for (let i = 0; i < 100; i++) if (!walls.has(i) && i !== 11 && i !== 88) free.push(i);
    SH(free);
    key = free.pop(); door = 88; hasKey = 0;
    foes = []; const nF = 3 + F;
    for (let i = 0; i < nF; i++){ const cell = free.pop(); foes.push({x:(cell%10)*36+18, y:(cell/10|0)*36+18, hp:2 + (F>2?1:0), sp:.75 + F*.12, e:pick(['👾','🦇','🕷️','💀'])}); }
    loot = free.slice(0, 5).map(cell => ({x:(cell%10)*36+18, y:(cell/10|0)*36+18, kind:pick(['coin','coin','heart','potion']), got:0}));
    p = {x:54, y:54, face:1};
  }
  build(1);
  const solid = (px,py) => { const cx = px/36|0, cy = py/36|0; return cx < 0 || cy < 0 || cx > 9 || cy > 9 || walls.has(cy*10+cx); };
  function attack(){ if (cool > 0 || over) return; cool = 20; swing = 8;
    foes.forEach(f => { if (Math.hypot(f.x-p.x, f.y-p.y) < 52){ f.hp--; f.x += CL(f.x-p.x,-14,14); f.y += CL(f.y-p.y,-14,14);
      if (f.hp <= 0){ coins += 5; if (Math.random() < .3) loot.push({x:f.x, y:f.y, kind:'heart', got:0}); } } });
    foes = foes.filter(f => f.hp > 0); }
  c.onclick = attack;
  setInterval(() => { if (over) return;
    let dx = (kd.ArrowRight||kd.d?1:0) - (kd.ArrowLeft||kd.a?1:0), dy = (kd.ArrowDown||kd.s?1:0) - (kd.ArrowUp||kd.w?1:0);
    if (dx) p.face = dx;
    const sp = 2.7, nx = p.x + dx*sp, ny = p.y + dy*sp;
    if (!solid(nx-11,p.y-11) && !solid(nx+11,p.y-11) && !solid(nx-11,p.y+11) && !solid(nx+11,p.y+11)) p.x = nx;
    if (!solid(p.x-11,ny-11) && !solid(p.x+11,ny-11) && !solid(p.x-11,ny+11) && !solid(p.x+11,ny+11)) p.y = ny;
    if (kd[' ']) attack();
    if (cool > 0) cool--; if (swing > 0) swing--; if (inv > 0) inv--;
    foes.forEach(f => { const d = Math.hypot(p.x-f.x, p.y-f.y);
      if (d < 190 && d > 26){ const fx = f.x + (p.x-f.x)/d*f.sp, fy = f.y + (p.y-f.y)/d*f.sp;
        if (!solid(fx,f.y)) f.x = fx; if (!solid(f.x,fy)) f.y = fy; }
      if (d < 30 && inv <= 0){ hp--; inv = 75;
        if (hp <= 0){ over = 1; SC('💀 وقعت في الطابق ' + floor + '! جمعت ' + coins + ' عملة'); } } });
    loot.forEach(l => { if (!l.got && Math.hypot(l.x-p.x, l.y-p.y) < 26){ l.got = 1;
      if (l.kind === 'coin') coins += 10; else if (l.kind === 'heart') hp = Math.min(8, hp+1); else coins += 25; } });
    const kx = (key%10)*36+18, ky = (key/10|0)*36+18;
    if (!hasKey && Math.hypot(kx-p.x, ky-p.y) < 28){ hasKey = 1; SC('🔑 لقيت المفتاح! روح للباب 🚪'); }
    if (hasKey && Math.hypot(306-p.x, 306-p.y) < 34){
      if (floor >= 5){ over = 1; SC('🏆 هربت من الزنزانة! جمعت ' + coins + ' عملة'); }
      else { floor++; build(floor); SC('⬇ نزلت للطابق ' + floor + ' من 5 — وحوش أكتر!'); } return; }
    for (let r = 0; r < 10; r++) for (let q = 0; q < 10; q++){
      x.fillStyle = walls.has(r*10+q) ? '#3f3f46' : (r+q)%2 ? '#27272a' : '#1f1f23'; x.fillRect(q*36, r*36, 36, 36);
      if (walls.has(r*10+q)){ x.strokeStyle = '#52525b'; x.strokeRect(q*36+2, r*36+2, 32, 32); } }
    x.font = '30px serif'; x.fillText(hasKey ? '🚪' : '🔒', 288, 318);
    if (!hasKey) x.fillText('🔑', kx-15, ky+11);
    loot.forEach(l => { if (!l.got) x.fillText(l.kind==='coin' ? '🪙' : l.kind==='heart' ? '❤️' : '🧪', l.x-13, l.y+10); });
    foes.forEach(f => { x.fillText(f.e, f.x-15, f.y+11);
      x.fillStyle = '#111'; x.fillRect(f.x-14, f.y-24, 28, 4); x.fillStyle = '#ef4444'; x.fillRect(f.x-14, f.y-24, 28 * f.hp/3, 4); });
    if (!(inv > 0 && (Date.now()/120|0) % 2)){ x.font = '32px serif'; x.fillText('🧙', p.x-16, p.y+12); }
    if (swing > 0){ x.strokeStyle = '#fde68a'; x.lineWidth = 4; x.beginPath();
      x.arc(p.x, p.y, 40, p.face > 0 ? -.9 : Math.PI-.9, p.face > 0 ? .9 : Math.PI+.9); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0,0,360,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('الطابق ' + floor + '/5   ' + '❤️'.repeat(Math.max(0,hp)) + '   🪙 ' + coins + '   ' + (hasKey ? '🔑 معاك المفتاح' : 'دوّر على المفتاح'), 8, 18);
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆','ArrowUp'],['⬇','ArrowDown'],['▶','ArrowRight'],['⚔️ اضرب',' ']]);
  info('اتحرك بالأسهم/WASD، اضرب بالمسافة أو اضغط الشاشة. هات المفتاح واهرب من الباب — 5 طوابق!');
  again();
},

/* ================= 7) Brick breaker: levels + powerups ================= */
'brick-breaker-levels'(){
  const [c,x] = CV(380,440), kd = keyset();
  let level = 1, score = 0, lives = 3, px = 150, pw = 84, balls, bricks, drops = [], launched = 0, over = 0;
  function build(L){ bricks = []; balls = [{x:190, y:392, vx:2.6, vy:-3.6}]; launched = 0; drops = []; pw = 84;
    for (let r = 0; r < 7; r++) for (let q = 0; q < 9; q++){
      let on = 0, hp = 1;
      if (L === 1){ on = r < 4; }
      else if (L === 2){ on = q >= r && q < 9 - r && r < 5; hp = r === 0 ? 2 : 1; }
      else if (L === 3){ on = (r+q) % 2 === 0 || r === 3; hp = r === 3 ? 2 : 1; }
      else if (L === 4){ on = Math.abs(q-4) + Math.abs(r-3) <= 4; hp = Math.abs(q-4) + Math.abs(r-3) <= 1 ? 3 : 1; }
      else { on = r < 6 && !(q === 4 && r > 1); hp = r < 2 ? 3 : r < 4 ? 2 : 1; }
      if (on) bricks.push({x:14+q*40, y:44+r*24, w:36, h:19, hp, on:1});
    } }
  build(1);
  const move = e => { px = CL(ptr(c,e,380,440)[0] - pw/2, 0, 380-pw); };
  c.onmousemove = move; c.ontouchmove = e => { e.preventDefault(); move(e); };
  c.onclick = () => launched = 1; c.ontouchstart = () => launched = 1;
  setInterval(() => { if (over) return;
    if (kd.ArrowLeft) px = Math.max(0, px-6); if (kd.ArrowRight) px = Math.min(380-pw, px+6);
    if (!launched){ balls[0].x = px + pw/2; balls[0].y = 392; }
    else balls.forEach(b => { b.x += b.vx; b.y += b.vy;
      if (b.x < 9 || b.x > 371) b.vx *= -1; if (b.y < 9) b.vy = Math.abs(b.vy);
      if (b.vy > 0 && b.y > 398 && b.y < 420 && b.x > px-6 && b.x < px+pw+6){
        const off = (b.x - (px+pw/2)) / (pw/2), sp = Math.min(6.4, Math.hypot(b.vx,b.vy) * 1.015 + .02);
        b.vx = off * sp * .82; b.vy = -Math.sqrt(Math.max(4, sp*sp - b.vx*b.vx)); }
      bricks.forEach(br => { if (br.on && b.x > br.x-6 && b.x < br.x+br.w+6 && b.y > br.y-6 && b.y < br.y+br.h+6){
        br.hp--; b.vy *= -1; b.y += b.vy * 2;
        if (br.hp <= 0){ br.on = 0; score += 10 * level;
          if (Math.random() < .14) drops.push({x:br.x+18, y:br.y, kind:pick(['wide','multi','life','slow'])}); }
        else score += 4; } });
    });
    balls = balls.filter(b => b.y < 452);
    if (launched && !balls.length){ lives--;
      if (lives <= 0){ over = 1; SC('انتهت! وصلت للمستوى ' + level + ' — النقاط ' + score); }
      else { balls = [{x:px+pw/2, y:392, vx:2.6, vy:-3.6}]; launched = 0; SC('وقعت الكرة! فاضل ' + lives + ' قلوب — اضغط للإطلاق'); } }
    drops.forEach(d => { d.y += 2.6;
      if (d.y > 400 && d.y < 424 && d.x > px && d.x < px+pw){ d.y = 999;
        if (d.kind === 'wide'){ pw = Math.min(140, pw+30); SC('↔ مضرب أعرض!'); }
        else if (d.kind === 'life'){ lives = Math.min(5, lives+1); SC('❤️ حياة إضافية!'); }
        else if (d.kind === 'slow'){ balls.forEach(b => { b.vx *= .72; b.vy *= .72; }); SC('🐢 الكرة بطّأت'); }
        else { const b0 = balls[0]; if (b0) balls.push({x:b0.x, y:b0.y, vx:-b0.vx, vy:b0.vy}); SC('⚪ كرة إضافية!'); } } });
    drops = drops.filter(d => d.y < 460);
    if (bricks.every(b => !b.on)){ if (level >= 5){ over = 1; SC('🏆 كسّرت كل المستويات! النقاط ' + score); }
      else { level++; build(level); SC('🎉 المستوى ' + level + ' من 5 — طوب أقوى!'); } return; }
    x.fillStyle = '#0f172a'; x.fillRect(0,0,380,440);
    const cols = ['','#22c55e','#f59e0b','#ef4444'];
    bricks.forEach(br => { if (!br.on) return; x.fillStyle = cols[br.hp]; x.beginPath(); x.roundRect(br.x, br.y, br.w, br.h, 4); x.fill();
      x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(br.x+3, br.y+3, br.w-6, 5); });
    x.fillStyle = '#38bdf8'; x.beginPath(); x.roundRect(px, 406, pw, 13, 6); x.fill();
    x.fillStyle = '#fff'; balls.forEach(b => { x.beginPath(); x.arc(b.x,b.y,8,0,7); x.fill(); });
    x.font = '20px serif'; drops.forEach(d => x.fillText(d.kind==='wide'?'↔️':d.kind==='multi'?'⚪':d.kind==='life'?'❤️':'🐢', d.x-10, d.y));
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 15px sans-serif';
    x.fillText('المستوى ' + level + '/5   النقاط ' + score + '   ' + hearts(lives) + (launched ? '' : '   اضغط للإطلاق'), 10, 18);
  }, 16);
  info('حرّك المضرب بالماوس/اللمس/الأسهم. الطوب الأحمر يحتاج 3 ضربات. اجمع الهدايا النازلة!');
  again();
},

/* ================= 8) Snake: levels with walls ================= */
'snake-levels'(){
  const [c,x] = CV(360,360), kd = keyset();
  let level = 1, lives = 3, score = 0, s, d, nd, food, gold, eaten, walls, over = 0, acc = 0, goldT = 0;
  function build(L){ s = [[8,9],[7,9],[6,9]]; d = [1,0]; nd = d; eaten = 0; gold = null; walls = new Set();
    if (L >= 2) for (let i = 4; i <= 13; i++){ if (i !== 9){ walls.add(i*18+4); walls.add(i*18+13); } }
    if (L >= 3) for (let i = 5; i <= 12; i++){ if (i !== 8 && i !== 9) walls.add(4*18+i); }
    if (L >= 4) for (let i = 5; i <= 12; i++){ if (i !== 9) walls.add(13*18+i); }
    if (L >= 5){ [[2,2],[15,2],[2,15],[15,15],[9,9]].forEach(([a,b]) => walls.add(b*18+a)); }
    place(); }
  function place(){ do { food = [RND(18), RND(18)]; }
    while (walls.has(food[1]*18+food[0]) || s.some(p => p[0]===food[0] && p[1]===food[1])); }
  build(1);
  const setDir = v => { if (!(v[0] === -d[0] && v[1] === -d[1])) nd = v; };
  addEventListener('keydown', e => { const k = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[e.key]; if (k) setDir(k); });
  let ts = null;
  c.ontouchstart = e => ts = e.touches[0];
  c.ontouchend = e => { if (!ts) return; const dx = e.changedTouches[0].clientX - ts.clientX, dy = e.changedTouches[0].clientY - ts.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 18) setDir(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx),0] : [0,Math.sign(dy)]); };
  setInterval(() => { if (over) return;
    acc += 16; const step = Math.max(74, 148 - level*14);
    if (acc < step) { draw(); return; } acc = 0;
    d = nd; const h = [s[0][0]+d[0], s[0][1]+d[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] > 17 || h[1] > 17 || walls.has(h[1]*18+h[0]) || s.some(p => p[0]===h[0] && p[1]===h[1])){
      lives--; if (lives <= 0){ over = 1; SC('انتهت! وصلت للمستوى ' + level + ' — النقاط ' + score); }
      else { const keep = eaten; build(level); eaten = keep; SC('خبطت! فاضل ' + hearts(lives)); } draw(); return; }
    s.unshift(h);
    if (h[0] === food[0] && h[1] === food[1]){ eaten++; score += 10; place();
      if (eaten % 4 === 0 && !gold){ gold = [RND(18), RND(18)]; goldT = 40; }
      const need = 5 + level*2;
      if (eaten >= need){ if (level >= 5){ over = 1; SC('🏆 ثعبان أسطوري! خلصت الـ5 مستويات — النقاط ' + score); }
        else { level++; build(level); SC('🎉 المستوى ' + level + ' — حوائط أكتر وسرعة أعلى!'); } } }
    else if (gold && h[0] === gold[0] && h[1] === gold[1]){ score += 50; gold = null; SC('⭐ تفاحة دهبية +50!'); }
    else s.pop();
    if (gold && --goldT <= 0) gold = null;
    draw();
    function draw(){
      x.fillStyle = '#052e16'; x.fillRect(0,0,360,360);
      x.fillStyle = 'rgba(255,255,255,.04)';
      for (let r = 0; r < 18; r++) for (let q = 0; q < 18; q++) if ((r+q)%2) x.fillRect(q*20, r*20, 20, 20);
      x.fillStyle = '#78716c'; walls.forEach(w => x.fillRect((w%18)*20+1, (w/18|0)*20+1, 18, 18));
      x.font = '19px serif'; x.fillText('🍎', food[0]*20, food[1]*20+17);
      if (gold) x.fillText('⭐', gold[0]*20, gold[1]*20+17);
      s.forEach((p,i) => { x.fillStyle = i === 0 ? '#4ade80' : 'hsl(' + (130 - i*2) + ',75%,' + (46 - Math.min(18,i)) + '%)';
        x.beginPath(); x.roundRect(p[0]*20+1, p[1]*20+1, 18, 18, 6); x.fill(); });
      x.fillStyle = '#052e16'; const hx = s[0][0]*20, hy = s[0][1]*20;
      x.beginPath(); x.arc(hx+7+d[0]*3, hy+7+d[1]*3, 2.4, 0, 7); x.arc(hx+13+d[0]*3, hy+7+d[1]*3, 2.4, 0, 7); x.fill();
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,360,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
      x.fillText('المستوى ' + level + '/5   🍎 ' + eaten + '/' + (5+level*2) + '   النقاط ' + score + '   ' + hearts(lives), 8, 18);
    }
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆','ArrowUp'],['⬇','ArrowDown'],['▶','ArrowRight']]);
  // pad buttons feed kd; translate to direction each frame
  setInterval(() => { if (kd.ArrowLeft) setDir([-1,0]); if (kd.ArrowRight) setDir([1,0]); if (kd.ArrowUp) setDir([0,-1]); if (kd.ArrowDown) setDir([0,1]); }, 60);
  info('الأسهم/WASD أو اسحب بإصبعك. كل مستوى حوائط وسرعة أكتر — كل ' + 'التفاح المطلوب واصعد!');
  again();
},

/* ================= 9) Maze: generated levels ================= */
'maze-escape-levels'(){
  const [c,x] = CV(360,360), kd = keyset();
  let level = 1, lives = 3, score = 0, N, cell, wallsR, wallsD, p, ghost, stars, timeLeft, moves, over = 0, timer;
  function build(L){ N = 7 + L*2; cell = 360 / N;
    wallsR = Array(N*N).fill(1); wallsD = Array(N*N).fill(1);
    const seen = new Set([0]), stack = [0];
    while (stack.length){ const cur = stack[stack.length-1], r = cur/N|0, q = cur%N;
      const opts = [[r-1,q,'U'],[r+1,q,'D'],[r,q-1,'L'],[r,q+1,'R']]
        .filter(([rr,qq]) => rr >= 0 && rr < N && qq >= 0 && qq < N && !seen.has(rr*N+qq));
      if (!opts.length){ stack.pop(); continue; }
      const [rr,qq,dir] = pick(opts);
      if (dir === 'R') wallsR[cur] = 0; if (dir === 'L') wallsR[rr*N+qq] = 0;
      if (dir === 'D') wallsD[cur] = 0; if (dir === 'U') wallsD[rr*N+qq] = 0;
      seen.add(rr*N+qq); stack.push(rr*N+qq); }
    p = {r:0, q:0}; ghost = {r:0, q:N-1}; moves = 0; timeLeft = 55 + L*15;
    stars = new Set(); while (stars.size < 2 + L){ const sIdx = RND(N*N); if (sIdx !== 0 && sIdx !== N*N-1) stars.add(sIdx); }
    draw(); }
  function canMove(r,q,dr,dq){ const nr = r+dr, nq = q+dq;
    if (nr < 0 || nr >= N || nq < 0 || nq >= N) return false;
    if (dq === 1) return !wallsR[r*N+q]; if (dq === -1) return !wallsR[r*N+nq];
    if (dr === 1) return !wallsD[r*N+q]; return !wallsD[nr*N+q]; }
  function ghostStep(){ // BFS next step toward player
    const prev = new Map([[ghost.r*N+ghost.q, -1]]), q = [ghost.r*N+ghost.q];
    while (q.length){ const cur = q.shift(), r = cur/N|0, col = cur%N;
      if (cur === p.r*N+p.q) break;
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dq]) => { if (canMove(r,col,dr,dq)){ const n = (r+dr)*N + col+dq;
        if (!prev.has(n)){ prev.set(n, cur); q.push(n); } } }); }
    let cur = p.r*N+p.q; if (!prev.has(cur)) return;
    while (prev.get(cur) !== -1 && prev.get(cur) !== ghost.r*N+ghost.q) cur = prev.get(cur);
    if (prev.get(cur) === ghost.r*N+ghost.q){ ghost = {r:cur/N|0, q:cur%N}; } }
  function move(dr,dq){ if (over || !canMove(p.r,p.q,dr,dq)) return;
    p.r += dr; p.q += dq; moves++;
    const id = p.r*N+p.q;
    if (stars.has(id)){ stars.delete(id); score += 30; }
    if (id === N*N-1){ score += timeLeft * 2 + stars.size * 0;
      if (level >= 5){ over = 1; clearInterval(timer); SC('🏆 هربت من كل المتاهات! النقاط ' + score); }
      else { level++; build(level); SC('🎉 المستوى ' + level + ' — متاهة أكبر!'); } draw(); return; }
    if (level >= 2 && moves % 2 === 0) ghostStep();
    if (ghost.r === p.r && ghost.q === p.q){ lives--;
      if (lives <= 0){ over = 1; clearInterval(timer); SC('👻 مسكك الشبح! النقاط ' + score); }
      else { p = {r:0,q:0}; ghost = {r:0,q:N-1}; SC('مسكك الشبح! رجعت للبداية — ' + hearts(lives)); } }
    draw(); }
  function draw(){ x.fillStyle = '#0b1026'; x.fillRect(0,0,360,360);
    x.fillStyle = '#1e293b'; x.fillRect(0,0,360,360);
    x.strokeStyle = '#818cf8'; x.lineWidth = Math.max(3, cell/8); x.lineCap = 'round';
    x.strokeRect(2,2,356,356);
    for (let r = 0; r < N; r++) for (let q = 0; q < N; q++){
      if (wallsR[r*N+q] && q < N-1){ x.beginPath(); x.moveTo((q+1)*cell, r*cell); x.lineTo((q+1)*cell, (r+1)*cell); x.stroke(); }
      if (wallsD[r*N+q] && r < N-1){ x.beginPath(); x.moveTo(q*cell, (r+1)*cell); x.lineTo((q+1)*cell, (r+1)*cell); x.stroke(); } }
    x.font = (cell*.72|0) + 'px serif';
    stars.forEach(sIdx => x.fillText('⭐', (sIdx%N)*cell + cell*.12, (sIdx/N|0)*cell + cell*.82));
    x.fillText('🏁', (N-1)*cell + cell*.08, (N-1)*cell + cell*.85);
    if (level >= 2) x.fillText('👻', ghost.q*cell + cell*.1, ghost.r*cell + cell*.85);
    x.fillText('🐰', p.q*cell + cell*.08, p.r*cell + cell*.87);
    SC('المستوى ' + level + '/5   ⏰ ' + timeLeft + 'ث   ⭐ فاضل ' + stars.size + '   النقاط ' + score + '   ' + hearts(lives)); }
  build(1);
  timer = setInterval(() => { if (over) return; timeLeft--;
    if (timeLeft <= 0){ lives--;
      if (lives <= 0){ over = 1; clearInterval(timer); SC('⏰ خلص الوقت! النقاط ' + score); }
      else { build(level); SC('خلص الوقت! حاول تاني — ' + hearts(lives)); } }
    else draw(); }, 1000);
  addEventListener('keydown', e => { const k = {ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1],w:[-1,0],s:[1,0],a:[0,-1],d:[0,1]}[e.key]; if (k) move(k[0],k[1]); });
  let ts = null; c.ontouchstart = e => ts = e.touches[0];
  c.ontouchend = e => { if (!ts) return; const dx = e.changedTouches[0].clientX - ts.clientX, dy = e.changedTouches[0].clientY - ts.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 16) Math.abs(dx) > Math.abs(dy) ? move(0, Math.sign(dx)) : move(Math.sign(dy), 0); };
  const padD = dv('display:flex;gap:6px;justify-content:center;margin-top:6px');
  [['◀',0,-1],['⬆',-1,0],['⬇',1,0],['▶',0,1]].forEach(([t,dr,dq]) => { const b = BT(t, () => move(dr,dq), padD); b.style.cssText += ';min-width:56px;min-height:48px;font-size:20px'; });
  info('وصل الأرنب 🐰 للعلم 🏁 قبل الوقت، اجمع النجوم، واهرب من الشبح من المستوى 2!');
  again();
},

/* ================= 10) Bubble shooter: levels ================= */
'bubble-shooter-levels'(){
  const [c,x] = CV(340,440);
  const COLS = ['#ef4444','#3b82f6','#22c55e','#f59e0b','#a855f7','#ec4899'];
  let level = 1, score = 0, lives = 3, gridB, shot, nextC, aim = -Math.PI/2, shotsFired = 0, ceiling = 0, over = 0;
  const pos = (r,q) => [28 + q*36 + (r%2)*18, 34 + r*32 + ceiling];
  const nColors = () => Math.min(6, 3 + level);
  function build(L){ gridB = new Map(); ceiling = 0; shotsFired = 0;
    const rows = 3 + L;
    for (let r = 0; r < rows; r++) for (let q = 0; q < 8; q++)
      if (Math.random() < .92) gridB.set(r*10+q, RND(nColors()));
    newShot(); }
  function newShot(){ shot = {x:170, y:404, vx:0, vy:0, c:RND(nColors()), live:0}; nextC = RND(nColors()); }
  function neighbors(r,q){ const offs = r%2 ? [[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]] : [[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]];
    return offs.map(([dr,dq]) => [r+dr, q+dq]).filter(([rr,qq]) => rr >= 0 && qq >= 0 && qq < 8); }
  function settle(){ let best = null, bd = 1e9;
    for (let r = 0; r < 13; r++) for (let q = 0; q < 8; q++){ if (gridB.has(r*10+q)) continue;
      const [bx,by] = pos(r,q), d = Math.hypot(bx-shot.x, by-shot.y);
      const touches = r === 0 || neighbors(r,q).some(([rr,qq]) => gridB.has(rr*10+qq));
      if (touches && d < bd){ bd = d; best = [r,q]; } }
    if (!best){ newShot(); return; }
    const [r,q] = best; gridB.set(r*10+q, shot.c);
    const group = [[r,q]], seen = new Set([r*10+q]);
    for (let i = 0; i < group.length; i++) neighbors(group[i][0], group[i][1]).forEach(([rr,qq]) => {
      if (!seen.has(rr*10+qq) && gridB.get(rr*10+qq) === shot.c){ seen.add(rr*10+qq); group.push([rr,qq]); } });
    if (group.length >= 3){ seen.forEach(id => gridB.delete(id)); score += group.length * 10;
      const anchored = new Set(), stack = [];
      gridB.forEach((v,id) => { if ((id/10|0) === 0){ anchored.add(id); stack.push(id); } });
      while (stack.length){ const cur = stack.pop();
        neighbors(cur/10|0, cur%10).forEach(([rr,qq]) => { const id = rr*10+qq;
          if (gridB.has(id) && !anchored.has(id)){ anchored.add(id); stack.push(id); } }); }
      let dropped = 0; [...gridB.keys()].forEach(id => { if (!anchored.has(id)){ gridB.delete(id); dropped++; } });
      score += dropped * 15;
      if (group.length >= 5) score += 50; }
    shotsFired++;
    if (shotsFired % 6 === 0) ceiling += 16;
    const lowest = Math.max(0, ...[...gridB.keys()].map(id => pos(id/10|0, id%10)[1]));
    if (gridB.size === 0){ if (level >= 5){ over = 1; SC('🏆 نضّفت كل المستويات! النقاط ' + score); }
      else { level++; build(level); SC('🎉 المستوى ' + level + ' — ألوان وصفوف أكتر!'); } return; }
    if (lowest > 356){ lives--;
      if (lives <= 0){ over = 1; SC('الفقاعات وصلت لتحت! النقاط ' + score); }
      else { build(level); SC('الفقاعات نزلت عليك! فاضل ' + hearts(lives)); } return; }
    const keepNext = nextC; newShot(); shot.c = keepNext; }
  build(1);
  const setAim = e => { const [mx,my] = ptr(c,e,340,440);
    aim = CL(Math.atan2(my-404, mx-170), -Math.PI+.25, -.25); };
  c.onmousemove = setAim; c.ontouchmove = e => { e.preventDefault(); setAim(e); };
  const fire = () => { if (shot.live || over) return;
    shot.vx = Math.cos(aim)*8; shot.vy = Math.sin(aim)*8; shot.live = 1; };
  c.onclick = e => { setAim(e); fire(); };
  setInterval(() => { if (over) { draw(); return; }
    if (shot.live){ shot.x += shot.vx; shot.y += shot.vy;
      if (shot.x < 17 || shot.x > 323) shot.vx *= -1;
      let hit = shot.y < 36 + ceiling;
      if (!hit) gridB.forEach((v,id) => { const [bx,by] = pos(id/10|0, id%10);
        if (Math.hypot(bx-shot.x, by-shot.y) < 33) hit = true; });
      if (hit) settle(); }
    draw();
    function draw(){ x.fillStyle = '#0f172a'; x.fillRect(0,0,340,440);
      x.fillStyle = '#1e293b'; x.fillRect(0,0,340,18+ceiling);
      x.strokeStyle = '#ef4444'; x.setLineDash([6,6]); x.beginPath(); x.moveTo(0,372); x.lineTo(340,372); x.stroke(); x.setLineDash([]);
      const bubble = (bx,by,col,r) => { x.fillStyle = col; x.beginPath(); x.arc(bx,by,r||17,0,7); x.fill();
        x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(bx-6,by-6,5,0,7); x.fill(); };
      gridB.forEach((v,id) => { const [bx,by] = pos(id/10|0, id%10); bubble(bx,by,COLS[v]); });
      if (!shot.live){ x.strokeStyle = 'rgba(255,255,255,.6)'; x.setLineDash([4,7]); x.lineWidth = 3;
        x.beginPath(); x.moveTo(170,404); x.lineTo(170 + Math.cos(aim)*130, 404 + Math.sin(aim)*130); x.stroke(); x.setLineDash([]); }
      bubble(shot.x, shot.y, COLS[shot.c]);
      x.fillStyle = '#fff'; x.font = '13px sans-serif'; x.fillText('الجاية:', 236, 398); bubble(292, 404, COLS[nextC], 13);
      x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,340,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
      x.fillText('المستوى ' + level + '/5   النقاط ' + score + '   ' + hearts(lives) + '   فقاعات ' + gridB.size, 8, 18); }
  }, 16);
  info('صوّب بالماوس/اللمس واضغط للإطلاق. طابق 3+ من نفس اللون، والفقاعات المعلقة بتقع بنقاط إضافية. السقف بينزل كل 6 ضربات!');
  again();
},

/* ================= 11) Match-3 quest: levels, goals, moves ================= */
'match3-quest'(){
  const ICONS = ['🍎','🍋','🍇','🍓','🥝','🍊'];
  let level = 1, score = 0, moves, target, berryGoal, berries, b, sel = -1, busy = 0, over = 0;
  const board = dv('display:grid;grid-template-columns:repeat(7,48px);gap:3px;justify-content:center');
  const cells = [];
  for (let i = 0; i < 49; i++){ const btn = document.createElement('button');
    btn.className = 'cell'; btn.style.cssText = 'width:48px;height:48px;font-size:27px;margin:0';
    btn.onclick = () => {}; board.appendChild(btn); cells.push(btn); }
  function matches(bd){ const kill = new Set();
    for (let r = 0; r < 7; r++){ let run = 1;
      for (let q = 1; q <= 7; q++){ if (q < 7 && bd[r*7+q] === bd[r*7+q-1]) run++;
        else { if (run >= 3) for (let k = 0; k < run; k++) kill.add(r*7+q-1-k); run = 1; } } }
    for (let q = 0; q < 7; q++){ let run = 1;
      for (let r = 1; r <= 7; r++){ if (r < 7 && bd[r*7+q] === bd[(r-1)*7+q]) run++;
        else { if (run >= 3) for (let k = 0; k < run; k++) kill.add((r-1-k)*7+q); run = 1; } } }
    return kill; }
  function hasMove(bd){ for (let i = 0; i < 49; i++) for (const j of [i+1, i+7]){
      if (j >= 49 || (j === i+1 && i%7 === 6)) continue;
      [bd[i],bd[j]] = [bd[j],bd[i]]; const ok = matches(bd).size > 0; [bd[i],bd[j]] = [bd[j],bd[i]];
      if (ok) return true; } return false; }
  function freshBoard(){ do { b = Array.from({length:49}, () => RND(5 + (level > 2 ? 1 : 0))); }
    while (matches(b).size || !hasMove(b)); }
  function build(L){ moves = 22; target = 700 + L*550; berryGoal = 6 + L*3; berries = 0; score = 0; sel = -1; freshBoard(); draw(); }
  function draw(){ cells.forEach((cEl,i) => { cEl.textContent = ICONS[b[i]];
      cEl.style.background = sel === i ? '#f59e0b' : '#262c5c'; cEl.style.transform = sel === i ? 'scale(1.12)' : ''; });
    SC('المستوى ' + level + '/5   النقاط ' + score + '/' + target + '   🍓 ' + berries + '/' + berryGoal + '   الحركات ' + moves); }
  function resolve(combo){ const kill = matches(b);
    if (!kill.size){ busy = 0; endCheck(); draw(); return; }
    kill.forEach(i => { if (b[i] === 3) berries++; });
    score += kill.size * 20 * combo + (kill.size >= 4 ? 60 : 0);
    if (kill.size >= 5) moves++;
    kill.forEach(i => b[i] = -1); draw();
    setTimeout(() => { for (let q = 0; q < 7; q++){ const col = [];
        for (let r = 6; r >= 0; r--) if (b[r*7+q] >= 0) col.push(b[r*7+q]);
        for (let r = 6; r >= 0; r--) b[r*7+q] = col.length ? col.shift() : RND(5 + (level > 2 ? 1 : 0)); }
      draw(); setTimeout(() => resolve(combo + 1), 160); }, 220); }
  function endCheck(){ if (score >= target && berries >= berryGoal){
      if (level >= 5){ over = 1; SC('🏆 ملك المطابقة! خلصت كل المستويات'); }
      else { level++; build(level); SC('🎉 المستوى ' + level + ' — هدف أعلى وفاكهة جديدة!'); } }
    else if (moves <= 0){ build(level); SC('خلصت الحركات! حاول المستوى ' + level + ' تاني 💪'); }
    else if (!hasMove(b)){ freshBoard(); SC('مفيش حركات ممكنة — خلطنا اللوحة 🔀'); } }
  cells.forEach((cEl,i) => cEl.onclick = () => { if (busy || over) return;
    if (sel < 0){ sel = i; draw(); return; }
    if (i === sel){ sel = -1; draw(); return; }
    const adj = Math.abs(i%7 - sel%7) + Math.abs((i/7|0) - (sel/7|0)) === 1;
    if (!adj){ sel = i; draw(); return; }
    const a = sel; sel = -1; [b[a],b[i]] = [b[i],b[a]]; draw();
    if (!matches(b).size){ busy = 1; setTimeout(() => { [b[a],b[i]] = [b[i],b[a]]; busy = 0; draw(); }, 180); return; }
    moves--; busy = 1; setTimeout(() => resolve(1), 140); });
  build(1);
  info('بدّل فاكهتين جيران وطابق 3+ زي بعض. حقق هدف النقاط واجمع الفراولة 🍓 قبل ما الحركات تخلص. مطابقة 5 = حركة إضافية!');
  again();
},

/* ================= 12) Fruit slice: levels ================= */
'fruit-slice-levels'(){
  const [c,x] = CV(360,420);
  let level = 1, score = 0, lives = 3, time = 45, fr = [], trail = [], tick = 0, over = 0, comboN = 0, comboT = 0, sliced = 0;
  const target = () => 140 + level * 110;
  const timer = setInterval(() => { if (over) return; time--;
    if (time <= 0){ if (score >= target()){ if (level >= 5){ over = 1; SC('🏆 شيف الفاكهة! خلصت كل المستويات — ' + score); }
        else { level++; score = 0; time = 45; fr = []; SC('🎉 المستوى ' + level + ' — هدف ' + target() + ' وفاكهة أسرع!'); } }
      else { lives--; if (lives <= 0){ over = 1; SC('انتهت! وصلت للمستوى ' + level); }
        else { score = 0; time = 45; fr = []; SC('ماوصلتش للهدف! حاول تاني — ' + hearts(lives)); } } } }, 1000);
  setInterval(() => { if (over) return; tick++;
    if (tick % Math.max(20, 44 - level*4) === 0){ const n = 1 + (Math.random() < .3 + level*.08 ? 1 : 0);
      for (let i = 0; i < n; i++) fr.push({x:40+RND(280), y:440, vx:(RND(5)-2)*.9, vy:-(11.5 + Math.random()*3 + level*.4),
        e:pick(['🍉','🍎','🍊','🍋','🥝','🍓','🍍']), bomb:Math.random() < .1 + level*.02, rot:Math.random()*6}); }
    fr.forEach(f => { f.x += f.vx; f.y += f.vy; f.vy += .34; f.rot += .05; });
    fr = fr.filter(f => f.y < 480);
    if (comboT > 0 && --comboT === 0){ if (comboN >= 3){ score += comboN * 10; SC('🔥 كومبو ×' + comboN + ' — +' + comboN*10); } comboN = 0; }
    x.fillStyle = '#1e1b4b'; x.fillRect(0,0,360,420);
    x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 6; i++) x.fillRect(i*64, 0, 30, 420);
    fr.forEach(f => { x.save(); x.translate(f.x, f.y); x.rotate(f.rot); x.font = '44px serif';
      x.fillText(f.bomb ? '💣' : f.e, -22, 16); x.restore(); });
    x.strokeStyle = '#e0f2fe'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath();
    trail.forEach((p,i) => i ? x.lineTo(p[0],p[1]) : x.moveTo(p[0],p[1])); x.stroke();
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,360,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('المستوى ' + level + '/5   النقاط ' + score + '/' + target() + '   ⏰ ' + time + '   ' + hearts(lives), 8, 18);
    x.fillStyle = '#22c55e'; x.fillRect(0, 26, 360 * CL(score/target(),0,1), 5);
  }, 16);
  function cut(e){ if (over) return; const [mx,my] = ptr(c,e,360,420);
    trail.push([mx,my]); if (trail.length > 14) trail.shift();
    fr = fr.filter(f => { if (Math.hypot(f.x-mx, f.y-my) < 40){
      if (f.bomb){ lives--; comboN = 0; score = Math.max(0, score-40);
        if (lives <= 0){ over = 1; SC('💥 قنبلة! انتهت عند المستوى ' + level); } else SC('💥 قنبلة! -40 — ' + hearts(lives)); }
      else { score += 10; sliced++; comboN++; comboT = 22; }
      return false; } return true; }); }
  c.onpointermove = cut;
  c.ontouchmove = e => { e.preventDefault(); cut(e); };
  info('مرّر إصبعك/الماوس لتقطيع الفاكهة 🍉 وتجنب القنابل 💣. حقق الهدف قبل الوقت، وقطّع 3+ بسرعة للكومبو!');
  again();
},

/* ================= 13) Zombie defense waves + upgrades ================= */
'zombie-waves'(){
  const [c,x] = CV(380,340), kd = keyset();
  let p = {x:190, y:170, hp:100, max:100}, wave = 0, coins = 0, kills = 0, zom = [], bul = [], queue = 0, spawnT = 0,
      phase = 'shop', dmg = 1, fireRate = 16, speed = 2.7, cool = 0, over = 0, tick = 0;
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0');
  const waveBtn = BT('▶ ابدأ الموجة 1', () => { if (phase !== 'shop' || over) return;
    wave++; queue = 6 + wave*3; phase = 'fight'; waveBtn.style.display = 'none';
    SC('🧟 الموجة ' + wave + ' — ' + queue + ' زومبي جايين!'); }, bar);
  const shopBtns = [
    BT('🔫 قوة نار +1 (60🪙)', () => buy(60, () => dmg++), bar),
    BT('⚡ إطلاق أسرع (50🪙)', () => buy(50, () => fireRate = Math.max(6, fireRate-2)), bar),
    BT('👟 سرعة + (40🪙)', () => buy(40, () => speed += .35), bar),
    BT('❤️ علاج كامل (45🪙)', () => buy(45, () => p.hp = p.max), bar)];
  function buy(cost, fn){ if (phase !== 'shop') { SC('الترقيات بين الموجات بس!'); return; }
    if (coins < cost){ SC('عملاتك مش كفاية (' + coins + '🪙)'); return; } coins -= cost; fn(); SC('✅ تمت الترقية! عملاتك ' + coins); }
  setInterval(() => { if (over) return; tick++;
    let dx = (kd.ArrowRight||kd.d?1:0) - (kd.ArrowLeft||kd.a?1:0), dy = (kd.ArrowDown||kd.s?1:0) - (kd.ArrowUp||kd.w?1:0);
    if (dx && dy){ dx *= .71; dy *= .71; }
    p.x = CL(p.x + dx*speed, 20, 360); p.y = CL(p.y + dy*speed, 20, 320);
    if (phase === 'fight' && queue > 0 && --spawnT <= 0){ spawnT = Math.max(20, 54 - wave*3); queue--;
      const side = RND(4), tank = wave >= 3 && Math.random() < .14, fast = Math.random() < .25;
      zom.push({x:side===0?-24:side===1?404:RND(380), y:side===2?-24:side===3?364:RND(340),
        hp:tank ? 14 + wave*2 : 3 + (wave/2|0), max:tank ? 14 + wave*2 : 3 + (wave/2|0),
        sp:tank ? .55 : fast ? 1.7 : 1 + wave*.05, e:tank ? '🧌' : fast ? '🧟‍♀️' : '🧟', tank}); }
    zom.forEach(z => { const d = Math.hypot(p.x-z.x, p.y-z.y);
      if (d > 30){ z.x += (p.x-z.x)/d*z.sp; z.y += (p.y-z.y)/d*z.sp; }
      else { p.hp -= z.tank ? .55 : .3;
        if (p.hp <= 0){ over = 1; SC('🧟 الزومبي أكلوك في الموجة ' + wave + '! قتلت ' + kills); } } });
    if (--cool <= 0 && zom.length){ const near = zom.slice().sort((a,b) => Math.hypot(a.x-p.x,a.y-p.y) - Math.hypot(b.x-p.x,b.y-p.y))[0];
      if (Math.hypot(near.x-p.x, near.y-p.y) < 230){ cool = fireRate;
        const a = Math.atan2(near.y-p.y, near.x-p.x);
        bul.push({x:p.x, y:p.y, vx:Math.cos(a)*7.5, vy:Math.sin(a)*7.5}); } }
    bul = bul.filter(b => { b.x += b.vx; b.y += b.vy;
      const hit = zom.find(z => Math.hypot(z.x-b.x, z.y-b.y) < (z.tank ? 30 : 22));
      if (hit){ hit.hp -= dmg; return false; } return b.x > -10 && b.x < 390 && b.y > -10 && b.y < 350; });
    zom = zom.filter(z => { if (z.hp <= 0){ kills++; coins += z.tank ? 25 : 8; return false; } return true; });
    if (phase === 'fight' && !queue && !zom.length){ phase = 'shop'; coins += 30;
      if (wave >= 10){ over = 1; SC('🏆 نجيت 10 موجات زومبي! قتلت ' + kills); }
      else { waveBtn.style.display = ''; waveBtn.textContent = '▶ ابدأ الموجة ' + (wave+1);
        SC('🎉 نجيت الموجة ' + wave + '! رقّي أسلحتك وبعدين كمّل'); } }
    x.fillStyle = '#1a2e05'; x.fillRect(0,0,380,340);
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) if ((i+j)%2) x.fillRect(i*48, j*48, 48, 48);
    x.font = '30px serif'; [[30,40],[330,60],[60,300],[320,300]].forEach(([tx,ty]) => x.fillText('🌲', tx, ty));
    zom.forEach(z => { x.font = (z.tank ? 48 : 34) + 'px serif'; x.fillText(z.e, z.x-17, z.y+13);
      x.fillStyle = '#111'; x.fillRect(z.x-16, z.y-28, 32, 5); x.fillStyle = '#84cc16'; x.fillRect(z.x-16, z.y-28, 32*CL(z.hp/z.max,0,1), 5); });
    x.fillStyle = '#fde68a'; bul.forEach(b => { x.beginPath(); x.arc(b.x,b.y,3.5,0,7); x.fill(); });
    x.font = '38px serif'; x.fillText('🪖', p.x-19, p.y+14);
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0,0,380,28); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('الموجة ' + wave + '/10   🪙 ' + coins + '   قتلت ' + kills + '   🔫 ' + dmg, 8, 19);
    x.fillStyle = '#111'; x.fillRect(250, 8, 118, 11); x.fillStyle = p.hp > 35 ? '#22c55e' : '#ef4444';
    x.fillRect(250, 8, 118 * CL(p.hp/p.max,0,1), 11);
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆','ArrowUp'],['⬇','ArrowDown'],['▶','ArrowRight']]);
  info('اتحرك بالأسهم/اللمس — التصويب والإطلاق تلقائي على أقرب زومبي. بين الموجات رقّي سلاحك بالعملات!');
  again();
},

/* ================= 14) Tank battle vs AI ================= */
'tank-battle-ai'(){
  const [c,x] = CV(380,320), kd = keyset();
  const walls = [{x:90,y:60,w:16,h:90},{x:274,y:60,w:16,h:90},{x:90,y:180,w:16,h:90},{x:274,y:180,w:16,h:90},{x:160,y:140,w:60,h:16}];
  let me, ai, bul, myWins = 0, aiWins = 0, round = 1, over = 0, cool = [0,0], aiState = {strafe:1, t:0}, msg = '';
  function reset(){ me = {x:52, y:160, a:0, hp:5}; ai = {x:328, y:160, a:Math.PI, hp:5}; bul = []; msg = 'الجولة ' + round + ' — الأول لـ5 جولات يكسب!'; }
  reset();
  const hitWall = (px,py,r) => walls.some(w => px+r > w.x && px-r < w.x+w.w && py+r > w.y && py-r < w.y+w.h);
  function los(a,b){ for (let t = .06; t < .96; t += .05)
      if (hitWall(a.x+(b.x-a.x)*t, a.y+(b.y-a.y)*t, 2)) return false; return true; }
  function fire(t, owner){ if (cool[owner] > 0) return; cool[owner] = owner ? 46 : 30;
    bul.push({x:t.x+Math.cos(t.a)*24, y:t.y+Math.sin(t.a)*24, vx:Math.cos(t.a)*6, vy:Math.sin(t.a)*6, o:owner}); }
  setInterval(() => { if (over) return;
    if (kd.ArrowLeft || kd.a) me.a -= .055; if (kd.ArrowRight || kd.d) me.a += .055;
    let mv = (kd.ArrowUp||kd.w?2.5:0) - (kd.ArrowDown||kd.s?1.7:0);
    const nx = CL(me.x + Math.cos(me.a)*mv, 20, 360), ny = CL(me.y + Math.sin(me.a)*mv, 20, 300);
    if (!hitWall(nx, me.y, 16)) me.x = nx; if (!hitWall(me.x, ny, 16)) me.y = ny;
    if (kd[' '] || kd.f) fire(me, 0);
    // AI: hunt, strafe, fire with lead + error that shrinks each round
    aiState.t--; if (aiState.t <= 0){ aiState.t = 90 + RND(90); aiState.strafe = pick([-1,1]); }
    const dist = Math.hypot(me.x-ai.x, me.y-ai.y), want = Math.atan2(me.y-ai.y, me.x-ai.x);
    let da = want - ai.a; while (da > Math.PI) da -= 2*Math.PI; while (da < -Math.PI) da += 2*Math.PI;
    const orbit = dist < 130 ? aiState.strafe * .8 : 0;
    ai.a += CL(da + orbit, -.05, .05);
    const aiSpeed = dist > 110 ? 2.1 : 1.2;
    const ax = CL(ai.x + Math.cos(ai.a)*aiSpeed, 20, 360), ay = CL(ai.y + Math.sin(ai.a)*aiSpeed, 20, 300);
    if (!hitWall(ax, ai.y, 16)) ai.x = ax; else ai.a += .09;
    if (!hitWall(ai.x, ay, 16)) ai.y = ay; else ai.a -= .09;
    if (Math.abs(da) < .16 && dist < 300 && los(ai, me) && Math.random() < .5) fire(ai, 1);
    cool = cool.map(v => v - 1);
    bul = bul.filter(b => { b.x += b.vx; b.y += b.vy;
      if (hitWall(b.x, b.y, 3)) return false;
      const tgt = b.o ? me : ai;
      if (Math.hypot(b.x-tgt.x, b.y-tgt.y) < 20){ tgt.hp--;
        if (tgt.hp <= 0){ if (b.o) aiWins++; else myWins++;
          if (myWins >= 5 || aiWins >= 5){ over = 1;
            SC(myWins >= 5 ? '🏆 دمّرت دبابة الذكاء الاصطناعي وكسبت المعركة ' + myWins + '-' + aiWins : '💥 الذكاء الاصطناعي كسب ' + aiWins + '-' + myWins + ' — حاول تاني!'); }
          else { round++; reset(); msg = (b.o ? '💥 دمّر دبابتك! ' : '🎯 دمّرت دبابته! ') + 'النتيجة ' + myWins + '-' + aiWins + ' — الجولة ' + round; } }
        return false; }
      return b.x > 0 && b.x < 380 && b.y > 0 && b.y < 320; });
    x.fillStyle = '#3f6212'; x.fillRect(0,0,380,320);
    x.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) if ((i+j)%2) x.fillRect(i*38, j*40, 38, 40);
    walls.forEach(w => { x.fillStyle = '#78716c'; x.fillRect(w.x,w.y,w.w,w.h); x.fillStyle = '#a8a29e'; x.fillRect(w.x,w.y,w.w,5); });
    const drawTank = (t,col) => { x.save(); x.translate(t.x,t.y); x.rotate(t.a);
      x.fillStyle = '#1c1917'; x.fillRect(-17,-16,34,7); x.fillRect(-17,9,34,7);
      x.fillStyle = col; x.beginPath(); x.roundRect(-16,-13,32,26,5); x.fill();
      x.fillStyle = '#111'; x.fillRect(6,-3,26,6); x.beginPath(); x.arc(0,0,9,0,7); x.fillStyle = col; x.fill(); x.restore();
      x.fillStyle = '#111'; x.fillRect(t.x-20, t.y-30, 40, 6);
      x.fillStyle = '#22c55e'; x.fillRect(t.x-20, t.y-30, 40 * CL(t.hp/5,0,1), 6); };
    drawTank(me, '#ef4444'); drawTank(ai, '#3b82f6');
    x.fillStyle = '#fbbf24'; bul.forEach(b => { x.beginPath(); x.arc(b.x,b.y,4,0,7); x.fill(); });
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('🔴 انت ' + myWins + '  |  🔵 الذكاء ' + aiWins + '  |  الجولة ' + round + '  |  صحتك ' + Math.max(0,me.hp) + '/5', 8, 18);
    if (msg) SC(msg);
  }, 16);
  pad(kd, [['◀ لف','ArrowLeft'],['⬆ امشِ','ArrowUp'],['⬇ ارجع','ArrowDown'],['▶ لف','ArrowRight'],['🔥 اضرب',' ']]);
  info('لف باليمين والشمال، امشِ بفوق، واضرب بالمسافة. استخبى ورا الحوائط — الذكاء بيصطادك ويلف حواليك!');
  again();
},

/* ================= 15) Air combat ================= */
'air-combat'(){
  const [c,x] = CV(340,440), kd = keyset();
  let px = 170, py = 386, hp = 5, wave = 0, score = 0, foes = [], bul = [], ebul = [], clouds = [], queue = 0, spawnT = 0,
      boss = null, missileCd = 0, inv = 0, over = 0, tick = 0, between = 0;
  for (let i = 0; i < 9; i++) clouds.push({x:RND(340), y:RND(440), s:34+RND(40)});
  function nextWave(){ wave++; between = 0;
    if (wave % 4 === 0){ boss = {x:170, y:70, hp:190 + wave*40, max:190 + wave*40, t:0}; queue = 4; SC('✈️ قاذفة عملاقة جاية!'); }
    else { queue = 7 + wave*3; SC('الموجة ' + wave + ' — ' + queue + ' طيارة معادية'); } }
  nextWave();
  const drag = e => { const [mx,my] = ptr(c,e,340,440); px = CL(mx, 22, 318); py = CL(my, 240, 416); };
  c.ontouchmove = e => { e.preventDefault(); drag(e); };
  c.onmousemove = e => { if (e.buttons) drag(e); };
  function missile(){ if (missileCd > 0 || over) return; missileCd = 420;
    foes.forEach(f => { if (Math.hypot(f.x-px, f.y-py) < 150){ f.hp -= 6; if (f.hp <= 0) score += 30; } });
    if (boss && Math.hypot(boss.x-px, boss.y-py) < 190) boss.hp -= 40;
    SC('💥 صاروخ! انفجار منطقة واسعة'); }
  BT('🚀 صاروخ (مسافة)', missile);
  function hurt(){ if (inv > 0 || over) return; hp--; inv = 75;
    if (hp <= 0){ over = 1; SC('💥 وقعت طيارتك في الموجة ' + wave + '! النقاط ' + score); } }
  setInterval(() => { if (over) return; tick++;
    if (kd.ArrowLeft||kd.a) px -= 5; if (kd.ArrowRight||kd.d) px += 5;
    if (kd.ArrowUp||kd.w) py -= 4; if (kd.ArrowDown||kd.s) py += 4;
    px = CL(px,22,318); py = CL(py,220,416);
    if (kd[' ']) missile();
    if (missileCd > 0) missileCd--; if (inv > 0) inv--;
    if (tick % 10 === 0){ bul.push({x:px-12, y:py-16}); bul.push({x:px+12, y:py-16}); }
    if (queue > 0 && --spawnT <= 0){ spawnT = Math.max(26, 58 - wave*4); queue--;
      foes.push({x:30+RND(280), y:-26, hp:2 + (wave>3?1:0), t:RND(80), kind:pick(['fighter','fighter','kamikaze'])}); }
    foes.forEach(f => { f.t++;
      if (f.kind === 'kamikaze'){ f.y += 2.6; f.x += CL(px-f.x, -1.8, 1.8); }
      else { f.y += 2; f.x += Math.sin(f.t/26)*1.6;
        if (f.t % 105 === 0 && f.y > 10) ebul.push({x:f.x, y:f.y+16, vx:CL((px-f.x)/110,-1.8,1.8), vy:3.6}); }
      if (f.y > 462){ f.hp = 0; f.gone = 1; }
      if (Math.hypot(f.x-px, f.y-py) < 34){ f.hp = 0; hurt(); } });
    if (boss){ boss.t++; boss.x = 170 + Math.sin(boss.t/55)*96;
      if (boss.t % 64 === 0) for (let k = -1; k <= 1; k++) ebul.push({x:boss.x + k*30, y:boss.y+26, vx:k*1.2, vy:3.3});
      if (boss.t % 170 === 0) queue += 2; }
    bul = bul.filter(b => { b.y -= 9; let hit = false;
      foes.forEach(f => { if (!hit && f.hp > 0 && Math.hypot(b.x-f.x, b.y-f.y) < 24){ f.hp--; hit = true; if (f.hp <= 0) score += 30; } });
      if (!hit && boss && Math.abs(b.x-boss.x) < 54 && Math.abs(b.y-boss.y) < 30){ boss.hp -= 2; hit = true;
        if (boss.hp <= 0){ score += 600; boss = null; SC('🏆 أسقطت القاذفة العملاقة! +600'); } }
      return !hit && b.y > -12; });
    foes = foes.filter(f => f.hp > 0);
    ebul.forEach(b => { b.x += b.vx; b.y += b.vy; if (Math.hypot(b.x-px, b.y-py) < 20){ b.y = 999; hurt(); } });
    ebul = ebul.filter(b => b.y < 470);
    if (!queue && !foes.length && !boss && !between){ between = 1; score += 60*wave;
      setTimeout(() => { if (!over) nextWave(); }, 1500); SC('🎉 طهّرت السما في الموجة ' + wave + '!'); }
    const sky = x.createLinearGradient(0,0,0,440); sky.addColorStop(0,'#0ea5e9'); sky.addColorStop(1,'#bae6fd');
    x.fillStyle = sky; x.fillRect(0,0,340,440);
    x.font = '44px serif'; clouds.forEach(cl => { cl.y += 1.6; if (cl.y > 480){ cl.y = -40; cl.x = RND(340); }
      x.globalAlpha = .75; x.fillText('☁️', cl.x, cl.y); x.globalAlpha = 1; });
    foes.forEach(f => { x.save(); x.translate(f.x, f.y); x.rotate(Math.PI); x.font = '36px serif';
      x.fillText(f.kind==='kamikaze' ? '🛩️' : '✈️', -18, 13); x.restore(); });
    if (boss){ x.save(); x.translate(boss.x, boss.y); x.rotate(Math.PI); x.font = '92px serif'; x.fillText('✈️', -46, 32); x.restore();
      x.fillStyle = '#111'; x.fillRect(60,12,220,12); x.fillStyle = '#ef4444'; x.fillRect(60,12,220*CL(boss.hp/boss.max,0,1),12); }
    x.fillStyle = '#fef08a'; bul.forEach(b => x.fillRect(b.x-2, b.y, 4, 12));
    x.fillStyle = '#ef4444'; ebul.forEach(b => { x.beginPath(); x.arc(b.x,b.y,5,0,7); x.fill(); });
    if (!(inv > 0 && (tick/6|0) % 2)){ x.font = '44px serif'; x.fillText('🛩️', px-22, py+16); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,414,340,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('الموجة ' + wave + '   النقاط ' + score + '   ' + '❤️'.repeat(Math.max(0,hp)) +
      '   🚀 ' + (missileCd <= 0 ? 'جاهز!' : Math.ceil(missileCd/60) + 'ث'), 8, 432);
  }, 16);
  info('حرّك الطيارة بالأسهم أو اسحبها. مسافة = صاروخ منطقة واسعة (بيتشحن). احذر الانتحاريين والقاذفة كل 4 موجات!');
  again();
},

/* ================= 16) Submarine mission ================= */
'submarine-mission'(){
  const [c,x] = CV(380,340), kd = keyset();
  let sub = {x:70, y:170, face:1}, hp = 4, oxygen = 100, level = 1, treasures = 0, need = 3, score = 0,
      torps = [], mines = [], sharks = [], chests = [], charges = [], ship = {x:60, dir:1, t:0}, cool = 0, inv = 0, over = 0, tick = 0, bubbles = [];
  function build(L){ need = 2 + L; treasures = 0; oxygen = 100; sub = {x:70, y:170, face:1};
    mines = Array.from({length:4+L*2}, () => ({x:90+RND(270), y:80+RND(220), ph:RND(90)}));
    sharks = Array.from({length:1+L}, () => ({x:200+RND(150), y:110+RND(180), dir:pick([-1,1]), sp:.9+L*.2}));
    chests = Array.from({length:need+1}, () => ({x:60+RND(300), y:286+RND(26), got:0}));
    torps = []; charges = []; }
  build(1);
  function fire(){ if (cool > 0 || over) return; cool = 34;
    torps.push({x:sub.x + sub.face*30, y:sub.y, vx:sub.face*6}); }
  c.onclick = fire;
  function hurt(n){ if (inv > 0 || over) return; hp -= n || 1; inv = 80;
    if (hp <= 0){ over = 1; SC('💥 غرقت الغواصة في المستوى ' + level + '! النقاط ' + score); } }
  setInterval(() => { if (over) return; tick++;
    let dx = (kd.ArrowRight||kd.d?1:0) - (kd.ArrowLeft||kd.a?1:0), dy = (kd.ArrowDown||kd.s?1:0) - (kd.ArrowUp||kd.w?1:0);
    if (dx) sub.face = dx;
    sub.x = CL(sub.x + dx*3, 34, 346); sub.y = CL(sub.y + dy*2.6, 56, 306);
    if (kd[' ']) fire(); if (cool > 0) cool--; if (inv > 0) inv--;
    oxygen = sub.y < 74 ? Math.min(100, oxygen + 1.6) : oxygen - .055 - level*.008;
    if (oxygen <= 0){ oxygen = 45; hurt(1); SC('🫧 خلص الأكسجين! اطلع للسطح بسرعة'); }
    ship.x += ship.dir * 1.1; if (ship.x > 340 || ship.x < 40) ship.dir *= -1;
    if (++ship.t % Math.max(70, 130 - level*12) === 0) charges.push({x:ship.x, y:52, vy:1.2});
    charges.forEach(ch => { ch.y += ch.vy; ch.vy += .03;
      if (Math.hypot(ch.x-sub.x, ch.y-sub.y) < 34){ ch.y = 999; hurt(1); SC('💣 قنبلة أعماق أصابتك!'); } });
    charges = charges.filter(ch => ch.y < 330);
    torps.forEach(t => { t.x += t.vx;
      mines.forEach(m => { if (Math.hypot(m.x-t.x, m.y-t.y) < 24){ m.dead = 1; t.x = 999; score += 30; } });
      sharks.forEach(s2 => { if (Math.hypot(s2.x-t.x, s2.y-t.y) < 28){ s2.dead = 1; t.x = 999; score += 50; } }); });
    torps = torps.filter(t => t.x > -20 && t.x < 400);
    mines = mines.filter(m => !m.dead); sharks = sharks.filter(s2 => !s2.dead);
    mines.forEach(m => { if (Math.hypot(m.x-sub.x, m.y + Math.sin(tick/30+m.ph)*6 - sub.y) < 32){ m.dead = 1; hurt(1); SC('💥 لغم!'); } });
    mines = mines.filter(m => !m.dead);
    sharks.forEach(s2 => { s2.x += s2.dir * s2.sp; s2.y += CL(sub.y - s2.y, -.5, .5);
      if (s2.x < 30 || s2.x > 350) s2.dir *= -1;
      if (Math.hypot(s2.x-sub.x, s2.y-sub.y) < 36) hurt(1); });
    chests.forEach(ch => { if (!ch.got && Math.hypot(ch.x-sub.x, ch.y-sub.y) < 38){ ch.got = 1; treasures++; score += 100;
      SC('💰 كنز! ' + treasures + '/' + need);
      if (treasures >= need){ if (level >= 5){ over = 1; SC('🏆 أغنى غواص! خلصت كل المستويات — النقاط ' + score); }
        else { level++; build(level); SC('🎉 المستوى ' + level + ' — أعمق وأخطر!'); } } } });
    if (tick % 9 === 0) bubbles.push({x:sub.x - sub.face*26, y:sub.y - 8, r:2+RND(4)});
    bubbles.forEach(b => b.y -= 1.4); bubbles = bubbles.filter(b => b.y > 46);
    const sea = x.createLinearGradient(0,0,0,340); sea.addColorStop(0,'#38bdf8'); sea.addColorStop(.18,'#0284c7'); sea.addColorStop(1,'#082f49');
    x.fillStyle = sea; x.fillRect(0,0,380,340);
    x.fillStyle = '#fde68a'; x.fillRect(0,318,380,22);
    x.font = '34px serif'; x.fillText('🚢', ship.x-20, 46);
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.beginPath();
    for (let i = 0; i <= 380; i += 8) x.lineTo(i, 48 + Math.sin(i/22 + tick/14)*3); x.stroke();
    x.font = '26px serif'; chests.forEach(ch => { if (!ch.got) x.fillText('💰', ch.x-14, ch.y+10); });
    mines.forEach(m => x.fillText('💣', m.x-13, m.y + Math.sin(tick/30+m.ph)*6 + 9));
    x.font = '36px serif'; sharks.forEach(s2 => { x.save(); x.translate(s2.x, s2.y); if (s2.dir < 0) x.scale(-1,1); x.fillText('🦈', -18, 13); x.restore(); });
    x.fillStyle = '#e2e8f0'; torps.forEach(t => { x.beginPath(); x.roundRect(t.x-11, t.y-3, 22, 6, 3); x.fill(); });
    x.fillStyle = '#111'; charges.forEach(ch => { x.beginPath(); x.arc(ch.x, ch.y, 8, 0, 7); x.fill(); });
    x.strokeStyle = 'rgba(255,255,255,.65)'; bubbles.forEach(b => { x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.stroke(); });
    if (!(inv > 0 && (tick/6|0) % 2)){ x.save(); x.translate(sub.x, sub.y); if (sub.face < 0) x.scale(-1,1);
      x.font = '52px serif'; x.fillText('🚤', -30, 18); x.restore();
      x.fillStyle = 'rgba(254,240,138,.20)'; x.beginPath();
      x.moveTo(sub.x + sub.face*26, sub.y); x.lineTo(sub.x + sub.face*120, sub.y-30); x.lineTo(sub.x + sub.face*120, sub.y+30); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 13px sans-serif';
    x.fillText('المستوى ' + level + '/5   💰 ' + treasures + '/' + need + '   النقاط ' + score + '   ' + '❤️'.repeat(Math.max(0,hp)), 8, 18);
    x.fillStyle = '#111'; x.fillRect(272, 7, 96, 11);
    x.fillStyle = oxygen > 30 ? '#38bdf8' : '#ef4444'; x.fillRect(272, 7, 96*CL(oxygen/100,0,1), 11);
    x.fillStyle = '#fff'; x.font = '11px sans-serif'; x.fillText('أكسجين', 276, 16);
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆','ArrowUp'],['⬇','ArrowDown'],['▶','ArrowRight'],['🚀 طوربيد',' ']]);
  info('اجمع الكنوز من القاع 💰، دمّر الألغام والقروش بالطوربيد (مسافة)، واطلع للسطح لشحن الأكسجين. احذر سفينة الأعماق!');
  again();
},

/* ================= 17) Helicopter rescue ================= */
'helicopter-rescue'(){
  const [c,x] = CV(380,320), kd = keyset();
  let heli, people, rescued, need, level = 1, lives = 3, fuel, wind, over = 0, tick = 0, score = 0;
  const roofs = [{x:120,y:196,w:74},{x:226,y:158,w:74},{x:316,y:216,w:60}];
  function build(L){ need = 2 + L; rescued = 0; fuel = 100; wind = (L-1) * .012 * pick([-1,1]);
    heli = {x:52, y:236, vx:0, vy:0, aboard:0};
    people = [];
    const spots = [{x:150,y:196},{x:258,y:158},{x:344,y:216},{x:196,y:272},{x:300,y:272},{x:96,y:272}];
    SH(spots); for (let i = 0; i < need; i++) people.push({...spots[i], state:'wait'}); }
  build(1);
  setInterval(() => { if (over) return; tick++;
    const thrust = kd.ArrowUp || kd.w || kd[' '];
    heli.vy += .16; if (thrust && fuel > 0){ heli.vy -= .34; fuel -= .09; }
    if ((kd.ArrowLeft||kd.a) && fuel > 0){ heli.vx -= .14; fuel -= .03; }
    if ((kd.ArrowRight||kd.d) && fuel > 0){ heli.vx += .14; fuel -= .03; }
    heli.vx += wind; heli.vx *= .985; heli.vy *= .99;
    heli.x += heli.vx; heli.y += heli.vy;
    heli.x = CL(heli.x, 26, 354); if (heli.y < 34){ heli.y = 34; heli.vy = Math.max(0, heli.vy); }
    const baseY = 272;
    let groundY = baseY;
    roofs.forEach(r => { if (heli.x > r.x - 6 && heli.x < r.x + r.w + 6) groundY = Math.min(groundY, r.y); });
    let landed = false;
    if (heli.y >= groundY - 16){ const hard = heli.vy > 2.6 || Math.abs(heli.vx) > 2.8;
      heli.y = groundY - 16;
      if (hard){ lives--;
        if (lives <= 0){ over = 1; SC('💥 تحطمت المروحية! أنقذت ' + score + ' شخص'); }
        else { heli = {x:52, y:236, vx:0, vy:0, aboard:heli.aboard}; fuel = Math.max(fuel, 55);
          SC('هبوط عنيف! اهبط بهدوء — فاضل ' + hearts(lives)); } }
      heli.vy = 0; heli.vx *= .7; landed = true; }
    const atBase = landed && heli.x < 96 && groundY === baseY;
    if (atBase){ fuel = Math.min(100, fuel + .8);
      if (heli.aboard > 0){ rescued += heli.aboard; score += heli.aboard; heli.aboard = 0;
        SC('✅ وصلت ' + rescued + '/' + need + ' للقاعدة');
        if (rescued >= need){ if (level >= 5){ over = 1; SC('🏆 بطل الإنقاذ! خلصت كل المستويات'); }
          else { level++; build(level); SC('🎉 المستوى ' + level + ' — رياح أقوى وناس أكتر!'); } return; } } }
    if (landed) people.forEach(pn => { if (pn.state === 'wait' && heli.aboard < 2 &&
        Math.abs(pn.x - heli.x) < 40 && Math.abs(pn.y - groundY) < 8){ pn.state = 'aboard'; heli.aboard++;
        SC('🧍 ركب معاك (' + heli.aboard + '/2) — ارجع للقاعدة 🏥'); } });
    if (fuel <= 0 && !atBase && tick % 90 === 0) SC('⛽ خلص الوقود! اهبط في القاعدة للتزود');
    const sky = x.createLinearGradient(0,0,0,320); sky.addColorStop(0,'#7dd3fc'); sky.addColorStop(1,'#e0f2fe');
    x.fillStyle = sky; x.fillRect(0,0,380,320);
    x.font = '36px serif'; x.fillText('☁️', (tick*.3 % 440) - 40, 52); x.fillText('☁️', (tick*.2 + 200) % 440 - 40, 88);
    x.fillStyle = '#64748b'; roofs.forEach(r => { x.fillRect(r.x, r.y, r.w, 272 - r.y);
      x.fillStyle = '#fde68a'; for (let wy = r.y + 16; wy < 262; wy += 24) for (let wx = r.x + 10; wx < r.x + r.w - 12; wx += 22) x.fillRect(wx, wy, 11, 13);
      x.fillStyle = '#64748b'; });
    x.fillStyle = '#475569'; x.fillRect(0,272,380,48);
    x.fillStyle = '#22c55e'; x.fillRect(8,262,84,10);
    x.font = '26px serif'; x.fillText('🏥', 34, 260);
    x.fillStyle = '#fff'; x.font = 'bold 13px sans-serif'; x.fillText('القاعدة', 22, 292);
    people.forEach(pn => { if (pn.state === 'wait'){ x.font = '28px serif';
      x.fillText('🙋', pn.x - 14, pn.y - 2 + Math.sin(tick/7 + pn.x)*2); } });
    x.save(); x.translate(heli.x, heli.y); x.rotate(CL(heli.vx * .05, -.3, .3));
    x.font = '46px serif'; x.fillText('🚁', -26, 16); x.restore();
    if (heli.aboard) { x.font = '18px serif'; x.fillText('🧍'.repeat(heli.aboard), heli.x - 12, heli.y - 26); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,380,26); x.fillStyle = '#fff'; x.font = 'bold 13px sans-serif';
    x.fillText('المستوى ' + level + '/5   أنقذت ' + rescued + '/' + need + '   ' + hearts(lives) +
      (Math.abs(wind) > .001 ? '   رياح ' + (wind > 0 ? '▶' : '◀') : ''), 8, 18);
    x.fillStyle = '#111'; x.fillRect(282,7,88,11);
    x.fillStyle = fuel > 28 ? '#f59e0b' : '#ef4444'; x.fillRect(282,7,88*CL(fuel/100,0,1),11);
    x.fillStyle = '#fff'; x.font = '11px sans-serif'; x.fillText('وقود', 316, 16);
  }, 16);
  pad(kd, [['◀','ArrowLeft'],['⬆ ارفع','ArrowUp'],['▶','ArrowRight']]);
  info('ارفع بسهم فوق (أو مسافة) ووجّه باليمين والشمال. اهبط بهدوء جنب الناس 🙋 (أقصى 2)، ووصّلهم للقاعدة 🏥. راقب الوقود والرياح!');
  again();
},

/* ================= 18) Fishing master ================= */
'fishing-master'(){
  const [c,x] = CV(360,400);
  const FISH = [{e:'🐟',v:20,sp:1.6},{e:'🐠',v:35,sp:2.1},{e:'🐡',v:55,sp:1.2},{e:'🦑',v:80,sp:2.6},{e:'🦈',v:130,sp:3.1},{e:'🐙',v:100,sp:1.8}];
  let level = 1, coins = 0, caught = 0, time = 75, phase = 'aim', power = 0, hook = {x:60,y:120,vx:0,vy:0},
      fishes = [], reel = {pos:0, dir:1, hits:0, need:1, fish:null}, over = 0, tick = 0, msg = 'اضغط لرمي السنارة 🎣';
  const goal = () => 150 + level * 130;
  function spawnFish(){ fishes = Array.from({length:6 + level}, () => { const f = pick(FISH.slice(0, 3 + Math.min(3, level)));
    return {...f, x:RND(330)+15, y:190 + RND(180), dir:pick([-1,1])}; }); }
  spawnFish();
  const timer = setInterval(() => { if (over) return; time--;
    if (time <= 0){ if (coins >= goal()){ if (level >= 5){ over = 1; SC('🏆 ملك الصيد! جمعت ' + coins + ' عملة'); }
        else { level++; coins = 0; time = 75; phase = 'aim'; spawnFish(); msg = '🎉 يوم ' + level + ' — هدف ' + goal() + ' عملة وسمك أغلى!'; } }
      else { over = 1; SC('خلص اليوم! جمعت ' + coins + '/' + goal() + ' — اصطدت ' + caught + ' سمكة'); } } }, 1000);
  c.onclick = () => { if (over) return;
    if (phase === 'aim'){ phase = 'fly'; hook = {x:66, y:118, vx:2 + power/9, vy:-4.6}; msg = 'السنارة طارت...'; }
    else if (phase === 'sink'){ phase = 'aim'; hook.y = 118; msg = 'سحبت السنارة فاضية — ارمي تاني'; }
    else if (phase === 'reel'){ const inGreen = reel.pos > .38 && reel.pos < .62;
      if (inGreen){ reel.hits++; msg = '🎯 شدة صح! (' + reel.hits + '/' + reel.need + ')';
        if (reel.hits >= reel.need){ coins += reel.fish.v; caught++;
          msg = '🎉 اصطدت ' + reel.fish.e + ' بـ' + reel.fish.v + ' عملة!'; phase = 'aim'; spawnFish(); } }
      else { msg = '💨 السمكة فلتت!'; phase = 'aim'; spawnFish(); } } };
  c.onpointermove = e => { if (phase === 'sink') hook.x = CL(ptr(c,e,360,400)[0], 16, 344); };
  c.ontouchmove = e => { e.preventDefault(); if (phase === 'sink') hook.x = CL(ptr(c,e,360,400)[0], 16, 344); };
  setInterval(() => { tick++;
    if (phase === 'aim') power = (Math.sin(tick/16)*.5+.5)*100;
    if (phase === 'fly'){ hook.x += hook.vx; hook.y += hook.vy; hook.vy += .42;
      if (hook.y > 168){ phase = 'sink'; msg = 'حرّك إصبعك/الماوس لتوجيه الطُعم 🪱'; } }
    if (phase === 'sink'){ hook.y = Math.min(382, hook.y + 1.15);
      const bite = fishes.find(f => Math.hypot(f.x-hook.x, f.y-hook.y) < 30);
      if (bite){ phase = 'reel'; reel = {pos:0, dir:1, hits:0, need:bite.v >= 80 ? 3 : bite.v >= 40 ? 2 : 1, fish:bite};
        msg = '🐟 سمكة عضّت! اضغط لما المؤشر في الأخضر'; }
      if (hook.y >= 382) msg = 'وصلت للقاع — اضغط للسحب'; }
    if (phase === 'reel'){ reel.pos += reel.dir * (.016 + level*.003);
      if (reel.pos > 1 || reel.pos < 0) reel.dir *= -1; reel.pos = CL(reel.pos, 0, 1); }
    fishes.forEach(f => { f.x += f.dir * f.sp * .55; f.y += Math.sin(tick/24 + f.x/40)*.5;
      if (f.x < 18 || f.x > 342) f.dir *= -1; });
    const sky = x.createLinearGradient(0,0,0,400); sky.addColorStop(0,'#fde68a'); sky.addColorStop(.4,'#7dd3fc');
    sky.addColorStop(.42,'#0284c7'); sky.addColorStop(1,'#075985');
    x.fillStyle = sky; x.fillRect(0,0,360,400);
    x.fillStyle = '#92400e'; x.fillRect(0,148,86,12); x.fillRect(10,160,10,40); x.fillRect(64,160,10,40);
    x.font = '44px serif'; x.fillText('🧑‍🎣', 8, 146);
    x.strokeStyle = '#78350f'; x.lineWidth = 4; x.beginPath(); x.moveTo(44,108); x.lineTo(96,72); x.stroke();
    fishes.forEach(f => { x.save(); x.translate(f.x, f.y); if (f.dir < 0) x.scale(-1,1);
      x.font = '34px serif'; x.fillText(f.e, -17, 12); x.restore(); });
    x.fillStyle = '#166534'; for (let i = 0; i < 7; i++){ x.beginPath();
      x.ellipse(28+i*52, 392, 9, 26 + Math.sin(tick/20+i)*5, Math.sin(tick/26+i)*.24, 0, 7); x.fill(); }
    if (phase !== 'aim' || true){ x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.6;
      x.beginPath(); x.moveTo(96,72); x.lineTo(hook.x, hook.y); x.stroke();
      x.font = '20px serif'; x.fillText('🪱', hook.x-10, hook.y+7); }
    if (phase === 'aim'){ x.fillStyle = '#111'; x.fillRect(110,382,220,13);
      const grad = x.createLinearGradient(110,0,330,0); grad.addColorStop(0,'#22c55e'); grad.addColorStop(1,'#ef4444');
      x.fillStyle = grad; x.fillRect(110,382,220*power/100,13);
      x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.fillText('قوة الرمية', 186, 393); }
    if (phase === 'reel'){ x.fillStyle = '#111'; x.fillRect(60,356,240,20);
      x.fillStyle = '#22c55e'; x.fillRect(60+240*.38,356,240*.24,20);
      x.fillStyle = '#fbbf24'; x.fillRect(60+240*reel.pos-3,350,6,32); }
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,360,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('اليوم ' + level + '/5   🪙 ' + coins + '/' + goal() + '   🎣 ' + caught + '   ⏰ ' + time, 8, 18);
    if (!over) SC(msg);
  }, 16);
  info('اضغط لرمي السنارة (القوة بتتحرك)، وجّه الطُعم للسمكة الغالية في العمق، ولما تعضّ اضغط والمؤشر في المنطقة الخضرا!');
  again();
},

/* ================= 19) Farming clicker progression ================= */
'farming-clicker'(){
  let coins = 40, total = 0, level = 1, selCrop = 0, fert = 1, workers = 0, tractor = 0;
  const CROPS = [
    {name:'قمح', e:'🌾', cost:8, grow:6, sell:18, unlock:1},
    {name:'جزر', e:'🥕', cost:20, grow:12, sell:48, unlock:1},
    {name:'فراولة', e:'🍓', cost:55, grow:22, sell:140, unlock:2},
    {name:'بطيخ', e:'🍉', cost:140, grow:40, sell:380, unlock:3},
    {name:'دهب نباتي', e:'🌻', cost:380, grow:70, sell:1100, unlock:4}];
  const GOALS = [0, 250, 900, 2600, 7000, 18000];
  const plots = Array.from({length:12}, () => ({crop:-1, t:0}));
  const head = dv('font-size:19px;font-weight:700;margin:6px');
  const cropBar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  const gridEl = dv('display:grid;grid-template-columns:repeat(4,78px);gap:7px;justify-content:center;margin:10px 0');
  const plotBtns = plots.map((pl,i) => { const b = document.createElement('button'); b.className = 'cell';
    b.style.cssText = 'width:78px;height:78px;font-size:15px;margin:0;background:#3f2d16;line-height:1.25';
    b.onclick = () => tapPlot(i); gridEl.appendChild(b); return b; });
  const shop = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  function tapPlot(i){ const pl = plots[i], crop = CROPS[selCrop];
    if (pl.crop < 0){ if (coins < crop.cost){ SC('عملاتك مش كفاية لزراعة ' + crop.name); return; }
      coins -= crop.cost; pl.crop = selCrop; pl.t = crop.grow / fert; }
    else if (pl.t <= 0) harvest(i);
    else SC('لسه بيكبر... فاضل ' + Math.ceil(pl.t) + ' ثانية 🌱');
    draw(); }
  function harvest(i){ const pl = plots[i], c = CROPS[pl.crop];
    coins += c.sell; total += c.sell; pl.crop = -1;
    while (level < 5 && total >= GOALS[level]){ level++; SC('🎉 مزرعتك بقت مستوى ' + level + '! اتفتحت محاصيل جديدة'); } }
  function draw(){ head.innerHTML = '🚜 مزرعة مستوى ' + level + '/5 &nbsp; 🪙 ' + Math.floor(coins) +
      ' &nbsp; الهدف الجاي: ' + (level < 5 ? GOALS[level] + ' (جمعت ' + total + ')' : 'أنت ملك الزراعة 👑');
    cropBar.innerHTML = '';
    CROPS.forEach((c,i) => { const locked = level < c.unlock;
      const b = BT((locked ? '🔒' : c.e) + ' ' + c.name + '<br><small>' + c.cost + '🪙 → ' + c.sell + '🪙</small>',
        () => { if (!locked){ selCrop = i; draw(); } else SC('يتفتح في مستوى ' + c.unlock); }, cropBar);
      b.style.opacity = locked ? .45 : 1; b.style.outline = selCrop === i ? '3px solid #fff' : 'none'; });
    plots.forEach((pl,i) => { const b = plotBtns[i];
      if (pl.crop < 0){ b.innerHTML = '🟫<br><small>ازرع هنا</small>'; b.style.background = '#3f2d16'; }
      else { const c = CROPS[pl.crop], pct = 1 - pl.t / (c.grow / fert);
        b.innerHTML = (pl.t <= 0 ? c.e + '<br><small>احصد!</small>' : (pct < .5 ? '🌱' : '🌿') + '<br><small>' + Math.ceil(pl.t) + 'ث</small>');
        b.style.background = pl.t <= 0 ? '#166534' : '#365314'; } });
    shop.innerHTML = '';
    BT('🧪 سماد أسرع ×' + fert.toFixed(1) + ' (' + (120*fert|0) + '🪙)', () => buy(120*fert|0, () => fert += .5), shop);
    BT('🧑‍🌾 عامل تلقائي ×' + workers + ' (' + (200 + workers*180) + '🪙)', () => buy(200 + workers*180, () => workers++), shop);
    BT('🚜 جرار دخل/ث ×' + tractor + ' (' + (350 + tractor*320) + '🪙)', () => buy(350 + tractor*320, () => tractor++), shop);
    SC('اختار محصول واضغط على أرض فاضية للزراعة، واضغط تاني للحصاد لما يكبر'); }
  function buy(cost, fn){ if (coins < cost){ SC('محتاج ' + cost + '🪙'); return; } coins -= cost; fn(); draw(); }
  setInterval(() => { let changed = false;
    plots.forEach((pl,i) => { if (pl.crop >= 0 && pl.t > 0){ pl.t -= .5; changed = true;
      if (pl.t <= 0 && workers > 0){ harvest(i); // worker replants same crop if affordable
        const c = CROPS[pl.crop === -1 ? selCrop : pl.crop];
        if (coins >= CROPS[selCrop].cost && Math.random() < workers * .5){ coins -= CROPS[selCrop].cost;
          plots[i].crop = selCrop; plots[i].t = CROPS[selCrop].grow / fert; } } } });
    if (tractor){ coins += tractor * 2.5; total += tractor * 2.5; changed = true;
      while (level < 5 && total >= GOALS[level]) level++; }
    if (changed) draw(); }, 500);
  draw();
  info('ازرع واحصد واكسب، طوّر بالسماد والعمال والجرار، وافتح محاصيل أغلى لحد ما تبقى ملك الزراعة 👑');
  again();
},

/* ================= 20) City builder clicker ================= */
'city-builder-clicker'(){
  let coins = 120, total = 0, level = 1;
  const BUILD = [
    {name:'بيت', e:'🏠', cost:50, pop:12, inc:1, happy:0},
    {name:'محل', e:'🏪', cost:140, pop:4, inc:5, happy:2},
    {name:'حديقة', e:'🌳', cost:110, pop:0, inc:0, happy:9},
    {name:'مدرسة', e:'🏫', cost:320, pop:8, inc:3, happy:7},
    {name:'مصنع', e:'🏭', cost:520, pop:20, inc:19, happy:-8},
    {name:'برج', e:'🏢', cost:1300, pop:90, inc:34, happy:1}];
  const GOALS = [0, 60, 170, 380, 800, 1600];
  const plots = Array(20).fill(-1); plots[0] = -2; // city hall
  let sel = 0, roads = 0;
  const head = dv('font-size:18px;font-weight:700;margin:6px');
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  const gridEl = dv('display:grid;grid-template-columns:repeat(5,66px);gap:6px;justify-content:center;margin:10px 0');
  const plotBtns = plots.map((pl,i) => { const b = document.createElement('button'); b.className = 'cell';
    b.style.cssText = 'width:66px;height:66px;font-size:30px;margin:0;background:#14532d';
    b.onclick = () => { if (plots[i] === -2){ coins += 4 + level*2; total += 4 + level*2; SC('🏛️ جمعت ضرائب +' + (4+level*2) + '🪙'); draw(); return; }
      if (plots[i] >= 0){ const c = BUILD[plots[i]]; SC(c.e + ' ' + c.name + ' — سكان ' + c.pop + '، دخل ' + c.inc + '/ث'); return; }
      const c = BUILD[sel];
      if (coins < c.cost){ SC('محتاج ' + c.cost + '🪙 لبناء ' + c.name); return; }
      coins -= c.cost; plots[i] = sel; checkLevel(); draw(); };
    gridEl.appendChild(b); return b; });
  const shop = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  const stats = () => { let pop = 0, inc = 0, happy = 55;
    plots.forEach(pl => { if (pl >= 0){ pop += BUILD[pl].pop; inc += BUILD[pl].inc; happy += BUILD[pl].happy; } });
    return {pop, inc: inc * (1 + roads*.25) * (happy >= 70 ? 1.3 : happy < 35 ? .6 : 1), happy: CL(happy, 0, 100)}; };
  function checkLevel(){ const {pop} = stats();
    while (level < 5 && pop >= GOALS[level]){ level++; SC('🎉 مدينتك بقت مستوى ' + level + '!'); } }
  function draw(){ const s = stats();
    head.innerHTML = '🏙️ مدينة مستوى ' + level + '/5 &nbsp; 🪙 ' + Math.floor(coins) + ' &nbsp; 👥 ' + s.pop +
      (level < 5 ? '/' + GOALS[level] : '') + ' &nbsp; دخل ' + s.inc.toFixed(1) + '/ث &nbsp; 😊 ' + s.happy + '%';
    bar.innerHTML = '';
    BUILD.forEach((c,i) => { const b = BT(c.e + ' ' + c.name + '<br><small>' + c.cost + '🪙 👥' + c.pop + '</small>',
      () => { sel = i; draw(); }, bar);
      b.style.outline = sel === i ? '3px solid #fff' : 'none'; b.style.opacity = coins >= c.cost ? 1 : .55; });
    plots.forEach((pl,i) => { plotBtns[i].textContent = pl === -2 ? '🏛️' : pl >= 0 ? BUILD[pl].e : '🟩';
      plotBtns[i].style.background = pl === -2 ? '#713f12' : pl >= 0 ? '#1e3a5f' : '#14532d'; });
    shop.innerHTML = '';
    BT('🛣️ طرق أسرع ×' + roads + ' (' + (260 + roads*240) + '🪙) +25% دخل', () => {
      const cost = 260 + roads*240; if (coins < cost){ SC('محتاج ' + cost + '🪙'); return; }
      coins -= cost; roads++; draw(); }, shop);
    SC(s.happy < 35 ? '😠 السكان زعلانين! ابنِ حدائق ومدارس — الدخل قلّ' :
       s.happy >= 70 ? '😍 سكان سعداء! الدخل +30%' : 'اختار مبنى واضغط على أرض خضرا. اضغط مبنى البلدية 🏛️ لجمع ضرائب'); }
  setInterval(() => { const s = stats(); coins += s.inc; total += s.inc; draw(); }, 1000);
  draw();
  info('ابنِ بيوت ومحلات ومصانع، وازن السعادة بالحدائق والمدارس، وكبّر السكان لحد مستوى 5!');
  again();
},

/* ================= 21) Restaurant rush: order levels ================= */
'restaurant-rush'(){
  const MENU = [['🍔','برجر',30],['🍕','بيتزا',35],['🍣','سوشي',50],['🌮','تاكو',28],['🥗','سلطة',22],['🍜','نودلز',32],['🍩','دونات',18],['🧁','كب كيك',20]];
  let level = 1, coins = 0, served = 0, heartsN = 3, order = [], tray = [], patience = 30, maxPat = 30, over = 0;
  const goal = () => 4 + level * 3;
  const cust = dv('font-size:20px;margin:8px;min-height:64px');
  const trayEl = dv('font-size:34px;min-height:46px;background:#262c5c;border-radius:12px;padding:6px;margin:6px auto;max-width:360px');
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  MENU.forEach(([e,name],i) => { const b = BT(e + '<br><small>' + name + '</small>', () => {
    if (over) return; tray.push(i); draw();
    if (tray.length === order.length){
      if (tray.every((v,k) => v === order[k])){ const pay = order.reduce((s,v) => s + MENU[v][2], 0) + Math.ceil(patience);
        coins += pay; served++; SC('✅ طلب صح! +' + pay + '🪙 (' + served + '/' + goal() + ')');
        if (served >= goal()){ if (level >= 5){ over = 1; SC('🏆 أفضل مطعم في المدينة! كسبت ' + coins + ' عملة'); }
          else { level++; served = 0; SC('🎉 يوم ' + level + ' — طلبات أطول وزبائن مستعجلة!'); } }
        newOrder(); }
      else { patience -= 6; tray = []; SC('❌ الطلب غلط! الزبون زعل (-6 ثواني)'); draw(); } }
  }, bar); b.style.fontSize = '30px'; });
  BT('🗑️ امسح الصينية', () => { tray = []; draw(); }, bar);
  function newOrder(){ const n = Math.min(6, 2 + level);
    order = Array.from({length:n}, () => RND(MENU.length)); tray = [];
    maxPat = patience = Math.max(16, 34 - level*3); draw(); }
  function draw(){ cust.innerHTML = 'زبون عاوز بالترتيب: <span style="font-size:36px">' +
      order.map(v => MENU[v][0]).join(' ') + '</span><br>⏰ صبره: ' + Math.ceil(patience) + 'ث ' +
      '▓'.repeat(Math.ceil(patience/maxPat*10));
    trayEl.innerHTML = tray.length ? tray.map(v => MENU[v][0]).join(' ') : '<small style="font-size:15px">الصينية فاضية — اضغط الأطباق بالترتيب</small>';
    if (!over) SC('اليوم ' + level + '/5   🪙 ' + coins + '   قدمت ' + served + '/' + goal() + '   ' + hearts(heartsN)); }
  setInterval(() => { if (over) return; patience -= .25;
    if (patience <= 0){ heartsN--;
      if (heartsN <= 0){ over = 1; SC('😡 الزبائن مشيوا! وصلت لليوم ' + level + ' وكسبت ' + coins); }
      else { SC('زبون مشي زعلان! فاضل ' + hearts(heartsN)); newOrder(); } }
    draw(); }, 250);
  newOrder();
  info('قدّم الأطباق بنفس ترتيب طلب الزبون قبل ما صبره يخلص. السرعة = بقشيش أكبر!');
  again();
},

/* ================= 22) Pizza maker orders ================= */
'pizza-maker'(){
  const TOPS = [['🧀','جبنة'],['🍅','طماطم'],['🫑','فلفل'],['🍄','مشروم'],['🫒','زيتون'],['🌽','ذرة'],['🧅','بصل'],['🍍','أناناس']];
  let level = 1, coins = 0, done = 0, heartsN = 3, order = new Set(), mine = new Set(), patience = 40, over = 0;
  const goal = () => 3 + level * 2;
  const [c,x] = CV(300,300);
  const cust = dv('font-size:19px;margin:6px');
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  const topBtns = TOPS.map(([e,name],i) => { const b = BT(e + ' ' + name, () => {
    if (over) return; mine.has(i) ? mine.delete(i) : mine.add(i); draw(); }, bar); return b; });
  BT('🔥 اخبز وقدّم', () => { if (over) return;
    const exact = mine.size === order.size && [...mine].every(v => order.has(v));
    if (exact){ const pay = 40 + order.size*18 + Math.ceil(patience); coins += pay; done++;
      SC('🍕 بيتزا مظبوطة! +' + pay + '🪙 (' + done + '/' + goal() + ')');
      if (done >= goal()){ if (level >= 5){ over = 1; SC('🏆 ملك البيتزا! كسبت ' + coins + ' عملة'); }
        else { level++; done = 0; SC('🎉 يوم ' + level + ' — إضافات أكتر!'); } }
      newOrder(); }
    else { patience -= 8; SC('❌ الإضافات مش مطابقة للطلب! (-8 ثواني)'); draw(); } }, bar);
  function newOrder(){ order = new Set(); const n = Math.min(7, 2 + level);
    while (order.size < n) order.add(RND(TOPS.length));
    mine = new Set(); patience = Math.max(22, 46 - level*4); draw(); }
  function draw(){ x.fillStyle = '#1c1917'; x.fillRect(0,0,300,300);
    x.fillStyle = '#d97706'; x.beginPath(); x.arc(150,150,128,0,7); x.fill();
    x.fillStyle = '#b91c1c'; x.beginPath(); x.arc(150,150,112,0,7); x.fill();
    x.fillStyle = '#fbbf24'; x.beginPath(); x.arc(150,150,104,0,7); x.fill();
    const spots = [[150,80],[210,120],[190,200],[110,210],[85,130],[150,150],[225,175],[120,95],[180,90],[95,175]];
    let si = 0;
    mine.forEach(i => { x.font = '34px serif';
      for (let k = 0; k < 3; k++){ const [sx,sy] = spots[(si*3+k) % spots.length]; x.fillText(TOPS[i][0], sx-17, sy+12); }
      si++; });
    cust.innerHTML = 'الزبون عاوز: <b>' + [...order].map(i => TOPS[i][0] + ' ' + TOPS[i][1]).join('، ') +
      '</b><br>⏰ ' + Math.ceil(patience) + 'ث';
    topBtns.forEach((b,i) => b.style.outline = mine.has(i) ? '3px solid #22c55e' : 'none');
    if (!over) SC('اليوم ' + level + '/5   🪙 ' + coins + '   بيتزا ' + done + '/' + goal() + '   ' + hearts(heartsN)); }
  setInterval(() => { if (over) return; patience -= .25;
    if (patience <= 0){ heartsN--;
      if (heartsN <= 0){ over = 1; SC('الزبائن مشيوا! وصلت لليوم ' + level); }
      else { SC('زبون مشي! ' + hearts(heartsN)); newOrder(); return; } }
    draw(); }, 250);
  newOrder();
  info('حط الإضافات المطلوبة بالظبط (اضغط للتشغيل/الإيقاف) وبعدين اخبز. لا زيادة ولا نقصان!');
  again();
},

/* ================= 23) Burger stack ================= */
'burger-stack'(){
  const [c,x] = CV(340,400), kd = keyset();
  const INGS = [['🥩','لحمة','#92400e'],['🧀','جبنة','#f59e0b'],['🍅','طماطم','#ef4444'],['🥬','خس','#22c55e'],['🧅','بصل','#e7e5e4'],['🥓','بيكون','#b91c1c'],['🍳','بيض','#fde68a']];
  let level = 1, coins = 0, done = 0, heartsN = 3, recipe = [], layer = 0, stack = [], cur = 0, slideX = 30, slideDir = 3.4,
      falling = null, patience = 45, over = 0, quality = 0;
  const goal = () => 2 + level * 2;
  const cust = dv('font-size:18px;margin:6px');
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  INGS.forEach(([e,name],i) => BT(e + ' ' + name, () => { cur = i; drawCust(); }, bar));
  function newOrder(){ const n = Math.min(7, 3 + level);
    recipe = Array.from({length:n}, () => RND(INGS.length)); layer = 0; stack = []; quality = 0;
    patience = Math.max(26, 52 - level*4); cur = recipe[0]; drawCust(); }
  function drawCust(){ cust.innerHTML = 'الطلب: ' + recipe.map((v,i) =>
      '<span style="opacity:' + (i < layer ? .35 : 1) + ';font-size:28px">' + INGS[v][0] + '</span>').join(' ') +
      '<br>الطبقة الجاية: <b>' + INGS[recipe[layer]][0] + ' ' + INGS[recipe[layer]][1] + '</b> — اخترتها: ' + INGS[cur][0] +
      ' &nbsp; ⏰ ' + Math.ceil(patience); }
  function drop(){ if (falling || over) return;
    falling = {x:slideX, y:56, ing:cur}; }
  c.onclick = drop;
  BT('⬇ نزّل الطبقة (مسافة)', drop);
  setInterval(() => { if (over) return;
    patience -= .016;
    if (patience <= 0){ heartsN--;
      if (heartsN <= 0){ over = 1; SC('الزبائن مشيوا! وصلت لليوم ' + level); }
      else { SC('زبون مشي جعان! ' + hearts(heartsN)); newOrder(); } }
    if (kd[' ']){ drop(); kd[' '] = 0; }
    slideX += slideDir * (1 + level*.12); if (slideX > 292 || slideX < 30) slideDir *= -1;
    const stackTop = 348 - stack.length * 26;
    if (falling){ falling.y += 7;
      if (falling.y >= stackTop - 12){
        const align = Math.abs(falling.x - 170);
        if (falling.ing !== recipe[layer]){ patience -= 7; SC('❌ طبقة غلط! المطلوب ' + INGS[recipe[layer]][1] + ' (-7 ثواني)'); }
        else if (align > 86){ patience -= 5; SC('😬 وقعت برا البرجر! قرّب من النص'); }
        else { stack.push({ing:falling.ing, x:falling.x}); layer++;
          quality += align < 22 ? 3 : align < 52 ? 2 : 1;
          if (layer >= recipe.length){ const pay = 50 + quality*14 + Math.ceil(patience);
            coins += pay; done++;
            SC('🍔 برجر كامل! جودة ' + quality + '/' + recipe.length*3 + ' — +' + pay + '🪙');
            if (done >= goal()){ if (level >= 5){ over = 1; SC('🏆 ملك البرجر! كسبت ' + coins); }
              else { level++; done = 0; SC('🎉 يوم ' + level + ' — برجر أطول وأسرع!'); } }
            newOrder(); }
          else { cur = recipe[layer]; drawCust(); } }
        falling = null; } }
    x.fillStyle = '#292524'; x.fillRect(0,0,340,400);
    x.fillStyle = '#44403c'; x.fillRect(40,352,260,14);
    x.font = '54px serif'; x.fillText('🍞', 140, 362);
    stack.forEach((s2,i) => { const y = 336 - i*26;
      x.fillStyle = INGS[s2.ing][2]; x.beginPath(); x.roundRect(s2.x-52, y-13, 104, 20, 9); x.fill();
      x.font = '24px serif'; x.fillText(INGS[s2.ing][0], s2.x-13, y+6); });
    x.strokeStyle = 'rgba(255,255,255,.35)'; x.setLineDash([5,6]);
    x.beginPath(); x.moveTo(170,40); x.lineTo(170,352); x.stroke(); x.setLineDash([]);
    const drawIng = (ix,iy,ing) => { x.fillStyle = INGS[ing][2]; x.beginPath(); x.roundRect(ix-52, iy-13, 104, 20, 9); x.fill();
      x.font = '24px serif'; x.fillText(INGS[ing][0], ix-13, iy+6); };
    if (falling) drawIng(falling.x, falling.y, falling.ing); else drawIng(slideX, 56, cur);
    x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(0,0,340,26); x.fillStyle = '#fff'; x.font = 'bold 14px sans-serif';
    x.fillText('اليوم ' + level + '/5   🪙 ' + coins + '   برجر ' + done + '/' + goal() + '   ' + hearts(heartsN), 8, 18);
  }, 16);
  setInterval(drawCust, 500);
  newOrder();
  info('ابنِ البرجر طبقة طبقة بالترتيب المطلوب: اختار المكوّن، واستنى لما يبقى فوق النص، واضغط الشاشة لتنزيله. الدقة = فلوس أكتر!');
  again();
},

/* ================= 24) Ice cream shop ================= */
'ice-cream-shop'(){
  const FLAV = [['🍓','فراولة','#f9a8d4'],['🍫','شوكولاتة','#92400e'],['🍦','فانيليا','#fef3c7'],['🥭','مانجو','#fbbf24'],['🫐','توت','#818cf8'],['🍵','ماتشا','#86efac']];
  const TOPS = [['🍒','كرز'],['🍪','بسكوت'],['🌈','رشات ملونة'],['🥜','مكسرات']];
  let level = 1, coins = 0, done = 0, heartsN = 3, order = [], orderTop = -1, mine = [], myTop = -1, patience = 40, over = 0;
  const goal = () => 3 + level * 2;
  const [c,x] = CV(300,340);
  const cust = dv('font-size:18px;margin:6px');
  const bar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  FLAV.forEach(([e,name],i) => BT(e + ' ' + name, () => { if (over || mine.length >= 5) return; mine.push(i); draw(); }, bar));
  const bar2 = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  TOPS.forEach(([e,name],i) => BT(e + ' ' + name, () => { myTop = myTop === i ? -1 : i; draw(); }, bar2));
  BT('↩ شيل آخر كورة', () => { mine.pop(); draw(); }, bar2);
  BT('✅ قدّم', () => { if (over) return;
    const exact = mine.length === order.length && mine.every((v,k) => v === order[k]) && myTop === orderTop;
    if (exact){ const pay = 35 + order.length*16 + Math.ceil(patience); coins += pay; done++;
      SC('🍦 آيس كريم مظبوط! +' + pay + '🪙 (' + done + '/' + goal() + ')');
      if (done >= goal()){ if (level >= 5){ over = 1; SC('🏆 ملك الآيس كريم! كسبت ' + coins); }
        else { level++; done = 0; SC('🎉 يوم ' + level + ' — كور أكتر!'); } }
      newOrder(); }
    else { patience -= 7; SC('❌ الطلب مش مطابق! راجع ترتيب الكور والإضافة (-7 ثواني)'); draw(); } }, bar2);
  function newOrder(){ const n = Math.min(5, 1 + level);
    order = Array.from({length:n}, () => RND(FLAV.length));
    orderTop = level >= 2 ? RND(TOPS.length) : -1;
    mine = []; myTop = -1; patience = Math.max(24, 46 - level*4); draw(); }
  function draw(){ x.fillStyle = '#fdf2f8'; x.fillRect(0,0,300,340);
    x.fillStyle = '#d97706'; x.beginPath(); x.moveTo(112,196); x.lineTo(188,196); x.lineTo(150,322); x.closePath(); x.fill();
    x.strokeStyle = '#92400e'; x.lineWidth = 2;
    for (let i = -3; i < 4; i++){ x.beginPath(); x.moveTo(150+i*12, 200); x.lineTo(150+i*4, 318); x.stroke(); }
    mine.forEach((f,i) => { const y = 172 - i*44;
      x.fillStyle = FLAV[f][2]; x.beginPath(); x.arc(150, y, 42, 0, 7); x.fill();
      x.font = '30px serif'; x.fillText(FLAV[f][0], 135, y+11); });
    if (myTop >= 0 && mine.length){ x.font = '36px serif'; x.fillText(TOPS[myTop][0], 132, 172 - (mine.length-1)*44 - 34); }
    cust.innerHTML = 'الطلب من تحت لفوق: <b>' + order.map(v => FLAV[v][0] + FLAV[v][1]).join(' ← ') + '</b>' +
      (orderTop >= 0 ? ' + ' + TOPS[orderTop][0] + TOPS[orderTop][1] : '') + '<br>⏰ ' + Math.ceil(patience) + 'ث';
    if (!over) SC('اليوم ' + level + '/5   🪙 ' + coins + '   قدمت ' + done + '/' + goal() + '   ' + hearts(heartsN)); }
  setInterval(() => { if (over) return; patience -= .25;
    if (patience <= 0){ heartsN--;
      if (heartsN <= 0){ over = 1; SC('الزبائن مشيوا! وصلت لليوم ' + level); }
      else { SC('زبون مشي! ' + hearts(heartsN)); newOrder(); return; } }
    draw(); }, 250);
  newOrder();
  info('ركّب كور الآيس كريم بنفس ترتيب الطلب (أول كورة تحت)، وحط الإضافة لو مطلوبة، وبعدين قدّم!');
  again();
},

/* ================= 25) Dress-up studio ================= */
'dress-up-studio'(){
  studioGame({
    title:'عميلة عاوزة إطلالة معينة — نفذي طلبها!',
    cats:[
      {key:'dress', label:'👗 لون الفستان', opts:[['#ec4899','وردي'],['#ef4444','أحمر'],['#3b82f6','أزرق'],['#a855f7','بنفسجي'],['#22c55e','أخضر'],['#f59e0b','ذهبي']]},
      {key:'pattern', label:'✨ نقشة الفستان', opts:[['plain','سادة'],['dots','نقط'],['stars','نجوم']]},
      {key:'hair', label:'💇‍♀️ لون الشعر', opts:[['#78350f','بني'],['#111827','أسود'],['#fbbf24','أشقر'],['#dc2626','أحمر'],['#ec4899','وردي']]},
      {key:'shoes', label:'👠 الحذاء', opts:[['#ef4444','أحمر'],['#111827','أسود'],['#f59e0b','ذهبي'],['#ffffff','أبيض'],['#ec4899','وردي']]},
      {key:'acc', label:'👜 الإكسسوار', opts:[['👑','تاج'],['🎀','فيونكة'],['👜','شنطة'],['🕶️','نظارة'],['📿','عقد']]},
      {key:'bg', label:'🌸 الخلفية', opts:[['#fbcfe8','وردية'],['#bae6fd','سماوية'],['#fef08a','صفراء'],['#bbf7d0','خضراء'],['#ddd6fe','بنفسجية']]}],
    defaults:{dress:'#ec4899', pattern:'plain', hair:'#78350f', shoes:'#ef4444', acc:'🎀', bg:'#fbcfe8'},
    draw(x,s){ x.fillStyle = s.bg; x.fillRect(0,0,320,360);
      x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(0,306,320,54);
      x.font = '30px serif'; x.fillText('✨', 26, 52); x.fillText('✨', 262, 84); x.fillText('🌸', 272, 300);
      // legs + shoes
      x.strokeStyle = '#f2c29b'; x.lineWidth = 13; x.lineCap = 'round';
      x.beginPath(); x.moveTo(146,252); x.lineTo(140,312); x.moveTo(176,252); x.lineTo(184,312); x.stroke();
      x.fillStyle = s.shoes; x.beginPath(); x.ellipse(136,318,17,8,0,0,7); x.ellipse(188,318,17,8,0,0,7); x.fill();
      // dress
      x.fillStyle = s.dress; x.beginPath();
      x.moveTo(138,128); x.lineTo(184,128); x.lineTo(222,262); x.quadraticCurveTo(161,282,100,262); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.85)';
      if (s.pattern === 'dots') for (let i = 0; i < 14; i++){ x.beginPath(); x.arc(122 + (i*37)%82, 158 + (i*29)%96, 5, 0, 7); x.fill(); }
      if (s.pattern === 'stars'){ x.font = '17px serif'; for (let i = 0; i < 9; i++) x.fillText('⭐', 116 + (i*41)%88, 168 + (i*31)%92); }
      x.fillStyle = s.dress; x.beginPath(); x.roundRect(134,116,54,34,12); x.fill();
      // arms
      x.strokeStyle = '#f2c29b'; x.lineWidth = 11;
      x.beginPath(); x.moveTo(140,132); x.lineTo(104,196); x.moveTo(182,132); x.lineTo(218,196); x.stroke();
      // hair back + head
      x.fillStyle = s.hair; x.beginPath(); x.ellipse(161,92,40,58,0,0,7); x.fill();
      x.fillStyle = '#f6cfa5'; x.beginPath(); x.arc(161,82,31,0,7); x.fill();
      x.fillStyle = s.hair; x.beginPath(); x.arc(161,66,32,Math.PI,0); x.fill();
      x.fillRect(129,58,10,66); x.fillRect(183,58,10,66);
      // face
      x.fillStyle = '#111'; x.beginPath(); x.arc(150,82,3.4,0,7); x.arc(172,82,3.4,0,7); x.fill();
      x.strokeStyle = '#be123c'; x.lineWidth = 3; x.beginPath(); x.arc(161,92,9,.15*Math.PI,.85*Math.PI); x.stroke();
      x.fillStyle = 'rgba(244,114,182,.55)'; x.beginPath(); x.arc(140,94,7,0,7); x.arc(182,94,7,0,7); x.fill();
      x.font = '36px serif';
      if (s.acc === '👑') x.fillText('👑', 143, 44);
      else if (s.acc === '🎀') x.fillText('🎀', 182, 56);
      else if (s.acc === '👜') x.fillText('👜', 204, 222);
      else if (s.acc === '🕶️') x.fillText('🕶️', 141, 92);
      else x.fillText('📿', 143, 130);
    }});
},

/* ================= 26) Makeup studio ================= */
'makeup-studio'(){
  studioGame({
    title:'عميلة عاوزة مكياج معين — نفذي طلبها!',
    cats:[
      {key:'shadow', label:'👁️ ظل العيون', opts:[['#a855f7','بنفسجي'],['#3b82f6','أزرق'],['#ec4899','وردي'],['#f59e0b','ذهبي'],['#22c55e','أخضر']]},
      {key:'lip', label:'💄 الروج', opts:[['#dc2626','أحمر'],['#ec4899','وردي'],['#9d174d','عنابي'],['#f97316','برتقالي'],['#a855f7','بنفسجي']]},
      {key:'blush', label:'🌸 أحمر الخدود', opts:[['#f9a8d4','وردي فاتح'],['#f472b6','وردي'],['#fb923c','خوخي'],['#e11d48','قوي']]},
      {key:'hair', label:'💇‍♀️ لون الشعر', opts:[['#78350f','بني'],['#111827','أسود'],['#fbbf24','أشقر'],['#dc2626','أحمر'],['#38bdf8','أزرق']]},
      {key:'ear', label:'💎 الحلق', opts:[['💎','ألماس'],['⭐','نجوم'],['🌸','ورد'],['🦋','فراشات'],['❤️','قلوب']]},
      {key:'bg', label:'🎨 الخلفية', opts:[['#fdf2f8','وردية'],['#ede9fe','بنفسجية'],['#fef9c3','صفراء'],['#dbeafe','زرقاء']]}],
    defaults:{shadow:'#a855f7', lip:'#dc2626', blush:'#f9a8d4', hair:'#78350f', ear:'💎', bg:'#fdf2f8'},
    draw(x,s){ x.fillStyle = s.bg; x.fillRect(0,0,320,360);
      x.font = '34px serif'; x.fillText('💄', 22, 56); x.fillText('✨', 266, 66); x.fillText('🪞', 262, 322);
      x.fillStyle = s.hair; x.beginPath(); x.ellipse(160,178,104,150,0,0,7); x.fill();
      x.fillStyle = '#f6cfa5'; x.beginPath(); x.ellipse(160,176,82,102,0,0,7); x.fill();
      x.fillStyle = s.hair; x.beginPath(); x.arc(160,104,84,Math.PI*1.02,Math.PI*1.98); x.fill();
      x.fillRect(76,92,20,150); x.fillRect(224,92,20,150);
      // eyeshadow
      x.fillStyle = s.shadow; x.globalAlpha = .75;
      x.beginPath(); x.ellipse(126,158,25,14,-.15,Math.PI,0); x.fill();
      x.beginPath(); x.ellipse(194,158,25,14,.15,Math.PI,0); x.fill(); x.globalAlpha = 1;
      // eyes + lashes
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(126,166,19,11,0,0,7); x.ellipse(194,166,19,11,0,0,7); x.fill();
      x.fillStyle = '#111'; x.beginPath(); x.arc(126,166,6.5,0,7); x.arc(194,166,6.5,0,7); x.fill();
      x.strokeStyle = '#111'; x.lineWidth = 3.4; x.lineCap = 'round';
      [[107,160],[113,153],[145,160],[175,160],[207,153],[213,160]].forEach(([lx,ly],i) => {
        x.beginPath(); x.moveTo(lx,ly); x.lineTo(lx + (i%3-1)*5, ly-9); x.stroke(); });
      // brows
      x.lineWidth = 5; x.strokeStyle = '#57351d';
      x.beginPath(); x.arc(126,146,21,Math.PI*1.15,Math.PI*1.8); x.stroke();
      x.beginPath(); x.arc(194,146,21,Math.PI*1.2,Math.PI*1.85); x.stroke();
      // blush + nose + lips
      x.fillStyle = s.blush; x.globalAlpha = .65;
      x.beginPath(); x.ellipse(104,212,21,13,-.3,0,7); x.ellipse(216,212,21,13,.3,0,7); x.fill(); x.globalAlpha = 1;
      x.strokeStyle = '#d99a68'; x.lineWidth = 3; x.beginPath(); x.moveTo(160,182); x.lineTo(154,206); x.quadraticCurveTo(160,212,168,207); x.stroke();
      x.fillStyle = s.lip; x.beginPath();
      x.ellipse(146,240,17,9,-.25,0,7); x.ellipse(174,240,17,9,.25,0,7); x.fill();
      x.beginPath(); x.ellipse(160,248,22,9,0,0,Math.PI); x.fill();
      x.font = '27px serif'; x.fillText(s.ear, 66, 238); x.fillText(s.ear, 228, 238);
      x.fillStyle = '#ec4899'; x.beginPath(); x.roundRect(112,318,96,42,16); x.fill();
    }});
},

/* ================= 27) Hair salon ================= */
'hair-salon'(){
  studioGame({
    title:'عميلة عاوزة تسريحة معينة — نفذي طلبها!',
    cats:[
      {key:'style', label:'💇‍♀️ التسريحة', opts:[['long','شعر طويل'],['short','قصير'],['bun','كعكة'],['braids','ضفائر'],['curly','مجعّد']]},
      {key:'hair', label:'🎨 لون الشعر', opts:[['#78350f','بني'],['#111827','أسود'],['#fbbf24','أشقر'],['#dc2626','أحمر'],['#ec4899','وردي'],['#38bdf8','أزرق']]},
      {key:'clip', label:'🎀 إكسسوار الشعر', opts:[['🎀','فيونكة'],['🌸','وردة'],['⭐','نجمة'],['🦋','فراشة'],['👑','تاج']]},
      {key:'dress', label:'👗 لون الفستان', opts:[['#ec4899','وردي'],['#3b82f6','أزرق'],['#a855f7','بنفسجي'],['#22c55e','أخضر'],['#f59e0b','أصفر']]},
      {key:'bg', label:'🏠 خلفية الصالون', opts:[['#fdf2f8','وردية'],['#ecfeff','سماوية'],['#fefce8','صفراء'],['#f0fdf4','خضراء']]}],
    defaults:{style:'long', hair:'#78350f', clip:'🎀', dress:'#ec4899', bg:'#fdf2f8'},
    draw(x,s){ x.fillStyle = s.bg; x.fillRect(0,0,320,360);
      x.font = '32px serif'; x.fillText('✂️', 24, 54); x.fillText('🪮', 264, 58); x.fillText('🧴', 270, 318);
      // body/dress
      x.fillStyle = s.dress; x.beginPath(); x.moveTo(126,268); x.lineTo(194,268); x.lineTo(222,360); x.lineTo(98,360); x.closePath(); x.fill();
      x.strokeStyle = '#f2c29b'; x.lineWidth = 12; x.lineCap = 'round';
      x.beginPath(); x.moveTo(132,282); x.lineTo(102,332); x.moveTo(188,282); x.lineTo(218,332); x.stroke();
      // hair behind
      x.fillStyle = s.hair;
      if (s.style === 'long'){ x.beginPath(); x.ellipse(160,176,72,124,0,0,7); x.fill(); }
      if (s.style === 'braids'){ x.beginPath(); x.ellipse(160,140,66,72,0,0,7); x.fill();
        for (let i = 0; i < 6; i++){ x.beginPath(); x.arc(98 - (i%2)*7, 196 + i*22, 15, 0, 7); x.fill();
          x.beginPath(); x.arc(222 + (i%2)*7, 196 + i*22, 15, 0, 7); x.fill(); } }
      if (s.style === 'curly'){ for (let i = 0; i < 16; i++){ const a = i/16*Math.PI*2;
          x.beginPath(); x.arc(160 + Math.cos(a)*64, 150 + Math.sin(a)*72, 27, 0, 7); x.fill(); } }
      // face
      x.fillStyle = '#f6cfa5'; x.beginPath(); x.ellipse(160,168,54,66,0,0,7); x.fill();
      x.fillStyle = s.hair;
      if (s.style === 'short'){ x.beginPath(); x.arc(160,140,60,Math.PI*.95,Math.PI*2.05); x.fill();
        x.fillRect(100,128,13,52); x.fillRect(207,128,13,52); }
      else if (s.style === 'bun'){ x.beginPath(); x.arc(160,72,29,0,7); x.fill();
        x.beginPath(); x.arc(160,138,58,Math.PI,0); x.fill(); }
      else { x.beginPath(); x.arc(160,136,58,Math.PI*1.02,Math.PI*1.98); x.fill(); }
      x.fillStyle = '#111'; x.beginPath(); x.arc(141,168,4,0,7); x.arc(179,168,4,0,7); x.fill();
      x.strokeStyle = '#be123c'; x.lineWidth = 3.4; x.beginPath(); x.arc(160,188,13,.15*Math.PI,.85*Math.PI); x.stroke();
      x.fillStyle = 'rgba(244,114,182,.55)'; x.beginPath(); x.arc(128,190,9,0,7); x.arc(192,190,9,0,7); x.fill();
      x.font = '38px serif';
      x.fillText(s.clip, s.style === 'bun' ? 186 : 198, s.style === 'bun' ? 84 : 104);
    }});
},

/* ================= 28) Nail studio ================= */
'nail-studio'(){
  studioGame({
    title:'عميلة عاوزة طلاء أظافر معين — نفذي طلبها!',
    cats:[
      {key:'polish', label:'💅 لون الطلاء', opts:[['#ef4444','أحمر'],['#ec4899','وردي'],['#a855f7','بنفسجي'],['#3b82f6','أزرق'],['#22c55e','أخضر'],['#111827','أسود'],['#f59e0b','ذهبي']]},
      {key:'pattern', label:'✨ النقشة', opts:[['plain','سادة'],['dots','نقط بيضاء'],['hearts','قلوب'],['stars','نجوم'],['glitter','لمعة']]},
      {key:'ring', label:'💍 الخاتم', opts:[['💎','ألماس'],['❤️','قلب'],['⭐','نجمة'],['🌸','وردة'],['🦋','فراشة']]},
      {key:'bracelet', label:'📿 السوار', opts:[['#f59e0b','ذهبي'],['#e5e7eb','فضي'],['#ec4899','وردي'],['#38bdf8','أزرق']]},
      {key:'bg', label:'🎨 الخلفية', opts:[['#fdf2f8','وردية'],['#ede9fe','بنفسجية'],['#ecfeff','سماوية'],['#fef9c3','صفراء']]}],
    defaults:{polish:'#ef4444', pattern:'plain', ring:'💎', bracelet:'#f59e0b', bg:'#fdf2f8'},
    draw(x,s){ x.fillStyle = s.bg; x.fillRect(0,0,320,360);
      x.font = '34px serif'; x.fillText('💅', 22, 54); x.fillText('✨', 268, 60); x.fillText('🌸', 266, 326);
      const fingers = [[62,150,34,150],[112,104,36,196],[164,88,38,212],[216,108,36,192],[264,168,32,118]];
      // palm
      x.fillStyle = '#f2c29b'; x.beginPath(); x.roundRect(52,238,228,122,42); x.fill();
      fingers.forEach(([fx,fy,fw,fh],i) => { x.fillStyle = '#f2c29b';
        x.beginPath(); x.roundRect(fx, fy, fw, fh, fw/2); x.fill();
        // nail
        const nx = fx + fw/2, ny = fy + 24;
        x.fillStyle = s.polish; x.beginPath(); x.ellipse(nx, ny, fw*.36, 21, 0, 0, 7); x.fill();
        x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(nx-5, ny-8, 4, 8, -.4, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.font = '13px serif';
        if (s.pattern === 'dots'){ x.beginPath(); x.arc(nx-5,ny+2,2.6,0,7); x.arc(nx+6,ny+8,2.6,0,7); x.arc(nx+4,ny-7,2.6,0,7); x.fill(); }
        if (s.pattern === 'hearts') x.fillText('🤍', nx-8, ny+6);
        if (s.pattern === 'stars') x.fillText('⭐', nx-8, ny+6);
        if (s.pattern === 'glitter'){ x.font = '11px serif'; x.fillText('✨', nx-8, ny+4); } });
      // ring on ring finger (index 3)
      x.font = '30px serif'; x.fillText(s.ring, 218, 238);
      // bracelet
      x.strokeStyle = s.bracelet; x.lineWidth = 11;
      x.beginPath(); x.moveTo(58,338); x.quadraticCurveTo(160,362,262,338); x.stroke();
      x.fillStyle = s.bracelet; for (let i = 0; i < 7; i++){ x.beginPath(); x.arc(76+i*28, 344 - Math.abs(i-3)*-2, 6, 0, 7); x.fill(); }
    }});
},

/* ================= 29) Coloring book: multiple pages ================= */
'coloring-book'(){
  const [c,x] = CV(360,340);
  const paint = document.createElement('canvas'); paint.width = 360; paint.height = 340;
  const px = paint.getContext('2d');
  const PAGES = [
    {name:'🦋 فراشة', draw(){ x.beginPath(); x.ellipse(112,138,72,52,-.5,0,7); x.stroke();
        x.beginPath(); x.ellipse(248,138,72,52,.5,0,7); x.stroke();
        x.beginPath(); x.ellipse(124,232,58,42,.45,0,7); x.stroke();
        x.beginPath(); x.ellipse(236,232,58,42,-.45,0,7); x.stroke();
        x.beginPath(); x.ellipse(180,190,17,78,0,0,7); x.stroke();
        x.beginPath(); x.arc(180,102,22,0,7); x.stroke();
        x.beginPath(); x.moveTo(168,86); x.quadraticCurveTo(140,44,118,50);
        x.moveTo(192,86); x.quadraticCurveTo(220,44,242,50); x.stroke();
        x.beginPath(); x.arc(112,138,20,0,7); x.arc(248,138,20,0,7); x.stroke(); }},
    {name:'🐠 سمكة', draw(){ x.beginPath(); x.ellipse(168,180,104,66,0,0,7); x.stroke();
        x.beginPath(); x.moveTo(264,180); x.lineTo(332,116); x.lineTo(332,244); x.closePath(); x.stroke();
        x.beginPath(); x.arc(118,162,11,0,7); x.stroke();
        x.beginPath(); x.arc(176,196,34,.2,2.4); x.stroke();
        x.beginPath(); x.moveTo(150,122); x.quadraticCurveTo(196,84,232,120); x.stroke();
        [70,104,292].forEach((bx,i) => { x.beginPath(); x.arc(bx, 70 - i*8 + (i===2?190:0), 13 - i*2, 0, 7); x.stroke(); }); }},
    {name:'🏠 بيت', draw(){ x.strokeRect(96,168,168,128);
        x.beginPath(); x.moveTo(76,172); x.lineTo(180,78); x.lineTo(284,172); x.closePath(); x.stroke();
        x.strokeRect(156,224,48,72); x.beginPath(); x.arc(194,262,4,0,7); x.stroke();
        x.strokeRect(112,192,36,36); x.strokeRect(216,192,36,36);
        x.beginPath(); x.arc(302,62,27,0,7); x.stroke();
        x.beginPath(); x.moveTo(52,296); x.lineTo(52,238); x.stroke();
        x.beginPath(); x.arc(52,214,32,0,7); x.stroke();
        x.beginPath(); x.moveTo(0,300); x.lineTo(360,300); x.stroke(); }},
    {name:'🌻 وردة', draw(){ for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2;
          x.beginPath(); x.ellipse(180+Math.cos(a)*58, 132+Math.sin(a)*58, 34, 22, a, 0, 7); x.stroke(); }
        x.beginPath(); x.arc(180,132,38,0,7); x.stroke();
        x.beginPath(); x.arc(166,124,4,0,7); x.arc(194,124,4,0,7); x.stroke();
        x.beginPath(); x.arc(180,140,15,.15*Math.PI,.85*Math.PI); x.stroke();
        x.beginPath(); x.moveTo(180,170); x.quadraticCurveTo(172,238,180,306); x.stroke();
        x.beginPath(); x.ellipse(138,242,34,15,-.6,0,7); x.stroke();
        x.beginPath(); x.ellipse(224,266,34,15,.6,0,7); x.stroke(); }},
    {name:'🚀 صاروخ', draw(){ x.beginPath(); x.moveTo(180,34);
        x.quadraticCurveTo(238,110,230,216); x.lineTo(130,216); x.quadraticCurveTo(122,110,180,34); x.stroke();
        x.beginPath(); x.arc(180,128,27,0,7); x.stroke();
        x.beginPath(); x.moveTo(132,196); x.lineTo(84,272); x.lineTo(136,262); x.stroke();
        x.beginPath(); x.moveTo(228,196); x.lineTo(276,272); x.lineTo(224,262); x.stroke();
        x.beginPath(); x.moveTo(152,262); x.quadraticCurveTo(180,332,208,262); x.stroke();
        [[62,70],[300,60],[322,150],[44,180]].forEach(([sx,sy]) => {
          x.beginPath(); x.moveTo(sx,sy-15); x.lineTo(sx+5,sy-4); x.lineTo(sx+16,sy); x.lineTo(sx+5,sy+5);
          x.lineTo(sx,sy+16); x.lineTo(sx-5,sy+5); x.lineTo(sx-16,sy); x.lineTo(sx-5,sy-4); x.closePath(); x.stroke(); }); }},
    {name:'🐱 قطة', draw(){ x.beginPath(); x.arc(180,178,96,0,7); x.stroke();
        x.beginPath(); x.moveTo(104,118); x.lineTo(92,42); x.lineTo(162,84); x.stroke();
        x.beginPath(); x.moveTo(256,118); x.lineTo(268,42); x.lineTo(198,84); x.stroke();
        x.beginPath(); x.ellipse(142,166,13,18,0,0,7); x.ellipse(218,166,13,18,0,0,7); x.stroke();
        x.beginPath(); x.moveTo(168,206); x.lineTo(192,206); x.lineTo(180,220); x.closePath(); x.stroke();
        x.beginPath(); x.arc(166,226,15,.1*Math.PI,.9*Math.PI); x.arc(196,226,15,.1*Math.PI,.9*Math.PI); x.stroke();
        [[70,196,128,206],[74,228,128,220],[290,196,232,206],[286,228,232,220]].forEach(([a,b,cc,d]) => {
          x.beginPath(); x.moveTo(a,b); x.lineTo(cc,d); x.stroke(); }); }}];
  let page = 0, col = '#ef4444', brush = 16, down = false, cells = new Set(), best = PAGES.map(() => 0), stars = 0;
  const pageBar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin:6px 0');
  const pageBtns = PAGES.map((p,i) => BT(p.name, () => { page = i; clearPage(); }, pageBar));
  const palBar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap');
  ['#ef4444','#f97316','#f59e0b','#22c55e','#38bdf8','#3b82f6','#a855f7','#ec4899','#92400e','#111827','#ffffff'].forEach(cl => {
    const b = BT('●', () => col = cl, palBar);
    b.style.cssText += ';background:' + cl + ';color:' + cl + ';border:2px solid #fff3;width:42px;height:42px;font-size:20px'; });
  const toolBar = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;margin-top:5px');
  BT('🖌️ فرشاة صغيرة', () => brush = 9, toolBar);
  BT('🖍️ فرشاة كبيرة', () => brush = 24, toolBar);
  BT('🧽 ممحاة', () => col = '#ffffff', toolBar);
  BT('🗑️ امسح الصفحة', () => clearPage(), toolBar);
  function clearPage(){ px.fillStyle = '#fff'; px.fillRect(0,0,360,340); cells = new Set(); render(); }
  function render(){ x.fillStyle = '#fff'; x.fillRect(0,0,360,340); x.drawImage(paint,0,0);
    x.strokeStyle = '#1f2937'; x.lineWidth = 4; x.lineJoin = 'round'; PAGES[page].draw();
    const pct = Math.min(100, cells.size / 260 * 100 | 0);
    pageBtns.forEach((b,i) => b.style.outline = i === page ? '3px solid #fff' : 'none');
    SC('صفحة ' + PAGES[page].name + ' — لوّنت ' + pct + '%' + (pct >= 60 ? ' 🌟 جميلة جدًا!' : '') +
       '   ⭐ نجومك: ' + stars + '/6'); }
  function dab(e){ const [mx,my] = ptr(c,e,360,340);
    px.fillStyle = col; px.beginPath(); px.arc(mx,my,brush,0,7); px.fill();
    if (col !== '#ffffff') for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++)
      cells.add(((my/20|0)+gy)*18 + (mx/20|0)+gx);
    const pct = Math.min(100, cells.size / 260 * 100 | 0);
    if (pct >= 60 && best[page] < 60){ best[page] = pct; stars = best.filter(v => v >= 60).length;
      SC('🌟 برافو! خلصت صفحة ' + PAGES[page].name + ' — نجومك ' + stars + '/6'); }
    render(); }
  c.onpointerdown = e => { down = true; dab(e); };
  c.onpointermove = e => { if (down) dab(e); };
  addEventListener('pointerup', () => down = false);
  c.ontouchmove = e => e.preventDefault();
  clearPage();
  info('اختار صفحة ولون ولوّن بإصبعك أو الماوس. لوّن 60% من كل صفحة عشان تجمع الـ6 نجوم ⭐');
  again();
},

/* ================= 30) Kids counting levels ================= */
'counting-kids'(){
  const THINGS = ['🍎','⭐','🐥','🎈','🍓','🦋','🚗','🍩'];
  quizGame({ icon:'🔢', make(L){
    const max = [5,9,12,16,20][L-1], e = pick(THINGS);
    if (L >= 3 && Math.random() < .4){ // sequence / one more
      const start = 2 + RND(max - 4), step = L >= 5 ? pick([2,5,10]) : 1;
      const seq = [start, start+step, start+2*step, start+3*step];
      const hide = 1 + RND(3), ans = seq[hide];
      return { q:'إيه الرقم الناقص؟<div style="font-size:40px;font-weight:800">' +
          seq.map((v,i) => i === hide ? '❓' : v).join(' ، ') + '</div>',
        opts:optsOf(ans, [ans+step, ans-step, ans+1, ans+2, ans-1].filter(v => v >= 0)) };
    }
    if (L >= 4 && Math.random() < .35){ const a = 3 + RND(12), b = 3 + RND(12);
      if (a === b) return this.make(L);
      const ans = Math.max(a,b);
      return { q:'أنهي مجموعة أكبر؟<div style="font-size:30px;line-height:1.5">' + e.repeat(a) +
          '<br>ولا<br>' + '🍇'.repeat(b) + '</div>',
        opts:[a,b], answer:ans, labels:{[a]:a + ' ' + e, [b]:b + ' 🍇'} };
    }
    const n = 1 + RND(max);
    return { q:'عدّ كويس... فيه كام؟<div style="font-size:' + (n > 12 ? 34 : 44) + 'px;line-height:1.35">' + e.repeat(n) + '</div>',
      opts:optsOf(n, [n+1, n-1, n+2, n+3].filter(v => v >= 1)) };
  }});
},

/* ================= 31) Kids shapes levels ================= */
'shapes-kids'(){
  const SHAPES = [['دائرة','🔴',0],['مربع','🟦',4],['مثلث','🔺',3],['نجمة','⭐',5],['قلب','❤️',0],
                  ['مستطيل','🟩',4],['معيّن','🔷',4],['سداسي','⬡',6]];
  quizGame({ icon:'🔺', make(L){
    const s = pick(SHAPES);
    if (L === 1) return { q:'فين الـ<b>' + s[0] + '</b>؟', opts:optsOf(s[1], SHAPES.map(v => v[1])), big:1 };
    if (L === 2) return { q:'الشكل ده اسمه إيه؟<div style="font-size:84px">' + s[1] + '</div>',
      opts:optsOf(s[0], SHAPES.map(v => v[0])) };
    if (L === 3){ const withSides = SHAPES.filter(v => v[2] > 0), t = pick(withSides);
      return { q:'<div style="font-size:84px">' + t[1] + '</div>الـ' + t[0] + ' ليه كام ضلع؟',
        opts:optsOf(t[2], [3,4,5,6,8]) }; }
    if (L === 4){ const objs = [['عجلة العربية 🚗','دائرة'],['باب الأوضة 🚪','مستطيل'],['شريحة البيتزا 🍕','مثلث'],
        ['نافذة مربعة 🪟','مربع'],['علامة قف 🛑','سداسي'],['طيارة ورق 🪁','معيّن']];
      const o = pick(objs);
      return { q:o[0] + '<br>شكله أقرب لإيه؟', opts:optsOf(o[1], SHAPES.map(v => v[0])) }; }
    const withSides = SHAPES.filter(v => v[2] > 0);
    let a = pick(withSides), b = pick(withSides);
    if (a[2] === b[2]) return this.make(L);
    const ans = a[2] > b[2] ? a : b;
    return { q:'أنهي شكل ليه أضلاع أكتر؟<div style="font-size:64px">' + a[1] + ' &nbsp; ' + b[1] + '</div>',
      opts:[a[0], b[0]], answer:ans[0], labels:{[a[0]]:a[1] + ' ' + a[0], [b[0]]:b[1] + ' ' + b[0]} };
  }});
},

/* ================= 32) Arabic letters kids ================= */
'arabic-letters-kids'(){
  const WORDS = [['أسد','🦁'],['بطة','🦆'],['تفاح','🍎'],['ثعلب','🦊'],['جمل','🐪'],['حصان','🐴'],['خروف','🐑'],
    ['دجاجة','🐔'],['ذئب','🐺'],['رمان','🍎'],['زرافة','🦒'],['سمكة','🐠'],['شمس','☀️'],['صقر','🦅'],['ضفدع','🐸'],
    ['طيارة','✈️'],['ظبي','🦌'],['عصفور','🐦'],['غيمة','☁️'],['فيل','🐘'],['قمر','🌙'],['كتاب','📖'],['ليمون','🍋'],
    ['موز','🍌'],['نجمة','⭐'],['هدهد','🐦'],['وردة','🌹'],['يد','✋']];
  const LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'.split('');
  quizGame({ icon:'🔤', make(L){
    const [word, e] = pick(WORDS);
    if (L === 1){ const letter = pick(LETTERS);
      return { q:'دوس على حرف<div style="font-size:76px;font-weight:800">' + letter + '</div>',
        opts:optsOf(letter, LETTERS), big:1 }; }
    if (L === 2) return { q:'<div style="font-size:76px">' + e + '</div>' + word + ' بتبدأ بحرف إيه؟',
      opts:optsOf(word[0], LETTERS), big:1 };
    if (L === 3){ const i = 1 + RND(word.length - 1);
      const shown = word.split('').map((ch,k) => k === i ? 'ـ❓ـ' : ch).join('');
      return { q:'<div style="font-size:64px">' + e + '</div>إيه الحرف الناقص؟<div style="font-size:44px;font-weight:800">' + shown + '</div>',
        opts:optsOf(word[i], LETTERS), big:1 }; }
    if (L === 4) return { q:'أنهي كلمة بتبدأ بحرف <b style="font-size:34px">' + word[0] + '</b>؟',
      opts:optsOf(word, WORDS.map(w => w[0])) };
    return { q:'<div style="font-size:64px">' + e + '</div>' + word + ' بتنتهي بحرف إيه؟',
      opts:optsOf(word[word.length-1], LETTERS), big:1 };
  }});
},

/* ================= 33) Colors kids ================= */
'colors-kids'(){
  const COLORS = [['أحمر','#ef4444'],['أزرق','#3b82f6'],['أخضر','#22c55e'],['أصفر','#eab308'],
                  ['برتقالي','#f97316'],['بنفسجي','#a855f7'],['وردي','#ec4899'],['بني','#92400e'],['أسود','#111827'],['أبيض','#f8fafc']];
  const MIX = [[['أحمر','أزرق'],'بنفسجي'],[['أصفر','أزرق'],'أخضر'],[['أحمر','أصفر'],'برتقالي'],
               [['أحمر','أبيض'],'وردي'],[['أسود','أبيض'],'رمادي']];
  const OBJS = [['الموز 🍌','أصفر'],['الفراولة 🍓','أحمر'],['السما ☀️','أزرق'],['العشب 🌿','أخضر'],
                ['البرتقالة 🍊','برتقالي'],['الباذنجان 🍆','بنفسجي'],['الشوكولاتة 🍫','بني'],['التلج ❄️','أبيض']];
  const swatch = name => { const c = COLORS.find(v => v[0] === name); return c ? c[1] : '#9ca3af'; };
  quizGame({ icon:'🎨', make(L){
    if (L >= 4 && Math.random() < .6){ const m = pick(MIX);
      const names = [...COLORS.map(v => v[0]), 'رمادي'];
      return { q:'لو خلطنا <b>' + m[0][0] + '</b> مع <b>' + m[0][1] + '</b> يطلع لون إيه؟ 🎨',
        opts:optsOf(m[1], names), swatches:1 }; }
    if (L >= 3 && Math.random() < .5){ const o = pick(OBJS);
      return { q:o[0] + '<br>لونه إيه؟', opts:optsOf(o[1], COLORS.map(v => v[0])), swatches:1 }; }
    const c = pick(COLORS);
    if (L === 1) return { q:'فين اللون الـ<b>' + c[0] + '</b>؟',
      opts:optsOf(c[0], COLORS.map(v => v[0])), swatches:1, hideLabel:1 };
    return { q:'اللون ده اسمه إيه؟<div style="width:110px;height:110px;border-radius:50%;margin:12px auto;background:' +
        c[1] + ';border:4px solid #fff5"></div>',
      opts:optsOf(c[0], COLORS.map(v => v[0])), swatches:1 };
  }, swatch });
},

/* ================= 34) Animal sounds quiz ================= */
'animal-sounds-quiz'(){
  const ANIMALS = [
    {e:'🐱', n:'قطة', s:'مياو مياو', food:'سمك ولبن 🐟', home:'البيت 🏠'},
    {e:'🐶', n:'كلب', s:'هوهو هوهو', food:'عظم ولحم 🦴', home:'البيت 🏠'},
    {e:'🐮', n:'بقرة', s:'موووو', food:'عشب أخضر 🌿', home:'المزرعة 🚜'},
    {e:'🦆', n:'بطة', s:'كاك كاك', food:'حبوب 🫘', home:'البحيرة 💧'},
    {e:'🦁', n:'أسد', s:'زئيررر', food:'لحم 🥩', home:'الغابة 🌳'},
    {e:'🐸', n:'ضفدع', s:'نقيق نقيق', food:'ذباب 🪰', home:'البركة 💧'},
    {e:'🐑', n:'خروف', s:'ماء ماء', food:'عشب 🌿', home:'المزرعة 🚜'},
    {e:'🐴', n:'حصان', s:'صهيل', food:'جزر وتبن 🥕', home:'الإسطبل 🐎'},
    {e:'🐵', n:'قرد', s:'أو أو آه آه', food:'موز 🍌', home:'الغابة 🌳'},
    {e:'🦉', n:'بومة', s:'هوو هوو', food:'فئران 🐭', home:'الشجرة بالليل 🌙'},
    {e:'🐝', n:'نحلة', s:'طنين زززز', food:'رحيق الورد 🌸', home:'الخلية 🍯'},
    {e:'🐘', n:'فيل', s:'نهيق بوق', food:'فاكهة وأوراق 🍌', home:'الغابة 🌳'}];
  quizGame({ icon:'🦁', make(L){
    const a = pick(ANIMALS);
    const emojis = optsOf(a.e, ANIMALS.map(v => v.e));
    if (L <= 2) return { q:'مين بيقول<div style="font-size:44px;font-weight:800">«' + a.s + '»</div>',
      opts:emojis, big:1, speak:a.s };
    if (L === 3) return { q:'<div style="font-size:76px">' + a.e + '</div>الـ' + a.n + ' بياكل إيه؟',
      opts:optsOf(a.food, ANIMALS.map(v => v.food)) };
    if (L === 4) return { q:'<div style="font-size:76px">' + a.e + '</div>الـ' + a.n + ' عايش فين؟',
      opts:optsOf(a.home, [...new Set(ANIMALS.map(v => v.home))]) };
    return { q:'صوت الـ' + a.n + ' ' + a.e + ' اسمه/شكله إيه؟',
      opts:optsOf(a.s, ANIMALS.map(v => v.s)) };
  }});
},

/* ================= 35) Addition & subtraction levels ================= */
'math-add-sub'(){
  quizGame({ icon:'➕', make(L){
    const ranges = [[1,9],[5,25],[15,60],[35,120],[80,400]][L-1];
    const a = ranges[0] + RND(ranges[1] - ranges[0]), b = ranges[0] + RND(ranges[1] - ranges[0]);
    const kind = Math.random();
    if (L >= 3 && kind < .3){ const sum = a + b;
      return { q:'<div style="font-size:44px;font-weight:800">' + a + ' + ❓ = ' + sum + '</div>',
        opts:optsOf(b, [b+2, b-2, b+5, b+10].filter(v => v >= 0)) }; }
    if (L >= 4 && kind < .5){ const names = ['أحمد','سارة','يوسف','مريم'], things = ['تفاحة 🍎','كرة ⚽','نجمة ⭐','قلم ✏️'];
      const hi = Math.max(a,b), lo = Math.min(a,b);
      return { q:pick(names) + ' معاه ' + hi + ' ' + pick(things) + '، ادى صاحبه ' + lo + '. فاضل معاه كام؟',
        opts:optsOf(hi-lo, [hi-lo+2, hi-lo-1, hi-lo+5, hi+lo].filter(v => v >= 0)) }; }
    if (kind < .55) return { q:'<div style="font-size:48px;font-weight:800">' + a + ' + ' + b + ' = ؟</div>',
      opts:optsOf(a+b, [a+b+2, a+b-2, a+b+10, a+b-1].filter(v => v >= 0)) };
    const hi = Math.max(a,b), lo = Math.min(a,b);
    return { q:'<div style="font-size:48px;font-weight:800">' + hi + ' − ' + lo + ' = ؟</div>',
      opts:optsOf(hi-lo, [hi-lo+2, hi-lo-2, hi-lo+10, hi-lo+1].filter(v => v >= 0)) };
  }});
},

/* ================= 36) Multiplication levels ================= */
'math-multiply'(){
  quizGame({ icon:'✖️', make(L){
    const tables = [[2,3,4,5],[3,4,5,6],[6,7,8,9],[6,7,8,9,11,12],[7,8,9,12,15]][L-1];
    const a = pick(tables), b = 2 + RND(L >= 4 ? 11 : 8);
    const kind = Math.random();
    if (L >= 3 && kind < .3) return { q:'<div style="font-size:44px;font-weight:800">' + a + ' × ❓ = ' + a*b + '</div>',
      opts:optsOf(b, [b+1, b-1, b+2, b+3].filter(v => v >= 1)) };
    if (L >= 4 && kind < .5){ const things = [['علبة فيها','قلم ✏️'],['صف فيه','كرسي 🪑'],['سلة فيها','تفاحة 🍎']];
      const t = pick(things);
      return { q:'عندنا ' + a + ' ' + t[0] + ' ' + b + ' ' + t[1] + '. المجموع كام؟',
        opts:optsOf(a*b, [a*b+a, a*b-b, a+b, a*b+10]) }; }
    if (L === 5 && kind < .65){ const c = 2 + RND(5);
      return { q:'<div style="font-size:40px;font-weight:800">' + a + ' × ' + b + ' × ' + c + ' = ؟</div>',
        opts:optsOf(a*b*c, [a*b*c+a, a*b*c-10, a*b+c, a*b*c+20]) }; }
    return { q:'<div style="font-size:48px;font-weight:800">' + a + ' × ' + b + ' = ؟</div>',
      opts:optsOf(a*b, [a*b+a, a*b-b, a*b+2, a*(b+1)]) };
  }});
}
};

/* ================= shared engines ================= */
function studioGame(cfg){
  let state = {...cfg.defaults}, client = 1, stars = 0, attempts = 0, target = [], feedback = {};
  const [c,x] = CV(320,360);
  const reqEl = dv('font-size:18px;margin:8px;line-height:1.7');
  const rowsEl = dv('');
  cfg.cats.forEach(cat => { const row = dv('display:flex;gap:5px;justify-content:center;flex-wrap:wrap;align-items:center;margin:4px 0', null, rowsEl);
    const lab = document.createElement('span'); lab.textContent = cat.label; lab.style.minWidth = '128px'; row.appendChild(lab);
    cat.opts.forEach(([val,label]) => { const isColor = typeof val === 'string' && val[0] === '#';
      const b = BT(isColor ? '●' : label, () => { state[cat.key] = val; feedback = {}; render(); }, row);
      if (isColor){ b.style.cssText += ';background:' + val + ';color:' + val + ';border:2px solid #fff4;width:40px;height:40px;font-size:18px'; b.title = label; }
      b.dataset.cat = cat.key; b.dataset.val = val; }); });
  const bar = dv('display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-top:8px');
  BT('✅ تقديم للعميلة', submit, bar);
  BT('🎲 إطلالة عشوائية', () => { cfg.cats.forEach(cat => state[cat.key] = pick(cat.opts)[0]); feedback = {}; render(); }, bar);
  function newClient(){ attempts = 0; feedback = {};
    const cats = SH([...cfg.cats]).slice(0, 3);
    target = cats.map(cat => { const [val,label] = pick(cat.opts);
      return {key:cat.key, val, label, catLabel:cat.label}; });
    render(); }
  function submit(){ attempts++;
    const wrong = target.filter(t => state[t.key] !== t.val);
    feedback = {}; target.forEach(t => feedback[t.key] = state[t.key] === t.val);
    if (!wrong.length){ const got = attempts === 1 ? 3 : attempts === 2 ? 2 : 1;
      stars += got; client++;
      SC('🎉 العميلة مبسوطة جدًا! +' + '⭐'.repeat(got) + ' — نجومك ' + stars);
      setTimeout(newClient, 900); render(); return; }
    SC('لسه ' + wrong.length + ' حاجة مش مطابقة لطلب العميلة — بصي على العلامات ❌');
    render(); }
  function render(){ cfg.draw(x, state);
    reqEl.innerHTML = '💁‍♀️ العميلة ' + client + ' عاوزة:<br>' + target.map(t =>
      (feedback[t.key] === true ? '✅ ' : feedback[t.key] === false ? '❌ ' : '• ') +
      t.catLabel + ': <b>' + t.label + '</b>').join('<br>');
    rowsEl.querySelectorAll('button').forEach(b => {
      b.style.outline = state[b.dataset.cat] === b.dataset.val ? '3px solid #f59e0b' : 'none'; });
    if (!Object.keys(feedback).length)
      SC(cfg.title + ' — ⭐ نجومك: ' + stars + (client > 5 ? ' — أنتِ خبيرة تجميل 🏆' : '')); }
  newClient();
  info('نفذي طلب العميلة بالظبط (3 حاجات) واضغطي «تقديم». من أول مرة = 3 نجوم ⭐⭐⭐');
  again();
}

function quizGame(cfg){
  let level = 1, score = 0, stars = 0, qi = 0, correct = 0, heartsN = 3, locked = false;
  const head = dv('font-size:19px;font-weight:700;margin:6px');
  const qEl = dv('font-size:24px;margin:14px 6px;line-height:1.6;min-height:110px');
  const optsEl = dv('display:flex;gap:8px;justify-content:center;flex-wrap:wrap');
  const msgEl = dv('font-size:20px;margin:10px;min-height:30px');
  function renderHead(){ head.innerHTML = cfg.icon + ' المستوى ' + level + '/5 &nbsp; سؤال ' + (qi+1) + '/10' +
    ' &nbsp; ⭐ ' + stars + ' &nbsp; ' + hearts(heartsN) + ' &nbsp; نقاط ' + score; }
  function ask(){ locked = false; renderHead();
    const q = cfg.make.call(cfg, level);
    qEl.innerHTML = q.q;
    if (q.speak && window.speechSynthesis){ const b = BT('🔊 اسمع الصوت', () => {
      try { const u = new SpeechSynthesisUtterance(q.speak); u.lang = 'ar-EG'; u.rate = .8;
        speechSynthesis.cancel(); speechSynthesis.speak(u); } catch(e){} }, qEl); }
    optsEl.innerHTML = '';
    const correctVal = q.answer !== undefined ? q.answer : q.opts._answer;
    q.opts.forEach(v => { const b = document.createElement('button'); b.className = 'btn';
      const label = q.labels && q.labels[v] !== undefined ? q.labels[v] : v;
      b.innerHTML = q.hideLabel ? '●' : label;
      b.style.cssText = 'margin:4px;min-width:76px;min-height:60px;font-size:' + (q.big ? 40 : 23) + 'px';
      if (q.swatches && cfg.swatch){ const hex = cfg.swatch(v);
        if (q.hideLabel){ b.style.background = hex; b.style.color = hex; b.style.border = '3px solid #fff5'; }
        else { b.style.background = hex; b.style.color = (v === 'أبيض' || v === 'أصفر') ? '#111' : '#fff'; } }
      b.onclick = () => { if (locked) return; locked = true;
        const ok = String(v) === String(correctVal);
        b.style.outline = '4px solid ' + (ok ? '#22c55e' : '#ef4444');
        if (ok){ correct++; score += 10 + level*2; msgEl.innerHTML = pick(['🎉 برافو عليك!','⭐ صح يا بطل!','👏 إجابة ممتازة!']); }
        else { heartsN--; msgEl.innerHTML = '💪 مش دي... الإجابة الصح: <b>' + (q.labels && q.labels[correctVal] !== undefined ? q.labels[correctVal] : correctVal) + '</b>';
          optsEl.querySelectorAll('button').forEach(ob => { if (ob.dataset.v === String(correctVal)) ob.style.outline = '4px solid #22c55e'; }); }
        renderHead();
        setTimeout(next, ok ? 750 : 1500); };
      b.dataset.v = v;
      optsEl.appendChild(b); });
    SC('جاوب صح على 7 من 10 عشان تصعد للمستوى اللي بعده!'); }
  function next(){ qi++;
    if (heartsN <= 0){ msgEl.innerHTML = 'خلصت القلوب! 💔'; qi = 0; correct = 0; heartsN = 3;
      SC('حاول المستوى ' + level + ' تاني يا بطل 💪'); setTimeout(ask, 900); return; }
    if (qi >= 10){ if (correct >= 7){ stars += correct === 10 ? 3 : correct >= 9 ? 2 : 1;
        if (level >= 5){ qEl.innerHTML = '🏆 مبروك! خلصت كل المستويات<br>نجومك: ⭐ ' + stars + '<br>نقاطك: ' + score;
          optsEl.innerHTML = ''; msgEl.innerHTML = ''; SC('أنت بطل حقيقي! 🎉'); return; }
        level++; SC('🎉 صعدت للمستوى ' + level + '!'); }
      else SC('جبت ' + correct + '/10 — محتاج 7 عشان تصعد. حاول تاني 💪');
      qi = 0; correct = 0; heartsN = 3; }
    ask(); }
  ask();
  info('10 أسئلة في كل مستوى، 5 مستويات أصعب تدريجيًا. اجمع النجوم ⭐');
  again();
}

/* ================= registration ================= */
Object.assign(window.R, G3);
if (typeof R !== 'undefined' && R !== window.R) Object.assign(R, G3);
})();
