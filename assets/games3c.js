// ألعاب زيمو — حزمة الألغاز والرياضة والمراحل (games3c)
// Original implementations. Each entry registers into window.R, renders into
// #game and reports score/progression into #score. Touch + keyboard friendly.
window.R = window.R || {};
(function () {
'use strict';
let GEN = 0;
const $g = () => document.querySelector('#game');
const SC = t => { const e = document.querySelector('#score'); if (e) e.textContent = t; };
const rnd = n => Math.random() * n | 0;
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function el(tag, txt, css) { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (css) e.style.cssText = css; return e; }
function info(g, t) { const p = el('p', null, 'color:#c7cdf5;margin:8px auto;max-width:580px;line-height:1.8'); p.innerHTML = t; g.appendChild(p); return p; }
function btn(g, t, f, css) { const b = el('button', t, 'background:#f59e0b;color:#111;border:0;border-radius:20px;padding:9px 16px;margin:4px;cursor:pointer;font-size:15px;font-weight:700;touch-action:manipulation;' + (css || '')); b.onclick = f; g.appendChild(b); return b; }
function row(g) { const d = el('div', null, 'display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-items:center;margin:6px 0'); g.appendChild(d); return d; }
function grid(g, rows, cols, sz, fn) {
  const d = el('div', null, 'display:grid;grid-template-columns:repeat(' + cols + ',' + sz + 'px);gap:3px;justify-content:center;margin:8px auto;direction:ltr;touch-action:manipulation');
  const cs = [];
  for (let i = 0; i < rows * cols; i++) {
    const b = el('button', '', 'width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.max(12, sz * .5) + 'px;border:0;border-radius:8px;background:#262c5c;color:#fff;cursor:pointer;padding:0;touch-action:manipulation');
    b.onclick = () => fn(i, b); d.appendChild(b); cs.push(b);
  }
  g.appendChild(d); cs.box = d; return cs;
}
function cvs(g, w, h) {
  const c = el('canvas'); c.width = w; c.height = h;
  c.style.cssText = 'background:#111827;border-radius:12px;max-width:100%;touch-action:none;display:block;margin:8px auto';
  g.appendChild(c); return [c, c.getContext('2d')];
}
// One active game at a time: a new loop/keymap replaces the previous one, so
// level restarts inside a game never stack duplicate timers or key handlers.
let EVERYID = null, EVERYSEQ = 0;
function every(gen, ms, f) {
  EVERYSEQ++;
  const seq = EVERYSEQ;
  if (EVERYID) clearInterval(EVERYID);
  const id = setInterval(() => { if (gen !== GEN || seq !== EVERYSEQ) { clearInterval(id); return; } f(); }, ms);
  EVERYID = id;
  return id;
}
let KEYGEN = -1, KEYOBJ = null, KEYINSTALLED = false;
function keys(gen, obj) {
  KEYGEN = gen; KEYOBJ = obj;
  if (KEYINSTALLED) return;
  KEYINSTALLED = true;
  addEventListener('keydown', e => {
    if (KEYGEN !== GEN || !KEYOBJ) return;
    const f = KEYOBJ[e.key] || (e.key.length === 1 ? KEYOBJ[e.key.toLowerCase()] : null);
    if (f) { f(e); if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); }
  });
}
function reg(slug, fn) {
  window.R[slug] = () => { GEN++; const gen = GEN; const g = $g(); if (!g) return; g.innerHTML = ''; fn(g, gen, () => window.R[slug]()); };
}
function pos(c, e, w, h) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; }
function pad(g, nums, fn) { const r = row(g); nums.forEach(n => btn(r, String(n), () => fn(n), 'min-width:44px;padding:10px 0')); return r; }

/* ================= سودوكو ================= */
function sudokuGame(holes, label) {
  return (g, gen, again) => {
    const bands = () => { const o = []; shuffle([0, 1, 2]).forEach(b => shuffle([0, 1, 2]).forEach(r => o.push(b * 3 + r))); return o; };
    const rows = bands(), cols = bands(), nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const sol = [];
    rows.forEach(r => cols.forEach(c => sol.push(nums[(r * 3 + Math.floor(r / 3) + c) % 9])));
    const val = [...sol], given = Array(81).fill(true);
    shuffle([...Array(81).keys()]).slice(0, holes).forEach(i => { val[i] = 0; given[i] = false; });
    let sel = -1, mistakes = 0, hints = 0, done = false;
    info(g, '🧩 سودوكو ' + label + ': املأ كل صف وعمود ومربع ٣×٣ بالأرقام من ١ إلى ٩ بدون تكرار. اضغط خانة ثم اختر رقمًا (أو استخدم لوحة المفاتيح والأسهم).');
    const cs = grid(g, 9, 9, 36, i => { sel = i; draw(); });
    pad(g, [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫'], n => set(n === '⌫' ? 0 : n));
    const r2 = row(g);
    btn(r2, '💡 تلميح', () => { if (sel >= 0 && !given[sel] && val[sel] !== sol[sel]) { val[sel] = sol[sel]; hints++; draw(); check(); } });
    btn(r2, '🔄 لغز جديد', again);
    function set(v) {
      if (done || sel < 0 || given[sel]) return;
      val[sel] = v;
      if (v && v !== sol[sel]) mistakes++;
      draw(); check();
    }
    function check() {
      if (val.every((v, i) => v === sol[i])) { done = true; SC('🎉 أحسنت! حللت سودوكو ' + label + ' — أخطاء: ' + mistakes + '، تلميحات: ' + hints); }
    }
    function draw() {
      const filled = val.filter(v => v).length;
      cs.forEach((c, i) => {
        const br = Math.floor(i / 27), bc = Math.floor((i % 9) / 3);
        c.textContent = val[i] || '';
        c.style.background = i === sel ? '#f59e0b' : ((br + bc) % 2 ? '#1c2147' : '#262c5c');
        c.style.color = i === sel ? '#111' : (given[i] ? '#fff' : (val[i] && val[i] !== sol[i] ? '#f87171' : '#7dd3fc'));
        c.style.fontWeight = given[i] ? '800' : '400';
      });
      if (!done) SC('سودوكو ' + label + ' — ممتلئ: ' + filled + '/٨١ | أخطاء: ' + mistakes);
    }
    keys(gen, {
      ArrowUp: () => { sel = sel < 0 ? 0 : Math.max(0, sel - 9); draw(); },
      ArrowDown: () => { sel = sel < 0 ? 0 : Math.min(80, sel + 9); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); },
      ArrowRight: () => { sel = Math.min(80, sel + 1); draw(); },
      Backspace: () => set(0), Delete: () => set(0),
      '1': () => set(1), '2': () => set(2), '3': () => set(3), '4': () => set(4), '5': () => set(5),
      '6': () => set(6), '7': () => set(7), '8': () => set(8), '9': () => set(9)
    });
    draw();
  };
}
reg('sudoku-easy', sudokuGame(32, 'سهل'));
reg('sudoku-medium', sudokuGame(46, 'متوسط'));
reg('sudoku-hard', sudokuGame(56, 'صعب'));

/* ================= نونوجرام / بيكروس ================= */
function nonogramGame(pic, label, emoji) {
  return (g, gen, again) => {
    const n = pic.length;
    const sol = pic.map(s => s.padEnd(n, '.').split('').map(ch => ch === '#' ? 1 : 0));
    const runs = line => { const o = []; let k = 0; line.forEach(v => { if (v) k++; else if (k) { o.push(k); k = 0; } }); if (k) o.push(k); return o.length ? o.join(' ') : '٠'; };
    const rowClues = sol.map(runs);
    const colClues = sol[0].map((_, c) => runs(sol.map(r => r[c])).split(' ').join('<br>'));
    const st = Array(n * n).fill(0); // 0 فارغ 1 مملوء 2 علامة ×
    let mode = 1, sel = 0, done = false;
    info(g, emoji + ' نونوجرام ' + label + ': الأرقام بجانب كل صف وعمود تدل على أطوال المربعات المملوءة المتتالية. اكتشف الصورة المخفية!');
    const sz = n <= 5 ? 44 : n <= 7 ? 38 : 30;
    const cs = grid(g, n + 1, n + 1, sz, i => {
      const r = Math.floor(i / (n + 1)) - 1, c = i % (n + 1) - 1;
      if (r < 0 || c < 0 || done) return;
      sel = r * n + c;
      st[sel] = st[sel] === mode ? 0 : mode;
      draw(); check();
    });
    const r1 = row(g);
    const modeBtn = btn(r1, '✏️ وضع: تلوين', () => { mode = mode === 1 ? 2 : 1; modeBtn.textContent = mode === 1 ? '✏️ وضع: تلوين' : '✖️ وضع: علامة'; });
    btn(r1, '🔍 تحقق', () => {
      let wrong = 0, missing = 0;
      st.forEach((v, i) => { const s = sol[Math.floor(i / n)][i % n]; if (v === 1 && !s) wrong++; if (v !== 1 && s) missing++; });
      SC(wrong === 0 && missing === 0 ? '🎉 الصورة اكتملت!' : 'أخطاء ملوّنة: ' + wrong + ' | مربعات ناقصة: ' + missing);
    });
    btn(r1, '🔄 من جديد', again);
    function check() {
      if (st.every((v, i) => (v === 1) === !!sol[Math.floor(i / n)][i % n])) {
        done = true; SC('🎉 مبروك! اكتشفت الصورة ' + emoji + ' في نونوجرام ' + label);
      }
    }
    function draw() {
      cs.forEach((cell, i) => {
        const r = Math.floor(i / (n + 1)) - 1, c = i % (n + 1) - 1;
        if (r < 0 && c < 0) { cell.textContent = emoji; cell.style.background = 'transparent'; return; }
        if (c < 0) { cell.textContent = rowClues[r]; cell.style.cssText += ';background:transparent;font-size:12px;color:#fbbf24;direction:rtl'; return; }
        if (r < 0) { cell.innerHTML = colClues[c]; cell.style.cssText += ';background:transparent;font-size:11px;color:#fbbf24;line-height:1.1'; return; }
        const v = st[r * n + c];
        cell.textContent = v === 2 ? '✖' : '';
        cell.style.background = v === 1 ? '#38bdf8' : '#262c5c';
        cell.style.color = '#f87171';
        cell.style.outline = (r * n + c === sel) ? '2px solid #f59e0b' : 'none';
      });
      const filled = st.filter(v => v === 1).length, total = sol.flat().filter(v => v).length;
      if (!done) SC('نونوجرام ' + label + ' — لوّنت ' + filled + ' من ' + total + ' مربعًا');
    }
    keys(gen, {
      ArrowUp: () => { sel = Math.max(0, sel - n); draw(); },
      ArrowDown: () => { sel = Math.min(n * n - 1, sel + n); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); },
      ArrowRight: () => { sel = Math.min(n * n - 1, sel + 1); draw(); },
      ' ': () => { if (!done) { st[sel] = st[sel] === mode ? 0 : mode; draw(); check(); } },
      x: () => { mode = mode === 1 ? 2 : 1; modeBtn.textContent = mode === 1 ? '✏️ وضع: تلوين' : '✖️ وضع: علامة'; }
    });
    draw();
  };
}
reg('nonogram-heart', nonogramGame(['.#.#.', '#####', '#####', '.###.', '..#..'], 'قلب ٥×٥', '❤️'));
reg('nonogram-tree', nonogramGame(['...#...', '..###..', '.#####.', '#######', '.#####.', '..#.#..', '..#.#..'], 'شجرة ٧×٧', '🌲'));
reg('nonogram-cat', nonogramGame(['..#....#..', '.###..###.', '.########.', '##.####.##', '##########', '#.######.#', '#..####..#', '.########.', '..##..##..', '.#......#.'], 'قطة ١٠×١٠', '🐱'));

/* ================= كاكورو خفيف ================= */
reg('kakuro-lite', (g, gen, again) => {
  let level = 1, solved = 0;
  info(g, '🔢 كاكورو خفيف: ضع أرقامًا من ١ إلى ٩ بحيث يساوي مجموع كل صف/عمود الرقم المكتوب في الخلية الداكنة، وبدون تكرار الرقم داخل نفس المجموع.');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let a, b, c, d;
    do { a = 1 + rnd(8); b = 1 + rnd(9); c = 1 + rnd(9); d = 1 + rnd(9); }
    while (b === a || c === a || d === b || d === c || b > 9);
    const sol = [a, b, c, d], val = [0, 0, 0, 0];
    let sel = 0;
    const clues = ['⬛', '⬇' + (a + c), '⬇' + (b + d), '➡' + (a + b), null, null, '➡' + (c + d), null, null];
    const posOf = { 4: 0, 5: 1, 7: 2, 8: 3 };
    const cs = grid(host, 3, 3, 58, i => { if (i in posOf) { sel = posOf[i]; draw(); } });
    pad(host, [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫'], n => set(n === '⌫' ? 0 : n));
    const rr = row(host);
    btn(rr, '🔍 تحقق', () => {
      if (val.every((v, i) => v === sol[i])) { solved++; SC('🎉 صحيح! أكملت المستوى ' + level + ' — مجموع الحلول: ' + solved); level++; setTimeout(play, 900); }
      else SC('❌ لسه مش صح — راجع المجاميع وعدم التكرار. المستوى ' + level);
    });
    btn(rr, '🔄 لغز آخر', play);
    function set(v) { val[sel] = v; sel = Math.min(3, sel + (v ? 1 : 0)); draw(); }
    function draw() {
      cs.forEach((cell, i) => {
        if (clues[i]) { cell.textContent = clues[i]; cell.style.background = '#0f1226'; cell.style.fontSize = '17px'; cell.style.color = '#fbbf24'; }
        else {
          const k = posOf[i];
          cell.textContent = val[k] || '';
          cell.style.background = k === sel ? '#f59e0b' : '#262c5c';
          cell.style.color = k === sel ? '#111' : '#fff';
        }
      });
      SC('كاكورو — المستوى ' + level + ' | حلول صحيحة: ' + solved);
    }
    keys(gen, { '1': () => set(1), '2': () => set(2), '3': () => set(3), '4': () => set(4), '5': () => set(5), '6': () => set(6), '7': () => set(7), '8': () => set(8), '9': () => set(9), Backspace: () => set(0) });
    draw();
  }
  play();
});

/* ================= كين كين خفيف ================= */
reg('kenken-lite', (g, gen, again) => {
  let level = 1, solved = 0;
  info(g, '🧮 كين كين خفيف ٤×٤: ضع الأرقام ١-٤ مرة واحدة في كل صف وعمود، وحقق نتيجة كل قفص ملوّن (الجمع + أو الضرب ×).');
  const host = el('div'); g.appendChild(host);
  const cagePairs = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15]];
  const cageColors = ['#7c2d12', '#164e63', '#365314', '#581c87', '#831843', '#713f12', '#134e4a', '#312e81'];
  function play() {
    host.innerHTML = '';
    const syms = shuffle([1, 2, 3, 4]), rOff = shuffle([0, 1, 2, 3]), cOff = shuffle([0, 1, 2, 3]);
    const sol = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) sol.push(syms[(rOff[r] + cOff[c]) % 4]);
    const cages = cagePairs.map((pair, i) => {
      const op = (i + level) % 2 ? '×' : '+';
      const target = op === '×' ? sol[pair[0]] * sol[pair[1]] : sol[pair[0]] + sol[pair[1]];
      return { pair, op, target };
    });
    const val = Array(16).fill(0);
    let sel = 0;
    const cs = grid(host, 4, 4, 56, i => { sel = i; draw(); });
    pad(host, [1, 2, 3, 4, '⌫'], n => set(n === '⌫' ? 0 : n));
    const rr = row(host);
    btn(rr, '🔍 تحقق', () => {
      let ok = val.every(v => v >= 1 && v <= 4);
      for (let r = 0; r < 4 && ok; r++) {
        if (new Set(val.slice(r * 4, r * 4 + 4)).size !== 4) ok = false;
        if (new Set([0, 1, 2, 3].map(k => val[k * 4 + r])).size !== 4) ok = false;
      }
      cages.forEach(cg => {
        const res = cg.op === '×' ? val[cg.pair[0]] * val[cg.pair[1]] : val[cg.pair[0]] + val[cg.pair[1]];
        if (res !== cg.target) ok = false;
      });
      if (ok) { solved++; SC('🎉 صحيح! أنهيت المستوى ' + level + ' — حلول: ' + solved); level++; setTimeout(play, 900); }
      else SC('❌ فيه خطأ — راجع الصفوف والأعمدة والأقفاص. المستوى ' + level);
    });
    btn(rr, '🔄 لغز آخر', play);
    function set(v) { val[sel] = v; if (v && sel < 15) sel++; draw(); }
    function draw() {
      cs.forEach((cell, i) => {
        const ci = cagePairs.findIndex(p => p.includes(i));
        const label = cagePairs[ci][0] === i ? cages[ci].target + cages[ci].op : '';
        cell.innerHTML = '<span style="font-size:11px;color:#fbbf24;vertical-align:top">' + label + '</span> ' + (val[i] || '');
        cell.style.background = cageColors[ci];
        cell.style.outline = i === sel ? '3px solid #f59e0b' : 'none';
      });
      SC('كين كين — المستوى ' + level + ' | حلول صحيحة: ' + solved);
    }
    keys(gen, {
      '1': () => set(1), '2': () => set(2), '3': () => set(3), '4': () => set(4), Backspace: () => set(0),
      ArrowUp: () => { sel = Math.max(0, sel - 4); draw(); }, ArrowDown: () => { sel = Math.min(15, sel + 4); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); }, ArrowRight: () => { sel = Math.min(15, sel + 1); draw(); }
    });
    draw();
  }
  play();
});

/* ================= كاسحة ألغام ================= */
function minesGame(n, mineCount, label) {
  return (g, gen, again) => {
    const total = n * n;
    let mines = null, open = Array(total).fill(false), flag = Array(total).fill(false);
    let flagMode = false, over = false, sel = 0, t0 = Date.now();
    info(g, '💣 كاسحة ألغام ' + label + ' (' + n + '×' + n + '، ' + mineCount + ' لغمًا): اكشف الخانات الآمنة، والرقم يدل على عدد الألغام حوله. فعّل وضع العلم أو اضغط بالزر الأيمن لوضع 🚩.');
    const sz = n <= 9 ? 36 : n <= 12 ? 30 : 24;
    const cs = grid(g, n, n, sz, i => { sel = i; flagMode ? toggleFlag(i) : reveal(i); });
    cs.forEach((c, i) => { c.oncontextmenu = e => { e.preventDefault(); toggleFlag(i); }; });
    const rr = row(g);
    const fb = btn(rr, '🚩 وضع العلم: مغلق', () => { flagMode = !flagMode; fb.textContent = '🚩 وضع العلم: ' + (flagMode ? 'مفتوح' : 'مغلق'); });
    btn(rr, '🔄 من جديد', again);
    const nb = i => {
      const r = Math.floor(i / n), c = i % n, o = [];
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const rr2 = r + dr, cc = c + dc;
        if ((dr || dc) && rr2 >= 0 && rr2 < n && cc >= 0 && cc < n) o.push(rr2 * n + cc);
      }
      return o;
    };
    const around = i => nb(i).filter(j => mines.has(j)).length;
    function plant(safe) {
      mines = new Set();
      const banned = new Set([safe, ...nb(safe)]);
      while (mines.size < mineCount) { const i = rnd(total); if (!banned.has(i)) mines.add(i); }
      t0 = Date.now();
    }
    function toggleFlag(i) { if (over || open[i]) return; flag[i] = !flag[i]; draw(); }
    function reveal(i) {
      if (over || open[i] || flag[i]) return;
      if (!mines) plant(i);
      if (mines.has(i)) {
        over = true; open[i] = true; draw();
        SC('💥 بوووم! لغم! كشفت ' + open.filter(v => v).length + ' خانة في ' + Math.round((Date.now() - t0) / 1000) + ' ثانية');
        return;
      }
      const stack = [i];
      while (stack.length) {
        const k = stack.pop();
        if (open[k] || flag[k]) continue;
        open[k] = true;
        if (around(k) === 0) nb(k).forEach(j => { if (!open[j]) stack.push(j); });
      }
      draw();
      if (open.filter(v => v).length === total - mineCount) {
        over = true;
        SC('🎉 فزت! نظّفت الحقل ' + label + ' في ' + Math.round((Date.now() - t0) / 1000) + ' ثانية');
      }
    }
    function draw() {
      const colors = ['', '#38bdf8', '#4ade80', '#f87171', '#c084fc', '#fbbf24', '#2dd4bf', '#f472b6', '#e2e8f0'];
      cs.forEach((c, i) => {
        c.style.outline = i === sel ? '2px solid #f59e0b' : 'none';
        if (over && mines && mines.has(i)) { c.textContent = '💣'; c.style.background = open[i] ? '#dc2626' : '#7f1d1d'; }
        else if (flag[i] && !open[i]) { c.textContent = '🚩'; c.style.background = '#262c5c'; }
        else if (open[i]) {
          const a = mines ? around(i) : 0;
          c.textContent = a || ''; c.style.background = '#171b38'; c.style.color = colors[a];
        } else { c.textContent = ''; c.style.background = '#334155'; }
      });
      if (!over) SC('كاسحة ألغام ' + label + ' — أعلام: ' + flag.filter(v => v).length + '/' + mineCount + ' | مكشوف: ' + open.filter(v => v).length);
    }
    keys(gen, {
      ArrowUp: () => { sel = Math.max(0, sel - n); draw(); }, ArrowDown: () => { sel = Math.min(total - 1, sel + n); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); }, ArrowRight: () => { sel = Math.min(total - 1, sel + 1); draw(); },
      ' ': () => reveal(sel), Enter: () => reveal(sel), f: () => toggleFlag(sel)
    });
    draw();
  };
}
reg('mines-beginner', minesGame(9, 10, 'مبتدئ'));
reg('mines-intermediate', minesGame(12, 28, 'متوسط'));
reg('mines-expert', minesGame(16, 60, 'خبير'));

