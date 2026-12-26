/* ============ Mercato Vivo — consulente finanziario: motore ============ */
/* ex = esposizione [liquidità, obbligazioni, azioni, oro/materie, cripto]; ix = rischio specifico aggiuntivo */
M.AMENU = {
  cash: { n: 'Liquidità sul conto', ex: [1, 0, 0, 0, 0], liq: 1, ccy: 0 },
  mon: { n: 'Monetario', ex: [1, 0, 0, 0, 0], liq: 1, ccy: 0 },
  gs: { n: 'Governativi Breve 2A', ex: [0, 1, 0, 0, 0], liq: 1, gov: 1, ccy: 0 },
  g: { n: 'Governativi Euro 5-10A', ex: [0, 1, 0, 0, 0], gov: 1, ccy: 0 },
  gl: { n: 'Governativi Lungo 30A', ex: [0, 1, 0, 0, 0], gov: 1, ix: .06, ccy: 0 },
  tsy: { n: 'Treasury Stati Uniti', ex: [0, 1, 0, 0, 0], gov: 1, ccy: 1 },
  ig: { n: 'Obbligazioni Societarie Investment Grade', ex: [0, 1, 0, 0, 0], inc: 1, ccy: 0 },
  hy: { n: 'Obbligazioni Societarie High Yield', ex: [0, .7, .3, 0, 0], inc: 1, ix: .04, ccy: 0 },
  ems: { n: 'Alto Rendimento Emergenti', ex: [0, .7, .3, 0, 0], inc: 1, ix: .07, ccy: 0 },
  wld: { n: 'Mondo Azionario 1000', ex: [0, 0, 1, 0, 0], ccy: 2 },
  na: { n: 'Nord America 500', ex: [0, 0, 1, 0, 0], ccy: 1 },
  eu: { n: 'Europa 400', ex: [0, 0, 1, 0, 0], ccy: 0 },
  ap: { n: 'Asia-Pacifico 400', ex: [0, 0, 1, 0, 0], ix: .03, ccy: 2 },
  em: { n: 'Mercati Emergenti 200', ex: [0, 0, 1, 0, 0], ix: .06, ccy: 2 },
  ita: { n: 'Italia 40', ex: [0, 0, 1, 0, 0], ix: .03, ccy: 0, home: 1 },
  div: { n: 'Dividendi Alti 100', ex: [0, 0, 1, 0, 0], inc: 1, ix: .02, ccy: 2 },
  val: { n: 'Valore Globale 150', ex: [0, 0, 1, 0, 0], ix: .02, ccy: 2 },
  gro: { n: 'Crescita Globale 150', ex: [0, 0, 1, 0, 0], ix: .04, ccy: 2 },
  mom: { n: 'Momentum 100', ex: [0, 0, 1, 0, 0], ix: .06, hot: 1, ccy: 2 },
  lv: { n: 'Bassa Volatilità 100', ex: [0, 0, 1, 0, 0], ix: -.02, ccy: 2 },
  sc: { n: 'Small Cap 300', ex: [0, 0, 1, 0, 0], ix: .05, ccy: 2 },
  tech: { n: 'Tecnologia Globale', ex: [0, 0, 1, 0, 0], ix: .09, hot: 1, ccy: 2, sect: 1 },
  hl: { n: 'Sanità Globale', ex: [0, 0, 1, 0, 0], ix: .05, ccy: 2, sect: 1 },
  cd: { n: 'Consumi difensivi Globale', ex: [0, 0, 1, 0, 0], ix: .03, ccy: 2, sect: 1 },
  ind: { n: 'Industria Globale', ex: [0, 0, 1, 0, 0], ix: .05, ccy: 2, sect: 1 },
  ut: { n: 'Utility Globale', ex: [0, 0, 1, 0, 0], ix: .04, ccy: 2, sect: 1 },
  fin: { n: 'Finanza Globale', ex: [0, 0, 1, 0, 0], ix: .06, ccy: 2, sect: 1 },
  ene: { n: 'Energia Globale', ex: [0, 0, 1, 0, 0], ix: .1, fossil: 1, ccy: 2, sect: 1 },
  real: { n: 'Immobiliare Globale', ex: [0, 0, 1, 0, 0], ix: .06, real: 1, ccy: 2 },
  ndx: { n: 'ETF Nasdaq 100', ex: [0, 0, 1, 0, 0], ix: .06, hot: 1, ccy: 1 },
  smi: { n: 'ETF SMI', ex: [0, 0, 1, 0, 0], ix: .02, ccy: 3 },
  gold: { n: 'Oro Fisico', ex: [0, 0, 0, 1, 0], ccy: 1 },
  cmd: { n: 'Materie Prime Broad', ex: [0, 0, 0, 1, 0], ix: .05, fossil: 1, ccy: 1 },
  cry: { n: 'Cripto Top 5', ex: [0, 0, 0, 0, 1], hot: 1, cry: 1, ccy: 1 },
  cry15: { n: 'Cripto Top 15', ex: [0, 0, 0, 0, 1], ix: .1, hot: 1, cry: 1, ccy: 1 },
  bal: { n: 'Bilanciato 60/40', ex: [0, .4, .6, 0, 0], ccy: 2 },
  pru: { n: 'Prudente 30/70', ex: [0, .7, .3, 0, 0], ccy: 2 }
};
M.A_CL = { mu: [.02, .04, .075, .045, .12], sd: [.004, .045, .16, .16, .65] };
M.A_R = [[1, 0, 0, 0, 0], [0, 1, .2, .15, .05], [0, .2, 1, .1, .35], [0, .15, .1, 1, .05], [0, .05, .35, .05, 1]];
M.A_RISKSD = [.05, .09, .13, .17, .26]; // volatilità massima adatta per capacità di rischio 1..5
M.ADV = { small: 6, hrs: 130, ass: 42, rent: 700, assC: 3000, compC: 3600, mktC: [0, 900, 2500, 6000], tax: .24, ent: 2, perf: .15, lam: .10, lamRep: .25, pool: 6, expire: 28, K: 1.15 };
const AN = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
const clp = (x, a, b) => x < a ? a : x > b ? b : x;
const GP2 = M.Game.prototype;
const ARCH = {}; for (const a of M.AARCH) ARCH[a.k] = a;
M.ORGS = { fondazione: 1, parrocchia: 1, cassa: 1, sportclub: 1 };

GP2.advInit = function () {
  const p = this.p; p.adv = { team: [], cand: [], tn: [], tid: 1, hq: 0, tu: 0, rep: 25, ass: 0, comp: 0, mkt: 0, fee: { aum: 0, ent: 0, perf: 0, fix: 1 }, clients: [], prospects: [], inbox: [], cid: 1, eid: 1, hist: [], gone: [], st: { acc: 0, dec: 0, left: 0, ok: 0, part: 0, fail: 0, rev: 0, cost: 0, tax: 0, fines: 0, aud: 0, ent: 0, panics: 0, saved: 0, refs: 0 }, ytd: 0, rrr: 0, hrsUsed: 0, hrsMeet: 0, mon: 0, board: 1 };
  for (let i = 0; i < 5; i++) this.advArrive(true);
};
GP2.advGid = function (key) {
  if (!this._ag) { this._ag = {}; for (const f of this.w.funds) if (f.kind === 'e' && !f.lev && (!f.owner || f.owner === 'sys')) this._ag[f.nm0 || f.name] = f.gid; }
  const m = M.AMENU[key]; if (!m) return +key; if (key === 'cash') return -1; const g = this._ag[m.n]; if (g === undefined) throw new Error('ETF mancante: ' + m.n); return g;
};
GP2.advKeyOf = function (g) { if (!this._agr) { this._agr = {}; for (const k in M.AMENU) if (k !== 'cash') this._agr[this.advGid(k)] = k; } return this._agr[g] || null; };
GP2.advTier = function (V) { let t = 0; for (let i = 0; i < 6; i++) if (V >= M.A_TIER[i].lo) t = i; return t; };

/* ---------- generazione dei clienti ---------- */
GP2.advPickStock = function () {
  const w = this.w, r = this.rng; for (let k = 0; k < 400; k++) { const g = r.i(M.NS || 6020); if (w.alive[g] && w.capM(g) > 3000 && !(this.p.delist && this.p.delist[g])) return g; } return 0;
};
GP2.advLegacy = function (c, lg) {
  const r = this.rng, V = c.v0; let tot = 0; for (const k in lg) tot += lg[k]; const add = (key, eur) => { if (eur <= 0) return; if (key === 'cash') { c.cash += eur; return; } const g = typeof key === 'number' ? key : this.advGid(key); c.pos[g] = (c.pos[g] || 0) + eur / this.w.PX[g]; };
  for (const k in lg) {
    const e = V * lg[k] / tot;
    if (k === 'cash') add('cash', e);
    else if (k === 'bankfund') { add('bal', e); c.bankU = (c.bankU || 0) + e / this.w.PX[this.advGid('bal')]; c.drag = .017; }
    else if (k === 'etf') { add('wld', e * .7); add('na', e * .3); }
    else if (k === 'gov') { add('g', e * .7); add('gs', e * .3); }
    else if (k === 'cryptobag') { add('cry', e * .6); add('cry15', e * .4); }
    else if (k === 'gold') add('gold', e);
    else if (k === 'real') add('real', e);
    else if (k === 'concstock') { const g = this.advPickStock(); add(g, e); c.conc = g; }
    else if (k === 'picker') { const n = 4 + r.i(3); for (let i = 0; i < n; i++) add(this.advPickStock(), e / n); }
    else if (k === 'divstocks') { add('div', e * .5); for (let i = 0; i < 3; i++) add(this.advPickStock(), e * .5 / 3); }
    else if (k === 'estate') { add('bal', e * .25); add('g', e * .2); add('ig', e * .15); add('real', e * .15); add('wld', e * .15); add('gold', e * .1); }
    else if (k === 'messy') { const keys = ['bal', 'pru', 'hy', 'wld', 'eu', 'tech', 'ita', 'div', 'gold', 'cry15', 'real', 'em', 'gl', 'ndx', 'cash']; const n = 5 + r.i(3); const ch = r.shuffle(keys.slice()).slice(0, n); const ws = ch.map(() => r.r(.3, 1)); const s = ws.reduce((a, b) => a + b, 0); ch.forEach((kk, i) => add(kk, e * ws[i] / s)); }
  }
};
GP2.advGoal = function (type, c, share) {
  const r = this.rng, V = c.v0, C = c.contrib, A = c.age, id = c.gid++;
  const amb = M.ADV.K * (.9 + .4 * c.gr); const fut = T => (V * Math.exp(.06 * T) + C * 12 * T) * share * amb;
  const L = (n, T0, T1, f0, f1) => { const T = r.r(T0, T1); return { id, t: type, n, kind: 'lump', amt: Math.max(1500, Math.round(fut(T) * r.r(f0, f1) / 100) * 100), due: this.w.day + Math.round(T * 252) }; };
  const T_ = (n, T0, T1, f0, f1) => { const T = r.r(T0, T1); return { id, t: type, n, kind: 'target', amt: Math.max(3000, Math.round(fut(T) * r.r(f0, f1) / 100) * 100), due: this.w.day + Math.round(T * 252) }; };
  switch (type) {
    case 'emerg': return { id, t: type, n: 'Fondo di emergenza', kind: 'emerg', amt: Math.max(1000, Math.round(V * r.r(.12, .3) / 100) * 100), due: 0 };
    case 'house': return L('Acquisto della casa', 2, 6.5, .75, 1.15);
    case 'edu': return L('Studi dei figli', 3, 11, .7, 1.1);
    case 'wed': return L('Matrimonio', .8, 2.5, .3, .6);
    case 'lux': return L('Grande acquisto (barca, auto di lusso)', 2, 6, .5, .9);
    case 'car': return L('Auto nuova', .8, 3, .3, .55);
    case 'travel': return L('Viaggio di un anno', 1.5, 3.5, .25, .5);
    case 'biz': return L('Investimento nell\'azienda', 1.5, 4.5, .6, .95);
    case 'debt': return L('Estinzione del debito', 1, 4, .4, .7);
    case 'med': return L('Spese sanitarie', 1.5, 5, .4, .75);
    case 'ret': return T_('Pensione integrativa', Math.max(5, Math.min(25, 66 - A)), Math.max(7, Math.min(28, 67 - A)), 1.0, 1.35);
    case 'fire': return T_('Indipendenza finanziaria', 9, 16, 1.0, 1.35);
    case 'grow': return T_('Far crescere il capitale', 3, 7, 1.1, 1.5);
    case 'leg': return T_('Lasciare un\'eredità', 5, 12, .95, 1.2);
    case 'income': return { id, t: type, n: 'Rendita periodica', kind: 'income', amt: Math.round(V * r.r(.03, .05) / 100) * 100, due: 0 };
    case 'donate': return { id, t: type, n: 'Erogazioni annuali', kind: 'income', amt: Math.round(V * r.r(.03, .045) / 100) * 100, due: 0 };
    case 'pres': return { id, t: type, n: 'Conservare il capitale', kind: 'pres', amt: 0, due: 0 };
  }
  return { id, t: 'grow', n: 'Far crescere il capitale', kind: 'target', amt: Math.round(V * 1.5), due: this.w.day + 1000 };
};
GP2.advGen = function (rep) {
  const r = this.rng, p = this.p.adv, w = this.w;
  const x42 = this.st.ext >= 42, wts = M.AARCH.map(a => { if (a.x && !x42) return 0; let s = 0; for (let t = 0; t < 6; t++) if (rep >= M.A_REPMIN[t]) s += a.t[t] * (.4 + .6 * clp((rep - M.A_REPMIN[t]) / 22, 0, 1)); return s; });
  let tot = 0; for (const x of wts) tot += x; let u = r.u() * tot, ai = 0; for (; ai < wts.length - 1; ai++) { u -= wts[ai]; if (u <= 0) break; }
  const a = M.AARCH[ai]; const tw = a.t.map((x, t) => rep >= M.A_REPMIN[t] ? x * (.4 + .6 * clp((rep - M.A_REPMIN[t]) / 22, 0, 1)) : 0); tw[0] *= M.ADV.small; tw[1] *= 1.25; let tt = tw.reduce((x, y) => x + y, 0); u = r.u() * tt; let ti = 0; for (; ti < 5; ti++) { u -= tw[ti]; if (u <= 0) break; }
  const T = M.A_TIER[ti]; const v0 = Math.round(Math.exp(r.r(Math.log(T.lo), Math.log(T.hi))) / 100) * 100;
  const age = Math.round(r.r(a.a[0], a.a[1])), job = r.p(a.j), city = r.p(M.A_CITY);
  const org = M.ORGS[a.k]; const fem = r.c(.5); const ln = r.p(M.A_LN);
  let name = org ? (a.k === 'fondazione' ? 'Fondazione ' + ln : a.k === 'parrocchia' ? 'Parrocchia di ' + city : a.k === 'cassa' ? 'Cassa ' + ln : 'ASD ' + city) : a.k === 'coppia' || a.k === 'cammino' ? 'Famiglia ' + ln : a.k === 'expat' && r.c(.5) ? r.p(M.A_FOR) : (fem ? r.p(M.A_FM) : r.p(M.A_MM)) + ' ' + ln;
  const rs = Math.round(r.r(a.r[0] - .4, a.r[1] + .4)); const rs_ = clp(rs, a.r[0], a.r[1]);
  const gap = r.c(.55) ? -Math.round(r.r(0, 2)) : (r.c(.2) ? 1 : 0);
  let rr = clp(rs_ + gap - (age > 70 ? 1 : 0) - (a.gr[1] < .3 ? 0 : 0), 1, 5); if (age > 75) rr = Math.min(rr, 2);
  const dd = r.r(a.d[0], a.d[1]); const tsc = [1, .8, .5, .3, .15, .06][ti];
  const c = {
    id: p.cid++, k: a.k, name, org: org ? 1 : 0, age, job, city, v0, tier: ti, rs: rs_, rr, dd, sdd: Math.min(.8, dd * r.r(1.1, 1.8)), pa: r.r(a.pa[0], a.pa[1]), gr: r.r(a.gr[0], a.gr[1]), fs: r.r(a.fs[0], a.fs[1]), ci: Math.round(r.r(a.ci[0], a.ci[1]) * .9), ex: r.r(a.e[0], a.e[1]),
    contrib: Math.round(v0 * r.r(a.p[0], a.p[1]) / 100 * tsc / 10) * 10, ccy: a.ccy || '', wants: [], goals: [], gid: 1, cash: 0, pos: {}, nav: 100, navh: [100], sat: 55, day0: w.day, lc: w.day, tr: 0, costs: 0, fees: 0, perfPaid: 0, hwm: 100, fee: { aum: 0, ent: 0, perf: 0, fix: 0 }, vis: 0, jl: 0, ok: 0, fl: 0, lowS: 0, ev: {}, tag: ai, hist: []
  };
  for (const [k, pr] of a.w) if (pr > 0 && r.c(pr)) c.wants.push(k);
  if (a.ccy) c.wants.push(a.ccy === 'USD' ? 'usd' : 'chf');
  c.wants = Array.from(new Set(c.wants)); if (c.wants.includes('nocrypto')) c.wants = c.wants.filter(x => x !== 'crypto');
  let gs = a.g.filter(([t, pr]) => r.c(pr)).map(x => x[0]); if (!gs.length) gs = [a.g[0][0]]; gs = gs.slice(0, 4);
  const lumpish = gs.filter(t => ['house', 'edu', 'wed', 'lux', 'car', 'travel', 'biz', 'debt', 'med'].includes(t)).length;
  const share = 1 / Math.max(1.25, gs.length * .6);
  c.v = v0; this.advLegacy(c, a.lg); c.bk = {}; for (const g in c.pos) c.bk[g] = c.pos[g] * w.PX[+g]; c.rev = {}; c.ser = [100]; c.sath = [55];
  for (const t of gs) c.goals.push(this.advGoal(t, c, share));
  c.story = r.p(a.s).replace(/\{N\}/g, name).replace(/\{A\}/g, age).replace(/\{J\}/g, job.charAt(0).toLowerCase() + job.slice(1)).replace(/\{C\}/g, city).replace(/\{K\}/g, M.f.big(v0)).replace(/\{J\}/, job);
  if (org) c.story = r.p(a.s).replace(/\{J\}/g, job).replace(/\{N\}/g, name).replace(/\{C\}/g, city).replace(/\{K\}/g, M.f.big(v0));
  c.maxfee = M.A_TIER[ti].fee * (1.25 - .6 * c.fs); c.bestOf = 0;
  return c;
};
GP2.advArrive = function (init) {
  const A = this.p.adv, mk = A.mkt; const cap = M.ADV.pool + 2 * mk; if (A.prospects.length >= cap) return;
  const c = this.advGen(A.rep); c.exp = this.w.day + Math.round(M.ADV.expire * (.7 + .6 * this.rng.u()) * 0.75); c.int = 0; c.fromRef = 0;
  A.prospects.push(c);
};

/* ---------- valore, pesi, esposizioni ---------- */
GP2.advClassify = function (g) { // esposizione di uno strumento qualsiasi (azione, obbligazione, fondo, materia prima, cripto)
  const w = this.w, k = M.cls(g); this._fx = this._fx || {}; const ch = this._fx[g]; if (ch && w.day - ch.d < 63) return ch.v;
  let v;
  if (k === 's' || k === 'p') v = { ex: [0, 0, 1, 0, 0], ix: .27, stock: 1 };
  else if (k === 'b') { const b = w.bonds.find(x => x.gid === g); const gov = !b || b.corp < 0; v = { ex: [0, 1, 0, 0, 0], ix: gov ? .02 + (b && b.T > 8 ? .04 : 0) : .05, gov: gov ? 1 : 0, inc: 1, bond: 1 }; }
  else if (k === 'c') v = { ex: [0, 0, 0, 1, 0], ix: .06, fossil: 1 };
  else if (k === 'x') v = { ex: [0, 0, 0, 0, 1], ix: .15, cry: 1, hot: 1 };
  else { const f = w.fundMap[g]; const ex = [0, 0, 0, 0, 0]; if (f && f.mem && f.w) { for (let i = 0; i < f.mem.length; i++) { const kk = M.cls(f.mem[i]), x = f.w[i] || 0; if (kk === 'b') ex[1] += x; else if (kk === 'c') ex[3] += x; else if (kk === 'x') ex[4] += x; else ex[2] += x; } ex[0] += f.cashW || 0; const s = ex.reduce((a, b) => a + b, 0) || 1; for (let i = 0; i < 5; i++) ex[i] /= s; } else ex[2] = 1; v = { ex, ix: .02, fund: 1, ter: f ? f.ter / 100 : .01 }; }
  this._fx[g] = { d: w.day, v }; return v;
};
GP2.advVal = function (c) { let v = c.cash; for (const g in c.pos) v += c.pos[g] * this.w.PX[+g]; return v; };
GP2.advW = function (c) { const V = this.advVal(c) || 1, o = {}; if (c.cash > 0) o.cash = c.cash / V; for (const g in c.pos) { const x = c.pos[g] * this.w.PX[+g] / V; if (x > 1e-6) { const k = this.advKeyOf(+g) || +g; o[k] = (o[k] || 0) + x; } } return o; };
GP2.advExpo = function (c) {
  const W = this.advW(c), e = [0, 0, 0, 0, 0]; let stock = 0, hot = 0, fossil = 0, gov = 0, liq = 0, inc = 0, real = 0, home = 0, usd = 0, cry = 0, sect = 0, maxS = 0, sdx = 0, mu = 0;
  for (const k in W) {
    const x = W[k]; const m = M.AMENU[k];
    if (m) { for (let i = 0; i < 5; i++) e[i] += x * m.ex[i]; if (m.liq) liq += x; if (m.gov) gov += x; if (m.hot) hot += x; if (m.fossil) fossil += x; if (m.inc) inc += x; if (m.real) real += x; if (m.home) home += x; if (m.ccy === 1) usd += x; if (m.cry) cry += x; if (m.sect) sect += x; sdx += x * x * (m.ix || 0) * (m.ix || 0); }
    else { const q = this.advClassify(+k); for (let i = 0; i < 5; i++) e[i] += x * q.ex[i]; if (q.stock) { stock += x; if (x > maxS) maxS = x; if (this.w.DIV[+k] > 0) inc += x * .5; } if (q.gov) gov += x; if (q.inc && !q.stock) inc += x; if (q.cry) cry += x; if (q.hot) hot += x; if (q.fossil) fossil += x; sdx += x * x * q.ix * q.ix; }
  }
  const bond = e[1]; let v = 0; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) v += e[i] * e[j] * M.A_CL.sd[i] * M.A_CL.sd[j] * M.A_R[i][j]; v += sdx; for (let i = 0; i < 5; i++) mu += e[i] * M.A_CL.mu[i];
  return { e, stock, hot, fossil, gov, liq, inc, real, home, usd, cry, sect, maxS, bond, sd: Math.sqrt(v), mu, W };
};
GP2.advCosts = function (c) { // costo annuo totale stimato per il cliente (% del patrimonio)
  const X = this.advExpo(c), V = this.advVal(c) || 1; let ter = 0; for (const k in X.W) { const m = M.AMENU[k]; ter += X.W[k] * (m ? (m.ex[0] ? .0008 : m.cry ? .011 : m.gov ? .0015 : .0028) : (this.advClassify(+k).ter || .0005)); }
  return c.fee.aum / 100 + c.fee.fix * M.A_TIER[c.tier].fix / V + ter + (c.drag || 0) * (c.bankU ? Math.min(1, c.bankU * this.w.PX[this.advGid('bal')] / V) : 0);
};

/* ---------- operazioni sul conto del cliente ---------- */
GP2.advTrade = function (c, g, eur) { // eur>0 acquisto, <0 vendita
  const P = this.w.PX[g]; if (!(P > 0)) return 0; const cost = Math.abs(eur) * (this.spreadOf(g) + this.commOf(g));
  if (eur > 0) { eur = Math.min(eur, Math.max(0, c.cash) / (1 + this.spreadOf(g) + this.commOf(g))); if (eur < 1) return 0; const cs = eur * (this.spreadOf(g) + this.commOf(g)); c.cash -= eur + cs; c.pos[g] = (c.pos[g] || 0) + eur / P; c.costs += cs; c.bk = c.bk || {}; c.bk[g] = (c.bk[g] || 0) + eur + cs; return cs; }
  const have = (c.pos[g] || 0) * P; eur = Math.max(eur, -have); const u = -eur / P; c.bk = c.bk || {}; if (c.pos[g] > 0 && c.bk[g]) c.bk[g] *= Math.max(0, 1 - u / c.pos[g]); c.pos[g] = (c.pos[g] || 0) - u; if (!(c.pos[g] > 1e-9)) delete c.bk[g]; if (c.pos[g] < 1e-9) delete c.pos[g];
  if (c.bankU && g === this.advGid('bal')) c.bankU = Math.max(0, c.bankU - u); const cs = -eur * (this.spreadOf(g) + this.commOf(g)); c.cash += -eur - cs; c.costs += cs; return cs;
};
GP2.advRebal = function (c, tg, quiet) {
  const V = this.advVal(c); if (V < 100) return { cost: 0, turn: 0 }; const tgt = {}; let s = 0;
  for (const k in tg) { if (k === 'cash') continue; const g = this.advGid(k); tgt[g] = (tgt[g] || 0) + tg[k]; s += tg[k]; } if (s > 1.0001) for (const g in tgt) tgt[g] /= s;
  let cost = 0, turn = 0;
  for (const g in c.pos) { const cur = c.pos[g] * this.w.PX[+g]; const want = (tgt[g] || 0) * V; if (cur - want > Math.max(60, .004 * V)) { cost += this.advTrade(c, +g, -(cur - want)); turn += cur - want; } }
  for (const g in tgt) { const cur = (c.pos[g] || 0) * this.w.PX[+g]; const want = tgt[g] * V; if (want - cur > Math.max(60, .004 * V)) { const b = Math.min(want - cur, c.cash * .9999); const c0 = this.advTrade(c, +g, b); cost += c0; turn += b; } }
  c.tr++; c.lt = this.w.day; this.p.adv.hist.length > 200 && this.p.adv.hist.shift();
  const X = this.advExpo(c); if (!c.bankU) c.drag = 0; return { cost, turn };
};
GP2.advWithdraw = function (c, eur, liqFirst) { // preleva dal conto: prima liquidità, poi pro-rata (o prima i titoli più liquidi)
  let need = eur, out = 0; const take = Math.min(c.cash, need); c.cash -= take; need -= take; out += take;
  if (need > 1) {
    const V = this.advVal(c) - c.cash; const ks = Object.keys(c.pos).map(Number); const items = ks.map(g => ({ g, v: c.pos[g] * this.w.PX[g], l: (M.AMENU[this.advKeyOf(g)] || {}).liq ? 0 : 1 })).sort((a, b) => a.l - b.l);
    if (liqFirst) { for (const it of items) { if (need <= 1) break; const t = Math.min(it.v, need / (1 - this.spreadOf(it.g) - this.commOf(it.g))); this.advTrade(c, it.g, -t); const g_ = Math.min(c.cash, need); c.cash -= g_; need -= g_; out += g_; } }
    else { const f = Math.min(1, need / Math.max(1, V) * 1.004); for (const it of items) this.advTrade(c, it.g, -it.v * f); const g_ = Math.min(c.cash, need); c.cash -= g_; need -= g_; out += g_; }
  }
  c.fl -= out; return out;
};

/* ---------- pianificatore ---------- */
GP2.advPlan = function (c) {
  const X = this.advExpo(c), V = this.advVal(c), d = this.w.day, mu = X.mu, sd = Math.max(.01, X.sd); const cm = c.jl > d ? 0 : c.contrib * 12; const out = { mu, sd, gl: [], liq: 0, funded: 1 }; let cum = 0, pv = 0, pvN = 0;
  const liqV = c.cash + Object.keys(c.pos).reduce((s, g) => { const m = M.AMENU[this.advKeyOf(+g)]; return s + (m && m.liq ? c.pos[g] * this.w.PX[+g] : 0); }, 0); out.liq = liqV;
  const gs = c.goals.filter(g => !g.done).sort((a, b) => (a.due || 1e9) - (b.due || 1e9));
  for (const g of gs) {
    let P = 1, T = Math.max(.05, (g.due - d) / 252), prog = 1;
    if (g.kind === 'emerg') { prog = clp(liqV / g.amt, 0, 1); P = prog; }
    else if (g.kind === 'lump' || g.kind === 'target') {
      if (g.kind === 'lump') cum += g.amt; const need = g.kind === 'lump' ? cum : Math.max(cum, g.amt);
      const E = V * Math.exp(mu * T) + cm * (Math.abs(mu) < 1e-6 ? T : (Math.exp(mu * T) - 1) / mu) * .98; const s = sd * Math.sqrt(T) * (V + cm * T / 2) * 1.0 + 1; P = AN((E - need) / s); prog = clp(P / .8, 0, 1);
      pv += g.amt * Math.exp(-.025 * T); out.reqT = T;
    } else if (g.kind === 'income') { const rate = g.amt / Math.max(1, V); const Tn = 18; P = AN(((mu - rate - .02) * Math.sqrt(Tn)) / sd); prog = clp(P / .8, 0, 1); }
    else if (g.kind === 'pres') { P = AN(((mu - .02) * Math.sqrt(3)) / sd); prog = clp(P / .8, 0, 1); }
    out.gl.push({ id: g.id, P, prog });
  }
  let fut = 0; for (const g of gs) if (g.kind === 'lump' || g.kind === 'target') { const T = Math.max(.05, (g.due - d) / 252); fut += g.kind === 'target' ? 0 : 0; }
  out.funded = pv > 0 ? clp((V + cm * 2) / pv, 0, 2) : 1; out.p = out.gl.length ? out.gl.reduce((s, g) => s + g.prog, 0) / out.gl.length : 1; return out;
};

/* ---------- proposta di portafoglio ---------- */
GP2.advSuggest = function (c, o) {
  o = o || {}; const d = this.w.day, V = Math.max(1, this.advVal(c)); const has = k => c.wants.includes(k);
  let risk = Math.min(c.rs, c.rr); if (o.risk) risk = o.risk; if (c.dd < .12) risk = Math.min(risk, 1); else if (c.dd < .2) risk = Math.min(risk, 2); else if (c.dd < .3) risk = Math.min(risk, 3); else if (c.dd < .45) risk = Math.min(risk, 4);
  if (o.bump) risk = clp(risk + o.bump, 1, 5);
  let liqAmt = 0, shortAmt = 0, longT = 0; for (const g of c.goals) { if (g.done) continue; const T = (g.due - d) / 252; if (g.kind === 'emerg') liqAmt += g.amt; else if (g.kind === 'lump') { if (T < 2.5) liqAmt += g.amt; else if (T < 5) shortAmt += g.amt; else longT = Math.max(longT, T); } else if (g.kind === 'target') longT = Math.max(longT, T); else if (g.kind === 'income') liqAmt += g.amt * 1.2; }
  const Lw = Math.min(.9, liqAmt / V), Sw = Math.min(.9 - Lw, shortAmt / V), Rw = Math.max(0, 1 - Lw - Sw);
  const W = {}; const add = (k, x) => { if (x > 1e-4) W[k] = (W[k] || 0) + x; };
  const usd = has('usd'), govOnly = has('gov'), noStock = has('nostock'), esg = has('esg'), noBond = has('nobond');
  const bondK = usd ? 'tsy' : 'g'; const shortK = usd ? 'tsy' : 'gs';
  // liquidità
  if (Lw > 0) { if (govOnly || risk <= 2) { add('mon', Lw * .45); add('gs', Lw * .55); } else { add('mon', Lw * .6); add('gs', Lw * .4); } if (noBond) { W.mon = (W.mon || 0) + (W.gs || 0); delete W.gs; } }
  if (Sw > 0) { if (noBond) add('mon', Sw); else { add('gs', Sw * .4); add(bondK, Sw * .3); add('ig', Sw * .3 * (risk >= 3 ? 1 : .0)); if (risk < 3) add('mon', Sw * .3); if (risk >= 4) { W.ig = (W.ig || 0) - Sw * .3 * 0; add('bal', Sw * .12); W.gs -= Sw * .12; } } }
  // quota di lungo termine
  let eq = [0.06, .22, .42, .62, .82][risk - 1]; if (longT > 12) eq += .06; else if (longT < 6 && longT > 0) eq -= .05; if (longT === 0) eq -= .06;
  if (c.age > 68) eq = Math.min(eq, .3); if (noStock || govOnly) eq = govOnly && !noStock ? Math.min(eq, .12) : 0;
  if (has('timing')) eq = Math.min(eq, .5);
  let gold = has('gold') ? .12 : (risk >= 2 && risk <= 3 ? .04 : 0), cry = has('crypto') && c.rr >= 3 ? .02 + .02 * (c.rr - 2) : 0; if (has('nocrypto')) cry = 0; if (has('hot') && c.rr >= 3) cry += .02;
  if (esg) gold = Math.min(gold, .05);
  let real = has('real') ? .07 : 0; if (real + gold + cry + eq > .96) { const f = .96 / (real + gold + cry + eq); eq *= f; gold *= f; cry *= f; real *= f; }
  let bond = Math.max(0, 1 - eq - gold - cry - real);
  if (noBond) { bond = 0; eq = Math.min(1 - gold - cry - real, eq + .0); }
  const R = Rw; if (R > 0) {
    // blocco azionario
    const E = eq * R; let eb = {};
    if (esg) eb = { tech: .22, hl: .24, cd: .16, ind: .14, ut: .1, wld: .14 };
    else if (has('stockhold')) eb = { wld: .6, na: .2, eu: .1, em: .1 };
    else if (has('inc') || has('div')) eb = { div: .5, wld: .25, eu: .15, lv: .1 };
    else if (risk >= 4) eb = { wld: .45, na: .2, em: .1, eu: .08, sc: .07, gro: .1 };
    else if (risk === 3) eb = { wld: .55, na: .15, eu: .12, em: .08, lv: .1 };
    else eb = { wld: .45, lv: .25, eu: .15, div: .15 };
    if (has('ita')) { eb.ita = .25; for (const k in eb) if (k !== 'ita') eb[k] *= .75; }
    if (usd) { for (const k in eb) eb[k] *= .5; eb.na = (eb.na || 0) + .5; }
    if (has('chf')) { for (const k in eb) eb[k] *= .85; eb.smi = .15; }
    if (has('hot') && c.rr >= 3) { for (const k in eb) eb[k] *= .75; eb.mom = .12; eb.ndx = .13; }
    let s = 0; for (const k in eb) s += eb[k]; for (const k in eb) add(k, E * eb[k] / s);
    const B = bond * R; if (B > 0) { if (govOnly) { add(bondK, B * .6); add('gs', B * .4); } else if (risk <= 2) { add(bondK, B * .55); add('ig', B * .3); add('gs', B * .15); } else if (has('inc')) { add(bondK, B * .35); add('ig', B * .4); add('hy', B * .25 * (risk >= 3 ? 1 : 0)); if (risk < 3) add('ig', B * .25 * 0); } else { add(bondK, B * .5); add('ig', B * .5); } }
    add('gold', gold * R); if (cry > 0) { add('cry', cry * R * .7); add('cry15', cry * R * .3); } add('real', real * R);
  }
  if (o.sat) { const W2 = {}; for (const k in W) W2[k] = W[k]; } // placeholder
  // pulizia: elimina valori piccoli, normalizza
  let s = 0; for (const k in W) { if (W[k] < .02) delete W[k]; else s += W[k]; } for (const k in W) W[k] /= s; return W;
};

