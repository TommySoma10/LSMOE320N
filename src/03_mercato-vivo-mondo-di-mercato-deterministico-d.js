/* ============ Mercato Vivo — mondo di mercato (deterministico dato il seed) ============ */
const EV_K = 10; // giorni di anticipo con cui gli eventi sono già "scritti" (gli insider li vedono)

M.World = function (seed, level, scenId, ext, sz) {
  M.szF = sz > 0 && sz < 1 ? sz : 1; this.sz = M.szF;
  M.setCT(ext !== undefined && ext >= 16, ext !== undefined && ext >= 17);
  M.resOn = ext !== undefined && ext >= 19;
  M.setUniverse(ext >= 36 ? 7 : ext >= 34 ? 6 : ext >= 22 ? 5 : ext >= 14 ? 4 : ext >= 13 ? 3 : ext >= 12 ? 2 : ext >= 11 ? 1 : 0);
  this.ext = ext === undefined ? 2 : ext; M._nv35 = this.ext >= 35; M._nv37 = this.ext >= 37; M._nv45 = this.ext >= 45; M._nv46 = this.ext >= 46; this.nct = this.ext >= 7 ? M.CT.length : M.NCT0; this.bcap = this.ext >= 12 ? 2300 : this.ext >= 7 ? 1480 : 880; this.seed = seed >>> 0; this.level = level || 1; this.sc = M.getScen(scenId);
  const NG = M.NG, L = M.L;
  this.rng = new M.Rng(this.seed ^ 0x9E3779B9);
  this.PX = new Float64Array(NG); this.TR = new Float64Array(NG); this.TI = new Float64Array(NG).fill(100);
  this.DIV = new Float64Array(NG); this.CPN = new Float64Array(NG); this.JUMP = new Float64Array(NG);
  this.H = new Float32Array(NG * L).fill(NaN);
  this.A = new Array(NG).fill(null);
  this.gids = [];
  this.day = 0; this.dates = [this.sc ? this.sc.start : M.START]; this.vfBias = 1; this.inflT = null; this.pushes = []; this.script = []; this.scPtr = 0; this.crowdMkt = 0;
  this.news = []; this.rumorFeed = []; this.rumQ = []; this.evq = []; this.evPtr = 0;
  this.extra = []; this.funds = []; this.fundMap = {}; this.redeemed = [];
  this.todayEv = [];
  this.initMacro(); this.initFX(); this.initStocks(); this.initCommod(); this.initCrypto(); this.initBonds();
  this.crowd = new Float64Array(M.NS); this.tail = new Float64Array(M.NS); this.cryPush = 0;
  this.initScenario(); M.CUR.forEach((c, i) => { this.cb[i] = Math.max(0, Math.round((this.pol + c.po) * 4) / 4); }); this.cb[M.NC] = this.pol; this.govInit(); this.initFunds(); this.initRivals();
  for (let t = 1 - EV_K; t <= 0; t++) this.genEvents(t);
  this.recHist();
};
const W = M.World.prototype;

/* ---------- macro ---------- */
W.initMacro = function () {
  const r = this.rng; const u = r.u();
  this.reg = u < .55 ? 0 : u < .75 ? 1 : u < .9 ? 3 : 2;
  this.h = M.RG[this.reg].sg * M.RG[this.reg].sg;
  this.pol = Math.round(r.r(1.0, 4.5) * 4) / 4; this.infl = +r.r(1.6, 3.4).toFixed(2); this.cpi = 1;
  this.rL = 2.4 + 0.6 * (this.infl - 2); this.demand = M.RG[this.reg].dem;
  this.sectTr = new Float64Array(11); this.gf = new Float64Array(4); this.cf = 0; this.cycPh = r.u() * 6.283;
  this.vf = 1; this.vf = this.vfTarget();
  this.rs = new Float64Array(11); this.rr = new Float64Array(5);
  this.rm = 0; this.oilRet = 0; this.cashRet = Math.max(0, this.pol - .5) / 100 / 252;
  this.regSince = 0; this.rateLast = 0;
};
W.vfTarget = function () { return M.clamp(1 - .06 * (this.pol - 2.5) + [.02, -.03, -.07, .04][this.reg], .76, 1.18) * this.vfBias; };
W.vix = function () { return Math.sqrt(this.h) * 15.87 * 1.25; };

/* ---------- valute ---------- */
W.initFX = function () {
  const r = this.rng, NC = M.NC; this.fxL = new Float64Array(NC + 1); this.fxF = new Float64Array(NC + 1); this.fxr = new Float64Array(NC + 1); this.fxg = [];
  M.CUR.forEach((c, i) => { this.fxL[i] = c.f0 * (c.peg ? 1 : Math.exp(r.nc() * .06)); });
  M.CUR.forEach((c, i) => { if (c.peg === 'USD') this.fxL[i] = c.f0 * this.fxL[0] / M.CUR[0].f0; });
  this.fxL[NC] = 1; this.fx0 = Float64Array.from(this.fxL); this.fxF.set(this.fxL);
  this.cb = new Float64Array(NC + 1); this.cbi = new Float64Array(NC); this.fxK = new Float64Array(NC + 1); M.CUR.forEach((c, i) => { this.cb[i] = Math.max(0, Math.round((this.pol + c.po) * 4) / 4); }); this.cb[NC] = this.pol;
  M.CUR.forEach((c, i) => { const g = M.RANGE.Y[0] + i; this.fxg.push(g); this.PX[g] = this.fxL[i]; this.TI[g] = 100; this.A[g] = { gid: g, cls: 'y', name: c.n + ' (' + c.k + ')', tk: c.k, cu: i, u: c.u }; this.gids.push(g); });
};
W.cbStep = function (d, rd) {
  const r = this.rng, NC = M.NC, cb = this.cb; cb[NC] = this.pol;
  for (let i = 0; i < NC; i++) {
    const c = M.CUR[i]; this.cbi[i] = this.cbi[i] * .985 + .03 * r.nc(); if (i === 0 && this.gov) continue;
    if (c.peg) { const nb = c.peg === 'USD' ? Math.max(0, cb[0] + c.po - M.CUR[0].po) : Math.max(0, this.pol + c.po); if (nb !== cb[i]) { cb[i] = nb; } continue; }
    if (rd !== 0) this.fxK[i] -= .005 * rd / .25;
    if ((d + i * 11) % 42 !== 0) continue;
    const tgt = Math.max(0, this.pol + c.po + this.cbi[i]); const diff = tgt - cb[i]; let st = 0;
    if (diff > .62) st = .5; else if (diff > .3) st = .25; else if (diff < -.62) st = -.5; else if (diff < -.3) st = -.25;
    if (st) { const nb = Math.max(0, cb[i] + st); st = nb - cb[i]; if (st !== 0) { cb[i] = nb; this.fxK[i] += .006 * st / .25; this.addNews(c.cbn + ': tassi ' + (st > 0 ? 'alzati' : 'tagliati') + ' di ' + M.f.n2(Math.abs(st)) + ' punti, ora al ' + M.f.n2(nb) + '%', 'mid', -1, ['USD', 'GBP', 'JPY', 'CHF'].includes(c.k) ? 3 : 2); } }
  }
};
W.fxStep = function (rm, vs) {
  const r = this.rng, NC = M.NC, L = this.fxL, fr = this.fxr, sc = .6 + .4 * vs;
  for (let i = 0; i < NC; i++) {
    const c = M.CUR[i]; if (c.peg) continue;
    const dv = (this.cb[i] - this.pol - c.po) * -.3 / 100 / 252;
    let ret = c.rb * rm + c.vol / 100 / 15.87 * sc * r.ftc() + c.dr / 100 / 252 + dv + this.fxK[i] - .0008 * Math.log(L[i] / this.fxF[i]);
    this.fxF[i] *= 1 + c.dr / 100 / 252 + dv + this.fxK[i]; this.fxK[i] = 0; ret = M.clamp(ret, -.12, .12); fr[i] = ret;
  }
  for (let i = 0; i < NC; i++) { const c = M.CUR[i]; if (!c.peg) continue; fr[i] = (c.peg === 'USD' ? fr[0] : 0) + .0001 * r.nc(); }
  for (let i = 0; i < NC; i++) { L[i] *= 1 + fr[i]; const g = this.fxg[i]; this.TR[g] = fr[i]; this.PX[g] = L[i]; this.TI[g] *= 1 + fr[i]; this.DIV[g] = 0; }
  fr[NC] = 0;
};
W.lvl = function (g) { const a = this.A[g]; return a.ib * this.PX[g] / 100 / (a.cu >= 0 && a.cu < M.NC ? this.fxL[a.cu] / this.fx0[a.cu] : 1); };
W.locPx = function (g) { const a = this.A[g]; if (g < M.NS) { const cu = this.cur_[g]; return cu === M.EURI ? this.PX[g] : this.PX[g] / this.fxL[cu]; } if (a && a.cls === 'b') { const b = this.bondOf(g); return b.cu === M.EURI ? this.PX[g] : this.PX[g] / this.fxL[b.cu]; } return this.PX[g]; };
W.curOf = function (g) { if (g < M.NS) return this.cur_[g]; const a = this.A[g]; if (a && a.cls === 'b') return this.bondOf(g).cu; return M.EURI; };
/* ---------- azioni ---------- */
W.initStocks = function () {
  const r = this.rng, N = M.NS;
  this.sub = new Uint8Array(N); this.sec = new Uint8Array(N); this.reg_ = new Uint8Array(N); this.exch = new Uint8Array(N); this.cur_ = new Uint8Array(N); this.beta = new Float64Array(N); this.gam = new Float64Array(N);
  this.ivol = new Float64Array(N); this.eps = new Float64Array(N); this.shares = new Float64Array(N); this.pay = new Float64Array(N);
  this.offs = new Uint8Array(N); this.pem = new Float32Array(N); this.xv = new Float32Array(N).fill(1); this.msh = 0; this.gx = new Float32Array(N); this.peT = new Float64Array(N); this.alive = new Uint8Array(N).fill(1); this.gt = new Float64Array(N);
  this.eps0 = new Float64Array(N); this.peB = new Float64Array(N); this.pend = new Float64Array(N); this.pdiv = new Uint8Array(N); this.closedEx = new Uint8Array(M.EXCH.length); this.splitsToday = []; this.splitQ = []; this.spinsToday = []; this.spinQ = []; this.res = new Uint8Array(N); this.spun = {};
  if (this.ext >= 19) for (const e of M.EXCH) for (let k = e.s1 - (e.res || 0); k < e.s1; k++) { this.res[k] = 1; this.alive[k] = 0; }
  const used = new Set(), usedTk = new Set();
  for (const ex of M.EXCH) {
    const cw = []; let a = 0; for (const s of M.SECT) { a += (M._nv46 && M.SECW46 ? M.SECW46[s.k] * ((M.SWADJ46[ex.k] || {})[s.k] || 1) : s.w) * (ex.sw[s.k] || 1); cw.push(a); }
    const g = ex.reg, R = M.REG[g];
    const nEx = ex.s1 - ex.s0, sdc = 1.3 + .12 * Math.log(Math.max(1, nEx / 100)), raw = []; let rs = 0;
    for (let i = 0; i < nEx; i++) { const x = Math.exp(r.nc() * sdc); raw.push(x); rs += x; }
    const csc = ex.capT / rs;
    for (let i = ex.s0; i < ex.s1; i++) {
      let u = r.u() * a, s = 0; while (s < 10 && u > cw[s]) s++;
      this.sec[i] = s; this.reg_[i] = g; this.exch[i] = ex.i; this.cur_[i] = ex.cu;
      const S = M.SECT[s];
      const cap = Math.max(40, raw[i - ex.s0] * csc);
      const price = M.clamp(Math.exp(Math.log(38) + r.nc() * .85), 1.2, 900);
      this.shares[i] = cap / price;
      const size = M.clamp((Math.log(6000) - Math.log(cap)) / 1.4, -1, 1.6);
      this.ivol[i] = M.clamp((.0095 + .0035 * size + .0015 * r.u()) * (.85 + .3 * S.sv) * (g === 4 ? 1.25 : 1), .005, .03);
      this.beta[i] = M.clamp(S.beta * R.rb * Math.exp(r.nc() * .15), .25, 2.2);
      this.gam[i] = M.clamp(1 + r.nc() * .15, .6, 1.4);
      this.gt[i] = r.nc() * .03;
      this.pem[i] = ex.pem; this.gx[i] = ex.gx; this.xv[i] = ex.vf; this.peT[i] = M.clamp(S.pe * ex.pem * Math.exp(r.nc() * .28 + this.gt[i] * 3), 3, 80);
      this.eps[i] = price / (this.peT[i] * this.vf * Math.exp(r.nc() * .12));
      this.eps0[i] = this.eps[i]; this.peB[i] = this.peT[i];
      this.pay[i] = Math.min(.95, S.pay * ex.pym * M.clamp(1 + r.nc() * .25, .2, 1.6) * (this.ext >= 7 ? .8 : 1) * (this.ext >= 8 ? 1 + .45 * M.clamp(-size, 0, 1) : 1));
      this.offs[i] = r.i(63);
      this._fbc = this._fbc || {}; const fb = s === 1 && (this._fbc[ex.k] || 0) < (this.ext >= 46 ? 1 : this.ext >= 45 ? 3 : 5); if (fb) this._fbc[ex.k] = (this._fbc[ex.k] || 0) + 1;
      const nm = M.genCompany(r, ex, s, used, usedTk, fb); this.sub[i] = nm.wi || 0;
      this.PX[i] = price; this.TI[i] = 100;
      this.A[i] = { gid: i, cls: 's', name: nm.name, tk: nm.tk, ex: ex.i };
      this.gids.push(i);
    }
  }
  this.epn = this.eps; if (this.ext >= 51) this.profInit(); /* ext 51: utile normale (àncora del prezzo) distinto da quello dichiarato, che può essere negativo */
};
W.capM = function (i) { return this.PX[i] * this.shares[i]; };
W.exDiv = function (i, d) { return d > 0 && (d + this.offs[i] + 31) % 63 === 0; };
W.nextEarn = function (i) { const m = (this.day + this.offs[i]) % 63; return (63 - m) % 63 || 63; };
W.dpsOf = function (i) { return Math.max(0, this.eps[i]) * this.pay[i] / 4; };
W.yieldOf = function (i) { return Math.max(0, this.eps[i]) * this.pay[i] / this.PX[i]; };

/* ---------- materie prime ---------- */
W.initCommod = function () {
  const r = this.rng; this.cmFair = new Float64Array(M.CM.length);
  M.CM.forEach((c, k) => {
    const g = M.RANGE.C[0] + k; const p = c.p * Math.exp(r.nc() * .18);
    this.PX[g] = p; this.cmFair[k] = p; this.A[g] = { gid: g, cls: 'c', name: c.n, tk: c.tk, unit: c.u }; this.gids.push(g);
  });
  this.cmPh = r.u() * 6.283;
};

/* ---------- crypto ---------- */
W.initCrypto = function () {
  const r = this.rng; const names = r.shuffle(M.CRYPTO_NAMES.slice()).slice(0, 20);
  this.xTier = []; this.xCap = []; this.xCap0 = []; this.xP0 = [];
  names.forEach((nm, k) => {
    const g = M.RANGE.X[0] + k; const tier = k < 3 ? 1 : k < 11 ? 2 : 3; this.xTier.push(tier);
    const p = tier === 1 ? Math.exp(r.r(Math.log(2500), Math.log(60000))) : tier === 2 ? Math.exp(r.r(Math.log(8), Math.log(900))) : Math.exp(r.r(Math.log(.03), Math.log(12)));
    const cap = tier === 1 ? r.r(40000, 450000) : tier === 2 ? r.r(3000, 30000) : r.r(80, 2500);
    this.xCap.push(cap); this.xCap0.push(cap); this.xP0.push(p);
    this.PX[g] = p; this.A[g] = { gid: g, cls: 'x', name: nm, tk: nm.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4) + (k % 7 === 0 ? '' : ''), tier }; this.gids.push(g);
  });
  const tk = new Set();
  for (let k = 0; k < 20; k++) { const g = M.RANGE.X[0] + k; let t = this.A[g].tk; while (tk.has(t)) t += 'X'; tk.add(t); this.A[g].tk = t; }
};
W.xCapNow = function (k) { return this.xCap0[k] * this.PX[M.RANGE.X[0] + k] / this.xP0[k]; };