/* ================= دمج الأرقام ٢٠٤٨ ================= */
function mergeGame(n, target, hex) {
  return (g, gen, again) => {
    let board = Array(n * n).fill(0), score = 0, moves = 0, over = false;
    info(g, (hex ? '⬡ دمج سداسي: ' : '🔢 دمج الأرقام ' + n + '×' + n + ': ') +
      'حرّك البلاطات بالأسهم أو السحب أو الأزرار، والبلاطات المتساوية تندمج. الهدف الوصول إلى ' + target + '!');
    const sz = n === 3 ? 78 : n === 5 ? 58 : 68;
    const cs = grid(g, n, n, sz, () => {});
    const rr = row(g);
    btn(rr, '⬆️', () => move(0, -1)); btn(rr, '⬇️', () => move(0, 1));
    btn(rr, '➡️', () => move(1, 0)); btn(rr, '⬅️', () => move(-1, 0));
    btn(rr, '🔄 من جديد', again);
    function addTile() {
      const e = board.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      if (e.length) board[pick(e)] = Math.random() < .9 ? 2 : 4;
    }
    function slideLine(line) {
      const a = line.filter(v => v), out = [];
      for (let i = 0; i < a.length; i++) {
        if (a[i] === a[i + 1]) { out.push(a[i] * 2); score += a[i] * 2; i++; }
        else out.push(a[i]);
      }
      while (out.length < n) out.push(0);
      return out;
    }
    function move(dx, dy) {
      if (over) return;
      const before = board.join(',');
      for (let k = 0; k < n; k++) {
        const idx = [];
        for (let t = 0; t < n; t++) {
          const along = (dx === 1 || dy === 1) ? n - 1 - t : t;
          idx.push(dx ? k * n + along : along * n + k);
        }
        const merged = slideLine(idx.map(i => board[i]));
        idx.forEach((i, t) => board[i] = merged[t]);
      }
      if (board.join(',') === before) return;
      moves++; addTile(); draw();
      if (board.includes(target)) { over = true; SC('🎉 وصلت إلى ' + target + '! النقاط: ' + score + ' في ' + moves + ' حركة'); }
      else if (!canMove()) { over = true; SC('انتهت الحركات! النقاط: ' + score + ' — أعلى بلاطة: ' + Math.max(...board)); }
    }
    function canMove() {
      if (board.includes(0)) return true;
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const v = board[r * n + c];
        if (c + 1 < n && board[r * n + c + 1] === v) return true;
        if (r + 1 < n && board[(r + 1) * n + c] === v) return true;
      }
      return false;
    }
    function draw() {
      const palette = { 2: '#334155', 4: '#475569', 8: '#b45309', 16: '#c2410c', 32: '#be123c', 64: '#a21caf', 128: '#6d28d9', 256: '#1d4ed8', 512: '#0e7490', 1024: '#15803d', 2048: '#eab308' };
      cs.forEach((c, i) => {
        const v = board[i], r = Math.floor(i / n);
        c.textContent = v || '';
        c.style.background = palette[v] || '#1c2147';
        c.style.color = v === 2048 ? '#111' : '#fff';
        c.style.fontWeight = '800';
        if (hex) {
          c.style.clipPath = 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)';
          c.style.transform = r % 2 ? 'translateX(' + (sz / 2) + 'px)' : 'none';
          c.style.borderRadius = '0';
        }
      });
      if (!over) SC('النقاط: ' + score + ' | الحركات: ' + moves + ' | أعلى بلاطة: ' + Math.max(...board) + ' / الهدف ' + target);
    }
    keys(gen, {
      ArrowUp: () => move(0, -1), ArrowDown: () => move(0, 1), ArrowLeft: () => move(-1, 0), ArrowRight: () => move(1, 0),
      w: () => move(0, -1), s: () => move(0, 1), a: () => move(-1, 0), d: () => move(1, 0)
    });
    let tx = 0, ty = 0;
    cs.box.addEventListener('pointerdown', e => { tx = e.clientX; ty = e.clientY; });
    cs.box.addEventListener('pointerup', e => {
      const dx = e.clientX - tx, dy = e.clientY - ty;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx), 0); else move(0, Math.sign(dy));
    });
    addTile(); addTile(); draw();
  };
}
reg('merge-2048-3x3', mergeGame(3, 512, false));
reg('merge-2048-4x4', mergeGame(4, 2048, false));
reg('merge-2048-5x5', mergeGame(5, 2048, false));
reg('merge-hex-lite', mergeGame(4, 1024, true));

/* ================= بازل منزلق بالصور ================= */
function slidingGame(n, icons, label) {
  return (g, gen, again) => {
    const total = n * n;
    let board = [...Array(total).keys()]; // القيمة = الموضع الصحيح، الأخير فارغ
    let blank = total - 1, moves = 0, done = false;
    const adj = i => {
      const r = Math.floor(i / n), c = i % n, o = [];
      if (r > 0) o.push(i - n); if (r < n - 1) o.push(i + n);
      if (c > 0) o.push(i - 1); if (c < n - 1) o.push(i + 1);
      return o;
    };
    for (let k = 0; k < n * 60; k++) {
      const opts = adj(blank), j = pick(opts);
      [board[blank], board[j]] = [board[j], board[blank]]; blank = j;
    }
    if (board.every((v, i) => v === i)) { const j = adj(blank)[0];[board[blank], board[j]] = [board[j], board[blank]]; blank = j; }
    info(g, '🧩 بازل منزلق ' + label + ': رتّب الصور بترتيبها الصحيح (من اليسار لليمين ومن فوق لتحت) بتحريكها نحو الخانة الفارغة. الترتيب: ' + icons.join(' '));
    const cs = grid(g, n, n, n === 3 ? 76 : 64, i => tryMove(i));
    const rr = row(g);
    btn(rr, '🔀 خلط جديد', again);
    btn(rr, '👁️ إظهار الترتيب', () => SC('الترتيب الصحيح: ' + icons.join(' ') + ' ثم خانة فارغة'));
    function tryMove(i) {
      if (done || !adj(blank).includes(i)) return;
      [board[blank], board[i]] = [board[i], board[blank]]; blank = i; moves++;
      draw();
      if (board.every((v, k) => v === k)) { done = true; SC('🎉 رتّبت الصورة في ' + moves + ' حركة!'); }
    }
    function draw() {
      cs.forEach((c, i) => {
        const v = board[i];
        c.textContent = v === total - 1 ? '' : icons[v];
        c.style.background = v === total - 1 ? '#0f1226' : (v === i ? '#14532d' : '#262c5c');
      });
      if (!done) SC('بازل ' + label + ' — الحركات: ' + moves + ' | في مكانها الصحيح: ' + board.filter((v, i) => v === i && v !== total - 1).length + '/' + (total - 1));
    }
    keys(gen, {
      ArrowUp: () => { if (blank + n < total) tryMove(blank + n); },
      ArrowDown: () => { if (blank - n >= 0) tryMove(blank - n); },
      ArrowLeft: () => { if (blank % n < n - 1) tryMove(blank + 1); },
      ArrowRight: () => { if (blank % n > 0) tryMove(blank - 1); }
    });
    draw();
  };
}
reg('sliding-emoji-3x3', slidingGame(3, ['🍎', '🍌', '🍇', '🍓', '🍍', '🥝', '🍑', '🍒'], 'فواكه ٣×٣'));
reg('sliding-emoji-4x4', slidingGame(4, ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵'], 'حيوانات ٤×٤'));

/* ================= طفّي الأنوار — مراحل ================= */
reg('lights-out-levels', (g, gen, again) => {
  let level = 1, totalMoves = 0;
  info(g, '💡 طفّي الأنوار: الضغط على مصباح يبدّله هو وجيرانه الأربعة. أطفئ كل المصابيح للانتقال للمستوى التالي (الشبكة تكبر كل مرحلتين).');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const n = Math.min(6, 3 + Math.floor((level - 1) / 2));
    const st = Array(n * n).fill(0);
    const toggle = i => {
      const r = Math.floor(i / n), c = i % n;
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const rr2 = r + dr, cc = c + dc;
        if (rr2 >= 0 && rr2 < n && cc >= 0 && cc < n) st[rr2 * n + cc] ^= 1;
      });
    };
    const presses = 3 + level * 2;
    for (let k = 0; k < presses; k++) toggle(rnd(n * n));
    if (st.every(v => !v)) toggle(rnd(n * n));
    let moves = 0, sel = 0, done = false;
    const cs = grid(host, n, n, n <= 4 ? 62 : 52, i => press(i));
    const rr = row(host);
    btn(rr, '🔄 إعادة المستوى', play);
    btn(rr, '⏭️ تخطي', () => { level++; play(); });
    function press(i) {
      if (done) return;
      sel = i; toggle(i); moves++; totalMoves++; draw();
      if (st.every(v => !v)) {
        done = true;
        SC('🎉 أطفأت كل الأنوار في المستوى ' + level + ' بـ' + moves + ' ضغطة! مجموع ضغطاتك: ' + totalMoves);
        level++; setTimeout(play, 1100);
      }
    }
    function draw() {
      cs.forEach((c, i) => {
        c.textContent = st[i] ? '💡' : '⚫';
        c.style.background = st[i] ? '#854d0e' : '#171b38';
        c.style.outline = i === sel ? '2px solid #f59e0b' : 'none';
      });
      if (!done) SC('المستوى ' + level + ' (' + n + '×' + n + ') — مضيئة: ' + st.filter(v => v).length + ' | ضغطات: ' + moves);
    }
    keys(gen, {
      ArrowUp: () => { sel = Math.max(0, sel - n); draw(); }, ArrowDown: () => { sel = Math.min(n * n - 1, sel + n); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); }, ArrowRight: () => { sel = Math.min(n * n - 1, sel + 1); draw(); },
      ' ': () => press(sel), Enter: () => press(sel)
    });
    draw();
  }
  play();
});

/* ================= فرز الماء / فرز الكرات ================= */
const SORT_PATTERNS = [
  [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2], [], []],
  [[0, 1, 0, 1], [1, 0, 1, 0], [2, 3, 2, 3], [3, 2, 3, 2], [], []],
  [[0, 1, 2, 0], [1, 2, 3, 1], [2, 3, 4, 2], [3, 4, 0, 3], [4, 0, 1, 4], [], []],
  [[0, 1, 2, 3], [4, 5, 0, 1], [2, 3, 4, 5], [5, 4, 3, 2], [1, 0, 5, 4], [3, 2, 1, 0], [], []]
];
function sortGame(kind) {
  return (g, gen, again) => {
    const water = kind === 'water';
    const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];
    let level = 1, totalMoves = 0;
    info(g, water
      ? '🧪 فرز الماء: اسكب الماء بين الأنابيب حتى يصبح كل أنبوب بلون واحد. لا يمكن السكب إلا فوق نفس اللون أو في أنبوب فارغ.'
      : '🔮 فرز الكرات: انقل كرة واحدة كل مرة بين الأنابيب حتى تجمع كل لون في أنبوب واحد. الكرة لا تستقر إلا فوق نفس لونها أو في أنبوب فارغ.');
    const host = el('div'); g.appendChild(host);
    function play() {
      host.innerHTML = '';
      const pat = SORT_PATTERNS[Math.min(level - 1, SORT_PATTERNS.length - 1)];
      const rot = (level - 1) % 6;
      let tubes = pat.map(t => t.map(v => (v + rot) % 6));
      let sel = -1, moves = 0, done = false;
      const history = [];
      const wrap = el('div', null, 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:14px auto;direction:ltr');
      host.appendChild(wrap);
      const tubeEls = tubes.map((t, i) => {
        const b = el('button', '', 'width:54px;height:176px;background:rgba(255,255,255,.06);border:3px solid #64748b;border-top:0;border-radius:0 0 22px 22px;display:flex;flex-direction:column-reverse;align-items:center;padding:4px;gap:2px;cursor:pointer;touch-action:manipulation');
        b.onclick = () => tap(i);
        wrap.appendChild(b); return b;
      });
      const rr = row(host);
      btn(rr, '↩️ تراجع', () => { if (history.length && !done) { tubes = history.pop(); moves++; sel = -1; draw(); } });
      btn(rr, '🔄 إعادة المستوى', play);
      btn(rr, '⏭️ تخطي', () => { level++; play(); });
      function canPour(a, b) {
        if (!a.length || b.length >= 4) return 0;
        const top = a[a.length - 1];
        if (b.length && b[b.length - 1] !== top) return 0;
        if (!water) return 1;
        let k = 0;
        for (let i = a.length - 1; i >= 0 && a[i] === top; i--) k++;
        return Math.min(k, 4 - b.length);
      }
      function tap(i) {
        if (done) return;
        if (sel < 0) { if (tubes[i].length) { sel = i; draw(); } return; }
        if (sel === i) { sel = -1; draw(); return; }
        const n = canPour(tubes[sel], tubes[i]);
        if (!n) { sel = tubes[i].length ? i : -1; draw(); return; }
        history.push(tubes.map(t => [...t]));
        for (let k = 0; k < n; k++) tubes[i].push(tubes[sel].pop());
        sel = -1; moves++; totalMoves++; draw();
        if (tubes.every(t => !t.length || (t.length === 4 && t.every(v => v === t[0])))) {
          done = true;
          SC('🎉 فرزت كل الألوان في المستوى ' + level + ' بـ' + moves + ' حركة! المجموع: ' + totalMoves);
          level++; setTimeout(play, 1200);
        }
      }
      function draw() {
        tubeEls.forEach((b, i) => {
          b.style.borderColor = i === sel ? '#f59e0b' : '#64748b';
          b.style.transform = i === sel ? 'translateY(-10px)' : 'none';
          b.innerHTML = tubes[i].map(v => water
            ? '<span style="display:block;width:40px;height:38px;border-radius:6px;background:' + colors[v] + '"></span>'
            : '<span style="display:block;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,' + colors[v] + ' 55%)"></span>').join('');
        });
        if (!done) SC((water ? 'فرز الماء' : 'فرز الكرات') + ' — المستوى ' + level + ' | حركات: ' + moves + (sel >= 0 ? ' | اختر الأنبوب الهدف' : ' | اضغط أنبوبًا للبدء'));
      }
      const keyObj = {};
      tubes.forEach((_, i) => keyObj[String(i + 1)] = () => tap(i));
      keys(gen, keyObj);
      draw();
    }
    play();
  };
}
reg('water-sort-levels', sortGame('water'));
reg('ball-sort-levels', sortGame('ball'));

/* ================= زحمة الركن / حرّر السيارة ================= */
const CAR_LEVELS = {
  jam: [
    [[0, 2, 2, 0], [3, 0, 3, 1], [0, 0, 2, 0], [4, 4, 2, 0], [1, 4, 2, 1]],
    [[0, 2, 2, 0], [2, 1, 3, 1], [4, 0, 2, 1], [0, 4, 3, 0], [4, 5, 2, 0], [5, 2, 2, 1]],
    [[0, 2, 2, 0], [2, 0, 2, 1], [3, 2, 3, 1], [5, 0, 2, 1], [0, 5, 3, 0], [4, 4, 2, 0], [1, 3, 2, 1]]
  ],
  unblock: [
    [[1, 2, 2, 0], [3, 1, 3, 1], [0, 0, 2, 0], [4, 0, 2, 1], [2, 4, 3, 0], [5, 3, 2, 1]],
    [[0, 2, 2, 0], [2, 2, 2, 1], [4, 1, 3, 1], [1, 0, 3, 0], [0, 4, 2, 1], [3, 5, 3, 0], [5, 3, 2, 1]],
    [[0, 2, 2, 0], [2, 0, 3, 1], [3, 3, 2, 1], [5, 1, 3, 1], [0, 5, 2, 0], [3, 5, 2, 0], [1, 3, 2, 0]]
  ]
};
function carPuzzle(kind) {
  return (g, gen, again) => {
    const jam = kind === 'jam';
    let level = 1, totalMoves = 0;
    info(g, jam
      ? '🚗 زحمة الركن: حرّك السيارات للأمام والخلف فقط حتى تخرج سيارتك الحمراء من المخرج على اليمين في الصف الأوسط.'
      : '🔓 حرّر السيارة الحمراء: زحزح السيارات العالقة في اتجاهها فقط وافتح الطريق للسيارة الحمراء حتى المخرج.');
    const host = el('div'); g.appendChild(host);
    const palette = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777'];
    function play() {
      host.innerHTML = '';
      const defs = CAR_LEVELS[kind][(level - 1) % 3];
      const cars = defs.map((d, i) => ({ x: d[0], y: d[1], len: d[2], dir: d[3], color: palette[i % palette.length] }));
      let sel = 0, moves = 0, done = false;
      const cs = grid(host, 6, 6, 52, i => {
        const x = i % 6, y = Math.floor(i / 6);
        const idx = cars.findIndex(c => carCells(c).some(([cx, cy]) => cx === x && cy === y));
        if (idx >= 0) { sel = idx; draw(); }
      });
      const rr = row(host);
      btn(rr, '⬆️', () => moveSel(0, -1)); btn(rr, '⬇️', () => moveSel(0, 1));
      btn(rr, '⬅️', () => moveSel(-1, 0)); btn(rr, '➡️', () => moveSel(1, 0));
      btn(rr, '🔄 إعادة', play);
      function carCells(c) {
        const o = [];
        for (let k = 0; k < c.len; k++) o.push([c.x + (c.dir === 0 ? k : 0), c.y + (c.dir === 1 ? k : 0)]);
        return o;
      }
      function moveSel(dx, dy) {
        if (done) return;
        const c = cars[sel];
        if (c.dir === 0 && dy) return;
        if (c.dir === 1 && dx) return;
        const nx = c.x + dx, ny = c.y + dy;
        const cells = carCells({ ...c, x: nx, y: ny });
        if (cells.some(([x, y]) => x < 0 || x > 5 || y < 0 || y > 5)) return;
        const blocked = cars.some((o, i) => i !== sel && carCells(o).some(([x, y]) => cells.some(([cx, cy]) => cx === x && cy === y)));
        if (blocked) return;
        c.x = nx; c.y = ny; moves++; totalMoves++; draw();
        if (cars[0].x === 4) {
          done = true;
          SC('🎉 خرجت السيارة! المستوى ' + level + ' في ' + moves + ' حركة — المجموع: ' + totalMoves);
          level++; setTimeout(play, 1200);
        }
      }
      function draw() {
        cs.forEach((cell, i) => {
          const x = i % 6, y = Math.floor(i / 6);
          const idx = cars.findIndex(c => carCells(c).some(([cx, cy]) => cx === x && cy === y));
          cell.textContent = idx === 0 && x === cars[0].x ? '🚗' : (idx > 0 && x === cars[idx].x && y === cars[idx].y ? (cars[idx].len === 3 ? '🚚' : '🚙') : '');
          cell.style.background = idx >= 0 ? cars[idx].color : (y === 2 && x === 5 ? '#14532d' : '#1c2147');
          cell.style.outline = idx === sel ? '3px solid #fff' : (y === 2 && x === 5 ? '2px dashed #4ade80' : 'none');
          if (y === 2 && x === 5 && idx < 0) cell.textContent = '🚪';
        });
        if (!done) SC('المستوى ' + level + ' | حركات: ' + moves + ' | السيارة المختارة: ' + (sel === 0 ? 'الحمراء 🚗' : 'رقم ' + (sel + 1)) + ' — حرّكها بالأسهم');
      }
      keys(gen, {
        ArrowUp: () => moveSel(0, -1), ArrowDown: () => moveSel(0, 1),
        ArrowLeft: () => moveSel(-1, 0), ArrowRight: () => moveSel(1, 0),
        Tab: e => { e.preventDefault(); sel = (sel + 1) % cars.length; draw(); }
      });
      draw();
    }
    play();
  };
}
reg('parking-jam-levels', carPuzzle('jam'));
reg('unblock-car', carPuzzle('unblock'));

/* ================= توصيل المواسير ================= */
reg('pipe-connect-levels', (g, gen, again) => {
  const levels = [
    { n: 4, path: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]] },
    { n: 5, path: [[0, 0], [1, 0], [1, 1], [1, 2], [0, 2], [0, 3], [1, 3], [2, 3], [2, 4], [3, 4]] },
    { n: 6, path: [[2, 0], [2, 1], [1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 4], [3, 5], [4, 5]] }
  ];
  let level = 1;
  info(g, '🔧 توصيل المواسير: اضغط أي قطعة لتدويرها حتى يتصل خط الماء من المدخل على اليسار 🚰 إلى المخرج على اليمين 🪣.');
  const host = el('div'); g.appendChild(host);
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // N E S W
  const GLYPH = { '02': '║', '13': '═', '01': '╚', '12': '╔', '23': '╗', '03': '╝', '012': '╠', '123': '╦', '023': '╣', '013': '╩', '0123': '╬', '0': '╨', '1': '╞', '2': '╥', '3': '╡' };
  function play() {
    host.innerHTML = '';
    const { n, path } = levels[(level - 1) % levels.length];
    const tiles = [];
    for (let i = 0; i < n * n; i++) tiles.push({ ports: pick([[0, 2], [1, 3], [0, 1], [1, 2], [2, 3], [0, 3], [0, 1, 2]]) });
    path.forEach(([r, c], k) => {
      const ports = [];
      if (k === 0) ports.push(3);
      else { const [pr, pc] = path[k - 1]; ports.push(DIRS.findIndex(([dr, dc]) => r + dr === pr && c + dc === pc)); }
      if (k === path.length - 1) ports.push(1);
      else { const [nr, nc] = path[k + 1]; ports.push(DIRS.findIndex(([dr, dc]) => r + dr === nr && c + dc === nc)); }
      tiles[r * n + c] = { ports: [...new Set(ports)] };
    });
    // تدوير عشوائي أولي
    tiles.forEach(t => { const k = rnd(4); t.ports = t.ports.map(p => (p + k) % 4); });
    let moves = 0, done = false, sel = path[0][0] * n + path[0][1];
    const start = path[0][0] * n + path[0][1], end = path[path.length - 1][0] * n + path[path.length - 1][1];
    if (connected().has(end)) tiles[start].ports = tiles[start].ports.map(p => (p + 1) % 4);
    const cs = grid(host, n, n, n <= 4 ? 64 : n === 5 ? 56 : 48, i => rotate(i));
    const rr = row(host);
    btn(rr, '🔄 إعادة المستوى', play);
    btn(rr, '⏭️ تخطي', () => { level++; play(); });
    function connected() {
      const seen = new Set();
      if (!tiles[start].ports.includes(3)) return seen;
      const stack = [start]; seen.add(start);
      while (stack.length) {
        const i = stack.pop(), r = Math.floor(i / n), c = i % n;
        tiles[i].ports.forEach(d => {
          const nr = r + DIRS[d][0], nc = c + DIRS[d][1];
          if (nr < 0 || nr >= n || nc < 0 || nc >= n) return;
          const j = nr * n + nc;
          if (!seen.has(j) && tiles[j].ports.includes((d + 2) % 4)) { seen.add(j); stack.push(j); }
        });
      }
      return seen;
    }
    function rotate(i) {
      if (done) return;
      sel = i;
      tiles[i].ports = tiles[i].ports.map(p => (p + 1) % 4);
      moves++; draw();
      const conn = connected();
      if (conn.has(end) && tiles[end].ports.includes(1)) {
        done = true;
        SC('🎉 الماء وصل! أنهيت المستوى ' + level + ' بـ' + moves + ' تدويرة');
        level++; setTimeout(play, 1300);
      }
    }
    function draw() {
      const conn = connected();
      cs.forEach((cell, i) => {
        const key = [...tiles[i].ports].sort().join('');
        cell.textContent = (i === start ? '🚰' : i === end ? '🪣' : '') + (GLYPH[key] || '✚');
        cell.style.fontSize = (n <= 4 ? 30 : 24) + 'px';
        cell.style.background = conn.has(i) ? '#0c4a6e' : '#262c5c';
        cell.style.color = conn.has(i) ? '#7dd3fc' : '#cbd5e1';
        cell.style.outline = i === sel ? '2px solid #f59e0b' : 'none';
      });
      if (!done) SC('المستوى ' + level + ' (' + n + '×' + n + ') | تدويرات: ' + moves + ' | مواسير متصلة بالماء: ' + conn.size);
    }
    keys(gen, {
      ArrowUp: () => { sel = Math.max(0, sel - n); draw(); }, ArrowDown: () => { sel = Math.min(n * n - 1, sel + n); draw(); },
      ArrowLeft: () => { sel = Math.max(0, sel - 1); draw(); }, ArrowRight: () => { sel = Math.min(n * n - 1, sel + 1); draw(); },
      ' ': () => rotate(sel), Enter: () => rotate(sel)
    });
    draw();
  }
  play();
});

