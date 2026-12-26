/* ============ Mercato Vivo — concorrenti veri per le tue società (v3.42, solo partite nuove: ext >= 52) ============
   Ogni società del giocatore ha da 1 a 6 concorrenti con un nome, una qualità, un marchio, un prezzo, sedi e una salute finanziaria.
   Stato nella società (salvato con p):
     c.rv = [{ id, n (nome), st (stile, M.RVS), q (qualità), b (marchio), p (prezzo rispetto al riferimento), s (sedi), o (vicinanza ai tuoi clienti 0-1),
               h (salute 0-100), w (mesi di guerra di prezzo), r (rendimento annuo stimato), d0, hs (storia di quota) }], c.rvi (contatore), c.rvl (diario), c.fid (programma fedeltà 0-2), c.rvb (giorno dell'ultima acquisizione)
   - Domanda: chi è vicino ai tuoi clienti e ha un'offerta migliore ne porta via una parte (rvCF). Un'azienda appena nata ha la concorrenza «normale» già nei conti base (fattore 1).
   - Ogni mese i concorrenti decidono guardando i propri conti: tagliano i prezzi, aprono sedi vicino a te, imitano la qualità, si prendono il tuo personale, si ritirano,
     falliscono o si uniscono. Se guadagni molto, il settore attira nuovi arrivati: gli utili fuori dal normale durano solo se resti il migliore.
   - Puoi rispondere con prezzo, qualità, marchio, sedi, stipendi, un programma fedeltà o comprando il concorrente (l'Antitrust controlla).
   Le scelte dei concorrenti sono funzioni del seme (M.hu / M.hn): il generatore casuale della partita non viene usato. Con ext < 52 non cambia niente. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu, hn = M.hn, E0 = x => M.f.eur(Math.round(x)), Z = 1, X0 = .45, MAXR = 6;
  /* q qualità · b marchio a regime · p prezzo · ex voglia di aprire · wr guerre di prezzo · po caccia al personale */
  M.RVS = [
    { k: 'loc', n: 'Storico del posto', d: 'Clienti affezionati, cresce poco e fa poche guerre di prezzo.', q: 54, b: 46, p: 1.02, ex: .35, wr: .4, po: .5, nm: ['# & Figli', 'Fratelli #', 'Casa #'] },
    { k: 'low', n: 'Prezzi bassi', d: 'Offerta semplice a prezzi ridotti: è il primo a tagliare i listini.', q: 38, b: 28, p: .88, ex: .9, wr: 1.7, po: .5, nm: ['# Express', '# Smart', '# Easy'] },
    { k: 'prm', n: 'Alta qualità', d: 'Punta sui clienti esigenti e cerca le persone più brave.', q: 72, b: 48, p: 1.12, ex: .6, wr: .2, po: 1.3, nm: ['# Select', '# Prestige', '# Excellence'] },
    { k: 'cat', n: 'Grande gruppo', d: 'Ha soldi e marchio: apre sedi in fretta e regge a lungo una guerra di prezzo.', q: 56, b: 58, p: .97, ex: 1.6, wr: 1.1, po: 1.1, nm: ['Gruppo #', '# Italia', '# Holding'] },
    { k: 'new', n: 'Nuovo arrivato', d: 'Parte piccolo e aggressivo: può sfondare o sparire in fretta.', q: 52, b: 16, p: .94, ex: 1.1, wr: .9, po: 1.6, nm: ['Nuova #', '# Lab', '# Next'] }
  ];
  M.FID = [{ n: 'Nessuno', c: 0, e: 0 }, { n: 'Base', c: .008, e: .16 }, { n: 'Completo', c: .018, e: .28 }]; /* costo sui ricavi, riduzione dei clienti persi */
  M.RVLOC = 1; M.RVROI = .34; M.RVRMP = [.75, .86]; /* sede nuova: parte al 25% e recupera il 14% del divario al mese (circa un anno per andare a regime) */
  GP.rvOn = function (c) { return this.st.ext >= 52 && !(c && c.hired); };
  const H = (g, c, R, k) => hu(g.st.seed ^ 0x52C0B, c.id * 977 + (R ? R.id : 0) * 31 + k, Math.floor(g.w.day / 21)), N = (g, c, R, k) => clp(hn(g.st.seed ^ 0x52C1D, c.id * 977 + (R ? R.id : 0) * 31 + k, Math.floor(g.w.day / 21)), -2.5, 2.5);
  /* forza dell'offerta di un concorrente, con la stessa formula delle tue società */
  const str = GP.rvA = function (T, R) { return Math.pow(Math.max(5, R.q) / 50, .9) * (1 + R.b / 100 * .9) / Math.pow(R.p, T.e); };
  /* qualità e marca attirano clienti con rendimenti decrescenti: la zona non è infinita (1 = offerta discreta: qualità 48, marca 27) */
  const Q0 = 1.2, QS = M.RVQS = 1.4, qa = (q, b) => Math.pow(Math.max(5, q) / 50, .9) * (1 + b / 100 * .9); GP.rvSat = function (q, b) { return (Q0 + QS) / (qa(q, b) + QS); };
  const cov = (R, n) => Math.min(1, R.o * Math.pow(R.s / Math.max(1, n), .6)); /* le sedi lontane dalle tue pesano sempre meno */
  /* clienti persi verso i concorrenti rispetto alla tua offerta (pura) */
  GP.rvX = function (c, a) { const T = M.CTYPES[c.type]; let x = 0; for (const R of c.rv) x += cov(R, c.sites) * str(T, R); return x * (1 - M.FID[c.fid || 0].e) / Math.max(.25, a); };
  /* ogni nuova zona ha già i suoi operatori, e le zone migliori si prendono per prime (una sede sola: 0) */
  GP.rvLoc = function (c) { return c.sites > 1 ? M.RVLOC * lOf(M.CTYPES[c.type]) * (1 - Math.pow(c.sites, -.6)) / .713 : 0; };
  const sf = n => 1 + .65 * (Math.pow(Math.max(.5, n), .9) - 1); /* stesso mercato per numero di sedi di companyMetrics */
  /* fattore di domanda: 1 = concorrenza normale; a = forza della tua offerta (attrattività). La prima sede sente solo i concorrenti, quelle aggiunte anche chi c'era già sul posto */
  GP.rvCF = function (c, a) { const t = 1 + Z + this.rvX(c, a), k = 1 + Z + X0, f0 = k / t, S = sf(c.rmp ? c.sites - c.rmp : c.sites); return S > 1 ? (f0 + (S - 1) * k / (t + this.rvLoc(c) / Math.max(.25, a))) / S : f0; };
  GP.rvFx = function (c, a) { return this.st.ext >= 52 && c.rv && !c.hired ? { d: this.rvCF(c, a), s: this.rvSat(c.quality, c.brand), cx: M.FID[c.fid || 0].c } : null; };
  /* quote del mercato vicino a te: tu, ogni concorrente, gli altri operatori (somma 1) */
  GP.rvShare = function (c) { const T = M.CTYPES[c.type], a = this.rvMe(c), k = 1 - M.FID[c.fid || 0].e, t = (1 + Z + X0) / this.rvCF(c, a), L = (c.rv || []).map(R => ({ R, v: cov(R, c.sites) * str(T, R) * k / Math.max(.25, a) / t })); return { me: 1 / t, ot: 1 - 1 / t - L.reduce((s, x) => s + x.v, 0), L: L.sort((x, y) => y.v - x.v) }; };
  GP.rvQuota = function (m) { return m.rvd / (1 + Z + X0); }; /* la stessa quota «tua» di rvShare, dai conti già fatti */
  GP.rvMe = function (c) { const m = c.m && c.m.attract ? c.m : this.companyMetrics(c); return m.attract * (m.posF || 1); };
  /* conti mensili di un concorrente (puri): ricavi, utile operativo, rendimento annuo sul capitale investito. ovA = concorrenza che trova intorno */
  const econ = (T, R, ovA, K, dem, dv) => { // dv: catena già sviluppata (automazione 3, due linee), serve solo a tarare lOf
    const A = str(T, R), cf = K * GP.rvSat(R.q, R.b) * (2.3 + .36) / (2.3 + ovA / Math.max(.25, A)), n = (1 + .65 * (Math.pow(R.s, .9) - 1)) / R.s * R.s, u = T.mkt * dem * A * cf * n * (dv ? 1.2 : 1), rev = u * T.refP * R.p, vf = 1 + .8 * (R.p - 1) + (R.q - 50) * .002, rr = T.mkt * T.refP * .5, lg = x => -Math.log(1 - clp(x, 0, .97)) * M.QK;
    const pre = rev * .96 - u * (T.vc * vf * (dv ? .91 : 1) + T.sal / T.prod * (dv ? .7 : 1.15)) - R.s * T.rent - 1500, bud = Math.min(lg((R.q - 30) / 65) * (.12 * rr + 8000) + lg((R.b - 8) / 85) * (.08 * rr + 5000), .03 * rev + .5 * Math.max(0, pre)), eb = pre - bud, inv = T.start * R.s * (1 + .05 * (R.s - 1));
    return { A, u, rev, eb, inv, roi: eb * 12 / inv };
  };
  /* nel settore, in media, un concorrente guadagna il giusto (17% l'anno): se no ne sarebbero arrivati altri. Ogni attività ha quindi la sua affluenza di pareggio */
  const kOf = T => { if (T._rk) return T._rk; const R = { q: 55, b: 42, p: .98, s: 1 }; let a = .2, b = 6; for (let i = 0; i < 40; i++) { const k = (a + b) / 2; if (econ(T, R, .36, k, 1).roi < .17) a = k; else b = k; } return T._rk = Math.pow((a + b) / 2, M._rkP || .5); };
  /* operatori già presenti nelle nuove zone: tanti quanti bastano perché una catena discreta di 8 sedi renda circa M.RVROI l'anno; dove si guadagna di più ce ne sono di più */
  const lOf = T => {
    if (T._rl !== undefined) return T._rl; const R = { q: 62, b: 45, p: .98, s: 8 }; let a = .1, b = 1.4; for (let i = 0; i < 40; i++) { const k = (a + b) / 2; if (econ(T, R, .36, k, 1, 1).roi < M.RVROI) a = k; else b = k; }
    const A = str(T, R), S = sf(8), f = ((a + b) / 2 * S - 2.45 / (2 + .2 / A)) / (S - 1); return T._rl = clp(A * (2.45 / Math.max(.05, f) - 2) - .2, .3, 9);
  };
  GP.rvEcon = function (c, R, a) {
    const T = M.CTYPES[c.type], w = this.w; if (a === undefined) a = this.rvMe(c); let x = a; for (const Q of c.rv || []) if (Q !== R) x += .5 * cov(Q, c.sites) * str(T, Q);
    const e = econ(T, R, Math.min(1, R.o * Math.pow(c.sites / R.s, .6)) * x, kOf(T), w.demand); return { A: e.A, u: e.u, rev: e.rev * w.cpi, eb: e.eb * w.cpi, roi: e.roi, inv: e.inv, emp: Math.max(1, Math.round(e.u / T.prod * 1.07)) };
  };
  const mk = (g, c, st, o) => { // crea un concorrente
    const S = M.RVS[st], id = c.rvi = (c.rvi || 0) + 1, r = new M.Rng((g.st.seed ^ 0x52C2F) + c.id * 7919 + id * 104729), stem = M.genStem(r, 'it');
    return Object.assign({ id, n: S.nm[r.i(3)].replace('#', stem), st, q: clp(S.q + 5 * r.n(), 25, 88), b: clp(S.b * r.r(.6, 1), 5, 80), p: +(S.p * r.r(.97, 1.03)).toFixed(3), s: 1, o: r.r(.16, .34), h: Math.round(r.r(50, 80)), w: 0, r: .15, d0: g.w.day, hs: [] }, o || {});
  };
  const say = (g, c, t, tone, quiet) => { (c.rvl = c.rvl || []).push({ d: g.w.day, t, u: tone === 'up' ? 1 : tone === 'dn' ? -1 : 0 }); if (c.rvl.length > 24) c.rvl.shift(); if (!quiet) { (c.log = c.log || []).push({ d: g.w.day, t }); if (c.log.length > 15) c.log.shift(); g.say(c.name + ': ' + t, tone); } };
  /* concorrenza di partenza: normale per definizione (fattore di domanda circa 1) */
  GP.rvInit = function (c) {
    if (!this.rvOn(c) || c.rv) return; const u = k => hu(this.st.seed ^ 0x52C33, c.id * 131 + k, c.type), n = u(1) < .4 ? 3 : 2, pool = [0, 1, 2, 3], L = []; c.rv = []; c.rvi = 0;
    for (let i = 0; i < n; i++) { const st = pool.splice(Math.floor(u(2 + i) * pool.length), 1)[0]; L.push(mk(this, c, st, { s: Math.max(1, Math.round(c.sites * (st === 3 ? 1.3 : .6) * (.6 + .8 * u(20 + i)))) })); }
    c.rv = L; c.m = null; const m = this.companyMetrics(c), a = m.attract * (m.posF || 1), x = this.rvX(c, a), tgt = X0 * (.9 + .2 * u(9)); for (const R of L) R.o = clp(R.o * tgt / Math.max(.05, x), .04, .9); this.refreshCompany(c);
  };
  /* rendimento annuo della società sul capitale che servirebbe per rifarla: è ciò che attira i concorrenti */
  GP.rvRoi = function (c) { const T = M.CTYPES[c.type]; return c.ebA / this.w.cpi / (T.start * c.sites * (1 + .05 * (c.sites - 1))); };
  /* nuovo concorrente in zona */
  GP.rvEntry = function (c, quiet) {
    if (!c.rv) this.rvInit(c); if (c.rv.length >= MAXR) return this.rvOpen(c, c.rv.slice().sort((a, b) => b.h - a.h)[0], quiet); const u = H(this, c, null, 1), st = u < .4 ? 4 : u < .62 ? 1 : u < .82 ? 3 : 2, T = M.CTYPES[c.type];
    const R = mk(this, c, st, { b: st === 3 ? 38 : 12, s: st === 3 ? Math.max(1, Math.round(c.sites * .25)) : 1, h: st === 3 ? 85 : 62 }); c.rv.push(R); this.refreshCompany(c); say(this, c, R.n + ' apre vicino a te (' + M.RVS[st].n.toLowerCase() + ')', 'dn', quiet); return R;
  };
  GP.rvOpen = function (c, R, quiet) { const k = Math.max(1, Math.round(R.s * .12)); R.s += k; R.o = clp(R.o + (1 - R.o) * .1, .04, .95); R.h -= 9; this.refreshCompany(c); say(this, c, R.n + (k > 1 ? ' apre ' + k + ' sedi' : ' apre una sede') + ' nella tua zona', 'dn', quiet); return R; };
  /* ---------- mese per mese ---------- */
  GP.rvMonth = function (c) {
    if (c.rmp) { c.rmp *= M.RVRMP[1]; if (c.rmp < .04) delete c.rmp; } if (!c.rv) { this.rvInit(c); return; } const T = M.CTYPES[c.type], m = c.m || this.companyMetrics(c), PO = this.coPos(c), me = m.attract * (m.posF || 1), myP = c.price / Math.max(1e-9, m.refP), roi = this.rvRoi(c), vis = clp(.12 + (this.w.day - c.born) / 21 / 30 + .3 * (c.sites - 1), .12, 1); /* chi è piccolo e appena nato non fa paura a nessuno */ let quiet = 0; const out = [], hur = .07 + .6 * c.rv.reduce((s, R) => s + clp(R.r, 0, .5), 0) / Math.max(1, c.rv.length); /* chi rende meno degli altri del settore perde terreno */
    for (const R of c.rv) {
      const S = M.RVS[R.st], e = this.rvEcon(c, R, me), age = (this.w.day - R.d0) / 21; R.r += .25 * (e.roi - R.r);
      R.h = clp(R.h + clp((e.roi - hur) * 24, -6, 3) + .035 * (52 - R.h) - (R.w > 0 ? 1.4 : 0) + 4.2 * N(this, c, R, 1), -5, 100);
      /* imita chi va meglio, costruisce il marchio col tempo */
      R.q = clp(R.q + .05 * (S.q + .4 * Math.max(0, c.quality - S.q) - (R.h < 25 ? 8 : 0) - R.q) + .5 * N(this, c, R, 2), 20, 95); R.b = clp(R.b + .035 * (S.b + Math.min(14, age / 8) + .2 * Math.max(0, c.brand - S.b) - R.b) + .4 * N(this, c, R, 3), 3, 95);
      /* prezzi */
      const cl = cov(R, c.sites), press = clp((.97 - myP / PO.pm * 1) * 6, 0, 1.2);
      if (R.w > 0) { R.w--; if (R.w === 0 || R.r < -.12 && R.h < 40) { R.w = 0; say(this, c, R.n + ' riporta i prezzi alla normalità', 'up', true); } }
      else if (R.h > 42 && cl > .12 && H(this, c, R, 4) < .014 * vis * S.wr * (1 + 2.5 * press) * (roi > .3 ? 1.5 : 1)) { R.w = 3 + Math.floor(4 * H(this, c, R, 5)); say(this, c, R.n + ' taglia i prezzi: guerra di listini per qualche mese', 'dn'); quiet = 1; }
      const base = S.p * (R.h < 25 ? 1.03 : 1), tp = R.w > 0 ? Math.min(base * .88, Math.max(.72, myP * .93)) : base; R.p = clp(R.p + (R.w > 0 ? .6 : .3) * (tp - R.p), .65, 1.35);
      /* sedi: apre dove si guadagna, chiude dove perde */
      const room = R.s < Math.max(3, Math.ceil(c.sites * 1.6)), want = clp((.4 * R.r + .6 * roi - .2) / .18, 0, 1.4);
      if (R.h > 52 && room && R.r > .1 && H(this, c, R, 6) < .055 * vis * S.ex * want * (c.sites > R.s ? 1.35 : 1)) { this.rvOpen(c, R, quiet); quiet = 1; }
      else if ((R.r < 0 || R.h < 32) && R.s > 1 && H(this, c, R, 7) < .16) { R.s = Math.max(1, R.s - Math.max(1, Math.round(R.s * .12))); R.h = Math.min(100, R.h + 9); say(this, c, R.n + ' chiude una sede', 'up', true); }
      /* personale: prova a portarti via i più bravi */
      if (c.emp >= 6 && R.h > 40 && !quiet) {
        const mor = c.mor === undefined ? 55 : c.mor, pull = clp(.55 + (57 - mor) / 22 + (1 - (c.pay || 1)) * 7, .05, 2.2);
        if (H(this, c, R, 8) < .017 * vis * S.po * pull) { const k = Math.max(1, Math.round(c.emp * (.02 + .045 * H(this, c, R, 9)) * Math.min(1.3, pull))); c.emp = Math.max(1, c.emp - k); if (c.mor !== undefined) c.mor = Math.max(0, c.mor - 3); if (c.trn) c.trn *= 1 - .4 * k / (c.emp + k); say(this, c, R.n + (k > 1 ? ' ti porta via ' + k + ' persone' : ' ti porta via una persona') + ' con stipendi più alti', 'dn'); quiet = 1; }
      }
      if (R.h <= 0) out.push(R);
    }
    for (const R of out) { // chi finisce i soldi: assorbito da un rivale forte oppure chiuso
      const B = c.rv.filter(x => x !== R && x.h > 72 && !out.includes(x)).sort((a, b) => b.h - a.h)[0]; c.rv = c.rv.filter(x => x !== R);
      if (B && H(this, c, R, 10) < .45) { B.s += Math.max(1, Math.round(R.s * .7)); B.o = clp(Math.max(B.o, R.o), .04, .95); B.h -= 12; say(this, c, B.n + ' rileva ' + R.n + ': il concorrente diventa più grande', 'dn'); } else say(this, c, R.n + ' chiude: i suoi clienti tornano sul mercato', 'up');
    }
    /* nuovi arrivati: più guadagni, più il mercato attira gente */
    if (c.rv.length < MAXR && !quiet && H(this, c, null, 2) < (c.rv.length ? .004 : .03) + .05 * vis * clp((roi - .28) / .35, 0, 1.2)) this.rvEntry(c);
    const Q = this.rvShare(c); for (const x of Q.L) { x.R.hs.push(+x.v.toFixed(3)); if (x.R.hs.length > 24) x.R.hs.shift(); } (c.rvh = c.rvh || []).push(+Q.me.toFixed(3)); if (c.rvh.length > 36) c.rvh.shift();
    this.refreshCompany(c);
  };
  const cm0 = GP.companyMonth; GP.companyMonth = function (c) { cm0.apply(this, arguments); if (this.rvOn(c) && this.p.companies.includes(c)) this.rvMonth(c); };
  /* avviamento delle nuove sedi: il personale e l'affitto si pagano subito, i clienti arrivano un po' alla volta */
  const cx0 = GP.capex; GP.capex = function (c, k) { const r = cx0.apply(this, arguments); if (r && r.ok && k === 'site' && this.rvOn(c)) { c.rmp = +((c.rmp || 0) + M.RVRMP[0]).toFixed(4); this.refreshCompany(c); } return r; };
  /* nascita e acquisto di società */
  const cc0 = GP.createCompany; GP.createCompany = function () { const r = cc0.apply(this, arguments); if (r.ok && this.rvOn(r.c)) this.rvInit(r.c); return r; };
  const go0 = GP.genOffers; GP.genOffers = function () { go0.apply(this, arguments); if (this.st.ext >= 52) for (const o of this.p.offers) if (!o.c.rv) { const id = o.c.id; this.rvInit(o.c); o.c.id = id; } };

  /* ---------- le tue risposte ---------- */
  GP.fidSet = function (c, v) { v = +v; if (!this.rvOn(c)) return { ok: false, msg: 'Non disponibile in questa partita' }; if (!M.FID[v]) return { ok: false, msg: 'Programma non valido' }; c.fid = v; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
  /* programma fedeltà che rende di più (pura), a parità di personale adeguato */
  GP.fidBest = function (c) { if (!this.rvOn(c) || !c.rv) return null; const L = M.FID.map((F, i) => { const z = Object.assign({}, c, { fid: i }); return { i, eb: (this.strBest ? this.strBest(z).m : this.companyMetrics(z)).ebitda }; }), cur = L[c.fid || 0], b = L.reduce((a, x) => x.eb > a.eb + 1 ? x : a, L[0]); return { lv: b.i, gain: b.eb - cur.eb, L }; };
  /* comprare un concorrente: prezzo, clienti e sedi che arrivano, cosa dice l'Antitrust (pura) */
  GP.rvQuote = function (c, id) {
    const R = (c.rv || []).find(x => x.id === +id); if (!R) return null; const T = M.CTYPES[c.type], e = this.rvEcon(c, R), val = Math.max(.42 * T.start * R.s * this.w.cpi, Math.max(0, e.eb) * 12 * this.companyMult(c)), k = R.h < 25 ? .8 : R.h > 72 ? 1.35 : 1.15, ask = Math.round(val * k / 1000) * 1000, fee = Math.round((2000 + .012 * ask) / 100) * 100;
    const rest = c.rv.filter(x => x !== R).reduce((s, x) => s + cov(x, c.sites + R.s) * str(T, x), 0) / Math.max(.25, this.rvMe(c)), big = c.sites + R.s > 4; let why = '';
    if (c.sites + R.s > 100) why = 'Massimo 100 sedi'; else if (c.listed) why = ''; if (!why && big && rest < .16) why = 'L\'Antitrust non autorizza: resteresti quasi senza concorrenti'; if (!why && c.rvb !== undefined && this.w.day - c.rvb < 252) why = 'Hai comprato un concorrente da meno di un anno: prima completa l\'integrazione';
    const z = Object.assign({}, c, { rv: c.rv.filter(x => x !== R) }), w = c.emp / (c.emp + e.emp); z.sites = c.sites + R.s; z.emp = c.emp + Math.round(e.emp * .92); z.quality = c.quality * w + R.q * (1 - w); z.brand = Math.max(c.brand * w + R.b * (1 - w), c.brand - 3); z.integ = 0; const m0 = this.companyMetrics(c), m1 = this.companyMetrics(z);
    return { R, e, val, ask, fee, tot: ask + fee, need: ask + fee + this.coReserve(c) * .4, why, emp: Math.round(e.emp * .92), m0, m1, gain: m1.ebitda - m0.ebitda, z };
  };
  GP.rvBuy = function (c, id, fin) {
    if (!this.rvOn(c)) return { ok: false, msg: 'Non disponibile in questa partita' }; const Q = this.rvQuote(c, id); if (!Q) return { ok: false, msg: 'Concorrente non più presente' }; if (Q.why) return { ok: false, msg: Q.why };
    if (c.cash < Q.need) { const gap = Q.need - c.cash, mx = this.maxDebt(c); if (!fin) return { ok: false, msg: 'Cassa insufficiente: servono ' + E0(Q.need) + ' (prezzo ' + E0(Q.ask) + ', consulenti ' + E0(Q.fee) + ' e una riserva)' }; if (gap > mx) return { ok: false, msg: 'La banca finanzia al massimo ' + E0(mx) + ' e ne servono ' + E0(gap) }; c.debt += gap; c.cash += gap; }
    const z = Q.z; c.cash -= Q.tot; c.rv = z.rv; c.sites = z.sites; c.emp = z.emp; c.quality = z.quality; c.brand = z.brand; c.book += Q.ask; c.book0 += Q.ask; c.integ = Math.max(c.integ || 0, 6); c.rvb = this.w.day; if (c.ceo && c.ceo.maxS) c.ceo.maxS = Math.max(c.ceo.maxS, c.sites); const y = c.type; c.mkt = Math.round(c.mkt * 1.1 / 100) * 100;
    this.refreshCompany(c); say(this, c, 'comprato il concorrente ' + Q.R.n + ' per ' + E0(Q.ask) + (Q.R.s > 1 ? ' (' + Q.R.s + ' sedi)' : ''), 'up'); this.dirty = true; return { ok: true, ask: Q.ask, R: Q.R };
  };
  /* fusione tra due tue società: i concorrenti delle due zone si sommano, i più piccoli escono dal radar */
  const mg0 = GP.merge; GP.merge = function (aId, bId) {
    const a = this.p.companies.find(x => x.id === aId), b = this.p.companies.find(x => x.id === bId), na = a && a.sites, nb = b && b.sites, B = b && b.rv ? b.rv.slice() : null, A = a && a.rv ? a.rv.slice() : null, r = mg0.apply(this, arguments); if (!r || !r.ok || !this.rvOn(r.c) || !A || !B) return r;
    const c = r.c, T = M.CTYPES[c.type], L = A.map(R => Object.assign(R, { o: R.o * na / c.sites * Math.min(1, c.sites / (na + nb) + .5) })).concat(B.map(R => Object.assign({}, R, { id: c.rvi = (c.rvi || 0) + 1, o: R.o * nb / c.sites * Math.min(1, c.sites / (na + nb) + .5) }))); for (const R of L) R.o = clp(R.o * c.sites / Math.max(1, R.s) > 1 ? 1 : R.o, .04, .95);
    c.rv = L.sort((x, y) => cov(y, c.sites) * str(T, y) - cov(x, c.sites) * str(T, x)).slice(0, MAXR); this.refreshCompany(c); return r;
  };

  /* ---------- consigli e AD ---------- */
  if (GP.coBest) {
    const cb0 = GP.coBest; GP.coBest = function (c) {
      const A = cb0.call(this, c); if (!this.rvOn(c) || !c.rv) return A; const m = this.companyMetrics(c), min = Math.max(150, .01 * Math.abs(m.ebitda)), F = this.fidBest(c);
      if (F && F.lv !== (c.fid || 0) && F.gain > min) A.push({ k: 'fid', t: F.lv ? 'Programma fedeltà ' + M.FID[F.lv].n.toLowerCase() : 'Chiudi il programma fedeltà', d: F.lv ? 'i concorrenti ti portano via abbastanza clienti da ripagarlo' : 'oggi costa più dei clienti che trattiene', gain: F.gain, cost: 0, pb: 0, v: F.lv, ok: true, sc: F.gain * .76 });
      let bb = null; for (const R of c.rv) { const Q = this.rvQuote(c, R.id); if (!Q || Q.why || !(Q.gain > min)) continue; const pb = Q.tot / (Q.gain * .76); if (pb > 54) continue; const x = ({ k: 'rvb', t: 'Compra il concorrente ' + R.n, d: (R.h < 25 ? 'è in difficoltà e costa poco' : 'meno concorrenza e ' + (R.s > 1 ? R.s + ' sedi' : 'una sede') + ' in più') + ', prezzo ' + E0(Q.ask), gain: Q.gain, cost: Q.tot, pb, v: R.id, ok: c.cash >= Q.need, sc: Q.gain * .76 - Q.tot / 48 }); if (!bb || x.sc > bb.sc) bb = x; } if (bb) A.push(bb);
      return A.sort((x, y) => y.sc - x.sc);
    };
    const cd0 = GP.coDo; GP.coDo = function (c, k) { if (k !== 'fid' && k !== 'rvb') return cd0.apply(this, arguments); const a = this.coBest(c).find(x => x.k === k); if (!a) return { ok: false, msg: 'Non conviene più: i conti sono cambiati' }; const r = k === 'fid' ? this.fidSet(c, a.v) : this.rvBuy(c, a.v); return r.ok ? { ok: true, msg: a.t + ': fatto' } : r; };
  }
  const cr0 = GP.ceoRun; GP.ceoRun = function (c) {
    cr0.apply(this, arguments); const ce = c.ceo; if (!ce || !ce.aut || !this.rvOn(c) || !c.rv || !this.p.companies.includes(c)) return; const P = M.CEOP[ce.p || 0], s = ce.q / 100, mo = Math.floor(this.w.day / 21) + c.id, acts = []; if (H(this, c, null, 20) > .3 + .65 * s) return;
    if (mo % 4 === 1) { const F = this.fidBest(c); if (F && F.lv !== (c.fid || 0) && F.gain > 100 && this.fidSet(c, F.lv).ok) acts.push(F.lv ? 'attiva il programma fedeltà ' + M.FID[F.lv].n.toLowerCase() + ' contro i concorrenti' : 'chiude il programma fedeltà: non ripaga più'); }
    if (mo % 3 === 2 && P.g >= .3 && this.ceoPw(ce).ac && !(c.integ > 0)) { const res = this.coReserve(c) * P.cashK * .6; let b = null; for (const R of c.rv) { const Q = this.rvQuote(c, R.id); if (!Q || Q.why || !(Q.gain > 0) || c.cash < Q.tot + res) continue; const pb = Q.tot / (Q.gain * .76); if (pb < 20 + 22 * P.g && (!b || pb < b.pb)) b = { R, pb, Q }; } if (b && this.rvBuy(c, b.R.id).ok) acts.push('compra il concorrente ' + b.R.n + ' per ' + E0(b.Q.ask) + ' (rientro stimato ' + Math.round(b.pb) + ' mesi)'); }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };
  /* ---- successione: se l'AD autonomo si dimette, il consiglio ne nomina subito un altro dello stesso livello con gli stessi limiti (si può spegnere: ce.suc === 0) ---- */
  const cm1 = GP.corpMonth; GP.corpMonth = function (c) {
    const ce = c.ceo, r = cm1.apply(this, arguments); if (!ce || c.ceo || !ce.aut || ce.suc === 0 || this.st.ext < 52 || c.hired || !this.p.companies.includes(c)) return r;
    const o = this.hireCeo(c, ce.q >= 90 ? 2 : ce.q >= 76 ? 1 : 0, ce.p || 0, true); if (o.ok && c.ceo) { for (const k of ['maxS', 'maxF', 'pay']) c.ceo[k] = ce[k]; if (ce.pw) c.ceo.pw = Object.assign({}, ce.pw); } else this.say(c.name + ' è rimasta senza guida: non ci sono soldi in cassa per scegliere un nuovo amministratore delegato', 'dn');
    return r;
  };
  const cs1 = GP.ceoSet; GP.ceoSet = function (c, k, v) { if (k !== 'suc') return cs1.apply(this, arguments); if (!c.ceo) return { ok: false, msg: 'Nessun AD' }; if (v) delete c.ceo.suc; else c.ceo.suc = 0; this.dirty = true; return { ok: true }; };
  /* un AD apre una sede solo se il rientro vero, al netto di concorrenza e costi comuni, sta nei suoi limiti */
  GP.siteOk = function (c) { if (!this.rvOn(c) || !c.rv || !c.ceo) return true; const V = this.coSiteView(c), P = M.CEOP[c.ceo.p || 0]; return V.pb !== null && V.pb < 24 + 46 * P.g * (.6 + .4 * c.ceo.q / 100); };
})();