/* ---------- obbligazioni ---------- */
W.initBonds = function () {
  const r = this.rng; this.rsC = []; this.rsN = []; this.spr = []; this.bonds = [];
  M.CT.slice(0, this.nct).forEach((c, ci) => { this.rsN.push(0); this.rsC.push(this.pol + c.off); this.spr.push(c.base * Math.exp(r.nc() * .12)); });
  this.sprS = this.spr.slice(); this.srat = this.spr.map(x => this.srTarget(x)); this.auc = [];
  let k = 0;
  M.CT.slice(0, this.nct).forEach((c, ci) => { const mn = M.ctMenu(ci), nL = c.tn.length * 2, ord = mn.slice().sort(() => r.u() - .5); for (let j = 0; j < nL; j++) {
    const tn = ord[j % ord.length]; const g = M.bg(k); k++;
    const T = tn * r.r(.12, 1.0); const y = this.yld(ci, T);
    const cp = Math.max(0.25, Math.round(y * 4) / 4) / 100;
    const cr = M.CT[ci].cur, cu = cr === 'EUR' ? M.EURI : M.CUR_BY[cr]; const b = { gid: g, ct: ci, tn, T, c: cp, corp: -1, cu, born: -Math.round((tn - T) * 252) };
    this.bonds.push(b); this.PX[g] = M.bondPrice(cp, y, T) * this.fxL[cu]; this.CPN[g] = cp * 100 / 252 * this.fxL[cu];
    this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g);
  }
  for (let j = 0; j < (c.tn.length >= 4 ? 4 : 2); j++) { const tn = M.billTn[j % 3], T = tn * r.r(.2, 1), g = M.bg(k); k++; const y = this.yld(ci, T), cr = c.cur, cu = cr === 'EUR' ? M.EURI : M.CUR_BY[cr];
    const b = { gid: g, ct: ci, tn, T, c: 0, corp: -1, cu, bill: 1, born: -Math.round((tn - T) * 252) }; this.bonds.push(b); this.PX[g] = M.bondPrice(0, y, T) * this.fxL[cu]; this.CPN[g] = 0; this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g); } });
  // obbligazioni societarie: 24 emittenti solidi tra le maggiori capitalizzazioni e 12 più fragili
  const order = []; for (let i = 0; i < M.NS; i++) order.push(i); const cp = this.capArr(); order.sort((a, b) => cp[b] - cp[a]);
  const picks = []; const seen = new Set();
  for (let j = 0, n = 0; n < 24 && j < order.length; j++) { const i = order[j]; if (seen.has(M.exOf(i).ct + this.sec[i])) continue; seen.add(M.exOf(i).ct + this.sec[i]); picks.push([i, 0]); n++; }
  for (let n = 0; n < 12;) { const i = order[300 + r.i(1500)]; if (picks.find(p => p[0] === i)) continue; picks.push([i, 1]); n++; }
  picks.forEach(([i, hy], q) => {
    const g = M.bg(k); k++; const ex = M.exOf(i); const tn = r.p([5, 5, 10]); const T = tn * r.r(.4, 1.0);
    const rat = hy ? (r.u() < .6 ? 'BB' : 'B') : ['AA', 'A', 'A', 'BBB', 'BBB'][q % 5]; const cs0 = { AA: .45, A: .8, BBB: 1.5, BB: 3.4, B: 5.6 }[rat] * r.r(.85, 1.15);
    const b = { gid: g, ct: ex.bct, tn, T, c: 0, corp: i, hy, rat, rat0: rat, rd: 0, cs0, pk: this.PX[i], def: 0, cu: ex.cu };
    const y = this.byield(b, T); b.c = Math.max(0.25, Math.round(y * 4) / 4) / 100;
    this.bonds.push(b); this.PX[g] = M.bondPrice(b.c, y, T) * this.fxL[b.cu]; this.CPN[g] = b.c * 100 / 252 * this.fxL[b.cu];
    this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g);
  });
  // altre 80 societarie (emittenti con più scadenze): generatore a parte, così i mercati già esistenti non cambiano
  { const sv = this.rng, r2 = new M.Rng(this.seed ^ 0x51ED270B); this.rng = r2; const ord2 = order.slice(0, 500);
    for (let n = 0; n < 80; n++) {
      const hy = n >= 56 ? 1 : 0; const i = hy ? order[300 + r2.i(1500)] : ord2[r2.i(260)]; const g = M.bg(k); k++; const ex = M.exOf(i); const tn = r2.p([2, 5, 5, 10, 10]); const T = tn * r2.r(.4, 1.0);
      const rat = hy ? (r2.u() < .6 ? 'BB' : 'B') : r2.p(['AA', 'A', 'A', 'A', 'BBB', 'BBB', 'BBB']); const cs0 = { AA: .45, A: .8, BBB: 1.5, BB: 3.4, B: 5.6 }[rat] * r2.r(.85, 1.15);
      const b = { gid: g, ct: ex.bct, tn, T, c: 0, corp: i, hy, rat, rat0: rat, rd: 0, cs0, pk: this.PX[i], def: 0, cu: ex.cu };
      const y = this.byield(b, T); b.c = Math.max(0.25, Math.round(y * 4) / 4) / 100;
      this.bonds.push(b); this.PX[g] = M.bondPrice(b.c, y, T) * this.fxL[b.cu]; this.CPN[g] = b.c * 100 / 252 * this.fxL[b.cu];
      this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g);
    }
    this.rng = sv; }
  // terzo blocco: altre 120 societarie (nuovo generatore)
  if (this.ext >= 2) { const sv = this.rng, r3 = new M.Rng(this.seed ^ 0x3B6D8A27); this.rng = r3; const ord3 = order.slice(0, 700);
    for (let n = 0; n < 120; n++) {
      const hy = n >= 84 ? 1 : 0; const i = hy ? order[250 + r3.i(1800)] : ord3[r3.i(420)]; const g = M.bg(k); k++; const ex = M.exOf(i); const tn = r3.p(hy ? [3, 5, 5, 7] : [2, 3, 5, 7, 10, 10, 30]); const T = tn * r3.r(.35, 1.0);
      const rat = hy ? (r3.u() < .55 ? 'BB' : 'B') : r3.p(['AA', 'A', 'A', 'BBB', 'BBB', 'BBB', 'BBB']); const cs0 = { AA: .45, A: .8, BBB: 1.5, BB: 3.4, B: 5.6 }[rat] * r3.r(.85, 1.15);
      const b = { gid: g, ct: ex.bct, tn, T, c: 0, corp: i, hy, rat, rat0: rat, rd: 0, cs0, pk: this.PX[i], def: 0, cu: ex.cu };
      const y = this.byield(b, T); b.c = Math.max(0.25, Math.round(y * 4) / 4) / 100;
      this.bonds.push(b); this.PX[g] = M.bondPrice(b.c, y, T) * this.fxL[b.cu]; this.CPN[g] = b.c * 100 / 252 * this.fxL[b.cu];
      this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g);
    }
    this.rng = sv; }
};
M.SRAT = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-', 'BB+', 'BB', 'BB-', 'B+', 'B', 'B-', 'CCC'];
M.SRTH = [.1, .2, .32, .5, .65, .85, 1.05, 1.2, 1.5, 1.9, 2.4, 3.0, 3.7, 4.4, 5.2, 6.2];
M.CRAT = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC'];
W.srTarget = function (sp) { for (let i = 0; i < 16; i++) if (sp < M.SRTH[i]) return i; return 16; };
W.bondMacro = function (d) {
  const r = this.rng;
  for (let ci = 0; ci < this.nct; ci++) {
    this.sprS[ci] += .08 * (this.spr[ci] - this.sprS[ci]);
    const c = M.CT[ci], major = ci < 6 || ci === 8;
    if ((d + ci * 7) % 21 === 0) {
      const cur = this.srat[ci], sx = this.sprS[ci] / 1.35, t = this.srTarget(sx); let ch = 0;
      if (t > cur && sx > M.SRTH[cur] * 1.12) ch = 1; else if (t < cur && cur > 0 && sx < M.SRTH[cur - 1] * .88) ch = -1;
      if (ch) { this.srat[ci] += ch; this.spr[ci] += ch > 0 ? .05 : -.03; this.addNews('Agenzie di rating: ' + (ch > 0 ? 'declassato' : 'promosso') + ' il debito di ' + c.n + ' a ' + M.SRAT[this.srat[ci]] + (ch > 0 ? ' (outlook negativo)' : ' (outlook positivo)'), ch > 0 ? 'dn' : 'up', -1, major ? 3 : 2); }
    }
    const per = [8, 7, 8, 10, 5, 8, 28, 14, 8, 14, 28, 14][ci] || 14;
    if ((d + ci * 5) % per === 3) {
      const mn = M.ctMenu(ci), T = (() => { const wt = mn.map(t => t <= 7 ? 2 : t === 10 ? 3 : 1); let u = r.u() * wt.reduce((a, b) => a + b, 0); for (let q = 0; q < mn.length; q++) { u -= wt[q]; if (u <= 0) return mn[q]; } return mn[0]; })(), y = this.yld(ci, T), stress = [0, .2, 1, .3][this.reg];
      const btc = M.clamp(2.3 - .35 * (this.spr[ci] > 0 ? Math.log(1 + this.spr[ci] * 2) : 0) - .5 * stress + .35 * r.nc(), 1.05, 4.2);
      this.spr[ci] = Math.max(0, this.spr[ci] + (btc < 1.7 ? .04 * (1.7 - btc) : -.012 * (btc - 1.7)));
      this.auc.unshift({ day: d, ci, T, y, btc }); if (this.auc.length > 40) this.auc.length = 40;
      const lines = this.bonds.filter(b => b.corp < 0 && !b.bill && b.ct === ci), recent = lines.find(b => b.tn === T && d - b.born < 100 && b.T > T * .8), maxL = c.tn.includes(30) ? 40 : 18;
      let nb = null, kind = 'Asta';
      if (!recent && lines.length < maxL && this.bonds.length < this.bcap) nb = this.govIssue(ci, T, y); else if (recent) kind = 'Riapertura'; else if (lines.length >= maxL) { const old = lines.reduce((a, b) => b.T < a.T ? b : a); if (old.T < 1.3) old.T = .004; }
      if (nb || kind === 'Asta' || btc < 1.5 || btc > 2.8 || r.u() < .4) this.addNews(((q) => q[r.i(q.length)])(nb ? ['Nuova emissione ', 'Debutta il nuovo ', 'Collocato il nuovo '] : [kind + ' ', kind + ' ', 'Collocamento: ']) + c.bn + ' ' + T + ' anni' + (nb ? ' (scad. ' + (M.dateParts(this.dates[d]).y + T) + ', cedola ' + M.f.n2(nb.c * 100) + '%)' : '') + ((q) => q[r.i(q.length)])([': rendimento ' + M.f.n2(y) + '%, domanda ' + M.f.n2(btc).replace('.', ',') + ' volte l\'offerta', ' al ' + M.f.n2(y) + '%, richieste pari a ' + M.f.n2(btc).replace('.', ',') + ' volte il collocato', ': tasso di aggiudicazione ' + M.f.n2(y) + '%, copertura ' + M.f.n2(btc).replace('.', ',') + 'x', ', il Tesoro paga il ' + M.f.n2(y) + '% con offerte per ' + M.f.n2(btc).replace('.', ',') + ' volte l\'importo']) + (btc < 1.5 ? ' (asta debole)' : btc > 2.8 ? ' (asta molto richiesta)' : ''), btc < 1.5 ? 'dn' : btc > 2.8 ? 'up' : 'mid', -1, btc < 1.5 || btc > 2.8 ? (ci < 6 || ci === 8 ? 3 : 2) : 1);
    }
  }
  for (let ci = 0; ci < this.nct; ci++) {
    const c = M.CT[ci], per = c.tn.length >= 4 ? 5 : 10; if ((d + ci * 3) % per !== 1) continue;
    const bl = this.bonds.filter(b => b.bill && b.ct === ci), cap = c.tn.length >= 4 ? 7 : 4; if (bl.length >= cap || this.bonds.length >= this.bcap) continue;
    const T = M.billTn[r.i(3)], y = this.yld(ci, T), g0 = this.govIssue(ci, T, y, 1); const lab = M.BILLN[c.bn] || c.bn + ' Bill';
    if (r.u() < .1) this.addNews('Asta ' + lab + ' a ' + Math.round(T * 12) + ' mesi: rendimento ' + M.f.n2(y) + '%, domanda ' + M.f.n2(2.6 + .5 * r.nc()).replace('.', ',') + ' volte l\'offerta', 'mid', -1, 1);
  }
  if (d % 21 === 0) for (const b of this.bonds) { if (b.corp < 0 || b.def) continue; const dd = Math.max(0, 1 - this.PX[b.corp] / b.pk); let rd = b.rd;
    if (rd < 1 && dd > .25) rd = 1; if (rd < 2 && dd > .5) rd = 2; if (rd >= 2 && dd < .35) rd = 1; if (rd >= 1 && dd < .12) rd = 0;
    if (rd !== b.rd) { const old = b.rd; b.rd = rd; const i0 = M.CRAT.indexOf(b.rat0), lab = M.CRAT[Math.min(6, i0 + rd)]; this.A[b.gid].rat = lab; b.rat = lab; this.addNews(((nm, up) => [(up ? 'Promosso' : 'Declassato') + ' il rating di ' + nm + ' a ' + lab, nm + ': l\'agenzia ' + (up ? 'alza' : 'taglia') + ' il giudizio sul debito a ' + lab, 'Rating ' + lab + ' per ' + nm + ', ' + (up ? 'merito dei conti più solidi' : 'pesa l\'indebitamento')][this.rng.i(3)])(this.A[b.corp].name, rd < old) , rd > old ? 'dn' : 'up', b.corp); } }
};
W.corpSpread = function (b) { if (b.def) return 0; const stress = [0, .35, 1.3, .45][this.reg]; const dd = Math.max(0, 1 - this.PX[b.corp] / b.pk); return b.cs0 * (1 + stress) * (1 + 3.2 * dd); };
W.byield = function (b, T) { return this.yld(b.ct, T) + (b.corp >= 0 ? this.corpSpread(b) : 0); };
M.bondPrice = function (c, yPct, T) { let y = yPct / 100; if (y < 1e-4) y = 1e-4; const v = Math.pow(1 + y, -T); return 100 * (c * (1 - v) / y + v); };
W.yld = function (ci, T) {
  const c = M.CT[ci]; const rs = this.rsC[ci], rLc = this.rL + .5 * c.off;
  return Math.max(.05, rs + (rLc - rs) * (1 - Math.exp(-T / 4)) + this.spr[ci] * (.6 + .4 * Math.min(T, 10) / 10));
};
W.bondName = function (b) {
  const c = M.CT[b.ct]; const yr = M.dateParts(this.dates[this.day]).y + Math.round(b.T);
  b.my = yr; const A = this.A[b.gid]; const cps = (b.c * 100).toFixed(2).replace('.', ',') + '% ' + yr;
  if (b.corp >= 0) { const S = this.A[b.corp]; A.name = S.name.replace(/ (S\.p\.A\.|AG|SE|S\.A\.|plc|Inc\.|Corp\.|Co\.|K\.K\.|Ltd\.?|N\.V\.|AB|A\/S|Oyj|ASA)( .*)?$/, '') + ' ' + cps + (b.def ? ' (default)' : ''); { const base = (S.tk.length > 5 ? S.tk.slice(0, 4) : S.tk) + b.tn + 'C'; let tk = base, q = 0; while (this.bonds.some(x => x !== b && this.A[x.gid] && this.A[x.gid].tk === tk) && q < 60) { tk = base + (q < 26 ? String.fromCharCode(65 + q) : q - 26); q++; } A.tk = tk; } A.ct = M.exOf(b.corp).ct; A.corp = 1; A.rat = b.rat; A.tn = b.tn; A.issuer = b.corp; return; }
  if (b.bill) { const dt = M.dateParts(this.dates[this.day]); const mm = ((dt.m - 1 + Math.round(b.T * 12)) % 12) + 1, yy = dt.y + Math.floor((dt.m - 1 + Math.round(b.T * 12)) / 12); const lab = (M.BILLN[c.bn] || c.bn + ' Bill'); A.name = lab + ' ' + String(mm).padStart(2, '0') + '/' + yy; b.my = yy; let tk = c.tkc + 'B' + String(mm).padStart(2, '0') + String(yy % 100).padStart(2, '0'), q = 0; const base = tk; while (this.bonds.some(x => x !== b && this.A[x.gid] && this.A[x.gid].tk === tk) && q < 26) { tk = base + String.fromCharCode(65 + q); q++; } A.tk = tk; A.ct = c.n; A.tn = b.tn; return; }
  A.name = c.bn + ' ' + cps; { const base = c.tkc + String(yr % 100).padStart(2, '0'); let tk = base, q = 0; const used = g2 => this.A[g2] && this.A[g2].tk === tk && g2 !== b.gid; while (this.bonds.some(x => x !== b && used(x.gid)) && q < 26) { tk = base + String.fromCharCode(65 + q); q++; } A.tk = tk; } A.ct = c.n; A.tn = b.tn;
};
W.bondOf = function (g) { return this.bonds[M.bi(g)]; };
W.bondYield = function (g) { const b = this.bondOf(g); if (b.def) return 99; return this.byield(b, Math.max(b.T, .01)); };