/* ================= توصيل الألوان (Flow) ================= */
reg('flow-connect-levels', (g, gen, again) => {
  const hand = [
    [[0, 0], [0, 1], [1, 1], [1, 0], [2, 0]],
    [[0, 2], [0, 3], [0, 4], [1, 4], [1, 3], [1, 2], [2, 2]],
    [[2, 1], [3, 1], [3, 0], [4, 0], [4, 1]],
    [[2, 3], [2, 4], [3, 4], [3, 3], [3, 2], [4, 2], [4, 3], [4, 4]]
  ];
  function serpentine(n, lens) {
    const order = [];
    for (let r = 0; r < n; r++) {
      const cols = [...Array(n).keys()];
      if (r % 2) cols.reverse();
      cols.forEach(c => order.push([r, c]));
    }
    const paths = []; let at = 0;
    lens.forEach(L => { paths.push(order.slice(at, at + L)); at += L; });
    return paths;
  }
  const levels = [
    { n: 5, sol: hand },
    { n: 6, sol: serpentine(6, [9, 9, 9, 9]) },
    { n: 7, sol: serpentine(7, [10, 10, 10, 9, 10]) }
  ];
  const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
  let level = 1;
  info(g, '🌈 توصيل الألوان: صِل كل نقطتين من نفس اللون بخط يمر بخانات متجاورة، واملأ اللوحة كلها بدون تقاطع. اضغط نقطة البداية ثم الخانات المجاورة واحدة واحدة.');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const { n, sol } = levels[(level - 1) % levels.length];
    const ends = sol.map(p => [p[0][0] * n + p[0][1], p[p.length - 1][0] * n + p[p.length - 1][1]]);
    const endColor = {};
    ends.forEach(([a, b], ci) => { endColor[a] = ci; endColor[b] = ci; });
    let paths = sol.map(() => []);
    let active = -1, moves = 0, done = false, cursor = 0;
    const cs = grid(host, n, n, n <= 5 ? 58 : n === 6 ? 50 : 44, i => tap(i));
    const rr = row(host);
    btn(rr, '🧹 مسح الكل', () => { paths = sol.map(() => []); active = -1; draw(); });
    btn(rr, '🔄 إعادة المستوى', play);
    const adj = (a, b) => Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs(a % n - b % n) === 1;
    function tap(i) {
      if (done) return;
      cursor = i;
      if (i in endColor) {
        const ci = endColor[i];
        if (active === ci && paths[ci].length && adj(paths[ci][paths[ci].length - 1], i) && !paths[ci].includes(i)) {
          paths[ci].push(i); moves++; active = -1;
        } else { paths[ci] = [i]; active = ci; }
        draw(); check(); return;
      }
      const owner = paths.findIndex(p => p.includes(i));
      if (owner >= 0 && owner !== active) return;
      if (active < 0) return;
      const p = paths[active];
      if (p.includes(i)) { paths[active] = p.slice(0, p.indexOf(i) + 1); draw(); return; }
      if (p.length && adj(p[p.length - 1], i)) { p.push(i); moves++; draw(); check(); }
    }
    function connectedCount() {
      return paths.filter((p, ci) => p.length > 1 && p.includes(ends[ci][0]) && p.includes(ends[ci][1])).length;
    }
    function check() {
      const covered = new Set(paths.flat()).size;
      if (connectedCount() === sol.length && covered === n * n) {
        done = true;
        SC('🎉 وصّلت كل الألوان وملأت اللوحة! المستوى ' + level + ' في ' + moves + ' خطوة');
        level++; setTimeout(play, 1300);
      }
    }
    function draw() {
      cs.forEach((cell, i) => {
        const owner = paths.findIndex(p => p.includes(i));
        cell.textContent = i in endColor ? '●' : (owner >= 0 ? '•' : '');
        cell.style.background = owner >= 0 ? colors[owner] + '55' : '#1c2147';
        cell.style.color = i in endColor ? colors[endColor[i]] : (owner >= 0 ? colors[owner] : '#fff');
        cell.style.outline = i === cursor ? '2px solid #fff' : 'none';
      });
      const covered = new Set(paths.flat()).size;
      if (!done) SC('المستوى ' + level + ' (' + n + '×' + n + ') — ألوان موصولة: ' + connectedCount() + '/' + sol.length + ' | خانات ممتلئة: ' + covered + '/' + (n * n));
    }
    keys(gen, {
      ArrowUp: () => { cursor = Math.max(0, cursor - n); draw(); }, ArrowDown: () => { cursor = Math.min(n * n - 1, cursor + n); draw(); },
      ArrowLeft: () => { cursor = Math.max(0, cursor - 1); draw(); }, ArrowRight: () => { cursor = Math.min(n * n - 1, cursor + 1); draw(); },
      ' ': () => tap(cursor), Enter: () => tap(cursor)
    });
    draw();
  }
  play();
});

/* ================= مطابقة الجواهر — مراحل ================= */
reg('jewel-match-levels', (g, gen, again) => {
  const gems = ['💎', '🔮', '🟢', '🟡', '🔴', '🟠'];
  const n = 7;
  let level = 1, totalScore = 0;
  info(g, '💎 مطابقة الجواهر: بدّل جوهرتين متجاورتين لعمل صف من ٣ جواهر متشابهة أو أكثر. اجمع النقاط المطلوبة قبل انتهاء الحركات!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const target = 500 + level * 250;
    let movesLeft = 22, score = 0, sel = -1, busy = false, done = false;
    let board = [];
    const creates = (b, i, v) => {
      const r = Math.floor(i / n), c = i % n;
      if (c >= 2 && b[i - 1] === v && b[i - 2] === v) return true;
      if (r >= 2 && b[i - n] === v && b[i - 2 * n] === v) return true;
      return false;
    };
    for (let i = 0; i < n * n; i++) { let v; do v = rnd(gems.length); while (creates(board, i, v)); board.push(v); }
    const cs = grid(host, n, n, 46, i => tap(i));
    const rr = row(host);
    btn(rr, '🔀 خلط اللوحة', () => { if (!busy && !done) { board = shuffle(board); resolve(); } });
    btn(rr, '🔄 إعادة المستوى', play);
    function findMatches() {
      const hit = new Set();
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const v = board[r * n + c];
        if (v < 0) continue;
        if (c + 2 < n && board[r * n + c + 1] === v && board[r * n + c + 2] === v) [0, 1, 2].forEach(k => hit.add(r * n + c + k));
        if (r + 2 < n && board[(r + 1) * n + c] === v && board[(r + 2) * n + c] === v) [0, 1, 2].forEach(k => hit.add((r + k) * n + c));
      }
      return hit;
    }
    function resolve(chain) {
      chain = chain || 1;
      const hit = findMatches();
      if (!hit.size) { busy = false; draw(); endCheck(); return; }
      busy = true;
      score += hit.size * 10 * chain;
      hit.forEach(i => board[i] = -1);
      draw();
      setTimeout(() => {
        for (let c = 0; c < n; c++) {
          const col = [];
          for (let r = n - 1; r >= 0; r--) if (board[r * n + c] >= 0) col.push(board[r * n + c]);
          while (col.length < n) col.push(rnd(gems.length));
          for (let r = n - 1, k = 0; r >= 0; r--, k++) board[r * n + c] = col[k];
        }
        draw(); resolve(chain + 1);
      }, 260);
    }
    function endCheck() {
      if (done) return;
      if (score >= target) {
        done = true; totalScore += score;
        SC('🎉 أنهيت المستوى ' + level + ' بـ' + score + ' نقطة! المجموع الكلي: ' + totalScore);
        level++; setTimeout(play, 1300);
      } else if (movesLeft <= 0) {
        done = true;
        SC('⏰ انتهت الحركات! جمعت ' + score + ' من ' + target + ' — حاول مرة أخرى');
      }
    }
    function tap(i) {
      if (busy || done) return;
      if (sel < 0) { sel = i; draw(); return; }
      const adj = Math.abs(Math.floor(sel / n) - Math.floor(i / n)) + Math.abs(sel % n - i % n) === 1;
      if (!adj) { sel = i; draw(); return; }
      [board[sel], board[i]] = [board[i], board[sel]];
      const a = sel; sel = -1;
      if (!findMatches().size) {
        [board[a], board[i]] = [board[i], board[a]];
        draw(); SC('❌ التبديل ده مش هيعمل مطابقة — جرّب غيره');
        return;
      }
      movesLeft--; draw(); resolve();
    }
    function draw() {
      cs.forEach((c, i) => {
        c.textContent = board[i] >= 0 ? gems[board[i]] : '✨';
        c.style.background = i === sel ? '#f59e0b' : '#1c2147';
      });
      if (!done) SC('المستوى ' + level + ' — النقاط: ' + score + '/' + target + ' | حركات متبقية: ' + movesLeft);
    }
    draw();
  }
  play();
});

/* ================= بازل المكعبات ١٠×١٠ ================= */
reg('block-puzzle-10x10', (g, gen, again) => {
  const n = 10;
  const SHAPES = [
    [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [1, 1]], [[0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]]
  ];
  const colors = ['#38bdf8', '#f472b6', '#4ade80', '#fbbf24', '#a78bfa', '#fb7185'];
  let board = Array(n * n).fill(0), score = 0, lines = 0, over = false;
  let tray = [], selShape = 0;
  info(g, '🧱 بازل المكعبات ١٠×١٠: اختر شكلًا من الأسفل ثم اضغط مكان وضعه على اللوحة. أكمل صفًا أو عمودًا كاملًا لمسحه وكسب نقاط كبيرة!');
  const cs = grid(g, n, n, 33, i => place(i));
  const trayRow = row(g);
  const rr = row(g);
  btn(rr, '🔄 لعبة جديدة', again);
  function newTray() { tray = [0, 1, 2].map(() => ({ cells: pick(SHAPES), color: pick(colors), used: false })); selShape = 0; }
  function fits(shape, at) {
    const r0 = Math.floor(at / n), c0 = at % n;
    return shape.cells.every(([dr, dc]) => {
      const r = r0 + dr, c = c0 + dc;
      return r < n && c < n && !board[r * n + c];
    });
  }
  function anyFit() {
    return tray.some(s => !s.used && board.some((_, i) => fits(s, i)));
  }
  function place(at) {
    if (over) return;
    const s = tray[selShape];
    if (!s || s.used || !fits(s, at)) { SC('❌ الشكل مش هيتحط هنا — اختر مكانًا فاضيًا يناسبه'); return; }
    const r0 = Math.floor(at / n), c0 = at % n;
    s.cells.forEach(([dr, dc]) => board[(r0 + dr) * n + c0 + dc] = s.color);
    s.used = true; score += s.cells.length;
    const fullRows = [], fullCols = [];
    for (let r = 0; r < n; r++) if ([...Array(n).keys()].every(c => board[r * n + c])) fullRows.push(r);
    for (let c = 0; c < n; c++) if ([...Array(n).keys()].every(r => board[r * n + c])) fullCols.push(c);
    fullRows.forEach(r => { for (let c = 0; c < n; c++) board[r * n + c] = 0; });
    fullCols.forEach(c => { for (let r = 0; r < n; r++) board[r * n + c] = 0; });
    const cleared = fullRows.length + fullCols.length;
    if (cleared) { lines += cleared; score += cleared * 100 + (cleared - 1) * 50; }
    if (tray.every(t => t.used)) newTray();
    else { const nx = tray.findIndex(t => !t.used); if (nx >= 0) selShape = nx; }
    draw();
    if (!anyFit()) { over = true; SC('🧱 انتهت اللعبة! النقاط: ' + score + ' | خطوط مسحتها: ' + lines); }
  }
  function shapeText(s) {
    const maxR = Math.max(...s.cells.map(c => c[0])), maxC = Math.max(...s.cells.map(c => c[1]));
    let out = '';
    for (let r = 0; r <= maxR; r++) {
      for (let c = 0; c <= maxC; c++) out += s.cells.some(([dr, dc]) => dr === r && dc === c) ? '■' : '·';
      out += '\n';
    }
    return out.trim();
  }
  function draw() {
    cs.forEach((c, i) => { c.textContent = ''; c.style.background = board[i] || '#1c2147'; });
    trayRow.innerHTML = '';
    tray.forEach((s, i) => {
      const b = btn(trayRow, s.used ? '✔' : shapeText(s), () => { if (!s.used) { selShape = i; draw(); } },
        'white-space:pre;line-height:1.05;font-size:17px;min-width:76px;min-height:64px;background:' + (i === selShape && !s.used ? s.color : '#262c5c') + ';color:' + (i === selShape && !s.used ? '#111' : s.color));
      b.style.direction = 'ltr';
    });
    if (!over) SC('النقاط: ' + score + ' | خطوط ممسوحة: ' + lines + ' | اختر شكلًا ثم اضغط اللوحة');
  }
  keys(gen, { '1': () => { selShape = 0; draw(); }, '2': () => { selShape = 1; draw(); }, '3': () => { selShape = 2; draw(); } });
  newTray(); draw();
});

/* ================= مكعبات ساقطة ================= */
reg('falling-cubes', (g, gen, again) => {
  const W = 10, H = 18, CELL = 24;
  const PIECES = [
    { cells: [[0, 1], [1, 1], [2, 1], [3, 1]], color: '#38bdf8' },
    { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], color: '#facc15' },
    { cells: [[0, 1], [1, 1], [2, 1], [1, 0]], color: '#c084fc' },
    { cells: [[0, 0], [1, 0], [2, 0], [2, 1]], color: '#fb923c' },
    { cells: [[0, 1], [1, 1], [2, 1], [0, 0]], color: '#60a5fa' },
    { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], color: '#4ade80' },
    { cells: [[0, 1], [1, 1], [1, 0], [2, 0]], color: '#f87171' }
  ];
  let board = Array.from({ length: H }, () => Array(W).fill(0));
  let cur = null, next = pick(PIECES), score = 0, lines = 0, over = false, tick = 0;
  info(g, '🟦 مكعبات ساقطة: رتّب القطع الساقطة لإكمال صفوف كاملة. الأسهم للحركة، ⬆️ للتدوير، مسافة للإسقاط الفوري — والسرعة تزيد مع المستويات!');
  const [cv, x] = cvs(g, 360, H * CELL);
  const rr = row(g);
  btn(rr, '⬅️', () => move(-1)); btn(rr, '➡️', () => move(1));
  btn(rr, '⬇️', () => step()); btn(rr, '⟳ تدوير', rotate); btn(rr, '⤓ إسقاط', hardDrop);
  btn(rr, '🔄 من جديد', again);
  function spawn() {
    cur = { cells: next.cells.map(c => [...c]), color: next.color, x: 3, y: -1 };
    next = pick(PIECES);
    if (collides(cur.cells, cur.x, cur.y + 1) && cur.y < 0) { /* يظهر جزئيًا */ }
    if (collides(cur.cells, cur.x, cur.y)) { over = true; SC('انتهت اللعبة! النقاط: ' + score + ' | صفوف: ' + lines + ' | المستوى: ' + level()); }
  }
  const level = () => 1 + Math.floor(lines / 8);
  function collides(cells, px, py) {
    return cells.some(([cx, cy]) => {
      const bx = px + cx, by = py + cy;
      return bx < 0 || bx >= W || by >= H || (by >= 0 && board[by][bx]);
    });
  }
  function move(dx) { if (!over && cur && !collides(cur.cells, cur.x + dx, cur.y)) { cur.x += dx; draw(); } }
  function rotate() {
    if (over || !cur) return;
    const rot = cur.cells.map(([cx, cy]) => [cy, 2 - cx]);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!collides(rot, cur.x + kick, cur.y)) { cur.cells = rot; cur.x += kick; draw(); return; }
    }
  }
  function lock() {
    cur.cells.forEach(([cx, cy]) => { const by = cur.y + cy; if (by >= 0) board[by][cur.x + cx] = cur.color; });
    let cleared = 0;
    board = board.filter(r => { if (r.every(v => v)) { cleared++; return false; } return true; });
    while (board.length < H) board.unshift(Array(W).fill(0));
    if (cleared) { lines += cleared; score += [0, 100, 300, 500, 800][cleared] * level(); }
    spawn(); draw();
  }
  function step() {
    if (over || !cur) return;
    if (!collides(cur.cells, cur.x, cur.y + 1)) { cur.y++; draw(); }
    else lock();
  }
  function hardDrop() {
    if (over || !cur) return;
    let d = 0;
    while (!collides(cur.cells, cur.x, cur.y + 1)) { cur.y++; d++; }
    score += d * 2; lock();
  }
  function draw() {
    x.fillStyle = '#0f1226'; x.fillRect(0, 0, 360, H * CELL);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      x.fillStyle = board[r][c] || '#1c2147';
      x.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
    }
    if (cur) {
      x.fillStyle = cur.color;
      cur.cells.forEach(([cx, cy]) => { if (cur.y + cy >= 0) x.fillRect((cur.x + cx) * CELL + 1, (cur.y + cy) * CELL + 1, CELL - 2, CELL - 2); });
    }
    x.fillStyle = '#fff'; x.font = 'bold 16px system-ui'; x.textAlign = 'left';
    x.fillText('التالي:', 255, 30);
    x.fillStyle = next.color;
    next.cells.forEach(([cx, cy]) => x.fillRect(262 + cx * 20, 44 + cy * 20, 18, 18));
    x.fillStyle = '#fbbf24'; x.font = 'bold 15px system-ui';
    x.fillText('نقاط: ' + score, 255, 170);
    x.fillText('صفوف: ' + lines, 255, 195);
    x.fillText('مستوى: ' + level(), 255, 220);
    if (over) { x.fillStyle = '#f87171'; x.font = 'bold 24px system-ui'; x.fillText('انتهت!', 255, 270); }
    if (!over) SC('مكعبات ساقطة — النقاط: ' + score + ' | صفوف: ' + lines + ' | المستوى: ' + level());
  }
  keys(gen, {
    ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowDown: () => step(),
    ArrowUp: rotate, ' ': hardDrop, a: () => move(-1), d: () => move(1), s: () => step(), w: rotate
  });
  let sx = 0, sy = 0;
  cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  cv.addEventListener('pointerup', e => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { rotate(); return; }
    if (Math.abs(dx) > Math.abs(dy)) move(Math.sign(dx));
    else if (dy > 0) hardDrop(); else rotate();
  });
  spawn(); draw();
  every(gen, 50, () => {
    if (over) return;
    tick++;
    const period = Math.max(3, 15 - level() * 2);
    if (tick % period === 0) step();
  });
});

/* ================= أعمدة الجواهر ================= */
reg('jewel-columns', (g, gen, again) => {
  const W = 6, H = 13, CELL = 30;
  const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
  let board = Array.from({ length: H }, () => Array(W).fill(-1));
  let cur = null, score = 0, clearedTotal = 0, over = false, tick = 0;
  info(g, '🔷 أعمدة الجواهر: عمود من ٣ جواهر يسقط — حرّكه وبدّل ترتيب جواهره، واعمل صفوفًا من ٣ جواهر متشابهة أفقيًا أو عموديًا أو قطريًا لتختفي.');
  const [cv, x] = cvs(g, 330, H * CELL);
  const rr = row(g);
  btn(rr, '⬅️', () => move(-1)); btn(rr, '➡️', () => move(1));
  btn(rr, '🔀 تبديل', cycle); btn(rr, '⬇️', () => step()); btn(rr, '⤓ إسقاط', hardDrop);
  btn(rr, '🔄 من جديد', again);
  const level = () => 1 + Math.floor(clearedTotal / 30);
  function spawn() {
    cur = { x: 2, y: 0, gems: [rnd(5), rnd(5), rnd(5)] };
    if (board[2][2] >= 0) { over = true; SC('انتهت اللعبة! النقاط: ' + score + ' | جواهر أزلتها: ' + clearedTotal); }
  }
  function canFall() { return cur.y + 3 < H && board[cur.y + 3][cur.x] < 0; }
  function move(dx) {
    if (over || !cur) return;
    const nx = cur.x + dx;
    if (nx < 0 || nx >= W) return;
    for (let k = 0; k < 3; k++) if (board[cur.y + k][nx] >= 0) return;
    cur.x = nx; draw();
  }
  function cycle() { if (!over && cur) { cur.gems.unshift(cur.gems.pop()); draw(); } }
  function lockAndResolve() {
    cur.gems.forEach((v, k) => board[cur.y + k][cur.x] = v);
    let chain = 1;
    const resolveStep = () => {
      const hit = new Set();
      const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const v = board[r][c];
        if (v < 0) continue;
        dirs.forEach(([dr, dc]) => {
          const cells = [[r, c]];
          let rr2 = r + dr, cc = c + dc;
          while (rr2 >= 0 && rr2 < H && cc >= 0 && cc < W && board[rr2][cc] === v) { cells.push([rr2, cc]); rr2 += dr; cc += dc; }
          if (cells.length >= 3) cells.forEach(([a, b]) => hit.add(a * W + b));
        });
      }
      if (!hit.size) { spawn(); draw(); return; }
      score += hit.size * 20 * chain; clearedTotal += hit.size; chain++;
      hit.forEach(i => board[Math.floor(i / W)][i % W] = -1);
      for (let c = 0; c < W; c++) {
        const col = [];
        for (let r = H - 1; r >= 0; r--) if (board[r][c] >= 0) col.push(board[r][c]);
        for (let r = H - 1, k = 0; r >= 0; r--, k++) board[r][c] = k < col.length ? col[k] : -1;
      }
      draw();
      setTimeout(resolveStep, 240);
    };
    resolveStep();
  }
  function step() {
    if (over || !cur) return;
    if (canFall()) { cur.y++; draw(); } else lockAndResolve();
  }
  function hardDrop() { if (!over && cur) { while (canFall()) cur.y++; lockAndResolve(); } }
  function gem(cx, cy, v) {
    x.fillStyle = colors[v];
    x.beginPath();
    x.moveTo(cx, cy - 12); x.lineTo(cx + 12, cy); x.lineTo(cx, cy + 12); x.lineTo(cx - 12, cy);
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.45)';
    x.beginPath(); x.arc(cx - 4, cy - 4, 3.5, 0, 7); x.fill();
  }
  function draw() {
    x.fillStyle = '#0f1226'; x.fillRect(0, 0, 330, H * CELL);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      x.fillStyle = '#1c2147'; x.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
      if (board[r][c] >= 0) gem(c * CELL + 15, r * CELL + 15, board[r][c]);
    }
    if (cur && !over) cur.gems.forEach((v, k) => gem(cur.x * CELL + 15, (cur.y + k) * CELL + 15, v));
    x.fillStyle = '#fbbf24'; x.font = 'bold 15px system-ui'; x.textAlign = 'left';
    x.fillText('نقاط: ' + score, 200, 40);
    x.fillText('مستوى: ' + level(), 200, 65);
    x.fillText('أزلت: ' + clearedTotal, 200, 90);
    if (!over) SC('أعمدة الجواهر — النقاط: ' + score + ' | المستوى: ' + level() + ' | جواهر مزالة: ' + clearedTotal);
  }
  keys(gen, {
    ArrowLeft: () => move(-1), ArrowRight: () => move(1), ArrowDown: () => step(),
    ArrowUp: cycle, ' ': hardDrop, a: () => move(-1), d: () => move(1), s: () => step(), w: cycle
  });
  cv.addEventListener('pointerdown', e => {
    const [mx] = pos(cv, e, 330, H * CELL);
    if (mx < 90) move(-1); else if (mx > 150) move(1); else cycle();
  });
  spawn(); draw();
  every(gen, 60, () => {
    if (over) return;
    tick++;
    if (tick % Math.max(3, 13 - level() * 2) === 0) step();
  });
});

