/* ============ Mercato Vivo — clienti istituzionali, deleghe tra gestori e piattaforme di distribuzione (ext >= 21) ============
   Per chi ha una società di gestione. Le richieste dipendono dal tipo di società e hanno vincoli veri, controllati sui tuoi fondi:
   - MANDATO: casse previdenziali, assicurazioni e banche affidano una parte del loro patrimonio (dimensione legata al patrimonio del cliente,
     con tetto di concentrazione sul tuo). Vincoli: categoria, volatilità, stelle, anni di storico, durata e qualità del credito (assicurazioni),
     energia fossile (se il cliente la esclude). Dopo l'accettazione c'è una due diligence di 4 settimane. Le banche possono chiedere un fondo con il loro marchio.
   - DELEGA: SGR, grandi gruppi, boutique e specialisti ti affidano la gestione di una parte (spesso un'area o un settore) di un loro fondo.
   - PIATTAFORMA: banche e assicurazioni inseriscono un tuo fondo se rientra nelle loro categorie e nei loro limiti di rischio e di costo.
   Ogni 3 mesi revisione: rendimento contro il benchmark e rispetto dei vincoli; due esami negativi di fila e il cliente revoca.
   Tutto è memorizzato in p.am.inst (nel salvataggio); le proposte nascono da hash del seme e del giorno. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp;
  M.INST_CAT = { eq: 'azionario', bond: 'obbligazionario', mix: 'bilanciato', flx: 'flessibile', mon: 'monetario', gld: 'su oro e materie prime', rea: 'immobiliare e infrastrutture' };
  M.INST_CATP = { eq: 'azionari', bond: 'obbligazionari', mix: 'bilanciati', flx: 'flessibili', mon: 'monetari', gld: 'su oro e materie prime', rea: 'immobiliari e infrastrutturali' };
  M.INST_CLS = M.INST_CAT; // compatibilità con i mandati della v1.1
  M.INST_T = { prev: 'Cassa previdenziale', ass: 'Compagnia assicurativa', ban: 'Banca', sgr: 'SGR', big: 'Grande gruppo', bou: 'Boutique di gestione', alt: 'Specialista' };
  M.INST_VOL = { eq: .24, rea: .24, gld: .26, mix: .13, flx: .08, bond: .07, mon: .015 }; // volatilità annua massima per categoria (poi moltiplicata per lo stile del cliente)
  M.INST_FEE = { eq: [.35, .6], mix: [.25, .45], bond: [.12, .25], flx: [.3, .5], mon: [.03, .08], gld: [.15, .3], rea: [.35, .6] };
  M.INST_TER = { eq: 2.0, mix: 1.8, bond: 1.2, flx: 1.9, mon: .5, gld: 1.7, rea: 2.0 }; // costo massimo accettato da una piattaforma
  M.INST_PROF = {
    prev: { w: { mix: 3, bond: 3, eq: 1, rea: 1, flx: 1 }, kf: .85, stars: 3, days: 504, rep: 45, ticket: 8e6, share: [.02, .08], P: [3e8, 6e9], esg: .45, noHy: 1 },
    ass: { w: { bond: 4, mix: 2, flx: 2, mon: 1 }, kf: .8, stars: 3, days: 378, rep: 40, ticket: 4e6, share: [.005, .03], P: [1e9, 2.5e10], esg: .3, dur: [2, 12], noHy: 1 },
    ban: { w: { mix: 3, eq: 2, bond: 2, flx: 1, gld: 1, rea: 1, mon: 1 }, kf: 1, stars: 3, days: 252, rep: 35, ticket: 2e6, share: [.004, .025], P: [2e9, 4e10], esg: .15, wl: .5 },
    sgr: { w: { eq: 4, bond: 1, mix: 1, rea: 1, gld: 1 }, kf: 1.1, stars: 3, days: 252, rep: 35, ticket: 1.5e6, aum: [.003, .012], th: .7 },
    big: { w: { eq: 4, bond: 2, rea: 1, gld: 1 }, kf: 1.1, stars: 3, days: 378, rep: 40, ticket: 3e6, aum: [.0002, .0015], th: .8 },
    bou: { w: { eq: 3, mix: 1, bond: 1 }, kf: 1.15, stars: 3, days: 252, rep: 30, ticket: 1e6, aum: [.005, .03], th: .8 },
    alt: { w: { eq: 2, gld: 1, rea: 1, flx: 1 }, kf: 1.2, stars: 3, days: 252, rep: 30, ticket: 1e6, aum: [.005, .025], th: .8 }
  };
  /* sottotipi per quota azionaria richiesta (bilanciati e flessibili): [nome, azioni min, azioni max]; pesi di scelta per tipo di cliente */
  M.INST_SUB = {
    mix: { l: [['Bilanciato prudente', .35, .5], ['Bilanciato', .45, .65], ['Bilanciato dinamico', .6, .8]], w: { prev: [3, 4, 2], ass: [5, 4, 1], ban: [2, 4, 3] } },
    flx: { l: [['Flessibile prudente', .08, .2], ['Flessibile moderato', .2, .35]], w: { prev: [3, 2], ass: [4, 1], ban: [2, 3] } }
  };
  M.instSubPick = (cat, t, x) => { const S = M.INST_SUB[cat]; if (!S) return null; const w = S.w[t] || S.l.map(() => 1), tot = w.reduce((p, q) => p + q, 0); let r = x * tot; for (let i = 0; i < S.l.length; i++) { if (r < w[i]) return S.l[i]; r -= w[i]; } return S.l[S.l.length - 1]; };
  M.INST_TH = [{ t: 'reg', v: 3 }, { t: 'reg', v: 4 }, { t: 'reg', v: 1 }, { t: 'reg', v: 2 }, { t: 'sec', v: 0 }, { t: 'sec', v: 2 }, { t: 'sec', v: 6 }];
  M.INST_PLAT = { ban: ['mix', 'flx', 'bond', 'eq', 'mon', 'gld'], ass: ['bond', 'mix', 'flx', 'mon'] };
  M.instThN = th => th ? (th.t === 'reg' ? M.REG[th.v].n : th.t === 'sub' ? M.SUBS[th.s][th.b] : th.t === 'cm' ? th.nm : M.SECT[th.v].n) : '';
  M.instCatTxt = o => M.INST_CAT[o.cat || o.cls] + (o.req && o.req.sub ? ' ' + o.req.sub.toLowerCase().replace(/^(bilanciato|flessibile) ?/, '') : '') + (o.req && o.req.eq ? ' (azioni dal ' + M.f.n0(o.req.eq[0] * 100) + '% al ' + M.f.n0(o.req.eq[1] * 100) + '%, il resto in obbligazioni e liquidità)' : '') + (o.th ? ' · ' + M.instThN(o.th) : ''); /* la quota azionaria richiesta compare subito nel titolo della richiesta */

  GP.instOn = function () { return this.w.ext >= 21 && !!this.p.am && !this.p.am.emp; };
  GP.instS = function () { const a = this.p.am; if (!a.inst) a.inst = { ms: [], of: [], pl: [], id: 0, lost: 0, hist: [] }; return a.inst; };
  GP.instLim = function () { return 2 + (this.p.am.tier || 0); };
  /* ---------- analisi di un fondo del giocatore ---------- */
  GP.instBM = function () { const w = this.w; if (!this._bm || this._bm.n !== w.bonds.length) { const m = {}; for (const b of w.bonds) m[b.gid] = b; this._bm = { n: w.bonds.length, m }; } return this._bm.m; };
  GP.instVol = function (g) {
    const w = this.w, L = M.L, dd = w.day - 1, n = Math.min(252, dd - 2); if (n < 60) return null; let s1 = 0, s2 = 0, c = 0, prev = w.H[g * L + ((dd - n) % L)];
    for (let t = dd - n + 1; t <= dd; t++) { const v = w.H[g * L + (t % L)]; if (prev > 0 && v > 0) { const r = Math.log(v / prev); s1 += r; s2 += r * r; c++; } prev = v; }
    if (c < 40) return null; const m = s1 / c; return Math.sqrt(Math.max(0, s2 / c - m * m)) * Math.sqrt(252);
  };
  GP.instFund = function (f) {
    const w = this.w, bm = this.instBM(); let s = 0, b = 0, c = 0, x = 0, cash = f.cashW || 0, T = 0, bt = 0, hy = 0, sh = 0; const regw = {}, secw = {};
    for (let j = 0; j < f.mem.length; j++) {
      const g = f.mem[j], q = f.w[j], k = M.cls(g);
      if (k === 's') { s += q; const sc = w.sec[g], rg = w.reg_[g]; secw[sc] = (secw[sc] || 0) + q; regw[rg] = (regw[rg] || 0) + q; }
      else if (k === 'b') { b += q; const B = bm[g]; if (B) { T += q * B.T; bt += q; if (B.corp >= 0 && B.hy) hy += q; if (B.T <= 1.5) sh += q; } }
      else if (k === 'c') c += q; else if (k === 'x') x += q; else cash += q;
    }
    let cat = null; const cl = cash + sh;
    if (x > .1) cat = null; else if (c >= .6) cat = 'gld'; else if (cl >= .8) cat = 'mon';
    else if (s >= .8) cat = ((secw[9] || 0) + (secw[8] || 0)) / s >= .7 ? 'rea' : 'eq';
    else if (b >= .8) cat = 'bond'; else if (s >= .35 && s < .8) cat = 'mix'; else if (s >= .08 && s < .35 && b + cl >= .5) cat = 'flx';
    return { cat, s, b, c, x, cash, vol: this.instVol(f.gid), T: bt ? T / bt : 0, hy, en: secw[3] || 0, regw, secw };
  };
  GP.instThShare = function (F, th) { if (!th) return 0; if (th.t === 'cm') { if (F.c < .05 || !F.cw) return 0; let q = 0; for (const k of th.set) q += F.cw[k] || 0; return q / F.c; } if (F.s < .05) return 0; if (th.t === 'sub') return ((F.subw || {})[th.s * 4 + th.b] || 0) / F.s; return (th.t === 'reg' ? F.regw[th.v] || 0 : F.secw[th.v] || 0) / F.s; };
  /* motivi per cui un fondo non rispetta una richiesta o una piattaforma (lista vuota = va bene) */
  GP.instCheck = function (f, o, opt) {
    const w = this.w, R = o.req || {}, F = this.instFund(f), out = [], cat = o.cat || o.cls; opt = opt || {};
    if (F.cat !== cat) out.push('la categoria non è «' + M.INST_CAT[cat] + '»');
    if (F.vol === null) { if (!opt.skipAge) out.push('serve più storico per misurare il rischio'); }
    else if (R.vol && F.vol > R.vol) out.push('volatilità ' + M.f.n1(F.vol * 100) + '% oltre il limite del ' + M.f.n1(R.vol * 100) + '%');
    if ((f.stars || 3) < (R.stars || 3)) out.push('meno di ' + (R.stars || 3) + ' stelle');
    if (!opt.skipAge && R.days && w.day - f.born < R.days) out.push('meno di ' + M.f.n1(R.days / 252) + ' anni di storico');
    if (R.dur && F.b >= .3 && (F.T < R.dur[0] || F.T > R.dur[1])) out.push('scadenza media ' + M.f.n1(F.T) + ' anni fuori da ' + R.dur[0] + '–' + R.dur[1]);
    if (R.noHy && F.b >= .1 && F.hy / F.b > .05) out.push('high yield oltre il 5%');
    if (R.esg && F.en > .03) out.push('energia fossile oltre il 3%');
    if (R.eq && F.cat === cat && (F.s < R.eq[0] - .02 || F.s > R.eq[1] + .02)) out.push('azioni al ' + M.f.n0(F.s * 100) + '% fuori dalla fascia richiesta del ' + M.f.n0(R.eq[0] * 100) + '–' + M.f.n0(R.eq[1] * 100) + '%');
    if (o.th && this.instThShare(F, o.th) < .6) out.push('meno del 60% in ' + M.instThN(o.th));
    return out;
  };
  GP.instElig = function (o) {
    if (typeof o === 'string') o = { cat: o, req: {} };
    const a = this.p.am, w = this.w, out = [];
    for (const g of a.funds) { const f = w.fundMap[g]; if (!f || f.closed || f.kind !== 'm' || (f.prod && f.prod !== 'fc')) continue; if (!this.instCheck(f, o).length) out.push(f); }
    out.sort((x, y) => (y.stars || 3) - (x.stars || 3) || x.ter - y.ter); return out;
  };
  GP.instPlatWhy = function (t, f, opt) {
    const P = M.INST_PROF[t], F = this.instFund(f), w = this.w, out = []; if (!P) return ['tipo non valido'];
    if (!F.cat || !(M.INST_PLAT[t] || []).includes(F.cat)) { out.push('categoria non accettata'); return out; }
    if (F.vol !== null && F.vol > M.INST_VOL[F.cat] * P.kf) out.push('volatilità ' + M.f.n1(F.vol * 100) + '% oltre il limite');
    if (F.vol === null && !(opt && opt.skipAge)) out.push('storico troppo breve');
    if (f.ter > M.INST_TER[F.cat]) out.push('costo ' + M.f.n2(f.ter) + '% oltre il massimo');
    if ((f.stars || 3) < 3) out.push('meno di 3 stelle');
    if (!(opt && opt.skipAge) && w.day - f.born < 126) out.push('meno di 6 mesi di storico');
    if (t === 'ass' && F.b >= .1 && F.hy / F.b > .05) out.push('high yield oltre il 5%');
    return out;
  };
  /* ---------- rendimenti e benchmark ---------- */
  GP.instRet = function (g, n) {
    const w = this.w, L = M.L, dd = w.day - 1; if (dd - n < 1 || n >= L - 2) return null; const a = w.H[g * L + (dd % L)], b = w.H[g * L + ((dd - n) % L)];
    return a > 0 && b > 0 ? a / b - 1 : null;
  };
  GP.instBasket = function (rule, n) {
    const B = this.w.buildWeights(rule); let s = 0, t = 0; for (let j = 0; j < B.mem.length; j++) { const r = this.instRet(B.mem[j], n); if (r !== null) { s += B.w[j] * r; t += B.w[j]; } }
    return t > .5 ? s / t : null;
  };
  GP.instBench = function (cat, n, th) {
    const w = this.w, e = this.instRet(w.E_WORLD, n), b = this.instRet(w.E_BOND, n);
    if (th && th.t === 'cm') { let q = 0, c = 0; for (const k of th.set) { const r = this.instRet(M.RANGE.C[0] + k, n); if (r !== null) { q += r; c++; } } return c ? q / c : null; }
    if (th && th.t === 'sub') return this.instBasket({ u: 'flt', sc: [th.s], sb: [th.b], n: 30, by: 'cap' }, n);
    if (th) return this.instBasket(th.t === 'reg' ? { u: 'reg', v: th.v, n: 50, by: 'cap' } : { u: 'sec', v: th.v, n: 30, by: 'cap' }, n);
    if (e === null || b === null) return null;
    if (cat === 'eq') return e; if (cat === 'bond') return b; if (cat === 'mix') return .6 * e + .4 * b; if (cat === 'flx') return .2 * e + .8 * b;
    if (cat === 'gld') return this.instRet(w.E_ORO, n);
    if (cat === 'mon') { if (this._mny === undefined) { const f = w.funds.find(x => x.tk === 'MONEY'); this._mny = f ? f.gid : -1; } return this._mny >= 0 ? this.instRet(this._mny, n) : 0; }
    if (cat === 'rea') return this.instBasket({ u: 'sec', v: 9, n: 30, by: 'cap' }, n);
    return null;
  };
  GP.instBenchTxt = function (o) {
    const cat = o.cat || o.cls; if (o.th && o.th.t === 'cm') return 'media dei prezzi: ' + o.th.nm.toLowerCase(); if (o.th && o.th.t === 'sub') return 'le maggiori 30 società: ' + M.SUBS[o.th.s][o.th.b].toLowerCase(); if (o.th) return o.th.t === 'reg' ? 'le maggiori 50 società di ' + M.REG[o.th.v].n : 'le maggiori 30 società del settore ' + M.SECT[o.th.v].n.toLowerCase();
    return { eq: 'indice azionario mondiale', bond: 'indice obbligazionario euro', mix: '60% azionario mondiale + 40% obbligazionario', flx: '20% azionario mondiale + 80% obbligazionario', mon: 'fondo monetario', gld: 'prezzo dell\'oro', rea: 'le maggiori 30 società immobiliari' }[cat];
  };
  /* ---------- richieste ---------- */
  /* v3.30: i vincoli di base non sono più identici per tipo di cliente: stelle, storico, volatilità, high yield e un tetto al costo del fondo cambiano da richiesta a richiesta */
  M.INST_TERCAP = { eq: [.9, 1.2, 1.5], bond: [.4, .6, .8], mix: [.7, .9, 1.1], flx: [.6, .8, 1], gld: [.8, 1, 1.3], rea: [.9, 1.2, 1.5], mon: [.15, .25, .35] };
  GP.instReq = function (prof, cat, u, t) {
    const sb = M.instSubPick(cat, t, u(16)), v1 = u(100), v2 = u(101), v3 = u(102), v4 = u(103), v5 = u(104), v6 = u(105), tc = M.INST_TERCAP[cat];
    const R = { sub: sb ? sb[0] : null, eq: sb ? [sb[1], sb[2]] : null, vol: +(M.INST_VOL[cat] * prof.kf * (.8 + .27 * v3)).toFixed(3), stars: prof.stars + (v1 < .16 ? 1 : 0), days: Math.max(126, Math.round(prof.days * (.55 + .95 * v2) / 21) * 21), rep: prof.rep, dur: prof.dur || null, noHy: !!prof.noHy || ((cat === 'bond' || cat === 'mix' || cat === 'flx') && v4 < .18), esg: u(9) < (prof.esg || 0), ticket: prof.ticket };
    if (tc && v5 < .32) R.xc = [{ k: 'ter', max: tc[Math.floor(v6 * tc.length) % tc.length] }];
    return R;
  };
  /* motivazione del cliente: varia per tipo di cliente e per categoria */
  M.INST_WHY = {
    prev: ['Il consiglio di amministrazione ha rivisto l\'asset allocation.', 'Deve far fronte a nuove uscite per prestazioni nei prossimi anni.', 'Vuole diversificare i gestori dopo l\'ultimo ciclo di mercato.', 'Il comitato investimenti chiede più prudenza sui costi.', 'Cerca un gestore con una storia lunga e stabile.'],
    ass: ['Deve coprire gli impegni delle polizze con rendimenti più regolari.', 'Vuole ridurre la concentrazione su pochi emittenti.', 'Il nuovo responsabile investimenti rivede i gestori esterni.', 'Cerca un mandato che regga ai tassi in movimento.', 'Vuole un partner con processi d\'investimento chiari.'],
    ban: ['La banca vuole ampliare la gamma per i clienti della sua rete.', 'Un fondo concorrente ha deluso: cerca un sostituto.', 'Il responsabile prodotti chiede un gestore con costi contenuti.', 'Vuole un prodotto da proporre ai clienti private.', 'Cerca un mandato per un\'offerta di fine anno.'],
    sgr: ['Cerca competenze specialistiche che non ha in casa.', 'Vuole affidare una parte del fondo a un gestore esterno.', 'Il suo gestore interno ha lasciato: serve una soluzione ponte.', 'Punta a un tema che i clienti stanno chiedendo.'],
    big: ['Sta ridistribuendo i mandati tra i gestori esterni.', 'Vuole una sleeve specializzata nel fondo di punta.', 'Cerca uno stile diverso dagli altri suoi gestori.', 'Ha ricevuto nuova raccolta da investire in fretta.'],
    bou: ['Vuole un gestore agile su temi concentrati.', 'Cerca un contributo sul tema che sta crescendo.', 'Diversifica lo stile del suo portafoglio.'],
    alt: ['Vuole una quota con una logica diversa dal mercato.', 'Cerca un gestore con una vista di lungo periodo.', 'Sta costruendo un portafoglio meno correlato.']
  };
  M.instWhy = (o, seed, day) => { const L = M.INST_WHY[o.rt] || M.INST_WHY.ban; return L[Math.floor(M.hu(seed + 9797, (o.iss || 0) * 7 + (o.size || 0) % 977, day) * L.length) % L.length]; };
  GP.instReqTxt = function (o) {
    const R = o.req; if (!R) return ''; const L = (R.eq ? [(R.sub ? R.sub + ': ' : '') + 'quota di azioni da ' + M.f.n0(R.eq[0] * 100) + '% a ' + M.f.n0(R.eq[1] * 100) + '%, il resto in obbligazioni e liquidità (tolleranza 2 punti)'] : []).concat(['volatilità annua non oltre il ' + M.f.n0(R.vol * 100) + '%', 'almeno ' + R.stars + ' stelle', 'almeno ' + M.f.n1(R.days / 252) + ' anni di storico']);
    if (R.dur) L.push('scadenza media dei titoli tra ' + R.dur[0] + ' e ' + R.dur[1] + ' anni'); if (R.noHy) L.push('niente high yield'); if (R.esg) L.push('niente petrolio e carbone (energia fossile entro il 3%)'); return L.join(', ');
  };
  GP.instClientP = function (R, prof) { return Math.exp(Math.log(prof.P[0]) + (Math.log(prof.P[1]) - Math.log(prof.P[0])) * M.hu(this.st.seed + 9393, R.id, 1)); };
  /* dimensione: legata al patrimonio del cliente (o del gestore che delega); tetto di concentrazione: il mandato non supera circa il 30% del tuo patrimonio dopo l'ingresso */
  GP.instSize = function (R, prof, aum, u, force) {
    const lo = (prof.share || prof.aum)[0], hi = (prof.share || prof.aum)[1], P = prof.share ? this.instClientP(R, prof) : (R.aum || 0), want = P * (lo + (hi - lo) * u(4));
    let size = Math.min(want, .42 * aum); if (force) size = Math.max(size, prof.ticket); if (size < prof.ticket) return null; return { size: Math.round(size / 1e5) * 1e5, want: Math.round(want / 1e5) * 1e5, P };
  };
  GP.instMkMan = function (R, cat, u, force) {
    const S = this.instS(), prof = M.INST_PROF[R.t]; if (!prof || prof.aum) return null; const sz = this.instSize(R, prof, this.amAum(), u, force); if (!sz) return null;
    const fe = M.INST_FEE[cat], disc = sz.size > 5e7 ? .85 : sz.size > 2e7 ? .92 : 1;
    return { id: 0, k: 'man', iss: R.id, rn: R.n, rt: R.t, cat, cls: cat, size: sz.size, want: sz.want, P: sz.P, fee: +((fe[0] + (fe[1] - fe[0]) * u(5)) * disc).toFixed(2), req: this.instReq(prof, cat, u, R.t), wl: R.t === 'ban' && u(10) < (prof.wl || 0), exp: this.w.day + 63, cn: 0 };
  };
  GP.instMkDel = function (Rv, cat, th, u, force) {
    const prof = M.INST_PROF[Rv.t]; if (!prof || !prof.aum) return null; const sz = this.instSize(Rv, prof, this.amAum(), u, force); if (!sz) return null;
    const fe = M.INST_FEE[cat], fl = this.issuerFunds ? this.issuerFunds(Rv.id) : [], f0 = fl.map(g => this.w.fundMap[g]).filter(x => x && x.kind === 'm' && !x.closed), pick = f0.length ? f0[Math.floor(u(12) * f0.length) % f0.length] : null;
    return { id: 0, k: 'del', iss: Rv.id, rg: Rv.id, rn: Rv.n, rt: Rv.t, cat, cls: cat, th: th || null, size: sz.size, want: sz.want, P: Rv.aum, fee: +(fe[0] + (fe[1] - fe[0]) * u(5)).toFixed(2), fn: pick ? pick.name : Rv.n + ' ' + M.INST_CAT[cat], req: this.instReq(prof, cat, u, Rv.t), exp: this.w.day + 63, cn: 0 };
  };
  GP.instPush = function (o, txt) { const S = this.instS(); o.id = ++S.id; if (!o.why && o.k !== 'pl') o.why = M.instWhy(o, this.st.seed, this.w.day); S.of.push(o); this.say(txt, 'up'); return o; };
  GP.instOfferMan = function (R, cat, u, force) { const o = this.instMkMan(R, cat, u, force); return o ? this.instPush(o, R.n + ' valuta di affidarti un mandato ' + M.INST_CAT[cat] + ' da ' + M.f.big(o.size)) : null; };
  GP.instOfferDel = function (Rv, cat, th, u, force) { const o = this.instMkDel(Rv, cat, th, u, force); return o ? this.instPush(o, Rv.n + ' vuole delegarti la gestione ' + M.instCatTxt(o) + ' di un suo fondo (' + M.f.big(o.size) + ')') : null; };
  GP.instOfferPl = function (R, f, u, force) {
    if (!force && this.instPlatWhy(R.t, f).length) return null; const w = this.w, S = this.instS();
    const o = { id: 0, k: 'pl', iss: R.id, rn: R.n, rt: R.t, g: f.gid, gn: f.name, cat: this.instFund(f).cat, share: R.t === 'ban' ? .35 : .3, exp: w.day + 63, cn: 0 };
    return this.instPush(o, R.n + ' vuole inserire «' + f.name + '» nella sua piattaforma');
  };
  const mo0 = GP.amMonth2;
  GP.amMonth2 = function () { mo0.call(this); if (this.instOn()) this.instMonth(); };
  const catOrder = (prof, u, off) => Object.keys(prof.w).map((c, i) => [c, prof.w[c] * (.4 + u(off + i))]).sort((x, y) => y[1] - x[1]).map(x => x[0]);
  GP.instMonth = function () {
    const a = this.p.am, w = this.w, S = this.instS(), u = k => M.hu(this.st.seed + 9191, w.day, k), uu = k => M.hu(this.st.seed + 9292, w.day, 50 + k);
    S.of = S.of.filter(o => o.exp > w.day);
    if (w.day < 126 || a.rep < 30 || !w.iss) return;
    const f = clp(a.rep / 60, .4, 1.6), busy = new Set(S.ms.map(m => m.iss).concat(S.of.map(o => o.iss))), full = S.ms.length + S.pl.length >= this.instLim() * 2;
    if (!full && !S.of.some(o => o.k === 'man') && S.ms.filter(m => m.k !== 'del').length < this.instLim() && u(1) < .08 * f) {
      const L = w.iss.filter(R => (R.t === 'prev' || R.t === 'ass' || R.t === 'ban') && !busy.has(R.id) && a.rep >= M.INST_PROF[R.t].rep); if (L.length) {
        const R = L[Math.floor(u(2) * L.length) % L.length];
        for (const cat of catOrder(M.INST_PROF[R.t], uu, 0)) { const o = this.instMkMan(R, cat, u); if (o && this.instElig(o).length) { this.instPush(o, R.n + ' valuta di affidarti un mandato ' + M.INST_CAT[cat] + ' da ' + M.f.big(o.size)); break; } }
      }
    }
    if (!full && a.riv && !S.of.some(o => o.k === 'del') && S.ms.filter(m => m.k === 'del').length < this.instLim() && u(11) < .06 * f) {
      const L = a.riv.filter(R => M.INST_PROF[R.t] && M.INST_PROF[R.t].aum && !busy.has(R.id) && a.rep >= M.INST_PROF[R.t].rep); if (L.length) {
        const R = L[Math.floor(u(13) * L.length) % L.length], prof = M.INST_PROF[R.t]; let done = false;
        for (const cat of catOrder(prof, uu, 10)) {
          const ths = cat === 'eq' && u(14) < prof.th ? M.INST_TH.map((t, i) => [t, M.hu(this.st.seed + 9494, w.day, i + R.id)]).sort((x, y) => x[1] - y[1]).map(x => x[0]) : [null];
          for (const th of ths) { const o = this.instMkDel(R, cat, th, u); if (o && this.instElig(o).length) { this.instPush(o, R.n + ' vuole delegarti la gestione ' + M.instCatTxt(o) + ' di un suo fondo (' + M.f.big(o.size) + ')'); done = true; break; } }
          if (done) break;
        }
      }
    }
    if (!full && !S.of.some(o => o.k === 'pl') && S.pl.length < this.instLim() && u(6) < .1 * f) {
      const L = w.iss.filter(R => (R.t === 'ban' || R.t === 'ass') && !busy.has(R.id)), F = a.funds.map(g => w.fundMap[g]).filter(x => x && !x.closed && x.kind === 'm' && !S.pl.some(p => p.g === x.gid));
      if (L.length && F.length) { const R = L[Math.floor(u(7) * L.length) % L.length], el = F.filter(x => !this.instPlatWhy(R.t, x).length); if (el.length) this.instOfferPl(R, el[Math.floor(u(8) * el.length) % el.length], u); }
    }
  };
  /* risposta del giocatore a una proposta: i = 0 accetta, 1 tratta (una volta), 2 rifiuta */
  GP.instAnswer = function (id, i) {
    const a = this.p.am, S = a && a.inst, o = S && S.of.find(x => x.id === id), w = this.w; if (!o) return { ok: false, msg: 'La proposta è scaduta' };
    const rm = () => { S.of = S.of.filter(x => x !== o); }, nm = o.rn.replace(/\.$/, '');
    if (i === 2) { rm(); return { ok: true, msg: 'Hai rifiutato la proposta di ' + nm + '.' }; }
    if (i === 1) {
      if (o.cn) return { ok: false, msg: 'Hai già provato a trattare: ora prendere o lasciare.' }; o.cn = 1; const x = M.hu(this.st.seed + 9292, w.day, o.id);
      if (x < .5) { if (o.k === 'pl') o.share = +Math.max(.15, o.share - .05).toFixed(2); else o.fee = +(o.fee * 1.12).toFixed(2); return { ok: true, msg: nm + ' accetta di migliorare le condizioni.' }; }
      if (x < .85) return { ok: true, msg: nm + ' conferma le condizioni così come sono.' }; rm(); return { ok: true, msg: nm + ' si irrigidisce e ritira la proposta.' };
    }
    if (S.ms.length + S.pl.length >= this.instLim() * 2) return { ok: false, msg: 'Non hai abbastanza struttura per seguire altri clienti: sali di livello.' };
    if (o.k === 'pl') {
      const f = w.fundMap[o.g]; if (!f || f.closed || !a.funds.includes(o.g)) { rm(); return { ok: false, msg: 'Il fondo non esiste più: la proposta decade.' }; }
      const why = this.instPlatWhy(o.rt, f); if (why.length) { rm(); return { ok: false, msg: 'Il fondo non rispetta più le regole della piattaforma (' + why[0] + '): la proposta decade.' }; }
      S.pl.push({ id: o.id, iss: o.iss, rn: o.rn, rt: o.rt, g: o.g, gn: o.gn, cat: o.cat, share: o.share, since: w.day, bad: 0, fl: 0, rc: 0 }); rm(); a.rep = Math.min(100, a.rep + 1);
      this.say('«' + o.gn + '» entra nella piattaforma di ' + o.rn, 'up'); return { ok: true, msg: 'Fondo inserito nella piattaforma di ' + nm + '.' };
    }
    const el = this.instElig(o); if (!el.length && o.custom) return { ok: false, msg: 'Non hai ancora un fondo che rispetti i vincoli: ' + this.instReqTxt(o) + '. Creane o adegua uno: la proposta resta aperta fino alla scadenza.' };
    if (!el.length) { rm(); return { ok: false, msg: 'Non hai più un fondo che rispetti i vincoli (' + (o.cat ? M.instCatTxt(o) : '') + '): la proposta decade.' }; }
    const f = el[0]; S.ms.push({ id: o.id, k: o.k, iss: o.iss, rg: o.rg, rn: o.rn, rt: o.rt, cat: o.cat, cls: o.cat, th: o.th, aum: 0, size: o.size, fee: o.fee, g: f.gid, gn: f.name, since: w.day, dd: w.day + 21, req: o.req, wl: o.wl, fn: o.fn, bad: 0, earn: 0 }); rm();
    this.say(o.rn + ': due diligence in corso sul fondo «' + f.name + '» (4 settimane)', 'mid');
    return { ok: true, msg: 'Accettato: ' + nm + ' farà una due diligence di 4 settimane su «' + f.name + '».' };
  };
  /* chiusura volontaria di un mandato/delega (k = 'm') o di una piattaforma (k = 'p') */
  GP.instEnd = function (k, id) {
    const S = this.p.am && this.p.am.inst; if (!S) return { ok: false, msg: 'Non trovato' };
    if (k === 'm') { const m = S.ms.find(x => x.id === id); if (!m) return { ok: false, msg: 'Non trovato' }; S.ms = S.ms.filter(x => x !== m); this.p.am.rep = Math.max(3, this.p.am.rep - 3); if (m.rg) this.amRivNews(m.rn + ': ' + this.p.am.name + ' rinuncia alla delega', 'mid'); this.say('Hai rinunciato al mandato di ' + m.rn, 'mid'); return { ok: true, msg: 'Mandato chiuso: la reputazione ne risente.' }; }
    const p = S.pl.find(x => x.id === id); if (!p) return { ok: false, msg: 'Non trovato' }; S.pl = S.pl.filter(x => x !== p); this.say('Hai ritirato «' + p.gn + '» dalla piattaforma di ' + p.rn, 'mid'); return { ok: true, msg: 'Fondo ritirato dalla piattaforma.' };
  };
  GP.instAum = function () { const S = this.p.am && this.p.am.inst; let s = 0; if (S) for (const m of S.ms) s += m.aum; return s; };
  const au0 = GP.amAum; GP.amAum = function () { return au0.call(this) + (this.w.ext >= 21 ? this.instAum() : 0); };
  const d0 = GP.amDay;
  GP.amDay = function () { d0.call(this); if (this.instOn() && this.p.am.inst) this.instDay(); };
  GP.instDay = function () {
    const a = this.p.am, w = this.w, S = a.inst; let rev = 0, cost = 0;
    for (const m of S.ms) {
      const f = w.fundMap[m.g]; if (!f || f.closed) { m.dead = 'fund'; continue; }
      if (m.dd) { if (w.day >= m.dd) this.instStart(m, f); continue; }
      m.aum *= 1 + w.TR[m.g]; if (m.rt === 'prev') m.aum *= 1 + .03 / 252; // le casse previdenziali versano contributi con regolarità
      if (m.wl) m.aum *= 1 + .06 / 252 * ((f.stars || 3) >= 4 ? 1 : (f.stars || 3) === 3 ? .6 : 0); // fondo con il marchio della banca: la rete lo distribuisce
      const fee = m.aum * m.fee / 100 / 252; rev += fee; cost += m.aum * .0008 / 252; m.earn += fee;
    }
    for (const p of S.pl) {
      const f = w.fundMap[p.g], d = a.fd[p.g]; if (!f || f.closed || !d) { p.dead = 1; continue; }
      const k = (f.stars || 3) >= 4 ? 1 : (f.stars || 3) === 3 ? .6 : 0, fl = d.aum * (p.rt === 'ban' ? .09 : .06) / 252 * k / (1 + d.aum / 1e9);
      d.aum += fl; d.flows += fl; p.fl += fl; const rc = d.aum * (f.ter || 0) / 100 / 252 * p.share; cost += rc; p.rc += rc;
    }
    a.cash += rev - cost; a.acc.rev += rev; a.acc.cost += cost;
    if (w.day % 63 === 0) this.instReview();
    if (S.ms.some(m => m.dead) || S.pl.some(p => p.dead)) {
      for (const m of S.ms) if (m.dead === 'fund') { this.say(m.rn + ' chiude il mandato: il fondo di riferimento non esiste più', 'dn'); if (m.rg) this.amRivNews(m.rn + ' ritira la delega ad ' + a.name, 'mid'); }
      for (const p of S.pl) if (p.dead) this.say(p.rn + ' toglie «' + p.gn + '» dalla piattaforma: il fondo non esiste più', 'mid');
      S.ms = S.ms.filter(m => !m.dead); S.pl = S.pl.filter(p => !p.dead);
    }
  };
  /* fine della due diligence: il cliente ricontrolla il fondo e la tua reputazione */
  GP.instStart = function (m, f) {
    const a = this.p.am, w = this.w, S = a.inst, why = []; if (m.req) { if (a.rep < m.req.rep) why.push('reputazione troppo bassa (' + Math.round(a.rep) + ' su ' + m.req.rep + ')'); why.push(...this.instCheck(f, m)); }
    if (why.length) { m.dead = 'dd'; this.say(m.rn + ' rinuncia dopo la due diligence: ' + why[0], 'dn'); return; }
    m.dd = 0; m.aum = m.size; m.since = w.day; this.say(m.rn + (m.rg ? ' ti delega ' : ' ti affida ') + M.f.big(m.size) + ' in gestione ' + M.instCatTxt(m) + ' (commissione ' + m.fee.toFixed(2).replace('.', ',') + '%)', 'up'); a.rep = Math.min(100, a.rep + 2);
    if (m.rg) this.amRivNews(m.rn + ' affida ' + M.f.big(m.size) + ' a ' + a.name + ': ' + M.instCatTxt(m), 'up');
  };
  /* revisione trimestrale */
  GP.instReview = function () {
    const a = this.p.am, w = this.w, S = a.inst;
    for (const m of S.ms) {
      if (m.dd) continue; const f = w.fundMap[m.g]; if (!f) continue; const n = Math.min(252, w.day - 1 - m.since); if (n < 60) continue;
      const cat = m.cat || m.cls, r = this.instRet(m.g, n), b = this.instBench(cat, n, m.th); if (r === null || b === null) continue; m.rel = r - b; m.n = n;
      const viol = m.req ? this.instCheck(f, Object.assign({ cat, th: m.th }, m), { skipAge: true }) : [];
      if (m.rel < -.03 || (f.stars || 3) <= 2 || viol.length) { m.bad++; m.why = viol.length ? viol[0] : m.rel < -.03 ? 'rendimento troppo lontano dal benchmark' : 'giudizio troppo basso'; } else if (m.rel >= -.01) { m.bad = Math.max(0, m.bad - 1); m.why = ''; }
      if (m.bad >= 2) { m.dead = 'perf'; S.lost++; a.rep = Math.max(3, a.rep - 4); this.say(m.rn + ' revoca il mandato: ' + m.why, 'dn'); if (m.rg) this.amRivNews(m.rn + ' ritira la delega ad ' + a.name + ': ' + m.why, 'mid'); }
      else if (m.bad === 1) this.say(m.rn + ' mette sotto osservazione il tuo mandato (' + m.why + '): al prossimo esame negativo lo revoca', 'mid');
      else if (m.rel > .02 && w.day - (m.upd || m.since) >= 252) { m.upd = w.day; m.aum *= 1.1; this.say(m.rn + ' aggiunge fondi al mandato: +10%', 'up'); }
    }
    S.ms = S.ms.filter(m => m.dead !== 'perf');
    for (const p of S.pl) {
      const f = w.fundMap[p.g]; if (!f) continue; const why = this.instPlatWhy(p.rt, f, { skipAge: true });
      if (why.length) { p.bad++; p.why = why[0]; } else { p.bad = Math.max(0, p.bad - 1); p.why = ''; }
      if (p.bad >= 2) { p.dead = 1; this.say(p.rn + ' toglie «' + p.gn + '» dalla piattaforma: ' + p.why, 'dn'); }
    }
    S.pl = S.pl.filter(p => !(p.dead && p.bad >= 2));
  };
})();

