/* ============ Mercato Vivo — rischi e protezione delle società (v3.38, ext 50) ============
   Stato nella società (salvato con p): ins (assicurazione 0-2), insSv (risparmi cumulati grazie alla polizza), insPd (premi cumulati).
   - L'assicurazione costa un premio mensile sui ricavi e rimborsa una parte dei danni degli eventi con un costo (cause legali, controlli fiscali, guasti).
   - Scheda dei rischi: liquidità, debito, concentrazione, organizzazione, protezione; prove di stress su domanda, costi, tassi e fermo produttivo.
   Nessun RNG: gli eventi accadono come prima, cambia solo quanto costano. Con ext < 50 non cambia niente. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, INS = [{ n: 'Nessuna', p: 0, cov: 0 }, { n: 'Base', p: .001, cov: .5 }, { n: 'Completa', p: .0018, cov: .8 }];
  M.RISK_INS = INS;
  GP.riskOn = function () { return this.st.ext >= 50; };
  GP.riskPrem = function (c) { return this.riskOn() ? INS[clp(c.ins || 0, 0, 2)].p : 0; };
  GP.riskCost = function (c, cost) {
    if (!this.riskOn() || !c.ins) return cost; const k = INS[clp(c.ins, 0, 2)].cov, net = Math.round(cost * (1 - k) / 1000) * 1000; c.insSv = (c.insSv || 0) + (cost - net); return net;
  };
  GP.riskSet = function (c, v) { if (!this.riskOn()) return { ok: false, msg: 'Non disponibile in questa partita' }; v = +v; if (!(v === 0 || v === 1 || v === 2)) return { ok: false, msg: 'Polizza non valida' }; c.ins = v; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
  /* premi pagati: si contano nel mese (solo statistica, i soldi escono già dalle spese amministrative) */
  const cm0 = GP.companyMonth;
  GP.companyMonth = function (c) {
    if (this.riskOn() && c.ins) { const m = c.m || this.companyMetrics(c); c.insPd = (c.insPd || 0) + INS[clp(c.ins, 0, 2)].p * (m.rev - (m.roy || 0)); }
    return cm0.apply(this, arguments);
  };
  const cl = (x, a, b) => clp((x - a) / (b - a), 0, 1);
  /* prove di stress: ogni scenario ricalcola i conti mensili della società con l'ipotesi indicata (puro) */
  GP.riskStress = function (c) {
    const base = this.companyMetrics(c), D = c.debt || 0, pol = (n, ch, extra) => { const m = this.companyMetrics(Object.assign({}, c, ch)); const dI = extra || 0; return { n, ebitda: m.ebitda - 0, net: m.net - dI * (1 - .24), cf: m.cf - dI * (1 - .24) }; };
    const sc = [
      Object.assign(pol('Domanda −20%', { shock: c.shock * .8 }), {}),
      pol('Costi +12% (materie prime e salari)', { ev: Object.assign({}, c.ev, { sup: 1, wage: 1 }) }),
      pol('Tassi +3 punti', {}, Math.max(0, D - (c.bd || 0)) * .03 / 12),
      pol('Fermo produttivo (sciopero e guasto)', { ev: Object.assign({}, c.ev, { strike: 1, brk: 1 }) })
    ];
    const worst = sc.reduce((a, x) => x.cf < a.cf ? x : a, sc[0]); const burn = z => z.cf < 0 ? c.cash / -z.cf : null;
    sc.forEach(z => { z.runway = burn(z); }); return { base, sc, worst };
  };
  /* punteggio di rischio 0-100 (più alto = più rischioso) con le componenti */
  GP.riskScore = function (c) {
    const m = c.m || this.companyMetrics(c), eb12 = Math.max(1, m.ebitda * 12), costs = Math.max(1, m.varc + m.sal + m.rent + m.admin + c.mkt + c.rnd);
    const run = m.cf < 0 ? c.cash / -m.cf : null, cov = c.cash / costs;
    const liq = run !== null ? 100 * (1 - cl(run, 0, 18)) : 100 * (1 - cl(cov, 0, 2.5)) * .6;
    const lev = m.ebitda <= 0 ? (c.debt > 0 ? 100 : 20) : 100 * cl((c.debt || 0) / eb12, .5, 5);
    const conc = 100 * (1 - cl(((c.ln || 0) + Math.min(c.sites, 4) + (c.fr > 0 ? 1 : 0)), 1, 6));
    const org = Math.max(100 * cl(55 - (c.mor === undefined ? 55 : c.mor), -10, 25), (this.strAge ? 100 * cl(this.strAge(c), 24, 72) * .7 : 0), 100 * cl(m.util, .9, 1.1) * .5);
    const prot = [70, 35, 10][clp(c.ins || 0, 0, 2)];
    const comp = [['Liquidità', liq, .3], ['Debito', lev, .25], ['Concentrazione', conc, .15], ['Organizzazione', org, .15], ['Protezione', prot, .15]];
    const tot = comp.reduce((a, x) => a + x[1] * x[2], 0); return { tot, comp: comp.map(x => ({ n: x[0], v: x[1] })), run, cov };
  };
})();