/* ================= كسر الطوب — حزمة مراحل ================= */
reg('breakout-levels', (g, gen, again) => {
  const W = 360, H = 480;
  let level = 1, score = 0, lives = 3;
  info(g, '🧱 كسر الطوب: حرّك المضرب بالماوس أو اللمس أو الأسهم واكسر كل الطوب. كل مرحلة بنقشة مختلفة وسرعة أعلى!');
  const [cv, x] = cvs(g, W, H);
  const rr = row(g);
  btn(rr, '🚀 إطلاق الكرة', launch);
  btn(rr, '🔄 من جديد', again);
  let paddleX = W / 2, ball = null, bricks = [], launched = false, over = false;
  function buildLevel() {
    bricks = [];
    const cols = 8, bw = 40, bh = 18, rows = 5 + Math.min(3, level);
    const pattern = (level - 1) % 4;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let on = true;
      if (pattern === 1) on = c >= Math.floor(r / 2) && c < cols - Math.floor(r / 2);
      if (pattern === 2) on = (r + c) % 2 === 0;
      if (pattern === 3) on = c % 3 !== 1 || r === rows - 1;
      if (on) bricks.push({ x: 12 + c * (bw + 2), y: 50 + r * (bh + 4), w: bw, h: bh, hp: (level >= 3 && r === 0) ? 2 : 1, color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6'][r % 8] });
    }
    resetBall();
  }
  function resetBall() {
    launched = false;
    ball = { x: paddleX, y: H - 46, vx: 0, vy: 0, r: 7 };
  }
  function launch() {
    if (over || launched) return;
    const sp = 3.4 + level * .45;
    ball.vx = (Math.random() < .5 ? -1 : 1) * sp * .7;
    ball.vy = -sp;
    launched = true;
  }
  function draw() {
    x.fillStyle = '#111827'; x.fillRect(0, 0, W, H);
    bricks.forEach(b => {
      x.fillStyle = b.color; x.globalAlpha = b.hp === 2 ? 1 : .82;
      x.fillRect(b.x, b.y, b.w, b.h);
      x.globalAlpha = 1;
      if (b.hp === 2) { x.fillStyle = '#fff'; x.font = 'bold 11px system-ui'; x.textAlign = 'center'; x.fillText('2', b.x + b.w / 2, b.y + 13); }
    });
    x.fillStyle = '#f59e0b';
    x.fillRect(paddleX - 42, H - 34, 84, 12);
    x.fillStyle = '#fff';
    x.beginPath(); x.arc(ball.x, ball.y, ball.r, 0, 7); x.fill();
    x.font = 'bold 15px system-ui'; x.textAlign = 'left'; x.fillStyle = '#fbbf24';
    x.fillText('مرحلة ' + level + '  ❤️×' + lives, 10, 24);
    x.textAlign = 'right'; x.fillText('نقاط: ' + score, W - 10, 24);
    if (!launched && !over) { x.textAlign = 'center'; x.fillStyle = '#c7cdf5'; x.fillText('اضغط إطلاق أو مسافة', W / 2, H - 70); }
    if (!over) SC('كسر الطوب — المرحلة ' + level + ' | النقاط: ' + score + ' | طوب متبقٍ: ' + bricks.length + ' | قلوب: ' + lives);
  }
  function step() {
    if (over) return;
    if (!launched) { ball.x = paddleX; draw(); return; }
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < ball.r || ball.x > W - ball.r) ball.vx *= -1;
    if (ball.y < ball.r) ball.vy = Math.abs(ball.vy);
    if (ball.vy > 0 && ball.y + ball.r >= H - 34 && ball.y < H - 20 && Math.abs(ball.x - paddleX) < 48) {
      const rel = (ball.x - paddleX) / 42;
      const sp = Math.hypot(ball.vx, ball.vy) * 1.01;
      ball.vx = rel * sp * .85;
      ball.vy = -Math.sqrt(Math.max(4, sp * sp - ball.vx * ball.vx));
      ball.y = H - 42;
    }
    for (let i = 0; i < bricks.length; i++) {
      const b = bricks[i];
      if (ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w && ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h) {
        b.hp--;
        score += 10;
        if (b.hp <= 0) { bricks.splice(i, 1); score += 10; }
        ball.vy *= -1;
        break;
      }
    }
    if (ball.y > H + 10) {
      lives--;
      if (lives <= 0) { over = true; SC('انتهت اللعبة في المرحلة ' + level + '! النقاط: ' + score); }
      else resetBall();
    }
    if (!bricks.length && !over) {
      level++; score += 200;
      SC('🎉 كسرت كل الطوب! للمرحلة ' + level + ' — النقاط: ' + score);
      buildLevel();
    }
    draw();
  }
  cv.addEventListener('pointermove', e => { paddleX = clamp(pos(cv, e, W, H)[0], 42, W - 42); });
  cv.addEventListener('pointerdown', e => { paddleX = clamp(pos(cv, e, W, H)[0], 42, W - 42); launch(); });
  keys(gen, {
    ArrowLeft: () => paddleX = clamp(paddleX - 26, 42, W - 42),
    ArrowRight: () => paddleX = clamp(paddleX + 26, 42, W - 42),
    ' ': launch
  });
  buildLevel(); draw();
  every(gen, 16, step);
});

/* ================= بينبول خفيف ================= */
reg('pinball-lite', (g, gen, again) => {
  const W = 340, H = 500;
  let score = 0, balls = 3, over = false;
  let ball = null, flipL = 0, flipR = 0;
  const bumpers = [{ x: 90, y: 130, r: 24, c: '#ef4444' }, { x: 250, y: 130, r: 24, c: '#3b82f6' }, { x: 170, y: 215, r: 26, c: '#eab308' }];
  const targets = [{ x: 60, y: 300, hit: false }, { x: 280, y: 300, hit: false }, { x: 170, y: 330, hit: false }];
  info(g, '🕹️ بينبول: اضرب المصدّات الملونة وأهداف ⭐، وحرّك الزعانف بالأسهم أو أزرار اليسار واليمين (أو اضغط جانبي الشاشة) حتى لا تسقط الكرة!');
  const [cv, x] = cvs(g, W, H);
  const rr = row(g);
  const bl = btn(rr, '◀ زعنفة يسار', () => press(0), 'min-width:130px;padding:14px');
  const br = btn(rr, 'زعنفة يمين ▶', () => press(1), 'min-width:130px;padding:14px');
  btn(rr, '🔄 من جديد', again);
  function serve() {
    ball = { x: 315, y: 430, vx: 0, vy: -13.5, r: 9 };
    targets.forEach(t => t.hit = false);
  }
  function press(side) {
    if (over || !ball) return;
    if (side === 0) flipL = 8; else flipR = 8;
    const fx = side === 0 ? 105 : 235;
    if (ball.y > H - 105 && Math.abs(ball.x - fx) < 62 && ball.vy > -2) {
      ball.vy = -12.5;
      ball.vx = (side === 0 ? 1 : -1) * (2.5 + Math.abs(ball.x - fx) / 18);
      score += 5;
    }
  }
  function draw() {
    x.fillStyle = '#1e1b4b'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#818cf8'; x.lineWidth = 5;
    x.strokeRect(8, 8, W - 16, H - 16);
    x.beginPath(); x.moveTo(8, H - 90); x.lineTo(72, H - 48); x.stroke();
    x.beginPath(); x.moveTo(W - 8, H - 90); x.lineTo(W - 72, H - 48); x.stroke();
    bumpers.forEach(b => {
      x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(b.x, b.y, b.r * .45, 0, 7); x.fill();
    });
    targets.forEach(t => {
      x.font = '26px system-ui'; x.textAlign = 'center';
      x.globalAlpha = t.hit ? .25 : 1;
      x.fillText('⭐', t.x, t.y);
      x.globalAlpha = 1;
    });
    const drawFlip = (fx, dir, active) => {
      x.strokeStyle = '#f59e0b'; x.lineWidth = 11; x.lineCap = 'round';
      x.beginPath(); x.moveTo(fx, H - 48);
      x.lineTo(fx + dir * 52, H - 48 + (active ? -26 : 16));
      x.stroke();
    };
    drawFlip(72, 1, flipL > 0);
    drawFlip(W - 72, -1, flipR > 0);
    if (ball) {
      x.fillStyle = '#e2e8f0'; x.beginPath(); x.arc(ball.x, ball.y, ball.r, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.arc(ball.x - 3, ball.y - 3, 3, 0, 7); x.fill();
    }
    x.fillStyle = '#fbbf24'; x.font = 'bold 16px system-ui'; x.textAlign = 'left';
    x.fillText('نقاط: ' + score, 16, 32);
    x.textAlign = 'right'; x.fillText('كرات: ' + '⚪'.repeat(Math.max(0, balls)), W - 16, 32);
    if (!over) SC('بينبول — النقاط: ' + score + ' | كرات متبقية: ' + balls);
  }
  function step() {
    if (over || !ball) return;
    if (flipL > 0) flipL--;
    if (flipR > 0) flipR--;
    ball.vy += .32;
    ball.vx *= .999; ball.vy *= .999;
    ball.x += ball.vx; ball.y += ball.vy;
    if (ball.x < 17) { ball.x = 17; ball.vx = Math.abs(ball.vx) * .85; }
    if (ball.x > W - 17) { ball.x = W - 17; ball.vx = -Math.abs(ball.vx) * .85; }
    if (ball.y < 17) { ball.y = 17; ball.vy = Math.abs(ball.vy) * .85; }
    bumpers.forEach(b => {
      const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy);
      if (d < b.r + ball.r && d > 0) {
        const nx = dx / d, ny = dy / d;
        ball.x = b.x + nx * (b.r + ball.r);
        ball.y = b.y + ny * (b.r + ball.r);
        const dot = ball.vx * nx + ball.vy * ny;
        ball.vx = (ball.vx - 2 * dot * nx) * 1.15 + nx * 1.6;
        ball.vy = (ball.vy - 2 * dot * ny) * 1.15 + ny * 1.6;
        score += 100;
      }
    });
    targets.forEach(t => {
      if (!t.hit && Math.hypot(ball.x - t.x, ball.y - t.y) < 22) {
        t.hit = true; score += 250;
        if (targets.every(o => o.hit)) { score += 1000; targets.forEach(o => o.hit = false); SC('⭐⭐⭐ كل الأهداف! مكافأة ١٠٠٠ — النقاط: ' + score); }
      }
    });
    // منحدرات جانبية نحو الزعانف
    if (ball.y > H - 95 && ball.x < 78 && ball.vy > 0) { ball.vx += .35; }
    if (ball.y > H - 95 && ball.x > W - 78 && ball.vy > 0) { ball.vx -= .35; }
    if (ball.y > H - 18) {
      balls--;
      if (balls <= 0) { over = true; ball = null; SC('انتهت اللعبة! نقاطك النهائية: ' + score); draw(); return; }
      serve();
    }
    draw();
  }
  cv.addEventListener('pointerdown', e => { const [mx] = pos(cv, e, W, H); press(mx < W / 2 ? 0 : 1); });
  keys(gen, { ArrowLeft: () => press(0), ArrowRight: () => press(1), a: () => press(0), d: () => press(1), ' ': () => { press(0); press(1); } });
  serve(); draw();
  every(gen, 16, step);
});

/* ================= بلياردو خفيف ================= */
reg('pool-billiards-lite', (g, gen, again) => {
  const W = 380, H = 520, R = 13;
  const pockets = [[22, 22], [W - 22, 22], [18, H / 2], [W - 18, H / 2], [22, H - 22], [W - 22, H - 22]];
  let balls = [], shots = 0, potted = 0, over = false;
  let aiming = null;
  info(g, '🎱 بلياردو: اضغط واسحب من الكرة البيضاء لتحديد الاتجاه والقوة ثم اتركها لتسدد. أدخل الكرات الست الملونة في الجيوب بأقل عدد ضربات!');
  const [cv, x] = cvs(g, W, H);
  const rr = row(g);
  btn(rr, '🔄 من جديد', again);
  function setup() {
    balls = [{ x: W / 2, y: H - 130, vx: 0, vy: 0, c: '#fff', cue: true, gone: false }];
    const cols = ['#eab308', '#3b82f6', '#ef4444', '#a855f7', '#f97316', '#22c55e'];
    const spots = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2]];
    spots.forEach(([dx, dy], i) => balls.push({ x: W / 2 + dx * (R + 2), y: 130 + dy * (R * 1.8), vx: 0, vy: 0, c: cols[i], num: i + 1, gone: false }));
  }
  const moving = () => balls.some(b => !b.gone && Math.hypot(b.vx, b.vy) > .08);
  function draw() {
    x.fillStyle = '#14532d'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#92400e'; x.lineWidth = 18; x.strokeRect(9, 9, W - 18, H - 18);
    x.fillStyle = '#052e16';
    pockets.forEach(([px, py]) => { x.beginPath(); x.arc(px, py, 19, 0, 7); x.fill(); });
    if (aiming && !moving()) {
      const cue = balls[0];
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.setLineDash([7, 6]);
      x.beginPath(); x.moveTo(cue.x, cue.y); x.lineTo(aiming[0], aiming[1]); x.stroke();
      x.setLineDash([]);
    }
    balls.forEach(b => {
      if (b.gone) return;
      x.fillStyle = b.c; x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill();
      if (!b.cue) {
        x.fillStyle = '#fff'; x.beginPath(); x.arc(b.x, b.y, 7.5, 0, 7); x.fill();
        x.fillStyle = '#111'; x.font = 'bold 10px system-ui'; x.textAlign = 'center';
        x.fillText(b.num, b.x, b.y + 3.5);
      }
    });
    if (!over) SC('بلياردو — كرات في الجيوب: ' + potted + '/٦ | ضربات: ' + shots + (moving() ? ' | الكرة تتحرك…' : ' | اسحب للتسديد'));
  }
  function step() {
    if (over) return;
    balls.forEach(b => {
      if (b.gone) return;
      b.x += b.vx; b.y += b.vy;
      b.vx *= .985; b.vy *= .985;
      if (Math.hypot(b.vx, b.vy) < .05) { b.vx = 0; b.vy = 0; }
      if (b.x < 26 + R) { b.x = 26 + R; b.vx = Math.abs(b.vx) * .9; }
      if (b.x > W - 26 - R) { b.x = W - 26 - R; b.vx = -Math.abs(b.vx) * .9; }
      if (b.y < 26 + R) { b.y = 26 + R; b.vy = Math.abs(b.vy) * .9; }
      if (b.y > H - 26 - R) { b.y = H - 26 - R; b.vy = -Math.abs(b.vy) * .9; }
      pockets.forEach(([px, py]) => {
        if (!b.gone && Math.hypot(b.x - px, b.y - py) < 20) {
          if (b.cue) {
            b.x = W / 2; b.y = H - 130; b.vx = b.vy = 0; shots++;
            SC('⚪ الكرة البيضاء وقعت في الجيب! ضربة جزاء — ضربات: ' + shots);
          } else {
            b.gone = true; b.vx = b.vy = 0; potted++;
            if (potted === 6) { over = true; SC('🎉 أدخلت كل الكرات في ' + shots + ' ضربة!'); }
          }
        }
      });
    });
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j];
      if (a.gone || b.gone) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < R * 2) {
        const nx = dx / d, ny = dy / d;
        const overlap = (R * 2 - d) / 2;
        a.x -= nx * overlap; a.y -= ny * overlap;
        b.x += nx * overlap; b.y += ny * overlap;
        const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (p > 0) {
          a.vx -= p * nx; a.vy -= p * ny;
          b.vx += p * nx; b.vy += p * ny;
        }
      }
    }
    draw();
  }
  cv.addEventListener('pointerdown', e => { if (!moving() && !over) aiming = pos(cv, e, W, H); });
  cv.addEventListener('pointermove', e => { if (aiming) aiming = pos(cv, e, W, H); });
  cv.addEventListener('pointerup', e => {
    if (!aiming || over) return;
    const cue = balls[0];
    const [mx, my] = pos(cv, e, W, H);
    const dx = mx - cue.x, dy = my - cue.y, d = Math.hypot(dx, dy);
    aiming = null;
    if (d < 14 || moving()) return;
    const power = clamp(d / 14, 2, 15);
    cue.vx = dx / d * power; cue.vy = dy / d * power;
    shots++;
  });
  keys(gen, {
    ArrowUp: () => shootKey(0, -1), ArrowDown: () => shootKey(0, 1),
    ArrowLeft: () => shootKey(-1, 0), ArrowRight: () => shootKey(1, 0)
  });
  function shootKey(dx, dy) {
    if (over || moving()) return;
    balls[0].vx = dx * 9; balls[0].vy = dy * 9; shots++;
  }
  setup(); draw();
  every(gen, 16, step);
});

/* ================= بولينج ================= */
reg('bowling-game', (g, gen, again) => {
  const W = 340, H = 460;
  let frame = 1, throwInFrame = 1, pinsLeft = 10, total = 0, over = false;
  let phase = 'aim', aim = 0, power = 0, dir = 1, ballAnim = null;
  info(g, '🎳 بولينج: اضغط مرة لتثبيت الاتجاه (المنتصف أفضل)، ومرة ثانية لتثبيت القوة (حوالي ٧٥٪ مثالية). ١٠ جولات — السترايك والسبير يعطيان مكافأة!');
  const [cv, x] = cvs(g, W, H);
  const rr = row(g);
  const actBtn = btn(rr, '🎯 ثبّت الاتجاه', act, 'min-width:180px;padding:13px;font-size:17px');
  btn(rr, '🔄 من جديد', again);
  const pinPos = [];
  [[0], [-1, 1], [-2, 0, 2], [-3, -1, 1, 3]].forEach((rowArr, r) =>
    rowArr.forEach(c => pinPos.push([W / 2 + c * 26, 70 + r * 34])));
  let standing = Array(10).fill(true);
  function act() {
    if (over || phase === 'roll') return;
    if (phase === 'aim') { phase = 'power'; power = 0; dir = 1; actBtn.textContent = '💪 ثبّت القوة وارمِ!'; }
    else if (phase === 'power') {
      phase = 'roll';
      actBtn.textContent = '🎳 الكرة تتدحرج…';
      ballAnim = { y: H - 50, x: W / 2 + aim * 90, t: 0 };
    }
  }
  function finishThrow() {
    const aimErr = Math.abs(aim);
    const powErr = Math.abs(power - 75) / 75;
    const quality = clamp(1 - aimErr * 1.15 - powErr * .8, 0, 1);
    let knock = Math.round(pinsLeft * quality + (Math.random() * 2 - .6));
    if (quality > .93) knock = pinsLeft;
    knock = clamp(knock, 0, pinsLeft);
    const standingIdx = standing.map((v, i) => v ? i : -1).filter(i => i >= 0);
    shuffle(standingIdx).slice(0, knock).forEach(i => standing[i] = false);
    pinsLeft -= knock;
    let msg = 'أسقطت ' + knock + ' قارورة';
    if (throwInFrame === 1 && pinsLeft === 0) { total += 10 + 5; msg = '🎳 سترايك! +١٥ نقطة'; nextFrame(); }
    else if (throwInFrame === 2 && pinsLeft === 0) { total += knock + 3; msg = '✨ سبير! مكافأة +٣'; nextFrame(); }
    else {
      total += knock;
      if (throwInFrame === 1) { throwInFrame = 2; resetPhase(); }
      else nextFrame();
    }
    if (!over) SC(msg + ' — الجولة ' + frame + '/١٠ | مجموعك: ' + total);
    draw();
  }
  function resetPhase() { phase = 'aim'; dir = 1; actBtn.textContent = '🎯 ثبّت الاتجاه'; }
  function nextFrame() {
    frame++; throwInFrame = 1; pinsLeft = 10; standing = Array(10).fill(true);
    if (frame > 10) {
      over = true; phase = 'done';
      actBtn.textContent = '🏁 انتهت اللعبة';
      SC('🏆 انتهت مباراة البولينج! مجموعك النهائي: ' + total + ' نقطة');
    } else resetPhase();
  }
  function draw() {
    x.fillStyle = '#78350f'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#b45309'; x.fillRect(45, 0, W - 90, H);
    x.fillStyle = 'rgba(255,255,255,.14)';
    for (let i = 0; i < 5; i++) x.fillRect(70 + i * 50, 0, 3, H);
    pinPos.forEach(([px, py], i) => {
      x.font = '30px system-ui'; x.textAlign = 'center';
      x.globalAlpha = standing[i] ? 1 : .18;
      x.fillText('🎳', px, py);
      x.globalAlpha = 1;
    });
    if (ballAnim) {
      x.font = '34px system-ui'; x.textAlign = 'center';
      x.fillText('⚫', ballAnim.x, ballAnim.y);
    }
    // شريط الاتجاه / القوة
    x.fillStyle = '#111827'; x.fillRect(30, H - 42, W - 60, 20);
    if (phase === 'aim') {
      x.fillStyle = '#22c55e'; x.fillRect(W / 2 - 14, H - 42, 28, 20);
      x.fillStyle = '#fff'; x.fillRect(W / 2 + aim * (W / 2 - 40) - 3, H - 46, 6, 28);
    } else if (phase === 'power') {
      x.fillStyle = power > 88 ? '#ef4444' : '#f59e0b';
      x.fillRect(30, H - 42, (W - 60) * power / 100, 20);
      x.fillStyle = '#22c55e'; x.fillRect(30 + (W - 60) * .75 - 3, H - 46, 6, 28);
    }
    x.fillStyle = '#fff'; x.font = 'bold 15px system-ui'; x.textAlign = 'center';
    x.fillText('جولة ' + Math.min(frame, 10) + '/١٠ — رمية ' + throwInFrame + ' — نقاط: ' + total, W / 2, 26);
  }
  every(gen, 30, () => {
    if (over) return;
    if (phase === 'aim') { aim += dir * .045; if (aim > 1 || aim < -1) dir *= -1; aim = clamp(aim, -1, 1); }
    else if (phase === 'power') { power += dir * 3.2; if (power > 100 || power < 0) dir *= -1; power = clamp(power, 0, 100); }
    else if (phase === 'roll' && ballAnim) {
      ballAnim.t += .045;
      ballAnim.y = H - 50 - ballAnim.t * (H - 170);
      ballAnim.x += aim * 1.1;
      if (ballAnim.t >= 1) { ballAnim = null; finishThrow(); return; }
    }
    draw();
  });
  keys(gen, { ' ': act, Enter: act });
  cv.addEventListener('pointerdown', act);
  draw();
  SC('بولينج — الجولة ١/١٠ | اضغط لتثبيت الاتجاه في المنتصف');
});

