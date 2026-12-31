/* ============ Mercato Vivo — interfaccia (parte A: base, mercato, scheda titolo) ============ */
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const F = M.f;
let G = null;
const ui = { exc: -1, tab: 'mer', cls: 's', q: '', sort: 'cap', sec: -1, sub: -1, reg: -1, fz: {}, page: 1, run: false, speed: 1, fin: 'am', sheets: [], lastDay: -1, cloud: null, uid: null, rank: null };
const cl = v => v > 0 ? 'up' : v < 0 ? 'dn' : 'mut';
const clzr = (v, d) => Math.abs(v) < .5 * Math.pow(10, -(d + 2)) ? 'mut' : cl(v); /* percentuale mostrata con d decimali: se arrotonda a 0 niente rosso/verde */
const sgn = (v, d) => `<span class="${cl(v)}">${F.pct(v, d === undefined ? 1 : d)}</span>`;
const eur = v => F.eur(v);
const SV = { mer: '<path d="M3 17l5-6 4 3 8-9"/><path d="M15 5h5v5"/>', por: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18"/>', imp: '<path d="M4 21V9l8-5 8 5v12M9 21v-6h6v6"/>', fin: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>', sfi: '<path d="M8 4h8v5a4 4 0 01-8 0zM6 5H3v2a3 3 0 003 3M18 5h3v2a3 3 0 01-3 3M12 13v4M8 21h8M10 17h4"/>', men: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/>' };
const TABS = [['mer', 'Mercato'], ['por', 'Portafoglio'], ['imp', 'Imprese'], ['fin', 'Finanza'], ['sfi', 'Sfida'], ['men', 'Menu']];

/* ---------- toast e sheet ---------- */
function fundExpo(gid) { return G.fundExpo(gid); }
function expoHtml(gid) {
  const E = fundExpo(gid); if (!E) return '';
  const bars = (L, flag) => { const top = L.slice(0, 8), rest = L.slice(8).reduce((p, q) => p + q[1], 0); if (rest > .0005) top.push(['Altri', rest]); const mx = top[0] ? top[0][1] : 1; return top.map(([n, v]) => `<div class="li" style="cursor:default;display:block;padding:6px 0"><div class="row" style="justify-content:space-between;gap:8px"><span class="sp">${flag ? (n === 'Non attribuibile' || n === 'Altri' ? '🌐' : M.flag(n)) + ' ' : ''}${esc(n)}</span><b class="num">${F.pc(v, 1)}</b></div><div style="height:4px;border-radius:2px;background:var(--bd,#8884);margin-top:4px"><div style="height:4px;border-radius:2px;width:${Math.max(2, v / mx * 100).toFixed(1)}%;background:var(--ac,#4a8)"></div></div></div>`).join(''); };
  return `<h3>Esposizione per paese</h3><div class="card" style="padding:2px 12px">${bars(E.ct, true)}</div><h3>Esposizione per settore</h3><div class="card" style="padding:2px 12px">${bars(E.sec, false)}</div><div class="note">Esposizione diretta ai titoli in portafoglio; per i prodotti che contengono altri fondi si guarda dentro uno di essi.</div>`;
}

function toast(t, err) {
  let box = document.getElementById('toasts'); if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  for (const x of box.children) if (x.textContent === t) { x.remove(); }
  const e = document.createElement('div'); e.className = 'toast' + (err ? ' err' : ''); e.textContent = t; e.onclick = () => e.remove(); box.appendChild(e);
  while (box.children.length > 2) box.firstChild.remove();
  setTimeout(() => e.remove(), err ? 3200 : 1900);
}
function res(r, okMsg) { if (!r.ok) toast(r.msg || 'Operazione non riuscita', true); else if (okMsg) toast(okMsg); return r.ok; }
function openSheet(title, build, o) {
  o = o || {}; const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="sheet ${o.wide ? 'wide' : ''}"><div class="sh-h"><h2>${title}</h2><button class="x" data-home aria-label="Home" style="font-size:16px">⌂</button><button class="x" data-x>✕</button></div><div class="sh-b"></div></div>`;
  const sh = { ov, body: $('.sh-b', ov), title, live: null, render() { const sc = this.body.scrollTop; this.body.innerHTML = build(this); this.body.scrollTop = sc; if (o.after) o.after(this); }, close() { ov.remove(); ui.sheets = ui.sheets.filter(x => x !== this); if (o.onclose) o.onclose(); } };
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) { sh.close(); return; } });
  document.body.appendChild(ov); ui.sheets.push(sh); sh.render(); return sh;
}
const topSheet = () => ui.sheets[ui.sheets.length - 1];

/* ---------- grafici ---------- */
function chartSVG(v, o) {
  o = o || {}; const W = 600, H = o.h || 200, pl = 6, pr = 52, pt = 10, pb = 18; if (v.length < 2) return '<svg class="chart" viewBox="0 0 600 ' + H + '"></svg>';
  let lo = Infinity, hi = -Infinity; for (const x of (o.v2 ? v.concat(o.v2) : v)) { if (x < lo) lo = x; if (x > hi) hi = x; } if (o.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); } if (hi - lo < 1e-9) { hi += 1; lo -= 1; } const pad = (hi - lo) * .06; lo -= pad; hi += pad;
  const n = v.length, X = i => pl + (W - pl - pr) * i / (n - 1), Y = x => pt + (H - pt - pb) * (1 - (x - lo) / (hi - lo));
  const up = v[n - 1] >= v[0]; const col = o.col || (up ? 'var(--up)' : 'var(--dn)');
  const step = Math.max(1, Math.floor(n / 240)); let d = ''; for (let i = 0; i < n; i += step) d += (d ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v[i]).toFixed(1); d += 'L' + X(n - 1).toFixed(1) + ' ' + Y(v[n - 1]).toFixed(1);
  const area = d + `L${X(n - 1).toFixed(1)} ${H - pb}L${pl} ${H - pb}Z`;
  let g = ''; for (let k = 0; k < 4; k++) { const val = lo + (hi - lo) * k / 3, y = Y(val); g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1" stroke-dasharray="${k ? '3 4' : ''}"/><text x="${W - pr + 5}" y="${y + 3}">${(o.fy || F.px)(val)}</text>`; }
  let zl = ''; if (o.zero) zl = `<line x1="${pl}" x2="${W - pr}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mut)" stroke-width="1"/>`;
  let base = ''; if (o.base !== undefined && o.base > lo && o.base < hi) base = `<line x1="${pl}" x2="${W - pr}" y1="${Y(o.base)}" y2="${Y(o.base)}" stroke="var(--ac)" stroke-width="1" stroke-dasharray="5 4"/>`;
  let l2 = ''; if (o.v2) { let d2 = ''; const v2 = o.v2; for (let i = 0; i < n; i += step) d2 += (d2 ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v2[i]).toFixed(1); l2 = `<path d="${d2}" fill="none" stroke="var(--ac)" stroke-width="1.6" stroke-dasharray="4 3"/>`; }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" data-n="${n}"><defs><linearGradient id="gf${o.id || 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>${g}${zl}${base}<path d="${area}" fill="url(#gf${o.id || 0})"/>${l2}<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><g class="cur" style="display:none"><line y1="${pt}" y2="${H - pb}" stroke="var(--ink)" stroke-width="1"/><circle r="4" fill="${col}" stroke="var(--bg)" stroke-width="2"/></g></svg>`;
}
function mountChart(el, v, dates, o) {
  o = o || {}; if (v.length < 3) { el.innerHTML = '<div class="note" style="text-align:center;padding:22px 0;margin:0">Il grafico si forma con il passare dei giorni.</div>'; return; }
  el.innerHTML = `<div class="row" style="justify-content:space-between;font-size:12.5px;min-height:18px"><span class="mn lab"></span><span class="mn mut dt"></span></div>` + chartSVG(v, o);
  const svg = $('svg', el), lab = $('.lab', el), dt = $('.dt', el), cur = $('.cur', svg); if (!svg || v.length < 2) return; const W = 600, H = o.h || 200, pl = 6, pr = 52, pt = 10, pb = 18; let lo = Infinity, hi = -Infinity; for (const x of (o.v2 ? v.concat(o.v2) : v)) { if (x < lo) lo = x; if (x > hi) hi = x; } if (o.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); } if (hi - lo < 1e-9) { hi += 1; lo -= 1; } const pad = (hi - lo) * .06; lo -= pad; hi += pad;
  const fm = o.fv || F.px; const idle = () => { lab.innerHTML = `${fm(v[v.length - 1])} ${o.nopct ? '' : `<span class="${cl(v[v.length - 1] - v[0])}">${F.pct(v[0] ? v[v.length - 1] / v[0] - 1 : 0, 1)}</span>`}`; dt.textContent = dates ? 'dal ' + M.fmtDate(dates[0]) : ''; cur.style.display = 'none'; }; idle();
  const mv = e => { const r = svg.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W; let i = Math.round((x - pl) / (W - pl - pr) * (v.length - 1)); i = Math.max(0, Math.min(v.length - 1, i)); const cx = pl + (W - pl - pr) * i / (v.length - 1), cy = pt + (H - pt - pb) * (1 - (v[i] - lo) / (hi - lo)); cur.style.display = ''; $('line', cur).setAttribute('x1', cx); $('line', cur).setAttribute('x2', cx); const c = $('circle', cur); c.setAttribute('cx', cx); c.setAttribute('cy', cy); lab.innerHTML = fm(v[i]) + ` <span class="${cl(v[i] - v[0])}">${F.pct(v[0] ? v[i] / v[0] - 1 : 0, 1)}</span>`; dt.textContent = dates ? M.fmtDate(dates[i]) : ''; };
  svg.addEventListener('pointerdown', e => { mv(e); svg.setPointerCapture && svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') mv(e); });
  svg.addEventListener('pointerup', idle); svg.addEventListener('pointerleave', idle); svg.addEventListener('pointercancel', idle);
}
function bars(vals, o) { // istogramma semplice con negativi
  o = o || {}; const n = vals.length; if (!n) return ''; const W = 600, H = o.h || 120; let mx = 0; for (const x of vals) mx = Math.max(mx, Math.abs(x)); if (mx === 0) mx = 1; const bw = (W - 8) / n; let s = `<svg class="chart" style="height:${H}px" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="var(--line)"/>`;
  vals.forEach((x, i) => { const h = Math.abs(x) / mx * (H / 2 - 4); s += `<rect x="${4 + i * bw + 1}" width="${Math.max(1, bw - 2)}" y="${x >= 0 ? H / 2 - h : H / 2}" height="${h}" fill="${x >= 0 ? 'var(--up)' : 'var(--dn)'}" rx="1.5"/>`; }); return s + '</svg>';
}

/* ---------- utilità di mercato ---------- */
const CLS = { s: 'Azioni', c: 'Materie prime', x: 'Cripto', b: 'Obbligazioni', e: 'ETF', m: 'Fondi', u: 'Miei fondi', p: 'Mie quotate' };
const dayRet = g => G.w.ret(g, 1);
function assetSub(g) {
  const w = G.w, a = w.A[g], c = M.cls(g); if (!a) return '';
  if (c === 's') return `${a.tk} · ${M.EXCH[a.ex].city} · ${M.SECT[w.sec[g]].n} · ${M.subName(w.sec[g], w.sub[g])}`;
  if (c === 'i') return `${a.cty} · indice`;
  if (c === 'y') return `${a.u > 1 ? a.u : 1} ${a.tk} in euro · 1 € = ${F.px(1 / w.fxL[a.cu])} ${a.tk}`;
  if (c === 'b') return `${a.ct || ''}${a.rat ? ' · rating ' + (w.bondOf(g).def ? 'D' : a.rat) : ''} · scad. ${w.bondOf(g).my} (${M.f.n1(w.bondOf(g).T)}A)`; if (c === 'c') return `${a.tk} · ${a.unit || ''}`; if (c === 'x') return a.tk;
  if (c === 'p') return a.tk + ' · tua società' + (a.ex !== undefined && M.EXCH[a.ex] ? ' · ' + M.EXCH[a.ex].city : ''); const f = w.fundMap[g]; return f ? `${a.tk} · TER ${F.n2(f.ter)}%${f.dist ? ' · distribuisce ' + (({ 12: 'ogni mese', 4: 'ogni trimestre', 2: 'ogni semestre', 1: 'ogni anno' })[f.dist] || '') : ''}${f.orph ? ' · ex ' + (f.orphFirm || 'tuo') : f.owner === 'player' ? ' · tuo' : ''}` : a.tk;
}
const idxLvl = g => { const v = G.w.lvl(g); return v >= 1000 ? F.n0(v) : F.n2(v); };
const useLoc = () => ui.loc !== false;
const fxQ = (g, p) => { const a = G.w.A[g], x = (p === undefined ? G.w.PX[g] : p) * a.u; return '€' + (x >= 1 ? F.n2(x) : F.n2(x).length < 5 ? F.px(x) : F.px(x)); };
function pxStr(g) {
  const w = G.w, c = M.cls(g); if (c === 'i') return idxLvl(g); if (c === 'y') return fxQ(g); if (c === 'b') return F.n2(w.locPx(g));
  if (c === 's' && useLoc()) { const cu = w.cur_[g]; if (cu !== M.EURI) return M.CUR[cu].s + F.px(w.locPx(g)); } return F.px(w.PX[g]);
}
function eqLine(g) {
  const w = G.w, c = M.cls(g); if (c === 'y') return `1 € = ${F.px(1 / w.fxL[w.A[g].cu])} ${w.A[g].tk}`;
  const cu = c === 's' || c === 'b' ? w.curOf(g) : M.EURI; if (cu === M.EURI || (c === 's' && !useLoc())) return c === 's' && cu !== M.EURI ? `Quotata in ${M.CUR[cu].k} · 1 € = ${F.px(1 / w.fxL[cu])} ${M.CUR[cu].k}` : '';
  return c === 'b' ? `Prezzo in ${M.CUR[cu].k} ogni 100 · ≈ €${F.px(w.PX[g])} · 1 € = ${F.px(1 / w.fxL[cu])} ${M.CUR[cu].k}` : `≈ €${F.px(w.PX[g])} · 1 € = ${F.px(1 / w.fxL[cu])} ${M.CUR[cu].k}`;
}
function locSeries(g, n) {
  const w = G.w, c = M.cls(g), ser = w.series(g, n); let cu = M.EURI; if ((c === 's' && useLoc()) || c === 'b') cu = w.curOf(g);
  if (c === 'y') { const u = w.A[g].u; return { v: ser.v.map(x => x * u), d: ser.d, fv: x => '€' + F.px(x) }; }
  if (cu === M.EURI) return { v: ser.v, d: ser.d, fv: c === 'b' ? F.n2 : F.px };
  const fx = w.series(w.fxg[cu], n), m = Math.min(ser.v.length, fx.v.length), o1 = ser.v.length - m, o2 = fx.v.length - m, v = [], d = [];
  for (let i = 0; i < m; i++) { v.push(ser.v[o1 + i] / fx.v[o2 + i]); d.push(ser.d[o1 + i]); }
  const sy = c === 's' ? M.CUR[cu].s : ''; return { v, d, fv: x => sy + (c === 'b' ? F.n2(x) : F.px(x)) };
}
function stars(n) { return '<span class="stars">' + '★'.repeat(n) + '<span class="mut">' + '★'.repeat(5 - n) + '</span></span>'; }
function assetRow(g, extra) {
  const w = G.w, a = w.A[g]; if (!a) return ''; const dr = dayRet(g); const c = M.cls(g);
  const price = pxStr(g);
  const pos = G.p.pos[g]; const pn = pos ? `<span class="tag ${pos.q < 0 ? 'ins' : 'me'}">${pos.q < 0 ? 'short' : 'in portaf.'}</span>` : '';
  return `<button class="li" data-asset="${g}"><div class="t"><b>${pn}${esc(a.name)}</b><small>${esc(assetSub(g))}</small></div><div class="p"><b class="num">${price}</b><span class="num" style="font-size:12.5px">${extra !== undefined ? `<span class="mut">${extra}</span> · ` : ''}<span class="${clzr(dr, extra !== undefined ? 1 : 2)}">${F.pct(dr, extra !== undefined ? 1 : 2)}</span></span></div></button>`;
}
function stockMetric(g, k) {
  const w = G.w; switch (k) {
    case 'day': return F.pct(w.ret(g, 1), 2); case '1m': return F.pct(w.ret(g, 21), 1); case '1y': return F.pct(w.ret(g, 252), 1);
    case 'st': return g < M.NS ? '★'.repeat(G.stockStar(g)) : ''; case 'pe': return w.eps[g] > 0 ? 'PE ' + F.n1(w.PX[g] / w.eps[g]) : 'in perdita'; case 'div': return F.pc(w.yieldOf(g), 1) + ' div';
    default: return F.big(w.capM(g) * 1e6);
  }
}
function listFor(cls) {
  const w = G.w; const out = [];
  const add = (lo, hi) => { for (let g = lo; g < hi; g++) if (w.A[g] && !w.A[g].closed && !(w.fundMap[g] && w.fundMap[g].closed)) out.push(g); };
  if (cls === 's') { for (let g = 0; g < M.NS; g++) if (w.alive[g]) out.push(g); for (const c of G.p.companies) if (c.listed) out.push(c.gid); }
  else if (cls === 'c') add(...M.RANGE.C); else if (cls === 'x') add(M.RANGE.X[0], M.RANGE.X[0] + 60); else if (cls === 'b') { add(...M.RANGE.B); add(...M.RANGE.G); add(M.RANGE.X[0] + 60, M.RANGE.X[1]); } else if (cls === 'i') add(...M.RANGE.I); else if (cls === 'y') add(...M.RANGE.Y); else if (cls === 'e') { add(...M.RANGE.E); add(...M.RANGE.Z); add(...M.RANGE.Z3); add(...M.RANGE.Z5); if (M.RANGE.Z7) add(...M.RANGE.Z7); if (M.RANGE.Z8) add(...M.RANGE.Z8); } else if (cls === 'm') { add(...M.RANGE.F); add(...M.RANGE.Z2); add(...M.RANGE.Z4); add(...M.RANGE.Z6); add(...M.RANGE.U); }
  else if (cls === 'w') for (const g of G.p.watch) if (w.A[g]) out.push(g);
  return out;
}
function catMetric(x, sort, cls) {
  const m = x.m || {}, f1 = (v, d) => (v * 100).toFixed(d === undefined ? 1 : d).replace('.', ',') + '%';
  if (cls === 'e' || cls === 'm') { const st = m.star ? m.star + '★' : ''; if (sort === 'pe') return m.pe && m.pe < 900 ? 'P/E ' + m.pe.toFixed(1).replace('.', ',') : 'P/E —'; if (sort === 'ter') return 'costo ' + (m.ter ? m.ter.toFixed(2).replace('.', ',') + '%' : '—'); if (sort === 'r') return '1a ' + f1(x.r12); if (sort === 'vol') return 'rischio ' + f1(m.vol, 0); if (sort === 'yld') return m.yld ? 'reddito ' + f1(m.yld) : 'non distribuisce'; return st + (m.ter ? ' · ' + m.ter.toFixed(2).replace('.', ',') + '%' : ''); }
  if (cls === 'b') { if (sort === 'cpn') return 'ced. ' + (m.cpn || 0).toFixed(2).replace('.', ',') + '%'; if (sort === 'T') return (m.T || 0).toFixed(1).replace('.', ',') + ' anni'; if (sort === 'r') return '1a ' + f1(x.r12); return m.ytm >= 0 ? 'rend. ' + m.ytm.toFixed(2).replace('.', ',') + '%' : 'default'; }
  return '1a ' + f1(x.r12);
}
function viewMarket() {
  const w = G.w; let h = `<div class="chips">${[['r', '🔬 Ricerca'], ['s', 'Azioni'], ['bo', 'Borse'], ['i', 'Indici'], ['y', 'Valute'], ['c', 'Materie prime'], ...(G.w.sc && G.w.sc.noCrypto ? [] : [['x', 'Cripto']]), ['b', 'Obbligazioni'], ['e', 'ETF'], ['m', 'Fondi'], ['w', '★ Preferiti'], ['mc', 'Macro'], ['n', 'Notizie']].map(([k, n]) => `<button class="chip ${ui.cls === k ? 'on' : ''}" data-cls="${k}">${n}</button>`).join('')}</div>`;
  if (ui.cls === 'r') return h + viewResearch();
  if (ui.cls === 'n') return h + viewNews();
  if (ui.cls === 'mc') return h + viewMacro();
  if (ui.cls === 'bo') return h + viewExchanges();
  if (ui.cls === 's' || ui.cls === 'e' || !ui.cls) h += ppMarket();
  if (ui.cls === 's') h += `<button class="btn ghost blk" data-scr style="margin-bottom:8px">🔎 Screener dettagliato</button>`;
  h += `<div class="row" style="margin-bottom:8px"><input class="inp" id="q" placeholder="Cerca nome o ticker…" value="${esc(ui.q)}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" style="text-transform:uppercase">`;
  if (ui.cls === 's') h += `<select class="inp" id="sort" style="width:auto;flex:none"><option value="cap">Capitaliz.</option><option value="day">Oggi</option><option value="1m">1 mese</option><option value="1y">1 anno</option><option value="st">Rating</option><option value="pe">PE</option><option value="div">Dividendo</option><option value="3m">3 mesi</option><option value="6m">6 mesi</option></select>`;
  if (ui.cls === 'i' || ui.cls === 'w' || ui.cls === 'y') h += `<select class="inp" id="sort2" style="width:auto;flex:none"><option value="">Ordine</option><option value="1y"${ui.sort2 === '1y' ? ' selected' : ''}>Rendimento 1 anno</option><option value="1m"${ui.sort2 === '1m' ? ' selected' : ''}>1 mese</option>${ui.cls !== 'y' ? `<option value="pe"${ui.sort2 === 'pe' ? ' selected' : ''}>P/E</option>` : ''}</select>`;
  h += '</div>';
  if (ui.cls === 's') { const nk = [ui.sec, ui.sub, ui.reg, ui.exc].filter(x => x >= 0).length; h += `<details class="card" id="mkf" style="margin-bottom:8px;padding:8px 12px"${nk || ui.mkf ? ' open' : ''}><summary style="cursor:pointer"><b>Settore, area e borsa</b>${nk ? ` <span class="mut">· ${nk} attiv${nk > 1 ? 'i' : 'o'}</span>` : ''}</summary><div class="row" style="margin:8px 0"><select class="inp" id="sec"><option value="-1">Tutti i settori</option>${M.SECT.map((s, i) => `<option value="${i}">${s.n}</option>`).join('')}</select><select class="inp" id="sub"><option value="-1">${ui.sec >= 0 ? 'Tutti i sottosettori' : 'Sottosettore (scegli prima il settore)'}</option>${ui.sec >= 0 ? M.SUBS[ui.sec].map((s, i) => `<option value="${i}">${s}</option>`).join('') : ''}</select></div><div class="row" style="margin-bottom:8px"><select class="inp" id="reg"><option value="-1">Tutte le aree</option>${M.REG.map((s, i) => `<option value="${i}">${s.n}</option>`).join('')}</select></div><div class="row" style="margin-bottom:8px"><select class="inp" id="exc"><option value="-1">Tutte le borse (${M.EXCH.length})</option>${(() => { const cn = {}; for (let g = 0; g < M.NS; g++) { if (!w.alive[g]) continue; if (ui.reg >= 0 && w.reg_[g] !== ui.reg) continue; if (ui.sec >= 0 && w.sec[g] !== ui.sec) continue; if (ui.sec >= 0 && ui.sub >= 0 && w.sub[g] !== ui.sub) continue; cn[w.exch[g]] = (cn[w.exch[g]] || 0) + 1; } return M.EXCH.map((s, i) => [s, i]).filter(([s, i]) => cn[i] || i === ui.exc).map(([s, i]) => `<option value="${i}">${s.n} · ${M.f.n0(cn[i] || 0)} titoli</option>`).join(''); })()}</select></div></details>`; post.push(() => { const e = $('#mkf'); if (e) e.addEventListener('toggle', () => { ui.mkf = e.open; }); }); }
  if (ui.cls === 's') { const Z = ui.fz || {};
    const zs = (k, lab, o) => `<div style="flex:1;min-width:42%"><small class="mut" style="display:block;margin:0 0 3px">${lab}</small><select class="inp" data-fz="${k}" style="height:38px">${o.map(([v, n]) => `<option value="${v}"${(Z[k] || '') === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div>`;
    const zi = (k, lab) => `<div style="flex:1;min-width:42%"><small class="mut" style="display:block;margin:0 0 3px">${lab}</small><input class="inp num" type="number" min="0" step="any" inputmode="decimal" data-fz="${k}" value="${esc(Z[k] || '')}" placeholder="—" style="height:38px"></div>`;
    const nz = Object.values(Z).filter(Boolean).length;
    h += `<details class="card" style="margin-bottom:8px;padding:8px 12px"${nz ? ' open' : ''}><summary style="cursor:pointer"><b>Filtri avanzati</b>${nz ? ` <span class="mut">· ${nz} attivi</span>` : ''}</summary><div class="note" style="margin:6px 0">La fase del ciclo non viene mostrata: i filtri sul comportamento dei settori la fanno emergere dai prezzi.</div><div class="row" style="flex-wrap:wrap;gap:8px">${zs('ph', 'Comportamento dei settori', [['', 'Tutte le azioni'], ['up', 'Settori premiati dal mercato'], ['dn', 'Settori in difficoltà'], ['dif', 'Solo difensive'], ['cic', 'Solo cicliche']])}${zs('cap', 'Capitalizzazione', M.CAPB.map(b => [b[0], b[0] ? b[1] : 'Tutte']))}${zi('cmin', 'Cap. minima (mld €)')}${zi('cmax', 'Cap. massima (mld €)')}${zs('tr', 'Tendenza 3 mesi', [['', 'Qualsiasi'], ['up', 'In salita (oltre +5%)'], ['dn', 'In discesa (sotto −5%)'], ['fl', 'Stabile (±5%)']])}${zs('pe', 'Valutazione (P/E)', [['', 'Qualsiasi'], ['l', 'Bassa (fino a 12)'], ['m', 'Media (12–25)'], ['h', 'Alta (oltre 25)'], ['n', 'In perdita']])}${zs('dv', 'Dividendo', [['', 'Qualsiasi'], ['1', 'Almeno 1%'], ['3', 'Almeno 3%'], ['5', 'Almeno 5%']])}${zs('gr', 'Crescita utili', [['', 'Qualsiasi'], ['h', 'Alta'], ['l', 'Bassa']])}${zs('rt', 'Rating', [['', 'Qualsiasi'], ['3', '★3 o più'], ['4', '★4 o più'], ['5', '★5']])}${zs('ry', 'Rendimento 1 anno', [['', 'Qualsiasi'], ['p20', 'Oltre +20%'], ['p10', 'Oltre +10%'], ['p0', 'Positivo'], ['n0', 'Negativo'], ['n10', 'Sotto −10%'], ['n25', 'Sotto −25%']])}</div>${nz ? '<button class="btn ghost sm" data-fzreset="1" style="margin-top:8px">✕ Azzera i filtri avanzati</button>' : ''}</details>`; }
  if (ui.cls === 's') { const nf = (ui.sec >= 0 ? 1 : 0) + (ui.sub >= 0 ? 1 : 0) + (ui.reg >= 0 ? 1 : 0) + (ui.exc >= 0 ? 1 : 0) + Object.values(ui.fz || {}).filter(Boolean).length + (ui.q.trim() ? 1 : 0); if (nf) h += `<button class="btn ghost sm" style="margin-bottom:8px" data-mkreset="1">✕ Azzera i filtri (${nf} attiv${nf === 1 ? 'o' : 'i'})</button>`; }
  const CATM = { e: 'etf', m: 'fund', b: 'bond', c: 'cmd', x: 'cry' }; let mcat = null, mx = null; const catRow = {};
  if (CATM[ui.cls]) {
    ui.mfs = ui.mfs || {}; const MF = ui.mfs[ui.cls] || (ui.mfs[ui.cls] = { sort: ui.cls === 'e' || ui.cls === 'm' ? 'star' : 'def', dir: 0, f1: '', f2: '', sub: 'corpb' });
    mcat = ui.cls === 'b' ? MF.sub : CATM[ui.cls]; mx = MF;
    const SO = M.ASORT[mcat] || [], cur = SO.find(x => x[0] === MF.sort) || SO[0], ed = MF.dir || (cur ? cur[2] : 1), FL = M.ACF[mcat] || [];
    const sel = (key, lab, opts, val) => `<div><small class="mut" style="display:block;margin:0 0 3px">${lab}</small><select class="inp" data-mf="${key}" style="height:40px">${opts.map(([v, n]) => `<option value="${esc(v)}"${(val || '') === v ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
    if (ui.cls === 'b') h += `<div class="chips" style="margin-bottom:8px"><button class="chip ${MF.sub === 'govb' ? 'on' : ''}" data-mfsub="govb">Titoli di Stato</button><button class="chip ${MF.sub === 'corpb' ? 'on' : ''}" data-mfsub="corpb">Societarie</button></div>`;
    if (SO.length) h += `<div class="grid2" style="margin-bottom:8px;align-items:end">${sel('sort', 'Ordina per', SO.map(([k, n]) => [k, n]), MF.sort)}${MF.sort !== 'def' && MF.sort !== 'n' ? `<button class="btn ghost" style="height:40px" data-mfdir="1">${ed > 0 ? '↑ Dal più basso' : '↓ Dal più alto'}</button>` : '<span></span>'}</div>`;
    if (FL.length) h += `<div class="grid2" style="margin-bottom:8px">${FL.map(F2 => sel(F2.k, F2.n, F2.o, MF[F2.k])).join('')}</div>`;
    if ((mcat === 'etf' || mcat === 'fund') && G.issuers) { const kd = mcat === 'etf' ? 'e' : 'm', rm = G.ratingMap(), op = [['', 'Tutte']]; const L = G.issuers().map(R => ({ R, n: G.issuerFunds(R.id).filter(g => { const f = G.w.fundMap[g]; return f && f.kind === kd; }).length })).filter(x => x.n > 0).sort((x, y) => x.R.n.localeCompare(y.R.n, 'it')); const live = G.p.am && G.p.am.riv ? G.p.am.riv : null; if (G.p.am && G.p.am.funds.some(g => G.w.fundMap[g] && G.w.fundMap[g].kind === kd)) op.push(['me', 'La tua società']); for (const x of L) { const lv = live && live.find(y => y.id === x.R.id); op.push([String(x.R.id), (lv ? lv.n : x.R.n) + ' · ' + '★'.repeat(rm[x.R.id] || 3) + ' · ' + x.n + (M.ISST && M.ISST[x.R.t] ? ' · ' + M.ISST[x.R.t].toLowerCase() : '')]); } h += `<div class="grid2" style="margin-bottom:8px">${sel('f5', 'Rating società', [['', 'Tutti'], ['3', '★3+'], ['4', '★4+'], ['5', '★5']], MF.f5)}${sel('f6', 'Società emittente', op, MF.f6)}${mcat === 'fund' && G.w.ext >= 10 ? sel('f7', 'Tipo di prodotto', [['', 'Tutti'], ['fc', 'Fondi comuni'], ['ul', 'Polizze unit-linked'], ['gs', 'Gestioni separate'], ['fp', 'Fondi pensione']], MF.f7) : ''}</div>`; }
    if (MF.f1 || MF.f2 || MF.f3 || MF.f4 || MF.f5 || MF.f6 || MF.f7 || MF.f8 || MF.fy) h += `<button class="btn ghost sm" style="margin-bottom:8px" data-mfreset="1">✕ Azzera i filtri</button>`;
  }
  let ids = mcat ? (() => { const L = G.advCatalog(mcat, { sort: mx.sort, dir: mx.dir, f1: mx.f1, f2: mx.f2, f3: mx.f3, f4: mx.f4, f5: mx.f5, f6: mx.f6, f7: mx.f7, f8: mx.f8, fy: mx.fy }); for (const x of L) catRow[x.g] = x; return L.map(x => x.g); })() : listFor(ui.cls); const q = ui.q.trim().toLowerCase();
  if (q) ids = ids.filter(g => { const a = w.A[g]; return a.name.toLowerCase().includes(q) || a.tk.toLowerCase().includes(q); });
  if (ui.cls === 's') {
    if (ui.sec >= 0) ids = ids.filter(g => g >= M.RANGE.P[0] ? M.CTYPES[G.p.companies.find(c => c.gid === g).type].sec === ui.sec : w.sec[g] === ui.sec);
    if (ui.sec >= 0 && ui.sub >= 0) ids = ids.filter(g => g < M.NS && w.sub[g] === ui.sub);
    if (ui.reg >= 0) ids = ids.filter(g => g < M.NS && w.reg_[g] === ui.reg);
    if (ui.exc >= 0) ids = ids.filter(g => g < M.NS && w.exch[g] === ui.exc);
    { const Z = ui.fz || {}; if (Object.values(Z).some(Boolean)) { const SE = Z.ph === 'up' || Z.ph === 'dn' ? M.Res.sectors(G).S : null;
      ids = ids.filter(g => { if (g >= M.NS) return false; const S = M.SECT[w.sec[g]]; const cp = w.capM(g);
        if (Z.ph === 'dif' && S.beta > .85) return false; if (Z.ph === 'cic' && S.beta < 1.0) return false;
        if (Z.ph === 'up' && SE[w.sec[g]].vc < .5) return false; if (Z.ph === 'dn' && SE[w.sec[g]].vc >= 0) return false;
        if (!M.capOk(cp, Z.cap, Z.cmin, Z.cmax)) return false;
        if (Z.tr) { const r = w.ret(g, 63); if (Z.tr === 'up' && r <= .05) return false; if (Z.tr === 'dn' && r >= -.05) return false; if (Z.tr === 'fl' && Math.abs(r) > .05) return false; }
        if (Z.pe) { const pe = w.eps[g] > 0 ? w.PX[g] / w.eps[g] : 999; if (Z.pe === 'l' && pe > 12) return false; if (Z.pe === 'm' && (pe <= 12 || pe > 25)) return false; if (Z.pe === 'h' && (pe <= 25 || pe === 999)) return false; if (Z.pe === 'n' && pe !== 999) return false; }
        if (Z.dv) { const dy = w.yieldOf(g) * 100; if (dy < +Z.dv) return false; }
        if (Z.rt && G.stockStar(g) < +Z.rt) return false;
        if (Z.ry) { const r = w.ret(g, 252); if (Z.ry === 'p20' && r < .2) return false; if (Z.ry === 'p10' && r < .1) return false; if (Z.ry === 'p0' && r <= 0) return false; if (Z.ry === 'n0' && r >= 0) return false; if (Z.ry === 'n10' && r > -.1) return false; if (Z.ry === 'n25' && r > -.25) return false; }
        if (Z.gr) { const gg = w.gt[g] + S.g; if (Z.gr === 'h' && gg < .07) return false; if (Z.gr === 'l' && gg >= .045) return false; }
        return true; }); } }
    const key = { cap: g => g < M.NS ? w.capM(g) : G.capOfListed(g), day: g => w.ret(g, 1), '1m': g => w.ret(g, 21), '1y': g => w.ret(g, 252), '3m': g => w.ret(g, 63), '6m': g => w.ret(g, 126), st: g => g < M.NS ? G.stockStar(g) + w.ret(g, 252) * .001 : 0, pe: g => g < M.NS ? (w.eps[g] > 0 ? -(w.PX[g] / w.eps[g]) : -1e9) : -1e9, div: g => g < M.NS ? w.yieldOf(g) : 0 }[ui.sort];
    const sc = new Map(ids.map(g => [g, key(g)])); ids.sort((a, b) => sc.get(b) - sc.get(a));
  } else if (ui.cls === 'i' || ui.cls === 'y') ids.sort((x, y) => x - y);
  if ((ui.cls === 'i' || ui.cls === 'w' || ui.cls === 'y') && ui.sort2) { const s2 = ui.sort2, kf = g => s2 === 'pe' ? (() => { const p = G.peOf(g); return p === null ? 1e9 : p; })() : -w.ret(g, s2 === '1y' ? 252 : 21); const sc2 = new Map(ids.map(g => [g, kf(g)])); ids.sort((a, b) => sc2.get(a) - sc2.get(b) || a - b); }

  if ((ui.cls === 'e' || ui.cls === 'm') && G.p.am && G.p.am.funds && G.p.am.funds.length) { const kd = ui.cls === 'e' ? 'e' : 'm', mine = G.p.am.funds.filter(g => { const f = w.fundMap[g]; return f && !f.closed && f.kind === kd && ids.includes(g); }); if (mine.length) { const ms = new Set(mine); ids = mine.concat(ids.filter(g => !ms.has(g))); } }
  const tot = ids.length, lim = ui.page * 50; const shown = ids.slice(0, lim);
  if (ui.cls === 'x' && typeof cryptoBar === 'function') h += cryptoBar();
  h += (ui.cls === 'y' ? `<div class="note">Comprare una valuta significa tenerla: guadagni se si rafforza sull'euro e perdi se si indebolisce. Le azioni, le obbligazioni, le materie prime e le cripto estere risentono dello stesso cambio. Il dollaro e il franco di solito salgono nei crolli, le valute emergenti scendono.</div><div class="card"><div class="row"><span class="sp"><b>Euro (EUR)</b><small class="mut"> · valuta di conto</small></span><b class="num">${eur(G.p.cash)}</b></div><div class="note" style="margin:4px 0 6px">L'euro è la valuta in cui tieni la liquidità: compri euro cambiando i saldi esteri, e lo investi in ETF e fondi monetari in euro.</div><div class="row" style="gap:6px">${(() => { const t = w.funds.filter(f => f.kind === 'e' && !f.closed && M.fundKind(f) === 'Monetario').map(f => [f.gid, w.ret(f.gid, 252)]).sort((a, b) => b[1] - a[1]).slice(0, 3); return t.length ? '</div><div class="note" style="margin:0 0 6px">Migliori ETF monetari in euro (1 anno):</div><div style="display:flex;flex-direction:column;gap:4px;margin-bottom:6px">' + t.map(([g, r]) => `<button class="btn ghost sm" data-asset="${g}" style="text-align:left">${esc(w.A[g].name)} · ${F.pct(r, 1)}</button>`).join('') + '</div><div class="row" style="gap:6px">' : ''; })()}<button class="btn ghost sm" data-eurmon>ETF monetari in euro</button><button class="btn ghost sm" data-eurfx>Cambia valute</button></div></div>` : '') + `<div class="note">${tot} ${tot === 1 ? 'strumento' : 'strumenti'}</div><div class="card list" style="padding:4px 12px">` + (shown.length ? shown.map(g => assetRow(g, ui.cls === 's' ? stockMetric(g, ui.sort) : (catRow[g] ? catMetric(catRow[g], mx.sort, ui.cls) : undefined))).join('') : '<div class="note" style="padding:14px 0">Nessun risultato. ' + (ui.cls === 'w' ? 'Aggiungi titoli ai preferiti con la stella nella scheda.' : mcat && (mx.f1 || mx.f2 || mx.f3 || mx.f4) ? (mx.f3 && mx.f3 !== 'acc' && !G.w.funds.some(f => f.dist) ? 'Questa partita è stata creata con una versione vecchia e non ha strumenti a distribuzione: iniziane una nuova per averli. ' : '') + 'Prova ad allentare un filtro o premi «Azzera i filtri».' : '') + '</div>') + '</div>';
  if (tot > lim) h += `<button class="btn ghost blk" data-more>Mostra altri (${tot - lim})</button>`;
  return h;
}
function viewNews() {
  const w = G.w; let h = `<div class="card"><div class="row"><div class="sp"><b>Quadro macro</b><div class="note" style="margin:0">Tasso BCE ${F.n2(w.pol)}% · inflazione ${F.n1(w.infl)}% · VIX ${F.n1(w.vix())}</div></div></div></div>`;
  if (w.macro && w.macro.hist.length) { const e0 = w.macro.hist[0]; h += `<button class="card" data-mac="1" style="width:100%;text-align:left;margin-top:8px"><div class="row"><div class="sp"><b>🌍 Eventi del mondo</b><div class="note" style="margin:0">Ultimo: ${esc(e0.n)} · ${w.day - e0.d} giorni fa</div></div><span class="mut">Diario ›</span></div></button>`; }
  if (w.rumorFeed.length) { h += '<h3>Voci di mercato</h3><div class="card" style="padding:4px 12px">'; for (const r of w.rumorFeed.slice(0, 8)) { const a = w.A[r.gid]; if (!a) continue; h += `<button class="news ${r.dir > 0 ? 'up' : 'dn'}" data-asset="${r.gid}" style="width:100%;text-align:left"><span class="d">${M.fmtDate(w.dates[r.day]).slice(0, 6)}</span><span class="tx">${r.dir > 0 ? 'Si dice che' : 'Girano voci negative su'} <b>${esc(a.name)}</b>${r.dir > 0 ? ' stia per ricevere buone notizie' : ''}. <span class="mut">(non verificato · ${'●'.repeat(r.str > .66 ? 3 : r.str > .33 ? 2 : 1)})</span></span></button>`; } h += '</div>'; }
  const nf = ui.nf || (ui.nf = { ex: -1, f: 'all', imp: 2 }); const mine = g => G.p.pos[g] || G.p.watch.includes(g);
  h += `<h3>Notizie</h3><div class="seg" style="margin-bottom:8px">${[['all', 'Tutte'], ['mine', 'I miei titoli']].map(([k, n]) => `<button data-nf="f:${k}" class="${nf.f === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="seg" style="margin-bottom:8px">${[[1, 'Tutte'], [2, 'Rilevanti'], [3, 'Solo grandi']].map(([k, n]) => `<button data-nf="imp:${k}" class="${nf.imp === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="chips" style="margin-bottom:8px">${[['all', 'Tutto'], ['m', 'Macro e politica'], ['s', 'Società'], ['o', 'Operazioni'], ['u', 'Utili'], ['b', 'Obbligazioni'], ['k', 'Mercati']].map(([k, n]) => `<button class="chip ${(nf.c || 'all') === k ? 'on' : ''}" data-nf="c:${k}">${n}</button>`).join('')}</div><div class="row" style="margin-bottom:8px"><select class="inp" id="nfex"><option value="-1">Tutte le borse</option>${M.EXCH.map((s, i) => `<option value="${i}" ${nf.ex === i ? 'selected' : ''}>${s.n}</option>`).join('')}</select></div>`;
  const nl = G.allNews().filter(n => n.imp >= nf.imp && (!nf.c || nf.c === 'all' || n.cat === nf.c) && (nf.f !== 'mine' || (n.gid >= 0 && mine(n.gid))) && (nf.ex < 0 || n.ex === nf.ex)).slice(0, 50);
  h += '<div class="card" style="padding:4px 12px">' + (nl.length ? nl.map(n => `<${n.gid >= 0 ? 'button data-asset="' + n.gid + '" style="width:100%;text-align:left"' : 'div'} class="news ${n.tone}"><span class="d">${M.fmtDate(w.dates[n.day]).slice(0, 6)}</span><span class="tx">${esc(n.text)}</span></${n.gid >= 0 ? 'button' : 'div'}>`).join('') : '<div class="note" style="padding:14px 0">Nessuna notizia con questi filtri.</div>') + '</div>';
  return h;
}

/* ---------- scheda strumento ---------- */
function openAsset(g) {
  if (M.cls(g) === 'i') return openIndex(g);
  const w = G.w, c = M.cls(g); const S = { range: 252, side: 'buy', eur: '', otype: '', opx: '' };
  const sh = openSheet(esc(w.A[g].name), sh => {
    const a = w.A[g], pos = G.p.pos[g], P = w.PX[g], dr = dayRet(g), fn = w.fundMap[g]; const watch = G.p.watch.includes(g);
    let h = (w.isClosed(g) ? `<div class="note" style="margin:0 0 8px;padding:8px 10px;border:1px solid var(--line,#8886);border-radius:8px">🔒 ${esc(M.EXCH[w.exch[g]].n)} è chiusa oggi per festività: prezzo fermo e acquisti/vendite sospesi.</div>` : '') + `<div class="row"><div class="sp"><div class="hero num" id="a-px">${pxStr(g)}</div><div class="num ${clzr(dr, 2)}" id="a-dr">${F.pct(dr, 2)} oggi</div><div class="note num" id="a-eq" style="margin:0">${eqLine(g)}</div></div><button class="btn ghost sm" data-watch="${g}">${watch ? '★ Preferito' : '☆ Segui'}</button></div>`;
    h += `<div class="seg" style="margin:12px 0 4px">${[[21, '1M'], [63, '3M'], [126, '6M'], [252, '1A'], [756, '3A'], [1300, 'Max']].map(([n, l]) => `<button data-rng="${n}" class="${S.range === n ? 'on' : ''}">${l}</button>`).join('')}</div><div id="a-ch"></div>`;
    h += '<div class="grid3" style="margin-top:12px">';
    const kv = (k, v) => `<div class="kv"><small>${k}</small><b class="num">${v}</b></div>`;
    const [lo, hi] = w.hiLo(g, 252);
    if (c === 's') { const dy = w.yieldOf(g); h += kv('Capitaliz.', F.big(w.capM(g) * 1e6)) + kv('PE', w.eps[g] > 0 ? F.n1(P / w.eps[g]) : 'in perdita') + kv('Dividendo', F.pc(dy, 1)) + kv('Settore', M.SECT[w.sec[g]].n) + kv('Sottosettore', M.subName(w.sec[g], w.sub[g])) + kv('Borsa', M.EXCH[a.ex].city) + kv('Min/Max 1A', F.px(lo) + '–' + F.px(hi)) + kv('Prossimi utili', evLabel(g, 'e')) + kv('Stacco cedola', evLabel(g, 'd')); h += kv('Utile/azione', F.n2(w.eps[g])) + kv('1 mese', F.pct(w.ret(g, 21), 1)) + kv('1 anno', F.pct(w.ret(g, 252), 1)); { const ti = G.typeForStock(g); if (ti >= 0 && g < M.NS) { const T = M.CTYPES[ti]; h += `<button class="opt" data-foundt="${ti}"><div class="row"><b class="sp">Fonda un'attività simile</b></div><small>${esc(T.n)} · stesso settore e sottosettore di questo titolo</small></button>`; } } }
    else if (c === 'b') { const b = w.bondOf(g); h += kv('Paese', a.ct) + (a.corp ? kv('Rating emittente', b.def ? 'D (default)' : a.rat) : kv('Rating paese', M.SRAT[w.srat[b.ct]])) + kv('Cedola', F.n2(b.c * 100) + '%') + kv('Rendimento', F.n2(w.bondYield(g)) + '%') + kv('Scadenza', b.T.toFixed(1).replace('.', ',') + ' anni') + kv('Rimborso', '100') + kv('Min/Max 1A', F.n1(lo / (b.cu === M.EURI ? 1 : w.fxL[b.cu])) + '–' + F.n1(hi / (b.cu === M.EURI ? 1 : w.fxL[b.cu]))); h += `</div><div class="note">Curva dei rendimenti ${esc(a.ct)}${a.corp ? ' (titoli di Stato)' : ''}: ${M.CT[b.ct].tn.map(t => t + 'a ' + F.n2(w.yld(b.ct, t)) + '%').join(' · ')}</div><div class="grid3" style="display:none">`; }
    else if (c === 'y') h += kv('1 mese', F.pct(w.ret(g, 21), 1)) + kv('1 anno', F.pct(w.ret(g, 252), 1)) + kv('Cambio', '1 € = ' + F.px(1 / w.fxL[a.cu]) + ' ' + a.tk) + kv('Min/Max 1A', fxQ(g, lo) + '–' + fxQ(g, hi));
    else if (c === 'c' || c === 'x') h += kv('1 mese', F.pct(w.ret(g, 21), 1)) + kv('1 anno', F.pct(w.ret(g, 252), 1)) + kv('Min/Max 1A', F.px(lo) + '–' + F.px(hi)) + (c === 'x' ? kv('Rischio', ['', 'Maggiore', 'Medio', 'Alto'][w.xTier[g - M.RANGE.X[0]]]) : kv('Unità', a.unit));
    else if (c === 'p') { const co = G.p.companies.find(x => x.gid === g); h += kv('Capitaliz.', F.big(G.capOfListed(g) * 1e6)) + kv('Tua quota', co ? F.pc((pos ? pos.q : 0) / co.sharesTot, 0) : '-') + kv('1 mese', F.pct(w.ret(g, 21), 1)); }
    else if (fn) h += kv('Commissione', F.n2(fn.ter) + '%') + kv('Rating', stars(fn.stars)) + kv('1 anno', F.pct(w.ret(g, 252), 1)) + kv('Tipo', (fn.kind === 'e' ? 'ETF indicizzato' : 'Gestito') + (fn.dist ? ' · a distribuzione' : ' · ad accumulazione')) + kv('Titoli', fn.mem.length) + kv('Min/Max 1A', F.px(lo) + '–' + F.px(hi));
    h += '</div>';
    if (a.own && typeof tokAssetRow === 'function') h += tokAssetRow(g); if (a.pb && typeof pbAssetRow === 'function') h += pbAssetRow(g);
    if (fn && (c === 'e' || c === 'm') && typeof amIssuerRow === 'function') h += amIssuerRow(g);
    if (fn && (c === 'e' || c === 'm' || c === 'u') && fn.kind !== 'i') {
      if (fn.dist && M.Res) { const R = M.Res, y = R.yieldOf(w, g), np = R.nextPay(w, g); h += `<div class="card" style="margin:8px 0"><b>💶 Distribuzione ${esc(R.FREQ[fn.dist] || '')}</b><div class="note" style="margin:4px 0 0">Reddito annuo stimato <b>${F.pc(y, 1)}</b>${np ? ' · prossimo stacco tra circa <b>' + np + '</b> giorni' : ''}. ${fn.lastDay ? 'Ultimo stacco: <b>' + F.px(fn.lastDiv) + '</b> per quota (' + M.fmtDate(w.dates[fn.lastDay]).slice(0, 6) + ').' : 'Nessuno stacco finora.'} Quando stacca, il prezzo scende dello stesso importo e la cifra va in cassa al netto delle tasse${pos ? ' (a te: circa <b>' + F.eur(pos.q * (fn.lastDiv || 0)) + '</b> lordi ogni stacco recente)' : ''}.</div></div>`; }
      else h += `<div class="note">Ad accumulazione: non stacca nulla, i proventi restano nel prezzo.</div>`;
    }
    if (c === 's') { const ex = M.EXCH[a.ex]; const cx = ex.cu === M.EURI ? 'euro' : M.CUR[ex.cu].n + ' (' + ex.cur + ')'; const mb = w.idxs.filter(x => w.fundMap[x.gid].mem.includes(g)).map(x => x.d.n); h += `<div class="note">Quotata alla ${esc(ex.n)} (${esc(ex.ct)}), valuta: ${esc(cx)}. ${mb.length ? 'Fa parte di: <b>' + mb.map(esc).join(', ') + '</b>.' : 'Non fa parte dei principali indici.'}</div>`; const bd = w.bonds.find(b => b.corp === g); if (bd) h += `<button class="li" data-asset="${bd.gid}" style="width:100%;text-align:left"><div class="t"><b>Obbligazione: ${esc(w.A[bd.gid].name)}</b><small>rating ${bd.def ? 'D' : bd.rat}</small></div></button>`; }
    if (c === 's') h += '\x01an';
    if (c === 's' && g < M.NS && typeof finHtml === 'function') h += finHtml(g);
    if (c === 's' && g < M.NS) h += `<button class="btn ghost blk" data-deriv="${g}" style="margin:8px 0">Opzioni su ${esc(a.name)}</button>`;
    if (c === 'b' && a.corp) h += `<button class="li" data-asset="${a.issuer}" style="width:100%;text-align:left"><div class="t"><b>Emittente: ${esc(w.A[a.issuer].name)}</b><small>Se il titolo crolla, lo spread del bond si allarga; se l'azienda fallisce il bond va in default</small></div></button>`;
    if (fn && fn.lev) h += `<div class="card" style="margin:8px 0;border-color:var(--dn)"><b>⚡ ${M.levTxt(fn.lev)} — rischio molto alto</b><div class="note" style="margin:4px 0 0">${fn.lev > 0 ? 'Replica ' + fn.lev + ' volte' : fn.lev === -1 ? 'Replica l\'opposto del' : 'Replica il doppio dell\'opposto del'} rendimento <b>giornaliero</b> del paniere, con costo di finanziamento. La leva si riazzera ogni giorno: se il mercato sale e scende restando fermo, il prodotto perde valore; in un crollo può perdere quasi tutto in poche sedute. Pensato per operazioni di breve periodo, non per tenerlo anni.</div></div>`;
    if (fn && fn.repl) { const T = w.trackErr(fn), RP = M.WP10 ? M.WP10.REPL : null, nm = { F: 'Replica fisica completa', C: 'Replica fisica a campione', S: 'Replica sintetica (swap)' }[fn.repl], ix = w.A[fn.tix], cpn = fn.cp >= 0 && fn.repl === 'S' ? w.A[fn.cp] : null;
      h += `<div class="card" style="margin:8px 0"><b>🔁 ${esc(nm)}</b><div class="note" style="margin:4px 0 6px">${fn.repl === 'F' ? 'Contiene tutti i titoli dell\'indice: costa di più ma lo segue da vicino.' : fn.repl === 'C' ? 'Contiene solo i titoli più grandi dell\'indice (' + fn.mem.length + '): costa meno ma se ne discosta di più.' : 'Non possiede i titoli: un contratto swap con una banca le garantisce il rendimento dell\'indice. Costa poco, ma se la banca fallisce perdi una parte del valore.'}</div><div class="grid3"><div class="kv"><small>Indice</small><b>${esc(ix ? ix.name : '')}</b></div><div class="kv"><small>Tracking error</small><b class="num">${T ? (T.te * 100).toFixed(2) + '%' : 'n.d.'}</b></div><div class="kv"><small>Diff. vs indice</small><b class="num">${T ? (T.diff >= 0 ? '+' : '') + (T.diff * 100).toFixed(2) + '%' : 'n.d.'}</b></div></div>${cpn ? '<div class="note" style="margin-top:6px">Controparte: <button class="li" data-asset="' + fn.cp + '" style="display:inline;padding:0 4px"><b>' + esc(cpn.name) + '</b></button>' + (fn.cpHit ? ' · la controparte precedente è fallita: perdita ' + (fn.cpLoss * 100).toFixed(0) + '%' : '') + '</div>' : ''}<div class="note" style="margin-top:6px">Il tracking error entra nelle stelle: più l\'ETF si discosta dall\'indice, più perde punti.</div></div>`; }
    if (fn) { h += `<div class="note">${esc(fn.desc || '')}</div>${bmAssetHtml(g)}<h3>Principali posizioni</h3><div class="card list" style="padding:2px 12px">`; const idx = fn.mem.map((m, i) => i).sort((x, y) => fn.w[y] - fn.w[x]), rowF = i => `<button class="li" data-asset="${fn.mem[i]}"><div class="t"><b>${esc(w.A[fn.mem[i]].name)}</b></div><div class="p num">${F.pc(fn.w[i], 1)}</div></button>`; h += idx.slice(0, 8).map(rowF).join(''); if (idx.length > 8) { const rest = idx.slice(8).reduce((q, i) => q + fn.w[i], 0); h += `<details><summary style="padding:10px 0;cursor:pointer"><b>Altri ${idx.length - 8} titoli</b> · ${F.pc(rest, 1)} — tocca per vederli tutti</summary>${idx.slice(8).map(rowF).join('')}</details>`; } if (fn.cashW > .001) h += `<div class="li"><div class="t"><b>Liquidità</b></div><div class="p num">${F.pc(fn.cashW, 1)}</div></div>`; h += '</div>';  h += expoHtml(g); }
    if (pos) { const v = pos.q * P, pl = (P - pos.c) * pos.q; h += `<h3>La tua posizione</h3><div class="card acc"><div class="grid3"><div class="kv"><small>Quantità</small><b class="num">${F.q(pos.q)}</b></div><div class="kv"><small>Valore</small><b class="num">${eur(v)}</b></div><div class="kv"><small>Utile/Perdita</small><b class="num ${cl(pl)}">${eur(pl)}</b></div></div><div class="note">Prezzo medio ${F.px(pos.c)} · ${F.pct(pos.q > 0 ? P / pos.c - 1 : pos.c / P - 1, 1)}${pos.q < 0 ? ' (short)' : ''}</div><button class="btn ghost blk sm" data-closepos="${g}">Chiudi posizione</button></div>`; }
    if (c === 's' && typeof stockAnalysis === 'function') h += stockAnalysis(g);
    if (c === 's') h += '\x01so';
    h += corpAssetHtml(g);
    if (c === 's') h += '\x01or';
    // ordine
    if (G.tradable(g) && !G.over) {
      h += `<h3>Ordine</h3><div class="card"><div class="seg"><button data-side="buy" class="up ${S.side === 'buy' ? 'on' : ''}">${pos && pos.q < 0 ? 'Copri' : 'Compra'}</button><button data-side="sell" class="dn ${S.side === 'sell' ? 'on' : ''}">Vendi</button>${G.canShort(g) ? `<button data-side="short" class="dn ${S.side === 'short' ? 'on' : ''}">Short</button>` : ''}</div>`;
      h += `<label class="f">Importo in euro</label><input class="inp num" id="t-eur" inputmode="decimal" placeholder="es. 5000" value="${esc(S.eur)}"><div class="row" style="margin-top:8px;gap:6px">${S.side === 'buy' ? [.1, .25, .5, 1].map(x => `<button class="chip" data-pct="${x}">${x === 1 ? 'Max' : x * 100 + '%'}</button>`).join('') : [.25, .5, 1].map(x => `<button class="chip" data-pct="${x}">${x === 1 ? 'Tutto' : x * 100 + '%'}</button>`).join('')}</div><div id="t-prev" class="note"></div><div id="t-msg"></div>`;
      h += `<button class="btn blk ${S.side === 'buy' ? 'up' : 'dn'}" id="t-go">${S.side === 'buy' ? (pos && pos.q < 0 ? 'Copri a mercato' : 'Compra a mercato') : S.side === 'sell' ? 'Vendi a mercato' : 'Vendi allo scoperto'}</button>`;
      if (S.side !== 'short' && !(S.side === 'sell' && !(pos && pos.q > 0))) h += `<details style="margin-top:12px"${S.otype ? ' open' : ''}><summary class="mut" style="cursor:pointer;font-size:13px;font-weight:600">Ordine condizionato (limite / stop)</summary><div class="row" style="margin-top:8px"><select class="inp" id="o-type"><option value="limit"${S.otype === 'limit' ? ' selected' : ''}>Limite</option><option value="stop"${S.otype === 'stop' ? ' selected' : ''}>Stop</option></select><input class="inp num" id="o-px" inputmode="decimal" placeholder="Prezzo in euro" value="${esc(S.opx)}"></div><div class="note">${S.side === 'buy' ? 'Limite: compra se il prezzo scende al valore indicato. Stop: compra se sale fino ad esso.' : 'Limite: vendi (take profit) se sale al valore. Stop: vendi (stop loss) se scende al valore.'}</div><button class="btn ghost blk sm" id="o-go">Piazza ordine</button></details>`;
      h += '</div>';
      if (S.side === 'buy') {
        const EV = { 5: 'ogni settimana', 21: 'ogni mese', 63: 'ogni trimestre' };
        h += `<details style="margin-top:12px"${S.pac ? ' open' : ''}><summary class="mut" style="cursor:pointer;font-size:13px;font-weight:600">PAC: versamenti ripetuti</summary><div class="note" style="margin-top:6px">Compra in automatico lo stesso importo a intervalli regolari: spalmi l'ingresso nel tempo e riduci il rischio di entrare nel momento sbagliato.</div><div class="row" style="margin-top:8px;gap:6px"><input class="inp num" id="p-eur" inputmode="decimal" placeholder="Importo €" value="${esc(S.pacEur || '')}" style="flex:1;min-width:0"><select class="inp" id="p-ev" style="flex:1;min-width:0"><option value="5"${S.pacEv === 5 ? ' selected' : ''}>Ogni settimana</option><option value="21"${!S.pacEv || S.pacEv === 21 ? ' selected' : ''}>Ogni mese</option><option value="63"${S.pacEv === 63 ? ' selected' : ''}>Ogni trimestre</option></select><input class="inp num" id="p-n" inputmode="numeric" placeholder="N. versamenti" value="${esc(S.pacN || '')}" style="flex:1;min-width:0"></div><small class="mut">Lascia «N. versamenti» vuoto per un PAC senza scadenza.</small><button class="btn blk" id="p-go" style="margin-top:8px">Attiva PAC</button></details>`;
      }
      { const mp = (G.p.pac || []).filter(o => o.g === g); if (mp.length) h += '<h3>PAC attivi</h3><div class="card">' + mp.map(o => `<div class="row" style="padding:4px 0"><span class="sp"><b class="num">${eur(o.eur)}</b> ${({ 5: 'a settimana', 21: 'al mese', 63: 'a trimestre' })[o.every]} · ${o.done}${o.left ? '/' + o.left : ''} fatti · investiti ${eur(o.tot)}</span><button class="btn ghost sm" data-delpac="${o.id}">Ferma</button></div>`).join('') + '</div>'; }
      const my = G.p.orders.filter(o => o.g === g); if (my.length) { h += '<h3>Ordini attivi</h3><div class="card">' + my.map(o => `<div class="row" style="padding:4px 0"><span class="sp">${o.side === 'buy' ? 'Acquisto' : 'Vendita'} ${o.type === 'limit' ? 'limite' : 'stop'} a <b class="num">${F.px(o.px)}</b></span><button class="btn ghost sm" data-delord="${o.id}">Annulla</button></div>`).join('') + '</div>'; }
    }
    if (c === 's' && h.indexOf('\x01an') >= 0) {
      const P2 = h.split(/\x01(an|so|or)/), pt = { ov: P2[0] }; for (let k = 1; k < P2.length; k += 2) pt[P2[k]] = P2[k + 1];
      const tb = S.tab || 'ov', TB = [['ov', 'Quadro'], ['an', 'Analisi'], ['so', 'Società']];
      const body = tb === 'ov' ? pt.ov + (pt.or || '') : tb === 'an' ? (pt.an || '') : (pt.so || '<div class="note">Nessun dato societario.</div>');
      return `<div class="seg" style="margin:8px 0 10px">${TB.map(([k, n]) => `<button data-satab="${k}" class="${tb === k ? 'on' : ''}">${n}</button>`).join('')}</div>` + body;
    }
    return h;
  }, { wide: true, after: sh => {
    const ser = locSeries(g, S.range); const ac = $('#a-ch', sh.body); if (ac) mountChart(ac, ser.v, ser.d, { fv: ser.fv, id: 'a' });
    const eu = $('#t-eur', sh.body); if (eu) { eu.addEventListener('input', () => { S.eur = eu.value; prev(); }); prev(); }
    { const pe = $('#p-eur', sh.body), pv = $('#p-ev', sh.body), pn = $('#p-n', sh.body); if (pe) { const sv = () => { S.pacEur = pe.value; S.pacEv = +pv.value; S.pacN = pn.value; S.pac = 1; }; pe.addEventListener('input', sv); pv.addEventListener('change', sv); pn.addEventListener('input', sv); } }
    const ot = $('#o-type', sh.body), op = $('#o-px', sh.body); if (ot) { ot.addEventListener('change', () => { S.otype = ot.value; }); op.addEventListener('input', () => { S.opx = op.value; S.otype = ot.value; }); }
  } });
  function prev() {
    const el = $('#t-prev', topSheet().body); if (!el) return; const x = pnum(S.eur); if (!x) { el.textContent = 'Inserisci un importo.'; return; }
    const P = w.PX[g]; const qty = x / P; const q = G.quote(g, S.side === 'buy' ? qty : -qty);
    el.innerHTML = `≈ ${F.q(qty)} unità · spread+impatto ${F.pc(q.half + q.imp, 2)} · commissione ${eur(q.fee)}`;
  }
  sh.autoR = () => sh.render();
  sh.live = () => { const e = $('#a-px', sh.body); if (e) { const P = w.PX[g], dr = dayRet(g); e.textContent = pxStr(g); const q2 = $('#a-eq', sh.body); if (q2) q2.textContent = eqLine(g); const d = $('#a-dr', sh.body); d.className = 'num ' + clzr(dr, 2); d.textContent = F.pct(dr, 2) + ' oggi'; } };
  sh.onAct = (t) => {
    const d = t.dataset;
    if (d.foundt !== undefined) { sh.close(); openNewCompany(+d.foundt); return true; }
    if (d.satab) { S.tab = d.satab; sh.render(); return true; }
    if (d.rng) { S.range = +d.rng; sh.render(); return true; }
    if (d.side) { S.side = d.side; sh.render(); return true; }
    if (d.watch) { const i = G.p.watch.indexOf(g); if (i >= 0) G.p.watch.splice(i, 1); else G.p.watch.push(g); sh.render(); return true; }
    if (d.closepos) { if (res(G.closePos(g), 'Posizione chiusa')) { sh.render(); refresh(true); } return true; }
    if (d.delord) { G.cancelOrder(+d.delord); sh.render(); return true; }
    if (d.delpac) { G.cancelPac(+d.delpac); sh.render(); return true; }
    if (d.pct) { const pos = G.p.pos[g]; const pc = +d.pct; let x; if (S.side === 'buy') { const bp = Math.max(0, G.st.maxLev * G.equity() - G.gross()); x = Math.min(G.p.cash > 0 ? G.p.cash : bp, bp) * pc * .995; if (pos && pos.q < 0 && pc === 1) x = -pos.q * w.PX[g]; } else x = pos && pos.q > 0 ? pos.q * w.PX[g] * pc : 0; S.eur = String(Math.floor(x)); const eu = $('#t-eur', sh.body); eu.value = S.eur; prev(); return true; }
    if (t.id === 't-go') {
      const x = pnum(S.eur); const m = $('#t-msg', sh.body); if (!x) { m.innerHTML = '<div class="msg">Inserisci un importo</div>'; return true; }
      let r; const pos = G.p.pos[g];
      if (S.side === 'buy') r = G.buyEur(g, x); else if (S.side === 'sell') { if (!(pos && pos.q > 0)) r = { ok: false, msg: 'Non possiedi questo strumento: usa Short per scommettere al ribasso' }; else r = x * 0.9999 >= pos.q * w.PX[g] ? G.closePos(g) : G.sellEur(g, x); } else r = G.sellEur(g, x);
      if (!r.ok) { m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; }
      toast((S.side === 'buy' ? 'Eseguito: acquisto a ' : 'Eseguito: vendita a ') + F.px(r.price)); S.eur = ''; sh.render(); refresh(true); return true;
    }
    if (t.id === 'p-go') {
      const x = pnum($('#p-eur', sh.body).value), ev = +$('#p-ev', sh.body).value, n = Math.floor(pnum($('#p-n', sh.body).value) || 0);
      const r = G.addPac(g, x, ev, n); if (!r.ok) { toast(r.msg, true); return true; }
      S.pacEur = ''; S.pacN = ''; S.pac = 0; toast('PAC attivato'); sh.render(); refresh(true); return true;
    }
    if (t.id === 'o-go') {
      const type = $('#o-type', sh.body).value, px = pnum($('#o-px', sh.body).value), x = pnum(S.eur), pos = G.p.pos[g]; if (!px) { toast('Indica il prezzo', true); return true; }
      if (S.side === 'buy') { if (!x) { toast('Indica l\'importo da investire', true); return true; } G.addOrder({ g, type, side: 'buy', px, eur: x }); } else { if (!(pos && pos.q > 0)) { toast('Non hai posizioni da vendere', true); return true; } G.addOrder({ g, type, side: 'sell', px, all: true }); }
      S.opx = ''; toast('Ordine piazzato'); sh.render(); return true;
    }
    return false;
  };
}

