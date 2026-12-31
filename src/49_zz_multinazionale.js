/* ============ Mercato Vivo — gruppo multinazionale (v3.41) ============
   Vale in tutte le partite: chi non apre niente all'estero e non fonda una sede centrale ha conti identici a prima. Il mondo di Borsa non cambia e
   non si usa mai il generatore casuale della partita: cicli ed eventi dei paesi vengono da funzioni del seme (M.hu / M.hn).
   1. Estero. Ogni società può entrare in altri paesi in tre modi (M.FMD):
      - esportazione / vendita a distanza: costa poco, prodotto fatto a casa (usa la capacità di casa), distributore, trasporti e dazi;
      - filiale: rete propria sul posto; per i beni il prodotto arriva ancora da casa, per i servizi il lavoro si fa sul posto;
      - stabilimento: solo per chi produce beni; produzione, stipendi e costi locali, niente dazi.
      Stato: c.fo = [{ ct, md, n, mt (avviamento 0-1), br (marchio locale), push (0-2), fxr (cambio di riferimento), d0, op (giorno di apertura), inv, bk, cum, h }], c.foh (copertura cambi).
      I conti dell'estero entrano in companyMetrics: ricavi, costi, imposte locali e quindi utile, cassa, valore, bilanci e indicatori.
   2. Eventi: dazi, guerre, pandemie, crisi del debito (dalle notizie del mondo) ed eventi propri di ogni paese.
   3. Sede centrale (p.hq): servizi comuni a pagamento, forniture interne, responsabili di famiglia o di area, più di 8 società.
   4. Conti del gruppo per paese e per settore (GP.grpGeo) e consigli (GP.foRank, GP.hqAdvice). */