/* ================= جولف مصغر ٩ حفر ================= */
reg('mini-golf-9holes', (g, gen, again) => {
  const W = 360, H = 480;
  let hole = 1, strokes = 0, totalStrokes = 0, totalPar = 0, over = false;
  let ball = null, cup = null, obstacles = [], aiming = null, par = 3;
  info(g, '⛳ جولف مصغر: اسحب بعيدًا عن الكرة (مثل المقلاع) ثم اتركها لتضرب. أكمل ٩ حفر بأقل ضربات — تجنّب الأشجار والرمال!');
  const [cv, x] = cvs(g, W, H);
  const rr = row(g);
  btn(rr, '🔄 من جديد', again);
  function seeded(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function setupHole() {
    const rndS = seeded(hole * 7 + 3);
    par = hole % 3 === 0 ? 4 : 3;
    ball = { x: 60 + rndS() * 60, y: H - 70, vx: 0, vy: 0 };
    cup = { x: 70 + rndS() * (W - 140), y: 70 + rndS() * 70 };
    obstacles = [];
    const count = 2 + Math.min(4, hole);
    for (let i = 0; i < count; i++) {
      obstacles.push({
        x: 50 + rndS() * (W - 100), y: 170 + rndS() * 200,
        r: 20 + rndS() * 16, sand: i % 3 === 2
      });
    }
    strokes = 0; aiming = null;
    SC('الحفرة ' + hole + '/٩ (بار ' + par + ') — اسحب واضرب! مجموع ضرباتك: ' + totalStrokes);
  }
  const moving = () => ball && Math.hypot(ball.vx, ball.vy) > .12;
  function draw() {
    x.fillStyle = '#166534'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#15803d';
    for (let i = 0; i < 6; i++) x.fillRect(0, i * 80, W, 40);
    obstacles.forEach(o => {
      if (o.sand) {
        x.fillStyle = '#fde68a'; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.fill();
      } else {
        x.font = (o.r * 1.7) + 'px system-ui'; x.textAlign = 'center';
        x.fillText('🌳', o.x, o.y + o.r * .6);
      }
    });
    x.fillStyle = '#052e16'; x.beginPath(); x.arc(cup.x, cup.y, 12, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(cup.x, cup.y); x.lineTo(cup.x, cup.y - 42); x.stroke();
    x.fillStyle = '#ef4444';
    x.beginPath(); x.moveTo(cup.x, cup.y - 42); x.lineTo(cup.x + 26, cup.y - 33); x.lineTo(cup.x, cup.y - 24); x.closePath(); x.fill();
    if (aiming && !moving()) {
      x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3; x.setLineDash([6, 6]);
      x.beginPath(); x.moveTo(ball.x, ball.y);
      x.lineTo(ball.x + (ball.x - aiming[0]), ball.y + (ball.y - aiming[1]));
      x.stroke(); x.setLineDash([]);
    }
    x.fillStyle = '#fff'; x.beginPath(); x.arc(ball.x, ball.y, 9, 0, 7); x.fill();
    x.fillStyle = '#fbbf24'; x.font = 'bold 15px system-ui'; x.textAlign = 'left';
    x.fillText('حفرة ' + hole + '/٩  بار ' + par, 12, 24);
    x.textAlign = 'right';
    x.fillText('ضربات: ' + strokes + '  مجموع: ' + totalStrokes, W - 12, 24);
  }
  function step() {
    if (over || !ball) return;
    if (moving()) {
      ball.x += ball.vx; ball.y += ball.vy;
      let friction = .982;
      obstacles.forEach(o => {
        const d = Math.hypot(ball.x - o.x, ball.y - o.y);
        if (o.sand && d < o.r) friction = .93;
        if (!o.sand && d < o.r * .62 && d > 0) {
          const nx = (ball.x - o.x) / d, ny = (ball.y - o.y) / d;
          ball.x = o.x + nx * o.r * .62; ball.y = o.y + ny * o.r * .62;
          const dot = ball.vx * nx + ball.vy * ny;
          ball.vx = (ball.vx - 2 * dot * nx) * .7;
          ball.vy = (ball.vy - 2 * dot * ny) * .7;
        }
      });
      ball.vx *= friction; ball.vy *= friction;
      if (ball.x < 14) { ball.x = 14; ball.vx = Math.abs(ball.vx) * .8; }
      if (ball.x > W - 14) { ball.x = W - 14; ball.vx = -Math.abs(ball.vx) * .8; }
      if (ball.y < 14) { ball.y = 14; ball.vy = Math.abs(ball.vy) * .8; }
      if (ball.y > H - 14) { ball.y = H - 14; ball.vy = -Math.abs(ball.vy) * .8; }
      const dc = Math.hypot(ball.x - cup.x, ball.y - cup.y);
      if (dc < 13 && Math.hypot(ball.vx, ball.vy) < 4.2) {
        totalStrokes += strokes; totalPar += par;
        const diff = strokes - par;
        const label = diff <= -2 ? '🦅 إيجل!' : diff === -1 ? '🐦 بيردي!' : diff === 0 ? 'بار!' : '+' + diff;
        if (hole === 9) {
          over = true;
          SC('🏆 أنهيت ٩ حفر بـ' + totalStrokes + ' ضربة (البار الكلي ' + totalPar + ') — ' + (totalStrokes <= totalPar ? 'أداء المحترفين!' : 'حاول تحسين نتيجتك'));
        } else {
          SC('⛳ دخلت الحفرة ' + hole + ' في ' + strokes + ' ضربات — ' + label + ' المجموع: ' + totalStrokes);
          hole++; setupHole();
        }
      }
    }
    draw();
  }
  cv.addEventListener('pointerdown', e => { if (!moving() && !over) aiming = pos(cv, e, W, H); });
  cv.addEventListener('pointermove', e => { if (aiming) aiming = pos(cv, e, W, H); });
  cv.addEventListener('pointerup', e => {
    if (!aiming || over || moving()) { aiming = null; return; }
    const [mx, my] = pos(cv, e, W, H);
    const dx = ball.x - mx, dy = ball.y - my, d = Math.hypot(dx, dy);
    aiming = null;
    if (d < 12) return;
    const power = clamp(d / 9, 1.5, 13);
    ball.vx = dx / d * power; ball.vy = dy / d * power;
    strokes++;
    SC('الحفرة ' + hole + '/٩ — ضربات هذه الحفرة: ' + strokes + ' (بار ' + par + ')');
  });
  keys(gen, {
    ArrowUp: () => keyShot(0, -1), ArrowDown: () => keyShot(0, 1),
    ArrowLeft: () => keyShot(-1, 0), ArrowRight: () => keyShot(1, 0)
  });
  function keyShot(dx, dy) {
    if (over || moving()) return;
    ball.vx = dx * 7; ball.vy = dy * 7; strokes++;
  }
  setupHole(); draw();
  every(gen, 16, step);
});

/* ================= تنس / تنس طاولة ضد الكمبيوتر ================= */
function racketGame(kind) {
  return (g, gen, again) => {
    const tennis = kind === 'tennis';
    const W = tennis ? 360 : 330, H = tennis ? 500 : 460;
    const target = tennis ? 7 : 11;
    let myScore = 0, aiScore = 0, matchesWon = 0, over = false;
    let px = W / 2, ax = W / 2, ball = null, rally = 0;
    info(g, tennis
      ? '🎾 تنس ضد الكمبيوتر: حرّك مضربك بالماوس أو اللمس أو الأسهم وردّ الكرة. أول من يصل إلى ٧ نقاط يكسب المباراة، وكل فوز يجعل الخصم أسرع!'
      : '🏓 تنس طاولة: طاولة أسرع ومضرب أصغر — أول من يصل إلى ١١ نقطة يكسب. حرّك مضربك باللمس أو الماوس أو الأسهم.');
    const [cv, x] = cvs(g, W, H);
    const rr = row(g);
    btn(rr, '🔄 مباراة جديدة', again);
    const paddleW = tennis ? 76 : 58;
    function serve(toPlayer) {
      const sp = (tennis ? 3.6 : 4.4) + matchesWon * .35;
      ball = { x: W / 2, y: H / 2, vx: (Math.random() * 2 - 1) * 2, vy: (toPlayer ? 1 : -1) * sp, r: tennis ? 9 : 7 };
      rally = 0;
    }
    function point(playerWon) {
      if (playerWon) myScore++; else aiScore++;
      if (myScore >= target || aiScore >= target) {
        if (myScore > aiScore) {
          matchesWon++;
          SC('🏆 كسبت المباراة ' + myScore + '-' + aiScore + '! انتصاراتك: ' + matchesWon + ' — الخصم القادم أسرع');
        } else {
          SC('خسرت المباراة ' + myScore + '-' + aiScore + ' — انتصاراتك السابقة: ' + matchesWon);
          matchesWon = 0;
        }
        myScore = 0; aiScore = 0;
        serve(true);
        return;
      }
      SC((playerWon ? '✅ نقطة لك! ' : '❌ نقطة للكمبيوتر. ') + 'النتيجة: أنت ' + myScore + ' — ' + aiScore + ' كمبيوتر (الهدف ' + target + ')');
      serve(!playerWon);
    }
    function draw() {
      x.fillStyle = tennis ? '#166534' : '#1e3a8a'; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3;
      x.strokeRect(24, 24, W - 48, H - 48);
      x.beginPath(); x.moveTo(24, H / 2); x.lineTo(W - 24, H / 2); x.stroke();
      if (tennis) {
        x.beginPath(); x.moveTo(W / 2, 24); x.lineTo(W / 2, H - 24); x.stroke();
        x.strokeRect(24, H * .28, W - 48, H * .44);
      }
      x.fillStyle = '#ef4444'; x.fillRect(ax - paddleW / 2, 34, paddleW, 12);
      x.fillStyle = '#f59e0b'; x.fillRect(px - paddleW / 2, H - 46, paddleW, 12);
      x.font = '22px system-ui'; x.textAlign = 'center';
      x.fillText(tennis ? '🎾' : '⚪', ball.x, ball.y + 7);
      x.fillStyle = '#fff'; x.font = 'bold 17px system-ui';
      x.fillText('كمبيوتر ' + aiScore + '  —  ' + myScore + ' أنت', W / 2, 20);
      if (!over && rally > 0) SC('النتيجة: أنت ' + myScore + ' — ' + aiScore + ' كمبيوتر | تبادل حالي: ' + rally + ' ضربة');
    }
    function step() {
      if (over) return;
      // ذكاء الخصم
      const aiSpeed = (tennis ? 3.1 : 3.8) + matchesWon * .5;
      if (ball.vy < 0) ax += clamp(ball.x - ax, -aiSpeed, aiSpeed) * .92;
      else ax += clamp(W / 2 - ax, -1.4, 1.4);
      ax = clamp(ax, paddleW / 2, W - paddleW / 2);
      ball.x += ball.vx; ball.y += ball.vy;
      if (ball.x < 30 || ball.x > W - 30) ball.vx *= -1;
      if (ball.vy > 0 && ball.y > H - 58 && ball.y < H - 34 && Math.abs(ball.x - px) < paddleW / 2 + 8) {
        const rel = (ball.x - px) / (paddleW / 2);
        const sp = Math.min(9.5, Math.hypot(ball.vx, ball.vy) * 1.045);
        ball.vx = rel * sp * .8;
        ball.vy = -Math.sqrt(Math.max(6, sp * sp - ball.vx * ball.vx));
        ball.y = H - 60; rally++;
      }
      if (ball.vy < 0 && ball.y < 58 && ball.y > 30 && Math.abs(ball.x - ax) < paddleW / 2 + 8) {
        const rel = (ball.x - ax) / (paddleW / 2) + (Math.random() * .5 - .25);
        const sp = Math.min(9.5, Math.hypot(ball.vx, ball.vy) * 1.04);
        ball.vx = clamp(rel, -1, 1) * sp * .8;
        ball.vy = Math.sqrt(Math.max(6, sp * sp - ball.vx * ball.vx));
        ball.y = 60; rally++;
      }
      if (ball.y > H - 8) point(false);
      else if (ball.y < 8) point(true);
      draw();
    }
    cv.addEventListener('pointermove', e => { px = clamp(pos(cv, e, W, H)[0], paddleW / 2, W - paddleW / 2); });
    cv.addEventListener('pointerdown', e => { px = clamp(pos(cv, e, W, H)[0], paddleW / 2, W - paddleW / 2); });
    keys(gen, {
      ArrowLeft: () => px = clamp(px - 30, paddleW / 2, W - paddleW / 2),
      ArrowRight: () => px = clamp(px + 30, paddleW / 2, W - paddleW / 2),
      a: () => px = clamp(px - 30, paddleW / 2, W - paddleW / 2),
      d: () => px = clamp(px + 30, paddleW / 2, W - paddleW / 2)
    });
    serve(true); draw();
    SC((tennis ? 'تنس' : 'تنس طاولة') + ' — أول من يصل إلى ' + target + ' نقاط يكسب!');
    every(gen, 16, step);
  };
}
reg('tennis-vs-ai', racketGame('tennis'));
reg('table-tennis', racketGame('table'));

/* ================= بطولة كرة السلة ================= */
reg('basketball-tournament', (g, gen, again) => {
  const rounds = ['ربع النهائي', 'نصف النهائي', 'النهائي 🏆'];
  let round = 0, trophies = 0;
  info(g, '🏀 بطولة كرة السلة: في كل دور عندك ٥ رميات ضد خصم. اضغط لتثبيت زاوية الرمي (المنتصف أفضل) ثم اضغط لتثبيت القوة — وتقدّم حتى النهائي!');
  const host = el('div'); g.appendChild(host);
  function playRound() {
    host.innerHTML = '';
    let shot = 0, my = 0, ai = 0, phase = 'angle', angle = 0, power = 0, dir = 1, done = false;
    const [cv, x] = cvs(host, 360, 300);
    const actBtn = btn(row(host), '📐 ثبّت الزاوية', act, 'min-width:190px;padding:13px;font-size:17px');
    btn(row(host), '🔄 بطولة جديدة', again);
    function act() {
      if (done || phase === 'fly') return;
      if (phase === 'angle') { phase = 'power'; power = 0; dir = 1; actBtn.textContent = '💪 ثبّت القوة وارمِ!'; return; }
      phase = 'fly';
      const err = Math.abs(angle) * .75 + Math.abs(power - 72) / 110;
      const made = err < .30;
      const three = err < .13;
      animateBall(made, () => {
        shot++;
        if (made) my += three ? 3 : 2;
        const aiMake = Math.random() < .48 + round * .1;
        if (aiMake) ai += Math.random() < .25 ? 3 : 2;
        if (shot >= 5) return endRound();
        phase = 'angle'; dir = 1;
        actBtn.textContent = '📐 ثبّت الزاوية';
        SC((made ? (three ? '🎯 ثلاثية نظيفة! ' : '🏀 سلة! ') : '❌ ضاعت الرمية. ') +
          rounds[round] + ' — أنت ' + my + ' : ' + ai + ' الخصم | رميات متبقية: ' + (5 - shot));
        draw(0);
      });
    }
    function endRound() {
      done = true;
      if (my > ai) {
        if (round === 2) {
          trophies++;
          SC('🏆🏆 بطل البطولة! كسبت النهائي ' + my + '-' + ai + ' — كؤوسك: ' + trophies);
          round = 0;
        } else {
          SC('🎉 تأهلت من ' + rounds[round] + ' بنتيجة ' + my + '-' + ai + '! الدور التالي: ' + rounds[round + 1]);
          round++;
        }
        setTimeout(playRound, 1600);
      } else {
        SC('💔 خرجت من ' + rounds[round] + ' بنتيجة ' + my + '-' + ai + ' — حاول من جديد');
        round = 0;
        setTimeout(playRound, 1600);
      }
    }
    function animateBall(made, cb) {
      let t = 0, finished = false;
      const id = setInterval(() => {
        if (gen !== GEN || finished) { clearInterval(id); return; }
        t += .05;
        draw(t, made);
        if (t >= 1) { finished = true; clearInterval(id); cb(); }
      }, 30);
    }
    function draw(t, made) {
      x.fillStyle = '#7c2d12'; x.fillRect(0, 0, 360, 300);
      x.fillStyle = '#9a3412'; x.fillRect(0, 240, 360, 60);
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3;
      x.beginPath(); x.arc(90, 270, 55, Math.PI, 0); x.stroke();
      // اللوحة والسلة
      x.fillStyle = '#e2e8f0'; x.fillRect(296, 58, 8, 74);
      x.strokeStyle = '#f97316'; x.lineWidth = 5;
      x.beginPath(); x.ellipse(272, 118, 26, 7, 0, 0, 7); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        x.beginPath(); x.moveTo(272 + i * 11, 120); x.lineTo(272 + i * 5, 152); x.stroke();
      }
      x.font = '44px system-ui'; x.textAlign = 'center';
      x.fillText('⛹️', 80, 258);
      // الكرة
      let bx = 108, by = 205;
      if (t > 0) {
        const targetX = made ? 272 : 272 + (angle > 0 ? 46 : -46);
        bx = 108 + (targetX - 108) * t;
        by = 205 - Math.sin(t * Math.PI) * 130 + (made ? t * t * 40 : t * t * 90);
      }
      x.font = '30px system-ui';
      x.fillText('🏀', bx, by);
      // أشرطة القياس
      x.fillStyle = '#111827'; x.fillRect(30, 272, 300, 16);
      if (phase === 'angle') {
        x.fillStyle = '#22c55e'; x.fillRect(166, 272, 28, 16);
        x.fillStyle = '#fff'; x.fillRect(180 + angle * 140 - 3, 268, 6, 24);
      } else if (phase === 'power') {
        x.fillStyle = '#f59e0b'; x.fillRect(30, 272, 300 * power / 100, 16);
        x.fillStyle = '#22c55e'; x.fillRect(30 + 300 * .72 - 3, 268, 6, 24);
      }
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui';
      x.fillText(rounds[round] + ' — أنت ' + my + ' : ' + ai + ' الخصم — رمية ' + Math.min(shot + 1, 5) + '/٥', 180, 26);
    }
    every(gen, 30, () => {
      if (done || phase === 'fly') return;
      if (phase === 'angle') { angle += dir * .05; if (angle > 1 || angle < -1) dir *= -1; angle = clamp(angle, -1, 1); }
      else if (phase === 'power') { power += dir * 3.6; if (power > 100 || power < 0) dir *= -1; power = clamp(power, 0, 100); }
      draw(0);
    });
    keys(gen, { ' ': act, Enter: act });
    draw(0);
    SC('بطولة السلة — ' + rounds[round] + ': ٥ رميات، الأعلى نقاطًا يتأهل!');
  }
  playRound();
});

/* ================= بطولة ضربات الجزاء ================= */
reg('penalty-tournament', (g, gen, again) => {
  const rounds = ['ربع النهائي', 'نصف النهائي', 'النهائي 🏆'];
  let round = 0, trophies = 0;
  info(g, '⚽ بطولة ضربات الجزاء: سدّد ٥ ركلات باختيار زاوية المرمى، ثم احرس مرماك في ٥ ركلات باختيار جهة القفز. الفائز يتأهل للدور التالي!');
  const host = el('div'); g.appendChild(host);
  function playRound() {
    host.innerHTML = '';
    let phase = 'shoot', kick = 0, myGoals = 0, aiGoals = 0, busy = false;
    const scene = el('div', '🥅', 'font-size:74px;text-align:center;margin:4px');
    host.appendChild(scene);
    const status = info(host, '');
    const zones = grid(host, 2, 3, 86, i => choose(i));
    const zoneNames = ['أعلى يسار', 'أعلى وسط', 'أعلى يمين', 'أسفل يسار', 'أسفل وسط', 'أسفل يمين'];
    btn(row(host), '🔄 بطولة جديدة', again);
    function drawZones(keeperZone, ballZone, goal) {
      zones.forEach((c, i) => {
        c.textContent = i === ballZone ? '⚽' : i === keeperZone ? '🧤' : '🎯';
        c.style.background = i === ballZone ? (goal ? '#14532d' : '#7f1d1d') : i === keeperZone ? '#854d0e' : '#166534';
        c.style.fontSize = '34px';
      });
      status.innerHTML = (phase === 'shoot' ? '🎯 دورك في التسديد — اختر زاوية' : '🧤 دورك في الحراسة — اختر جهة القفز') +
        '<br>' + rounds[round] + ' | أهدافك: ' + myGoals + ' — أهداف الخصم: ' + aiGoals + ' | ركلة ' + (kick + 1) + '/٥';
      SC('بطولة الجزاء — ' + rounds[round] + ' | أنت ' + myGoals + ' : ' + aiGoals + ' الخصم');
    }
    function choose(i) {
      if (busy) return;
      busy = true;
      if (phase === 'shoot') {
        // الحارس يخمن بذكاء متزايد مع الأدوار
        let keeper;
        if (Math.random() < .18 + round * .09) keeper = i;
        else keeper = rnd(6);
        const goal = keeper !== i && !(Math.abs(keeper - i) === 3 && Math.random() < .4);
        if (goal) myGoals++;
        scene.textContent = goal ? '⚽🥅🎉' : '🧤❌';
        drawZones(keeper, i, goal);
        SC(goal ? '⚽ جووول في ' + zoneNames[i] + '! أهدافك: ' + myGoals : '🧤 الحارس صدّها! أهدافك: ' + myGoals);
        kick++;
        setTimeout(() => {
          busy = false;
          if (kick >= 5) { phase = 'save'; kick = 0; scene.textContent = '🧤🥅'; }
          drawZones(-1, -1, false);
        }, 1050);
      } else {
        const aiShot = rnd(6);
        const saved = i === aiShot || (Math.abs(i - aiShot) === 3 && Math.random() < .45);
        if (!saved) aiGoals++;
        scene.textContent = saved ? '🧤✨' : '⚽🥅';
        drawZones(i, aiShot, !saved);
        SC(saved ? '🧤 صدّة رائعة! أهداف الخصم: ' + aiGoals : '⚽ الخصم سجل في ' + zoneNames[aiShot] + '. أهدافه: ' + aiGoals);
        kick++;
        setTimeout(() => {
          busy = false;
          if (kick >= 5) return endRound();
          drawZones(-1, -1, false);
        }, 1050);
      }
    }
    function endRound() {
      if (myGoals > aiGoals) {
        if (round === 2) {
          trophies++;
          SC('🏆 بطل ضربات الجزاء! كسبت النهائي ' + myGoals + '-' + aiGoals + ' — كؤوسك: ' + trophies);
          round = 0;
        } else {
          SC('🎉 تأهلت من ' + rounds[round] + ' بنتيجة ' + myGoals + '-' + aiGoals + '!');
          round++;
        }
      } else if (myGoals === aiGoals) {
        SC('🤝 تعادل ' + myGoals + '-' + aiGoals + ' — إعادة الدور ' + rounds[round]);
      } else {
        SC('💔 خرجت من ' + rounds[round] + ' بنتيجة ' + myGoals + '-' + aiGoals);
        round = 0;
      }
      setTimeout(playRound, 1500);
    }
    keys(gen, { '1': () => choose(0), '2': () => choose(1), '3': () => choose(2), '4': () => choose(3), '5': () => choose(4), '6': () => choose(5) });
    drawZones(-1, -1, false);
  }
  playRound();
});

/* ================= حارس المرمى — مراحل ================= */
reg('goalkeeper-levels', (g, gen, again) => {
  let level = 1;
  info(g, '🧤 حارس المرمى: الكرة تُسدد نحو إحدى المناطق الست — اضغط المنطقة الصحيحة قبل وصولها! صدّ ٦ كرات على الأقل من ١٠ للتقدم، والسرعة تزيد كل مستوى.');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let shot = 0, saves = 0, target = -1, waiting = true, deadline = 0, done = false;
    const scene = el('div', '🥅🧤', 'font-size:64px;text-align:center');
    host.appendChild(scene);
    const barWrap = el('div', null, 'width:300px;height:14px;background:#262c5c;border-radius:8px;margin:8px auto;overflow:hidden');
    const bar = el('div', null, 'height:100%;width:100%;background:#22c55e');
    barWrap.appendChild(bar); host.appendChild(barWrap);
    const zones = grid(host, 2, 3, 86, i => choose(i));
    btn(row(host), '🔄 إعادة المستوى', play);
    const windowMs = Math.max(650, 1650 - level * 170);
    function nextShot() {
      if (shot >= 10) return endLevel();
      target = rnd(6); waiting = false;
      deadline = Date.now() + windowMs;
      scene.textContent = '⚽💨';
      draw(-1);
    }
    function resolve(saved, picked) {
      waiting = true; shot++;
      if (saved) saves++;
      scene.textContent = saved ? '🧤✨ صدّة!' : '⚽🥅 هدف!';
      draw(picked);
      SC((saved ? '🧤 صدّيتها! ' : '⚽ دخلت المرمى. ') + 'المستوى ' + level + ' — صدّات: ' + saves + '/' + shot + ' (تحتاج ٦)');
      setTimeout(nextShot, 750);
    }
    function choose(i) {
      if (waiting || done) return;
      resolve(i === target, i);
    }
    function endLevel() {
      done = true;
      if (saves >= 6) {
        SC('🎉 أنهيت المستوى ' + level + ' بـ' + saves + ' صدّات! للمستوى التالي الأسرع');
        level++;
      } else {
        SC('🧤 صدّيت ' + saves + ' فقط من ١٠ — تحتاج ٦ على الأقل. حاول مرة أخرى');
      }
      setTimeout(play, 1500);
    }
    function draw(picked) {
      zones.forEach((c, i) => {
        c.textContent = !waiting && i === target ? '⚽' : (picked === i ? '🧤' : '🥅');
        c.style.background = picked === i ? (i === target ? '#14532d' : '#7f1d1d') : '#166534';
        c.style.fontSize = '34px';
      });
    }
    every(gen, 40, () => {
      if (done || waiting) { bar.style.width = '100%'; return; }
      const left = deadline - Date.now();
      bar.style.width = clamp(left / windowMs * 100, 0, 100) + '%';
      bar.style.background = left < windowMs * .35 ? '#ef4444' : '#22c55e';
      if (left <= 0) resolve(false, -1);
    });
    keys(gen, { '1': () => choose(0), '2': () => choose(1), '3': () => choose(2), '4': () => choose(3), '5': () => choose(4), '6': () => choose(5) });
    draw(-1);
    SC('المستوى ' + level + ' — استعد… الكرة قادمة بسرعة!');
    setTimeout(nextShot, 800);
  }
  play();
});

