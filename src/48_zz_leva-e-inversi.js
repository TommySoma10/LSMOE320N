/* ============ Mercato Vivo — ETF e fondi a leva e inversi (ext 43) ============
   La leva è un campo del fondo (f.lev: 2, 3, -1, -2) applicato ogni giorno in stepFund. Qui: classificazione, filtro nel catalogo,
   idoneità del consulente, mandati istituzionali. */
(function () {
  const GP = M.Game.prototype, GP2 = GP;
  M.LEVN = { 2: '2x', 3: '3x', '-1': '−1x', '-2': '−2x' };
  M.levTxt = lev => lev ? (lev > 0 ? 'Leva ' + lev + 'x' : 'Inverso ' + String(lev).replace('-', '−') + 'x') : '';
  { const fk = M.fundKind; M.fundKind = function (f) { return f && f.lev ? 'Leva e inversi' : fk(f); };
    const o = M.ACF && M.ACF.etf && M.ACF.etf.find(x => x.k === 'f1'); if (o && !o.o.some(x => x[0] === 'Leva e inversi')) o.o.push(['Leva e inversi', 'A leva e inversi (rischio molto alto)']); }
  /* esposizione per il consulente: un fondo a leva espone più (o in senso opposto) del suo paniere */
  { const c0 = GP.advClassify; GP.advClassify = function (g) { const q = c0.call(this, g), f = this.w.fundMap && this.w.fundMap[g]; if (!f || !f.lev || this.w.ext < 43) return q; const l = f.lev; return Object.assign({}, q, { ex: q.ex.map(x => x * l), ix: (q.ix || 0) * Math.abs(l), hot: 1, lev: l }); }; }
  { const v0 = GP.advViol; GP.advViol = function (c) { const out = v0.call(this, c); if (this.w.ext < 43) return out; const W = this.advW(c); let x = 0; for (const k in W) { const f = this.w.fundMap[+k]; if (f && f.lev) x += W[k]; }
      if (x > .005 && (c.rr || 3) < 5) out.push({ k: 'lev', s: x > .05 ? 2 : 1, t: 'Detiene prodotti a leva o inversi (' + M.f.pc(x, 0) + ' del portafoglio): non sono adatti a un risparmiatore con questo profilo' }); return out; }; }
  /* i prodotti a leva non sono ammessi nei mandati istituzionali */
  if (GP.instElig) { const e0 = GP.instElig; GP.instElig = function () { const r = e0.apply(this, arguments); return Array.isArray(r) ? r.filter(f => !f.lev) : r; }; }
})();