/* ---------- fondi ed ETF di sistema ---------- */
W.score = function (by, i) {
  switch (by) {
    case 'div': { const y = this.eps[i] * this.pay[i] / this.PX[i]; return this.ext >= 5 ? Math.min(.045, y) + 1e-10 * this.capM(i) : y; }
    case 'val': return this.eps[i] / this.PX[i];
    case 'gro': return this.gt[i] + M.SECT[this.sec[i]].g;
    case 'mom': return this.ret(i, 126) + 1e-9 * this.capM(i);
    case 'vol': return -(this.beta[i] * .8 + this.ivol[i] * 30);
    case 'small': return -this.capM(i);
    default: return this.capM(i);
  }
};
W.capArr = function () { return this.cache('cap', () => { const a = new Float64Array(M.NS); for (let i = 0; i < M.NS; i++) a[i] = this.PX[i] * this.shares[i]; return a; }); };
W.capOrder = function () { return this.cache('capord', () => { const cp = this.capArr(), a = []; for (let i = 0; i < M.NS; i++) if (this.alive[i]) a.push(i); a.sort((x, y) => cp[y] - cp[x]); return a; }); };
W.buildWeights = function (rule) {
  if (rule.mix) {
    const m = new Map(); let cash = 0;
    for (const part of rule.mix) { const b = this.buildWeights(part.rule); b.mem.forEach((g, j) => m.set(g, (m.get(g) || 0) + part.w * b.w[j])); cash += part.w * (b.cashW || 0); }
    const mem = [...m.keys()]; return { mem, w: mem.map(g => m.get(g)), cashW: cash };
  }
  if (rule.cash) return { mem: [], w: [], cashW: 1 };
  if (rule.gids) { const mem = [], ws = []; rule.gids.forEach((g, k) => { if (this.A[g] && !(this.fundMap[g] && (this.fundMap[g].closed || this.fundMap[g].owner === 'player'))) { mem.push(g); ws.push(rule.gw ? rule.gw[k] : 1); } }); const t = ws.reduce((q, x) => q + x, 0); return mem.length && t > 0 ? { mem, w: ws.map(x => x / t), cashW: 0 } : { mem: [], w: [], cashW: 1 }; }
  if (rule.cls === 'b') {
    let mem = this.bonds.filter(b => (rule.corp ? (b.corp >= 0 && !!b.hy === !!rule.hy) : b.corp < 0) && (!rule.ct || rule.ct.includes(b.ct)) && (!rule.tn || rule.tn.includes(M.tnB(b.T))) && (!rule.rat || rule.rat.includes(b.rat0)) && (!rule.sc || !rule.corp || rule.sc.includes(this.sec[b.corp]))).map(b => b.gid);
    if (rule.nb && mem.length > rule.nb) { const k = rule.nb, sel = []; for (let j = 0; j < k; j++) sel.push(mem[Math.floor((j + .5) * mem.length / k)]); mem = sel; } /* quantità scelta dal giocatore: titoli distribuiti in modo uniforme tra paesi e scadenze */
    if (!mem.length && rule.userBlk) return { mem: [], w: [], cashW: 1 };
    return { mem, w: mem.map(() => 1 / mem.length), cashW: 0 };
  }
  if (rule.cls === 'c') {
    const ids = rule.ids || M.CM.map((_, k) => k); const mem = ids.map(k => M.RANGE.C[0] + k);
    return { mem, w: mem.map(() => 1 / mem.length), cashW: 0 };
  }
  if (rule.cls === 'x') {
    const XE = rule.xe && rule.xe.length ? new Set(rule.xe) : null, idx = []; for (let k = 0; k < 20; k++) if (!XE || !XE.has(k)) idx.push(k); if (!idx.length && rule.userBlk) return { mem: [], w: [], cashW: 1 }; idx.sort((a, b) => this.xCapNow(b) - this.xCapNow(a));
    const sel = idx.slice(0, rule.n || 5); const ws = sel.map(k => Math.pow(this.xCapNow(k), .7)); const s = ws.reduce((a, b) => a + b, 0);
    return { mem: sel.map(k => M.RANGE.X[0] + k), w: ws.map(x => x / s), cashW: 0 };
  }
  const by0 = rule.by || 'cap';
  if (by0 === 'cap' && rule.u !== 'ex') { // ordine per capitalizzazione già calcolato per oggi
    const XS = rule.xg && rule.xg.length ? new Set(rule.xg) : null, FP = rule.u === 'flt' ? this.fltPred(rule) : null, ord = this.capOrder(), fr0 = rule.from || 0, need = fr0 + (rule.n || 50), sel0 = []; const cp0 = this.capArr();
    for (let k = 0; k < ord.length && sel0.length < need; k++) { const i = ord[k]; if (XS && XS.has(i)) continue; if (rule.u === 'sec' && this.sec[i] !== rule.v) continue; if (rule.u === 'reg' && this.reg_[i] !== rule.v) continue; if (FP && !FP(i)) continue; sel0.push(i); }
    const sel1 = sel0.slice(fr0); let ws1;
    if (rule.wt === 'eq') ws1 = sel1.map(() => 1); else if (rule.wt === 'px') ws1 = sel1.map(i => this.PX[i]); else if (rule.wt === 'sqrt') ws1 = sel1.map(i => Math.sqrt(cp0[i])); else ws1 = sel1.map(i => cp0[i]);
    if (rule.tilt) ws1 = ws1.map(x => x * Math.exp(rule.tilt * this.rng.nc()));
    const s1 = ws1.reduce((a, b) => a + b, 0) || 1; return { mem: sel1, w: ws1.map(x => x / s1), cashW: 0 };
  }
  const cand = [], XS2 = rule.xg && rule.xg.length ? new Set(rule.xg) : null, FP2 = rule.u === 'flt' ? this.fltPred(rule) : null;
  if (rule.u === 'ex') { for (const e of rule.ex) { const E = M.EXCH[e]; for (let i = E.s0; i < E.s1; i++) if (this.alive[i]) cand.push(i); } }
  else for (let i = 0; i < M.NS; i++) {
    if (!this.alive[i] || (XS2 && XS2.has(i))) continue;
    if (rule.u === 'sec' && this.sec[i] !== rule.v) continue;
    if (rule.u === 'reg' && this.reg_[i] !== rule.v) continue;
    if (FP2 && !FP2(i)) continue;
    cand.push(i);
  }
  if (XS2 && rule.u === 'ex') for (let k = cand.length - 1; k >= 0; k--) if (XS2.has(cand[k])) cand.splice(k, 1);
  const by = rule.by || 'cap'; const sc = new Float64Array(M.NS);
  if (by === 'cap') { const cp = this.capArr(); for (const i of cand) sc[i] = cp[i]; } else for (const i of cand) sc[i] = this.score(by, i);
  cand.sort((a, b) => sc[b] - sc[a]);
  const fr = rule.from || 0; const sel = cand.slice(fr, fr + Math.min(rule.n || 50, Math.max(0, cand.length - fr)));
  const cp = this.capArr();
  let ws;
  if (rule.wt === 'eq') ws = sel.map(() => 1); else if (rule.wt === 'px') ws = sel.map(i => this.PX[i]); else if (rule.wt === 'sqrt') ws = sel.map(i => Math.sqrt(cp[i])); else ws = sel.map(i => cp[i]);
  if (rule.tilt) ws = ws.map(x => x * Math.exp(rule.tilt * this.rng.nc()));
  const s = ws.reduce((a, b) => a + b, 0) || 1;
  return { mem: sel, w: ws.map(x => x / s), cashW: 0 };
};
/* filtro combinato: macro-area, paese, borsa, settore, sottosettore (ogni campo vuoto = nessun vincolo) */
W.fltPred = function (r) {
  const rg = r.rg && r.rg.length ? new Set(r.rg) : null, sc = r.sc && r.sc.length ? new Set(r.sc) : null, sb = r.sb && r.sb.length ? new Set(r.sb) : null, ex = r.ex && r.ex.length ? new Set(r.ex) : null, ct = r.ct && r.ct.length ? new Set(r.ct) : null;
  return i => { if (rg && !rg.has(this.reg_[i])) return false; if (sc && !sc.has(this.sec[i])) return false; if (sb && !sb.has(this.sub[i])) return false; if (ex && !ex.has(this.exch[i])) return false; if (ct && !ct.has((M.EXCH[this.exch[i]] || {}).ct)) return false; return true; };
};
W.fltCount = function (r) { const P = this.fltPred(r); let n = 0; for (let i = 0; i < M.NS; i++) if (this.alive[i] && M.cls(i) === 's' && P(i)) n++; return n; };
M.LEVDEF = [['MND', 'Mondo Azionario', { u: 'all', n: 1000, by: 'cap' }, [2, 3, -1]], ['USA', 'Nord America', { u: 'reg', v: 2, n: 500, by: 'cap' }, [2, 3, -1]], ['TEC', 'Tecnologia', { u: 'sec', v: 0, n: 40, by: 'cap' }, [2, 3, -1]], ['EUR', 'Europa', { u: 'reg', v: 1, n: 400, by: 'cap' }, [2, -1]], ['EME', 'Mercati Emergenti', { u: 'reg', v: 4, n: 200, by: 'cap' }, [2]], ['ITA', 'Italia 40', { u: 'reg', v: 0, n: 40, by: 'cap' }, [2, -1]], ['TRS', 'Treasury Stati Uniti', { cls: 'b', ct: [4] }, [3, -1]], ['ORO', 'Oro', { cls: 'c', ids: [2] }, [2, -1]], ['PET', 'Petrolio e gas', { cls: 'c', ids: [0, 1] }, [2, -1]]];
M.fundNav0 = (seed, gid) => { const u = M.hu(seed + 4040, gid, 1); const v = Math.exp(Math.log(6) + u * (Math.log(480) - Math.log(6))); return +(v < 20 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.round(v)); };
W.mkFund = function (gid, o) {
  const b = o.memo ? this.bwMemo(o.rule) : this.buildWeights(o.rule);
  const f = { gid, kind: o.kind, name: o.name, tk: o.tk, ter: o.ter, alpha: o.alpha || 0, noise: o.noise || 0, rule: o.rule, mem: b.mem.slice(), w: Float64Array.from(b.w), cashW: b.cashW || 0, born: this.day, stars: 3, owner: o.owner || 'sys', desc: o.desc || '', rbOff: o.rbOff || 0, style: o.style || '' };
  const nav0 = this.ext >= 40 && f.owner === 'sys' ? M.fundNav0(this.seed, gid) : 100; /* dai mondi ext 40 ogni fondo/ETF di sistema parte da una quota diversa */
  this.PX[gid] = nav0; this.TI[gid] = nav0;
  this.A[gid] = { gid, cls: M.cls(gid), name: o.name, tk: o.tk, fund: true };
  this.funds.push(f); this.fundMap[gid] = f; if (!this.gids.includes(gid)) this.gids.push(gid);
  return f;
};
W.rebalance = function (f) { const b = f.m10 ? this.bwMemo(f.rule) : this.buildWeights(f.rule); f.mem = b.mem; f.w = Float64Array.from(b.w); f.cashW = b.cashW || 0; };
W.initFunds = function () {
  const r = this.rng; let e = M.RANGE.E[0];
  const bondEU = { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 10] };
  const world = { u: 'all', n: 1000, by: 'cap' };
  const defs = [
    ['Mondo Azionario 1000', 'MV1000', .12, world, 'Le 1000 maggiori società del mondo, pesate per capitalizzazione'],
    ['Top 50 Mondiale', 'TOP50', .10, { u: 'all', n: 50, by: 'cap' }, 'Le 50 società più grandi'],
    ['Top 200 Mondiale', 'TOP200', .12, { u: 'all', n: 200, by: 'cap' }, 'Le 200 società più grandi'],
    ['Nord America 500', 'NAM500', .10, { u: 'reg', v: 2, n: 500, by: 'cap' }, 'Azionario Stati Uniti e Canada'],
    ['Europa 400', 'EUR400', .15, { u: 'reg', v: 1, n: 400, by: 'cap' }, 'Azionario europeo'],
    ['Italia 40', 'ITA40', .25, { u: 'reg', v: 0, n: 40, by: 'cap' }, 'Le 40 maggiori società italiane'],
    ['Asia-Pacifico 400', 'APAC400', .30, { u: 'reg', v: 3, n: 400, by: 'cap' }, 'Azionario Giappone, Cina, Corea, Australia e altri'],
    ['Mercati Emergenti 200', 'EM200', .45, { u: 'reg', v: 4, n: 200, by: 'cap' }, 'Azionario emergente: India, Brasile, Messico, Sudafrica, Turchia…']
  ];
  const SK = ['TECH', 'FINA', 'SALU', 'ENER', 'CICL', 'DIFE', 'INDU', 'MATE', 'UTIL', 'IMMO', 'TLC'];
  M.SECT.forEach((s, k) => defs.push([s.n + ' Globale', 'SX' + SK[k], .30, { u: 'sec', v: k, n: 40, by: 'cap' }, 'Settore ' + s.n.toLowerCase()]));
  defs.push(
    ['Dividendi Alti 100', 'DIV100', .30, { u: 'all', n: 100, by: 'div', wt: 'sqrt' }, 'I titoli con maggior rendimento da dividendo'],
    ['Valore Globale 150', 'VAL150', .30, { u: 'all', n: 150, by: 'val', wt: 'sqrt' }, 'Titoli con P/E basso'],
    ['Crescita Globale 150', 'GRO150', .35, { u: 'all', n: 150, by: 'gro', wt: 'sqrt' }, 'Titoli con crescita degli utili elevata'],
    ['Momentum 100', 'MOM100', .35, { u: 'all', n: 100, by: 'mom', wt: 'eq' }, 'I vincitori degli ultimi 6 mesi'],
    ['Bassa Volatilità 100', 'LOWV100', .30, { u: 'all', n: 100, by: 'vol', wt: 'eq' }, 'Titoli meno volatili'],
    ['Small Cap 300', 'SMALL300', .40, { u: 'all', n: 300, by: 'small', wt: 'eq' }, 'Le società più piccole'],
    ['Governativi Euro 5-10A', 'BONDEU', .15, bondEU, 'Titoli di Stato di Italia, Germania, Francia, Spagna'],
    ['Treasury Stati Uniti', 'TRSUSA', .12, { cls: 'b', ct: [4] }, 'Titoli di Stato statunitensi'],
    ['Governativi Breve 2A', 'BOND2Y', .10, { cls: 'b', ct: [0, 1, 2, 3, 4, 5], tn: [2] }, 'Scadenze brevi, rischio tassi ridotto'],
    ['Governativi Lungo 30A', 'BOND30', .15, { cls: 'b', ct: [0, 1, 2, 3, 4, 5], tn: [30] }, 'Scadenze lunghissime: molto sensibili ai tassi'],
    ['Alto Rendimento Emergenti', 'HYBOND', .50, { cls: 'b', ct: [6, 7] }, 'Bond Grecia e Turchia: rendimenti alti, rischio alto'],
    ['Oro Fisico', 'ORO', .20, { cls: 'c', ids: [2] }, 'Replica il prezzo dell\'oro'],
    ['Materie Prime Broad', 'COMM', .35, { cls: 'c' }, 'Paniere di 12 materie prime'],
    ['Energia Commodity', 'ENRGY', .35, { cls: 'c', ids: [0, 1] }, 'Petrolio e gas'],
    ['Cripto Top 5', 'CRY5', .90, { cls: 'x', n: 5 }, 'Le 5 criptovalute maggiori'],
    ['Cripto Top 15', 'CRY15', 1.20, { cls: 'x', n: 15 }, 'Le 15 criptovalute maggiori'],
    ['Bilanciato 60/40', 'BIL6040', .25, { mix: [{ w: .6, rule: world }, { w: .4, rule: bondEU }] }, '60% azioni, 40% obbligazioni'],
    ['Prudente 30/70', 'PRU3070', .25, { mix: [{ w: .3, rule: world }, { w: .7, rule: bondEU }] }, '30% azioni, 70% obbligazioni'],
    ['Monetario', 'MONEY', .10, { cash: true }, 'Rendimento vicino al tasso di mercato monetario']
  );
  defs.forEach((d, k) => { const f = this.mkFund(e++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 5) % 63 }); });
  this.E_WORLD = M.RANGE.E[0]; this.E_BOND = M.RANGE.E[0] + 8 + 11 + 6; this.E_DIV = M.RANGE.E[0] + 19; this.E_ORO = this.E_BOND + 5;
  // indici (non negoziabili) ed ETF che li replicano
  this.idxs = []; this.idxOf = {}; let ig = M.RANGE.I[0];
  for (const x of M.IDX) {
    const rule = { u: 'ex', ex: x.exi, n: x.top, from: x.from || 0, by: 'cap', wt: x.wt };
    const f = this.mkFund(ig, { kind: 'i', name: x.n, tk: x.k.toUpperCase(), ter: 0, rule, desc: 'Indice ' + x.n, rbOff: (x.i * 11) % 63 });
    Object.assign(this.A[ig], { cu: x.cu, ib: x.base, idx: x.i, cty: x.cty, ireg: x.reg, index: true }); this.idxs.push({ gid: ig, d: x }); this.idxOf[x.i] = ig; ig++;
    if (x.etf) { const ter = +(.10 + .05 * (x.i % 5) + (x.reg === 4 ? .15 : 0)).toFixed(2); this.mkFund(e++, { kind: 'e', name: 'ETF ' + x.n, tk: 'X' + x.k.toUpperCase().slice(0, 5), ter, rule, desc: 'Replica l\'indice ' + x.n + ' (' + x.cty + ')', noise: 0, rbOff: (x.i * 7) % 63 }); }
  }
  this.mkFund(e++, { kind: 'e', name: 'Obbligazioni Societarie Investment Grade', tk: 'CORPIG', ter: .20, rule: { cls: 'b', corp: 1, hy: 0 }, desc: 'Bond di grandi aziende solide: poco rischio di fallimento', rbOff: 17 });
  this.mkFund(e++, { kind: 'e', name: 'Obbligazioni Societarie High Yield', tk: 'CORPHY', ter: .45, rule: { cls: 'b', corp: 1, hy: 1 }, desc: 'Bond di aziende più fragili: rendimenti alti, rischio default', rbOff: 29 });
  this.mkFund(e++, { kind: 'e', name: 'Governativi Giappone', tk: 'JGBETF', ter: .15, rule: { cls: 'b', ct: [8] }, desc: 'Titoli di Stato giapponesi: rendimenti bassissimi', rbOff: 41 });

  { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x7A3C19D5); const EU = [0, 1, 2, 3], WG = [0, 1, 2, 3, 4, 5, 8, 9, 10, 11];
    const X = [
      ['Governativi Euro 1-3 Anni', 'BND13', .10, { cls: 'b', ct: EU, tn: [2] }, 'Titoli di Stato euro a scadenza breve'],
      ['Governativi Euro 10-30 Anni', 'BND1030', .15, { cls: 'b', ct: EU, tn: [10, 30] }, 'Titoli di Stato euro a lunga scadenza: molto sensibili ai tassi'],
      ['BTP Italia', 'BTPIT', .15, { cls: 'b', ct: [0] }, 'Solo titoli di Stato italiani'], ['Bund Germania', 'BUNDDE', .12, { cls: 'b', ct: [1] }, 'Solo titoli di Stato tedeschi'],
      ['OAT Francia', 'OATFR', .12, { cls: 'b', ct: [2] }, 'Solo titoli di Stato francesi'], ['Bonos Spagna', 'BONES', .15, { cls: 'b', ct: [3] }, 'Solo titoli di Stato spagnoli'],
      ['Treasury Stati Uniti Breve', 'TRS13', .10, { cls: 'b', ct: [4], tn: [1, 2] }, 'Titoli di Stato statunitensi fino a 3 anni'], ['Treasury Stati Uniti Lungo', 'TRS20', .15, { cls: 'b', ct: [4], tn: [10, 30] }, 'Titoli di Stato statunitensi a lunga scadenza'],
      ['Gilt Regno Unito', 'GILTUK', .15, { cls: 'b', ct: [5] }, 'Titoli di Stato britannici'], ['Governativi Canada', 'CANGOV', .15, { cls: 'b', ct: [9] }, 'Titoli di Stato canadesi'],
      ['Governativi Svizzera', 'CHGOV', .15, { cls: 'b', ct: [10] }, 'Titoli di Stato svizzeri: rifugio e rendimenti bassi'], ['Governativi Australia', 'AUGOV', .18, { cls: 'b', ct: [11] }, 'Titoli di Stato australiani'],
      ['Governativi Mondo', 'GOVWLD', .20, { cls: 'b', ct: WG }, 'Panier di titoli di Stato dei paesi sviluppati'],
      ['Societarie IG Breve', 'CIG13', .15, { cls: 'b', corp: 1, hy: 0, tn: [2] }, 'Bond aziendali solidi a breve scadenza'], ['Societarie IG Lungo', 'CIG10', .20, { cls: 'b', corp: 1, hy: 0, tn: [10, 30] }, 'Bond aziendali solidi a lunga scadenza'],
      ['Societarie Rating AA-A', 'CAAA', .18, { cls: 'b', corp: 1, hy: 0, rat: ['AA', 'A'] }, 'Solo emittenti di qualità elevata'], ['Societarie Rating BBB', 'CBBB', .22, { cls: 'b', corp: 1, hy: 0, rat: ['BBB'] }, 'Emittenti al limite dell\'investment grade: più rendimento, più rischio'],
      ['High Yield Breve', 'CHY13', .40, { cls: 'b', corp: 1, hy: 1, tn: [2, 5] }, 'Bond aziendali ad alto rendimento a scadenza breve'],
      ['Obbligazionario Misto Euro', 'BNDMIX', .20, { mix: [{ w: .6, rule: bondEU }, { w: .4, rule: { cls: 'b', corp: 1, hy: 0 } }] }, 'Titoli di Stato e bond aziendali'],
      ['Germania 40', 'DAX40', .15, { u: 'ex', ex: [1], n: 40, by: 'cap' }, 'Le 40 maggiori società tedesche'], ['Francia 40', 'CAC40', .15, { u: 'ex', ex: [2], n: 40, by: 'cap' }, 'Le 40 maggiori società francesi'],
      ['Spagna 35', 'IBEX35', .20, { u: 'ex', ex: [3], n: 35, by: 'cap' }, 'Le 35 maggiori società spagnole'], ['Svizzera 20', 'SMI20', .20, { u: 'ex', ex: [5], n: 20, by: 'cap' }, 'Le maggiori società svizzere'],
      ['Regno Unito 100', 'FTSE100', .20, { u: 'ex', ex: [6], n: 100, by: 'cap' }, 'Le 100 maggiori società britanniche'], ['Nordici 60', 'NORD60', .30, { u: 'ex', ex: [7, 8, 9, 10], n: 60, by: 'cap' }, 'Svezia, Danimarca, Finlandia, Norvegia'],
      ['Giappone 225', 'NK225E', .25, { u: 'ex', ex: [20], n: 150, by: 'cap' }, 'Azionario giapponese'], ['Cina 100', 'CINA100', .45, { u: 'ex', ex: [21, 22, 23], n: 100, by: 'cap' }, 'Azionario cinese e Hong Kong'],
      ['India 50', 'INDIA50', .45, { u: 'ex', ex: [24], n: 50, by: 'cap' }, 'Le maggiori società indiane'], ['Corea 50', 'KOR50', .45, { u: 'ex', ex: [25], n: 50, by: 'cap' }, 'Azionario sudcoreano'],
      ['Brasile 40', 'BRA40', .50, { u: 'ex', ex: [29], n: 40, by: 'cap' }, 'Azionario brasiliano'], ['Canada 60', 'CAN60', .25, { u: 'ex', ex: [19], n: 60, by: 'cap' }, 'Azionario canadese'], ['Australia 50', 'AUS50', .30, { u: 'ex', ex: [28], n: 50, by: 'cap' }, 'Azionario australiano'],
      ['Dividendi Europa 60', 'DIVEU60', .30, { u: 'reg', v: 1, n: 60, by: 'div', wt: 'sqrt' }, 'Europa: alti dividendi'], ['Dividendi Nord America 80', 'DIVNA80', .30, { u: 'reg', v: 2, n: 80, by: 'div', wt: 'sqrt' }, 'Nord America: alti dividendi'],
      ['Valore Europa 80', 'VALEU80', .30, { u: 'reg', v: 1, n: 80, by: 'val', wt: 'sqrt' }, 'Europa: titoli con P/E basso'], ['Crescita Nord America 80', 'GRONA80', .35, { u: 'reg', v: 2, n: 80, by: 'gro', wt: 'sqrt' }, 'Nord America: utili in forte crescita'],
      ['Momentum Europa 60', 'MOMEU60', .35, { u: 'reg', v: 1, n: 60, by: 'mom', wt: 'eq' }, 'Europa: i vincitori recenti'], ['Bassa Volatilità Europa 60', 'LVEU60', .30, { u: 'reg', v: 1, n: 60, by: 'vol', wt: 'eq' }, 'Europa: titoli più stabili'],
      ['Small Cap Europa 150', 'SCEU150', .40, { u: 'reg', v: 1, n: 150, by: 'small', wt: 'eq' }, 'Europa: società piccole'], ['Small Cap Nord America 200', 'SCNA200', .40, { u: 'reg', v: 2, n: 200, by: 'small', wt: 'eq' }, 'Nord America: società piccole'],
      ['Mondo Equal Weight 100', 'EQW100', .30, { u: 'all', n: 100, by: 'cap', wt: 'eq' }, 'Le 100 maggiori società con lo stesso peso'], ['Mondo Quality 100', 'QUAL100', .30, { u: 'all', n: 100, by: 'gro', wt: 'eq' }, 'Società con utili in crescita stabile'],
      ['Tecnologia Top 15', 'TECH15', .40, { u: 'sec', v: 0, n: 15, by: 'cap' }, 'Le 15 maggiori società tecnologiche'], ['Tecnologia Equal Weight', 'TECHEQ', .40, { u: 'sec', v: 0, n: 40, by: 'cap', wt: 'eq' }, 'Tecnologia con lo stesso peso per tutti'],
      ['Salute Top 20', 'SALU20', .35, { u: 'sec', v: 2, n: 20, by: 'cap' }, 'Le maggiori società della sanità'], ['Finanza Top 20', 'FINA20', .35, { u: 'sec', v: 1, n: 20, by: 'cap' }, 'Le maggiori banche e assicurazioni'],
      ['Energia Top 20', 'ENER20', .35, { u: 'sec', v: 3, n: 20, by: 'cap' }, 'Le maggiori società energetiche'], ['Consumi Top 30', 'CONS30', .35, { u: 'sec', v: 5, n: 30, by: 'cap' }, 'Consumi difensivi: alimentari, bevande, casa'],
      ['Industria Top 30', 'IND30', .35, { u: 'sec', v: 6, n: 30, by: 'cap' }, 'Le maggiori società industriali'], ['Utility Dividendi', 'UTIDIV', .35, { u: 'sec', v: 8, n: 30, by: 'div', wt: 'sqrt' }, 'Elettricità, gas, acqua: dividendi stabili'],
      ['Immobiliare Dividendi', 'IMMDIV', .40, { u: 'sec', v: 9, n: 30, by: 'div', wt: 'sqrt' }, 'Società immobiliari con rendita alta'], ['Oro e Argento', 'ORARG', .35, { cls: 'c', ids: [2, 3] }, 'Metalli preziosi'],
      ['Bilanciato 80/20', 'BIL8020', .25, { mix: [{ w: .8, rule: world }, { w: .2, rule: bondEU }] }, '80% azioni, 20% obbligazioni'], ['Bilanciato 40/60', 'BIL4060', .25, { mix: [{ w: .4, rule: world }, { w: .6, rule: bondEU }] }, '40% azioni, 60% obbligazioni']
    ];
    X.forEach((d, k) => { if (e < M.RANGE.E[1]) this.mkFund(e++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 9 + 5) % 63 }); });
    this.rng = sv; }
  // terzo blocco di ETF (60): fattori per settore, paesi, scadenze e rating
  if (this.ext >= 2) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x6C41D3F9); const Y = [];
    const SEC = [[0, 'Tecnologia', 'TEC'], [1, 'Finanza', 'FIN'], [2, 'Salute', 'SAL'], [3, 'Energia', 'ENE'], [4, 'Consumi Ciclici', 'CIC'], [5, 'Consumi Difensivi', 'DIF'], [6, 'Industria', 'IND'], [7, 'Materiali', 'MAT'], [8, 'Utility', 'UTI'], [9, 'Immobiliare', 'IMM'], [10, 'Telecomunicazioni', 'TLC']];
    const sec = (v, n, by, wt) => ({ u: 'sec', v, n, by, wt });
    SEC.forEach(s => { if (s[0] !== 0) Y.push([s[1] + ' Equal Weight', 'EW' + s[2], .38, sec(s[0], 25, 'cap', 'eq'), 'Il settore ' + s[1].toLowerCase() + ' con lo stesso peso per tutti']); });
    [4, 7, 10].forEach(v => { const s = SEC[v]; Y.push([s[1] + ' Top 25', 'TP' + s[2], .35, sec(v, 25, 'cap'), 'Le maggiori società del settore ' + s[1].toLowerCase()]); });
    [0, 1, 2, 3, 4, 5, 6, 7].forEach(v => { const s = SEC[v]; Y.push([s[1] + ' Dividendi', 'DV' + s[2], .38, sec(v, 25, 'div', 'sqrt'), s[1] + ': le società che distribuiscono di più']); });
    [0, 1, 2, 3].forEach(v => { const s = SEC[v]; Y.push([s[1] + ' Momentum', 'MM' + s[2], .42, sec(v, 25, 'mom', 'eq'), s[1] + ': i vincitori recenti']); });
    [2, 5, 8].forEach(v => { const s = SEC[v]; Y.push([s[1] + ' Bassa Volatilità', 'LV' + s[2], .38, sec(v, 25, 'vol', 'eq'), s[1] + ': i titoli più stabili']); });
    const REG = (n, v, by, wt) => ({ u: 'reg', v, n, by, wt });
    Y.push(['Italia Dividendi 25', 'ITADIV', .35, REG(25, 0, 'div', 'sqrt'), 'Italia: alti dividendi'], ['Italia Small Cap', 'ITASC', .45, REG(30, 0, 'small', 'eq'), 'Italia: società piccole'],
      ['Europa Quality 60', 'QEU60', .30, REG(60, 1, 'gro', 'eq'), 'Europa: utili in crescita stabile'], ['Nord America Quality 80', 'QNA80', .30, REG(80, 2, 'gro', 'eq'), 'Nord America: utili in crescita stabile'],
      ['Nord America Valore 80', 'VALNA80', .30, REG(80, 2, 'val', 'sqrt'), 'Nord America: titoli con P/E basso'], ['Nord America Momentum 60', 'MOMNA60', .35, REG(60, 2, 'mom', 'eq'), 'Nord America: i vincitori recenti'],
      ['Nord America Bassa Volatilità', 'LVNA60', .30, REG(60, 2, 'vol', 'eq'), 'Nord America: titoli più stabili'], ['Asia Pacifico Dividendi 50', 'DIVAP50', .40, REG(50, 3, 'div', 'sqrt'), 'Asia Pacifico: alti dividendi'],
      ['Asia Pacifico Crescita 60', 'GROAP60', .45, REG(60, 3, 'gro', 'sqrt'), 'Asia Pacifico: utili in forte crescita'], ['Emergenti Dividendi 50', 'DIVEM50', .50, REG(50, 4, 'div', 'sqrt'), 'Mercati emergenti: alti dividendi'],
      ['Emergenti Small Cap', 'SCEM100', .55, REG(100, 4, 'small', 'eq'), 'Mercati emergenti: società piccole'], ['Emergenti Quality 50', 'QEM50', .50, REG(50, 4, 'gro', 'eq'), 'Mercati emergenti: utili stabili'],
      ['Emergenti Bassa Volatilità', 'LVEM50', .50, REG(50, 4, 'vol', 'eq'), 'Mercati emergenti: titoli più stabili'], ['Europa Small Cap Valore', 'SVEU100', .45, REG(100, 1, 'val', 'eq'), 'Europa: piccole società a sconto']);
    const gv = { cls: 'b', ct: [0, 1, 2, 3] };
    Y.push(['Governativi Euro 3-7 Anni', 'BND37', .12, { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 7] }, 'Titoli di Stato euro a media scadenza'], ['Treasury Stati Uniti Medio', 'TRS57', .12, { cls: 'b', ct: [4], tn: [5, 7] }, 'Titoli di Stato statunitensi a media scadenza'],
      ['Governativi Mondo Breve', 'GOVW13', .15, { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11], tn: [2] }, 'Titoli di Stato sviluppati a breve scadenza'], ['Governativi Mondo Lungo', 'GOVW20', .20, { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11], tn: [10, 30] }, 'Titoli di Stato sviluppati a lunga scadenza'],
      ['Societarie Rating AA', 'CAA', .18, { cls: 'b', corp: 1, hy: 0, rat: ['AA'] }, 'Solo emittenti di qualità altissima'], ['Societarie Rating A', 'CA', .18, { cls: 'b', corp: 1, hy: 0, rat: ['A'] }, 'Emittenti di buona qualità'],
      ['Societarie IG Medio', 'CIG57', .18, { cls: 'b', corp: 1, hy: 0, tn: [5, 7] }, 'Bond aziendali solidi a media scadenza'], ['High Yield BB', 'CHYBB', .40, { cls: 'b', corp: 1, hy: 1, rat: ['BB'] }, 'Alto rendimento, solo emittenti BB'],
      ['High Yield B', 'CHYB', .45, { cls: 'b', corp: 1, hy: 1, rat: ['B'] }, 'Alto rendimento, emittenti B: rischio default elevato'], ['High Yield Lungo', 'CHY710', .45, { cls: 'b', corp: 1, hy: 1, tn: [7, 10] }, 'Bond ad alto rendimento a scadenza lunga']);
    Y.push(['Obbligazionario Prudente 20/80', 'BIL2080', .22, { mix: [{ w: .2, rule: world }, { w: .8, rule: bondEU }] }, '20% azioni, 80% obbligazioni'], ['Bilanciato Corporate 50/50', 'BILC50', .25, { mix: [{ w: .5, rule: world }, { w: .3, rule: { cls: 'b', corp: 1, hy: 0 } }, { w: .2, rule: bondEU }] }, 'Azioni e bond aziendali'],
      ['Argento', 'ARGETC', .30, { cls: 'c', ids: [3] }, 'Argento fisico'], ['Bilanciato Dividendi 60/40', 'BILD60', .30, { mix: [{ w: .6, rule: { u: 'all', n: 80, by: 'div', wt: 'sqrt' } }, { w: .4, rule: bondEU }] }, 'Azioni a dividendo e obbligazioni']);
    const have = new Set(this.funds.map(f => f.tk));
    Y.forEach((d, k) => { if (e < M.RANGE.E[1] && !have.has(d[1])) { have.add(d[1]); this.mkFund(e++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 13 + 7) % 63 }); } });
    this.rng = sv; }
  // fondi comuni gestiti
  const brands = r.shuffle(['Alba', 'Duomo', 'Lagune', 'Mercurio', 'Tevere', 'Pegaso', 'Ambra', 'Faro', 'Sirena', 'Arcadia', 'Rialto', 'Cardine', 'Meridiana', 'Orione', 'Stella Polare', 'Vesta', 'Levante', 'Fenice', 'Colle', 'Navigatore', 'Torre', 'Cometa']);
  const styles = [
    ['Azionario Globale', { u: 'all', n: 40, by: 'cap', tilt: .6 }, 1.6, 'm'], ['Dividendi', { u: 'all', n: 30, by: 'div', tilt: .5 }, 1.5, 'm'],
    ['Crescita', { u: 'all', n: 35, by: 'gro', tilt: .6 }, 1.8, 'm'], ['Valore', { u: 'all', n: 35, by: 'val', tilt: .6 }, 1.6, 'm'],
    ['Tecnologia', { u: 'sec', v: 0, n: 25, by: 'cap', tilt: .6 }, 1.9, 'm'], ['Salute', { u: 'sec', v: 2, n: 25, by: 'cap', tilt: .6 }, 1.9, 'm'],
    ['Italia', { u: 'reg', v: 0, n: 30, by: 'cap', tilt: .6 }, 1.7, 'm'], ['Small Cap', { u: 'all', n: 60, by: 'small', wt: 'eq', tilt: .5 }, 2.0, 'm'],
    ['Mercati Emergenti', { u: 'reg', v: 4, n: 30, by: 'cap', tilt: .6 }, 2.1, 'm'],
    ['Bilanciato', { mix: [{ w: .55, rule: { u: 'all', n: 40, by: 'cap', tilt: .5 } }, { w: .45, rule: bondEU }] }, 1.4, 'm'],
    ['Obbligazionario Euro', { cls: 'b', ct: [0, 1, 2, 3], tn: [2, 5, 10] }, .9, 'm'], ['Flessibile', { mix: [{ w: .4, rule: { u: 'all', n: 30, by: 'mom', tilt: .4 } }, { w: .3, rule: { cls: 'c', ids: [2, 4, 0] } }, { w: .3, rule: bondEU }] }, 1.8, 'm']
  ];
  let m = M.RANGE.F[0];
  for (let k = 0; k < 22; k++) {
    const st = styles[k % styles.length]; const br = brands[k];
    const alpha = r.c(.12) ? r.r(1.5, 4) : r.nc() * 1.5 - .4;
    let tk0 = ('F' + br.replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase() + (k % 3 + 1); while (this.funds.some(f => f.tk === tk0)) tk0 += 'X';
    this.mkFund(m++, { kind: 'm', name: br + ' ' + st[0], tk: tk0, ter: st[2] + r.r(-.2, .3), alpha, noise: .0007, rule: st[1], desc: 'Fondo comune gestito attivamente', rbOff: (k * 7) % 63, style: st[0] });
  }
  { const sv = this.rng, r2 = new M.Rng(this.seed ^ 0x2C9F4E71); this.rng = r2; const EU = [0, 1, 2, 3];
    const corp = { cls: 'b', corp: 1, hy: 0 }, hyr = { cls: 'b', corp: 1, hy: 1 };
    const S2 = [['Azionario Europa', { u: 'reg', v: 1, n: 40, by: 'cap', tilt: .6 }, 1.7], ['Azionario Stati Uniti', { u: 'reg', v: 2, n: 40, by: 'cap', tilt: .6 }, 1.6], ['Azionario Giappone', { u: 'ex', ex: [20], n: 30, by: 'cap', tilt: .6 }, 1.8], ['Azionario Asia', { u: 'reg', v: 3, n: 35, by: 'cap', tilt: .6 }, 2.0],
      ['Cina', { u: 'ex', ex: [21, 22, 23], n: 30, by: 'cap', tilt: .6 }, 2.2], ['Qualità Globale', { u: 'all', n: 30, by: 'gro', tilt: .5 }, 1.7], ['Dividendi Europa', { u: 'reg', v: 1, n: 30, by: 'div', tilt: .5 }, 1.5], ['Small Cap Europa', { u: 'reg', v: 1, n: 50, by: 'small', wt: 'eq', tilt: .5 }, 2.0],
      ['Energia', { u: 'sec', v: 3, n: 20, by: 'cap', tilt: .6 }, 1.9], ['Finanza', { u: 'sec', v: 1, n: 25, by: 'cap', tilt: .6 }, 1.8], ['Consumi', { u: 'sec', v: 5, n: 25, by: 'cap', tilt: .6 }, 1.8], ['Industria', { u: 'sec', v: 6, n: 25, by: 'cap', tilt: .6 }, 1.8], ['Immobiliare', { u: 'sec', v: 9, n: 25, by: 'cap', tilt: .6 }, 1.9],
      ['Obbligazionario Corporate', corp, 1.1], ['Obbligazionario High Yield', hyr, 1.5], ['Obbligazionario Breve', { cls: 'b', ct: EU, tn: [2] }, .8], ['Obbligazionario Globale', { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] }, 1.0],
      ['Bilanciato Prudente', { mix: [{ w: .25, rule: { u: 'all', n: 40, by: 'cap', tilt: .5 } }, { w: .45, rule: { cls: 'b', ct: EU } }, { w: .3, rule: corp }] }, 1.2], ['Bilanciato Dinamico', { mix: [{ w: .7, rule: { u: 'all', n: 40, by: 'cap', tilt: .5 } }, { w: .3, rule: { cls: 'b', ct: EU } }] }, 1.7],
      ['Multi-asset', { mix: [{ w: .4, rule: { u: 'all', n: 40, by: 'cap', tilt: .4 } }, { w: .25, rule: corp }, { w: .2, rule: { cls: 'c', ids: [2] } }, { w: .15, rule: { cls: 'b', ct: EU } }] }, 1.8], ['Rendimento Assoluto', { mix: [{ w: .2, rule: { u: 'all', n: 30, by: 'mom', tilt: .4 } }, { w: .5, rule: { cls: 'b', ct: EU, tn: [2] } }, { w: .3, rule: { cash: true } }] }, 1.4],
      ['Macro Globale', { mix: [{ w: .35, rule: { u: 'all', n: 30, by: 'mom', tilt: .4 } }, { w: .3, rule: { cls: 'c', ids: [2, 4, 0] } }, { w: .35, rule: { cls: 'b', ct: [4, 0, 1] } }] }, 2.0]];
    const BR0 = ['Aurora', 'Bianchi', 'Cassiopea', 'Delfino', 'Eridano', 'Fiordaliso', 'Gaia', 'Helios', 'Ibis', 'Jonica', 'Kora', 'Lince', 'Marea', 'Nautilus', 'Olimpia', 'Polaris', 'Quercia', 'Rubino', 'Sestante', 'Tramonto', 'Umbria', 'Vento', 'Zefiro', 'Argo', 'Borea', 'Cometa Verde', 'Duca', 'Ermes', 'Falco', 'Girasole', 'Hermes', 'Iride', 'Lanterna', 'Mistral', 'Nettuno', 'Oasi', 'Pilastro', 'Quasar', 'Riviera', 'Sentinella', 'Tigli', 'Ulivo', 'Vetta', 'Zenit', 'Atlas', 'Baltic', 'Cobalt', 'Dune', 'Elbe', 'Fjord', 'Granit', 'Harbor', 'Iron', 'Juno', 'Kestrel', 'Loire', 'Meridian', 'Nova', 'Onyx', 'Zaffiro'];
    const BR = r2.shuffle(BR0); const used = new Set(this.funds.map(f => f.tk));
    for (let k = 0; k < 60 && m < M.RANGE.F[1]; k++) {
      const st = S2[k % S2.length], br = BR[k]; const alpha = r2.c(.12) ? r2.r(1.5, 4) : r2.nc() * 1.5 - .4;
      let tk = ('F' + br.replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase() + (k % 7 + 1); while (used.has(tk)) tk += 'X'; used.add(tk);
      this.mkFund(m++, { kind: 'm', name: br + ' ' + st[0], tk, ter: st[2] + r2.r(-.2, .3), alpha, noise: .0007, rule: st[1], desc: 'Fondo comune gestito attivamente', rbOff: (k * 11 + 3) % 63, style: st[0] });
    }
    this.rng = sv; }
  if (this.ext >= 2) { const sv = this.rng, r4 = new M.Rng(this.seed ^ 0x5E1A94C3); this.rng = r4; const EU = [0, 1, 2, 3], corp = { cls: 'b', corp: 1, hy: 0 };
    const S3 = [['Azionario Nord America', { u: 'reg', v: 2, n: 40, by: 'cap', tilt: .6 }, 1.7], ['Azionario Italia Mid Cap', { u: 'reg', v: 0, n: 30, by: 'small', wt: 'eq', tilt: .5 }, 2.0], ['Azionario India', { u: 'ex', ex: [24], n: 30, by: 'cap', tilt: .6 }, 2.2], ['Azionario Mercati Emergenti Quality', { u: 'reg', v: 4, n: 30, by: 'gro', tilt: .5 }, 2.1],
      ['Tecnologia Innovazione', { u: 'sec', v: 0, n: 30, by: 'gro', tilt: .6 }, 2.0], ['Salute Biotech', { u: 'sec', v: 2, n: 25, by: 'gro', tilt: .6 }, 2.0], ['Utility e Infrastrutture', { u: 'sec', v: 8, n: 25, by: 'div', tilt: .5 }, 1.6], ['Materie Prime e Materiali', { u: 'sec', v: 7, n: 25, by: 'cap', tilt: .6 }, 1.9],
      ['Reddito Globale', { mix: [{ w: .35, rule: { u: 'all', n: 40, by: 'div', tilt: .5 } }, { w: .4, rule: corp }, { w: .25, rule: { cls: 'b', ct: EU } }] }, 1.4], ['Obbligazionario Euro Lungo', { cls: 'b', ct: EU, tn: [10, 30] }, 1.0], ['Obbligazionario Corporate Breve', { cls: 'b', corp: 1, hy: 0, tn: [2, 3] }, .9], ['Obbligazionario Emergenti', { cls: 'b', corp: 1, hy: 1, tn: [5, 7] }, 1.6],
      ['Bilanciato Globale', { mix: [{ w: .5, rule: { u: 'all', n: 40, by: 'cap', tilt: .5 } }, { w: .5, rule: { cls: 'b', ct: [0, 1, 2, 3, 4] } }] }, 1.5], ['Azionario Long/Short', { mix: [{ w: .5, rule: { u: 'all', n: 30, by: 'mom', tilt: .5 } }, { w: .5, rule: { cash: true } }] }, 1.9], ['Obiettivo 2035', { mix: [{ w: .5, rule: { u: 'all', n: 40, by: 'cap', tilt: .4 } }, { w: .5, rule: bondEU }] }, 1.3], ['Obiettivo 2045', { mix: [{ w: .8, rule: { u: 'all', n: 40, by: 'cap', tilt: .4 } }, { w: .2, rule: bondEU }] }, 1.6],
      ['Oro e Miniere', { mix: [{ w: .5, rule: { cls: 'c', ids: [2] } }, { w: .5, rule: { u: 'sec', v: 7, n: 20, by: 'cap' } }] }, 2.0], ['Private Credit Liquido', { cls: 'b', corp: 1, hy: 1 }, 1.8]];
    const BR3 = r4.shuffle(['Acero', 'Brezza', 'Cipresso', 'Dalia', 'Edera', 'Fulcro', 'Glicine', 'Hydra', 'Iberis', 'Lago', 'Mirto', 'Noce', 'Orchidea', 'Prisma', 'Quarzo', 'Radura', 'Salice', 'Tundra']);
    const used = new Set(this.funds.map(f => f.tk));
    for (let k = 0; k < 18 && m < M.RANGE.F[1]; k++) {
      const st = S3[k], br = BR3[k]; const alpha = r4.c(.12) ? r4.r(1.5, 4) : r4.nc() * 1.5 - .4;
      let tk = ('F' + br.replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase() + (k % 5 + 1); while (used.has(tk)) tk += 'X'; used.add(tk);
      this.mkFund(m++, { kind: 'm', name: br + ' ' + st[0], tk, ter: st[2] + r4.r(-.2, .3), alpha, noise: .0007, rule: st[1], desc: 'Fondo comune gestito attivamente', rbOff: (k * 17 + 9) % 63, style: st[0] });
    }
    this.rng = sv; }
  // quarto blocco (ext 3): ETF dei paesi mancanti e ETF a distribuzione (mensile, trimestrale, semestrale)
  if (this.ext >= 3) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x7A3E5B19); let z = M.RANGE.Z[0]; const Z = [];
    const EU = [0, 1, 2, 3], corp = { cls: 'b', corp: 1, hy: 0 }, hyr = { cls: 'b', corp: 1, hy: 1 }, world = { u: 'all', n: 200, by: 'cap' }, bondEU = { cls: 'b', ct: EU, tn: [5, 10] };
    const CT = (nm, tk, ex, n, ter) => Z.push([nm, tk, ter, { u: 'ex', ex, n, by: 'cap' }, 'Azionario ' + nm.replace(/ \d+$/, '').toLowerCase() + ': le maggiori società quotate', 0]);
    CT('Danimarca 25', 'DNK25', [8], 25, .35); CT('Finlandia 25', 'FIN25', [9], 25, .35); CT('Norvegia 30', 'NOR30', [10], 30, .35); CT('Belgio 25', 'BEL25', [11], 25, .35); CT('Portogallo 20', 'PRT20', [12], 20, .40);
    CT('Austria 20', 'AUT20', [13], 20, .40); CT('Grecia 25', 'GRC25', [14], 25, .45); CT('Polonia 30', 'POL30', [15], 30, .50); CT('Turchia 30', 'TUR30', [16], 30, .60); CT('Taiwan 40', 'TWN40', [26], 40, .45);
    CT('Singapore 30', 'SGP30', [27], 30, .40); CT('Messico 30', 'MEX30', [30], 30, .50); CT('Sudafrica 30', 'ZAF30', [31], 30, .55); CT('Arabia Saudita 30', 'SAU30', [32], 30, .55);
    const D = (nm, tk, ter, rule, desc, q) => Z.push([nm + ' (Dist.)', tk, ter, rule, desc + '. Distribuisce i proventi', q]);
    const dv = (u, v, n) => Object.assign({ u, n, by: 'div', wt: 'sqrt' }, v === undefined ? {} : { v });
    D('Dividendi Alti 100', 'DIV100D', .30, dv('all', undefined, 100), 'Le 100 società con i dividendi più alti', 4);
    D('Dividendi Europa 60', 'DEU60D', .30, dv('reg', 1, 60), 'Europa: alti dividendi', 4); D('Dividendi Nord America 80', 'DNA80D', .30, dv('reg', 2, 80), 'Nord America: alti dividendi', 4);
    D('Dividendi Asia Pacifico 50', 'DAP50D', .40, dv('reg', 3, 50), 'Asia Pacifico: alti dividendi', 2); D('Dividendi Emergenti 50', 'DEM50D', .50, dv('reg', 4, 50), 'Mercati emergenti: alti dividendi', 2);
    D('Italia Dividendi 25', 'ITADVD', .35, dv('reg', 0, 25), 'Italia: alti dividendi', 2); D('Utility Dividendi', 'UTIDVD', .38, dv('sec', 8, 25), 'Elettricità, gas e acqua', 4);
    D('Immobiliare Dividendi', 'IMMDVD', .40, dv('sec', 9, 25), 'Società immobiliari con rendita alta', 4); D('Energia Dividendi', 'ENEDVD', .38, dv('sec', 3, 25), 'Petrolio e gas con cedole generose', 4);
    D('Finanza Dividendi', 'FINDVD', .38, dv('sec', 1, 25), 'Banche e assicurazioni', 2); D('Consumi Difensivi Dividendi', 'DIFDVD', .38, dv('sec', 5, 25), 'Beni di prima necessità: dividendi stabili', 4);
    D('Salute Dividendi', 'SALDVD', .38, dv('sec', 2, 25), 'Farmaceutica e sanità', 4); D('Mondo Azionario 200', 'MV200D', .15, world, 'Le 200 maggiori società del mondo', 4);
    D('Nord America 80', 'NA80D', .20, { u: 'reg', v: 2, n: 80, by: 'cap' }, 'Le maggiori società nordamericane', 4); D('Europa 60', 'EU60D', .22, { u: 'reg', v: 1, n: 60, by: 'cap' }, 'Le maggiori società europee', 2);
    D('Dividendi Mensili Globale', 'DIVMEN', .45, dv('all', undefined, 60), 'Dividendi globali con pagamento ogni mese', 12);
    D('Reddito Mensile Multi-Asset', 'REDMEN', .40, { mix: [{ w: .35, rule: dv('all', undefined, 40) }, { w: .4, rule: corp }, { w: .25, rule: { cls: 'b', ct: EU } }] }, 'Azioni a dividendo e obbligazioni con pagamento ogni mese', 12);
    D('Societarie Mensile', 'CORMEN', .25, corp, 'Bond aziendali solidi con cedola pagata ogni mese', 12); D('High Yield Mensile', 'HYMEN', .45, hyr, 'Bond ad alto rendimento con pagamento ogni mese', 12);
    D('Governativi Euro Mensile', 'GOVMEN', .15, { cls: 'b', ct: EU }, 'Titoli di Stato euro con pagamento ogni mese', 12);
    D('Governativi Euro 3-7 Anni', 'BND37D', .12, { cls: 'b', ct: EU, tn: [5, 7] }, 'Titoli di Stato euro a media scadenza', 2); D('Governativi Euro 10-30 Anni', 'BND30D', .15, { cls: 'b', ct: EU, tn: [10, 30] }, 'Titoli di Stato euro a lunga scadenza', 2);
    D('BTP Italia', 'BTPITD', .15, { cls: 'b', ct: [0] }, 'Titoli di Stato italiani', 2); D('Treasury Stati Uniti', 'TRSUSD', .15, { cls: 'b', ct: [4] }, 'Titoli di Stato statunitensi', 2);
    D('Societarie IG', 'CIGD', .18, corp, 'Bond aziendali solidi', 2); D('Societarie Rating BBB', 'CBBBD', .22, { cls: 'b', corp: 1, hy: 0, rat: ['BBB'] }, 'Emittenti al limite dell\'investment grade', 2);
    D('High Yield', 'CHYD', .40, hyr, 'Bond ad alto rendimento', 2); D('Governativi Mondo', 'GOVWD', .20, { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] }, 'Titoli di Stato dei paesi sviluppati', 2);
    D('Bilanciato Reddito 40/60', 'BILR40', .30, { mix: [{ w: .4, rule: dv('all', undefined, 80) }, { w: .6, rule: bondEU }] }, 'Azioni a dividendo e obbligazioni', 4);
    const have = new Set(this.funds.map(f => f.tk));
    Z.forEach((d, k) => { if (z < M.RANGE.Z[1] && !have.has(d[1])) { have.add(d[1]); const f = this.mkFund(z++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 17 + 9) % 63 }); if (d[5]) { f.dist = d[5]; f.acc = 0; f.dper = Math.round(252 / d[5]); f.dph = (f.gid * 7) % f.dper; f.trh = new Float32Array(253).fill(100); f.paid = 0; } } });
    this.rng = sv; }
  // quinto blocco (ext 4): versioni a distribuzione degli ETF principali e fondi comuni a cedola
  if (this.ext >= 4) { const sv = this.rng, r5 = new M.Rng(this.seed ^ 0x2E7C91A5); this.rng = r5; let z = M.RANGE.Z[0] + this.funds.filter(f => f.gid >= M.RANGE.Z[0] && f.gid < M.RANGE.Z[1]).length, z2 = M.RANGE.Z2[0];
    const have = new Set(this.funds.map(f => f.tk)); const byTk = {}; for (const f of this.funds) byTk[f.tk] = f;
    const Q = { XMIB: 2, XDAX: 2, XCAC: 2, XIBEX: 2, XAEX: 2, XSMI: 2, XFTSE: 4, XOMX: 2, XNDX: 4, XTSX60: 4, XN225: 2, XHSI: 2, XNIFTY: 1, XKOSPI: 1, XASX20: 2, XIBOV: 2, XSPX: 4, XDJI: 4, XCSI: 1, XSX5E: 2, XSXXP: 4, TOP200: 4, NAM500: 4, EUR400: 2, ITA40: 2, APAC400: 2, EM200: 2, EQW100: 4, QUAL100: 4, VAL150: 4, LOWV100: 4, SMALL300: 2,
      SXFINA: 4, SXSALU: 4, SXENER: 4, SXUTIL: 4, SXIMMO: 4, SXTLC: 4, SXDIFE: 4, DVTEC: 4, DVIND: 4, DVMAT: 4, DVCIC: 4, DAX40: 2, CAC40: 2, IBEX35: 2, SMI20: 2, FTSE100: 4, NORD60: 2, NK225E: 2, CINA100: 1, INDIA50: 1, KOR50: 1, BRA40: 2, CAN60: 4, AUS50: 2,
      CORPIG: 2, CORPHY: 4, BONDEU: 2, BOND2Y: 2, TRSUSA: 2, BND13: 2, BUNDDE: 2, OATFR: 2, BONES: 2, TRS13: 2, TRS20: 2, GILTUK: 2, CANGOV: 2, CHGOV: 1, AUGOV: 2, CIG13: 2, CIG10: 2, CAAA: 2, CHY13: 4, BNDMIX: 4, HYBOND: 2, CAA: 2, CA: 2, CIG57: 2, CHYBB: 4, CHYB: 4, CHY710: 4, JGBETF: 1,
      BIL6040: 4, PRU3070: 4, BIL8020: 4, BIL4060: 4, BIL2080: 4, BILC50: 4 };
    for (const tk in Q) { const o = byTk[tk]; if (!o || z >= M.RANGE.Z[1]) continue; const t2 = tk + 'D'; if (have.has(t2)) continue; have.add(t2);
      const f = this.mkFund(z++, { kind: 'e', name: o.name + ' (Dist.)', tk: t2, ter: o.ter, rule: o.rule, desc: (o.desc || '') + '. Versione a distribuzione: stacca i proventi', noise: 0, rbOff: (z * 13 + 5) % 63 }); f.dist = Q[tk]; f.acc = 0; f.dper = Math.round(252 / f.dist); f.dph = (f.gid * 7) % f.dper; f.trh = new Float32Array(253).fill(100); f.paid = 0; }
    // fondi comuni a distribuzione
    const EU = [0, 1, 2, 3], dv = (u, v, n) => Object.assign({ u, n, by: 'div', wt: 'sqrt' }, v === undefined ? {} : { v }), corp = { cls: 'b', corp: 1, hy: 0 }, hyr = { cls: 'b', corp: 1, hy: 1 }, bondEU = { cls: 'b', ct: EU, tn: [5, 10] };
    const SS = [['Azionario Dividendi Globale', dv('all', undefined, 60), 1.7, 4], ['Dividendi Europa', dv('reg', 1, 40), 1.6, 2], ['Dividendi Stati Uniti', dv('reg', 2, 50), 1.6, 4], ['Dividendi Asia Pacifico', dv('reg', 3, 40), 1.9, 2], ['Italia Dividendi', dv('reg', 0, 25), 1.7, 2],
      ['Infrastrutture e Utility Reddito', dv('sec', 8, 25), 1.6, 4], ['Immobiliare Reddito', dv('sec', 9, 25), 1.8, 4], ['Obbligazionario Euro Reddito', bondEU, 1.0, 2], ['Obbligazionario Breve Cedola', { cls: 'b', ct: EU, tn: [2] }, .8, 2], ['Corporate Cedola Mensile', corp, 1.2, 12], ['High Yield Cedola Mensile', hyr, 1.6, 12],
      ['Obbligazionario Globale Reddito', { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] }, 1.1, 4], ['Bilanciato Prudente Cedola', { mix: [{ w: .25, rule: dv('all', undefined, 40) }, { w: .45, rule: { cls: 'b', ct: EU } }, { w: .3, rule: corp }] }, 1.3, 4],
      ['Bilanciato Reddito 50/50', { mix: [{ w: .5, rule: dv('all', undefined, 60) }, { w: .5, rule: bondEU }] }, 1.5, 4], ['Multi-Asset Cedola Mensile', { mix: [{ w: .35, rule: dv('all', undefined, 40) }, { w: .4, rule: corp }, { w: .25, rule: { cls: 'b', ct: EU } }] }, 1.6, 12],
      ['Flessibile Reddito', { mix: [{ w: .4, rule: dv('all', undefined, 40) }, { w: .3, rule: hyr }, { w: .3, rule: bondEU }] }, 1.7, 2]];
    const brands = r5.shuffle(['Aurora', 'Borgo', 'Cimbria', 'Delta Nord', 'Elicona', 'Fiordaliso', 'Garda', 'Helios', 'Ionio', 'Jolly', 'Kora', 'Laguna', 'Monviso', 'Nettuno', 'Oltrepò', 'Palladio', 'Quirino', 'Rocca']);
    SS.forEach((st, k) => { for (let j = 0; j < 4; j++) { if (z2 >= M.RANGE.Z2[1]) return; const br = brands[(k * 3 + j * 5) % brands.length]; let tk = ('F' + br.replace(/[^A-Za-z]/g, '').slice(0, 3) + st[0].replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase(); let q = 0; while (have.has(tk + (q || ''))) q++; tk += (q || ''); have.add(tk);
      if (j > 1 && (k + j) % 3 === 0) continue; const alpha = r5.c(.1) ? r5.r(1.2, 3) : r5.nc() * 1.2 - .5;
      const f = this.mkFund(z2++, { kind: 'm', name: br + ' ' + st[0], tk, ter: st[2] + r5.r(-.2, .3), alpha, noise: .0007, rule: st[1], desc: 'Fondo comune gestito attivamente, a distribuzione dei proventi', rbOff: (k * 7 + j * 11) % 63, style: st[0] }); f.dist = st[3]; f.acc = 0; f.dper = Math.round(252 / f.dist); f.dph = (f.gid * 7) % f.dper; f.trh = new Float32Array(253).fill(100); f.paid = 0; } });
    this.rng = sv; }
  // sesto blocco (ext 8): ETF a pagamento mensile, ETF obbligazionari dei paesi aggiunti in ext 7
  if (this.ext >= 8) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x51D3A7C9); let z = M.RANGE.Z3[0]; const Z = [], have = new Set(this.funds.map(f => f.tk));
    const dv = (u, v, n) => Object.assign({ u, n, by: 'div', wt: 'sqrt' }, v === undefined ? {} : { v }), corp = { cls: 'b', corp: 1, hy: 0 }, world = { u: 'all', n: 200, by: 'cap' };
    const gov = ct => ({ cls: 'b', ct });
    const P = (nm, tk, ter, rule, desc, q) => Z.push([q ? nm + ' (Dist.)' : nm, tk, ter, rule, desc, q || 0]);
    P('Dividendi Stati Uniti Mensile', 'DNAMEN', .35, dv('reg', 2, 50), 'Società statunitensi a dividendo alto, pagamento ogni mese', 12); P('Dividendi Europa Mensile', 'DEUMEN', .35, dv('reg', 1, 40), 'Società europee a dividendo alto, pagamento ogni mese', 12);
    P('Dividendi Asia Pacifico Mensile', 'DAPMEN', .45, dv('reg', 3, 40), 'Asia Pacifico: dividendi pagati ogni mese', 12); P('Dividendi Emergenti Mensile', 'DEMMEN', .55, dv('reg', 4, 40), 'Mercati emergenti: dividendi pagati ogni mese', 12);
    P('Dividendi Italia Mensile', 'DITMEN', .40, dv('reg', 0, 20), 'Italia: dividendi pagati ogni mese', 12); P('Utility Mensile', 'UTIMEN', .40, dv('sec', 8, 20), 'Elettricità, gas e acqua con pagamento ogni mese', 12);
    P('Immobiliare Mensile', 'IMMMEN', .42, dv('sec', 9, 20), 'Società immobiliari con rendita pagata ogni mese', 12); P('Energia Mensile', 'ENEMEN', .40, dv('sec', 3, 20), 'Petrolio e gas con cedola pagata ogni mese', 12);
    P('Mondo Azionario 200 Mensile', 'MV200M', .18, world, 'Le 200 maggiori società del mondo, proventi ogni mese', 12); P('Nord America 80 Mensile', 'NA80M', .22, { u: 'reg', v: 2, n: 80, by: 'cap' }, 'Le maggiori società nordamericane, proventi ogni mese', 12);
    P('Europa 60 Mensile', 'EU60M', .24, { u: 'reg', v: 1, n: 60, by: 'cap' }, 'Le maggiori società europee, proventi ogni mese', 12);
    P('Treasury Stati Uniti Mensile', 'TRSMEN', .18, gov([4]), 'Titoli di Stato statunitensi con cedola ogni mese', 12); P('BTP Italia Mensile', 'BTPMEN', .18, gov([0]), 'Titoli di Stato italiani con cedola ogni mese', 12);
    P('Governativi Mondo Mensile', 'GWMEN', .22, gov([0, 1, 2, 3, 4, 5, 8, 9, 10, 11]), 'Titoli di Stato dei paesi sviluppati, cedola ogni mese', 12); P('Societarie BBB Mensile', 'CBBBM', .25, { cls: 'b', corp: 1, hy: 0, rat: ['BBB'] }, 'Bond aziendali BBB con cedola ogni mese', 12);
    P('Emergenti Governativi Mensile', 'EMGMEN', .45, gov([23, 24, 25, 26, 27]), 'Titoli di Stato emergenti con cedola ogni mese', 12); P('Euro Core Mensile', 'EUCMEN', .20, gov([1, 16, 17, 19, 18]), 'Titoli di Stato euro solidi con cedola ogni mese', 12);
    P('Bilanciato Reddito 40/60 Mensile', 'BILRM', .32, { mix: [{ w: .4, rule: dv('all', undefined, 80) }, { w: .6, rule: { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 10] } }] }, 'Azioni a dividendo e obbligazioni, pagamento ogni mese', 12);
    P('Bilanciato Prudente 20/80 Mensile', 'BILPM', .30, { mix: [{ w: .2, rule: dv('all', undefined, 60) }, { w: .5, rule: gov([0, 1, 2, 3]) }, { w: .3, rule: corp }] }, 'Prevalenza obbligazioni e cedola ogni mese', 12);
    const NB = [['Paesi Bassi', 'NLD', 16, .12], ['Austria', 'AUT', 17, .12], ['Belgio', 'BEL', 18, .12], ['Finlandia', 'FIN', 19, .12], ['Portogallo', 'PRT', 14, .15], ['Irlanda', 'IRL', 15, .12], ['Svezia', 'SWE', 20, .15], ['Norvegia', 'NOR', 21, .15],
      ['Danimarca', 'DNK', 22, .15], ['Polonia', 'POL', 23, .25], ['Cina', 'CHN', 24, .25], ['Corea del Sud', 'KOR', 25, .22], ['Messico', 'MEX', 26, .30], ['Sudafrica', 'ZAF', 27, .35]];
    for (const [n, t, c, ter] of NB) P('Governativi ' + n, t + 'GOV', ter, gov([c]), 'Titoli di Stato: ' + n, 0);
    const GR = [['Governativi Euro Core', 'EUCORE', [1, 16, 17, 19, 18], .12, 'Germania, Paesi Bassi, Austria, Finlandia e Belgio'], ['Governativi Euro Periferici', 'EUPER', [0, 3, 14, 15], .15, 'Italia, Spagna, Portogallo e Irlanda'], ['Governativi Euro Tutti', 'EUALL', [0, 1, 2, 3, 14, 15, 16, 17, 18, 19], .12, 'Tutta l\'area euro'],
      ['Governativi Nordici', 'NORDGV', [20, 21, 22], .18, 'Svezia, Norvegia e Danimarca'], ['Governativi Asia', 'ASIAGV', [24, 25], .25, 'Cina e Corea del Sud'], ['Governativi Emergenti', 'EMGOVT', [23, 24, 25, 26, 27], .30, 'Polonia, Cina, Corea, Messico e Sudafrica']];
    for (const [n, t, c, ter, d] of GR) { P(n, t, ter, gov(c), 'Titoli di Stato: ' + d, 0); P(n, t + 'D', ter, gov(c), 'Titoli di Stato: ' + d + '. Distribuisce i proventi', 2); }
    Z.forEach((d, k) => { if (z < M.RANGE.Z3[1] && !have.has(d[1])) { have.add(d[1]); const f = this.mkFund(z++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 19 + 11) % 63 }); if (d[5]) { f.dist = d[5]; f.acc = 0; f.dper = Math.round(252 / d[5]); f.dph = (f.gid * 7) % f.dper; f.trh = new Float32Array(253).fill(100); f.paid = 0; } } });
    this.rng = sv; }
  // settimo blocco (ext 9): altri fondi attivi (azionari globali, obbligazionari di Stato, settoriali, ciclo di vita) e molti più fondi a cedola
  if (this.ext >= 9) { const sv = this.rng, r9 = new M.Rng(this.seed ^ 0x6B1F42D3); this.rng = r9; let z = M.RANGE.Z4[0]; const used = new Set(this.funds.map(f => f.tk));
    const EU = [0, 1, 2, 3], corp = { cls: 'b', corp: 1, hy: 0 }, hyr = { cls: 'b', corp: 1, hy: 1 }, bondEU = { cls: 'b', ct: EU, tn: [5, 10] };
    const dv = (u, v, n) => Object.assign({ u, n, by: 'div', wt: 'sqrt' }, v === undefined ? {} : { v }), eq = (by, n) => ({ u: 'all', n, by, tilt: .5 }), sec = (v, n, by) => ({ u: 'sec', v, n, by: by || 'cap', tilt: .6 });
    const mix = (e, b, c) => ({ mix: [{ w: e, rule: eq('cap', 40) }, { w: b, rule: { cls: 'b', ct: EU } }, { w: c, rule: corp }] });
    const S = [ // [stile, regola, TER, distribuzione (0 = accumulo), esemplari]
      ['Azionario Globale Blend', eq('cap', 60), 1.6, 0, 3], ['Azionario Globale Crescita', eq('gro', 40), 1.8, 0, 2], ['Azionario Globale Valore', eq('div', 40), 1.7, 0, 2], ['Azionario Globale Momentum', eq('mom', 40), 1.9, 0, 2],
      ['Obbligazionario Euro Governativo', bondEU, .9, 0, 3], ['Obbligazionario Euro Breve Termine', { cls: 'b', ct: EU, tn: [2, 3] }, .7, 0, 2], ['Obbligazionario Euro Core', { cls: 'b', ct: [1, 16, 17, 19, 18] }, .9, 0, 2], ['Obbligazionario Euro Periferici', { cls: 'b', ct: [0, 3, 14, 15] }, 1.1, 0, 2],
      ['Obbligazionario Nordico', { cls: 'b', ct: [20, 21, 22] }, 1.0, 0, 1], ['Obbligazionario Asia Governativo', { cls: 'b', ct: [24, 25] }, 1.5, 0, 1], ['Obbligazionario Emergenti Governativo', { cls: 'b', ct: [23, 24, 25, 26, 27] }, 1.6, 0, 2], ['Obbligazionario Globale Governativo', { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] }, 1.0, 0, 2],
      ['Obbligazionario Corporate Alta Qualità', { cls: 'b', corp: 1, hy: 0, rat: ['AAA', 'AA', 'A'] }, 1.0, 0, 2],
      ['Semiconduttori e Intelligenza Artificiale', sec(0, 25, 'mom'), 2.1, 0, 2], ['Cybersicurezza', sec(0, 20, 'gro'), 2.0, 0, 1], ['Beni di Lusso', sec(5, 20, 'gro'), 1.9, 0, 1], ['Banche e Assicurazioni', sec(1, 25), 1.8, 0, 1], ['Industria e Difesa', sec(6, 25), 1.8, 0, 1], ['Transizione Energetica', sec(8, 25, 'gro'), 1.9, 0, 1],
      ['Bilanciato 30/70', mix(.3, .45, .25), 1.2, 0, 2], ['Bilanciato 60/40', mix(.6, .25, .15), 1.5, 0, 2], ['Bilanciato 80/20', mix(.8, .1, .1), 1.7, 0, 2],
      ['Obiettivo 2030', mix(.35, .45, .2), 1.2, 0, 1], ['Obiettivo 2040', mix(.6, .25, .15), 1.4, 0, 1], ['Obiettivo 2050', mix(.85, .1, .05), 1.6, 0, 1], ['Total Return Prudente', { mix: [{ w: .15, rule: eq('mom', 30) }, { w: .55, rule: bondEU }, { w: .3, rule: { cash: true } }] }, 1.3, 0, 2],
      ['Azionario Globale Reddito Mensile', dv('all', undefined, 60), 1.7, 12, 2], ['Dividendi Stati Uniti Mensile', dv('reg', 2, 50), 1.6, 12, 2], ['Dividendi Asia Mensile', dv('reg', 3, 40), 1.9, 12, 1], ['Dividendi Emergenti Mensile', dv('reg', 4, 40), 2.0, 12, 1],
      ['Immobiliare Mensile', dv('sec', 9, 25), 1.8, 12, 1], ['Utility Mensile', dv('sec', 8, 25), 1.6, 12, 1], ['Corporate IG Cedola Mensile', corp, 1.1, 12, 2], ['Emergenti Governativo Cedola Mensile', { cls: 'b', ct: [23, 24, 25, 26, 27] }, 1.6, 12, 2],
      ['Bilanciato Reddito 30/70 Mensile', { mix: [{ w: .3, rule: dv('all', undefined, 50) }, { w: .45, rule: { cls: 'b', ct: EU } }, { w: .25, rule: corp }] }, 1.3, 12, 2], ['Multi-Asset Reddito Mensile', { mix: [{ w: .3, rule: dv('all', undefined, 40) }, { w: .3, rule: corp }, { w: .2, rule: hyr }, { w: .2, rule: { cls: 'b', ct: EU } }] }, 1.6, 12, 2],
      ['Obbligazionario Euro Governativo Cedola', bondEU, .9, 4, 2], ['Obbligazionario Euro Core Cedola', { cls: 'b', ct: [1, 16, 17, 19, 18] }, .9, 2, 1], ['Dividendi Globale Trimestrale', dv('all', undefined, 60), 1.6, 4, 2], ['Dividendi Europa Trimestrale', dv('reg', 1, 40), 1.6, 4, 1],
      ['Azionario Globale Cedola Semestrale', eq('div', 50), 1.7, 2, 1], ['Obbligazionario Globale Cedola Semestrale', { cls: 'b', ct: [0, 1, 2, 3, 4, 5, 8, 9, 10, 11] }, 1.0, 2, 1]];
    const BR = r9.shuffle(['Alba', 'Brenta', 'Corallo', 'Dorsale', 'Estuario', 'Faro', 'Gemma', 'Horizon Italia', 'Isola Verde', 'Lario', 'Meridiana', 'Nivalis', 'Orizzonte', 'Pegaso', 'Quadrifoglio', 'Rialto', 'Sirio', 'Tevere', 'Ulisse', 'Vesta']);
    let k = 0;
    for (const st of S) { for (let j = 0; j < st[4]; j++, k++) { if (z >= M.RANGE.Z4[1]) break; const br = BR[(k * 7 + j * 3) % BR.length]; let tk = ('G' + br.replace(/[^A-Za-z]/g, '').slice(0, 3) + st[0].replace(/[^A-Za-z]/g, '').slice(0, 3)).toUpperCase(), q = 0; while (used.has(tk + (q || ''))) q++; tk += (q || ''); used.add(tk);
      const alpha = r9.c(.12) ? r9.r(1.5, 3.5) : r9.nc() * 1.4 - .4;
      const f = this.mkFund(z++, { kind: 'm', name: br + ' ' + st[0], tk, ter: st[2] + r9.r(-.2, .3), alpha, noise: .0007, rule: st[1], desc: st[3] ? 'Fondo comune gestito attivamente, a distribuzione dei proventi' : 'Fondo comune gestito attivamente', rbOff: (k * 13 + 5) % 63, style: st[0] });
      if (st[3]) { f.dist = st[3]; f.acc = 0; f.dper = Math.round(252 / f.dist); f.dph = (f.gid * 7) % f.dper; f.trh = new Float32Array(253).fill(100); f.paid = 0; } } }
    this.rng = sv; }
  // ext 13: ETF sugli indici dei Paesi nuovi, ETF obbligazionari governativi e panieri regionali
  if (this.ext >= 13) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x2D91B7E5); let z = M.RANGE.Z7[0]; const Z = [], have = new Set(this.funds.map(f => f.tk));
    for (const x of M.IDX_NEW) Z.push(['ETF ' + x.n, 'X' + x.k.toUpperCase().slice(0, 5), +(.18 + .05 * (x.i % 4) + (x.reg === 4 ? .2 : .08)).toFixed(2), { u: 'ex', ex: x.exi, n: x.top, from: 0, by: 'cap', wt: x.wt }, 'Replica l\'indice ' + x.n + ' (' + x.cty + ')']);
    const ci = n => M.CT.findIndex(c => c.n === n), gov = (ct, tn) => Object.assign({ cls: 'b', ct }, tn ? { tn } : {});
    for (let k = M.NCT_B; k < M.CT.length; k++) { const c = M.CT[k]; Z.push(['Governativi ' + c.n, c.tkc + 'GOV', +(.25 + (k % 4) * .05 + (c.base > 2 ? .15 : 0)).toFixed(2), gov([k]), 'Titoli di Stato: ' + c.n]); }
    const GB = (nm, tk, names, ter, d) => Z.push([nm, tk, ter, gov(names.map(ci).filter(i => i >= 0)), 'Titoli di Stato: ' + d]);
    GB('Governativi Sud-Est asiatico', 'SEAGOV', ['Thailandia', 'Malesia', 'Indonesia', 'Filippine', 'Vietnam'], .35, 'Thailandia, Malesia, Indonesia, Filippine e Vietnam');
    GB('Governativi Golfo', 'GCCGOV', ['Emirati Arabi Uniti', 'Qatar'], .30, 'Emirati e Qatar');
    GB('Governativi Europa Orientale', 'CEEGOV', ['Repubblica Ceca', 'Ungheria', 'Romania', 'Polonia'], .32, 'Cechia, Ungheria, Romania e Polonia');
    GB('Governativi Balcani', 'BLKGOV', ['Croazia', 'Slovenia', 'Bulgaria', 'Serbia'], .40, 'Croazia, Slovenia, Bulgaria e Serbia');
    GB('Governativi America Latina', 'LATGOV', ['Cile', 'Colombia', 'Brasile', 'Messico'], .38, 'Cile, Colombia, Brasile e Messico');
    GB('Governativi Medio Oriente e Africa', 'MEAGOV', ['Israele', 'Egitto', 'Sudafrica'], .42, 'Israele, Egitto e Sudafrica');
    GB('Governativi Emergenti Asia', 'EMAGOV', ['Cina', 'Corea del Sud', 'Indonesia', 'Malesia', 'Thailandia', 'Filippine', 'Vietnam'], .32, 'Asia emergente');
    Z.forEach((d, k) => { if (z < M.RANGE.Z7[1] && !have.has(d[1]) && (d[3].ct ? d[3].ct.length : 1)) { have.add(d[1]); this.mkFund(z++, { kind: 'e', name: d[0], tk: d[1], ter: d[2], rule: d[3], desc: d[4], noise: 0, rbOff: (k * 23 + 5) % 63 }); } });
    this.rng = sv; }
  // ext 14: ETF sugli indici larghi (mid/small cap, composite, regionali, mondo)
  if (this.ext >= 14) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x51C3A9D7); let z = M.RANGE.Z8[0]; const have = new Set(this.funds.map(f => f.tk));
    (this.ext >= 34 ? M.IDX_NEW2.concat(M.IDX_NEW3) : M.IDX_NEW2).forEach((x, k) => { const tk = 'Y' + x.k.toUpperCase().slice(0, 6); if (z < M.RANGE.Z8[1] && !have.has(tk)) { have.add(tk); this.mkFund(z++, { kind: 'e', name: 'ETF ' + x.n, tk, ter: +(.12 + .05 * (k % 4) + (x.reg === 4 ? .2 : x.reg === 3 ? .1 : 0) + (x.from ? .08 : 0)).toFixed(2), rule: { u: 'ex', ex: x.exi, n: x.top, from: x.from || 0, by: 'cap', wt: x.wt }, desc: 'Replica l\'indice ' + x.n + ' (' + x.cty + ')', noise: 0, rbOff: (k * 19 + 7) % 63 }); } });
    this.rng = sv; }
  // ext 43: ETF a leva e inversi (Z7, posti 100-139). Usano un generatore proprio: il resto del mondo non cambia
  if (this.ext >= 43) { const sv = this.rng; this.rng = new M.Rng(this.seed ^ 0x7E1A5C03); let z = M.RANGE.Z7[0] + 100; const have = new Set(this.funds.map(f => f.tk));
    for (const [ab, nm, rule, levs] of M.LEVDEF) for (const lev of levs) { const tk = ab + (lev === 2 ? '2X' : lev === 3 ? '3X' : lev === -1 ? 'INV' : 'INV2'); if (z >= M.RANGE.Z7[0] + 140 || have.has(tk)) continue; have.add(tk);
      const lb = lev > 0 ? lev + 'x Leva' : 'Inverso ' + String(lev).replace('-', '−') + 'x', ter = lev === 2 ? .65 : lev === 3 ? .95 : lev === -1 ? .75 : .95;
      const f = this.mkFund(z++, { kind: 'e', name: 'ETF ' + nm + ' ' + lb, tk, ter, rule: JSON.parse(JSON.stringify(rule)), desc: (lev > 0 ? 'Replica ' + lev + ' volte' : 'Replica ' + (lev === -1 ? 'l\'opposto' : 'il doppio dell\'opposto')) + ' il rendimento giornaliero di: ' + nm.toLowerCase() + '. La leva si riazzera ogni giorno: in un mercato laterale e volatile perde valore anche se l\'indice torna al punto di partenza. Solo per chi sa quello che fa.', noise: 0, rbOff: (z * 13 + 5) % 63 }); f.lev = lev; }
    this.rng = sv; }
  this.fundEv = []; if (this.ext >= 10 && this.initMkt10) this.initMkt10();
};
W.stepFund = function (f) {
  const TR = this.TR, mem = f.mem, w = f.w; let R = 0;
  for (let j = 0; j < mem.length; j++) R += w[j] * TR[mem[j]];
  const rc = this.cashRet; R += f.cashW * rc;
  let Rx = R; if (f.lev && this.ext >= 43) Rx = f.lev * R + (1 - f.lev) * rc - Math.abs(f.lev - 1) * .004 / 252; /* prodotti a leva e inversi: la leva si riazzera ogni giorno (perdono valore nei mercati laterali), con costo di finanziamento */ else if (this.ext >= 21 && f.prod === 'gs') { f.sm = (f.sm || 0) + (R - (f.sm || 0)) / 126; Rx = f.sm; } else if (this.ext >= 23 && f.prod === 'peq') { f.sm = (f.sm || 0) + (R - (f.sm || 0)) / 100; Rx = f.sm; } // private equity: valutazioni a stima, aggiornate con ritardo di qualche trimestre // gestione separata: rendimento retrocesso lentamente (valutazione al costo storico)
  let nr = Rx - f.ter / 100 / 252 + f.alpha / 100 / 252 + (f.noise && !(this.ext >= 21 && f.prod === 'gs') && !(this.ext >= 23 && f.prod === 'peq') ? f.noise * (f.m10 ? this.rngF.nc() : this.rng.nc()) : 0);
  if (f.lev && this.ext >= 43 && nr < -.9) nr = -.9; // in un giorno non si perde più del 90%
  if (this.ext >= 28 && f.owner === 'sys' && f.noise > 0 && f.prod !== 'gs' && f.prod !== 'peq') { f.a2 = (f.a2 || 0) * (1 - 1 / 504) + .126 * (f.m10 ? this.rngF.nc() : this.rng.nc()); nr += f.a2 / 100 / 252; } // extra rendimento che si esaurisce: i migliori di un periodo tendono a rientrare nella media
  if (this.ext >= 23) {
    if (f.prod === 'fp') nr *= .82; // i rendimenti dei fondi pensione sono netti dell'imposta sostitutiva (20%, 12,5% sui titoli di Stato)
    if (f.pf > 0) { const g1 = f.gid; if (f.hwm === undefined) f.hwm = this.PX[g1]; f.hwm *= 1 + (f.hr || 0) / 252; const p1 = this.PX[g1] * (1 + nr); if (p1 > f.hwm) { const p2 = p1 - f.pf * (p1 - f.hwm); nr = p2 / this.PX[g1] - 1; f.hwm = p2; } } // commissione di performance/carry: solo sopra il massimo storico (e l'eventuale rendimento minimo)
  }
  if (this.ext >= 21) {
    if (f.prod === 'gs') { f.gap = 0; if (nr < 0) { f.gap = -nr; nr = 0; } } // minimo garantito: l'eventuale differenza la paga la compagnia
    if (f.gar) { const g0 = f.gid; if (f.gfl === undefined) f.gfl = this.PX[g0]; const p1 = this.PX[g0] * (1 + nr); if (p1 < f.gfl) nr = f.gfl / this.PX[g0] - 1; else if (this.day % 252 === 0) f.gfl = Math.max(f.gfl, .9 * p1); } // comparto garantito: il capitale consolidato non scende sotto il livello garantito
  }
  if (f.repl === 'S' && f.cp >= 0 && this.alive[f.cp] && this.day % 21 === 0 && !f.cpSt) { const hh = this.hiLo(f.cp, 252); if (hh && this.PX[f.cp] < .35 * hh[1]) { nr -= .04; f.cpSt = this.day; } } else if (f.cpSt && this.day - f.cpSt > 126) f.cpSt = 0; // banca in grave difficoltà: svalutazione del contratto
  if (f.cp >= 0 && f.repl === 'S' && !this.alive[f.cp]) { // la banca controparte dello swap è fallita: perdita una tantum e nuova controparte
    const loss = .15 + .25 * M.hu(this.seed + 777, f.gid, this.day); nr -= loss; f.cpHit = this.day; f.cpLoss = loss; f.cpOld = f.cp; f.cp = this.pickBank(new M.Rng((this.seed ^ f.gid) + this.day), f.cp); }
  const k = 1 / (1 + R);
  for (let j = 0; j < mem.length; j++) w[j] *= (1 + TR[mem[j]]) * k;
  f.cashW *= (1 + rc) * k;
  const g = f.gid; TR[g] = nr; this.PX[g] *= (1 + nr);
  if (f.dist) { // fondo a distribuzione: incassa dividendi e cedole dei titoli e li stacca ai quotisti
    this.DIV[g] = 0; this.TI[g] *= (1 + nr); let inc = 0; const DV = this.DIV, CP = this.CPN, PXs = this.PX;
    for (let j = 0; j < mem.length; j++) { const m = mem[j]; const x = DV[m] > 0 ? DV[m] / (PXs[m] + DV[m]) : CP[m] > 0 ? CP[m] / Math.max(1e-9, PXs[m]) : 0; if (x > 0) inc += w[j] * x; }
    f.acc += inc; const d = this.day;
    if (d > 0 && (d + f.dph) % f.dper === 0 && f.acc > 0) { const amt = Math.min(f.acc, .06 / f.dist * 1.5) * this.PX[g]; this.PX[g] -= amt; this.DIV[g] = amt; f.paid += amt; f.acc = Math.max(0, f.acc - amt / (this.PX[g] + amt)); f.lastDiv = amt; f.lastDay = d; }
    f.trh[d % 253] = this.TI[g];
  } else this.TI[g] = this.PX[g];
  return nr;
};
/* tracking error annuo (std delle differenze giornaliere fondo - indice) e differenza di rendimento sugli ultimi n giorni */
W.trackErr = function (f, nmax) {
  if (!f.repl || f.tix === undefined || f.lev) return null; const L = M.L, dd = this.ext >= 14 ? this.day - 1 : this.day, n = Math.min(nmax || 252, dd - f.born); if (n < 40) return null;
  let a = this.H[f.gid * L + ((dd - n) % L)], b = this.H[f.tix * L + ((dd - n) % L)], s1 = 0, s2 = 0, c = 0, cum = 1; const g = f.gid, x = f.tix;
  for (let t = dd - n + 1; t <= dd; t++) { const va = this.H[g * L + (t % L)], vb = this.H[x * L + (t % L)], ra = va / a - 1, rb = vb / b - 1; if (!isFinite(ra) || !isFinite(rb) || !(a > 0) || !(b > 0)) { if (va > 0) a = va; if (vb > 0) b = vb; continue; } a = va; b = vb; const q = ra - rb; s1 += q; s2 += q * q; c++; cum *= (1 + ra) / (1 + rb); }
  if (c < 30) return null; const m = s1 / c; return { te: Math.sqrt(Math.max(0, s2 / c - m * m)) * 15.87, diff: cum - 1, n };
};
/* le stelle "di mondo" (starsW) si calcolano senza i prodotti del giocatore: chiusure/fusioni dei fondi di sistema non devono dipendere da lui, altrimenti la ricarica di un salvataggio rigioca un mercato diverso */
W.rateFunds = function () { for (const f of this.funds) if (f.starsW !== undefined) f.stars = f.starsW; this.rateFundsRun(true); for (const f of this.funds) f.starsW = f.stars; this.rateFundsRun(false); };
W.rateFundsRun = function (sysOnly) {
  const d = this.day, L = M.L, dd = this.ext >= 14 ? d - 1 : d; // dall'ext 14 si usa l'ultimo giorno già registrato (prima l'ultima barra era vuota e le stelle risultavano casuali)
  const groups = { e: [], m: [] };
  const all = this.funds.filter(f => f.kind !== 'i' && d - f.born >= 126 && (!sysOnly || f.owner !== 'player'));
  for (const f of all) {
    const n = Math.min(252, dd - f.born); let s1 = 0, s2 = 0, c = 0; let prev = this.H[f.gid * L + ((dd - n) % L)];
    for (let t = dd - n + 1; t <= dd; t++) { const v = this.H[f.gid * L + (t % L)]; const rr = v / prev - 1; if (!isFinite(rr) || !(prev > 0)) { if (v > 0) prev = v; continue; } prev = v; s1 += rr; s2 += rr * rr; c++; }
    c = c || 1; const mu = s1 / c, sd = Math.sqrt(Math.max(1e-12, s2 / c - mu * mu));
    f._sh = (mu * 252) / (sd * 15.87); f._vol = sd * 15.87; { let q1 = 0, q2 = 0, qc = 0, pp = this.H[f.gid * L + ((dd - 64) % L)]; for (let t = dd - 63; t <= dd; t++) { const v = this.H[f.gid * L + (t % L)], r = v / pp - 1; if (!isFinite(r) || !(pp > 0)) { if (v > 0) pp = v; continue; } pp = v; q1 += r; q2 += r * r; qc++; } qc = qc || 1; f._v64 = Math.sqrt(Math.max(1e-12, q2 / qc - (q1 / qc) ** 2)) * 15.87; } f._rv = Math.sqrt(f._vol * f._v64); f._pen = f.riskT === undefined || f.riskT === null ? 0 : M.riskPen(f._rv, f.riskT); if (f.repl) { const T = this.trackErr(f); f._te = T ? T.te : 0; f._pen += Math.min(.35, f._te * 10); }
    if (this.ext >= 13) { // ext>=13: orizzonte fino a 3 anni (1a 50%, 3a 30%, 6 mesi 20%), media mobile per evitare stelle ballerine
      const sh = (k) => { const m = Math.min(k, dd - f.born); if (m < 60) return null; let a1 = 0, a2 = 0, pv = this.H[f.gid * L + ((dd - m) % L)]; let cn = 0; for (let t = dd - m + 1; t <= dd; t++) { const v = this.H[f.gid * L + (t % L)], r = v / pv - 1; if (!isFinite(r) || !(pv > 0)) { if (v > 0) pv = v; continue; } pv = v; a1 += r; a2 += r * r; cn++; } cn = cn || 1; const mm = a1 / cn, s = Math.sqrt(Math.max(1e-12, a2 / cn - mm * mm)); return (mm * 252) / (s * 15.87); };
      const s6 = sh(126), s1 = sh(252), s3 = sh(756); let num = 0, den = 0; if (s6 !== null) { num += .2 * s6; den += .2; } if (s1 !== null) { num += .5 * s1; den += .5; } if (s3 !== null && d - f.born >= 400) { num += .3 * s3; den += .3; }
      const cur = den ? num / den : f._sh; f._sh = f._shs === undefined ? cur : (this.ext >= 14 ? .85 : .7) * f._shs + (this.ext >= 14 ? .15 : .3) * cur; if (!sysOnly) f._shs = f._sh; }
    (groups[f.kind] || groups.e).push(f);
  }
  { const sy = all.filter(f => f.owner !== 'player'), med = k => { const a = sy.map(f => f[k]).filter(x => x > 0).sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)] : 0; }, m1 = med('_vol'), m2 = med('_v64'); if (m1 > 0) { this.refV = this.refV === undefined ? m1 : .7 * this.refV + .3 * m1; this.refV64 = this.refV64 === undefined ? (m2 || m1) : .7 * this.refV64 + .3 * (m2 || m1); M.refV = this.refV; M.refV64 = this.refV64; } }
  if (this.ext >= 14) { // ext>=14: il giudizio confronta fondi con la stessa esposizione (stesso indice/area/settore) e premia i costi bassi
    const sig = f => { const r = f.rule || {}; return (f.kind) + '|' + (r.mix ? 'mix' : r.cash ? 'cash' : (r.cls || '') + (r.corp ? 'c' : '') + '|' + (r.u || '') + ':' + JSON.stringify(r.ex || r.reg || r.sec || r.ct || '') + ':' + (r.wt || '') + (r.by || '')); };
    const gS = new Map(), gK = new Map(); for (const f of all) { const s = sig(f), k = f.kind + ':' + M.fundKind(f); (gS.get(s) || gS.set(s, []).get(s)).push(f); (gK.get(k) || gK.set(k, []).get(k)).push(f); }
    const mean = a => a.reduce((x, f) => x + f._sh, 0) / a.length;
    for (const f of all) { const gs = gS.get(sig(f)), gk = gK.get(f.kind + ':' + M.fundKind(f)); const base = gs.length >= 3 ? mean(gs) : mean(gk); const wgt = gs.length >= 3 ? 1 : .5; f._sc = (f._sh - wgt * base) - (f.ter || 0) * .6; }
  }
  if (this.ext >= 7) { // ext>=7: le stelle si confrontano tra strumenti simili (stesso tipo, stessa distribuzione), non tra ETF azionari, bond, oro e monetario insieme
    const pe = {}; for (const k in groups) for (const f of groups[k]) { const key = k + ':' + (k === 'm' ? M.fundGroup(f) + (f.prod && f.prod !== 'fc' ? f.prod : '') : M.fundKind(f) === 'Azionario globale' ? 'Azionario paese' : M.fundKind(f)) + ':' + (f.dist ? 'd' : 'a'); (pe[key] = pe[key] || []).push(f); }
    for (const key in pe) { const arr = pe[key].slice().sort((a, b) => (this.ext >= 14 ? (a._sc - (a._pen || 0)) - (b._sc - (b._pen || 0)) : (a._sh - (a._pen || 0)) - (b._sh - (b._pen || 0))) || a.gid - b.gid); arr.forEach((f, i) => { if (arr.length < (this.ext >= 13 ? 8 : 6)) { f.stars = 3; return; } const p = (i + .5) / arr.length; if (this.ext >= 14 && f._rt) { const E = [0, .1, .325, .675, .9, 1], b = f.stars - 1; if (p > E[b] - .05 && p < E[b + 1] + .05) { f._rt = 1; return; } } f._rt = 1; f.stars = this.ext >= 13 ? (p > .9 ? 5 : p > .675 ? 4 : p > .325 ? 3 : p > .1 ? 2 : 1) : (p > .9 ? 5 : p > .65 ? 4 : p > .35 ? 3 : p > .1 ? 2 : 1); }); }
    return;
  }
  for (const k in groups) {
    const arr = groups[k].slice().sort((a, b) => (a._sh - (a._pen || 0)) - (b._sh - (b._pen || 0)));
    arr.forEach((f, i) => { const p = (i + .5) / arr.length; f.stars = p > .9 ? 5 : p > .65 ? 4 : p > .35 ? 3 : p > .1 ? 2 : 1; });
  }
};

