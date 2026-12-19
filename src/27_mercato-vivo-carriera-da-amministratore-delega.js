/* ============ Mercato Vivo — Carriera da Amministratore delegato ============
   Il giocatore (ruolo AD) dirige una società che appartiene agli azionisti: usa la stessa gestione delle imprese
   (prezzi, personale, sedi, debito), ma non può prelevare cassa, venderla o quotarla. Il CdA fissa ogni anno tre obiettivi
   (ricavi, margine, cassa); al giocatore arrivano stipendio mensile e bonus. Fiducia del CdA, promozioni, licenziamento.
   Stato in this.p.ceo; la società ha c.hired = true. */
(function () {
  const GP = M.Game.prototype, clp = (x, a, b) => Math.max(a, Math.min(b, x));
  const netOf = g => { const soc = Math.min(g, 120000) * .0919, t = g - soc; const irp = Math.min(t, 28000) * .23 + Math.max(0, Math.min(t, 50000) - 28000) * .35 + Math.max(0, t - 50000) * .43; return t - irp - t * .02; };
  M.ROLES.ceo = { n: 'Amministratore delegato', d: 'Il CdA ti affida una società: raggiungi gli obiettivi, guadagna stipendio e bonus, fai carriera.', cash: 30000 };
  M.CEOLV = [
    { n: 'AD di una piccola impresa', types: [0, 3, 9, 1, 7], sites: 1, sal: 45000 },
    { n: 'AD di un\'azienda media', types: [2, 7, 8, 4, 1, 3, 0], sites: 4, sal: 90000 },
    { n: 'AD di un grande gruppo', types: [2, 7, 1, 3, 8, 0], sites: 10, sal: 170000 }
  ];
  const NM = ['Alba', 'Borgo', 'Cimosa', 'Delta', 'Eridano', 'Fenice', 'Garda', 'Helios', 'Ionica', 'Lario', 'Meridia', 'Nordica', 'Orobica', 'Polaris', 'Quadra', 'Rialto', 'Sirio', 'Tirreno', 'Umbra', 'Vesta'];
  GP.ceoCo = function () { const e = this.p.ceo; return e && e.cid ? this.p.companies.find(c => c.id === e.cid) : null; };
  GP.ceoMake = function (type, lv, name) {
    const T = M.CTYPES[type], L = M.CEOLV[lv], c = this.newCompany(type, name), sf = 1 + .65 * (Math.pow(L.sites, .9) - 1);
    c.sites = L.sites; c.emp = Math.ceil(.6 * T.mkt * sf / T.prod); c.mkt = Math.round(c.mkt * sf / 100) * 100; c.rnd = Math.round(c.rnd * sf / 100) * 100;
    c.book = c.book0 = Math.round(T.start * L.sites * (1 + .05 * (L.sites - 1))); c.quality = 45 + 6 * lv; c.brand = 20 + 12 * lv; c.invested = 0; c.hired = true; c.born = this.w.day - 252;
    c.debt = lv ? Math.round(c.book * .15 / 1000) * 1000 : 0;
    this.refreshCompany(c); const m = c.m; c.cash = Math.max(20000, Math.round((m.sal + m.rent + c.mkt + c.rnd + m.varc) * 3 / 1000) * 1000);
    this.p.companies.push(c); this.refreshCompany(c); return c;
  };
  GP.ceoOfferGen = function (lvMax, n, promo) {
    const w = this.w, r = this.rng, out = [];
    for (let i = 0; i < n; i++) {
      const lv = promo ? Math.min(2, lvMax) : clp(lvMax - (r.u() < .55 ? 0 : 1), 0, 2), L = M.CEOLV[lv], type = L.types[r.i(L.types.length)], T = M.CTYPES[type];
      const u = r.u(), prof = u < .2 ? 'crisi' : u < .4 ? 'crescita' : 'sana', sf = 1 + .65 * (Math.pow(L.sites, .9) - 1), sal = Math.round(L.sal * w.cpi * r.r(.95, 1.18) * (prof === 'crisi' ? 1.2 : 1) * Math.max(.7, 1 - .07 * (this.p.ceo.fires || 0)) / 500) * 500;
      out.push({ id: (this.p.ceo.oid = (this.p.ceo.oid || 0) + 1), lv, type, name: NM[r.i(NM.length)] + ' ' + T.n.split(' ')[0], sal, prof, sb: prof === 'crisi' ? Math.round(sal * .15 / 500) * 500 : 0, emp: Math.ceil(.6 * T.mkt * sf / T.prod), sites: L.sites, exp: w.day + 126, promo: !!promo });
    }
    return out;
  };
  GP.ceoMandate = function (c) {
    const e = this.p.ceo, h = c.hist.slice(-12), m = c.m || this.companyMetrics(c);
    let rev = 0, eb = 0; for (const x of h) { rev += x.rev; eb += x.eb; } if (h.length < 6) { rev = m.rev * 12; eb = m.ebitda * 12; }
    const mg0 = rev > 0 ? eb / rev : 0;
    if (e.nextStrat) { e.strat = e.nextStrat; e.nextStrat = null; } const S = e.strat || 'bal';
    const gr = (S === 'gro' ? .12 + .01 * e.lv : S === 'eff' ? .03 : .07 + .01 * e.lv) + (e.prof === 'crescita' ? .03 : e.prof === 'crisi' ? -.02 : 0), mg = S === 'gro' ? mg0 - .005 : S === 'eff' ? mg0 + .02 : mg0 + .012;
    e.obj = { d0: this.w.day, rev0: rev, rev: Math.round(rev * (1 + gr) / 1000) * 1000, mg: Math.round(clp(mg, .05, .4) * 1000) / 1000, low: 0, n: 0, s: S };
  };
  GP.ceoSetup = function (type, lv, name, sal, keepTrust, prof) {
    const e = this.p.ceo, w = this.w; const c = this.ceoMake(type, lv, name);
    if (prof === 'crisi') { c.quality -= 9; c.brand -= 8; c.cash = Math.round(c.cash * .6 / 1000) * 1000; c.debt += Math.round(c.book * .12 / 1000) * 1000; } else if (prof === 'crescita') { c.quality += 5; c.brand += 5; }
    e.prof = prof || 'sana'; e.riv = null;
    Object.assign(e, { cid: c.id, lv, sal, since: w.day, status: 'ok', offers: [], rev0: 0, sal0: 0, trust: keepTrust != null ? keepTrust : 58 }); this.ceoMandate(c); this.dirty = true; return c;
  };
  GP.ceoInit = function () {
    const r = this.rng, L = M.CEOLV[0], type = L.types[r.i(L.types.length)], T = M.CTYPES[type];
    this.p.ceo = { status: 'ok', hist: [], earned: 0, bonusTot: 0, years: 0, lv: 0, offers: [] };
    const c = this.ceoSetup(type, 0, NM[r.i(NM.length)] + ' ' + T.n.split(' ')[0], Math.round(L.sal * this.w.cpi / 500) * 500);
    this.say('Sei il nuovo amministratore delegato di ' + c.name + '. Il CdA si aspetta ricavi in crescita e margini solidi.', 'up');
  };
  GP.ceoCLog = function (t, tone) { const e = this.p.ceo; if (e && e.hist) { e.hist.unshift({ d: this.w.day, t }); if (e.hist.length > 30) e.hist.length = 30; } this.say(t, tone || 'mid'); };
  GP.ceoFired = function (why) {
    const e = this.p.ceo, w = this.w, c = this.ceoCo(); if (c) this.p.companies = this.p.companies.filter(x => x !== c);
    const sev = netOf(e.sal) / 12 * 3; this.p.cash += sev; e.earned += sev; e.cid = 0; e.status = 'cerca'; e.trust = 0; e.lv = Math.max(0, e.lv - (e.lv >= 2 ? 1 : 0));
    e.fires = (e.fires || 0) + 1; e.offers = []; e.next = w.day + 84;
    this.ceoCLog('Il CdA ti revoca l\'incarico (' + why + '). Liquidazione netta: ' + M.f.eur(sev), 'dn');
  };
  GP.ceoAccept = function (id) {
    const e = this.p.ceo, o = (e.offers || []).find(x => x.id === id); if (!e || !o || o.exp < this.w.day) return { ok: false, msg: 'Offerta scaduta' };
    const old = this.ceoCo(); if (old) this.p.companies = this.p.companies.filter(x => x !== old);
    const c = this.ceoSetup(o.type, o.lv, o.name, o.sal, o.promo ? 62 : Math.max(35, 55 - 7 * (e.fires || 0)), o.prof); if (o.sb) { const nb = netOf(o.sb); this.p.cash += nb; e.earned += nb; this.ceoCLog('Premio di ingaggio netto ' + M.f.eur(nb) + ' per il rilancio', 'up'); } this.ceoCLog('Accetti l\'incarico di AD di ' + c.name + ' (' + M.CEOLV[o.lv].n + ', ' + M.f.eur(o.sal) + ' lordi l\'anno)', 'up'); return { ok: true };
  };
  GP.ceoRes = function (c) { const m = c.m || this.companyMetrics(c); return 2 * (m.sal + m.rent + c.mkt + c.rnd); };
  GP.ceoEval = function (c) {
    const e = this.p.ceo, o = e.obj, h = c.hist.slice(-12); let rev = 0, eb = 0; for (const x of h) { rev += x.rev; eb += x.eb; }
    const mg = rev > 0 ? eb / rev : 0, ok = [rev >= o.rev, mg >= o.mg, o.low <= 1], n = ok.filter(Boolean).length;
    const bon = e.sal * [0, .08, .25, .45][n] * (o.s === 'gro' ? 1.2 : o.s === 'eff' ? 1.05 : 1) * (e.prof === 'crisi' ? 1.3 : 1) * (o.po === 'amb' ? 1.25 : o.po === 'pru' ? .8 : 1), net = bon > 0 ? netOf(e.sal + bon) - netOf(e.sal) : 0; this.p.cash += net; e.bonusTot += net; e.earned += net; e.years++;
    if (!e.rev0) { e.rev0 = Math.max(1, rev); e.sal0 = e.sal; } else { const ns = Math.round(e.sal0 * clp(Math.sqrt(rev / e.rev0), .85, 1.8) / 500) * 500; if (Math.abs(ns / e.sal - 1) >= .03) { this.ceoCLog('Il CdA adegua il tuo compenso ai ricavi: ' + M.f.eur(ns) + ' lordi l\'anno (era ' + M.f.eur(e.sal) + ')', ns > e.sal ? 'up' : 'dn'); e.sal = ns; } }
    { const rg = this.ceoRivMed(), pg = o.rev0 > 0 ? rev / o.rev0 - 1 : 0; if (rg !== null) { if (pg > rg + .02) { e.trust = clp(e.trust + 2, 0, 100); this.ceoCLog('Cresci più dei concorrenti del settore (' + M.f.pc(pg, 1) + ' contro ' + M.f.pc(rg, 1) + ' di mediana)', 'up'); } else if (pg < rg - .03) { e.trust = clp(e.trust - 2, 0, 100); this.ceoCLog('Cresci meno dei concorrenti del settore (' + M.f.pc(pg, 1) + ' contro ' + M.f.pc(rg, 1) + ' di mediana)', 'dn'); } } }
    e.trust = clp(e.trust + [-9, -2, 5, 10][n], 0, 100);
    this.ceoCLog('Bilancio dell\'anno: ricavi ' + M.f.big(rev) + (ok[0] ? ' ✓' : ' ✗') + ', margine ' + M.f.pc(mg, 1) + (ok[1] ? ' ✓' : ' ✗') + ', cassa ' + (ok[2] ? '✓' : '✗') + '. ' + (net > 0 ? 'Bonus netto ' + M.f.eur(net) : 'Nessun bonus'), n >= 2 ? 'up' : 'dn');
    if (e.trust >= 72 && n >= 2 && e.lv < 2 && this.w.day - e.since >= 504 + 252 * e.lv && !(e.offers || []).length) { e.offers = this.ceoOfferGen(e.lv + 1, 1, true); this.ceoCLog('Il CdA di un gruppo più grande ti propone un incarico: guarda le offerte nella scheda Imprese', 'up'); }
    else if (e.offers) e.offers = e.offers.filter(x => x.exp >= this.w.day);
    this.ceoMandate(c);
  };
  GP.ceoStrat = function (s) { const e = this.p.ceo; if (!['gro', 'bal', 'eff'].includes(s)) return { ok: false, msg: 'Strategia non valida' }; e.nextStrat = s === (e.strat || 'bal') ? null : s; return { ok: true }; };
  const TEAM = { cfo: 'Direttore finanziario', coo: 'Direttore operativo', cmo: 'Direttore commerciale' };
  M.CEOTEAM = TEAM;
  GP.ceoTeamPay = function (c) { const m = c.m || this.companyMetrics(c), n = Object.values(c.team || {}).reduce((s, v) => s + (v ? 1 : 0), 0); return n * Math.max(1500 * this.w.cpi, .004 * m.rev); };
  GP.ceoTeam = function (k) {
    const c = this.ceoCo(); if (!c || !TEAM[k]) return { ok: false, msg: 'Non disponibile' }; c.team = c.team || { cfo: 0, coo: 0, cmo: 0 }; c.team[k] = c.team[k] ? 0 : 1;
    c.tp = this.ceoTeamPay(c); this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  /* decisioni proposte dal CdA: ogni scelta ha un effetto sulla società e sulla fiducia */
  const DEC = {
    taglio: { t: 'Il CdA chiede di ridurre i costi del personale del 5%.', o: [['Accetta il taglio', function (G, c, e) { const n = Math.max(1, Math.floor(c.emp * .05)); if (c.emp - n >= 1) c.emp -= n; c.quality = Math.max(5, c.quality - 1); e.trust += 3; return 'Tagliati ' + n + ' posti: costi giù, qualità −1.'; }], ['Rifiuta', function (G, c, e) { e.trust -= 4; return 'Il CdA non è soddisfatto.'; }]] },
    sede: { t: 'Si libera una sede ben piazzata: puoi aprirla a metà del prezzo normale.', o: [['Apri la sede', function (G, c, e) { const T = M.CTYPES[c.type], cost = Math.round(T.start * (1 + .1 * (c.sites - 1)) * .5 / 1000) * 1000; if (c.cash < cost * 1.5) { e.trust -= 1; return 'Cassa insufficiente: occasione persa.'; } c.cash -= cost; c.book += cost; c.book0 += cost; c.sites++; c.emp += Math.ceil(c.emp * .5 / c.sites) || 1; e.trust += 2; return 'Nuova sede aperta per ' + M.f.eur(cost) + '.'; }], ['Lascia perdere', function () { return 'Occasione lasciata.'; }]] },
    dividendo: { t: 'Gli azionisti chiedono un dividendo straordinario pari al 15% della cassa.', o: [['Paga il dividendo', function (G, c, e) { const d = Math.max(0, c.cash * .15); c.cash -= d; e.trust += 4; return 'Distribuiti ' + M.f.eur(d) + ' agli azionisti.'; }], ['Rifiuta e trattieni la cassa', function (G, c, e) { e.trust -= 3; return 'Gli azionisti protestano.'; }]] },
    prezzi: { t: 'Un concorrente ha tagliato i prezzi e ti sta togliendo clienti.', o: [['Abbassa i prezzi del 6%', function (G, c, e) { c.price *= .94; e.trust += 1; return 'Prezzi ridotti del 6%.'; }], ['Rilancia con tre mesi di marketing', function (G, c, e) { const x = c.mkt * 3; if (c.cash < x * 1.5) { e.trust -= 1; return 'Cassa insufficiente.'; } c.cash -= x; c.brand = Math.min(98, c.brand + 4); return 'Marchio rafforzato (+4), spesi ' + M.f.eur(x) + '.'; }]] },
    sindacato: { t: 'I sindacati chiedono un premio ai dipendenti.', o: [['Concedi il premio', function (G, c, e) { const T = M.CTYPES[c.type], x = Math.round(c.emp * T.sal * G.w.cpi * .5); c.cash -= x; e.trust += 1; return 'Premio da ' + M.f.eur(x) + ': clima sereno.'; }], ['Nega', function (G, c, e) { c.ev.strike = 1; e.trust -= 1; return 'Sciopero: capacità −20% per un mese.'; }]] }
  };
  GP.ceoDecSpec = function (id) { return DEC[id]; };
  GP.ceoDecide = function (i) {
    const e = this.p.ceo, c = this.ceoCo(), d = e && e.dec; if (!d || !c) return { ok: false, msg: 'Nessuna decisione' };
    const spec = DEC[d.id], fn = spec && spec.o[i]; if (!fn) return { ok: false, msg: 'Scelta non valida' };
    const msg = fn[1](this, c, e); e.trust = clp(e.trust, 0, 100); e.dec = null; this.refreshCompany(c); this.ceoCLog('Decisione del CdA — ' + fn[0] + '. ' + msg, 'mid'); return { ok: true };
  };
  GP.ceoDecMaybe = function (c) {
    const e = this.p.ceo, w = this.w, r = this.rng;
    if (e.dec && w.day >= e.dec.exp) { const d = e.dec; e.trust = clp(e.trust - 2, 0, 100); e.dec = null; this.ceoCLog('Non hai risposto in tempo al CdA: fiducia −2', 'dn'); }
    if (!e.dec && r.u() < .14) { const ks = Object.keys(DEC), k = ks[r.i(ks.length)]; e.dec = { id: k, exp: w.day + 42 }; this.say('Il CdA ti propone una decisione: apri la scheda Imprese', 'up'); }
  };
  const RFN = ['Marco', 'Giulia', 'Paolo', 'Elena', 'Stefano', 'Chiara', 'Luca', 'Anna', 'Davide', 'Sara', 'Andrea', 'Laura'], RSN = ['Ferri', 'Conti', 'Marini', 'Gallo', 'Costa', 'Fontana', 'Bianchi', 'Rinaldi', 'Moretti', 'Villa', 'Bruno', 'Sala'], RST = { gro: 'crescita', bal: 'equilibrata', eff: 'efficienza' };
  GP.ceoRivInit = function (c) {
    const e = this.p.ceo, r = this.rng, T = M.CTYPES[c.type], m = c.m || this.companyMetrics(c), base = Math.max(1, m.rev * 12), used = new Set([c.name]), L = [];
    for (let i = 0; i < 4; i++) { let n, q = 0; do { n = NM[r.i(NM.length)] + ' ' + T.n.split(' ')[0]; } while (used.has(n) && q++ < 20); used.add(n); L.push({ n, ceo: RFN[r.i(RFN.length)] + ' ' + RSN[r.i(RSN.length)], strat: ['gro', 'bal', 'eff'][r.i(3)], skill: r.r(.3, .9), rev: base * r.r(.6, 1.5), h: [], ev: '', since: this.w.day }); }
    e.riv = L; return L;
  };
  GP.ceoRivMonth = function (c) {
    const e = this.p.ceo, r = this.rng; if (!e.riv) this.ceoRivInit(c);
    for (const R of e.riv) {
      R.h.push(R.rev); if (R.h.length > 13) R.h.shift();
      const dr = (.05 + (R.skill - .5) * .1 + (R.strat === 'gro' ? .03 : R.strat === 'eff' ? -.01 : 0)) / 12 + r.nc() * .012; R.rev *= 1 + dr;
      if (this.w.day - R.since >= 252 && (this.w.day - R.since) % 252 < 21 && R.h.length >= 12) {
        const g = R.rev / R.h[0] - 1, u = r.u(); R.since = this.w.day - ((this.w.day - R.since) % 252) + 0;
        if (g < 0 && u < .3) { R.ceo = RFN[r.i(RFN.length)] + ' ' + RSN[r.i(RSN.length)]; R.skill = r.r(.35, .9); R.strat = ['gro', 'bal', 'eff'][r.i(3)]; R.ev = 'AD sostituito dopo un anno in calo'; }
        else if (g < 0) { R.strat = 'eff'; R.ev = 'Piano di tagli dopo un anno in calo'; }
        else if (g > .15) { R.strat = 'bal'; R.ev = 'Consolida dopo una forte crescita'; }
        else if (u < .15) { R.strat = ['gro', 'bal', 'eff'][r.i(3)]; R.ev = 'Cambia strategia'; }
        R.since = this.w.day;
      }
    }
    { const g = e.riv.filter(R => R.h.length >= 6).map(R => R.rev / R.h[0] - 1); if (g.length) { const av = g.reduce((a, b) => a + b, 0) / g.length, tgt = Math.max(.88, Math.min(1.06, 1 - 1.5 * (av - .05))); c.rivF = (c.rivF || 1) + .15 * (tgt - (c.rivF || 1)); } }
  };
  GP.ceoRivMed = function () { const e = this.p.ceo; if (!e.riv) return null; const g = e.riv.filter(R => R.h.length >= 12).map(R => R.rev / R.h[0] - 1).sort((a, b) => a - b); return g.length >= 2 ? g[g.length >> 1] : null; };
  GP.ceoMonth = function (c) {
    const e = this.p.ceo, w = this.w; if (!e || e.status !== 'ok' || e.cid !== c.id) return;
    const net = netOf(e.sal) / 12 * (w.ext >= 16 ? .3 : 1); this.p.cash += net; e.earned += net; if (c.team) c.tp = this.ceoTeamPay(c); this.ceoDecMaybe(c);
    const m = c.m || this.companyMetrics(c), o = e.obj, res = this.ceoRes(c); if (c.cash < res) o.low++; o.n++;
    let dt = 0; if (c.cash < 0) dt -= 2; else if (c.cash < res) dt -= .6; else dt += .15;
    dt += clp((m.margin - o.mg) * 8, -1.5, 1); dt += m.net < 0 ? -.5 : .15; e.trust = clp(e.trust + dt, 0, 100);
    this.ceoRivMonth(c);
    if (w.day - o.d0 >= 252) this.ceoEval(c);
    if (e.trust < 10 && w.day - e.since > 126) this.ceoFired('fiducia esaurita');
  };
  /* ---- aggancio al ciclo mensile e blocchi di proprietà ---- */
  const cm0 = GP.companyMonth; GP.companyMonth = function (c) {
    cm0.call(this, c); if (!c.hired || !this.p.ceo || this.p.ceo.cid !== c.id) return;
    if (!this.p.companies.includes(c)) { this.ceoFired('fallimento della società'); return; } this.ceoMonth(c);
  };
  const NO = 'Sei l\'amministratore delegato: la società appartiene agli azionisti';
  for (const k of ['withdrawCo', 'injectCo', 'sellCompany', 'setPayout', 'hireCeo', 'fireCeo', 'rightsIssue', 'ipo']) { const f = GP[k]; if (f) GP[k] = function (c) { if (c && c.hired) return { ok: false, msg: NO }; return f.apply(this, arguments); }; }
  const mc0 = GP.mergeCan; if (mc0) GP.mergeCan = function (a, b) { if ((a && a.hired) || (b && b.hired)) return false; return mc0.apply(this, arguments); };
  const ii0 = GP.ipoInfo; GP.ipoInfo = function (c) { if (c && c.hired) return { ok: false, why: NO }; return ii0.apply(this, arguments); };
  const sr0 = GP.setupRole; GP.setupRole = function () { sr0.call(this); if (this.st.role === 'ceo') { this.ceoInit(); this.p.nw0 = this.nw().total; this.p.peak = this.p.nw0; this.p.nwh = [Math.round(this.p.nw0)]; } };
  GP.ceoDay = function () { const e = this.p.ceo; if (!e || e.status !== 'cerca' || this.w.day % 21) return; e.offers = (e.offers || []).filter(o => o.exp >= this.w.day); if (!e.offers.length && this.w.day >= (e.next || 0)) { e.offers = this.ceoOfferGen(e.lv, 3, false); this.say('Nuove proposte da cacciatori di teste', 'up'); } };
})();

