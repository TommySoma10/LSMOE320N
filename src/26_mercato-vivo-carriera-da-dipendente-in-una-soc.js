/* ============ Mercato Vivo — Carriera da dipendente in una società di gestione ============
   Il giocatore (ruolo Gestore, "Entro come dipendente") fa colloqui, viene assunto, riceve mandati
   (creare e gestire fondi), ha uno stipendio, un bonus annuale, una fiducia da mantenere e può essere promosso o licenziato.
   Lo stato è in this.p.emp; la "scrivania" della società è this.p.am con il marchio emp:true (i fondi usano la stessa meccanica
   della società propria, ma costi e ricavi sono dell'azienda: al giocatore arrivano stipendio e bonus). */
(function () {
  const GP = M.Game.prototype, clp = (x, a, b) => Math.max(a, Math.min(b, x));
  /* netto annuo: contributi 9,2% (fino a 120.000), IRPEF a scaglioni 23/35/43% e addizionali ~2% */
  const netOf = g => { const soc = Math.min(g, 120000) * .0919, t = g - soc; const irp = Math.min(t, 28000) * .23 + Math.max(0, Math.min(t, 50000) - 28000) * .35 + Math.max(0, t - 50000) * .43; return t - irp - t * .02; };

  M.EMPLV = [
    { n: 'Junior portfolio manager', funds: 5, sal: 1 },
    { n: 'Portfolio manager', funds: 9, sal: 1.28 },
    { n: 'Senior portfolio manager', funds: 15, sal: 1.7 },
    { n: 'Responsabile della gestione', funds: 25, sal: 2.3 }
  ];
  M.EMPTIER = [
    { n: 'boutique', sal: 38000, budget: 3e6, mkt: 6000, dist: 0, need: 1 },
    { n: 'SGR regionale', sal: 48000, budget: 15e6, mkt: 22000, dist: 2, need: 2 },
    { n: 'SGR nazionale', sal: 64000, budget: 60e6, mkt: 65000, dist: 5, need: 2 },
    { n: 'grande gruppo', sal: 82000, budget: 250e6, mkt: 200000, dist: 8, need: 3 }
  ];
  M.EMPQ = [
    { q: 'Un fondo azionario perde il 15% mentre il suo mercato di riferimento perde il 18%. Come lo valuti?', o: ['Male: ha comunque perso soldi', 'Bene: ha limitato le perdite rispetto al benchmark', 'Non si può dire nulla su un solo anno'], c: 1 },
    { q: 'Su un orizzonte di 20 anni, quale differenza pesa di più per un ETF indicizzato?', o: ['TER 0,10% contro 0,60% l’anno', 'Il colore del logo', 'Nessuna: i costi sono irrilevanti'], c: 0 },
    { q: 'Come riduci il rischio specifico di un fondo azionario?', o: ['Concentrandolo su pochi titoli che conosci bene', 'Diversificando su molti titoli, settori e aree', 'Comprando solo il settore che sale di più'], c: 1 },
    { q: 'I tassi di mercato salgono: che cosa succede ai prezzi delle obbligazioni a lunga scadenza già in circolazione?', o: ['Scendono più di quelle a breve scadenza', 'Salgono', 'Restano uguali fino alla scadenza'], c: 0 },
    { q: 'Un titolo ha un P/E molto più alto della media del suo settore. In genere significa che…', o: ['È sicuramente un affare', 'Il mercato sconta una forte crescita (o il titolo è caro)', 'Ha pochissimo debito'], c: 1 },
    { q: 'Che cosa misura il rapporto di Sharpe?', o: ['Il rendimento in eccesso per unità di rischio', 'Il costo annuo del fondo', 'La liquidità del titolo'], c: 0 },
    { q: 'Un cliente molto prudente chiede un prodotto per i prossimi 3 anni. Che cosa proponi?', o: ['Un fondo obbligazionario governativo a breve scadenza', 'Un ETF azionario sui mercati emergenti', 'Un fondo concentrato su criptovalute'], c: 0 },
    { q: 'Il tuo fondo passa da 10 a 400 milioni di patrimonio. Qual è il rischio principale per la gestione?', o: ['Nessuno: più patrimonio, più guadagni', 'Faticare a eseguire ordini grandi senza muovere i prezzi', 'Il fondo non potrà più avere un benchmark'], c: 1 },
    { q: 'Una commissione di performance con high-water mark si paga…', o: ['Ogni anno, anche se il fondo è sotto il massimo storico', 'Solo sui rendimenti oltre il massimo valore già raggiunto', 'Solo quando il mercato sale'], c: 1 },
    { q: 'Durante un crollo i clienti chiedono rimborsi in massa. Che cosa è più sensato aver preparato?', o: ['Una quota di liquidità adeguata e una comunicazione chiara', 'Nulla: i mercati si riprendono sempre', 'Vendere subito tutto l’azionario'], c: 0 },
    { q: 'L’inflazione sale a sorpresa. Quale effetto atteso sulle obbligazioni a tasso fisso?', o: ['I prezzi tendono a scendere', 'I prezzi tendono a salire', 'Nessun effetto'], c: 0 },
    { q: 'Per replicare il mercato azionario globale al costo più basso scegli…', o: ['Un fondo attivo con TER 1,8%', 'Un ETF indicizzato a basso costo', 'Un fondo che investe in un solo paese'], c: 1 }
  ];

  const tierOf = (R, hu) => R.t === 'big' ? 3 : R.t === 'sgr' ? (hu(R.id, 61) < .5 ? 1 : 2) : R.t === 'pas' || R.t === 'ass' ? 2 : R.t === 'prev' || R.t === 'ban' ? 1 : 0;
  GP.empFirm = function (R) {
    const seed = this.st.seed, hu = (a, b) => M.hu(seed + 7777, a, b), tier = tierOf(R, hu), T = M.EMPTIER[tier];
    const st = R.t === 'pas' ? 'pas' : R.t === 'ass' || R.t === 'prev' || R.t === 'ban' ? 'pru' : hu(R.id, 62) < .25 ? 'pru' : hu(R.id, 62) < .7 ? 'bal' : 'agg';
    return { id: R.id, n: R.n, t: R.t, natn: R.natn || 'Italia', tier, st, sal0: Math.round(T.sal * (.9 + .25 * hu(R.id, 63)) / 500) * 500, budget: T.budget, mkt: T.mkt, dist: T.dist, need: T.need, tn: T.n, rep: Math.round(35 + 14 * tier + 20 * hu(R.id, 64)) };
  };
  GP.empRoster = function () {
    const w = this.w, e = this.p.emp; if (!w.iss || !e) return [];
    const ep = Math.floor(w.day / 126), pool = w.iss.filter(R => ['bou', 'sgr', 'big', 'pas', 'alt', 'ass', 'prev', 'ban'].includes(R.t));
    const hu = (k, j) => M.hu(this.st.seed + 4242 + ep * 31, k, j), pick = (types, k) => { const L = pool.filter(R => types.includes(R.t)); return L.length ? L[Math.floor(hu(k, 1) * L.length) % L.length] : null; };
    const L = [], used = new Set(); for (const [ty, k] of [[['big'], 1], [['sgr'], 2], [['sgr', 'pas'], 3], [['bou'], 4], [['bou', 'alt'], 5], [['ass'], 6], [['prev'], 7], [['ban'], 8]]) { let R = pick(ty, k), q = 0; while (R && used.has(R.id) && q++ < 8) R = pick(ty, k + 10 * q); if (R && !used.has(R.id)) { used.add(R.id); L.push(this.empFirm(R)); } }
    return L;
  };
  GP.empCool = function (id) { const e = this.p.emp; return Math.max(0, ((e.cool || {})[id] || 0) - this.w.day); };
  GP.empQuestions = function (firmId) {
    const ep = Math.floor(this.w.day / 126), n = M.EMPQ.length, hu = (k) => M.hu(this.st.seed + 3131 + ep * 17, firmId, k), idx = [];
    const nq = this.empNq(firmId); for (let k = 0; idx.length < nq && k < 60; k++) { const q = Math.floor(hu(k) * n); if (!idx.includes(q)) idx.push(q); }
    return idx.map((q, i) => { const Q = M.EMPQ[q], rot = Math.floor(hu(100 + i) * 3), ord = [0, 1, 2].map(j => (j + rot) % 3); return { q: Q.q, o: ord.map(j => Q.o[j]), c: ord.indexOf(Q.c) }; });
  };
  // ext>=14: gli accessi alle società più grandi richiedono esperienza; colloqui più lunghi e selettivi
  GP.empTierOf = function (firmId) { const R = this.empRoster().find(x => x.id === firmId); return R ? R.tier : 0; };
  GP.empNq = function (firmId) { if (this.w.ext < 14) return 3; const t = this.empTierOf(firmId); return t >= 3 ? 5 : t >= 2 ? 4 : 3; };
  GP.empNeed = function (R) { if (this.w.ext < 14) return R.need; return R.tier >= 3 ? 4 : R.tier >= 2 ? 3 : R.need; };
  GP.empGate = function (R) {
    if (this.w.ext < 14 || R.tier <= 1) return { ok: true };
    const e = this.p.emp, days = e.cdTot || 0, best = e.best || 0;
    if (R.tier === 2) return days >= 378 && best >= 1 ? { ok: true } : { ok: false, msg: 'Serve esperienza: almeno 18 mesi di carriera e una promozione in una società più piccola (finora ' + Math.floor(days / 21) + ' mesi, ' + (best >= 1 ? 'promosso' : 'non ancora promosso') + ')' };
    if (days >= 630 && best >= 1 && (e.lastTrust || 0) >= 65 && !e.lastFired) return { ok: true };
    return { ok: false, msg: 'Serve un curriculum solido: almeno 30 mesi di carriera, una promozione e un’uscita con fiducia alta, senza licenziamenti (finora ' + Math.floor(days / 21) + ' mesi)' };
  };
  GP.empBank = function (why) { const e = this.p.emp; if (!e || !e.firm || e.since === undefined) return; e.cdTot = (e.cdTot || 0) + Math.max(0, this.w.day - e.since); e.best = Math.max(e.best || 0, e.lv || 0); e.lastTrust = e.trust; e.lastFired = why === 'fired'; };
  // valuta il colloquio: answers = indici scelti
  GP.empInterview = function (firmId, answers) {
    const e = this.p.emp; if (!e || this.p.am) return { ok: false, msg: 'Hai già un lavoro' };
    const R = this.empRoster().find(x => x.id === firmId); if (!R) return { ok: false, msg: 'Questa società non cerca più candidati ora' };
    if (this.empCool(firmId) > 0) return { ok: false, msg: 'Hai già sostenuto un colloquio da poco: riprova più avanti' };
    const gt = this.empGate(R); if (!gt.ok) return { ok: false, msg: gt.msg };
    const Q = this.empQuestions(firmId), nd = this.empNeed(R); let sc = 0; Q.forEach((q, i) => { if (answers[i] === q.c) sc++; });
    const hu = M.hu(this.st.seed + 5959, firmId, Math.floor(this.w.day / 21)); const ok = sc >= nd || (sc === nd - 1 && hu < (this.w.ext >= 14 && R.tier >= 3 ? 0 : .18));
    e.cool = e.cool || {}; e.cool[firmId] = this.w.day + 63; e.hist.push({ d: this.w.day, t: 'Colloquio con ' + R.n + ': ' + sc + '/' + Q.length + ' risposte corrette' + (ok ? ', offerta ricevuta' : ', non sei stato scelto') });
    if (!ok) { this.say('Colloquio con ' + R.n + ': non sei stato selezionato', 'dn'); return { ok: true, score: sc, hired: false, firm: R }; }
    const sal = Math.round(R.sal0 * (.9 + .1 * (this.w.ext >= 14 ? sc * 3 / Q.length : sc)) / 500) * 500; e.offers = (e.offers || []).filter(o => o.id !== firmId); e.offers.push({ id: firmId, firm: R, sal, exp: this.w.day + 42, sc });
    this.say('Offerta da ' + R.n + ': ' + M.f.eur(sal) + ' lordi l’anno', 'up'); return { ok: true, score: sc, hired: true, firm: R, sal };
  };
  /* trattativa sullo stipendio: una sola per offerta; esito deterministico (non si ripete con lo stesso rilancio) */
  GP.empNegP = function (o, ask) { const e = this.p.emp, need = this.empNeed(o.firm) || 2, tier = (o.firm.tier || 0);
    let p = .78 - 2.6 * ask + (o.poach ? .1 : ((o.sc || need) - need) * .08) + ((e.offers || []).filter(x => x.exp >= this.w.day).length > 1 ? .08 : 0) - .03 * Math.max(0, tier - 1) + (e.trust ? (e.trust - 58) / 400 : 0);
    return M.clamp(p, .05, .9); };
  GP.empNegOffer = function (firmId, ask) {
    const e = this.p.emp, o = e && (e.offers || []).find(x => x.id === firmId); if (!o || o.exp < this.w.day) return { ok: false, msg: 'Offerta non più valida' };
    if (o.neg) return { ok: false, msg: 'Hai già trattato su questa offerta' };
    ask = M.clamp(ask, .03, .3); const p = this.empNegP(o, ask), r = M.hu(this.st.seed + 9191, firmId * 7 + (o.poach ? 1 : 0), Math.round(ask * 100)); o.neg = 1; const old = o.sal; let res;
    if (r < p) { o.sal = Math.round(old * (1 + ask) / 500) * 500; res = 'ok'; }
    else if (r < p + .2) { o.sal = Math.round(old * (1 + ask / 2) / 500) * 500; res = 'part'; }
    else if (ask >= .15 && r > .92) { e.offers = e.offers.filter(x => x !== o); e.hist.push({ d: this.w.day, t: o.firm.n + ' ha ritirato l’offerta dopo la tua richiesta' }); this.say(o.firm.n + ' ritira l’offerta: la richiesta era troppo alta', 'dn'); return { ok: true, res: 'out', msg: 'Offerta ritirata' }; }
    else res = 'no';
    const msg = res === 'ok' ? o.firm.n + ' accetta: ' + M.f.eur(o.sal) + ' lordi' : res === 'part' ? 'Controproposta di ' + o.firm.n + ': ' + M.f.eur(o.sal) + ' lordi' : o.firm.n + ' non si muove: resta ' + M.f.eur(old);
    e.hist.push({ d: this.w.day, t: 'Trattativa con ' + o.firm.n + ': ' + msg }); this.say(msg, res === 'no' ? 'dn' : 'up'); return { ok: true, res, msg, sal: o.sal };
  };
  GP.empRaiseP = function (ask) { const e = this.p.emp; const lev = (e.offers || []).some(o => o.poach && o.exp >= this.w.day) ? .12 : 0; return M.clamp(.1 + (e.trust - 45) / 100 * 1.1 - ask * 1.8 + lev + Math.min(.1, (e.done || 0) * .02), .04, .8); };
  GP.empRaise = function (ask) {
    const e = this.p.emp, a = this.p.am; if (!e || !a || e.status !== 'ok') return { ok: false, msg: 'Non hai un incarico' };
    if (e.trust < 45) return { ok: false, msg: 'La fiducia è troppo bassa per chiedere un aumento (serve almeno 45)' };
    const since = this.w.day - (e.lastRaise || e.since); if (since < 126) return { ok: false, msg: 'Hai già trattato da poco: riprova tra ' + Math.max(1, Math.round((126 - since) / 21)) + ' mesi' };
    ask = M.clamp(ask, .03, .3); const p = this.empRaiseP(ask), r = M.hu(this.st.seed + 9292, Math.floor(this.w.day / 21), Math.round(ask * 100)); e.lastRaise = this.w.day; const old = e.sal; let msg, res;
    if (r < p) { e.sal = Math.round(old * (1 + ask) / 500) * 500; e.trust = Math.min(100, e.trust + 2); res = 'ok'; msg = 'Aumento accordato: ' + M.f.eur(e.sal) + ' lordi (+' + Math.round(ask * 100) + '%)'; }
    else if (r < p + .2) { e.sal = Math.round(old * (1 + ask / 2) / 500) * 500; res = 'part'; msg = 'La direzione offre un aumento minore: ' + M.f.eur(e.sal) + ' lordi'; }
    else { e.trust = Math.max(0, e.trust - 3); res = 'no'; msg = 'La direzione rifiuta l’aumento e la fiducia cala un po’'; }
    e.hist.push({ d: this.w.day, t: 'Richiesta di aumento: ' + msg }); this.say(msg, res === 'no' ? 'dn' : 'up'); return { ok: true, res, msg };
  };
  GP.empAccept = function (firmId) {
    const e = this.p.emp, o = (e.offers || []).find(x => x.id === firmId); if (o && o.poach && this.p.am) return { ok: false, msg: 'Usa il passaggio di società' }; if (!e || this.p.am || !o) return { ok: false, msg: 'Offerta non più valida' };
    if (o.exp < this.w.day) return { ok: false, msg: 'L’offerta è scaduta' };
    const R = o.firm; this.p.am = { name: R.n, cash: R.budget, staff: 60, mkt: R.mkt, dist: R.dist, comp: 1, born: this.w.day, funds: [], fd: {}, invested: 0, hist: [], acc: { rev: 0, cost: 0, perf: 0 }, dm: 0, closed: [], tier: R.tier, emp: true };
    Object.assign(e, { status: 'ok', firm: { id: R.id, n: R.n, t: R.t, tier: R.tier, st: R.st, tn: R.tn, natn: R.natn }, since: this.w.day, lv: 0, sal: o.sal, trust: 58, mand: [], offers: [], bonusTot: 0, lastBonus: 0, lastRev: 0, mid: (e.mid || 0) });
    e.hist.push({ d: this.w.day, t: 'Assunto in ' + R.n + ' come ' + M.EMPLV[0].n }); this.say('Assunto da ' + R.n + ' come ' + M.EMPLV[0].n, 'up');
    this.empNewMandate(); this.empNewMandate(); return { ok: true };
  };
  GP.empLeave = function (why) {
    const e = this.p.emp, a = this.p.am; if (!e || !a || !a.emp) return { ok: false };
    this.empBank(why);
    for (const g of a.funds.slice()) { const f = this.w.fundMap[g]; if (f) { f.orph = 1; f.orphFirm = e.firm.n; } }
    e.hist.push({ d: this.w.day, t: (why === 'fired' ? 'Licenziato da ' : 'Dimissioni da ') + e.firm.n }); e.status = 'cerca'; e.cool = e.cool || {}; e.cool[e.firm.id] = this.w.day + (why === 'fired' ? 252 : 126); e.mand = []; e.offers = [];
    this.p.am = null; this.say(why === 'fired' ? 'Sei stato licenziato da ' + e.firm.n + ': i fondi restano aperti, ora li gestiscono altri' : 'Hai lasciato ' + e.firm.n + ': i fondi restano aperti, gestiti dalla società', why === 'fired' ? 'dn' : 'mid'); return { ok: true };
  };

  /* ---------- mandati ---------- */
  const fcls = f => { const r = f.rule || {}; return r.mix ? 'mix' : r.cls === 'b' ? 'bond' : 'eq'; };
  const PRN = { fc: 'un fondo attivo', ul: 'una polizza unit-linked', gs: 'una gestione separata', fp: 'un comparto di fondo pensione' };
  const G_TERMIN = (kind, prod) => kind === 'e' ? .05 : ({ fc: .75, ul: 1.1, gs: .8, fp: .5 }[prod] || .75);
  const CLN = { eq: 'azionario', bond: 'obbligazionario', mix: 'bilanciato' };
  GP.empNewMandate = function (force) {
    const e = this.p.emp, a = this.p.am; if (!e || !a || !a.emp) return; const w = this.w, LV = M.EMPLV[e.lv], act = e.mand.filter(m => !m.st), kinds = act.map(m => m.k), d = w.day, n = a.funds.length, aum = this.amAum();
    const pool = []; if (n < LV.funds && !kinds.includes('launch')) pool.push('launch', 'launch'); if (n >= 1 && !kinds.includes('aum')) pool.push('aum'); if (n >= 1 && !kinds.includes('stars') && a.funds.some(g => w.day - w.fundMap[g].born < 200)) pool.push('stars'); if (n >= 1 && !kinds.includes('cost')) pool.push('cost');
    if (a.funds.some(g => { const f = w.fundMap[g]; return f && fcls(f) === 'eq' && w.day - f.born > 63; }) && !kinds.includes('perf') && !(w.ext >= 21 && (e.firm.t === 'prev' || e.firm.t === 'ass'))) pool.push('perf'); if (n < LV.funds && !kinds.includes('theme') && !(w.ext >= 21 && (e.firm.t === 'prev' || e.firm.t === 'ass'))) pool.push('theme', 'theme'); if (n >= 1 && !kinds.includes('inflow')) pool.push('inflow'); if (n >= 1 && n + 1 <= LV.funds && !kinds.includes('count')) pool.push('count'); if (w.ext >= 42) { const mf = a.funds.map(g => w.fundMap[g]).filter(f => f), cl = new Set(mf.map(fcls)), fl = [1.5e5, 5e5, 1.5e6, 4e6][e.firm.tier] || 1.5e5, mat = mf.filter(f => w.day - f.born >= 126);
      if (n >= 1 && n < LV.funds && cl.size < 3 && !kinds.includes('diver')) pool.push('diver', 'diver');
      if (n >= 2 && !kinds.includes('clean') && a.funds.some(g => w.day - w.fundMap[g].born > 63 && a.fd[g].aum < fl)) pool.push('clean', 'clean');
      if (mat.length >= 2 && !kinds.includes('allstars') && mat.some(f => (f.stars || 3) <= 2)) pool.push('allstars', 'allstars');
      if (n >= 2 && !kinds.includes('keep')) pool.push('keep');
      if (n >= 1 && !kinds.includes('sizeup')) pool.push('sizeup', 'sizeup'); }
    if (!pool.length) pool.push(n ? 'aum' : 'launch');
    const h = M.hu(this.st.seed + 6161, e.mid = (e.mid || 0) + 1, d), k = force || pool[Math.floor(h * pool.length) % pool.length], T = M.EMPTIER[e.firm.tier]; let m = { k, d0: d, st: 0 };
    if (k === 'launch') { const ft = e.firm.t, u = h * 7 % 1, kind = w.ext >= 21 && (ft === 'ass' || ft === 'prev' || ft === 'ban') ? 'm' : ft === 'ass' ? (u < .06 ? 'e' : 'm') : ft === 'prev' ? (u < .04 ? 'e' : 'm') : ft === 'ban' ? (u < .08 ? 'e' : 'm') : u < ({ pas: .8, big: .5, sgr: .18, bou: .05, alt: .03 }[ft] || .3) ? 'e' : 'm', prod = kind === 'e' ? 'etf' : ft === 'ass' ? (h * 11 % 1 < .5 ? 'ul' : 'gs') : ft === 'prev' ? 'fp' : 'fc', cls = ft === 'ban' && kind === 'm' ? ['mix', 'mix', 'bond', 'eq'][Math.floor(h * 100) % 4] : prod === 'gs' ? ['bond', 'bond', 'mix'][Math.floor(h * 100) % 3] : prod === 'fp' ? ['mix', 'mix', 'bond', 'eq'][Math.floor(h * 100) % 4] : prod === 'ul' ? ['eq', 'mix', 'mix'][Math.floor(h * 100) % 3] : ['eq', 'eq', 'bond', 'mix'][Math.floor(h * 100) % 4]; const tm = G_TERMIN(kind, prod); Object.assign(m, { kind, cls, prod, ter: kind === 'e' ? .35 : (w.ext >= 21 && prod === 'fp' ? (ft === 'prev' ? 1.0 : 1.5) : Math.round((tm + .9) * 100) / 100), seed: 200000, due: d + 63 }); m.t = `Lancia ${kind === 'e' ? 'un ETF' : PRN[prod]} ${CLN[cls]}`; m.dsc = `Entro 3 mesi. Commissione (TER) non oltre ${String(m.ter).replace('.', ',')}% e almeno 200.000 € di capitale iniziale.`; }
    else if (k === 'fix') { const g = this.empWeak(); if (g === null) return null; const f = w.fundMap[g], eq = fcls(f) === 'eq'; e.fixd = e.fixd || {}; e.fixd[g] = d + 252; Object.assign(m, { g, due: d + 84, p0: w.PX[g], b0: w.PX[w.E_WORLD], eq }); m.t = `Rimedia al fondo in difficoltà: ${f.name}`; m.dsc = (eq ? 'Il fondo è in ritardo sull’indice azionario mondiale. ' : 'Il fondo ha un giudizio basso. ') + 'Entro 4 mesi deve fare meglio ' + (eq ? 'dell’indice' : 'di zero o salire ad almeno 3 stelle') + ': modifica la composizione, oppure chiudilo.'; }
    else if (k === 'theme') { const bySec = h * 13 % 1 < .55; if (bySec) { const v = Math.floor(h * 997) % M.SECT.length; Object.assign(m, { th: 'sec', v, due: d + 84, seed: 150000 }); m.t = `Lancia un fondo azionario sul settore ${M.SECT[v].n}`; m.dsc = `Entro 4 mesi, con almeno il 55% dei titoli nel settore e 150.000 € di capitale iniziale. Nel prodotto scegli “Un settore”.`; } else { const v = Math.floor(h * 991) % M.REG.length; Object.assign(m, { th: 'reg', v, due: d + 84, seed: 150000 }); m.t = `Lancia un fondo azionario su ${M.REG[v].n}`; m.dsc = `Entro 4 mesi, con almeno il 60% dei titoli nell’area e 150.000 € di capitale iniziale. Nel prodotto scegli “Un’area geografica”.`; } }
    else if (k === 'inflow') { const b0 = this.empFlows(), tg = Math.max(aum * .12, [3e5, 1e6, 3e6, 8e6][e.firm.tier]); Object.assign(m, { f0: b0, tg: Math.round(tg / 1e5) * 1e5, due: d + 126 }); m.t = `Raccogli ${M.f.big(m.tg)} di nuovi capitali`; m.dsc = 'Entro 6 mesi la raccolta netta dei tuoi fondi deve crescere di questo importo. Aiutano buoni risultati, stelle e commissioni basse.'; }
    else if (k === 'count') { const tg = Math.min(LV.funds, n + 2); Object.assign(m, { tg, due: d + 189 }); m.t = `Arriva a gestire ${tg} fondi`; m.dsc = 'Entro 9 mesi. Ogni fondo deve restare aperto.'; }
    else if (k === 'aum') { const x42 = w.ext >= 42, hz = x42 ? [126, 189, 252][Math.floor(h * 31 % 1 * 3)] : 189, tg = Math.max(aum * (x42 ? 1.15 + .35 * (h * 17 % 1) : 1.35), [2e6, 8e6, 20e6, 50e6][e.firm.tier]); m.tg = Math.round(tg / 5e5) * 5e5; m.due = d + hz; m.t = `Porta il patrimonio gestito a ${M.f.big(m.tg)}`; m.dsc = `Entro ${Math.round(hz / 21)} mesi, sommando i fondi che gestisci.`; }
    else if (k === 'stars') { m.due = d + 252; m.t = 'Porta almeno un tuo fondo a 4 stelle'; m.dsc = 'Entro 12 mesi. Le stelle compaiono dopo circa 6 mesi di vita del fondo.'; }
    else if (k === 'cost') { m.due = d + 63; m.cap = .7; if (w.ext >= 42) { const fl = { pas: .3, big: .5, sgr: .75, bou: .9, alt: 1.1, prev: .75, ass: .9, ban: .85 }[e.firm.t] || .7, cur = this.empAvgTer(); m.cap = Math.round(Math.max(fl, cur === null ? .7 : cur * .94) * 20) / 20; m.due = d + 63 + 21 * Math.floor(h * 19 % 1 * 3); } m.t = 'Tieni basso il costo medio dei tuoi fondi'; m.dsc = `Fra ${Math.round((m.due - d) / 21)} mesi il TER medio ponderato per patrimonio deve essere sotto ${m.cap.toFixed(2).replace('.', ',')}%.`; }
    else if (k === 'diver') { const cl = new Set(a.funds.map(g => w.fundMap[g]).filter(f => f).map(fcls)); m.tg = Math.min(3, cl.size + 1); m.due = d + 189; m.t = `Copri almeno ${m.tg} categorie di fondi`; m.dsc = 'Entro 9 mesi devi gestire fondi di ' + (m.tg === 3 ? 'tutte e tre le categorie: azionari, obbligazionari e bilanciati.' : 'almeno due categorie diverse tra azionari, obbligazionari e bilanciati.'); }
    else if (k === 'clean') { m.mn = [1.5e5, 5e5, 1.5e6, 4e6][e.firm.tier] || 1.5e5; m.due = d + 168; m.t = `Porta ogni fondo sopra ${M.f.big(m.mn)}`; m.dsc = 'Entro 8 mesi nessun fondo (dopo i primi 3 mesi di vita) deve restare sotto questa soglia: fai raccolta oppure chiudi quelli che non decollano.'; }
    else if (k === 'allstars') { m.due = d + 189; m.t = 'Nessun fondo sotto le 3 stelle'; m.dsc = 'Entro 9 mesi tutti i fondi con almeno 6 mesi di vita devono avere 3 stelle o più: migliora la composizione, abbassa i costi o chiudi i più deboli.'; }
    else if (k === 'keep') { m.n0 = n; m.due = d + 252; m.t = `Mantieni aperti almeno ${n} fondi`; m.dsc = 'Per 12 mesi non devi scendere sotto questo numero di fondi: chiudere un prodotto fa fallire il mandato (puoi però lanciarne altri per compensare).'; }
    else if (k === 'sizeup') { let bg = a.funds[0]; for (const g of a.funds) if (a.fd[g].aum > a.fd[bg].aum) bg = g; m.tg = Math.round(Math.max(a.fd[bg].aum * 1.6, [1e6, 4e6, 1e7, 2.5e7][e.firm.tier]) / 5e5) * 5e5; m.due = d + 252; m.t = `Porta un fondo a ${M.f.big(m.tg)}`; m.dsc = 'Entro 12 mesi almeno uno dei tuoi fondi deve raggiungere questo patrimonio: punta sul prodotto che funziona meglio.'; }
    else { const g = a.funds.find(x => { const f = w.fundMap[x]; return f && fcls(f) === 'eq' && w.day - f.born > 63; }), f = w.fundMap[g]; const x = w.ext >= 42 ? [0, 0, .01, .02][Math.floor(h * 23 % 1 * 4)] : 0; Object.assign(m, { g, due: d + 126, p0: w.PX[g], b0: w.PX[w.E_WORLD], x }); m.t = `Batti il mercato con ${f.name}`; m.dsc = 'Fra 6 mesi il fondo deve rendere ' + (x ? 'almeno ' + (x * 100) + ' punto' + (x > .015 ? 'i' : '') + ' in più dell’indice azionario mondiale.' : 'almeno quanto l’indice azionario mondiale.'); }
    e.mand.push(m); this.say('Nuovo mandato dalla direzione: ' + m.t, 'mid'); return m;
  };
  GP.empProgress = function (m) {
    const a = this.p.am, w = this.w; if (!a) return '';
    if (m.k === 'launch') return 'Fondi creati dopo l’incarico: ' + (a.funds.filter(g => a.fd[g] && a.fd[g].born >= m.d0).length);
    if (m.k === 'fix') { if (!a.funds.includes(m.g)) return 'Fondo chiuso'; const f = w.fundMap[m.g], r = w.PX[m.g] / m.p0 - (m.eq ? w.PX[w.E_WORLD] / m.b0 : 1); return (m.eq ? 'Rispetto all’indice dal mandato: ' : 'Rendimento dal mandato: ') + (r >= 0 ? '+' : '') + (r * 100).toFixed(1).replace('.', ',') + '%' + (f.stars ? ' · ' + f.stars + '★' : ''); }
    if (m.k === 'theme') { const g = a.funds.find(x => a.fd[x] && a.fd[x].born >= m.d0 && this.empThemeShare(x, m) >= (m.th === 'sec' ? .55 : .6)); if (g) return 'Fondo valido: ' + w.fundMap[g].name; const L = a.funds.filter(x => a.fd[x] && a.fd[x].born >= m.d0); return L.length ? 'Fondo creato, ma la quota nel tema è ' + Math.round(100 * Math.max(...L.map(x => this.empThemeShare(x, m)))) + '%' : 'Nessun fondo creato dopo l’incarico'; }
    if (m.k === 'inflow') return 'Raccolti ' + M.f.big(Math.max(0, this.empFlows() - m.f0)) + ' su ' + M.f.big(m.tg);
    if (m.k === 'count') return 'Ora ' + a.funds.length + ' fondi su ' + m.tg;
    if (m.k === 'aum') return 'Ora ' + M.f.big(this.amAum()) + ' su ' + M.f.big(m.tg);
    if (m.k === 'stars') return 'Migliore: ' + (a.funds.length ? Math.max(...a.funds.map(g => w.fundMap[g] ? w.fundMap[g].stars : 0)) : 0) + '★ su 4★';
    if (m.k === 'cost') { const c = this.empAvgTer(); return c === null ? 'Nessun fondo' : 'TER medio ora ' + c.toFixed(2).replace('.', ',') + '%'; }
    if (m.k === 'diver') { const x = new Set(a.funds.map(g => w.fundMap[g]).filter(f => f).map(fcls)).size; return 'Categorie coperte: ' + x + ' su ' + m.tg; }
    if (m.k === 'clean') { const L = a.funds.filter(g => w.day - w.fundMap[g].born > 63), lo = L.filter(g => a.fd[g].aum < m.mn).length; return lo ? lo + ' fond' + (lo === 1 ? 'o' : 'i') + ' sotto soglia su ' + L.length : 'Tutti i fondi sopra soglia'; }
    if (m.k === 'allstars') { const L = a.funds.map(g => w.fundMap[g]).filter(f => f && w.day - f.born >= 126), lo = L.filter(f => (f.stars || 3) <= 2).length; return lo ? lo + ' fond' + (lo === 1 ? 'o' : 'i') + ' sotto le 3 stelle su ' + L.length : 'Tutti a 3 stelle o più'; }
    if (m.k === 'keep') return 'Fondi aperti: ' + a.funds.length + ' (minimo ' + m.n0 + ')';
    if (m.k === 'sizeup') { const mx = a.funds.length ? Math.max(...a.funds.map(g => a.fd[g].aum)) : 0; return 'Il più grande ora ' + M.f.big(mx) + ' su ' + M.f.big(m.tg); }
    const f = w.fundMap[m.g]; if (!f || f.closed) return 'Fondo chiuso'; const r = w.PX[m.g] / m.p0 - w.PX[w.E_WORLD] / m.b0; return 'Differenza dall’indice: ' + (r >= 0 ? '+' : '') + (r * 100).toFixed(1).replace('.', ',') + '%';
  };
  GP.empFrac = function (m) {
    const a = this.p.am, w = this.w; if (!a) return null;
    if (m.k === 'launch') return a.funds.some(g => a.fd[g] && a.fd[g].born >= m.d0) ? 1 : 0;
    if (m.k === 'theme') return a.funds.some(x => a.fd[x] && a.fd[x].born >= m.d0 && this.empThemeShare(x, m) >= (m.th === 'sec' ? .55 : .6)) ? 1 : 0;
    if (m.k === 'inflow') return clp((this.empFlows() - m.f0) / m.tg, 0, 1);
    if (m.k === 'count') return clp(a.funds.length / m.tg, 0, 1);
    if (m.k === 'aum') return clp(this.amAum() / m.tg, 0, 1);
    if (m.k === 'stars') return a.funds.length ? clp(Math.max(...a.funds.map(g => w.fundMap[g] ? w.fundMap[g].stars : 0)) / 4, 0, 1) : 0;
    if (m.k === 'cost') { const c = this.empAvgTer(); return c === null ? 0 : clp(m.cap / Math.max(c, .01), 0, 1); }
    if (m.k === 'diver') return clp(new Set(a.funds.map(g => w.fundMap[g]).filter(f => f).map(fcls)).size / m.tg, 0, 1);
    if (m.k === 'clean') { const L = a.funds.filter(g => w.day - w.fundMap[g].born > 63); return L.length ? L.filter(g => a.fd[g].aum >= m.mn).length / L.length : 0; }
    if (m.k === 'allstars') { const L = a.funds.map(g => w.fundMap[g]).filter(f => f && w.day - f.born >= 126); return L.length ? L.filter(f => (f.stars || 3) >= 3).length / L.length : 0; }
    if (m.k === 'keep') return clp(a.funds.length / m.n0, 0, 1);
    if (m.k === 'sizeup') return a.funds.length ? clp(Math.max(...a.funds.map(g => a.fd[g].aum)) / m.tg, 0, 1) : 0;
    return null;
  };
  // fondo in difficoltà: vecchio di almeno 6 mesi e (in ritardo sull'indice se azionario, oppure ≤2 stelle)
  GP.empWeak = function () {
    const e = this.p.emp, a = this.p.am, w = this.w; if (!e || !a) return null; e.fixd = e.fixd || {};
    const busy = new Set(e.mand.filter(m => !m.st && m.k === 'fix').map(m => m.g)); let best = null, bs = 0;
    for (const g of a.funds) { const f = w.fundMap[g]; if (!f || !a.fd[g] || busy.has(g) || (e.fixd[g] || 0) > w.day || w.day - f.born < 126) continue;
      const eq = fcls(f) === 'eq', rel = eq ? w.ret(g, 126) - w.ret(w.E_WORLD, 126) : 0, bad = (eq && rel < -.04) || (f.stars && f.stars <= 2); if (!bad) continue;
      const s = (eq ? -rel : 0) + (f.stars && f.stars <= 2 ? .05 * (3 - f.stars) : 0); if (s > bs) { bs = s; best = g; } }
    return best;
  };
  GP.empFlows = function () { const a = this.p.am; let s = 0; if (a) for (const g of a.funds) if (a.fd[g]) s += a.fd[g].flows || 0; return s; };
  GP.empThemeShare = function (g, m) { const w = this.w, f = w.fundMap[g]; if (!f || !f.mem) return 0; let t = 0, s = 0; f.mem.forEach((x, i) => { if (x < M.NS) { t += f.w[i]; if ((m.th === 'sec' ? w.sec[x] : w.reg_[x]) === m.v) s += f.w[i]; } }); return t > 0 ? s / t : 0; };
  // esposizione diretta di un fondo per settore e per paese (un livello di fondi annidati)
  GP.fundExpo = function (gid) {
    const w = this.w, sec = {}, ct = {}, add = (o, k, x) => { o[k] = (o[k] || 0) + x; };
    const visit = (g, x, depth) => {
      const c = M.cls(g);
      if (g < M.NS) { add(sec, M.SECT[w.sec[g]].n, x); add(ct, M.EXCH[w.exch[g]].ct, x); return; }
      if (c === 'b') { const b = w.bondOf(g); if (!b) { add(sec, 'Altro', x); return; } add(ct, M.CT[b.ct].n, x); add(sec, b.corp >= 0 ? 'Obbl. societarie · ' + M.SECT[w.sec[b.corp]].n : 'Titoli di Stato', x); return; }
      const f = w.fundMap[g]; if (f && depth < 2 && f.mem) { f.mem.forEach((m, i) => visit(m, x * f.w[i], depth + 1)); if (f.cashW > 0) { add(sec, 'Liquidità', x * f.cashW); add(ct, 'Non attribuibile', x * f.cashW); } return; }
      add(sec, c === 'c' ? 'Materie prime' : c === 'x' ? 'Cripto' : c === 'y' ? 'Valute' : 'Altro', x); add(ct, 'Non attribuibile', x);
    };
    const f = w.fundMap[gid]; if (!f || !f.mem) return null;
    f.mem.forEach((m, i) => visit(m, f.w[i], 0)); if (f.cashW > 0) { add(sec, 'Liquidità', f.cashW); add(ct, 'Non attribuibile', f.cashW); }
    const fin = o => { const L = Object.entries(o).sort((a, b) => b[1] - a[1]), s = L.reduce((p, q) => p + q[1], 0) || 1; return L.map(([n, v]) => [n, v / s]); };
    return { sec: fin(sec), ct: fin(ct) };
  };
  GP.empAvgTer = function () { const a = this.p.am; let s = 0, t = 0; for (const g of a.funds) { const f = this.w.fundMap[g]; if (!f) continue; const x = Math.max(1, a.fd[g].aum); s += x * f.ter; t += x; } return t ? s / t : null; };
  GP.empCheck = function (m) { // 'ok' | 'fail' | null
    const a = this.p.am, w = this.w, late = w.day >= m.due;
    if (m.k === 'launch') { const ok = a.funds.some(g => { const f = w.fundMap[g], d = a.fd[g]; return f && d && d.born >= m.d0 && f.kind === m.kind && (!m.prod || m.prod === 'etf' || (f.prod || 'fc') === m.prod) && fcls(f) === m.cls && f.ter <= m.ter + 1e-9 && (d.seed0 || d.seedU * 100) >= m.seed - 1; }); return ok ? 'ok' : late ? 'fail' : null; }
    if (m.k === 'fix') { if (!a.funds.includes(m.g)) return 'ok'; const f = w.fundMap[m.g]; if (!late) return null; const r = w.PX[m.g] / m.p0 - (m.eq ? w.PX[w.E_WORLD] / m.b0 : 1); return r >= 0 || (f.stars || 0) >= 3 ? 'ok' : 'fail'; }
    if (m.k === 'theme') { const ok = a.funds.some(g => { const f = w.fundMap[g], d = a.fd[g]; return f && d && d.born >= m.d0 && (d.seed0 || d.seedU * 100) >= m.seed - 1 && this.empThemeShare(g, m) >= (m.th === 'sec' ? .55 : .6); }); return ok ? 'ok' : late ? 'fail' : null; }
    if (m.k === 'inflow') return this.empFlows() - m.f0 >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'count') return a.funds.length >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'aum') return this.amAum() >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'stars') { const ok = a.funds.some(g => w.fundMap[g] && w.fundMap[g].stars >= 4 && w.day - w.fundMap[g].born >= 126); return ok ? 'ok' : late ? 'fail' : null; }
    if (m.k === 'cost') { if (!late) return null; const c = this.empAvgTer(); return c !== null && c <= m.cap ? 'ok' : 'fail'; }
    if (m.k === 'diver') return new Set(a.funds.map(g => w.fundMap[g]).filter(f => f).map(fcls)).size >= m.tg ? 'ok' : late ? 'fail' : null;
    if (m.k === 'clean') { const L = a.funds.filter(g => w.day - w.fundMap[g].born > 63); if (L.every(g => a.fd[g].aum >= m.mn)) return L.length ? 'ok' : late ? 'fail' : null; return late ? 'fail' : null; }
    if (m.k === 'allstars') { const L = a.funds.map(g => w.fundMap[g]).filter(f => f && w.day - f.born >= 126); if (L.length >= 1 && L.every(f => (f.stars || 3) >= 3)) return 'ok'; return late ? 'fail' : null; }
    if (m.k === 'keep') { if (a.funds.length < m.n0) return 'fail'; return late ? 'ok' : null; }
    if (m.k === 'sizeup') return a.funds.some(g => a.fd[g].aum >= m.tg) ? 'ok' : late ? 'fail' : null;
    if (m.k === 'perf') { if (!late) return null; const f = w.fundMap[m.g]; if (!f || f.closed) return 'fail'; return w.PX[m.g] / m.p0 - w.PX[w.E_WORLD] / m.b0 >= m.x ? 'ok' : 'fail'; }
    return null;
  };

  /* ---------- ciclo mensile / annuale ---------- */
  const amDay1 = GP.amDay;
  GP.amDay = function () { amDay1.call(this); const a = this.p.am; if (a && a.emp && a.dm === 0 && a.hist.length && a.hist[a.hist.length - 1].d === this.w.day) this.empMonth(); };
  GP.empPromoTry = function () {
    const e = this.p.emp, a = this.p.am, w = this.w; if (!e || !a || !a.emp) return;
    if (e.trust >= (w.ext >= 13 ? 74 : 66) && e.lv < M.EMPLV.length - 1 && w.day - (e.promoAt || e.since) >= (w.ext >= 13 ? 315 + 105 * e.lv : 200) && (w.ext < 13 || (e.done || 0) - (e.doneP || 0) >= 3)) { e.doneP = e.done || 0; const old = M.EMPLV[e.lv]; e.lv++; e.promoAt = w.day; const nw = M.EMPLV[e.lv]; e.sal = Math.round(e.sal * nw.sal / old.sal / 500) * 500; a.cash += M.EMPTIER[e.firm.tier].budget * .5; e.trust = 62; this.say('Promozione! Ora sei ' + nw.n + ': stipendio ' + M.f.eur(e.sal) + ' lordi, fino a ' + nw.funds + ' fondi', 'up'); e.hist.push({ d: w.day, t: 'Promosso a ' + nw.n }); return true; }
    return false;
  };
  GP.empMonth = function () {
    const e = this.p.emp, a = this.p.am, w = this.w; if (!e || !a || !a.emp) return; const LV = M.EMPLV[e.lv];
    if (w.ext >= 13 && w.day - (e.rv6 || e.since) >= 126) { e.rv6 = w.day; this.empPromoTry(); }
    const net = netOf(e.sal) / 12; const keep = w.ext >= 16 ? net * .3 : net; this.p.cash += keep; e.earned = (e.earned || 0) + keep; e.lastRev = a.hist.length ? a.hist[a.hist.length - 1].rev : 0;
    // fiducia: qualità dei fondi e attività
    let dt = 0; if (a.funds.length) { const q = this.amQuality(); dt += clp((q - .4) * 2.5, -1, 1.4); if (w.ext >= 13) { if (dt > 0) dt *= .55; if (e.trust > 68) dt -= (e.trust - 68) / 25; } } else if (w.day - e.since > 63) dt -= 1;
    if (this.amStaffPenalty && a.funds.length > LV.funds) dt -= 1;
    e.trust = clp(e.trust + dt, 0, 100);
    for (const m of e.mand) { if (m.st) continue; const r = this.empCheck(m); const luck = m.k === 'stars' || m.k === 'perf' || m.k === 'inflow' || m.k === 'fix'; if (r === 'ok') { m.st = 1; e.done = (e.done || 0) + 1; e.trust = clp(e.trust + (w.ext >= 13 ? (luck ? 4 : 5.5) : (luck ? 7 : 9)), 0, 100); e.pool = (e.pool || 0) + e.sal * .025; this.say('Mandato completato: ' + m.t + ' (+ fiducia)', 'up'); e.hist.push({ d: w.day, t: 'Mandato completato: ' + m.t }); } else if (r === 'fail') { m.st = 2; e.fail = (e.fail || 0) + 1; e.trust = clp(e.trust - (w.ext >= 13 ? (luck ? 5 : 9) : (luck ? 4 : 8)), 0, 100); this.say('Mandato non raggiunto: ' + m.t, 'dn'); e.hist.push({ d: w.day, t: 'Mandato non raggiunto: ' + m.t }); } }
    e.mand = e.mand.filter(m => !m.st || w.day - m.due < 126).slice(-10);
    if (w.day - e.since > 5 && e.mand.filter(m => !m.st && m.k === 'fix').length < 1 && this.empWeak() !== null) this.empNewMandate('fix');
    const act = e.mand.filter(m => !m.st).length; if (act < (e.lv >= 2 ? 4 : 3) && w.day - e.since > 5) this.empNewMandate();
    e.offers = (e.offers || []).filter(o => o.exp >= w.day);
    const X13 = w.ext >= 13;
    if (e.trust >= (X13 ? 62 : 52) && w.day - e.since >= (X13 ? 189 : 126) && !e.offers.length && w.day - (e.lastPoach || 0) >= (X13 ? 189 : 105)) {
      const hu = M.hu(this.st.seed + 8686, Math.floor(w.day / 21), 3), p = X13 ? .09 + (e.trust - 62) / 260 : .16 + (e.trust - 52) / 160;
      if (hu < p) { const ro = this.empRoster().filter(R => R.id !== e.firm.id && this.empCool(R.id) === 0 && (w.ext < 14 || R.tier <= e.firm.tier + 1)), R = ro.length ? ro[Math.floor(M.hu(this.st.seed + 8687, Math.floor(w.day / 21), 4) * ro.length) % ro.length] : null;
        if (R) { const sal = Math.max(Math.round(e.sal * ((X13 ? 1.04 : 1.08) + (X13 ? .16 : .25) * M.hu(this.st.seed + 8688, R.id, Math.floor(w.day / 21))) / 500) * 500, Math.round(R.sal0 * M.EMPLV[e.lv].sal / 500) * 500); e.offers.push({ id: R.id, firm: R, sal, lv: e.lv, exp: w.day + 42, poach: true }); e.lastPoach = w.day; this.say(R.n + ' ti ha contattato: ' + M.f.eur(sal) + ' lordi l’anno come ' + M.EMPLV[e.lv].n, 'up'); e.hist.push({ d: w.day, t: 'Offerta da ' + R.n + ': ' + M.f.eur(sal) + ' lordi' }); } } }
    if (e.trust < (w.ext >= 13 ? 16 : 12) && w.day - e.since > 90) { this.empLeave('fired'); return; }
    if (e.trust < 30 && !e.warn) { e.warn = w.day; this.say('La direzione è insoddisfatta: la tua fiducia è bassa', 'dn'); } else if (e.trust >= 40) e.warn = 0;
  };
  const amYearEnd1 = GP.amYearEnd;
  GP.amYearEnd = function () {
    amYearEnd1.call(this); const e = this.p.emp, a = this.p.am; if (!e || !a || !a.emp) return; const w = this.w;
    const ten = clp((w.day - e.since) / 252, .15, 1), bon = Math.round(ten * e.sal * clp((e.trust - 35) / 120, 0, w.ext >= 13 ? .4 : .55) + (e.pool || 0)); e.pool = 0; e.lastBonus = bon;
    if (bon > 0) { const net = netOf(e.sal + bon) - netOf(e.sal); this.p.cash += net; e.earned = (e.earned || 0) + net; e.bonusTot = (e.bonusTot || 0) + net; this.say('Bonus annuale da ' + e.firm.n + ': ' + M.f.eur(net) + ' netti', 'up'); }
    e.hist.push({ d: w.day, t: 'Bonus annuale: ' + M.f.eur(bon) + ' lordi (fiducia ' + Math.round(e.trust) + ')' });
    const pr = this.empPromoTry();
    if (!pr && e.trust < 22) { this.empLeave('fired'); }
  };
  // modifiche alla scrivania del dipendente
  const amLim1 = GP.amLim;
  GP.amLim = function () { const L = amLim1.call(this), a = this.p.am; if (a && a.emp && this.p.emp) return Object.assign({}, L, { funds: M.EMPLV[this.p.emp.lv].funds, staff: 60 }); return L; };
  const amCost1 = GP.amCost; GP.amCost = function () { return this.p.am && this.p.am.emp ? 0 : amCost1.call(this); };
  const amValue1 = GP.amValue; GP.amValue = function () { return this.p.am && this.p.am.emp ? 0 : amValue1.call(this); };
  const createFund1 = GP.createFund;
  GP.createFund = function (spec) { const r = createFund1.call(this, spec), a = this.p.am; if (r.ok && a && a.emp && a.fd[r.gid]) a.fd[r.gid].seed0 = spec.seed || 0; return r; };
  const amBoard1 = GP.amBoard;
  GP.amBoard = function () {
    let rows = amBoard1.call(this); const e = this.p.emp, a = this.p.am;
    if (e && a && a.emp && e.firm) { const er = rows.find(r => !r.me && r.id === e.firm.id), desk = rows.find(r => r.me); if (er) { rows = rows.filter(r => r !== desk).map(r => r === er ? Object.assign({}, r, { me: true }) : r); rows.forEach((r, i) => { r.rank = i + 1; }); } }
    return rows;
  };
  GP.empResign = function () { return this.empLeave('resign'); };
  GP.empSwitch = function (id) {
    const e = this.p.emp, o = (e && e.offers || []).find(x => x.id === id && x.poach); if (!o || o.exp < this.w.day) return { ok: false, msg: 'Offerta non più valida' };
    const keep = Object.assign({}, o), old = e.firm.n; this.empLeave('resign'); e.offers = [keep]; const r = this.empAccept(id); if (!r.ok) return r;
    e.lv = keep.lv; e.promoAt = this.w.day; e.hist.push({ d: this.w.day, t: 'Passato da ' + old + ' a ' + keep.firm.n + ' (' + M.f.eur(keep.sal) + ' lordi)' }); this.say('Cambio di società: ora lavori per ' + keep.firm.n, 'up'); return { ok: true };
  };
  GP.empDecline = function (id) { const e = this.p.emp; e.offers = (e.offers || []).filter(o => o.id !== id); return { ok: true }; };
})();

