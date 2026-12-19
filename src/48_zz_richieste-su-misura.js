/* ============ Mercato Vivo — richieste su misura dei clienti istituzionali (v3.24) ============
   Prima le proposte arrivavano solo se avevi già un fondo adatto, con pochi temi (4 aree, 3 settori) e senza fasce di percentuale.
   Ora, ogni tanto, un cliente chiede un fondo (o un ETF) che ancora non hai: micro-settori (difesa, semiconduttori, biotech, rinnovabili…),
   materie prime per tema (energia, agricole, preziosi…), fasce di allocazione (aree, settori, obbligazioni societarie, materie prime nei bilanciati,
   peso massimo del singolo titolo). Hai circa 7 mesi per creare o adeguare il fondo; la proposta resta aperta finché non scade.
   Tutto nasce da hash del seme e del giorno (nessun rng del mondo) e vive in p.am.inst: nessun effetto sul replay dei salvataggi. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp;
  const CMSETS = [
    { nm: 'Oro e argento', set: [2, 3], vol: .26 }, { nm: 'Metalli preziosi', set: [2, 3, 5], vol: .28 }, { nm: 'Energia', set: [0, 1], vol: .45 },
    { nm: 'Metalli industriali', set: [4, 5, 6], vol: .36 }, { nm: 'Agricole', set: [7, 8, 9, 10, 11], vol: .34 }, { nm: 'Oro', set: [2], vol: .22 },
    { nm: 'Petrolio', set: [0], vol: .45 }, { nm: 'Cereali', set: [7, 8], vol: .34 }, { nm: 'Alimentari tropicali', set: [9, 10, 11], vol: .40 },
    { nm: 'Materie prime non agricole', set: [0, 1, 2, 3, 4, 5, 6], vol: .34, top: .4 }
  ];
  const MICRO_W = { '6,1': 12, '0,3': 4, '2,1': 3, '3,3': 3, '2,3': 2, '0,2': 2.5 }; // difesa in testa (la più richiesta), poi semiconduttori, biotech, rinnovabili, software
  const catW = {
    prev: { mix: 3, bond: 2, eq: 2, rea: 1, flx: 1, gld: 1 }, ass: { bond: 3, mix: 2, flx: 1, eq: 1, gld: .6 }, ban: { mix: 2, eq: 2, bond: 1, gld: 1, flx: 1 },
    sgr: { eq: 4, gld: 1.5, bond: 1, mix: 1, rea: 1 }, big: { eq: 4, gld: 1.5, bond: 1.5, rea: 1 }, bou: { eq: 4, gld: 1, mix: 1, bond: 1 }, alt: { eq: 2, gld: 3, rea: 1.5, flx: 1 }
  };
  const pcs = x => M.f.n0(x * 100) + '%';
  /* verifica delle fasce, sui dati calcolati da instFund */
  const chk = (F, c) => {
    const band = (x, lo, hi, nm) => { if (lo !== undefined && x < lo - .02) return nm + ' al ' + pcs(x) + ': sotto il ' + pcs(lo); if (hi !== undefined && x > hi + .02) return nm + ' al ' + pcs(x) + ': oltre il ' + pcs(hi); return ''; };
    if (c.k === 'reg') { if (F.s < .05) return 'servono azioni per rispettare le fasce per area'; return band((F.regw[c.v] || 0) / F.s, c.lo, c.hi, M.REG[c.v].n + ' (quota delle azioni)'); }
    if (c.k === 'sec') { if (F.s < .05) return 'servono azioni per rispettare le fasce per settore'; return band((F.secw[c.v] || 0) / F.s, c.lo, c.hi, M.SECT[c.v].n + ' (quota delle azioni)'); }
    if (c.k === 'corp') { if (F.b < .05) return 'servono obbligazioni per la fascia sulle societarie'; return band((F.corp || 0) / F.b, c.lo, c.hi, 'obbligazioni societarie (quota del comparto obbligazionario)'); }
    if (c.k === 'bw') return band(F.b, c.lo, c.hi, 'obbligazioni');
    if (c.k === 'cmw') return band(F.c, c.lo, c.hi, 'materie prime');
    if (c.k === 'ter') return F.ter !== undefined && F.ter > c.max + .005 ? 'costo del fondo ' + M.f.n2(F.ter) + '%: oltre il ' + M.f.n2(c.max) + '%' : '';
    if (c.k === 'top') return (F.top || 0) > c.max + .005 ? 'un singolo titolo pesa il ' + pcs(F.top) + ': oltre il ' + pcs(c.max) : '';
    return '';
  };
  const txtC = c => {
    const rng = (lo, hi) => lo !== undefined && hi !== undefined ? 'tra il ' + pcs(lo) + ' e il ' + pcs(hi) : hi !== undefined ? 'non oltre il ' + pcs(hi) : 'almeno il ' + pcs(lo);
    if (c.k === 'reg') return M.REG[c.v].n + ' ' + rng(c.lo, c.hi) + ' delle azioni';
    if (c.k === 'sec') return 'settore ' + M.SECT[c.v].n.toLowerCase() + ' ' + rng(c.lo, c.hi) + ' delle azioni';
    if (c.k === 'corp') return 'obbligazioni societarie ' + rng(c.lo, c.hi) + ' del comparto obbligazionario';
    if (c.k === 'bw') return 'obbligazioni ' + rng(c.lo, c.hi) + ' del fondo';
    if (c.k === 'cmw') return 'materie prime ' + rng(c.lo, c.hi) + ' del fondo';
    if (c.k === 'ter') return 'costo annuo del fondo non oltre lo ' + M.f.n2(c.max) + '%';
    if (c.k === 'top') return 'nessun titolo oltre il ' + pcs(c.max) + ' del fondo';
    return '';
  };
  /* dati aggiuntivi sul fondo: micro-settori, singole materie prime, societarie, titolo più pesante */
  const iF = GP.instFund;
  GP.instFund = function (f) {
    const F = iF.call(this, f), w = this.w, bm = this.instBM(), C0 = M.RANGE.C[0], subw = {}, cw = {}; let corp = 0, top = 0;
    for (let j = 0; j < f.mem.length; j++) {
      const g = f.mem[j], q = f.w[j], k = M.cls(g);
      if (k === 's') { const key = w.sec[g] * 4 + w.sub[g]; subw[key] = (subw[key] || 0) + q; } else if (k === 'c') cw[g - C0] = (cw[g - C0] || 0) + q; else if (k === 'b') { const B = bm[g]; if (B && B.corp >= 0) corp += q; }
      if ((k === 's' || k === 'b' || k === 'c' || k === 'x') && q > top) top = q;
    }
    F.ter = f.ter; F.subw = subw; F.cw = cw; F.corp = corp; F.top = top; return F;
  };
  const iC = GP.instCheck;
  GP.instCheck = function (f, o, opt) {
    const out = iC.call(this, f, o, opt), xc = o.req && o.req.xc; if (xc && xc.length) { const F = this.instFund(f); for (const c of xc) { const r = chk(F, c); if (r) out.push(r); } } return out;
  };
  const iR = GP.instReqTxt;
  GP.instReqTxt = function (o) { const b = iR.call(this, o), xc = o.req && o.req.xc; return xc && xc.length ? b + ', ' + xc.map(txtC).join(', ') : b; };
  /* richiesta di un ETF invece di un fondo gestito (o.fk === 'e') */
  const iE = GP.instElig;
  GP.instElig = function (o) {
    if (typeof o === 'string' || !o || o.fk !== 'e') return iE.call(this, o);
    const a = this.p.am, w = this.w, out = [];
    for (const g of a.funds) { const f = w.fundMap[g]; if (!f || f.closed || f.kind !== 'e' || f.lev) continue; if (!this.instCheck(f, o).length) out.push(f); }
    out.sort((x, y) => (y.stars || 3) - (x.stars || 3) || x.ter - y.ter); return out;
  };
  /* ---------- generazione ---------- */
  const wpick = (L, wf, u0) => { let t = 0; const ws = L.map(x => { const v = wf(x); t += v; return v; }); let r = u0 * t; for (let i = 0; i < L.length; i++) { if (r < ws[i]) return L[i]; r -= ws[i]; } return L[L.length - 1]; };
  GP.instBuildX = function (cat, t, R, u) {
    const S = this.instS(), rc = S.rc || (S.rc = []), pen = key => rc.includes(key) ? .12 : 1; let th = null; const xc = [], add = c => { if (xc.length < 2 && !xc.some(y => y.k === c.k && (y.v === c.v))) xc.push(c); }; let key = cat, vol = 0, esgOff = false, fk = null;
    const sectCap = () => { const v = [0, 1, 2, 3, 4, 6][Math.floor(u(71) * 6)], cap = u(72) < .6; add(cap ? { k: 'sec', v, hi: [.15, .2, .25][Math.floor(u(73) * 3)] } : { k: 'sec', v, lo: [.1, .15, .2][Math.floor(u(73) * 3)] }); key += ':s' + v; };
    const regBand = () => { const v = Math.floor(u(74) * 5), c = M.REG[v].w * (.6 + u(75) * .9); if (u(76) < .45) add({ k: 'reg', v, lo: 0, hi: +clp(Math.round(c * 20) / 20 + .05, .1, .6).toFixed(2) }); else add({ k: 'reg', v, lo: +clp(Math.round((c - .1) * 20) / 20, 0, .6).toFixed(2), hi: +clp(Math.round((c + .1) * 20) / 20, .15, .8).toFixed(2) }); key += ':r' + v; };
    const topCap = () => { add({ k: 'top', max: [.03, .04, .05][Math.floor(u(77) * 3)] }); key += ':t'; };
    if (cat === 'eq') {
      const r = u(70);
      if (r < .5) { const L = []; for (let s = 0; s < M.SUBS.length; s++) if (s !== 9) for (let b = 0; b < 4; b++) L.push([s, b]); const pk = wpick(L, x => (MICRO_W[x[0] + ',' + x[1]] || 1) * pen('eq:m' + x[0] + x[1]), u(78)); th = { t: 'sub', s: pk[0], b: pk[1] }; key = 'eq:m' + pk[0] + pk[1]; vol = .31; if (pk[0] === 3) esgOff = true; if (u(79) < .3) topCap(); }
      else if (r < .75) { regBand(); if (u(80) < .6) sectCap(); } else if (r < .92) { sectCap(); if (u(81) < .5) topCap(); } else topCap();
      if (u(82) < .22 && ['sgr', 'big', 'bou', 'alt', 'ban', 'prev'].includes(t)) fk = 'e';
    } else if (cat === 'rea') { const b = Math.floor(u(83) * 4); th = { t: 'sub', s: 9, b }; key = 'rea:m' + b; vol = .3; if (u(84) < .4) regBand(); }
    else if (cat === 'gld') { const cs = wpick(CMSETS, x => pen('gld:' + x.nm) * (x.nm === 'Oro' ? 1.2 : 1), u(85)); th = { t: 'cm', nm: cs.nm, set: cs.set }; key = 'gld:' + cs.nm; vol = cs.vol; if (cs.top) add({ k: 'top', max: cs.top }); esgOff = cs.set.includes(0) || cs.set.includes(1); if (u(86) < .3) fk = 'e'; }
    else if (cat === 'bond') { const a = Math.floor(u(87) * 3); if (a === 0) { const lo = [.1, .2, .3][Math.floor(u(88) * 3)]; add({ k: 'corp', lo, hi: lo + .2 }); key += ':c' + lo; } else if (a === 1) { add({ k: 'corp', lo: 0, hi: [.1, .2, .3][Math.floor(u(88) * 3)] }); key += ':c0'; } else topCap(); if (u(89) < .3) topCap(); }
    else if (cat === 'mix' || cat === 'flx') {
      const R0 = this.instReq(M.INST_PROF[t] || M.INST_PROF.ban, cat, u, t), eq = R0.eq || [.4, .6], mid = (eq[0] + eq[1]) / 2, a = u(90);
      if (a < .45) { const lo = +(.04 + Math.floor(u(91) * 3) * .02).toFixed(2); add({ k: 'cmw', lo, hi: +(lo + .06).toFixed(2) }); key += ':cm'; }
      else if (a < .75) { const bm = clp(1 - mid - .1, .2, .9); add({ k: 'bw', lo: +clp(Math.round((bm - .08) * 20) / 20, .1, .9).toFixed(2), hi: +clp(Math.round((bm + .08) * 20) / 20, .2, .95).toFixed(2) }); key += ':b'; }
      else { const lo = [.1, .2][Math.floor(u(92) * 2)]; add({ k: 'corp', lo, hi: lo + .25 }); key += ':c'; }
      if (u(93) < .35) regBand();
    }
    return { th, xc, key, vol, esgOff, fk };
  };
  /* proposta su misura: stessa struttura delle altre (mandato o delega), ma senza pretendere che il fondo esista già */
  GP.instMonthX = function () {
    const a = this.p.am, w = this.w, S = this.instS(), u = k => M.hu(this.st.seed + 9595, w.day, k);
    if (w.day < 126 || a.rep < 30 || !w.iss) return; if (S.of.filter(o => o.custom).length >= 2) return;
    const f = clp(a.rep / 60, .4, 1.6), full = S.ms.length + S.pl.length >= this.instLim() * 2; if (full || u(60) > .3 * f) return;
    const busy = new Set(S.ms.map(m => m.iss).concat(S.of.map(o => o.iss))), asDel = !!a.riv && u(61) < .4 && S.ms.filter(m => m.k === 'del').length < this.instLim();
    let L = asDel ? a.riv.filter(R => M.INST_PROF[R.t] && M.INST_PROF[R.t].aum && !busy.has(R.id) && a.rep >= M.INST_PROF[R.t].rep) : w.iss.filter(R => (R.t === 'prev' || R.t === 'ass' || R.t === 'ban') && !busy.has(R.id) && a.rep >= M.INST_PROF[R.t].rep);
    if (!L.length) return; const R = L[Math.floor(u(62) * L.length) % L.length], cw = catW[R.t]; if (!cw) return;
    const cats = Object.keys(cw); const cat = wpick(cats, c => cw[c] * (S.rc && S.rc.slice(-3).some(k => k.split(':')[0] === c) ? .5 : 1), u(63));
    const X = this.instBuildX(cat, R.t, R, u); const th = X.th; if (asDel && cat !== 'eq' && cat !== 'gld' && cat !== 'rea') return;
    const o = asDel ? this.instMkDel(R, cat, th, u) : this.instMkMan(R, cat, u); if (!o) return;
    o.th = th; o.req.xc = X.xc.concat((o.req.xc || []).filter(c => c.k === 'ter' && !X.xc.some(y => y.k === 'ter'))); o.req.days = 70; if (X.vol) o.req.vol = Math.max(o.req.vol, X.vol); if (X.esgOff) o.req.esg = false; o.custom = 1; if (X.fk && !asDel) o.fk = X.fk; o.exp = w.day + 150;
    (S.rc || (S.rc = [])).push(X.key); if (S.rc.length > 8) S.rc.shift();
    this.instPush(o, R.n + (asDel ? ' vuole delegarti la gestione ' : ' cerca un ' + (o.fk === 'e' ? 'ETF' : 'fondo') + ' per un mandato ') + M.instCatTxt(o) + ' da ' + M.f.big(o.size) + ': ' + (o.fk === 'e' ? 'te lo chiede su misura' : 'se non ce l\'hai, puoi crearlo'));
  };
  const mo1 = GP.amMonth2;
  GP.amMonth2 = function () { mo1.call(this); if (this.instOn() && this.instMonthX) this.instMonthX(); };
})();