(function () {
  const GP = M.Game.prototype, WM = M.World.prototype, clp = M.clamp, hu = M.hu, hn = M.hn, E0 = x => M.f.eur(Math.round(x));
  M.FMD = [['Esportazione', 'export', 1], ['Filiale', 'filiale', 3], ['Stabilimento', 'stabilimento', 8]];
  M.FAREA = ['', 'Europa', 'Nord America', 'Asia e Pacifico', 'Mercati emergenti'];
  /* sz grandezza (Italia = 1) · wg costo del lavoro · pd produttività · pl prezzi · tx imposta sugli utili · kp concorrenza · rk rischio paese all'anno · tar dazio sui beni europei · ds trasporto · a area · eu mercato unico */
  const T0 = { 1: [1.5, 1.35, 1.06, 1.06, .30, 1.12, .02, 0, .025, 1, 1], 2: [1.2, 1.2, 1.04, 1.05, .25, 1.1, .03, 0, .02, 1, 1], 3: [.8, .82, .95, .92, .25, 1.02, .03, 0, .03, 1, 1], 4: [4.2, 1.6, 1.12, 1.22, .26, 1.2, .02, .03, .07, 2, 0], 5: [1.3, 1.2, 1.03, 1.1, .25, 1.15, .03, .02, .035, 1, 0],
    6: [.25, .55, .8, .85, .22, .95, .06, 0, .035, 1, 1], 7: [.66, .35, .64, .55, .25, 1, .16, .02, .045, 4, 0], 8: [1.45, 1, 1, .95, .31, 1.25, .02, .02, .09, 3, 0], 9: [.95, 1.25, 1.03, 1.08, .265, 1.08, .02, .02, .075, 2, 0], 10: [.58, 2, 1.12, 1.5, .15, 1.04, .01, .01, .02, 1, 0],
    11: [.85, 1.4, 1.04, 1.2, .3, 1.08, .02, .05, .1, 3, 0], 12: [.95, .34, .56, .58, .34, 1.05, .12, .18, .085, 4, 0], 13: [1.3, .2, .45, .42, .25, 1.12, .09, .2, .08, 4, 0], 14: [.27, .6, .82, .85, .21, .96, .03, 0, .035, 1, 1], 15: [.42, 1.35, 1.08, 1.15, .125, 1.03, .02, 0, .04, 1, 1],
    16: [.65, 1.38, 1.06, 1.08, .258, 1.07, .02, 0, .025, 1, 1], 17: [.41, 1.3, 1.05, 1.06, .23, 1.02, .015, 0, .02, 1, 1], 18: [.46, 1.35, 1.05, 1.06, .25, 1.05, .02, 0, .025, 1, 1], 19: [.29, 1.25, 1.03, 1.1, .2, 1.02, .02, 0, .045, 1, 1], 20: [.44, 1.25, 1.05, 1.1, .206, 1.04, .015, 0, .04, 1, 1],
    21: [.4, 1.55, 1.08, 1.3, .22, 1.02, .015, .01, .045, 1, 0], 22: [.35, 1.5, 1.06, 1.25, .22, 1.04, .015, 0, .035, 1, 1], 23: [.54, .5, .78, .68, .19, 1, .05, 0, .035, 1, 1], 24: [3.2, .42, .68, .65, .25, 1.3, .1, .12, .085, 3, 0], 25: [.86, .95, 1, .88, .24, 1.18, .03, .02, .085, 3, 0],
    26: [.85, .3, .56, .62, .3, 1, .11, .06, .08, 4, 0], 27: [.34, .36, .54, .5, .27, .96, .13, .05, .09, 4, 0], 0: [1, 1, 1, 1, .24, 1, .04, 0, .02, 1, 1] };
  const KY = ['sz', 'wg', 'pd', 'pl', 'tx', 'kp', 'rk', 'tar', 'ds', 'a', 'eu']; M.FCT = {}; for (const i in T0) { const o = { ct: +i }; KY.forEach((k, j) => { o[k] = T0[i][j]; }); M.FCT[i] = o; }
  /* natura dell'attività: b beni · d servizi a distanza · l attività locale · r attività con licenza. xp quanto si vende da lontano · fit quanto l'offerta funziona fuori casa */
  M.FOT = {}; const B = (i, xp, fit) => { M.FOT[i] = { g: 'b', xp, fit, pe: .4 }; }, D = (i, xp, fit) => { M.FOT[i] = { g: 'd', xp, fit, pe: .55 }; }, L = (i, xp, fit) => { M.FOT[i] = { g: 'l', xp, fit, pe: 1 }; }, R = (i, xp, fit) => { M.FOT[i] = { g: 'r', xp, fit, pe: 1 }; };
  B(2, .8, .9); B(4, .9, .95); B(10, .8, .9); B(12, 1, .95); B(17, .7, .85); B(19, .8, .9); B(26, 1, 1.05); B(28, .75, 1); B(29, .7, .9); B(30, .7, .9); B(32, .9, .9); B(34, .5, .85); B(35, .6, .85); B(36, .12, .8); B(37, .35, .85);
  D(1, 1, .95); D(3, .6, .85); D(9, .3, .8); D(11, .45, .85); D(16, .25, .8); D(22, .5, .9); D(44, .25, .8); D(45, .2, .7);
  L(0, 0, .85); L(6, 0, .8); L(7, 0, .85); L(8, 0, .8); L(18, 0, .75); L(20, 0, .75); L(21, 0, .8); L(23, 0, .85); L(24, 0, .85); L(25, 0, .75); L(27, 0, .95); L(31, 0, .7); L(33, 0, .75); L(41, 0, .8); L(42, 0, .75); L(43, 0, .8);
  R(5, 0, .9); R(13, 0, .75); R(14, .35, .8); R(15, 0, .75); R(38, 0, .7); R(39, 0, .7); R(40, 0, .7); R(46, 0, .8); R(47, 0, .8);
  const fot = t => M.FOT[t] || (M.FOT[t] = { g: 'l', xp: 0, fit: .75, pe: 1 });
  GP.foModes = function (c) { const K = fot(c.type), A = []; if (K.xp > 0) A.push(0); A.push(1); if (K.g === 'b') A.push(2); return A; };
  GP.foMdName = function (c, md) { const g = fot(c.type).g; return md === 0 ? (g === 'b' ? 'Esportazione' : 'Vendita a distanza') : md === 1 ? 'Filiale' : 'Stabilimento'; };
  /* scheda del Paese di residenza: per i Paesi senza una scheda estera basta sapere se sono nell'Unione europea */
  const EUX = new Set(['Repubblica Ceca', 'Ungheria', 'Romania', 'Croazia', 'Slovenia', 'Bulgaria', 'Estonia', 'Lettonia', 'Lituania', 'Lussemburgo']);
  GP.foHm = function () { return M.FCT[this.foHome()] || { eu: EUX.has(this.st.res) ? 1 : 0 }; };
  GP.foHome = function () { const r = this.st.res; if (this._foH && this._foH.r === r) return this._foH.i; let i = M.CT.findIndex(x => x.n === r); if (i < 0) i = 0; this._foH = { r, i }; return i; };
  GP.foCts = function () { const h = this.foHome(), A = []; for (let i = 0; i < M.CT.length; i++) if (i !== h && M.FCT[i]) A.push(i); return A; };

  /* ---------- eventi: dazi dalle notizie ---------- */
  const an = WM.addNews;
  WM.addNews = function (t) {
    if (typeof t === 'string' && (t.indexOf('dazi') >= 0 || t.indexOf('ommercial') >= 0)) {
      const K = this.trk || (this.trk = []), d = this.day, ad = (who, v, n) => K.push({ d, who, v, to: d + n }), cut = (who, k) => { for (const x of K) if (x.who === who && x.to > d) x.v *= k; };
      if (/nuovi dazi sull'Unione Europea/.test(t)) ad(4, .08, 504); else if (/accordo commerciale con l'Unione Europea/.test(t)) cut(4, 0); else if (/^Escalation commerciale/.test(t)) { ad(24, .1, 260); ad(4, .04, 260); } else if (/^Tregua commerciale/.test(t)) { cut(24, .4); cut(4, .4); }
      else if (/Liberation Day/.test(t)) { ad(4, .12, 504); ad(24, .06, 504); } else if (/Pausa di 90 giorni sui dazi/.test(t)) cut(4, .5); else if (/Trump annuncia dazi/.test(t)) { ad(4, .05, 400); ad(24, .06, 400); }
      if (K.length > 40) K.splice(0, K.length - 40);
    }
    return an.apply(this, arguments);
  };
  /* eventi propri di un paese: stessi per tutti, funzione del seme e del mese */
  const CE = [['pol', 9, r => r, 'crisi politica', 'dn'], ['tas', 24, () => .035, 'stretta fiscale sulle imprese', 'dn'], ['sci', 2, () => .05, 'scioperi e blocchi', 'dn'], ['inc', 6, () => .1, 'incentivi per chi investe', 'up'], ['cre', 9, () => .09, 'boom dei consumi', 'up']];
  M.FCE = {}; for (const x of CE) M.FCE[x[0]] = x;
  GP.foCE = function (ct, mo) { // eventi attivi nel paese ct nel mese mo: [{k, left, start}]
    const C = M.FCT[ct], out = []; CE.forEach((x, j) => { for (let b = 0; b < x[1]; b++) { if (mo - b < 1) break; if (hu(this.st.seed ^ 0x3C0DE, ct * 101 + j, mo - b) < x[2](C.rk) / 12) { out.push({ k: x[0], n: x[3], tone: x[4], left: x[1] - b, start: b === 0 }); break; } } }); return out;
  };
  GP.foMo = function () { return Math.floor(this.w.day / 21); };
  const CYC = 126;
  /* congiuntura del paese (pura): dm domanda · tar dazio aggiunto · tx imposte aggiunte · cost costi · tr trasporti · L elenco leggibile */
  GP.foEv = function (ct, g) {
    const w = this.w, Q = this._foE && this._foE.d === w.day && this._foE.s === this.st.seed ? this._foE : (this._foE = { d: w.day, s: this.st.seed, c: {} }), key = ct + g; if (Q.c[key]) return Q.c[key];
    const C = M.FCT[ct], day = w.day, L = [], add = (n, tone) => L.push({ n, tone }); let dm = 1, tar = 0, tx = 0, cost = 1, tr = 1, inc = 0;
    const k = Math.floor(day / CYC), f = (day % CYC) / CYC, s = f * f * (3 - 2 * f), a = hn(this.st.seed ^ 0x5F0E1, ct, k), b = hn(this.st.seed ^ 0x5F0E1, ct, k + 1), cy = clp((a + (b - a) * s) * .055 * (C.a === 4 ? 1.7 : 1), -.17, .17); dm *= (1 + cy) * (.45 + .55 * w.demand);
    const H = (w.macro && w.macro.hist) || [];
    for (const h of H) {
      const t = day - h.d; if (t < 0 || t > 300) continue;
      if (h.k === 'pand' && t >= 14 && t < 220) { const z = (g === 'd' ? .04 : g === 'b' ? -.12 : -.28) * (t < 120 ? 1 : .5); dm *= 1 + z; tr *= 1.5; add('pandemia', z < 0 ? 'dn' : 'up'); }
      else if (h.k === 'war' && t < 270) { const z = { 23: -.14, 19: -.08, 7: -.07, 1: -.06, 17: -.05 }[ct] || (C.a === 1 ? -.03 : 0); if (z) { dm *= 1 + z; cost *= 1.03; tr *= 1.25; add('guerra in Europa', 'dn'); } }
      else if (h.k === 'sov' && t < 150 && [3, 6, 14].includes(ct)) { dm *= .88; add('crisi del debito', 'dn'); }
      else if (h.k === 'opec' && t < 60) tr *= 1.4;
      else if (h.k === 'cat' && t < 50) { const z = /America/.test(h.head) ? 2 : /Asia/.test(h.head) ? 3 : /Europa/.test(h.head) ? 1 : 0; if (z === C.a) { dm *= .95; cost *= 1.02; add('catastrofe naturale', 'dn'); } }
      else if (h.k === 'cyber' && t < 21 && g === 'd') { dm *= .93; add('attacco informatico', 'dn'); }
    }
    for (const x of (w.trk || [])) if (x.who === ct && x.to > day && x.v > .004) tar += x.v; if (tar > .004) add('dazi più alti: +' + Math.round(tar * 100) + ' punti', 'dn');
    if (ct === 4) tar += .07 * ((w.gov && w.gov.pres && w.gov.pres.prot) || 0);
    for (const x of this.foCE(ct, this.foMo())) { if (x.k === 'pol') { dm *= .84; cost *= 1.02; } else if (x.k === 'tas') tx += .05; else if (x.k === 'sci') { cost *= 1.08; dm *= .97; } else if (x.k === 'inc') inc = 1; else if (x.k === 'cre') dm *= 1.09; add(x.n, x.tone); }
    return Q.c[key] = { dm, tar: Math.min(.4, tar), tx, cost, tr, inc, cy, L };
  };
  GP.foTar = function (ct) { const h = this.foHm(), C = M.FCT[ct]; return h.eu && C.eu ? 0 : h.eu ? C.tar : C.eu ? .05 : Math.max(C.tar, .03); };
  /* rischio 1-5 */
  GP.foRisk = function (ct) { const C = M.FCT[ct]; return clp(1 + Math.round(C.rk * 26), 1, 5); };

  /* ---------- conti di una presenza all'estero (puri) ---------- */
  const REACH = [.26, .6, 1], siteF = n => 1 + .65 * (Math.pow(n, .9) - 1), BRT = [10, 24, 42], PSH = [.02, .05, .09];
  GP.foFx = function (ct) { const cu = M.CT[ct].cu; return cu === M.EURI || cu === undefined || !M.CUR[cu] ? 1 : this.w.fxL[cu]; };
  /* gusti e abitudini: quanto l'offerta di questa attività piace in quel paese. Il valore vero si scopre con uno studio di mercato o entrando; prima si ha solo una stima */
  GP.foAff = function (t, ct) { const K = fot(t); return clp(.74 * Math.exp(.21 * hn(this.st.seed ^ 0x0AFF, t * 40 + ct, K.g.charCodeAt(0))), .5, 1.4); };
  GP.foKnow = function (c, ct) { return !!((c.fok && c.fok[ct]) || (this.foFind(c, ct) && this.foFind(c, ct).mt > .3)); };
  GP.foAffE = function (c, ct) { const v = this.foAff(c.type, ct); return this.foKnow(c, ct) ? v : clp(Math.pow(v / .74, .35) * .74 * Math.exp(.1 * hn(this.st.seed ^ 0x0AFE, c.type * 40 + ct, 5)), .5, 1.4); };
  GP.foStudyCost = function (c) { return Math.round((3500 + .006 * M.CTYPES[c.type].start) * this.w.cpi / 500) * 500; };
  GP.foStudy = function (c, ct) { ct = +ct; if (own(c)) return { ok: false, msg: own(c) }; if (!M.FCT[ct] || ct === this.foHome()) return { ok: false, msg: 'Paese non valido' }; if (this.foKnow(c, ct)) return { ok: false, msg: 'Conosci già questo mercato' }; const k = this.foStudyCost(c); if (c.cash < k) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + E0(k) }; const e = this.foAffE(c, ct); c.cash -= k; (c.fok = c.fok || {})[ct] = 1; this.refreshCompany(c); this.dirty = true; return { ok: true, cost: k, aff: this.foAff(c.type, ct), est: e }; };
  GP.foScale = function (T) { return .5 * T.mkt * T.refP * this.w.cpi; }; /* ricavi di riferimento di una sede */
  GP.foOp = function (c, o, b, nct, ratio) { // ratio: quota di domanda che la capacità di casa riesce a servire
    const T = M.CTYPES[c.type], K = fot(c.type), C = M.FCT[o.ct], ev = this.foEv(o.ct, K.g), w = this.w, cpi = w.cpi, PO = this.coPos(c), GX = c.gfx, made = K.g === 'b' ? o.md === 2 : o.md >= 1; // made: lavoro svolto sul posto
    const open = w.day >= (o.op || 0), r0 = this.foScale(T), hdg = c.foh ? .2 : 1, fx = 1 + (this.foFx(o.ct) / (o.fxr || this.foFx(o.ct)) - 1) * hdg, pl = Math.pow(C.pl, K.pe), n = Math.max(1, o.n || 1), push = o.push === undefined ? 1 : o.push;
    const S = o.md === 0 ? Math.pow(C.sz, .6) * K.xp * (1 + .35 * (siteF(Math.min(c.sites, 12)) - 1)) : siteF(n) / (1 + (n - 1) / (16 * C.sz)) * Math.pow(C.sz, .12), tar = this.foTar(o.ct) + ev.tar, tg = K.g === 'b' && !made ? tar : 0;
    const at = Math.min(4, b.attract * (1 + o.br / 100 * .9) / (1 + c.brand / 100 * .9)) * (c.rv ? this.rvSat(c.quality, o.br) : 1) * Math.pow(1 + .5 * tg, -T.e) / C.kp;
    const SX = this.strFx ? this.strFx(c) : null, D = open ? T.mkt * K.fit * REACH[K.g === 'b' ? o.md : o.md ? 2 : 0] * S * PO.sz * (SX ? SX.ms * SX.lc : 1) * at * b.posF * ev.dm * (o.af || this.foAff(c.type, o.ct)) * (.15 + .85 * o.mt) : 0;
    const units = made ? D : D * (ratio === undefined ? 1 : ratio), P = c.price * pl * fx, rev = units * P, vcu = b.units > 1e-9 ? b.varc / b.units : T.vc * cpi * PO.vc;
    let varc, sal = 0, rent = 0, staff = 0, adm = 0;
    const pot = Math.max(rev, .35 * r0 * REACH[K.g === 'b' ? o.md : 2] * K.fit), wg = C.wg * fx;
    if (made) {
      const per = T.prod * PO.pr * C.pd * (1 + .16 * c.auto) * .92; staff = Math.max(1, Math.ceil(D / per)); varc = units * vcu * (K.g === 'b' ? .5 + .5 * (.35 + .65 * Math.pow(C.pl, .7)) * fx : K.g === 'd' ? .4 + .6 * Math.pow(C.pl, .7) * fx : Math.pow(C.pl, .92) * fx) * ev.cost;
      sal = staff * T.sal * cpi * PO.sal * wg * ev.cost; rent = n * T.rent * cpi * PO.rent * (.3 + .7 * C.pl) * fx;
    } else {
      varc = units * vcu + rev * (K.g === 'b' ? C.ds * ev.tr : .02) + rev * .65 * tg * .5; /* metà del dazio la paga il cliente (minore domanda), metà l'azienda */
      if (o.md === 0) adm += rev * (K.g === 'b' ? .15 : .1); /* distributore o piattaforme */
      else { staff = n * 2 + Math.round(rev * .055 / Math.max(500, T.sal * cpi * C.wg)); sal = staff * T.sal * cpi * wg; rent = n * T.rent * cpi * .3 * (.3 + .7 * C.pl) * fx; }
    }
    const co = (GX ? GX.co : 1) * (1 + .05 * Math.max(0, (nct || 1) - 1)); adm += (cpi * [500, 1300, 1500][o.md] + r0 * (made && K.g !== 'b' ? .04 : [.008, .02, .03][o.md]) + rev * [.012, .025, .025][o.md]) * co;
    const mk = open || w.day >= (o.op || 0) - 21 ? pot * PSH[push] : 0, hc = c.foh && fx !== undefined ? .0012 * rev * (GX ? GX.hg : 1) : 0; adm += mk + hc + (K.g === 'r' ? r0 * .008 : 0);
    const eb = rev - varc - sal - rent - adm, dep = (o.bk || 0) / 60, txr = Math.min(.5, C.tx + ev.tx), tax = o.md >= 1 ? Math.max(0, eb - dep) * txr + Math.max(0, eb - dep) * (1 - txr) * .012 : 0;
    return { o, ct: o.ct, md: o.md, open, D, units, made, rev, varc, sal, rent, adm, staff, eb, dep, tax, txr, net: eb - dep - tax, fx, tar: tg, ev, lost: made ? 0 : Math.max(0, D - units) };
  };
  GP.foMix = function (c, b) {
    const F = c.fo.slice().sort((x, y) => y.md - x.md || x.ct - y.ct), nct = this.foNct(), R = []; let dem = b.demand; const R1 = F.map(o => this.foOp(c, o, b, nct, 1)); for (const r of R1) if (!r.made) dem += r.D;
    /* la capacità di casa serve casa ed estero in proporzione alla domanda */
    const ratio = dem > b.cap ? b.cap / dem : 1, uh = b.demand * ratio, h0 = b.units > 0 ? uh / b.units : 0, rh = uh * c.price * (1 + (dem > b.cap * 1.02 ? b.pxs : 0)); let units = uh, rev = rh + b.roy, varc = b.varc * h0, sal = b.sal, rent = b.rent, admin = b.admin + b.avr * (rh - (b.rev - b.roy)), dl = 0, tl = 0, el = 0, staff = 0; const hr = rev, he = rev - varc - sal - rent - admin - c.mkt - c.rnd;
    for (let i = 0; i < F.length; i++) {
      const r = ratio < 1 && !R1[i].made ? this.foOp(c, F[i], b, nct, ratio) : R1[i]; R.push(r); rev += r.rev; varc += r.varc; sal += r.sal; rent += r.rent; admin += r.adm; staff += r.staff; if (!r.made) units += r.units; if (r.md >= 1) { dl += r.dep; tl += r.tax; el += r.eb; }
    }
    const ebitda = rev - varc - sal - rent - admin - c.mkt - c.rnd, ebt = ebitda - b.dep - b.interest, ebtH = ebt - (el - dl), tax = Math.max(0, ebtH) * TAXCO + tl;
    return Object.assign({}, b, { rev, varc, sal, rent, admin, demand: dem, units, util: b.cap > 0 ? units / b.cap : 0, ebitda, ebt, tax, net: ebt - tax, cf: ebitda - b.interest - tax, margin: rev > 0 ? ebitda / rev : 0, fo: R, home: { rev: hr, eb: he, units: uh, demand: b.demand }, femp: staff });
  };
  const cm0 = GP.companyMetrics; GP.companyMetrics = function (c) { const b = cm0.call(this, c); return c.fo && c.fo.length ? this.foMix(c, b) : b; };
  GP.foNct = function () { const d = this.w.day, q = this._foN; if (q && q.d === d && q.v === (this._foV || 0)) return q.n; const S = new Set(); for (const c of this.p.companies) for (const o of (c.fo || [])) S.add(o.ct); this._foN = { d, v: this._foV || 0, n: S.size }; return S.size; };
  const touch = g => { g._foV = (g._foV || 0) + 1; g.dirty = true; };
  /* il valore di chi guadagna in paesi rischiosi è più basso; molti paesi tranquilli lo rendono un po' più solido */
  const mu = GP.companyMult; GP.companyMult = function (c) {
    const k = mu.call(this, c); if (!c.fo || !c.fo.length || !c.m || !c.m.fo) return k; const t = c.m.rev; if (!(t > 0)) return k; let rk = 0, s = 0, n = 0; for (const r of c.m.fo) { const q = r.rev / t; if (q <= 0) continue; rk += q * M.FCT[r.ct].rk; s += q; if (q > .04) n++; }
    return k * clp(1 - 1.7 * Math.max(0, rk - .02) + Math.min(.05, .012 * n) * Math.min(1, s / .3), .75, 1.05);
  };

  /* ---------- entrare, crescere, cambiare modo, uscire ---------- */
  GP.foFind = function (c, ct) { return (c.fo || []).find(o => o.ct === ct); };
  GP.foCost = function (c, ct, md) { // costo d'ingresso
    const T = M.CTYPES[c.type], K = fot(c.type), C = M.FCT[ct], ev = this.foEv(ct, K.g), nr = K.g === 'r' ? (C.eu && this.foHm().eu ? 1.1 : 1.4) : 1, base = md === 0 ? 8000 + .1 * T.start : K.g === 'b' && md === 1 ? 9000 + .22 * T.start * (.5 + .5 * C.pl) : 15000 + 1.02 * T.start * (.45 + .55 * C.pl);
    return Math.round(base * this.w.cpi * nr * (md >= 1 && ev.inc ? .85 : 1) / 1000) * 1000;
  };
  GP.foSiteCost = function (c, o) { const T = M.CTYPES[c.type], K = fot(c.type), C = M.FCT[o.ct], nn = o.n; return Math.round((K.g === 'b' && o.md === 1 ? .16 : .9) * T.start * (.45 + .55 * C.pl) * (1 + .1 * (nn - 1)) * this.w.cpi * (this.foEv(o.ct, K.g).inc ? .85 : 1) / 1000) * 1000; };
  GP.foTime = function (c, ct, md) { return M.FMD[md][2] + (fot(c.type).g === 'r' ? (M.FCT[ct].eu && this.foHm().eu ? 2 : 6) : 0); };
  GP.foMaxN = function (ct) { return Math.max(4, Math.round(14 * M.FCT[ct].sz)); };
  function own(c) { return own1(c); } const own1 = c => c.hired ? 'La società non è tua: le scelte sull\'estero spettano al consiglio' : '';
  GP.foCan = function (c, ct, md) {
    if (own(c)) return own(c); if (!M.FCT[ct] || ct === this.foHome()) return 'Paese non valido'; if (!this.foModes(c).includes(md)) return 'Questa attività non può entrare così in un altro paese'; const o = this.foFind(c, ct); if (o && o.md === md) return 'Sei già presente in questo modo';
    if (this.w.day - c.born < 126 && !c.exs && c.hist.length < 6) return 'Servono almeno 6 mesi di attività a casa prima di andare all\'estero'; return '';
  };
  GP.foEnter = function (c, ct, md) {
    ct = +ct; md = +md; const why = this.foCan(c, ct, md); if (why) return { ok: false, msg: why }; const o = this.foFind(c, ct), full = this.foCost(c, ct, md), cost = Math.round(full * (o ? .8 : 1) / 1000) * 1000; if (c.cash < cost) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + E0(cost) + ' e ne ha ' + E0(c.cash) };
    c.cash -= cost; const cap = md === 0 ? 0 : Math.round(cost * (md === 2 || fot(c.type).g !== 'b' ? .9 : .6)); c.book += cap; c.book0 += cap; const nm = M.CT[ct].n, op = this.w.day + this.foTime(c, ct, md) * 21;
    if (o) { o.md0 = o.md; if (md > o.md) o.n = 1; else o.n = Math.min(o.n, 3); o.md = md; o.op = Math.max(this.w.day, md > o.md0 ? op : this.w.day + 21); o.mt *= .8; o.inv += cost; o.bk = (o.bk || 0) + cap; }
    else (c.fo = c.fo || []).push({ ct, md, n: 1, mt: 0, br: Math.round(c.brand * .12), push: 1, fxr: this.foFx(ct), d0: this.w.day, op, inv: cost, bk: cap, cum: 0, h: [] });
    touch(this); this.foLog(c, (o ? 'Passa a ' + this.foMdName(c, md).toLowerCase() + ' in ' : this.foMdName(c, md) + ' in ') + nm + ' (' + E0(cost) + ')'); this.refreshCompany(c); this.hqCalc(); return { ok: true, cost, op };
  };
  GP.foLog = function (c, t) { (c.log = c.log || []).push({ d: this.w.day, t }); if (c.log.length > 15) c.log.shift(); c.lastEv = t; };
  GP.foSite = function (c, ct, dn) {
    const o = this.foFind(c, +ct); if (!o) return { ok: false, msg: 'Non sei in questo paese' }; if (own(c)) return { ok: false, msg: own(c) }; if (o.md === 0) return { ok: false, msg: 'Con la vendita da lontano non ci sono sedi' };
    if (dn > 0) { if (o.n >= this.foMaxN(o.ct)) return { ok: false, msg: 'In ' + M.CT[o.ct].n + ' il mercato non regge più di ' + this.foMaxN(o.ct) + ' sedi' }; const cost = this.foSiteCost(c, o); if (c.cash < cost) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + E0(cost) }; const cap = Math.round(cost * .85); c.cash -= cost; c.book += cap; c.book0 += cap; o.bk += cap; o.inv += cost; o.mt = (o.mt * o.n + .35) / (o.n + 1); o.n++; touch(this); this.refreshCompany(c); return { ok: true, cost }; }
    if (o.n <= 1) return { ok: false, msg: 'È l\'ultima sede: per andartene chiudi la presenza' }; o.n--; touch(this); this.refreshCompany(c); return { ok: true, cost: 0 };
  };
  GP.foPush = function (c, ct, v) { const o = this.foFind(c, +ct); v = +v; if (!o || own(c)) return { ok: false, msg: own(c) || 'Non sei in questo paese' }; if (!(v >= 0 && v <= 2)) return { ok: false, msg: 'Scelta non valida' }; o.push = v; this.refreshCompany(c); touch(this); return { ok: true }; };
  GP.foHedge = function (c, on) { if (own(c)) return { ok: false, msg: own(c) }; if (on) c.foh = 1; else delete c.foh; this.refreshCompany(c); touch(this); return { ok: true }; };
  GP.foExit = function (c, ct) { // cosa resta chiudendo
    const o = this.foFind(c, +ct); if (!o) return null; const r = c.m && c.m.fo ? c.m.fo.find(x => x.ct === o.ct) : null, age = (this.w.day - o.d0) / 21, left = Math.max(0, (o.bk || 0) * (1 - age / 60)), rec = Math.round(left * .3), sev = Math.round((r ? r.sal : 0) * 3); return { rec, sev, net: rec - sev };
  };
  GP.foClose = function (c, ct) {
    const o = this.foFind(c, +ct); if (!o) return { ok: false, msg: 'Non sei in questo paese' }; if (own(c)) return { ok: false, msg: own(c) }; const x = this.foExit(c, ct); c.cash += x.net; const age = (this.w.day - o.d0) / 21, left = Math.max(0, (o.bk || 0) * (1 - age / 60)); c.book = Math.max(0, c.book - left); c.book0 = Math.max(0, c.book0 - (age < 60 ? o.bk || 0 : 0));
    c.fo = c.fo.filter(z => z !== o); if (!c.fo.length) delete c.fo; touch(this); this.foLog(c, 'Lascia ' + M.CT[o.ct].n + (x.net ? ': ' + (x.net >= 0 ? 'recuperati ' : 'costi di uscita ') + E0(Math.abs(x.net)) : '')); this.refreshCompany(c); this.hqCalc(); return { ok: true, net: x.net };
  };

  /* ---------- previsione prima di decidere (pura) ---------- */
  GP.foQuote = function (c, ct, md, o) {
    o = o || {}; const T = M.CTYPES[c.type], K = fot(c.type), cur = this.foFind(c, ct), n = cur && cur.md === md ? cur.n : 1, push = o.push === undefined ? (cur ? cur.push : 1) : o.push, cost = this.foCost(c, ct, md) * (cur ? .8 : 1), rest = (c.fo || []).filter(x => x.ct !== ct), w = this.w;
    const brT = this.foBrT(c, ct, push), mk = (mt, br) => Object.assign({}, c, { fo: rest.concat([{ ct, md, n, mt, br, push, fxr: this.foFx(ct), d0: w.day, op: 0, af: this.foAffE(c, ct), inv: 0, bk: cur && cur.md === md ? cur.bk : cost * (md ? .8 : 0), cum: 0 }]) }), base = Object.assign({}, c, { fo: rest });
    if (!rest.length) delete base.fo; /* confronto con il personale di casa adeguato in entrambi i casi */
    const A = this.strBest(base), z = mk(1, brT), Bx = this.strBest(z), z2 = mk(.35, brT * .5), B2 = this.strBest(z2), r = Bx.m.fo.find(x => x.ct === ct), hire = Math.max(0, Bx.emp - Math.max(A.emp, c.emp)), hc = hire * T.sal * w.cpi, cf = m => m.cf, gain = cf(Bx.m) - cf(A.m), g0 = cf(B2.m) - cf(A.m), early = Math.min(0, g0) * 10, tot = cost + hc - early, t = this.foTime(c, ct, md);
    const slow = 9 + t, pb = gain > 0 ? tot / gain + slow : null, D = r.D, ev = r.ev, rk = this.foRisk(ct), irr = gain * 12 / Math.max(1, tot), need = pb === null ? 0 : pb <= 38 - 2 * Math.max(0, rk - 2) ? 2 : pb <= 58 ? 1 : 0;
    return { ct, md, cost, gain, g0, hire, hc, tot, pb, t, rev: r.rev, D, r, ev, rk, roi: irr, v: need, tar: r.tar, loss: early, aff: this.foAffE(c, ct), known: this.foKnow(c, ct) };
  };
  GP.foBrT = function (c, ct, push) { return clp(BRT[push] + .45 * c.brand + (c.gfx ? c.gfx.fb : 0), 0, 95); };
  GP.foRank = function (c) { // il modo migliore per ogni paese, dal più promettente
    if (c.hired) return []; const A = []; for (const ct of this.foCts()) { if (this.foFind(c, ct)) continue; let b = null; for (const md of this.foModes(c)) { const q = this.foQuote(c, ct, md), s = q.gain * 54 * (1 - .07 * (q.rk - 1)) - q.tot; q.s = s; if (!b || s > b.s) b = q; } A.push(b); } return A.sort((x, y) => y.s - x.s);
  };

  /* ---------- mese per mese ---------- */
  const mo0 = GP.companyMonth;
  GP.companyMonth = function (c) {
    const M0 = c.m && c.m.fo ? c.m : c.fo && c.fo.length ? this.companyMetrics(c) : null; mo0.apply(this, arguments);
    if (c.gfx || c.gqx || c.gbx) { const g = c.gfx || { q: 0, b: 0 }; c.gqx = +((c.gqx || 0) + .08 * (g.q - (c.gqx || 0))).toFixed(5); c.gbx = +((c.gbx || 0) + .06 * (g.b - (c.gbx || 0))).toFixed(5); if (!c.gfx && c.gqx < .01 && c.gbx < .01) { delete c.gqx; delete c.gbx; } }
    if (!this.p.companies.includes(c)) return; const mo = this.foMo(), seed = this.st.seed;
    if (c.fo && c.fo.length && M0) for (const o of c.fo.slice()) {
      const r = M0.fo.find(x => x.ct === o.ct), C = M.FCT[o.ct], nm = M.CT[o.ct].n; if (r) { o.cum += r.net; o.h.push([Math.round(r.rev), Math.round(r.net)]); if (o.h.length > 24) o.h.shift(); }
      if (this.w.day >= o.op) { const v = [.1, .075, .055][o.md] * [.75, 1, 1.3][o.push]; o.mt += (1 - o.mt) * v; o.br += (this.foBrT(c, o.ct, o.push) - o.br) * .05; if (!o.said) { o.said = 1; this.say(c.name + ': ' + this.foMdName(c, o.md).toLowerCase() + ' in ' + nm + ' operativ' + (o.md === 2 ? 'o' : 'a'), 'up'); } }
      const f = this.foFx(o.ct); o.fxr += .05 * (f - o.fxr);
      for (const x of this.foCE(o.ct, mo)) if (x.start) { const key = x.k + mo; if (o.lev !== key) { o.lev = key; if (x.k !== 'inc' || o.md) this.foLog(c, nm + ': ' + x.n); if (this._foSaid !== o.ct + key) { this._foSaid = o.ct + key; this.say(nm + ': ' + x.n + (x.tone === 'dn' ? '. Le tue attività nel paese ne risentono' : '. Un\'occasione per chi c\'è già'), x.tone); } } }
      if (o.md >= 1 && C.rk >= .09 && hu(seed ^ 0x7A20, o.ct * 1000 + c.id, mo) < C.rk * .06 / 12 * (o.md === 2 ? 1.6 : 1)) { const age = (this.w.day - o.d0) / 21, v = Math.max(0, (o.bk || 0) * (1 - age / 60)), ind = Math.round(v * .45); c.cash += ind; c.book = Math.max(0, c.book - v); c.fo = c.fo.filter(z => z !== o); if (!c.fo.length) delete c.fo; touch(this); this.foLog(c, nm + ' nazionalizza le attività: indennizzo di ' + E0(ind)); this.say(c.name + ': ' + nm + ' nazionalizza le attività straniere, indennizzo di ' + E0(ind), 'dn'); }
    }
    if (M0) this.refreshCompany(c); if (c.ceo && c.ceo.aut && c.ceo.pw && c.ceo.pw.es) this.foAuto(c);
  };
  /* fusione: le presenze all'estero si uniscono */
  const mg0 = GP.merge; GP.merge = function (aId, bId) {
    const b = this.p.companies.find(x => x.id === bId), B1 = b && b.fo ? b.fo.slice() : null, r = mg0.apply(this, arguments); if (!r || !r.ok || !B1) return r; const a = r.c; a.fo = a.fo || [];
    for (const o of B1) { const x = a.fo.find(z => z.ct === o.ct); if (!x) a.fo.push(o); else { const k = o.md > x.md ? o : x; x.n = o.md === x.md ? Math.min(this.foMaxN(x.ct), x.n + o.n) : k.n; x.md = k.md; x.mt = Math.max(x.mt, o.mt); x.br = Math.max(x.br, o.br); x.inv += o.inv; x.bk += o.bk; x.cum += o.cum; } } touch(this); this.refreshCompany(a); return r;
  };

  /* ---------- AD: estero in autonomia (potere «es», spento finché non lo accendi) ---------- */
  if (!M.CEO_PW.some(x => x[0] === 'es')) M.CEO_PW.push(['es', 'Estero: entrare, crescere e uscire dai paesi', 0]);
  GP.foAuto = function (c) {
    const ce = c.ceo, P = M.CEOP[ce.p || 0], s = ce.q / 100, mo = this.foMo() + c.id, res = this.coReserve(c), acts = [], F = c.fo || [];
    for (const o of F.slice()) { // chiude chi perde da troppo tempo, cresce dove va bene
      const h = o.h.slice(-12), sum = h.reduce((a, x) => a + x[1], 0), age = (this.w.day - o.op) / 21; if (h.length >= 12 && age > 26 && sum < 0 && mo % 3 === 0) { const nm = M.CT[o.ct].n; if (this.foClose(c, o.ct).ok) acts.push('lascia ' + nm + ': un anno in perdita'); continue; }
      if (o.md >= 1 && age > 10 && o.mt > .7 && sum > 0 && mo % 4 === 1 && o.n < this.foMaxN(o.ct)) { const cost = this.foSiteCost(c, o), m0 = c.m, z = Object.assign({}, c, { fo: c.fo.map(x => x === o ? Object.assign({}, o, { n: o.n + 1 }) : x) }), g = this.companyMetrics(z).cf - m0.cf; if (g > 0 && cost / g < 40 && c.cash > cost + res * P.cashK * .6 && this.foSite(c, o.ct, 1).ok) acts.push('apre un\'altra sede in ' + M.CT[o.ct].n); }
    }
    if (mo % 6 === 2 && c.hist.length >= 6 && (c.m || this.companyMetrics(c)).net > 0 && F.filter(o => o.mt < .5).length < 1 + Math.round(P.g)) {
      const L = this.foRank(c).filter(q => q.pb !== null && q.pb < 40 + 14 * P.g && q.rk <= (P.g > .6 ? 4 : 3)), i = s > .75 || L.length < 2 ? 0 : Math.floor(hu(this.st.seed ^ 0xCE0, c.id, mo) * Math.min(3, L.length)), q = L[i];
      if (q && c.cash > q.tot + res * P.cashK * .7 && this.foEnter(c, q.ct, q.md).ok) acts.push('entra in ' + M.CT[q.ct].n + ' (' + this.foMdName(c, q.md).toLowerCase() + ', rientro stimato ' + Math.round(q.pb) + ' mesi)');
    }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };
  GP.foAutoOn = function (c, on) { const ce = c.ceo; if (!ce) return { ok: false, msg: 'Prima assumi un amministratore delegato (scheda Crescita)' }; this.ceoPw(ce).es = on ? 1 : 0; if (on && !ce.aut) { const r = this.ceoSet(c, 'aut', true); if (r && r.ok === false) return r; } this.dirty = true; return { ok: true }; };

  /* ================= SEDE CENTRALE ================= */
  M.HFAM = [['Industria e materiali', ['ind', 'mat', 'ene']], ['Consumi', ['dif', 'cic']], ['Tecnologia e media', ['tec', 'tel']], ['Servizi, finanza e immobili', ['fin', 'san', 'uti', 'imm']]];
  const famOf = t => { const k = M.SECT[M.CTYPES[t].sec].k; return Math.max(0, M.HFAM.findIndex(f => f[1].includes(k))); }; GP.hqFam = c => famOf(c.type);
  /* servizi: [chiave, nome, cosa fa, costo fisso al mese, quota dei ricavi] */
  M.HQS = [['aq', 'Acquisti comuni', 'compra per tutti: costi di produzione più bassi, soprattutto tra società della stessa famiglia', 5000, .0018], ['rd', 'Ricerca comune', 'qualità più alta per le famiglie con almeno due società', 8000, .004], ['mk', 'Marchio di gruppo', 'marca più forte a casa e all\'estero', 6000, .004],
    ['te', 'Tesoreria di gruppo', 'interessi e coperture dei cambi meno cari', 3000, .0004], ['am', 'Servizi condivisi', 'amministrazione, contratti e coordinamento dell\'estero in comune', 5000, .0022], ['fi', 'Forniture interne', 'le società si comprano e si vendono tra loro prodotti e servizi', 3000, .0008]];
  /* chi può rifornire chi: fornitore, cliente, quota dei costi del cliente */
  M.GSUP = [[28, 0, .3], [28, 31, .16], [28, 27, .12], [29, 0, .14], [29, 31, .1], [29, 27, .08], [30, 31, .06], [30, 27, .05], [7, 3, .22], [7, 24, .1], [7, 31, .08], [7, 28, .08], [8, 7, .3], [8, 36, .12], [20, 8, .35], [20, 7, .12], [21, 20, .5], [5, 34, .14], [5, 35, .12], [5, 38, .3], [5, 2, .05], [34, 2, .28], [34, 32, .16], [34, 33, .14], [36, 33, .2], [36, 42, .08], [33, 42, .4], [33, 6, .25], [33, 41, .25], [33, 27, .08], [37, 28, .12], [37, 30, .14], [37, 29, .12], [37, 3, .08], [35, 17, .2], [35, 30, .22], [35, 2, .06], [12, 10, .3], [12, 19, .1], [10, 11, .2], [11, 14, .16], [11, 1, .12], [11, 13, .08], [1, 11, .08], [1, 3, .05], [44, 24, .05], [44, 26, .07], [44, 27, .05], [44, 0, .04], [45, 44, .12], [17, 18, .2], [19, 18, .24], [4, 17, .16], [47, 46, .3], [46, 47, .04], [2, 32, .12], [2, 19, .08], [2, 5, .1], [23, 5, .2], [24, 9, .1], [26, 24, .12], [22, 21, .1], [40, 34, .08], [40, 38, .12]];
  GP.hqMembers = function () { return this.p.companies.filter(c => !c.hired); };
  GP.coMax = function () { const h = this.p.hq; return h ? Math.min(24, 12 + 3 * h.mg.filter(x => x.k === 's').length) : 8; };
  GP.coMaxMsg = function () { const n = this.coMax(); return this.p.hq ? (n < 24 ? 'La sede centrale segue al massimo ' + n + ' società: nomina un responsabile di famiglia per averne 3 in più' : 'Massimo 24 società') : 'Massimo 8 società: per averne di più serve una sede centrale (scheda del gruppo)'; };
  GP.hqCost = function () { let r = 0; for (const c of this.hqMembers()) r += (c.m || this.companyMetrics(c)).rev; return Math.round((120000 * this.w.cpi + .12 * r) / 1000) * 1000; };
  GP.hqCan = function () { if (this.p.hq) return 'La sede centrale c\'è già'; if (this.hqMembers().length < 3) return 'Servono almeno 3 società'; return ''; };
  GP.hqOpen = function (hid) {
    const why = this.hqCan(); if (why) return { ok: false, msg: why }; const cost = this.hqCost(), h = hid ? this.holdOf(+hid) : null; if (hid && !h) return { ok: false, msg: 'Holding non trovata' }; const src = h || this.p; if (src.cash < cost) return { ok: false, msg: (h ? 'La holding non ha' : 'Non hai') + ' abbastanza liquidità: servono ' + E0(cost) };
    src.cash -= cost; this.p.hq = { d0: this.w.day, hd: h ? h.id : 0, sv: {}, mg: [], cost, h: [] }; this.say('Nasce la sede centrale del gruppo: servizi comuni per ' + this.hqMembers().length + ' società', 'up'); touch(this); this.hqCalc(); return { ok: true, cost };
  };
  GP.hqClose = function () { if (!this.p.hq) return { ok: false, msg: 'Nessuna sede centrale' }; if (this.p.companies.length > 8) return { ok: false, msg: 'Con più di 8 società la sede centrale serve: prima vendi o unisci qualche società' }; delete this.p.hq; this.hqCalc(); touch(this); for (const c of this.p.companies) this.refreshCompany(c); return { ok: true }; };
  GP.hqSet = function (k, on) { const h = this.p.hq; if (!h || !M.HQS.some(x => x[0] === k)) return { ok: false, msg: 'Servizio non disponibile' }; if (on) h.sv[k] = 1; else delete h.sv[k]; this.hqCalc(); touch(this); for (const c of this.hqMembers()) this.refreshCompany(c); return { ok: true }; };
  /* responsabili: di famiglia (k 's', i 0-3) o di area estera (k 'a', i 1-4) */
  GP.hqMgSal = function (q) { return Math.round((4200 + 95 * (q - 40)) * this.w.cpi / 100) * 100; };
  GP.hqCands = function (k, i) { const mo = this.foMo(); return [0, 1, 2].map(j => { const s = this.st.seed ^ 0x4D47, a = (k === 's' ? 10 : 20) + i, q = Math.round(clp(45 + 17 * j + 9 * hn(s, a * 7 + j, Math.floor(mo / 3)), 35, 96)); return { j, k, i, q, n: M.hqName(s, a * 13 + j + Math.floor(mo / 3) * 97), sal: this.hqMgSal(q) }; }); };
  M.hqName = function (a, b) { const F = ['Alessia', 'Bruno', 'Carla', 'Dario', 'Elisa', 'Fabio', 'Greta', 'Hugo', 'Irene', 'Luca', 'Marta', 'Nadia', 'Omar', 'Paola', 'Renzo', 'Sara', 'Tiago', 'Ugo', 'Vera', 'Yuri'], S = ['Albini', 'Berti', 'Conti', 'Dossi', 'Ferri', 'Galli', 'Hofer', 'Iorio', 'Lodi', 'Marin', 'Neri', 'Orsi', 'Pace', 'Riva', 'Serra', 'Testa', 'Urso', 'Villa', 'Weber', 'Zorzi']; return F[Math.floor(hu(a, b, 1) * F.length)] + ' ' + S[Math.floor(hu(a, b, 2) * S.length)]; };
  GP.hqHire = function (k, i, j) { const h = this.p.hq; i = +i; if (!h) return { ok: false, msg: 'Prima apri la sede centrale' }; if (h.mg.some(x => x.k === k && x.i === i)) return { ok: false, msg: 'C\'è già un responsabile' }; const c = this.hqCands(k, i)[+j]; if (!c) return { ok: false, msg: 'Candidatura non valida' }; h.mg.push({ k, i, n: c.n, q: c.q, sal: c.sal, d0: this.w.day }); this.hqCalc(); touch(this); return { ok: true, c }; };
  GP.hqFire = function (k, i) { const h = this.p.hq; i = +i; if (!h) return { ok: false, msg: 'Nessuna sede centrale' }; if (k === 's' && this.p.companies.length > this.coMax() - 3) return { ok: false, msg: 'Senza questa persona la sede non può seguire tutte le tue società' }; h.mg = h.mg.filter(x => !(x.k === k && x.i === i)); this.hqCalc(); touch(this); return { ok: true }; };
  /* forniture interne: per ogni coppia presente nel gruppo, valore mensile scambiato (puro) */
  GP.hqLinks = function (L) {
    L = L || this.hqMembers(); const out = [], used = {}; for (const [s, k, q] of M.GSUP) for (const b of L) { if (b.type !== k) continue; const A = L.filter(a => a.type === s && a !== b); if (!A.length) continue; const mb = b.m || this.companyMetrics(b), nd = (mb.home ? mb.varc * (mb.home.units / Math.max(1e-9, mb.units)) : mb.varc) * q; for (const a of A) { const ma = a.m || this.companyMetrics(a), mx = Math.max(0, .3 * (ma.home ? ma.home.rev : ma.rev) - (used[a.id] || 0)), v = Math.min(nd / A.length, mx); if (v > 50) { used[a.id] = (used[a.id] || 0) + v; out.push({ a, b, v }); } } } return out;
  };
  /* effetti dei servizi per società (puro): { id: gfx } */
  GP.hqFx = function (sv, mg, o) {
    const L = this.hqMembers(), N = L.length, h = this.p.hq, w = this.w, cpi = w.cpi, FV = [0, 0, 0, 0], FN = [0, 0, 0, 0]; let R = 0; const B = L.map(c => { const m = (o && o.fresh) || !c.m ? this.companyMetrics(c) : c.m, f = famOf(c.type), hr = m.home ? m.home.rev : m.rev; FV[f] += m.varc * 12; FN[f]++; R += m.rev; return { c, m, f, hr }; }), out = {};
    const cost = {}; let sum = 0; for (const [k, , , f0, q] of M.HQS) if (sv[k]) { cost[k] = f0 * cpi + q * R; sum += cost[k]; } const ms = mg.reduce((a, x) => a + x.sal, 0), base = h ? (3000 + 350 * N) * cpi : 0; sum += ms + base;
    const fq = f => { const x = mg.find(z => z.k === 's' && z.i === f); return x ? clp((x.q - 25) / 70, .15, 1) : 0; }, aq = a => { const x = mg.find(z => z.k === 'a' && z.i === a); return x ? clp((x.q - 25) / 70, .15, 1) : 0; };
    const over = Math.max(0, N - 8), LK = sv.fi ? this.hqLinks(L) : [];
    for (const b of B) {
      const c = b.c, f = b.f, q = fq(f), g = { v: 0, q: 0, b: 0, i: 1, a: 0, ad: 0, cx: 0, dm: 1, co: 1, fb: 0, hg: 1 };
      if (sv.aq) g.v += .014 * (1 - Math.exp(-FV[f] / 9e6)) * (FN[f] > 1 ? 1 : .3) * (1 + .25 * q);
      if (sv.rd && FN[f] > 1) g.q += Math.min(2, .9 + .28 * (FN[f] - 1)) * (1 + .25 * q);
      if (sv.mk) { g.b += Math.min(2.6, .8 + .17 * N); g.fb += 5; }
      if (sv.te) { g.i *= .82; g.hg = .5; } if (sv.am) { g.ad += .22; g.co *= .78; }
      if (mg.length && c.fo) { let s = 0, t = 0; for (const x of c.fo) { s += aq(M.FCT[x.ct].a); t++; } if (t) g.co *= 1 - .32 * s / t; }
      g.cx = over * .0035 * (1 - .75 * q);
      let sv2 = 0, dv = 0; for (const x of LK) { if (x.b === c) sv2 += x.v * .045; if (x.a === c) dv += x.v; } if (sv2 > 0) g.v += Math.min(.03, sv2 / Math.max(1, b.m.varc)); if (dv > 0) g.dm = 1 + Math.min(.05, .2 * dv / Math.max(1, b.hr));
      g.a = R > 0 ? sum * b.m.rev / R : sum / Math.max(1, N); for (const k in g) g[k] = +g[k].toFixed(6); out[c.id] = g;
    }
    return { fx: out, cost, sum, base, ms, R, N, LK, FN, FV };
  };
  GP.hqCalc = function () {
    const p = this.p, h = p.hq, on = h || p.companies.length > 8; for (const c of p.companies) if (c.gfx && (!on || c.hired)) delete c.gfx; if (!on) return null; const X = this.hqFx(h ? h.sv : {}, h ? h.mg : []); for (const c of this.hqMembers()) c.gfx = X.fx[c.id]; return X;
  };
  /* quanto rende ogni servizio (puro): utile del gruppo a regime con e senza */
  GP.hqEval = function (sv, mg) {
    const X = this.hqFx(sv, mg, {}); let e = 0; for (const c of this.hqMembers()) { const g = X.fx[c.id], z = Object.assign({}, c, { gfx: g, quality: clp(c.quality + this.hqDq(c, g, 'q'), 5, 99), brand: clp(c.brand + this.hqDq(c, g, 'b'), 0, 98) }); if (c.fo) z.fo = c.fo.map(o => Object.assign({}, o, { br: clp(o.br + .8 * (g.fb - ((c.gfx && c.gfx.fb) || 0)), 0, 95) })); e += this.hqStaff(z).cf; } return { e, X };
  };
  GP.hqStaff = function (z) { const x = this.companyMetrics(z), e0 = z.emp * x.demand / Math.max(1e-9, x.cap); let b = null; for (const k of [.955, .975, 1, 1.02]) { const y = this.companyMetrics(Object.assign({}, z, { emp: Math.max(1, e0 * k) })); if (!b || y.cf > b.cf) b = y; } return b; }; /* conti con il personale giusto: confronti senza salti */
  GP.hqDq = function (c, g, k) { return g[k] - (c['g' + k + 'x'] || 0); }; /* gqx, gbx: quanta qualità e marca della sede centrale è già arrivata */
  GP.hqAdvice = function () { const h = this.p.hq; if (!h) return []; const cur = this.hqEval(h.sv, h.mg); return M.HQS.map(s => { const z = Object.assign({}, h.sv), on = !!h.sv[s[0]]; if (on) delete z[s[0]]; else z[s[0]] = 1; const x = this.hqEval(z, h.mg), d = on ? cur.e - x.e : x.e - cur.e; return { k: s[0], n: s[1], d: s[2], on, net: d, cost: on ? cur.X.cost[s[0]] : x.X.cost[s[0]] }; }); };
  GP.hqMgVal = function (k, i, q) { const h = this.p.hq; if (!h) return 0; const cur = h.mg.filter(x => !(x.k === k && x.i === i)), a = this.hqEval(h.sv, cur).e, b = this.hqEval(h.sv, cur.concat([{ k, i, q, sal: this.hqMgSal(q) }])).e; return b - a; };
  GP.hqMonth = function () {
    const h = this.p.hq; if (h) { if (h.au && this.foMo() % 3 === 0) for (const x of this.hqAdvice()) { if (!x.on && x.net > 300 || x.on && x.net < -300) { if (x.on) delete h.sv[x.k]; else h.sv[x.k] = 1; } } }
    this.hqCalc();
  };
  const ed = GP.entitiesDay; GP.entitiesDay = function () { ed.apply(this, arguments); if ((this.p.hq || this.p.companies.length > 8) && this.w.day % 21 === 0) this.hqMonth(); };

  /* ---------- conti del gruppo per paese e per settore; sparpagliamento ---------- */
  GP.grpGeo = function () {
    const C = {}, S = {}, h = this.foHome(), ad = (o, k, rev, eb, net) => { const x = o[k] || (o[k] = { k: +k, rev: 0, eb: 0, net: 0, n: 0 }); x.rev += rev; x.eb += eb; x.net += net; x.n++; }; let rev = 0, eb = 0, net = 0;
    for (const c of this.p.companies) { if (c.hired) continue; const m = c.m || this.companyMetrics(c); rev += m.rev; eb += m.ebitda; net += m.net; ad(S, M.CTYPES[c.type].sec, m.rev, m.ebitda, m.net); let fr = 0, fe = 0, fn = 0; for (const r of (m.fo || [])) { ad(C, r.ct, r.rev, r.eb, r.net - (r.md === 0 ? Math.max(0, r.eb) * TAXCO : 0)); fr += r.rev; fe += r.eb; fn += r.net - (r.md === 0 ? Math.max(0, r.eb) * TAXCO : 0); } ad(C, h, m.rev - fr, m.ebitda - fe, m.net - fn); }
    const so = o => Object.values(o).sort((a, b) => b.rev - a.rev); return { ct: so(C), sec: so(S), rev, eb, net, home: h, abroad: rev > 0 ? 1 - ((C[h] && C[h].rev) || 0) / rev : 0, disc: this.grpDisc() };
  };
  /* sconto in Borsa dei gruppi troppo sparsi: conta solo per chi ha una sede centrale, più di 8 società o attività all'estero */
  GP.grpDisc = function () {
    const p = this.p, L = this.hqMembers(), nf = this.foNct(); if (!p.hq && L.length <= 8 && !nf) return 0; const S = new Set(L.map(c => M.CTYPES[c.type].sec)).size, mg = p.hq ? p.hq.mg : [], cov = L.length ? L.filter(c => mg.some(x => x.k === 's' && x.i === famOf(c.type))).length / L.length : 0;
    return clp((.022 * Math.max(0, S - 2) + .008 * Math.max(0, nf - 4)) * (1 - .55 * cov), 0, .2);
  };
  const he = GP.holdEq; GP.holdEq = function (h) { const v = he.call(this, h), d = h.listed ? this.grpDisc() : 0; return d ? v * (1 - d) : v; };
})();
