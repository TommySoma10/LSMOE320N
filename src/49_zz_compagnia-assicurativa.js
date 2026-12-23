/* ============ Mercato Vivo — compagnia assicurativa (v3.40) ============
   Una compagnia tua, in p.ins: incassa premi, paga sinistri, mette da parte riserve e le investe finché servono.
   - Danni: RC auto, casa e incendio, salute, imprese. Persone: caso morte e risparmio (gestione separata con rendimento minimo garantito).
   - Ogni ramo ha un prezzo rispetto al mercato, clienti che arrivano dalla rete e clienti che se ne vanno; il prezzo giusto dipende dal ciclo del mercato.
   - Le catastrofi (grandine, alluvioni, terremoti, epidemie, grandi sinistri) sono rare e pesanti: la riassicurazione costa ma salva la compagnia.
   - Le riserve sono debiti verso i clienti: capitale proprio = attivi − riserve. La solvibilità confronta il capitale con i rischi presi (come Solvency II).
   Gli importi del mercato vengono dal mondo (tassi, borsa, inflazione, fase economica); gli eventi da hash del seme e del giorno: nessun effetto sul mondo. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu, hn = M.hn, D = 1 / 252, eur = x => M.f.eur(x);
  /* lr: sinistri ordinari su premi a prezzi di mercato · el: sensibilità al prezzo · ch: clienti persi in un anno · tail: anni per pagare un sinistro · cm: provvigione
     vol: variabilità · mx: mercato raggiungibile (€/anno) · scr: capitale per euro di premio · cat: danno medio di ogni evento, in quota dei premi annui */
  M.INS_L = {
    aut: { n: 'RC auto', d: 'Obbligatoria e affollata: tanti clienti, prezzi tirati, sinistri che si pagano in più di un anno.', lr: .735, el: 2.7, ch: .13, tail: 1.3, cm: .10, vol: .05, mx: 1.6e9, scr: .25, avg: 390, cat: { gra: .035, sen: .05 } },
    cas: { n: 'Casa e incendio', d: 'Rende bene negli anni tranquilli, ma grandine, alluvioni e terremoti colpiscono tutti insieme.', lr: .45, el: 2, ch: .08, tail: .8, cm: .21, vol: .07, mx: 9e8, scr: .34, avg: 310, cat: { gra: .07, all: .28, ter: .9 } },
    sal: { n: 'Salute e infortuni', d: 'Domanda in crescita, sinistri frequenti e piccoli. Soffre le epidemie.', lr: .64, el: 2.1, ch: .10, tail: .5, cm: .16, vol: .05, mx: 8e8, scr: .24, avg: 620, cat: { epi: .13 } },
    imp: { n: 'Imprese e responsabilità', d: 'Pochi clienti e polizze grandi: un solo sinistro pesa molto e le cause durano anni.', lr: .485, el: 2, ch: .11, tail: 2.8, cm: .17, vol: .10, mx: 1.1e9, scr: .39, avg: 5200, cat: { all: .20, ter: .5, ind: .26, sen: .08 } },
    tcm: { n: 'Vita caso morte', d: 'Paga i familiari se l\'assicurato muore: stabile e redditizia, ma il mercato è piccolo.', lr: .42, el: 1.7, ch: .06, tail: .3, cm: .27, vol: .05, mx: 3e8, scr: .19, avg: 280, cat: { epi: .09 } }
  };
  M.INS_CAT = {
    gra: { n: 'Grandinata', p: .8, s: .6 }, all: { n: 'Alluvione', p: .22, s: .9 }, ter: { n: 'Terremoto', p: .05, s: 1.1 }, epi: { n: 'Epidemia influenzale', p: .3, s: .6 },
    ind: { n: 'Grande incendio industriale', p: .4, s: .9 }, sen: { n: 'Sentenza che alza i risarcimenti', p: .14, s: .5 }
  };
  const LK = Object.keys(M.INS_L), CK = Object.keys(M.INS_CAT);
  M.INS_T = {
    gen: { n: 'Generalista', d: 'Danni e vita, rete di agenzie. Equilibrata.', mix: { aut: .45, cas: .2, sal: .15, imp: .12, tcm: .08 }, k: 1.45, vit: 2, ag: .55, br: 0, on: 0 },
    dan: { n: 'Specialista danni', d: 'Casa, salute e imprese: più margine, più catastrofi.', mix: { cas: .4, sal: .25, imp: .35 }, k: 1.55, vit: 0, ag: .4, br: 1, on: 0 },
    vit: { n: 'Vita e risparmio', d: 'Gestisce i risparmi dei clienti: conta come investi e quanto garantisci.', mix: { tcm: 1 }, k: .14, vit: 8.5, ag: .35, br: 0, on: 0, bk: 1 },
    onl: { n: 'Compagnia online', d: 'Auto e casa vendute su internet: costi bassi, clienti che cambiano per pochi euro.', mix: { aut: .8, cas: .2 }, k: 1.6, vit: 0, ag: 0, br: 0, on: 1 }
  };
  M.INS_XL = [{ n: 'Nessuna', c: 0, e: 0 }, { n: 'Base', c: .058, e: .042, r: .12, t: .7, s: .9, d: 'copre il 90% dei danni di un evento sopra il 12% dei premi, fino al 70%' }, { n: 'Completa', c: .122, e: .091, r: .06, t: 2.6, s: 1, d: 'copre tutto sopra il 6% dei premi, fino a 2,6 volte i premi' }];
  const MINCAP = 5e6;
  GP.insOn = function () { return !!this.p.ins && !this.p.ins.failed; };
  const I_ = g => g.p.ins, cpiOf = w => w.cpi || 1;
  /* ---------- grandezze derivate (tutte pure) ---------- */
  GP.insPnl = function (I) { let s = 0; for (const k of LK) s += I.L[k].P; return s; }; // premi annui in portafoglio
  GP.insNetK = function (I) { return 1 - I.qs; };
  GP.insAssets = function (I) { return I.cash + I.bd + I.cp + I.eqv; };
  /* valore di oggi del debito verso i risparmiatori: se i tassi di mercato superano quanto accrediti vale meno, se scendono sotto vale di più */
  GP.insBE = function (I) { if (!(I.V > 0)) return 0; const y = this.w.yld(0, 7); return I.V * clp(1 - 5.5 * (y - this.insCred(I) - .8) / 100 * .8, .78, 1.22); };
  GP.insCred = function (I) { return Math.max(I.gav, I.ys - I.fee); }; // rendimento riconosciuto ai clienti vita, % annuo
  GP.insRes = function (I) { let s = 0; for (const k of LK) s += I.L[k].bk; return s * this.insNetK(I); };
  GP.insEq = function (I) { return this.insAssets(I) - this.insRes(I) - this.insBE(I); };
  GP.insValue = function () { const I = this.p.ins; return I && !I.failed ? Math.max(0, this.insEq(I)) : 0; };
  GP.insScr = function (I) { // capitale richiesto: danni, vita, mercato, con diversificazione
    const nk = this.insNetK(I), xl = [1, .82, .66][I.xl]; let v = 0, lin = 0; for (const k of LK) { const T = M.INS_L[k], x = I.L[k], u = (T.scr * (T.cat.ter || T.cat.all ? xl : 1) * x.P + .13 * x.bk) * nk; v += u * u; lin += u; }
    const dan = Math.sqrt(.75 * v + .25 * lin * lin), be = this.insBE(I), vit = be > 0 ? be * (.03 + .012 * Math.max(0, I.gav - .5)) : 0, bonds = I.bd + I.cp, dg = Math.abs(bonds * I.dur - be * 5.5 - this.insRes(I) * 1.4) * .009;
    const mkt = Math.sqrt(Math.pow(.38 * I.eqv + .09 * I.cp, 2) + dg * dg + .3 * (.38 * I.eqv + .09 * I.cp) * dg), op = .02 * this.insPnl(I) + .003 * be;
    return { dan, vit, mkt, op, tot: Math.max(1e6, Math.sqrt(dan * dan + vit * vit + mkt * mkt + .5 * (dan * vit + dan * mkt + vit * mkt)) + op) };
  };
  GP.insSol = function (I) { return this.insEq(I) / this.insScr(I).tot; };
  /* ciclo dei prezzi: a volte il mercato si fa la guerra (prezzi bassi), dopo le grandi catastrofi tutti alzano */
  GP.insCyc = function (I, day) { const s = this.st.seed, d = day === undefined ? this.w.day : day, f = hu(s + 3737, 1, 1) * 6.283; return 1 + .06 * Math.sin(6.283 * d / (252 * 6.5) + f) + .02 * Math.sin(6.283 * d / (252 * 2.3) + f * 2.7) + (I ? I.hard : 0); };
  GP.insStaffNeed = function (I) { return Math.max(3, Math.ceil(this.insPnl(I) / (1.7e6 * cpiOf(this.w)))); };
  GP.insServ = function (I) { return clp(I.stf / this.insStaffNeed(I), .3, 1.35); };
  /* sinistri attesi su premi di un ramo al prezzo di oggi, senza e con le catastrofi medie */
  GP.insLr = function (I, k, pr) {
    const T = M.INS_L[k], x = I.L[k], p = pr === undefined ? x.pe : pr, cy = this.insCyc(I), leak = .07 * Math.max(0, 1 - this.insServ(I)), infl = k === 'tcm' ? 0 : clp((this.w.infl - 2) * .011, -.02, .08);
    const rec = this.w.reg === 2 && k === 'imp' ? .05 : 0, ord = T.lr * (1 + leak + infl + rec) * (1.09 - .18 * I.und) * (1 - .018 * I.dig) / (p * cy); let ct = 0; for (const c in T.cat) ct += M.INS_CAT[c].p * T.cat[c]; ct /= p * cy; return { ord, cat: ct, tot: ord + ct };
  };
  /* spese annue della struttura */
  GP.insFix = function (I) { const c = cpiOf(this.w); return { sede: 150000 * c + .009 * this.insPnl(I) + .0003 * I.V, stf: I.stf * 46000 * c, ag: I.ag * 30000 * c, br: I.br * 90000 * c, bk: I.bk * 250000 * c, on: I.on, mkt: I.mkt, dig: I.dig * 160000 * c + .001 * I.dig * this.insPnl(I), dg: I.aut ? 180000 * c : 0, adm: .03 * this.insPnl(I) + .0018 * I.V }; };
  GP.insFixTot = function (I) { const f = this.insFix(I); let s = 0; for (const k in f) s += f[k]; return s; };
  /* parte delle spese che riguarda il risparmio: quelle sue più una quota di quelle comuni, in base al peso delle masse */
  GP.insFixV = function (I) { const f = this.insFix(I), P = this.insPnl(I), h = I.V > 0 ? .012 * I.V / (.012 * I.V + P) : 0, own = .0018 * I.V + .0003 * I.V + f.bk * (I.V > 0 ? .8 : 0); let t = 0; for (const k in f) t += f[k]; return own + (t - own) * h; };
  /* nuovi contratti in un anno, per ramo, con il prezzo dato */
  GP.insNew = function (I, k, pr) {
    const T = M.INS_L[k], x = I.L[k]; if (!x.on) return 0; const c = cpiOf(this.w), p = pr === undefined ? x.pr : pr, A = { aut: .40, cas: .19, sal: .15, imp: .12, tcm: .07 }[k], B = { imp: .7, sal: .2, aut: .1 }[k] || 0, O = { aut: .76, cas: .15, sal: .09 }[k] || 0, K = { cas: .36, sal: .22, tcm: .32 }[k] || 0;
    const cap = I.agE * 340000 * c * A + I.brE * 650000 * c * B + I.on / (.17 + .05 * Math.min(1, I.on / (4e6 * c))) * O + (I.bkE + (this.insOwnBank() ? 1.2 : 0)) * 1.3e6 * c * K;
    const mk = 1 + .35 * I.mkt / (I.mkt + 1.2e6 * c), gate = this.insSol(I) < 1.1 ? .25 : 1; return cap * mk * Math.exp(-T.el * (p - 1) * 1.7) * (.45 + I.rep / 90) * (1.17 - .34 * I.und) * gate / (1 + x.P / (T.mx * c * .12));
  };
  GP.insChurn = function (I, k, pr) { const T = M.INS_L[k], p = pr === undefined ? I.L[k].pr : pr; return clp(T.ch * Math.exp(T.el * 4 * (p - 1)) * (1.35 - .35 * this.insServ(I)) * (1.2 - I.rep / 250), .02, .85); };
  GP.insOwnBank = function () { const b = this.p.bank; return b && !b.failed ? b : null; };
  /* margine atteso di un ramo, % dei premi: prezzo + interessi sulle riserve in attesa di pagare − sinistri − catastrofi medie − provvigioni − spese */
  GP.insMargin = function (I, k, pr) { const L = this.insLr(I, k, pr === undefined ? I.L[k].pr : pr), T = M.INS_L[k], P = Math.max(1, this.insPnl(I)), sp = (this.insFixTot(I) - this.insFixV(I)) / P, X = M.INS_XL[I.xl], w = k === 'aut' ? .15 : k === 'cas' || k === 'imp' ? 1 : 0; L.cat = Math.max(0, L.cat + (X.c * I.rh - X.e) * w); L.tot = L.ord + L.cat; const fin = L.tot * T.tail * this.w.yld(0, 2) / 100; return { lr: L.ord, cat: L.cat, com: T.cm, exp: sp, fin, cr: L.tot + T.cm + sp, m: 1 + fin - L.tot - T.cm - sp }; };
  /* prezzo consigliato: quello che rende di più in cinque anni, contando i clienti guadagnati e persi e che metà delle spese resta anche con meno clienti (puro) */
  GP.insBest = function (I, k) {
    const x = I.L[k]; let b = null; for (let q = 80; q <= 130; q++) { const p = q / 100, g = this.insMargin(I, k, p), ch = this.insChurn(I, k, p), nw = this.insNew(I, k, p); let P = x.P * p / x.pe, v = 0; for (let t = 0; t < 5; t++) { const P1 = P * (1 - ch) + nw; v += (P + P1) / 2 * (g.m + .45 * g.exp); P = P1; } if (!b || v > b.v + 1) b = { p, v, P, cr: g.cr }; } return b;
  };
  /* ---------- nascita ---------- */
  GP.insCreate = function (name, cap, type, free) {
    const p = this.p, w = this.w; if (this.insOn()) return { ok: false, msg: 'Hai già una compagnia assicurativa' }; const T = M.INS_T[type]; if (!T) return { ok: false, msg: 'Tipo di compagnia non valido' }; name = (name || '').trim(); if (name.length < 2) return { ok: false, msg: 'Scegli un nome' };
    if (!(cap >= MINCAP)) return { ok: false, msg: 'Capitale minimo per l\'autorizzazione: ' + eur(MINCAP) }; if (!free) { if (p.cash < cap) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= cap; }
    const c = cpiOf(w), P0 = cap * T.k, L = {}; for (const k of LK) { const P = (T.mix[k] || 0) * P0, r = P * M.INS_L[k].lr * M.INS_L[k].tail * .92; L[k] = { on: T.mix[k] ? 1 : 0, pr: 1, pe: 1, P, tr: r, bk: r * 1.03, y: [0, 0] }; }
    const V = cap * T.vit, ag = Math.max(T.ag ? 2 : 0, Math.round(cap / 1e6 * T.ag)), y = w.yld(0, 6), on = T.on ? Math.round(cap * .035 / 1e4) * 1e4 : 0, res = LK.reduce((s, k) => s + L[k].bk, 0);
    const I = { name: name.slice(0, 28), type, born: w.day, invested: cap, L, V, gav: V ? clp(Math.min(1.5, y - 1), 0, 2.5) : 0, gn: clp(Math.min(1, y - 1.2), 0, 2), fee: 1.4, ys: y, ag, agE: ag, br: T.br ? Math.max(1, Math.round(cap / 1.5e7)) : 0, brE: 0, bk: T.bk || 0, bkE: T.bk || 0, on, mkt: Math.round(cap * .004 / 1e4) * 1e4, stf: 3, und: .5, dig: 0, prd: .03, qs: .1, xl: 2, rh: 1, hard: 0, rep: 45, dur: T.vit > 2 ? 5 : 3, al: T.vit > 2 ? { b: .72, c: .18, e: .05 } : { b: .65, c: .15, e: .06 }, pay: .3, cap: 1, amg: 0, aut: 0, cash: 0, bd: 0, cp: 0, eqv: 0, y0: 0, dm: 0, mo: 0, low: 0, tl: 0, hist: [], ev: [], paid: 0, got: 0, acc: null };
    I.brE = I.br; I.stf = Math.max(3, Math.ceil(P0 / (1.7e6 * c))); const A = cap + res * (1 - I.qs); I.cash = A; I.V = V; { const be = this.insBE(I); I.cash += be; I.dur = Math.round(clp((be * 5.5 + res * (1 - I.qs) * 1.4) / Math.max(1, (I.al.b + I.al.c) * I.cash), 1.5, 9) * 2) / 2; } I.y0 = w.yld(0, I.dur); p.ins = I; this.insRebal(I, true); I.acc = this.insAcc(I); I.beL = this.insBE(I); this.dirty = true;
    this.say('Autorizzata la compagnia assicurativa ' + I.name + ' (' + T.n.toLowerCase() + ')', 'up'); return { ok: true };
  };
  GP.insAcc = function (I) { return { pr: 0, ced: 0, cl: 0, cat: 0, rec: 0, com: 0, exp: 0, ev: 0, inv: 0, cr: 0, vf: 0, rel: 0, tax: 0, e0: this.insEq(I), kap: 0, own: 0 }; };
  /* porta gli investimenti verso la composizione scelta; la liquidità copre almeno due mesi di sinistri e spese */
  GP.insRebal = function (I, free) {
    const A = this.insAssets(I); if (!(A > 0)) return; const t = { bd: I.al.b * A, cp: I.al.c * A, eqv: I.al.e * A }; let mv = 0; const k = free ? 1 : .34;
    for (const q of ['bd', 'cp', 'eqv']) { const dx = (t[q] - I[q]) * k; I[q] += dx; I.cash -= dx; mv += Math.abs(dx); } if (!free) { const cost = mv * .0006; I.cash -= cost; I.acc.inv -= cost; }
  };
  GP.insLiq = function (I) { // cassa sotto zero: si vendono titoli in fretta, con uno sconto
    if (I.cash >= 0) return; const need = -I.cash * 1.02, tot = I.bd + I.cp + I.eqv; if (tot <= 0) return; const x = Math.min(need, tot), f = x / tot; for (const q of ['bd', 'cp', 'eqv']) I[q] *= 1 - f; const cost = x * .004; I.cash += x - cost; I.acc.inv -= cost;
  };
  /* ---------- un giorno ---------- */
  GP.insDay = function () {
    const I = this.p.ins, w = this.w, a = I.acc, nk = this.insNetK(I), be0 = I.beL === undefined ? this.insBE(I) : I.beL, sd = this.st.seed;
    // investimenti
    { const y1 = w.yld(0, I.dur), dy = y1 - I.y0, sp = 1.3 + (w.reg === 2 ? .9 : 0), rb = I.y0 * D / 100 - I.dur * dy / 100 + .5 * I.dur * I.dur * dy * dy / 1e4, rc = (I.y0 + sp) * D / 100 - I.dur * .8 * dy / 100 + .12 * w.rm - (w.reg === 2 ? .012 : .003) * D, re = w.TR[w.E_WORLD] || 0, g0 = I.bd * rb + I.cp * rc + I.eqv * re, gc = I.cash * (I.cash > 0 ? w.cashRet : (w.pol + 2) / 100 * D);
      I.bd *= 1 + rb; I.cp *= 1 + rc; I.eqv *= 1 + re; I.cash += gc; let fee = 0; const am = this.p.am; if (I.amg && am && !am.emp) { fee = (I.bd + I.cp + I.eqv) * .0018 * D; const q = clp((this.amStaffQ() - 3) * .0015, -.002, .003) * (I.bd + I.cp + I.eqv) * D; I.cash += q - fee; am.cash += fee; am.acc.rev += fee; I.own2 = (I.own2 || 0) + fee; a.inv += q; }
      a.inv += g0 + gc - fee; I.y0 = y1; }
    // danni e caso morte
    let com = 0; for (const k of LK) {
      const T = M.INS_L[k], x = I.L[k]; if (!(x.P > 0) && !(x.tr > 0)) continue; const pd = x.P * D, L = this.insLr(I, k), z = Math.exp(T.vol * hn(sd + 5151, Math.floor(w.day / 21), k.charCodeAt(0) * 7 + k.charCodeAt(1)) - T.vol * T.vol / 2), inc = pd * L.ord * z, pay = x.tr / T.tail * D, r = x.tr > 0 ? x.bk / x.tr : 1;
      I.cash += pd * nk - pay * nk + pd * I.qs * .24; a.pr += pd; a.ced += pd * I.qs * .76; x.y[0] += pd; x.y[1] += inc; // sulla quota ceduta il riassicuratore restituisce una provvigione
      x.tr += inc - pay; const nb = x.bk + inc * (1 + I.prd) - pay * r; a.cl += inc * nk; a.rel += (pay * (r - 1) - inc * I.prd) * nk; x.bk = nb; com += pd * T.cm;
    }
    I.cash -= com; a.com += com; const fx = this.insFixTot(I) * D; I.cash -= fx; a.exp += fx; a.ev += this.insFixV(I) * D; const xc = M.INS_XL[I.xl].c * I.rh * (I.L.cas.P + I.L.imp.P + .15 * I.L.aut.P) * nk * D; I.cash -= xc; a.ced += xc;
    // risparmio: il rendimento di bilancio segue i tassi in circa tre anni, il minimo garantito vale sempre
    { const A = Math.max(1, this.insAssets(I)), y = (I.bd * I.y0 + I.cp * (I.y0 + 1.1) + I.eqv * 5 + Math.max(0, I.cash) * Math.max(0, w.pol - .5)) / A; I.ys += (y - I.ys) / 700; if (I.V > 0) { const cr = I.V * this.insCred(I) / 100 * D; I.V += cr; } }
    a.cr -= this.insBE(I) - be0; this.insLiq(I);
    I.dm++; if (I.dm >= 21) { I.dm = 0; this.insMonth(I); } I.beL = this.insBE(I);
  };
  /* ---------- una catastrofe ---------- */
  GP.insHit = function (I, c, sev) { // sev: danno in rapporto a quello medio dell'evento; restituisce lordo, recuperi e netto
    const nk = this.insNetK(I), X = M.INS_XL[I.xl]; let g = 0; for (const k of LK) { const q = M.INS_L[k].cat[c]; if (q && I.L[k].P > 0) g += I.L[k].P * q * sev; } const Pb = (I.L.cas.P + I.L.imp.P + I.L.aut.P * .3 + I.L.sal.P * .3) * nk, net0 = g * nk, rec = X.c && c !== 'sen' ? Math.max(0, Math.min(net0, X.t * Pb) - X.r * Pb) * X.s : 0; return { g, qs: g - net0, rec, net: net0 - rec };
  };
  GP.insCats = function (I) {
    const w = this.w, sd = this.st.seed; for (let j = 0; j < CK.length; j++) {
      const c = CK[j], C = M.INS_CAT[c]; if (hu(sd + 5353, w.day, j) >= C.p / 12) continue; const sev = Math.exp(C.s * hn(sd + 5454, w.day, j) - C.s * C.s / 2), H = this.insHit(I, c, sev), P = this.insPnl(I); if (H.g < 1) continue;
      for (const k of LK) { const q = M.INS_L[k].cat[c]; if (!q || !(I.L[k].P > 0)) continue; const x = I.L[k], v = x.P * q * sev; x.tr += v; x.bk += v; x.y[1] += v; } // il danno lordo entra nelle riserve; i recuperi del riassicuratore arrivano in cassa
      I.cash += H.rec; I.acc.cat += H.g * this.insNetK(I); I.acc.rec += H.rec; const big = H.g / Math.max(1, P); if (c !== 'sen' && c !== 'ind') I.hard = Math.min(.13, I.hard + .05 * Math.min(1.5, big * 2)); if (H.rec > 0) I.rh = Math.min(2, I.rh + .35 * Math.min(1, H.rec / Math.max(1, .3 * P))); if (big > .05) I.rep = clp(I.rep + (this.insServ(I) >= 1 ? 1.5 : -3), 3, 98);
      I.ev.unshift({ d: w.day, c, g: H.g, rec: H.rec + H.qs, net: H.net }); if (I.ev.length > 14) I.ev.pop();
      if (big > .02) this.say(C.n + ': danni per ' + M.f.big(H.g) + ' ai clienti di ' + I.name + (H.rec + H.qs > 0 ? ', ' + M.f.big(H.rec + H.qs) + ' pagati dai riassicuratori' : ''), 'dn');
    }
  };
  /* ---------- un mese ---------- */
  GP.insMonth = function (I) {
    const w = this.w, c = cpiOf(w), sd = this.st.seed; { const b0 = this.insBE(I); if (I.aut) this.insAuto(I); I.acc.cr -= this.insBE(I) - b0; } this.insCats(I); I.hard *= .965; I.rh += (1 - I.rh) * .05; I.agE += (I.ag - I.agE) * .09; I.brE += (I.br - I.brE) * .12; I.bkE += (I.bk - I.bkE) * .1;
    // portafoglio: nuovi contratti, disdette, adeguamento dei premi all'inflazione
    for (const k of LK) { const x = I.L[k], p0 = x.pe; x.pe += (x.pr - x.pe) / 6; x.P *= x.pe / p0; // il nuovo prezzo arriva sui contratti man mano che si rinnovano
      const nw = this.insNew(I, k) / 12, ch = (x.on ? this.insChurn(I, k) : .45) / 12, dem = k === 'imp' ? 1 + clp((w.demand - 1) * .4, -.03, .02) / 12 : 1; x.P = Math.max(0, x.P * (1 - ch) * dem * (1 + clp(w.infl, 0, 8) / 100 * .8 / 12) + nw); if (!x.on && x.P < 2e4) x.P = 0; }
    // vita: nuova raccolta e riscatti (chi trova di meglio altrove se ne va)
    { const cr = this.insCred(I), alt = Math.max(.2, .55 * w.yld(0, 3) + .45 * Math.max(0, w.pol - .3)), att = clp(1 + .42 * (cr - alt) + .12 * I.gn, .1, 2.4), sol = this.insSol(I), open = I.gn >= 0 && I.lon !== 0; let nv = 0;
      if (open && (I.V > 0 || I.lon)) nv = (I.agE * 230000 + (I.bkE + (this.insOwnBank() ? 1.2 : 0)) * 6.5e6) * c / 12 * att * (.45 + I.rep / 90) * (sol < 1.2 ? .2 : 1) * (1 + .3 * hn(sd + 5555, w.day, 3)); nv = Math.max(0, nv);
      const lp = I.V > 0 ? clp(.05 + .034 * Math.max(0, alt - cr) + (I.rep < 30 ? .05 : 0) + (sol < 1 ? .25 : 0), .03, .6) / 12 * I.V : 0, be0 = this.insBE(I), fe = nv * .012;
      if (nv > 0) I.gav = I.V + nv > 0 ? (I.gav * Math.max(0, I.V - lp) + I.gn * nv) / Math.max(1, I.V - lp + nv) : I.gn; I.V = Math.max(0, I.V - lp + nv); I.cash += nv - lp; I.nv = nv * 12; I.lp = lp * 12; const pen = lp * .008; I.cash += pen; I.acc.vf += pen; // penale di riscatto
      I.acc.cr -= this.insBE(I) - be0 - (nv - lp); I.cash -= fe; I.acc.com += fe; I.acc.ev += fe; }
    this.insLiq(I); this.insRebal(I, false);
    // reputazione e vigilanza
    { const s = this.insServ(I), sol = this.insSol(I), t = 42 + 34 * (s - .8) + 10 * I.mkt / (I.mkt + 1.2e6 * c) + clp((sol - 1.4) * 9, -14, 7) + 2 * I.dig - 14 * Math.max(0, I.und - .7) / .3 * .6; I.rep = clp(I.rep + (t - I.rep) * .06, 3, 98);
      if (s < .75 && hu(sd + 5656, w.day, 1) < .12) { const f = Math.round(this.insPnl(I) * .0025 / 1e3) * 1e3 + 2e4; I.cash -= f; I.acc.exp += f; I.rep = Math.max(3, I.rep - 4); this.say('L\'autorità di vigilanza multa ' + I.name + ' per i ritardi nei pagamenti: ' + eur(f), 'dn'); }
      if (I.prd < -.04 && hu(sd + 5757, w.day, 1) < .08) { let add = 0; for (const k of LK) { const x = I.L[k], nb = Math.max(x.bk, x.tr * 1.02); add += nb - x.bk; x.bk = nb; } if (add > 1) { I.acc.rel -= add * this.insNetK(I); I.prd = 0; I.rep = Math.max(3, I.rep - 5); this.say('La vigilanza ha trovato riserve troppo basse in ' + I.name + ': vanno aumentate di ' + eur(add * this.insNetK(I)), 'dn'); } } }
    // conto del mese, imposte, dividendi
    const a = I.acc, e1 = this.insEq(I), pre = e1 - a.e0 - a.kap; let tax = 0; if (pre > 0) { const b = Math.max(0, pre - I.tl); I.tl = Math.max(0, I.tl - pre); tax = b * .30; } else I.tl += -pre; I.cash -= tax; const net = pre - tax; let div = 0; const sol1 = this.insSol(I), y12 = I.hist.slice(-11).reduce((s, x) => s + x.net, 0) + net;
    if (I.pay > 0 && (I.mo + 1) % 6 === 0 && y12 > 0 && sol1 > 1.5) { div = Math.min(y12 / 2 * I.pay, Math.max(0, this.insEq(I) - 1.45 * this.insScr(I).tot), Math.max(0, I.cash)); if (div > 0) { I.cash -= div; I.paid += div; const nt = div * (1 - (this.st.tax ? M.taxOf(this.st.res)[1] : 0)); I.got += nt; this.p.cash += nt; this.p.divRecv += nt; this.say(I.name + ' ti paga un dividendo di ' + eur(nt) + ' netti', 'up'); } }
    I.hist.push({ d: w.day, pr: a.pr, ced: a.ced, cl: a.cl, cat: a.cat, rec: a.rec, com: a.com, exp: a.exp, ev: a.ev, inv: a.inv, cr: a.cr + a.vf, rel: a.rel, tax, net, div, eq: this.insEq(I), sol: this.insSol(I), P: this.insPnl(I), V: I.V, own: a.own }); if (I.hist.length > 60) I.hist.shift(); I.acc = this.insAcc(I); I.mo++;
    if (I.mo % 12 === 0) for (const k of LK) { const x = I.L[k]; x.ly = x.y[0] > 0 ? x.y[1] / x.y[0] : undefined; x.y = [0, 0]; }
    // sotto il capitale richiesto la vigilanza blocca la crescita; se dura, commissaria la compagnia
    const s2 = this.insSol(I), eq = this.insEq(I); if (s2 < 1) { I.low++; if (I.low === 1) this.say(I.name + ' è sotto il capitale richiesto (' + Math.round(s2 * 100) + '%): versa capitale, cedi rischi ai riassicuratori o riduci le azioni entro 6 mesi', 'dn'); } else I.low = 0;
    if (eq <= 0 || I.low >= 6 && s2 < .85 || I.low >= 12) { I.failed = true; I.fd = w.day; I.left = Math.max(0, eq) * .5; this.p.cash += I.left; this.say('La compagnia ' + I.name + ' è in liquidazione, i clienti passano a un\'altra compagnia: ' + (I.left > 1 ? 'dal capitale rimasto recuperi ' + eur(I.left) : 'il capitale è azzerato'), 'dn'); }
    this.dirty = true;
  };
  /* ---------- direttore generale automatico ---------- */
  GP.insAuto = function (I) {
    const c = cpiOf(this.w), sol = this.insSol(I), mo = Math.floor(this.w.day / 21), need = this.insStaffNeed(I); I.stf = Math.max(3, Math.min(I.stf + Math.max(1, Math.ceil(need * .15)), Math.ceil(need * 1.03))); if (mo % 3) return;
    for (const k of LK) { const x = I.L[k]; if (!x.on) continue; const b = this.insBest(I, k); x.pr = +clp(x.pr + clp(b.p - x.pr, -.03, .03), .9, 1.2).toFixed(2); }
    I.xl = this.insPnl(I) > 0 ? 2 : 0; { const q = +clp(sol < 1.5 ? I.qs + .05 : sol > 2 ? I.qs - .05 : I.qs, 0, .4).toFixed(2); if (q !== I.qs) this.insQs(I, q); } const P = this.insPnl(I);
    if (sol > 1.75) { if (I.ag > 0 && I.ag < P / (7e5 * c) + 4) I.ag++; if (I.on > 0) I.on = Math.min(Math.round(I.on * 1.05), Math.max(2e5, P * .05)); if (I.br > 0 && I.br < 30 && I.L.imp.P > I.br * 1.6e6 * c) I.br++; } else if (sol < 1.35 && I.on > 0) I.on = Math.round(I.on * .85);
    I.mkt = Math.round(P * .006 / 1e4) * 1e4; const be = this.insBE(I), R = this.insRes(I), B = I.bd + I.cp; if (B > 0) I.dur = Math.round(clp((be * 5.5 + R * 1.4) / B, 1.5, 9) * 2) / 2; I.al = sol > 1.9 ? { b: .6, c: .2, e: .1 } : sol > 1.4 ? { b: .66, c: .17, e: .06 } : { b: .75, c: .12, e: .02 };
    if (I.V > 0 || I.lon) { const y = this.w.yld(0, 5); I.gn = Math.round(clp(y - 2.2, 0, 1.5) * 4) / 4; I.fee = I.ys > 3 ? 1.45 : 1.1; } if (P > 2.5e7 && I.dig < 3 && sol > 1.6 && mo % 12 === 0) this.insSet('dig', I.dig + 1);
  };
  /* ---------- decisioni del giocatore ---------- */
  GP.insSet = function (k, v, k2) {
    const I = this.p.ins; if (!this.insOn()) return { ok: false, msg: 'Nessuna compagnia' }; const c = cpiOf(this.w), no = m => ({ ok: false, msg: m }), P = this.insPnl(I); v = typeof v === 'string' && k !== 'on' ? +v : v; if (typeof v === 'number' && !isFinite(v)) return no('Valore non valido');
    if (k === 'pr') { const x = I.L[k2]; if (!x) return no('Ramo non valido'); x.pr = +clp(Math.round(v * 100) / 100, .75, 1.4).toFixed(2); }
    else if (k === 'line') { const x = I.L[k2]; if (!x) return no('Ramo non valido'); if (v && !x.on) { const cost = Math.round(350000 * c / 1e4) * 1e4; if (I.cash + I.bd < cost) return no('Servono ' + eur(cost) + ' per l\'autorizzazione e i prodotti'); I.cash -= cost; I.acc.exp += cost; this.insLiq(I); } x.on = v ? 1 : 0; }
    else if (k === 'lon') { if (v && !I.V && !I.lon) { const cost = Math.round(500000 * c / 1e4) * 1e4; I.cash -= cost; I.acc.exp += cost; this.insLiq(I); } I.lon = v ? 1 : 0; }
    else if (k === 'ag') { v = Math.round(clp(v, 0, 1500)); const d = v - I.ag; if (d > 0) { const cost = d * 25000 * c; I.cash -= cost; I.acc.exp += cost; } I.ag = v; if (I.agE > v) I.agE = v; this.insLiq(I); }
    else if (k === 'br') I.br = Math.round(clp(v, 0, 60)); else if (k === 'bk') { v = Math.round(clp(v, 0, 5)); if (v > I.bk && I.rep < 35 + 5 * v) return no('Per un altro accordo con una banca serve reputazione ' + (35 + 5 * v) + ' (ora ' + Math.round(I.rep) + ')'); I.bk = v; }
    else if (k === 'on') I.on = Math.max(0, Math.round(+v / 1e4) * 1e4); else if (k === 'mkt') I.mkt = Math.max(0, Math.round(v / 1e4) * 1e4); else if (k === 'stf') { v = Math.round(clp(v, 1, 5000)); if (v < I.stf) { const cost = (I.stf - v) * 15000 * c; I.cash -= cost; I.acc.exp += cost; this.insLiq(I); } I.stf = v; }
    else if (k === 'und') I.und = clp(Math.round(v * 10) / 10, 0, 1); else if (k === 'dig') { v = Math.round(clp(v, 0, 3)); if (v > I.dig) { const cost = (400000 * c + .004 * P) * v; if (I.cash + I.bd < cost) return no('Servono ' + eur(cost)); I.cash -= cost; I.acc.exp += cost; this.insLiq(I); } I.dig = v; }
    else if (k === 'prd') I.prd = clp(Math.round(v * 100) / 100, -.1, .2); else if (k === 'qs') this.insQs(I, clp(Math.round(v * 20) / 20, 0, .5)); else if (k === 'xl') I.xl = clp(Math.round(v), 0, 2);
    else if (k === 'b' || k === 'c' || k === 'e') { v = clp(Math.round(v * 100) / 100, 0, 1); const o = ['b', 'c', 'e'].filter(x => x !== k), s = o.reduce((t, x) => t + I.al[x], 0); I.al[k] = Math.min(v, .97); if (I.al[k] + s > .97) for (const x of o) I.al[x] = s > 0 ? +(I.al[x] * (.97 - I.al[k]) / s).toFixed(3) : 0; }
    else if (k === 'dur') { I.dur = clp(Math.round(v * 2) / 2, 1, 12); I.y0 = this.w.yld(0, I.dur); } else if (k === 'gn') I.gn = clp(Math.round(v * 4) / 4, 0, 3); else if (k === 'fee') I.fee = clp(Math.round(v * 10) / 10, .4, 2); else if (k === 'pay') I.pay = clp(Math.round(v * 10) / 10, 0, 1); else if (k === 'cap') I.cap = v ? 1 : 0;
    else if (k === 'amg') { if (v && !(this.p.am && !this.p.am.emp)) return no('Serve una tua società di gestione'); I.amg = v ? 1 : 0; } else if (k === 'aut') I.aut = v ? 1 : 0; else return no('Scelta sconosciuta');
    this.dirty = true; return { ok: true };
  };
  /* cambiare la quota ceduta sposta anche le riserve: chi se le prende riceve (o versa) l'equivalente in denaro */
  GP.insQs = function (I, v) { const g = LK.reduce((s, k) => s + I.L[k].bk, 0), dx = (v - I.qs) * g; I.qs = v; I.cash -= dx; const cost = Math.abs(dx) * .02; I.cash -= cost; I.acc.ced += cost; this.insLiq(I); };
  GP.insMove = function (x) { // x > 0 versi capitale, x < 0 prelevi
    const I = this.p.ins, p = this.p; if (!this.insOn()) return { ok: false, msg: 'Nessuna compagnia' }; if (!(Math.abs(x) >= 1)) return { ok: false, msg: 'Importo non valido' };
    if (x > 0) { if (p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= x; I.cash += x; I.invested += x; I.acc.kap += x; } else { const y = -x, s = (this.insEq(I) - y) / this.insScr(I).tot; if (s < 1.5) return { ok: false, msg: 'La solvibilità scenderebbe al ' + Math.round(s * 100) + '%: per prelevare deve restare almeno al 150%' }; if (I.cash + I.bd < y) return { ok: false, msg: 'Liquidità della compagnia insufficiente' }; const gain = Math.min(y, Math.max(0, this.insEq(I) - I.invested)); I.cash -= y; I.acc.kap -= y; this.insLiq(I); const nt = y - (this.st.tax ? gain * M.taxOf(this.st.res)[1] : 0); // si preleva prima l'utile, tassato come dividendo
      p.cash += nt; I.got += nt; I.invested = Math.max(0, I.invested - (y - gain)); }
    this.dirty = true; return { ok: true };
  };
  /* vendere la compagnia: capitale più l'avviamento del portafoglio (utili recenti), meno lo sconto di chi compra in fretta */
  GP.insSellPrice = function (I) { const e = this.insEq(I), h = I.hist.slice(-24), tec = h.length ? h.reduce((s, x) => s + x.net, 0) / h.length * 12 : 0, roe = e > 0 ? tec / e : 0; return Math.max(0, e * clp(.85 + 3 * (roe - .05), .6, 1.5)); };
  GP.insSell = function () { const I = this.p.ins; if (!this.insOn()) return { ok: false, msg: 'Nessuna compagnia' }; if (this.w.day - I.born < 252) return { ok: false, msg: 'Nessuno compra una compagnia con meno di un anno di storia' }; const x = this.insSellPrice(I), gain = Math.max(0, x - I.invested), tax = this.st.tax ? gain * M.taxOf(this.st.res)[0] : 0; this.p.cash += x - tax; this.p.taxPaid += tax; const nm = I.name; this.p.ins = null; this.p.insPast = (this.p.insPast || []).concat([{ n: nm, x: Math.round(x), d: this.w.day }]).slice(-5); this.say('Hai venduto ' + nm + ' per ' + eur(x) + (tax ? ' (imposte ' + eur(tax) + ')' : ''), 'up'); this.dirty = true; return { ok: true, msg: 'Venduta per ' + M.f.big(x) }; };
  /* ---------- prove di stress (pure) ---------- */
  GP.insStress = function (I) {
    const e = this.insEq(I), s = this.insScr(I).tot, q = (n, loss, d) => ({ n, loss, d, eq: e - loss, sol: (e - loss) / s }), hit = (c, sev) => this.insHit(I, c, sev).net, be = this.insBE(I), L = [];
    if (I.L.cas.P + I.L.imp.P > 0) { L.push(q('Terremoto forte', hit('ter', 4), 'quattro volte il danno medio: capita circa una volta ogni 200 anni')); L.push(q('Anno di alluvioni e grandine', hit('all', 2.2) + 2 * hit('gra', 1.8), 'un\'alluvione grave e due grandinate')); }
    if (I.L.aut.P + I.L.imp.P > 0) L.push(q('Risarcimenti più cari del 10%', this.insRes(I) * .1 + .04 * this.insPnl(I) * this.insNetK(I), 'una sentenza o l\'inflazione alzano il costo dei sinistri già aperti'));
    L.push(q('Crollo dei mercati', .35 * I.eqv + .09 * I.cp, 'azioni −35% e obbligazioni societarie −9%')); const B = I.bd + I.cp, dn = -(B * I.dur - be * 4.4) * .015, up = (B * I.dur - be * 4.4) * .02; L.push(q('Tassi giù di 1,5 punti', dn, 'le garanzie ai risparmiatori pesano di più')); L.push(q('Tassi su di 2 punti', up, 'i titoli in portafoglio perdono valore'));
    if (I.V > 0) { const rb = Math.max(0, I.V - be) * .3 + Math.max(0, .3 * I.V - I.cash) * .012; L.push(q('Riscatti di massa', rb, 'il 30% dei risparmiatori chiede indietro i soldi')); } return L.sort((a, b) => b.loss - a.loss);
  };
  /* indicatori degli ultimi 12 mesi */
  GP.insKpi = function (I) {
    const h = I.hist.slice(-12), s = k => h.reduce((t, x) => t + (x[k] || 0), 0), np = s('pr') - s('ced'), cl = s('cl') + s('cat') - s('rec') - s('rel'), ev = s('ev'), ex = s('com') + s('exp') - ev, n = h.length;
    return { n, pr: s('pr'), np, cl, ex, lr: np > 0 ? cl / np : null, er: np > 0 ? ex / np : null, cr: np > 0 ? (cl + ex) / np : null, tec: np - cl - ex, ev, inv: s('inv'), vit: s('cr'), own: s('own'), tax: s('tax'), net: s('net'), roe: n >= 3 && h[0].eq > 0 ? s('net') / n * 12 / h[0].eq : null };
  };
  /* ---------- consigli (puri) ---------- */
  GP.insAdvice = function (I) {
    const A = [], sol = this.insSol(I), S = this.insServ(I), add = (sev, t) => A.push({ sev, t }), P = this.insPnl(I); if (sol < 1) add(3, 'Il capitale è sotto quello richiesto: versa denaro, aumenta la quota ceduta ai riassicuratori o riduci le azioni. Dopo 6 mesi rischi la liquidazione.'); else if (sol < 1.3) add(2, 'Solvibilità bassa (' + Math.round(sol * 100) + '%): un brutto evento può portarti sotto il minimo.'); else if (sol > 2.6 && P > 0) add(0, 'Hai molto capitale inutilizzato: puoi far crescere la rete, prendere più rischio o prelevare.');
    if (I.xl === 0 && I.L.cas.P + I.L.imp.P > .1 * P && P > 0) add(2, 'Non hai protezione contro le catastrofi: un solo terremoto può azzerare il capitale.'); if (S < .85) add(2, 'Mancano liquidatori (' + I.stf + ' su ' + this.insStaffNeed(I) + '): i sinistri costano di più, i clienti se ne vanno e la vigilanza può multarti.'); else if (S > 1.25) add(0, 'Hai più liquidatori del necessario.');
    for (const k of LK) { const x = I.L[k]; if (!x.on || x.P < .03 * P) continue; const g = this.insMargin(I, k); if (g.m < -.03) add(1, M.INS_L[k].n + ' perde circa il ' + Math.round(-g.m * 100) + '% dei premi: alza il prezzo o riduci le spese.'); else if (g.m > .12) add(0, M.INS_L[k].n + ' ha margini alti (' + Math.round(g.m * 100) + '%): con un prezzo un po\' più basso cresceresti di più.'); }
    if (I.V > 0) { const cr = this.insCred(I), alt = .55 * this.w.yld(0, 3) + .45 * Math.max(0, this.w.pol - .3); if (alt - cr > 1) add(1, 'I risparmiatori ottengono ' + M.f.n2(cr) + '% ma altrove trovano circa ' + M.f.n2(alt) + '%: aumentano i riscatti.'); if (I.gav > I.ys - .3) add(2, 'Il rendimento garantito (' + M.f.n2(I.gav) + '%) è vicino a quanto rendono i tuoi investimenti: guadagni poco o niente sul ramo vita.'); }
    const B = I.bd + I.cp, dl = (this.insBE(I) * 5.5 + this.insRes(I) * 1.4) / Math.max(1, B); if (B > 0 && Math.abs(dl - I.dur) > 2) add(1, 'La durata dei titoli (' + M.f.n1(I.dur) + ' anni) è lontana da quella dei debiti (' + M.f.n1(dl) + '): se i tassi si muovono, il capitale oscilla.'); if (I.prd < -.02) add(1, 'Riserve tenute basse: l\'utile di oggi sembra migliore, ma il conto arriva dopo e la vigilanza controlla.');
    return A.sort((a, b) => b.sev - a.sev);
  };
  /* ---------- le tue società assicurate con la tua compagnia ---------- */
  const cm = GP.companyMonth;
  GP.companyMonth = function (c) { const I = this.p.ins; if (this.insOn() && I.cap && c.ins && this.riskOn() && this.p.companies.includes(c)) { const m = c.m || this.companyMetrics(c), v = this.riskPrem(c) * Math.max(0, m.rev - (m.roy || 0)); I.cash += v; I.acc.own += v; } return cm.apply(this, arguments); };
  const rc = GP.riskCost;
  GP.riskCost = function (c, cost) { const net = rc.call(this, c, cost), I = this.p.ins; if (net < cost && this.insOn() && I.cap && this.p.companies.includes(c)) { I.cash -= cost - net; I.acc.own -= cost - net; this.insLiq(I); } return net; };
  /* ---------- aggancio al gioco ---------- */
  const ed = GP.entitiesDay; GP.entitiesDay = function () { ed.apply(this, arguments); if (this.insOn()) this.insDay(); };
  const nw = GP.nwParts; GP.nwParts = function () { const r = nw.call(this), v = this.insValue(); if (v) { r.ins = v; r.total += v; } return r; };
  const rf = GP.renameFirm; GP.renameFirm = function (n) { const r = rf.call(this, n); if (r.ok && this.p.ins && this.st.role === 'assicuratore') this.p.ins.name = this.st.firm; return r; };
})();
