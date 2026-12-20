/* ============ Mercato Vivo — bilancio e analisi delle società del giocatore (v3.34) ============
   Non cambia il mondo né la simulazione delle società: aggiunge solo contabilità e strumenti di lettura.
   - esercizi di 12 mesi dalla fondazione: conto economico completo e rendiconto finanziario (c.exa = in corso, c.exs = chiusi);
   - confronto con le quotate dello stesso sottosettore (GP.coPeers);
   - simulatore «e se…?» e prezzo che massimizza l'EBITDA (GP.coWhatIf, GP.coPriceScan): sola lettura;
   - riepilogo del gruppo (GP.grpSummary). */
(function () {
  const GP = M.Game.prototype, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  const KEYS = ['rev', 'varc', 'sal', 'rent', 'admin', 'mkt', 'rnd', 'eb', 'dep', 'int', 'tax', 'net', 'cf'];
  const newEx = (c, day) => { const a = { mo: 0, d0: day, s: { cash: c.cash, book0: c.book0, debt: c.debt } }; for (const k of KEYS) a[k] = 0; return a; };
  const MAXEX = 12;

  /* ogni mese chiuso conta; a 12 si chiude l'esercizio (dopo l'accantonamento dell'ultimo giorno, vedi companyDay) */
  const cm0 = GP.companyMonth;
  GP.companyMonth = function (c) {
    const r = cm0.apply(this, arguments);
    if (!c.exa) c.exa = newEx(c, this.w.day);
    c.exa.mo++; if (c.exa.mo >= 12) c.exa.cl = 1;
    return r;
  };
  const cd0 = GP.companyDay;
  GP.companyDay = function (c) {
    const r = cd0.apply(this, arguments);
    const m = c.m; if (!m) return r;
    const a = c.exa || (c.exa = newEx(c, this.w.day)), k = 1 / 21;
    a.rev += m.rev * k; a.varc += m.varc * k; a.sal += m.sal * k; a.rent += m.rent * k; a.admin += m.admin * k; a.mkt += c.mkt * k; a.rnd += c.rnd * k;
    a.eb += m.ebitda * k; a.dep += m.dep * k; a.int += m.interest * k; a.tax += m.tax * k; a.net += m.net * k; a.cf += m.cf * k;
    if (a.cl) {
      const e = { n: (c.exs ? c.exs.length : 0) + 1, d0: a.d0, d1: this.w.day, cash0: a.s.cash, cash1: c.cash, debt0: a.s.debt, debt1: c.debt, b0: a.s.book0, b1: c.book0, emp: c.emp, sites: c.sites, eq: this.companyEquity(c) };
      for (const q of KEYS) e[q] = a[q];
      (c.exs = c.exs || []).push(e); if (c.exs.length > MAXEX) c.exs.shift();
      c.exa = newEx(c, this.w.day);
    }
    return r;
  };

  /* rendiconto finanziario di un esercizio (chiuso o in corso): la somma delle voci è sempre uguale alla variazione di cassa */
  GP.coCashFlow = function (c, e) {
    const cash1 = e.cash1 !== undefined ? e.cash1 : c.cash, debt1 = e.debt1 !== undefined ? e.debt1 : c.debt, b1 = e.b1 !== undefined ? e.b1 : c.book0;
    const s = e.s || { cash: e.cash0, debt: e.debt0, book0: e.b0 };
    const dCash = cash1 - s.cash, inv = -(b1 - s.book0), dDebt = debt1 - s.debt, oper = e.cf;
    return { oper, inv, dDebt, other: dCash - oper - inv - dDebt, dCash, cash0: s.cash, cash1 };
  };
  /* esercizi da mostrare: chiusi + quello in corso (se ha almeno un mese) */
  GP.coExercises = function (c) {
    const L = (c.exs || []).map(e => Object.assign({ open: false }, e)), a = c.exa;
    if (a && a.mo > 0) L.push(Object.assign({ open: true, n: L.length ? L[L.length - 1].n + 1 : 1, d1: this.w.day, cash0: a.s.cash, cash1: c.cash, debt0: a.s.debt, debt1: c.debt, b0: a.s.book0, b1: c.book0, emp: c.emp, sites: c.sites }, a));
    return L;
  };

  /* ---- confronto con le quotate dello stesso sottosettore ---- */
  const med = a => { if (!a.length) return null; a = a.slice().sort((x, y) => x - y); const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
  GP.peerStats = function (sec, sub) {
    const w = this.w, C = this._peerC && this._peerC.d === w.day ? this._peerC : (this._peerC = { d: w.day, m: {} }), key = sec + '.' + sub;
    if (C.m[key]) return C.m[key];
    const ebm = [], nm = [], lev = [], roe = [], gr = [], pe = [], dy = []; let n = 0;
    for (let i = 0; i < M.NS; i++) {
      if (w.sec[i] !== sec || w.sub[i] !== sub || !w.alive[i] || (w.res && w.res[i])) continue;
      const f = this.finOf(i); if (!f || !(f.rev > 0)) continue; n++;
      ebm.push(f.ebitda / f.rev); nm.push(f.nm); roe.push(f.roe); if (f.lev !== null && isFinite(f.lev)) lev.push(f.lev);
      const y1 = f.yrs && f.yrs.find(z => z.y === 1); if (y1 && y1.rev > 0) gr.push(f.rev / y1.rev - 1);
      const P = w.PX[i], e = w.eps[i]; if (e > 0 && P > 0) { pe.push(P / e); dy.push(w.pay[i] * e / P); }
    }
    return C.m[key] = { n, ebm: med(ebm), nm: med(nm), lev: med(lev), roe: med(roe), gr: med(gr), pe: med(pe), dy: med(dy) };
  };
  /* indicatori della società sugli ultimi 12 mesi (o sul ritmo attuale se è giovane) */
  GP.coKpi = function (c) {
    const h = c.hist.slice(-12), m = c.m || this.companyMetrics(c); let rev, eb, net, est = false;
    if (h.length >= 12) { rev = h.reduce((a, x) => a + x.rev, 0); eb = h.reduce((a, x) => a + x.eb, 0); net = h.reduce((a, x) => a + x.net, 0); }
    else { rev = m.rev * 12; eb = m.ebitda * 12; net = m.net * 12; est = true; }
    let gr = null; const h2 = c.hist.slice(-24, -12); if (h2.length >= 12 && h.length >= 12) { const r0 = h2.reduce((a, x) => a + x.rev, 0); if (r0 > 0) gr = rev / r0 - 1; }
    const inv = c.invested || 0;
    return { est, rev, eb, net, ebm: rev > 0 ? eb / rev : null, nm: rev > 0 ? net / rev : null, lev: eb > 0 ? (c.debt - c.cash) / eb : null, roi: inv > 0 ? net / inv : null, gr };
  };
  GP.coPeers = function (c) {
    const T = M.CTYPES[c.type]; if (T.sub === undefined) return null;
    const ps = this.peerStats(T.sec, T.sub); if (!ps.n) return null;
    return { n: ps.n, ps, me: this.coKpi(c) };
  };

  /* ---- «e se…?»: stima a regime con la stessa formula del gioco, su una copia della società (nessun effetto) ---- */
  GP.coWhatIf = function (c, ch) {
    ch = ch || {}; const m0 = this.companyMetrics(c), c2 = Object.assign({}, c);
    if (ch.price) c2.price = c.price * (1 + ch.price / 100);
    if (ch.emp) c2.emp = Math.max(1, c.emp + ch.emp);
    if (ch.auto) c2.auto = clp(c.auto + ch.auto, 0, 5);
    if (ch.sites) c2.sites = clp(c.sites + ch.sites, 1, 100);
    const m1 = this.companyMetrics(c2); return { m0, m1, c2 };
  };
  /* prezzo che massimizza l'EBITDA e prezzo di pareggio, con tutto il resto fermo (effetto immediato, senza reazioni di marca e qualità) */
  GP.coPriceScan = function (c) {
    let best = null, be = null; const cur = this.companyMetrics(c);
    for (let i = 0; i <= 40; i++) {
      const f = .6 + i * .025, m = this.companyMetrics(Object.assign({}, c, { price: c.price * f }));
      if (!best || m.ebitda > best.eb) best = { f, eb: m.ebitda, util: m.util };
      if (be === null && m.ebitda >= 0) be = f;
    }
    return { cur: cur.ebitda, best, be };
  };

  /* ---- riepilogo del gruppo (le divisioni di una quotata sono già nel valore della capogruppo) ---- */
  GP.grpSummary = function () {
    const rows = []; const T = { rev: 0, eb: 0, net: 0, cash: 0, debt: 0, eq: 0, emp: 0, inv: 0, rev12: 0, net12: 0 };
    for (const c of this.p.companies) {
      if (c.of) continue; const m = c.m || this.companyMetrics(c), k = this.coKpi(c), eq = this.companyEquity(c);
      rows.push({ c, m, k, eq });
      T.rev += m.rev; T.eb += m.ebitda; T.net += m.net; T.cash += c.cash; T.debt += c.debt; T.eq += eq; T.emp += c.emp; T.inv += c.invested || 0; T.rev12 += k.rev; T.net12 += k.net;
    }
    rows.sort((a, b) => b.eq - a.eq); return { rows, T };
  };
})();