/* ---------- idoneità e richieste ---------- */
GP2.advViol = function (c) {
  const X = this.advExpo(c), out = [], has = k => c.wants.includes(k); const lim = M.A_RISKSD[Math.min(c.rr, c.rs) - 1];
  if (X.sd > lim * 1.15) out.push({ k: 'risk', s: X.sd > lim * 1.5 ? 2 : 1, t: 'Rischio del portafoglio (' + M.f.pc(X.sd, 0) + ' di oscillazione annua) superiore alla capacità del cliente' });
  if (has('nostock') && X.stock > .01) out.push({ k: 'nostock', s: 1, t: 'Detiene azioni singole ma ha chiesto di non averne' });
  if (has('nocrypto') && X.cry > .005) out.push({ k: 'nocrypto', s: 2, t: 'Ha cripto in portafoglio ma le ha escluse' });
  if (has('gov') && X.gov + X.liq < .55) out.push({ k: 'gov', s: 1, t: 'Voleva soprattutto titoli di Stato e liquidità (ora ' + M.f.pc(X.gov + X.liq, 0) + ')' });
  if (has('liq') && X.liq < .2) out.push({ k: 'liq', s: 1, t: 'Voleva almeno il 20% subito disponibile (ora ' + M.f.pc(X.liq, 0) + ')' });
  if (has('esg') && (X.fossil > .01 || X.cry > .05)) out.push({ k: 'esg', s: 1, t: 'Voleva investimenti etici ma ha energia/materie prime in portafoglio' });
  if (has('nobond') && X.bond > .08) out.push({ k: 'nobond', s: 1, t: 'Non voleva obbligazioni' });
  if (has('gold') && !(X.e[3] >= .04)) out.push({ k: 'gold', s: 0, t: 'Voleva almeno il 5% in oro' });
  if (has('real') && X.real < .04) out.push({ k: 'real', s: 0, t: 'Voleva esposizione immobiliare' });
  if (has('inc') && X.inc < .2) out.push({ k: 'inc', s: 0, t: 'Voleva un flusso di rendite: poco reddito nel portafoglio' });
  if (has('crypto') && X.cry < .01) out.push({ k: 'wantcry', s: 0, t: 'Voleva un po\' di cripto' });
  if (has('usd') && X.usd < .25) out.push({ k: 'usd', s: 0, t: 'Spese in dollari: poca esposizione al dollaro (' + M.f.pc(X.usd, 0) + ')' });
  if (has('chf') && !(c.pos[this.advGid('smi')] > 0)) out.push({ k: 'chf', s: 0, t: 'Spese in franchi: nessuna esposizione' });
  if (has('hot') && X.hot < .08) out.push({ k: 'hot', s: 0, t: 'Voleva i temi di moda (tecnologia, cripto, momentum)' });
  if (has('ita') && X.home < .12) out.push({ k: 'ita', s: 0, t: 'Voleva un po\' di Italia' });
  if (has('stock') && X.stock < .02 && !(has('etf'))) out.push({ k: 'stock', s: 0, t: 'Voleva qualche azione' });
  if (X.maxS > .3 && !has('stockhold')) out.push({ k: 'conc', s: 2, t: 'Oltre il 30% su un singolo titolo' });
  if (X.maxS > .5 && has('stockhold')) out.push({ k: 'conc', s: 1, t: 'Posizione concentrata: oltre il 50% su un titolo' });
  if (X.cry > .15 && c.rr < 5) out.push({ k: 'cry', s: 2, t: 'Oltre il 15% in cripto: eccessivo per questo profilo' });
  if (c.cash / Math.max(1, this.advVal(c)) > .2 && this.advVal(c) > 2000) out.push({ k: 'idle', s: 0, t: 'Troppa liquidità ferma sul conto (' + M.f.pc(c.cash / Math.max(1, this.advVal(c)), 0) + ')' });
  const open = c.goals.some(g => g.kind === 'lump' && !g.done && (g.due - this.w.day) < 400); if (open && X.sd > .1 && X.e[2] > .35) out.push({ k: 'hor', s: 1, t: 'Obiettivo a breve con troppo rischio azionario' });
  return out;
};

/* ---------- ciclo giornaliero / mensile ---------- */
GP2.advDay = function () {
  const A = this.p.adv, w = this.w, d = w.day; if (!A) return; if (!A.team) this.advT();
  for (const c of A.clients) {
    const V0 = c._v || this.advVal(c);
    for (const g in c.pos) { if (this.w.DIV[+g] > 0 && (M.cls(+g) === 's' || this.w.fundMap[+g])) { const v = c.pos[g] * this.w.DIV[+g]; c.cash += v; } }
    for (const g in c.pos) if (M.cls(+g) === 'b' && w.CPN[+g] > 0) c.cash += c.pos[g] * w.CPN[+g];
    for (const gi of w.redeemed) if (c.pos[gi]) { c.cash += c.pos[gi] * (w.redP && w.redP[gi] || 100); delete c.pos[gi]; }
    for (const g in c.pos) if (M.cls(+g) === 's' && !w.alive[+g]) { c.cash += c.pos[g] * w.PX[+g]; delete c.pos[g]; }
    if (c.cash > 0) c.cash += c.cash * Math.max(0, w.pol - .5) / 100 / 252 * .74;
    if (c.bankU > 0 && c.drag) { const g = this.advGid('bal'); const u = c.bankU * c.drag / 252; c.pos[g] = Math.max(0, (c.pos[g] || 0) - u); c.bankU = Math.max(0, c.bankU - u); if (!c.bankU) c.drag = 0; }
    const V = this.advVal(c); c._v = V; const r = V0 > 1 ? (V - c.fl) / V0 - 1 : 0; c.nav *= (1 + (isFinite(r) ? clp(r, -.6, .6) : 0)); { const ex = c.fl - (c._rc || 0); c._rc = 0; if (Math.abs(ex) > Math.max(300, V * .01)) { c.fx = c.fx || []; c.fx.unshift({ d: this.w.day, a: Math.round(ex) }); if (c.fx.length > 12) c.fx.length = 12; } } c.cf = (c.cf || 0) + c.fl; c.fl = 0;
    if (c.nav > c.hwmN || !c.hwmN) c.hwmN = c.nav;
    if ((d - c.day0) % 5 === 0) { c.ser.push(+c.nav.toFixed(3)); if (c.ser.length > 520) c.ser.shift(); }
    for (const gl of c.goals) if (!gl.done && gl.due > 0 && gl.kind !== 'emerg' && d >= gl.due) this.advDue(c, gl);
  }
  if (d % 21 === 0 && d > 0) this.advMonth();
  // arrivi
  const lam = (M.ADV.lam + M.ADV.lamRep * A.rep / 100) * (1 + .45 * A.mkt);
  if (this.rng.u() < lam) this.advArrive();
  A.prospects = A.prospects.filter(c => c.exp > d);
  for (const e of A.inbox) if (!e.done && e.exp <= d) this.advExpire(e);
  if (A.inbox.length > 80) A.inbox = A.inbox.filter(e => !e.done || d - e.day < 40);
  const y = M.dateParts(w.dates[d]).y; if (A.yr !== y) { if (A.yr) this.advYear(); A.yr = y; }
};
GP2.advDue = function (c, gl) {
  const V = this.advVal(c); gl.done = 1;
  if (gl.kind === 'lump') {
    const pay = Math.min(gl.amt, V * .985); const got = this.advWithdraw(c, pay, false); const ratio = got / gl.amt; gl.res = ratio;
    const st = this.p.adv.st;
    if (ratio >= .97) { gl.out = 'ok'; st.ok++; c.sat = Math.min(100, c.sat + 10); this.say(c.name + ': obiettivo "' + gl.n + '" raggiunto (' + M.f.eur(got) + ')', 'up'); this.p.adv.rep = Math.min(100, this.p.adv.rep + (.8 + c.tier * .25)); }
    else if (ratio >= .8) { gl.out = 'part'; st.part++; c.sat = Math.max(0, c.sat - 3); this.say(c.name + ': "' + gl.n + '" raggiunto solo in parte (' + M.f.pc(ratio, 0) + ')', 'mid'); }
    else { gl.out = 'fail'; st.fail++; c.sat = Math.max(0, c.sat - 22); this.p.adv.rep = Math.max(0, this.p.adv.rep - (1.2 + c.tier * .4)); this.say(c.name + ': obiettivo "' + gl.n + '" mancato (' + M.f.pc(ratio, 0) + ')', 'dn'); }
  } else if (gl.kind === 'target') {
    const ratio = V / gl.amt; gl.res = ratio; const st = this.p.adv.st;
    if (ratio >= 1) { gl.out = 'ok'; st.ok++; c.sat = Math.min(100, c.sat + 10); this.p.adv.rep = Math.min(100, this.p.adv.rep + 1 + c.tier * .25); this.say(c.name + ': traguardo "' + gl.n + '" raggiunto', 'up'); }
    else if (ratio >= .85) { gl.out = 'part'; st.part++; c.sat -= 3; } else { gl.out = 'fail'; st.fail++; c.sat = Math.max(0, c.sat - 18); this.p.adv.rep = Math.max(0, this.p.adv.rep - 1); this.say(c.name + ': traguardo "' + gl.n + '" mancato', 'dn'); }
  }
  c.hist.push({ d: this.w.day, n: gl.n, o: gl.out, r: gl.res });
  if (c.goals.every(g => g.done || g.kind === 'income' || g.kind === 'pres' || g.kind === 'emerg') && this.rng.c(.5)) { const t = this.rng.p(['grow', 'ret', 'leg', 'travel', 'house', 'edu']); const share = .6; const g = this.advGoal(t, Object.assign({}, c, { v0: Math.max(1000, V), contrib: c.contrib }), share); g.id = c.gid++; c.goals.push(g); this.say(c.name + ' ha un nuovo obiettivo: ' + g.n, 'mid'); }
};
GP2.advMonth = function () {
  const A = this.p.adv, w = this.w, d = w.day, P = this.p; A.mon++; if (!A.team) this.advT();
  const cap = M.ADV.hrs + M.ADV.ass * A.ass; let need = 0; let rev = 0, nAct = 0, sat = 0; let ok = 0;
  for (const c of A.clients.slice()) if (!c.ad) need += M.A_TIER[c.tier].hrs; A.hrsUsed = need + A.hrsMeet; const over = A.hrsUsed / cap;
  A.hrsMeet = 0; A.over = over;
  const left = [];
  for (const c of A.clients.slice()) {
    const V = this.advVal(c); // flussi: versamenti
    const ad = c.ad ? A.team.find(x => x.id === c.ad) : null; if (c.ad && !ad) c.ad = 0; const rev0 = rev; if (ad) rev += this.advWork(c, ad);
    if (c.jl <= d && c.contrib > 0) { c.cash += c.contrib; c.fl += c.contrib; c._rc = (c._rc || 0) + c.contrib; }
    if (c.pac && c.jl <= d && c.contrib > 0) { if (!this.tradable(c.pac.g)) { c.pac = null; } else { const P = c.pac; P.acc = (P.acc || 0) + Math.round(c.contrib * P.pct); P.k = (P.k || 0) + 1; if (P.k >= (P.fr || 1)) { const amt = Math.min(c.cash, P.acc); if (amt > 20) { this.advTrade(c, P.g, amt); P.n = (P.n || 0) + 1; P.tot = (P.tot || 0) + amt; } P.acc = 0; P.k = 0; } } }
    // rendite periodiche
    for (const g of c.goals) if (!g.done && g.kind === 'income') { const draw = g.amt / 12; const got = this.advWithdraw(c, draw, true); g.paid = (g.paid || 0) + got; g.want = (g.want || 0) + draw; if (got < draw * .97) { g.short = (g.short || 0) + 1; } }
    // commissioni
    const T = M.A_TIER[c.tier]; let fee = V * c.fee.aum / 100 / 12 + c.fee.fix * T.fix / 12; fee = Math.min(fee, V * .02); if (this.w.ext >= 16) fee *= .7;
    if (fee > 0) { const got = this.advWithdraw(c, fee, true); c.fees += got; rev += got; c.fl += got; }
    if (c.fee.perf && A.mon % 12 === 0) { const gain = c.nav / c.hwm - 1; if (gain > 0) { const pf = Math.min(gain * this.advVal(c) * M.ADV.perf, this.advVal(c) * .05); const got = this.advWithdraw(c, pf, true); rev += got; c.perfPaid += got; c.fl += got; c.hwm = c.nav; } }
    if (ad) ad.rm = (ad.rm || 0) + rev - rev0;
    c.navh.push(c.nav); if (c.navh.length > 14) c.navh.shift();
    // soddisfazione
    this.advSatUpdate(c, ad ? ad.over : over);
    // eventi
    this.advEvents(c);
    if (c.sat < 22) c.lowS++; else c.lowS = 0;
    if (c.lowS >= 2 || (c.sat < 12)) left.push(c); else { sat += c.sat; nAct++; }
    if (c.sat > 74 && this.rng.c(.035 + c.tier * .004) && A.prospects.length < M.ADV.pool + 2 * A.mkt + 3) { const q = this.advGen(A.rep + 6); q.exp = d + 35; q.int = 0; q.fromRef = c.id; q.sat = 62; A.prospects.push(q); A.st.refs++; this.say(c.name + ' ti ha presentato un nuovo cliente', 'up'); A.rep = Math.min(100, A.rep + .35); }
  }
  for (const c of left) { const V = this.advVal(c); A.clients = A.clients.filter(x => x !== c); A.gone.push({ n: c.name, k: c.k, v: Math.round(V), d, sat: Math.round(c.sat), why: 'insoddisfatto' }); A.st.left++; A.rep = Math.max(0, A.rep - (.9 + c.tier * .3)); this.say(c.name + ' lascia lo studio e ritira ' + M.f.big(V), 'dn'); if (A.gone.length > 60) A.gone.shift(); }
  // randomici: abbandoni naturali
  for (const c of A.clients.slice()) if (this.rng.c(.0025) && c.sat < 85) { A.clients = A.clients.filter(x => x !== c); A.gone.push({ n: c.name, k: c.k, v: Math.round(this.advVal(c)), d, sat: Math.round(c.sat), why: 'motivi personali' }); this.say(c.name + ' interrompe il rapporto per motivi personali', 'mid'); }
  // costi
  this.advRivMonth(); const tcost = this.advTeamMonth(); const cost = this.costK() * (tcost + rev * (A.rsh || 0) + M.ADV.rent * M.AHQ[A.hq || 0].rent + A.ass * M.ADV.assC + A.comp * M.ADV.compC + M.ADV.mktC[A.mkt] + (this.advVal2() > 5e6 ? 600 : 0));
  P.cash += rev - cost; A.st.rev += rev; A.st.cost += cost; A.ytd += rev - cost;
  // reputazione
  const avg = nAct ? sat / nAct : 55; if (nAct) A.rep = clp(A.rep + (avg - 62) / 60 - (over > 1.15 ? (over - 1.15) * 1.2 : 0), 0, 100);
  let rrr = 0; for (const c of A.clients) rrr += this.advVal(c) * c.fee.aum / 100 + c.fee.fix * M.A_TIER[c.tier].fix; A.rrr = rrr;
  if (P.cash < -30000) { /* indebitamento: interessi */ P.cash *= 1.004; }
  A.avgSat = avg;
  if (A.mon % 3 === 0) { const I = this.advIdent(); if (I) { A.idh = A.idh || []; if (!A.idh.length || A.idh[A.idh.length - 1].k !== I.key) { A.idh.push({ k: I.key, t: I.title + ' · ' + I.line.split(' · ')[0], m: A.mon }); if (A.idh.length > 8) A.idh.shift(); } } }
};
GP2.advVal2 = function () { let s = 0; for (const c of this.p.adv.clients) s += c._v || 0; return s; };
GP2.advAum = function () { let s = 0; for (const c of this.p.adv.clients) s += c._v || this.advVal(c); return s; };
GP2.advYear = function () {
  const A = this.p.adv, P = this.p;
  if (A.ytd > 0 && this.st.tax) { const t = A.ytd * M.ADV.tax; P.cash -= t; A.st.tax += t; this.say('Imposte sul reddito dello studio: ' + M.f.eur(t), 'dn'); } A.ytd = 0;
  // verifica di idoneità
  let ser = 0, minor = 0; const bad = []; for (const c of A.clients) { const v = this.advViol(c); const s = v.filter(x => x.s >= 2).length, m = v.filter(x => x.s === 1).length; ser += s; minor += m; if (s) bad.push(c.name); }
  const pr = (.35 + .03 * Math.min(10, ser)) * (A.comp ? .3 : 1); if (this.rng.u() < pr && (ser || minor > 2)) {
    const fine = Math.min(120000, 3500 * ser + 700 * minor + 1500); P.cash -= fine; A.st.fines += fine; A.st.aud++; A.rep = Math.max(0, A.rep - (1 + ser * .8 + minor * .2));
    this.say('Ispezione dell\'autorità di vigilanza: ' + ser + ' violazioni gravi, ' + minor + ' lievi. Sanzione ' + M.f.eur(fine), 'dn');
  } else if (!A.comp && ser) this.say('Hai ' + ser + ' posizioni non idonee: rischi una sanzione', 'dn');
};
GP2.advFirm = function () { const A = this.p.adv; if (!A) return 0; return (this.w.ext >= 16 ? .8 : 1.3) * M.AHQ[A.hq || 0].firm * (A.rrr || 0) * (.7 + .6 * A.rep / 100); };

/* ---------- soddisfazione ---------- */
GP2.advPerf12 = function (c) { const n = c.navh; const a = n[Math.max(0, n.length - 13)], b = c.nav; const m = Math.min(12, n.length - 1); if (m < 3) return null; return Math.pow(b / a, 12 / m) - 1; };
GP2.advSatUpdate = function (c, over) {
  const w = this.w, d = w.day, pl = this.advPlan(c); c.plan = pl; const X = this.advExpo(c);
  const perf = this.advPerf12(c); let ps = .55; if (perf !== null) ps = clp(.55 + (perf - c.ex * .8) / .2, 0, 1);
  const pk = Math.max.apply(null, c.navh); const dd = 1 - c.nav / pk; c.cdd = dd; c.mdd = Math.max(c.mdd || 0, dd);
  const ds = dd > c.dd ? 0 : 1 - dd / c.dd * .8;
  const T = M.A_TIER[c.tier]; const cost = this.advCosts(c); const fair = T.fee / 100 * .7 + .003; const fs = clp(1 - (cost - fair * (1 + (1 - c.fs) * .9)) / (.01 * (.5 + c.fs)), 0, 1);
  const since = d - c.lc; const cs = since <= c.ci ? 1 : clp(1 - (since - c.ci) / c.ci, 0, 1) * (1 - 0);
  const v = this.advViol(c); let vs = 1; for (const x of v) vs -= x.s === 2 ? .45 : x.s === 1 ? .25 : .1; vs = clp(vs, 0, 1);
  const wp = .14 + .18 * c.gr, wf = .05 + .12 * c.fs, wd = .08 + .08 * (1 - c.pa), wg = .3, wc = .1, wv = .22; const sw = wp + wf + wd + wg + wc + wv;
  let tgt = 100 * (wg * pl.p + wp * ps + wd * ds + wf * fs + wc * cs + wv * vs) / sw;
  tgt -= Math.max(0, (over || 0) - 1) * 30; if (c.org) tgt += 2;
  let s = c.sat + (tgt - c.sat) * .2; c.sat = clp(s, 0, 100); c.sath.push(Math.round(c.sat)); if (c.sath.length > 80) c.sath.shift(); c.tgt = tgt; c.cmp = { g: pl.p, p: ps, d: ds, f: fs, c: cs, v: vs };
};

/* ---------- eventi ---------- */
M.AEV = {
  panic: { w: 0, tx: (c, x) => `${c.name} è nel panico: il portafoglio è sceso del ${M.f.pc(x.dd, 0)} dai massimi e dice di non reggere. Vuole vendere tutto.`, o: [
    ['Rassicuralo con calma', (G, c) => { const p = clp(.3 + .3 * G.p.adv.rep / 100 + .3 * c.sat / 100 - .25 * (c.cdd / c.dd - 1), .05, .92); if (G.rng.u() < p) { c.sat = Math.min(100, c.sat + 6); G.p.adv.st.saved++; c.lc = G.w.day; return 'Lo hai convinto a restare. Fiducia rafforzata.'; } const V = G.advVal(c); G.advRebal(c, { mon: .5, gs: .3 }); c.sat -= 12; return 'Non ha voluto sentire ragioni: ha venduto metà e la sua fiducia cala.'; }],
    ['Riduci il rischio ora', (G, c) => { c.sat += 3; c.lc = G.w.day; c.calm = G.w.day + 30; return 'Gli hai promesso di ridurre il rischio: fallo subito, altrimenti se ne accorgerà.'; }],
    ['Lascia che venda', (G, c) => { G.advRebal(c, { mon: .6, gs: .4 }); c.sat -= 14; c.tr++; return 'Ha venduto tutto. Fatica a perdonartelo.'; }]] },
  withdraw: { w: 1, ok: c => c.tier >= 0, mk: (G, c) => ({ f: Math.round(G.rng.r(.1, .4) * 100) / 100 }), tx: (c, x) => `${c.name} vuole ritirare il ${M.f.pc(x.f, 0)} del patrimonio per togliersi uno sfizio.`, o: [
    ['Approva il prelievo', (G, c, x) => { G.advWithdraw(c, G.advVal(c) * x.f, true); c.sat += 3; for (const g of c.goals) if (g.kind !== 'emerg') g.amt *= 1; return 'Prelievo eseguito: gli obiettivi ne risentono.'; }],
    ['Prova a dissuaderlo', (G, c, x) => { if (G.rng.u() < .3 + .4 * c.sat / 100 + .2 * G.p.adv.rep / 100) { c.sat += 3; c.lc = G.w.day; return 'Ti ha ascoltato e ha rinunciato.'; } G.advWithdraw(c, G.advVal(c) * x.f, true); c.sat -= 5; return 'Non si è convinto e ha ritirato comunque.'; }],
    ['Rifiuta', (G, c, x) => { c.sat -= c.gr > .6 ? 12 : 7; return 'Il cliente si sente trattato con sufficienza.'; }]] },
  jobloss: { w: .7, ok: c => !c.org && c.age < 63 && c.jl <= 0, tx: c => `${c.name} ha perso il lavoro. Chiede se può fermare i versamenti e quanto può contare sul patrimonio.`, o: [
    ['Usa il fondo emergenza e ricalcola il piano', (G, c) => { c.jl = G.w.day + 252; const need = c.contrib * 6; G.advWithdraw(c, need, true); c.sat += 4; c.lc = G.w.day; return 'Hai stabilizzato la situazione.'; }],
    ['Sospendi i versamenti e basta', (G, c) => { c.jl = G.w.day + 252; c.sat += 1; return 'Versamenti sospesi per un anno.'; }],
    ['Non intervenire', (G, c) => { c.jl = G.w.day + 252; c.sat -= 9; return 'Il cliente si è sentito solo.'; }]] },
  inherit: { w: .6, mk: (G, c) => ({ f: Math.round(G.rng.r(.1, .55) * 100) / 100, n: G.rng.p(['un\'eredità', 'una buonuscita', 'un premio di produzione', 'la vendita di un immobile']) }), tx: (c, x) => `${c.name} ha ricevuto ${x.n}: circa il ${M.f.pc(x.f, 0)} del patrimonio. Che ne facciamo?`, o: [
    ['Prendi in carico il versamento', (G, c, x) => { const add = G.advVal(c) * x.f; c.cash += add; c.fl += add; c.sat += 6; c.lc = G.w.day; return 'Capitale versato sul conto: ora sta a te investirlo.'; }],
    ['Tieni in liquidità per ora', (G, c, x) => { const add = G.advVal(c) * x.f; c.cash += add; c.fl += add; c.sat += 3; return 'Versato in liquidità.'; }]] },
  baby: { w: .5, ok: c => !c.org && c.age < 45 && !c.goals.some(g => g.t === 'edu'), tx: c => `${c.name} annuncia che aspetta un figlio. Servirà un piano per gli studi.`, o: [
    ['Aggiungi un obiettivo e aggiorna il piano', (G, c) => { const g = G.advGoal('edu', Object.assign({}, c, { v0: Math.max(c.v0, G.advVal(c)) }), .5); g.due = G.w.day + 18 * 252; g.id = c.gid++; c.goals.push(g); c.contrib = Math.round(c.contrib * 1.1); c.sat += 4; c.lc = G.w.day; return 'Nuovo obiettivo inserito.'; }],
    ['Rimanda a dopo la nascita', (G, c) => { c.sat -= 3; return 'Il cliente sperava in un piano subito.'; }]] },
  house: { w: .5, ok: c => c.goals.some(g => g.t === 'house' && !g.done), tx: c => `${c.name} ha trovato la casa dei sogni, ma serve prima del previsto.`, o: [
    ['Anticipa e metti in sicurezza i fondi', (G, c) => { const g = c.goals.find(x => x.t === 'house' && !x.done); if (!g) return 'Nel frattempo la questione si è risolta.'; g.due = G.w.day + 200; g.amt = Math.round(g.amt * 1.1); c.sat += 4; c.lc = G.w.day; return 'Fondi spostati su strumenti più sicuri.'; }],
    ['Mantieni il piano', (G, c) => { c.sat -= 4; return 'Il cliente teme di perdere l\'occasione.'; }],
    ['Sconsiglia l\'acquisto', (G, c) => { c.sat -= 7; return 'Il cliente non ha gradito.'; }]] },
  tip: { w: 1.1, ok: c => c.gr > .35 && c.org === 0, mk: (G, c) => ({ f: Math.round(G.rng.r(.05, .22) * 100) / 100, k: G.rng.p(['cry', 'cry15', 'mom', 'ndx', 'tech']) }), tx: (c, x) => `${c.name} ha sentito da un amico che ${M.AMENU[x.k].n} "va fortissimo" e vuole investirci il ${M.f.pc(x.f, 0)}.`, o: [
    ['Dissuadilo e spiega i rischi', (G, c) => { if (G.rng.u() < .35 + .35 * (1 - c.gr) + .25 * G.p.adv.rep / 100) { c.sat += 3; c.lc = G.w.day; return 'Ha capito e ha desistito.'; } c.sat -= 7; return 'Non si è convinto e ci è rimasto male.'; }],
    ['Concedi una piccola quota (3%)', (G, c, x) => { const W = G.advW(c); const V = G.advVal(c); G.advTrade(c, G.advGid(x.k), V * .03 * 0 + Math.min(c.cash, V * .03)); c.sat += 3; c.tr++; return 'Quota satellite acquistata.'; }],
    ['Esegui come richiesto', (G, c, x) => { const V = G.advVal(c); G.advWithdraw(c, 0, true); const W = G.advSuggest(c); const t = {}; for (const k in W) t[k] = W[k] * (1 - x.f); t[x.k] = (t[x.k] || 0) + x.f; G.advRebal(c, t); c.sat += 6; c.lc = G.w.day; c.over = 1; return 'Eseguito: il cliente è felice, ma il portafoglio è più rischioso.'; }]] },
  feecut: { w: .8, ok: c => c.fee.aum > 0.3 && c.tier >= 1, tx: c => `${c.name} ti chiede uno sconto sulla commissione: "In banca me lo fanno a meno".`, o: [
    ['Concedi il 20% di sconto', (G, c) => { c.fee.aum = Math.round(c.fee.aum * .8 * 100) / 100; c.sat += 8; return 'Commissione ridotta.'; }],
    ['Un piccolo ritocco (10%)', (G, c) => { c.fee.aum = Math.round(c.fee.aum * .9 * 100) / 100; c.sat += 3; return 'Ritocco concesso.'; }],
    ['Rifiuta e mostra i risultati', (G, c) => { const p = G.advPerf12(c); if (p !== null && p > c.ex * .8) { c.sat += 1; return 'I risultati parlano: ha accettato.'; } c.sat -= 9; return 'I risultati non convincono: delusione.'; }]] },
  divorce: { w: .22, ok: c => !c.org && c.age > 32 && c.age < 65 && c.tier >= 1, tx: c => `${c.name} ti dice che sta divorziando: dovrà dividere il patrimonio.`, o: [
    ['Rifai il piano con lui', (G, c) => { const out = G.advVal(c) * .42; G.advWithdraw(c, out, false); for (const g of c.goals) g.amt = Math.round(g.amt * .62); c.contrib = Math.round(c.contrib * .8); G.advRebal(c, G.advSuggest(c)); c.sat += 2; c.lc = G.w.day; return 'Patrimonio diviso, obiettivi ridimensionati.'; }],
    ['Dividi e basta', (G, c) => { G.advWithdraw(c, G.advVal(c) * .42, false); for (const g of c.goals) g.amt = Math.round(g.amt * .62); c.sat -= 4; return 'Fatto, ma senza supporto.'; }]] },
  scam: { w: .5, ok: c => c.org === 0 && c.gr > .3, tx: c => `${c.name} è stato contattato da un sedicente "gestore" che promette il 12% annuo garantito. Vuole spostare il 30% del patrimonio.`, o: [
    ['Smaschera la truffa', (G, c) => { if (G.rng.u() < .55 + G.p.adv.rep / 250) { c.sat += 7; G.p.adv.st.saved++; c.lc = G.w.day; G.p.adv.rep = Math.min(100, G.p.adv.rep + .5); return 'Gli hai evitato un disastro.'; } const l = G.advVal(c) * .3; G.advWithdraw(c, l, false); c.sat -= 25; G.p.adv.rep = Math.max(0, G.p.adv.rep - 3); return 'Non ti ha ascoltato: ha perso il 30% del patrimonio.'; }],
    ['Vietalo', (G, c) => { if (G.rng.u() < .8) { c.sat -= 3; return 'Ha rinunciato, un po\' offeso.'; } const l = G.advVal(c) * .3; G.advWithdraw(c, l, false); c.sat -= 25; return 'Lo ha fatto lo stesso e ha perso il 30%.'; }],
    ['Lascia che faccia', (G, c) => { const l = G.advVal(c) * .3; G.advWithdraw(c, l, false); c.sat -= 30; G.p.adv.rep = Math.max(0, G.p.adv.rep - 3); return 'È stata una truffa. Ha perso il 30%.'; }]] },
  medical: { w: .45, ok: c => !c.org, mk: (G, c) => ({ f: Math.round(G.rng.r(.06, .2) * 100) / 100 }), tx: (c, x) => `${c.name} ha una spesa medica imprevista pari al ${M.f.pc(x.f, 0)} del patrimonio.`, o: [
    ['Usa prima la liquidità', (G, c, x) => { G.advWithdraw(c, G.advVal(c) * x.f, true); c.sat += 2; c.lc = G.w.day; return 'Pagato con gli strumenti più liquidi.'; }],
    ['Vendi in proporzione', (G, c, x) => { G.advWithdraw(c, G.advVal(c) * x.f, false); c.sat += 0; return 'Pagato vendendo un po\' di tutto.'; }]] },
  review: { w: .9, tx: c => `${c.name} ti chiede di fissare l'incontro annuale di verifica del piano.`, o: [
    ['Fissa l\'incontro (+2 ore)', (G, c) => { G.p.adv.hrsMeet += 2; c.lc = G.w.day; c.sat += 6; return 'Incontro tenuto: il cliente apprezza.'; }],
    ['Rimanda', (G, c) => { c.sat -= 5; return 'Il cliente si sente trascurato.'; }]] },
  bonus: { w: 1.1, ok: c => c.tier <= 3, mk: (G, c) => ({ f: Math.round(G.rng.r(.04, .15) * 100) / 100 }), tx: (c, x) => `${c.name} ha ricevuto un premio e vuole aggiungere il ${M.f.pc(x.f, 0)} al portafoglio.`, o: [
    ['Prendi in carico il versamento', (G, c, x) => { const a = G.advVal(c) * x.f; c.cash += a; c.fl += a; c.sat += 4; return 'Versamento sul conto: ora sta a te investirlo.'; }],
    ['Lascialo in liquidità', (G, c, x) => { const a = G.advVal(c) * x.f; c.cash += a; c.fl += a; c.sat += 1; return 'Versamento in liquidità.'; }]] },
  topup: { w: 1.4, ok: c => c.contrib > 0 && c.jl <= 0 && c.tier >= 0, mk: (G, c) => ({ a: Math.max(500, Math.round(c.contrib * (2 + G.rng.u() * 6) / 100) * 100), v: G.rng.i(3) }),
    tx: (c, x) => [`${c.name} ha messo da parte qualcosa e vuole versare ${M.f.big(x.a)} in più, una tantum.`, `${c.name}: "Ho un po' di risparmi fermi sul conto, vorrei aggiungere ${M.f.big(x.a)} al portafoglio. Come conviene farlo?"`, `${c.name} ti scrive che ha ${M.f.big(x.a)} di extra da versare e chiede se è meglio investirli subito o aspettare.`][x.v || 0], o: [
    ['Prendi in carico il versamento', (G, c, x) => { c.cash += x.a; c.fl += x.a; c.sat += 4; c.lc = G.w.day; return 'Versamento sul conto: ora sta a te investirlo.'; }],
    ['Consiglia di aspettare un momento migliore', (G, c, x) => { c.cash += x.a; c.fl += x.a; c.sat += 1; return 'Il cliente versa, ma resta in liquidità.'; }],
    ['Proponi di alzare il versamento mensile', (G, c, x) => { c.cash += x.a; c.fl += x.a; c.contrib = Math.round(c.contrib * 1.12 / 10) * 10; c.sat += 5; c.lc = G.w.day; return 'Versamento fatto e rata mensile aumentata del 12%.'; }]] },
  fomo: { w: .6, ok: c => c.gr > .5 && c.tr < 99, tx: c => `${c.name} chiede di spostare tutto sulle azioni dopo il rialzo degli ultimi mesi: "Mi sto perdendo il treno!"`, o: [
    ['Spiega perché non conviene', (G, c) => { if (G.rng.u() < .45 + .3 * G.p.adv.rep / 100 + .15 * (1 - c.gr)) { c.sat += 2; c.lc = G.w.day; return 'Ha capito il discorso.'; } c.sat -= 7; return 'Ci è rimasto male.'; }],
    ['Aumenta un po\' il rischio (+1)', (G, c) => { G.advRebal(c, G.advSuggest(c, { bump: 1 })); c.sat += 4; c.lc = G.w.day; c.over = 1; return 'Rischio aumentato di un gradino.'; }],
    ['Esegui senza discutere', (G, c) => { G.advRebal(c, G.advSuggest(c, { risk: 5 })); c.sat += 7; c.over = 1; return 'Fatto: ora è tutto sulle azioni.'; }]] }
};
GP2.advEvents = function (c) {
  const A = this.p.adv, r = this.rng, d = this.w.day;
  if (A.inbox.filter(e => !e.done && e.cid === c.id).length >= 2) return;
  const X = this.advExpo(c);
  if ((c.cdd || 0) > c.dd * 1.05 * (1 + .2 * (c.fid || 0)) && !(c.ev.panic > d) && r.c(.7)) { c.ev.panic = d + 60; this.advPost(c, 'panic', { dd: c.cdd }, 10); A.st.panics++; return; }
  if (!r.c(.1)) return;
  const keys = Object.keys(M.AEV).filter(k => k !== 'panic' && (!M.AEV[k].ok || M.AEV[k].ok(c)) && !(c.ev[k] > d)); if (!keys.length) return;
  let tot = 0; for (const k of keys) tot += M.AEV[k].w; let u = r.u() * tot, key = keys[0]; for (const k of keys) { u -= M.AEV[k].w; if (u <= 0) { key = k; break; } }
  c.ev[key] = d + 160; this.advPost(c, key, M.AEV[key].mk ? M.AEV[key].mk(this, c) : {}, 22);
};
GP2.advPost = function (c, key, x, days) { const A = this.p.adv; const ad = c.ad ? A.team.find(t => t.id === c.ad) : null; A.inbox.unshift({ id: A.eid++, cid: c.id, key, x, day: this.w.day, exp: this.w.day + days, done: 0 }); this.dirty = true; if (ad && key !== 'scam') { const e = A.inbox[0], n = M.AEV[key].o.length, ske = ad.sk * (ad.over > 1.2 ? .85 : 1); const i = this.rng.c(.2 + ske * .7) ? 0 : this.rng.i(n); const r = this.advAnswer(e.id, i); e.res = ad.n + ': ' + r.msg; return; } if (key === 'panic') this.say(c.name + ' è in preda al panico: richiama!', 'dn'); };
GP2.advExpire = function (e) {
  e.done = 1; e.res = 'Nessuna risposta: il cliente si è sentito ignorato.'; const c = this.p.adv.clients.find(x => x.id === e.cid); if (!c) return;
  const o = M.AEV[e.key].o; if (e.key === 'panic') { this.advRebal(c, { mon: .6, gs: .4 }); c.sat -= 16; e.res = 'Non hai risposto: ha venduto tutto.'; } else if (e.key === 'scam') { const l = this.advVal(c) * .3; this.advWithdraw(c, l, false); c.sat -= 30; e.res = 'Non hai risposto: è caduto nella truffa e ha perso il 30%.'; } else c.sat -= 5; this.say(c.name + ': ' + e.res, 'dn');
};
GP2.advAnswer = function (id, i) {
  const A = this.p.adv, e = A.inbox.find(x => x.id === id); if (!e || e.done) return { ok: false, msg: 'Già gestito' }; const c = A.clients.find(x => x.id === e.cid); e.done = 1;
  if (!c) { e.res = 'Il cliente non c\'è più.'; return { ok: true, msg: e.res }; }
  let m; try { m = M.AEV[e.key].o[i][1](this, c, e.x || {}); } catch (err) { m = 'Nel frattempo la situazione è cambiata.'; } e.res = m; c.sat = clp(c.sat, 0, 100); this.dirty = true; return { ok: true, msg: m };
};