/* ---------- storico ---------- */
W.recHist = function () { const L = M.L, d = this.day, H = this.H, PX = this.PX, g = this.gids; const p = d % L; for (let k = 0; k < g.length; k++) { const x = g[k]; H[x * L + p] = PX[x]; } };
W.series = function (g, n) {
  const L = M.L, d = this.day; const st = Math.max(0, d - n + 1, d - L + 1); const out = [], dt = [];
  for (let t = st; t <= d; t++) { const v = this.H[g * L + (t % L)]; if (v === v) { out.push(v); dt.push(this.dates[t]); } }
  return { v: out, d: dt };
};
W.ret = function (g, n) {
  const L = M.L, d = this.day; const t = Math.max(0, d - n, d - L + 1); let v0 = this.H[g * L + (t % L)];
  if (!(v0 === v0)) { v0 = this.PX[g]; }
  return this.PX[g] / v0 - 1;
};
W.hiLo = function (g, n) {
  const L = M.L, d = this.day; const st = Math.max(0, d - n + 1, d - L + 1); let hi = -1e18, lo = 1e18;
  for (let t = st; t <= d; t++) { const v = this.H[g * L + (t % L)]; if (v === v) { if (v > hi) hi = v; if (v < lo) lo = v; } }
  return [lo, hi];
};

