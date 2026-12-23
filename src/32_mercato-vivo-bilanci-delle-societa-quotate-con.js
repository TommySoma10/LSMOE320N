/* ============ Mercato Vivo — bilanci delle società quotate, conto in valute, valuta di bilancio ============ */
(function () {
  const GP = M.Game.prototype, hu = M.hu, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eur = v => M.f.eur(v);

  /* ---------- 1. bilanci stimati delle società quotate (coerenti con prezzo, utile per azione, settore, tassi) ---------- */
  // per settore: margine netto, ROE, leva (debito/patrimonio), ricavi per dipendente (€), ammortamenti/ricavi, liquidità/attivo
  const FP = { tec: [.17, .17, .35, 420e3, .05, .25], fin: [.22, .11, 2.6, 330e3, .03, .12], san: [.13, .14, .6, 300e3, .05, .15], ene: [.08, .10, .7, 900e3, .07, .08], cic: [.06, .13, .9, 220e3, .04, .10], dif: [.07, .15, .8, 280e3, .035, .08], ind: [.07, .13, .8, 260e3, .045, .09], mat: [.08, .11, .7, 450e3, .06, .09], uti: [.09, .09, 1.4, 700e3, .07, .04], imm: [.30, .06, 1.1, 1500e3, .02, .05], tel: [.09, .09, 1.2, 520e3, .08, .07] };
  GP.finOf = function (g) {
    const w = this.w; if (!(g < M.NS) || M.cls(g) !== 's' || !(w.shares[g] > 0) || !(w.PX[g] > 0)) return null;
    const sk = M.SECT[w.sec[g]] ? M.SECT[w.sec[g]].k : 'ind', F = FP[sk] || FP.ind, v = hu(this.st.seed, g, 9001), v2 = hu(this.st.seed, g, 9002), cur = w.cur_[g] === undefined ? 0 : w.cur_[g];
    const cap = w.capM(g), P51 = w.epn && w.epn !== w.eps, ni = w.eps[g] * w.shares[g], nn = P51 ? w.epn[g] * w.shares[g] : ni, nm = clp(F[0] * (.6 + .8 * v), .02, .45);
    /* nn = utile normale: ricavi e patrimonio non cambiano di colpo quando un trimestre chiude in perdita */
    const rev = nn > 0 ? nn / nm : Math.max(cap / (2.5 * (.6 + .8 * v)), .5), roe = clp(F[1] * (.6 + .8 * v2), .04, .3);
    const equity = nn > 0 ? Math.max(nn / roe, cap * .12) : Math.max(cap / 1.3, .3), lev = F[2] * (.5 + 1.0 * v2);
    const S = this.p && this.p.mna && this.p.mna.cons && this.p.mna.cons[g] || [], cdebt = S.reduce((a, z) => a + z.debt * Math.pow(.92, Math.max(0, (w.day - z.d) / 252)), 0), gw = S.reduce((a, z) => a + z.gw, 0);
    const debt0 = equity * lev, debt = debt0 + cdebt, rate = (w.cb[cur] === undefined ? w.pol : w.cb[cur]) + 2.2, interest = debt * rate / 100;
    const ebitda = P51 ? (ni > 0 ? ni / .74 : ni) + interest + rev * F[4] : ni > 0 ? ni / .74 + interest + rev * F[4] : rev * (nm * .6 + F[4]) - interest * .2, cash = (equity + debt) * F[5] * (.7 + .6 * v);
    const assets = equity + debt + rev * .12 + gw, emp = Math.round(rev * 1e6 / (F[3] * (.7 + .6 * v)));
    const gg = clp((M.SECT[w.sec[g]] ? M.SECT[w.sec[g]].g : .05) * .8 + w.gt[g], -.08, .25), yrs = [], H = w.nih || [], HD = w.nihD || [];
    for (let k = 4; k >= 1; k--) { const ix = H.length - k; let n0, est = false; if (ix >= 0) n0 = H[ix][g]; else { n0 = nn / Math.pow(1 + gg, k); est = true; } const r0 = !P51 && nm > 0 && n0 > 0 ? n0 / nm : rev / Math.pow(1 + gg, k); yrs.push({ y: k, rev: r0, ni: n0, est, lab: ix >= 0 ? 'Anno ' + (Math.floor(HD[ix] / 252)) : '−' + k + ' a' }); }
    yrs.push({ y: 0, rev, ni, est: false, lab: 'Ora' });
    return { rev, ebitda, ni, debt, cash, nd: debt - cash, equity, assets, emp, roe: ni / equity, nm: ni / rev, lev: ebitda > 0 ? (debt - cash) / ebitda : null, pb: cap / equity, yrs, gw, cdebt, sector: sk, pay: w.pay[g] * Math.max(0, ni), gg };
  };
  // istantanea dell'utile di ogni titolo a fine anno (si ricostruisce da sola al caricamento perché il mercato viene rigiocato dal seed)
  const st0 = M.World.prototype.step;
  M.World.prototype.step = function () {
    const r = st0.apply(this, arguments);
    if (this.day > 0 && this.day % 252 === 251) { const a = new Float32Array(M.NS); for (let i = 0; i < M.NS; i++) a[i] = this.alive[i] ? this.eps[i] * this.shares[i] : 0; (this.nih = this.nih || []).push(a); (this.nihD = this.nihD || []).push(this.day); if (this.nih.length > 8) { this.nih.shift(); this.nihD.shift(); } }
    return r;
  };
  // registra l'effetto dell'acquisizione sul bilancio dell'acquirente: debito per finanziare e avviamento pagato
  if (GP.mnaSettle) {
    const ms = GP.mnaSettle;
    GP.mnaSettle = function (x) {
      const w = this.w, S = this.p.mna; if (S && x && x.ok !== false) { const cT = w.capM(x.tgt), cost = cT * (1 + (x.prem || 0)), stock = x.kind === 'fus', tf = this.finOf(x.tgt);
        S.cons = S.cons || {}; (S.cons[x.acq] = S.cons[x.acq] || []).push({ d: w.day, t: x.tgt, debt: Math.round((stock ? 0 : cost * .65 * .95 + (tf ? tf.debt : 0)) * 100) / 100, gw: Math.round(Math.max(0, cost - (tf ? tf.equity : cT * .5)) * 100) / 100, fe: x.fe, ns: x.ns, kind: x.kind }); }
      return ms.call(this, x);
    };
  }

  /* ---------- 2. conto in valute ---------- */
  M.FX_SPREAD = .003;
  GP.fxVal = function (cu) { const u = (this.p.fxc || {})[cu] || 0; return u * this.w.fxL[cu]; };
  GP.fxTot = function () { let t = 0; for (const k in (this.p.fxc || {})) t += this.fxVal(+k); return t; };
  GP.fxBuy = function (cu, e) {
    const p = this.p, w = this.w; e = Math.round(e || 0); if (!M.CUR[cu]) return { ok: false, msg: 'Valuta non valida' }; if (!(e >= 100)) return { ok: false, msg: 'Importo minimo 100 €' }; if (p.cash < e) return { ok: false, msg: 'Liquidità insufficiente' };
    const u = e * (1 - M.FX_SPREAD) / w.fxL[cu]; p.cash -= e; p.fxc = p.fxc || {}; p.fxb = p.fxb || {}; p.fxc[cu] = (p.fxc[cu] || 0) + u; p.fxb[cu] = (p.fxb[cu] || 0) + e; this.dirty = true;
    this.say('Cambiati ' + eur(e) + ' in ' + M.CUR[cu].k + ' (' + M.f.n0(u) + ' ' + M.CUR[cu].k + ')', 'mid'); return { ok: true, u };
  };
  GP.fxSell = function (cu, u) {
    const p = this.p, w = this.w, have = (p.fxc || {})[cu] || 0; u = Math.min(have, u); if (!(u > 0)) return { ok: false, msg: 'Non hai questa valuta' };
    const e = u * w.fxL[cu] * (1 - M.FX_SPREAD), frac = u / have, basis = (p.fxb[cu] || 0) * frac, gain = e - basis, tax = this.st.tax && gain > 0 ? gain * TAXCG : 0;
    p.fxc[cu] = have - u; p.fxb[cu] = (p.fxb[cu] || 0) - basis; if (p.fxc[cu] < 1e-6) { delete p.fxc[cu]; delete p.fxb[cu]; } p.cash += e - tax; p.taxPaid += tax; this.dirty = true;
    this.say('Venduti ' + M.f.n0(u) + ' ' + M.CUR[cu].k + ': incassati ' + eur(e - tax) + (gain >= 0 ? ' (guadagno di cambio ' : ' (perdita di cambio ') + eur(Math.abs(gain)) + ')', gain >= 0 ? 'up' : 'dn'); return { ok: true, e: e - tax };
  };
  /* cambio tra due valute (anche l'euro): vendi la prima e compra la seconda; spread 0,3% su ogni passaggio, con l'euro uno solo */
  GP.fxCross = function (from, to, e) {
    e = Math.round(e || 0); if (from === to) return { ok: false, msg: 'Scegli due valute diverse' };
    if (from === 'eur') return this.fxBuy(+to, e); if (to === 'eur') { const u = e / this.w.fxL[+from]; return this.fxSell(+from, u); }
    const have = (this.p.fxc || {})[+from] || 0, w = this.w; if (!(e >= 100)) return { ok: false, msg: 'Importo minimo 100 €' }; if (!M.CUR[+from] || !M.CUR[+to]) return { ok: false, msg: 'Valuta non valida' };
    const u = Math.min(have, e / w.fxL[+from]); if (!(u > 0)) return { ok: false, msg: 'Non hai questa valuta' };
    const r = this.fxSell(+from, u); if (!r.ok) return r; return this.fxBuy(+to, Math.floor(r.e));
  };
  const nw1 = GP.nwParts; GP.nwParts = function () { const r = nw1.call(this), v = this.fxTot(); if (v) { r.pers += v; r.total += v; } return r; };
  const ed1 = GP.entitiesDay;
  GP.entitiesDay = function () {
    ed1.call(this); const p = this.p, w = this.w;
    if (w.day % 21 === 0 && p.fxc) for (const k in p.fxc) { const r = Math.max(0, (w.cb[+k] === undefined ? 0 : w.cb[+k]) - .5) / 100 / 12 * (this.st.tax ? 1 - TAXDIV : 1); p.fxc[k] *= 1 + r; }
    // traduzione dei saldi in valuta estera di società e holding: cassa meno debito seguono il cambio
    for (const e of (p.companies || []).concat(p.hold || [])) {
      if (e.cur === undefined || e.cur === null || !M.CUR[e.cur]) continue; const f = w.fxL[e.cur], expo = (e.cash || 0) - (e.debt || 0);
      if (e.fxP > 0 && f > 0 && f !== e.fxP && !e.hedge) { const dl = expo * (f / e.fxP - 1); e.cash += dl; e.fxG = (e.fxG || 0) + dl; }
      if (!e.isH && w.day % 21 === 0 && e.fx0 > 0 && !e.hedge) { const m = e.m || {}, k = f / e.fx0 - 1, eb = (m.ebitda || 0); const d = eb * k; if (isFinite(d)) { e.cash += d; e.opG = (e.opG || 0) + d; e.opRev = (m.rev || 0) * k; e.opCost = ((m.rev || 0) - eb) * k; } }
      e.fxP = f; if (e.hedge && w.day % 21 === 0) { const cost = Math.abs(expo) * .0015; e.cash -= cost; e.hedgeC = (e.hedgeC || 0) + cost; }
    }
  };

  /* ---------- 3. valuta di bilancio di società e holding ---------- */
  GP.coCurrency = function (key, cu) {
    const e = this.shEnt ? this.shEnt(key) : null; if (!e) return { ok: false, msg: 'Società non trovata' }; cu = cu === '' || cu === null || cu === undefined || cu === 'eur' ? null : +cu; if (cu !== null && !M.CUR[cu]) return { ok: false, msg: 'Valuta non valida' };
    const cur = e.cur === undefined ? null : e.cur; if (cur === cu) return { ok: false, msg: 'Già in questa valuta' };
    const fee = Math.max(0, e.cash || 0) * M.FX_SPREAD; if ((e.cash || 0) < fee) return { ok: false, msg: 'Cassa insufficiente per il cambio' }; e.cash -= fee;
    if (cu === null) { delete e.cur; delete e.fxP; delete e.fx0; } else { e.cur = cu; e.fxP = this.w.fxL[cu]; e.fx0 = e.fxP; e.fxG = 0; e.opG = 0; }
    this.say((e.name || 'Società') + ': bilancio in ' + (cu === null ? 'euro' : M.CUR[cu].k) + (fee > 1 ? ' (costo del cambio ' + eur(fee) + ')' : ''), 'mid'); if (this.refreshCompany && !e.isH) this.refreshCompany(e); this.dirty = true; return { ok: true };
  };

  /* ---------- 4. dividendi nella valuta del titolo ---------- */
  GP.divCur = function (gi) {
    const w = this.w; if (gi < M.NS) { const cu = w.cur_[gi]; return cu === undefined || cu === M.EURI || !M.CUR[cu] ? null : cu; }
    for (const e of (this.p.companies || []).concat(this.p.hold || [])) if (e.listed && e.gid === gi) return e.cur === undefined || e.cur === null || !M.CUR[e.cur] ? null : e.cur; return null;
  };
  GP.divCredit = function (gi, v) {
    const p = this.p, cu = this.divCur(gi); if (cu === null) { p.cash += v; return; }
    if (p.fxc && p.fxc[cu] > 0) { p.fxc[cu] += v / this.w.fxL[cu]; p.fxb = p.fxb || {}; p.fxb[cu] = (p.fxb[cu] || 0) + v; p.fxDiv = (p.fxDiv || 0) + v; }
    else { p.cash += v * (1 - M.FX_SPREAD); p.fxFee = (p.fxFee || 0) + v * M.FX_SPREAD; }
  };

  /* ---------- 5. copertura del cambio, quotazione in valuta, versamenti dal conto valute ---------- */
  GP.coHedge = function (key, on) { const e = this.shEnt(key); if (!e || e.cur === undefined || e.cur === null) return { ok: false, msg: 'Il bilancio è già in euro' }; e.hedge = !!on; if (e.fxP !== undefined) e.fxP = this.w.fxL[e.cur]; if (!on) e.fx0 = this.w.fxL[e.cur]; this.say((e.name || 'Società') + (on ? ': copertura del cambio attiva (costo 0,15% al mese dell\'esposizione)' : ': copertura del cambio disattivata'), 'mid'); this.dirty = true; return { ok: true }; };
  GP.fxFund = function (key, cu, eurAmt) {
    const e = this.shEnt(key), p = this.p; if (!e) return { ok: false, msg: 'Società non trovata' }; eurAmt = Math.round(eurAmt || 0); if (!(eurAmt >= 100)) return { ok: false, msg: 'Importo minimo 100 €' };
    const have = (p.fxc || {})[cu] || 0, u = eurAmt / this.w.fxL[cu]; if (u > have + 1e-9) return { ok: false, msg: 'Nel conto hai solo ' + eur(have * this.w.fxL[cu]) }; const frac = u / have, basis = (p.fxb[cu] || 0) * frac;
    p.fxc[cu] = have - u; p.fxb[cu] = (p.fxb[cu] || 0) - basis; if (p.fxc[cu] < 1e-6) { delete p.fxc[cu]; delete p.fxb[cu]; }
    const same = e.cur === cu, got = eurAmt * (same ? 1 : 1 - M.FX_SPREAD); e.cash += got; e.invested = (e.invested || 0) + got; if (e.inv !== undefined || !e.isH) { }
    this.say('Versati ' + eur(eurAmt) + ' dal conto in ' + M.CUR[cu].k + ' a ' + e.name + (same ? ' (stessa valuta, nessun costo di cambio)' : ''), 'up'); if (!e.isH) this.refreshCompany(e); this.dirty = true; return { ok: true };
  };
  const ip1 = GP.ipo; GP.ipo = function (c, f, ex, cf) { const r = ip1.call(this, c, f, ex); if (r && r.ok && cf && ex !== undefined && ex !== null && ex !== '') { const cu = M.EXCH[+ex].cu; if (cu !== M.EURI && M.CUR[cu] && c.cur !== cu) this.coCurrency('c' + c.id, cu); } return r; };
  const hi1 = GP.holdIpo; GP.holdIpo = function (id, f, ex, cf) { const r = hi1.call(this, id, f, ex); if (r && r.ok && cf && ex !== undefined && ex !== null && ex !== '') { const cu = M.EXCH[+ex].cu, h = this.holdOf(id); if (cu !== M.EURI && M.CUR[cu] && h && h.cur !== cu) this.coCurrency('h' + id, cu); } return r; };
})();