/* ---------- azioni del consulente ---------- */
GP2.advCost = function (pr, f) { const T = M.A_TIER[pr.tier]; return f.aum / 100 + f.fix * T.fix / Math.max(1, pr.v0) + (f.ent ? M.ADV.ent / 100 * T.ent / 2.5 / 5 : 0); };
GP2.advInterview = function (id) { const A = this.p.adv, pr = A.prospects.find(x => x.id === id); if (!pr) return { ok: false }; if (pr.int) return { ok: false, msg: 'Già fatto' }; pr.int = 1; pr.rev = pr.rev || {}; for (const q of M.AQ) if (!pr.rev[q.k]) { M.__day = this.w.day; pr.rev[q.k] = q.a(pr); } A.hrsMeet += 1; return { ok: true }; };
GP2.advDefaultFee = function (pr) { const T = M.A_TIER[pr.tier]; const A = this.p.adv; return { aum: A.fee.aum || T.fee, fix: A.fee.fix, ent: A.fee.ent, perf: A.fee.perf }; };
GP2.advHours = function () { const A = this.p.adv; let n = A.hrsMeet || 0; for (const c of A.clients) if (!c.ad) n += M.A_TIER[c.tier].hrs; return { used: n, cap: M.ADV.hrs + M.ADV.ass * A.ass }; };
GP2.advAccept = function (id, f, force) {
  const A = this.p.adv, P = this.p, pr = A.prospects.find(x => x.id === id); if (!pr) return { ok: false, msg: 'Non c\'è più' };
  const H = this.advHours(); if (!force && H.used + M.A_TIER[pr.tier].hrs > H.cap * 1.15) return { ok: false, msg: 'Non hai le ore per seguire un altro cliente: assumi un assistente o rinuncia a qualcuno.' };
  const T = M.A_TIER[pr.tier]; f = f || this.advDefaultFee(pr); const eff = this.advCost(pr, f) * 100; const lim = pr.maxfee + 0.00 + (pr.fromRef ? .25 : 0) + A.rep / 200;
  const allow = lim * (1 + (f.perf ? -.12 : 0));
  if (!force && eff > allow * 1.0 + .15 * 0) { pr.exp -= 6; return { ok: false, msg: (pr.rev && pr.rev.cost) ? `${pr.name} trova le commissioni troppo alte (massimo circa ${allow.toFixed(2).replace('.', ',')}% l'anno).` : pr.name + ' trova le commissioni troppo alte. Fai un colloquio per capire quanto è disposto a pagare.' }; }
  A.prospects = A.prospects.filter(x => x !== pr); delete pr.exp; delete pr.int; pr.fee = { aum: f.aum, fix: f.fix ? 1 : 0, ent: f.ent ? 1 : 0, perf: f.perf ? 1 : 0 };
  pr.sat = pr.sat || 55; pr.ser = [100]; pr.sath = [Math.round(pr.sat || 55)]; pr.lc = this.w.day; pr.day0 = this.w.day; pr.nav = 100; pr.navh = [100]; pr.hwm = 100; pr.v0 = this.advVal(pr); pr._v = pr.v0; pr.hwmN = 100; pr.ok = 1; pr.age = pr.age;
  if (pr.fee.ent) { const e = pr.v0 * M.ADV.ent / 100 * T.ent / 2.5; const got = Math.min(e, pr.cash + 0); const sold = this.advWithdraw(pr, e, true); P.cash += sold; A.st.rev += sold; A.ytd += sold; A.st.ent += sold; pr.costs += sold; }
  pr.hrs = T.hrs; A.clients.push(pr); A.st.acc++; this.say('Nuovo cliente: ' + pr.name + ' (' + M.f.big(pr.v0) + ')', 'up'); return { ok: true, c: pr };
};
GP2.advDecline = function (id) { const A = this.p.adv, pr = A.prospects.find(x => x.id === id); if (!pr) return; A.prospects = A.prospects.filter(x => x !== pr); A.st.dec++; };
GP2.advMeet = function (cid) { const A = this.p.adv, c = A.clients.find(x => x.id === cid); if (!c) return { ok: false }; if (this.w.day - c.lc < 15) return { ok: false, msg: 'Lo hai sentito da poco' }; c.lc = this.w.day; A.hrsMeet += M.A_TIER[c.tier].hrs * .5 + .5; c.sat = Math.min(100, c.sat + 3 + A.rep / 40); return { ok: true }; };
GP2.advDismiss = function (cid) { const A = this.p.adv, c = A.clients.find(x => x.id === cid); if (!c) return; A.clients = A.clients.filter(x => x !== c); A.gone.push({ n: c.name, k: c.k, v: Math.round(this.advVal(c)), d: this.w.day, sat: Math.round(c.sat), why: 'congedato da te' }); };
GP2.advStaff = function (what, delta) {
  const A = this.p.adv; if (delta > 0 && !A.emp) {
    const add = what === 'ass' ? M.ADV.assC : what === 'comp' ? M.ADV.compC : M.ADV.mktC[Math.min(3, A.mkt + 1)] - M.ADV.mktC[A.mkt], cur = what === 'ass' ? A.ass : what === 'comp' ? A.comp : A.mkt, mx = what === 'ass' ? 6 : what === 'comp' ? 1 : 3;
    if (cur >= mx) return { ok: false, msg: 'Già al massimo' }; if (this.p.cash < add * 6) return { ok: false, msg: 'Cassa insufficiente: servono almeno 6 mesi di questo costo (' + M.f.eur(add * 6) + ') in cassa' };
  }
  if (what === 'ass') A.ass = clp(A.ass + delta, 0, 6); else if (what === 'comp') A.comp = clp(A.comp + delta, 0, 1); else if (what === 'mkt') A.mkt = clp(A.mkt + delta, 0, 3); return { ok: true };
};
GP2.advRescue = function () {
  const A = this.p.adv; if (!A || A.emp || this.p.cash >= 0) return; let what = null;
  if (A.mkt > 0) { A.mkt--; what = 'il marketing'; } else if (A.ass > 0) { A.ass--; what = 'un assistente'; } else if (A.comp > 0) { A.comp = 0; what = 'il responsabile compliance'; } else if ((A.hq || 0) > 0) { A.hq--; what = 'la sede (ti trasferisci in una più piccola)'; }
  if (what) { this.say('Cassa in rosso: per ridurre le perdite rinunci a ' + what + '. Servono più clienti o meno costi.', 'dn'); } else if (!A._rs || this.w.day - A._rs > 60) { A._rs = this.w.day; this.say('Cassa in rosso e nessun costo da tagliare: servono nuovi clienti, o dovrai vendere lo studio.', 'dn'); }
};
GP2.advAddPos = function (cid, g, pct) {
  const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' }; if (!this.tradable(g)) return { ok: false, msg: 'Strumento non negoziabile' }; pct = clp(pct, .005, 1);
  const W = this.advW(c), t = {}; for (const k in W) if (k !== 'cash') t[k] = W[k] * (1 - pct); const key = this.advKeyOf(g) || g; t[key] = (t[key] || 0) + pct; const r = this.advRebal(c, t); c.lc = this.w.day; this.p.adv.hrsMeet += .2 * M.A_TIER[c.tier].hrs; return { ok: true, r };
};
GP2.advApply = function (cid, tg) { const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return { ok: false }; const r = this.advRebal(c, tg || this.advSuggest(c)); c.lc = this.w.day; c.sat = Math.min(100, c.sat + 1.5); this.p.adv.hrsMeet += .3 * M.A_TIER[c.tier].hrs; return { ok: true, r }; };

/* ---------- punteggio e classifica ---------- */
GP2.advScore = function () {
  const A = this.p.adv; if (A.sold && A.clients.length < 3) return A.sold.score; const  S = A.st; let ok = 0, tot = 0; for (const c of A.clients) for (const g of c.goals) { if (g.done) { tot++; ok += g.out === 'ok' ? 1 : g.out === 'part' ? .5 : 0; } else if (g.kind !== 'pres') { tot += .5; ok += .5 * clp((c.plan ? (c.plan.gl.find(x => x.id === g.id) || { prog: .5 }).prog : .5), 0, 1); } }
  ok += S.ok * .0; const gs = tot > 0 ? ok / tot : .5; const sat = (A.avgSat || 55) / 100; const aum = this.advAum(); const sc = clp((Math.log10(Math.max(1e4, aum)) - 4) / 4, 0, 1);
  const prof = clp((this.nw().total / Math.max(1, this.p.nw0) - 1) / 2, 0, 1);
  const lost = S.left / Math.max(5, S.acc + 5);
  let sevN = 0; for (const c of A.clients) if (this.advViol(c).some(x => x.s >= 2)) sevN++; const sevShare = A.clients.length ? sevN / A.clients.length : 0;
  let v = 100 * (.34 * gs + .24 * sat + .14 * A.rep / 100 + .14 * sc + .14 * prof) - 25 * lost - Math.min(20, S.fines / 8000) - 30 * sevShare + Math.min(8, (A.team || []).length * .8 + (A.hq || 0) * 1.5);
  return clp(v, 0, 100);
};
/* ---------- rischio dettagliato ---------- */
GP2.advRisk = function (c) {
  const X = this.advExpo(c), V = this.advVal(c), mu = X.mu, sd = Math.max(.003, X.sd), lim = M.A_RISKSD[Math.min(c.rs, c.rr) - 1];
  const worst = mu - 1.65 * sd, tail = mu - 2.33 * sd;
  const lab = sd < .04 ? 'Molto basso' : sd < .08 ? 'Basso' : sd < .13 ? 'Medio' : sd < .2 ? 'Alto' : 'Molto alto';
  return { X, V, mu, sd, lim, ratio: sd / lim, worst, tail, worstE: V * worst, tailE: V * tail, pLoss: AN(-mu / sd), ddTyp: Math.min(.95, sd * 1.7), lab, tolE: c.dd * V };
};
/* ---------- posizioni dettagliate ---------- */
M.ATYPE = { s: 'Azione', p: 'Azione', b: 'Obbligazione', e: 'ETF', m: 'Fondo attivo', u: 'Fondo', c: 'Materia prima', x: 'Cripto', y: 'Valuta' };
GP2.advHoldings = function (c) {
  const w = this.w, V = this.advVal(c) || 1, out = [];
  for (const g in c.pos) { const q = c.pos[g], P = w.PX[+g], v = q * P, cost = (c.bk || {})[g] || v, cl = M.cls(+g); const cx = this.advClassify(+g); const ex = (M.AMENU[this.advKeyOf(+g)] || cx).ex;
    const s = w.series(+g, 253); const r12 = s.v.length > 20 ? s.v[s.v.length - 1] / s.v[0] - 1 : 0;
    out.push({ g: +g, name: w.A[+g] ? w.A[+g].name : '?', type: M.ATYPE[cl] || '', cl, q, P, v, w: v / V, cost, pnl: v - cost, pnlp: cost > 0 ? v / cost - 1 : 0, r12, ex, gov: !!cx.gov || !!(M.AMENU[this.advKeyOf(+g)] || {}).gov });
  }
  if (c.cash > .5) out.push({ g: -1, name: 'Liquidità sul conto', type: 'Liquidità', cl: 'cash', q: c.cash, P: 1, v: c.cash, w: c.cash / V, cost: c.cash, pnl: 0, pnlp: 0, r12: 0, ex: [1, 0, 0, 0, 0] });
  return out.sort((a, b) => b.v - a.v);
};
GP2.advMove = function (cid, g, eur) { // eur>0 acquisto con liquidità, <0 vendita
  const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' }; if (!(Math.abs(eur) >= 1)) return { ok: false, msg: 'Indica un importo' };
  if (!this.tradable(g)) return { ok: false, msg: 'Strumento non negoziabile' };
  if (eur > 0) { if (c.cash < eur * 1.003) return { ok: false, msg: 'Liquidità del cliente insufficiente (' + M.f.eur(c.cash) + '): vendi prima qualcos\'altro o sposta da un altro strumento.' }; const cs = this.advTrade(c, g, eur); if (!cs && eur > 0) return { ok: false, msg: 'Acquisto non eseguito' }; }
  else { if (!(c.pos[g] > 0)) return { ok: false, msg: 'Il cliente non lo possiede' }; this.advTrade(c, g, eur); }
  c.tr++; c.lt = this.w.day; c.lc = this.w.day; this.p.adv.hrsMeet += .15 * M.A_TIER[c.tier].hrs; return { ok: true };
};
GP2.advSwap = function (cid, gf, gt, eur) {
  const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' }; if (!this.tradable(gt)) return { ok: false, msg: 'Strumento non negoziabile' };
  const have = (c.pos[gf] || 0) * this.w.PX[gf]; if (!(have > 0)) return { ok: false, msg: 'Il cliente non possiede lo strumento di partenza' }; eur = Math.min(eur, have);
  this.advTrade(c, gf, -eur); const cs = this.advTrade(c, gt, Math.min(c.cash * .995, eur)); c.tr++; c.lt = this.w.day; c.lc = this.w.day; this.p.adv.hrsMeet += .15 * M.A_TIER[c.tier].hrs; return { ok: true };
};
/* ---------- catalogo ---------- */
M.ACATS = [['etf', 'ETF'], ['fund', 'Fondi attivi'], ['govb', 'Obbligazioni di Stato'], ['corpb', 'Obbligazioni aziendali'], ['stock', 'Azioni'], ['cmd', 'Materie prime'], ['cry', 'Cripto']];
M.ACF = {
  etf: [{ k: 'f1', n: 'Tipo', o: [['', 'Tutti'], ['Azionario globale', 'Azionario globale'], ['Azionario paese', 'Azionario per area o paese'], ['Fattori', 'Fattori (dividendi, value…)'], ['Settoriale', 'Settoriali'], ['Obbligazionario governativo', 'Bond di Stato'], ['Obbligazionario societario', 'Bond aziendali'], ['Bilanciato', 'Bilanciati'], ['Materie prime', 'Materie prime'], ['Cripto', 'Cripto'], ['Monetario', 'Monetario']] }, { k: 'f2', n: 'Rating', o: [['', 'Tutti'], ['3', '★3+'], ['4', '★4+'], ['5', '★5']] }, { k: 'f3', n: 'Distribuzione', o: [['', 'Tutti'], ['dist', 'Tutti quelli che distribuiscono'], ['m', 'Ogni mese'], ['q', 'Ogni trimestre'], ['s', 'Ogni semestre'], ['y', 'Una volta l\'anno'], ['acc', 'Ad accumulazione (non distribuiscono)']] }, { k: 'f4', n: 'Costo annuo (TER)', o: [['', 'Qualsiasi'], ['.3', 'Fino a 0,30%'], ['.6', 'Fino a 0,60%'], ['1', 'Fino a 1%'], ['1.5', 'Fino a 1,5%']] }],
  fund: [{ k: 'f1', n: 'Rating', o: [['', 'Tutti'], ['3', '★3+'], ['4', '★4+'], ['5', '★5']] }, { k: 'f2', n: 'Tipo', o: [['', 'Tutti'], ['Azionari', 'Tutti gli azionari'], ['Azionario globale', 'Azionario globale'], ['Azionario paese', 'Per area o paese'], ['Fattori', 'Fattori (dividendi, valore, crescita, small cap)'], ['Settoriale', 'Settoriali e tematici'], ['Obbligazionari', 'Tutti gli obbligazionari'], ['Obbligazionario governativo', 'Bond di Stato'], ['Obbligazionario societario', 'Bond aziendali'], ['Bilanciati', 'Bilanciati e flessibili']] }, { k: 'f3', n: 'Distribuzione', o: [['', 'Tutti'], ['dist', 'Tutti quelli che distribuiscono'], ['m', 'Ogni mese'], ['q', 'Ogni trimestre'], ['s', 'Ogni semestre'], ['acc', 'Ad accumulazione (non distribuiscono)']] }, { k: 'f4', n: 'Costo annuo (TER)', o: [['', 'Qualsiasi'], ['1', 'Fino a 1%'], ['1.25', 'Fino a 1,25%'], ['1.5', 'Fino a 1,5%'], ['1.75', 'Fino a 1,75%']] }],
  corpb: [{ k: 'f1', n: 'Rating emittente', o: [['', 'Tutti'], ['AA-A', 'AA / A (solidi)'], ['BBB', 'BBB'], ['HY', 'High yield (BB, B)']] }, { k: 'f2', n: 'Scadenza', o: [['', 'Tutte'], ['b', 'Fino a 3 anni'], ['m', '3-7 anni'], ['l', 'Oltre 7 anni']] }],
  govb: [{ k: 'f1', n: 'Paese', o: [['', 'Tutti'], ...M.CT.map((c, i) => [String(i), c.n])] }, { k: 'f2', n: 'Scadenza', o: [['', 'Tutte'], ['b', 'Fino a 3 anni'], ['m', '3-7 anni'], ['l', 'Oltre 7 anni']] }],
  stock: [{ k: 'f1', n: 'Profilo', o: [['', 'Tutti'], ['div', 'Dividendo ≥ 3%'], ['pe', 'P/E ≤ 15'], ['gro', 'Crescita utili ≥ 8%']] }, { k: 'f2', n: 'Rating', o: [['', 'Tutti'], ['3', '★3+'], ['4', '★4+'], ['5', '★5']] }, { k: 'f3', n: 'Borsa', o: [['', 'Tutte le borse']].concat(M.EXCH.map((e, i) => [String(i), e.n + ' · ' + e.cnt + ' titoli'])) }, { k: 'f4', n: 'Area', o: [['', 'Tutte le aree']].concat(M.REG.map((r, i) => [String(i), r.n])) }, { k: 'f5', n: 'Capitalizzazione', o: M.CAPB.map(b => [b[0], b[0] ? b[1] : 'Tutte']) }, { k: 'f6', n: 'Valutazione (P/E)', o: [['', 'Qualsiasi'], ['l', 'Bassa (fino a 12)'], ['m', 'Media (12–25)'], ['h', 'Alta (oltre 25)'], ['n', 'In perdita']] }, { k: 'f7', n: 'Andamento 3 mesi', o: [['', 'Qualsiasi'], ['up', 'In salita (oltre +5%)'], ['dn', 'In calo (sotto −5%)'], ['fl', 'Fermo (±5%)']] }]
};
M.FYF = { k: 'fy', n: 'Rendimento 1 anno', o: [['', 'Qualsiasi'], ['p20', 'Oltre +20%'], ['p10', 'Oltre +10%'], ['p0', 'Positivo'], ['n0', 'Negativo'], ['n10', 'Sotto −10%'], ['n25', 'Sotto −25%']] };
for (const k of ['etf', 'fund', 'corpb', 'govb', 'stock']) M.ACF[k].push(M.FYF); M.ACF.cmd = [M.FYF]; M.ACF.cry = [M.FYF];
M.ASORT = {
  etf: [['def', 'Predefinito', 1], ['star', 'Rating', -1], ['ter', 'Costo', 1], ['r', 'Rendimento 1 anno', -1], ['pe', 'P/E', 1], ['yld', 'Reddito annuo', -1], ['vol', 'Rischio', 1], ['n', 'Nome', 1]],
  fund: [['def', 'Predefinito', 1], ['star', 'Rating', -1], ['ter', 'Costo', 1], ['r', 'Rendimento 1 anno', -1], ['pe', 'P/E', 1], ['yld', 'Reddito annuo', -1], ['vol', 'Rischio', 1], ['n', 'Nome', 1]],
  corpb: [['def', 'Predefinito', 1], ['rat', 'Rating', 1], ['ytm', 'Rendimento', -1], ['cpn', 'Cedola', -1], ['T', 'Scadenza', 1], ['r', 'Rendimento 1 anno', -1], ['n', 'Nome', 1]],
  govb: [['def', 'Predefinito', 1], ['ytm', 'Rendimento', -1], ['cpn', 'Cedola', -1], ['T', 'Scadenza', 1], ['r', 'Rendimento 1 anno', -1], ['n', 'Nome', 1]],
  stock: [['def', 'Più grandi', 1], ['star', 'Rating', -1], ['cap', 'Capitalizzazione', -1], ['pe', 'P/E', 1], ['div', 'Dividendo', -1], ['gro', 'Crescita utili', -1], ['r', 'Rendimento 1 anno', -1], ['vol', 'Rischio', 1], ['n', 'Nome', 1]],
  cmd: [['def', 'Predefinito', 1], ['r', 'Rendimento 1 anno', -1], ['vol', 'Rischio', 1], ['n', 'Nome', 1]], cry: [['def', 'Predefinito', 1], ['r', 'Rendimento 1 anno', -1], ['vol', 'Rischio', 1], ['n', 'Nome', 1]]
};
M.fundKind = function (f) { const r = f.rule || {}; if (r.mix) return 'Bilanciato'; if (r.cash) return 'Monetario'; if (r.cls === 'b') return r.corp ? 'Obbligazionario societario' : 'Obbligazionario governativo'; if (r.cls === 'c') return 'Materie prime'; if (r.cls === 'x') return 'Cripto'; if (r.u === 'sec') return 'Settoriale'; if (r.by && r.by !== 'cap' || r.wt === 'eq') return 'Fattori'; if (r.u === 'ex' || r.u === 'reg') return 'Azionario paese'; return 'Azionario globale'; };
M.fundGroup = function (f) { const r = f.rule || {}; return r.mix ? 'Bilanciati' : r.cls === 'b' ? 'Obbligazionari' : 'Azionari'; };
/* comparto di un fondo pensione creato dal giocatore (senza etichetta propria): dedotto dalla quota azionaria effettiva; solo presentazione */
GP2.fpStyle = function (f) {
  if (!f || f.prod !== 'fp') return ''; if (f.gar) return 'Comparto Garantito'; let s = 0; try { s = this.instFund ? this.instFund(f).s : 0; } catch (e) { s = 0; }
  return s < .03 ? 'Comparto Obbligazionario Puro' : s < .125 ? 'Comparto Obbligazionario Misto' : s < .275 ? 'Comparto Prudente' : s < .5 ? 'Comparto Bilanciato' : s < .725 ? 'Comparto Crescita' : s < .925 ? 'Comparto Dinamico' : 'Comparto Azionario';
};
/* rating delle azioni (1-5 stelle): crescita, valutazione, dividendo e andamento; classifica percentile su tutti i titoli vivi */
GP2.stockStar = function (g) {
  const w = this.w, k = Math.floor(w.day / 5) + ':' + M.NS; let c = this._srt;
  if (!c || c.k !== k) {
    const sc = new Float32Array(M.NS).fill(NaN), ids = []; const cl = (x, a, b) => x < a ? a : x > b ? b : x;
    for (let i = 0; i < M.NS; i++) { if (!w.alive[i]) continue; const eps = w.eps[i], P = w.PX[i], pe = eps > 0 ? P / eps : -1, dy = eps > 0 ? w.pay[i] * eps / P : 0, gr = w.gt[i] + M.SECT[w.sec[i]].g;
      sc[i] = .30 * cl(gr / .12, -1, 1) + .25 * (pe > 0 ? cl((22 - pe) / 22, -1, 1) : -1) + .15 * cl(dy / .05, 0, 1) + .20 * cl(w.ret(i, 252) / .4, -1, 1) + .10 * cl(w.ret(i, 63) / .15, -1, 1); ids.push(i); }
    ids.sort((x, y) => sc[x] - sc[y] || x - y); const st = new Uint8Array(M.NS).fill(3), n = ids.length;
    ids.forEach((i, j) => { const p = (j + .5) / n; st[i] = p > .9 ? 5 : p > .675 ? 4 : p > .325 ? 3 : p > .1 ? 2 : 1; });
    c = this._srt = { k, st };
  }
  return c.st[g] || 3;
};
/* P/E: per un titolo prezzo/utile; per fondi, ETF e indici la media (armonica) dei P/E dei titoli in portafoglio; null se non applicabile */
GP2.peOf = function (g) {
  const w = this.w; if (g < M.NS) { const e = w.eps[g]; return e > 0 ? w.PX[g] / e : null; }
  const f = w.fundMap[g]; if (!f || !f.mem) return null; let ey = 0, sw = 0;
  for (let j = 0; j < f.mem.length; j++) { const m = f.mem[j]; if (m < M.NS) { const wj = f.w[j]; if (!(wj > 0)) continue; sw += wj; const e = w.eps[m]; if (e > 0) ey += wj * e / w.PX[m]; } }
  return sw > .3 && ey > 0 ? sw / ey : null;
};
GP2.advCatalog = function (cat, o) {
  if (typeof o !== 'object' || o === null) o = { sec: o }; const w = this.w, out = [], sector = o.sec, f1 = o.f1 || '', f2 = o.f2 || '', f3 = o.f3 || '', f4 = +o.f4 || 0; const pc1 = (x, d) => (x * 100).toFixed(d === undefined ? 1 : d).replace('.', ',') + '%'; const star = n => '★'.repeat(n || 3) + '☆'.repeat(5 - (n || 3));
  const matB = T => T < 3.5 ? 'b' : T < 7.5 ? 'm' : 'l';
  for (const g of w.gids) {
    const k = M.cls(g), a = w.A[g]; if (!a || !this.tradable(g)) continue;
    let ok = false, sub = '', m = {};
    if (cat === 'etf' && (k === 'e' || (k === 'u' && w.fundMap[g] && w.fundMap[g].kind === 'e' && !w.fundMap[g].closed))) { const f = w.fundMap[g]; const kind = f ? M.fundKind(f) : 'Azionario globale'; if (f1 && kind !== f1) continue; if (f2 && (f ? f.stars : 3) < +f2) continue; if (f4 && f && f.ter > f4 + 1e-9) continue; if ((o.f5 || o.f6 || o.f7) && !this.issFilterOk(g, o)) continue; ok = true; m = { star: f ? f.stars : 3, ter: f ? f.ter : 0 }; sub = kind + ' · ' + star(m.star) + (f ? ' · costo ' + f.ter.toFixed(2).replace('.', ',') + '%' : '') + (f && f.kind !== 'i' && this.issuerOf ? (() => { const R = this.issuerOf(g); return R ? ' · ' + R.n : ''; })() : ''); }
    else if (cat === 'fund' && (k === 'm' || (k === 'u' && !(w.fundMap[g] && (w.fundMap[g].closed || w.fundMap[g].kind === 'e'))))) { const f = w.fundMap[g]; if (f1 && (f ? f.stars : 3) < +f1) continue; if (f2 && /^Pens/.test(f2)) { if (!f || f.prod !== 'fp') continue; if (f2 !== 'Pens') { const st = f.style || this.fpStyle(f); if (st !== f2.slice(5) && !(f2 === 'Pens:Ciclo' && /^Comparto Ciclo di Vita/.test(st || ''))) continue; } } else if (f2 && f && M.fundGroup(f) !== f2 && M.fundKind(f) !== f2 && !(f2 === 'Azionario globale' && f.kind === 'm' && f.rule && f.rule.u === 'all' && !f.rule.mix)) continue; if (f4 && f && f.ter > f4 + 1e-9) continue; if ((o.f5 || o.f6 || o.f7) && !this.issFilterOk(g, o)) continue; ok = true; m = { star: f ? f.stars : 3, ter: f ? f.ter : 0 }; sub = (f && (f.style || (f.prod === 'fp' && this.fpStyle(f))) ? (f.style || this.fpStyle(f)) : 'Fondo attivo') + (f && f.prod === 'fp' && this.instFund ? (() => { try { return ' · azioni ' + Math.round(this.instFund(f).s * 100) + '%'; } catch (e) { return ''; } })() : '') + ' · ' + star(m.star) + (f ? ' · costo ' + f.ter.toFixed(2).replace('.', ',') + '%' : '') + (f && f.kind !== 'i' && this.issuerOf ? (() => { const R = this.issuerOf(g); return R ? ' · ' + R.n : ''; })() : ''); }
    else if ((cat === 'govb' || cat === 'corpb') && k === 'b') {
      const b = w.bonds.find(x => x.gid === g); const gov = !b || b.corp < 0; if ((cat === 'govb') !== gov) continue; if (!b) continue; if (b.bill) continue;
      const T = Math.max(b.T, 0), ytm = w.bondYield(g); const ri = b.rat ? M.CRAT.indexOf(b.rat) : 0;
      if (f2 && matB(T) !== f2) continue;
      if (cat === 'govb') { if (f1 && String(b.ct) !== f1) continue; } else { const rb = b.rat === 'AA' || b.rat === 'A' ? 'AA-A' : b.rat === 'BBB' ? 'BBB' : 'HY'; if (f1 && rb !== f1) continue; }
      ok = true; m = { rat: ri, ytm: ytm > 90 ? -1 : ytm, cpn: b.c * 100, T };
      sub = (gov ? M.CT[b.ct].n : 'Rating ' + b.rat) + ' · cedola ' + (b.c * 100).toFixed(2).replace('.', ',') + '% · scad. ' + (b.my || '') + ' · rend. ' + (b.def ? 'default' : ytm.toFixed(2).replace('.', ',') + '%');
    }
    else if (cat === 'stock' && k === 's') {
      if (sector !== undefined && sector >= 0 && w.sec[g] !== sector) continue;
      const pe = w.eps[g] > 0 ? w.PX[g] / w.eps[g] : 999, dy = w.yieldOf(g), gr = w.gt[g] + M.SECT[w.sec[g]].g;
      if (f1 === 'div' && dy < .03) continue; if (f1 === 'pe' && pe > 15) continue; if (f1 === 'gro' && gr < .08) continue;
      const stS = this.stockStar(g); if (f2 && stS < +f2) continue;
      if (f3 !== '' && w.exch[g] !== +f3) continue; if (o.f4 !== undefined && o.f4 !== '' && w.reg_[g] !== +o.f4) continue;
      { const cp = w.capM(g), z5 = o.f5 || ''; if (!M.capOk(cp, z5)) continue; const z6 = o.f6 || ''; if (z6 === 'l' && pe > 12) continue; if (z6 === 'm' && (pe <= 12 || pe > 25)) continue; if (z6 === 'h' && (pe <= 25 || pe === 999)) continue; if (z6 === 'n' && pe !== 999) continue; const z7 = o.f7 || ''; if (z7) { const r3 = w.ret(g, 63); if (z7 === 'up' && r3 <= .05) continue; if (z7 === 'dn' && r3 >= -.05) continue; if (z7 === 'fl' && Math.abs(r3) > .05) continue; } }
      ok = true; m = { cap: w.capM(g), pe, div: dy, gro: gr, star: stS }; sub = M.SECT[w.sec[g]].n + ' · ' + star(m.star) + ' · ' + M.f.big(m.cap * 1e6) + (pe !== 999 ? ' · P/E ' + pe.toFixed(1).replace('.', ',') : ' · in perdita') + ' · div. ' + pc1(dy, 1);
    }
    else if (cat === 'cmd' && k === 'c') { ok = true; sub = 'Materia prima'; } else if (cat === 'cry' && k === 'x') { ok = true; sub = 'Cripto'; }
    if (!ok) continue; if ((cat === 'etf' || cat === 'fund')) { const f = w.fundMap[g], df = f ? f.dist || 0 : 0; if (f3 === 'dist' && !df) continue; if (f3 === 'm' && df !== 12) continue; if (f3 === 'q' && df !== 4) continue; if (f3 === 's' && df !== 2) continue; if (f3 === 'y' && df !== 1) continue; if (f3 === 'acc' && df) continue; if (df && M.Res) { m.yld = M.Res.yieldOf(w, g); sub += ' · reddito ' + pc1(m.yld, 1); } else m.yld = 0; } const s = w.series(g, 253); const n = s.v.length; const r12 = n > 20 ? s.v[n - 1] / s.v[0] - 1 : 0;
    { const fy = o.fy; if (fy) { if (fy === 'p20' && r12 < .2) continue; if (fy === 'p10' && r12 < .1) continue; if (fy === 'p0' && r12 <= 0) continue; if (fy === 'n0' && r12 >= 0) continue; if (fy === 'n10' && r12 > -.1) continue; if (fy === 'n25' && r12 > -.25) continue; } }
    let vol = 0; if (n > 20) { let s1 = 0, s2 = 0; for (let i = 1; i < n; i++) { const x = s.v[i] / s.v[i - 1] - 1; s1 += x; s2 += x * x; } const mu = s1 / (n - 1); vol = Math.sqrt(Math.max(0, s2 / (n - 1) - mu * mu)) * 15.87; }
    m.r = r12; m.vol = vol; if (cat === 'etf' || cat === 'fund') { const pe0 = this.peOf(g); m.pe = pe0 === null ? 999 : pe0; if (pe0 !== null) sub += ' · P/E ' + pe0.toFixed(1).replace('.', ','); } m.n = a.name; m.cap = m.cap || 0;
    if (cat !== 'govb' && cat !== 'corpb' && cat !== 'stock' || true) sub += (vol > 0 && (cat === 'etf' || cat === 'fund' || cat === 'cmd' || cat === 'cry') ? ' · rischio ' + pc1(vol, 0) : '');
    out.push({ g, name: a.name, tk: a.tk, sub: sub + (w.fundMap[g] && w.fundMap[g].dist ? ' · distribuisce ' + ({ 12: 'ogni mese', 4: 'ogni trimestre', 2: 'ogni semestre', 1: 'ogni anno' })[w.fundMap[g].dist] : ''), r12, cap: m.cap, P: w.PX[g], m });
  }
  const sk = o.sort || 'def', def = (M.ASORT[cat] || []).find(x => x[0] === sk), dir = o.dir || (def ? def[2] : 1);
  if (sk === 'n') out.sort((a, b) => dir * a.name.localeCompare(b.name, 'it'));
  else if (sk !== 'def' && out.length) { const key = sk === 'star' ? 'star' : sk; out.sort((a, b) => { const x = a.m[key], y = b.m[key]; if (x === y || (x === undefined && y === undefined)) return b.m.cap - a.m.cap || 0; if (key === 'pe') { if (x > 900) return 1; if (y > 900) return -1; } if (key === 'ytm') { if (x < 0) return 1; if (y < 0) return -1; } return dir * (x - y); }); }
  else if (cat === 'stock') out.sort((a, b) => b.cap - a.cap);
  return out;
};
/* ---------- colloquio ---------- */
M.AQ = [
  { k: 'exp', q: 'Che esperienza ha con gli investimenti?', a: c => c.gr > .7 && c.fs > .6 ? 'Ho fatto da solo per anni: so il fatto mio, e controllo ogni costo.' : c.gr > .65 ? 'Qualche azione, un po\' di cripto… ho sempre cercato il colpo grosso.' : c.pa > .7 ? 'Poca, ma preferisco andare con calma e capire.' : 'In pratica solo il conto in banca e qualche fondo che mi hanno proposto.' },
  { k: 'loss', q: 'Se il portafoglio perdesse il 20% in un mese, cosa farebbe?', a: c => c.dd < .12 ? 'Venderei subito tutto, non ci dormirei la notte.' : c.dd < .22 ? 'Mi preoccuperei molto e probabilmente venderei in parte.' : c.dd < .35 ? 'Starei calmo, ma sarei a disagio e vorrei sentirla.' : 'Non mi spaventa: i mercati risalgono.' },
  { k: 'cap', q: 'Quanto potrebbe perdere senza cambiare la sua vita?', a: c => ['Praticamente nulla: questi soldi mi servono.', 'Una piccola parte, qualche punto.', 'Una parte importante, non tutto.', 'Una cifra significativa, ho altre entrate.', 'Anche una gran parte: ho un patrimonio molto più ampio.'][c.rr - 1] },
  { k: 'cost', q: 'Cosa pensa delle commissioni?', a: c => c.fs > .75 ? 'Le guardo al centesimo. Se sono alte me ne vado.' : c.fs > .5 ? 'Devono essere ragionevoli e le voglio chiare.' : c.fs > .3 ? 'Se il servizio è buono le pago volentieri.' : 'Non mi interessano, conta il risultato.' },
  { k: 'want', q: 'Ci sono strumenti che vuole o che esclude?', a: c => c.wants.length ? 'Sì: ' + c.wants.map(w => M.AWANT[w] || w).join('; ') + '.' : 'Nessuna preferenza particolare, mi fido di lei.' },
  { k: 'goal', q: 'Mi racconta i suoi obiettivi e le scadenze?', a: c => 'Mi interessa: ' + c.goals.map(g => g.n.toLowerCase()).join(', ') + '.' },
  { k: 'cash', q: 'Di quanta liquidità ha bisogno subito?', a: c => { const e = c.goals.find(g => g.kind === 'emerg'); const l = c.goals.filter(g => g.kind === 'lump' && (g.due - M.__day) < 600); return e || l.length ? 'Tengo da parte ' + (e ? M.f.eur(e.amt) + ' per le emergenze' : '') + (e && l.length ? ' e ' : '') + (l.length ? 'ho spese in arrivo a breve' : '') + '.' : 'Non ho esigenze di liquidità imminenti.'; } },
  { k: 'fam', q: 'Com\'è la sua situazione di reddito e familiare?', a: c => (c.contrib > 0 ? 'Posso mettere da parte circa ' + M.f.eur(c.contrib) + ' al mese.' : 'Non riesco a versare altro, è tutto qui.') + (c.age < 40 ? ' Sono giovane, il tempo è dalla mia parte.' : c.age > 62 ? ' Ormai il tempo davanti a me è meno.' : '') },
  { k: 'hist', q: 'Cosa ha già e perché lo ha scelto?', a: c => c.bankU ? 'Ho dei fondi che mi ha venduto la banca. Non so bene quanto mi costino.' : c.conc ? 'Gran parte è in un titolo che conosco bene, quello della mia azienda o di un amico.' : 'Un po\' di tutto, comprato nel tempo, senza un vero piano.' },
  { k: 'past', q: 'Come ha vissuto i cali di mercato passati?', a: c => c.pa < .3 ? 'Malissimo: ho venduto nel momento sbagliato più di una volta.' : c.pa < .6 ? 'Con ansia, ma ho tenuto duro quasi sempre.' : 'Con calma: so che passano.' }
];
GP2.advAsk = function (id, key) {
  const A = this.p.adv, c = A.prospects.find(x => x.id === id) || A.clients.find(x => x.id === id); if (!c) return { ok: false, msg: 'Non trovato' }; c.rev = c.rev || {}; if (c.rev[key]) return { ok: false, msg: 'Già chiesto' };
  const q = M.AQ.find(x => x.k === key); M.__day = this.w.day; c.rev[key] = q.a(c); A.hrsMeet += .25; c.int = 1; if (A.clients.includes(c)) { c.lc = this.w.day; c.sat = Math.min(100, c.sat + .8); } return { ok: true, a: c.rev[key] };
};
/* ---------- proposte al cliente ---------- */
M.APITCH = [
  { k: 'down', n: 'Proporre di ridurre il rischio', d: 'Meno oscillazioni, rendimento atteso più basso.' },
  { k: 'up', n: 'Proporre di rischiare di più', d: 'Più azioni e crescita, più alti e bassi.' },
  { k: 'div', n: 'Proporre di diversificare', d: 'Non tenere troppo su pochi titoli o un solo tema.' },
  { k: 'cost', n: 'Parlare dei costi', d: 'Spiegare cosa paga e perché.' },
  { k: 'edu', n: 'Spiegare il portafoglio e cosa aspettarsi', d: 'Educare il cliente: lo rende più paziente nei cali.' },
  { k: 'calm', n: 'Rassicurarlo sul mercato', d: 'Una telefonata breve: costa poco tempo.' }
];
M.APR = {
  down: { yes: 'Sì, preferisco dormire tranquillo. Facciamolo.', doubt: 'Mmh, non so, vorrei pensarci.', no: 'No, io voglio rendere di più, non meno!' },
  up: { yes: 'Volentieri, sono pronto a qualche oscillazione in più.', doubt: 'Va bene, ma non esageriamo.', no: 'Assolutamente no: non voglio perdere i miei soldi.' },
  div: { yes: 'Ha ragione, ho troppe uova nello stesso paniere.', doubt: 'Può essere, ma mi piace come sta.', no: 'Sono già contento così, non cambi nulla.' },
  cost: { yes: 'Grazie della trasparenza, ora capisco.', doubt: 'Mi sembra comunque tanto, ci penso.', no: 'Pago troppo e lo sa. Mi aspettavo di meglio.' },
  edu: { yes: 'Ora è più chiaro. Starò più tranquillo nei momenti brutti.', doubt: 'Ho capito più o meno, grazie.', no: 'Troppi tecnicismi, non mi interessa.' },
  calm: { yes: 'Mi ha tranquillizzato, grazie della chiamata.', doubt: 'Ok, ma resto un po\' preoccupato.', no: 'Mi chiama solo per questo? Fatti, non parole.' }
};
GP2.advPitch = function (cid, key) {
  const A = this.p.adv, c = A.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' };
  const d = this.w.day; c.pc = c.pc || {}; c.pl = c.pl || []; if (c.pc[key] !== undefined && d - c.pc[key] < 30) return { ok: false, msg: 'Ne avete già parlato da poco' };
  const R = this.advRisk(c), X = this.advExpo(c); let s = 0, rv = null;
  if (key === 'down') s = (R.ratio - 1) * 1.2 - (c.gr - .5) * .6 - (R.ratio < .6 ? .4 : 0);
  else if (key === 'up') s = (1 - R.ratio) * 1.0 + (c.gr - .5) * .8 - (c.dd < .12 ? .3 : 0);
  else if (key === 'div') s = X.maxS > .2 ? .8 : X.maxS > .1 ? .2 : -.3;
  else if (key === 'cost') { s = (this.advCosts(c) < .01 ? .35 : -.1) - (c.fs - .5) * .8; rv = 'cost'; }
  else if (key === 'edu') { s = .3 + (c.pa - .5) * .5; rv = 'hist'; }
  else if (key === 'calm') { s = .15 + (c.sat < 55 ? .2 : 0) - (c.fs > .8 ? .2 : 0); }
  const o = s > .25 ? 'yes' : s > -.15 ? 'doubt' : 'no';
  A.hrsMeet += key === 'calm' ? .1 : .25; c.lc = d; c.pc[key] = d; c.sat = Math.max(0, Math.min(100, c.sat + (o === 'yes' ? 4 : o === 'doubt' ? 1 : -2)));
  if (key === 'edu' && o !== 'no') { c.edu = (c.edu || 0); if (c.edu < .04) { c.edu += .02; c.dd = Math.min(.5, c.dd + .02); } }
  if (rv) { c.rev = c.rev || {}; if (!c.rev[rv]) { M.__day = d; const q = M.AQ.find(x => x.k === rv); if (q) c.rev[rv] = q.a(c); } }
  c.pl.unshift({ k: key, d, o }); if (c.pl.length > 8) c.pl.length = 8;
  return { ok: true, o, t: M.APR[key][o] };
};

