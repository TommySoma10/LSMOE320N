/* ============ Mercato Vivo — rivali che competono davvero (ext 24) ============
   1. Il rendimento e il patrimonio dei gestori rivali seguono quello dei loro fondi reali del catalogo (stesse stelle, stessi prezzi che vedi tu).
   2. Ogni fondo del catalogo ha un patrimonio stimato: quello della società diviso per quota e stelle.
   3. I mandati dei clienti istituzionali sono gare: dopo la due diligence il cliente confronta il tuo fondo con quello di 1-3 gestori rivali e sceglie il migliore. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, TYPES = ['sgr', 'big', 'bou', 'alt', 'pas', 'ban', 'ass'];
  GP.rivOn = function () { return this.st.ext >= 24 && !!this.p.am && !this.p.am.emp; };
  GP.rivIssMap = function () { const w = this.w; if (!this._rvIm || this._rvIm.n !== w.iss.length) { const m = {}; for (const R of w.iss) m[R.id] = R; this._rvIm = { n: w.iss.length, m }; } return this._rvIm.m; };
  /* 1. rendimento reale dei rivali: media dei rendimenti a 21 giorni dei fondi dell'emittente */
  const rm0 = GP.amRivMonth;
  GP.amRivMonth = function () {
    if (this.st.ext < 24) return rm0.call(this);
    const a = this.p.am; if (!a.riv || a.rvv !== 1) this.amRivInit();
    const pre = a.riv.map(R => ({ R, nav: R.nav, aum: R.aum, n: R.navh ? R.navh.length : 0 }));
    rm0.call(this); const im = this.rivIssMap();
    for (let i = 0; i < a.riv.length; i++) {
      const R = a.riv[i], p0 = pre[i]; if (!p0 || p0.R !== R || !R.navh || R.nav === p0.nav) continue;
      const I = im[R.id]; if (!I || I.n !== R.n) continue; // società sostituita o rinominata: resta il modello astratto
      const fl = this.issuerFunds(R.id); if (fl.length < 2) continue; let s = 0, c = 0;
      for (const g of fl) { const r = this.instRet(g, 21); if (r !== null && isFinite(r) && r > -.6 && r < 1) { s += r; c++; } }
      if (c < 2) continue; const real = s / c, syn = p0.nav > 0 ? R.nav / p0.nav - 1 : 0; if (Math.abs(syn) > .5) continue;
      R.nav = p0.nav * (1 + real); R.aum = Math.max(1e6, R.aum * (1 + real) / (1 + syn)); R.navh[R.navh.length - 1] = R.nav;
      R.perf = R.navh.length > 3 ? Math.pow(R.nav / R.navh[0], 12 / (R.navh.length - 1)) - 1 : 0; const b12 = (R.bch || []).reduce((x, y) => x * (1 + y), 1) - 1; R.rel = (R.navh.length > 3 ? R.nav / R.navh[0] - 1 : 0) - b12;
      if (R.aumh && R.aumh.length) R.aumh[R.aumh.length - 1] = Math.round(R.aum / 1e4) / 100; R.sc = this.amRivScore(R); if (R.sch && R.sch.length) R.sch[R.sch.length - 1] = Math.round(R.sc * 10) / 10;
    }
  };
  /* 2. patrimonio stimato di un fondo del catalogo */
  GP.rivFundAum = function (g) {
    const w = this.w, f = w.fundMap[g]; if (!f || f.kind === 'i' || f.owner === 'player' || f.iss === undefined) return null;
    const R = this.rivIssMap()[f.iss]; if (!R) return null; const fl = this.issuerFunds(R.id); if (!fl.length) return null;
    const a = this.p.am, rv = a && a.riv ? a.riv.find(x => x.id === R.id && x.n === R.n) : null; let tot;
    if (rv) tot = rv.aum; else { const lo = { ass: 3e9, ban: 2e9, prev: 3e8 }[R.t] || 1e9, hi = { ass: 4e11, ban: 8e10, prev: 2.5e10 }[R.t] || 1e11; tot = Math.exp(Math.log(lo) + (Math.log(hi) - Math.log(lo)) * M.hu(this.st.seed + 6161, R.id, 3)); }
    const wt = x => { const h = this.w.fundMap[x]; return (h.kind === 'e' ? (R.t === 'pas' ? 2.2 : .8) : 1) * (1 + .3 * ((h.stars || 3) - 3)) * (.5 + 1.5 * M.hu(this.st.seed + 6262, x, 1)) / (1 + .4 * (h.ter || 1)); };
    let sw = 0, mw = 0; for (const x of fl) { const v = wt(x); sw += v; if (x === g) mw = v; } if (!mw) return null;
    return { aum: tot * mw / sw, share: mw / sw, tot, iss: R.n };
  };
  /* 3. gare per i mandati */
  GP.rivBidders = function (o) {
    if (!this.rivOn() || !o || o.rg || o.k === 'pl' || !o.id) return [];
    const a = this.p.am, seed = this.st.seed; const L = (a.riv || []).filter(R => TYPES.includes(R.t) && R.aum >= (o.size || 0) * 4 && (R.t !== 'pas' || ['eq', 'bond', 'mix', 'mon'].includes(o.cat)));
    const h = (R, k) => M.hu(seed + 7171, o.id * 977 + R.id, k); const n = 1 + Math.floor(h({ id: 0 }, 1) * 3 + .0001);
    L.sort((x, y) => h(x, 2) - h(y, 2)); return L.slice(0, n).map(R => ({ id: R.id, n: R.n, t: R.t }));
  };
  GP.rivBidTxt = function (o) { const L = this.rivBidders(o); if (!L.length) return ''; const rm = this.ratingMap(); return L.map(b => b.n + ' (' + '★'.repeat(rm[b.id] || 3) + ')').join(', '); };
  GP.rivStrength = function (R, o) {
    const rm = this.ratingMap(), st = rm[R.id] || 3; const fee = clp(1 - ((R.fee || 1) - .1) / 1.9, 0, 1), rel = clp(.5 + (R.rel || 0) * 3, 0, 1);
    return .4 * (st - 1) / 4 + .25 * (R.rep || 50) / 100 + .2 * rel + .15 * fee + .18 * (M.hu(this.st.seed + 7272, o.id * 977 + R.id, 5) - .5);
  };
  GP.rivMine = function (m, f) {
    const a = this.p.am, fe = M.INST_FEE[m.cat] || [.3, .6]; let rel = 0; const r = this.instRet(f.gid, 252), b = this.instBench(m.cat, 252, m.th); if (r !== null && b !== null && isFinite(r) && isFinite(b)) rel = r - b;
    const fee = clp(1 - (m.fee - fe[0]) / Math.max(.01, fe[1] - fe[0]), 0, 1);
    return .4 * ((f.stars || 3) - 1) / 4 + .25 * a.rep / 100 + .2 * clp(.5 + rel * 3, 0, 1) + .15 * fee + .18 * (M.hu(this.st.seed + 7272, m.id * 977, 5) - .5);
  };
  const is0 = GP.instStart;
  GP.instStart = function (m, f) {
    if (!this.rivOn() || m.rg || !m.req || m.k === 'pl' || m.tender) return is0.call(this, m, f);
    const a = this.p.am, w = this.w, why = []; if (a.rep < m.req.rep) why.push('reputazione troppo bassa (' + Math.round(a.rep) + ' su ' + m.req.rep + ')'); why.push(...this.instCheck(f, m));
    if (why.length) return is0.call(this, m, f); // il cliente rinuncia comunque: ci pensa il controllo originale
    const B = this.rivBidders(m); if (!B.length) return is0.call(this, m, f);
    const mine = this.rivMine(m, f); let best = null, bs = -9; for (const b of B) { const R = a.riv.find(x => x.id === b.id); if (!R) continue; const s = this.rivStrength(R, m); if (s > bs) { bs = s; best = R; } }
    m.tender = 1; if (!best) return is0.call(this, m, f);
    if (mine >= bs) { is0.call(this, m, f); if (!m.dead) this.say(m.rn + ' ti sceglie in gara contro ' + B.map(b => b.n).join(', '), 'up'); a.rep = Math.min(100, a.rep + 1); return; }
    m.dead = 'dd'; best.aum += m.size * .85; best.rep = Math.min(98, best.rep + .4);
    this.say(m.rn + ' assegna il mandato a ' + best.n + ': il tuo fondo non ha convinto in gara (concorrenti: ' + B.map(b => b.n).join(', ') + ')', 'dn'); this.amRivNews(best.n + ' vince la gara di ' + m.rn + ' per ' + M.f.big(m.size) + ' (' + M.instCatTxt(m) + ')', 'mid'); a.rep = Math.max(3, a.rep - 1);
  };
})();