/* ================= رماية السهام — مراحل ================= */
reg('archery-levels', (g, gen, again) => {
  const W = 360, H = 400;
  let level = 1;
  info(g, '🏹 رماية السهام: مؤشر التصويب يتحرك والرياح تدفعه — اضغط أو مسافة للإطلاق نحو قلب الهدف. ١٠ سهام، واجمع النقاط المطلوبة للتقدم.');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const need = 45 + level * 8;
    let arrows = 10, score = 0, t = Math.random() * 9, done = false;
    const marks = [];
    const wind = (level - 1) * 9;
    const [cv, x] = cvs(host, W, H);
    const shootBtn = btn(row(host), '🏹 أطلق السهم', shoot, 'min-width:180px;padding:13px;font-size:17px');
    btn(row(host), '🔄 إعادة المستوى', play);
    function crosshair() {
      return [
        W / 2 + Math.sin(t * 1.7) * (70 + level * 7) + wind,
        190 + Math.cos(t * 2.3) * (52 + level * 5)
      ];
    }
    function shoot() {
      if (done || arrows <= 0) return;
      const [cx, cy] = crosshair();
      const d = Math.hypot(cx - W / 2, cy - 190);
      const pts = d < 18 ? 10 : d < 42 ? 8 : d < 70 ? 6 : d < 100 ? 4 : d < 132 ? 2 : 0;
      marks.push([cx, cy]);
      arrows--; score += pts;
      SC((pts === 10 ? '🎯 قلب الهدف! +١٠ ' : pts ? '🏹 +' + pts + ' نقاط. ' : '💨 أخطأت الهدف! ') +
        'المستوى ' + level + ' — نقاطك: ' + score + '/' + need + ' | سهام متبقية: ' + arrows);
      if (arrows <= 0) {
        done = true;
        if (score >= need) {
          SC('🎉 أنهيت المستوى ' + level + ' بـ' + score + ' نقطة! الرياح أقوى في التالي');
          level++;
        } else SC('🏹 جمعت ' + score + ' من ' + need + ' — حاول مرة أخرى');
        setTimeout(play, 1600);
      }
      draw();
    }
    function draw() {
      x.fillStyle = '#14532d'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#166534'; x.fillRect(0, H - 60, W, 60);
      const rings = [[132, '#f8fafc'], [100, '#111827'], [70, '#3b82f6'], [42, '#ef4444'], [18, '#facc15']];
      rings.forEach(([r, c]) => { x.fillStyle = c; x.beginPath(); x.arc(W / 2, 190, r, 0, 7); x.fill(); });
      x.fillStyle = '#92400e';
      x.fillRect(W / 2 - 8, 320, 16, 50);
      marks.forEach(([mx, my]) => {
        x.font = '20px system-ui'; x.textAlign = 'center';
        x.fillText('➹', mx, my + 6);
      });
      const [cx, cy] = crosshair();
      x.strokeStyle = '#fff'; x.lineWidth = 2.5;
      x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.stroke();
      x.beginPath();
      x.moveTo(cx - 22, cy); x.lineTo(cx - 7, cy);
      x.moveTo(cx + 7, cy); x.lineTo(cx + 22, cy);
      x.moveTo(cx, cy - 22); x.lineTo(cx, cy - 7);
      x.moveTo(cx, cy + 7); x.lineTo(cx, cy + 22);
      x.stroke();
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui'; x.textAlign = 'center';
      x.fillText('مستوى ' + level + '  🌬️ رياح ' + wind + '  🏹×' + arrows + '  نقاط: ' + score + '/' + need, W / 2, 26);
    }
    cv.addEventListener('pointerdown', shoot);
    keys(gen, { ' ': shoot, Enter: shoot });
    every(gen, 30, () => { if (!done) { t += .045 + level * .006; draw(); } });
    draw();
    SC('المستوى ' + level + ' — اجمع ' + need + ' نقطة بـ١٠ سهام');
  }
  play();
});

/* ================= دارتس ================= */
reg('darts-game', (g, gen, again) => {
  const W = 360, H = 400;
  const sectorOrder = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  let leg = 1, legsWon = 0;
  info(g, '🎯 دارتس ٣٠١: مؤشر التصويب يتحرك في مسار متعرج — ارمِ في اللحظة المناسبة لتصفير نقاطك من ٣٠١ قبل انتهاء ١٥ سهمًا. الحلقة الخارجية ×٢ والوسطى ×٣ والمركز ٥٠!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let remaining = 301, darts = 15, t = Math.random() * 9, done = false;
    const marks = [];
    const [cv, x] = cvs(host, W, H);
    btn(row(host), '🎯 ارمِ السهم', throwDart, 'min-width:180px;padding:13px;font-size:17px');
    btn(row(host), '🔄 جولة جديدة', play);
    function crosshair() {
      return [W / 2 + Math.sin(t * 1.9) * 118, 190 + Math.sin(t * 2.7 + 1.3) * 118];
    }
    function scoreAt(mx, my) {
      const dx = mx - W / 2, dy = my - 190;
      const d = Math.hypot(dx, dy);
      if (d > 150) return 0;
      if (d < 14) return 50;
      if (d < 30) return 25;
      let ang = Math.atan2(dy, dx) + Math.PI / 2;
      if (ang < 0) ang += Math.PI * 2;
      const sector = sectorOrder[Math.floor(ang / (Math.PI * 2) * 20) % 20];
      if (d > 132) return sector * 2;
      if (d > 82 && d < 100) return sector * 3;
      return sector;
    }
    function throwDart() {
      if (done || darts <= 0) return;
      const [cx, cy] = crosshair();
      const pts = scoreAt(cx, cy);
      marks.push([cx, cy]);
      darts--;
      if (pts > remaining) {
        SC('💥 تجاوزت المطلوب! الرمية لا تُحسب — متبقٍ: ' + remaining + ' | سهام: ' + darts);
      } else {
        remaining -= pts;
        SC('🎯 +' + pts + ' — متبقٍ للتصفير: ' + remaining + ' | سهام متبقية: ' + darts);
      }
      if (remaining === 0) {
        done = true; legsWon++;
        SC('🏆 صفّرت ٣٠١ وفزت بالجولة ' + leg + '! جولات فائزة: ' + legsWon);
        leg++; setTimeout(play, 1600);
      } else if (darts <= 0) {
        done = true;
        SC('🎯 انتهت السهام ومتبقٍ ' + remaining + ' نقطة — حاول مرة أخرى');
        setTimeout(play, 1600);
      }
      draw();
    }
    function draw() {
      x.fillStyle = '#111827'; x.fillRect(0, 0, W, H);
      for (let s = 0; s < 20; s++) {
        const a0 = s / 20 * Math.PI * 2 - Math.PI / 2, a1 = (s + 1) / 20 * Math.PI * 2 - Math.PI / 2;
        x.fillStyle = s % 2 ? '#1f2937' : '#f5e6c8';
        x.beginPath(); x.moveTo(W / 2, 190);
        x.arc(W / 2, 190, 150, a0, a1); x.closePath(); x.fill();
        const mid = (a0 + a1) / 2;
        x.fillStyle = '#fbbf24'; x.font = 'bold 13px system-ui'; x.textAlign = 'center';
        x.fillText(sectorOrder[s], W / 2 + Math.cos(mid) * 166, 190 + Math.sin(mid) * 166 + 4);
      }
      const ring = (r, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(W / 2, 190, r, 0, 7); x.stroke(); };
      ring(141, 16, '#dc2626');
      ring(91, 16, '#16a34a');
      x.fillStyle = '#16a34a'; x.beginPath(); x.arc(W / 2, 190, 30, 0, 7); x.fill();
      x.fillStyle = '#dc2626'; x.beginPath(); x.arc(W / 2, 190, 14, 0, 7); x.fill();
      marks.forEach(([mx, my]) => {
        x.font = '18px system-ui'; x.textAlign = 'center';
        x.fillText('📌', mx, my + 6);
      });
      const [cx, cy] = crosshair();
      x.strokeStyle = '#fff'; x.lineWidth = 2.5;
      x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.stroke();
      x.beginPath();
      x.moveTo(cx - 20, cy); x.lineTo(cx - 6, cy);
      x.moveTo(cx + 6, cy); x.lineTo(cx + 20, cy);
      x.moveTo(cx, cy - 20); x.lineTo(cx, cy - 6);
      x.moveTo(cx, cy + 6); x.lineTo(cx, cy + 20);
      x.stroke();
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui'; x.textAlign = 'center';
      x.fillText('جولة ' + leg + '  متبقٍ: ' + remaining + '  🎯×' + darts, W / 2, 24);
    }
    cv.addEventListener('pointerdown', throwDart);
    keys(gen, { ' ': throwDart, Enter: throwDart });
    every(gen, 30, () => { if (!done) { t += .05; draw(); } });
    draw();
    SC('دارتس — صفّر ٣٠١ نقطة بـ١٥ سهمًا. الجولة ' + leg);
  }
  play();
});

/* ================= سباق دراج ================= */
reg('drag-racing', (g, gen, again) => {
  const W = 360, H = 300;
  let round = 1, wins = 0;
  info(g, '🏎️ سباق دراج: انتظر الإشارة الخضراء واضغط البنزين فورًا (الانطلاق المبكر خطأ!)، ثم بدّل السرعات عندما يصل مؤشر الدوران للمنطقة الخضراء.');
  const host = el('div'); g.appendChild(host);
  function race() {
    host.innerHTML = '';
    let phase = 'lights', light = 0, greenAt = 0, reaction = 0;
    let gear = 1, rpm = 0, speed = 0, dist = 0, aiDist = 0, aiSpeed = 0, done = false;
    const aiTop = 52 + round * 4;
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    const gasBtn = btn(rr, '🟢 بنزين!', gas, 'min-width:140px;padding:14px;font-size:17px');
    const shiftBtn = btn(rr, '⚙️ بدّل السرعة', shift, 'min-width:150px;padding:14px;font-size:17px');
    btn(row(host), '🔄 بطولة جديدة', again);
    const lightTimer = setInterval(() => {
      if (gen !== GEN) { clearInterval(lightTimer); return; }
      if (phase !== 'lights' || done) { clearInterval(lightTimer); return; }
      light++;
      if (light === 4) {
        phase = 'ready';
        greenAt = Date.now();
        clearInterval(lightTimer);
      }
      draw();
    }, 650);
    function gas() {
      if (done) return;
      if (phase === 'lights') {
        done = true;
        SC('🚦 انطلاق مبكر! خسرت سباق الجولة ' + round + ' — انتظر الأخضر');
        setTimeout(race, 1500);
        return;
      }
      if (phase === 'ready') {
        reaction = Date.now() - greenAt;
        phase = 'race';
        gasBtn.textContent = '🏎️ انطلقت!';
        SC('⚡ زمن رد فعلك: ' + reaction + ' مللي ثانية — بدّل السرعات في المنطقة الخضراء!');
      }
    }
    function shift() {
      if (done || phase !== 'race' || gear >= 5) return;
      const perfect = rpm >= 72 && rpm <= 92;
      const good = rpm >= 58 && rpm < 72;
      if (perfect) { speed += 9; SC('🔥 تبديل مثالي! السرعة ' + Math.round(speed * 3.2) + ' كم/س'); }
      else if (good) { speed += 6; SC('👍 تبديل جيد — السرعة ' + Math.round(speed * 3.2) + ' كم/س'); }
      else { speed += 2.5; SC('🐢 تبديل مبكر/متأخر — خسرت عزمًا'); }
      gear++; rpm = 28;
    }
    function draw() {
      x.fillStyle = '#111827'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#374151'; x.fillRect(0, 92, W, 130);
      x.strokeStyle = '#facc15'; x.lineWidth = 4; x.setLineDash([22, 16]);
      x.beginPath(); x.moveTo(0, 157); x.lineTo(W, 157); x.stroke(); x.setLineDash([]);
      // إشارات الانطلاق
      for (let i = 0; i < 3; i++) {
        x.fillStyle = phase === 'ready' || phase === 'race' ? '#22c55e' : (light > i ? '#ef4444' : '#4b5563');
        x.beginPath(); x.arc(140 + i * 40, 48, 15, 0, 7); x.fill();
      }
      const myX = 18 + (dist / 400) * (W - 90);
      const aiX = 18 + (aiDist / 400) * (W - 90);
      x.font = '42px system-ui'; x.textAlign = 'center';
      x.fillText('🏎️', myX, 140);
      x.fillText('🚙', aiX, 205);
      x.fillStyle = '#fff'; x.font = 'bold 13px system-ui'; x.textAlign = 'left';
      x.fillText('أنت', 12, 108);
      x.fillText('الخصم', 12, 226);
      // مؤشر الدوران
      x.fillStyle = '#1f2937'; x.fillRect(30, 248, 300, 20);
      x.fillStyle = '#22c55e'; x.fillRect(30 + 300 * .72, 248, 300 * .20, 20);
      x.fillStyle = '#f59e0b'; x.fillRect(30, 248, 300 * clamp(rpm, 0, 100) / 100, 20);
      x.fillStyle = '#fff'; x.font = 'bold 14px system-ui'; x.textAlign = 'center';
      x.fillText('سرعة ' + gear + '/٥ — ' + Math.round(speed * 3.2) + ' كم/س — جولة ' + round, W / 2, 288);
    }
    every(gen, 40, () => {
      if (done) return;
      if (phase === 'race') {
        rpm += 2.6 + gear * .55;
        if (rpm >= 100) { rpm = 100; speed = Math.max(0, speed - .25); }
        speed = Math.min(62, speed + (gear * 1.15) * .09 + .05);
        dist += speed * .16;
        aiSpeed = Math.min(aiTop, aiSpeed + .55);
        aiDist += aiSpeed * .16;
        if (dist >= 400 || aiDist >= 400) {
          done = true;
          if (dist >= aiDist) {
            wins++;
            SC('🏁 فزت بسباق الجولة ' + round + '! رد فعل: ' + reaction + 'ms — انتصاراتك: ' + wins);
            round++;
          } else {
            SC('🏁 الخصم سبقك في الجولة ' + round + ' — انتصاراتك: ' + wins + '. حاول مجددًا');
          }
          setTimeout(race, 1700);
        }
      }
      draw();
    });
    keys(gen, { ' ': () => phase === 'race' ? shift() : gas(), ArrowUp: shift, Enter: gas });
    draw();
    SC('الجولة ' + round + ' — استعد… انتظر الإشارات الخضراء!');
  }
  race();
});

/* ================= موتوكروس التلال ================= */
reg('motocross-hills', (g, gen, again) => {
  const W = 380, H = 340;
  let level = 1, totalCoins = 0;
  info(g, '🏍️ موتوكروس: اضغط مطولًا على البنزين (أو مسافة) لتسلق التلال، واجمع العملات، ووازِن الدراجة بأزرار الميل في الهواء. اصل لخط النهاية!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const finish = 2600 + level * 500;
    let dist = 0, speed = 0, bikeY = 0, vy = 0, angle = 0, throttle = false, coins = 0, done = false;
    const coinAt = [];
    for (let d = 350; d < finish; d += 300 + rnd(220)) coinAt.push({ d, got: false });
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    const hold = (label, on, off) => {
      const b = btn(rr, label, () => {}, 'min-width:104px;padding:14px;font-size:16px');
      b.addEventListener('pointerdown', e => { e.preventDefault(); on(); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, off));
      return b;
    };
    hold('⬅️ ميل خلفي', () => angle -= .5, () => {});
    hold('🔥 بنزين', () => throttle = true, () => throttle = false);
    hold('ميل أمامي ➡️', () => angle += .5, () => {});
    btn(row(host), '🔄 من جديد', again);
    const groundY = d => 238 - Math.sin(d * .008 + level) * 42 - Math.sin(d * .021) * 20 - Math.sin(d * .0035) * 26;
    bikeY = groundY(0);
    function draw() {
      const grad = x.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#38bdf8'); grad.addColorStop(1, '#e0f2fe');
      x.fillStyle = grad; x.fillRect(0, 0, W, H);
      x.font = '30px system-ui'; x.textAlign = 'left';
      x.fillText('☀️', 322, 42);
      x.fillStyle = '#65a30d';
      x.beginPath(); x.moveTo(0, H);
      for (let sx = 0; sx <= W; sx += 8) x.lineTo(sx, groundY(dist + sx - 110));
      x.lineTo(W, H); x.closePath(); x.fill();
      x.strokeStyle = '#3f6212'; x.lineWidth = 4;
      x.beginPath();
      for (let sx = 0; sx <= W; sx += 8) {
        const gy = groundY(dist + sx - 110);
        if (sx === 0) x.moveTo(sx, gy); else x.lineTo(sx, gy);
      }
      x.stroke();
      coinAt.forEach(c => {
        const sx = 110 + (c.d - dist);
        if (!c.got && sx > -20 && sx < W + 20) {
          x.font = '24px system-ui'; x.textAlign = 'center';
          x.fillText('🪙', sx, groundY(c.d) - 34);
        }
      });
      const finX = 110 + (finish - dist);
      if (finX < W + 40) {
        x.font = '40px system-ui'; x.textAlign = 'center';
        x.fillText('🏁', finX, groundY(finish) - 24);
      }
      x.save();
      x.translate(110, bikeY - 16);
      x.rotate(angle);
      x.font = '44px system-ui'; x.textAlign = 'center';
      x.fillText('🏍️', 0, 14);
      x.restore();
      x.fillStyle = '#111827'; x.font = 'bold 15px system-ui'; x.textAlign = 'left';
      x.fillText('مستوى ' + level + '  🪙 ' + coins + '  مسافة: ' + Math.floor(dist / 10) + '/' + Math.floor(finish / 10) + 'م', 12, 26);
      // شريط التقدم
      x.fillStyle = 'rgba(17,24,39,.35)'; x.fillRect(30, 36, W - 60, 9);
      x.fillStyle = '#f59e0b'; x.fillRect(30, 36, (W - 60) * clamp(dist / finish, 0, 1), 9);
    }
    every(gen, 30, () => {
      if (done) return;
      const gy = groundY(dist);
      const slope = (groundY(dist + 14) - groundY(dist - 14)) / 28;
      if (throttle) speed = Math.min(13, speed + .34);
      else speed = Math.max(0, speed - .12);
      if (bikeY >= gy - 2) {
        // على الأرض: الجاذبية على المنحدر
        speed = clamp(speed - slope * 1.5, 0, 14);
        dist += speed;
        const newGy = groundY(dist);
        if (newGy > bikeY + 9 && speed > 6) { vy = -speed * .22; bikeY -= 2; }
        else bikeY = newGy;
        angle += (Math.atan(slope) - angle) * .18;
      } else {
        vy += .55;
        bikeY += vy;
        dist += speed;
        if (bikeY >= groundY(dist)) {
          bikeY = groundY(dist);
          const landSlope = Math.atan((groundY(dist + 14) - groundY(dist - 14)) / 28);
          if (Math.abs(angle - landSlope) > 1.15) {
            done = true;
            SC('💥 وقعت! جمعت ' + coins + ' عملة وقطعت ' + Math.floor(dist / 10) + ' مترًا في المستوى ' + level);
            setTimeout(play, 1600);
            draw(); return;
          }
          vy = 0;
          if (Math.abs(angle - landSlope) < .25) { coins++; SC('✨ هبوط مثالي! +عملة — عملاتك: ' + coins); }
        }
      }
      coinAt.forEach(c => {
        if (!c.got && Math.abs(c.d - dist) < 26 && bikeY > groundY(c.d) - 90) { c.got = true; coins++; }
      });
      if (dist >= finish) {
        done = true; totalCoins += coins;
        SC('🏁 أنهيت المستوى ' + level + ' بـ' + coins + ' عملة! مجموع عملاتك: ' + totalCoins);
        level++; setTimeout(play, 1600);
      }
      draw();
      if (!done && Math.floor(dist) % 40 === 0) SC('موتوكروس — المستوى ' + level + ' | 🪙 ' + coins + ' | المسافة: ' + Math.floor(dist / 10) + '/' + Math.floor(finish / 10) + 'م');
    });
    const seqM = EVERYSEQ;
    addEventListener('keydown', e => { if (gen === GEN && seqM === EVERYSEQ && e.key === ' ') { throttle = true; e.preventDefault(); } });
    addEventListener('keyup', e => { if (gen === GEN && seqM === EVERYSEQ && e.key === ' ') throttle = false; });
    keys(gen, { ArrowLeft: () => angle -= .28, ArrowRight: () => angle += .28 });
    draw();
    SC('المستوى ' + level + ' — اضغط مطولًا على البنزين واصل للنهاية!');
  }
  play();
});

