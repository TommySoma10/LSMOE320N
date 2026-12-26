/* ============ Mercato Vivo — gestione aziendale più profonda: fornitori e turni, vista per sede, valore dell'AD, espansione ragionata ============ */
(function () {
  const GP = M.Game.prototype;
  M.CO_SUP = [['Standard', 'Qualità di mercato, costi invariati'], ['Economici', 'Costi variabili −8%, qualità target −4'], ['Premium', 'Costi variabili +10%, qualità target +5, marchio +3']];
  /* leve: fornitori (0 standard, 1 economici, 2 premium) e turni estesi (0/1: capacità +15%, stipendi +10%) */
  GP.coSet = function (c, k, v) {
    if (k === 'sup') { v = +v; if (!(v >= 0 && v <= 2)) return { ok: false, msg: 'Scelta non valida' }; c.sup = v; }
    else if (k === 'hrs') { c.hrs = v ? 1 : 0; }
    else return { ok: false, msg: 'Leva sconosciuta' };
    this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  /* vista per sede: valori medi di una sede, costo e rientro stimato di una nuova sede */
  GP.coSiteView = function (c) {
    const T = M.CTYPES[c.type], m = this.companyMetrics(c), n = Math.max(1, c.sites);
    const cost = Math.round(T.start * (1 + .1 * (c.sites - 1)) / 1000) * 1000, per = m.ebitda / n; let marg = Math.max(0, per * .7);
    if (this.rvOn && this.rvOn(c) && this.strBest) marg = Math.max(0, this.strBest(Object.assign({}, c, { sites: c.sites + 1 })).m.ebitda - this.strBest(c).m.ebitda); /* ext 52: una sede in più al netto di concorrenza, personale e costi comuni, a regime */
    const pb = marg > 0 ? cost / marg + (c.rv ? 5 : 0) : null;
    let tip; if (m.util > .93) tip = 'La capacità è quasi piena: una nuova sede o i turni estesi aumentano le vendite.'; else if (m.util < .65) tip = 'La capacità è sottoutilizzata: prima di aprire altre sedi aumenta la domanda (marketing, prezzo, qualità).'; else tip = 'La capacità è in equilibrio.';
    if (pb !== null && pb > 60) tip += ' Il rientro di una nuova sede sarebbe lungo.';
    return { marg, n, rev: m.rev / n, ebitda: per, margin: m.margin, util: m.util, cost, pb, tip, emp: c.emp / n };
  };
  /* valore dell'AD: differenza di EBITDA con e senza di lui (il compenso è già compreso) */
  GP.ceoValue = function (c) {
    const ce = c.ceo; if (!ce) return null; const m = this.companyMetrics(c); c.ceo = null; let m0; try { m0 = this.companyMetrics(c); } finally { c.ceo = ce; }
    return { net: m.ebitda - m0.ebitda, gross: m.ebitda - m0.ebitda + ce.sal, dem: m0.demand > 0 ? m.demand / m0.demand - 1 : 0, vc: m0.varc > 0 ? m.varc / Math.max(1, m.units) / (m0.varc / Math.max(1, m0.units)) - 1 : 0, sal: ce.sal };
  };
  /* AD autonomo (ext 34): espande in base al rientro dell'investimento, sceglie fornitori e turni */
  const cr = GP.ceoRun;
  GP.ceoRun = function (c) {
    cr.call(this, c); const ce = c.ceo; if (!ce || !ce.aut || this.st.ext < 34 || !this.p.companies.includes(c)) return;
    const P = M.CEOP[ce.p || 0], T = M.CTYPES[c.type], r = this.rng, s = ce.q / 100, res = this.coReserve(c), acts = []; let m = this.companyMetrics(c);
    c.utE = c.utE === undefined ? m.util : c.utE * .6 + m.util * .4;
    const h = c.hist.slice(-3), prof = h.length >= 3 && h.every(x => x.net > 0), cost = Math.round(T.start * (1 + .1 * (c.sites - 1)) / 1000) * 1000;
    const per = Math.max(1, m.ebitda / Math.max(1, c.sites)) * .7, pb = cost / per, lim = 24 + 60 * P.g * (.6 + .4 * s);
    if (prof && c.sites < ce.maxS && c.utE > .84 && pb < lim && r.u() < .25 + .4 * P.g) {
      if (c.cash - cost < res * .5 && P.debt > 0 && c.ebA > 0) { const x = Math.min(this.maxDebt(c) * P.debt * .6, cost); if (x > 0) this.borrow(c, x); }
      const o = this.capex(c, 'site'); if (o.ok) acts.push('apre una nuova sede (' + c.sites + '): rientro stimato in ' + Math.round(pb) + ' mesi');
    }
    m = this.companyMetrics(c);
    const wantSup = P.k === 'eff' ? 1 : (['mkt', 'vis', 'inn'].includes(P.k) && c.cash > res * 1.5 && m.margin > .12) ? 2 : 0;
    if ((c.sup || 0) !== wantSup) { c.sup = wantSup; acts.push('passa a fornitori ' + M.CO_SUP[wantSup][0].toLowerCase()); }
    const wantH = (m.util > .97 && m.margin > .08) ? 1 : ((c.hrs && m.util < .8) ? 0 : (c.hrs || 0));
    if ((c.hrs || 0) !== wantH) { c.hrs = wantH; acts.push(wantH ? 'attiva i turni estesi' : 'torna agli orari normali'); }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };
})();

