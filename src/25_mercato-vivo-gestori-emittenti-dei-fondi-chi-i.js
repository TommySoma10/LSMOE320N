/* ============ Mercato Vivo — Gestori: emittenti dei fondi, chi investe nei tuoi prodotti, quanto guadagni ============
   Solo contabilità e visualizzazione: non cambia i flussi né i rendimenti. Ogni fondo/ETF del mercato ha una società emittente scelta
   tra le rivali (in modo deterministico dal seme); il patrimonio dei tuoi prodotti è ripartito per tipo di investitore. */
M.SRC = [['ind', 'Investitori individuali'], ['adv', 'Clienti dei consulenti'], ['mgr', 'Gestori e SGR'], ['co', 'Società e tesorerie']];
M.SRCSH = { e: { ind: .25, adv: .30, mgr: .35, co: .10 }, m: { ind: .42, adv: .36, mgr: .12, co: .10 } };
GP.issuers = function () {
  if (this.w.iss) { const L = this.w.iss; if (!L.by) { L.by = {}; L.idx = {}; for (const R of L) { (L.by[R.t] = L.by[R.t] || []).push(R); L.idx[R.id] = R; } } return L; }
  if (this._iss && this._iss.seed === this.st.seed) return this._iss; const seed = this.st.seed, L = [], used = new Set(); let i = 0;
  for (const [t, nat, cnt] of M.AMPLAN()) for (let q = 0; q < cnt; q++) { i++; const id = i, R = this.amRivGen(id, t, nat, k => M.hu(seed + 5151, id, k)); let nm = R.n, x = 2; while (used.has(nm)) nm = R.n + ' ' + (x++); used.add(nm); L.push({ id, n: nm, t, nat: R.nat, natn: R.natn }); }
  L.seed = seed; L.by = { bou: [], sgr: [], big: [], pas: [], alt: [] }; for (const R of L) L.by[R.t].push(R); this._iss = L; this._issMap = null; return L;
};
GP.issuerOf = function (g) {
  const f = this.w.fundMap[g]; if (!f || f.kind === 'i') return null; if (f.iss !== undefined && f.owner !== 'player') { const L = this.issuers(), R0 = L.idx[f.iss], a = this.p.am, live = a && a.riv && R0 && R0.id < 1000 ? a.riv.find(x => x.id === R0.id) : null; return R0 ? (live ? Object.assign({}, R0, { n: live.n, natn: live.natn || R0.natn }) : R0) : null; } if (f.owner === 'player') return { me: true, n: this.p.am ? this.p.am.name : 'La tua società', t: 'me', natn: 'Italia' };
  const L = this.issuers(), s = this.st.seed, u = M.hu(s + 9191, g, 1), v = M.hu(s + 9292, g, 2); let t;
  if (f.kind === 'e') t = u < .42 ? 'pas' : u < .64 ? 'big' : u < .86 ? 'sgr' : 'bou'; else { const sec = f.rule && (f.rule.u === 'sec' || f.rule.cls === 'c' || (f.style && /Tecnolog|Salute|Oro|Private|Utility|Immobil|Energia|Finanza|Consumi|Industria|Materie/.test(f.style))); t = sec && u < .5 ? 'alt' : u < .3 ? 'bou' : u < .62 ? 'sgr' : u < .9 ? 'big' : 'bou'; }
  const arr = L.by[t], R0 = arr[Math.floor(v * arr.length) % arr.length], a = this.p.am, live = a && a.riv ? a.riv.find(x => x.id === R0.id) : null; return live ? Object.assign({}, R0, { n: live.n, natn: live.natn || R0.natn }) : R0;
};
GP.issuerFunds = function (id) {
  const w = this.w; if (!this._issMap || this._issMapN !== w.funds.length + (w.fundVer || 0) * 1e6) { const m = {}; for (const f of w.funds) { if (f.kind === 'i' || f.owner === 'player' || f.closed) continue; const R = this.issuerOf(f.gid); if (R) (m[R.id] = m[R.id] || []).push(f.gid); } this._issMap = m; this._issMapN = w.funds.length + (w.fundVer || 0) * 1e6; }
  return this._issMap[id] || [];
};
const amDay1 = GP.amDay;
GP.amDay = function () {
  const a = this.p.am; if (!a) return amDay1.call(this); const pre = {}; for (const g of a.funds) { const d = a.fd[g]; if (d) pre[g] = { fl: d.flows || 0, bot: d.bot || 0, fees: d.fees || 0 }; }
  amDay1.call(this); this.amSrcStep(pre);
};
GP.amSrcStep = function (pre) {
  const a = this.p.am, w = this.w; for (const g of a.funds) {
    const d = a.fd[g], f = w.fundMap[g], p0 = pre[g]; if (!d || !f || !p0) continue; const SH = M.SRCSH[f.kind === 'e' ? 'e' : 'm'];
    if (!d.sa) { d.sa = {}; for (const [k] of M.SRC) d.sa[k] = d.aum * SH[k]; d.fs = { ind: 0, adv: 0, mgr: 0, co: 0 }; d.mi = { mgr: 0, co: 0 }; }
    const nr = w.TR[g] || 0, sa = d.sa; for (const [k] of M.SRC) sa[k] *= (1 + nr);
    const dF = (d.flows || 0) - p0.fl, bot = Math.min(Math.max(0, (d.bot || 0) - p0.bot), Math.max(0, dF)), org = dF - bot;
    sa.ind += bot; if (org >= 0) { for (const [k] of M.SRC) sa[k] += org * SH[k]; d.mi.mgr += org * SH.mgr; d.mi.co += org * SH.co; }
    else { let t = 0; for (const [k] of M.SRC) t += sa[k]; if (t > 0) for (const [k] of M.SRC) sa[k] = Math.max(0, sa[k] + org * sa[k] / t); }
    let s = 0; for (const [k] of M.SRC) s += sa[k]; if (d.aum <= 0) for (const [k] of M.SRC) sa[k] = 0; else if (s > 0) for (const [k] of M.SRC) sa[k] *= d.aum / s; else for (const [k] of M.SRC) sa[k] = d.aum * SH[k];
    const fee = (d.fees || 0) - p0.fees; if (fee > 0 && d.aum > 0) for (const [k] of M.SRC) d.fs[k] += fee * sa[k] / d.aum;
  }
};
/* ogni mese: assegna a gestori rivali e società con nome le sottoscrizioni; le quote seguono poi il patrimonio */
const amMonth3 = GP.amMonth2;
GP.amMonth2 = function () {
  amMonth3.call(this); const a = this.p.am, w = this.w; if (!a || !a.riv) return; const s = this.st.seed, L = this.issuers();
  let stocks = this._stk; if (!stocks) { stocks = this._stk = w.gids.filter(g => M.cls(g) === 's' && w.A[g] && w.A[g].cap > 5e3).slice(0, 400); if (stocks.length < 20) stocks = this._stk = w.gids.filter(g => M.cls(g) === 's').slice(0, 400); }
  a.buyers = a.buyers || [];
  for (const g of a.funds) {
    const d = a.fd[g], f = w.fundMap[g]; if (!d || !d.sa) continue; d.rv = d.rv || {}; d.co = d.co || {}; const mi = d.mi || { mgr: 0, co: 0 };
    const spread = (tab, add, pick, kind) => { if (add > 1e4) { const n = 1 + Math.floor(M.hu(s + 3131, w.day + g, kind) * 3); for (let q = 0; q < n; q++) { const who = pick(q), part = add / n * (.6 + .8 * M.hu(s + 4141, w.day + g, q + 9 * kind)); tab[who.k] = (tab[who.k] || { n: who.n, v: 0 }); tab[who.k].v += part; if (part >= 1.5e6) { a.buyers.unshift({ d: w.day, g, who: who.n, amt: part, kind: kind === 1 ? 'mgr' : 'co' }); this.say(who.n + ' ha sottoscritto ' + M.f.big(part) + ' di ' + f.name, 'up'); } } } };
    spread(d.rv, mi.mgr, q => { const R = L[Math.floor(M.hu(s + 5252, w.day + g, q) * L.length) % L.length]; return { k: R.id, n: R.n }; }, 1);
    spread(d.co, mi.co, q => { const G2 = stocks[Math.floor(M.hu(s + 6363, w.day + g, q) * stocks.length) % stocks.length]; return { k: G2, n: w.A[G2].name }; }, 2);
    d.mi = { mgr: 0, co: 0 };
    for (const [tab, key] of [[d.rv, 'mgr'], [d.co, 'co']]) { let t = 0; const ks = Object.keys(tab); for (const k of ks) t += tab[k].v; if (t > 0) { const f2 = d.sa[key] / t; for (const k of ks) { tab[k].v *= f2; if (tab[k].v < 1e3) delete tab[k]; } const arr = Object.keys(tab); if (arr.length > 12) { arr.sort((x, y) => tab[y].v - tab[x].v).slice(12).forEach(k => delete tab[k]); } } }
  }
  if (a.buyers.length > 30) a.buyers.length = 30;
};
/* statistiche della società e personali */
GP.amStats = function () {
  const a = this.p.am, w = this.w, out = { src: {}, fs: {}, n: a.funds.length, aum: this.amAum(), ind: 0 }; for (const [k] of M.SRC) { out.src[k] = 0; out.fs[k] = 0; }
  const rows = []; let terW = 0;
  for (const g of a.funds) { const d = a.fd[g], f = w.fundMap[g]; if (!d || !f) continue; if (d.sa) for (const [k] of M.SRC) { out.src[k] += d.sa[k]; out.fs[k] += d.fs ? d.fs[k] : 0; } terW += d.aum * f.ter; rows.push({ g, f, d, r12: w.ret(g, 252), fee: (d.fees || 0) + (d.perfFees || 0) }); }
  out.rows = rows; out.ter = out.aum > 0 ? terW / out.aum : 0; out.ind = out.src.ind / 12000; const rv = a.riv ? a.riv.reduce((s, x) => s + x.aum, 0) : 0; out.share = out.aum / Math.max(1, rv + out.aum); out.fees = rows.reduce((s, x) => s + x.fee, 0);
  const h = a.hist.slice(-12); out.rev12 = h.reduce((s, x) => s + x.rev, 0); out.cost12 = h.reduce((s, x) => s + x.cost, 0); out.net12 = h.reduce((s, x) => s + x.net, 0); out.tax12 = out.rev12 - out.cost12 - out.net12; out.months = h.length; return out;
};
/* rating a stelle delle società: percentili del punteggio in classifica (10% 5★, 22,5% 4★, 35% 3★, 22,5% 2★, 10% 1★) */
M.amStarsOf = (rank, n) => { const q = rank / n; return q <= .10 ? 5 : q <= .325 ? 4 : q <= .675 ? 3 : q <= .90 ? 2 : 1; };
const amBoard3 = GP.amBoard;
GP.amBoard = function () { const rows = amBoard3.call(this); rows.forEach(x => { x.stars = M.amStarsOf(x.rank, rows.length); }); return rows; };
GP.amRating = function (id) { const b = this.amBoard(); const r = id === 'me' ? b.find(x => x.me) : b.find(x => x.id === id); return r ? r.stars : 0; };

