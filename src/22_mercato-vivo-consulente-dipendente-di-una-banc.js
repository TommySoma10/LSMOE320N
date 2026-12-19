/* ============ Mercato Vivo — consulente DIPENDENTE di una banca / società (ext >= 18) ============
   Il giocatore (ruolo Consulente, "Entro come dipendente") fa colloqui, viene assunto da una banca o società,
   riceve un portafoglio clienti, uno stipendio, una quota dei ricavi e un bonus, e deve rispettare:
   - i prodotti che la banca vuole vendere (commissione di collocamento a carico del cliente, retrocessione al consulente)
   - gli obiettivi (campagne) della direzione
   Con buona reputazione arrivano offerte di altre società; in qualsiasi momento può aprire il proprio studio
   (i clienti più soddisfatti lo seguono). Lo stato è in this.p.adv.emp; senza questo oggetto il ruolo è quello di sempre. */
(function () {
  const GP = M.Game.prototype, clp = (x, a, b) => Math.max(a, Math.min(b, x));
  const NETK = .68, SETUP = 15000, SURCH = .008, RETRO = .0035;

  M.EMPATIER = [
    { n: 'sportello / filiale', sal: 30000, ass: 0, maxT: 2, pay: .06, need: 1, nq: 3 },
    { n: 'banca regionale', sal: 38000, ass: 1, maxT: 3, pay: .075, need: 2, nq: 3 },
    { n: 'banca nazionale', sal: 50000, ass: 1, maxT: 4, pay: .09, need: 3, nq: 4 },
    { n: 'private bank / grande gruppo', sal: 72000, ass: 2, maxT: 5, pay: .11, need: 4, nq: 5 }
  ];
  M.EMPALV = [
    { n: 'Consulente junior', sal: 1 },
    { n: 'Consulente', sal: 1.25 },
    { n: 'Private banker', sal: 1.6 },
    { n: 'Responsabile consulenza', sal: 2.1 }
  ];
  M.EMPAQ = [
    { q: 'Un cliente prudente, con obiettivo tra 2 anni, ti chiede dove mettere 50.000 €. Che cosa proponi?', o: ['Governativi a breve scadenza e monetario', 'Azionario dei mercati emergenti', 'Una quota importante di cripto'], c: 0 },
    { q: 'La banca ti chiede di collocare un suo fondo con costi alti. Che cosa fai prima di proporlo?', o: ['Lo propongo a tutti: è l’obiettivo del trimestre', 'Verifico che sia adatto al profilo e agli obiettivi del cliente', 'Non dico al cliente quanto costa'], c: 1 },
    { q: 'Che cosa significa "profilo di rischio" del cliente?', o: ['Quanto è disposto e in grado di sopportare perdite', 'Quanto guadagna ogni anno', 'Il numero di prodotti che possiede'], c: 0 },
    { q: 'Un cliente vuole mettere il 60% del patrimonio in un solo titolo. Il tuo comportamento corretto è…', o: ['Eseguire: il cliente comanda', 'Spiegare il rischio di concentrazione e proporre diversificazione', 'Comprare lo stesso titolo per te'], c: 1 },
    { q: 'Quale costo pesa di più sul rendimento in 20 anni?', o: ['Un costo totale annuo dell’1,8% contro lo 0,4%', 'Una commissione una tantum dello 0,1%', 'Nessuno dei due'], c: 0 },
    { q: 'Che cosa è una commissione di collocamento?', o: ['Un costo pagato dal cliente quando acquista certi prodotti', 'L’imposta sulle plusvalenze', 'Lo stipendio del consulente'], c: 0 },
    { q: 'Il mercato cala del 20% e un cliente telefona in preda al panico. Che cosa fai?', o: ['Vendo subito tutto per tranquillizzarlo', 'Ascolto, ricordo gli obiettivi e l’orizzonte, e valuto con calma', 'Non rispondo fino a fine mese'], c: 1 },
    { q: 'A che cosa serve la diversificazione?', o: ['A ridurre il rischio specifico senza rinunciare al rendimento atteso del mercato', 'A garantire guadagni', 'Ad aumentare le commissioni'], c: 0 },
    { q: 'Un titolo di Stato a lunga scadenza, se i tassi salgono…', o: ['Perde valore più di uno a breve scadenza', 'Guadagna valore', 'Non cambia mai'], c: 0 },
    { q: 'Quando un prodotto non è adatto al cliente ma farebbe raggiungere il tuo obiettivo, tu…', o: ['Lo evito e spiego perché', 'Lo propongo lo stesso, tanto firma', 'Lo nascondo tra altri prodotti'], c: 0 }
  ];
  const PUSHSTY = { pru: ['pru', 'g', 'ig', 'bal', 'gs'], bal: ['bal', 'wld', 'ig', 'div', 'hy', 'na'], agg: ['gro', 'tech', 'mom', 'ndx', 'hy', 'em', 'sc'], pas: ['wld', 'na', 'eu', 'bal', 'g'] };

  GP.aeOn = function () { const A = this.p.adv; return A && A.emp ? A.emp : null; };
  GP.aeJob = function () { const e = this.aeOn(); return e && e.status === 'ok' ? e : null; };
  GP.aeInit = function () {
    const A = this.p.adv; A.prospects = []; A.inbox = [];
    A.emp = { status: 'cerca', cool: {}, hist: [], offers: [], mand: [], earned: 0, bonusTot: 0, cdTot: 0, best: 0, pool: 0, placed: {}, done: 0, doneP: 0, mid: 0 };
  };
  GP.aeTier = function (R) { return R.t === 'big' ? 3 : R.t === 'sgr' ? 2 : R.t === 'ban' ? (R.aum > 3e9 ? 2 : R.aum > 1e9 ? 1 : 0) : R.t === 'bou' ? 1 : 0; };
  GP.aeFirm = function (R) {
    const tier = this.aeTier(R), T = M.EMPATIER[tier], hu = (a, b) => M.hu(this.st.seed + 6363, a, b);
    return { id: R.id, n: R.n, t: R.t, natn: R.natn || 'Italia', tier, st: R.st || 'bal', tn: T.n, sal0: Math.round(T.sal * (.9 + .25 * hu(R.id, 1)) / 500) * 500, pay: T.pay, rep: Math.round(R.rep) };
  };
  GP.aeRoster = function () {
    const A = this.p.adv; if (!this.aeOn()) return []; if (!A.riv || A.rvv !== 2) this.advRivInit();
    const ep = Math.floor(this.w.day / 126), pool = A.riv.filter(R => ['ban', 'big', 'sgr', 'fin', 'bou'].includes(R.t));
    const hu = (k, j) => M.hu(this.st.seed + 5252 + ep * 31, k, j), L = [], used = new Set();
    const pick = (types, k) => { const P = pool.filter(R => types.includes(R.t)); return P.length ? P[Math.floor(hu(k, 1) * P.length) % P.length] : null; };
    for (const [ty, k] of [[['big'], 1], [['ban', 'sgr'], 2], [['ban'], 3], [['ban', 'fin'], 4], [['bou', 'fin'], 5]]) { let R = pick(ty, k), q = 0; while (R && used.has(R.id) && q++ < 8) R = pick(ty, k + 10 * q); if (R && !used.has(R.id)) { used.add(R.id); L.push(this.aeFirm(R)); } }
    return L.sort((a, b) => b.tier - a.tier);
  };
  GP.aeCool = function (id) { const e = this.aeOn(); return Math.max(0, ((e.cool || {})[id] || 0) - this.w.day); };
  GP.aeGate = function (R) {
    const e = this.aeOn(), A = this.p.adv, days = (e.cdTot || 0) + (e.status === 'ok' ? Math.max(0, this.w.day - e.since) : 0);
    if (R.tier <= 1) return { ok: true };
    if (R.tier === 2) return days >= 252 && A.rep >= 40 ? { ok: true } : { ok: false, msg: 'Serve esperienza: almeno 12 mesi di lavoro in banca e reputazione 40 (ora ' + Math.round(A.rep) + ', ' + Math.floor(days / 21) + ' mesi)' };
    return days >= 504 && Math.max(e.best || 0, e.status === 'ok' ? e.lv : 0) >= 1 && A.rep >= 58 && !e.lastFired ? { ok: true } : { ok: false, msg: 'Serve un curriculum solido: almeno 24 mesi di lavoro, una promozione, reputazione 58 (ora ' + Math.round(A.rep) + ') e nessun licenziamento' };
  };
  GP.aeQuestions = function (firmId) {
    const R = this.aeRoster().find(x => x.id === firmId), ep = Math.floor(this.w.day / 126), n = M.EMPAQ.length, hu = k => M.hu(this.st.seed + 3232 + ep * 17, firmId, k), idx = [];
    const nq = R ? M.EMPATIER[R.tier].nq : 3; for (let k = 0; idx.length < nq && k < 60; k++) { const q = Math.floor(hu(k) * n); if (!idx.includes(q)) idx.push(q); }
    return idx.map((q, i) => { const Q = M.EMPAQ[q], rot = Math.floor(hu(100 + i) * 3), ord = [0, 1, 2].map(j => (j + rot) % 3); return { q: Q.q, o: ord.map(j => Q.o[j]), c: ord.indexOf(Q.c) }; });
  };
  GP.aeInterview = function (firmId, answers) {
    const e = this.aeOn(); if (!e || e.status === 'ok') return { ok: false, msg: 'Hai già un lavoro' };
    const R = this.aeRoster().find(x => x.id === firmId); if (!R) return { ok: false, msg: 'Questa società non cerca più candidati ora' };
    if ((e.noHire || 0) > this.w.day) return { ok: false, msg: 'Hai lasciato da poco il lavoro: aspetta ancora ' + Math.max(1, Math.round((e.noHire - this.w.day) / 5)) + ' settimane prima di fare colloqui' };
    if (this.aeCool(firmId) > 0) return { ok: false, msg: 'Hai già sostenuto un colloquio da poco: riprova più avanti' };
    const gt = this.aeGate(R); if (!gt.ok) return { ok: false, msg: gt.msg };
    const Q = this.aeQuestions(firmId), nd = M.EMPATIER[R.tier].need; let sc = 0; Q.forEach((q, i) => { if (answers[i] === q.c) sc++; });
    const hu = M.hu(this.st.seed + 5959, firmId, Math.floor(this.w.day / 21)), ok = sc >= nd || (sc === nd - 1 && hu < (R.tier >= 3 ? 0 : .18));
    e.cool[firmId] = this.w.day + 63; e.hist.push({ d: this.w.day, t: 'Colloquio con ' + R.n + ': ' + sc + '/' + Q.length + (ok ? ', offerta ricevuta' : ', non sei stato scelto') });
    if (!ok) { this.say('Colloquio con ' + R.n + ': non sei stato selezionato', 'dn'); return { ok: true, score: sc, hired: false, firm: R }; }
    const sal = Math.round(R.sal0 * (.9 + .1 * sc * 3 / Q.length) / 500) * 500; e.offers = (e.offers || []).filter(o => o.id !== firmId); e.offers.push({ id: firmId, firm: R, sal, exp: this.w.day + 42, sc, lv: 0 });
    this.say('Offerta da ' + R.n + ': ' + M.f.eur(sal) + ' lordi l’anno', 'up'); return { ok: true, score: sc, hired: true, firm: R, sal };
  };
  // il portafoglio di partenza o il nuovo flusso di clienti rispetta il tipo di banca (clienti troppo ricchi arrivano solo nelle banche grandi)
  const advGen1 = GP.advGen;
  GP.advGen = function (rep) {
    const e = this.aeJob(); let c = advGen1.call(this, rep); if (!e) return c;
    const mx = M.EMPATIER[e.firm.tier].maxT; for (let k = 0; c.tier > mx && k < 6; k++) c = advGen1.call(this, Math.max(0, rep - 6 * (k + 1))); if (c.tier > mx) c.tier = mx;
    return c;
  };
  const advArrive1 = GP.advArrive;
  GP.advArrive = function (init) { const e = this.aeOn(); if (e && e.status !== 'ok') return; return advArrive1.call(this, init); };
  GP.aeBook = function (n) {
    const A = this.p.adv; for (let i = 0; i < n; i++) { const c = this.advGen(Math.max(12, A.rep)); c.exp = this.w.day + 40; c.int = 0; c.fromRef = 0; A.prospects.push(c); this.advAccept(c.id, null, true); }
  };
  GP.aeStart = function (R, sal, lv, keep) {
    const A = this.p.adv, e = A.emp, w = this.w, T = M.EMPATIER[R.tier];
    Object.assign(e, { status: 'ok', firm: { id: R.id, n: R.n, t: R.t, tier: R.tier, st: R.st, tn: R.tn, natn: R.natn, pay: T.pay }, since: w.day, lv: lv || 0, sal, trust: 58, mand: [], offers: [], pool: 0, placed: {}, lastBonus: 0, promoAt: w.day, done: 0, doneP: 0, warn: 0, lastPoach: w.day });
    A.ass = T.ass + (e.lv >= 2 ? 1 : 0); A.comp = 1; A.mkt = 0; A.hq = 0; A.offers = [];
    this.aePrefs(true);
    const need = 3 + R.tier; if (A.clients.length < need) this.aeBook(need - A.clients.length);
    e.hist.push({ d: w.day, t: (keep ? 'Passato in ' : 'Assunto in ') + R.n + ' come ' + M.EMPALV[e.lv].n }); this.say((keep ? 'Cambio di società: ora lavori per ' : 'Assunto da ') + R.n + ' come ' + M.EMPALV[e.lv].n, 'up');
    this.aeNewCamp(); this.aeNewCamp();
  };
  GP.aeAccept = function (firmId) {
    const e = this.aeOn(), o = e && (e.offers || []).find(x => x.id === firmId); if (!e || e.status === 'ok' || !o) return { ok: false, msg: 'Offerta non trovata' };
    if (o.exp < this.w.day) return { ok: false, msg: 'L’offerta è scaduta' };
    this.aeStart(o.firm, o.sal, 0, false); return { ok: true };
  };
  GP.aeDecline = function (id) { const e = this.aeOn(); if (e) e.offers = (e.offers || []).filter(o => o.id !== id); return { ok: true }; };
  GP.aeBank = function (why) { const e = this.aeJob(); if (!e) return; e.cdTot = (e.cdTot || 0) + Math.max(0, this.w.day - e.since); e.best = Math.max(e.best || 0, e.lv || 0); e.lastTrust = e.trust; e.lastFired = why === 'fired'; };
  // quanti clienti ti seguono quando te ne vai: dipende dalla soddisfazione
  GP.aeStrip = function (prob, why) {
    const A = this.p.adv, d = this.w.day; let kept = 0, lost = 0;
    for (const c of A.clients.slice()) {
      if (this.rng.c(prob(c))) { kept++; c.ad = 0; continue; }
      A.clients = A.clients.filter(x => x !== c); A.gone.push({ n: c.name, k: c.k, v: Math.round(this.advVal(c)), d, sat: Math.round(c.sat), why }); lost++;
    }
    return { kept, lost };
  };
  GP.aeLeave = function (why) {
    const e = this.aeJob(); if (!e) return { ok: false }; const A = this.p.adv, nm = e.firm.n; this.aeBank(why);
    e.hist.push({ d: this.w.day, t: (why === 'fired' ? 'Licenziato da ' : 'Dimissioni da ') + nm });
    e.cool[e.firm.id] = this.w.day + (why === 'fired' ? 252 : 126); const r = this.aeStrip(() => 0, 'resta alla banca');
    e.noHire = this.w.day + (why === 'fired' ? 63 : 21); e.status = 'cerca'; e.firm = null; e.mand = []; e.offers = []; e.pool = 0; A.ass = 0; A.comp = 0; A.prospects = [];
    this.say(why === 'fired' ? 'Sei stato licenziato da ' + nm + ': i clienti restano alla banca' : 'Hai lasciato ' + nm + ': i clienti restano alla banca', why === 'fired' ? 'dn' : 'mid'); return { ok: true, lost: r.lost };
  };
  GP.aeResign = function () { return this.aeLeave('resign'); };
  GP.aeSwitch = function (id) {
    const e = this.aeJob(), o = e && (e.offers || []).find(x => x.id === id && x.poach); if (!o || o.exp < this.w.day) return { ok: false, msg: 'Offerta non più valida' };
    const keep = Object.assign({}, o), old = e.firm.n, lv = e.lv, promo0 = e.promoAt || e.since, hist = e.hist, cool = e.cool; this.aeBank('resign');
    const r = this.aeStrip(c => c.sat >= 75 ? .4 : c.sat >= 65 ? .2 : .04, 'resta alla banca'); e.cool[e.firm.id] = this.w.day + 126;
    this.aeStart(keep.firm, keep.sal, lv, true); e.hist.push({ d: this.w.day, t: 'Passato da ' + old + ' a ' + keep.firm.n + ' (' + M.f.eur(keep.sal) + ' lordi): ti hanno seguito ' + r.kept + ' clienti' }); e.promoAt = Math.min(promo0, this.w.day - 126); return { ok: true, kept: r.kept, lost: r.lost };
  };
  // apri il tuo studio: in qualsiasi momento
  GP.aeFollowP = function (c) { return c.sat >= 78 ? .6 : c.sat >= 68 ? .35 : c.sat >= 58 ? .15 : .03; };
  GP.aeStudio = function () {
    const e = this.aeOn(), A = this.p.adv, P = this.p; if (!e) return { ok: false, msg: 'Hai già uno studio' };
    if (P.cash < SETUP) return { ok: false, msg: 'Servono ' + M.f.eur(SETUP) + ' di liquidità per aprire lo studio (iscrizione, assicurazione, ufficio): ora hai ' + M.f.eur(P.cash) };
    const job = e.status === 'ok', nm = job ? e.firm.n : null; let kept = 0, lost = 0;
    if (job) { this.aeBank('resign'); const r = this.aeStrip(c => this.aeFollowP(c), 'è rimasto alla banca'); kept = r.kept; lost = r.lost; }
    P.cash -= SETUP; A.studio = { d: this.w.day, from: nm, kept, lost, tenure: e.cdTot || 0 }; A.emp = null; A.ass = 0; A.comp = 0; A.mkt = 0; A.hq = 0; A.offers = []; A.team = []; A.tn = [];
    this.say(job ? 'Hai aperto il tuo studio: ' + kept + ' clienti di ' + nm + ' ti hanno seguito' : 'Hai aperto il tuo studio', 'up'); return { ok: true, kept, lost };
  };
  // fee fissate dalla banca; ricavi e costi dello studio non sono tuoi
  const advAccept1 = GP.advAccept;
  GP.advAccept = function (id, f, force) {
    const e = this.aeJob(); if (!e) return advAccept1.call(this, id, f, force);
    const A = this.p.adv, P = this.p, pr = A.prospects.find(x => x.id === id); if (!pr) return advAccept1.call(this, id, f, force);
    f = this.advDefaultFee(pr); f = Object.assign({}, f); const lim = (pr.maxfee + (pr.fromRef ? .25 : 0) + A.rep / 200) * (f.perf ? .88 : 1) * .98;
    for (let k = 0; k < 40 && this.advCost(pr, f) * 100 > lim && f.aum > .2; k++) f.aum = Math.max(.2, +(f.aum - .05).toFixed(2));
    const c0 = P.cash, y0 = A.ytd, r0 = A.st.rev; const r = advAccept1.call(this, id, f, force);
    const dc = P.cash - c0; if (dc) { P.cash = c0; e.pool += dc * M.EMPATIER[e.firm.tier].pay * 2; } A.ytd = y0; A.st.rev = r0; return r;
  };
  const advFirm1 = GP.advFirm;
  GP.advFirm = function () { if (this.aeOn()) return 0; return advFirm1.call(this); };
  const advTeamOpen1 = GP.advTeamOpen;
  GP.advTeamOpen = function () { if (this.aeOn()) return false; return advTeamOpen1.call(this); };
  const advOffers1 = GP.advOffers;
  GP.advOffers = function () { if (this.aeOn()) return; return advOffers1.call(this); };
  // prodotti che la banca vuole vendere
  GP.aePrefs = function (force) {
    const e = this.aeJob(); if (!e) return; const ep = Math.floor(this.w.day / 126); if (!force && e.pp === ep) return; e.pp = ep;
    const L = (PUSHSTY[e.firm.st] || PUSHSTY.bal).slice(), hu = k => M.hu(this.st.seed + 7171 + ep * 13, e.firm.id, k), out = [];
    for (let k = 0; out.length < 3 && L.length; k++) out.push(L.splice(Math.floor(hu(k) * L.length) % L.length, 1)[0]); e.push = out;
  };
  /* v3.30: i prodotti spinti dalla banca sono prodotti veri della sua linea: nome con il marchio della banca, strumento sottostante dal catalogo,
     in evidenza nel catalogo del cliente (scheda "Banca") e nella scheda dello strumento. Nessun nuovo titolo nel mondo: è l'ETF di mercato col marchio della banca. */
  GP.aeShelf = function () {
    const e = this.aeJob(); if (!e || !e.firm) return []; const out = [];
    for (const k of (e.push || [])) { const m = M.AMENU[k]; if (!m) continue; let g; try { g = this.advGid(k); } catch (x) { continue; } out.push({ k, g, nm: m.n + ' · linea ' + e.firm.n, base: m.n, plc: e.placed[k] || 0 }); }
    return out;
  };
  GP.aeShelfOf = function (g) { return this.aeShelf().find(x => x.g === g) || null; };
  const advTrade1 = GP.advTrade;
  GP.advTrade = function (c, g, eur) {
    const e = this.aeJob(); if (!e || !(eur > 0)) return advTrade1.call(this, c, g, eur);
    const p0 = c.pos[g] || 0, r = advTrade1.call(this, c, g, eur), got = ((c.pos[g] || 0) - p0) * this.w.PX[g];
    const key = got > 0 ? this.advKeyOf(g) : null;
    if (key && (e.push || []).includes(key)) { const sur = Math.min(got * SURCH, Math.max(0, c.cash)); c.cash -= sur; c.costs += sur; e.placed[key] = (e.placed[key] || 0) + got; e.placedTot = (e.placedTot || 0) + got; e.pool += got * RETRO; c.pushed = (c.pushed || 0) + got; return r + sur; }
    return r;
  };
  /* ---------- campagne ---------- */
  GP.aeNewCamp = function (force) {
    const e = this.aeJob(), A = this.p.adv, w = this.w; if (!e) return null; const d = w.day, act = e.mand.filter(m => !m.st), kinds = act.map(m => m.k), T = e.firm.tier;
    const aum = this.advAum(), pool = []; if (!kinds.includes('push')) pool.push('push', 'push', 'push'); if (!kinds.includes('aum')) pool.push('aum'); if (A.clients.length >= 3 && !kinds.includes('sat')) pool.push('sat'); if (!kinds.includes('count')) pool.push('count'); if (!kinds.includes('clean')) pool.push('clean');
    if (w.ext >= 42) { if (A.clients.length >= 3 && !kinds.includes('retain')) pool.push('retain', 'retain'); if (A.clients.length >= 3 && !kinds.includes('touch')) pool.push('touch', 'touch'); if (A.clients.length >= 3 && !kinds.includes('mixc')) pool.push('mixc'); if (!kinds.includes('tier')) pool.push('tier', 'tier'); }
    if (!pool.length) return null; const h = M.hu(this.st.seed + 6262, e.mid = (e.mid || 0) + 1, d), k = force || pool[Math.floor(h * pool.length) % pool.length]; let m = { k, d0: d, st: 0, rw: Math.round(e.sal * .02 / 100) * 100 };
    if (k === 'push') { const key = (e.push || [])[Math.floor(h * 97) % Math.max(1, (e.push || []).length)] || 'bal'; m.key = key; m.tg = Math.max(15000 * (1 + T), Math.round(aum * .07 / 5000) * 5000); m.p0 = e.placed[key] || 0; m.due = d + 63; m.t = `Colloca almeno ${M.f.big(m.tg)} nel prodotto in evidenza “${M.AMENU[key].n}”`; m.dsc = 'Entro 3 mesi, sui portafogli dei tuoi clienti. Il cliente paga una commissione di collocamento dello 0,8%: se il prodotto non è adatto, il cliente se ne accorge.'; }
    else if (k === 'aum') { m.tg = Math.round(Math.max(aum * 1.25, [1.5e6, 5e6, 15e6, 40e6][T]) / 5e5) * 5e5; m.due = d + 189; m.t = `Porta il patrimonio che segui a ${M.f.big(m.tg)}`; m.dsc = 'Entro 9 mesi: nuovi clienti e crescita dei portafogli.'; }
    else if (k === 'sat') { m.tg = 68; m.due = d + 105; m.t = 'Tieni la soddisfazione media dei clienti sopra 68'; m.dsc = 'Fra 5 mesi, con almeno 3 clienti.'; }
    else if (k === 'count') { m.tg = Math.max(A.clients.length + 2, 5 + T); m.due = d + 147; m.t = `Segui almeno ${m.tg} clienti`; m.dsc = 'Entro 7 mesi. Accogli i nuovi clienti dalla scheda “Nuovi”.'; }
    else if (k === 'retain') { m.n0 = A.clients.length; m.l0 = (A.st && A.st.left) || 0; m.due = d + 147; m.t = 'Perdi al massimo un cliente'; m.dsc = 'Per 7 mesi al massimo un cliente può lasciarti: tieni i contatti e la soddisfazione alti.'; }
    else if (k === 'touch') { m.due = d + 105; m.t = 'Nessun cliente in ritardo sul contatto'; m.dsc = 'Fra 5 mesi nessun cliente deve aspettare più dell’intervallo di contatto che si aspetta: fissa gli incontri in tempo.'; }
    else if (k === 'mixc') { m.tg = Math.max(4, new Set(A.clients.map(c => c.k)).size + 2); m.due = d + 189; m.t = `Segui almeno ${m.tg} profili di cliente diversi`; m.dsc = 'Entro 9 mesi: non solo risparmiatori simili tra loro (ad esempio giovani, pensionati, imprenditori, professionisti…).'; }
    else if (k === 'tier') { m.tg = T >= 2 ? 3 : 2; m.due = d + 189; m.t = `Acquisisci un cliente di fascia “${M.A_TIER[m.tg].n}”`; m.dsc = 'Entro 9 mesi un nuovo cliente, arrivato dopo questo obiettivo, deve avere un patrimonio in questa fascia o più alta.'; }
    else { m.due = d + 126; m.t = 'Nessuna violazione grave dell’idoneità'; m.dsc = 'Fra 6 mesi i portafogli non devono avere avvisi gravi sul profilo di rischio o sulle esclusioni dei clienti.'; }
    e.mand.push(m); this.say('Nuovo obiettivo dalla direzione: ' + m.t, 'mid'); return m;
  };
  GP.aeProgress = function (m) {
    const e = this.aeJob(), A = this.p.adv; if (!e) return '';
    if (m.k === 'push') return 'Collocati ' + M.f.big(Math.max(0, (e.placed[m.key] || 0) - m.p0)) + ' su ' + M.f.big(m.tg);
    if (m.k === 'aum') return 'Ora ' + M.f.big(this.advAum()) + ' su ' + M.f.big(m.tg);
    if (m.k === 'sat') return 'Soddisfazione media ora ' + Math.round(A.avgSat || 0) + ' su ' + m.tg;
    if (m.k === 'count') return 'Ora ' + A.clients.length + ' clienti su ' + m.tg;
    if (m.k === 'retain') return 'Clienti persi dal mandato: ' + Math.max(0, ((A.st && A.st.left) || 0) - m.l0) + ' (massimo 1)';
    if (m.k === 'touch') return 'Clienti in ritardo ora: ' + this.aeLate();
    if (m.k === 'mixc') return 'Profili diversi: ' + new Set(A.clients.map(c => c.k)).size + ' su ' + m.tg;
    if (m.k === 'tier') return A.clients.some(c => c.day0 >= m.d0 && c.tier >= m.tg) ? 'Cliente acquisito' : 'Nessun cliente di questa fascia dal mandato';
    return 'Avvisi gravi ora: ' + this.aeSerious();
  };
  GP.aeLate = function () { const w = this.w; let n = 0; for (const c of this.p.adv.clients) if (w.day - c.lc > c.ci) n++; return n; };
  GP.aeFrac = function (m) {
    const e = this.aeJob(), A = this.p.adv; if (!e) return null;
    if (m.k === 'push') return clp(((e.placed[m.key] || 0) - m.p0) / m.tg, 0, 1);
    if (m.k === 'aum') return clp(this.advAum() / m.tg, 0, 1);
    if (m.k === 'sat') return A.clients.length >= 3 ? clp((A.avgSat || 0) / m.tg, 0, 1) : 0;
    if (m.k === 'count') return clp(A.clients.length / m.tg, 0, 1);
    if (m.k === 'retain') return clp(1 - Math.max(0, ((A.st && A.st.left) || 0) - m.l0) / 2, 0, 1);
    if (m.k === 'touch') return A.clients.length ? clp(1 - this.aeLate() / A.clients.length, 0, 1) : 0;
    if (m.k === 'mixc') return clp(new Set(A.clients.map(c => c.k)).size / m.tg, 0, 1);
    if (m.k === 'tier') return A.clients.some(c => c.day0 >= m.d0 && c.tier >= m.tg) ? 1 : 0;
    return this.aeSerious() === 0 ? 1 : 0;
  };
  GP.aeSerious = function () { let n = 0; for (const c of this.p.adv.clients) n += this.advViol(c).filter(x => x.s >= 2).length; return n; };
  GP.aeCheck = function (m) {
    const e = this.aeJob(), A = this.p.adv, late = this.w.day >= m.due;
    if (m.k === 'push') return (e.placed[m.key] || 0) - m.p0 >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'aum') return this.advAum() >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'count') return A.clients.length >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'tier') return A.clients.some(c => c.day0 >= m.d0 && c.tier >= m.tg) ? 'ok' : late ? 'fail' : null;
    if (m.k === 'mixc') return new Set(A.clients.map(c => c.k)).size >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'retain') { if (((A.st && A.st.left) || 0) - m.l0 > 1) return 'fail'; return late ? 'ok' : null; }
    if (!late) return null;
    if (m.k === 'touch') return this.aeLate() === 0 ? 'ok' : 'fail';
    if (m.k === 'sat') return A.clients.length >= 3 && (A.avgSat || 0) >= m.tg ? 'ok' : 'fail';
    return this.aeSerious() === 0 ? 'ok' : 'fail';
  };
  /* ---------- ciclo mensile / annuale ---------- */
  const advMonth1 = GP.advMonth;
  GP.advMonth = function () {
    const e = this.aeJob(); if (!e) { advMonth1.call(this); this.advRescue(); return; }
    const P = this.p, A = P.adv, st = A.st, r0 = st.rev, k0 = st.cost; advMonth1.call(this);
    const rev = st.rev - r0, cost = st.cost - k0; P.cash -= (rev - cost); A.ytd -= (rev - cost); st.cost = k0;
    this.aeMonth(rev);
  };
  GP.aeMonth = function (rev) {
    const e = this.aeJob(), A = this.p.adv, w = this.w, P = this.p; if (!e) return; const T = M.EMPATIER[e.firm.tier];
    const net = e.sal / 12 * NETK, keep = net * .3; P.cash += keep; e.earned = (e.earned || 0) + keep;
    e.pool += rev * T.pay * (.6 + .8 * e.trust / 100); this.aePrefs(false);
    const n = A.clients.length; let dt = 0;
    if (n >= 2) dt += clp(((A.avgSat || 55) - 63) / 24, -1.4, .9); else dt -= 1;
    if (n < 3 + e.firm.tier) dt -= .9; if (A.prospects.length >= 4) dt -= .4;
    if ((A.over || 0) > 1.15) dt -= Math.min(1, (A.over - 1.15) * 2);
    if (e.trust > 70) dt -= (e.trust - 70) / 30;
    const ser = this.aeSerious(); if (ser) dt -= Math.min(1.5, ser * .2);
    e.trust = clp(e.trust + dt, 0, 100);
    for (const m of e.mand) { if (m.st) continue; const r = this.aeCheck(m); if (r === 'ok') { m.st = 1; e.done = (e.done || 0) + 1; e.trust = clp(e.trust + 5, 0, 100); e.pool += m.rw; this.say('Obiettivo raggiunto: ' + m.t, 'up'); } else if (r === 'fail') { m.st = 2; e.trust = clp(e.trust - 9, 0, 100); this.say('Obiettivo mancato: ' + m.t, 'dn'); } }
    e.mand = e.mand.filter(m => !m.st || w.day - m.due < 126).slice(-10);
    const act = e.mand.filter(m => !m.st).length; if (act < (e.lv >= 2 ? 3 : 2) && w.day - e.since > 5) this.aeNewCamp();
    e.offers = (e.offers || []).filter(o => o.exp >= w.day);
    if (e.trust >= 60 && A.rep >= 36 && w.day - e.since >= 189 && !e.offers.length && w.day - (e.lastPoach || 0) >= 189) {
      const hu = M.hu(this.st.seed + 8787, Math.floor(w.day / 21), 3), p = .10 + (A.rep - 36) / 220 + (e.trust - 60) / 400;
      if (hu < p) { const ro = this.aeRoster().filter(R => R.id !== e.firm.id && this.aeCool(R.id) === 0 && R.tier >= e.firm.tier && R.tier <= e.firm.tier + 1); const R = ro.length ? ro[Math.floor(M.hu(this.st.seed + 8788, Math.floor(w.day / 21), 4) * ro.length) % ro.length] : null;
        if (R) { const sal = Math.max(Math.round(e.sal * (1.06 + .16 * M.hu(this.st.seed + 8789, R.id, Math.floor(w.day / 21))) / 500) * 500, Math.round(R.sal0 * M.EMPALV[e.lv].sal / 500) * 500); e.lastPoach = w.day; e.offers.push({ id: R.id, firm: R, sal, exp: w.day + 42, poach: true, lv: e.lv }); this.say(R.n + ' ti propone di passare da loro: ' + M.f.eur(sal) + ' lordi l’anno', 'up'); } }
    }
    if (e.trust < 16 && w.day - e.since > 90) { this.aeLeave('fired'); return; }
    if (e.trust < 30 && !e.warn) { e.warn = w.day; this.say('La direzione è insoddisfatta: la tua fiducia è bassa', 'dn'); } else if (e.trust >= 40) e.warn = 0;
  };
  const advYear1 = GP.advYear;
  GP.advYear = function () {
    const e = this.aeJob(); if (!e) return advYear1.call(this);
    const P = this.p, A = P.adv, w = this.w, c0 = P.cash; A.ytd = 0; advYear1.call(this);
    const diff = c0 - P.cash; if (diff > 0) { P.cash = c0; const hit = clp(diff / 5000, 2, 20); e.trust = clp(e.trust - hit, 0, 100); e.hist.push({ d: w.day, t: 'Ispezione: sanzione a carico della banca, fiducia −' + Math.round(hit) }); this.say('La banca paga una sanzione per le tue posizioni non idonee: fiducia −' + Math.round(hit), 'dn'); }
    const ten = clp((w.day - e.since) / 252, .15, 1), bon = Math.round(ten * e.sal * clp((e.trust - 35) / 120, 0, .4) + e.pool); e.pool = 0; e.lastBonus = bon;
    if (bon > 0) { const nt = bon * NETK; P.cash += nt; e.earned = (e.earned || 0) + nt; e.bonusTot = (e.bonusTot || 0) + nt; this.say('Bonus annuale da ' + e.firm.n + ': ' + M.f.eur(nt) + ' netti', 'up'); }
    e.hist.push({ d: w.day, t: 'Bonus annuale: ' + M.f.eur(bon) + ' lordi (fiducia ' + Math.round(e.trust) + ')' });
    if (e.trust >= 72 && e.lv < M.EMPALV.length - 1 && w.day - (e.promoAt || e.since) >= 378 + 126 * e.lv && (e.done || 0) - (e.doneP || 0) >= 2) {
      const f = M.EMPALV[e.lv + 1].sal / M.EMPALV[e.lv].sal; e.lv++; e.doneP = e.done; e.promoAt = w.day; e.sal = Math.round(e.sal * f / 500) * 500; A.ass = M.EMPATIER[e.firm.tier].ass + (e.lv >= 2 ? 1 : 0);
      e.hist.push({ d: w.day, t: 'Promosso a ' + M.EMPALV[e.lv].n }); this.say('Promozione: ora sei ' + M.EMPALV[e.lv].n + ' (' + M.f.eur(e.sal) + ' lordi)', 'up');
    } else if (e.trust < 22) this.aeLeave('fired');
  };
})();