/* ---------- eventi futuri (scritti con anticipo) ---------- */
W.pushEv = function (e) { let k = this.evq.length; this.evq.push(e); while (k > this.evPtr && this.evq[k - 1].day > e.day) { this.evq[k] = this.evq[k - 1]; k--; } this.evq[k] = e; };
W.genEvents = function (t) {
  const r = this.rng, td = t + EV_K;
  const types = [
    ['ma', .004, () => r.r(.18, .42)], ['warn', .012, () => -r.r(.07, .25)], ['upg', .03, () => r.r(.03, .07)], ['dng', .03, () => -r.r(.03, .07)],
    ['contract', .015, () => r.r(.05, .12)], ['scandal', .005, () => -r.r(.10, .30)]
  ];
  const aliveN = M.NS;
  const taken = new Set();
  for (const [kind, rate, f] of types) {
    const n = r.poisson(rate * aliveN / 252);
    for (let j = 0; j < n; j++) {
      const i = r.i(M.NS); if (!this.alive[i] || taken.has(i)) continue; taken.add(i);
      const pct = f(); const e = { day: td, gid: i, kind, pct }; this.pushEv(e); this.maybeRumor(e, t); if (kind === 'ma') this.maSaga(e);
    }
  }
  if (this.ext >= 19 && this.reg === 2 && r.u() < .012) { // crisi bancaria: una banca in difficoltà fallisce
    let best = -1, bs = 9; for (let k = 0; k < 40; k++) { const i = r.i(M.NS); if (!this.alive[i] || taken.has(i) || this.sec[i] !== 1 || this.sub[i] !== 0) continue; const q = this.PX[i] / (this.epn[i] * this.peT[i] * this.vf); if (q < bs) { bs = q; best = i; } }
    if (best >= 0) { taken.add(best); const e = { day: td, gid: best, kind: 'bankr', pct: -.97, dead: 1 }; this.pushEv(e); this.maybeRumor(e, t); }
  }
  { // fallimenti
    const n = r.poisson((this.ext >= 51 ? .0003 : .0012) * aliveN / 252); /* ext 51: quasi tutti i fallimenti nascono da crisi vere (profQ) */
    for (let j = 0; j < n; j++) {
      let best = -1, bs = 9; for (let k = 0; k < 8; k++) { const i = r.i(M.NS); if (!this.alive[i] || taken.has(i)) continue; const q = this.PX[i] / (this.epn[i] * this.peT[i] * this.vf); if (q < bs) { bs = q; best = i; } }
      if (best >= 0 && bs < .95) { taken.add(best); const e = { day: td, gid: best, kind: 'bankr', pct: -.97, dead: 1 }; this.pushEv(e); this.maybeRumor(e, t); }
    }
  }
  // crypto
  const ctypes = [['hack', .25, () => -r.r(.15, .4), 0], ['listing', .35, () => r.r(.08, .25), 0], ['etf', .10, () => r.r(.1, .3), 1], ['ban', .15, () => -r.r(.1, .3), 0], ['rug', .25, () => -r.r(.6, .92), 3]];
  for (const [kind, rate, f, tierReq] of ctypes) {
    const n = r.poisson(20 * rate / 252); if (this.sc && this.sc.noCrypto) continue;
    for (let j = 0; j < n; j++) { const k = r.i(20); const tier = this.xTier[k]; if (tierReq === 1 && tier !== 1) continue; if (tierReq === 3 && tier !== 3) continue; const e = { day: td, gid: M.RANGE.X[0] + k, kind, pct: f() }; this.pushEv(e); this.maybeRumor(e, t); }
  }
  // materie prime
  for (let k = 0; k < M.CM.length; k++) {
    if (r.u() < 1 / 252 * .5) { const e = { day: td, gid: M.RANGE.C[0] + k, kind: 'sup+', pct: r.r(.05, .16) }; this.pushEv(e); this.maybeRumor(e, t); }
    if (r.u() < 1 / 252 * .5) { const e = { day: td, gid: M.RANGE.C[0] + k, kind: 'sup-', pct: -r.r(.05, .16) }; this.pushEv(e); this.maybeRumor(e, t); }
  }
  // macro
  if (td % 31 === 0 && !this.lockMacro(td)) {
    const RGd = M.RG[this.reg]; const target = 2.0 + 1.0 * (this.infl - 2) + (RGd.pol * 1.0) + (this.gov ? this.gov.bce.h : 0);
    const diff = target - this.pol; let delta = 0;
    if (diff > .35) delta = diff > 1.2 ? .5 : .25; else if (diff < -.35) delta = diff < -2 ? -.75 : diff < -1.2 ? -.5 : -.25;
    if (r.u() < .15) delta = 0;
    if (this.pol + delta < 0) delta = -this.pol; if (this.pol + delta > 9) delta = 9 - this.pol;
    this.pushEv({ day: td, gid: -1, kind: 'rate', delta, pct: -.004 * delta / .25 + r.nc() * .0025 });
  }
  const lk = this.lockMacro(td);
  if (!lk && r.u() < 1.0 / 252) this.pushEv({ day: td, gid: -1, kind: 'shock', pct: -r.r(.015, .05), oil: r.r(.03, .12) });
  if (!lk && r.u() < .6 / 252) this.pushEv({ day: td, gid: -1, kind: 'boom', pct: r.r(.01, .025) });
  if (!lk && r.u() < .5 / 252) { const ci = r.p([0, 3, 6, 7]); this.pushEv({ day: td, gid: -2, kind: 'debt', ct: ci, add: r.r(1, 4) * (ci > 5 ? 1.6 : 1) }); }
  // voci false
  const nf = r.poisson(.3);
  for (let j = 0; j < nf; j++) { const i = r.i(M.NS); if (!this.alive[i]) continue; this.rumQ.push({ show: t + 1 + r.i(3), gid: i, dir: r.c(.5) ? 1 : -1, rel: r.u() < .5 ? 1 : r.u() < .6 ? 2 : 3, real: 0, str: 1 + r.i(2), evDay: -1 }); }
};
W.maybeRumor = function (e, t) {
  const r = this.rng; if (Math.abs(e.pct) < .06) return;
  if (!r.c(.55)) return;
  const show = e.day - 1 - r.i(3); if (show <= t) return;
  const u = r.u();
  this.rumQ.push({ show, gid: e.gid, dir: Math.sign(e.pct), rel: u < .15 ? 1 : u < .6 ? 2 : 3, real: 1, str: Math.abs(e.pct) > .2 ? 3 : Math.abs(e.pct) > .1 ? 2 : 1, evDay: e.day });
};
W.addNews = function (text, tone, gid, imp0) { gid = gid === undefined ? -1 : gid; let imp = imp0 || 3, ex = -1; if (gid >= 0) { if (gid < M.NS) { const c = this.capM ? this.capM(gid) : 0; imp = c > 40000 ? 3 : c > 5000 ? 2 : 1; ex = this.exch[gid]; } else imp = 2; } this.news.unshift({ day: this.day, text, tone: tone || 'mid', gid, imp, ex, cat: M.newsCat(text, gid) }); if (this.news.length > 1600) this.news.length = 1200; };
W.evText = function (e) {
  const nm = e.gid >= 0 && this.A[e.gid] ? this.A[e.gid].name : '';
  const pc = M.f.pct(e.pct, 0);
  switch (e.kind) {
    case 'ma': return e.byN ? nm + ': ' + e.byN + ' lancia un\'offerta pubblica di acquisto, premio ' + pc : nm + ': offerta pubblica di acquisto, premio ' + pc;
    case 'mraise': return nm + ': ' + e.byN + ' rilancia sull\'offerta di ' + e.toN + ' (' + pc + ')';
    case 'mwin': return nm + ': ' + e.byN + ' ottiene il controllo dopo l\'OPA (' + pc + ')';
    case 'mfail': return nm + ': l\'OPA di ' + e.byN + ' sfuma e il titolo ripiega (' + pc + ')';
    case 'warn': return nm + ' taglia le stime sugli utili (' + pc + ')';
    case 'upg': return 'Gli analisti alzano il rating su ' + nm + ' (' + pc + ')';
    case 'dng': return 'Gli analisti tagliano il rating su ' + nm + ' (' + pc + ')';
    case 'contract': return nm + ' si aggiudica una commessa importante (' + pc + ')';
    case 'scandal': return nm + ': indagine sulla governance (' + pc + ')';
    case 'bankr': return nm + ' dichiara fallimento';
    case 'resc': return nm + ': accordo con i creditori, evitato il fallimento (' + pc + ')';
    case 'hack': return nm + ': attacco al protocollo (' + pc + ')';
    case 'listing': return nm + ' arriva sui grandi exchange (' + pc + ')';
    case 'etf': return 'Via libera regolatorio ai prodotti su ' + nm + ' (' + pc + ')';
    case 'ban': return 'Stretta normativa su ' + nm + ' (' + pc + ')';
    case 'rug': return nm + ': i fondatori svuotano la liquidità (' + pc + ')';
    case 'sup+': return 'Tensioni sull\'offerta: ' + nm + ' in rialzo (' + pc + ')';
    case 'sup-': return 'Eccesso di offerta: ' + nm + ' in calo (' + pc + ')';
    case 'rate': return e.delta === 0 ? 'BCE: tassi invariati al ' + M.f.n2(this.pol) + '%' : 'BCE: tassi ' + (e.delta > 0 ? 'alzati' : 'tagliati') + ' di ' + M.f.n2(Math.abs(e.delta)) + ' punti, ora al ' + M.f.n2(this.pol) + '%';
    case 'shock': return 'Tensioni geopolitiche: i mercati scendono (' + pc + '), petrolio in rialzo';
    case 'boom': return 'Ondata di ottimismo sui mercati (' + pc + ')';
    case 'debt': return 'Tensione sul debito: spread in allargamento (' + M.CT[e.ct].n + ')';
  }
  return nm;
};

