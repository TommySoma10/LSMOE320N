/* ============ Mercato Vivo — società uniche in ogni ruolo, rivali captive, patrimonio dei fondi simulato (ext 25) ============
   1. Banche, assicurazioni e fondi pensione entrano tra i rivali: la loro divisione di gestione compete in classifica e nelle gare.
   2. Una società è la stessa in ogni ruolo: emittente dei fondi, rivale, cliente istituzionale, piattaforma, società quotata. Le schede lo dicono.
   3. Ogni fondo del catalogo ha una quota del patrimonio della sua società che si muove ogni mese con rendimento, stelle e costi: il patrimonio e i flussi sono simulati.
   4. I salvataggi vecchi (prima della correzione degli indici) avvisano che gli indici possono essere sbagliati. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp;
  M.AMRT.ban = 'Banca'; M.AMRT.ass = 'Compagnia assicurativa'; M.AMRT.prev = 'Fondo pensione';
  GP.capOn = function () { return this.st.ext >= 25 && !!this.p.am && !this.p.am.emp; };
  /* ---- 1. rivali captive ---- */
  const ri0 = GP.amRivInit;
  GP.amRivInit = function () {
    ri0.call(this); if (this.st.ext < 25) return; const a = this.p.am, w = this.w, seed = this.st.seed; if (!w.iss) return;
    const have = new Set(a.riv.map(R => R.id)), AUM = { ass: [3e9, 4e11], ban: [2e9, 8e10], prev: [3e8, 2.5e10] }, CAP = { ass: 2e12, ban: 5e11, prev: 2e11 };
    const hu = (id, k) => M.hu(seed + 6161, id, k), lr = (id, k, x, y) => x + (y - x) * hu(id, k), L = (id, k, x, y) => Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * hu(id, k));
    for (const I of w.iss) {
      if (I.id <= 1000 || !AUM[I.t] || have.has(I.id)) continue; const t = I.t, id = I.id, rg = AUM[t];
      const u = hu(id, 18), st = t === 'ass' ? (u < .6 ? 'pru' : 'bal') : t === 'prev' ? (u < .5 ? 'pru' : u < .92 ? 'bal' : 'agg') : (u < .25 ? 'pru' : u < .8 ? 'bal' : 'agg');
      const R = { id, n: I.n, t, nat: I.nat, natn: I.natn || 'Italia', st, nav: 100, navh: [100], aumh: [], sch: [], fines: 0, g: lr(id, 11, .4, .9), fee: lr(id, 13, t === 'prev' ? .5 : .7, t === 'prev' ? 1.1 : 1.5), bch: [], cp: 1,
        sk: I.sk !== undefined ? I.sk : lr(id, 14, .35, .85), eth: I.eth !== undefined ? I.eth : lr(id, 15, .5, 1), ch: I.ch !== undefined ? I.ch : lr(id, 16, .4, .9), aum: L(id, 3, rg[0], rg[1]), cap: CAP[t], nf: 0 };
      R.rep = clp(25 + 55 * (.4 * R.sk + .3 * R.eth + .3 * R.ch) + 14 * hu(id, 19) + (t === 'ass' ? 8 : t === 'ban' ? 5 : 0), 5, 95); R.sat = clp(40 + 40 * (.5 * R.sk + .3 * R.eth + .2 * R.ch) + 12 * hu(id, 20), 20, 90); R.a0 = R.aum;
      try { R.nf = Math.max(1, this.issuerFunds(id).length); } catch (e) { R.nf = 3; } a.riv.push(R);
    }
  };
  const bb0 = GP.amBuyRival;
  GP.amBuyRival = function (id) { const R = (this.p.am.riv || []).find(x => x.id === id); if (R && R.cp) return { ok: false, msg: 'Banche, assicurazioni e fondi pensione non sono in vendita: la gestione fa parte del gruppo.' }; return bb0.call(this, id); };
  /* ---- 2. identità unica ---- */
  GP.entRoles = function (id) {
    const w = this.w, a = this.p.am, out = [], I = (w.iss || []).find(x => x.id === id); if (!I) return out;
    const nf = this.issuerFunds(id).length; if (nf) out.push('emittente di ' + nf + (nf === 1 ? ' prodotto' : ' prodotti'));
    if (a && a.riv && a.riv.some(x => x.id === id)) out.push('gestore concorrente');
    if (I.gid !== undefined && w.A && w.A[I.gid]) out.push('società quotata (' + (w.A[I.gid].tk || w.A[I.gid].name) + ')');
    if (this.st.ext >= 25) { const S = a && a.inst; if (S) { const nm = (S.ms || []).filter(m => m.iss === id).length, np = (S.pl || []).filter(m => m.iss === id).length; if (nm) out.push('cliente con ' + nm + (nm === 1 ? ' mandato' : ' mandati') + ' con te'); if (np) out.push('piattaforma che distribuisce ' + np + (np === 1 ? ' tuo fondo' : ' tuoi fondi')); } }
    if (M.INST_PLAT && M.INST_PLAT[I.t] && !out.some(x => x.startsWith('piattaforma'))) out.push('può fare da piattaforma');
    if (a && a.gone && a.gone[id]) out.push('ex ' + a.gone[id].n + ' (rilevata)');
    return out;
  };
  GP.entLine = function (id) { if (this.st.ext < 25) return ''; const r = this.entRoles(id); return r.length ? `<div class="note" style="margin:6px 0"><small class="mut">Ruoli di questa società nel gioco: <b>${r.join(' · ')}</b></small></div>` : ''; };
  // i nomi dei nuovi rivali non coincidono mai con una società già esistente
  const rn0 = GP.amRivNew;
  GP.amRivNew = function (id) {
    const R = rn0.call(this, id); if (this.st.ext < 25) return R; const a = this.p.am, used = new Set((this.w.iss || []).map(x => x.n)); for (const x of a.riv) used.add(x.n);
    let nm = R.n, k = 2; while (used.has(nm)) nm = R.n + ' ' + (k++); R.n = nm; return R;
  };
  /* ---- 3. patrimonio dei fondi simulato ---- */
  const wt = (g, f) => (f.kind === 'e' ? .8 : 1) * (1 + .3 * ((f.stars || 3) - 3)) * (.5 + 1.5 * M.hu(0x51, g, 1)) / (1 + .4 * (f.ter || 1));
  GP.capShares = function (R) {
    const a = this.p.am; a.cs = a.cs || {}; a.cfl = a.cfl || {}; const fl = this.issuerFunds(R.id); if (!fl.length) { delete a.cs[R.id]; return null; }
    const S = a.cs[R.id] = a.cs[R.id] || {}; let tot = 0, miss = [];
    for (const g of fl) { if (S[g] === undefined) miss.push(g); else tot += S[g]; }
    for (const k of Object.keys(S)) if (!fl.includes(+k)) { tot -= S[k]; delete S[k]; }
    if (miss.length) { let sw = 0; const W = {}; for (const g of miss) { W[g] = wt(g + (this.st.seed & 0xffff), this.w.fundMap[g]); sw += W[g]; } const part = tot > 0 ? Math.min(.15, .03 * miss.length) : 1; for (const g of miss) S[g] = part * W[g] / sw; }
    let s = 0; for (const g of fl) s += S[g]; for (const g of fl) S[g] /= s; return S;
  };
  const rm1 = GP.amRivMonth;
  GP.amRivMonth = function () {
    if (this.st.ext < 25) return rm1.call(this); const a = this.p.am; if (!a.riv || a.rvv !== 1) this.amRivInit();
    const pre = {}; for (const R of a.riv) pre[R.id] = R.aum; rm1.call(this); const w = this.w, seed = this.st.seed; a.cs = a.cs || {}; a.cfl = a.cfl || {};
    for (const R of a.riv) {
      if (R.t === 'pas' && !this.issuerFunds(R.id).length) continue; const fl = this.issuerFunds(R.id); if (!fl.length) continue;
      const S = this.capShares(R); if (!S) continue; const old = pre[R.id] !== undefined ? pre[R.id] : R.aum, rets = {}; let mean = 0, c = 0;
      const r12 = {}; let m12 = 0; for (const g of fl) { const r = this.instRet(g, 21), y = this.instRet(g, 252); rets[g] = r !== null && isFinite(r) && r > -.6 && r < 1 ? r : 0; r12[g] = y !== null && isFinite(y) && y > -.8 && y < 3 ? y : 0; mean += rets[g]; m12 += r12[g]; c++; } mean /= Math.max(1, c); m12 /= Math.max(1, c);
      const before = {}; for (const g of fl) before[g] = S[g] * old * (1 + rets[g]);
      for (const g of fl) { const f = w.fundMap[g], u = M.hu(seed + 6363, g * 131 + w.day, 1) - .5; S[g] *= Math.exp(1.6 * (rets[g] - mean) + .09 * (r12[g] - m12) + .014 * ((f.stars || 3) - 3) - .004 * ((f.ter || 1) - 1) + .006 * u); }
      let s = 0; for (const g of fl) s += S[g]; for (const g of fl) { S[g] = Math.round(S[g] / s * 1e6) / 1e6; const fw = S[g] * R.aum - before[g]; a.cfl[g] = (a.cfl[g] || 0) * (11 / 12) + fw; }
    }
  };
  const fa0 = GP.rivFundAum;
  GP.rivFundAum = function (g) {
    if (this.st.ext < 25) return fa0.call(this, g); const w = this.w, f = w.fundMap[g]; if (!f || f.kind === 'i' || f.owner === 'player' || f.iss === undefined) return null;
    const a = this.p.am; if (!a || !a.riv) return fa0.call(this, g); const R = this.issuers().find ? (this.rivIssMap()[f.iss]) : null; if (!R) return null;
    const rv = a.riv.find(x => x.id === R.id); if (!rv) return fa0.call(this, g); const S = this.capShares(rv); if (!S || S[g] === undefined) return null;
    return { aum: S[g] * rv.aum, share: S[g], tot: rv.aum, iss: rv.n, flow: (a.cfl && a.cfl[g]) || 0, sim: 1 };
  };
  /* ---- 4. salvataggi vecchi: avviso sugli indici ---- */
  const dy0 = GP.advance;
  GP.advance = function (n) { const r = dy0.apply(this, arguments); if (this.st.ext < 22 && this.p && !this.p.idxWarn) { this.p.idxWarn = 1; this.say('Questa partita è stata creata con la vecchia numerazione degli indici: alcuni indici possono mostrare prezzi errati. Per correggerli serve una partita nuova (Menu → Nuova partita).', 'dn'); } return r; };
})();

