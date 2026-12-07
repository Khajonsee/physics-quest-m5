/* PHYSICS QUEST ม.5 — แล็บจำลองบทที่ 8 (canvas)
   สีประจำปริมาณ: การกระจัด x = ฟ้า, ความเร็ว v = เขียว, ความเร่ง/แรง a = แดง */
(function (G) {
'use strict';
const C = { x: '#2563EB', v: '#16A34A', a: '#E11D48', ink: '#1E293B', mute: '#94A3B8', grid: '#E2E8F0', teal: '#0E8FA0', teal2: '#18B6C6', violet: '#7C3AED' };
const TAU = Math.PI * 2;

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function canvas(box, h) {
  const wrap = el('div', 'simcv'); wrap.style.height = h + 'px'; const c = el('canvas'); wrap.appendChild(c); box.appendChild(wrap);
  const ctx = c.getContext('2d');
  const o = { c, ctx, W: 0, H: h };
  o.fit = () => { const d = window.devicePixelRatio || 1; o.W = wrap.clientWidth; o.H = wrap.clientHeight; c.width = Math.max(1, o.W * d); c.height = Math.max(1, o.H * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
  o.fit(); const ro = new ResizeObserver(() => o.fit()); ro.observe(wrap); o.ro = ro;
  return o;
}
function slider(box, label, min, max, step, val, unit, onIn) {
  const w = el('label', 'sl');
  w.innerHTML = '<span class="sll">' + label + '</span><input type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output></output>';
  const inp = w.querySelector('input'), out = w.querySelector('output');
  const show = () => { out.textContent = (+(+inp.value).toFixed(3)) + (unit ? ' ' + unit : ''); };
  inp.addEventListener('input', () => { show(); onIn(+inp.value); }); show(); box.appendChild(w);
  return { get v() { return +inp.value; }, set(v) { inp.value = v; show(); } };
}
function btn(box, label, fn, cls) { const b = el('button', 'sbtn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; b.addEventListener('click', fn); box.appendChild(b); return b; }
function loop(fn) {
  let id = 0, last = 0, alive = true;
  const step = ts => { if (!alive) return; const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; fn(dt); id = requestAnimationFrame(step); };
  id = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(id); };
}
function arrow(ctx, x1, y1, x2, y2, col, w) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy); if (L < 3) return;
  const ux = dx / L, uy = dy / L, hs = Math.min(10, L * 0.5);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w || 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hs * 0.8, y2 - uy * hs * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hs - uy * hs * 0.55, y2 - uy * hs + ux * hs * 0.55); ctx.lineTo(x2 - ux * hs + uy * hs * 0.55, y2 - uy * hs - ux * hs * 0.55); ctx.closePath(); ctx.fill();
}
function springPath(ctx, x1, y1, x2, y2, coils, amp, col) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
  const lead = Math.min(14, L * 0.12), body = L - 2 * lead, n = coils * 2;
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.lineTo(x1 + ux * lead, y1 + uy * lead);
  for (let i = 1; i < n; i++) { const s = lead + body * i / n, side = i % 2 ? 1 : -1; ctx.lineTo(x1 + ux * s + px * amp * side, y1 + uy * s + py * amp * side); }
  ctx.lineTo(x2 - ux * lead, y2 - uy * lead); ctx.lineTo(x2, y2); ctx.stroke();
}
function font(ctx, px, w) { ctx.font = (w || 500) + ' ' + px + 'px Prompt, Sarabun, sans-serif'; }
function readout(box) { const r = el('div', 'rdo'); box.appendChild(r); return r; }
function controls(box) { const c = el('div', 'ctl'); box.appendChild(c); return c; }

/* ---------- 1) วงกลมอ้างอิง ---------- */
function circle(box) {
  const cv = canvas(box, 300), ctl = controls(box), rd = readout(box);
  let A = 6, f = 0.5, t = 0, run = true, slow = 1; const hist = [];
  slider(ctl, 'แอมพลิจูด A', 2, 10, 0.5, A, 'cm', v => { A = v; hist.length = 0; });
  slider(ctl, 'ความถี่ f', 0.2, 1.5, 0.05, f, 'Hz', v => { f = v; hist.length = 0; });
  const bp = btn(ctl, 'หยุด', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่น'; });
  const bs = btn(ctl, 'ภาพช้า', () => { slow = slow === 1 ? 0.25 : 1; bs.classList.toggle('on', slow !== 1); });
  btn(ctl, 'เริ่มใหม่', () => { t = 0; hist.length = 0; });
  const stop = loop(dt => {
    if (run) t += dt * slow;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const w = TAU * f, th = w * t, x = A * Math.sin(th);
    const R = Math.min(H * 0.38, W * 0.17), cx = R + 24, cy = H / 2, sc = R / 10 * (10 / 10);
    const r = A * R / 10;
    // วงกลม
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.teal; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.mute; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx - R - 8, cy); ctx.lineTo(W - 10, cy); ctx.stroke(); ctx.setLineDash([]);
    const px = cx + r * Math.cos(th), py = cy - r * Math.sin(th);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
    ctx.strokeStyle = C.teal; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, -(th % TAU), true); ctx.stroke();
    font(ctx, 12); ctx.fillStyle = C.teal; ctx.fillText('ωt', cx + 20, cy - 6);
    // แกนฉาย
    const ax = cx + R + 30;
    ctx.strokeStyle = C.mute; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ax, cy - R - 6); ctx.lineTo(ax, cy + R + 6); ctx.stroke();
    ctx.strokeStyle = 'rgba(37,99,235,.45)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(ax, py); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px, py, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = C.x; ctx.beginPath(); ctx.arc(ax, py, 9, 0, TAU); ctx.fill();
    font(ctx, 12); ctx.fillStyle = C.x; ctx.fillText('เงา', ax - 34, cy - R - 10);
    // กราฟ x-t
    const gx = ax + 24, gw = W - gx - 12;
    if (run) { hist.push(x); if (hist.length > gw) hist.shift(); }
    ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(gx, cy - r); ctx.lineTo(gx + gw, cy - r); ctx.moveTo(gx, cy + r); ctx.lineTo(gx + gw, cy + r); ctx.stroke();
    ctx.strokeStyle = C.x; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i < hist.length; i++) { const X = gx + gw - (hist.length - 1 - i), Y = cy - hist[i] * R / 10; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
    ctx.stroke();
    font(ctx, 12); ctx.fillStyle = C.ink; ctx.fillText('x', gx + gw - 8, cy - R - 4); ctx.fillText('t →', gx + gw - 28, cy + R + 18);
    ctx.fillStyle = C.mute; ctx.fillText('+A', gx + 2, cy - r - 4); ctx.fillText('−A', gx + 2, cy + r + 14);
    rd.innerHTML = '<span>ω = <b>' + w.toFixed(2) + '</b> rad/s</span><span>T = <b>' + (1 / f).toFixed(2) + '</b> s</span><span>ωt = <b>' + Math.round((th * 180 / Math.PI) % 360) + '°</b></span><span style="color:' + C.x + '">x = A sin ωt = <b>' + x.toFixed(2) + '</b> cm</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 2) กราฟ x v a ---------- */
function xva(box) {
  const cv = canvas(box, 380), ctl = controls(box), rd = readout(box);
  let A = 8, f = 0.4, ph = 0, t = 0, run = true, showArr = true; const hist = [];
  slider(ctl, 'แอมพลิจูด A', 2, 10, 0.5, A, 'cm', v => { A = v; hist.length = 0; });
  slider(ctl, 'ความถี่ f', 0.1, 1, 0.05, f, 'Hz', v => { f = v; hist.length = 0; });
  slider(ctl, 'มุมเฟสเริ่มต้น φ', 0, 270, 90, 0, '°', v => { ph = v * Math.PI / 180; t = 0; hist.length = 0; });
  const bp = btn(ctl, 'หยุด', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่น'; bb.disabled = bf.disabled = run; });
  const bb = btn(ctl, '◀ ทีละนิด', () => { t -= 0.04 / f; }); const bf = btn(ctl, 'ทีละนิด ▶', () => { t += 0.04 / f; });
  bb.disabled = bf.disabled = true;
  const ba = btn(ctl, 'ลูกศร', () => { showArr = !showArr; ba.classList.toggle('on', showArr); }, 'on');
  const stop = loop(dt => {
    if (run) t += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const w = TAU * f, x = A * Math.sin(w * t + ph), v = A * w * Math.cos(w * t + ph), a = -w * w * x;
    // แถบการเคลื่อนที่
    const top = 70, mid = W / 2, half = Math.min(W * 0.4, 260), sx = half / 10;
    ctx.strokeStyle = C.mute; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mid - half - 20, top + 22); ctx.lineTo(mid + half + 20, top + 22); ctx.stroke();
    ctx.setLineDash([3, 3]); ctx.beginPath(); [0, -A, A].forEach(k => { ctx.moveTo(mid + k * sx, top - 34); ctx.lineTo(mid + k * sx, top + 30); }); ctx.stroke(); ctx.setLineDash([]);
    font(ctx, 11); ctx.fillStyle = C.mute; ctx.textAlign = 'center'; ctx.fillText('−A', mid - A * sx, top + 42); ctx.fillText('0', mid, top + 42); ctx.fillText('+A', mid + A * sx, top + 42);
    const bx = mid + x * sx; ctx.fillStyle = C.teal2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - 18, top - 16, 36, 36, 6) : ctx.rect(bx - 18, top - 16, 36, 36); ctx.fill();
    if (showArr) {
      const vm = A * w, am = A * w * w;
      arrow(ctx, bx, top - 26, bx + v / (vm || 1) * 70, top - 26, C.v, 3);
      arrow(ctx, bx, top + 2, bx + a / (am || 1) * 70, top + 2, C.a, 3);
    }
    ctx.textAlign = 'left';
    // กราฟ 3 ชุด
    const gx = 34, gw = W - gx - 14, gh = (H - 120) / 3 - 8, gy0 = 112;
    if (run || hist.length === 0) { hist.push([x, v, a]); if (hist.length > gw) hist.shift(); }
    const maxes = [A, A * w, A * w * w], cols = [C.x, C.v, C.a], labs = ['x', 'v', 'a'];
    for (let k = 0; k < 3; k++) {
      const y0 = gy0 + k * (gh + 8) + gh / 2;
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, y0); ctx.lineTo(gx + gw, y0); ctx.stroke();
      ctx.strokeStyle = cols[k]; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let i = 0; i < hist.length; i++) { const X = gx + gw - (hist.length - 1 - i), Y = y0 - hist[i][k] / (maxes[k] || 1) * gh * 0.45; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }
      ctx.stroke();
      const cur = [x, v, a][k]; ctx.fillStyle = cols[k]; ctx.beginPath(); ctx.arc(gx + gw, y0 - cur / (maxes[k] || 1) * gh * 0.45, 4.5, 0, TAU); ctx.fill();
      font(ctx, 14, 700); ctx.fillText(labs[k], 10, y0 + 5);
    }
    rd.innerHTML = '<span style="color:' + C.x + '">x = <b>' + x.toFixed(2) + '</b> cm</span><span style="color:' + C.v + '">v = <b>' + v.toFixed(1) + '</b> cm/s</span><span style="color:' + C.a + '">a = <b>' + a.toFixed(1) + '</b> cm/s²</span><span>v<sub>max</sub> = Aω = <b>' + (A * w).toFixed(1) + '</b> cm/s</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 3) มวลติดปลายสปริง ---------- */
function spring(box) {
  const cv = canvas(box, 230), ctl = controls(box), rd = readout(box), tb = el('div', 'simtb'); box.appendChild(tb);
  let m = 0.5, k = 20, A = 10, x = A / 100, v = 0, run = false, sw = null, swT = 0, rows = [], showT = false;
  const reset = () => { x = A / 100; v = 0; run = false; bp.textContent = 'ปล่อยมวล'; };
  slider(ctl, 'มวล m', 0.1, 2, 0.1, m, 'kg', val => { m = val; reset(); });
  slider(ctl, 'ค่านิจสปริง k', 5, 100, 1, k, 'N/m', val => { k = val; reset(); });
  slider(ctl, 'ดึงออก A', 4, 20, 1, A, 'cm', val => { A = val; reset(); });
  const bp = btn(ctl, 'ปล่อยมวล', () => { run = !run; bp.textContent = run ? 'หยุด' : 'ปล่อยมวล'; });
  btn(ctl, 'ดึงกลับที่เดิม', reset);
  const bw = btn(ctl, 'นาฬิกาจับเวลา', () => {
    if (sw == null) { sw = 0; bw.textContent = 'หยุดจับเวลา'; } else { swT = sw; sw = null; bw.textContent = 'นาฬิกาจับเวลา'; }
  });
  const bauto = btn(ctl, 'วัด 10 รอบอัตโนมัติ', () => { auto = { n: 0, t: 0, prev: x, on: true }; if (!run) { x = A / 100; v = 0; run = true; bp.textContent = 'หยุด'; } bauto.disabled = true; }, 'pri');
  btn(ctl, showT ? 'ซ่อนค่าตามทฤษฎี' : 'แสดงค่าตามทฤษฎี', function () { showT = !showT; this.textContent = showT ? 'ซ่อนค่าตามทฤษฎี' : 'แสดงค่าตามทฤษฎี'; drawTb(); });
  let auto = null;
  function drawTb() {
    tb.innerHTML = rows.length ? '<table class="tb sm"><tr><th>ครั้ง</th><th>m (kg)</th><th>k (N/m)</th><th>A (cm)</th><th>เวลา 10 รอบ (s)</th><th>T (s)</th>' + (showT ? '<th>2π√(m/k)</th>' : '') + '</tr>' +
      rows.map((r, i) => '<tr><td>' + (i + 1) + '</td><td>' + r.m + '</td><td>' + r.k + '</td><td>' + r.A + '</td><td>' + r.t10.toFixed(2) + '</td><td><b>' + (r.t10 / 10).toFixed(3) + '</b></td>' + (showT ? '<td>' + (TAU * Math.sqrt(r.m / r.k)).toFixed(3) + '</td>' : '') + '</tr>').join('') + '</table>'
      : '<p class="hint">กด “วัด 10 รอบอัตโนมัติ” เพื่อบันทึกผล ลองเปลี่ยน m เป็น 4 เท่า หรือเปลี่ยน A แล้วเทียบคาบ</p>';
  }
  drawTb();
  const stop = loop(dt => {
    const sub = 20, h = dt / sub;
    if (run) for (let i = 0; i < sub; i++) {
      const prev = x; v += -(k / m) * x * h; x += v * h;
      if (auto && auto.on) { auto.t += h; if (prev < 0 && x >= 0) { auto.n++; if (auto.n === 1) auto.t = 0; if (auto.n === 11) { rows.push({ m, k, A, t10: auto.t }); auto = null; bauto.disabled = false; drawTb(); } } }
    }
    if (sw != null) sw += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const wall = 24, floorY = H - 50, eq = W * 0.55, sc = Math.min(8, (W - eq - 60) / 22);
    ctx.fillStyle = '#CBD5E1'; ctx.fillRect(10, 30, wall - 10, floorY - 30);
    ctx.strokeStyle = C.mute; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, floorY); ctx.lineTo(W - 10, floorY); ctx.stroke();
    const size = 30 + m * 14, bx = eq + x * 100 * sc;
    springPath(ctx, wall, floorY - size / 2, bx - size / 2, floorY - size / 2, 12, 10 + k / 10, C.teal);
    ctx.fillStyle = C.teal2; ctx.fillRect(bx - size / 2, floorY - size, size, size);
    font(ctx, 13, 700); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(m + ' kg', bx, floorY - size / 2 + 5);
    ctx.setLineDash([3, 3]); ctx.strokeStyle = C.mute; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(eq, floorY - size - 30); ctx.lineTo(eq, floorY + 8); ctx.stroke(); ctx.setLineDash([]);
    font(ctx, 11); ctx.fillStyle = C.mute; ctx.fillText('x = 0', eq, floorY + 22);
    const F = -k * x; if (Math.abs(F) > 0.01) arrow(ctx, bx, floorY - size - 12, bx + F / (k * 0.2) * 60, floorY - size - 12, C.a, 3);
    font(ctx, 12); ctx.fillStyle = C.a; if (Math.abs(F) > 0.05) ctx.fillText('F = −kx', bx + F / (k * 0.2) * 60 / 2, floorY - size - 20);
    ctx.textAlign = 'left';
    rd.innerHTML = '<span style="color:' + C.x + '">x = <b>' + (x * 100).toFixed(1) + '</b> cm</span><span style="color:' + C.a + '">F = <b>' + F.toFixed(2) + '</b> N</span><span>นาฬิกา: <b>' + (sw != null ? sw : swT).toFixed(2) + '</b> s</span>' + (auto ? '<span class="pulse">กำลังนับรอบ ' + Math.max(0, auto.n - 1) + '/10</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 4) ลูกตุ้มอย่างง่าย หาค่า g ---------- */
function pendulum(box) {
  const wrap = el('div', 'simsplit'); box.appendChild(wrap);
  const left = el('div'), right = el('div'); wrap.appendChild(left); wrap.appendChild(right);
  const cv = canvas(left, 320), gcv = canvas(right, 320);
  const ctl = controls(box), rd = readout(box), tb = el('div', 'simtb'); box.appendChild(tb);
  const PL = { 'โลก': 9.8, 'ดวงจันทร์': 1.62, 'ดาวอังคาร': 3.71, 'ดาวพฤหัสบดี': 24.8 };
  let L = 1, g = 9.8, th0 = 8, mass = 0.2, th = th0 * Math.PI / 180, om = 0, run = false, fast = 1, auto = null, rows = [];
  const reset = () => { th = th0 * Math.PI / 180; om = 0; run = false; bp.textContent = 'ปล่อยลูกตุ้ม'; auto = null; bauto.disabled = false; };
  slider(ctl, 'ความยาว L', 0.2, 2, 0.05, L, 'm', v => { L = v; reset(); });
  slider(ctl, 'มุมที่ปล่อย θ', 2, 60, 1, th0, '°', v => { th0 = v; reset(); });
  slider(ctl, 'มวลลูกตุ้ม', 0.05, 1, 0.05, mass, 'kg', v => { mass = v; reset(); });
  const sel = el('label', 'sl'); sel.innerHTML = '<span class="sll">สถานที่</span><select>' + Object.keys(PL).map(k => '<option>' + k + '</option>').join('') + '</select><output></output>';
  sel.querySelector('select').addEventListener('change', e => { g = PL[e.target.value]; rows = []; drawTb(); reset(); }); ctl.appendChild(sel);
  const bp = btn(ctl, 'ปล่อยลูกตุ้ม', () => { run = !run; bp.textContent = run ? 'หยุด' : 'ปล่อยลูกตุ้ม'; });
  const bauto = btn(ctl, 'จับเวลา 10 รอบ', () => { reset(); run = true; bp.textContent = 'หยุด'; auto = { n: 0, t: 0 }; bauto.disabled = true; }, 'pri');
  const bfast = btn(ctl, 'เร่งเวลา ×4', () => { fast = fast === 1 ? 4 : 1; bfast.classList.toggle('on', fast !== 1); });
  btn(ctl, 'ล้างตาราง', () => { rows = []; drawTb(); });
  function fit() {
    if (rows.length < 2) return null; let sxy = 0, sxx = 0; rows.forEach(r => { const T = r.t10 / 10; sxy += r.L * T * T; sxx += r.L * r.L; }); const k = sxy / sxx; return { k, g: 4 * Math.PI * Math.PI / k };
  }
  function drawTb() {
    const ft = fit();
    tb.innerHTML = rows.length ? '<table class="tb sm"><tr><th>ครั้ง</th><th>L (m)</th><th>θ</th><th>เวลา 10 รอบ (s)</th><th>T (s)</th><th>T² (s²)</th></tr>' +
      rows.map((r, i) => { const T = r.t10 / 10; return '<tr><td>' + (i + 1) + '</td><td>' + r.L.toFixed(2) + '</td><td>' + r.th + '°</td><td>' + r.t10.toFixed(2) + '</td><td>' + T.toFixed(3) + '</td><td>' + (T * T).toFixed(3) + '</td></tr>'; }).join('') + '</table>' +
      (ft ? '<p class="res">ความชันของกราฟ <b>' + ft.k.toFixed(3) + ' s²/m</b> → <b>g = 4π²/ความชัน = ' + ft.g.toFixed(2) + ' m/s²</b></p>' : '<p class="hint">วัดอย่างน้อย 2 ความยาว กราฟและค่า g จะขึ้นมาเอง</p>')
      : '<p class="hint">ตั้งความยาวแล้วกด “จับเวลา 10 รอบ” ทำซ้ำ 4–5 ความยาว (มุมไม่เกิน 10°) แล้วดูกราฟ T² กับ L ทางขวา</p>';
  }
  drawTb();
  const stop = loop(dt => {
    const sub = 40, h = dt * fast / sub;
    if (run) for (let i = 0; i < sub; i++) {
      const prev = th;
      // RK4 ของ θ'' = −(g/L) sin θ
      const f1 = -(g / L) * Math.sin(th), k1t = om, k1o = f1;
      const k2t = om + k1o * h / 2, k2o = -(g / L) * Math.sin(th + k1t * h / 2);
      const k3t = om + k2o * h / 2, k3o = -(g / L) * Math.sin(th + k2t * h / 2);
      const k4t = om + k3o * h, k4o = -(g / L) * Math.sin(th + k3t * h);
      th += h / 6 * (k1t + 2 * k2t + 2 * k3t + k4t); om += h / 6 * (k1o + 2 * k2o + 2 * k3o + k4o);
      if (auto) { auto.t += h; if (prev < 0 && th >= 0) { auto.n++; if (auto.n === 1) auto.t = 0; if (auto.n === 11) { rows.push({ L, th: th0, t10: auto.t }); auto = null; bauto.disabled = false; drawTb(); } } }
    }
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const px = W / 2, py = 24, sc = (H - 70) / 2, len = L * sc;
    ctx.strokeStyle = C.mute; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px - 60, py); ctx.lineTo(px + 60, py); ctx.stroke();
    ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + len + 24); ctx.stroke(); ctx.setLineDash([]);
    const bx = px + len * Math.sin(th), by = py + len * Math.cos(th), rb = 8 + mass * 12;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke();
    ctx.fillStyle = C.teal2; ctx.beginPath(); ctx.arc(bx, by, rb, 0, TAU); ctx.fill();
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('g = ' + g + ' m/s²', 8, H - 10);
    // กราฟ T² กับ L
    const gc = gcv.ctx, GW = gcv.W, GH = gcv.H; gc.clearRect(0, 0, GW, GH);
    const ox = 46, oy = GH - 36, gw = GW - ox - 14, gh = oy - 18;
    const Tmax = 4 * Math.PI * Math.PI * 2 / g * 1.1;
    gc.strokeStyle = C.ink; gc.lineWidth = 1.5; gc.beginPath(); gc.moveTo(ox, 14); gc.lineTo(ox, oy); gc.lineTo(ox + gw, oy); gc.stroke();
    font(gc, 12); gc.fillStyle = C.ink; gc.fillText('T² (s²)', 4, 12); gc.fillText('L (m)', ox + gw - 34, oy + 28);
    gc.fillStyle = C.mute; for (let i = 0; i <= 4; i++) { const xL = i * 0.5; gc.fillText(xL.toString(), ox + xL / 2 * gw - 6, oy + 14); }
    [0.5, 1].forEach(fr => { gc.fillText((Tmax * fr).toFixed(1), 6, oy - gh * fr + 4); });
    const ft = fit();
    if (ft) { gc.strokeStyle = C.violet; gc.lineWidth = 2; gc.beginPath(); gc.moveTo(ox, oy); gc.lineTo(ox + gw, oy - ft.k * 2 / Tmax * gh); gc.stroke(); }
    gc.fillStyle = C.x; rows.forEach(r => { const T = r.t10 / 10; gc.beginPath(); gc.arc(ox + r.L / 2 * gw, oy - T * T / Tmax * gh, 5, 0, TAU); gc.fill(); });
    const Tsmall = TAU * Math.sqrt(L / g);
    rd.innerHTML = '<span>θ = <b>' + (th * 180 / Math.PI).toFixed(1) + '°</b></span><span>สูตรมุมเล็ก 2π√(L/g) = <b>' + Tsmall.toFixed(3) + '</b> s</span>' + (auto ? '<span class="pulse">กำลังนับรอบ ' + Math.max(0, auto.n - 1) + '/10 · ' + auto.t.toFixed(2) + ' s</span>' : '') + (th0 > 15 ? '<span style="color:' + C.a + '">มุมใหญ่: คาบจริงยาวกว่าสูตร</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); gcv.ro.disconnect(); };
}

/* ---------- 5) การสั่นพ้อง ---------- */
function resonance(box) {
  const wrap = el('div', 'simsplit'); box.appendChild(wrap);
  const left = el('div'), right = el('div'); wrap.appendChild(left); wrap.appendChild(right);
  const cv = canvas(left, 320), gcv = canvas(right, 320), ctl = controls(box), rd = readout(box);
  let f0 = 1, f = 0.4, gam = 0.6, t = 0, x = 0, v = 0, amp = 0, ampT = 0; const D = 0.02; const trace = [];
  const reset = () => { x = 0; v = 0; amp = 0; ampT = 0; trace.length = 0; };
  slider(ctl, 'ความถี่ของการเขย่า f', 0.1, 2.5, 0.02, f, 'Hz', val => { f = val; amp = 0; ampT = 0; });
  slider(ctl, 'ความถี่ธรรมชาติ f₀', 0.5, 1.5, 0.05, f0, 'Hz', val => { f0 = val; reset(); });
  slider(ctl, 'แรงหน่วง', 0.2, 2, 0.1, gam, '', val => { gam = val; reset(); });
  btn(ctl, 'ให้นิ่งแล้วเริ่มใหม่', reset);
  const theo = ff => { const w0 = TAU * f0, w = TAU * ff; return w0 * w0 / Math.sqrt((w0 * w0 - w * w) ** 2 + (gam * w) ** 2); };
  const stop = loop(dt => {
    const sub = 40, h = dt / sub, w0 = TAU * f0, w = TAU * f;
    for (let i = 0; i < sub; i++) { t += h; const ys = D * Math.sin(w * t); const acc = -w0 * w0 * (x - ys) - gam * v; v += acc * h; x += v * h; }
    amp = Math.max(amp * Math.exp(-dt / 6), Math.abs(x)); ampT += dt;
    trace.push(x); if (trace.length > 400) trace.shift();
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const cx = W * 0.3, scale = 900, ys = D * Math.sin(w * t);
    const sy = 30 + ys * scale, eqY = 190;
    ctx.fillStyle = C.ink; ctx.fillRect(cx - 50, sy - 8, 100, 10);
    arrow(ctx, cx + 64, sy - 3, cx + 64, sy - 3 + Math.cos(w * t) * 22, C.violet, 2.5);
    font(ctx, 11); ctx.fillStyle = C.violet; ctx.fillText('มือเขย่า', cx + 72, sy + 2);
    const my = Math.max(70, Math.min(H - 40, eqY + x * scale));
    springPath(ctx, cx, sy + 2, cx, my - 20, 10, 12, C.teal);
    ctx.fillStyle = C.teal2; ctx.fillRect(cx - 22, my - 20, 44, 40);
    ctx.setLineDash([3, 3]); ctx.strokeStyle = C.mute; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 60, eqY); ctx.lineTo(cx + 60, eqY); ctx.stroke(); ctx.setLineDash([]);
    // trace การกระจัด
    const tx = W * 0.58, tw = W - tx - 8; ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(tx, eqY); ctx.lineTo(tx + tw, eqY); ctx.stroke();
    ctx.strokeStyle = C.x; ctx.lineWidth = 1.8; ctx.beginPath();
    trace.forEach((val, i) => { const X = tx + tw * i / 400, Y = Math.max(40, Math.min(H - 10, eqY + val * scale * 0.5)); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    font(ctx, 12); ctx.fillStyle = C.x; ctx.fillText('การกระจัดของมวล', tx, 30);
    // กราฟ A(f)
    const gc = gcv.ctx, GW = gcv.W, GH = gcv.H; gc.clearRect(0, 0, GW, GH);
    const ox = 40, oy = GH - 34, gw = GW - ox - 12, gh = oy - 20, fmax = 2.5;
    const peak = theo(f0); const top = Math.max(peak, 4) * 1.1;
    gc.strokeStyle = C.ink; gc.lineWidth = 1.5; gc.beginPath(); gc.moveTo(ox, 14); gc.lineTo(ox, oy); gc.lineTo(ox + gw, oy); gc.stroke();
    font(gc, 12); gc.fillStyle = C.ink; gc.fillText('แอมพลิจูด', 4, 12); gc.fillText('f (Hz)', ox + gw - 36, oy + 26);
    gc.fillStyle = C.mute; [0.5, 1, 1.5, 2, 2.5].forEach(q => gc.fillText(q, ox + q / fmax * gw - 6, oy + 14));
    gc.setLineDash([4, 4]); gc.strokeStyle = C.mute; gc.beginPath(); gc.moveTo(ox + f0 / fmax * gw, 16); gc.lineTo(ox + f0 / fmax * gw, oy); gc.stroke(); gc.setLineDash([]);
    gc.fillStyle = C.mute; gc.fillText('f₀', ox + f0 / fmax * gw + 4, 26);
    gc.strokeStyle = C.violet; gc.lineWidth = 2.2; gc.beginPath();
    for (let i = 0; i <= 200; i++) { const ff = 0.05 + (fmax - 0.05) * i / 200, X = ox + ff / fmax * gw, Y = oy - theo(ff) / top * gh; i ? gc.lineTo(X, Y) : gc.moveTo(X, Y); } gc.stroke();
    const cy2 = oy - theo(f) / top * gh; gc.fillStyle = C.a; gc.beginPath(); gc.arc(ox + f / fmax * gw, cy2, 6, 0, TAU); gc.fill();
    const near = Math.abs(f - f0) < 0.05;
    rd.innerHTML = '<span>f = <b>' + f.toFixed(2) + '</b> Hz</span><span>f₀ = <b>' + f0.toFixed(2) + '</b> Hz</span><span style="color:' + C.x + '">แอมพลิจูดที่วัดได้ ≈ <b>' + (amp * 100).toFixed(1) + '</b> cm</span>' + (near ? '<span class="pulse">สั่นพ้อง! f ≈ f₀</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); gcv.ro.disconnect(); };
}


/* =================== บทที่ 9 คลื่น =================== */
function modeBar(box, modes, cur, on) {
  const bar = el('div', 'ctl modebar'); box.insertBefore(bar, box.querySelector('.simcv, .simsplit'));
  const bs = modes.map(([k, l]) => { const b = btn(bar, l, () => { bs.forEach(x => x.classList.toggle('on', x === b)); on(k); }); if (k === cur) b.classList.add('on'); return b; });
  return bar;
}

/* ---------- 6) คลื่นตามขวางและตามยาว ---------- */
function waveTypes(box) {
  const cv = canvas(box, 280), ctl = controls(box), rd = readout(box);
  let mode = 'T', v = 30, f = 0.6, A = 1, t = 0, run = true, ruler = true;
  modeBar(box, [['T', 'คลื่นตามขวาง'], ['L', 'คลื่นตามยาว']], 'T', k => { mode = k; });
  slider(ctl, 'อัตราเร็ว v', 10, 60, 1, v, 'cm/s', x => { v = x; });
  slider(ctl, 'ความถี่ f', 0.2, 2, 0.05, f, 'Hz', x => { f = x; });
  slider(ctl, 'แอมพลิจูด', 0.3, 1.5, 0.1, A, '', x => { A = x; });
  const bp = btn(ctl, 'หยุด', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่น'; });
  const br = btn(ctl, 'ไม้บรรทัด λ', () => { ruler = !ruler; br.classList.toggle('on', ruler); }, 'on');
  const stop = loop(dt => {
    if (run) t += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const L = 100, sx = (W - 40) / L, x0 = 20, lam = v / f, k = TAU / lam, w = TAU * f, mid = H / 2;
    // แหล่งกำเนิด
    ctx.fillStyle = C.mute; ctx.fillRect(4, mid - 40, 10, 80);
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('แหล่งกำเนิด', 4, mid + 56);
    const front = v * t; // คลื่นเริ่มจากซ้าย
    if (mode === 'T') {
      ctx.strokeStyle = 'rgba(37,99,235,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let X = 0; X <= L; X += 0.5) { const y = X < front ? A * Math.sin(w * t - k * X) : 0; const px = x0 + X * sx, py = mid - y * 50; X ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
      for (let i = 0; i <= 40; i++) { const X = i * L / 40, y = X < front ? A * Math.sin(w * t - k * X) : 0; ctx.fillStyle = i === 12 ? C.a : C.x; ctx.beginPath(); ctx.arc(x0 + X * sx, mid - y * 50, i === 12 ? 7 : 5, 0, TAU); ctx.fill(); }
      font(ctx, 12); ctx.fillStyle = C.a; ctx.fillText('อนุภาคสีแดงสั่นขึ้นลง', x0 + 12 * L / 40 * sx - 30, H - 14);
    } else {
      for (let row = 0; row < 7; row++) for (let i = 0; i <= 60; i++) {
        const X = i * L / 60, d = X < front ? A * 2.2 * Math.sin(w * t - k * X) : 0; const px = x0 + (X + d) * sx, py = mid - 60 + row * 20;
        ctx.fillStyle = (i === 18 && row === 3) ? C.a : C.x; ctx.beginPath(); ctx.arc(px, py, (i === 18 && row === 3) ? 6 : 3.2, 0, TAU); ctx.fill();
      }
      font(ctx, 12); ctx.fillStyle = C.a; ctx.fillText('อนุภาคสีแดงสั่นไปมาซ้ายขวา', x0 + 18 * L / 60 * sx - 40, H - 14);
      ctx.fillStyle = C.mute; ctx.fillText('ส่วนอัด: อนุภาคชิดกัน · ส่วนขยาย: อนุภาคห่างกัน', W - 300, 18);
    }
    if (ruler && front > lam * 1.3) {
      // หาสันคลื่นแรกที่ X > 5
      let X1 = ((w * t - Math.PI / 2) / k) % lam; while (X1 < 8) X1 += lam;
      if (X1 + lam < Math.min(front, L)) {
        const ya = mode === 'T' ? mid - A * 50 - 18 : mid - 84;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0 + X1 * sx, ya); ctx.lineTo(x0 + (X1 + lam) * sx, ya); ctx.moveTo(x0 + X1 * sx, ya - 6); ctx.lineTo(x0 + X1 * sx, ya + 6); ctx.moveTo(x0 + (X1 + lam) * sx, ya - 6); ctx.lineTo(x0 + (X1 + lam) * sx, ya + 6); ctx.stroke();
        font(ctx, 13, 700); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText('λ = ' + lam.toFixed(1) + ' cm', x0 + (X1 + lam / 2) * sx, ya - 8); ctx.textAlign = 'left';
      }
    }
    if (front < L) { ctx.strokeStyle = C.violet; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(x0 + front * sx, 24); ctx.lineTo(x0 + front * sx, H - 30); ctx.stroke(); ctx.setLineDash([]); }
    rd.innerHTML = '<span>λ = v/f = <b>' + lam.toFixed(1) + '</b> cm</span><span>T = <b>' + (1 / f).toFixed(2) + '</b> s</span><span>ความกว้างภาพ 100 cm</span><span>' + (mode === 'T' ? 'อนุภาคสั่น<b>ตั้งฉาก</b>กับทิศของคลื่น' : 'อนุภาคสั่น<b>ขนาน</b>กับทิศของคลื่น') + '</span>';
  });
  btn(ctl, 'เริ่มใหม่', () => { t = 0; });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 7) คลื่นในเส้นเชือก (ตัวกลางสองชนิด / ปลายตรึง-อิสระ) ---------- */
function string(box, opt) {
  opt = opt || {}; const isEnd = opt.mode === 'end';
  const cv = canvas(box, 240), ctl = controls(box), rd = readout(box);
  const NX = 360; let u = new Float32Array(NX), uo = new Float32Array(NX), un = new Float32Array(NX), c = new Float32Array(NX);
  let F = 2, kind = isEnd ? 'fixed' : 'l2h', up = 1, t = 0, drive = -1, acc = 0, slow = 1;
  const mu1 = 0.01;
  function speeds() { const v1 = Math.sqrt(F / mu1); let v2 = v1; if (kind === 'l2h') v2 = v1 / 2; else if (kind === 'h2l') v2 = v1 * 2; return [v1, v2]; }
  function setup() { const [v1, v2] = speeds(); const base = 110 / Math.sqrt(2 / mu1); for (let i = 0; i < NX; i++) c[i] = (isEnd || i < NX / 2 ? v1 : v2) * base; }
  function reset() { u.fill(0); uo.fill(0); un.fill(0); drive = -1; setup(); }
  if (isEnd) modeBar(box, [['fixed', 'ปลายตรึง'], ['free', 'ปลายอิสระ']], kind, k => { kind = k; reset(); });
  else modeBar(box, [['l2h', 'เชือกเบา → เชือกหนัก'], ['h2l', 'เชือกหนัก → เชือกเบา']], kind, k => { kind = k; reset(); });
  slider(ctl, 'แรงตึงเชือก F', 1, 4, 0.5, F, 'N', x => { F = x; setup(); });
  btn(ctl, 'ส่งพัลส์', () => { drive = 0; }, 'pri');
  const bu = btn(ctl, 'พัลส์ขึ้น', () => { up = -up; bu.textContent = up > 0 ? 'พัลส์ขึ้น' : 'พัลส์ลง'; });
  const bs = btn(ctl, 'ภาพช้า', () => { slow = slow === 1 ? 0.3 : 1; bs.classList.toggle('on', slow !== 1); });
  btn(ctl, 'ล้างเชือก', reset);
  reset();
  const stop = loop(dt => {
    let cmax = 0; for (let i = 0; i < NX; i++) cmax = Math.max(cmax, c[i]);
    const h = 1 / cmax; acc += dt * slow;
    while (acc > h) {
      acc -= h; t += h;
      for (let i = 1; i < NX - 1; i++) { const r = c[i] * h; un[i] = 2 * u[i] - uo[i] + r * r * (u[i + 1] - 2 * u[i] + u[i - 1]); }
      // ปลายซ้าย: แหล่งกำเนิดพัลส์แล้วดูดกลืน
      const rL = c[0] * h;
      if (drive >= 0) { drive += h; const w = 0.06, t0 = 0.15; un[0] = up * 40 * Math.exp(-(((drive - t0) / w) ** 2)); if (drive > 2 * t0) drive = -1; }
      else un[0] = u[1] + (rL - 1) / (rL + 1) * (un[1] - u[0]);
      // ปลายขวา
      const rR = c[NX - 1] * h;
      if (isEnd) un[NX - 1] = kind === 'fixed' ? 0 : un[NX - 2];
      else un[NX - 1] = u[NX - 2] + (rR - 1) / (rR + 1) * (un[NX - 2] - u[NX - 1]);
      const tmp = uo; uo = u; u = un; un = tmp;
    }
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 20, sx = (W - 40) / (NX - 1), mid = H / 2 + 10;
    if (!isEnd) { ctx.fillStyle = 'rgba(37,99,235,.06)'; ctx.fillRect(x0, 20, (NX / 2) * sx, H - 40); ctx.fillStyle = 'rgba(124,58,237,.08)'; ctx.fillRect(x0 + (NX / 2) * sx, 20, (NX / 2) * sx, H - 40);
      font(ctx, 13, 600); ctx.fillStyle = C.x; ctx.fillText(kind === 'l2h' ? 'เชือกเบา (เร็ว)' : 'เชือกหนัก (ช้า)', x0 + 8, 38); ctx.fillStyle = C.violet; ctx.fillText(kind === 'l2h' ? 'เชือกหนัก (ช้า)' : 'เชือกเบา (เร็ว)', x0 + (NX / 2) * sx + 8, 38); }
    for (let seg = 0; seg < (isEnd ? 1 : 2); seg++) {
      const a0 = isEnd ? 0 : seg * NX / 2, a1 = isEnd ? NX - 1 : (seg + 1) * NX / 2 - (seg ? 1 : 0);
      const heavy = !isEnd && ((kind === 'l2h' && seg === 1) || (kind === 'h2l' && seg === 0));
      ctx.strokeStyle = heavy ? C.violet : C.x; ctx.lineWidth = heavy ? 5 : 2.5; ctx.beginPath();
      for (let i = a0; i <= a1; i++) { const px = x0 + i * sx, py = mid - u[i]; i === a0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke();
    }
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x0, mid - u[0], 6, 0, TAU); ctx.fill();
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('มือ', x0 - 8, mid + 26);
    if (isEnd) {
      const ex = x0 + (NX - 1) * sx;
      if (kind === 'fixed') { ctx.fillStyle = C.ink; ctx.fillRect(ex, mid - 60, 10, 120); }
      else { ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex + 6, mid - 70); ctx.lineTo(ex + 6, mid + 70); ctx.stroke(); ctx.fillStyle = C.teal2; ctx.fillRect(ex - 2, mid - u[NX - 1] - 7, 14, 14); }
      font(ctx, 12); ctx.fillStyle = C.ink; ctx.fillText(kind === 'fixed' ? 'ปลายตรึง' : 'ห่วงเลื่อนบนเสาลื่น', ex - 110, H - 12);
    }
    const [v1, v2] = speeds();
    rd.innerHTML = isEnd ? '<span>v = √(F/μ) = <b>' + v1.toFixed(1) + '</b> m/s</span><span>' + (kind === 'fixed' ? 'ปลายตรึง: พัลส์สะท้อน<b>กลับหัว</b>' : 'ปลายอิสระ: พัลส์สะท้อน<b>ไม่กลับหัว</b>') + '</span>'
      : '<span style="color:' + C.x + '">ช่วงแรก v = <b>' + v1.toFixed(1) + '</b> m/s</span><span style="color:' + C.violet + '">ช่วงหลัง v = <b>' + v2.toFixed(1) + '</b> m/s</span><span>μ ของเชือกหนัก = 4 เท่าของเชือกเบา</span><span>' + (kind === 'l2h' ? 'สะท้อนที่รอยต่อแบบ<b>กลับหัว</b> (คล้ายปลายตรึง)' : 'สะท้อนที่รอยต่อแบบ<b>ไม่กลับหัว</b> (คล้ายปลายอิสระ)') + '</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 8) การซ้อนทับของพัลส์ ---------- */
function superpos(box) {
  const cv = canvas(box, 260), ctl = controls(box), rd = readout(box);
  let a = 3, b = 3, opp = false, t = 0, run = false, slow = 1;
  const v = 20, w = 6, L = 100, x1 = 15, x2 = 85;
  modeBar(box, [['same', 'พัลส์อยู่ด้านเดียวกัน'], ['opp', 'พัลส์อยู่คนละด้าน']], 'same', k => { opp = k === 'opp'; t = 0; run = false; bp.textContent = 'ปล่อยพัลส์'; });
  slider(ctl, 'ความสูงพัลส์ A', 1, 5, 0.5, a, 'cm', x => { a = x; });
  slider(ctl, 'ความสูงพัลส์ B', 1, 5, 0.5, b, 'cm', x => { b = x; });
  const bp = btn(ctl, 'ปล่อยพัลส์', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่นต่อ'; }, 'pri');
  btn(ctl, '◀', () => { t = Math.max(0, t - 0.05); }); btn(ctl, '▶', () => { t += 0.05; });
  const bs = btn(ctl, 'ภาพช้า', () => { slow = slow === 1 ? 0.3 : 1; bs.classList.toggle('on', slow !== 1); });
  btn(ctl, 'เริ่มใหม่', () => { t = 0; run = false; bp.textContent = 'ปล่อยพัลส์'; });
  const stop = loop(dt => {
    if (run) { t += dt * slow; if (t > 5) t = 0; }
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 20, sx = (W - 40) / L, mid = H / 2 + 20, sy = 16;
    const p1 = X => a * Math.exp(-(((X - x1 - v * t) / w) ** 2)), p2 = X => (opp ? -b : b) * Math.exp(-(((X - x2 + v * t) / w) ** 2));
    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x0 + L * sx, mid); ctx.stroke();
    const line = (fn, col, lw, dash) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash || []); ctx.beginPath(); for (let X = 0; X <= L; X += 0.25) { const px = x0 + X * sx, py = mid - fn(X) * sy; X ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.setLineDash([]); };
    line(p1, C.x, 2, [6, 5]); line(p2, C.violet, 2, [6, 5]); line(X => p1(X) + p2(X), C.ink, 3.5);
    ctx.strokeStyle = C.mute; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(x0 + 50 * sx, 24); ctx.lineTo(x0 + 50 * sx, H - 16); ctx.stroke(); ctx.setLineDash([]);
    font(ctx, 12); ctx.fillStyle = C.x; ctx.fillText('พัลส์ A →', x0, 20); ctx.fillStyle = C.violet; ctx.textAlign = 'right'; ctx.fillText('← พัลส์ B', x0 + L * sx, 20); ctx.textAlign = 'left';
    ctx.fillStyle = C.ink; ctx.fillText('เส้นทึบ = ผลรวม', x0 + 50 * sx + 6, H - 18);
    const y1 = p1(50), y2 = p2(50);
    rd.innerHTML = '<span>ที่จุดกึ่งกลาง:</span><span style="color:' + C.x + '">y₁ = <b>' + y1.toFixed(2) + '</b></span><span style="color:' + C.violet + '">y₂ = <b>' + y2.toFixed(2) + '</b></span><span>y = y₁ + y₂ = <b>' + (y1 + y2).toFixed(2) + '</b> cm</span>' + (Math.abs(t - 1.75) < 0.08 ? '<span class="pulse">' + (opp ? 'หักล้าง' : 'เสริม') + 'กันมากที่สุด</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 9) ถาดคลื่น ---------- */
function ripple(box, opt) {
  opt = opt || {}; const modes = opt.modes || ['interf'];
  const LAB = { interf: 'แทรกสอด 2 แหล่งกำเนิด', diff: 'เลี้ยวเบนผ่านช่องแคบ', refract: 'หักเห', reflect: 'สะท้อน' };
  const cv = canvas(box, 380), ctl = controls(box), rd = readout(box);
  const GW = 220, GH = 150, cell = 0.2; // 1 ช่อง = 0.2 cm, ถาดกว้าง 44 cm
  const off = document.createElement('canvas'); off.width = GW; off.height = GH; const octx = off.getContext('2d'); const img = octx.createImageData(GW, GH);
  let Zr = new Float32Array(GW * GH), Zi = new Float32Array(GW * GH), mask = new Uint8Array(GW * GH);
  let mode = modes[0], lam = 2, d = 6, gap = 2, th1 = 35, ratio = 0.7, t = 0, run = true, showAmp = false, P = { x: 150, y: 100 };
  const S = { lam, d, gap, th1, ratio };
  const box2 = el('div', 'ctl'); ctl.appendChild(box2);
  function build() {
    Zr.fill(0); Zi.fill(0); mask.fill(0);
    const k = TAU / (lam / cell);
    if (mode === 'interf') {
      const dc = d / cell, sxs = [GW / 2 - dc / 2, GW / 2 + dc / 2], sy = 8;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let re = 0, im = 0; for (const s of sxs) { const r = Math.hypot(x - s, y - sy) + 0.5, A = 3 / Math.sqrt(r); re += A * Math.cos(k * r); im += A * Math.sin(k * r); } const i = y * GW + x; Zr[i] = re; Zi[i] = im; }
    } else if (mode === 'diff') {
      const yb = 40, g = gap / cell, M = Math.max(3, Math.round(g / 1.5));
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        if (y < yb) { Zr[i] = Math.cos(k * y); Zi[i] = Math.sin(k * y); }
        else if (y < yb + 3) { if (Math.abs(x - GW / 2) > g / 2) { mask[i] = 1; continue; } Zr[i] = Math.cos(k * y); Zi[i] = Math.sin(k * y); }
        else { let re = 0, im = 0; for (let j = 0; j < M; j++) { const sx = GW / 2 - g / 2 + g * (j + 0.5) / M, r = Math.hypot(x - sx, y - yb - 2) + 0.5, A = 2.2 / Math.sqrt(r) * Math.min(1, 6 / M) ; re += A * Math.cos(k * (yb + 2 + r)); im += A * Math.sin(k * (yb + 2 + r)); } Zr[i] = re; Zi[i] = im; }
      }
    } else if (mode === 'refract') {
      const yb = GH * 0.48, a1 = th1 * Math.PI / 180, s2 = Math.sin(a1) * ratio, tir = s2 >= 1, k2 = k / ratio;
      const a2 = tir ? 0 : Math.asin(s2);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x; let ph, A = 1, re = 0, im = 0;
        if (y < yb) {
          ph = k * (x * Math.sin(a1) + y * Math.cos(a1)); re = Math.cos(ph); im = Math.sin(ph);
          const R = tir ? 1 : 0, ph2 = k * (x * Math.sin(a1) + (2 * yb - y) * Math.cos(a1)); re += R * Math.cos(ph2); im += R * Math.sin(ph2);
        } else if (!tir) { ph = k * (x * Math.sin(a1) + yb * Math.cos(a1)) + k2 * (y - yb) * Math.cos(a2); A = 0.9; re = A * Math.cos(ph); im = A * Math.sin(ph); }
        Zr[i] = re; Zi[i] = im;
      }
    } else if (mode === 'reflect') {
      const yb = GH - 18, a1 = th1 * Math.PI / 180;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x; if (y >= yb) { mask[i] = 1; continue; }
        const p1 = k * (x * Math.sin(a1) + y * Math.cos(a1)), p2 = k * (x * Math.sin(a1) + (2 * yb - y) * Math.cos(a1));
        Zr[i] = Math.cos(p1) + Math.cos(p2); Zi[i] = Math.sin(p1) + Math.sin(p2);
      }
    }
  }
  function controlsFor() {
    box2.innerHTML = '';
    slider(box2, 'ความยาวคลื่น λ', 1, 4, 0.1, lam, 'cm', x => { lam = x; build(); });
    if (mode === 'interf') slider(box2, 'ระยะห่างแหล่งกำเนิด d', 2, 14, 0.5, d, 'cm', x => { d = x; build(); });
    if (mode === 'diff') slider(box2, 'ความกว้างช่อง', 0.5, 14, 0.25, gap, 'cm', x => { gap = x; build(); });
    if (mode === 'refract' || mode === 'reflect') slider(box2, 'มุมตกกระทบ θ₁', 0, 70, 1, th1, '°', x => { th1 = x; build(); });
    if (mode === 'refract') slider(box2, 'อัตราเร็วเขต 2 ÷ เขต 1', 0.4, 1.6, 0.05, ratio, '', x => { ratio = x; build(); });
  }
  if (modes.length > 1) modeBar(box, modes.map(m => [m, LAB[m]]), mode, k => { mode = k; controlsFor(); build(); });
  const bp = btn(ctl, 'หยุด', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่น'; });
  const ba = btn(ctl, 'ดูแอมพลิจูด', () => { showAmp = !showAmp; ba.classList.toggle('on', showAmp); });
  controlsFor(); build();
  cv.c.addEventListener('pointerdown', e => { const r = cv.c.getBoundingClientRect(); const s = Math.min(r.width / GW, r.height / GH), ox = (r.width - GW * s) / 2, oy = (r.height - GH * s) / 2; P = { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s }; });
  const stop = loop(dt => {
    if (run) t += dt;
    const w = TAU * 1.2, c = Math.cos(w * t), s = Math.sin(w * t), D = img.data;
    for (let i = 0; i < GW * GH; i++) {
      const o = i * 4;
      if (mask[i]) { D[o] = 23; D[o + 1] = 33; D[o + 2] = 58; D[o + 3] = 255; continue; }
      let val = showAmp ? Math.hypot(Zr[i], Zi[i]) / 2 - 0.5 : (Zr[i] * c + Zi[i] * s) / 2;
      val = Math.max(-1, Math.min(1, val));
      const q = (val + 1) / 2; // 0 ท้อง → 1 สัน
      D[o] = 20 + q * 215; D[o + 1] = 60 + q * 185; D[o + 2] = 140 + q * 115; D[o + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const sc = Math.min(W / GW, H / GH), ox = (W - GW * sc) / 2, oy = (H - GH * sc) / 2;
    ctx.imageSmoothingEnabled = true; ctx.drawImage(off, ox, oy, GW * sc, GH * sc);
    const G2 = (x, y) => [ox + x * sc, oy + y * sc];
    let info = '';
    if (mode === 'interf') {
      const dc = d / cell, s1 = [GW / 2 - dc / 2, 8], s2 = [GW / 2 + dc / 2, 8];
      [s1, s2].forEach((p, i) => { const [X, Y] = G2(p[0], p[1]); ctx.fillStyle = '#FFE76A'; ctx.beginPath(); ctx.arc(X, Y, 6, 0, TAU); ctx.fill(); font(ctx, 12, 700); ctx.fillStyle = '#fff'; ctx.fillText('S' + (i + 1), X - 8, Y + 20); });
      const r1 = Math.hypot(P.x - s1[0], P.y - s1[1]) * cell, r2 = Math.hypot(P.x - s2[0], P.y - s2[1]) * cell, dl = Math.abs(r1 - r2) / lam;
      const [PX, PY] = G2(P.x, P.y); ctx.strokeStyle = '#FFE76A'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(...G2(...s1)); ctx.lineTo(PX, PY); ctx.lineTo(...G2(...s2)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.a; ctx.beginPath(); ctx.arc(PX, PY, 7, 0, TAU); ctx.fill(); font(ctx, 13, 700); ctx.fillStyle = '#fff'; ctx.fillText('P', PX + 9, PY - 8);
      const n = Math.round(dl), h = Math.floor(dl) + 0.5; let cls = 'อยู่ระหว่างแนว';
      if (Math.abs(dl - n) < 0.12) cls = 'แนวปฏิบัพที่ ' + n + (n === 0 ? ' (แนวกลาง)' : ''); else if (Math.abs(dl - h) < 0.12) cls = 'แนวบัพที่ ' + (Math.floor(dl) + 1);
      info = '<span>S₁P = <b>' + r1.toFixed(1) + '</b> cm</span><span>S₂P = <b>' + r2.toFixed(1) + '</b> cm</span><span>|S₁P − S₂P| = <b>' + (dl).toFixed(2) + 'λ</b></span><span class="pulse">' + cls + '</span><span>แตะในถาดเพื่อย้ายจุด P</span>';
    } else if (mode === 'diff') {
      info = '<span>ความกว้างช่อง ÷ λ = <b>' + (gap / lam).toFixed(2) + '</b></span><span>' + (gap / lam <= 1.5 ? 'ช่องแคบใกล้เคียง λ: คลื่นแผ่ออก<b>เป็นมุมกว้าง</b>' : 'ช่องกว้างกว่า λ มาก: เลี้ยวเบน<b>น้อย</b>') + '</span>';
    } else if (mode === 'refract') {
      const yb = GH * 0.48, a1 = th1 * Math.PI / 180, s2 = Math.sin(a1) * ratio, tir = s2 >= 1;
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(...G2(0, yb)); ctx.lineTo(...G2(GW, yb)); ctx.moveTo(...G2(GW / 2, yb - 60)); ctx.lineTo(...G2(GW / 2, yb + 60)); ctx.stroke(); ctx.setLineDash([]);
      const L1 = 60; const [bx, by] = G2(GW / 2, yb);
      arrow(ctx, bx - Math.sin(a1) * L1 * sc, by - Math.cos(a1) * L1 * sc, bx, by, C.a, 3);
      if (!tir) { const a2 = Math.asin(s2); arrow(ctx, bx, by, bx + Math.sin(a2) * L1 * sc, by + Math.cos(a2) * L1 * sc, C.a, 3); }
      else arrow(ctx, bx, by, bx + Math.sin(a1) * L1 * sc, by - Math.cos(a1) * L1 * sc, C.a, 3);
      font(ctx, 12, 700); ctx.fillStyle = '#fff'; ctx.fillText('เขต 1', ...G2(4, 12)); ctx.fillText('เขต 2', ...G2(4, yb + 14));
      info = '<span>θ₁ = <b>' + th1 + '°</b></span><span>' + (tir ? '<b class="pulse">สะท้อนกลับหมด</b> (มุมตกกระทบเกินมุมวิกฤต ' + (Math.asin(Math.min(1, ratio > 1 ? 1 / ratio : 1)) * 180 / Math.PI).toFixed(0) + '°)' : 'θ₂ = <b>' + (Math.asin(s2) * 180 / Math.PI).toFixed(1) + '°</b>') + '</span><span>λ₂ = <b>' + (lam * ratio).toFixed(2) + '</b> cm</span><span>' + (ratio < 1 ? 'เขต 2 ช้ากว่า: เบนเข้าหาเส้นแนวฉาก' : ratio > 1 ? 'เขต 2 เร็วกว่า: เบนออกจากเส้นแนวฉาก' : '') + '</span>';
    } else if (mode === 'reflect') {
      const yb = GH - 18, a1 = th1 * Math.PI / 180, [bx, by] = G2(GW / 2, yb), L1 = 70;
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - L1 * sc); ctx.stroke(); ctx.setLineDash([]);
      arrow(ctx, bx - Math.sin(a1) * L1 * sc, by - Math.cos(a1) * L1 * sc, bx, by, C.a, 3); arrow(ctx, bx, by, bx + Math.sin(a1) * L1 * sc, by - Math.cos(a1) * L1 * sc, '#FFE76A', 3);
      font(ctx, 12, 700); ctx.fillStyle = '#fff'; ctx.fillText('แผ่นกั้น', ...G2(4, GH - 5));
      info = '<span>มุมตกกระทบ = มุมสะท้อน = <b>' + th1 + '°</b></span><span>ลวดลายเป็นการซ้อนทับของคลื่นตกกระทบกับคลื่นสะท้อน</span>';
    }
    rd.innerHTML = '<span>λ = <b>' + lam.toFixed(1) + '</b> cm</span>' + info + (showAmp ? '<span>โหมดแอมพลิจูด: สีเข้ม = แทบไม่สั่น (บัพ)</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* =================== บทที่ 10 แสงเชิงคลื่น =================== */
function wl2rgb(l) {
  let r = 0, g = 0, b = 0;
  if (l < 440) { r = -(l - 440) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = -(l - 510) / 20; }
  else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = -(l - 645) / 65; } else r = 1;
  let f = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (780 - l) / 80 : 1;
  return [r * f, g * f, b * f];
}
const cname = l => l < 450 ? 'ม่วง' : l < 495 ? 'น้ำเงิน' : l < 570 ? 'เขียว' : l < 590 ? 'เหลือง' : l < 620 ? 'ส้ม' : 'แดง';
const rgbs = c => 'rgb(' + c.map(v => Math.round(255 * Math.min(1, v))).join(',') + ')';

/* ---------- 10) สเปกตรัม ---------- */
function spectrum(box) {
  const cv = canvas(box, 230), ctl = controls(box), rd = readout(box);
  let l = 550, t = 0;
  slider(ctl, 'ความยาวคลื่น λ', 380, 750, 5, l, 'nm', x => { l = x; });
  const stop = loop(dt => {
    t += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 20, w = W - 40;
    for (let i = 0; i < w; i++) { const L = 380 + 370 * i / w; ctx.fillStyle = rgbs(wl2rgb(L)); ctx.fillRect(x0 + i, 20, 1.5, 34); }
    const px = x0 + (l - 380) / 370 * w; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(px - 3, 16, 6, 42);
    font(ctx, 11); ctx.fillStyle = C.mute; [400, 500, 600, 700].forEach(v => ctx.fillText(v + ' nm', x0 + (v - 380) / 370 * w - 18, 70));
    // คลื่น: ช่วงกว้าง 3000 nm
    const span = 3000, mid = 150, col = rgbs(wl2rgb(l));
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= w; i++) { const X = i / w * span; const y = mid - 38 * Math.sin(TAU * (X / l) - t * 4); i ? ctx.lineTo(x0 + i, y) : ctx.moveTo(x0 + i, y); } ctx.stroke();
    const lp = l / span * w; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, 205); ctx.lineTo(x0 + lp, 205); ctx.moveTo(x0, 199); ctx.lineTo(x0, 211); ctx.moveTo(x0 + lp, 199); ctx.lineTo(x0 + lp, 211); ctx.stroke();
    font(ctx, 12, 600); ctx.fillStyle = C.ink; ctx.fillText('λ = ' + l + ' nm', x0 + lp + 8, 209); ctx.fillStyle = C.mute; ctx.textAlign = 'right'; ctx.fillText('ความกว้างภาพ 3 µm (เส้นผมหนาราว 70 µm)', x0 + w, 209); ctx.textAlign = 'left';
    const f = 3e8 / (l * 1e-9);
    rd.innerHTML = '<span>สี: <b style="color:' + col + '">■</b> <b>' + cname(l) + '</b></span><span>f = c/λ = <b>' + (f / 1e14).toFixed(2) + ' × 10¹⁴</b> Hz</span><span>คลื่นยาวขึ้น → ความถี่ลดลง</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 11) สลิตคู่ สลิตเดี่ยว เกรตติง ---------- */
function optics(box, opt) {
  const mode = (opt && opt.mode) || 'double';
  const cv = canvas(box, 400), ctl = controls(box), rd = readout(box);
  let l = 600, d = 0.2, a = mode === 'single' ? 0.1 : 0.04, L = 1, Ng = 300, white = false;
  slider(ctl, 'ความยาวคลื่น λ', 400, 700, 10, l, 'nm', x => { l = x; });
  if (mode === 'double') slider(ctl, 'ระยะห่างสลิต d', 0.1, 0.5, 0.01, d, 'mm', x => { d = x; });
  if (mode === 'single') slider(ctl, 'ความกว้างสลิต a', 0.03, 0.3, 0.005, a, 'mm', x => { a = x; });
  if (mode === 'grating') slider(ctl, 'จำนวนช่องต่อ mm', 100, 800, 50, Ng, 'ช่อง/mm', x => { Ng = x; });
  slider(ctl, 'ระยะถึงฉาก L', 0.5, 3, 0.1, L, 'm', x => { L = x; });
  const bw = btn(ctl, 'ใช้แสงขาว', () => { white = !white; bw.classList.toggle('on', white); });
  const sinc2 = u => u === 0 ? 1 : (Math.sin(u) / u) ** 2;
  function I(lam, xm) { // xm = ตำแหน่งบนฉาก (m)
    const th = Math.atan2(xm, L), s = Math.sin(th), lm = lam * 1e-9;
    if (mode === 'single') return sinc2(Math.PI * a * 1e-3 * s / lm);
    if (mode === 'double') { const env = sinc2(Math.PI * a * 1e-3 * s / lm); return env * Math.cos(Math.PI * d * 1e-3 * s / lm) ** 2; }
    const dd = 1e-3 / Ng, ph = Math.PI * dd * s / lm, M = 24, den = Math.sin(ph);
    const grat = Math.abs(den) < 1e-6 ? 1 : (Math.sin(M * ph) / (M * den)) ** 2;
    return grat * sinc2(Math.PI * dd * 0.3 * s / lm);
  }
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 46, w = W - 66;
    // ครึ่งความกว้างฉาก
    const half = mode === 'grating' ? 1.6 * L : Math.max(0.006, (mode === 'single' ? 3.2 * 700e-9 * L / (a * 1e-3) : 6.5 * 700e-9 * L / (d * 1e-3)));
    const unit = mode === 'grating' ? 'cm' : 'mm', us = mode === 'grating' ? 100 : 1000;
    const lams = white ? (mode === 'grating' ? Array.from({ length: 61 }, (_, i) => 400 + i * 5) : Array.from({ length: 16 }, (_, i) => 400 + i * 20)) : [l];
    // แถบบนฉาก
    const sy = 26, sh = 90, gy = 150, gh = 190;
    const prof = new Float32Array(w), R = new Float32Array(w), Gc = new Float32Array(w), B = new Float32Array(w);
    if (mode === 'grating') {
      const dd = 1e-3 / Ng;
      for (const lam of lams) {
        const lm2 = lam * 1e-9, c = wl2rgb(lam), nm = Math.floor(dd / lm2);
        for (let n = -nm; n <= nm; n++) {
          const sn = n * lm2 / dd, th = Math.asin(sn), xm = L * Math.tan(th), pc = (xm / half + 1) / 2 * (w - 1);
          if (pc < -6 || pc > w + 6) continue;
          const env = sinc2(Math.PI * 0.15 * n);
          for (let i = Math.max(0, Math.floor(pc - 6)); i <= Math.min(w - 1, Math.ceil(pc + 6)); i++) { const v = env * Math.exp(-(((i - pc) / 1.8) ** 2)); prof[i] = Math.max(prof[i], v); R[i] += v * c[0]; Gc[i] += v * c[1]; B[i] += v * c[2]; }
        }
      }
    } else {
      for (let i = 0; i < w; i++) {
        const xm = (i / (w - 1) * 2 - 1) * half;
        for (const lam of lams) { const v = I(lam, xm), c = wl2rgb(lam); R[i] += v * c[0]; Gc[i] += v * c[1]; B[i] += v * c[2]; prof[i] += v / lams.length; }
      }
    }
    const kk = mode === 'grating' ? (white ? 0.9 : 1.3) : white ? 2.2 / lams.length : 1;
    for (let i = 0; i < w; i++) { ctx.fillStyle = 'rgb(' + Math.round(255 * Math.min(1, R[i] * kk)) + ',' + Math.round(255 * Math.min(1, Gc[i] * kk)) + ',' + Math.round(255 * Math.min(1, B[i] * kk)) + ')'; ctx.fillRect(x0 + i, sy, 1.5, sh); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(x0, sy, w, sh);
    font(ctx, 12, 600); ctx.fillStyle = C.ink; ctx.fillText('ภาพบนฉาก', x0, 18);
    // กราฟความเข้ม
    ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(x0, gy + gh); ctx.lineTo(x0 + w, gy + gh); ctx.stroke();
    let mx = 0; for (let i = 0; i < w; i++) mx = Math.max(mx, prof[i]);
    ctx.strokeStyle = white ? C.ink : rgbs(wl2rgb(l)).replace('rgb', 'rgb'); ctx.lineWidth = 2.2; ctx.beginPath();
    for (let i = 0; i < w; i++) { const y = gy + gh - prof[i] / (mx || 1) * (gh - 14); i ? ctx.lineTo(x0 + i, y) : ctx.moveTo(x0 + i, y); } ctx.stroke();
    if (!white) { ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1; }
    font(ctx, 11); ctx.fillStyle = C.mute;
    for (let k = -4; k <= 4; k++) { const xv = k / 4 * half; const px = x0 + (k + 4) / 8 * w; ctx.fillRect(px, gy + gh, 1, 5); ctx.fillText((xv * us).toFixed(mode === 'grating' ? 0 : 1), px - 10, gy + gh + 17); }
    ctx.fillText('ตำแหน่งบนฉาก (' + unit + ')', x0 + w - 120, gy + gh + 32);
    ctx.save(); ctx.translate(14, gy + gh / 2 + 30); ctx.rotate(-Math.PI / 2); ctx.fillText('ความเข้มแสง', 0, 0); ctx.restore();
    // ป้ายลำดับ
    const lm = l * 1e-9; ctx.fillStyle = C.ink; font(ctx, 11, 700);
    const mark = (xm, txt, col) => { if (Math.abs(xm) > half) return; const px = x0 + (xm / half + 1) / 2 * (w - 1); ctx.fillStyle = col; ctx.fillText(txt, px - 8, gy + 10); ctx.fillRect(px, gy + 14, 1, gh - 14); };
    let info = '';
    if (mode === 'double') { const dx = lm * L / (d * 1e-3); for (let n = -6; n <= 6; n++) mark(n * dx, (n > 0 ? '+' : '') + n, 'rgba(23,33,58,.5)'); info = '<span>Δx = λL/d = <b>' + (dx * 1000).toFixed(2) + '</b> mm</span><span>ตัวเลขบนกราฟ = ลำดับของแถบสว่าง n</span>'; }
    else if (mode === 'single') { const y1 = lm * L / (a * 1e-3); for (let n = 1; n <= 3; n++) { mark(n * y1, 'm' + n, 'rgba(225,29,72,.55)'); mark(-n * y1, 'm' + n, 'rgba(225,29,72,.55)'); } info = '<span>แถบมืดแรกห่างกลาง λL/a = <b>' + (y1 * 1000).toFixed(2) + '</b> mm</span><span>แถบกลางกว้าง <b>' + (2 * y1 * 1000).toFixed(2) + '</b> mm</span><span>m1, m2 = แถบมืดลำดับที่ 1, 2</span>'; }
    else { const dd = 1e-3 / Ng, nmax = Math.floor(dd / lm); let s = ''; for (let n = 1; n <= nmax; n++) { const th = Math.asin(n * lm / dd); mark(L * Math.tan(th), '+' + n, 'rgba(23,33,58,.5)'); mark(-L * Math.tan(th), '−' + n, 'rgba(23,33,58,.5)'); if (n <= 3) s += '<span>n = ' + n + ': θ = <b>' + (th * 180 / Math.PI).toFixed(1) + '°</b></span>'; } info = '<span>d = 1/N = <b>' + (dd * 1e6).toFixed(2) + '</b> µm</span>' + s + '<span>ลำดับสูงสุด n = <b>' + nmax + '</b></span>'; }
    rd.innerHTML = '<span>λ = <b>' + (white ? '400–700 (แสงขาว)' : l) + '</b> nm</span>' + info;
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* =================== บทที่ 11 แสงเชิงรังสี =================== */
const RED = '#E11D48', ORG = '#E46A0E';
function ray(ctx, x1, y1, x2, y2, col, w, dash) { ctx.strokeStyle = col; ctx.lineWidth = w || 2; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); }
function arcAng(ctx, cx, cy, r, a1, a2, col) { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, Math.min(a1, a2), Math.max(a1, a2)); ctx.stroke(); }

/* ---------- 12) กระจกเงาราบ ---------- */
function raymirror(box) {
  const cv = canvas(box, 360), ctl = controls(box), rd = readout(box);
  let mode = 'ray', inc = 40, rot = 0, nimg = 4;
  const box2 = el('div', 'ctl'); ctl.appendChild(box2);
  function ui() {
    box2.innerHTML = '';
    if (mode === 'ray') { slider(box2, 'มุมตกกระทบเริ่มต้น', 10, 70, 1, inc, '°', x => { inc = x; }); slider(box2, 'หมุนกระจก α', -20, 20, 1, rot, '°', x => { rot = x; }); }
    else slider(box2, 'จำนวน 360°/θ', 4, 12, 2, nimg, '', x => { nimg = x; });
  }
  modeBar(box, [['ray', 'มุมตกกระทบ มุมสะท้อน'], ['two', 'กระจกสองบาน']], 'ray', k => { mode = k; ui(); }); ui();
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    if (mode === 'ray') {
      const cx = W / 2, cy = H - 70, a = rot * Math.PI / 180, L = Math.min(W * 0.4, 300);
      // กระจก
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-a); ctx.fillStyle = '#CBD5E1'; ctx.fillRect(-L, 0, 2 * L, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke();
      for (let x = -L; x < L; x += 14) { ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x + 8, 2); ctx.stroke(); } ctx.restore();
      // เส้นแนวฉาก
      const nx = Math.sin(-a) * -1, ny = -Math.cos(a); // ตั้งฉากกับกระจกชี้ขึ้น
      const nvx = -Math.sin(a) * -1; const Nn = [Math.sin(a) * -1 * -1, -Math.cos(a)];
      const nA = -Math.PI / 2 - a; // มุมของเส้นแนวฉาก (ทิศขึ้น) ในระบบ canvas
      ray(ctx, cx, cy, cx + Math.cos(nA) * 200, cy + Math.sin(nA) * 200, '#94A3B8', 1.5, [5, 5]);
      // รังสีตกกระทบ (ทิศคงที่ เทียบกับแนวตั้งเดิม)
      const iA = -Math.PI / 2 - inc * Math.PI / 180; // ทิศจากจุดตกกระทบไปยังเลเซอร์
      const lx = cx + Math.cos(iA) * 260, ly = cy + Math.sin(iA) * 260;
      ctx.fillStyle = C.ink; ctx.save(); ctx.translate(lx, ly); ctx.rotate(iA + Math.PI); ctx.fillRect(-34, -8, 34, 16); ctx.restore();
      arrow(ctx, lx, ly, cx, cy, RED, 3);
      const thI = Math.abs(((iA - nA) * 180 / Math.PI)); // มุมตกกระทบ
      const rA = nA + (nA - iA); // สะท้อนรอบเส้นแนวฉาก
      arrow(ctx, cx, cy, cx + Math.cos(rA) * 260, cy + Math.sin(rA) * 260, RED, 3);
      if (rot !== 0) { const r0 = -Math.PI / 2 + inc * Math.PI / 180; ray(ctx, cx, cy, cx + Math.cos(r0) * 240, cy + Math.sin(r0) * 240, 'rgba(225,29,72,.3)', 2, [6, 5]); }
      arcAng(ctx, cx, cy, 48, iA, nA, C.x); arcAng(ctx, cx, cy, 56, nA, rA, C.v);
      font(ctx, 13, 700); ctx.fillStyle = C.x; ctx.fillText('i', cx + Math.cos((iA + nA) / 2) * 66 - 3, cy + Math.sin((iA + nA) / 2) * 66); ctx.fillStyle = C.v; ctx.fillText('r', cx + Math.cos((nA + rA) / 2) * 72 - 3, cy + Math.sin((nA + rA) / 2) * 72);
      font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('เส้นแนวฉาก', cx + Math.cos(nA) * 200 + 6, cy + Math.sin(nA) * 200 + 4);
      rd.innerHTML = '<span style="color:' + C.x + '">มุมตกกระทบ i = <b>' + thI.toFixed(0) + '°</b></span><span style="color:' + C.v + '">มุมสะท้อน r = <b>' + thI.toFixed(0) + '°</b></span><span>หมุนกระจก ' + rot + '° → รังสีสะท้อนเบนไป <b>' + Math.abs(2 * rot) + '°</b></span>';
    } else {
      const th = TAU / nimg, cx = W / 2, cy = H / 2, R = Math.min(H / 2 - 16, W / 2 - 20) / 0.62;
      // กระจกที่มุม 0 (แนวนอนขวา) และมุม θ (ทวนเข็ม) โดยแกน y ชี้ขึ้น
      const P = (ang, r) => [cx + Math.cos(ang) * r, cy - Math.sin(ang) * r];
      const refl = (p, phi) => { const c2 = Math.cos(2 * phi), s2 = Math.sin(2 * phi); return [p[0] * c2 + p[1] * s2, p[0] * s2 - p[1] * c2]; };
      const obj = [Math.cos(th * 0.38) * R * 0.55, Math.sin(th * 0.38) * R * 0.55];
      const seen = new Map(); const key = p => Math.round(p[0]) + ',' + Math.round(p[1]); const q = [obj]; seen.set(key(obj), obj);
      while (q.length && seen.size < 40) { const p = q.shift(); for (const phi of [0, th]) { const n = refl(p, phi); const k = key(n); if (!seen.has(k)) { seen.set(k, n); q.push(n); } } }
      const imgs = [...seen.values()].filter(p => key(p) !== key(obj));
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R * 0.55, 0, TAU); ctx.stroke();
      imgs.forEach(p => { ctx.fillStyle = 'rgba(228,106,14,.45)'; ctx.beginPath(); ctx.arc(cx + p[0], cy - p[1], 9, 0, TAU); ctx.fill(); });
      ctx.fillStyle = ORG; ctx.beginPath(); ctx.arc(cx + obj[0], cy - obj[1], 10, 0, TAU); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(...P(0, R * 0.62)); ctx.lineTo(cx, cy); ctx.lineTo(...P(th, R * 0.62)); ctx.stroke();
      arcAng(ctx, cx, cy, 30, -th, 0, C.violet); font(ctx, 13, 700); ctx.fillStyle = C.violet; ctx.fillText('θ = ' + (360 / nimg) + '°', cx + 36, cy - 8);
      font(ctx, 12); ctx.fillStyle = ORG; ctx.fillText('วัตถุ', cx + obj[0] + 12, cy - obj[1] + 4);
      rd.innerHTML = '<span>θ = <b>' + (360 / nimg) + '°</b></span><span>จำนวนภาพ = 360°/θ − 1 = <b>' + (nimg - 1) + '</b></span><span>นับจุดสีส้มจางในภาพได้ <b>' + imgs.length + '</b> ภาพ</span>';
    }
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 13) การหักเห ---------- */
function snell(box) {
  const cv = canvas(box, 360), ctl = controls(box), rd = readout(box);
  const MED = { 'อากาศ': 1, 'น้ำ': 1.33, 'แก้ว': 1.5, 'เพชร': 2.42 };
  let m1 = 'อากาศ', m2 = 'น้ำ', th = 40;
  const mk = (lab, cur, on) => { const w = el('label', 'sl'); w.innerHTML = '<span class="sll">' + lab + '</span><select>' + Object.keys(MED).map(k => '<option' + (k === cur ? ' selected' : '') + '>' + k + '</option>').join('') + '</select><output></output>'; w.querySelector('select').addEventListener('change', e => on(e.target.value)); ctl.appendChild(w); };
  mk('ตัวกลางด้านบน (แสงเข้า)', m1, v => { m1 = v; }); mk('ตัวกลางด้านล่าง', m2, v => { m2 = v; });
  slider(ctl, 'มุมตกกระทบ θ₁', 0, 89, 1, th, '°', x => { th = x; });
  btn(ctl, 'สลับตัวกลาง', () => { const t = m1; m1 = m2; m2 = t; ctl.querySelectorAll('select')[0].value = m1; ctl.querySelectorAll('select')[1].value = m2; });
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const n1 = MED[m1], n2 = MED[m2], cx = W / 2, cy = H / 2, L = Math.min(W / 2 - 20, 170);
    const tint = n => 'rgba(37,99,235,' + (0.04 + (n - 1) * 0.12) + ')';
    ctx.fillStyle = tint(n1); ctx.fillRect(0, 0, W, cy); ctx.fillStyle = tint(n2); ctx.fillRect(0, cy, W, H - cy);
    font(ctx, 13, 600); ctx.fillStyle = C.ink; ctx.fillText(m1 + ' n = ' + n1, 10, 20); ctx.fillText(m2 + ' n = ' + n2, 10, H - 10);
    ray(ctx, 0, cy, W, cy, C.mute, 1.5); ray(ctx, cx, 10, cx, H - 10, '#94A3B8', 1.2, [5, 5]);
    const a = th * Math.PI / 180, s2 = n1 * Math.sin(a) / n2, tir = s2 > 1;
    const sx = cx - Math.sin(a) * L, sy = cy - Math.cos(a) * L;
    arrow(ctx, sx, sy, cx, cy, RED, 3.5);
    const R = tir ? 1 : Math.min(1, ((n1 * Math.cos(a) - n2 * Math.sqrt(1 - s2 * s2)) / (n1 * Math.cos(a) + n2 * Math.sqrt(1 - s2 * s2))) ** 2 + 0.05);
    ctx.globalAlpha = Math.max(0.15, R); arrow(ctx, cx, cy, cx + Math.sin(a) * L, cy - Math.cos(a) * L, RED, 3); ctx.globalAlpha = 1;
    let b = 0; if (!tir) { b = Math.asin(s2); arrow(ctx, cx, cy, cx + Math.sin(b) * L, cy + Math.cos(b) * L, RED, 3.5); arcAng(ctx, cx, cy, 44, Math.PI / 2, Math.PI / 2 - b, C.v); }
    arcAng(ctx, cx, cy, 40, -Math.PI / 2, -Math.PI / 2 - a, C.x);
    font(ctx, 13, 700); ctx.fillStyle = C.x; ctx.fillText('θ₁', cx - 30, cy - 46); if (!tir) { ctx.fillStyle = C.v; ctx.fillText('θ₂', cx + 10, cy + 60); }
    const crit = n1 > n2 ? Math.asin(n2 / n1) * 180 / Math.PI : null;
    rd.innerHTML = '<span>θ₁ = <b>' + th + '°</b></span>' + (tir ? '<span class="pulse">สะท้อนกลับหมด</span>' : '<span>θ₂ = <b>' + (b * 180 / Math.PI).toFixed(1) + '°</b></span>') +
      '<span>n₁ sin θ₁ = <b>' + (n1 * Math.sin(a)).toFixed(3) + '</b></span>' + (crit ? '<span>มุมวิกฤต θc = <b>' + crit.toFixed(1) + '°</b></span>' : '<span>แสงเข้าสู่ตัวกลาง n มากกว่า: ไม่มีมุมวิกฤต</span>');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 14) เลนส์บางและกระจกเงาทรงกลม ---------- */
function optic(box, opt) {
  const kinds = (opt && opt.kinds) || ['convex', 'concave'];
  const LAB = { convex: 'เลนส์นูน', concave: 'เลนส์เว้า', 'concave-m': 'กระจกเว้า', 'convex-m': 'กระจกนูน' };
  const cv = canvas(box, 380), ctl = controls(box), rd = readout(box);
  let kind = kinds[0], F = 15, s = 35, h = 8;
  modeBar(box, kinds.map(k => [k, LAB[k]]), kind, k => { kind = k; });
  slider(ctl, 'ระยะวัตถุ s', 3, 60, 0.5, s, 'cm', x => { s = x; });
  slider(ctl, 'ความยาวโฟกัส |f|', 6, 25, 0.5, F, 'cm', x => { F = x; });
  slider(ctl, 'ความสูงวัตถุ', 3, 12, 0.5, h, 'cm', x => { h = x; });
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const mirror = kind.endsWith('-m'), f = (kind === 'convex' || kind === 'concave-m') ? F : -F;
    const sc = (W / 2 - 16) / 70, cx = W / 2, cy = H / 2 + 20;
    const X = x => cx + x * sc, Y = y => cy - y * sc;
    // แกน จุดโฟกัส
    ray(ctx, 0, cy, W, cy, C.mute, 1);
    const fx = [f, -f, 2 * f, -2 * f];
    [[F, 'F'], [-F, 'F'], [2 * F, '2F'], [-2 * F, '2F']].forEach(([x, t]) => { if (Math.abs(x) > 69) return; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(x), cy, 3.5, 0, TAU); ctx.fill(); font(ctx, 12, 600); ctx.fillText(mirror && t === '2F' ? 'C' : t, X(x) - 6, cy + 18); });
    // อุปกรณ์
    const hh = 46;
    if (!mirror) {
      ctx.fillStyle = 'rgba(37,99,235,.16)'; ctx.strokeStyle = C.x; ctx.lineWidth = 2; ctx.beginPath();
      if (f > 0) { ctx.ellipse(cx, cy, 9, hh * sc / 1.1, 0, 0, TAU); }
      else { ctx.moveTo(cx - 10, Y(hh / 1.1 / 1)); ctx.lineTo(cx + 10, Y(hh / 1.1)); ctx.quadraticCurveTo(cx + 2, cy, cx + 10, Y(-hh / 1.1)); ctx.lineTo(cx - 10, Y(-hh / 1.1)); ctx.quadraticCurveTo(cx - 2, cy, cx - 10, Y(hh / 1.1)); }
      ctx.fill(); ctx.stroke();
    } else {
      ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); const bend = f > 0 ? 10 : -10;
      ctx.moveTo(cx + bend, Y(hh / 1.1)); ctx.quadraticCurveTo(cx - bend, cy, cx + bend, Y(-hh / 1.1)); ctx.stroke();
      for (let y = -hh / 1.1; y < hh / 1.1; y += 4) { ray(ctx, cx + bend * ((y / (hh / 1.1)) ** 2) + 4, Y(y), cx + bend * ((y / (hh / 1.1)) ** 2) + 10, Y(y) - 6, '#94A3B8', 1); }
    }
    // วัตถุ
    arrow(ctx, X(-s), cy, X(-s), Y(h), ORG, 4);
    // คำนวณภาพในระบบ "เลนส์" (แสงไปทางขวา)
    const inf = Math.abs(s - f) < 0.3, sp = inf ? Infinity : s * f / (s - f), m = inf ? Infinity : -sp / s, hp = m * h;
    const flip = x => mirror ? -x : x; // พับฝั่งขาออกสำหรับกระจก
    const P = [-s, h];
    const out = (hit, dir, col, dashBack) => {
      const far = 200; const end = [hit[0] + dir[0] * far, hit[1] + dir[1] * far];
      ray(ctx, X(flip(hit[0])), Y(hit[1]), X(flip(end[0])), Y(end[1]), col, 2);
      if (dashBack && !inf && sp < 0) ray(ctx, X(flip(hit[0])), Y(hit[1]), X(flip(sp)), Y(hp), col, 1.4, [5, 4]);
    };
    const cols = ['#E11D48', '#16A34A', '#7C3AED'];
    // 1 ขนานแกน
    ray(ctx, X(P[0]), Y(P[1]), X(0), Y(h), cols[0], 2); out([0, h], [Math.abs(f), -h * Math.sign(f)].map((v, i, a) => v / Math.hypot(a[0], a[1])), cols[0], true);
    // 2 ผ่านกึ่งกลาง (เลนส์) / ผ่านจุดยอดกระจก
    { const d = [s, -h]; const n = Math.hypot(d[0], d[1]); ray(ctx, X(P[0]), Y(P[1]), X(0), Y(0), cols[1], 2); out([0, 0], [d[0] / n, d[1] / n], cols[1], true); }
    // 3 ผ่านโฟกัสด้านหน้า แล้วขนาน
    if (Math.abs(f - s) > 0.6) { const y3 = h * f / (f - s); if (Math.abs(y3) < 60) { ray(ctx, X(P[0]), Y(P[1]), X(0), Y(y3), cols[2], 2); if (f < 0) ray(ctx, X(0), Y(y3), X(-f), cy, cols[2], 1.2, [3, 4]); out([0, y3], [1, 0], cols[2], true); } }
    // ภาพ
    if (!inf && Math.abs(sp) < 300) { const ix = flip(sp); ctx.globalAlpha = sp > 0 ? 1 : 0.75; arrow(ctx, X(ix), cy, X(ix), Y(hp), sp > 0 ? '#B45309' : '#B45309', sp > 0 ? 4 : 3); ctx.globalAlpha = 1; if (sp < 0) { ctx.setLineDash([4, 3]); ctx.strokeStyle = '#B45309'; ctx.strokeRect(X(ix) - 6, Math.min(cy, Y(hp)) - 4, 12, Math.abs(hp * sc) + 8); ctx.setLineDash([]); } font(ctx, 12, 700); ctx.fillStyle = '#B45309'; ctx.fillText('ภาพ', X(ix) + 8, Y(hp) + (hp > 0 ? -4 : 14)); }
    font(ctx, 12, 700); ctx.fillStyle = ORG; ctx.fillText('วัตถุ', X(-s) - 14, Y(h) - 8);
    const am = Math.abs(m), typ = inf ? 'ไม่เกิดภาพ (แสงออกไปขนานกัน)' : (sp > 0 ? 'ภาพจริง หัวกลับ' : 'ภาพเสมือน หัวตั้ง') + (Math.abs(am - 1) < 0.03 ? ' ขนาดเท่าวัตถุ' : am > 1 ? ' ขยาย' : ' ย่อ');
    rd.innerHTML = '<span>f = <b>' + (f > 0 ? '+' : '−') + F + '</b> cm</span><span>s = <b>' + s + '</b> cm</span><span>s′ = <b>' + (inf ? '∞' : sp.toFixed(1)) + '</b> cm</span><span>m = <b>' + (inf ? '∞' : am.toFixed(2)) + '</b></span><span class="pulse">' + typ + '</span><span>' + (mirror ? (sp > 0 ? 'ภาพอยู่หน้ากระจก' : 'ภาพอยู่หลังกระจก') : (sp > 0 ? 'ภาพอยู่หลังเลนส์' : 'ภาพอยู่หน้าเลนส์ (ฝั่งเดียวกับวัตถุ)')) + '</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 15) ห้องทดลองสี ---------- */
function colormix(box) {
  const cv = canvas(box, 340), ctl = controls(box), rd = readout(box);
  let mode = 'light', on = { r: 1, g: 1, b: 1 }, pig = { c: 1, m: 1, y: 1 }, objC = 3, lightC = 1;
  const NAMES = ['ดำ', 'แดง', 'เขียว', 'เหลือง', 'น้ำเงิน', 'ม่วงแดง', 'ฟ้า', 'ขาว'], RGB = k => [k & 1 ? 255 : 0, k & 2 ? 255 : 0, k & 4 ? 255 : 0];
  const box2 = el('div', 'ctl'); ctl.appendChild(box2);
  function ui() {
    box2.innerHTML = '';
    if (mode === 'light') [['r', 'ไฟสีแดง'], ['g', 'ไฟสีเขียว'], ['b', 'ไฟสีน้ำเงิน']].forEach(([k, l]) => { const b = btn(box2, l, () => { on[k] = on[k] ? 0 : 1; b.classList.toggle('on', !!on[k]); }); if (on[k]) b.classList.add('on'); });
    else if (mode === 'pigment') [['c', 'สารสีฟ้า'], ['m', 'สารสีม่วงแดง'], ['y', 'สารสีเหลือง']].forEach(([k, l]) => { const b = btn(box2, l, () => { pig[k] = pig[k] ? 0 : 1; b.classList.toggle('on', !!pig[k]); }); if (pig[k]) b.classList.add('on'); });
    else {
      const mk = (lab, cur, list, set) => { const w = el('label', 'sl'); w.innerHTML = '<span class="sll">' + lab + '</span><select>' + list.map(k => '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + NAMES[k] + '</option>').join('') + '</select><output></output>'; w.querySelector('select').addEventListener('change', e => set(+e.target.value)); box2.appendChild(w); };
      mk('สีของเสื้อ (ใต้แสงขาว)', objC, [1, 2, 4, 3, 6, 5, 7], v => { objC = v; }); mk('แสงที่ส่อง', lightC, [7, 1, 2, 4, 3, 6, 5], v => { lightC = v; });
    }
  }
  modeBar(box, [['light', 'ผสมแสงสี'], ['pigment', 'ผสมสารสี'], ['object', 'วัตถุใต้แสงสี']], 'light', k => { mode = k; ui(); }); ui();
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2 + 6, R = Math.min(H * 0.3, W * 0.17), d = R * 0.62;
    const pos = [[cx, cy - d], [cx - d * 0.87, cy + d * 0.5], [cx + d * 0.87, cy + d * 0.5]];
    if (mode === 'light') {
      ctx.fillStyle = '#05070D'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      [['r', '#FF0000'], ['g', '#00FF00'], ['b', '#0000FF']].forEach(([k, c], i) => { if (!on[k]) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(pos[i][0], pos[i][1], R, 0, TAU); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over';
      const k = (on.r ? 1 : 0) | (on.g ? 2 : 0) | (on.b ? 4 : 0);
      rd.innerHTML = '<span>การผสมแบบบวก</span><span>ตรงกลางที่ซ้อนกันทั้งหมด = <b>' + NAMES[k] + '</b></span><span>แดง + เขียว = เหลือง · เขียว + น้ำเงิน = ฟ้า · แดง + น้ำเงิน = ม่วงแดง</span>';
    } else if (mode === 'pigment') {
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'multiply';
      [['c', '#00FFFF'], ['m', '#FF00FF'], ['y', '#FFFF00']].forEach(([k, c], i) => { if (!pig[k]) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(pos[i][0], pos[i][1], R, 0, TAU); ctx.fill(); });
      ctx.globalCompositeOperation = 'source-over';
      const k = (pig.c ? 6 : 7) & (pig.m ? 5 : 7) & (pig.y ? 3 : 7);
      rd.innerHTML = '<span>การผสมแบบลบ</span><span>ตรงกลางที่ซ้อนกันทั้งหมด = <b>' + NAMES[k] + '</b></span><span>เหลือง + ฟ้า = เขียว · ฟ้า + ม่วงแดง = น้ำเงิน · เหลือง + ม่วงแดง = แดง</span>';
    } else {
      const res = objC & lightC, lc = RGB(lightC), oc = RGB(res);
      ctx.fillStyle = '#0B0E17'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx, 40, 10, cx, H / 2, H * 0.8); g.addColorStop(0, 'rgba(' + lc.join(',') + ',.55)'); g.addColorStop(1, 'rgba(' + lc.join(',') + ',0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#334155'; ctx.fillRect(cx - 30, 8, 60, 18); ctx.fillStyle = 'rgb(' + lc.join(',') + ')'; ctx.fillRect(cx - 22, 26, 44, 6);
      // เสื้อ
      const sx = cx, sy = cy + 20, w2 = R * 1.1;
      ctx.fillStyle = 'rgb(' + oc.map(v => Math.max(v * 0.9, 18)).join(',') + ')'; ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(sx - w2 * 0.45, sy - w2 * 0.8); ctx.lineTo(sx - w2, sy - w2 * 0.5); ctx.lineTo(sx - w2 * 0.8, sy - w2 * 0.1); ctx.lineTo(sx - w2 * 0.55, sy - w2 * 0.25); ctx.lineTo(sx - w2 * 0.55, sy + w2 * 0.8); ctx.lineTo(sx + w2 * 0.55, sy + w2 * 0.8); ctx.lineTo(sx + w2 * 0.55, sy - w2 * 0.25); ctx.lineTo(sx + w2 * 0.8, sy - w2 * 0.1); ctx.lineTo(sx + w2, sy - w2 * 0.5); ctx.lineTo(sx + w2 * 0.45, sy - w2 * 0.8); ctx.quadraticCurveTo(sx, sy - w2 * 0.55, sx - w2 * 0.45, sy - w2 * 0.8); ctx.fill(); ctx.stroke();
      rd.innerHTML = '<span>เสื้อสี<b>' + NAMES[objC] + '</b> ใต้แสงสี<b>' + NAMES[lightC] + '</b></span><span class="pulse">ตาเห็นเป็นสี' + NAMES[res] + '</span><span>เสื้อสะท้อนได้เฉพาะแสงที่มีทั้งในสีของเสื้อและในแสงที่ส่อง</span>';
    }
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* =================== บทที่ 12 เสียง =================== */
let AC = null;
function audio() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
function tone(freqs, type, dur, vol) {
  const ac = audio(); if (!ac) return null;
  const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination);
  const now = ac.currentTime; g.gain.linearRampToValueAtTime((vol || 0.15) / freqs.length, now + 0.05); g.gain.setValueAtTime((vol || 0.15) / freqs.length, now + dur - 0.1); g.gain.linearRampToValueAtTime(0, now + dur);
  const os = freqs.map(f => { const o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.value = f; o.connect(g); o.start(now); o.stop(now + dur + 0.05); return o; });
  return { os, g };
}
const PINK = '#C0268F';

/* ---------- 16) เสียงสะท้อน ---------- */
function echo(box) {
  const cv = canvas(box, 300), ctl = controls(box), rd = readout(box);
  let T = 30, d = 170, t = -1, last = null, slow = 0.02;
  slider(ctl, 'อุณหภูมิอากาศ', 0, 40, 1, T, '°C', x => { T = x; });
  slider(ctl, 'ระยะถึงหน้าผา', 20, 340, 5, d, 'm', x => { d = x; t = -1; });
  btn(ctl, 'ตบมือ', () => { t = 0; last = null; }, 'pri');
  const stop = loop(dt => {
    const v = 331 + 0.6 * T; if (t >= 0) t += dt / 4; // ภาพช้ากว่าจริง 4 เท่า
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 60, x1 = W - 50, sc = (x1 - x0) / d, gy = H - 40;
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(0, gy, W, 40);
    // หน้าผา
    ctx.fillStyle = '#94A3B8'; ctx.beginPath(); ctx.moveTo(x1, gy); ctx.lineTo(x1, 40); ctx.lineTo(W, 30); ctx.lineTo(W, gy); ctx.fill();
    // คน
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x0 - 20, gy - 70, 10, 0, TAU); ctx.fill(); ctx.fillRect(x0 - 24, gy - 60, 8, 40); ctx.fillRect(x0 - 30, gy - 20, 6, 20); ctx.fillRect(x0 - 16, gy - 20, 6, 20);
    // อนุภาคอากาศ (ส่วนอัดส่วนขยาย) ตามหน้าคลื่น
    const tr = t; // วินาทีจริง
    if (tr >= 0) {
      const pos = v * tr; const go = pos <= d, x = go ? pos : 2 * d - pos;
      if (pos <= 2 * d) {
        for (let k = 0; k < 3; k++) { const xx = x - (go ? 1 : -1) * k * 6; ctx.strokeStyle = 'rgba(192,38,143,' + (0.9 - k * 0.3) + ')'; ctx.lineWidth = 3; ctx.beginPath(); const R = 50 + k * 4; const cx2 = x0 + xx * sc; ctx.arc(cx2 + (go ? -R : R), gy - 70, R, go ? -0.6 : Math.PI - 0.6, go ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
      } else if (!last) last = 2 * d / v;
    }
    for (let i = 0; i < 70; i++) { const X = i / 69 * d; let disp = 0; if (tr >= 0) { const pos = v * tr; const xx = pos <= d ? pos : 2 * d - pos; disp = Math.exp(-(((X - xx) / 6) ** 2)) * 5 * Math.sin((X - xx) / 2); } ctx.fillStyle = 'rgba(37,99,235,.5)'; ctx.beginPath(); ctx.arc(x0 + (X + disp) * sc, gy - 18, 2.5, 0, TAU); ctx.fill(); }
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('ภาพเคลื่อนช้ากว่าจริง 4 เท่า', 10, 18);
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(d + ' m', (x0 + x1) / 2, gy + 24); ctx.textAlign = 'left';
    const te = 2 * d / v;
    rd.innerHTML = '<span>v = 331 + 0.6T = <b>' + v.toFixed(1) + '</b> m/s</span><span>เวลาที่ได้ยินเสียงสะท้อน t = 2d/v = <b>' + te.toFixed(3) + '</b> s</span>' + (te < 0.1 ? '<span style="color:' + C.a + '">น้อยกว่า 0.1 s: หูแยกเสียงก้องไม่ได้</span>' : '<span>มากกว่า 0.1 s: ได้ยินเป็นเสียงก้องแยกจากเสียงเดิม</span>') + (last ? '<span class="pulse">ได้ยินเสียงสะท้อนแล้ว</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 17) เดซิเบล ---------- */
function decibel(box) {
  const cv = canvas(box, 300), ctl = controls(box), rd = readout(box);
  let P = 0.1, r = 2, f = 440, wave = 'sine', t = 0;
  slider(ctl, 'กำลังลำโพง เลขชี้กำลัง x ใน 10^x W', -6, 1, 0.5, Math.log10(P), '', x => { P = Math.pow(10, x); });
  slider(ctl, 'ระยะห่าง r', 0.5, 50, 0.5, r, 'm', x => { r = x; });
  slider(ctl, 'ความถี่ที่จะฟัง', 100, 2000, 10, f, 'Hz', x => { f = x; });
  const sel = el('label', 'sl'); sel.innerHTML = '<span class="sll">รูปคลื่น (คุณภาพเสียง)</span><select><option value="sine">ไซน์ (เสียงบริสุทธิ์)</option><option value="triangle">สามเหลี่ยม</option><option value="square">สี่เหลี่ยม</option><option value="sawtooth">ฟันเลื่อย</option></select><output></output>';
  sel.querySelector('select').addEventListener('change', e => { wave = e.target.value; }); ctl.appendChild(sel);
  btn(ctl, '▶ ฟังเสียง 1 วินาที', () => { if (!tone([f], wave, 1, 0.12)) alertish(); }, 'pri');
  function alertish() { rd.insertAdjacentHTML('beforeend', '<span style="color:' + C.a + '">เบราว์เซอร์นี้เล่นเสียงไม่ได้</span>'); }
  const REF = [[0, 'เริ่มได้ยิน'], [30, 'กระซิบ'], [60, 'คุยกัน'], [80, 'จราจร'], [85, 'เริ่มอันตราย'], [110, 'คอนเสิร์ต'], [120, 'เจ็บหู'], [140, 'เครื่องบินขึ้น']];
  const stop = loop(dt => {
    t += dt;
    const I = P / (4 * Math.PI * r * r), b = 10 * Math.log10(I / 1e-12);
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    // มาตรวัด
    const mx = 40, mw = W * 0.5 - 60, my = 40, mh = 26;
    const g = ctx.createLinearGradient(mx, 0, mx + mw, 0); g.addColorStop(0, '#16A34A'); g.addColorStop(0.55, '#EAB308'); g.addColorStop(0.62, '#F97316'); g.addColorStop(1, '#DC2626');
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(mx, my, mw, mh); ctx.fillStyle = g; ctx.fillRect(mx, my, mw * Math.max(0, Math.min(1, b / 140)), mh);
    font(ctx, 11); ctx.fillStyle = C.ink;
    REF.forEach(([v, n], i) => { const x = mx + mw * v / 140; ctx.fillRect(x, my + mh, 1, 8 + (i % 2) * 14); ctx.fillText(v + ' ' + n, x - 10, my + mh + 20 + (i % 2) * 14); });
    font(ctx, 28, 800); ctx.fillStyle = b >= 85 ? C.a : C.ink; ctx.fillText(b.toFixed(1) + ' dB', mx, my + mh + 80);
    font(ctx, 13); ctx.fillStyle = C.mute; ctx.fillText('I = ' + I.toExponential(2) + ' W/m²', mx, my + mh + 104);
    // รูปคลื่น
    const gx = W * 0.55, gw = W - gx - 16, gy = H / 2;
    ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + gw, gy); ctx.stroke();
    const amp = Math.max(4, Math.min(1, (b + 10) / 130) * 90), cyc = f / 200;
    ctx.strokeStyle = PINK; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= gw; i++) { const ph = (i / gw * cyc + t * 0.5) % 1; let y; if (wave === 'sine') y = Math.sin(TAU * ph); else if (wave === 'square') y = ph < 0.5 ? 1 : -1; else if (wave === 'sawtooth') y = 2 * ph - 1; else y = 1 - 4 * Math.abs(ph - 0.5); const Y = gy - y * amp; i ? ctx.lineTo(gx + i, Y) : ctx.moveTo(gx + i, Y); } ctx.stroke();
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('รูปคลื่น: ความสูง = ความดัง, ความถี่ = สูงต่ำ, รูปร่าง = คุณภาพเสียง', gx, 18);
    rd.innerHTML = '<span>I = P/4πr² = <b>' + I.toExponential(2) + '</b> W/m²</span><span>β = 10 log(I/I₀) = <b>' + b.toFixed(1) + '</b> dB</span><span>ระยะห่าง ×2 → ลดลง ≈ 6 dB</span>' + (b >= 85 ? '<span class="pulse">ดังเกิน 85 dB ควรป้องกันหู</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 18) หลอดเรโซแนนซ์ ---------- */
function tube(box) {
  const cv = canvas(box, 360), ctl = controls(box), rd = readout(box), tb = el('div', 'simtb'); box.appendChild(tb);
  let f = 512, T = 25, L = 0.10, rows = [], t = 0;
  const sel = el('label', 'sl'); sel.innerHTML = '<span class="sll">ส้อมเสียง</span><select>' + [256, 288, 320, 384, 426, 480, 512].map(x => '<option' + (x === f ? ' selected' : '') + '>' + x + '</option>').join('') + '</select><output>Hz</output>';
  sel.querySelector('select').addEventListener('change', e => { f = +e.target.value; }); ctl.appendChild(sel);
  slider(ctl, 'อุณหภูมิอากาศ', 15, 35, 1, T, '°C', x => { T = x; });
  const sL = slider(ctl, 'ความยาวลำอากาศ L', 0.05, 0.95, 0.001, L, 'm', x => { L = x; });
  btn(ctl, 'บันทึกตำแหน่งนี้', () => { rows.push({ f, L }); drawTb(); }, 'pri');
  btn(ctl, '▶ ฟังส้อมเสียง', () => { const v = 331 + 0.6 * T, lam = v / f, k = res(L, lam); tone([f], 'sine', 1.2, 0.04 + 0.2 * k); });
  btn(ctl, 'ล้างตาราง', () => { rows = []; drawTb(); });
  const e = 0.006; // ค่าแก้ปลายหลอด
  function res(Lx, lam) { // ความดังสัมพัทธ์ 0..1
    const Le = Lx + e, ph = (Le / lam - 0.25) * 2; const dist = ph - Math.round(ph); return Math.exp(-((dist / 0.06) ** 2)); }
  function drawTb() {
    tb.innerHTML = rows.length ? '<table class="tb sm"><tr><th>ครั้ง</th><th>f (Hz)</th><th>L (cm)</th></tr>' + rows.map((r2, i) => '<tr><td>' + (i + 1) + '</td><td>' + r2.f + '</td><td>' + (r2.L * 100).toFixed(1) + '</td></tr>').join('') + '</table>' +
      (rows.length >= 2 ? '<p class="res">ใช้สองแถวล่าสุด: λ = 2(L₂ − L₁) = <b>' + (2 * Math.abs(rows[rows.length - 1].L - rows[rows.length - 2].L) * 100).toFixed(1) + ' cm</b> → v = fλ = <b>' + (rows[rows.length - 1].f * 2 * Math.abs(rows[rows.length - 1].L - rows[rows.length - 2].L)).toFixed(1) + ' m/s</b></p>' : '<p class="hint">หาตำแหน่งที่ดังที่สุดอีกตำแหน่ง แล้วบันทึก</p>')
      : '<p class="hint">ค่อย ๆ เลื่อนความยาวลำอากาศ ดูมาตรความดัง เมื่อดังที่สุดให้กด “บันทึกตำแหน่งนี้” ทำสองตำแหน่งที่อยู่ถัดกัน</p>';
  }
  drawTb();
  const stop = loop(dt => {
    t += dt;
    const v = 331 + 0.6 * T, lam = v / f, k = res(L, lam);
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const tx = W * 0.32, tw = 54, top = 40, bot = H - 20, len = bot - top, sc = len / 1.0;
    // หลอด
    ctx.fillStyle = 'rgba(148,163,184,.15)'; ctx.fillRect(tx - tw / 2, top, tw, len); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(tx - tw / 2, top, tw, len);
    const wy = top + L * sc; ctx.fillStyle = 'rgba(37,99,235,.35)'; ctx.fillRect(tx - tw / 2 + 1, wy, tw - 2, bot - wy);
    // ส้อมเสียง
    ctx.strokeStyle = C.mute; ctx.lineWidth = 5; const vib = Math.sin(t * 60) * 1.5; ctx.beginPath(); ctx.moveTo(tx - 10 + vib, top - 34); ctx.lineTo(tx - 10 + vib, top - 6); ctx.moveTo(tx + 10 - vib, top - 34); ctx.lineTo(tx + 10 - vib, top - 6); ctx.stroke();
    // ซองคลื่นนิ่ง (การกระจัด) ในลำอากาศ: บัพที่ผิวน้ำ
    const Lp = L * sc; ctx.strokeStyle = PINK; ctx.lineWidth = 2; ctx.globalAlpha = 0.3 + 0.7 * k;
    for (const sgn of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= Lp; i++) { const y = wy - i, A = Math.abs(Math.sin(TAU * (i / sc) / lam)) * (tw / 2 - 4) * (0.35 + 0.65 * k); i ? ctx.lineTo(tx + sgn * A, y) : ctx.moveTo(tx + sgn * A, y); } ctx.stroke(); }
    ctx.globalAlpha = 1;
    // ไม้บรรทัด
    font(ctx, 11); ctx.fillStyle = C.mute; for (let c = 0; c <= 100; c += 10) { const y = top + c / 100 * sc; ctx.fillRect(tx + tw / 2 + 4, y, c % 50 ? 6 : 12, 1); ctx.fillText(c + ' cm', tx + tw / 2 + 20, y + 4); }
    // มาตรความดัง
    const mx = W * 0.62, mw = W * 0.3; font(ctx, 13, 600); ctx.fillStyle = C.ink; ctx.fillText('ความดังที่ได้ยิน', mx, 60);
    ctx.fillStyle = '#E2E8F0'; ctx.fillRect(mx, 70, mw, 22); ctx.fillStyle = PINK; ctx.fillRect(mx, 70, mw * (0.05 + 0.95 * k), 22);
    // กราฟความดังกับ L
    const gy0 = 130, gh = 150; ctx.strokeStyle = C.grid; ctx.strokeRect(mx, gy0, mw, gh);
    ctx.strokeStyle = PINK; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i <= 200; i++) { const Lx = 0.05 + 0.9 * i / 200, y = gy0 + gh - res(Lx, lam) * (gh - 10); i ? ctx.lineTo(mx + i / 200 * mw, y) : ctx.moveTo(mx, y); } ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(mx + (L - 0.05) / 0.9 * mw, gy0 + gh - k * (gh - 10), 5, 0, TAU); ctx.fill();
    font(ctx, 11); ctx.fillStyle = C.mute; ctx.fillText('L = 5 cm', mx, gy0 + gh + 14); ctx.textAlign = 'right'; ctx.fillText('95 cm', mx + mw, gy0 + gh + 14); ctx.textAlign = 'left';
    rd.innerHTML = '<span>L = <b>' + (L * 100).toFixed(1) + '</b> cm</span><span>ความดัง <b>' + Math.round(k * 100) + '%</b></span>' + (k > 0.9 ? '<span class="pulse">สั่นพ้อง! เสียงดังที่สุด</span>' : '') + '<span>v ตามทฤษฎี = <b>' + v.toFixed(1) + '</b> m/s</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 19) บีต ---------- */
function beats(box) {
  const cv = canvas(box, 300), ctl = controls(box), rd = readout(box);
  let f1 = 440, f2 = 444, t = 0;
  slider(ctl, 'ความถี่เสียงที่ 1', 400, 480, 0.5, f1, 'Hz', x => { f1 = x; });
  slider(ctl, 'ความถี่เสียงที่ 2', 400, 480, 0.5, f2, 'Hz', x => { f2 = x; });
  btn(ctl, '▶ ฟังเสียงที่ 1', () => tone([f1], 'sine', 2, 0.15));
  btn(ctl, '▶ ฟังเสียงที่ 2', () => tone([f2], 'sine', 2, 0.15));
  btn(ctl, '▶ ฟังพร้อมกัน 4 วินาที', () => tone([f1, f2], 'sine', 4, 0.3), 'pri');
  const stop = loop(dt => {
    t += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const x0 = 20, w = W - 40, fb = Math.abs(f1 - f2);
    const span = fb > 0.05 ? 3 / fb : 3; // แสดง 3 รอบบีต (วินาทีจริง)
    const fbar = 16 / (fb > 0.05 ? 1 / fb : 1) ; // ความถี่พาหะในกราฟ: 16 ลูกคลื่นต่อหนึ่งบีต
    const g1 = fbar + (f1 - f2) / 2, g2 = fbar - (f1 - f2) / 2;
    const rows2 = [[H * 0.18, tt => Math.sin(TAU * g1 * tt), C.x, 'เสียงที่ 1 (' + f1 + ' Hz)', 22], [H * 0.42, tt => Math.sin(TAU * g2 * tt), C.violet, 'เสียงที่ 2 (' + f2 + ' Hz)', 22], [H * 0.75, tt => Math.sin(TAU * g1 * tt) + Math.sin(TAU * g2 * tt), PINK, 'ผลรวม', 26]];
    rows2.forEach(([cy, fn, col, lab, amp]) => {
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 + w, cy); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let i = 0; i <= w; i++) { const tt = i / w * span; const y = cy - fn(tt) * amp; i ? ctx.lineTo(x0 + i, y) : ctx.moveTo(x0 + i, y); } ctx.stroke();
      font(ctx, 12, 600); ctx.fillStyle = col; ctx.fillText(lab, x0, cy - amp - 8);
    });
    const cy = H * 0.75;
    ctx.strokeStyle = 'rgba(23,33,58,.55)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2;
    for (const sg of [1, -1]) { ctx.beginPath(); for (let i = 0; i <= w; i++) { const tt = i / w * span; const y = cy - sg * 2 * Math.abs(Math.cos(Math.PI * (g1 - g2) * tt)) * 26; i ? ctx.lineTo(x0 + i, y) : ctx.moveTo(x0 + i, y); } ctx.stroke(); }
    ctx.setLineDash([]);
    const ph = (t % span) / span; ctx.fillStyle = C.ink; ctx.fillRect(x0 + ph * w, cy - 60, 1.5, 120);
    font(ctx, 11); ctx.fillStyle = C.mute; ctx.fillText('แกนเวลา 0 – ' + span.toFixed(2) + ' s (เวลาจริง) · ลูกคลื่นในกราฟวาดห่างกว่าจริงเพื่อให้มองเห็น', x0, H - 6);
    rd.innerHTML = '<span>f_บีต = |f₁ − f₂| = <b>' + fb.toFixed(1) + '</b> Hz</span><span>ได้ยินดังค่อย <b>' + fb.toFixed(1) + '</b> ครั้งต่อวินาที</span>' + (fb > 7 ? '<span>บีตเร็วเกินไป หูจะเริ่มแยกเป็นเสียงหยาบ ๆ</span>' : '') + (fb === 0 ? '<span class="pulse">ความถี่ตรงกัน ไม่มีบีต</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 20) ดอปเพลอร์ ---------- */
function doppler(box) {
  const cv = canvas(box, 340), ctl = controls(box), rd = readout(box);
  let ratio = 0.5, f = 500, t = 0, waves = [], lastEmit = 0, x = 0, run = true;
  slider(ctl, 'อัตราเร็วแหล่งกำเนิด ÷ อัตราเร็วเสียง', 0, 1.5, 0.05, ratio, '', x2 => { ratio = x2; reset(); });
  slider(ctl, 'ความถี่แหล่งกำเนิด', 200, 1000, 50, f, 'Hz', x2 => { f = x2; });
  const bp = btn(ctl, 'หยุด', () => { run = !run; bp.textContent = run ? 'หยุด' : 'เล่น'; });
  btn(ctl, '▶ ฟังเสียงที่ผู้ฟังด้านหน้าได้ยิน', () => { if (ratio < 1) tone([f / (1 - ratio)], 'sine', 1, 0.12); });
  btn(ctl, '▶ ด้านหลัง', () => tone([f / (1 + ratio)], 'sine', 1, 0.12));
  function reset() { waves = []; t = 0; lastEmit = 0; x = 0; }
  const stop = loop(dt => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const c = 90, per = 0.35, vs = ratio * c, cy = H / 2, xStart = W * 0.2;
    if (run) { t += dt; x = vs * t; if (t - lastEmit >= per) { waves.push({ x: x, t0: t }); lastEmit = t; } if (xStart + x > W - 40) reset(); }
    waves = waves.filter(w => (t - w.t0) * c < W);
    ctx.lineWidth = 1.8;
    waves.forEach(w => { const R = (t - w.t0) * c; ctx.strokeStyle = 'rgba(192,38,143,' + Math.max(0.15, 1 - R / W) + ')'; ctx.beginPath(); ctx.arc(xStart + w.x, cy, R, 0, TAU); ctx.stroke(); });
    if (ratio > 1 && x > 40) { const ang = Math.asin(1 / ratio); const L = 400; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xStart + x - L * Math.cos(ang), cy - L * Math.sin(ang)); ctx.lineTo(xStart + x, cy); ctx.lineTo(xStart + x - L * Math.cos(ang), cy + L * Math.sin(ang)); ctx.stroke(); }
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(xStart + x, cy, 9, 0, TAU); ctx.fill();
    // ผู้ฟัง
    const ear = (px, lab) => { ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(px, cy, 12, 0, TAU); ctx.fill(); font(ctx, 12, 600); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(lab, px, cy + 32); ctx.textAlign = 'left'; };
    ear(W - 50, 'ผู้ฟังด้านหน้า'); ear(50, 'ผู้ฟังด้านหลัง');
    const ff = ratio < 1 ? f / (1 - ratio) : Infinity, fb = f / (1 + ratio);
    rd.innerHTML = '<span>v<sub>s</sub>/v = <b>' + ratio.toFixed(2) + '</b></span><span>ด้านหน้าได้ยิน <b>' + (isFinite(ff) ? ff.toFixed(0) + ' Hz' : '—') + '</b> (แหลมขึ้น)</span><span>ด้านหลังได้ยิน <b>' + fb.toFixed(0) + ' Hz</b> (ทุ้มลง)</span>' + (ratio >= 1 ? '<span class="pulse">เร็วกว่าเสียง: เกิดคลื่นกระแทก (โซนิกบูม)</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* =================== บทที่ 13 ไฟฟ้าสถิต =================== */
const POS = '#E11D48', NEG = '#2563EB', AMB = '#B8860B';
function chargeBall(ctx, x, y, R, q, label) {
  const col = q > 0 ? POS : q < 0 ? NEG : '#94A3B8';
  const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, col);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
  font(ctx, Math.max(11, R * 0.55), 800); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label != null ? label : (q > 0 ? '+' : q < 0 ? '−' : '0'), x, y + R * 0.2); ctx.textAlign = 'left';
}

/* ---------- 21) แรงคูลอมบ์ ---------- */
function coulomb(box) {
  const cv = canvas(box, 260), ctl = controls(box), rd = readout(box);
  let q1 = 3, q2 = -2, rc = 20;
  const s1 = slider(ctl, 'ประจุ q₁', -6, 6, 1, q1, 'µC', x => { q1 = x; });
  const s2 = slider(ctl, 'ประจุ q₂', -6, 6, 1, q2, 'µC', x => { q2 = x; });
  slider(ctl, 'ระยะห่าง r', 5, 50, 1, rc, 'cm', x => { rc = x; });
  btn(ctl, 'แตะกันแล้วแยก', () => { const m = (q1 + q2) / 2; q1 = q2 = m; s1.set(m); s2.set(m); }, 'pri');
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const cy = H / 2, sc = (W - 160) / 50, x1 = W / 2 - rc * sc / 2, x2 = W / 2 + rc * sc / 2;
    const F = 9e9 * Math.abs(q1 * q2) * 1e-12 / Math.pow(rc / 100, 2), rep = q1 * q2 > 0;
    const R1 = 14 + Math.abs(q1) * 2.5, R2 = 14 + Math.abs(q2) * 2.5;
    ray(ctx, x1, cy + 44, x2, cy + 44, C.mute, 1); font(ctx, 12); ctx.fillStyle = C.mute; ctx.textAlign = 'center'; ctx.fillText('r = ' + rc + ' cm', W / 2, cy + 60); ctx.textAlign = 'left';
    if (F > 0) { const L = Math.min(120, 18 + Math.log10(1 + F * 10) * 30); const d = rep ? 1 : -1;
      arrow(ctx, x1 - d * R1, cy, x1 - d * (R1 + L), cy, C.a, 4); arrow(ctx, x2 + d * R2, cy, x2 + d * (R2 + L), cy, C.a, 4); }
    chargeBall(ctx, x1, cy, R1, q1, (q1 > 0 ? '+' : '') + q1); chargeBall(ctx, x2, cy, R2, q2, (q2 > 0 ? '+' : '') + q2);
    rd.innerHTML = '<span>F = kq₁q₂/r² = <b>' + (F >= 0.01 ? F.toFixed(2) : F.toExponential(2)) + '</b> N</span><span>' + (q1 * q2 === 0 ? 'ไม่มีแรง (มีประจุเป็นศูนย์)' : rep ? 'แรง<b>ผลัก</b> (ประจุชนิดเดียวกัน)' : 'แรง<b>ดูด</b> (ประจุต่างชนิด)') + '</span><span>ประจุรวม q₁ + q₂ = <b>' + (q1 + q2) + '</b> µC</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 22) เส้นสนามไฟฟ้า ---------- */
function efield(box, opt) {
  const cv = canvas(box, 420), ctl = controls(box), rd = readout(box);
  let Q = [], drag = null, dirty = true, showVec = true, probe = null, cache = null;
  function preset(p) {
    if (p === 'plates') { Q = []; for (let i = 0; i < 9; i++) { Q.push({ x: 0.12 + i * 0.095, y: 0.14, q: -1 }); Q.push({ x: 0.12 + i * 0.095, y: 0.86, q: 1 }); } }
    else if (p === 'like') Q = [{ x: 0.35, y: 0.5, q: 2 }, { x: 0.65, y: 0.5, q: 2 }];
    else Q = [{ x: 0.35, y: 0.5, q: 2 }, { x: 0.65, y: 0.5, q: -2 }];
    dirty = true; probe = null;
  }
  preset((opt && opt.preset) || 'dipole');
  btn(ctl, '+ เพิ่มประจุบวก', () => { Q.push({ x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6, q: 1 }); dirty = true; });
  btn(ctl, '− เพิ่มประจุลบ', () => { Q.push({ x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6, q: -1 }); dirty = true; });
  btn(ctl, 'ขั้วคู่ (+ −)', () => preset('dipole')); btn(ctl, 'ประจุบวกสองตัว', () => preset('like')); btn(ctl, 'แผ่นขนาน', () => preset('plates'));
  const bv = btn(ctl, 'ลูกศรสนาม', () => { showVec = !showVec; bv.classList.toggle('on', showVec); dirty = true; }, 'on');
  btn(ctl, 'ล้างทั้งหมด', () => { Q = []; dirty = true; probe = null; });
  const Ef = (x, y) => { let ex = 0, ey = 0; for (const c of Q) { const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy + 1e-6, r = Math.sqrt(r2); ex += c.q * dx / (r2 * r); ey += c.q * dy / (r2 * r); } return [ex, ey]; };
  const pt = e => { const r = cv.c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.c.style.touchAction = 'none';
  cv.c.addEventListener('pointerdown', e => { const [x, y] = pt(e); const { W, H } = cv; let best = null, bd = 1e9; Q.forEach(c => { const d = Math.hypot((c.x - x) * W, (c.y - y) * H); if (d < bd) { bd = d; best = c; } }); if (best && bd < 24) { drag = best; cv.c.setPointerCapture(e.pointerId); } else { probe = [x, y]; } });
  cv.c.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e); drag.x = Math.max(0.03, Math.min(0.97, x)); drag.y = Math.max(0.03, Math.min(0.97, y)); dirty = true; });
  cv.c.addEventListener('pointerup', () => { drag = null; });
  function lines(W, H) {
    const out = []; const src = Q.filter(c => c.q > 0).length ? Q.filter(c => c.q > 0) : Q.filter(c => c.q < 0); const dir = Q.some(c => c.q > 0) ? 1 : -1;
    src.forEach(c => { const n = 10 * Math.abs(c.q) > 16 ? 16 : 10 + 3 * (Math.abs(c.q) - 1); for (let k = 0; k < n; k++) { const a = TAU * k / n; let x = c.x + Math.cos(a) * 0.018, y = c.y + Math.sin(a) * 0.018 * W / H; const path = [[x, y]];
      for (let s = 0; s < 900; s++) { let [ex, ey] = Ef(x, y); ey *= 1; const m = Math.hypot(ex * W, ey * H) || 1; x += dir * ex * W / m * 0.004; y += dir * ey * H / m * 0.004 * W / H; path.push([x, y]); if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) break; if (Q.some(o => o !== c && Math.hypot((o.x - x) * W, (o.y - y) * H) < 8)) break; }
      out.push(path); } });
    return out;
  }
  const stop = loop(() => {
    const { ctx, W, H } = cv;
    if (dirty || !cache || cache.W !== W) { cache = { W, lines: lines(W, H) }; dirty = false; }
    ctx.clearRect(0, 0, W, H);
    if (showVec) { for (let gx = 0.04; gx < 1; gx += 0.06) for (let gy = 0.05; gy < 1; gy += 0.08) { const [ex, ey] = Ef(gx, gy); const m = Math.hypot(ex, ey); if (!m) continue; const L = 9, a = Math.min(1, Math.log10(1 + m) / 2.5); ctx.globalAlpha = 0.25 + 0.55 * a; arrow(ctx, gx * W - ex / m * L / 2, gy * H - ey / m * L / 2, gx * W + ex / m * L / 2, gy * H + ey / m * L / 2, AMB, 1.5); } ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(23,33,58,.75)'; ctx.lineWidth = 1.4;
    cache.lines.forEach(p => { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x * W, y * H) : ctx.moveTo(x * W, y * H)); ctx.stroke(); const m = Math.floor(p.length / 2); if (p.length > 12) { const [x1, y1] = p[m], [x2, y2] = p[m + 2]; arrow(ctx, x1 * W, y1 * H, x2 * W + (x2 - x1) * W * 3, y2 * H + (y2 - y1) * H * 3, 'rgba(23,33,58,.75)', 1.4); } });
    Q.forEach(c => chargeBall(ctx, c.x * W, c.y * H, 12, c.q));
    let info = '<span>ลากประจุเพื่อย้ายตำแหน่ง · แตะที่ว่างเพื่อวัดสนาม</span>';
    if (probe) { const [ex, ey] = Ef(probe[0], probe[1]); const scl = 9e9 * 1e-6 / Math.pow(W > 0 ? 1 : 1, 2); const mag = Math.hypot(ex * 1, ey * H / W) * 9e9 * 1e-6; ctx.strokeStyle = C.v; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(probe[0] * W, probe[1] * H, 6, 0, TAU); ctx.stroke(); const m2 = Math.hypot(ex, ey) || 1; arrow(ctx, probe[0] * W, probe[1] * H, probe[0] * W + ex / m2 * 36, probe[1] * H + ey / m2 * 36, C.v, 3); info = '<span style="color:' + C.v + '">ที่จุดวัด E ≈ <b>' + mag.toExponential(2) + '</b> N/C (ประจุแต่ละลูก 1 µC, กว้างทั้งภาพ 1 m)</span>'; }
    rd.innerHTML = '<span>ประจุ ' + Q.length + ' ตัว</span>' + info;
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 23) อนุภาคในแผ่นโลหะขนาน ---------- */
function cathode(box) {
  const cv = canvas(box, 320), ctl = controls(box), rd = readout(box);
  let V = 10, d = 2, v0 = 8, top = 1, t = 0;
  slider(ctl, 'ความต่างศักย์ระหว่างแผ่น V', 0, 60, 1, V, 'V', x => { V = x; });
  slider(ctl, 'ระยะห่างแผ่น d', 1, 4, 0.1, d, 'cm', x => { d = x; });
  slider(ctl, 'อัตราเร็วเริ่มต้น v₀', 2, 12, 0.5, v0, '× 10⁶ m/s', x => { v0 = x; });
  btn(ctl, 'สลับขั้วแผ่น', () => { top = -top; });
  const stop = loop(dt => {
    t += dt;
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const Lp = 0.10, Ls = 0.12, x0 = 30, sc = (W - 70) / (Lp + Ls), cy = H / 2, sy = (H / 2 - 40) / (0.03);
    const E = V / (d / 100), a = top * 1.6e-19 * E / 9.1e-31, vx = v0 * 1e6; // a เป็นบวก = ขึ้น (อิเล็กตรอนเบนเข้าหาแผ่นบวก)
    const half = d / 200;
    // แผ่น
    const py = half * sy; ctx.fillStyle = top > 0 ? POS : NEG; ctx.fillRect(x0, cy - py - 8, Lp * sc, 8); ctx.fillStyle = top > 0 ? NEG : POS; ctx.fillRect(x0, cy + py, Lp * sc, 8);
    font(ctx, 14, 800); ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ctx.fillText(top > 0 ? '+' : '−', x0 + 10 + i * Lp * sc / 6, cy - py - 1); ctx.fillText(top > 0 ? '−' : '+', x0 + 10 + i * Lp * sc / 6, cy + py + 7); }
    for (let i = 1; i < 6; i++) arrow(ctx, x0 + i * Lp * sc / 6, cy + (top > 0 ? -py + 4 : py - 4), x0 + i * Lp * sc / 6, cy + (top > 0 ? py - 4 : -py + 4), 'rgba(184,134,11,.5)', 1.5);
    // จอ
    const xs = x0 + (Lp + Ls) * sc; ctx.fillStyle = '#CBD5E1'; ctx.fillRect(xs, 20, 8, H - 40);
    // แนวการเคลื่อนที่
    let hit = null, yExit = 0, vyExit = 0, pts = [];
    const tp = Lp / vx;
    for (let i = 0; i <= 120; i++) { const tt = tp * i / 120, x = vx * tt, y = 0.5 * a * tt * tt; if (Math.abs(y) >= half) { hit = x; break; } pts.push([x, y]); }
    if (!hit) { yExit = 0.5 * a * tp * tp; vyExit = a * tp; const yS = yExit + vyExit / vx * Ls; pts.push([Lp + Ls, yS]); }
    ctx.strokeStyle = NEG; ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach(([x, y], i) => { const X = x0 + x * sc, Y = cy - y * sy; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
    // อนุภาควิ่ง
    const tot = pts.length - 1, k = Math.floor((t * 40) % (tot + 20)); if (k <= tot) { const [x, y] = pts[k] || pts[tot]; chargeBall(ctx, x0 + x * sc, cy - y * sy, 7, -1, ''); }
    ctx.fillStyle = C.ink; ctx.fillRect(4, cy - 10, 22, 20); font(ctx, 11); ctx.fillStyle = C.mute; ctx.fillText('ปืนอิเล็กตรอน', 4, cy + 26);
    rd.innerHTML = '<span>E = V/d = <b>' + E.toExponential(2) + '</b> V/m</span><span>a = eE/m = <b>' + Math.abs(a).toExponential(2) + '</b> m/s²</span>' + (hit ? '<span class="pulse">ชนแผ่นที่ระยะ ' + (hit * 100).toFixed(1) + ' cm</span>' : '<span>ออกจากแผ่นเบนไป <b>' + (Math.abs(yExit) * 1000).toFixed(2) + '</b> mm</span><span>เบนเข้าหาแผ่น<b>บวก</b> แนวเป็นพาราโบลา</span>');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 24) การต่อตัวเก็บประจุ ---------- */
function capacitor(box) {
  const cv = canvas(box, 300), ctl = controls(box), rd = readout(box);
  let mode = 'series', C1 = 3, C2 = 6, V = 12;
  modeBar(box, [['series', 'ต่ออนุกรม'], ['parallel', 'ต่อขนาน']], mode, k => { mode = k; });
  slider(ctl, 'C₁', 1, 20, 1, C1, 'µF', x => { C1 = x; }); slider(ctl, 'C₂', 1, 20, 1, C2, 'µF', x => { C2 = x; }); slider(ctl, 'แบตเตอรี่ V', 1, 24, 1, V, 'V', x => { V = x; });
  function cap(ctx, x, y, Q, C, Vc, lab) {
    const h = 54; ctx.fillStyle = C.ink; ctx.fillRect(x - 10, y - h / 2, 5, h); ctx.fillRect(x + 5, y - h / 2, 5, h);
    const n = Math.min(8, Math.max(1, Math.round(Q / 12))); font(ctx, 12, 800);
    for (let i = 0; i < n; i++) { const yy = y - h / 2 + 6 + i * (h - 12) / Math.max(1, n - 1); ctx.fillStyle = POS; ctx.fillText('+', x - 22, yy + 4); ctx.fillStyle = NEG; ctx.fillText('−', x + 14, yy + 4); }
    font(ctx, 12, 600); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(lab + ' = ' + C + ' µF', x, y + h / 2 + 16); font(ctx, 11); ctx.fillStyle = C.mute; ctx.fillText('Q = ' + (+Q.toFixed(1)) + ' µC · V = ' + (+Vc.toFixed(2)) + ' V', x, y + h / 2 + 31); ctx.textAlign = 'left';
  }
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    let Ceq, Q1, Q2, V1, V2;
    if (mode === 'series') { Ceq = C1 * C2 / (C1 + C2); Q1 = Q2 = Ceq * V; V1 = Q1 / C1; V2 = Q2 / C2; } else { Ceq = C1 + C2; V1 = V2 = V; Q1 = C1 * V; Q2 = C2 * V; }
    const L = W * 0.12, R = W * 0.88, T = 50, B = H - 50;
    ctx.strokeStyle = C.mute; ctx.lineWidth = 2.5;
    // แบตเตอรี่ทางซ้าย
    ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, H / 2 - 16); ctx.moveTo(L, H / 2 + 16); ctx.lineTo(L, B); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(L - 18, H / 2 - 16, 36, 4); ctx.fillRect(L - 10, H / 2 + 12, 20, 4); font(ctx, 12, 700); ctx.fillText(V + ' V', L + 22, H / 2 + 5);
    if (mode === 'series') {
      ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(W * 0.4 - 10, T); ctx.moveTo(W * 0.4 + 10, T); ctx.lineTo(W * 0.65 - 10, T); ctx.moveTo(W * 0.65 + 10, T); ctx.lineTo(R, T); ctx.lineTo(R, B); ctx.lineTo(L, B); ctx.stroke();
      cap(ctx, W * 0.4, T, Q1, C1, V1, 'C₁'); cap(ctx, W * 0.65, T, Q2, C2, V2, 'C₂');
    } else {
      ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(R, T); ctx.moveTo(L, B); ctx.lineTo(R, B); ctx.moveTo(W * 0.45, T); ctx.lineTo(W * 0.45, H / 2 - 27); ctx.moveTo(W * 0.45, H / 2 + 27); ctx.lineTo(W * 0.45, B); ctx.moveTo(W * 0.75, T); ctx.lineTo(W * 0.75, H / 2 - 27); ctx.moveTo(W * 0.75, H / 2 + 27); ctx.lineTo(W * 0.75, B); ctx.stroke();
      ctx.save(); ctx.translate(W * 0.45, H / 2); ctx.rotate(Math.PI / 2); ctx.translate(-W * 0.45, -H / 2); ctx.restore();
      cap(ctx, W * 0.45, H / 2, Q1, C1, V1, 'C₁'); cap(ctx, W * 0.75, H / 2, Q2, C2, V2, 'C₂');
    }
    const U = 0.5 * Ceq * 1e-6 * V * V * 1000;
    rd.innerHTML = '<span>C รวม = <b>' + (+Ceq.toFixed(2)) + '</b> µF</span><span>Q รวม = <b>' + (+(Ceq * V).toFixed(1)) + '</b> µC</span><span>พลังงานรวม ½CV² = <b>' + (+U.toFixed(3)) + '</b> mJ</span><span>' + (mode === 'series' ? 'อนุกรม: <b>ประจุเท่ากัน</b> ความต่างศักย์แบ่งกัน' : 'ขนาน: <b>ความต่างศักย์เท่ากัน</b> ประจุแบ่งกัน') + '</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* =================== บทที่ 14 ไฟฟ้ากระแส =================== */
const GRN = '#178A45';
function meter(ctx, x, y, lab, val, unit, col) {
  ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.fill(); ctx.stroke();
  font(ctx, 15, 800); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(lab, x, y + 6);
  font(ctx, 12, 700); ctx.fillStyle = C.ink; ctx.fillText(val + ' ' + unit, x, y + 42); ctx.textAlign = 'left';
}
function bulb(ctx, x, y, P, Pmax, lab) {
  const k = Math.max(0, Math.min(1, P / (Pmax || 1)));
  if (k > 0.02) { const g = ctx.createRadialGradient(x, y, 4, x, y, 46); g.addColorStop(0, 'rgba(255,214,0,' + (0.85 * k) + ')'); g.addColorStop(1, 'rgba(255,214,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 46, 0, TAU); ctx.fill(); }
  ctx.fillStyle = k > 0.02 ? 'rgb(255,' + Math.round(240 - 40 * k) + ',' + Math.round(170 - 150 * k) + ')' : '#E2E8F0'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 15, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 5); ctx.lineTo(x - 2, y - 5); ctx.lineTo(x + 2, y + 5); ctx.lineTo(x + 6, y - 5); ctx.stroke();
  if (lab) { font(ctx, 12, 700); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(lab, x, y - 22); ctx.textAlign = 'left'; }
}

/* ---------- 25) อิเล็กตรอนในลวด ---------- */
function drift(box) {
  const cv = canvas(box, 240), ctl = controls(box), rd = readout(box);
  let I = 2, A = 1, on = true; const el2 = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5), vy: (Math.random() - 0.5) }));
  slider(ctl, 'กระแส I', 0, 10, 0.5, I, 'A', x => { I = x; });
  slider(ctl, 'พื้นที่หน้าตัด A', 0.5, 4, 0.5, A, 'mm²', x => { A = x; });
  const bo = btn(ctl, 'ปิดสนามไฟฟ้า', () => { on = !on; bo.textContent = on ? 'ปิดสนามไฟฟ้า' : 'เปิดสนามไฟฟ้า'; });
  const stop = loop(dt => {
    const v = I / (8.5e28 * A * 1e-6 * 1.6e-19) * 1000; // mm/s
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const th = Math.min(H - 60, 40 + A * 30), y0 = (H - th) / 2, x0 = 30, w = W - 60;
    ctx.fillStyle = '#FDE7C8'; ctx.fillRect(x0, y0, w, th); ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w, th);
    const drift = on ? -v * 0.05 : 0; // ขยายให้มองเห็น
    el2.forEach(p => { p.vx += (Math.random() - 0.5) * 0.8; p.vy += (Math.random() - 0.5) * 0.8; const m = Math.hypot(p.vx, p.vy); p.vx /= m; p.vy /= m; p.x += (p.vx * 0.25 + drift) * dt; p.y += p.vy * 0.25 * dt * w / th; if (p.x < 0) p.x += 1; if (p.x > 1) p.x -= 1; if (p.y < 0.05) { p.y = 0.05; p.vy *= -1; } if (p.y > 0.95) { p.y = 0.95; p.vy *= -1; } ctx.fillStyle = NEG; ctx.beginPath(); ctx.arc(x0 + p.x * w, y0 + p.y * th, 3.2, 0, TAU); ctx.fill(); });
    if (on && I > 0) { arrow(ctx, W / 2 - 60, y0 - 16, W / 2 + 60, y0 - 16, C.a, 3); font(ctx, 12, 700); ctx.fillStyle = C.a; ctx.fillText('ทิศกระแส I', W / 2 + 66, y0 - 12); arrow(ctx, W / 2 + 60, y0 + th + 16, W / 2 - 60, y0 + th + 16, NEG, 3); ctx.fillStyle = NEG; ctx.fillText('อิเล็กตรอนลอยเลื่อน', W / 2 + 66, y0 + th + 20); }
    rd.innerHTML = '<span>v = I/(neA) = <b>' + v.toFixed(3) + '</b> mm/s</span><span>อิเล็กตรอนเคลื่อนที่ไร้ทิศทางเร็วมาก แต่ลอยเลื่อนช้ามาก (ภาพขยายการลอยเลื่อนให้เห็นชัด)</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 26) กฎของโอห์ม ---------- */
function ohm(box) {
  const cv = canvas(box, 320), ctl = controls(box), rd = readout(box), tb = el('div', 'simtb'); box.appendChild(tb);
  let mode = 'iv', V = 6, comp = '10', pts = [], mat = 'นิกโครม', L = 1, A = 0.5;
  const MATS = { 'ทองแดง': 1.7e-8, 'อะลูมิเนียม': 2.8e-8, 'ทังสเตน': 5.6e-8, 'นิกโครม': 1.1e-6 };
  const box2 = el('div', 'ctl'); ctl.appendChild(box2);
  const Rof = (Vv) => { if (comp === 'lamp') { const R0 = 8; let I = Vv / R0; for (let k = 0; k < 20; k++) I = Vv / (R0 * (1 + 0.6 * I * I)); return Vv ? Vv / I : R0; } return +comp; };
  function ui() {
    box2.innerHTML = '';
    if (mode === 'iv') {
      slider(box2, 'ความต่างศักย์ V', 0, 12, 0.5, V, 'V', x => { V = x; });
      const w = el('label', 'sl'); w.innerHTML = '<span class="sll">อุปกรณ์</span><select><option value="5">ตัวต้านทาน 5 Ω</option><option value="10" selected>ตัวต้านทาน 10 Ω</option><option value="20">ตัวต้านทาน 20 Ω</option><option value="lamp">หลอดไส้ (ไม่เป็นไปตามกฎของโอห์ม)</option></select><output></output>';
      w.querySelector('select').value = comp; w.querySelector('select').addEventListener('change', e => { comp = e.target.value; pts = []; drawTb(); }); box2.appendChild(w);
      btn(box2, 'บันทึกจุด', () => { const R = Rof(V); pts.push([V / R, V]); drawTb(); }, 'pri'); btn(box2, 'ล้างกราฟ', () => { pts = []; drawTb(); });
    } else {
      const w = el('label', 'sl'); w.innerHTML = '<span class="sll">วัสดุ</span><select>' + Object.keys(MATS).map(k => '<option' + (k === mat ? ' selected' : '') + '>' + k + '</option>').join('') + '</select><output></output>';
      w.querySelector('select').addEventListener('change', e => { mat = e.target.value; }); box2.appendChild(w);
      slider(box2, 'ความยาว L', 0.5, 10, 0.5, L, 'm', x => { L = x; }); slider(box2, 'พื้นที่หน้าตัด A', 0.1, 2, 0.1, A, 'mm²', x => { A = x; });
    }
  }
  function drawTb() { tb.innerHTML = mode === 'iv' ? (pts.length ? '<p class="hint">บันทึกแล้ว ' + pts.length + ' จุด' + (pts.length >= 2 ? ' · ความชัน V/I ≈ <b>' + (pts.reduce((a, p) => a + p[0] * p[1], 0) / pts.reduce((a, p) => a + p[0] * p[0], 0)).toFixed(2) + ' Ω</b>' : '') + '</p>' : '<p class="hint">ปรับ V แล้วกด “บันทึกจุด” หลายครั้ง ดูว่าจุดเรียงเป็นเส้นตรงหรือไม่</p>') : ''; }
  modeBar(box, [['iv', 'กราฟ V–I'], ['wire', 'ความต้านทานของลวด']], 'iv', k => { mode = k; ui(); drawTb(); }); ui(); drawTb();
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const Vv = mode === 'iv' ? V : 1.5, R = mode === 'iv' ? Rof(V) : MATS[mat] * L / (A * 1e-6), I = Vv / R;
    // วงจร
    const L0 = 30, R0 = W * 0.5 - 20, T = 50, B = H - 70;
    ctx.strokeStyle = C.mute; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(L0, H / 2 - 14); ctx.lineTo(L0, T); ctx.lineTo(R0, T); ctx.lineTo(R0, B); ctx.lineTo(L0, B); ctx.lineTo(L0, H / 2 + 14); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(L0 - 16, H / 2 - 14, 32, 4); ctx.fillRect(L0 - 9, H / 2 + 10, 18, 4); font(ctx, 12, 700); ctx.fillText(Vv + ' V', L0 + 20, H / 2 + 5);
    const cx = (L0 + R0) / 2;
    if (mode === 'iv' && comp === 'lamp') bulb(ctx, cx, B, I * Vv, 20, ''); else { ctx.fillStyle = '#FDE7C8'; ctx.strokeStyle = '#B45309'; ctx.fillRect(cx - 36, B - 10, 72, 20); ctx.strokeRect(cx - 36, B - 10, 72, 20); font(ctx, 11, 700); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(mode === 'iv' ? R.toFixed(0) + ' Ω' : mat, cx, B + 4); ctx.textAlign = 'left'; }
    ctx.fillStyle = '#fff'; meter(ctx, cx, T, 'A', I.toFixed(mode === 'iv' ? 3 : 2), 'A', C.a); meter(ctx, R0, (T + B) / 2, 'V', Vv.toFixed(1), 'V', C.x);
    if (mode === 'iv') {
      const gx = W * 0.56, gw = W - gx - 20, gy = 24, gh = H - 64; const Imax = 12 / 5;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
      font(ctx, 12); ctx.fillStyle = C.ink; ctx.fillText('V (V)', gx - 4, gy - 8); ctx.fillText('I (A)', gx + gw - 30, gy + gh + 28);
      ctx.fillStyle = C.mute; [0, 4, 8, 12].forEach(v => ctx.fillText(v, gx - 18, gy + gh - v / 12 * gh + 4)); [0, 0.8, 1.6, 2.4].forEach(i => ctx.fillText(i, gx + i / Imax * gw - 6, gy + gh + 14));
      ctx.fillStyle = GRN; pts.forEach(([i, v]) => { ctx.beginPath(); ctx.arc(gx + i / Imax * gw, gy + gh - v / 12 * gh, 5, 0, TAU); ctx.fill(); });
      ctx.strokeStyle = C.v; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(gx + I / Imax * gw, gy + gh - Vv / 12 * gh, 8, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      rd.innerHTML = '<span>I = <b>' + I.toFixed(3) + '</b> A</span><span>V/I = <b>' + R.toFixed(2) + '</b> Ω</span>' + (comp === 'lamp' ? '<span>หลอดไส้ร้อนขึ้น ความต้านทานเพิ่ม กราฟจึงโค้ง</span>' : '<span>ตัวต้านทานเป็นไปตามกฎของโอห์ม กราฟเป็นเส้นตรง</span>');
    } else {
      const gx = W * 0.56, gw = W - gx - 20; font(ctx, 13, 600); ctx.fillStyle = C.ink; ctx.fillText('ลวด' + mat + ' ยาว ' + L + ' m', gx, 60);
      const thick = 4 + A * 10, len = Math.min(gw, 30 + L * (gw - 30) / 10); ctx.fillStyle = '#B45309'; ctx.fillRect(gx, 100, len, thick);
      font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText('ความหนาในภาพแทนพื้นที่หน้าตัด', gx, 100 + thick + 22);
      rd.innerHTML = '<span>R = ρL/A = <b>' + (R < 0.1 ? R.toExponential(2) : R.toFixed(3)) + '</b> Ω</span><span>ρ = <b>' + MATS[mat].toExponential(1) + '</b> Ω·m</span><span>ต่อกับ 1.5 V: I = <b>' + (I > 100 ? I.toExponential(2) : I.toFixed(3)) + '</b> A</span>';
    }
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 27) ต่อหลอดไฟ ---------- */
function resist(box) {
  const cv = canvas(box, 320), ctl = controls(box), rd = readout(box);
  let mode = 'series', R = [10, 20, 20], V = 12, out3 = false;
  modeBar(box, [['series', 'อนุกรม'], ['parallel', 'ขนาน'], ['combo', 'ผสม (1 อนุกรมกับ 2∥3)']], mode, k => { mode = k; });
  [0, 1, 2].forEach(i => slider(ctl, 'หลอด ' + (i + 1), 5, 50, 1, R[i], 'Ω', x => { R[i] = x; }));
  slider(ctl, 'แบตเตอรี่', 1, 24, 1, V, 'V', x => { V = x; });
  const bo = btn(ctl, 'ถอดหลอด 3', () => { out3 = !out3; bo.textContent = out3 ? 'ใส่หลอด 3' : 'ถอดหลอด 3'; bo.classList.toggle('on', out3); });
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const r3 = out3 ? Infinity : R[2]; let I = [0, 0, 0], Vb = [0, 0, 0], Rt;
    if (mode === 'series') { Rt = out3 ? Infinity : R[0] + R[1] + R[2]; const i = isFinite(Rt) ? V / Rt : 0; I = [i, i, out3 ? 0 : i]; Vb = [i * R[0], i * R[1], out3 ? 0 : i * R[2]]; }
    else if (mode === 'parallel') { const g = 1 / R[0] + 1 / R[1] + (out3 ? 0 : 1 / R[2]); Rt = 1 / g; I = [V / R[0], V / R[1], out3 ? 0 : V / R[2]]; Vb = [V, V, out3 ? 0 : V]; }
    else { const p = out3 ? R[1] : R[1] * R[2] / (R[1] + R[2]); Rt = R[0] + p; const i = V / Rt, vp = i * p; I = [i, vp / R[1], out3 ? 0 : vp / R[2]]; Vb = [i * R[0], vp, out3 ? 0 : vp]; }
    const P = I.map((i, k) => i * Vb[k]), Pmax = Math.max(4, V * V / 5 / 2);
    const L = 40, Rr = W - 40, T = 70, B = H - 50; ctx.strokeStyle = C.mute; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(L, H / 2 - 14); ctx.lineTo(L, T); ctx.moveTo(L, H / 2 + 14); ctx.lineTo(L, B); ctx.lineTo(Rr, B); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.fillRect(L - 16, H / 2 - 14, 32, 4); ctx.fillRect(L - 9, H / 2 + 10, 18, 4); font(ctx, 12, 700); ctx.fillText(V + ' V', L + 20, H / 2 + 5);
    const pos = [];
    if (mode === 'series') { ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(Rr, T); ctx.lineTo(Rr, B); ctx.stroke(); pos.push([W * 0.3, T], [W * 0.55, T], [W * 0.8, T]); }
    else if (mode === 'parallel') { ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(W * 0.8, T); [0.4, 0.6, 0.8].forEach(f => { ctx.moveTo(W * f, T); ctx.lineTo(W * f, B); }); ctx.moveTo(Rr, B); ctx.lineTo(W * 0.8, B); ctx.stroke(); pos.push([W * 0.4, H / 2], [W * 0.6, H / 2], [W * 0.8, H / 2]); }
    else { ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(W * 0.6, T); [0.6, 0.85].forEach(f => { ctx.moveTo(W * 0.6, T); ctx.lineTo(W * 0.85, T); ctx.moveTo(W * f, T); ctx.lineTo(W * f, B); }); ctx.moveTo(Rr, B); ctx.lineTo(W * 0.85, B); ctx.stroke(); pos.push([W * 0.32, T], [W * 0.6, H / 2 + 10], [W * 0.85, H / 2 + 10]); }
    pos.forEach(([x, y], k) => { if (k === 2 && out3) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 18, y - 18, 36, 36); font(ctx, 11); ctx.fillStyle = C.a; ctx.textAlign = 'center'; ctx.fillText('ถอดออก', x, y + 4); ctx.textAlign = 'left'; return; } bulb(ctx, x, y, P[k], Pmax, 'หลอด ' + (k + 1)); font(ctx, 11); ctx.fillStyle = C.mute; ctx.textAlign = 'center'; ctx.fillText(I[k].toFixed(2) + ' A · ' + Vb[k].toFixed(1) + ' V', x, y + 34); ctx.textAlign = 'left'; });
    rd.innerHTML = '<span>R รวม = <b>' + (isFinite(Rt) ? Rt.toFixed(2) : '∞') + '</b> Ω</span><span>กระแสจากแบตเตอรี่ = <b>' + (isFinite(Rt) ? (V / Rt).toFixed(2) : '0') + '</b> A</span>' + P.map((p, k) => '<span>P' + (k + 1) + ' = <b>' + p.toFixed(2) + '</b> W</span>').join('') + (out3 && mode === 'series' ? '<span class="pulse">อนุกรม: ถอดหลอดหนึ่ง วงจรเปิด ทุกหลอดดับ</span>' : '');
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 28) ค่าไฟในบ้าน ---------- */
function bill(box) {
  const ctl = controls(box), rd = readout(box), tb = el('div', 'simtb'); box.insertBefore(tb, ctl);
  const APPS = [['หลอดไฟ LED 5 ดวง', 50, 6], ['พัดลม', 60, 8], ['ทีวี', 120, 4], ['ตู้เย็น (ทำงานจริงราวครึ่งวัน)', 150, 12], ['หม้อหุงข้าว', 700, 1], ['เครื่องปรับอากาศ 12,000 BTU', 1100, 8], ['กาต้มน้ำ', 1500, 0.3], ['เตารีด', 1000, 0.5], ['คอมพิวเตอร์', 200, 3], ['ชาร์จโทรศัพท์', 15, 3]];
  let hrs = APPS.map(a => a[2]), rate = 4.5;
  slider(ctl, 'ค่าไฟต่อหน่วย (ประมาณ)', 3, 6, 0.1, rate, 'บาท', x => { rate = x; draw(); });
  function draw() {
    tb.innerHTML = '<table class="tb sm"><tr><th>เครื่องใช้ไฟฟ้า</th><th>กำลัง (W)</th><th>ชั่วโมง/วัน</th><th>หน่วย/เดือน</th><th>บาท/เดือน</th></tr>' + APPS.map((a, i) => { const k = a[1] * hrs[i] * 30 / 1000; return '<tr><td style="text-align:left">' + a[0] + '</td><td>' + a[1] + '</td><td><input type="range" min="0" max="24" step="0.5" value="' + hrs[i] + '" data-i="' + i + '" style="width:110px;accent-color:var(--c)"> ' + hrs[i] + '</td><td>' + k.toFixed(1) + '</td><td>' + (k * rate).toFixed(0) + '</td></tr>'; }).join('') + '</table>';
    tb.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => { hrs[+inp.dataset.i] = +inp.value; draw(); }));
    const tot = APPS.reduce((s, a, i) => s + a[1] * hrs[i] * 30 / 1000, 0); const top = APPS.map((a, i) => [a[0], a[1] * hrs[i] * 30 / 1000]).sort((x, y) => y[1] - x[1])[0];
    rd.innerHTML = '<span>รวม <b>' + tot.toFixed(1) + '</b> หน่วย (kWh) ต่อเดือน</span><span>ค่าไฟประมาณ <b>' + (tot * rate).toFixed(0) + '</b> บาท</span><span>กินไฟมากที่สุด: <b>' + top[0] + '</b></span><span class="hint">ค่าไฟจริงคิดอัตราก้าวหน้าและมีค่า Ft กับค่าบริการ ตัวเลขนี้เป็นค่าประมาณ</span>';
  }
  draw();
  return () => {};
}

/* ---------- 29) แรงเคลื่อนไฟฟ้าและความต้านทานภายใน ---------- */
function emf(box) {
  const cv = canvas(box, 320), ctl = controls(box), rd = readout(box);
  let E = 6, r = 1, R = 5, n = 1, par = false, pts = [];
  const sE = slider(ctl, 'E ของแต่ละก้อน', 1.5, 12, 0.5, E, 'V', x => { E = x; pts = []; });
  slider(ctl, 'r ของแต่ละก้อน', 0.1, 4, 0.1, r, 'Ω', x => { r = x; pts = []; });
  slider(ctl, 'ตัวต้านทานภายนอก R', 0.5, 30, 0.5, R, 'Ω', x => { R = x; });
  slider(ctl, 'จำนวนก้อน', 1, 4, 1, n, 'ก้อน', x => { n = x; pts = []; });
  const bp = btn(ctl, 'ต่ออนุกรม', () => { par = !par; bp.textContent = par ? 'ต่อขนาน' : 'ต่ออนุกรม'; pts = []; });
  btn(ctl, 'บันทึกจุด', () => { const Et = par ? E : n * E, rt = par ? r / n : n * r, I = Et / (R + rt); pts.push([I, Et - I * rt]); }, 'pri');
  const stop = loop(() => {
    const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const Et = par ? E : n * E, rt = par ? r / n : n * r, I = Et / (R + rt), Vt = Et - I * rt;
    // แบตเตอรี่
    const bx = 30, by = 60; for (let k = 0; k < n; k++) { const x = par ? bx : bx + k * 46, y = par ? by + k * 40 : by; ctx.fillStyle = '#334155'; ctx.fillRect(x, y, 40, 24); ctx.fillStyle = GRN; ctx.fillRect(x + 40, y + 7, 5, 10); font(ctx, 10, 700); ctx.fillStyle = '#fff'; ctx.fillText(E + 'V', x + 6, y + 16); }
    font(ctx, 12); ctx.fillStyle = C.mute; ctx.fillText(par ? 'ต่อขนาน: E รวม = E, r รวม = r/n' : 'ต่ออนุกรม: E รวม = nE, r รวม = nr', 30, 30);
    meter(ctx, 80, H - 120, 'A', I.toFixed(2), 'A', C.a); meter(ctx, 190, H - 120, 'V', Vt.toFixed(2), 'V', C.x);
    font(ctx, 12); ctx.fillStyle = C.ink; ctx.fillText('R = ' + R + ' Ω', 260, H - 116);
    // กราฟ V–I
    const gx = W * 0.5, gw = W - gx - 20, gy = 24, gh = H - 64, Imax = Et / rt, Vmax = Math.max(Et, 1) * 1.1;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    font(ctx, 12); ctx.fillText('V ขั้ว (V)', gx - 4, gy - 8); ctx.fillText('I (A)', gx + gw - 30, gy + gh + 28);
    const X = i => gx + i / Imax * gw * 0.95, Y = v => gy + gh - v / Vmax * gh;
    ctx.strokeStyle = 'rgba(23,138,69,.4)'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(Et)); ctx.lineTo(X(Imax), Y(0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.mute; ctx.fillText('E = ' + Et.toFixed(1), gx + 6, Y(Et) - 6); ctx.fillText(Imax.toFixed(1), X(Imax) - 10, gy + gh + 14);
    ctx.fillStyle = GRN; pts.forEach(([i, v]) => { ctx.beginPath(); ctx.arc(X(i), Y(v), 5, 0, TAU); ctx.fill(); });
    ctx.strokeStyle = C.v; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(I), Y(Vt), 8, 0, TAU); ctx.stroke();
    let fit = ''; if (pts.length >= 2) { const n2 = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n2, my = pts.reduce((a, p) => a + p[1], 0) / n2; let sxy = 0, sxx = 0; pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }); const m = sxx ? sxy / sxx : 0; fit = '<span class="res">จากกราฟ: E ≈ <b>' + (my - m * mx).toFixed(2) + '</b> V, r ≈ <b>' + (-m).toFixed(2) + '</b> Ω</span>'; }
    rd.innerHTML = '<span>I = E/(R + r) = <b>' + I.toFixed(3) + '</b> A</span><span>V = E − Ir = <b>' + Vt.toFixed(3) + '</b> V</span><span>' + (pts.length < 2 ? 'เปลี่ยน R แล้วบันทึกอย่างน้อย 2 จุด' : '') + '</span>' + fit;
  });
  return () => { stop(); cv.ro.disconnect(); };
}

/* ---------- 30) โซลาร์เซลล์ ---------- */
function solar(box) {
  const cv = canvas(box, 280), ctl = controls(box), rd = readout(box);
  let n = 8, S = 1000, eff = 20, hrs = 4.5, rate = 4.5, Ap = 2;
  slider(ctl, 'จำนวนแผง (แผงละ 2 m²)', 1, 20, 1, n, 'แผง', x => { n = x; });
  slider(ctl, 'ความเข้มแสง', 200, 1000, 50, S, 'W/m²', x => { S = x; });
  slider(ctl, 'ประสิทธิภาพ', 10, 25, 1, eff, '%', x => { eff = x; });
  slider(ctl, 'ชั่วโมงแดดเต็มที่ต่อวัน', 2, 7, 0.5, hrs, 'h', x => { hrs = x; });
  slider(ctl, 'ค่าไฟต่อหน่วย', 3, 6, 0.1, rate, 'บาท', x => { rate = x; });
  let t = 0;
  const stop = loop(dt => {
    t += dt; const { ctx, W, H } = cv; ctx.clearRect(0, 0, W, H);
    const P = n * Ap * S * eff / 100, kwh = P * hrs / 1000;
    ctx.fillStyle = '#E0F2FE'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#BBF7D0'; ctx.fillRect(0, H - 40, W, 40);
    const sx = 70, sy = 60, sr = 20 + S / 100; ctx.fillStyle = 'rgba(255,214,0,' + (0.4 + S / 2000) + ')'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + t * 0.3; ray(ctx, sx + Math.cos(a) * (sr + 6), sy + Math.sin(a) * (sr + 6), sx + Math.cos(a) * (sr + 18), sy + Math.sin(a) * (sr + 18), 'rgba(234,179,8,.8)', 3); }
    const hx = W * 0.35, hw = W * 0.5, hy = H - 40, wallH = 90; ctx.fillStyle = '#F8FAFC'; ctx.fillRect(hx, hy - wallH, hw, wallH); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(hx, hy - wallH, hw, wallH);
    ctx.fillStyle = '#7C2D12'; ctx.beginPath(); ctx.moveTo(hx - 20, hy - wallH); ctx.lineTo(hx + hw / 2, hy - wallH - 80); ctx.lineTo(hx + hw + 20, hy - wallH); ctx.fill();
    const cols = Math.min(n, 10), rows2 = Math.ceil(n / 10); for (let k = 0; k < n; k++) { const c2 = k % 10, r2 = Math.floor(k / 10); const px = hx + 6 + c2 * (hw / 2 - 10) / 10, py = hy - wallH - 12 - c2 * 7.2 - r2 * 18; if (c2 >= 10) continue; ctx.fillStyle = '#1E3A8A'; ctx.save(); ctx.translate(px, py); ctx.rotate(-0.55); ctx.fillRect(0, 0, (hw / 2 - 10) / 10 + 4, 14); ctx.strokeStyle = '#93C5FD'; ctx.strokeRect(0, 0, (hw / 2 - 10) / 10 + 4, 14); ctx.restore(); }
    rd.innerHTML = '<span>พื้นที่ ' + (n * Ap) + ' m² · กำลังสูงสุด P = <b>' + (P / 1000).toFixed(2) + '</b> kW</span><span>ผลิตได้ <b>' + kwh.toFixed(1) + '</b> หน่วย/วัน · <b>' + (kwh * 30).toFixed(0) + '</b> หน่วย/เดือน</span><span>ประหยัดค่าไฟประมาณ <b>' + (kwh * 30 * rate).toFixed(0) + '</b> บาท/เดือน</span>';
  });
  return () => { stop(); cv.ro.disconnect(); };
}

G.PQSIM = { circle, xva, spring, pendulum, resonance, waveTypes, string, superpos, ripple, spectrum, optics, raymirror, snell, optic, colormix, echo, decibel, tube, beats, doppler, coulomb, efield, cathode, capacitor, drift, ohm, resist, bill, emf, solar };
})(window);
