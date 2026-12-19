/* ============ Mercato Vivo — profilo del portafoglio: tipologia e indice di rischio (stesso metodo per te e per i clienti) ============ */
(function () {
  const GP = M.Game.prototype;
  /* indice di rischio 1-7 dalla volatilità annua stimata (scala come quella dei documenti dei fondi) */
  M.PTF_IDX = [.005, .02, .05, .10, .15, .25];
  M.PTF_IDXN = ['', 'Molto basso', 'Basso', 'Medio-basso', 'Medio', 'Medio-alto', 'Alto', 'Molto alto'];
  GP.ptfIdx = function (sd) { let i = 1; for (const t of M.PTF_IDX) { if (sd > t) i++; else break; } return i; };
  /* "cliente fittizio" che contiene i titoli personali: così l'analisi è identica a quella dei clienti */
  GP.ptfPseudo = function () { const p = this.p, pos = {}; for (const g in p.pos) { const x = p.pos[g]; if (x && x.q > 0 && this.w.PX[+g] > 0) pos[g] = x.q; } return { cash: Math.max(0, p.cash), pos, me: 1 }; };
  /* posizioni di un cliente nel formato personale {g:{q,c}} per le tabelle per paese, settore e valuta */
  GP.ptfPosOf = function (c) { const o = {}; for (const g in c.pos) { const q = c.pos[g]; if (q > 0) o[g] = { q, c: (c.bk && c.bk[g] ? c.bk[g] / q : this.w.PX[+g]) }; } return o; };
  GP.ptfType = function (X) {
    const e = X.e, liq = e[0], bo = e[1], st = e[2], gold = e[3], cr = e[4]; let t;
    if (liq > .7) t = 'Liquidità'; else if (cr > .25) t = 'Speculativo (cripto)'; else if (st < .1 && bo > .5) t = 'Obbligazionario'; else if (st < .2) t = 'Prudente'; else if (st < .4) t = 'Moderato'; else if (st < .6) t = 'Bilanciato'; else if (st < .8) t = 'Dinamico'; else t = 'Azionario aggressivo';
    const tags = []; if (X.maxS > .25) tags.push('concentrato su un titolo'); if (X.inc > .3) tags.push('orientato al reddito'); if (X.gov > .5) tags.push('titoli di Stato'); if (X.sect > .3) tags.push('tematico'); if (X.hot > .25) tags.push('titoli di moda'); if (gold > .15) tags.push('materie prime e oro'); if (cr > .05 && cr <= .25) tags.push('con cripto'); if (X.usd > .3) tags.push('molto in dollari'); if (X.home > .5) tags.push('molto Italia');
    return { t, tags };
  };
  GP.ptfProfile = function (c) {
    const X = this.advExpo(c), sd = Math.max(.003, X.sd), mu = X.mu, ty = this.ptfType(X), idx = this.ptfIdx(sd), V = this.advVal(c);
    const tags = ty.tags.slice(); if (c.me) { const eq = this.equity(), gr = this.gross(); if (eq > 0 && gr / eq > 1.1) tags.push('a leva'); }
    const P = { X, e: X.e, V, sd, mu, idx, lab: M.PTF_IDXN[idx], type: ty.t, tags, worst: mu - 1.65 * sd, worstE: V * (mu - 1.65 * sd), pLoss: 1 - (function (x) { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; })(mu / sd), maxS: X.maxS };
    if (!c.me && c.rs !== undefined) { const lim = M.A_RISKSD[Math.min(c.rs, c.rr) - 1]; P.lim = lim; P.limIdx = this.ptfIdx(lim); }
    return P;
  };
  GP.ptfMe = function () { return this.ptfProfile(this.ptfPseudo()); };
})();