/* ---------- richieste che cambiano nel tempo ---------- */
M.wishList = function (c) {
  const h = k => c.wants.includes(k), L = [], dd = c.cdd || 0;
  if (!h('crypto') && !h('nocrypto') && c.gr > .4) L.push({ t: 'add', k: 'crypto', m: 'ha sentito parlare di cripto e ne vorrebbe un po\' in portafoglio.' });
  if (h('nocrypto') && c.gr > .55) L.push({ t: 'drop', k: 'nocrypto', m: 'ci ha ripensato: non esclude più le cripto.' });
  if (!h('esg')) L.push({ t: 'add', k: 'esg', m: 'dice che ora ci tiene all\'etica: niente petrolio e armi.' });
  if (!h('gold') && (dd > .05 || c.age > 45)) L.push({ t: 'add', k: 'gold', m: 'vorrebbe un po\' di oro come protezione.' });
  if (!h('liq')) L.push({ t: 'add', k: 'liq', m: 'prevede spese impreviste e vuole più liquidità a disposizione.' });
  if (!h('nostock') && dd > .07) L.push({ t: 'add', k: 'nostock', m: 'dopo i cali recenti non vuole più azioni singole.' });
  if (!h('gov') && c.age > 50) L.push({ t: 'add', k: 'gov', m: 'si avvicina il momento di essere più prudente: vuole soprattutto titoli di Stato.' });
  if (!h('hot') && c.gr > .6) L.push({ t: 'add', k: 'hot', m: 'vorrebbe puntare sui temi di moda del momento.' });
  if (c.rs > 1 && dd > .06) L.push({ t: 'rs', d: -1, k: 'risk', m: 'dopo i cali dice di non reggere più tanto rischio.' });
  if (c.rs < c.rr && c.gr > .5 && dd < .03) L.push({ t: 'rs', d: 1, k: 'risk', m: 'dice di sentirsi pronto a rischiare un po\' di più.' });
  return L;
};
M.PACPOOL = [['MV1000', 'Mondo Azionario 1000', 0], ['BIL6040', 'Bilanciato 60/40', 0], ['PRU3070', 'Prudente 30/70', 0], ['DIV100', 'Dividendi 100', 0], ['TECH15', 'Tecnologia Top 15', 1], ['CRY5', 'Cripto Top 5', 1], ['ORO', 'Oro', 0], ['BONDEU', 'Obbligazioni Euro', 0]];
M.pacSuit = c => { const w = c.rs <= 2 ? ['PRU3070', 'BIL6040', 'MV1000'] : c.rs === 3 ? ['BIL6040', 'PRU3070', 'MV1000'] : ['MV1000', 'BIL6040', 'PRU3070']; return w[0]; };
M.pacFind = (G, c) => { const w = c.rs <= 2 ? ['PRU3070', 'BIL6040', 'MV1000'] : c.rs === 3 ? ['BIL6040', 'PRU3070', 'MV1000'] : ['MV1000', 'BIL6040', 'PRU3070']; for (const tk of w) { const f = G.advEtfBy({ tk }); if (f) return f; } return G.w.funds.find(f => f.kind === 'e' && G.tradable(f.gid)) || null; };
M.AEV.pacreq = { w: 1.2, ok: c => c.contrib > 0 && !c.pac && c.jl <= 0 && c.tier >= 0 ,
  mk: (G, c) => { const r = G.rng, risky = c.gr > .55 && r.u() < .6; const pool = M.PACPOOL.filter(x => G.advEtfBy({ tk: x[0] }) && (risky ? x[2] === 1 : x[2] === 0)); const pick = r.p(pool.length ? pool : [M.PACPOOL[0]]); const pct = r.p([.5, .75, 1, 1]); return { tk: pick[0], nm: pick[1], pct, rk: pick[2], v: r.i(3) }; },
  tx: (c, x) => [`${c.name} mette da parte ${M.f.eur(c.contrib)} al mese e ora vorrebbe un PAC: investirne il ${Math.round(x.pct * 100)}% ogni mese in «${x.nm}», senza doverti chiamare.`, `${c.name} ti scrive: «Ogni mese risparmio ${M.f.eur(c.contrib)}. Non vorrei lasciarli fermi: possiamo farne un piano di accumulo (il ${Math.round(x.pct * 100)}%) su «${x.nm}»?»`, `${c.name}: «Ho sentito parlare dei PAC. Mi piacerebbe investire ogni mese il ${Math.round(x.pct * 100)}% di ${M.f.eur(c.contrib)} in «${x.nm}». Che ne pensa?»`][x.v || 0],
  o: [
    ['Attiva il PAC con lo strumento scelto', (G, c, x) => { const f0 = G.advEtfBy({ tk: x.tk }), g = x.sel > 0 ? x.sel : (f0 ? f0.gid : -1); if (g < 0 || !G.tradable(g)) return 'Lo strumento non è disponibile.'; const same = !f0 || g === f0.gid, tk = G.w.A[g] ? G.w.A[g].tk : '', pk = M.PACPOOL.find(y => y[0] === tk), risky = pk ? pk[2] === 1 : false; const p = same ? 1 : clp(.45 + .35 * c.sat / 100 + .2 * G.p.adv.rep / 100 + (g === (M.pacFind(G, c) || {}).gid ? .12 : 0) - (risky && c.rs <= 2 ? .25 : 0), .15, .95); if (!same && G.rng.u() >= p) { c.sat = Math.max(0, c.sat - 3); return 'Non l\'ha convinto: preferiva la sua idea. Per ora niente PAC.'; } c.pac = { g, pct: x.pct, since: G.w.day, n: 0, tot: 0, nm: G.w.A[g].name }; c.sat = Math.min(100, c.sat + (same ? (x.rk && c.rs <= 2 ? 6 : 4) : 5)); c.lc = G.w.day; return 'PAC attivato: ogni mese investirà il ' + Math.round(x.pct * 100) + '% del versamento in ' + G.w.A[g].name + '.' + (risky && c.rs <= 2 ? ' Attenzione: per il suo profilo è una scelta aggressiva.' : ''); }],
    ['Proponi uno strumento più adatto a lui', (G, c, x) => { const f = M.pacFind(G, c); if (!f) return 'Nessuno strumento adatto al momento.'; const p = clp(.5 + .35 * c.sat / 100 + .2 * G.p.adv.rep / 100 - (x.rk ? (c.gr - .5) * .6 : 0), .15, .92); if (G.rng.u() < p) { c.pac = { g: f.gid, pct: x.pct, since: G.w.day, n: 0, tot: 0, nm: f.name }; c.sat = Math.min(100, c.sat + 4); c.lc = G.w.day; return 'Ti ha ascoltato: PAC attivato su ' + f.name + '.'; } c.sat = Math.max(0, c.sat - 3); return 'Ha insistito sulla sua idea: per ora niente PAC.'; }],
    ['Rimanda: tieni i versamenti in liquidità', (G, c) => { c.sat = Math.max(0, c.sat - 4); return 'Non l\'ha presa bene: i versamenti restano fermi in cassa.'; }]] };
M.AEV.wish = { w: .55, ok: c => c.tr < 99 && M.wishList(c).length > 0,
  mk: (G, c) => { const ch = G.rng.p(M.wishList(c)), prev = c.wants.slice(), rs0 = c.rs; const ks = [ch.k]; if (ch.k === 'crypto') ks.push('wantcry');
    if (ch.t === 'add') c.wants.push(ch.k); else if (ch.t === 'drop') c.wants = c.wants.filter(x => x !== ch.k); else c.rs = Math.max(1, Math.min(5, c.rs + ch.d));
    if (ch.k === 'crypto') c.wants = c.wants.filter(x => x !== 'nocrypto'); if (ch.k === 'nocrypto') c.wants = c.wants.filter(x => x !== 'nocrypto');
    c.nw = c.nw || {}; for (const k of ks) c.nw[k] = G.w.day + 60; c.wlog = c.wlog || []; c.wlog.unshift({ d: G.w.day, m: ch.m }); if (c.wlog.length > 8) c.wlog.length = 8;
    if (c.rev && c.rev.want) { const q = M.AQ.find(x => x.k === 'want'); M.__day = G.w.day; c.rev.want = q.a(c); }
    return { m: ch.m, prev, rs0 }; },
  tx: (c, x) => `${c.name} ${x.m} Le sue richieste sono cambiate.`, o: [
    ['Prendi nota e adegua il portafoglio con calma', (G, c) => { c.sat += 3; c.lc = G.w.day; return 'Richiesta registrata: hai 60 giorni per adeguare il portafoglio senza penalità.'; }],
    ['Spiega perché sarebbe meglio di no', (G, c, x) => { if (G.rng.u() < .35 + .3 * G.p.adv.rep / 100 + .2 * (1 - c.gr)) { c.wants = x.prev; c.rs = x.rs0; c.nw = {}; c.sat += 1; c.lc = G.w.day; return 'Ti ha dato retta: tutto come prima.'; } c.sat -= 5; return 'Non è convinto: la richiesta resta.'; }]] };
const _v0 = GP2.advViol; GP2.advViol = function (c) { const d = this.w.day; return _v0.call(this, c).filter(v => !(c.nw && c.nw[v.k] > d)); };

/* ---------- il team: consulenti dipendenti ---------- */
GP2.advT = function () { const A = this.p.adv; A.team = A.team || []; A.cand = A.cand || []; A.tn = A.tn || []; A.tid = A.tid || 1; A.hq = A.hq || 0; A.tu = A.tu || 0; return A; };
GP2.advTeamOpen = function () { const A = this.advT(); if (A.tu) return true; if (A.rep >= 30 && this.advAum() >= 2e6) { A.tu = 1; this.say('Il tuo studio è abbastanza noto: puoi assumere consulenti', 'up'); } return !!A.tu; };
GP2.advCandGen = function () {
  const A = this.advT(), r = this.rng, hq = A.hq; const L = M.APROF.filter(p => A.rep >= p.rm && hq >= p.hm && !(A.cand.some(c => c.pf === p.k))); if (!L.length) return;
  const P = r.p(L), lr = a => a[0] + (a[1] - a[0]) * r.u(); const fem = r.c(.5);
  const c = { id: A.tid++, n: (fem ? r.p(M.A_FM) : r.p(M.A_MM)) + ' ' + r.p(M.A_LN), pf: P.k, sk: lr(P.sk), eth: lr(P.eth), ch: lr(P.ch), dl: lr(P.dl), st: P.st, spec: P.spec.slice(), q: P.q, age: 24 + Math.round(r.r(0, 1) * (P.rm > 50 ? 26 : 14)), rv: {}, exp: this.w.day + 84, flex: .86 + .12 * r.u() };
  c.sal = Math.round(P.sal * (.85 + .3 * c.sk) / 50) * 50; c.v = { sk: clp(c.sk + (r.u() - .5) * .16, 0, 1), eth: clp(c.eth + (r.u() - .5) * .2, 0, 1), ch: clp(c.ch + (r.u() - .5) * .12, 0, 1), dl: clp(c.dl + (r.u() - .5) * .14, 0, 1) };
  c.claim = clp(c.sk + (1 - c.eth) * .3 + (r.u() - .4) * .1, 0, 1);
  const T0 = M.A_TIER[P.spec[0]], T1 = M.A_TIER[P.spec[1]]; c.yrs = Math.max(1, Math.round((c.age - 23) * (.5 + .3 * r.u()))); c.aumPast = Math.round(Math.exp(r.r(Math.log(T0.lo * 8), Math.log(T1.hi * 10))) / 1e4) * 1e4; c.ncl = Math.max(3, Math.round(c.aumPast / Math.sqrt(T0.lo * T1.hi) / 1.3));
  const sd = { pru: -.012, bal: 0, agg: .02, pas: -.004 }[c.st]; c.past = []; c.cpast = []; for (let y = 0; y < Math.min(5, c.yrs); y++) { const x = .05 + (c.sk - .5) * .09 + sd + (r.u() - .5) * .09 * (c.st === 'agg' ? 1.6 : 1); c.past.push(x); c.cpast.push(x + (1 - c.eth) * .04 * r.u() + (c.eth < .35 ? .02 : 0)); }
  const rate = clp(.4 * c.sk + .25 * c.ch + .35 * c.eth + (r.u() - .5) * .16, 0, 1); c.rate = rate; c.nrev = Math.round(8 + c.ncl * .3 * r.u() + 5);
  const base = M.APST[c.st], mod = M.APMOD[c.pf] || {}; const pf = {}; let sm = 0; for (const b of M.APB) { const k = b[0]; let v = (base[k] + (mod[k] || 0)) * (.75 + .5 * r.u()); pf[k] = v; sm += v; } for (const k in pf) pf[k] = pf[k] / sm; c.pref = pf;
  const w = { soldi: 1, crescita: 1, stabilita: 1, prestigio: 1 }; if (P.q === 'kick') w.soldi += 3; if (P.q === 'poach') w.crescita += 3; if (c.ch > .9) w.prestigio += 2; if (c.dl < .5) w.stabilita += 2; if (c.age < 30) w.crescita += 2; let u = r.u() * (w.soldi + w.crescita + w.stabilita + w.prestigio), dr = 'soldi'; for (const k of ['soldi', 'crescita', 'stabilita', 'prestigio']) { u -= w[k]; if (u <= 0) { dr = k; break; } } c.drv = dr; c.vpf = {}; for (const k in pf) c.vpf[k] = Math.max(0, pf[k] * (.8 + .4 * r.u())); A.cand.push(c);
};
GP2.advCandAsk = function (id, key) {
  const A = this.advT(), c = A.cand.find(x => x.id === id); if (!c) return { ok: false, msg: 'Non c\'è più' }; if (c.rv[key]) return { ok: false, msg: 'Già chiesto' };
  c.rv[key] = 1; A.hrsMeet += key === 'eth' ? .75 : .4; return { ok: true };
};
GP2.advHire = function (id, offer) {
  const A = this.advT(), P = this.p, c = A.cand.find(x => x.id === id); if (!c) return { ok: false, msg: 'Non è più disponibile' }; const hq = M.AHQ[A.hq];
  if (A.team.length >= hq.team) return { ok: false, msg: 'La sede non ha posto per altri consulenti (massimo ' + hq.team + '). Ingrandisci lo studio.' };
  if (offer < c.sal * c.flex) { c.exp -= 10; return { ok: false, msg: c.n + ' rifiuta: si aspetta di più.' }; }
  if (P.cash < offer * 2) return { ok: false, msg: 'Servono almeno due mensilità di liquidità (' + M.f.eur(offer * 2) + ').' };
  A.cand = A.cand.filter(x => x !== c); P.cash -= offer; A.st.cost += offer;
  const ad = { id: c.id, n: c.n, pf: c.pf, sk: c.sk, eth: c.eth, ch: c.ch, dl: c.dl, st: c.st, spec: c.spec, q: c.q, age: c.age, sal: Math.round(offer), cap: Math.round(90 + 60 * c.dl), day0: this.w.day, mood: 68, over: 0, rm: 0, rt: 0, inc: 0, v: c.v, rate: c.rate, nrev: c.nrev, yrs: c.yrs, aumPast: c.aumPast, ncl: c.ncl, past: c.past, cpast: c.cpast, pref: c.pref, vpf: c.vpf, drv: c.drv, go: { ok: 0, part: 0, fail: 0 } };
  A.team.push(ad); this.say(c.n + ' entra nel tuo team', 'up'); return { ok: true, ad };
};
GP2.advRelease = function (tid, sev) {
  const A = this.advT(), ad = A.team.find(x => x.id === tid); if (!ad) return; for (const c of A.clients) if (c.ad === tid) { c.ad = 0; c.sat = Math.max(0, c.sat - (sev ? 3 : 0)); }
  if (sev) { const k = ad.sal * 2; this.p.cash -= k; A.st.cost += k; } A.team = A.team.filter(x => x !== ad);
};
GP2.advAssign = function (cid, tid) {
  const A = this.advT(), c = A.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' };
  if (!tid) { c.ad = 0; c.lc = Math.min(c.lc, this.w.day); return { ok: true }; } const ad = A.team.find(x => x.id === tid); if (!ad) return { ok: false, msg: 'Consulente non trovato' };
  if (c.ad !== tid) { c.ad = tid; c.sat = Math.max(0, c.sat - (c.tier >= 3 && ad.sk < .55 ? 4 : 1)); } return { ok: true };
};
GP2.advAssignTier = function (tid, t0, t1) {
  const A = this.advT(), ad = A.team.find(x => x.id === tid); if (!ad) return 0; let n = 0, load = this.advLoad(ad);
  for (const c of A.clients.slice().sort((a, b) => a.sat - b.sat)) { if (c.ad || c.tier < t0 || c.tier > t1) continue; const h = M.A_TIER[c.tier].hrs; if (load + h > ad.cap * 1.05) continue; c.ad = tid; load += h; n++; }
  return n;
};
GP2.advLoad = function (ad) { let n = 0; for (const c of this.p.adv.clients) if (c.ad === ad.id) n += M.A_TIER[c.tier].hrs; return n; };
GP2.advWork = function (c, ad) { // il consulente lavora sul cliente; ritorna ricavi extra
  const r = this.rng, d = this.w.day, A = this.p.adv; let extra = 0;
  const fit = c.tier >= ad.spec[0] && c.tier <= ad.spec[1] ? 1 : .72, ske = ad.sk * fit * (ad.over > 1.2 ? .85 : 1);
  if (d - c.lc > c.ci * (1.1 - ad.dl * .3) && r.c(.3 + ad.dl * .6) && ad.over < 1.35) { c.lc = d; c.sat = Math.min(100, c.sat + 1.2 + ad.ch * 2.6); }
  if (r.c(ad.st === 'pas' ? .06 : .12 + ad.dl * .28)) {
    const know = r.c(.3 + ske * .7); let L = know ? Math.min(c.rr, c.rs) : c.rs; if (ad.st === 'pru') L -= 1; else if (ad.st === 'agg') L = ad.eth < .45 ? c.rs + 1 : L + 1; L = clp(L, 1, 5);
    let sug; if (r.c(.45 + ske * .55)) sug = this.advSuggest(c, { risk: L }); else { const w0 = c.wants; c.wants = []; sug = this.advSuggest(c, { risk: L }); c.wants = w0; }
    sug = this.advTilt(sug, ad, ske); this.advRebal(c, sug); c.tr++; c.lt = d;
    if (ad.pref && ad.pref.stk > .02 && r.c(ad.pref.stk * 1.6) && V0ok(this, c)) { const g = this.advPickStock(); if (g) this.advAddPos(c.id, g, .02 + .02 * r.u()); }
    if (V0ok(this, c)) this.advHousePick(c, ad);
    if (ad.pref && ad.pref.fnd > .02 && r.c(ad.pref.fnd * 1.6) && V0ok(this, c)) { const L = this.advCatalog('fund', -1, 'def'); if (L.length) this.advAddPos(c.id, r.p(L).g, .03 + .03 * r.u()); }
  }
  if (ad.q === 'kick' && r.c(.55)) { const V = Math.max(1, this.advVal(c)); const k = this.advWithdraw(c, V * .0016, true); extra += k; c.fl += k; c.sat = Math.max(0, c.sat - 1.4); }
  return extra;
};
GP2.advTeamMonth = function () {
  const A = this.advT(), P = this.p, r = this.rng, d = this.w.day; let tot = 0;
  this.advTeamOpen();
  A.cand = A.cand.filter(c => c.exp > d); const want = 3 + 2 * A.hq; if (A.tu && A.cand.length < want && r.c(.6)) this.advCandGen();
  A.tn = A.tn.filter(n => { if (n.exp > d) return true; const ad = A.team.find(x => x.id === n.tid); if (ad) { this.say(ad.n + ' ha accettato l\'offerta di un concorrente e se ne va', 'dn'); this.advRelease(ad.id, false); } return false; });
  for (const ad of A.team.slice()) {
    const load = this.advLoad(ad); ad.over = load / ad.cap; const pay = ad.sal * 1.3 + (ad.q === 'kick' ? .12 : .06) * (ad.rm || 0); tot += pay; A.hrsMeet += 3; ad.rt = (ad.rt || 0) + (ad.rm || 0); ad.rm = 0;
    ad.mood = clp(ad.mood + (ad.over > 1.15 ? -4 : ad.over < .35 ? -1.5 : 1.2) + (55 - ad.mood) * .03, 0, 100);
    if (ad.over < 1.25) ad.sk = Math.min(.97, ad.sk + (ad.q === 'grow' ? .0045 : .0018));
    if (ad.drv === 'prestigio') ad.mood = clp(ad.mood + (A.hq ? .8 * A.hq : -.5), 0, 100); else if (ad.drv === 'stabilita') ad.mood = clp(ad.mood + (ad.over < 1 ? .5 : -.3), 0, 100); else if (ad.drv === 'soldi') ad.mood = clp(ad.mood + (ad.sal >= (M.APROF.find(x => x.k === ad.pf).sal * (.85 + .3 * ad.sk)) * 1.05 ? .6 : -.7), 0, 100); else if (ad.drv === 'crescita') ad.mood = clp(ad.mood + (load > 0 && ad.over > .5 ? .5 : -.7), 0, 100);
    if (A.rep > 45 && ad.sk > .65 && r.c(.012 + (ad.q === 'poach' ? .03 : 0)) && !A.tn.some(n => n.tid === ad.id)) { const rv = A.riv && A.riv.length ? r.p(A.riv.filter(x => x.t !== 'fin')) : null; A.tn.push({ id: A.eid++, tid: ad.id, key: 'poach', exp: d + 28, rv: rv ? rv.n : '' }); this.say(ad.n + ' ha ricevuto un\'offerta da ' + (rv ? rv.n : 'un concorrente'), 'mid'); }
    if (ad.mood < 18 && r.c(.5)) { this.say(ad.n + ' si dimette: troppo carico di lavoro e poca soddisfazione', 'dn'); this.advRelease(ad.id, false); continue; }
    if (ad.eth < .4 && load > 0 && r.c(Math.pow(.4 - ad.eth, 2) * .5)) { const fine = 6000 + 3000 * Math.round(r.u() * 5); P.cash -= fine; A.st.fines += fine; A.rep = Math.max(0, A.rep - (2 + 2 * r.u())); ad.inc++; for (const c of A.clients) if (c.ad === ad.id) c.sat = Math.max(0, c.sat - 8); this.say('Scandalo: ' + ad.n + ' ha venduto prodotti non adatti ai clienti. Sanzione ' + M.f.eur(fine) + ' e reputazione in calo', 'dn'); if (r.c(.5)) { this.say(ad.n + ' viene licenziato', 'mid'); this.advRelease(ad.id, false); continue; } }
    if (ad.q === 'rep') A.rep = Math.min(100, A.rep + .08);
    if (ad.q === 'ref' && r.c(.22) && A.prospects.length < M.ADV.pool + 2 * A.mkt + 6) { const q = this.advGen(A.rep + 8); q.exp = d + 40; q.int = 0; q.fromRef = 0; A.prospects.push(q); }
    if (ad.q === 'kick' && ad.sk > .5 && ad.ch > .8 && r.c(.12) && A.prospects.length < M.ADV.pool + 2 * A.mkt + 6) { const q = this.advGen(A.rep + 3); q.exp = d + 35; q.int = 0; q.fromRef = 0; A.prospects.push(q); }
  }
  return tot;
};
GP2.advTeamAnswer = function (nid, i) {
  const A = this.advT(), n = A.tn.find(x => x.id === nid); if (!n) return { ok: false, msg: 'Già deciso' }; const ad = A.team.find(x => x.id === n.tid); A.tn = A.tn.filter(x => x !== n); if (!ad) return { ok: true, msg: '' };
  if (i === 0) { ad.sal = Math.round(ad.sal * 1.18 / 50) * 50; ad.mood = Math.min(100, ad.mood + 12); return { ok: true, msg: ad.n + ' resta con un aumento del 18%.' }; }
  this.advRelease(ad.id, false); return { ok: true, msg: ad.n + ' se ne va.' };
};
GP2.advRaise = function (tid, pct) { const ad = this.advT().team.find(x => x.id === tid); if (!ad) return; ad.sal = Math.round(ad.sal * (1 + pct) / 50) * 50; ad.mood = Math.min(100, ad.mood + 8 * pct / .1); };
GP2.advHQ = function () {
  const A = this.advT(), P = this.p, n = M.AHQ[A.hq + 1]; if (!n) return { ok: false, msg: 'Hai già il massimo' };
  if (A.rep < n.rep) return { ok: false, msg: 'Serve reputazione ' + n.rep + ' (ora ' + Math.round(A.rep) + ')' }; if (this.advAum() < n.aum) return { ok: false, msg: 'Servono ' + M.f.big(n.aum) + ' di patrimonio gestito' };
  if (P.cash < n.cost) return { ok: false, msg: 'Servono ' + M.f.big(n.cost) + ' di liquidità' };
  P.cash -= n.cost; A.st.cost += n.cost; A.hq++; this.say('Nasce la ' + n.n + '!', 'up'); return { ok: true };
};

