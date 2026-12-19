/* ============ Mercato Vivo — prodotti alternativi, fisco e vincoli dei prodotti (ext 22) ============
   Fondi pensione: capitale vincolato 8 anni, imposta sulla prestazione dal 15% al 9%, deduzione IRPEF dei versamenti.
   Polizze e gestioni separate: penale di riscatto nei primi anni. Hedge fund: riscatto mensile. Private equity: ticket minimo, blocco 8 anni, mercato secondario con sconto. */
(function () {
  const GP = M.Game.prototype, order0 = GP.order, ye0 = GP.yearEnd;
  const PEN = [.04, .03, .02, .01, .005], LOCK = 8, FPDED = 5164.57, IRPEF = .35, PEQMIN = 5e4;
  M.altRate = yrs => Math.max(.09, .15 - .003 * Math.max(0, yrs - 15)); // aliquota sulla prestazione previdenziale
  M.FP_DED = FPDED;
  GP.altOn = function () { return this.st.ext >= 23; };
  const nn = x => M.f.n1(x).replace('.', ',');
  GP.order = function (g, qty, quiet) {
    const w = this.w, p = this.p, f = this.st.ext >= 23 && !this._force ? w.fundMap[g] : null, pr = f && f.kind === 'm' ? f.prod : null;
    if (!pr || pr === 'fc' || pr === 'etf') return order0.call(this, g, qty, quiet);
    const ps = p.pos[g], q0 = ps ? ps.q : 0, c0 = ps ? ps.c : 0, yrs = ps && ps.t0 !== undefined ? (w.day - ps.t0) / 252 : 0;
    if (qty < 0 && q0 > 0) {
      if (pr === 'fp' && yrs < LOCK) return { ok: false, msg: 'Previdenza complementare: il capitale è vincolato. Anticipazioni e riscatti sono possibili dopo 8 anni dal primo versamento (mancano ' + nn(LOCK - yrs) + ' anni)' };
      if (pr === 'hdg' && w.day % 21 !== 0) return { ok: false, msg: 'Hedge fund: si riscatta una volta al mese, nel giorno di valorizzazione (prossimo tra ' + (21 - w.day % 21) + ' giorni di borsa)' };
    }
    if (qty > 0 && pr === 'peq' && qty * this.px(g) < PEQMIN - 1) return { ok: false, msg: 'Private equity: ticket minimo 50.000 €' };
    const res = order0.call(this, g, qty, true); if (!res.ok) return res;
    const np = p.pos[g]; if (qty > 0 && np && np.t0 === undefined) np.t0 = ps && ps.t0 !== undefined ? ps.t0 : w.day;
    if (qty > 0 && pr === 'fp') p.fpY = (p.fpY || 0) + res.val;
    let note = '';
    if (qty < 0 && q0 > 0) {
      const close = Math.min(-qty, q0), val = res.val;
      if (pr === 'fp') { const rate = M.altRate(yrs), tax = rate * c0 * close; p.realY -= (res.price - c0) * close; p.cash -= tax; p.taxPaid += tax; if (this.fyAdd) this.fyAdd('ctx', tax); note = ' · imposta sulla prestazione ' + Math.round(rate * 100) + '%: ' + M.f.eur(tax); }
      else if ((pr === 'ul' || pr === 'gs') && yrs < 5) { const pen = PEN[Math.floor(yrs)] * val; p.cash -= pen; p.realY -= pen; note = ' · penale di riscatto ' + M.f.eur(pen); }
      else if (pr === 'peq' && yrs < LOCK) { const d = .25 * val; p.cash -= d; p.realY -= d; note = ' · mercato secondario, sconto del 25%: ' + M.f.eur(d); }
    }
    if (!quiet) this.say((qty > 0 ? 'Acquisto ' : 'Vendita ') + M.f.q(Math.abs(qty)) + ' ' + this.tkOf(g) + ' a ' + M.f.px(res.price) + ' (' + M.f.eur(res.val) + ')' + note, 'mid');
    this.dirty = true; return res;
  };
  GP.yearEnd = function () {
    const p = this.p, y = p.fpY || 0; p.fpY = 0;
    if (this.st.ext >= 23 && y > 0 && this.st.tax && (this.st.res === undefined || this.st.res === 'Italia')) { const ded = Math.min(FPDED, y), cr = ded * IRPEF; p.cash += cr; this.say('Deduzione dei versamenti alla previdenza (' + M.f.eur(ded) + ' su ' + M.f.eur(y) + ' versati, limite 5.164 €): rimborso IRPEF al 35% di ' + M.f.eur(cr), 'up'); }
    return ye0.call(this);
  };

  /* ---------- classificazione e filtri del catalogo ---------- */
  { const fk = M.fundKind, fg = M.fundGroup;
    M.fundKind = function (f) { return f && (f.prod === 'hdg' ? 'Hedge fund' : f.prod === 'peq' ? 'Private equity' : null) || fk(f); };
    M.fundGroup = function (f) { return f && (f.prod === 'hdg' || f.prod === 'peq') ? 'Alternativi' : fg(f); };
    const o = M.ACF && M.ACF.fund && M.ACF.fund.find(x => x.k === 'f2'); if (o && !o.o.some(x => x[0] === 'Pens')) o.o.push(['Pens', 'Fondi pensione (tutti i comparti)'], ...['Garantito', 'Obbligazionario Puro', 'Obbligazionario Misto', 'Prudente', 'Bilanciato', 'Crescita', 'Dinamico', 'Azionario'].map(n => ['Pens:Comparto ' + n, '   · Pensione, comparto ' + n.toLowerCase()]), ['Pens:Ciclo', '   · Pensione, ciclo di vita']);
    if (o && !o.o.some(x => x[0] === 'Hedge fund')) o.o.push(['Monetario', 'Monetari'], ['Materie prime', 'Oro e materie prime'], ['Hedge fund', 'Hedge fund e strategie alternative'], ['Private equity', 'Private equity e debito privato']);
  }
  // costo/ricavo dei prodotti assicurativi e degli alternativi per la società di gestione del giocatore
  M.ALT_PRODF = { hdg: .5, peq: .3 };

  /* ---------- mandati istituzionali sugli alternativi (hedge fund e private equity) ---------- */
  if (GP.instFund) {
    M.INST_CAT.hdg = 'hedge fund e strategie alternative'; M.INST_CATP.hdg = 'hedge fund'; M.INST_CAT.peq = 'private equity e debito privato'; M.INST_CATP.peq = 'private equity';
    M.INST_VOL.hdg = .12; M.INST_VOL.peq = .4; M.INST_FEE.hdg = [.6, 1.0]; M.INST_FEE.peq = [.8, 1.4]; M.INST_TER.hdg = 2.6; M.INST_TER.peq = 3.0;
    M.INST_PROF.prev.w.hdg = 1; M.INST_PROF.prev.w.peq = 1; M.INST_PROF.ass.w.hdg = .5; M.INST_PROF.ass.w.peq = .6; M.INST_PROF.ban.w.hdg = 1; M.INST_PLAT.ban.push('hdg');
    const iF = GP.instFund, iE = GP.instElig, iB = GP.instBench, iT = GP.instBenchTxt, iR = GP.instReq;
    GP.instFund = function (f) { const F = iF.call(this, f); if (this.w.ext >= 23 && (f.prod === 'hdg' || f.prod === 'peq')) F.cat = f.prod; return F; };
    GP.instElig = function (o) {
      const base = iE.call(this, o); if (this.w.ext < 23) return base; const oo = typeof o === 'string' ? { cat: o, req: {} } : o, cat = oo.cat || oo.cls; if (cat !== 'hdg' && cat !== 'peq') return base;
      const out = []; for (const g of this.p.am.funds) { const f = this.w.fundMap[g]; if (!f || f.closed || f.kind !== 'm' || f.prod !== cat) continue; if (!this.instCheck(f, oo).length) out.push(f); }
      out.sort((x, y) => (y.stars || 3) - (x.stars || 3) || x.ter - y.ter); return out;
    };
    GP.instBench = function (cat, n, th) {
      if (cat === 'hdg') { const m = iB.call(this, 'mon', n); return m === null ? null : m + .03 * n / 252; } if (cat === 'peq') return iB.call(this, 'eq', n);
      return iB.call(this, cat, n, th);
    };
    GP.instBenchTxt = function (o) { const cat = o.cat || o.cls; if (cat === 'hdg') return 'monetario + 3% l\'anno'; if (cat === 'peq') return 'indice azionario mondiale'; return iT.call(this, o); };
    GP.instReq = function (prof, cat, u) { const R = iR.call(this, prof, cat, u); if (cat === 'hdg') R.days = Math.round(R.days * 1.5); if (cat === 'peq') R.days = Math.round(R.days * 3); return R; };
  }
})();

