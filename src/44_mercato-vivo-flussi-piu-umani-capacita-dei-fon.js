/* ============ Mercato Vivo — flussi più umani, capacità dei fondi, storia delle società, rischi del team (ext 29) ============
   1. Chi investe insegue il rendimento con ritardo (guarda l'ultimo anno finito da un trimestre) e nelle crisi i riscatti arrivano insieme: peggio per i fondi rischiosi e per i risparmiatori.
   2. Un fondo azionario troppo grande rende meno: ogni strategia ha una capacità oltre la quale l'extra-rendimento si consuma.
   3. Quando un rivale viene assorbito o chiude, i suoi fondi passano a chi lo rileva e la storia resta scritta nella scheda.
   4. I gestori bravi e pagati poco ricevono offerte dai rivali (puoi trattenerli o lasciarli andare, e i clienti li seguono) e ogni tanto si verificano errori operativi. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu;
  GP.hmOn = function () { return this.st.ext >= 29 && this.dgOn(); };
  /* ---- 1. flussi ---- */
  GP.hmLag = function (g) { const w = this.w, L = M.L, dd = w.day - 1; if (dd - 315 < 1 || 315 >= L - 2) return null; const a = w.H[g * L + ((dd - 63) % L)], b = w.H[g * L + ((dd - 315) % L)]; return a > 0 && b > 0 ? a / b - 1 : null; };
  GP.hmRef = function () { const r = this.hmLag(this.w.E_WORLD); return r === null ? 0 : r; };
  const ad2 = GP.amDay;
  GP.amDay = function () {
    if (!this.hmOn()) return ad2.call(this); const a = this.p.am, w = this.w, pre = {}; for (const g of a.funds) { const d = a.fd[g]; if (d) pre[g] = d.flows || 0; }
    ad2.call(this); const px = w.PX[w.E_WORLD]; a.mkhi = Math.max(px, (a.mkhi || px) * (1 - .00015)); const P = clp((1 - px / a.mkhi - .10) / .25, 0, 1); a.pan = P;
    for (const g of a.funds) {
      const d = a.fd[g], f = w.fundMap[g]; if (!d || !f || d.aum <= 0) continue; const dF = (d.flows || 0) - pre[g];
      if (f.kind === 'm' && dF > 0) { const r = this.hmLag(g); if (r !== null) { const ex = r - (this.bmRef ? this.bmRef(g) : this.hmRef()), x = dF * clp(1.5 * clp(ex, -.2, .2), -.35, .35) * (this.bmAdj ? this.bmAdj(g, ex) : 1); d.aum = Math.max(0, d.aum + x); d.flows += x; } }
      if (P > 0) { const s = d.sa || {}, t = d.aum, k = .0006 * (1 + .8 * (s.ind || 0) / t + .4 * (s.adv || 0) / t - .5 * (s.co || 0) / t), pf = { fp: .1, gs: .2, ul: .25, peq: 0, hdg: .6 }[f.prod]; let sf = pf === undefined ? 1 : pf; const v = this.sri ? this.sri(g) : null; if (v && v >= 5) sf *= 1.3; const red = Math.min(d.aum * .02, d.aum * P * Math.max(.0001, k) * sf); d.aum -= red; d.flows -= red; }
    }
  };
  /* ---- 2. capacità ---- */
  const CAPS = { eq: 6e9, bond: 25e9, mix: 12e9, flx: 10e9, mon: 40e9, gld: 8e9, rea: 4e9 };
  GP.hmCap = function (g) { const f = this.w.fundMap[g]; if (f.prod === 'hdg') return 3e9; if (f.prod === 'peq') return 1.5e9; let c = 'eq'; try { c = this.instFund(f).cat || 'eq'; } catch (e) { } return CAPS[c] || 8e9; };
  GP.hmCapPen = function (g) { const d = this.p.am.fd[g]; if (!d) return 0; return 1.0 * Math.log(1 + d.aum / this.hmCap(g)); };
  const sp2 = GP.amStaffPenalty;
  GP.amStaffPenalty = function () { sp2.call(this); if (!this.hmOn()) return; for (const g of this.p.am.funds) { const f = this.w.fundMap[g]; if (f && f.kind === 'm') f.alpha = (f.alpha || 0) - this.hmCapPen(g); } };
  /* ---- 3. storia: rivali assorbiti ---- */
  const if0 = GP.issuerFunds;
  GP.issuerFunds = function (id) {
    const a = this.p && this.p.am; if (this.st.ext < 29 || !a || !a.abs) return if0.call(this, id); const root = k => { let n = 0; while (a.abs[k] !== undefined && n++ < 8) k = a.abs[k]; return k; };
    if (a.abs[id] !== undefined) return []; let L = if0.call(this, id); for (const k in a.abs) if (root(+k) === id) L = L.concat(if0.call(this, +k)); return L;
  };
  const fa2 = GP.rivFundAum;
  GP.rivFundAum = function (g) {
    const a = this.p && this.p.am, f = this.w.fundMap[g]; if (this.st.ext < 29 || !a || !a.abs || !f || f.iss === undefined || a.abs[f.iss] === undefined) return fa2.call(this, g);
    let k = f.iss, n = 0; while (a.abs[k] !== undefined && n++ < 8) k = a.abs[k]; const rv = a.riv.find(x => x.id === k); if (!rv) return null; const S = this.capShares(rv); if (!S || S[g] === undefined) return null;
    return { aum: S[g] * rv.aum, share: S[g], tot: rv.aum, iss: rv.n, flow: (a.cfl && a.cfl[g]) || 0, sim: 1 };
  };
  const er0 = GP.entRoles;
  GP.entRoles = function (id) { const r = er0.call(this, id), a = this.p.am; if (this.st.ext >= 29 && a && a.gone) for (const k in a.gone) { const x = a.gone[k]; if (x.by === id) r.push('ha rilevato ' + x.n); } return r; };
  const rm2 = GP.amRivMonth;
  GP.amRivMonth = function () {
    if (this.st.ext < 29) return rm2.call(this); const a = this.p.am; if (!a.riv) { this.amRivInit(); } const before = {}, bAum = {}; for (const R of a.riv) { before[R.id] = R.n; bAum[R.id] = R.aum; } const n0 = (a.rnews || []).length, d0 = a.rnews && a.rnews[0];
    rm2.call(this); a.gone = a.gone || {}; a.abs = a.abs || {}; const news = (a.rnews || []).slice(0, Math.max(0, (a.rnews || []).length - 0)).filter(x => x.d >= this.w.day - 1);
    for (const R of a.riv) { if (before[R.id] === undefined || before[R.id] === R.n) continue; const old = before[R.id], nw = news.find(x => x.m.includes(old) && /acquisisce|chiude/.test(x.m)); let by = null; if (nw && /acquisisce/.test(nw.m)) { const o = a.riv.find(x => x.id !== R.id && nw.m.startsWith(x.n)); if (o) by = o.id; }
      if (by === null) { const big = a.riv.filter(x => x.id !== R.id && (x.t === 'sgr' || x.t === 'big') && !x.cp).sort((x, y) => y.aum - x.aum)[0]; if (big) by = big.id; } if (by === null) continue; while (a.abs[by] !== undefined) by = a.abs[by];
      a.gone[R.id] = { n: old, by, d: this.w.day, k: nw && /acquisisce/.test(nw.m) ? 'acq' : 'chiusa' }; a.abs[R.id] = by; const B = a.riv.find(x => x.id === by); if (B && !(nw && /acquisisce/.test(nw.m)) && isFinite(bAum[R.id])) B.aum += bAum[R.id] * .6; this.amRivNews('I fondi di ' + old + ' passano a ' + (B ? B.n : 'un altro gruppo'), 'mid'); }
  };
  /* ---- 4. rischi del team ---- */
  GP.hmOffers = function () { const a = this.p.am; a.ofr = a.ofr || []; return a.ofr; };
  GP.hmLeave = function (i, to) {
    const a = this.p.am, p = this.amPerson(i), w = this.w; a.rs = a.rs || []; a.rs[i] = (a.rs[i] || 0) + 1; a.sm = a.sm || []; a.sm[i] = 1; const np = this.amPerson(i), cost = this.amPay(np); a.cash -= cost; a.acc.cost += cost;
    let lost = 0; for (const g of a.funds) if (this.dgMgrOf(g) === i) { const d = a.fd[g]; if (!d) continue; const x = d.aum * clp(.02 + .015 * (p.sk - 2), .01, .07); d.aum -= x; d.flows -= x; lost += x; }
    const R = to ? a.riv.find(x => x.n === to) : null; if (R) { R.rep = Math.min(98, R.rep + 1); R.aum += lost * .7; } this.dirty = true;
    return p.n + ' se ne va' + (to ? ' e passa a ' + to : '') + (lost > 0 ? ': i clienti più legati a lui ritirano ' + M.f.big(lost) : '') + '. Al suo posto arriva ' + np.n + ' (selezione ' + M.f.eur(cost) + ')';
  };
  GP.hmOfferDecide = function (id, keep) {
    const a = this.p.am, O = this.hmOffers(), o = O.find(x => x.id === id); if (!o) return { ok: false, msg: 'L\'offerta è scaduta' }; a.ofr = O.filter(x => x !== o); const p = this.amPerson(o.who);
    if (keep) { const sm = (a.sm && a.sm[o.who]) || 1, nv = Math.round(sm * 1.25 * 100) / 100; if (nv > 2 || p.n !== o.wn) return { ok: false, msg: 'Non puoi alzare ancora lo stipendio: ' + o.wn + ' accetta l\'offerta' + (p.n === o.wn ? '. ' + this.hmLeaveSay(o) : '') }; a.sm = a.sm || []; a.sm[o.who] = nv; this.dirty = true; return { ok: true, msg: o.wn + ' resta con un aumento del 25%' }; }
    return { ok: true, msg: this.hmLeaveSay(o) };
  };
  GP.hmLeaveSay = function (o) { const m = this.hmLeave(o.who, o.rival); this.amRivNews(o.wn + ' passa a ' + o.rival, 'mid'); this.amStaffPenalty(); return m; };
  const dd2 = GP.dgDay;
  GP.dgDay = function () {
    dd2.call(this); if (!this.hmOn()) return; const a = this.p.am, w = this.w, O = this.hmOffers();
    for (const o of O.slice()) if (o.exp <= w.day) { a.ofr = this.hmOffers().filter(x => x !== o); const p = this.amPerson(o.who); if (p.n === o.wn) this.say(this.hmLeaveSay(o), 'dn'); }
    if (w.day % 21 !== 3) return; this.amStaffPenalty(); const r = new M.Rng((this.st.seed ^ 0x6B3D1F27) + w.day * 7919 | 0), L = this.amRoster();
    L.forEach((p, i) => { if (p.sk < 3 || O.some(x => x.who === i)) return; const pay = (a.sm && a.sm[i]) || 1, pr = .012 * (p.sk - 2) * (pay < 1.1 ? 1.5 : pay < 1.4 ? 1 : .4) * (this.colLoyOf ? this.colLoyOf(i) : 1); if (!r.c(pr)) return; const big = (a.riv || []).filter(x => x.t === 'sgr' || x.t === 'big' || x.t === 'bou'); if (!big.length) return; const rv = big[Math.floor(r.u() * big.length)];
      a.ofr = this.hmOffers().concat([{ id: (a.ofid = (a.ofid || 0) + 1), who: i, wn: p.n, sk: p.sk, rival: rv.n, exp: w.day + 10 }]); this.say(rv.n + ' vuole portarti via ' + p.n + ' ' + '★'.repeat(p.sk) + ': hai 10 giorni per rispondere (dal team)', 'dn'); });
    const aum = this.amAum(), an = L.filter(p => p.role !== 'Gestore'), aq = an.length ? an.reduce((s, p) => s + p.sk, 0) / an.length : 2, pe = clp(.025 * Math.pow(Math.max(.05, aum / 1e9), .3) / (1 + .5 * Math.max(0, aq - 2)), 0, .12);
    if (a.funds.length && r.c(pe)) { const g = a.funds[Math.floor(r.u() * a.funds.length)], d = a.fd[g], f = w.fundMap[g]; if (d && f && d.aum > 1e5) { const loss = d.aum * (.0003 + .0012 * r.u()); a.cash -= loss; a.acc.cost += loss; a.rep = Math.max(0, (a.rep || 0) - 1); this.say('Errore operativo su ' + f.name + ': ordine eseguito male, perdita di ' + M.f.eur(loss) + ' a carico della società. Più analisti riducono il rischio', 'dn'); this.amRivNews('Errore operativo alla tua società (' + f.name + ')', 'dn'); } }
  };
})();