/* ---------- passo giornaliero ---------- */
W.splitStock = function (i, rt) {
  const L = M.L, H = this.H, base = i * L; this.PX[i] /= rt; this.shares[i] *= rt; this.eps[i] /= rt; this.eps0[i] /= rt; if (this.epn !== this.eps) this.epn[i] /= rt;
  for (let t = 0; t < L; t++) { const v = H[base + t]; if (v === v) H[base + t] = v / rt; }
  for (const b of this.bonds) if (b.corp === i) b.pk /= rt;
  this.splitsToday.push({ g: i, r: rt }); if (this.capM(i) > 15000 || (i + this.day) % 9 === 0) this.addNews(this.A[i].name + ': frazionamento azionario ' + rt + ' per 1 (ogni azione diventa ' + rt + ')', 'mid', i);
};

/* ---------- scissioni (spin-off): un titolo riservato della stessa borsa diventa la nuova società ---------- */
const SPIN_NAMES = ['Next', 'Digital', 'Energia', 'Logistica', 'Healthcare', 'Retail', 'Infrastrutture', 'Capital', 'Industrial', 'Servizi', 'Tecnologie', 'Materiali'];
W.spinOff = function (i) {
  const e = M.EXCH[this.exch[i]], d = this.day, L = M.L, H = this.H; let c = -1;
  for (let k = e.s1 - 1; k >= e.s1 - (e.res || 0); k--) if (this.res[k] === 1 && !this.alive[k]) { c = k; break; }
  if (c < 0 || !this.alive[i]) return;
  const u = k => M.hu(this.seed ^ 0x77a3, i * 5 + k, d), fv = .12 + .25 * u(1), kk = [1, 1, 2, 5][(u(2) * 4) | 0], Po = this.PX[i];
  for (const nm of ['beta', 'gam', 'ivol', 'offs', 'pem', 'xv', 'gx', 'peT', 'gt', 'peB', 'pay']) if (this[nm]) this[nm][c] = this[nm][i];
  this.sec[c] = this.sec[i]; this.sub[c] = this.sub[i]; this.reg_[c] = this.reg_[i]; this.exch[c] = this.exch[i]; this.cur_[c] = this.cur_[i];
  this.shares[c] = this.shares[i] * kk; this.PX[c] = Po * fv / kk; this.eps[c] = this.eps[i] * fv / kk; this.eps0[c] = this.eps0[i] * fv / kk; this.TI[c] = 100; this.TR[c] = 0; this.DIV[c] = 0; this.pend[c] = 0; this.pdiv[c] = 0; if (this.epn !== this.eps) this.profSpin(i, c, fv, kk);
  for (let t = 0; t < L; t++) H[c * L + t] = NaN; H[c * L + (d % L)] = this.PX[c];
  const f1 = 1 - fv; this.PX[i] *= f1; this.eps[i] *= f1; this.eps0[i] *= f1; for (let t = 0; t < L; t++) { const v = H[i * L + t]; if (v === v) H[i * L + t] = v * f1; }
  if (this.epn !== this.eps) this.epn[i] *= f1;
  const pa = this.A[i], w0 = pa.name.split(' '), suf = w0.length > 2 ? w0[w0.length - 1] : '', base = w0[0];
  const nn = base + ' ' + SPIN_NAMES[(u(3) * SPIN_NAMES.length) | 0] + (suf ? ' ' + suf : ''); this.A[c].name = nn; this.A[c].tk = (pa.tk.slice(0, 3) + 'X').toUpperCase();
  this.alive[c] = 1; this.res[c] = 2; this.spun[i] = d; this._c = null;
  this.spinsToday.push({ g: i, c, fv, k: kk });
  this.addNews(pa.name + ': scissione di una divisione. Nasce ' + nn + ' quotata a ' + e.city + ': ' + (kk === 1 ? 'una azione nuova' : kk + ' azioni nuove') + ' ogni azione ' + pa.name + ' (il titolo madre perde il ' + Math.round(fv * 100) + '% di valore, ceduto alla nuova società)', 'mid', i);
};