/* ================= ركن الشاحنة — مراحل ================= */
reg('truck-parking-levels', (g, gen, again) => {
  const W = 380, H = 440;
  let level = 1;
  info(g, '🚛 ركن الشاحنة: قُد الشاحنة بأزرار القيادة أو الأسهم واركنها داخل المستطيل الأخضر بنفس اتجاهه، وتجنّب الأقماع البرتقالية!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const spot = { x: 70 + (level * 53) % 220, y: 66 + (level * 37) % 90, angle: (level % 4) * Math.PI / 2 };
    const truck = { x: W / 2, y: H - 70, angle: -Math.PI / 2 };
    const cones = [];
    const rndS = (() => { let s = level * 12345 + 7; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; })();
    for (let i = 0; i < 4 + level; i++) cones.push({ x: 44 + rndS() * (W - 88), y: 150 + rndS() * 190 });
    let bumps = 0, done = false, t0 = Date.now();
    const held = {};
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    const holdBtn = (label, code) => {
      const b = btn(rr, label, () => {}, 'min-width:76px;padding:13px;font-size:16px');
      b.addEventListener('pointerdown', e => { e.preventDefault(); held[code] = true; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => held[code] = false));
      return b;
    };
    holdBtn('⬅️', 'left'); holdBtn('⬆️ أمام', 'up'); holdBtn('⬇️ خلف', 'down'); holdBtn('➡️', 'right');
    btn(row(host), '🅿️ اركن الآن', tryPark, 'min-width:140px;padding:12px');
    btn(row(host), '🔄 إعادة المستوى', play);
    function angleDiff(a, b) {
      let d = Math.abs(a - b) % (Math.PI * 2);
      return d > Math.PI ? Math.PI * 2 - d : d;
    }
    function tryPark() {
      if (done) return;
      const d = Math.hypot(truck.x - spot.x, truck.y - spot.y);
      const ad = Math.min(angleDiff(truck.angle, spot.angle), angleDiff(truck.angle, spot.angle + Math.PI));
      if (d < 34 && ad < .42) {
        done = true;
        const secs = Math.round((Date.now() - t0) / 1000);
        SC('🎉 ركنت الشاحنة في المستوى ' + level + ' خلال ' + secs + ' ثانية وبـ' + bumps + ' صدمة أقماع!');
        level++; setTimeout(play, 1500);
      } else {
        SC('🅿️ لسه مش مظبوط — ' + (d >= 34 ? 'قرّب أكثر من المستطيل الأخضر' : 'عدّل اتجاه الشاحنة ليطابق المستطيل'));
      }
    }
    function draw() {
      x.fillStyle = '#334155'; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.setLineDash([16, 14]);
      x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); x.setLineDash([]);
      // مكان الركن
      x.save();
      x.translate(spot.x, spot.y); x.rotate(spot.angle);
      x.fillStyle = 'rgba(34,197,94,.35)'; x.fillRect(-26, -46, 52, 92);
      x.strokeStyle = '#22c55e'; x.lineWidth = 4; x.strokeRect(-26, -46, 52, 92);
      x.fillStyle = '#fff'; x.font = 'bold 26px system-ui'; x.textAlign = 'center';
      x.fillText('P', 0, 9);
      x.restore();
      cones.forEach(c => { x.font = '26px system-ui'; x.textAlign = 'center'; x.fillText('🚧', c.x, c.y + 9); });
      // الشاحنة
      x.save();
      x.translate(truck.x, truck.y); x.rotate(truck.angle + Math.PI / 2);
      x.fillStyle = '#f8fafc'; x.fillRect(-22, -44, 44, 62);
      x.strokeStyle = '#64748b'; x.lineWidth = 2; x.strokeRect(-22, -44, 44, 62);
      x.fillStyle = '#2563eb'; x.fillRect(-20, 18, 40, 26);
      x.fillStyle = '#bae6fd'; x.fillRect(-16, 22, 32, 12);
      x.fillStyle = '#111827';
      [[-26, -34], [20, -34], [-26, 26], [20, 26]].forEach(([wx, wy]) => x.fillRect(wx, wy, 7, 16));
      x.restore();
      x.fillStyle = '#fbbf24'; x.font = 'bold 15px system-ui'; x.textAlign = 'left';
      x.fillText('مستوى ' + level + '  صدمات: ' + bumps, 12, 24);
    }
    every(gen, 30, () => {
      if (done) return;
      const fwd = (held.up ? 2.6 : 0) + (held.down ? -1.8 : 0);
      if (fwd) {
        if (held.left) truck.angle -= .045 * Math.sign(fwd);
        if (held.right) truck.angle += .045 * Math.sign(fwd);
        truck.x += Math.cos(truck.angle) * fwd;
        truck.y += Math.sin(truck.angle) * fwd;
        truck.x = clamp(truck.x, 30, W - 30);
        truck.y = clamp(truck.y, 40, H - 30);
        cones.forEach(c => {
          if (Math.hypot(truck.x - c.x, truck.y - c.y) < 34) {
            bumps++;
            truck.x -= Math.cos(truck.angle) * 16;
            truck.y -= Math.sin(truck.angle) * 16;
            SC('🚧 صدمت قمعًا! صدماتك: ' + bumps + ' — كمّل بحذر');
          }
        });
      }
      draw();
    });
    const seqT = EVERYSEQ;
    addEventListener('keydown', e => {
      if (gen !== GEN || seqT !== EVERYSEQ) return;
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
      if (map[e.key]) { held[map[e.key]] = true; e.preventDefault(); }
      if (e.key === ' ') { tryPark(); e.preventDefault(); }
    });
    addEventListener('keyup', e => {
      if (gen !== GEN || seqT !== EVERYSEQ) return;
      const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
      if (map[e.key]) held[map[e.key]] = false;
    });
    draw();
    SC('المستوى ' + level + ' — اركن الشاحنة في المستطيل الأخضر ثم اضغط «اركن الآن»');
  }
  play();
});

/* ================= هبوط الطائرة ================= */
reg('airplane-landing', (g, gen, again) => {
  const W = 380, H = 380;
  let level = 1, landings = 0;
  info(g, '✈️ هبوط الطائرة: تحكّم في الارتفاع بأزرار الصعود والهبوط (أو الأسهم) واهبط برفق على المدرج. الهبوط العنيف أو خارج المدرج يعني تحطمًا — والرياح تزيد كل مستوى!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let px = -30, py = 70 + rnd(50), vy = 0, done = false, t = 0;
    const speed = 2.1 + level * .28;
    const runwayX = 215, runwayW = 150, groundY = H - 52;
    const held = {};
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    const holdBtn = (label, code) => {
      const b = btn(rr, label, () => {}, 'min-width:140px;padding:14px;font-size:16px');
      b.addEventListener('pointerdown', e => { e.preventDefault(); held[code] = true; });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => held[code] = false));
      return b;
    };
    holdBtn('⬆️ اصعد', 'up');
    holdBtn('⬇️ انزل', 'down');
    btn(row(host), '🔄 إعادة المحاولة', play);
    function draw() {
      const grad = x.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0ea5e9'); grad.addColorStop(1, '#e0f2fe');
      x.fillStyle = grad; x.fillRect(0, 0, W, H);
      x.font = '34px system-ui'; x.textAlign = 'left';
      x.fillText('☁️', (60 - t * .4 % 460 + 460) % 460 - 40, 56);
      x.fillText('☁️', (280 - t * .6 % 460 + 460) % 460 - 40, 110);
      x.fillStyle = '#65a30d'; x.fillRect(0, groundY, W, H - groundY);
      x.fillStyle = '#374151'; x.fillRect(runwayX, groundY, runwayW, 20);
      x.fillStyle = '#facc15';
      for (let i = 0; i < 5; i++) x.fillRect(runwayX + 12 + i * 30, groundY + 8, 18, 4);
      x.font = '26px system-ui';
      x.fillText('🗼', runwayX - 44, groundY + 4);
      x.save();
      x.translate(px, py);
      x.rotate(clamp(vy * .06, -.35, .45));
      x.font = '46px system-ui'; x.textAlign = 'center';
      x.fillText('✈️', 0, 14);
      x.restore();
      // مؤشر معدل النزول
      x.fillStyle = 'rgba(17,24,39,.55)'; x.fillRect(12, 12, 150, 52);
      x.fillStyle = '#fff'; x.font = 'bold 13px system-ui'; x.textAlign = 'left';
      x.fillText('مستوى ' + level + '  🌬️ رياح ' + level, 20, 32);
      x.fillStyle = vy > 2.4 ? '#f87171' : '#4ade80';
      x.fillText('نزول: ' + vy.toFixed(1) + (vy > 2.4 ? ' ⚠️ عنيف' : ' ✓ آمن'), 20, 54);
    }
    every(gen, 30, () => {
      if (done) return;
      t++;
      px += speed;
      if (held.up) vy -= .16;
      if (held.down) vy += .16;
      vy += .045 + Math.sin(t * .05) * .012 * level; // جاذبية + مطبات هوائية
      vy = clamp(vy, -3.4, 5);
      py += vy;
      if (py < 34) { py = 34; vy = Math.max(vy, 0); }
      if (py >= groundY - 12) {
        done = true;
        const onRunway = px > runwayX + 8 && px < runwayX + runwayW - 4;
        if (onRunway && vy <= 2.4) {
          landings++;
          const smooth = vy < 1.2;
          SC((smooth ? '🛬 هبوط حريري مثالي! ' : '🛬 هبوط ناجح! ') + 'أنهيت المستوى ' + level + ' — هبوطات ناجحة: ' + landings);
          level++;
        } else if (!onRunway) {
          SC('💥 هبطت خارج المدرج! حاول مرة أخرى في المستوى ' + level);
        } else {
          SC('💥 هبوط عنيف جدًا (نزول ' + vy.toFixed(1) + ')! خفف النزول قبل المدرج');
        }
        py = groundY - 12;
        draw();
        setTimeout(play, 1700);
        return;
      }
      if (px > W + 40) {
        done = true;
        SC('✈️ فاتك المدرج! انزل أبكر في المحاولة التالية');
        setTimeout(play, 1500);
        return;
      }
      draw();
    });
    const seqA = EVERYSEQ;
    addEventListener('keydown', e => {
      if (gen !== GEN || seqA !== EVERYSEQ) return;
      if (e.key === 'ArrowUp' || e.key === 'w') { held.up = true; e.preventDefault(); }
      if (e.key === 'ArrowDown' || e.key === 's') { held.down = true; e.preventDefault(); }
    });
    addEventListener('keyup', e => {
      if (gen !== GEN || seqA !== EVERYSEQ) return;
      if (e.key === 'ArrowUp' || e.key === 'w') held.up = false;
      if (e.key === 'ArrowDown' || e.key === 's') held.down = false;
    });
    cv.addEventListener('pointerdown', e => {
      const [, my] = pos(cv, e, W, H);
      held.up = my < H / 2; held.down = my >= H / 2;
    });
    cv.addEventListener('pointerup', () => { held.up = held.down = false; });
    draw();
    SC('المستوى ' + level + ' — اهبط برفق على المدرج الرمادي');
  }
  play();
});

/* ================= سباق القوارب ================= */
reg('boat-race', (g, gen, again) => {
  const W = 360, H = 480;
  let level = 1;
  info(g, '🚤 سباق القوارب: وجّه قاربك بالأسهم أو اللمس ومرّ بين العوّامات الحمراء، وتجنّب الصخور. أكمل المسافة قبل انتهاء الوقت!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const finish = 3200 + level * 600;
    let dist = 0, bx = W / 2, timeLeft = 42 + level * 4, gates = 0, hits = 0, done = false, tick = 0;
    const items = [];
    for (let d = 500; d < finish - 200; d += 430) {
      items.push({ d, type: 'gate', x: 80 + rnd(W - 160), passed: false });
      if (Math.random() < .75) items.push({ d: d + 215, type: 'rock', x: 50 + rnd(W - 100), passed: false });
    }
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    btn(rr, '⬅️ يسار', () => bx = clamp(bx - 34, 36, W - 36), 'min-width:110px;padding:13px');
    btn(rr, 'يمين ➡️', () => bx = clamp(bx + 34, 36, W - 36), 'min-width:110px;padding:13px');
    btn(row(host), '🔄 إعادة السباق', play);
    function draw() {
      x.fillStyle = '#0369a1'; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const wy = ((i * 76 + dist * 1.4) % (H + 60)) - 30;
        x.beginPath();
        for (let sx = 0; sx <= W; sx += 18) x.lineTo(sx, wy + Math.sin(sx * .05 + i) * 5);
        x.stroke();
      }
      x.fillStyle = '#a16207'; x.fillRect(0, 0, 22, H); x.fillRect(W - 22, 0, 22, H);
      items.forEach(it => {
        const sy = H - 110 - (it.d - dist);
        if (sy < -50 || sy > H + 50) return;
        x.font = '30px system-ui'; x.textAlign = 'center';
        if (it.type === 'gate') {
          x.globalAlpha = it.passed ? .35 : 1;
          x.fillText('🛟', it.x - 52, sy);
          x.fillText('🛟', it.x + 52, sy);
          x.globalAlpha = 1;
        } else {
          x.fillText('🪨', it.x, sy);
        }
      });
      const finY = H - 110 - (finish - dist);
      if (finY > -60 && finY < H) {
        x.font = '36px system-ui'; x.textAlign = 'center';
        x.fillText('🏁🏁🏁', W / 2, finY);
      }
      x.font = '48px system-ui'; x.textAlign = 'center';
      x.fillText('🚤', bx, H - 96);
      x.fillStyle = 'rgba(17,24,39,.6)'; x.fillRect(10, 10, W - 20, 34);
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui';
      x.fillText('مستوى ' + level + '  ⏱️ ' + Math.ceil(timeLeft) + 'ث  🛟 بوابات: ' + gates + '  💥 ' + hits, W / 2, 33);
      x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(30, 50, W - 60, 8);
      x.fillStyle = '#f59e0b'; x.fillRect(30, 50, (W - 60) * clamp(dist / finish, 0, 1), 8);
    }
    every(gen, 30, () => {
      if (done) return;
      tick++;
      const speed = 7.5 + level * .8 - (hits ? 0 : 0);
      dist += speed;
      timeLeft -= .03;
      items.forEach(it => {
        if (it.passed || dist < it.d) return;
        it.passed = true;
        if (it.type === 'gate') {
          if (Math.abs(bx - it.x) < 52) { gates++; timeLeft += 2; SC('🛟 بوابة! +ثانيتان — بوابات: ' + gates); }
          else SC('❌ فاتتك بوابة — بواباتك: ' + gates);
        } else if (Math.abs(bx - it.x) < 34) {
          hits++; timeLeft -= 3;
          SC('🪨 اصطدمت بصخرة! -٣ ثوانٍ — صدمات: ' + hits);
        }
      });
      if (dist >= finish) {
        done = true;
        SC('🏁 أنهيت سباق المستوى ' + level + '! بوابات: ' + gates + ' | صدمات: ' + hits + ' | وقت متبقٍ: ' + Math.ceil(timeLeft) + 'ث');
        level++; setTimeout(play, 1600);
      } else if (timeLeft <= 0) {
        done = true;
        SC('⏰ انتهى الوقت قبل خط النهاية! بوابات: ' + gates + ' — حاول مرة أخرى');
        setTimeout(play, 1600);
      }
      draw();
    });
    cv.addEventListener('pointermove', e => { bx = clamp(pos(cv, e, W, H)[0], 36, W - 36); });
    cv.addEventListener('pointerdown', e => { bx = clamp(pos(cv, e, W, H)[0], 36, W - 36); });
    keys(gen, {
      ArrowLeft: () => bx = clamp(bx - 30, 36, W - 36),
      ArrowRight: () => bx = clamp(bx + 30, 36, W - 36),
      a: () => bx = clamp(bx - 30, 36, W - 36),
      d: () => bx = clamp(bx + 30, 36, W - 36)
    });
    draw();
    SC('المستوى ' + level + ' — مرّ بين العوّامات واصل للنهاية قبل الوقت!');
  }
  play();
});

/* ================= تزلج على الجليد ================= */
reg('skiing-game', (g, gen, again) => {
  const W = 360, H = 480;
  let level = 1;
  info(g, '⛷️ تزلج: انحدر من الجبل ومرّ بين أعلام البوابات الزرقاء والحمراء، وتجنّب الأشجار. عندك ٣ قلوب والسرعة تزيد كل مستوى!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    const finish = 3400 + level * 600;
    let dist = 0, sx = W / 2, lives = 3, gates = 0, done = false, invuln = 0;
    const items = [];
    for (let d = 480; d < finish - 200; d += 400) {
      items.push({ d, type: 'gate', x: 85 + rnd(W - 170), passed: false });
      items.push({ d: d + 200, type: 'tree', x: 44 + rnd(W - 88), passed: false });
      if (level >= 2) items.push({ d: d + 310, type: 'tree', x: 44 + rnd(W - 88), passed: false });
    }
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    btn(rr, '⬅️ يسار', () => sx = clamp(sx - 36, 34, W - 34), 'min-width:110px;padding:13px');
    btn(rr, 'يمين ➡️', () => sx = clamp(sx + 36, 34, W - 34), 'min-width:110px;padding:13px');
    btn(row(host), '🔄 من جديد', play);
    function draw() {
      x.fillStyle = '#e0f2fe'; x.fillRect(0, 0, W, H);
      x.fillStyle = '#f8fafc';
      for (let i = 0; i < 5; i++) x.fillRect(0, ((i * 110 + dist * 1.3) % (H + 80)) - 40, W, 34);
      items.forEach(it => {
        const sy = H - 120 - (it.d - dist);
        if (sy < -60 || sy > H + 60) return;
        x.font = '34px system-ui'; x.textAlign = 'center';
        if (it.type === 'gate') {
          x.globalAlpha = it.passed ? .3 : 1;
          x.fillText('🚩', it.x - 48, sy);
          x.fillText('🏳️', it.x + 48, sy);
          x.globalAlpha = 1;
        } else x.fillText('🌲', it.x, sy);
      });
      const finY = H - 120 - (finish - dist);
      if (finY > -60 && finY < H) { x.font = '38px system-ui'; x.textAlign = 'center'; x.fillText('🏁🏁', W / 2, finY); }
      x.font = '50px system-ui'; x.textAlign = 'center';
      x.globalAlpha = invuln > 0 && Math.floor(invuln / 4) % 2 ? .35 : 1;
      x.fillText('⛷️', sx, H - 104);
      x.globalAlpha = 1;
      x.fillStyle = 'rgba(17,24,39,.65)'; x.fillRect(10, 10, W - 20, 34);
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui';
      x.fillText('مستوى ' + level + '  ' + '❤️'.repeat(Math.max(0, lives)) + '  بوابات: ' + gates, W / 2, 33);
      x.fillStyle = 'rgba(17,24,39,.25)'; x.fillRect(30, 52, W - 60, 8);
      x.fillStyle = '#0284c7'; x.fillRect(30, 52, (W - 60) * clamp(dist / finish, 0, 1), 8);
    }
    every(gen, 30, () => {
      if (done) return;
      dist += 7 + level * .9;
      if (invuln > 0) invuln--;
      items.forEach(it => {
        if (it.passed || dist < it.d) return;
        it.passed = true;
        if (it.type === 'gate') {
          if (Math.abs(sx - it.x) < 48) { gates++; SC('🚩 بوابة صحيحة! بواباتك: ' + gates); }
          else SC('❌ فاتتك بوابة — بواباتك: ' + gates);
        } else if (Math.abs(sx - it.x) < 32 && invuln <= 0) {
          lives--; invuln = 55;
          SC('🌲 اصطدمت بشجرة! قلوب متبقية: ' + lives);
          if (lives <= 0) {
            done = true;
            SC('💥 انتهى النزول! بوابات: ' + gates + ' في المستوى ' + level);
            setTimeout(play, 1600);
          }
        }
      });
      if (!done && dist >= finish) {
        done = true;
        SC('🏁 وصلت لأسفل الجبل! المستوى ' + level + ' — بوابات: ' + gates + ' | قلوب متبقية: ' + lives);
        level++; setTimeout(play, 1600);
      }
      draw();
    });
    cv.addEventListener('pointermove', e => { sx = clamp(pos(cv, e, W, H)[0], 34, W - 34); });
    cv.addEventListener('pointerdown', e => { sx = clamp(pos(cv, e, W, H)[0], 34, W - 34); });
    keys(gen, {
      ArrowLeft: () => sx = clamp(sx - 32, 34, W - 34),
      ArrowRight: () => sx = clamp(sx + 32, 34, W - 34),
      a: () => sx = clamp(sx - 32, 34, W - 34),
      d: () => sx = clamp(sx + 32, 34, W - 34)
    });
    draw();
    SC('المستوى ' + level + ' — مرّ بين الأعلام وتجنّب الأشجار!');
  }
  play();
});

/* ================= سنوبورد — قفزات وحركات ================= */
reg('snowboard-tricks', (g, gen, again) => {
  const W = 380, H = 340;
  let run = 1, best = 0;
  info(g, '🏂 سنوبورد: تنطلق تلقائيًا نحو المنحدرات — عندما تطير في الهواء اضغط أزرار الحركات لجمع النقاط، لكن توقّف عن الحركات قبل الهبوط حتى لا تقع! عندك ٥ قفزات في كل جولة.');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let jump = 0, score = 0, state = 'ride', rideT = 0, airT = 0, airDur = 0, trickPts = 0, done = false, crashed = 0;
    let bx = 60, by = 250, spin = 0;
    const [cv, x] = cvs(host, W, H);
    const rr = row(host);
    const trick = (name, pts, rot) => () => {
      if (done || state !== 'air') { SC('🏂 الحركات تُنفذ في الهواء فقط!'); return; }
      if (airT > airDur * .78) {
        crashed++; trickPts = 0; state = 'crash'; rideT = 0;
        SC('💥 حركة متأخرة جدًا — وقعت وخسرت نقاط القفزة!');
        return;
      }
      trickPts += pts; spin += rot;
      SC('✨ ' + name + ' +' + pts + ' — نقاط القفزة حتى الآن: ' + trickPts);
    };
    btn(rr, '🖐️ مسكة +١٠٠', trick('مسكة', 100, .5), 'padding:12px');
    btn(rr, '🌀 دوران +٢٠٠', trick('دوران', 200, Math.PI), 'padding:12px');
    btn(rr, '🤸 شقلبة +٣٥٠', trick('شقلبة', 350, Math.PI * 2), 'padding:12px');
    btn(row(host), '🔄 جولة جديدة', play);
    function draw() {
      const grad = x.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#7dd3fc'); grad.addColorStop(1, '#f0f9ff');
      x.fillStyle = grad; x.fillRect(0, 0, W, H);
      x.font = '44px system-ui'; x.textAlign = 'left';
      x.fillText('🏔️', 300, 70);
      // المنحدر والمنصة
      x.fillStyle = '#f8fafc';
      x.beginPath();
      x.moveTo(0, 210); x.lineTo(190, 268); x.lineTo(238, 250); x.lineTo(252, 292); x.lineTo(W, 310); x.lineTo(W, H); x.lineTo(0, H);
      x.closePath(); x.fill();
      x.strokeStyle = '#bae6fd'; x.lineWidth = 4;
      x.beginPath(); x.moveTo(0, 210); x.lineTo(190, 268); x.lineTo(238, 250); x.stroke();
      x.font = '26px system-ui'; x.textAlign = 'center';
      x.fillText('🌲', 40, 226); x.fillText('🌲', 336, 316);
      x.save();
      x.translate(bx, by);
      x.rotate(state === 'air' ? spin * (airT / Math.max(1, airDur)) : (state === 'crash' ? 1.9 : .28));
      x.font = '52px system-ui';
      x.fillText(state === 'crash' ? '💫' : '🏂', 0, 16);
      x.restore();
      x.fillStyle = 'rgba(17,24,39,.65)'; x.fillRect(10, 10, W - 20, 34);
      x.fillStyle = '#fff'; x.font = 'bold 15px system-ui'; x.textAlign = 'center';
      x.fillText('جولة ' + run + '  قفزة ' + Math.min(jump + 1, 5) + '/٥  نقاط: ' + score + '  أفضل: ' + best, W / 2, 33);
      if (state === 'air') {
        x.fillStyle = 'rgba(17,24,39,.3)'; x.fillRect(60, 54, W - 120, 12);
        x.fillStyle = airT > airDur * .78 ? '#ef4444' : '#22c55e';
        x.fillRect(60, 54, (W - 120) * clamp(airT / airDur, 0, 1), 12);
      }
    }
    every(gen, 30, () => {
      if (done) return;
      if (state === 'ride') {
        rideT++;
        bx = 40 + rideT * 4.6;
        by = 196 + rideT * 1.55;
        if (bx >= 228) {
          state = 'air'; airT = 0; airDur = 46 + rnd(14); trickPts = 0; spin = 0;
          SC('🚀 طرت! نفّذ الحركات الآن وتوقف قبل الهبوط');
        }
      } else if (state === 'air') {
        airT++;
        const k = airT / airDur;
        bx = 228 + k * 118;
        by = 252 - Math.sin(k * Math.PI) * 118;
        if (airT >= airDur) {
          score += trickPts;
          SC('🛬 هبوط نظيف! +' + trickPts + ' — مجموعك: ' + score);
          state = 'land'; rideT = 0;
        }
      } else if (state === 'land' || state === 'crash') {
        rideT++;
        bx += 2.2; by = Math.min(292, by + 2);
        if (rideT > 26) {
          jump++;
          if (jump >= 5) {
            done = true;
            best = Math.max(best, score);
            SC('🏂 انتهت الجولة ' + run + '! نقاطك: ' + score + ' (وقعات: ' + crashed + ') — أفضل نتيجة: ' + best);
            run++; setTimeout(play, 1700);
          } else {
            state = 'ride'; rideT = 0; bx = 40; by = 196; spin = 0;
          }
        }
      }
      draw();
    });
    keys(gen, {
      '1': trick('مسكة', 100, .5), '2': trick('دوران', 200, Math.PI), '3': trick('شقلبة', 350, Math.PI * 2),
      ' ': trick('دوران', 200, Math.PI)
    });
    draw();
    SC('الجولة ' + run + ' — استعد للقفزة الأولى!');
  }
  play();
});

