/* ============ Mercato Vivo — obbligazioni societarie del giocatore (ext 41) ============
   Una propria società (anche quella di cui sei amministratore delegato) può emettere obbligazioni:
   • tasso di mercato = curva italiana + spread che dipende dalla leva (debito netto / EBITDA) e dalla fase del ciclo;
   • domanda: se la cedola è sotto il rendimento di mercato o l'emissione è grande rispetto ai conti, il mercato ne compra solo una parte;
   • il titolo è quotato tra le obbligazioni aziendali (posti X+60…) e il prezzo segue tassi, leva e tempo alla scadenza;
   • le cedole pesano sul conto economico mensile della società; alla scadenza il capitale va rimborsato (anche rifinanziando con le banche);
   • se la cassa resta negativa o il rimborso non è possibile: default, perdite per chi detiene il titolo, perdita della società, multa personale e stop alle emissioni.
   Niente usa l'rng del mondo (solo funzioni hash): il replay dei salvataggi resta identico. */
(function () {
  const SLOT0 = 60; // X0+20…X0+59 cripto personali, X0+60…X1 obbligazioni personali (M.cls le riconosce come 'b')
  M.PB_MAX = 6; M.PB_MIN = 50000; M.PB_FEE = .01; M.PB_LEGAL = 15000; M.PB_TEN = [3, 5, 7, 10]; M.PB_BAN = 1260;
  M.pbLegal = x => M.clamp(x * .03, 3000, M.PB_LEGAL); // spese legali in proporzione per le emissioni piccole (identiche a prima da 500k in su)
  const SPT = [[0, .5], [.5, .8], [1.5, 1.5], [3, 3.4], [4.5, 5.6], [7, 11]];
  const spr = x => { if (x <= 0) return SPT[0][1]; for (let i = 1; i < SPT.length; i++) if (x <= SPT[i][0]) { const a = SPT[i - 1], b = SPT[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return SPT[SPT.length - 1][1]; };
  const lab = lev => lev < .5 ? 'A' : lev < 1.5 ? 'BBB' : lev < 3 ? 'BB' : lev < 4.5 ? 'B' : 'CCC';
  GP.pbOn = function () { return this.w.ext >= 41; };
  GP.pbList = function () { return this.p.pbonds || (this.p.pbonds = []); };
  GP.pbOf = function (g) { const L = this.p.pbonds; if (!L) return null; for (const b of L) if (b.gid === g) return b; return null; };
  GP.pbCo = function (b) { return this.p.companies.find(x => x.id === b.cid) || null; };
  GP.pbActive = function (cid) { return this.pbList().filter(b => !b.def && !b.done && (cid === undefined || b.cid === cid)); };
  GP.pbLev = function (c, add) { return Math.max(0, c.debt + (add || 0) - Math.max(0, c.cash)) / Math.max(8000, c.ebA || 0); };
  GP.pbSpread = function (c, add) { return spr(this.pbLev(c, add)) * (1 + [0, .35, 1.3, .45][this.w.reg || 0]); };
  GP.pbYield = function (c, T, add) { return this.w.yld(0, Math.max(T, .25)) + this.pbSpread(c, add); };
  /* anteprima di un'emissione: rendimento di mercato, domanda, importo collocato, costi */
  GP.pbQuote = function (c, face, T, cpn) {
    const yF = this.pbYield(c, T, face), sf = 1 / (1 + face / (1e7 + 12 * Math.max(0, c.ebA || 0)));
    const m = M.clamp(1.3 + 1.6 * (cpn - yF), 0, 3.2) * sf, placed = Math.min(face, face * m), fee = placed * M.PB_FEE + M.pbLegal(placed);
    return { yF, m, placed, fee, net: placed - fee, rat: lab(this.pbLev(c, face)), lev: this.pbLev(c, face), cpnYear: placed * cpn / 100, fair: Math.ceil(yF * 4 - 1e-9) / 4 };
  };
  GP.pbSync = function (c) { let d = 0, k = 0; for (const b of this.pbActive(c.id)) { d += b.units * 100; k += b.units * 100 * b.c; } c.bd = d; c.bdc = k; };
  const slot = w => { const X0 = M.RANGE.X[0], XN = M.RANGE.X[1]; for (let g = X0 + SLOT0; g < XN; g++) if (!w.A[g]) return g; return -1; };
  GP.pbReg = function (b) {
    const w = this.w, g = b.gid, G = this, y = M.dateParts(w.dates[w.day]).y;
    w.A[g] = { gid: g, cls: 'b', name: b.name, tk: b.tk, tier: 3, own: 1, pb: 1, ct: 'Italia', corp: 1, rat: b.rat, tn: b.tn, issuer: -3 };
    if (b.def) { w.A[g].name = b.name + ' (default)'; w.A[g].rat = 'D'; } if (b.done) w.A[g].closed = true;
    w.PX[g] = b.px || 100; w.TI[g] = 100; w.TR[g] = 0; w.CPN[g] = b.def || b.done ? 0 : b.c * 100 / 252; if (!w.gids.includes(g)) w.gids.push(g);
    (w.pbond || (w.pbond = {}))[g] = b; b.T = Math.max(0, (b.mat - w.day) / 252); b.my = b.my || y + Math.round(b.tn); b.hy = b.rat === 'BB' || b.rat === 'B' || b.rat === 'CCC' ? 1 : 0;
    w.extra.push({ gid: g, step() { const bb = G.pbOf(g); if (bb) G.pbStep(bb); } });
  };
  /* ---------- emissione ---------- */
  GP.pbIssue = function (cid, s) {
    const p = this.p, w = this.w, d = w.day, c = p.companies.find(x => x.id === cid);
    if (!this.pbOn()) return { ok: false, msg: 'Le obbligazioni societarie non sono disponibili in questa partita' };
    if (!c) return { ok: false, msg: 'Società non trovata' };
    if (p.pbBan && p.pbBan > d) return { ok: false, msg: 'Dopo un default non puoi emettere obbligazioni per ancora ' + Math.ceil((p.pbBan - d) / 21) + ' mesi' };
    if (this.pbActive().length >= M.PB_MAX) return { ok: false, msg: 'Massimo ' + M.PB_MAX + ' emissioni in circolazione' };
    const T = +s.tn; if (!M.PB_TEN.includes(T)) return { ok: false, msg: 'Durata non valida' };
    const face = Math.round(+s.face / 10000) * 10000, cpn = Math.round(+s.cpn * 20) / 20;
    if (!(face >= M.PB_MIN)) return { ok: false, msg: 'Importo minimo: ' + M.f.eur(M.PB_MIN) };
    if (!(cpn >= .25 && cpn <= 25)) return { ok: false, msg: 'La cedola deve essere tra 0,25% e 25%' };
    const cap = this.maxDebt(c); if (face > cap + 1) return { ok: false, msg: 'I conti della società reggono al massimo ancora ' + M.f.eur(cap) + ' di debito' };
    const g = slot(w); if (g < 0) return { ok: false, msg: 'Nessuno slot libero' };
    const q = this.pbQuote(c, face, T, cpn); const placed = Math.floor(q.placed / 100) * 100;
    if (placed < M.PB_MIN) return { ok: false, msg: 'Domanda insufficiente: il mercato compra solo ' + M.f.eur(placed) + ' a questa cedola (il rendimento di mercato è ' + M.f.n2(q.yF) + '%)' };
    const fee = placed * M.PB_FEE + M.pbLegal(placed); c.cash += placed - fee; c.debt += placed;
    const yr = M.dateParts(w.dates[d]).y + T, nm = c.name.replace(/\s+(S\.p\.A\.|S\.r\.l\.|Srl|Spa)\.?$/i, '').trim();
    let base = (nm.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'BOND') + T + 'C', tk = base, i = 0; while (this.tkTaken(tk)) tk = base + String.fromCharCode(65 + (i++ % 26));
    const b = { id: (p.pbId = (p.pbId || 0) + 1), gid: g, cid: c.id, cname: c.name, name: nm + ' ' + cpn.toFixed(2).replace('.', ',') + '% ' + yr, tk, tn: T, T, c: cpn / 100, rat: q.rat, rat0: q.rat, def: 0, corp: -3, units: placed / 100, face0: placed, born: d, mat: d + Math.round(T * 252), dm: 0, neg: 0, cu: M.EURI, ct: 0, yN: q.yF, my: yr, px: 100, hired: !!c.hired };
    this.pbList().push(b); this.pbReg(b); this.pbSync(c); this.refreshCompany(c); this.dirty = true;
    this.say(c.name + ': emesse obbligazioni ' + T + ' anni al ' + M.f.n2(cpn) + '. Collocati ' + M.f.eur(placed) + (placed < face ? ' su ' + M.f.eur(face) + ' offerti' : '') + ', domanda ' + M.f.n1(q.m) + ' volte', 'up');
    return { ok: true, gid: g, b, placed, fee };
  };
  /* ---------- dinamica giornaliera ---------- */
  GP.pbStep = function (b) {
    const w = this.w, d = w.day, g = b.gid; if (b.def || b.done) { w.TR[g] = 0; return; }
    const left = (b.mat - d) / 252; b.T = Math.max(0, left); const c = this.pbCo(b); if (!c) return this.pbDefault(b, 'la società non esiste più');
    const y = this.pbYield(c, Math.max(left, .05)) + .03 * M.hn(w.seed ^ 0xB0D, g, d); b.yN = y;
    const old = w.PX[g], px = M.clamp(M.bondPrice(b.c, y, Math.max(left, .02)), old * .92, old * 1.08);
    w.PX[g] = px; b.px = px; w.TR[g] = px / old - 1; w.TI[g] *= 1 + w.TR[g]; w.CPN[g] = b.c * 100 / 252;
    if (left < .25 && !b.warn) { b.warn = 1; this.say(b.name + ' scade tra circa 3 mesi: in cassa servono ' + M.f.eur(b.units * 100) + ' (altrimenti si ricorre alle banche, se i conti lo permettono)', 'mid'); }
    if (d >= b.mat) return this.pbRedeem(b, c);
    if (++b.dm >= 21) { b.dm = 0; b.neg = c.cash < 0 ? b.neg + 1 : 0; if (b.neg >= 2) return this.pbDefault(b, 'la cassa della società è rimasta negativa per due mesi'); }
  };
  GP.pbRedeem = function (b, c) {
    const need = b.units * 100, w = this.w, p = this.p; let msg = '';
    if (c.cash < need) {
      const short = need - Math.max(0, c.cash), mx = Math.max(0, 3.5 * Math.max(0, c.ebA) + .5 * c.book - (c.debt - need));
      if (short > mx + 1) return this.pbDefault(b, 'non riesce a rimborsare ' + M.f.eur(need) + ' alla scadenza'); c.debt += short; c.cash += short; msg = ' (rifinanziato con le banche per ' + M.f.eur(short) + ')';
    }
    c.cash -= need; c.debt -= need; b.done = 1; b.units = 0; w.PX[b.gid] = 100; w.CPN[b.gid] = 0; w.A[b.gid].closed = true; this.pbSync(c); this.refreshCompany(c);
    const x = p.pos[b.gid]; if (x && x.q > 0) { p.cash += x.q * 100; this.say('Rimborsate ' + M.f.n0(x.q) + ' tue obbligazioni ' + b.name + ': ' + M.f.eur(x.q * 100), 'up'); } delete p.pos[b.gid];
    this.say(c.name + ' ha rimborsato ' + b.name + ' (' + M.f.eur(need) + ')' + msg, 'up'); this.dirty = true;
  };
  GP.pbDefault = function (b, why) {
    const w = this.w, p = this.p, d = w.day, c = this.pbCo(b), L = this.pbActive(b.cid); let claim = 0; for (const x of L) claim += x.units * 100;
    const rec = c ? M.clamp((Math.max(0, c.cash) + .6 * c.book + 2 * Math.max(0, c.ebA || 0)) / Math.max(1, c.debt), .1, .75) : .1;
    for (const x of L) { x.def = 1; x.rec = rec; x.px = 100 * rec; w.PX[x.gid] = x.px; w.TR[x.gid] = -.3; w.CPN[x.gid] = 0; w.A[x.gid].rat = 'D'; w.A[x.gid].name = x.name + ' (default)'; x.units = x.units; }
    const loss = claim * (1 - rec); p.cs = Math.max(300, this.cscore() - 200); p.pbBan = d + M.PB_BAN;
    if (c) { c.debt = Math.max(0, c.debt - claim); c.bd = 0; c.bdc = 0; for (const z of p.companies) if (z.of === c.id) z.of = 0; }
    this.say('DEFAULT: ' + (c ? c.name : b.cname) + ' ' + why + '. Gli obbligazionisti recuperano circa il ' + M.f.pc(rec, 0) + '. Perdi la fiducia dei mercati e non potrai emettere per 5 anni', 'dn');
    if (c && c.hired) { this.ceoFired('default sul debito obbligazionario'); }
    else if (c) { p.companies = p.companies.filter(x => x !== c); const fine = .25 * loss; p.cash -= fine; this.say('La società ' + c.name + ' passa ai creditori. Garanzie personali escusse: ' + M.f.eur(fine), 'dn'); }
    this.dirty = true;
  };
  /* riacquisto sul mercato da parte della società (con la cassa societaria) */
  GP.pbBuyback = function (id, units) {
    const b = this.pbList().find(x => x.id === id), c = b && this.pbCo(b); units = Math.floor(+units); if (!b || !c || b.def || b.done) return { ok: false, msg: 'Titolo non disponibile' };
    if (!(units >= 1) || units > b.units) return { ok: false, msg: 'Quantità non valida (in circolazione ' + M.f.n0(b.units) + ')' };
    const cost = units * this.w.PX[b.gid] * 1.004; if (c.cash < cost) return { ok: false, msg: 'La società ha in cassa ' + M.f.eur(c.cash) + ': ne servono ' + M.f.eur(cost) };
    c.cash -= cost; c.debt -= units * 100; b.units -= units; if (b.units < 1e-9) { b.units = 0; b.done = 1; this.w.A[b.gid].closed = true; this.w.CPN[b.gid] = 0; }
    this.pbSync(c); this.refreshCompany(c); this.dirty = true; this.say(c.name + ' ha riacquistato ' + M.f.n0(units) + ' obbligazioni per ' + M.f.eur(cost), 'mid'); return { ok: true, cost };
  };
  /* ---------- collegamenti con il resto del gioco ---------- */
  const sp0 = GP.spreadOf; GP.spreadOf = function (g) { return this.pbOf(g) ? .006 : sp0.call(this, g); };
  const ad0 = GP.advOf0; GP.advOf0 = function (g) { const b = this.pbOf(g); return b ? Math.max(5e4, b.units * 100 * .08) : ad0.call(this, g); };
  const cs0 = GP.canShort; GP.canShort = function (g) { return this.pbOf(g) ? false : cs0.call(this, g); };
  const wp = M.World.prototype, bo0 = wp.bondOf, by0 = wp.bondYield;
  wp.bondOf = function (g) { return (this.pbond && this.pbond[g]) || bo0.call(this, g); };
  wp.bondYield = function (g) { const b = this.pbond && this.pbond[g]; return b ? (b.def ? 99 : b.yN) : by0.call(this, g); };
  const sc0 = GP.sellCompany; GP.sellCompany = function (c) { if (c && c.bd > 0) return { ok: false, msg: 'Prima rimborsa o riacquista le obbligazioni in circolazione (' + M.f.eur(c.bd) + ')' }; return sc0.apply(this, arguments); };
  const wd0 = GP.withdrawCo; GP.withdrawCo = function (c, x) {
    if (c && c.bd > 0 && !c.listed) { const m = c.m || this.companyMetrics(c), keep = 2 * (m.sal + m.rent + c.mkt + c.rnd) + .25 * c.bd + (c.bdc || 0), mx = Math.max(0, c.cash - keep); if (x > mx + 1) return { ok: false, msg: 'Con obbligazioni in circolazione devi lasciare in cassa 2 mesi di costi, un quarto del debito obbligazionario e un anno di cedole: puoi prelevare al massimo ' + M.f.eur(mx) }; }
    return wd0.apply(this, arguments);
  };
  /* ---------- salvataggio ---------- */
  const ser0 = GP.serialize;
  GP.serialize = function () {
    const s = ser0.call(this); const L = this.p.pbonds; if (!L || !L.length) return s; const o = JSON.parse(s), w = this.w;
    o.pbs = L.map(b => { const x = w.series(b.gid, M.L), t0 = w.day - x.v.length + 1; return { gid: b.gid, s: t0, v: x.v.map(y => y ? +y.toPrecision(8) : 0) }; }); return JSON.stringify(o);
  };
  const lf0 = M.Game.loadFinish;
  M.Game.loadFinish = function (c) {
    const G = lf0.call(this, c), w = G.w, L = G.p.pbonds; if (!L || !L.length) return G;
    for (const b of L) {
      G.pbReg(b); const sr = (c.o.pbs || []).find(x => x.gid === b.gid);
      if (sr) { for (let i = 0; i < sr.v.length; i++) w.H[b.gid * M.L + ((sr.s + i) % M.L)] = sr.v[i]; }
      w.PX[b.gid] = b.px || 100; w.TI[b.gid] = w.PX[b.gid];
    }
    for (const co of G.p.companies) G.pbSync(co);
    G.xoFix(c.o.xo); return G;
  };
})();