const V0ok = (G, c) => G.advVal(c) > 500;
GP2.advTilt = function (sug, ad, ske) { // il consulente tende a usare i suoi strumenti preferiti
  if (!ad.pref) return sug; const tau = clp(.1 + .35 * (1 - ske) + (ad.eth < .4 ? .1 : 0), .08, .5); const T = {}; let sm = 0;
  for (const b in M.APBK) { const p = ad.pref[b] || 0, ks = M.APBK[b]; for (const k of ks) { T[k] = (T[k] || 0) + p / ks.length; sm += p / ks.length; } }
  const out = {}; for (const k in sug) out[k] = sug[k] * (1 - tau); for (const k in T) if (sm > 0) out[k] = (out[k] || 0) + tau * T[k] / sm; return out;
};
const _due0 = GP2.advDue; GP2.advDue = function (c, gl) { const r = _due0.call(this, c, gl); const ad = c.ad && this.p.adv.team && this.p.adv.team.find(x => x.id === c.ad); if (ad && gl.out) { ad.go = ad.go || { ok: 0, part: 0, fail: 0 }; ad.go[gl.out] = (ad.go[gl.out] || 0) + 1; } return r; };
GP2.advAdvisorStats = function (ad) {
  const A = this.p.adv, cl = A.clients.filter(c => c.ad === ad.id); let aum = 0, sat = 0, pf = 0, pw = 0; const byType = {}; let tot = 0;
  for (const c of cl) { const V = this.advVal(c); aum += V; sat += c.sat; const p = this.advPerf12(c); if (p !== null) { pf += p * V; pw += V; } for (const h of this.advHoldings(c)) { byType[h.type] = (byType[h.type] || 0) + h.v; tot += h.v; } }
  return { n: cl.length, aum, sat: cl.length ? sat / cl.length : 0, perf: pw ? pf / pw : null, byType, tot, go: ad.go || { ok: 0, part: 0, fail: 0 } };
};

/* ---------- concorrenti: 500 consulenti, società e banche, italiani e stranieri ---------- */
M.ARTYPE = { ind: 'Consulente indipendente', bou: 'Boutique di consulenza', ban: 'Banca', fin: 'Fintech / robo-advisor', big: 'Grande gruppo', fo: 'Family office', spc: 'Studio specializzato', sgr: 'SGR / assicurazione' };
M.ARW1 = ['Aurora', 'Orizzonte', 'Meridiana', 'Tramontana', 'Alba', 'Faro', 'Quercia', 'Zefiro', 'Levante', 'Atlante', 'Sestante', 'Ponente', 'Pegaso', 'Cardinale', 'Delta', 'Gamma', 'Lince', 'Ulisse', 'Cometa', 'Solaris', 'Vertice', 'Nordest', 'Libeccio', 'Mistral', 'Granito', 'Ambra'];
M.ARW2 = ['Wealth', 'Advisory', 'Capital', 'Private', 'Patrimoni', 'Partners', 'Finanza', 'Investimenti'];
M.ARNAT = [['CH', 'Svizzera', ['Keller', 'Brunner', 'Hartmann', 'Meier', 'Gerber', 'Baumann'], ['Zurigo', 'Ginevra', 'Lugano', 'Basilea']], ['DE', 'Germania', ['Becker', 'Hoffmann', 'Lindner', 'Vogel', 'Krüger', 'Neumann'], ['Francoforte', 'Monaco', 'Amburgo']], ['FR', 'Francia', ['Fontaine', 'Dubois', 'Lefèvre', 'Moreau', 'Girard', 'Lambert'], ['Parigi', 'Lione', 'Nizza']], ['GB', 'Regno Unito', ['Hargreaves', 'Whitmore', 'Calloway', 'Ashworth', 'Pemberton', 'Thornton'], ['Londra', 'Edimburgo']], ['US', 'Stati Uniti', ['Callahan', 'Brooks', 'Whitfield', 'Sterling', 'Hayes', 'Prescott'], ['New York', 'Boston', 'Chicago']], ['LU', 'Lussemburgo', ['Schmit', 'Weber', 'Klein', 'Hoffman'], ['Lussemburgo']], ['ES', 'Spagna', ['Navarro', 'Ortega', 'Molina', 'Castillo', 'Herrera'], ['Madrid', 'Barcellona']], ['SG', 'Singapore', ['Tan', 'Lim', 'Chua', 'Ong'], ['Singapore']], ['NL', 'Paesi Bassi', ['de Vries', 'Jansen', 'Bakker', 'Visser'], ['Amsterdam']]];
M.ARPLAN = [['ind', 'IT', 135], ['ind', 'EX', 30], ['bou', 'IT', 70], ['bou', 'EX', 20], ['ban', 'IT', 50], ['ban', 'EX', 30], ['fin', 'IT', 12], ['fin', 'EX', 22], ['big', 'IT', 8], ['big', 'EX', 17], ['fo', 'IT', 20], ['fo', 'EX', 15], ['spc', 'IT', 36], ['spc', 'EX', 10], ['sgr', 'IT', 15], ['sgr', 'EX', 10]];
M.ARSUB = [['cry', 'Digital Assets Advisory', 'agg'], ['suc', 'Successioni e Patrimoni', 'pru'], ['esg', 'Finanza Etica', 'bal'], ['imp', 'Advisory per Imprenditori', 'bal'], ['pen', 'Previdenza', 'pru'], ['exp', 'Expat Wealth', 'bal']];
GP2.advRivGen = function (i, t, nat, rnd) { // rnd(k) -> uniforme in [0,1)
  const pk = (k, arr) => arr[Math.floor(rnd(k) * arr.length) % arr.length], lr = (k, a, b) => a + (b - a) * rnd(k), L = (k, a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * rnd(k));
  const N = nat === 'IT' ? null : pk(1, M.ARNAT); const sur = N ? pk(2, N[2]) : pk(2, M.A_LN), city = N ? pk(3, N[3]) : pk(3, M.A_CITY), w1 = pk(4, M.ARW1), w2 = pk(5, M.ARW2), fm = rnd(6) < .5 ? pk(7, M.A_FM) : pk(7, M.A_MM), alt = rnd(8) < .5;
  let sub = null; if (t === 'spc') sub = pk(9, M.ARSUB); let n;
  const V35 = !N && this.w && this.w.ext >= 35, ITS = { cry: 'Cripto e Asset Digitali', imp: 'Consulenza per Imprenditori', exp: 'Italiani all\'Estero' }, ITW2 = ['Consulenza Finanziaria', 'Patrimoni', 'Investimenti', 'Gestioni Patrimoniali', 'Pianificazione Finanziaria'];
  if (V35) { const w3 = pk(5, ITW2);
    if (t === 'ind') n = alt ? 'Studio ' + sur : 'Studio ' + sur + ' Consulenza Finanziaria';
    else if (t === 'bou') n = alt ? 'Studio ' + sur + ' e Associati' : w1 + ' ' + w3;
    else if (t === 'fin') n = alt ? w1 + ' Investimenti Online' : 'Risparmio ' + w1;
    else if (t === 'spc') n = 'Studio ' + sur + ' ' + (ITS[sub[0]] || sub[1]);
  }
  if (V35 && n) {} else if (t === 'ind') n = !N ? (alt ? 'Studio ' + sur : fm + ' ' + sur + ' Consulenza') : (alt ? sur + ' Wealth Advisers' : sur + ' Independent Advisory');
  else if (t === 'bou') n = !N ? (alt ? sur + ' & Partners' : w1 + ' ' + w2) : (alt ? sur + ' Partners ' + city : w1 + ' ' + w2 + ' ' + N[0]);
  else if (t === 'ban') { if (!N) n = ['Banca ' + city, 'Banca Popolare di ' + city, 'Cassa di Risparmio di ' + city, 'Credito ' + w1][Math.floor(rnd(10) * 4)]; else n = { CH: 'Banque ' + sur + ' ' + city, DE: sur + ' Privatbank', FR: 'Banque ' + sur, GB: sur + ' & Co Private Bank', US: sur + ' Trust Company', LU: sur + ' Banque Privée', ES: 'Banco ' + sur, SG: sur + ' Private Bank', NL: sur + ' Bank' }[N[0]]; }
  else if (t === 'fin') n = alt ? w1 + 'Invest' : (N ? w1 + ' Digital Bank' : 'Robo' + w1);
  else if (t === 'big') n = !N ? (alt ? 'Gruppo ' + sur : 'Gruppo ' + city + ' Patrimoni') : (alt ? sur + ' Global Wealth' : w1 + ' Group');
  else if (t === 'fo') n = !N ? 'Family Office ' + sur : sur + ' Family Office';
  else if (t === 'sgr') n = !N ? w1 + ' SGR' : w1 + ' Asset Management';
  else n = !N ? (sub[1].startsWith('Digital') ? w1 + ' ' + sub[1] : 'Studio ' + sur + ' ' + sub[1]) : (sur + ' ' + sub[1]);
  const R = { id: i, n, t, nat: N ? N[0] : 'IT', natn: N ? N[1] : 'Italia', sub: sub ? sub[0] : '', st: 'bal', nav: 100, navh: [100], aumh: [], sch: [], fines: 0, g: lr(11, .5, 1.2), fee: 1 };
  if (t === 'ind') { R.aum = L(12, 2e6, 6e7); R.fee = lr(13, 1, 1.7); R.sk = lr(14, .35, .85); R.eth = lr(15, .45, 1); R.ch = lr(16, .4, .95); R.tm = 0; R.cap = 1.6e8; }
  else if (t === 'bou') { R.aum = L(12, 4e7, 6e8); R.fee = lr(13, .8, 1.4); R.sk = lr(14, .5, .9); R.eth = lr(15, .55, 1); R.ch = lr(16, .5, .95); R.tm = 3 + Math.floor(rnd(17) * 6); R.cap = 2e9; }
  else if (t === 'ban') { R.aum = L(12, 3e8, 8e9); R.fee = lr(13, .9, 1.7); R.sk = lr(14, .4, .72); R.eth = lr(15, .25, .75); R.ch = lr(16, .4, .8); R.tm = 40; R.cap = 1e11; }
  else if (t === 'fin') { R.aum = L(12, 2e7, 8e8); R.fee = lr(13, .25, .6); R.sk = lr(14, .5, .72); R.eth = lr(15, .8, .97); R.ch = lr(16, .15, .4); R.tm = 6; R.cap = 1e11; R.g = lr(11, 1, 1.8); }
  else if (t === 'big') { R.aum = L(12, 2e9, 2e10); R.fee = lr(13, .6, 1.1); R.sk = lr(14, .55, .82); R.eth = lr(15, .5, .9); R.ch = lr(16, .45, .8); R.tm = 120; R.cap = 1e12; }
  else if (t === 'fo') { R.aum = L(12, 1e8, 5e9); R.fee = lr(13, .3, .9); R.sk = lr(14, .6, .9); R.eth = lr(15, .75, 1); R.ch = lr(16, .4, .8); R.tm = 5 + Math.floor(rnd(17) * 25); R.cap = 1e11; R.g = lr(11, .2, .6); }
  else if (t === 'sgr') { R.aum = L(12, 5e8, 1.5e10); R.fee = lr(13, .5, 1.2); R.sk = lr(14, .45, .72); R.eth = lr(15, .4, .85); R.ch = lr(16, .3, .7); R.tm = 60; R.cap = 1e12; }
  else { R.aum = L(12, 1e7, 3e8); R.fee = lr(13, .8, 1.6); R.sk = lr(14, .5, .88); R.eth = lr(15, .55, 1); R.ch = lr(16, .45, .9); R.tm = 2 + Math.floor(rnd(17) * 8); R.cap = 6e8; }
  if (N) { R.fee *= .93; R.eth = Math.min(1, R.eth + .03); }
  R.st = t === 'fin' ? 'pas' : t === 'ban' || t === 'sgr' ? (rnd(18) < .6 ? 'pru' : 'bal') : sub ? sub[2] : t === 'fo' ? (rnd(18) < .5 ? 'pru' : 'bal') : rnd(18) < .28 ? 'pru' : rnd(18) < .72 ? 'bal' : 'agg';
  const avg = { ind: 140e3, bou: 400e3, fin: 40e3, ban: 90e3, big: 300e3, fo: 6e6, spc: 250e3, sgr: 150e3 }[t]; R.cl = Math.max(4, Math.round(R.aum / avg));
  R.rep = clp(20 + 55 * (.4 * R.sk + .3 * R.eth + .3 * R.ch) + 20 * rnd(19) + (t === 'big' ? 12 : t === 'ban' ? 8 : t === 'sgr' ? 6 : 0), 5, 95); R.sat = clp(40 + 40 * (.5 * R.sk + .3 * R.eth + .2 * R.ch) + 12 * rnd(20), 20, 90); R.a0 = R.aum; return R;
};
GP2.advRivInit = function () {
  const A = this.p.adv, seed = this.st.seed; A.riv = []; const used = new Set(); let i = 0;
  for (const [t, nat, cnt] of M.ARPLAN) for (let q = 0; q < cnt; q++) { i++; const id = i; const R = this.advRivGen(id, t, nat, k => M.hu(seed + 4242, id, k)); let n = R.n, x = 2; while (used.has(n)) n = R.n + ' ' + (x++); R.n = n; used.add(n); A.riv.push(R); }
  A.rvp = null; A.rnews = A.rnews || []; A.rvv = 2;
};
GP2.advRivScore = function (R) {
  const gs = clp(.35 + .45 * (.6 * R.sk + .4 * R.eth) + (R.rel || 0) * 1.5, 0, 1), sc = clp((Math.log10(Math.max(1e4, R.aum)) - 4) / 4, 0, 1), prof = clp(.4 + (R.aum / R.a0 - 1) * .2, 0, 1);
  return clp(100 * (.34 * gs + .24 * R.sat / 100 + .14 * R.rep / 100 + .14 * sc + .14 * prof) - 6 - Math.min(20, R.fines / 4e6) - (R.eth < .4 ? 6 : 0), 5, 97);
};
GP2.advRivNews = function (m, tone) { const A = this.p.adv; A.rnews = A.rnews || []; A.rnews.unshift({ d: this.w.day, m, k: tone || 'mid' }); if (A.rnews.length > 30) A.rnews.length = 30; };
const rivElig = (R, c) => (R.t === 'ban' ? c.tier <= 2 : R.t === 'fin' ? c.tier <= 1 : R.t === 'fo' ? c.tier >= 4 : R.t === 'sgr' ? c.tier <= 3 : R.t === 'big' ? c.tier >= 2 : R.t === 'ind' ? c.tier <= 3 : R.t === 'bou' ? c.tier >= 1 && c.tier <= 4 : c.tier >= 2) ? (R.nat === 'IT' ? 1 : .4) : 0;
GP2.advRivMonth = function () {
  const A = this.p.adv, w = this.w, r = this.rng, d = w.day; if (!A.riv || A.rvv !== 2) this.advRivInit(); if (!A.rnews) A.rnews = [];
  const g = k => this.advGid(k), px = { e: w.PX[g('wld')], b: w.PX[g('g')], g: w.PX[g('gold')] }; const prev = A.rvp; A.rvp = px; if (!prev || !(prev.e > 0)) return;
  const re = px.e / prev.e - 1, rb = px.b / prev.b - 1, rg = px.g / prev.g - 1;
  const W = { pru: [.25, .62, .05], bal: [.5, .38, .05], agg: [.85, .08, .04], pas: [.6, .3, .05] };
  for (const R of A.riv) {
    const wt = W[R.st], bench = wt[0] * re + wt[1] * rb + wt[2] * rg, alpha = (R.sk - .5) * .05 / 12 + (r.u() - .5) * .006 * (R.st === 'agg' ? 1.8 : 1) - (R.t === 'ban' ? .0006 : 0);
    const net = bench + alpha - R.fee / 1200 * .35; R.nav *= 1 + net; R.navh.push(R.nav); if (R.navh.length > 14) R.navh.shift(); R.perf = R.navh.length > 3 ? Math.pow(R.nav / R.navh[0], 12 / (R.navh.length - 1)) - 1 : 0;
    R.bch = R.bch || []; R.bch.push(bench); if (R.bch.length > 13) R.bch.shift(); const b12 = R.bch.reduce((x, y) => x * (1 + y), 1) - 1; R.rel = (R.navh.length > 3 ? R.nav / R.navh[0] - 1 : 0) - b12;
    const tgt = 48 + 38 * (.5 * R.sk + .3 * R.eth + .2 * R.ch - .5) * 2 + clp(R.rel * 150, -14, 14) + (R.t === 'fin' ? 4 : 0); R.sat = clp(R.sat + (tgt - R.sat) * .12, 10, 95);
    const inflow = (R.rep / 100) * .011 * R.g + Math.max(0, R.sat - 60) / 100 * .008, churn = .0035 + Math.max(0, 55 - R.sat) / 100 * .02; let fl = inflow - churn; if (R.aum > R.cap) fl = Math.min(fl, 0);
    R.aum = Math.max(1e6, R.aum * (1 + net) * (1 + fl)); R.cl = Math.max(3, Math.round(R.cl * (1 + fl * .8)));
    R.rep = clp(R.rep + (R.sat - 58) / 220 + R.rel * 3, 3, 98);
    if (R.eth < .5 && r.c(Math.pow(.5 - R.eth, 2) * .05)) { R.aum *= .82; R.rep = Math.max(3, R.rep - 9); R.sat = Math.max(10, R.sat - 12); R.fines += R.aum * .002; if (R.aum > 3e8 || R.rep > 40 || r.c(.3)) this.advRivNews('Scandalo: ' + R.n + ' sanzionata per vendite scorrette', 'dn'); }
    R.aumh.push(Math.round(R.aum / 1e4) / 100); if (R.aumh.length > 60) R.aumh.shift(); const sc = this.advRivScore(R); R.sc = sc; R.sch.push(Math.round(sc * 10) / 10); if (R.sch.length > 13) R.sch.shift();
  }
  // fusioni e acquisizioni tra concorrenti
  if (r.c(.3)) { const sm = A.riv.filter(x => x.t === 'ind' || x.t === 'bou' || x.t === 'spc' || x.t === 'fin'), small = sm[Math.floor(r.u() * sm.length)], bg = A.riv.filter(x => x.t === 'bou' || x.t === 'big' || x.t === 'ban' || x.t === 'sgr' || x.t === 'fo'), big = bg[Math.floor(r.u() * bg.length)]; if (small && big && small.aum < big.aum * .5) { big.aum += small.aum * .85; big.cl += Math.round(small.cl * .8); if (small.aum > 1e8 || big.aum > 2e9) this.advRivNews(big.n + ' acquisisce ' + small.n, 'mid'); const i = A.riv.indexOf(small); A.riv[i] = this.advRivNew(small.id); } }
  for (let i = 0; i < A.riv.length; i++) { const R = A.riv[i]; if ((R.aum < 2.2e6 || R.rep < 5) && (R.t === 'ind' || R.t === 'spc')) { if (R.aum > 3e6) this.advRivNews(R.n + ' chiude i battenti', 'mid'); A.riv[i] = this.advRivNew(R.id); } }
  // concorrenti che portano via clienti insoddisfatti
  for (const c of A.clients.slice()) { if (c.sat >= 58) continue; if (!r.c((58 - c.sat) / 58 * .014 * (1 + (A.over > 1.2 ? .5 : 0)))) continue;
    let tot = 0; const wl = []; for (const x of A.riv) { const e = rivElig(x, c); if (!e) continue; const q = x.rep * x.rep * (x.fee < c.fee.aum ? 1.4 : 1) * x.g * e; wl.push([x, q]); tot += q; } if (!wl.length) continue; let u = r.u() * tot, pick = wl[0][0]; for (const [x, q] of wl) { u -= q; if (u <= 0) { pick = x; break; } }
    const V = this.advVal(c); A.clients = A.clients.filter(x => x !== c); A.gone.push({ n: c.name, k: c.k, v: Math.round(V), d, sat: Math.round(c.sat), why: 'passato a ' + pick.n }); A.st.left++; pick.aum += V; pick.cl++; A.rep = Math.max(0, A.rep - (.4 + c.tier * .2));
    this.say(c.name + ' passa a ' + pick.n + ' (' + M.f.big(V) + ')', 'dn'); this.advWithdraw(c, V, false); if (c.ad) c.ad = 0; if (r.c(.5)) this.advRivNews(pick.n + ' conquista un tuo cliente: ' + c.name, 'mid'); }
  this.advOffers();
};
GP2.advRivNew = function (id) {
  const r = this.rng, t = r.c(.55) ? 'ind' : r.c(.5) ? 'bou' : 'spc', nat = r.c(.85) ? 'IT' : 'EX'; const R = this.advRivGen(id, t, nat, () => r.u()); R.aum = Math.exp(r.r(Math.log(2e6), Math.log(t === 'ind' ? 2e7 : 1.2e8))); R.a0 = R.aum; R.rep = r.r(15, 40); R.sat = r.r(45, 65); R.cl = Math.max(5, Math.round(R.aum / (t === 'ind' ? 140e3 : t === 'bou' ? 400e3 : 250e3))); return R;
};
GP2.advBoard = function () {
  const A = this.p.adv; if (!A.riv || A.rvv !== 2) this.advRivInit(); const rows = A.riv.map(R => ({ id: R.id, name: R.n, style: M.ARTYPE[R.t] + (R.nat !== 'IT' ? ' · ' + R.natn : '') + ' · ' + M.AST[R.st], t: R.t, nat: R.nat, score: R.sc !== undefined ? R.sc : this.advRivScore(R), aum: R.aum, cl: R.cl, prev: R.sch && R.sch.length > 12 ? R.sch[R.sch.length - 13] : null }));
  rows.push({ me: true, name: this.st.firm || this.st.name || 'Tu', style: 'il tuo studio', t: 'me', nat: 'IT', score: this.advScore(), aum: this.advAum(), cl: A.clients.length });
  rows.sort((a, b) => b.score - a.score); rows.forEach((x, i) => x.rank = i + 1); return rows;
};
GP2.advBuyRival = function (id) {
  const A = this.advT(), P = this.p, i = A.riv.findIndex(x => x.id === id), R = A.riv[i]; if (!R) return { ok: false, msg: 'Non esiste più' }; if (R.t !== 'ind' && R.t !== 'bou' && R.t !== 'spc') return { ok: false, msg: 'Banche, fintech, family office e grandi gruppi non sono in vendita.' };
  const share = Math.min(R.aum * .6, 9e7), price = Math.round(share * R.fee / 100 * 1.7 * (.8 + .4 * R.rep / 100) / 1e3) * 1e3; if (A.rep < 40) return { ok: false, msg: 'Serve reputazione 40 per essere presi sul serio (ora ' + Math.round(A.rep) + ').' }; if (P.cash < price) return { ok: false, msg: 'Servono ' + M.f.big(price) + ' di liquidità.' };
  P.cash -= price; A.st.cost += price; let got = 0, n = 0; const cap = R.t === 'ind' ? 14 : 36; const A_ = A;
  while (got < share * .9 && n < cap) { const c = this.advGen(A.rep); c.exp = d0(this) + 99; c.int = 0; c.fromRef = 0; A.prospects.push(c); const r = this.advAccept(c.id, { aum: Math.min(c.maxfee * .9, M.A_TIER[c.tier].fee * .9), fix: 0, ent: 0, perf: 0 }, true); if (r.ok) { r.c.sat = 52; got += this.advVal(r.c); n++; } else A.prospects = A.prospects.filter(x => x !== c); }
  let msg = 'Hai acquisito ' + R.n + ': ' + n + ' clienti e ' + M.f.big(got) + ' di patrimonio per ' + M.f.big(price) + '.';
  if (A.team.length < M.AHQ[A.hq || 0].team && A.tu) { const ad = this.advMakeFrom(R); A.team.push(ad); msg += ' ' + ad.n + ' entra nel team.'; }
  this.advRivNews('Tu acquisisci ' + R.n, 'up'); A.riv[i] = this.advRivNew(R.id); this.say(msg, 'up'); return { ok: true, msg };
};
const d0 = G => G.w.day;
GP2.advMakeFrom = function (R) {
  const r = this.rng, A = this.advT(), T = R.t === 'bou' ? [2, 4] : [1, 3]; const id = A.tid++; const fem = r.c(.5);
  const v = { sk: clp(R.sk + (r.u() - .5) * .1, 0, 1), eth: clp(R.eth + (r.u() - .5) * .1, 0, 1), ch: clp(R.ch + (r.u() - .5) * .1, 0, 1), dl: .7 };
  const pref = Object.assign({}, M.APST[R.st]); let sm = 0; for (const k in pref) sm += pref[k]; for (const k in pref) pref[k] /= sm;
  return { id, n: (fem ? r.p(M.A_FM) : r.p(M.A_MM)) + ' ' + r.p(M.A_LN), pf: R.t === 'bou' ? 'sen' : 'ban', sk: R.sk, eth: R.eth, ch: R.ch, dl: .7, st: R.st, spec: T, q: '', age: 44, sal: Math.round((3500 + 7000 * R.sk) / 50) * 50, cap: 130, day0: this.w.day, mood: 60, over: 0, rm: 0, rt: 0, inc: 0, v, rate: .6, nrev: 20, yrs: 15, aumPast: Math.round(R.aum), ncl: R.cl, past: [.05, .06, .04, .07], cpast: [.05, .06, .04, .07], pref, vpf: pref, drv: 'crescita', go: { ok: 0, part: 0, fail: 0 } };
};
GP2.advPoachRival = function (id) {
  const A = this.advT(), P = this.p, r = this.rng, R = (A.riv || []).find(x => x.id === id); if (!R) return { ok: false, msg: 'Non esiste più' };
  if (!A.tu) return { ok: false, msg: 'Prima sblocca il team (reputazione 30 e 2 mln gestiti).' }; if (A.team.length >= M.AHQ[A.hq || 0].team) return { ok: false, msg: 'La tua sede non ha posto per altri consulenti.' };
  const sal = Math.round((3500 + 7000 * R.sk) / 50) * 50, cost = sal * 3; if (P.cash < cost + sal * 2) return { ok: false, msg: 'Servono ' + M.f.big(cost + sal * 2) + ' di liquidità (bonus di ingaggio compreso).' };
  P.cash -= cost; A.st.cost += cost; const pr = clp(.2 + A.rep / 160 - R.rep / 400 + (R.sat < 50 ? .15 : 0), .08, .8);
  if (!r.c(pr)) { this.advRivNews('Tu provi a strappare un consulente a ' + R.n + ' ma rifiuta', 'mid'); return { ok: true, fail: true, msg: 'Ha rifiutato: il bonus di ' + M.f.big(cost) + ' è perso.' }; }
  const ad = this.advMakeFrom(R); ad.sal = sal; A.team.push(ad); R.aum *= .93; R.rep = Math.max(3, R.rep - 3); R.sat = Math.max(10, R.sat - 4); this.advRivNews('Tu strappi un consulente a ' + R.n, 'up'); this.say(ad.n + ' lascia ' + R.n + ' e passa a te', 'up'); return { ok: true, msg: ad.n + ' passa a te, con uno stipendio di ' + M.f.eur(sal) + ' al mese.' };
};

