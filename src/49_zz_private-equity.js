/* ============ Mercato Vivo — private equity (v3.41) ============
   Una società tua, in p.pe, che compra aziende con i soldi di altri investitori, le fa crescere o le risana, e le rivende.
   - Fondi: raccolti presso casse di previdenza, assicurazioni, famiglie e fondi sovrani. Tu metti una quota (2-20%), incassi una commissione annua (2%) e il 20% dei
     guadagni, ma solo dopo che gli investitori hanno riavuto tutto più l'8% l'anno.
   - Occasioni: aziende in vendita con prezzo legato ai titoli quotati dello stesso settore; ci sono rivali e possono nascondere problemi (verifica dei conti).
   - Acquisto a debito: quanto debito, con quale tasso; se i conti peggiorano le banche possono prendersi l'azienda.
   - Piano di lavoro: efficienza, crescita, digitale, acquisizioni, estero, risanamento; conta la bravura di chi guida l'azienda.
   - Uscita: vendita a un altro fondo, a un gruppo industriale, in Borsa; oppure nuovo debito per restituire soldi prima.
   Legge il mondo (tassi, fase economica, multipli di Borsa) senza cambiarlo; gli eventi sono funzioni del seme: il generatore casuale della partita non si usa mai. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu, hn = M.hn, E0 = x => M.f.eur(Math.round(x)), BG = x => M.f.big(x), YR = 252, MINCAP = 1.5e6, HUR = .08, CAR = .2;
  M.PE_SIT = {
    gen: { n: 'Passaggio generazionale', d: 'Il fondatore lascia: azienda solida ma guidata alla vecchia maniera.', w: 1.2, mu: -.4, gr: -.005, up: .12, ceo: 42, hid: .22 },
    corp: { n: 'Ramo venduto da un grande gruppo', d: 'Trascurata dalla casa madre: tanto da sistemare, ma va resa autonoma.', w: .9, mu: -.3, gr: -.01, up: .16, ceo: 52, hid: .28 },
    cres: { n: 'In forte crescita', d: 'Corre più del mercato e si paga cara.', w: 1, mu: 1.8, gr: .04, up: .05, ceo: 62, hid: .25 },
    sbo: { n: 'Venduta da un altro fondo', d: 'Già ripulita e ben gestita: pochi rischi, poco margine.', w: .8, mu: .5, gr: .008, up: .06, ceo: 66, hid: .1 },
    cri: { n: 'In difficoltà', d: 'Guadagna molto meno di quanto potrebbe. Può raddoppiare o fallire.', w: .8, mu: -1.2, gr: -.02, up: .1, ceo: 38, hid: .35 }
  };
  M.PE_STR = { gen: { n: 'Tutte le situazioni', d: 'Compri ciò che conviene di più.', f: { gen: 1, corp: 1, cres: 1, sbo: 1, cri: 1 }, k: 1 }, lbo: { n: 'Acquisizioni classiche', d: 'Aziende mature e solide, comprate con debito.', f: { gen: 1.7, corp: 1.7, cres: .3, sbo: 1.4, cri: .2 }, k: 1.12 }, cre: { n: 'Crescita', d: 'Aziende che corrono, con poco debito.', f: { gen: .4, corp: .4, cres: 3, sbo: .7, cri: .1 }, k: 1 }, ris: { n: 'Rilancio', d: 'Aziende in difficoltà da rimettere in piedi.', f: { gen: .6, corp: .9, cres: .1, sbo: .1, cri: 3.4 }, k: .72 } };
  /* leve: mesi, costo in quota dell'EBITDA annuo, effetto sull'EBITDA (eb), sulla crescita annua mentre dura (gr), sul multiplo (mu) */
  M.PE_LEV = { eff: { n: 'Efficienza', d: 'Costi, acquisti, magazzino: più utile in un anno e mezzo.', mo: 18, c: .16 }, cre: { n: 'Crescita commerciale', d: 'Venditori, prezzi, nuovi clienti: cresce di più per tre anni.', mo: 36, c: .42, gr: .038 }, dig: { n: 'Digitale e dati', d: 'Sistemi nuovi: un po\' più di utile e un prezzo di vendita migliore.', mo: 24, c: .3, eb: .055, mu: .3 }, est: { n: 'Estero', d: 'Nuovi mercati: crescita e prezzo di vendita migliore, ma è incerto.', mo: 30, c: .4, gr: .032, mu: .25 }, add: { n: 'Acquisizioni', d: 'Compra due o tre concorrenti piccoli a prezzi bassi e li unisce.', mo: 24, c: .25, add: .22 }, ris: { n: 'Risanamento', d: 'Taglia le perdite e riporta i conti alla normalità. Solo per aziende in difficoltà.', mo: 24, c: .4 } };
  M.PE_LP = [['Casse e fondi pensione', .36], ['Assicurazioni', .22], ['Famiglie', .2], ['Fondi sovrani', .14], ['Banche e fondazioni', .08]];
  const RIV = ['Alto Capitale', 'Faro Partners', 'Nordovest Equity', 'Ponte Rosso Capital', 'Quercia Investimenti', 'Sestante Partners', 'Vela Private Equity', 'Zenit Buyout'], CYCL = { ind: 1.5, cic: 1.6, mat: 1.5, ene: 1.2, imm: 1.2, tec: 1.1, tel: .7, fin: 1.1, dif: .5, san: .4, uti: .4 };
  const secK = t => M.SECT[M.CTYPES[t].sec].k, sd = (g, a, b) => hu(g.st.seed ^ 0x9E91, a, b), sn = (g, a, b) => hn(g.st.seed ^ 0x9E91, a, b);
  GP.peOn = function () { const x = this.p.pe; return !!(x && !x.shut); };
  /* multiplo EV/EBITDA di mercato per un'azienda media del settore: segue i P/E dei titoli quotati */
  GP.peMult = function (t) { const pe = this.liveSecPe(M.CTYPES[t]); return clp(2.6 + .3 * pe, 4.8, 13.5) * (this.w.reg === 2 ? .93 : 1); };
  GP.peRate = function (lev) { return this.w.pol + 3.4 + .75 * Math.max(0, lev - 2) + .5 * Math.max(0, lev - 4) + (this.w.reg === 2 ? 1.2 : 0); };
  GP.peMaxLev = function (D) { return Math.max(1, Math.round((5.5 - (this.w.reg === 2 ? 1.5 : 0) - Math.max(0, this.w.pol - 4) * .3) * (D && D.sit === 'cri' ? .3 : D && D.sit === 'cres' ? .8 : 1) * 2) / 2); };
  GP.peDem = function (t) { return Math.pow(clp(this.w.demand, .6, 1.3), CYCL[secK(t)] || 1); };

  /* ---------- nascita ---------- */
  GP.peCreate = function (name, cap, o) {
    const p = this.p; o = o || {}; if (this.peOn()) return { ok: false, msg: 'Hai già una società di private equity' }; name = (name || '').trim().slice(0, 28); if (name.length < 2) return { ok: false, msg: 'Scegli un nome' }; if (!(cap >= MINCAP)) return { ok: false, msg: 'Capitale minimo ' + E0(MINCAP) }; if (!o.free) { if (p.cash < cap) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= cap; }
    p.pe = { name, born: this.w.day, cash: cap, invested: cap, got: 0, team: 3, rep: o.rep || 35, funds: [], deals: [], bids: [], done: [], nid: 1, kid: 1, fid: 1, dm: 0, hist: [], acc: { fee: 0, car: 0, cost: 0, own: 0 }, neg: 0, raise: null, log: [] };
    if (o.fund) { this.peFundNew(o.fund, .03, o.str || 'gen'); } this.peDeals(true); this.say('Nasce ' + name + ', società di private equity', 'up'); this.dirty = true; return { ok: true };
  };
  const sayP = (g, t, tone) => { const x = g.p.pe; x.log.unshift({ d: g.w.day, t, tone: tone || 'mid' }); if (x.log.length > 30) x.log.length = 30; g.say(x.name + ': ' + t, tone); };
  GP.peFundNew = function (size, gp, str) { const x = this.p.pe, n = x.fid++, F = { id: n, n: 'Fondo ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(9, n - 1)], size, gp, str, d0: this.w.day, called: 0, dist: 0, lp: 0, lpPaid: 0, lpCalled: 0, car: 0, co: [], ex: [], cf: [], ix0: this.w.series(this.w.E_WORLD, 2).v.slice(-1)[0], feeT: 0 }; x.funds.push(F); return F; };
  GP.peCostY = function () { const x = this.p.pe, c = this.w.cpi || 1; return (140000 + x.team * 165000 + (x.aut ? 300000 : 0)) * c; };
  /* ---------- raccolta di un nuovo fondo ---------- */
  GP.peTrack = function () { const D = this.p.pe.done; if (!D.length) return null; const inv = D.reduce((s, d) => s + d.eq, 0), out = D.reduce((s, d) => s + d.out, 0); return { n: D.length, moic: inv > 0 ? out / inv : 0, inv }; };
  GP.pePot = function (str) { // quanto puoi raccogliere oggi
    const x = this.p.pe, T = this.peTrack(), last = x.funds.length ? Math.max(...x.funds.map(f => f.size)) : 0, S = M.PE_STR[str || 'gen'], tr = T ? clp(.55 + .45 * (T.moic - 1) * 1.3 + .04 * Math.min(6, T.n), .3, 2) : last ? .55 : 1;
    const base = 12e6 + 1.05e6 * Math.max(0, x.rep - 10) * (this.w.cpi || 1), v = Math.max(base * tr, last * tr * (.55 + x.rep / 95)); return Math.round(Math.min(v * S.k * [.9, 1, .72, 1.08][this.w.reg || 0], last ? last * 2.6 : 9e7, x.team * 6e7) / 1e6) * 1e6;
  };
  GP.peRaiseCan = function () { const x = this.p.pe; if (x.raise) return 'Stai già raccogliendo un fondo'; const A = x.funds.filter(f => !f.end); if (A.length >= 3) return 'Al massimo tre fondi attivi insieme'; const l = A[A.length - 1]; if (l && l.called < .6 * l.size && this.w.day - l.d0 < 5 * YR) return 'Prima investi almeno il 60% del ' + l.n; return ''; };
  GP.peRaise = function (size, gp, str) {
    const x = this.p.pe, why = this.peOn() ? this.peRaiseCan() : 'Prima fonda la società'; if (why) return { ok: false, msg: why }; if (!M.PE_STR[str]) return { ok: false, msg: 'Strategia non valida' }; if (!(size >= 1e7)) return { ok: false, msg: 'Dimensione minima 10 milioni' }; gp = clp(gp, .02, .2);
    const pot = this.pePot(str); x.raise = { size, gp, str, pot, d0: this.w.day, got: 0, k: 0 }; const cost = Math.round(size * .004); x.cash -= cost; x.acc.cost += cost; sayP(this, 'parte la raccolta di un nuovo fondo da ' + BG(size)); return { ok: true, pot };
  };
  const raiseMo = (g, x) => {
    const R = x.raise; R.k++; const pot = Math.min(R.size, R.pot * (.9 + .25 * sd(g, x.fid * 31 + 7, 3)) * (R.gp >= .05 ? 1.06 : 1)); R.got = Math.min(R.size, pot * (1 - Math.exp(-R.k / 2.6)) / (1 - Math.exp(-9 / 2.6)));
    if (R.k >= 4 && R.got >= .97 * R.size || R.k >= 9) { x.raise = null; const s = Math.round(R.got / 1e5) * 1e5; if (s < 1e7) { x.rep = Math.max(5, x.rep - 6); sayP(g, 'la raccolta è fallita: gli investitori non hanno risposto', 'dn'); return; } const F = g.peFundNew(s, R.gp, R.str); if (s < .8 * R.size) x.rep = Math.max(5, x.rep - 3); sayP(g, 'chiuso il ' + F.n + ' a ' + BG(s) + (s < .97 * R.size ? ', meno dei ' + BG(R.size) + ' cercati' : ''), s >= .97 * R.size ? 'up' : 'mid'); }
  };
  /* ---------- occasioni ---------- */
  GP.peFund = function () { return this.p.pe.funds.find(f => !f.end && this.w.day - f.d0 < 5 * YR && this.peFree(f) > f.size * .04) || null; };
  GP.peFree = function (F) { const yl = Math.max(0, 5 - (this.w.day - F.d0) / YR), res = F.size * (1 - F.gp) * (.02 * yl + .03); return Math.max(0, F.size - F.called - res); };
  GP.peNewDeal = function (F) {
    const x = this.p.pe, id = x.nid++, r = k => sd(this, id, k), S = F ? M.PE_STR[F.str].f : M.PE_STR.gen.f, base = F ? F.size : 5e7; let tot = 0; for (const k in M.PE_SIT) tot += M.PE_SIT[k].w * S[k]; let u = r(1) * tot, sit = 'gen'; for (const k in M.PE_SIT) { u -= M.PE_SIT[k].w * S[k]; if (u <= 0) { sit = k; break; } }
    const Z = M.PE_SIT[sit], t = Math.floor(r(2) * M.CTYPES.length), eqT = base * (.07 + .13 * r(3)), mk = this.peMult(t), ff = 1 + Z.mu / 8 + .06 * sn(this, id, 4), fair = Math.max(3.2, mk * ff), pot = sit === 'cri' ? .38 + .25 * r(5) : 1, ebn = eqT * 1.75 / fair, eb = ebn * pot;
    const pr = sit === 'cri' ? fair * (1.12 + .25 * r(6)) : fair, ask = pr * (.97 + .19 * r(7)), hid = r(8) < Z.hid ? .07 + .2 * r(9) : 0, H = ['clienti concentrati e un contratto in scadenza', 'costi gonfiati nei conti presentati', 'una causa ambientale in arrivo', 'crediti che non saranno incassati', 'impianti da rifare'][Math.floor(r(10) * 5)];
    const nm = M.peName ? M.peName(this.st.seed, id, t) : 'Azienda ' + id; const mg = .1 + .14 * r(12);
    return { id, t, sit, n: nm, eb: Math.round(eb), ebn: Math.round(ebn), rev: Math.round(ebn / mg), ff: +ff.toFixed(4), ask: +ask.toFixed(3), hid: +hid.toFixed(3), hn: H, gr: +(.008 + Z.gr + .014 * sn(this, id, 13)).toFixed(4), up: +(Z.up * (.55 + .9 * r(14))).toFixed(3), ceo: Math.round(clp(Z.ceo + 11 * sn(this, id, 15), 15, 92)), riv: Math.floor(r(16) * 4), exp: this.w.day + 42 + Math.floor(r(17) * 63), dd: 0 };
  };
  M.peName = function (s, id, t) { const A = ['Alba', 'Boreal', 'Cadore', 'Delta', 'Emi', 'Fonte', 'Garda', 'Iride', 'Lario', 'Mira', 'Nova', 'Orobia', 'Prima', 'Quadri', 'Rivo', 'Sole', 'Tirreno', 'Umbra', 'Valle', 'Zefiro', 'Brenta', 'Cima', 'Dora', 'Elba', 'Futura'], B = { dif: ['food', ' Alimentari', 'gusto'], tec: ['soft', ' Sistemi', 'tech'], ind: ['mec', ' Industrie', ' Meccanica'], cic: ['moda', ' Retail', 'casa'], san: ['med', ' Salute', 'pharm'], uti: [' Energia', ' Servizi', 'luce'], imm: [' Immobiliare', ' Spazi', 'domus'], fin: [' Finanza', ' Credito', 'pay'], ene: [' Energie', 'petrol', ' Risorse'], mat: ['chim', ' Metalli', 'pack'], tel: [' Media', 'com', ' Reti'] }[secK(t)]; return A[Math.floor(hu(s ^ 0x77A1, id, 1) * A.length)] + B[Math.floor(hu(s ^ 0x77A1, id, 2) * 3)]; };
  GP.peDeals = function (first) { const x = this.p.pe, F = this.peFund(), max = Math.min(7, 3 + Math.floor(x.team / 2)); x.deals = x.deals.filter(d => d.exp > this.w.day); const add = first ? 3 : Math.min(2, max - x.deals.length); for (let i = 0; i < add && x.deals.length < max; i++) x.deals.push(this.peNewDeal(F)); };
  GP.peAsk = function (D) { return D.ask * D.eb * (D.dd && D.hid ? 1 - .75 * D.hid : 1); };
  GP.peDdCost = function (D) { return Math.round((60000 + .005 * D.ask * D.eb) / 1000) * 1000; };
  GP.peDd = function (id) { const x = this.p.pe, D = x.deals.find(d => d.id === id); if (!D) return { ok: false, msg: 'Occasione non più disponibile' }; if (D.dd) return { ok: false, msg: 'Conti già verificati' }; const k = this.peDdCost(D); if (x.cash < k) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + E0(k) }; x.cash -= k; x.acc.cost += k; D.dd = 1; this.dirty = true; return { ok: true, hid: D.hid }; };

  /* ---------- un mese di un'azienda (usato dal gioco e dalle previsioni) ---------- */
  const levOn = k => k.pl.filter(z => z.pr < 1);
  const step = (K, e) => { // e: { dem, nz (scossa sull'EBITDA), team (velocità) }
    let g = K.gr + (e.gx || 0), cost = 0; const sp = (.62 + .0055 * K.ceo) * (e.sp || 1), n = levOn(K).length;
    for (const z of K.pl) {
      if (z.pr >= 1) continue; const L = M.PE_LEV[z.k], dp = Math.min(1 - z.pr, sp / L.mo * (n > 2 ? 2 / n : 1)), q = z.q; z.pr += dp; cost += L.c * K.eb0 * dp;
      if (z.k === 'eff') K.eb *= 1 + K.up * q * dp; else if (z.k === 'ris') K.eb += (K.ebn - K.eb0) * q * dp; if (L.eb) K.eb *= 1 + L.eb * q * dp; if (L.gr) g += L.gr * q; if (L.mu) K.fx += L.mu * q * dp / 8; if (L.add) { const a = K.eb0 * L.add * q * dp; K.eb += a; cost += a * 5.4; }
    }
    K.eb *= 1 + g / 12 + (e.nz || 0); K.eb = Math.max(K.eb0 * .04, K.eb); const ef = K.eb * e.dem, it = K.debt * K.r / 1200, cf = ef / 12 * .55 - it * .78 - cost; K.cash += cf; const buf = ef * .08;
    if (K.cash > buf && K.debt > 0) { const py = Math.min(K.debt, (K.cash - buf) * .85); K.cash -= py; K.debt -= py; } if (K.cash < 0) { K.debt += -K.cash; K.cash = 0; } K.ef = ef; K.it = it; return K;
  };
  GP.peEv = function (K) { return Math.max(.2 * K.eb0, K.ef === undefined ? K.eb * this.peDem(K.t) : .5 * K.ef + .5 * K.eb * Math.min(1.05, this.peDem(K.t))) * Math.max(2.5, this.peMult(K.t) * (K.ff + K.fx)); };
  GP.peEq = function (K) { return Math.max(0, this.peEv(K) - K.debt + K.cash); };
  const mkK = (g, D, px, lev, plan) => { const ev = px * D.eb, debt = Math.min(lev * D.eb, .75 * ev), eb = D.eb * (1 - D.hid), S = D.sit; return { t: D.t, sit: S, n: D.n, eb, eb0: eb, ebn: Math.max(eb, D.ebn * (1 - D.hid)), up: D.up, gr: D.gr, ff: D.ff, fx: 0, ceo: D.ceo, debt, r: g.peRate(debt / Math.max(1, D.eb)), cash: eb * .08, eq: ev - debt + eb * .08 + ev * .02, ev0: ev, px, pl: (plan || []).map(k => ({ k, pr: 0, q: 1 })) }; };
  GP.peProj = function (K0, yrs, s) { // proiezione pura: s = -1 prudente, 0 normale, 1 buona
    const K = Object.assign({}, K0, { pl: K0.pl.map(z => Object.assign({}, z, { q: z.q === 1 ? [.55, .9, 1.1][s + 1] : z.q })) }), d0 = this.peDem(K.t), mu = this.peMult(K.t); for (let i = 0; i < yrs * 12; i++) { const a = Math.min(1, i / 18), dem = d0 + (1 - d0) * a; step(K, { dem: dem * [.95, 1, 1.01][s + 1], gx: [-.035, 0, .025][s + 1], nz: 0, sp: 1 }); } const ev = K.ef * Math.max(2.5, mu * (K.ff + K.fx) * [.9, 1, 1.08][s + 1]), eq = Math.max(0, ev * .98 - K.debt + K.cash); return { eq, K, ev, lost: K.debt > ev * .95 };
  };
  const irrOf = (m, y) => m <= 0 ? -1 : Math.pow(m, 1 / y) - 1;
  GP.pePlanBest = function (D, K) { // le due leve più adatte (puro)
    const c = K || mkK(this, D, D.ask, Math.min(3, this.peMaxLev(D)), []), A = this.peLevs(c); let b = null; const T = pl => this.peProj(Object.assign({}, c, { pl: c.pl.concat(pl.map(k => ({ k, pr: 0, q: 1 }))) }), 5, 0).eq; for (let i = 0; i < A.length; i++) for (let j = i; j < A.length; j++) { const pl = i === j ? [A[i]] : [A[i], A[j]], v = T(pl); if (!b || v > b.v) b = { v, pl }; } return b ? b.pl : [];
  };
  GP.peLevs = function (K) { return Object.keys(M.PE_LEV).filter(k => !K.pl.some(z => z.k === k) && (k !== 'ris' || K.sit === 'cri') && !(k === 'eff' && K.up < .02)); };
  /* offerta: prezzo rispetto alla richiesta, debito in multipli di EBITDA (puro) */
  GP.peQuote = function (D, x, lev, plan) {
    const px = this.peAsk(D) / D.eb * x, k0 = D.dd ? D : Object.assign({}, D, { hid: 0 }), K = mkK(this, k0, px, lev, plan || []), P = this.p.pe, n = D.riv, u = (x - 1) * 20 + 1.05 - .5 * n + (P.rep - 45) / 55, win = 1 / (1 + Math.exp(-u)), R = [-1, 0, 1].map(s => { const y = this.peProj(K, 5, s), mo = y.eq / K.eq; return { moic: mo, irr: irrOf(mo, 5), lost: y.lost }; });
    const cov = K.debt > 0 ? K.eb * this.peDem(D.t) / Math.max(1, K.debt * K.r / 100) : null; return { px, ev: px * D.eb, debt: K.debt, eq: K.eq, rate: K.r, cov, win, low: R[0], base: R[1], high: R[2], K };
  };
  GP.peBid = function (id, x, lev, plan) {
    const P = this.p.pe, D = P.deals.find(d => d.id === id), F = this.peFund(); if (!D) return { ok: false, msg: 'Occasione non più disponibile' }; if (!F) return { ok: false, msg: 'Nessun fondo con soldi da investire: raccogline uno nuovo' }; x = clp(x, .7, 1.3); lev = clp(lev, 0, this.peMaxLev(D)); plan = (plan || []).slice(0, 2);
    const q = this.peQuote(D, x, lev, plan); if (q.eq > this.peFree(F)) return { ok: false, msg: 'Il ' + F.n + ' ha solo ' + BG(this.peFree(F)) + ' da investire e ne servono ' + BG(q.eq) }; if (q.eq > .3 * F.size) return { ok: false, msg: 'Troppo per una sola azienda: il limite è il 30% del fondo' }; const act = P.funds.reduce((s, f) => s + f.co.length, 0); if (act >= P.team * 2) return { ok: false, msg: 'La squadra segue già ' + act + ' aziende: assumi altri professionisti' }; const mine = q.eq * F.gp; if (P.cash < mine) return { ok: false, msg: 'La tua quota è ' + BG(mine) + ' e la società ha solo ' + BG(P.cash) };
    const fee = Math.round(q.ev * .0015); P.cash -= fee; P.acc.cost += fee; P.deals = P.deals.filter(d => d !== D); if (sd(this, id, 50) > q.win) { const w = RIV[Math.floor(sd(this, id, 51) * RIV.length)]; sayP(this, w + ' offre di più e si prende ' + D.n, 'dn'); return { ok: true, won: false, by: w }; }
    const K = mkK(this, D, q.px, lev, plan); K.id = P.kid++; K.d0 = this.w.day; K.h = []; K.brk = 0; K.ir0 = +q.base.irr.toFixed(3); for (const z of K.pl) z.q = this.peLuck(K, z.k); this.peCall(F, K.eq); F.co.push(K); sayP(this, 'acquistata ' + K.n + ' per ' + BG(q.ev) + ', di cui ' + BG(K.debt) + ' a debito', 'up'); return { ok: true, won: true, K };
  };
  GP.peLuck = function (K, k) { return +clp((k === 'ris' ? .7 : k === 'est' ? .8 : .9) + (k === 'ris' ? .42 : k === 'est' ? .4 : .22) * sn(this, K.id * 13 + k.charCodeAt(0) * 7 + k.charCodeAt(1), 60) + .004 * (K.ceo - 55) + .012 * Math.min(4, this.p.pe.team / Math.max(1, this.peN())), k === 'ris' ? -.4 : .1, 1.5).toFixed(3); };
  GP.peN = function () { return this.p.pe.funds.reduce((s, f) => s + f.co.length, 0); };
  /* ---------- soldi del fondo: richiami e distribuzioni ---------- */
  GP.peCall = function (F, x) { const P = this.p.pe, mine = x * F.gp; P.cash -= mine; P.acc.own -= mine; F.called += x; F.lp += x - mine; F.lpCalled += x - mine; F.cf.push([this.w.day, -(x - mine)]); };
  GP.peDist = function (F, x) { // prima gli investitori riprendono capitale + 8% l'anno, poi tu recuperi fino al 20%, poi 80/20
    const P = this.p.pe; if (!(x > 0)) return 0; const mine = x * F.gp; let r = x - mine, lp = 0, gp = 0; P.cash += mine; P.acc.own += mine; F.dist += x; const a = Math.min(r, F.lp); F.lp -= a; r -= a; lp += a;
    if (r > 0) { const pf = Math.max(0, F.lpPaid + lp - F.lpCalled), tg = Math.max(0, pf * CAR / (1 - CAR) - F.car), c = Math.min(r, tg); gp += c; r -= c; gp += r * CAR; lp += r * (1 - CAR); } F.lpPaid += lp; F.car += gp; P.cash += gp; P.acc.car += gp; F.cf.push([this.w.day, lp]); return gp;
  };
  /* parte di guadagno che ti spetterebbe vendendo tutto oggi (puro) */
  GP.peCarry = function (F, x) { let r = (x === undefined ? this.peNav(F) : x) * (1 - F.gp) - F.lp; if (r <= 0) return 0; const pf = Math.max(0, F.lpPaid + F.lp - F.lpCalled), c = Math.min(r, Math.max(0, pf * CAR / (1 - CAR) - F.car)); return c + (r - c) * CAR; };
  GP.peNav = function (F) { return F.co.reduce((s, K) => s + this.peEq(K) * (K.ipo ? K.ipo.q : 1), 0); }; /* di un'azienda già in Borsa conta la quota rimasta */
  GP.peKpi = function (F) { // rendimento per gli investitori, al netto di commissioni e della tua parte
    const nv = this.peNav(F), lpN = Math.max(0, nv * (1 - F.gp) - this.peCarry(F, nv)), cf = F.cf.concat([[this.w.day, lpN]]), f = r => cf.reduce((s, c) => s + c[1] / Math.pow(1 + r, (c[0] - F.d0) / YR), 0); let irr = null; if (this.w.day - F.d0 > 200 && F.lpCalled > 0) { let a = -.95, b = 2.5; if (f(a) * f(b) < 0) { for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (f(a) * f(c) <= 0) b = c; else a = c; } irr = (a + b) / 2; } }
    return { nav: nv, tvpi: F.lpCalled > 0 ? (F.lpPaid + lpN) / F.lpCalled : null, dpi: F.lpCalled > 0 ? F.lpPaid / F.lpCalled : null, irr, lpN, mk: F.ix0 > 0 ? Math.pow(this.w.PX[this.w.E_WORLD] / F.ix0, YR / Math.max(120, this.w.day - F.d0)) - 1 : null };
  };
  GP.peValue = function () { const x = this.p.pe; if (!x || x.shut) return 0; let v = x.cash; for (const F of x.funds) if (!F.end) { const n = this.peNav(F); v += n * F.gp + .8 * this.peCarry(F, n); } return v; };

  /* ---------- gestire le aziende ---------- */
  GP.peCo = function (kid) { for (const F of this.p.pe.funds) for (const K of F.co) if (K.id === kid) return { F, K }; return null; };
  GP.peAddLev = function (kid, k) { const o = this.peCo(kid); if (!o) return { ok: false, msg: 'Azienda non trovata' }; if (o.K.sell || o.K.ipo) return { ok: false, msg: 'La vendita è in corso' }; if (!this.peLevs(o.K).includes(k)) return { ok: false, msg: 'Leva già usata o non adatta' }; if (levOn(o.K).length >= 2) return { ok: false, msg: 'Al massimo due progetti insieme: aspetta che ne finisca uno' }; o.K.pl.push({ k, pr: 0, q: this.peLuck(o.K, k) }); this.dirty = true; return { ok: true }; };
  GP.peNewCeo = function (kid) { const o = this.peCo(kid); if (!o) return { ok: false, msg: 'Azienda non trovata' }; const K = o.K, d = this.w.day; if (K.cd && d - K.cd < 252) return { ok: false, msg: 'Hai cambiato la guida da meno di un anno' }; const cost = Math.round(.08 * K.eb0), q = Math.round(clp(64 + 13 * sn(this, K.id * 7 + Math.floor(d / 63), 70) + this.p.pe.rep / 12, 35, 96)); K.cash -= cost; K.cd = d; const o0 = K.ceo; K.ceo = q; this.dirty = true; return { ok: true, q, old: o0 }; };
  GP.peInject = function (kid, x) { const o = this.peCo(kid); if (!o) return { ok: false, msg: 'Azienda non trovata' }; if (!(x > 0)) return { ok: false, msg: 'Importo non valido' }; const { F, K } = o, fr = Math.max(0, F.size * 1.1 - F.called); if (x > fr) return { ok: false, msg: 'Il fondo può versare al massimo ' + BG(fr) }; if (this.p.pe.cash < x * F.gp) return { ok: false, msg: 'La tua quota è ' + BG(x * F.gp) + ': la società non ha cassa' }; this.peCall(F, x); K.eq += x; K.inj = (K.inj || 0) + x; const p = Math.min(K.debt, x); K.debt -= p; K.cash += x - p; K.brk = 0; this.dirty = true; return { ok: true }; };
  GP.peInjNeed = function (K) { return Math.max(0, Math.round((K.debt - 4.2 * Math.max(.1 * K.eb0, K.ef || K.eb)) / 1e5) * 1e5); };
  GP.peRecap = function (kid) { const o = this.peCo(kid); if (!o) return { ok: false, msg: 'Azienda non trovata' }; const { F, K } = o; if (K.sell || K.ipo) return { ok: false, msg: 'La vendita è in corso' }; if (this.w.day - K.d0 < 378) return { ok: false, msg: 'Serve almeno un anno e mezzo di conti' }; const mx = Math.min(4.5, this.peMaxLev({ sit: K.sit === 'cri' ? '' : K.sit }) - .5), x = Math.round((mx * K.ef - K.debt) / 1e5) * 1e5; if (!(x > .08 * K.eq)) return { ok: false, msg: 'Le banche non prestano altro: il debito è già alto rispetto ai guadagni' }; K.debt += x; K.r = this.peRate(mx); K.back = (K.back || 0) + x; this.peDist(F, x * .985); sayP(this, K.n + ' prende ' + BG(x) + ' di nuovo debito e li restituisce al fondo', 'mid'); return { ok: true, x }; };
  /* uscite: valore previsto (puro) e avvio */
  GP.peExits = function (K) {
    const v = this.peEq(K), ev = this.peEv(K), age = (this.w.day - K.d0) / YR, reg = this.w.reg, g = K.eb / K.eb0, out = [];
    out.push({ k: 'fin', n: 'Vendi a un altro fondo', d: 'Veloce e quasi sicura.', f: .965, sd: .035, mo: 2, p: reg === 2 ? .8 : .95, ok: age >= .5 }); out.push({ k: 'ind', n: 'Vendi a un gruppo industriale', d: 'Paga di più per le sinergie, ma può tirarsi indietro.', f: 1.035 + .03 * (K.fx > .05 ? 1 : 0), sd: .06, mo: 4, p: clp(.5 + .12 * (g - 1) + (K.ceo - 50) / 250 - (reg === 2 ? .2 : 0), .2, .85), ok: age >= 1 });
    out.push({ k: 'ipo', n: 'Quota in Borsa', d: 'Vendi il 45% subito e il resto in un anno, ai prezzi del mercato.', f: 1.07, sd: .06, mo: 5, p: reg === 2 ? .15 : .8, ok: age >= 1.5 && ev >= 6e7 && K.debt < 4 * (K.ef || K.eb), why: ev < 6e7 ? 'serve un valore di almeno 60 milioni' : age < 1.5 ? 'serve almeno un anno e mezzo' : 'prima riduci il debito' });
    for (const x of out) { x.eq = Math.max(0, ev * x.f - K.debt + K.cash); x.moic = ((K.back || 0) + x.eq) / K.eq; } return { v, ev, out };
  };
  GP.peSell = function (kid, k) { const o = this.peCo(kid); if (!o) return { ok: false, msg: 'Azienda non trovata' }; const K = o.K; if (K.sell || K.ipo) return { ok: false, msg: 'Vendita già in corso' }; const x = this.peExits(K).out.find(z => z.k === k); if (!x || !x.ok) return { ok: false, msg: x && x.why ? 'Non ancora possibile: ' + x.why : 'Aspetta ancora qualche mese' }; K.sell = { k, d1: this.w.day + x.mo * 21, n: (K.sn = (K.sn || 0) + 1) }; this.dirty = true; return { ok: true, mo: x.mo }; };
  GP.peSellStop = function (kid) { const o = this.peCo(kid); if (!o || !o.K.sell) return { ok: false, msg: 'Nessuna vendita in corso' }; delete o.K.sell; this.dirty = true; return { ok: true }; };
  const close = (g, F, K, eq, how) => { const P = g.p.pe; F.co = F.co.filter(z => z !== K); g.peDist(F, eq); const out = eq + (K.back || 0) + (K.ipoGot || 0), mo = out / K.eq, y = Math.max(.25, (g.w.day - K.d0) / YR), ir = irrOf(mo, y), rc = { id: K.id, n: K.n, t: K.t, sit: K.sit, eq: K.eq, out, moic: +mo.toFixed(3), y: +y.toFixed(2), irr: +ir.toFixed(4), ir0: K.ir0, how, d: g.w.day }; F.ex.push(rc); P.done.push(rc); if (P.done.length > 60) P.done.shift(); P.rep = clp(P.rep + clp((mo - 1.75) * 5, -9, 8) * clp(K.eq / (F.size * .12), .4, 1.3), 3, 99); return rc; };
  const doSell = (g, F, K) => {
    const s = K.sell, x = g.peExits(K).out.find(z => z.k === s.k), u = sd(g, K.id * 17 + s.n, 80), z = sn(g, K.id * 17 + s.n, 81); delete K.sell; if (u > x.p) { sayP(g, K.n + ': ' + (s.k === 'ipo' ? 'quotazione rinviata, il mercato non è pronto' : 'nessuna offerta seria, la vendita salta'), 'dn'); return; }
    const ev = g.peEv(K) * (x.f + x.sd * z), eq = Math.max(0, ev - K.debt + K.cash); if (s.k === 'ipo') { const a = eq * .45; K.ipo = { q: .55, px: eq, k: 1, d1: g.w.day + 126 }; K.ipoGot = a; g.peDist(F, a * .97); sayP(g, K.n + ' debutta in Borsa a ' + BG(ev) + ': venduto il 45%', 'up'); return; }
    const rc = close(g, F, K, eq, s.k === 'fin' ? 'venduta a un altro fondo' : 'venduta a un gruppo industriale'); sayP(g, 'venduta ' + K.n + ' per ' + BG(ev) + ': ' + M.f.n1(rc.moic) + ' volte il capitale', rc.moic >= 1 ? 'up' : 'dn');
  };
  /* ---------- mese per mese ---------- */
  const coMo = (g, F, K, mo) => {
    const s = K.id * 1009 + mo, yr = Math.floor((g.w.day - K.d0) / YR), tr = .055 * sn(g, K.id * 19 + yr, 90), ev = sd(g, s, 91); let nz = .011 * sn(g, s, 92); if (ev < .0055) { nz -= .13; sayP(g, K.n + ': perso un cliente importante', 'dn'); } else if (ev < .0085) { nz -= .08; sayP(g, K.n + ': fermo in uno stabilimento', 'dn'); } else if (ev > .9925) { nz += .09; sayP(g, K.n + ': contratto importante firmato', 'up'); }
    step(K, { dem: g.peDem(K.t), nz, gx: tr + (K.lk === undefined ? K.lk = +(.04 * sn(g, K.id, 93)).toFixed(4) : K.lk), sp: clp(.82 + .09 * g.p.pe.team / Math.max(1, g.peN() / 2), .7, 1.15) }); K.h.push(Math.round(K.ef)); if (K.h.length > 60) K.h.shift();
    const lv = K.debt / Math.max(1, K.ef), cv = K.it > 0 ? K.ef / 12 / K.it : 99; K.brk = K.debt > 0 && (lv > Math.max(6.6, K.debt0 || 0) || cv < 1.25) ? K.brk + 1 : 0; if (K.brk === 1) sayP(g, K.n + ' non rispetta gli impegni con le banche: serve capitale o un rilancio', 'dn');
    if (K.brk >= 9 && lv > 7.2) { const rc = close(g, F, K, 0, 'presa dalle banche'); sayP(g, 'le banche si prendono ' + K.n + ': perso il capitale investito', 'dn'); return rc; }
    if (K.sell && g.w.day >= K.sell.d1) doSell(g, F, K); if (K.ipo && g.w.day >= K.ipo.d1) { const q = K.ipo.k === 1 ? .5 : 1, a = g.peEq(K) * K.ipo.q * q * .98; if (q < 1) { K.ipo.q *= .5; K.ipo.k = 2; K.ipo.d1 = g.w.day + 126; K.ipoGot += a; g.peDist(F, a); } else { const rc = close(g, F, K, a, 'quotata in Borsa'); sayP(g, 'vendute le ultime azioni di ' + K.n + ': ' + M.f.n1(rc.moic) + ' volte il capitale', 'up'); } }
  };
  GP.peMonth = function () {
    const P = this.p.pe, mo = Math.floor(this.w.day / 21), day = this.w.day; for (const F of P.funds) {
      if (F.end) continue; F.lp *= Math.pow(1 + HUR, 1 / 12); const age = (day - F.d0) / YR, lpS = 1 - F.gp, inv = F.co.reduce((s, K) => s + K.eq, 0), fee = (age < 5 ? .02 * F.size * lpS : .018 * inv * lpS) / 12; const f2 = Math.min(fee, Math.max(0, F.size * 1.1 - F.called)); if (f2 > 0) { F.called += f2; F.lp += f2; F.lpCalled += f2; F.cf.push([day, -f2]); F.feeT += f2; P.cash += f2; P.acc.fee += f2; }
      for (const K of F.co.slice()) coMo(this, F, K, mo); if (age >= 10) for (const K of F.co.slice()) { const rc = close(this, F, K, this.peEq(K) * (K.ipo ? K.ipo.q : .85), 'venduta a fine fondo'); sayP(this, 'il ' + F.n + ' scade: ' + K.n + ' venduta in fretta', 'mid'); }
      if (!F.co.length && (age >= 5 || F.size - F.called < F.size * .06) && (F.ex.length || age >= 5)) { const k = this.peKpi(F); F.end = day; F.res = { irr: k.irr, tvpi: k.tvpi, mk: k.mk }; P.rep = clp(P.rep + (k.tvpi !== null ? clp((k.tvpi - 1.5) * 10, -10, 10) : -5), 3, 99); sayP(this, 'chiuso il ' + F.n + ': agli investitori ' + (k.tvpi ? M.f.n2(k.tvpi) + ' euro per ogni euro versato' : 'niente'), k.tvpi >= 1.3 ? 'up' : 'mid'); }
      if (F.cf.length > 90) { /* si uniscono i movimenti piccoli dello stesso semestre */ const A = []; for (const c of F.cf) { const l = A[A.length - 1]; if (l && c[1] < 0 && l[1] < 0 && c[0] - l[0] < 126 && Math.floor(c[0] / 126) === Math.floor(l[0] / 126)) l[1] += c[1]; else A.push(c.slice()); } F.cf = A; }
    }
    if (P.raise) raiseMo(this, P); const cost = this.peCostY() / 12; P.cash -= cost; P.acc.cost += cost; const pr = P.acc.fee + P.acc.car - P.acc.cost; if (pr > 0 && this.st.tax) { const tx = pr * TAXCO; P.cash -= tx; P.acc.tax = tx; }
    P.hist.push({ d: day, fee: Math.round(P.acc.fee), car: Math.round(P.acc.car), cost: Math.round(P.acc.cost), own: Math.round(P.acc.own), net: Math.round(pr - (P.acc.tax || 0)), v: Math.round(this.peValue()) }); if (P.hist.length > 60) P.hist.shift(); P.acc = { fee: 0, car: 0, cost: 0, own: 0 }; P.rep += (40 - P.rep) * .002; this.peDeals(); if (P.aut) this.peAuto();
    if (P.cash < 0) { P.neg++; if (P.neg === 1) sayP(this, 'la cassa della società è finita: versa capitale o riduci la squadra', 'dn'); if (P.neg >= 7) this.peShut('La società non paga più gli stipendi: gli investitori affidano i fondi a un altro gestore'); } else P.neg = 0;
  };
  GP.peShut = function (t) { const P = this.p.pe, own = P.funds.reduce((s, F) => s + (F.end ? 0 : this.peNav(F) * F.gp), 0), x = Math.max(0, P.cash + .7 * own); this.p.cash += x; P.got += x; P.shut = 1; P.d1 = this.w.day; /* la tua quota nei fondi viene ricomprata con uno sconto */ this.say(P.name + ': ' + t, 'dn'); this.dirty = true; };
  GP.peMove = function (x) { const P = this.p.pe, p = this.p; if (!this.peOn()) return { ok: false, msg: 'Nessuna società' }; if (x > 0) { if (p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= x; P.cash += x; P.invested += x; } else if (x < 0) { x = -x; const mx = this.peWd(); if (x > mx + 1) return { ok: false, msg: 'Puoi prelevare al massimo ' + E0(mx) + ': restano sei mesi di spese e la tua quota nei fondi' }; const back = Math.min(x, Math.max(0, P.invested - P.got)), g = x - back, tax = this.st.tax ? g * TAXDIV : 0; P.cash -= x; P.got += x; p.cash += x - tax; p.taxPaid += tax; } else return { ok: false, msg: 'Importo non valido' }; this.dirty = true; return { ok: true }; };
  GP.peClose = function () { // solo senza fondi aperti: la cassa torna a te
    const P = this.p.pe; if (!this.peOn()) return { ok: false, msg: 'Nessuna società' }; if (P.raise || P.funds.some(f => !f.end)) return { ok: false, msg: 'Prima chiudi i fondi: gli investitori contano su di te' }; if (P.cash < 0) return { ok: false, msg: 'Prima copri il debito di cassa' };
    const g = Math.max(0, P.cash - Math.max(0, P.invested - P.got)), tax = this.st.tax ? g * TAXCG : 0; this.p.cash += P.cash - tax; this.p.taxPaid += tax; P.got += P.cash; P.cash = 0; P.shut = 2; P.d1 = this.w.day; this.say(P.name + ': società chiusa', 'mid'); this.dirty = true; return { ok: true };
  };
  GP.peWd = function () { const P = this.p.pe, F = this.peFund(); return Math.max(0, P.cash - this.peCostY() / 2 - (F ? this.peFree(F) * F.gp * .6 : 0)); };
  GP.peTeam = function (n) { const P = this.p.pe; n = clp(P.team + n, 2, 40); if (n === P.team) return { ok: false, msg: n === 2 ? 'Servono almeno due professionisti' : 'Squadra già al massimo' }; if (n < P.team) { const k = 60000 * (this.w.cpi || 1) * (P.team - n); P.cash -= k; P.acc.cost += k; } P.team = n; this.dirty = true; return { ok: true }; };

  /* ---------- socio esperto: gestione autonoma ---------- */
  GP.peAuto = function () {
    const P = this.p.pe, F = this.peFund(); for (const f of P.funds) for (const K of f.co) {
      if (K.sell || K.ipo) continue; if (K.ceo < 48 && this.w.day - (K.cd || 0) > 300) this.peNewCeo(K.id); if (levOn(K).length < 2 && this.w.day - K.d0 < 5 * YR) { const c = this.pePlanBest(null, K); if (c.length) this.peAddLev(K.id, c[0]); }
      if (K.brk >= 3) { const x = this.peInjNeed(K), v = this.peEq(K); if (x > 0 && v > x * .4 && x < .1 * f.size) this.peInject(K.id, x); } const age = (this.w.day - K.d0) / YR, v0 = this.peEq(K), v2 = age > 2.5 ? this.peProj(K, 2, 0).eq : 0; if (age > 2.5 && (Math.pow(v2 / Math.max(1, v0), .5) - 1 < .15 || age > 6) || (this.w.day - f.d0) / YR > 8.6) { const X = this.peExits(K).out.filter(z => z.ok).sort((a, b) => b.p * b.moic - a.p * a.moic)[0]; if (X) this.peSell(K.id, (this.w.day - f.d0) / YR > 9 ? 'fin' : X.k); }
    }
    if (F && this.peN() < P.team * 2) for (const D of P.deals.slice()) { const pl = this.pePlanBest(D), lv = Math.min(3, this.peMaxLev(D)), q = this.peQuote(D, 1, lv, pl); if (q.base.irr < .17 || q.eq > Math.min(.25 * F.size, this.peFree(F)) || q.eq * F.gp > P.cash) continue; if (!D.dd) { if (!this.peDd(D.id).ok) continue; const q2 = this.peQuote(D, 1, lv, pl); if (q2.base.irr < .16) continue; } this.peBid(D.id, q.base.irr > .24 ? 1.04 : 1, lv, pl); break; }
    if (!this.peRaiseCan() && P.cash > this.peCostY() * .6) { const s = this.pePot('gen'); if (s >= 2e7) this.peRaise(Math.round(s * .95 / 1e6) * 1e6, .03, 'gen'); } const need = Math.ceil(this.peN() / 2) + 1; if (P.team < need && P.hist.length > 6) this.peTeam(1);
  };
  /* consigli (puro) */
  GP.peAdvice = function () {
    const P = this.p.pe, A = [], F = this.peFund(), add = (sev, t) => A.push({ sev, t }); if (P.cash < this.peCostY() / 4) add(2, 'La cassa copre meno di tre mesi di spese: versa capitale o riduci la squadra.'); if (!P.funds.some(f => !f.end) && !P.raise) add(2, 'Non hai un fondo: comincia una raccolta. Senza fondo ci sono solo spese.');
    else if (!this.peRaiseCan() && P.funds.length) add(1, 'Il fondo è quasi tutto investito: puoi cominciare la raccolta del prossimo.');
    for (const f of P.funds) for (const K of f.co) { const age = (this.w.day - K.d0) / YR; if (K.brk) add(2, K.n + ' è in difficoltà con le banche: ' + (K.brk >= 5 ? 'tra pochi mesi possono prendersela.' : 'versa capitale, cambia la guida o vendi.')); else if (!K.sell && !K.ipo) { if (!levOn(K).length && age < 4 && this.peLevs(K).length) add(1, K.n + ' non ha progetti in corso: scegli una leva.'); if (K.ceo < 45) add(1, K.n + ' è guidata male (bravura ' + K.ceo + '): cambia l\'amministratore delegato.'); if (age > 3) { const g = Math.pow(this.peProj(K, 2, 0).eq / Math.max(1, this.peEq(K)), .5) - 1; if (g < .12) add(1, K.n + ': da qui in poi crescerebbe solo del ' + M.f.pc(Math.max(0, g), 0) + ' l\'anno, conviene vendere.'); } } if ((this.w.day - f.d0) / YR > 8.5) add(1, 'Il ' + f.n + ' scade tra poco: vendi ' + K.n + ' prima della svendita finale.'); }
    if (F) { const g = P.deals.filter(D => this.peQuote(D, 1, Math.min(3, this.peMaxLev(D)), this.pePlanBest(D)).base.irr > .2).length; if (g) add(0, g === 1 ? 'Un\'occasione sembra molto conveniente al prezzo richiesto.' : g + ' occasioni sembrano molto convenienti al prezzo richiesto.'); } return A.sort((a, b) => b.sev - a.sev);
  };
  const ed = GP.entitiesDay; GP.entitiesDay = function () { ed.apply(this, arguments); const P = this.p.pe; if (P && !P.shut) { P.dm++; if (P.dm >= 21) { P.dm = 0; this.peMonth(); } } };
  const nw = GP.nwParts; GP.nwParts = function () { const r = nw.call(this), v = this.peValue(); if (v) { r.pe = v; r.total += v; } return r; };
  const rf = GP.renameFirm; GP.renameFirm = function (n) { const r = rf.call(this, n); if (r.ok && this.p.pe && this.st.role === 'private') this.p.pe.name = this.st.firm; return r; };
})();
