/* ============ Quotazione in borsa della banca ============ */
(function () {
  const GP = M.Game.prototype, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  GP.bkPBt = function (b) { const h = b.eqHist || []; const g = h.length > 20 && h[0] > 0 ? Math.pow(Math.max(.01, b.eq() / h[0]), 252 / h.length) - 1 : 0, cet = this.bankCet1(b), x = this.bk2(b); return clp(.85 + 3.5 * g + (cet > .13 ? .1 : 0) - (cet < .09 ? .25 : 0) - (x.stl && x.stl.pass === false ? .2 : 0) + (this.w.reg === 2 ? -.15 : 0), .5, 2); };
  GP.bkIpoVal = function (b) { return b.ipo ? Math.max(0, b.eq()) * b.ipo.pb : Math.max(0, b.eq()); };
  GP.bkIpoCan = function (b) { if (b.ipo) return 'La banca è già quotata'; const c = this.bankCet1(b); if (b.eq() < 15e6) return 'Per quotarsi servono almeno 15 milioni di patrimonio'; if (c < .11) return 'Il CET1 deve essere almeno all\'11%'; if (this.bk2(b).stl && this.bk2(b).stl.pass === false) return 'Non puoi quotarti con lo stress test non superato'; return ''; };
  GP.bkIpo = function (pct) {
    const b = this.p.bank; if (!b || b.failed) return { ok: false, msg: 'Nessuna banca' }; const e = this.bkIpoCan(b); if (e) return { ok: false, msg: e }; pct = clp(+pct, .1, .4); const pb = this.bkPBt(b), R = pct / (1 - pct) * pb * b.eq(), fee = R * .03;
    b.cash += R - fee; b.acc.opex += fee; b.ipo = { d: this.w.day, own: 1 - pct, pb, divp: .3, raised: R, e0: b.eq(), paid: 0, got: 0 }; this.dirty = true; this.say('Quotazione di ' + b.name + ': raccolti ' + M.f.eur(R) + ' vendendo il ' + Math.round(pct * 100) + '%', 'up'); return { ok: true, msg: 'Quotata in borsa: raccolti ' + M.f.eur(R) + ' (costi ' + M.f.eur(fee) + ')' };
  };
  GP.bkDivP = function (v) { const b = this.p.bank; if (!b || !b.ipo) return { ok: false, msg: 'Non quotata' }; b.ipo.divp = clp(b.ipo.divp + v, 0, .6); this.dirty = true; return { ok: true }; };
  GP.bkBuyback = function () {
    const b = this.p.bank; if (!b || !b.ipo) return { ok: false, msg: 'Non quotata' }; const I = b.ipo, pub = 1 - I.own; if (pub < .05) return { ok: false, msg: 'Flottante troppo piccolo' }; const sh = Math.min(.1, pub), cost = sh * Math.max(0, b.eq()) * I.pb * 1.05;
    if (b.cash - cost < .07 * b.dep || (b.eq() - cost) / Math.max(1, this.bankRwa(b)) < .115) return { ok: false, msg: 'Capitale o liquidità insufficienti per il riacquisto' }; b.cash -= cost; I.own = Math.min(1, I.own + sh * (1 - I.own) / Math.max(.01, 1 - I.own) * 0 + sh); I.e0 = b.eq(); this.dirty = true; return { ok: true, msg: 'Riacquistato il ' + Math.round(sh * 100) + '% a ' + M.f.eur(cost) };
  };
  const m0 = GP.bk2Month; GP.bk2Month = function (b) {
    m0.call(this, b); const I = b.ipo; if (!I || b.failed) return; I.pb = clp(I.pb * .88 + this.bkPBt(b) * .12, .5, 2);
    I.n = (I.n || 0) + 1; if (I.n % 3 === 0) { const pr = Math.max(0, b.eq() - I.e0); let D = Math.min(pr * I.divp, b.cash - .07 * b.dep - 1, b.eq() - .105 * this.bankRwa(b)); if (D > 1) { b.cash -= D; const mine = D * I.own * (1 - (this.st.tax ? M.taxOf(this.st.res)[1] : 0)); this.p.cash += mine; I.paid += D; I.got += mine; I.e0 = b.eq(); } else I.e0 = Math.max(I.e0, b.eq() - pr * (1 - 0)); }
  };
  const nw0 = GP.nwParts; GP.nwParts = function () { const r = nw0.call(this), b = this.p.bank; if (b && !b.failed && b.ipo) { const d = b.ipo.own * this.bkIpoVal(b) - Math.max(0, b.eq()); r.bk += d; r.total += d; } return r; };
})();