/* ================= سكيت بورد — توقيت الحركات ================= */
reg('skateboard-timing', (g, gen, again) => {
  const tricks = [
    { name: 'أولي 🛹', zone: .30 }, { name: 'كيك فليب 🌀', zone: .22 },
    { name: 'هييل فليب ✨', zone: .20 }, { name: 'بوب شوف إت 🔄', zone: .18 },
    { name: '٣٦٠ فليب 🔥', zone: .14 }, { name: 'هارد فليب 💎', zone: .11 }
  ];
  let level = 1, best = 0;
  info(g, '🛹 سكيت بورد: المؤشر يتحرك بسرعة — اضغط «نفّذ الحركة» عندما يكون داخل المنطقة الخضراء. كل حركة ناجحة تفتح حركة أصعب ونقاطًا أكبر!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let idx = 0, score = 0, combo = 0, lives = 3, marker = 0, dir = 1, done = false, flash = '';
    const scene = el('div', '🛹', 'font-size:84px;text-align:center;margin:6px');
    host.appendChild(scene);
    const trickLabel = info(host, '');
    const barWrap = el('div', null, 'position:relative;width:320px;max-width:92%;height:30px;background:#262c5c;border-radius:10px;margin:12px auto;overflow:hidden');
    const zoneEl = el('div', null, 'position:absolute;top:0;height:100%;background:#22c55e');
    const markerEl = el('div', null, 'position:absolute;top:0;width:7px;height:100%;background:#fff');
    barWrap.appendChild(zoneEl); barWrap.appendChild(markerEl);
    host.appendChild(barWrap);
    const actBtn = btn(row(host), '🛹 نفّذ الحركة!', act, 'min-width:200px;padding:14px;font-size:18px');
    btn(row(host), '🔄 من جديد', play);
    const zoneCenter = () => .5;
    function draw() {
      const tr = tricks[Math.min(idx, tricks.length - 1)];
      const zw = tr.zone * 320;
      zoneEl.style.left = (160 - zw / 2) + 'px';
      zoneEl.style.width = zw + 'px';
      markerEl.style.left = (marker * 313) + 'px';
      trickLabel.innerHTML = 'الحركة التالية: <b>' + tr.name + '</b> — المستوى ' + level +
        ' | نقاط: ' + score + ' | كومبو ×' + combo + ' | ' + '❤️'.repeat(Math.max(0, lives)) +
        (flash ? '<br>' + flash : '');
    }
    function act() {
      if (done) return;
      const tr = tricks[Math.min(idx, tricks.length - 1)];
      const err = Math.abs(marker - zoneCenter());
      if (err <= tr.zone / 2) {
        combo++;
        const perfect = err <= tr.zone / 6;
        const pts = (idx + 1) * 100 * combo + (perfect ? 150 : 0);
        score += pts;
        flash = (perfect ? '🎯 توقيت مثالي! ' : '✅ نجحت! ') + tr.name + ' +' + pts;
        scene.textContent = '🤙🛹✨';
        idx++;
        if (idx >= tricks.length) {
          done = true;
          best = Math.max(best, score);
          SC('🏆 نفّذت كل الحركات! نقاطك: ' + score + ' في المستوى ' + level + ' — أفضل: ' + best);
          level++; setTimeout(play, 1700);
          draw(); return;
        }
      } else {
        lives--; combo = 0;
        flash = '💥 وقعت! توقيتك كان بعيدًا عن المنطقة الخضراء';
        scene.textContent = '💫🛹';
        if (lives <= 0) {
          done = true;
          best = Math.max(best, score);
          SC('انتهت الجولة! نقاطك: ' + score + ' — أفضل نتيجة: ' + best);
          setTimeout(play, 1700);
          draw(); return;
        }
      }
      SC(flash + ' | نقاط: ' + score + ' | قلوب: ' + lives);
      draw();
    }
    every(gen, 24, () => {
      if (done) return;
      marker += dir * (.011 + idx * .0035 + level * .0016);
      if (marker > 1 || marker < 0) dir *= -1;
      marker = clamp(marker, 0, 1);
      draw();
    });
    keys(gen, { ' ': act, Enter: act });
    draw();
    SC('المستوى ' + level + ' — اضغط عندما يمر المؤشر في المنطقة الخضراء!');
  }
  play();
});

/* ================= ملاكمة ضد الكمبيوتر ================= */
reg('boxing-vs-ai', (g, gen, again) => {
  let opponent = 1, wins = 0;
  const names = ['الملاكم الصاعد', 'القبضة الحديدية', 'وحش الحلبة', 'البطل الأسطوري'];
  info(g, '🥊 ملاكمة: اللكمة السريعة سريعة وضعيفة، واللكمة القوية بطيئة ومؤلمة، والصدّ يقلل الضرر، والتفادي يلغي ضربة الخصم. اهزم خصومًا أقوى تباعًا!');
  const host = el('div'); g.appendChild(host);
  function fight() {
    host.innerHTML = '';
    let myHp = 100, aiHp = 85 + opponent * 18, stamina = 100;
    let blocking = 0, dodging = 0, cooldown = 0, done = false, tick = 0;
    const scene = el('div', '🥊🧍‍♂️　　🧍‍♂️🥊', 'font-size:58px;text-align:center;margin:8px');
    host.appendChild(scene);
    const bars = info(host, '');
    const rr = row(host);
    btn(rr, '👊 لكمة سريعة', () => punch(6, 8, 3), 'padding:13px');
    btn(rr, '💥 لكمة قوية', () => punch(15, 24, 8), 'padding:13px');
    btn(rr, '🛡️ صدّ', () => { if (!done && cooldown <= 0) { blocking = 14; cooldown = 6; scene.textContent = '🛡️🧍‍♂️　　🧍‍♂️🥊'; } }, 'padding:13px');
    btn(rr, '💨 تفادٍ', () => { if (!done && stamina >= 15 && cooldown <= 0) { stamina -= 15; dodging = 12; cooldown = 8; scene.textContent = '💨🧍‍♂️　　🧍‍♂️🥊'; } }, 'padding:13px');
    btn(row(host), '🔄 من جديد', again);
    function punch(dmg, cost, cd) {
      if (done || cooldown > 0) return;
      if (stamina < cost) { SC('😮‍💨 طاقتك خلصت! اصدّ أو انتظر لتستعيدها'); return; }
      stamina -= cost; cooldown = cd;
      const hit = Math.random() < (dmg > 10 ? .72 : .92);
      if (hit) {
        aiHp -= dmg + rnd(5);
        scene.textContent = '🥊💥　　😵🥊';
        SC('👊 أصبت الخصم! صحته: ' + Math.max(0, aiHp));
      } else {
        scene.textContent = '🥊💨　　🧍‍♂️🥊';
        SC('💨 الخصم تفادى لكماتك!');
      }
      checkEnd(); drawBars();
    }
    function checkEnd() {
      if (done) return;
      if (aiHp <= 0) {
        done = true; wins++;
        SC('🏆 بالضربة القاضية! هزمت ' + names[Math.min(opponent - 1, 3)] + ' — انتصاراتك: ' + wins);
        opponent++; setTimeout(fight, 1700);
      } else if (myHp <= 0) {
        done = true;
        SC('😵 سقطت بالضربة القاضية أمام ' + names[Math.min(opponent - 1, 3)] + ' — انتصاراتك: ' + wins);
        opponent = 1; setTimeout(fight, 1700);
      }
    }
    function bar(label, v, max, color) {
      const pct = clamp(v / max * 100, 0, 100);
      return label + ' <span style="display:inline-block;width:170px;height:14px;background:#262c5c;border-radius:7px;vertical-align:middle;overflow:hidden">' +
        '<span style="display:block;height:100%;width:' + pct + '%;background:' + color + '"></span></span> ' + Math.max(0, Math.round(v)) + '<br>';
    }
    function drawBars() {
      bars.innerHTML = '<b>الخصم: ' + names[Math.min(opponent - 1, 3)] + '</b> (مستوى ' + opponent + ')<br>' +
        bar('❤️ صحتك', myHp, 100, '#22c55e') +
        bar('💙 صحة الخصم', aiHp, 85 + opponent * 18, '#ef4444') +
        bar('⚡ طاقتك', stamina, 100, '#f59e0b');
      if (!done) SC('صحتك: ' + Math.max(0, Math.round(myHp)) + ' | صحة الخصم: ' + Math.max(0, Math.round(aiHp)) + ' | طاقتك: ' + Math.round(stamina));
    }
    every(gen, 120, () => {
      if (done) return;
      tick++;
      if (cooldown > 0) cooldown--;
      if (blocking > 0) blocking--;
      if (dodging > 0) dodging--;
      stamina = clamp(stamina + 2.2, 0, 100);
      const aiRate = Math.max(7, 15 - opponent * 2);
      if (tick % aiRate === 0) {
        const heavy = Math.random() < .3;
        let dmg = (heavy ? 13 : 7) + opponent * 1.6 + rnd(4);
        if (dodging > 0) {
          scene.textContent = '💨🧍‍♂️　　🥊💨';
          SC('💨 تفاديت ضربة الخصم ببراعة!');
        } else {
          if (blocking > 0) { dmg *= .3; scene.textContent = '🛡️💥　　🧍‍♂️🥊'; SC('🛡️ صدّيت معظم الضرر!'); }
          else { scene.textContent = '😖🥊　　🧍‍♂️🥊'; SC('💥 الخصم أصابك بـ' + Math.round(dmg) + ' ضرر!'); }
          myHp -= dmg;
        }
        checkEnd();
      }
      drawBars();
    });
    keys(gen, {
      '1': () => punch(6, 8, 3), '2': () => punch(15, 24, 8),
      '3': () => { blocking = 14; }, '4': () => { if (stamina >= 15) { stamina -= 15; dodging = 12; } },
      j: () => punch(6, 8, 3), k: () => punch(15, 24, 8)
    });
    drawBars();
    SC('🥊 واجه ' + names[Math.min(opponent - 1, 3)] + '! اسقطه قبل أن يسقطك');
  }
  fight();
});

/* ================= كاراتيه — توقيت الضربة ================= */
reg('karate-timing', (g, gen, again) => {
  const belts = ['الأبيض 🤍', 'الأصفر 💛', 'البرتقالي 🧡', 'الأخضر 💚', 'الأزرق 💙', 'البني 🤎', 'الأسود 🖤'];
  let belt = 0, totalBoards = 0;
  info(g, '🥋 كاراتيه: مؤشر القوة يتأرجح — اضغط «اضرب!» عندما يكون في المنطقة الذهبية لكسر اللوح. اكسر ٥ ألواح للترقية للحزام التالي، والمنطقة تضيق كل مرة!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let boards = 0, attempts = 8, marker = 0, dir = 1, done = false;
    const scene = el('div', '🥋🪵', 'font-size:80px;text-align:center;margin:6px');
    host.appendChild(scene);
    const label = info(host, '');
    const barWrap = el('div', null, 'position:relative;width:320px;max-width:92%;height:32px;background:#262c5c;border-radius:10px;margin:12px auto;overflow:hidden');
    const zoneEl = el('div', null, 'position:absolute;top:0;height:100%;background:linear-gradient(90deg,#f59e0b,#facc15,#f59e0b)');
    const markerEl = el('div', null, 'position:absolute;top:0;width:7px;height:100%;background:#fff');
    barWrap.appendChild(zoneEl); barWrap.appendChild(markerEl);
    host.appendChild(barWrap);
    btn(row(host), '🥋 اضرب!', strike, 'min-width:200px;padding:14px;font-size:18px');
    btn(row(host), '🔄 من جديد', play);
    const zoneW = () => Math.max(.09, .34 - belt * .035);
    function draw() {
      const zw = zoneW() * 320;
      zoneEl.style.left = (160 - zw / 2) + 'px';
      zoneEl.style.width = zw + 'px';
      markerEl.style.left = (marker * 313) + 'px';
      label.innerHTML = 'الحزام: <b>' + belts[Math.min(belt, belts.length - 1)] + '</b> | ألواح مكسورة: ' +
        '🪵'.repeat(boards) + '⬜'.repeat(5 - boards) + ' | محاولات متبقية: ' + attempts;
    }
    function strike() {
      if (done) return;
      attempts--;
      const err = Math.abs(marker - .5);
      if (err <= zoneW() / 2) {
        boards++; totalBoards++;
        scene.textContent = err <= zoneW() / 6 ? '🥋💥🪵✨' : '🥋💥🪵';
        SC((err <= zoneW() / 6 ? '🎯 ضربة مثالية في القلب! ' : '💥 كسرت اللوح! ') + 'ألواحك: ' + boards + '/٥');
      } else {
        scene.textContent = '🥋😖🪵';
        SC('😖 اللوح لم ينكسر — توقيتك بعيد عن المنطقة الذهبية. محاولات: ' + attempts);
      }
      if (boards >= 5) {
        done = true;
        SC('🏆 ترقيت من الحزام ' + belts[Math.min(belt, belts.length - 1)] + '! مجموع ألواحك المكسورة: ' + totalBoards);
        belt = Math.min(belt + 1, belts.length - 1);
        setTimeout(play, 1700);
      } else if (attempts <= 0) {
        done = true;
        SC('🥋 انتهت المحاولات وكسرت ' + boards + ' ألواح — حاول مرة أخرى للحزام ' + belts[Math.min(belt, belts.length - 1)]);
        setTimeout(play, 1700);
      }
      draw();
    }
    every(gen, 22, () => {
      if (done) return;
      marker += dir * (.013 + belt * .0028);
      if (marker > 1 || marker < 0) dir *= -1;
      marker = clamp(marker, 0, 1);
      draw();
    });
    keys(gen, { ' ': strike, Enter: strike });
    draw();
    SC('الحزام ' + belts[Math.min(belt, belts.length - 1)] + ' — اكسر ٥ ألواح بـ٨ محاولات');
  }
  play();
});

/* ================= مصارعة — لعبة النقر ================= */
reg('wrestling-clicker', (g, gen, again) => {
  let round = 1, wins = 0;
  info(g, '🤼 مصارعة: انقر بسرعة على زر الدفع (أو مسافة) لدفع خصمك نحو حافة الحلبة وتثبيته. الخصم يدفعك للخلف باستمرار ويقوى كل جولة!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let pos = 0, done = false, pinCount = 0, clicks = 0, t = 0;
    const scene = el('div', '🤼', 'font-size:76px;text-align:center;margin:6px;transition:transform .08s');
    host.appendChild(scene);
    const barWrap = el('div', null, 'position:relative;width:330px;max-width:94%;height:34px;background:linear-gradient(90deg,#dc2626,#262c5c 50%,#22c55e);border-radius:12px;margin:12px auto;overflow:hidden');
    const markerEl = el('div', null, 'position:absolute;top:0;width:10px;height:100%;background:#fff;border-radius:4px');
    barWrap.appendChild(markerEl);
    host.appendChild(barWrap);
    const label = info(host, '');
    btn(row(host), '💪 ادفع! ادفع!', push, 'min-width:220px;padding:16px;font-size:19px');
    btn(row(host), '🔄 من جديد', play);
    function draw() {
      markerEl.style.left = ((pos + 100) / 200 * 320) + 'px';
      scene.style.transform = 'translateX(' + (pos * .9) + 'px)';
      label.innerHTML = 'الجولة ' + round + ' | انتصاراتك: ' + wins + ' | نقرات: ' + clicks +
        (pinCount ? ' | <b>تثبيت… ' + pinCount + '!</b>' : '');
    }
    function push() {
      if (done) return;
      clicks++;
      pos = clamp(pos + 4.6, -100, 100);
      draw();
    }
    every(gen, 90, () => {
      if (done) return;
      t++;
      const aiPush = 1.5 + round * .55 + Math.sin(t * .3) * .8;
      pos = clamp(pos - aiPush, -100, 100);
      if (pos >= 96) {
        pinCount++;
        SC('📌 ثبّته! العدّ: ' + pinCount + '… استمر في النقر!');
        if (pinCount >= 9) {
          done = true; wins++;
          SC('🏆 فزت بالتثبيت في الجولة ' + round + ' بـ' + clicks + ' نقرة! انتصاراتك: ' + wins);
          round++; setTimeout(play, 1700);
        }
      } else if (pinCount > 0 && pos < 80) {
        pinCount = 0;
        SC('💨 الخصم أفلت من التثبيت! ادفع من جديد');
      }
      if (pos <= -100) {
        done = true;
        SC('😵 الخصم ثبّتك في الجولة ' + round + '! انتصاراتك: ' + wins);
        round = 1; setTimeout(play, 1700);
      }
      draw();
      if (!done && t % 8 === 0) SC('الجولة ' + round + ' — موضعك: ' + Math.round(pos) + ' (ادفع حتى +١٠٠ للتثبيت)');
    });
    keys(gen, { ' ': push, Enter: push });
    draw();
    SC('الجولة ' + round + ' — انقر بسرعة وادفع خصمك للحافة الخضراء!');
  }
  play();
});

/* ================= رفع الأثقال ================= */
reg('weightlifting-game', (g, gen, again) => {
  let weight = 60, best = 0, lifts = 0;
  info(g, '🏋️ رفع الأثقال: ثلاث مراحل — انقر بسرعة لرفع الثقل، ثم وازِنه بأزرار اليمين واليسار، ثم اضغط «ادفع للأعلى» عندما يكون المؤشر في المنطقة الخضراء. الوزن يزيد ١٠ كجم كل نجاح!');
  const host = el('div'); g.appendChild(host);
  function play() {
    host.innerHTML = '';
    let phase = 'lift', height = 0, balance = 0, balanceT = 0, marker = 0, dir = 1, done = false;
    const scene = el('div', '🏋️', 'font-size:84px;text-align:center;margin:4px;transition:transform .1s');
    host.appendChild(scene);
    const label = info(host, '');
    const barWrap = el('div', null, 'position:relative;width:320px;max-width:92%;height:28px;background:#262c5c;border-radius:10px;margin:10px auto;overflow:hidden');
    const fillEl = el('div', null, 'position:absolute;top:0;left:0;height:100%;background:#f59e0b');
    const zoneEl = el('div', null, 'position:absolute;top:0;height:100%;background:#22c55e;display:none');
    const markerEl = el('div', null, 'position:absolute;top:0;width:7px;height:100%;background:#fff;display:none');
    barWrap.appendChild(zoneEl); barWrap.appendChild(fillEl); barWrap.appendChild(markerEl);
    host.appendChild(barWrap);
    const rr = row(host);
    const mainBtn = btn(rr, '💪 ارفع! انقر بسرعة', mainAct, 'min-width:210px;padding:14px;font-size:17px');
    const balRow = row(host);
    btn(balRow, '⬅️ وازِن يسار', () => balance = clamp(balance - 14, -100, 100), 'padding:12px');
    btn(balRow, 'وازِن يمين ➡️', () => balance = clamp(balance + 14, -100, 100), 'padding:12px');
    btn(row(host), '🔄 من جديد', play);
    function draw() {
      scene.style.transform = 'translateY(' + (-height * .35) + 'px) rotate(' + (balance * .04) + 'deg)';
      if (phase === 'lift') {
        fillEl.style.width = height + '%';
        zoneEl.style.display = markerEl.style.display = 'none';
        label.innerHTML = 'المرحلة ١/٣: ارفع <b>' + weight + ' كجم</b> بالنقر السريع — الارتفاع: ' + Math.round(height) + '%';
      } else if (phase === 'balance') {
        fillEl.style.width = '100%';
        fillEl.style.background = Math.abs(balance) > 62 ? '#ef4444' : '#22c55e';
        zoneEl.style.display = markerEl.style.display = 'none';
        label.innerHTML = 'المرحلة ٢/٣: وازِن الثقل! الميل: ' + Math.round(balance) + ' — ابقَ قرب الصفر (' + Math.ceil(4 - balanceT / 10) + ' ثوانٍ)';
      } else if (phase === 'jerk') {
        fillEl.style.width = '0%';
        zoneEl.style.display = markerEl.style.display = 'block';
        zoneEl.style.left = (320 * .40) + 'px';
        zoneEl.style.width = (320 * .20) + 'px';
        markerEl.style.left = (marker * 313) + 'px';
        label.innerHTML = 'المرحلة ٣/٣: اضغط «ادفع للأعلى» عندما يكون المؤشر في الأخضر!';
      }
    }
    function fail(msg) {
      done = true;
      scene.textContent = '😖🏋️💥';
      SC(msg + ' — أفضل وزن رفعته: ' + best + ' كجم');
      setTimeout(play, 1700);
      draw();
    }
    function mainAct() {
      if (done) return;
      if (phase === 'lift') {
        height = clamp(height + Math.max(3.2, 9 - weight / 22), 0, 100);
        if (height >= 100) {
          phase = 'balance'; balance = 0; balanceT = 0;
          mainBtn.textContent = '⚖️ وازِن بالأزرار أسفل';
          SC('⚖️ رفعت الثقل! الآن وازِنه ٤ ثوانٍ بأزرار اليمين واليسار');
        }
        draw();
      } else if (phase === 'jerk') {
        if (marker >= .40 && marker <= .60) {
          done = true; lifts++;
          best = Math.max(best, weight);
          scene.textContent = '🏋️🎉';
          SC('🏆 رفعة ناجحة! ' + weight + ' كجم — رفعات ناجحة: ' + lifts + ' | أفضل وزن: ' + best + ' كجم');
          weight += 10;
          setTimeout(play, 1700);
        } else {
          fail('💥 الدفعة الأخيرة أخطأت التوقيت وسقط الثقل ' + weight + ' كجم');
        }
        draw();
      }
    }
    every(gen, 100, () => {
      if (done) return;
      if (phase === 'lift') {
        height = Math.max(0, height - (1.1 + weight / 90));
        if (height <= 0 && Math.random() < .0) { /* لا فشل هنا */ }
      } else if (phase === 'balance') {
        balanceT++;
        balance += (Math.random() * 16 - 8) + balance * .09;
        if (Math.abs(balance) >= 100) { fail('💥 فقدت التوازن وسقط الثقل ' + weight + ' كجم'); return; }
        if (balanceT >= 40) {
          phase = 'jerk'; marker = 0; dir = 1;
          mainBtn.textContent = '🚀 ادفع للأعلى!';
          SC('🚀 توازن ممتاز! الدفعة الأخيرة — اضغط في المنطقة الخضراء');
        }
      } else if (phase === 'jerk') {
        marker += dir * (.028 + weight / 6000);
        if (marker > 1 || marker < 0) dir *= -1;
        marker = clamp(marker, 0, 1);
      }
      draw();
    });
    keys(gen, {
      ' ': mainAct, Enter: mainAct,
      ArrowLeft: () => balance = clamp(balance - 14, -100, 100),
      ArrowRight: () => balance = clamp(balance + 14, -100, 100)
    });
    draw();
    SC('الوزن الحالي: ' + weight + ' كجم — انقر بسرعة لرفعه!');
  }
  play();
});

})();