/* ---------- offerte per il tuo studio (quando sei famoso) ---------- */
GP2.advOffers = function () {
  const A = this.advT(), r = this.rng, d = this.w.day; A.offers = (A.offers || []).filter(o => o.exp > d); const aum = this.advAum();
  if (A.rep < 55 || aum < 4e6 || A.offers.length >= 3) return; if (!r.c(.04 + (A.rep - 55) / 700 + (aum > 5e7 ? .02 : 0))) return;
  const V = this.advFirm(), u = r.u(), kind = u < .4 ? 'buy' : u < .72 ? 'merge' : 'fund', pick = (L, f) => { let t = 0; const w = L.map(x => { const q = f(x); t += q; return q; }); if (!L.length) return null; let z = r.u() * t; for (let i = 0; i < L.length; i++) { z -= w[i]; if (z <= 0) return L[i]; } return L[0]; };
  let R, o;
  if (kind === 'buy') { R = pick(A.riv.filter(x => ['ban', 'big', 'sgr', 'bou', 'fo'].includes(x.t) && x.aum > aum * 2.5), x => Math.sqrt(x.aum) * x.rep); if (!R) return; o = { kind, price: Math.round(V * (.7 + .4 * r.u()) * (R.nat === 'IT' ? 1 : 1.08) / 1e3) * 1e3 }; }
  else if (kind === 'merge') { if (A.team && A.team.length >= M.AHQ[A.hq || 0].team && A.tu) { } R = pick(A.riv.filter(x => ['bou', 'spc', 'ind', 'fo'].includes(x.t) && x.aum > aum * .25 && x.aum < aum * 4), x => x.rep); if (!R) return; o = { kind, share: Math.round((.1 + .1 * r.u()) * 100) / 100, aum: Math.round(Math.min(R.aum * .2, aum * .8, 1.2e8)) }; if ((A.rsh || 0) + o.share > .4) return; }
  else { R = pick(A.riv.filter(x => ['fo', 'sgr', 'big', 'ban'].includes(x.t)), x => x.rep); if (!R) return; o = { kind, share: Math.round((.08 + .07 * r.u()) * 100) / 100, price: Math.round(Math.max(0, A.rrr || 0) * (1.4 + .9 * r.u()) / 1e3) * 1e3 }; if ((A.rsh || 0) + o.share > .35 || o.price < 20000) return; }
  o.id = A.eid++; o.rid = R.id; o.rn = R.n; o.rt = R.t; o.nat = R.natn; o.day = d; o.exp = d + 63; o.cn = 0; A.offers.push(o); this.say(R.n + ' ti fa un\'offerta', 'up');
};
GP2.advOfferAnswer = function (id, i) {
  const A = this.advT(), P = this.p, r = this.rng, o = (A.offers || []).find(x => x.id === id); if (!o) return { ok: false, msg: 'L\'offerta è scaduta' };
  const R = A.riv.find(x => x.id === o.rid), rm = () => { A.offers = A.offers.filter(x => x !== o); };
  if (i === 2) { rm(); return { ok: true, msg: 'Hai rifiutato l\'offerta di ' + o.rn + '.' }; }
  if (i === 1) { if (o.cn) return { ok: false, msg: 'Hai già provato a trattare: ora prendere o lasciare.' }; o.cn = 1; const u = r.u(); if (u < .5) { if (o.kind === 'buy' || o.kind === 'fund') o.price = Math.round(o.price * 1.12 / 1e3) * 1e3; else o.share = Math.max(.05, Math.round((o.share - .03) * 100) / 100); return { ok: true, msg: o.rn + ' accetta di migliorare l\'offerta.' }; } if (u < .85) return { ok: true, msg: o.rn + ' conferma l\'offerta così com\'è.' }; rm(); return { ok: true, msg: o.rn + ' si offende e ritira l\'offerta.' }; }
  if (o.kind === 'fund') { if ((A.rsh || 0) + o.share > .4) return { ok: false, msg: 'Hai già ceduto troppi ricavi.' }; P.cash += o.price; A.rsh = (A.rsh || 0) + o.share; rm(); this.advRivNews(o.rn + ' investe nel tuo studio', 'up'); return { ok: true, msg: 'Incassi ' + M.f.big(o.price) + ' e cedi il ' + Math.round(o.share * 100) + '% dei tuoi ricavi a ' + o.rn + '.' }; }
  if (o.kind === 'merge') {
    let got = 0, n = 0; while (got < o.aum * .9 && n < 30) { const c = this.advGen(A.rep); c.exp = this.w.day + 99; c.int = 0; c.fromRef = 0; A.prospects.push(c); const rr = this.advAccept(c.id, { aum: Math.min(c.maxfee * .9, M.A_TIER[c.tier].fee * .9), fix: 0, ent: 0, perf: 0 }, true); if (rr.ok) { rr.c.sat = 55; got += this.advVal(rr.c); n++; } else A.prospects = A.prospects.filter(x => x !== c); }
    A.rsh = (A.rsh || 0) + o.share; let msg = 'Fusione con ' + o.rn + ': ti portano ' + n + ' clienti e ' + M.f.big(got) + ', in cambio del ' + Math.round(o.share * 100) + '% dei tuoi ricavi.'; if (R && A.tu && A.team.length < M.AHQ[A.hq || 0].team) { const ad = this.advMakeFrom(R); A.team.push(ad); msg += ' ' + ad.n + ' entra nel team.'; }
    A.rep = Math.min(100, A.rep + 2); if (R) { R.aum *= .85; } rm(); this.advRivNews('Il tuo studio si fonde con ' + o.rn, 'up'); this.say(msg, 'up'); return { ok: true, msg };
  }
  // buy: vendi lo studio
  const aum = this.advAum(), score = this.advScore(), n = A.clients.length; P.cash += o.price; A.sold = { n: o.rn, price: o.price, d: this.w.day, score, aum, cl: n, rank: this.advBoard().find(x => x.me).rank, nat: o.nat }; A.exits = (A.exits || 0) + 1;
  if (R) { R.aum += aum; R.cl += n; } A.clients = []; A.prospects = []; A.inbox = []; A.team = []; A.cand = []; A.tn = []; A.offers = []; A.hq = 0; A.rsh = 0; A.rep = Math.max(10, A.rep * .55); A.ass = 0; A.mkt = 0; A.comp = 0; this.advRivNews('Il tuo studio viene acquisito da ' + o.rn, 'up'); this.say('Hai venduto lo studio a ' + o.rn + ' per ' + M.f.big(o.price), 'up');
  return { ok: true, sold: true, msg: 'Studio venduto' };
};
/* ---------- identikit del gestore ---------- */
M.AIC = [['etf', 'ETF e indici'], ['fund', 'Fondi attivi'], ['govb', 'Titoli di Stato'], ['corpb', 'Obbligazioni aziendali'], ['stock', 'Azioni singole'], ['cmd', 'Materie prime'], ['cry', 'Cripto'], ['real', 'Immobiliare'], ['liq', 'Liquidità']];
GP2.advIdent = function () {
  const A = this.p.adv, w = this.w; if (!A || !A.clients.length) return null;
  const mix = { etf: 0, fund: 0, govb: 0, corpb: 0, stock: 0, cmd: 0, cry: 0, liq: 0, real: 0 }; let tot = 0, rk = 0, rv = 0, trs = 0, feeR = 0, feeN = 0; const tier = [0, 0, 0, 0, 0, 0], tcl = [0, 0, 0, 0, 0, 0];
  for (const c of A.clients) {
    let V = c.cash; mix.liq += c.cash;
    for (const g in c.pos) { const v = c.pos[g] * w.PX[+g]; V += v; const k = M.cls(+g); if (k === 's' || k === 'p') mix.stock += v; else if (k === 'b') { (this.advClassify(+g).gov ? mix.govb += v : mix.corpb += v); } else if (k === 'c') mix.cmd += v; else if (k === 'x') mix.cry += v; else if (k === 'e') { const m = M.AMENU[this.advKeyOf(+g)]; if (m && m.gov) mix.govb += v; else if (m && m.liq) mix.liq += v; else if (m && m.cry) mix.cry += v; else if (m && m.ex && m.ex[1] > .5) mix.corpb += v; else if (m && m.ex && m.ex[3] > .5) mix.cmd += v; else if (m && m.real) mix.real += v; else mix.etf += v; } else mix.fund += v; }
    tot += V; tier[c.tier] += V; tcl[c.tier]++;
    const R = this.advRisk(c); rk += R.ratio * V; rv += V; trs += c.tr || 0;
    const T = M.A_TIER[c.tier]; if (c.fee && T.fee) { feeR += c.fee.aum / T.fee; feeN++; }
  }
  tot = tot || 1; for (const k in mix) mix[k] /= tot;
  const ratio = rv ? rk / rv : 1, S = A.st, months = Math.max(1, A.mon || 1), act = trs / A.clients.length / months * 12, fee = feeN ? feeR / feeN : 1, lostR = S.left / Math.max(5, S.acc + 5), sat = A.avgSat || 55;
  const risk = ratio < .7 ? 'prudente' : ratio < 1 ? 'equilibrato' : ratio < 1.25 ? 'deciso' : 'aggressivo';
  const bonds = mix.govb + mix.corpb, spec = mix.cry + mix.cmd + mix.stock * .5;
  let sty = 'diversificato'; if (mix.etf > .45) sty = 'indicizzato (ETF)'; else if (mix.stock > .25) sty = 'selezionatore di titoli'; else if (mix.fund > .25) sty = 'da fondi attivi'; else if (bonds > .5) sty = 'obbligazionario'; else if (spec > .2) sty = 'speculativo';
  const rel = sat >= 72 && lostR < .08 ? 'attento ai clienti' : (fee > 1.1 && sat < 62) ? 'commerciale' : sat < 55 ? 'trascurato' : 'solido';
  const hand = act > 6 ? 'molto attivo' : act > 2.5 ? 'attivo' : 'di lungo periodo';
  const org = (A.team || []).length >= 3 || (A.hq || 0) >= 1 ? 'costruttore di società' : (A.team || []).length ? 'in crescita' : 'solista';
  const big = (tier[3] + tier[4] + tier[5]) / tot, small = (tcl[0] + tcl[1]) / A.clients.length; const cli = big > .5 ? 'grandi patrimoni' : small > .6 ? 'piccoli risparmiatori e famiglie' : 'clientela mista';
  const top = M.AIC.map(([k, n]) => [n, mix[k]]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const pro = [], con = [];
  if (sat >= 70) pro.push('Clienti soddisfatti'); if (lostR < .06) pro.push('Pochi abbandoni'); if (ratio >= .7 && ratio <= 1.05) pro.push('Rischio in linea con i clienti'); if (S.fines < 5000) pro.push('Nessun problema con le ispezioni'); if ((A.team || []).length >= 3) pro.push('Sai delegare');
  if (ratio > 1.15) con.push('Rischio sopra la tolleranza dei clienti'); if (ratio < .6) con.push('Troppa prudenza: rendimenti bassi per i clienti'); if (fee > 1.15) con.push('Commissioni alte rispetto al mercato'); if (lostR > .12) con.push('Perdi troppi clienti'); if (S.fines > 30000) con.push('Sanzioni pesanti'); if (spec > .25) con.push('Molta speculazione nei portafogli'); if (mix.liq > .3) con.push('Troppa liquidità ferma'); if (mix.stock > .4) con.push('Poca diversificazione: troppe azioni singole');
  return { title: 'Gestore ' + risk + ', ' + rel, line: sty + ' · ' + hand + ' · ' + org + ' · ' + cli, mix, top, ratio, pro: pro.slice(0, 3), con: con.slice(0, 3), key: risk + '|' + rel + '|' + sty + '|' + org };
};

/* ---------- adv2: storico per grafici, parere mensile, proposte concrete ---------- */
const _pc1 = x => (x * 100).toFixed(1).replace('.', ',') + '%', _pc0 = x => Math.round(x * 100) + '%', _sg = x => (x >= 0 ? '+' : '−') + (Math.abs(x) * 100).toFixed(1).replace('.', ',') + '%';
const _hh = (a, b, c) => { let x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const _pk = (arr, h) => arr[Math.floor(h * arr.length) % arr.length];
const _eur = x => M.f.eur ? M.f.eur(x) : Math.round(x) + ' €', _big = x => M.f.big(x);

/* distribuzione per tipo di strumento (come l'identikit, ma per un solo cliente) */
GP2.advMix = function (c) {
  const w = this.w, mix = { etf: 0, fund: 0, govb: 0, corpb: 0, stock: 0, cmd: 0, cry: 0, real: 0, liq: c.cash }; let tot = c.cash;
  for (const g in c.pos) { const v = c.pos[g] * w.PX[+g]; tot += v; const k = M.cls(+g);
    if (k === 's' || k === 'p') mix.stock += v; else if (k === 'b') { (this.advClassify(+g).gov ? mix.govb += v : mix.corpb += v); } else if (k === 'c') mix.cmd += v; else if (k === 'x') mix.cry += v;
    else if (k === 'e') { const m = M.AMENU[this.advKeyOf(+g)]; if (m && m.gov) mix.govb += v; else if (m && m.liq) mix.liq += v; else if (m && m.cry) mix.cry += v; else if (m && m.ex && m.ex[1] > .5) mix.corpb += v; else if (m && m.ex && m.ex[3] > .5) mix.cmd += v; else if (m && m.real) mix.real += v; else mix.etf += v; } else mix.fund += v; }
  tot = tot || 1; for (const k in mix) mix[k] /= tot; return mix;
};
GP2.advBenchGid = function (tk) { this._bgc = this._bgc || {}; if (this._bgc[tk] === undefined) { const f = this.w.funds.find(x => x.tk === tk); this._bgc[tk] = f ? f.gid : -1; } return this._bgc[tk]; };
GP2.advSnap = function (c) {
  const w = this.w; if (!c.bg) { c.bg = c.rs <= 2 ? 'PRU3070' : c.rs === 3 ? 'BIL6040' : 'MV1000'; }
  const bgid = this.advBenchGid(c.bg); if (c.bg0 === undefined) c.bg0 = bgid >= 0 ? w.PX[bgid] : 1;
  const V = this.advVal(c), X = this.advExpo(c), R = this.advRisk(c), mx = this.advMix(c); c.sn = c.sn || [];
  c.sn.push({ d: w.day, v: Math.round(V), nav: +c.nav.toFixed(2), e: X.e.map(x => +x.toFixed(3)), sd: +R.sd.toFixed(4), lim: R.lim, bm: bgid >= 0 ? +(w.PX[bgid] / c.bg0 * 100).toFixed(2) : 100, sat: Math.round(c.sat), mx: Object.keys(mx).map(k => +mx[k].toFixed(3)), cf: Math.round(c.cf || 0) });
  if (c.sn.length > 72) c.sn.shift();
};
M.BGN = { PRU3070: 'Prudente 30/70', BIL6040: 'Bilanciato 60/40', MV1000: 'Mondo azionario' };

/* ---------- parere mensile ---------- */
M.AVOICE = { ans: 'ansioso', avi: 'ambizioso', fru: 'attento ai costi', ris: 'riflessivo', cor: 'cordiale' };
M.ACODA = {
  ans: { g: ['Mi fa dormire meglio.', 'Meno male.', 'Finalmente respiro un po\'.', 'Ora mi sento più al sicuro.'], o: ['Spero di non dovermi preoccupare.', 'Speriamo che duri.'], b: ['Mi toglie il sonno, lo ammetto.', 'Sono in ansia.', 'Ci penso anche di notte.', 'Non riesco a stare tranquillo.'] },
  avi: { g: ['Bene, ma si può fare di più.', 'Ora voglio spingere.', 'Bene: alziamo l\'asticella.', 'Questo è il ritmo che mi piace.'], o: ['Mi aspetto di più.', 'Potremmo essere più ambiziosi.'], b: ['Non è questo che mi aspettavo.', 'Così non basta.', 'Non sono qui per accontentarmi.', 'Mi aspettavo più grinta.'] },
  fru: { g: ['E senza spendere troppo, spero.', 'Bene, purché i costi restino bassi.'], o: ['Controllo sempre i costi.', 'Ogni voce di costo la guardo.'], b: ['Ogni euro conta, non dimentichi i costi.', 'Ne vale la pena?', 'Pago e non vedo il valore.', 'Mi servono numeri, non parole.'] },
  ris: { g: ['Ragioniamoci con calma.', 'Mi sembra una buona direzione.'], o: ['Aspetto di capire meglio.', 'Ci rifletto.'], b: ['Vorrei capire le ragioni prima di decidere.', 'Mi serve una spiegazione chiara.'] },
  cor: { g: ['Grazie!', 'Grazie, bel lavoro.', 'Contento di lavorare con lei.'], o: [''], b: ['Ne parliamo?', 'Possiamo sentirci?', 'Mi dispiace, ma speravo meglio.'] }
};
GP2.advOpinion = function (c) {
  const w = this.w, d = w.day, A = this.p.adv, V = this.advVal(c) || 1, R = this.advRisk(c), X = R.X, sn = c.sn || [], n = sn.length; if (n < 1) return;
  const voice = (c.dd < .14 || (c.rs <= 2 && c.pa < .45)) ? 'ans' : c.gr > .62 ? 'avi' : c.fs > .66 ? 'fru' : c.pa > .66 ? 'ris' : 'cor';
  const cur = sn[n - 1], p1 = n >= 2 ? sn[n - 2] : null, p3 = n >= 4 ? sn[n - 4] : null;
  const r1 = p1 ? cur.nav / p1.nav - 1 : null, r3 = p3 ? cur.nav / p3.nav - 1 : null, b3 = p3 ? cur.bm / p3.bm - 1 : null, al = r3 !== null ? r3 - b3 : null;
  const bmN = M.BGN[c.bg] || 'di riferimento', H = this.advHoldings(c), mix = this.advMix(c), T = M.A_TIER[c.tier], cost = this.advCosts(c), fair = T.fee / 100 * .7 + .003, since = d - c.lc, h = k => _hh(c.id, d, k);
  const F = []; // fatti: { k, tone (+1/0/-1), sev, t }
  const add = (k, tone, sev, t) => F.push({ k, tone, sev, t });
  if (r3 !== null && Math.abs(r3) >= .03) add('perf', r3 > 0 ? 1 : -1, Math.min(2.5, Math.abs(r3) * 14), r3 > 0 ? _pk(['Gli ultimi tre mesi sono andati bene: ' + _sg(r3) + '.', 'Sono contento dell\'andamento: ' + _sg(r3) + ' in tre mesi.'], h(1)) : _pk(['Tre mesi in rosso, ' + _sg(r3) + ': è normale?', 'Il portafoglio ha perso ' + _pc1(-r3) + ' in tre mesi. Dobbiamo preoccuparci?'], h(1)));
  else if (r1 !== null && Math.abs(r1) >= .02) add('perf', r1 > 0 ? 1 : -1, Math.min(1.5, Math.abs(r1) * 18), r1 > 0 ? 'Questo mese il portafoglio ha fatto ' + _sg(r1) + ', bene.' : 'Questo mese il portafoglio ha fatto ' + _sg(r1) + '. Come mai?');
  if (al !== null && Math.abs(al) >= .015) add('bench', al > 0 ? 1 : -1, Math.min(2, Math.abs(al) * 14), al > 0 ? 'In tre mesi ho battuto l\'indice «' + bmN + '» di ' + (al * 100).toFixed(1).replace('.', ',') + ' punti.' : 'L\'indice «' + bmN + '» ha fatto meglio di me di ' + (-al * 100).toFixed(1).replace('.', ',') + ' punti in tre mesi.');
  if (R.ratio > 1.15) add('risk', -1, Math.min(2.5, (R.ratio - 1) * 4), _pk(['Il portafoglio oscilla del ' + _pc0(R.sd) + ' l\'anno: per me è troppo (il mio limite è ' + _pc0(R.lim) + ').', 'Le oscillazioni (' + _pc0(R.sd) + ' l\'anno) superano quello che posso sopportare, cioè ' + _pc0(R.lim) + '.', 'Mi sento esposto: ' + _pc0(R.sd) + ' di oscillazione annua contro un limite del ' + _pc0(R.lim) + '.'], h(11)));
  else if (R.ratio < .5 && c.gr > .42) add('risk', -1, 1.2 + (c.gr - .4), 'Mi sembra troppo prudente: con un\'oscillazione del ' + _pc0(R.sd) + ' non vedo come raggiungere i miei obiettivi.');
  else add('risk', 1, .4, _pk(['Il livello di rischio mi va bene: oscilla del ' + _pc0(R.sd) + ' contro un limite del ' + _pc0(R.lim) + '.', 'Sul rischio sono tranquillo: ' + _pc0(R.sd) + ' di oscillazione, dentro il mio limite.', 'Il rischio è quello che avevamo concordato, nessun problema.'], h(12)));
  if ((c.cdd || 0) > c.dd * .65) add('dd', -1, 1.5 + (c.cdd / c.dd - .65), _pk(['Sono ' + _pc1(c.cdd) + ' sotto il massimo: la mia soglia di sopportazione è ' + _pc0(c.dd) + '.', 'Dal picco ho perso il ' + _pc1(c.cdd).replace('%', '') + '%: mi avvicino alla mia soglia del ' + _pc0(c.dd) + '.', 'Vedo il saldo sotto del ' + _pc1(c.cdd).replace('%', '') + '% rispetto al massimo, e inizio a preoccuparmi.'], h(13)));
  const top = H.find(x => x.g >= 0); if (top) { if ((top.cl === 's' || top.cl === 'p') && top.w > .12) add('conc', -1, 1 + top.w * 4, 'Il titolo ' + top.name + ' pesa il ' + _pc0(top.w) + ' del portafoglio: non è un rischio troppo grosso?'); else if (top.w > .3 && top.cl !== 'e') add('conc', -1, .9 + top.w * 2, top.name + ' è il ' + _pc0(top.w) + ' di tutto: non troppo concentrato?'); }
  if (cost > fair * 1.3 && c.fs > .42) add('cost', -1, 1 + (c.fs - .4) * 2, _pk(['Tra commissioni e costi dei prodotti pago il ' + _pc1(cost).replace('%', '') + '% l\'anno: mi sembra tanto.', 'I costi complessivi sono il ' + _pc1(cost).replace('%', '') + '% l\'anno: si può spendere meno?', 'Faccio i conti: ' + _pc1(cost).replace('%', '') + '% l\'anno tra commissioni e prodotti. Mi pesa.'], h(14)));
  const wf = H.filter(x => x.cl === 'm' || x.cl === 'u').map(x => ({ x, f: w.fundMap[x.g] })).filter(o => o.f && o.x.w > .04 && (o.f.stars <= 2 || o.f.ter >= 1.6)).sort((a, b) => b.x.w - a.x.w)[0];
  if (wf) add('fund', -1, 1.1 + (c.fs - .4), _pk(['Il fondo ' + wf.x.name + ' ha ' + wf.f.stars + ' stelle e costa ' + wf.f.ter.toFixed(2).replace('.', ',') + '% l\'anno: perché lo teniamo?', wf.x.name + ' ha solo ' + wf.f.stars + ' stelle ed è caro (' + wf.f.ter.toFixed(2).replace('.', ',') + '%): non c\'è di meglio?', 'Ho letto che ' + wf.x.name + ' non è un granché (' + wf.f.stars + ' stelle, ' + wf.f.ter.toFixed(2).replace('.', ',') + '% di costi): lo cambiamo?'], h(15)));
  const wb = H.filter(x => x.cl === 'b' && w.bondOf(x.g) && w.bondOf(x.g).corp >= 0 && x.w > .02).map(x => ({ x, b: w.bondOf(x.g) })).filter(o => o.b.def || ['BB', 'B', 'CCC'].includes(o.b.rat)).sort((a, b) => b.x.w - a.x.w)[0];
  if (wb) add('bond', -1, 1.2 + (wb.b.def ? 1 : 0), wb.b.def ? 'L\'obbligazione ' + wb.x.name + ' è in default: cosa succede ai miei soldi?' : 'L\'obbligazione ' + wb.x.name + ' ha rating ' + wb.b.rat + ': è sicura?');
  if (mix.liq > .25 && V > 8000) add('cash', -1, .8 + mix.liq, _pk(['Ho il ' + _pc0(mix.liq) + ' fermo in liquidità: lo lasciamo lì?', 'Il ' + _pc0(mix.liq) + ' dei miei soldi non lavora: è una scelta o una dimenticanza?', 'Troppa liquidità ferma (' + _pc0(mix.liq) + '): possiamo investirla?'], h(16)));
  // titolo che si è mosso di più nell'ultimo mese
  let mvBest = null; for (const x of H) { if (x.g < 0 || x.w < .05) continue; const s = w.series(x.g, 22); if (s.v.length < 5) continue; const m = s.v[s.v.length - 1] / s.v[0] - 1; if (!mvBest || Math.abs(m) > Math.abs(mvBest.m)) mvBest = { x, m }; }
  if (mvBest && Math.abs(mvBest.m) >= .05) add('mover', mvBest.m > 0 ? 1 : -1, Math.min(1.4, Math.abs(mvBest.m) * 10), mvBest.x.name + (mvBest.m > 0 ? ' questo mese è salito del ' : ' questo mese è sceso del ') + _pc0(Math.abs(mvBest.m)) + (mvBest.m > 0 ? '. Bene!' : '. Cosa è successo?'));
  const pl = c.plan || this.advPlan(c); const open = c.goals.filter(g => !g.done && g.kind !== 'pres').map(g => ({ g, p: (pl.gl.find(x => x.id === g.id) || { P: .5 }).P })).sort((a, b) => a.p - b.p);
  if (open.length && open[0].p < .45) add('goal', -1, 1.3 + (.45 - open[0].p) * 2, _pk(['Per «' + open[0].g.n + '» la probabilità stimata è ' + _pc0(open[0].p) + ': cosa possiamo fare?', 'Temo per «' + open[0].g.n + '»: ho solo il ' + _pc0(open[0].p) + ' di probabilità. Come ci muoviamo?', 'Sull\'obiettivo «' + open[0].g.n + '» siamo indietro (' + _pc0(open[0].p) + '). Serve un piano.'], h(19)));
  else if (open.length && open[0].p >= .72) add('goal', 1, .6, _pk(['Gli obiettivi sono in rotta, in particolare «' + open[0].g.n + '». Bene così.', 'Per «' + open[0].g.n + '» sono tranquillo: siamo sulla strada giusta.'], h(20)));
  const vi = this.advViol(c).filter(v => v.s >= 1).sort((a, b) => b.s - a.s)[0]; if (vi) add('viol', -1, 1 + vi.s * .7, 'Ricordo cosa le avevo chiesto: ' + vi.t.charAt(0).toLowerCase() + vi.t.slice(1) + '.');
  if (since > c.ci * 1.1) add('contact', -1, .6 + Math.min(1.3, (since - c.ci) / c.ci), _pk(['Non ci sentiamo da ' + since + ' giorni.', 'Sono passati ' + since + ' giorni dall\'ultima volta che ci siamo parlati.', 'Mi farebbe piacere sentirla: sono ' + since + ' giorni che non ci vediamo.'], h(17)));
  if (mix.etf > .6 && c.fs > .5) add('etf', 1, .5, _pk(['Mi piace che sia quasi tutto in ETF: costi bassi e chiaro.', 'Gli ETF mi convincono: semplici e a buon mercato.'], h(18)));
  F.sort((a, b) => b.sev - a.sev);
  let sc = 0; for (const f of F) sc += f.tone * f.sev; sc += (c.sat - 62) / 40;
  const mood = sc >= .6 ? 'good' : sc >= -.5 ? 'ok' : sc >= -1.8 ? 'worry' : 'angry';
  const heads = { good: ['Contento del portafoglio', 'Soddisfatto', 'Mi fido di lei'], ok: ['Tranquillo', 'Nessuna sorpresa', 'Va avanti come previsto'], worry: ['Un po\' preoccupato', 'Ho qualche dubbio', 'Vorrei parlarne'], angry: ['Non sono soddisfatto', 'Voglio cambiare qualcosa', 'Così non va'] }[mood];
  let ls = F.slice(0, 3); if (!ls.length) ls = [{ k: 'ok', tone: 0, sev: .1, t: 'Al momento nessuna novità: il portafoglio sta facendo il suo lavoro.' }];
  const last = ls.length - 1;
  const lines = ls.map((f, i) => { const cd = M.ACODA[voice][f.tone > 0 ? 'g' : f.tone < 0 ? 'b' : 'o']; return { k: f.k, s: f.tone, t: f.t + (i === last && h(7) < .75 && cd.some(x => x) ? ' ' + _pk(cd.filter(x => x), h(8)) : '') }; });
  const ASK = { risk: R.ratio > 1.15 ? 'derisk' : 'rerisk', dd: 'derisk', conc: 'trim', cost: 'swapfund', fund: 'swapfund', bond: 'swapbond', cash: 'deploy', goal: 'goalrev' };
  const bad = F.find(f => f.tone < 0 && ASK[f.k] && f.sev >= 1); const o = { d, mood, head: _pk(heads, h(3)), voice, ls: lines, ask: bad ? ASK[bad.k] : null, sc: +sc.toFixed(2) };
  c.op = o; c.oph = c.oph || []; c.oph.unshift({ d, mood, head: o.head, t: lines[0].t }); if (c.oph.length > 12) c.oph.length = 12;
};
/* passaggio di mese: un solo punto di ingresso (base + snapshot + pareri + messaggi spontanei + inflazione/aumenti) */
const _amBase = GP2.advMonth;
GP2.advMonth = function () {
  _amBase.call(this); const A = this.p.adv; if (!A) return; const d = this.w.day;
  for (const c of A.clients) { this.advSnap(c); this.advOpinion(c); }
  for (const c of A.clients) { try { this.advFree(c); } catch (e) { } }
  for (const c of A.clients) {
    c._yr = (c._yr || 0) + 1;
    if (c._yr % 12 === 0 && c.contrib > 0 && c.jl <= d) c.contrib = Math.round(c.contrib * (1.02 + this.rng.u() * .015) / 5) * 5;
    if (c._yr % 12 === 6 && c.contrib > 0 && c.jl <= d && this.rng.u() < .22 && !(c.ev.raise > d)) { c.ev.raise = d + 300; this.advPost(c, 'raise', M.AEV.raise.mk(this, c), 25); }
  }
};

/* ---------- proposte concrete ---------- */
M.APK = {
  derisk: { n: 'Ridurre il rischio', ic: '🛡️' }, rerisk: { n: 'Aumentare il rendimento atteso', ic: '📈' }, trim: { n: 'Alleggerire la posizione più grossa', ic: '✂️' },
  swapfund: { n: 'Sostituire un fondo caro con un ETF', ic: '🔁' }, swapbond: { n: 'Cambiare un bond rischioso', ic: '🔁' }, corpbond: { n: 'Aggiungere un\'obbligazione aziendale solida', ic: '🏢' },
  hy: { n: 'Un po\' di high yield', ic: '🚀' }, deploy: { n: 'Mettere a lavoro la liquidità', ic: '💧' }, income: { n: 'Creare un flusso di rendite', ic: '💶' },
  hedge: { n: 'Aggiungere oro come protezione', ic: '🥇' }, upfund: { n: 'Un fondo attivo a 5 stelle', ic: '⭐' }, extra: { n: 'Proporre un versamento extra', ic: '➕' }, pac: { n: 'Attivare un PAC mensile', ic: '🔁' }, goalrev: { n: 'Rivedere un obiettivo', ic: '🎯' }
};
GP2.advEtfBy = function (o) { // o: {tk} oppure {kind, sec, ter}
  const w = this.w; if (o.tk) { const f = w.funds.find(x => x.tk === o.tk && this.tradable(x.gid)); return f || null; }
  let best = null; for (const f of w.funds) { if (f.kind !== 'e' || f.lev || !this.tradable(f.gid)) continue; if (M.fundKind(f) !== o.kind) continue; if (o.sec !== undefined && !(f.rule && f.rule.u === 'sec' && f.rule.v === o.sec)) continue; if (o.corp !== undefined && !!(f.rule && f.rule.corp) !== !!o.corp) continue; if (!best || f.ter < best.ter) best = f; }
  return best;
};
GP2.advBestBond = function (grade) { // grade: 'ig' | 'hy'
  const w = this.w; let best = null; for (const b of w.bonds) { if (b.corp < 0 || b.def || b.bill || !this.tradable(b.gid)) continue; const ok = grade === 'ig' ? (b.rat === 'AA' || b.rat === 'A') && b.T >= 2 && b.T <= 8 : (b.rat === 'BB') && b.T <= 6; if (!ok) continue; const y = w.bondYield(b.gid); if (!best || y > best.y) best = { b, y }; } return best;
};
GP2.advProposals = function (c) {
  const w = this.w, d = w.day, V = this.advVal(c) || 1, R = this.advRisk(c), X = R.X, H = this.advHoldings(c), mix = this.advMix(c), out = []; c.pp = c.pp || {};
  const cool = k => c.pp[k] !== undefined && d - c.pp[k] < (c.pp[k + '#n'] ? 14 : 45); const nm = g => w.A[g] ? w.A[g].name : '?';
  const prof = c.rs <= 2 ? 'BND13' : c.rs === 3 ? 'BIL6040' : 'MV1000';
  const push = (k, id, det, imp, steps, o) => { if (!cool(id)) out.push(Object.assign({ k, id, det, imp, steps }, o || {})); };
  // derisk / rerisk
  if (R.ratio > 1.1) { const to = this.advEtfBy({ tk: 'BONDEU' }), risky = H.filter(x => x.g >= 0 && x.ex && (x.ex[2] + x.ex[4] + x.ex[3]) > .7).slice(0, 3); if (to && risky.length) { const steps = []; let tot = 0; for (const x of risky) { const e = x.v * .35; tot += e; steps.push({ s: x.g, eur: e }); } steps.push({ b: to.gid, eur: tot }); push('derisk', 'derisk', 'Vendere il 35% di ' + risky.map(x => x.name).join(', ') + ' (circa ' + _big(tot) + ') e investire in ' + to.name + '.', 'Meno oscillazioni, rendimento atteso più basso.', steps); } }
  if (R.ratio < .55 && c.gr > .38) { const to = this.advEtfBy({ tk: 'MV1000' }); const src = H.filter(x => x.g < 0 || (x.ex && x.ex[0] + x.ex[1] > .8)).slice(0, 3); const tot = V * .15; if (to && (c.cash + src.reduce((s, x) => s + x.v, 0)) > tot * 1.1) { const steps = []; let need = tot - c.cash; for (const x of src) { if (need <= 0) break; if (x.g < 0) continue; const e = Math.min(x.v, need); steps.push({ s: x.g, eur: e }); need -= e; } steps.push({ b: to.gid, eur: tot }); push('rerisk', 'rerisk', 'Investire circa ' + _big(tot) + ' in ' + to.name + ', prendendoli da liquidità e obbligazioni.', 'Più rendimento atteso, più alti e bassi.', steps); } }
  // concentrazione
  const top = H.find(x => x.g >= 0); if (top && ((top.cl === 's' || top.cl === 'p') && top.w > .12 || top.w > .28 && top.cl !== 'e')) { const to = this.advEtfBy({ tk: 'MV1000' }), tgt = (top.cl === 's' || top.cl === 'p') ? .08 : .2, e = V * (top.w - tgt); if (to && e > 300) push('trim', 'trim:' + top.g, 'Ridurre ' + top.name + ' dal ' + _pc0(top.w) + ' all\'' + _pc0(tgt) + ': vendere circa ' + _big(e) + ' e investire in ' + to.name + '.', 'Meno rischio su un solo titolo, più diversificazione.', [{ s: top.g, eur: e }, { b: to.gid, eur: e }], { g: top.g }); }
  // fondi attivi costosi -> ETF
  for (const x of H) { if (x.cl !== 'm' && x.cl !== 'u') continue; const f = w.fundMap[x.g]; if (!f || x.w < .04 || !(f.stars <= 2 || f.ter >= 1.5)) continue; const r = f.rule || {}; const t = r.mix ? this.advEtfBy({ kind: 'Bilanciato' }) : r.cls === 'b' ? this.advEtfBy({ kind: r.corp ? 'Obbligazionario societario' : 'Obbligazionario governativo' }) : r.u === 'sec' ? (this.advEtfBy({ kind: 'Settoriale', sec: r.v }) || this.advEtfBy({ tk: 'MV1000' })) : this.advEtfBy({ tk: 'MV1000' }); if (!t || t.gid === x.g) continue; const sav = x.v * (f.ter - t.ter) / 100; if (sav < 20) continue;
    push('swapfund', 'swapfund:' + x.g, 'Sostituire ' + x.name + ' (' + f.stars + ' stelle, costo ' + f.ter.toFixed(2).replace('.', ',') + '%) con ' + t.name + ' (costo ' + t.ter.toFixed(2).replace('.', ',') + '%): risparmio circa ' + _eur(Math.round(sav)) + ' l\'anno.', 'Costi molto più bassi; si perde la selezione del gestore.', [{ s: x.g, eur: x.v }, { b: t.gid, eur: x.v }], { g: x.g, sav }); }
  // bond rischiosi -> IG
  for (const x of H) { if (x.cl !== 'b') continue; const b = w.bondOf(x.g); if (!b || b.corp < 0 || !(b.def || ['BB', 'B', 'CCC'].includes(b.rat)) || x.w < .02) continue; const bb = this.advBestBond('ig'); if (!bb) continue; push('swapbond', 'swapbond:' + x.g, 'Vendere ' + x.name + ' (rating ' + (b.def ? 'default' : b.rat) + ') e comprare ' + nm(bb.b.gid) + ' (rating ' + bb.b.rat + ', rendimento ' + bb.y.toFixed(2).replace('.', ',') + '%).', 'Meno rischio di default, rendimento più basso.', [{ s: x.g, eur: x.v }, { b: bb.b.gid, eur: x.v }], { g: x.g }); }
  // bond aziendale IG
  if (mix.govb + mix.corpb < .35 && R.ratio < 1) { const bb = this.advBestBond('ig'); const e = V * .08; if (bb && (c.cash > e * 1.05 || H.some(x => x.g < 0))) push('corpbond', 'corpbond', 'Comprare ' + _big(e) + ' di ' + nm(bb.b.gid) + ' (rating ' + bb.b.rat + ', cedola ' + (bb.b.c * 100).toFixed(2).replace('.', ',') + '%, scadenza ' + (bb.b.my || '') + ').', 'Rendita più alta dei titoli di Stato, con un po\' di rischio emittente.', [{ b: bb.b.gid, eur: e }]); }
  // high yield per i più ambiziosi
  if (c.gr > .6 && c.rr >= 4 && R.ratio < 1.05) { const etf = this.advEtfBy({ tk: 'CHY13' }) || this.advEtfBy({ tk: 'CORPHY' }), e = V * .05; if (etf && c.cash > e * 1.05) push('hy', 'hy', 'Investire ' + _big(e) + ' in ' + etf.name + '.', 'Rendimenti alti, ma rischio di default.', [{ b: etf.gid, eur: e }]); }
  // liquidità
  if (mix.liq > .22 && V > 6000) { const t = this.advEtfBy({ tk: prof }), e = c.cash - V * .08; if (t && e > V * .08) push('deploy', 'deploy', 'Investire ' + _big(e) + ' in ' + t.name + ', lasciando un po\' di liquidità.', 'Il denaro fermo non rende: ora è il ' + _pc0(mix.liq) + ' del patrimonio.', [{ b: t.gid, eur: e }]); }
  // rendite
  if (c.wants.includes('inc') && X.inc < .3) { const t = this.advEtfBy({ tk: 'DIV100D' }) || this.advEtfBy({ tk: 'DIV100' }) || this.advEtfBy({ tk: 'DIVEU60' }), e = V * .1; if (t && c.cash > e * 1.05) push('income', 'income', 'Investire ' + _big(e) + ' in ' + t.name + ' per avere dividendi regolari.', 'Più flusso di rendite, più rischio azionario.', [{ b: t.gid, eur: e }]); }
  // oro
  if ((X.cry > .08 || X.stock > .4 || X.e[2] > .6) && (X.e[3] < .03)) { const t = this.advEtfBy({ tk: 'ORO' }), e = V * .05; if (t && c.cash > e * 1.05) push('hedge', 'hedge', 'Comprare ' + _big(e) + ' di ' + t.name + ' come protezione nei momenti difficili.', 'Un po\' di stabilità, nessun reddito.', [{ b: t.gid, eur: e }]); }
  // fondo attivo a 5 stelle
  if (mix.fund < .02 && (c.wants.includes('fund') || c.fs < .45)) { let bf = null; for (const f of w.funds) { if (f.kind !== 'm' || f.stars < 5 || f.ter > 1.8 || !this.tradable(f.gid) || (f.rule && f.rule.cls === 'x')) continue; if (!bf || f.stars > bf.stars || f.ter < bf.ter) bf = f; } const e = V * .08; if (bf && c.cash > e * 1.05) push('upfund', 'upfund', 'Comprare ' + _big(e) + ' di ' + bf.name + ' (5 stelle, costo ' + bf.ter.toFixed(2).replace('.', ',') + '%).', 'Un gestore che ha fatto bene finora: non è garanzia per il futuro.', [{ b: bf.gid, eur: e }], { g: bf.gid }); }
  // versamento extra
  if (c.tier >= 1 && c.sat >= 55 && !cool('extra') && (d - (c.lastExtra || -999)) > 126) { const a = Math.max(500, Math.round(V * (.03 + c.gr * .03) / 100) * 100); push('extra', 'extra', 'Chiedere un versamento extra di ' + _eur(a) + ' da investire.', 'Più capitale gestito, più ricavi per lo studio.', [], { eur: a }); }
  // PAC
  if (!c.pac && c.contrib > 0 && c.jl <= d && c.tier >= 0 && c.cash > c.contrib * 1.5) { const f = M.pacFind(this, c); if (f) push('pac', 'pac', 'Attivare un PAC: investire ogni mese ' + _eur(Math.round(c.contrib * .8)) + ' in ' + f.name + '.', 'Il versamento non resta fermo in cassa: entri sul mercato un po\' alla volta.', [], { g: f.gid, nm: f.name }); }
  // obiettivi
  const pl = c.plan || this.advPlan(c); const gl = c.goals.filter(g => !g.done && g.kind !== 'pres' && g.kind !== 'emerg' && g.kind !== 'income').map(g => ({ g, p: (pl.gl.find(x => x.id === g.id) || { P: .5 }).P })).filter(o => o.p < .5).sort((a, b) => a.p - b.p)[0];
  if (gl) push('goalrev', 'goalrev:' + gl.g.id, 'Spostare la scadenza di «' + gl.g.n + '» di un anno (probabilità ora ' + _pc0(gl.p) + ').', 'Più tempo per arrivarci, ma il sogno si allontana.', [], { gid: gl.g.id });
  return out;
};
M.APX = { // reazioni: [sì, forse, no]
  derisk: [['Sì, preferisco dormire tranquillo. Facciamolo.', 'Hai ragione: meno rischio mi va bene.'], ['Mmh, vorrei pensarci: rinunciare a rendimento non mi entusiasma.'], ['No, io voglio rendere, non stare fermo.', 'Non vendiamo adesso, sarebbe un errore.']],
  rerisk: [['Va bene, sono pronto a qualche oscillazione in più.', 'Sì, con questa prudenza non vado da nessuna parte.'], ['Può essere, ma non esageriamo.'], ['No, non voglio rischiare i miei soldi.', 'Sto bene così, grazie.']],
  trim: [['Ha ragione, mi sono affezionato a quel titolo ma è troppo. Vendiamo.', 'Sì, meglio diversificare.'], ['Ci penso: è il mio titolo preferito.'], ['No, quel titolo è la mia convinzione migliore.', 'Preferisco restare così.']],
  swapfund: [['Se costa meno e fa lo stesso, sono d\'accordo.', 'Sì, i costi mi pesavano.'], ['Dovrei capire meglio la differenza tra fondo ed ETF.'], ['Mi fido del gestore del fondo, lo tengo.', 'No, non cambio.']],
  swapbond: [['Sì, non voglio rischi inutili sulle obbligazioni.', 'Ottima idea, cambiamo.'], ['Aspetto ancora un po\' prima di vendere.'], ['Rende bene: lo tengo.', 'No, non voglio vendere in perdita.']],
  corpbond: [['Una buona azienda con una cedola decente: va bene.', 'Sì, mi piace una rendita in più.'], ['Mi spieghi meglio il rischio dell\'azienda.'], ['Non mi fido delle obbligazioni aziendali.', 'No, preferisco i titoli di Stato.']],
  hy: [['Sì, un po\' di rischio mi diverte: facciamolo.', 'Va bene, ma solo quella quota.'], ['Mmh, e se l\'azienda fallisce?'], ['No, i bond spazzatura non fanno per me.']],
  deploy: [['Giusto, i soldi fermi non servono a nulla. Investiamo.', 'Sì, era ora.'], ['Aspetto un momento migliore, magari.'], ['Preferisco tenere liquidità: mi serve tranquillità.', 'No, lì li lascio.']],
  income: [['Una rendita regolare mi piace molto. Sì.', 'Va bene, dividendi in più.'], ['Mi interessa, ma i dividendi sono tassati, no?'], ['No, preferisco la crescita.']],
  hedge: [['L\'oro mi tranquillizza: va bene.', 'Sì, una piccola protezione ci sta.'], ['L\'oro non rende nulla, però... ci penso.'], ['No, l\'oro non mi convince.']],
  upfund: [['Se il gestore è bravo, perché no: proviamo.', 'Va bene, mi fido della selezione.'], ['Ho paura dei costi, mi faccia vedere i numeri.'], ['No, preferisco gli ETF: costi bassi.']],
  extra: [['Sì, posso mettere qualcosa da parte: lo faccio volentieri.', 'Va bene, ho un po\' di risparmi in più.'], ['Questo mese è un po\' tirato, ne riparliamo.'], ['No, per ora non posso.', 'Mi sembra troppo, non adesso.']],
  pac: [['Un piano automatico mi toglie il pensiero: sì.', 'Va bene, così non devo decidere ogni mese.'], ['Mi piace l\'idea, ma vorrei guardare i costi.'], ['Preferisco decidere io quando investire.', 'No, voglio tenere liquidità a disposizione.']],
  goalrev: [['Sì, più tempo mi toglie pressione. Facciamo così.', 'Ha ragione, meglio una data realistica.'], ['Ci devo pensare: avevo programmato quella data.'], ['No, non cambio i miei piani.', 'Voglio provare a rispettare la data.']]
};
GP2.advPropose = function (cid, id) {
  const A = this.p.adv, c = A.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' };
  const P = this.advProposals(c).find(x => x.id === id); if (!P) return { ok: false, msg: 'Proposta non più valida' };
  const d = this.w.day, V = this.advVal(c) || 1, R = this.advRisk(c), T = M.A_TIER[c.tier], k = P.k;
  let s = (c.sat - 62) / 90 + (A.rep - 40) / 250;
  if (k === 'derisk') s += (R.ratio - 1) * .8 - (c.gr - .5) * .5 + (c.dd < .15 ? .2 : 0);
  else if (k === 'rerisk') s += (c.gr - .5) * .9 - (c.dd < .14 ? .3 : 0) - (R.ratio > .8 ? .5 : 0) + .1;
  else if (k === 'trim') s += .12 + (R.X.maxS > .2 ? .25 : 0) + (c.pa - .5) * .2;
  else if (k === 'swapfund') s += (c.fs - .5) * .9 + .15 + Math.min(.25, (P.sav || 0) / V * 40);
  else if (k === 'swapbond') s += .4;
  else if (k === 'corpbond') s += (c.wants.includes('inc') ? .28 : 0) - (c.dd < .14 ? .2 : 0) + .1;
  else if (k === 'hy') s += (c.gr - .5) * 1.1 + (c.dd > .25 ? .2 : -.15);
  else if (k === 'deploy') s += .2 + (this.advMix(c).liq > .4 ? .25 : 0) - (c.dd < .14 ? .12 : 0);
  else if (k === 'income') s += c.wants.includes('inc') ? .4 : -.05;
  else if (k === 'hedge') s += .12 - (c.gr > .7 ? .25 : 0);
  else if (k === 'upfund') s += (c.wants.includes('fund') ? .4 : 0) + (c.fs < .5 ? .15 : -.2);
  else if (k === 'extra') s += (c.sat - 62) / 60 + (c.gr - .5) * .2 - (c.fs > .7 ? .1 : 0);
  else if (k === 'goalrev') s += (c.pa - .4) * .6 + .1;
  const u = _hh(c.id, d, k.length * 31 + (P.g || 0)), p = clp(.52 + s, .05, .95); const o = u < p ? 0 : u < p + .18 ? 1 : 2;
  c.pp[P.id] = d; if (o === 1) c.pp[P.id + '#n'] = 1; else delete c.pp[P.id + '#n']; A.hrsMeet += (k === 'extra' ? .15 : .3) * T.hrs; c.lc = d;
  let msg = '';
  if (o === 0) {
    if (P.steps.length) { for (const st of P.steps) { if (st.s !== undefined) { const have = (c.pos[st.s] || 0) * this.w.PX[st.s]; const e = Math.min(st.eur, have); if (e > 1) this.advTrade(c, st.s, -e); } else { const e = Math.min(st.eur, c.cash * .995); if (e > 50) this.advTrade(c, st.b, e); } } c.tr++; c.lt = d; }
    if (k === 'pac') c.pac = { g: P.g, pct: .8, since: d, n: 0, tot: 0, nm: P.nm };
    if (k === 'extra') { c.cash += P.eur; c.fl += P.eur; c.lastExtra = d; }
    if (k === 'goalrev') { const g = c.goals.find(x => x.id === P.gid); if (g) g.due += 252; }
    c.sat = clp(c.sat + (k === 'extra' ? 3 : 4), 0, 100); if (k === 'swapfund' || k === 'derisk' || k === 'trim' || k === 'deploy') c.edu = Math.min(.04, (c.edu || 0) + .005);
  } else if (o === 2) c.sat = clp(c.sat - (k === 'extra' ? 3 : 2), 0, 100); else c.sat = clp(c.sat + .5, 0, 100);
  const bank = M.APX[k][o]; msg = _pk(bank, _hh(c.id, d, 99)); const voice = c.op ? c.op.voice : 'cor'; if (o === 2 && _hh(c.id, d, 5) < .3) { const cd = M.ACODA[voice].b; msg += ' ' + _pk(cd, _hh(c.id, d, 6)); }
  c.px = c.px || []; c.px.unshift({ d, k, n: M.APK[k].n, det: P.det, o: o === 0 ? 'yes' : o === 1 ? 'doubt' : 'no', t: msg }); if (c.px.length > 10) c.px.length = 10;
  return { ok: true, o: o === 0 ? 'yes' : o === 1 ? 'doubt' : 'no', t: msg };
};

/* ---------- messaggi: casella unica, storico, messaggi spontanei ---------- */
GP2.advMsg = function (c, kind, t, o) {
  const A = this.p.adv; A.msgs = A.msgs || []; A.mid = A.mid || 1;
  A.msgs.unshift(Object.assign({ id: A.mid++, d: this.w.day, cid: c ? c.id : 0, kind, t, rd: 0 }, o || {}));
  if (A.msgs.length > 220) { let n = A.msgs.length - 220; for (let i = A.msgs.length - 1; i >= 0 && n > 0; i--) if (!(A.msgs[i].kind === 'req' && A.inbox.some(e => e.id === A.msgs[i].eid && !e.done))) { A.msgs.splice(i, 1); n--; } }
  this.dirty = true;
};
const _ap1 = GP2.advPost;
GP2.advPost = function (c, key, x, days) {
  const A = this.p.adv, eid = A.eid; const ev = M.AEV[key];
  try { this.advMsg(c, 'req', ev.tx(c, x || {}), { eid, key }); } catch (e) { }
  return _ap1.call(this, c, key, x, days);
};
const _aa1 = GP2.advAnswer;
GP2.advAnswer = function (id, i) {
  const A = this.p.adv, e = A.inbox.find(x => x.id === id), was = e && !e.done; const r = _aa1.call(this, id, i);
  if (was && r && r.ok) { const c = A.clients.find(x => x.id === e.cid); if (c) this.advMsg(c, 'out', r.msg, { eid: id, key: e.key, ch: M.AEV[e.key].o[i] ? M.AEV[e.key].o[i][0] : '' }); }
  return r;
};
const _ax1 = GP2.advExpire;
GP2.advExpire = function (e) {
  const soft = M.AEV[e.key] && M.AEV[e.key].soft; const c = this.p.adv.clients.find(x => x.id === e.cid); const s0 = c ? c.sat : 0;
  _ax1.call(this, e); if (!c) return;
  if (soft) { c.sat = Math.min(100, s0 - 1); e.res = 'Non hai risposto.'; }
  this.advMsg(c, 'miss', e.res, { eid: e.id, key: e.key });
};
const _ao1 = GP2.advOpinion;
GP2.advOpinion = function (c) {
  const prev = c.op ? c.op.mood : null; _ao1.call(this, c); const o = c.op; if (!o) return;
  c._mc = (c._mc || 0) + 1;
  const bad = m => m === 'worry' || m === 'angry', d = this.w.day, ch = prev !== null && o.mood !== prev && (bad(o.mood) || bad(prev)); if ((ch && d - (c._lm || -999) >= 45) || (c._mc % 6 === 0 && d - (c._lm || -999) >= 45)) { c._lm = d; this.advMsg(c, 'op', o.head + (o.ls && o.ls[0] ? ' ' + o.ls[0].t : ''), { mood: o.mood }); }
};
const _ap2 = GP2.advPropose;
GP2.advPropose = function (cid, id) {
  const c = this.p.adv.clients.find(x => x.id === cid), P = c ? this.advProposals(c).find(x => x.id === id) : null;
  const r = _ap2.call(this, cid, id); if (c && r && r.ok && P) this.advMsg(c, 'prop', r.t, { n: M.APK[P.k].n, det: P.det, o: r.o });
  return r;
};
/* messaggi spontanei del cliente */
M.AEV.thanks = { w: 0, soft: 1, ok: c => true, mk: (G, c) => ({ g: Math.round((c.nav - 100) * 10) / 10, v: G.rng.i(3) }),
  tx: (c, x) => { const g = (x.g >= 0 ? '+' : '') + String(x.g).replace('.', ',') + '%'; return [`${c.name} ti scrive: «Volevo ringraziarti, il portafoglio sta andando bene (${g} da quando mi segui). Sono contento di averti scelto.»`, `${c.name}: «Ho guardato l'estratto conto e sono soddisfatto: ${g} dall'inizio. Grazie per come lavori.»`, `${c.name} ti scrive: «Bel lavoro finora (${g}). Mia moglie/mio marito dice che dovrei parlarne anche ai colleghi.»`][x.v || 0]; },
  o: [['Ringrazia e ricorda l\'obiettivo di lungo periodo', (G, c) => { c.sat = Math.min(100, c.sat + 3); c.lc = G.w.day; return 'Gli hai risposto con calma: la fiducia cresce.'; }],
    ['Cogli l\'occasione per proporre un versamento extra', (G, c) => { const p = clp(.25 + c.sat / 220 + (c.gr - .5) * .25 + (c.contrib > 0 ? .1 : 0), .1, .8); c.lc = G.w.day; if (G.rng.u() < p) { const a = Math.max(500, Math.round(G.advVal(c) * (.04 + c.gr * .04) / 100) * 100); c.cash += a; c.fl += a; c.sat = Math.min(100, c.sat + 3); c.lastExtra = G.w.day; return 'Ha accettato: versa ' + M.f.eur(a) + ' da investire.'; } c.sat = Math.max(0, c.sat - 1); return 'Ti ha risposto che per ora preferisce così: sembra un po\' freddo.'; }]] };
M.AEV.chase = { w: 0, ok: c => true, mk: (G, c) => ({ m: Math.max(2, Math.round((G.w.day - c.lc) / 21)), v: G.rng.i(3) }),
  tx: (c, x) => [`${c.name} ti scrive: «Non ci sentiamo da ${x.m} mesi. Vorrei capire cosa sta succedendo ai miei soldi: mi sento un po' trascurato.»`, `${c.name}: «Sono ${x.m} mesi che non mi chiama. Ho bisogno di sapere come stanno andando le cose.»`, `${c.name} ti scrive: «Mi faccia sapere qualcosa: dopo ${x.m} mesi di silenzio non so più cosa pensare.»`][x.v || 0],
  o: [['Chiamalo subito e fai il punto', (G, c) => { c.sat = Math.min(100, c.sat + 9); c.lc = G.w.day; G.p.adv.hrsMeet += .5 * M.A_TIER[c.tier].hrs; return 'La telefonata ha rimesso le cose a posto.'; }],
    ['Rispondi con una nota scritta', (G, c) => { c.sat = Math.min(100, c.sat + 3); c.lc = G.w.day; return 'Una risposta breve: apprezza il gesto, ma voleva più attenzione.'; }],
    ['Rimanda a dopo', (G, c) => { c.sat = Math.max(0, c.sat - 4); return 'Si è sentito liquidato.'; }]] };
M.AEV.askperf = { w: 0, soft: 1, ok: c => true, mk: (G, c) => { const sn = c.sn || [], l = sn[sn.length - 1], f = sn[Math.max(0, sn.length - 4)]; const bm = l && f ? l.bm / f.bm - 1 : 0, pf = l && f ? l.nav / f.nav - 1 : 0; return { pf, bm, v: G.rng.i(3) }; },
  tx: (c, x) => { const P = M.f.pct ? M.f.pct(x.pf, 1) : (x.pf * 100).toFixed(1) + '%', B = M.f.pct ? M.f.pct(x.bm, 1) : (x.bm * 100).toFixed(1) + '%'; return [`${c.name} ti scrive: «Negli ultimi 3 mesi il mio portafoglio ha fatto ${P}, mentre l'indice di riferimento ${B}. Come mai?»`, `${c.name}: «Ho confrontato: io ${P}, l'indice ${B} in tre mesi. Mi spiega la differenza?»`, `${c.name} ti scrive: «Il mio portafoglio fa ${P} in tre mesi, l'indice ${B}. È normale?»`][x.v || 0]; },
  o: [['Spiega con i numeri e il confronto con l\'indice', (G, c, x) => { const ok = x.pf >= x.bm - .01; c.lc = G.w.day; G.p.adv.hrsMeet += .15 * M.A_TIER[c.tier].hrs; c.sat = Math.min(100, Math.max(0, c.sat + (ok ? 4 : 1))); return ok ? 'Il confronto lo convince.' : 'Capisce, ma resta con qualche dubbio sulla differenza.'; }],
    ['Rassicuralo: guardiamo il lungo periodo', (G, c, x) => { const p = clp(.35 + G.p.adv.rep / 200 + c.pa * .3, .1, .85); c.lc = G.w.day; if (G.rng.u() < p) { c.sat = Math.min(100, c.sat + 2); return 'Si fida e aspetta.'; } c.sat = Math.max(0, c.sat - 3); return 'Non l\'ha convinto: voleva risposte, non frasi.'; }]] };
M.AEV.idle = { w: 0, soft: 1, ok: c => true, mk: (G, c) => ({ a: Math.round(G.advLiq(c).free / 100) * 100, v: G.rng.i(3) }),
  tx: (c, x) => [`${c.name}: "Ho ${M.f.big(x.a)} in più da investire, oltre al fondo emergenza."`, `${c.name} ti scrive che sul conto ci sono ${M.f.big(x.a)} che non gli servono nei prossimi mesi: vuole metterli al lavoro.`, `${c.name}: "Il fondo emergenza è a posto. Gli altri ${M.f.big(x.a)} fermi sul conto cosa ne facciamo?"`][x.v || 0], o: [
    ['Investi nel mix attuale del portafoglio', (G, c, x) => { const n = G.advInvestFree(c, x.a); c.sat += 4; c.lc = G.w.day; return n > 0 ? 'Investiti ' + M.f.big(n) + ' in proporzione al portafoglio.' : 'Niente da investire al momento.'; }],
    ['Li investo io: scelgo lo strumento', (G, c) => { c.sat += 1; c.lc = G.w.day; return 'Il cliente aspetta: scegli tu dove metterli da Portafoglio → Aggiungi uno strumento.'; }],
    ['Tienili fermi: servono a breve', (G, c) => { c.sat -= 1; c.ev.idle = G.w.day + 252; return 'Restano in liquidità; ne riparlerete tra un anno.'; }]] };
GP2.advLiq = function (c) { // liquidità: fondo emergenza da tenere e parte investibile
  const V = this.advVal(c), g = c.goals.find(x => x.kind === 'emerg' && !x.done), em = g ? g.amt : Math.round(Math.max(c.contrib * 6, V * .06) / 100) * 100, cash = Math.max(0, c.cash);
  return { V, cash, em, keep: Math.min(cash, em), free: Math.max(0, cash - em), short: Math.max(0, em - cash), mo: c.contrib > 0 ? em / c.contrib : 0 };
};
GP2.advInvestFree = function (c, amt) { // investe la liquidità extra nel mix già in portafoglio (o in un bilanciato)
  const L = this.advLiq(c); amt = Math.min(amt === undefined ? L.free : amt, L.free); if (amt < 50) return 0; const H = this.advHoldings(c).filter(x => x.g >= 0 && x.v > 0); const tot = H.reduce((s, x) => s + x.v, 0); let done = 0;
  if (!tot) { const g = this.advGid('bal'); if (g !== undefined && g >= 0) { const c0 = c.cash; this.advTrade(c, g, amt); done = c0 - c.cash; } return done; }
  for (const x of H) { const c0 = c.cash; this.advTrade(c, x.g, amt * x.v / tot); done += c0 - c.cash; } return done;
};

/* ---------- rendita dei clienti (obiettivo "rendita periodica") ---------- */
GP2.advRentInfo = function (c) {
  const g = c.goals.find(x => x.kind === 'income' && !x.done); if (!g) return null; const w = this.w; let inc = 0;
  for (const k in c.pos) { const q = c.pos[k]; inc += q * w.PX[+k] * (M.Res ? M.Res.yieldOf(w, +k) : 0); }
  const draw = g.amt / 12, V = this.advVal(c); return { g, draw, inc, cov: g.amt > 0 ? inc / g.amt : 1, V };
};
GP2.advRentBuild = function (c) { // trasforma il portafoglio in uno che paga i proventi: strumenti a distribuzione
  const R = this.advRentInfo(c); if (!R || !M.Res) return null; const prof = c.rs <= 2 ? 'pru' : c.rs === 3 ? 'bil' : 'din';
  const B = M.Res.buildIncome(this, R.draw, prof); if (!B) return null;
  const K = Math.min(R.V * .8, R.draw * 12 / Math.max(.005, B.y)); if (K < 500) return null; const w = this.w;
  // si vende ciò che non produce reddito, in proporzione
  const thr = Math.min(.045, B.y * .6); const items = Object.keys(c.pos).map(Number).map(g => ({ g, v: c.pos[g] * w.PX[g], y: M.Res.yieldOf(w, g), dist: w.fundMap[g] && w.fundMap[g].dist })).filter(x => !x.dist && x.y < thr).sort((x, y) => y.v - x.v);
  let need = K - Math.max(0, c.cash - this.advLiq(c).em); let sold = 0; const tot = items.reduce((s, x) => s + x.v, 0);
  if (need > 0 && tot > 0) { const f = Math.min(1, need / tot); for (const it of items) { this.advTrade(c, it.g, -it.v * f); sold += it.v * f; } }
  const avail = Math.max(0, c.cash - this.advLiq(c).em); const inv = Math.min(K, avail); let done = 0;
  if (inv > 100) for (const s of B.slices) { const c0 = c.cash; this.advTrade(c, s.g, inv * s.w); done += c0 - c.cash; }
  c.tr++; c.lt = w.day; return { done, y: B.y, n: B.slices.length };
};
M.AEV.rentreq = { w: 0, soft: 1, ok: c => !!c.goals.find(g => g.kind === 'income' && !g.done), mk: (G, c) => { const R = G.advRentInfo(c) || { draw: 0, inc: 0 }; return { d: Math.round(R.draw / 10) * 10, i: Math.round(R.inc / 12 / 10) * 10, v: G.rng.i(3) }; },
  tx: (c, x) => [`${c.name} preleva ${M.f.eur(x.d)} al mese ma dividendi e cedole del portafoglio ne coprono solo ${M.f.eur(x.i)}: il resto lo prende dal capitale. Vorrebbe una rendita che si regga sui proventi.`, `${c.name}: «Ogni mese ho bisogno di ${M.f.eur(x.d)}. Il portafoglio me ne dà ${M.f.eur(x.i)} di proventi. Non si può fare in modo che paghi di più senza intaccare il capitale?»`, `${c.name} ti chiede di sistemare la rendita: servono ${M.f.eur(x.d)} al mese, i proventi attuali sono ${M.f.eur(x.i)}.`][x.v || 0],
  o: [['Costruisci una rendita con ETF e fondi a distribuzione', (G, c) => { const r = G.advRentBuild(c); if (!r || r.done < 300) return 'Non c\'è abbastanza capitale liberabile: ne riparlerete più avanti.'; c.sat = Math.min(100, c.sat + 5); c.lc = G.w.day; const R = G.advRentInfo(c); return 'Investiti ' + M.f.big(r.done) + ' in ' + r.n + ' strumenti a distribuzione: ora i proventi coprono circa il ' + Math.round(Math.min(1.5, R.cov) * 100) + '% del prelievo.'; }],
    ['Lasciamo com\'è: attingi dal capitale', (G, c) => { c.sat = Math.max(0, c.sat - 2); c.ev.rentreq = G.w.day + 250; return 'Il cliente accetta, ma il capitale si consuma più in fretta.'; }],
    ['Riduci il prelievo del 15%', (G, c) => { const g = c.goals.find(x => x.kind === 'income' && !x.done); if (g) g.amt = Math.round(g.amt * .85 / 100) * 100; c.sat = Math.max(0, c.sat - 3); c.ev.rentreq = G.w.day + 250; return 'Prelievo ridotto: non è contento ma il portafoglio regge meglio.'; }]] };
GP2.advFree = function (c) {
  const A = this.p.adv, d = this.w.day, r = this.rng; c.fm = c.fm || 0; if (d - c.fm < 63 || c.ev.__f > d) return;
  const sn = c.sn || [], l = sn[sn.length - 1], f = sn[Math.max(0, sn.length - 4)];
  let key = null; const LQ = this.advLiq(c);
  if (LQ.free > Math.max(1500, LQ.V * .05) && !(c.ev.idle > d) && r.u() < .55) key = 'idle';
  else if (!(c.ev.rentreq > d) && (() => { const RI = this.advRentInfo(c); return RI && RI.cov < .7 && RI.V > 20000 && RI.draw > 150; })() && r.u() < .4) key = 'rentreq';
  else if (c.sat < 48 && d - c.lc > 84 && r.u() < .5) key = 'chase';
  else if (c.nav > 104 && c.sat > 62 && l && f && l.nav / f.nav > 1.02 && r.u() < .16) key = 'thanks';
  else if (l && f && sn.length > 3 && Math.abs(l.nav / f.nav - l.bm / f.bm) > .018 && r.u() < .18) key = 'askperf';
  if (!key || (c.ev[key] > d)) return;
  c.fm = d; c.ev[key] = d + 120; this.advPost(c, key, M.AEV[key].mk(this, c), key === 'chase' ? 15 : 25);
};

GP2.advSetPac = function (cid, g, pct, fr) {
  const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' };
  if (!(c.contrib > 0)) return { ok: false, msg: 'Questo cliente non ha un versamento mensile da investire' };
  if (!this.tradable(g)) return { ok: false, msg: 'Strumento non negoziabile' };
  const nm = this.w.A[g] ? this.w.A[g].name : '';
  c.pac = { g, pct: Math.max(.1, Math.min(1, pct)), fr: fr === 3 ? 3 : 1, since: this.w.day, n: 0, tot: 0, nm };
  const tk = (this.w.A[g] && this.w.A[g].tk) || '', pk = M.PACPOOL.find(x => x[0] === tk);
  const risky = pk && pk[2] === 1 && c.rs <= 2; c.lc = this.w.day; c.sat = Math.max(0, Math.min(100, c.sat + (risky ? -2 : 2)));
  this.advMsg(c, 'out', 'PAC impostato: ' + Math.round(c.pac.pct * 100) + '% del versamento mensile in ' + nm + (c.pac.fr === 3 ? ' (acquisto ogni trimestre).' : '.'), { ch: 'Hai scelto tu lo strumento' });
  this.dirty = true; return { ok: true, msg: 'PAC impostato su ' + nm + (risky ? '. Attenzione: per il suo profilo è aggressivo.' : '.') };
};

/* versamenti che crescono: inflazione ogni anno + aumenti di stipendio */
M.AEV.raise = { w: 0, soft: 1, ok: c => c.contrib > 0, mk: (G, c) => ({ pct: Math.round((.06 + G.rng.u() * .1) * 100) / 100, v: G.rng.i(3) }),
  tx: (c, x) => { const e = M.f.eur(Math.round(c.contrib * x.pct / 5) * 5), p = Math.round(x.pct * 100); return [`${c.name} ti scrive: «Mi hanno aumentato lo stipendio del ${p}%: posso mettere da parte ${e} in più al mese. Come li usiamo?»`, `${c.name}: «Buone notizie al lavoro: +${p}% di stipendio. Posso versare ${e} in più ogni mese: cosa mi consiglia?»`, `${c.name} ti scrive: «Dal mese prossimo guadagno il ${p}% in più. Vorrei risparmiare ${e} in più al mese: dove li mettiamo?»`][x.v || 0]; },
  o: [['Investili subito (alza il PAC o il versamento)', (G, c, x) => { const a = Math.round(c.contrib * x.pct / 5) * 5; c.contrib += a; if (c.pac) c.pac.pct = Math.min(1, c.pac.pct + .2); c.sat = Math.min(100, c.sat + 3); c.lc = G.w.day; return 'Versamento mensile salito a ' + M.f.eur(c.contrib) + (c.pac ? ' e quota del PAC alzata.' : '.'); }],
    ['Prima rinforza il fondo emergenza', (G, c, x) => { const a = Math.round(c.contrib * x.pct / 5) * 5; c.contrib += a; c.sat = Math.min(100, c.sat + 1); c.lc = G.w.day; return 'Apprezza la prudenza: versamento salito a ' + M.f.eur(c.contrib) + ', per ora il surplus resta in liquidità.'; }]] };

/* ---------- V48: dialoghi più ricchi, reazioni agli eventi del mondo ---------- */
const _rd = (G, a) => a[Math.floor(G.rng.u() * a.length) % a.length];
const _calmP = (G, c, k) => clp(.2 + .3 * c.dd + .25 * G.p.adv.rep / 100 + .15 * c.sat / 100 + .15 * (c.pa === undefined ? .5 : c.pa) + .25 * (c.fid || 0) + (k || 0), .08, .92);
M.AEV.macro = { w: 0, ok: () => false, mk: (G, c) => { const h = G.w.macroRecent ? G.w.macroRecent(100) : null; return { n: h ? h.n : 'mercati', head: h ? h.head : '', dir: h ? h.dir : -1, v: G.rng.i(3) }; },
  tx: (c, x) => { const an = c.dd < .2, bold = c.gr > .6; const w = an ? ['«Ho visto il telegiornale e non dormo: ', '«Sono molto preoccupato. '] : bold ? ['«Mi sa che è il momento di agire. ', '«Questa è un\'occasione? '] : ['«Ho letto le notizie: ', '«Scusi se la disturbo: ']; const q = an ? 'devo vendere?»' : bold ? 'compro o aspetto?»' : 'devo cambiare qualcosa?»'; return `${c.name}: ${w[x.v % 2]}${x.head ? x.head.replace(/\.$/, '') + '. ' : ''}${q}`; },
  o: [['Spiega con calma: il piano non cambia', (G, c, x) => { const p = _calmP(G, c, x.dir > 0 ? .1 : 0); if (G.rng.u() < p) { c.sat = Math.min(100, c.sat + 5); c.lc = G.w.day; G.p.adv.st.saved++; return 'Ha apprezzato la chiarezza e resta tranquillo.'; } c.sat -= 5; G.advFollow(c, 'pushback', {}, 8); return 'Ti ha ascoltato ma resta in ansia: tra qualche giorno tornerà a chiederti cosa succede se scende ancora.'; }],
    ['Riduci un po\' il rischio (−1 gradino)', (G, c, x) => { G.advRebal(c, G.advSuggest(c, { bump: -1 })); c.tr++; c.lc = G.w.day; if (c.dd < .25) { c.sat += 4; return 'Si sente più al sicuro. Hai ridotto il rischio: potresti perdere parte di un eventuale rimbalzo.'; } c.sat -= 1; return 'Ridotto il rischio. Lui avrebbe preferito restare investito: «Vendere ora non conviene».'; }],
    ['Approfitta: investi la liquidità libera', (G, c, x) => { const L = G.advLiq(c); if (L.free < 300) { return 'Non ha liquidità libera oltre al fondo emergenza: non cambia nulla.'; } const n = G.advInvestFree(c); c.lc = G.w.day; if (x.dir < 0 && c.dd > .3) { c.sat += 5; return 'Investiti ' + M.f.big(n) + ' a prezzi più bassi: ha apprezzato il coraggio.'; } if (x.dir < 0 && c.dd < .2) { c.sat -= 4; return 'Investiti ' + M.f.big(n) + ', ma lui ha paura: «Proprio adesso?».'; } c.sat += 2; return 'Investiti ' + M.f.big(n) + '.'; }],
    ['Aggiungi protezione: oro e titoli di Stato (10%)', (G, c) => { const W = G.advSuggest(c), t = {}; for (const k in W) t[k] = W[k] * .9; t.gold = (t.gold || 0) + .05; t.gs = (t.gs || 0) + .05; G.advRebal(c, t); c.tr++; c.lc = G.w.day; c.sat += c.dd < .3 ? 4 : 1; return 'Aggiunta una parte difensiva: il portafoglio oscilla meno, ma rende meno se i mercati ripartono.'; }],
    ['Fissa una chiamata la prossima settimana', (G, c) => { G.p.adv.hrsMeet += .5; c.lc = G.w.day; c.sat += 2; return 'Gli hai dato appuntamento: per ora è più tranquillo.'; }]] };
M.AEV.crypto = { w: .8, ok: c => c.gr > .3 && c.org === 0 && c.age < 60, tx: c => _rd({ rng: { u: () => (c.id * 7 % 10) / 10 } }, [`${c.name}: «Ormai ne parlano tutti: posso comprare un po\' di cripto?»`, `${c.name} ha letto che le cripto "sono il futuro" e chiede se può comprarne.`, `${c.name}: «Mio nipote ci ha guadagnato molto. Lei cosa ne pensa delle cripto?»`]), o: [
    ['Spiega i rischi e sconsiglia', (G, c) => { if (G.rng.u() < .3 + .3 * (1 - c.gr) + .25 * G.p.adv.rep / 100) { c.sat += 3; c.lc = G.w.day; return 'Ha capito i rischi e ha rinunciato.'; } c.sat -= 6; return 'Non era convinto: ci è rimasto male e potrebbe farlo da solo.'; }],
    ['Concedi fino al 3% in cripto (Top 5)', (G, c) => { const V = G.advVal(c), g = G.advGid('cry'); const L = G.advLiq(c); const amt = Math.min(V * .03, Math.max(0, c.cash - L.em * .5)); if (g >= 0 && amt > 50) G.advTrade(c, g, amt); c.sat += c.rs >= 3 ? 4 : 1; c.tr++; c.lc = G.w.day; return 'Quota satellite acquistata (' + M.f.big(amt) + '): se perde tutto non cambia i suoi obiettivi.'; }],
    ['Proponi di investire solo se sale il suo orizzonte', (G, c) => { c.sat += c.gr > .7 ? -2 : 1; c.lc = G.w.day; return 'Ne riparlerete più avanti: ha accettato di aspettare.'; }],
    ['Rifiuta: non rientra nella tua strategia', (G, c) => { c.sat -= c.gr > .6 ? 7 : 2; return 'Il cliente prende nota, ma non è contento.'; }]] };
M.AEV.taxq = { w: .6, ok: c => c.tier >= 0, tx: c => `${c.name}: «Ho visto che si paga il 26% sui guadagni. Si può fare qualcosa per pagare meno?»`, o: [
    ['Spiega come funziona la tassazione', (G, c) => { c.sat += 3; c.lc = G.w.day; return 'Ha capito: le tasse si pagano solo sui guadagni realizzati e i titoli di Stato hanno aliquota agevolata.'; }],
    ['Compensa vendendo i titoli in perdita', (G, c) => { const H = G.advHoldings(c).filter(x => x.g >= 0 && x.v > 300); let best = null, bl = 0; for (const x of H) { const cost = (c.bk || {})[x.g] || x.v; if (cost - x.v > bl && cost - x.v > .03 * cost) { bl = cost - x.v; best = x; } } if (!best) { c.sat += 1; return 'Non ci sono posizioni in perdita da compensare: gli spieghi che non serve forzare.'; } G.advTrade(c, best.g, -best.v); c.tr++; c.sat += 3; c.lc = G.w.day; return 'Venduta una posizione in perdita (' + M.f.big(best.v) + '): minusvalenza utile per compensare guadagni futuri.'; }],
    ['Consiglia di sentire un commercialista', (G, c) => { c.sat -= 1; return 'Preferiva una risposta da te, ma ringrazia.'; }]] };
M.AEV.costq = { w: .6, ok: c => c.fee && c.fee.aum > .3, tx: c => `${c.name}: «Rileggendo l'estratto conto: perché pago questa commissione? Cosa fate esattamente per me?»`, o: [
    ['Mostra tutto il lavoro svolto', (G, c) => { if (G.rng.u() < .35 + .4 * G.p.adv.rep / 100 + .1 * Math.min(1, c.tr / 4)) { c.sat += 4; c.lc = G.w.day; return 'Ha visto il valore del servizio: più fiducioso.'; } c.sat -= 2; return 'Resta perplesso: non gli è chiaro cosa ottiene in più.'; }],
    ['Offri uno sconto del 10%', (G, c) => { c.fee.aum = Math.max(.2, Math.round(c.fee.aum * .9 * 100) / 100); c.sat += 6; c.lc = G.w.day; return 'Sconto concesso: commissione ora ' + String(c.fee.aum).replace('.', ',') + '% l\'anno.'; }],
    ['Confronta con i costi dei fondi bancari', (G, c) => { const p = .4 + .3 * (c.fs || .5); if (G.rng.u() < p) { c.sat += 3; c.lc = G.w.day; return 'Il confronto lo convince: «Allora è onesto».'; } c.sat -= 3; return 'Non è convinto: «Ma io pago comunque di più».'; }]] };
M.AEV.cousin = { w: .7, ok: c => c.gr > .3, mk: (G, c) => ({ x: Math.round(G.rng.r(18, 55)) }), tx: (c, x) => `${c.name}: «Un mio collega ha fatto +${x.x}% in un anno con ${['le cripto', 'un fondo tematico', 'poche azioni', 'un amico trader'][x.x % 4]}. Perché io no?»`, o: [
    ['Confronta il rischio, non solo il rendimento', (G, c) => { if (G.rng.u() < _calmP(G, c, .05)) { c.sat += 4; c.lc = G.w.day; return 'Ha capito che quel rendimento ha un rischio molto più alto.'; } c.sat -= 4; return 'Annuisce, ma ci resta male.'; }],
    ['Mostra il rendimento dal primo giorno', (G, c) => { c.lc = G.w.day; if (c.nav > 103) { c.sat += 3; return 'Vedendo il grafico si tranquillizza.'; } c.sat -= 2; return 'Il grafico non lo aiuta: «Allora non va benissimo».'; }],
    ['Concedi un po\' più di rischio (+1)', (G, c) => { G.advRebal(c, G.advSuggest(c, { bump: 1 })); c.over = 1; c.sat += 5; c.lc = G.w.day; c.tr++; return 'Rischio aumentato: è contento, ma ora è più esposto ai cali.'; }],
    ['Taglia corto: non è un confronto serio', (G, c) => { c.sat -= 4; return 'Si sente liquidato.'; }]] };
M.AEV.retire = { w: .55, ok: c => c.age >= 45 && c.age < 66 && !c.org && c.contrib > 0, tx: c => `${c.name}: «Vorrei smettere di lavorare tre anni prima del previsto. È ancora possibile?»`, o: [
    ['Rifai il piano e mostra l\'effetto', (G, c) => { c.lc = G.w.day; c.sat += 3; return 'Gli mostri i numeri: con il piano attuale servirebbe qualche anno in più o un versamento più alto.'; }],
    ['Chiedi di versare il 15% in più', (G, c) => { if (G.rng.u() < .45 + .2 * c.sat / 100) { c.contrib = Math.round(c.contrib * 1.15 / 10) * 10; c.sat += 2; c.lc = G.w.day; return 'Accetta di aumentare il versamento: l\'obiettivo diventa raggiungibile.'; } c.sat -= 3; return 'Non può permetterselo: dovrà rivedere i suoi progetti.'; }],
    ['Alza il rischio per recuperare tempo', (G, c) => { G.advRebal(c, G.advSuggest(c, { bump: 1 })); c.over = 1; c.sat += 3; c.tr++; return 'Più rischio per un rendimento atteso più alto: ma se va male il piano peggiora.'; }],
    ['Spiega con onestà che servirebbe aspettare', (G, c) => { c.sat += c.gr > .5 ? -3 : 1; c.lc = G.w.day; return 'Non è la risposta che sperava, ma apprezza la franchezza.'; }]] };
M.AEV.bankprod = { w: .6, ok: c => c.tier >= 0, tx: c => `${c.name}: «In banca mi propongono un prodotto "garantito" con un bel rendimento. Che ne pensa?»`, o: [
    ['Spiega costi nascosti e vincoli', (G, c) => { if (G.rng.u() < .4 + .4 * G.p.adv.rep / 100) { c.sat += 5; c.lc = G.w.day; return 'Ha capito il trucco e ha rifiutato la proposta.'; } c.sat -= 2; return 'Resta tentato dalla parola "garantito".'; }],
    ['Confrontalo con un ETF equivalente', (G, c) => { c.sat += 4; c.lc = G.w.day; return 'Il confronto numerico è molto chiaro: rinuncia al prodotto bancario.'; }],
    ['Lascia che decida lui', (G, c) => { c.sat -= 2; c.lc = G.w.day; const V = G.advVal(c); G.advWithdraw(c, V * .08, true); return 'Ha sottoscritto il prodotto con l\'8% del patrimonio: esce dalla tua gestione.'; }]] };
M.AEV.esgq = { w: .5, ok: c => !c.wants.includes('esg'), tx: c => `${c.name}: «Vorrei che i miei soldi fossero investiti in modo più sostenibile. È possibile?»`, o: [
    ['Passa a strumenti sostenibili', (G, c) => { c.wants.push('esg'); G.advRebal(c, G.advSuggest(c)); c.tr++; c.sat += 5; c.lc = G.w.day; return 'Portafoglio riallineato: da ora le proposte rispettano la preferenza ESG.'; }],
    ['Spiega pro e contro, poi decidete', (G, c) => { c.sat += 2; c.lc = G.w.day; return 'Apprezza la spiegazione e ci pensa.'; }],
    ['Sconsiglia: limita la diversificazione', (G, c) => { c.sat -= 3; return 'Si sente poco ascoltato.'; }]] };
M.AEV.divq = { w: .7, ok: c => { const H = c._dh; return !!H; }, tx: c => `${c.name}: «Mi sono arrivati dei dividendi e delle cedole sul conto. Devo reinvestirli o li tengo per le spese?»`, o: [
    ['Reinvestili nel portafoglio', (G, c) => { const n = G.advInvestFree(c); c.sat += 3; c.lc = G.w.day; return n > 0 ? 'Reinvestiti ' + M.f.big(n) + ': l\'effetto composto lavora per lui.' : 'Non c\'è ancora liquidità da reinvestire oltre al fondo emergenza.'; }],
    ['Lasciali sul conto per le spese', (G, c) => { c.sat += 1; c.lc = G.w.day; return 'Ha preferito tenerli: la liquidità resta disponibile.'; }],
    ['Suggerisci strumenti ad accumulazione', (G, c) => { c.sat += 2; c.lc = G.w.day; return 'Gli spieghi che i proventi si reinvestono da soli: lo trova comodo, ma perde il flusso periodico.'; }]] };
/* clienti con strumenti a distribuzione */
const _ad3 = GP2.advMonth; GP2.advMonth = function () { const A = this.p.adv; if (A) for (const c of A.clients) { let has = false; for (const g in c.pos) { const f = this.w.fundMap[+g]; if (f && f.dist && c.pos[g] > 0) { has = true; break; } } c._dh = has; } return _ad3.apply(this, arguments); };
/* l'incontro ora produce una conversazione */
const _am3 = GP2.advMeet; GP2.advMeet = function (cid) {
  const r = _am3.call(this, cid); if (!r || !r.ok) return r; const c = this.p.adv.clients.find(x => x.id === cid); if (!c) return r;
  const mr = this.w.macroRecent ? this.w.macroRecent(100) : null, L = this.advLiq(c), g = c.goals.find(x => !x.done && x.kind !== 'emerg' && x.kind !== 'pres'), ret = c.nav ? c.nav / 100 - 1 : 0;
  let t, mood = 'ok';
  if (mr && c.dd < .25) { t = `Parlate di «${mr.n.toLowerCase()}»: lo rassicuri, ma si vede che è teso. Ti chiede di sentirvi presto.`; mood = 'worry'; }
  else if (mr) { t = `Parlate di «${mr.n.toLowerCase()}»: ragiona con lucidità e vuole capire se ci sono opportunità.`; mood = 'ok'; }
  else if (c.cdd > c.dd * .8) { t = 'Il calo recente lo preoccupa: gli ricordi il piano e l\'orizzonte.'; mood = 'worry'; }
  else if (L.free > Math.max(1500, L.V * .05)) { t = 'Gli fai notare che ha ' + M.f.big(L.free) + ' fermi sul conto: ci pensa e ti dice che vuole investirli.'; mood = 'good'; }
  else if (g) { t = 'Rivedete l\'obiettivo «' + g.n.toLowerCase() + '»: ' + (ret > .03 ? 'è soddisfatto dell\'andamento.' : 'vuole sapere se è ancora raggiungibile.'); mood = ret > .03 ? 'good' : 'ok'; }
  else { t = 'Chiacchierata tranquilla: ' + (ret > .03 ? 'è contento dei risultati.' : 'chiede come procede il mercato.'); mood = ret > .03 ? 'good' : 'ok'; }
  this.advMsg(c, 'op', t, { mood }); return r;
};
/* eventi del mondo: i clienti ti scrivono */
const _af3 = GP2.advFree; GP2.advFree = function (c) {
  const A = this.p.adv, d = this.w.day; c.fm = c.fm || 0; if (this.w.macroRecent && d - c.fm >= 21 && !(c.ev.macro > d) && !(c.ev.__f > d)) {
    const MR = this.w.macroRecent(90); if (MR && this.rng.u() < (MR.sev >= 3 ? .6 : .35)) { c.fm = d; c.ev.macro = d + 140; this.advPost(c, 'macro', M.AEV.macro.mk(this, c), 14); return; }
  }
  return _af3.call(this, c);
};

/* ---------- V49: fiducia che si accumula, dialoghi a più turni ---------- */
M.AEV.pushback = { w: 0, ok: () => false, tx: c => `${c.name}: «Ci ho pensato… va bene, ma se scende ancora? Cosa succede ai miei soldi?»`, o: [
  ['Mostra quanto in fretta si sono ripresi i cali passati', (G, c) => { if (G.rng.u() < _calmP(G, c, .1)) { c.sat += 4; c.lc = G.w.day; return 'I numeri lo convincono: «Allora aspettiamo».'; } c.sat -= 3; return 'Non basta: «I dati passati non garantiscono nulla».'; }],
  ['Fissa un limite: se perde ancora, ne riparliamo', (G, c) => { c.stop = Math.min(.6, (c.cdd || 0) + .06 + .04 * (1 - c.dd)); c.sat += 3; c.lc = G.w.day; return 'Concordate una soglia di perdita oltre la quale rivedrete insieme la strategia: si sente più protetto.'; }],
  ['Riduci un gradino di rischio', (G, c) => { G.advRebal(c, G.advSuggest(c, { bump: -1 })); c.tr++; c.sat += 1; c.lc = G.w.day; return 'Rischio ridotto: più tranquillo, ma meno esposto a un eventuale rimbalzo.'; }],
  ['Ribadisci che il piano non cambia', (G, c) => { if (G.rng.u() < _calmP(G, c, -.15)) { c.sat += 2; return 'Accetta: «Mi fido di lei».'; } c.sat -= 7; return 'Si sente ignorato: «Non mi ascolta».'; }]] };
M.AEV.stoprev = { w: 0, ok: () => false, tx: c => `${c.name}: «Il limite di perdita che avevamo concordato è stato raggiunto. Che facciamo?»`, o: [
  ['Rispetta la parola: passa a un profilo difensivo', (G, c) => { G.advRebal(c, G.advSuggest(c, { bump: -2 })); c.tr++; c.stop = 0; c.sat += 5; c.lc = G.w.day; return 'Hai mantenuto l\'impegno: il cliente apprezza la coerenza, anche se hai venduto dopo il calo.'; }],
  ['Spiega perché conviene restare investiti', (G, c) => { c.stop = 0; if (G.rng.u() < _calmP(G, c, -.1)) { c.sat += 3; c.lc = G.w.day; return 'Ti ascolta e resta investito.'; } c.sat -= 9; return 'Ti accusa di non rispettare i patti: «Mi aveva promesso un limite!»'; }],
  ['Approfitta del calo: investi la liquidità libera', (G, c) => { c.stop = 0; const n = G.advInvestFree(c); c.lc = G.w.day; if (n > 0 && c.dd > .3) { c.sat += 3; return 'Investiti ' + M.f.big(n) + ' a prezzi più bassi: apprezza il coraggio.'; } c.sat -= 4; return n > 0 ? 'Investiti ' + M.f.big(n) + ', ma lui non se la sentiva: «Sbagliato proprio adesso».' : 'Non c\'è liquidità libera: la situazione resta com\'è.'; }]] };
GP2.advFollow = function (c, key, x, days) { c.fu = c.fu || []; c.fu.push({ d: this.w.day + days, key, x: x || {} }); };
const _ad4 = GP2.advDay; GP2.advDay = function () {
  const r = _ad4.apply(this, arguments); const A = this.p.adv, d = this.w.day; if (!A) return r;
  for (const c of A.clients) {
    if (c.fu && c.fu.length) { const k = c.fu.filter(f => f.d <= d); if (k.length) { c.fu = c.fu.filter(f => f.d > d); for (const f of k) if (!(c.ev[f.key] > d)) { c.ev[f.key] = d + 60; this.advPost(c, f.key, f.x, 12); } } }
    if (c.stop && (c.cdd || 0) >= c.stop && !(c.ev.stoprev > d)) { c.ev.stoprev = d + 60; this.advPost(c, 'stoprev', {}, 8); }
  }
  return r;
};
const _aa4 = GP2.advAnswer; GP2.advAnswer = function (id, i) {
  const A = this.p.adv, e = A.inbox.find(x => x.id === id), c = e && A.clients.find(x => x.id === e.cid), s0 = c ? c.sat : 0, f0 = c ? c.fid || 0 : 0;
  const r = _aa4.call(this, id, i); if (c && r && r.ok) { const dl = c.sat - s0; c.fid = clp((c.fid === undefined ? f0 : c.fid) + clp(dl / 45, -.25, .25), -1, 1); } return r;
};
const _ax4 = GP2.advExpire; GP2.advExpire = function (e) { const c = this.p.adv.clients.find(x => x.id === e.cid); if (c && e.key !== 'panic') c.fid = clp((c.fid || 0) - .08, -1, 1); if (c && e.key === 'panic') c.fid = clp((c.fid || 0) - .3, -1, 1); return _ax4.call(this, e); };
const _am4 = GP2.advMonth; GP2.advMonth = function () { const A = this.p.adv; if (A) for (const c of A.clients) if (c.fid) c.fid *= .96; return _am4.apply(this, arguments); };

/* ---------- V50: più eventi, reazioni specifiche per ogni tipo di crisi ---------- */
const _tilt = (G, c, mix, share) => { const W = G.advSuggest(c), t = {}; for (const k in W) t[k] = W[k] * (1 - share); for (const k in mix) t[k] = (t[k] || 0) + share * mix[k]; G.advRebal(c, t); c.tr++; c.lc = G.w.day; };
const _baseMacroO = M.AEV.macro.o;
const _kindEv = (kind, txf, label, mix, share, good, bad) => {
  M.AEV['m_' + kind] = { w: 0, ok: () => false, mk: M.AEV.macro.mk, tx: txf,
    o: [_baseMacroO[0], _baseMacroO[1], _baseMacroO[2],
      [label, (G, c, x) => { _tilt(G, c, mix, share); const up = c.dd < .3 ? 4 : 2; c.sat += up; return good; }],
      _baseMacroO[4]] };
};
_kindEv('war', (c, x) => `${c.name}: «Con la guerra l'energia è alle stelle e tutti parlano di recessione. I miei risparmi sono al sicuro?»`, 'Aggiungi oro ed energia (8%)', { gold: .5, ene: .5 }, .08, 'Aggiunta una parte che di solito regge nelle crisi geopolitiche: se la guerra finisce presto rende meno.');
_kindEv('pand', (c, x) => `${c.name}: «Con il virus è tutto chiuso, ho paura per il lavoro e per i risparmi. Cosa succede ai miei investimenti?»`, 'Sposta su sanità e consumi difensivi (10%)', { hl: .5, cd: .5 }, .10, 'Più peso ai settori che reggono meglio le emergenze sanitarie.');
_kindEv('infl', (c, x) => `${c.name}: «I prezzi salgono ogni mese e il mio conto perde valore. Come proteggo i risparmi?»`, 'Proteggi dall\'inflazione: oro e immobiliare (10%)', { gold: .5, real: .5 }, .10, 'Aggiunti strumenti che tendono a seguire i prezzi: meno liquidità ferma e più protezione reale.');
_kindEv('bank', (c, x) => `${c.name}: «Ho letto che una banca è in crisi. I miei soldi sono al sicuro? Ritiro tutto dal conto?»`, 'Riduci le banche e diversifica (10%)', { bal: .5, gs: .5 }, .10, 'Ridotta l\'esposizione al settore finanziario e rafforzata la parte prudente.');
_kindEv('sov', (c, x) => `${c.name}: «Lo spread sale e parlano di default. Devo vendere i titoli di Stato?»`, 'Diversifica i titoli di Stato (Germania e Stati Uniti)', { tsy: .5, g: .5 }, .12, 'Distribuito il rischio paese su emittenti più solidi.');
_kindEv('bolla', (c, x) => `${c.name}: «Dicono che la tecnologia è una bolla e le mie azioni scendono. Che faccio?»`, 'Riduci la tecnologia: valore e bassa volatilità (10%)', { val: .5, lv: .5 }, .10, 'Ruotato il portafoglio verso titoli meno cari e meno volatili.');
_kindEv('ia', (c, x) => `${c.name}: «Sento parlare solo di intelligenza artificiale: mi sto perdendo l'occasione?»`, 'Cogli la svolta: 5% in tecnologia', { tech: 1 }, .05, 'Aggiunta una piccola quota tematica: partecipa al rialzo senza esagerare.');
_kindEv('opec', (c, x) => `${c.name}: «La benzina e le bollette salgono ancora. Il petrolio cambia qualcosa per i miei investimenti?»`, 'Aggiungi energia e materie prime (6%)', { ene: .5, cmd: .5 }, .06, 'Aggiunta una parte legata ai prezzi dell\'energia: protegge dai rincari.');
_kindEv('cina', (c, x) => `${c.name}: «Con i dazi la Cina e le esportazioni soffrono. Dovrei ridurre l'Asia?»`, 'Riduci Asia ed emergenti, più Europa e Stati Uniti (8%)', { na: .5, eu: .5 }, .08, 'Ribilanciato verso aree meno esposte alla guerra commerciale.');
_kindEv('cat', (c, x) => `${c.name}: «Dopo il disastro le assicurazioni e il mattone soffrono. Ho investimenti in quei settori?»`, 'Controlla e riduci l\'immobiliare (6%)', { bal: 1 }, .06, 'Verificata l\'esposizione: ridotta la parte più legata ai danni materiali.');
_kindEv('cyber', (c, x) => `${c.name}: «Un attacco informatico ha bloccato tutto. I miei dati e i miei soldi sono al sicuro?»`, 'Rassicura e riduci le singole azioni tecnologiche (5%)', { wld: 1 }, .05, 'Rassicurato sulla sicurezza e diversificato il comparto tecnologico.');
_kindEv('rec', (c, x) => `${c.name}: «Parlano di recessione: perderò il lavoro? Che ne è dei miei risparmi?»`, 'Passa a un profilo più difensivo (10%)', { pru: .5, gs: .5 }, .10, 'Aumentata la parte prudente: oscilla meno, ma partecipa meno alla ripresa.');
_kindEv('cry', (c, x) => `${c.name}: «Le cripto sono crollate/volate: devo comprare o vendere?»`, 'Spiega che restano speculative: massimo 3%', { cry: 1 }, .02, 'Fissato un tetto: la parte speculativa resta piccola.');
/* il tipo di evento sceglie il testo specifico */
const _mk0 = M.AEV.macro.mk; M.AEV.macro.mk = (G, c) => { const x = _mk0(G, c), h = G.w.macroRecent ? G.w.macroRecent(100) : null; x.k = h ? h.k : ''; return x; };
const _ap5 = GP2.advPost; GP2.advPost = function (c, key, x, days) { if (key === 'macro' && x && x.k && M.AEV['m_' + x.k] && this.rng.u() < .8) key = 'm_' + x.k; return _ap5.call(this, c, key, x, days); };
/* nuove situazioni di vita e di mercato */
M.AEV.lowrate = { w: .7, ok: c => c.tier >= 0 && c.cash > 3000, tx: c => `${c.name}: «Il conto non mi rende niente e i prezzi salgono. Tenere così tanti soldi fermi ha senso?»`, o: [
  ['Sposta la parte eccedente in monetario e titoli a breve', (G, c) => { const n = G.advInvestFree(c); c.lc = G.w.day; c.sat += n > 0 ? 4 : 1; return n > 0 ? 'Messi al lavoro ' + M.f.big(n) + ' senza rinunciare alla liquidità necessaria.' : 'Non c\'è liquidità in eccesso: la riserva è giusta.'; }],
  ['Tieni la riserva e investi il resto con gradualità', (G, c) => { const L = G.advLiq(c); c.lc = G.w.day; if (L.free > 500) { G.advInvestFree(c, L.free / 2); c.sat += 3; return 'Investita metà dell\'eccedenza ora, il resto nei prossimi mesi.'; } c.sat += 1; return 'La riserva è già giusta.'; }],
  ['Spiega che la liquidità è una scelta di sicurezza', (G, c) => { if (G.rng.u() < _calmP(G, c)) { c.sat += 2; return 'Capisce il valore della sicurezza.'; } c.sat -= 3; return 'Resta insoddisfatto: «Perdo potere d\'acquisto».'; }]] };
M.AEV.rival = { w: .5, ok: c => c.fee && c.fee.aum > .4 && c.sat < 80, tx: c => `${c.name}: «Un altro consulente mi propone commissioni più basse e un servizio "su misura". Perché dovrei restare da lei?»`, o: [
  ['Mostra i risultati e il valore del servizio', (G, c) => { if (G.rng.u() < .3 + .4 * G.p.adv.rep / 100 + .2 * (c.nav > 103 ? 1 : 0)) { c.sat += 5; c.lc = G.w.day; return 'Resta con te: «Ha ragione, i numeri parlano chiaro».'; } c.sat -= 5; return 'Non è del tutto convinto: sta valutando l\'offerta.'; }],
  ['Offri uno sconto del 15%', (G, c) => { c.fee.aum = Math.max(.2, Math.round(c.fee.aum * .85 * 100) / 100); c.sat += 7; c.lc = G.w.day; return 'Sconto concesso: resta, ma i tuoi ricavi su di lui calano.'; }],
  ['Lascialo andare', (G, c) => { c.sat -= 14; return 'Si sente poco valorizzato: potrebbe lasciarti presto.'; }]] };
M.AEV.newgoal = { w: .8, ok: c => !c.org && c.goals.length < 6, mk: (G, c) => ({ t: G.rng.p(['car', 'travel', 'lux', 'wed']), v: G.rng.i(3) }), tx: (c, x) => `${c.name}: «Mi è venuta un'idea: vorrei mettere da parte dei soldi per ${({ car: 'cambiare l\'auto', travel: 'un lungo viaggio', lux: 'un grande acquisto che sogno da anni', wed: 'un matrimonio' })[x.t]}. Si può fare?»`, o: [
  ['Aggiungi l\'obiettivo e aggiorna il piano', (G, c, x) => { const g = G.advGoal(x.t, Object.assign({}, c, { v0: Math.max(c.v0, G.advVal(c)) }), .35); g.id = c.gid++; c.goals.push(g); if (c.contrib > 0) c.contrib = Math.round(c.contrib * 1.05 / 10) * 10; c.sat += 4; c.lc = G.w.day; return 'Nuovo obiettivo «' + g.n.toLowerCase() + '» inserito: ' + M.f.big(g.amt) + ' entro i tempi indicati.'; }],
  ['Fallo ma tra un paio d\'anni', (G, c, x) => { const g = G.advGoal(x.t, Object.assign({}, c, { v0: Math.max(c.v0, G.advVal(c)) }), .35); g.id = c.gid++; g.due += 504; c.goals.push(g); c.sat += 2; c.lc = G.w.day; return 'Obiettivo inserito con più tempo: il piano è meno stressante.'; }],
  ['Sconsiglia: priorità agli obiettivi già in corso', (G, c) => { c.sat += c.gr > .6 ? -4 : 0; c.lc = G.w.day; return 'Accetta, anche se un po\' deluso.'; }]] };
M.AEV.statement = { w: .6, ok: () => true, tx: c => `${c.name}: «Ho guardato l'estratto conto ma non capisco bene cosa possiedo e perché. Può spiegarmelo?»`, o: [
  ['Spiega ogni strumento in modo semplice', (G, c) => { if (G.rng.u() < .5 + .3 * G.p.adv.rep / 100) { c.sat += 5; c.lc = G.w.day; G.p.adv.hrsMeet += .5; return 'Ha capito e si sente più sicuro: «Finalmente mi è chiaro».'; } c.sat += 1; return 'Ha capito solo in parte: ci vorrà un altro incontro.'; }],
  ['Manda un riepilogo scritto', (G, c) => { c.sat += 2; c.lc = G.w.day; return 'Riepilogo inviato: apprezza, ma avrebbe voluto parlarne a voce.'; }],
  ['Rimanda al prossimo incontro', (G, c) => { c.sat -= 3; return 'Si sente un po\' trascurato.'; }]] };
M.AEV.ageing = { w: .45, ok: c => c.age >= 55 && !c.org, tx: c => `${c.name}: «Alla mia età penso alla salute e alle spese future. Non vorrei pesare sui figli.»`, o: [
  ['Costruisci una riserva per spese sanitarie e imprevisti', (G, c) => { const g = c.goals.find(x => x.kind === 'emerg'); if (g) g.amt = Math.round(g.amt * 1.25 / 100) * 100; c.sat += 4; c.lc = G.w.day; return 'Aumentata la riserva di emergenza del 25%: più tranquillità, un po\' meno investito.'; }],
  ['Rivedi insieme il piano di rendita', (G, c) => { c.sat += 3; c.lc = G.w.day; return 'Aggiornate le stime: il cliente capisce meglio quanto può prelevare ogni mese.'; }],
  ['Rassicura: è tutto sotto controllo', (G, c) => { if (G.rng.u() < _calmP(G, c)) { c.sat += 2; return 'Si fida di te.'; } c.sat -= 3; return 'Voleva numeri, non solo parole.'; }]] };


/* ---------- fondi della casa: i consulenti dello studio propongono i fondi della tua società di gestione ---------- */
const GPH = GP2;
GPH.advHouseSet = function () { const A = this.advT(), a = this.p.am; if (!a || !a.funds.length) return { ok: false, msg: 'Prima fonda una società di gestione (Finanza → Gestione) e crea almeno un fondo.' }; A.house = ((A.house || 0) + 1) % 3; return { ok: true, msg: ['Fondi della casa: i consulenti scelgono solo dal mercato', 'Fondi della casa: ogni tanto propongono i tuoi (moderato)', 'Fondi della casa: li spingono con decisione (rischio conflitto di interesse)'][A.house] }; };
GPH.advHousePick = function (c, ad) { const A = this.p.adv, a = this.p.am, lv = A.house || 0; if (!lv || !a || !a.funds.length) return false; const r = this.rng; if (!r.c(.16 * lv)) return false; const g = r.p(a.funds); if (!(this.w.PX[g] > 0) || !this.tradable(g)) return false; this.advAddPos(c.id, g, .03 + .03 * r.u()); if (lv === 2) { c.sat = Math.max(0, c.sat - .6); if (r.c(.12)) A.rep = Math.max(0, A.rep - .15); } return true; };
GPH.advHouseSync = function () { const A = this.p.adv, a = this.p.am; if (!A || !a) return; for (const g of a.funds) { const d = a.fd[g], px = this.w.PX[g]; if (!d || !(px > 0)) continue; let u = 0; for (const c of A.clients) u += (c.pos && c.pos[g]) || 0; const fl = (u - (d.xu || 0)) * px; d.xu = u; if (fl) { d.aum = Math.max(0, d.aum + fl); d.flows = (d.flows || 0) + fl; } } };
const _hm = GP2.advMonth; GP2.advMonth = function () { _hm.apply(this, arguments); this.advHouseSync(); };