/* ---------- acquisizioni: gli acquirenti sono i rivali controllati dal computer ---------- */
W.maBuyers = function () { if (!this._mab) { this._mab = this.rivals.filter(R => ['fnd', 'ins', 'hf', 'quant', 'val'].includes(R.arch)); if (this._mab.length < 2) this._mab = this.rivals.slice(); } return this._mab; };
W.maSaga = function (e) {
  if (this.ext < 19 || !this.rivals || !this.rivals.length) return;
  const B = this.maBuyers(), u = k => M.hu(this.seed ^ 0x3a11, e.gid * 7 + k, e.day), a = B[(u(1) * B.length) | 0];
  e.by = a.id; e.byN = a.name; let day = e.day, win = a;
  if (B.length > 1 && u(2) < .4) { let b = B[(u(3) * B.length) | 0]; if (b === a) b = B[(B.indexOf(a) + 1) % B.length]; day += 2 + ((u(4) * 3) | 0); this.pushEv({ day, gid: e.gid, kind: 'mraise', pct: .03 + .05 * u(5), by: b.id, byN: b.name, toN: a.name }); if (u(9) < .5) win = b; }
  day += 3 + ((u(7) * 4) | 0);
  if (u(6) < .65) this.pushEv({ day, gid: e.gid, kind: 'mwin', pct: .01 + .02 * u(8), byN: win.name });
  else this.pushEv({ day, gid: e.gid, kind: 'mfail', pct: -e.pct * .7, byN: win.name });
};