/* società aggiunte dopo il primo salvataggio: le rivali nuove si accodano a quelle esistenti */
const amBoard4 = GP.amBoard;
GP.amBoard = function () {
  const a = this.p.am; if (a && a.riv && a.rvv === 1) { const plan = M.AMPLAN(); let tot = 0; for (const x of plan) tot += x[2]; if (a.riv.length < tot && !a.rvx) { const seed = this.st.seed, used = new Set(a.riv.map(x => x.n)); let i = 0; for (const [t, nat, cnt] of plan) for (let q = 0; q < cnt; q++) { i++; if (i <= a.riv.length) continue; const id = i, R = this.amRivGen(id, t, nat, k => M.hu(seed + 5151, id, k)); let nm = R.n, x = 2; while (used.has(nm)) nm = R.n + ' ' + (x++); R.n = nm; used.add(nm); R.sc = undefined; a.riv.push(R); } } a.rvx = 1; }
  return amBoard4.call(this);
};
/* rating delle società emittenti: con la tua società usa la classifica, altrimenti la qualità media dei prodotti */
GP.ratingMap = function () {
  const key = this.w.day + ':' + (this.p.am && this.p.am.riv ? 1 : 0) + ':' + this.w.funds.length + ':' + (this.w.fundVer || 0); if (this._rm && this._rm.k === key) return this._rm.m; const m = {};
  const gest = this.p.am && this.p.am.riv; if (gest) { for (const r of this.amBoard()) m[r.me ? 'me' : r.id] = r.stars; }
  const L = this.issuers(), sc = []; for (const R of L) { if (gest && m[R.id]) continue; const fs = this.issuerFunds(R.id); if (!fs.length) { m[R.id] = 3; continue; } let s = 0, n = 0; for (const g of fs) { const f = this.w.fundMap[g]; s += f.stars || 3; n++; } sc.push([R.id, s / n + .8 * (M.hu(this.st.seed + 7373, R.id, 3) - .5)]); } sc.sort((x, y) => y[1] - x[1]); sc.forEach((x, i) => { m[x[0]] = M.amStarsOf(i + 1, sc.length); });
  this._rm = { k: key, m }; return m;
};
GP.issRating = function (R) { if (!R) return 0; const m = this.ratingMap(); return R.me ? (m.me || 3) : (m[R.id] || 3); };
GP.issFilterOk = function (g, o) {
  if (!o.f5 && !o.f6 && !o.f7) return true; if (o.f7) { const f = this.w.fundMap[g]; if (!f || (f.prod || 'fc') !== o.f7) return false; if (!o.f5 && !o.f6) return true; } const R = this.issuerOf(g); if (!R) return !o.f6 && !o.f5;
  if (o.f6) { if (o.f6 === 'me') { if (!R.me) return false; } else if (R.me || R.id !== +o.f6) return false; }
  if (o.f5 && this.issRating(R) < +o.f5) return false; return true;
};
/* fusioni e chiusure dei prodotti del mercato: le posizioni passano al fondo che li assorbe o vengono rimborsate */
GP.fundEvents = function (list) {
  const p = this.p, w = this.w;
  for (const ev of list) {
    const g = ev.from, t = ev.to, k = t >= 0 && ev.pt > 0 ? ev.pf / ev.pt : 0, nm = w.A[g].name;
    const x = p.pos[g]; if (x) { if (t >= 0) { const q = x.q * k, c = x.c / k, y = p.pos[t]; if (y) { const tot = y.q + q; y.c = tot ? (y.c * y.q + c * q) / tot : y.c; y.q = tot; } else p.pos[t] = { q, c }; this.say(nm + ' confluisce in ' + w.A[t].name + ': le tue quote sono state convertite al valore di quota', 'mid'); }
      else { const v = x.q * ev.pf; p.cash += v; p.realY = (p.realY || 0) + (ev.pf - x.c) * x.q; this.say(nm + ' chiude: rimborsati ' + M.f.eur(v) + ' al valore di quota', 'mid'); } delete p.pos[g]; }
    p.orders = (p.orders || []).filter(o => o.g !== g);
    if (p.pac) { if (t >= 0) { for (const o of p.pac) if (o.g === g) o.g = t; } else p.pac = p.pac.filter(o => o.g !== g); }
    if (p.watch && p.watch.includes(g) && t >= 0 && !p.watch.includes(t)) p.watch[p.watch.indexOf(g)] = t; else if (p.watch) p.watch = p.watch.filter(z => z !== g);
    for (const c of p.companies || []) if (c.pf && c.pf[g]) { const y = c.pf[g]; if (t >= 0) { const q = y.q * k, cc = y.c / k, z = c.pf[t]; if (z) { const tot = z.q + q; z.c = tot ? (z.c * z.q + cc * q) / tot : z.c; z.q = tot; } else c.pf[t] = { q, c: cc }; } else c.cash = (c.cash || 0) + y.q * ev.pf; delete c.pf[g]; }
    const A = p.adv; if (A && A.clients) for (const c of A.clients) if (c.pos && c.pos[g]) { const q = c.pos[g]; if (t >= 0) { c.pos[t] = (c.pos[t] || 0) + q * k; if (c.bk) { c.bk[t] = (c.bk[t] || 0) + (c.bk[g] || 0); } } else c.cash += q * ev.pf; delete c.pos[g]; if (c.bk) delete c.bk[g]; }
  }
};

/* i prodotti dichiarati dai concorrenti coincidono con quelli realmente in catalogo (mondi nuovi) */
const amBoard5 = GP.amBoard;
GP.amBoard = function () {
  const a = this.p.am; if (a && a.riv && this.w.iss && a._nfd !== this.w.day) { a._nfd = this.w.day; for (const R of a.riv) { const L = this.issuerFunds(R.id); if (L.length) { R.nf = L.length; let t = 0; for (const g of L) t += this.w.fundMap[g].ter; R.fee = t / L.length; } } }
  return amBoard5.call(this);
};