/* ---------- notizie specifiche per settore e legate ai dati del titolo ---------- */
W.sectorNews = function (i, nm, p, r) {
  const sk = M.SECT[this.sec[i]].k, T = {
    tec: [[() => nm + ' ' + p(['presenta un chip più efficiente', 'integra l\'intelligenza artificiale nei suoi prodotti', 'lancia un servizio cloud per le imprese', 'annuncia un grande ordine di data center']), r.r(.01, .06)], [() => nm + ' ' + p(['rimanda il lancio del nuovo modello', 'subisce un guasto ai server per ore', 'perde un ingegnere chiave a favore di un rivale']), -r.r(.01, .05)], [() => nm + ': ' + p(['la domanda di chip supera l\'offerta', 'gli ordini di software sono in accelerazione', 'cresce la spesa dei clienti in cloud']), r.r(.005, .035)], [() => nm + ' acquista una startup di sicurezza informatica per rafforzare l\'offerta', r.r(0, .03)]],
    fin: [[() => nm + ' ' + p(['chiude un trimestre record sui prestiti', 'migliora il margine di interesse', 'riduce i crediti deteriorati']), r.r(.01, .045)], [() => nm + ' ' + p(['accantona di più per crediti a rischio', 'vede calare le commissioni', 'finisce nel mirino della vigilanza per i controlli antiriciclaggio']), -r.r(.01, .05)], [() => nm + ': ' + p(['stress test superati con margine', 'rafforza il capitale con un\'emissione di bond', 'avvia un piano di digitalizzazione degli sportelli']), r.r(0, .03)]],
    san: [[() => nm + ' ' + p(['ottiene l\'approvazione per un nuovo farmaco', 'annuncia risultati positivi in fase tre', 'firma un accordo di licenza con una big pharma']), r.r(.015, .08)], [() => nm + ' ' + p(['vede respinto un farmaco dall\'autorità regolatoria', 'sospende uno studio clinico per effetti collaterali', 'perde un brevetto chiave']), -r.r(.03, .11)], [() => nm + ': ' + p(['ordini in crescita dagli ospedali', 'nuovo dispositivo medico in commercio', 'accordo con il sistema sanitario nazionale']), r.r(.005, .03)]],
    ene: [[() => nm + ' ' + p(['scopre un nuovo giacimento', 'avvia un parco eolico offshore', 'aumenta la produzione di gas', 'firma un contratto di fornitura di lungo termine']), r.r(.01, .05)], [() => nm + ' ' + p(['ferma una raffineria per manutenzione', 'subisce una fuga in un impianto', 'taglia gli investimenti per il calo dei margini']), -r.r(.01, .05)], [() => nm + ': ' + p(['i margini di raffinazione migliorano', 'cresce la domanda di carburanti', 'investimento in idrogeno e rinnovabili']), r.r(0, .03)]],
    cic: [[() => nm + ' ' + p(['apre decine di nuovi negozi', 'registra vendite record nel periodo dei saldi', 'lancia una linea molto richiesta']), r.r(.01, .05)], [() => nm + ' ' + p(['chiude punti vendita poco redditizi', 'vede calare le vendite online', 'ha scorte invendute e promozioni pesanti']), -r.r(.01, .05)], [() => nm + ': ' + p(['la fiducia dei consumatori aiuta gli acquisti', 'il turismo spinge i ricavi', 'accordo con una grande catena di distribuzione']), r.r(0, .03)]],
    dif: [[() => nm + ' ' + p(['alza i prezzi senza perdere clienti', 'rileva un marchio storico', 'registra volumi stabili nonostante l\'inflazione']), r.r(.005, .03)], [() => nm + ' ' + p(['richiama un lotto di prodotti', 'vede crescere il costo delle materie prime', 'perde quota di mercato verso i marchi privati']), -r.r(.01, .04)], [() => nm + ': ' + p(['dividendo confermato per il decimo anno', 'nuovo stabilimento per alimentari freschi', 'accordo con la grande distribuzione']), r.r(0, .02)]],
    ind: [[() => nm + ' ' + p(['vince una commessa per treni e infrastrutture', 'riceve ordini record per macchinari', 'consegna in anticipo un grande impianto']), r.r(.01, .05)], [() => nm + ' ' + p(['rinvia la consegna di un progetto', 'ha costi più alti sui materiali', 'perde una gara internazionale']), -r.r(.01, .05)], [() => nm + ': ' + p(['il portafoglio ordini sale ai massimi', 'investe in automazione e robotica', 'accordo con un gruppo della difesa']), r.r(0, .03)]],
    mat: [[() => nm + ' ' + p(['aumenta la produzione di rame', 'riavvia un altoforno', 'firma contratti di fornitura per batterie']), r.r(.01, .05)], [() => nm + ' ' + p(['ferma una miniera per sciopero', 'vede crollare il prezzo di un metallo', 'ha un incidente in uno stabilimento chimico']), -r.r(.015, .06)], [() => nm + ': ' + p(['domanda cinese in ripresa', 'nuove norme ambientali aumentano i costi', 'accordo di riciclo dei materiali']), r.r(-.01, .03)]],
    uti: [[() => nm + ' ' + p(['ottiene l\'aumento delle tariffe dall\'autorità', 'inaugura una centrale solare', 'firma un accordo per le reti elettriche']), r.r(.005, .03)], [() => nm + ' ' + p(['subisce un blackout in una grande città', 'viene colpita da un tetto ai prezzi', 'vede salire il costo del gas']), -r.r(.01, .04)], [() => nm + ': ' + p(['investimento da miliardi nelle reti', 'dividendo sostenuto dalla generazione di cassa', 'acquisto di impianti rinnovabili']), r.r(0, .02)]],
    imm: [[() => nm + ' ' + p(['cede un portafoglio di uffici a prezzi alti', 'affitta tutti gli spazi di un nuovo centro', 'rivaluta gli immobili al rialzo']), r.r(.005, .035)], [() => nm + ' ' + p(['vede calare le valutazioni degli uffici', 'ha inquilini che non rinnovano', 'soffre il costo del debito più alto']), -r.r(.01, .05)], [() => nm + ': ' + p(['logistica e magazzini in forte domanda', 'residenziale con affitti in crescita', 'progetto di rigenerazione urbana approvato']), r.r(0, .025)]],
    tel: [[() => nm + ' ' + p(['completa la copertura della rete di nuova generazione', 'aggiunge abbonati dopo un\'offerta', 'vende le torri a un fondo']), r.r(.005, .035)], [() => nm + ' ' + p(['perde clienti per la guerra dei prezzi', 'viene multata per le tariffe', 'ha un guasto di rete diffuso']), -r.r(.01, .04)], [() => nm + ': ' + p(['frequenze acquistate all\'asta', 'accordo di condivisione della rete', 'investimenti in fibra ottica']), r.r(-.005, .025)]]
  };
  const L = (sk === 'ind' && this.sub[i] === 2 ? [] : (T[sk] || [])).slice(), eps = this.eps[i], P = this.PX[i], [lo, hi] = this.hiLo(i, 252);
  if (sk === 'ind' && this.sub[i] === 2) {
    const an = this.A[i].name;
    if (/Aerolin|Airlines|Fluglin|a[ée]rienne|Luchtvaartmaat|Aerol[ií]neas|Companhia a/i.test(an)) L.push([() => nm + ' ' + p(['apre nuove rotte intercontinentali', 'riceve nuovi aerei più efficienti', 'registra il tutto esaurito nel periodo delle vacanze', 'rinnova l\'accordo con l\'aeroporto principale']), r.r(.01, .05)], [() => nm + ' ' + p(['cancella centinaia di voli per lo sciopero dei piloti', 'soffre per il rincaro del carburante per aerei', 'viene multata per i ritardi', 'ferma una parte della flotta per controlli tecnici']), -r.r(.015, .06)], [() => nm + ': ' + p(['i passeggeri tornano ai livelli record', 'copertura dal rischio carburante rinnovata', 'alleanza con un vettore partner']), r.r(0, .03)]);
    else if (/Ferrov|Railway|Eisenbahn|Ferroviaire|Spoorweg|Ferrocarril|Ferrovia/i.test(an)) L.push([() => nm + ' ' + p(['vince la gara per la nuova linea ad alta velocità', 'inaugura nuovi collegamenti regionali', 'rinnova il materiale rotabile', 'ottiene un contratto di servizio pubblico']), r.r(.01, .045)], [() => nm + ' ' + p(['subisce disagi per uno sciopero dei macchinisti', 'rinvia l\'apertura di una tratta', 'deve risarcire i passeggeri per i ritardi', 'ha un guasto alla rete di alimentazione']), -r.r(.01, .05)], [() => nm + ': ' + p(['aumentano i viaggiatori sulle linee pendolari', 'il trasporto merci su rotaia cresce', 'accordo con le autorità per gli investimenti']), r.r(0, .025)]);
    else L.push([() => nm + ' ' + p(['rinnova la flotta con mezzi più efficienti', 'firma un contratto con un grande cliente', 'apre un nuovo hub']), r.r(.005, .04)], [() => nm + ' ' + p(['vede salire il costo del carburante', 'subisce un blocco della rete di trasporto', 'ha ritardi nelle consegne']), -r.r(.01, .045)]);
  }
  if (hi > lo) {
    if (P >= hi * .985) L.push([() => nm + ' tocca i massimi dell\'ultimo anno: ' + p(['prese di profitto in vista', 'gli analisti alzano le stime', 'il momentum resta forte']), r.r(-.01, .02)]);
    if (P <= lo * 1.015) L.push([() => nm + ' ai minimi dell\'ultimo anno: ' + p(['qualcuno vede un\'occasione', 'il mercato resta cauto', 'gli investitori attendono i conti']), r.r(-.015, .02)]);
  }
  if (eps > 0 && P / eps < 8) L.push([() => nm + ' scambia con un P/E sotto 8: ' + p(['i value investor si fanno avanti', 'resta il dubbio sulla qualità degli utili', 'il mercato scommette su un calo dei profitti']), r.r(0, .03)]);
  if (eps > 0 && P / eps > 40) L.push([() => nm + ' vale più di 40 volte gli utili: ' + p(['la crescita è già prezzata', 'qualche analista consiglia prudenza', 'la volatilità aumenta']), -r.r(0, .03)]);
  if (this.yieldOf(i) > .06) L.push([() => nm + ' offre un dividendo oltre il 6%: ' + p(['gli investitori da reddito comprano', 'ci si chiede se sia sostenibile', 'il titolo attira i fondi a cedola']), r.r(-.005, .02)]);
  return L;
};
W.calcClosed = function () {
  const ds = this.dates[this.day], y = +ds.slice(0, 4), m = +ds.slice(5, 7), dd = +ds.slice(8, 10), memo = {};
  for (let i = 0; i < M.EXCH.length; i++) { const ct = M.EXCH[i].ct; if (memo[ct] === undefined) memo[ct] = M.isHol(ct, y, m, dd) ? 1 : 0; this.closedEx[i] = memo[ct]; }
};
W.isClosed = function (g) { const e = g < M.NS ? this.exch[g] : (this.exP ? this.exP[g] : undefined); return e !== undefined && this.closedEx[e] === 1; };
W.step = function () {
  const r = this.rng, d = ++this.day, N = M.NS, L = M.L;
  if (d === 1 && this.ext >= 20 && !this.circ && this.initCircuits) { this.initCircuits(); this._c = {}; }
  const PX = this.PX, TR = this.TR, JUMP = this.JUMP, DIV = this.DIV;
  this.dates.push(M.nextDate(this.dates[d - 1])); this.calcClosed();
  JUMP.fill(0); this.redeemed.length = 0; this.todayEv.length = 0; this.splitsToday.length = 0; this.splitQ.length = 0; this.spinsToday.length = 0; this.spinQ.length = 0;
  let mktAdd = this.crowdMkt, oilAdd = 0, rateDelta = 0;
  if (this.sc) { const r2 = this.runScript(d); mktAdd += r2.mkt; oilAdd += r2.oil; rateDelta += r2.rate; } else if (this.gov) { const r2 = this.govStep(d); mktAdd += r2.mkt; oilAdd += r2.oil; }
  // eventi del giorno
  while (this.evPtr < this.evq.length && this.evq[this.evPtr].day <= d) {
    const e = this.evq[this.evPtr++]; if (e.day < d) continue; this.todayEv.push(e);
    if (e.gid >= 0) JUMP[e.gid] += e.pct;
    else if (e.kind === 'rate') { mktAdd += e.pct; rateDelta = e.delta; }
    else if (e.kind === 'shock') { mktAdd += e.pct; oilAdd += e.oil; }
    else if (e.kind === 'boom') mktAdd += e.pct;
    else if (e.kind === 'debt') this.spr[e.ct] += e.add;
  }
  if (!(this.sc && this.sc.lock && d < this.sc.endDay)) this.colourNews(d);
  // regime
  if (!this.lockMacro(d)) { const u = r.u(); let acc = 0; const row = M.RT[this.reg]; for (let j = 0; j < 4; j++) { acc += row[j]; if (u < acc) { this.reg = j; this.regSince = d;  break; } } }
  const RGc = M.RG[this.reg];
  // mercato
  const sigma = Math.sqrt(this.h) * (this.ext >= 6 ? .92 : 1) * (this.ext >= 39 ? .96 : this.ext >= 38 ? .97 : 1) * (this.ext >= 46 ? M._K46.sg : 1); let z = r.ftc(); if (this.ext >= 38) { const e39 = this.ext >= 39; z = z > 1.5 ? 1.5 + (z - 1.5) * (e39 ? .72 : .8) : z < -1.5 ? -1.5 + (z + 1.5) * (e39 ? 1.28 : 1.15) : z; }
  if (this.ext >= 46 && this.pxw0 === undefined) this.pxw0 = PX[this.E_WORLD];
  if (!this.sc) { const dev = Math.log(PX[this.E_WORLD] / (this.ext >= 46 ? this.pxw0 : 100)) - (this.ext >= 46 ? M._K46.tr : this.ext >= 7 ? .00025 : .00016) * d; mktAdd -= this.ext >= 38 && dev > 0 ? (this.ext >= 46 ? M.clamp(M._K46.hi * dev, 0, M._K46.hiMax) : this.ext >= 39 ? M.clamp(.0016 * dev, 0, .0045) : M.clamp(.0010 * dev, 0, .0030)) : this.ext >= 46 ? M.clamp(M._K46.lo * dev, -M._K46.loMax, 0) : M.clamp(.0005 * dev, -.0020, .0020); }
  if (this.ext >= 20 && !this.sc && d > 252) { const tr = Math.log(PX[this.E_WORLD] / this.H[this.E_WORLD * L + ((d - 252) % L)]); if (this.ext >= 39) { if (this.ext >= 46) { if (tr > M._K46.upT) mktAdd -= Math.min(M._K46.upMax, M._K46.up * (tr - M._K46.upT)); } else if (tr > .16) mktAdd -= Math.min(.0040, .0050 * (tr - .16)); if (this.ext >= 46 && tr < -M._K46.ddT) mktAdd += Math.min(M._K46.ddMax, M._K46.dd * (-tr - M._K46.ddT)); } else if (tr > .2) mktAdd -= Math.min(.0030, .0035 * (tr - .2)); }
  if (this.ext >= 46 && !this.sc) mktAdd -= M._K46.dr;
  const muR = this.ext >= 44 && this.reg === 3 ? .040 : RGc.mu; /* ext 44: dopo i crolli il rimbalzo era troppo forte (anni oltre +60%) */
  this.msh = sigma * z / 100; let rmPct = muR + sigma * z; let rm = rmPct / 100 + mktAdd; rm = M.clamp(rm, -.14, .12);
  const innov = rmPct - muR; this.h = (1 - .10 - .86) * RGc.sg * RGc.sg + (this.ext >= 38 ? (innov < 0 ? (this.ext >= 39 ? .17 : .15) : (this.ext >= 39 ? .04 : .05)) : .10) * innov * innov + .86 * this.h; if (this.h < .15) this.h = .15; else if (this.h > 9) this.h = 9;
  const vs = M.clamp(sigma / .85, .6, 3);
  this.rm = rm; this.vs = vs;
  // tassi
  if (rateDelta !== 0) { this.pol = Math.max(0, +(this.pol + rateDelta).toFixed(2)); this.rL += .15 * rateDelta; this.cashRet = Math.max(0, this.pol - .5) / 100 / 252; }
  this.rateLast = rateDelta; this.cbStep(d, rateDelta);
  this.vf += .02 * (this.vfTarget() - this.vf);
  this.demand += .05 * (RGc.dem - this.demand);
  // fattori di gruppo materie prime
  const gf = this.gf; for (let g = 0; g < 4; g++) gf[g] = .97 * gf[g] + .0003 * r.nc();
  this.fxStep(rm, vs); const fxr = this.fxr, fxU = fxr[0], cuA = this.cur_;
  // materie prime
  let oilRet = 0;
  for (let k = 0; k < M.CM.length; k++) {
    const c = M.CM[k], g = M.RANGE.C[0] + k; const zc = r.ftc();
    let ret = c.b * rm + c.gl * gf[c.grp] + c.vol / 100 * (.5 + .5 * vs) * zc;
    if (c.sea) ret += .0012 * Math.sin(6.283185 * (d % 252) / 252 + this.cmPh);
    if (k === 2 && rm < 0) ret += -.18 * rm;
    if (k === 2) ret += -.004 * rateDelta / .25;
    ret -= .002 * Math.log(PX[g] / this.cmFair[k]);
    this.cmFair[k] *= 1 + this.infl / 100 / 252;
    if (k === 0 && oilAdd) ret += oilAdd; ret += this.pCm[k]; ret = M.clamp(ret, -.2, .25);
    ret = (1 + ret) * (1 + JUMP[g]) - 1; if (fxU) { ret = (1 + ret) * (1 + fxU) - 1; this.cmFair[k] *= 1 + fxU; }
    TR[g] = ret; PX[g] *= (1 + ret); this.TI[g] *= (1 + ret); DIV[g] = 0;
    if (k === 0) oilRet = ret;
  }
  this.oilRet = oilRet;
  // inflazione
  { const tgt = this.inflT != null ? this.inflT : RGc.infl; this.infl += .004 * (tgt - this.infl) + .8 * oilRet + .01 * r.nc(); this.infl = M.clamp(this.infl, -.5, 12); this.cpi *= 1 + this.infl / 100 / 252; }
  // fattori settore e regione
  for (let s = 0; s < 11; s++) {
    const S = M.SECT[s]; this.sectTr[s] = M.clamp(this.sectTr[s] * (1 - .004) + .00018 * r.nc(), -.0012, .0012);
    this.rs[s] = this.sectTr[s] + S.sv / 100 * vs * r.ftc() + S.oil * oilRet + (rateDelta ? S.rate * rateDelta / 100 : 0) + this.pSec[s];
  }
  for (let g = 0; g < 5; g++) this.rr[g] = M.REG[g].rv / 100 * vs * r.ftc() + this.pReg[g];
  const rs = this.rs, rr = this.rr, vf = this.vf, clo = this.closedEx, exA = this.exch; const P51 = this.ext >= 51, epn = this.epn, ivx = this.ivx, ivk = this.ext >= 44 ? .94 : 1; /* ext 44: rischio proprio dei titoli un po' più basso (ribassi massimi mediani del 70% erano troppi) */
  // azioni
  for (let i = 0; i < N; i++) {
    if (!this.alive[i]) { TR[i] = 0; DIV[i] = 0; continue; }
    const p0 = PX[i];
    let base = this.beta[i] * rm + this.gam[i] * rs[this.sec[i]] + rr[this.reg_[i]] + (P51 ? this.ivol[i] * ivk * vs * ivx[i] * (this.eps[i] > 0 ? 1 : 1.2) : this.ivol[i] * ivk * vs) * r.ftc() + (this.xv[i] - 1) * (this.beta[i] * this.msh + rr[this.reg_[i]]);
    const fair = epn[i] * this.peT[i] * vf; const lg = Math.log(p0 / fair); let a = (this.ext >= 39 ? -.00018 : -.00012) * lg - (lg > .5 ? .0002 * (lg - .5) : lg < -.5 ? .0002 * (lg + .5) : 0); a = a > .0006 ? .0006 : a < -.0006 ? -.0006 : a; base += a + (this.pay[i] / (this.peT[i] * vf) + M.SECT[this.sec[i]].g + this.gt[i] + this.gx[i]) / 252; if ((i + d) % 5 === 0) { const S0 = M.SECT[this.sec[i]].pe * this.pem[i]; this.peT[i] = M.clamp(this.peT[i] + .004 * (p0 / (epn[i] * vf) - this.peT[i]) + .004 * (this.peB[i] - this.peT[i]), .5 * S0, 2.6 * S0); }
    if (this.ext >= 33) { const iv = this.ivol[i] * ivk * vs; base += (M.K33 === undefined ? 1.6 : M.K33) * iv * iv; } /* compensa il costo della volatilità propria: senza, il titolo mediano perdeva ~7 punti l'anno contro l'indice */
    if (this.ext >= 47) base += (M.SECA47[this.sec[i]] + M.REGA47[this.reg_[i]]) / 252;
    if (P51) base += .003 / 252; /* compensa crisi e fallimenti: il rendimento medio del mercato resta quello di prima */
    base += this.crowd[i] - .2 * this.tail[i]; this.crowd[i] = 0; this.tail[i] *= .8;
    base = M.clamp(base, -.25, .35);
    let jmp = JUMP[i];
    const dd = d + this.offs[i], mq = dd % 63;
    if (mq === 15 || mq === 47) { const q = (dd / 63) | 0;
      if (mq === 15) { if (M.hn(this.seed ^ 0xA11, i, q) > 2.05) { const dil = .05 + .07 * (M.hn(this.seed ^ 0xA12, i, q) > 0 ? 1 : .4); this.shares[i] *= 1 + dil; this.eps[i] /= 1 + dil; if (P51) epn[i] /= 1 + dil; jmp -= .035; if (this.capM(i) > 15000 || (i + d) % 9 === 0) this.addNews(this.A[i].name + ([': aumento di capitale del ' + M.f.pc(dil, 0) + ' per finanziare la crescita', ' chiede soldi ai soci: aumento di capitale del ' + M.f.pc(dil, 0), ': in arrivo nuove azioni (' + M.f.pc(dil, 0) + ' del capitale) per sostenere gli investimenti', ', diluizione per gli azionisti: ricapitalizzazione al ' + M.f.pc(dil, 0)])[r.i(4)], 'dn', i); } }
      else if (this.pay[i] < .45 && this.peT[i] < 18 && M.hn(this.seed ^ 0xB77, i, q) > 1.95) { this.shares[i] *= .97; this.eps[i] /= .97; if (P51) epn[i] /= .97; jmp += .02; if (this.capM(i) > 15000 || (i + d) % 9 === 0) this.addNews(this.A[i].name + ([': avviato un riacquisto di azioni proprie pari al 3% del capitale', ' ricompra il 3% delle proprie azioni', ': buyback da 3% del capitale, premiati gli azionisti', ' restituisce cassa ai soci con un piano di riacquisto'])[r.i(4)], 'up', i); } }
    if (dd % 63 === 0) {
      const q = ((dd / 63) | 0); let sur = .035 * M.hn(this.seed, i, q); sur = M.clamp(sur, -.18, .18);
      const S = M.SECT[this.sec[i]]; const gq = (S.g + RGc.ga) / 4 + this.gt[i] / 4 + this.gx[i] / 4;
      epn[i] = Math.max(.002 * p0, epn[i] * (1 + gq + sur));
      jmp += sur; if (P51) jmp += this.profQ(i, q, sur);
      if ((Math.abs(sur) > .07 && (this.capM(i) > 8000 || (Math.abs(sur) > .11 && r.u() < .2))) || (this.capM(i) > 40000 && Math.abs(sur) > .05)) this.addNews(this.A[i].name + ': ' + (sur > 0 ? ['utili sopra le attese', 'trimestrale meglio del previsto', 'conti oltre le stime', 'ricavi e utili in crescita oltre le attese', 'sorpresa positiva sui risultati', 'utile netto in aumento, guidance alzata', 'margini record nel trimestre', 'bilancio migliore delle previsioni'] : ['utili sotto le attese', 'trimestrale deludente', 'conti sotto le stime', 'margini in calo, risultati sotto le attese', 'sorpresa negativa sui risultati', 'utile in flessione, prudenza sul futuro', 'ricavi sotto il consensus', 'bilancio peggiore delle previsioni'])[r.i(8)] + ' (' + M.f.pct(sur, 1) + ')', sur > 0 ? 'up' : 'dn', i);
    }
    let ret = (1 + base) * (1 + jmp) - 1; if (jmp > -.9 && ret < -.6) ret = -.6;
    { const fx = fxr[cuA[i]]; if (fx !== 0) { ret = (1 + ret) * (1 + fx) - 1; this.eps[i] *= 1 + fx; if (P51) epn[i] *= 1 + fx; } }
    if (clo[exA[i]]) { this.pend[i] = (1 + this.pend[i]) * (1 + ret) - 1; if (this.exDiv(i, d)) this.pdiv[i] = 1; TR[i] = 0; DIV[i] = 0; if (jmp <= -.9) this.alive[i] = 0; continue; }
    if (this.pend[i] !== 0) { ret = (1 + ret) * (1 + this.pend[i]) - 1; this.pend[i] = 0; }
    if (ret < -.995) ret = -.995; let dps = 0; const px = p0 * (1 + ret);
    if (this.exDiv(i, d) || this.pdiv[i]) { this.pdiv[i] = 0; dps = this.eps[i] * this.pay[i] / 4; if (dps > px * .018) dps = px * .018; if (dps < 0) dps = 0; }
    PX[i] = Math.max(.01, px - dps); DIV[i] = dps; TR[i] = ret; this.TI[i] *= (1 + ret);
    if (mq === 31 && PX[i] > 150 && M.hn(this.seed ^ 0x5151, i, (dd / 63) | 0) > 1.1) this.splitQ.push(i);
    if (JUMP[i] <= -.9) this.alive[i] = 0;
    else if (this.ext >= 19 && this.capM(i) > 4000 && !this.spun[i] && M.hn(this.seed ^ 0x5b1d, i, d) > 4.05) this.spinQ.push(i);
  }
  for (const i of this.spinQ) this.spinOff(i);
  if (P51) this.ipoStep(d);
  for (const i of this.splitQ) { const P = PX[i], rt = P > 600 ? 10 : P > 350 ? 5 : P > 220 ? 3 : 2; this.splitStock(i, rt); }
  // crypto
  { const cmf = .0025 * Math.sin(6.283185 * d / 1008 + this.cycPh); this.cf = .96 * this.cf + .0007 * r.nc(); const cfac = cmf + this.cf + this.cryPush;
    for (let k = 0; k < 20; k++) {
      const g = M.RANGE.X[0] + k, tier = this.xTier[k]; const beta = tier === 1 ? 1.0 : tier === 2 ? 1.2 : 1.4; const iv = tier === 1 ? .026 : tier === 2 ? .034 : .048; const dr = tier === 1 ? .0006 : tier === 2 ? .0008 : .0009;
      let ret = beta * cfac + (tier === 1 ? 1.0 : 1.2) * .5 * rm + iv * (.7 + .3 * vs) * r.ftc() + dr;
      ret = M.clamp(ret, -.35, .6); ret = (1 + ret) * (1 + JUMP[g]) - 1; ret = (1 + ret) * (1 + fxU) - 1; if (ret < -.97) ret = -.97;
      TR[g] = ret; PX[g] = Math.max(1e-6, PX[g] * (1 + ret)); this.TI[g] *= (1 + ret); DIV[g] = 0;
    } }
  // obbligazioni
  { const rLt = 2.2 + .6 * (this.infl - 2) + (this.reg === 2 ? -.3 : 0); this.rL += .003 * (rLt - this.rL) + .02 * r.nc(); this.rL = M.clamp(this.rL, .2, 9);
    M.CT.slice(0, this.nct).forEach((c, ci) => { this.rsN[ci] = this.rsN[ci] * .98 + .01 * r.nc(); this.rsC[ci] = this.cb[c.cu] + c.off - (c.cu === M.EURI ? 0 : M.CUR[c.cu].po) + this.rsN[ci];
      const stress = [0, .2, 1.0, .3][this.reg]; const tgt = c.base * (1 + stress); this.spr[ci] += .02 * (tgt - this.spr[ci]) + .012 * (.5 + c.base / 2) * r.nc(); if (this.spr[ci] < 0) this.spr[ci] = 0; });
    for (const b of this.bonds) {
      const g = b.gid, old = PX[g], cpn = b.c * 100 / 252, fxn = this.fxL[b.cu];
      if (b.corp >= 0) {
        if (b.def) { PX[g] = 35 * fxn; TR[g] = PX[g] / old - 1; this.TI[g] *= (1 + TR[g]); continue; }
        if (!this.alive[b.corp]) { b.def = 1; PX[g] = 35 * fxn; TR[g] = PX[g] / old - 1; this.CPN[g] = 0; this.TI[g] *= (1 + TR[g]); this.bondName(b); this.addNews('Default: ' + this.A[b.corp].name + ' non paga più i suoi bond', 'dn', g); continue; }
        if (PX[b.corp] > b.pk) b.pk = PX[b.corp]; else b.pk *= .9996;
      }
      b.T -= 1 / 252;
      if (b.T <= .004) {
        TR[g] = (100 + cpn) * fxn / old - 1; this.redeemed.push(g); (this.redP = this.redP || {})[g] = 100 * fxn; /* 100 nella valuta del titolo, in euro */ if (b.corp < 0) { const mn = b.bill ? M.billTn : M.ctMenu(b.ct); b.tn = mn[r.i(mn.length)]; } b.T = b.tn; b.born = d; const y = this.byield(b, b.T); b.c = b.bill ? 0 : Math.max(.0025, Math.round(y * 4) / 4 / 100);
        PX[g] = M.bondPrice(b.c, y, b.T) * fxn; this.bondName(b); this.CPN[g] = b.c * 100 / 252 * fxn; if (!b.bill) this.addNews(['Scaduto ' + this.A[g].name + ': rimborso a 100', this.A[g].name + ' giunto a scadenza, rimborsato alla pari', 'Rimborsato a 100 il ' + this.A[g].name + ' a scadenza'][r.i(3)], 'mid', g); if (b.corp < 0 && !b.bill) this.addNews('Nuova emissione ' + M.CT[b.ct].bn + ' ' + b.tn + ' anni (scad. ' + (M.dateParts(this.dates[d]).y + b.tn) + ', cedola ' + M.f.n2(b.c * 100) + '%) a rimpiazzo del titolo in scadenza', 'mid', -1, 1); if (b.corp >= 0) this.addNews(this.A[b.corp].name + ' rifinanzia il debito con una nuova emissione a ' + b.tn + ' anni: cedola ' + M.f.n2(b.c * 100) + '%, richieste per ' + M.f.n1(1.6 + r.u() * 3.2) + ' volte l\'offerta', 'mid', b.corp);
      } else { const y = this.byield(b, b.T); const pn = M.bondPrice(b.c, y, b.T) * fxn; TR[g] = (pn - old + cpn * fxn) / old; PX[g] = pn; this.CPN[g] = cpn * fxn; }
      this.TI[g] *= (1 + TR[g]);
    } }
  this.bondMacro(d); if (d % 21 === 10 && !(this.sc && this.sc.lock && d < this.sc.endDay)) this.corpIssue(d);
  // fondi di sistema
  for (const f of this.funds) { if (f.owner === 'sys') { this.stepFund(f); if ((d + f.rbOff) % 63 === 0) this.rebalance(f); } }
  for (const e of this.extra) e.step(this);
  if (d % 21 === 0) this.rateFunds();
  if (this.mktStep) this.mktStep(d);
  // news degli eventi
  for (const e of this.todayEv) { if (e.gid >= 0) { if (e.kind === 'bankr' || Math.abs(e.pct) >= .05) this.addNews(this.evText(e), e.pct >= 0 ? 'up' : 'dn', e.gid); } else this.addNews(this.evText(e), e.pct >= 0 ? 'up' : e.kind === 'rate' ? 'mid' : 'dn'); }
  // voci
  { const rq = this.rumQ; for (let k = rq.length - 1; k >= 0; k--) { if (rq[k].show <= d) { const x = rq[k]; if (x.show === d && this.alive[x.gid < M.NS ? x.gid : 0] !== undefined) { this.rumorFeed.unshift({ day: d, gid: x.gid, dir: x.dir, rel: x.rel, str: x.str, real: x.real, evDay: x.evDay, res: 0 }); } rq.splice(k, 1); } }
    if (this.rumorFeed.length > 120) this.rumorFeed.length = 90;
    for (const x of this.rumorFeed) { if (x.res) continue; if (x.real && x.evDay <= d) x.res = 1; else if (!x.real && d >= x.day + 3) x.res = 2; } }
  this.recHist();
  this.rivalsStep();
  this.genEvents(d);
};

/* ---------- utilità cache (rivali in bots.js) ---------- */
W.cache = function (key, fn) { if (!this._c) this._c = {}; const c = this._c[key]; if (c && c.d === this.day) return c.v; const v = fn(); this._c[key] = { d: this.day, v }; return v; };
W.topStocks = function (name, n, fn) {
  return this.cache(name, () => { const a = []; for (let i = 0; i < M.NS; i++) if (this.alive[i]) a.push([i, fn(i)]); a.sort((x, y) => y[1] - x[1]); return a.slice(0, n).map(x => x[0]); });
};

