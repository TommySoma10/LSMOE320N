/* ================= SOCIETÀ ================= */
M.QK = 1.8;
M.COPOS = [{ n: 'Economico', d: 'Prezzi e costi più bassi, mercato più ampio ma qualità inferiore', q: -10, vc: .82, pm: .84, sz: 1.38, sal: .94, rent: .91, pr: 1.22, rq: 0, rb: 0 }, { n: 'Standard', d: 'Posizionamento medio di mercato', q: 0, vc: 1, pm: 1, sz: 1, sal: 1, rent: 1, pr: 1, rq: 0, rb: 0 }, { n: 'Premium', d: 'Qualità alta e prezzi più alti, clientela più ristretta', q: 6, vc: 1.18, pm: 1.2, sz: .88, sal: 1.08, rent: 1.12, pr: .93, rq: 54, rb: 21 }, { n: 'Lusso', d: 'Prodotto d\'élite: prezzi molto alti, pochi clienti, costi elevati', q: 10, vc: 1.35, pm: 1.45, sz: .7, sal: 1.2, rent: 1.35, pr: .88, rq: 60, rb: 30 }];
GP.coPos = function (c) {
  const i = c.pos === undefined ? 1 : c.pos, P = M.COPOS[i]; if (i === 1) return P; const T = M.CTYPES[c.type], k = T.kPos ? T.kPos[i] : 1; if (k === 1) return P;
  const X = T._px = T._px || {}; let x = X[i]; if (!x || x.k !== k || x.src !== P.pm + P.vc) { const s = v => 1 + (v - 1) * k; x = X[i] = Object.assign({}, P, { q: P.q * Math.min(1, k), pm: s(P.pm), vc: s(P.vc), sal: s(P.sal), rent: s(P.rent), sz: s(P.sz), pr: s(P.pr), rq: P.rq ? 30 + (P.rq - 30) * (.5 + .5 * Math.min(1, k)) * (T.rqS || 1) : 0, rb: P.rb ? 8 + (P.rb - 8) * (.5 + .5 * Math.min(1, k)) : 0, src: P.pm + P.vc, k }); if (!P.rq) { x.rq = 0; x.rb = 0; } } return x;
};
GP.coReqBudget = function (c, kind, target) { const refRev = this.coRefRev(c); if (kind === 'q') { const x = Math.min(.97, Math.max(0, (target - 30 - this.coPos(c).q) / 65)); return Math.round(-Math.log(1 - x) * (M.QK * (.12 * refRev + 8000)) / 100) * 100; } const x = Math.min(.97, Math.max(0, (target - 8) / 85)); return Math.round(-Math.log(1 - x) * (M.QK * (.08 * refRev + 5000)) / 100) * 100; };
GP.setCoPos = function (c, i) { const a = this.coPos(c).pm, o = c.pos === undefined ? 1 : c.pos; if (i === o) return; c.pos = i; const b = this.coPos(c).pm; c.price = +(c.price * b / a).toFixed(c.price < 10 ? 3 : 2); this.refreshCompany(c); this.dirty = true; };
GP.frOutlet = function (c) {
  const T = M.CTYPES[c.type], w = this.w, PO = this.coPos(c); const fa = Math.min(2, Math.pow(Math.max(5, c.quality) / 50, .9) * (1 + c.brand / 100 * .9));
  const units = T.mkt * .25 * w.demand * fa * PO.sz, rev = units * c.price, g = 1 - T.vc * w.cpi * PO.vc / c.price;
  const fm = g * .55 - (c.frR || .06) - .06; return { units, rev, g, fm, cap: Math.round(1.1 * c.brand), fee: Math.round(T.start * .1 * (.4 + c.brand / 60) / 100) * 100 };
};
GP.setFr = function (c, t, rate) { const o = this.frOutlet(c); if (rate !== undefined) c.frR = M.clamp(rate, .03, .12); if (t !== undefined) c.frT = M.clamp(Math.round(t), 0, 300); this.refreshCompany(c); this.dirty = true; return { ok: true }; };
GP.frMonth = function (c) {
  const r = this.rng, T = M.CTYPES[c.type]; c.fr = c.fr || 0; const o = this.frOutlet(c), tgt = Math.min(c.frT || 0, o.cap);
  if (o.fm <= 0 && c.fr > 0 && r.u() < .35) { c.fr = Math.max(0, c.fr - Math.ceil(c.fr * .08)); (c.log = c.log || []).push({ d: this.w.day, t: 'Affiliati in uscita: royalty troppo alta per i margini' }); }
  else if (c.fr < tgt && o.fm > 0 && c.brand >= 12) { const p = M.clamp(2.2 * o.fm, 0, .3) * Math.min(1, (c.brand + 10) / 55) * Math.min(1, c.quality / 45); let n = 0; const tries = Math.max(1, Math.ceil(c.fr * .12) + 1); for (let i = 0; i < tries; i++) if (r.u() < p && c.fr + n < tgt) n++; if (n) { c.fr += n; c.cash += n * o.fee; (c.log = c.log || []).push({ d: this.w.day, t: n + (n > 1 ? ' nuovi affiliati' : ' nuovo affiliato') + ' in franchising (' + M.f.eur(n * o.fee) + ' di ingresso)' }); } }
  else if (c.fr > tgt) { c.fr = tgt; }
  if (c.fr > 0 && r.u() < .02 * c.fr / (c.fr + 40)) { const loss = Math.max(1, Math.round(c.fr * .05)); c.fr = Math.max(0, c.fr - loss); c.brand = Math.max(0, c.brand - 3); const t = 'Scandalo in un punto affiliato: ' + loss + ' chiusi, brand −3'; (c.log = c.log || []).push({ d: this.w.day, t }); this.say(c.name + ': ' + t, 'dn'); }
  if (c.log && c.log.length > 15) c.log.splice(0, c.log.length - 15);
};
GP.companyMetrics = function (c) {
  const T = M.CTYPES[c.type], w = this.w, cpi = w.cpi, PO = this.coPos(c); const refP = T.refP * cpi * PO.pm; const ev = c.ev;
  const GX = c.gfx || null; /* servizi della sede centrale del gruppo (v3.41): assente = conti identici a prima */
  const SX = this.strFx ? this.strFx(c) : null; /* strategia (ext 49): linee di prodotto e ciclo di vita */
  const sitesF = 1 + .65 * (Math.pow(c.rmp ? Math.max(.5, c.sites - c.rmp) : c.sites, .9) - 1); /* rmp: sedi ancora in avviamento (ext 52) */ const msize = T.mkt * sitesF * w.demand * (1 + (ev.demand || 0)) * PO.sz * (SX ? SX.ms : 1);
  const attract = (SX ? SX.at : 1) * Math.min(4, Math.pow(Math.max(5, c.quality) / 50, .9) * (1 + c.brand / 100 * .9) / Math.pow(c.price / refP, T.e) * (this.st.ext >= 17 && c.price / refP > 1.0 ? Math.pow(1.0 / (c.price / refP), 10) : 1) * (1 + ((c.ceo ? c.ceo.q : 50) - 50) / 450) * (1 + .04 * ((c.team && c.team.cmo) || 0)));
  const posF = PO.rq ? Math.min(1, Math.pow(Math.max(5, c.quality) / PO.rq, 2.2)) * Math.min(1, Math.pow((c.brand + 8) / (PO.rb + 8), 1.3)) : 1;
  const RX = c.rv ? this.rvFx(c, attract * posF) : null; /* concorrenti (ext 52): assenti = conti identici a prima */
  const demand = msize * attract * posF * c.shock * (ev.viral > 0 ? 1.12 : 1) * (ev.rival > 0 ? .9 : 1) * (c.integ > 0 ? .95 : 1) * (c.rivF || 1) * (SX ? SX.lc : 1) * (GX ? GX.dm : 1) * (RX ? RX.d * RX.s : 1);
  const PX = this.pplFx ? this.pplFx(c) : null; /* persone (ext 48): clima, formazione, politica salariale */
  const cap = c.emp * T.prod * PO.pr * (1 + .22 * c.auto) * (ev.strike > 0 ? .8 : 1) * (ev.brk > 0 ? .85 : 1) * (c.hrs ? 1.15 : 1) * (PX ? PX.pm : 1);
  const units = Math.min(demand, cap), prem = demand > cap * 1.02 ? M.clamp(.005 * (c.quality - 45) + .003 * (c.brand - 20), -.1, .22) : 0; let rev = units * c.price * (1 + prem); /* con la capacità piena, qualità e marca si trasformano in prezzo */
  const varc = units * T.vc * cpi * PO.vc * (1 - .03 * c.auto) * (c.ceo ? 1 - (c.ceo.q - 50) / 1000 : 1) * (1 - .025 * ((c.team && c.team.coo) || 0)) * (ev.sup > 0 ? 1.12 : 1) * (c.sup === 1 ? .92 : c.sup === 2 ? 1.1 : 1) * (GX ? 1 - GX.v : 1);
  const fr = c.fr || 0, cxl = (c.sites > 1 || fr > 0) ? (.011 * (c.sites - 1) + .003 * fr) * (c.ceo ? Math.max(.25, 1.15 - c.ceo.q / 100) : 1) : 0;
  const sal = c.emp * T.sal * cpi * PO.sal * (1 + cxl) * (ev.wage > 0 ? 1.06 : 1) * (c.hrs ? 1.1 : 1) * (PX ? PX.sm : 1), rent = c.sites * T.rent * cpi * PO.rent * (1 - (c.syn || 0)) * (1 + cxl);
  const fo = fr > 0 ? this.frOutlet(c) : null, roy = fo ? fr * fo.rev * (c.frR || .06) / (1 + fr / 60) : 0, frSup = fo ? fr * fo.rev * .012 / (1 + fr / 60) : 0;
  const rev0 = rev; rev += roy;
  const admin = 1500 * cpi + .03 * rev0 + (c.ceo ? c.ceo.sal : 0) + frSup + (c.tp || 0) + (PX ? PX.extra : 0) + (SX ? SX.cx * rev0 : 0) + (this.riskPrem ? this.riskPrem(c) * rev0 : 0) + (RX ? RX.cx * rev0 : 0) + (GX ? GX.a + GX.cx * rev0 - GX.ad * (1500 * cpi + .03 * rev0) : 0);
  const ebitda = rev - varc - sal - rent - admin - c.mkt - c.rnd;
  const dep = this.st.ext >= 52 ? Math.min(Math.max(0, c.book), c.book0 / 96) : c.book0 / 60; /* ext 52: ammortamento in 8 anni; ciò che è già ammortizzato non pesa più sull'utile */ const interest = Math.max(0, c.debt - (c.bd || 0)) * (w.pol + 3.5 + this.spreadAdd(c)) / 100 / 12 * (1 - .15 * ((c.team && c.team.cfo) || 0)) * (GX ? GX.i : 1) + (c.bdc || 0) / 12; /* prestiti bancari al tasso bancario + cedole delle obbligazioni emesse */ const ebt = ebitda - dep - interest; const tax = Math.max(0, ebt) * TAXCO;
  const pxs = M.clamp(.005 * (c.quality - 45) + .003 * (c.brand - 20), -.1, .22), avr = .03 + (SX ? SX.cx : 0) + (this.riskPrem ? this.riskPrem(c) : 0) + (RX ? RX.cx : 0) + (GX ? GX.cx - .03 * GX.ad : 0); /* servono ai conti dell'estero */
  return { rvd: RX ? RX.d : 0, pxs, avr, roy, frSup, fr, cxl, posF, refP, demand, cap, units, util: cap > 0 ? units / cap : 0, rev, varc, sal, rent, admin, ebitda, dep, interest, ebt, tax, net: ebt - tax, cf: ebitda - interest - tax, attract, margin: rev > 0 ? ebitda / rev : 0 };
};
GP.newCompany = function (type, name, o) {
  const T = M.CTYPES[type]; const emp = Math.ceil(.6 * T.mkt / T.prod);
  const c = Object.assign({ id: this.p.cid++, type, name, price: T.refP * this.w.cpi, quality: 40, brand: 15, mkt: Math.round(.02 * T.mkt * T.refP / 100) * 100, rnd: Math.round(.02 * T.mkt * T.refP / 100) * 100, emp, auto: 0, sites: 1, cash: 0, debt: 0, book: T.start, book0: T.start, born: this.w.day, shock: 1, ev: {}, hist: [], acc: { rev: 0, eb: 0, net: 0, units: 0 }, dm: 0, listed: false, gid: 0, sharesTot: 1e6, payout: .3, invested: 0, ebA: 0, lastEv: '' }, o || {});
  return c;
};
GP.companyCost = function (type, loanPct) { const T = M.CTYPES[type]; const m = this.newCompany(type, 'x'); const buf = Math.round((m.emp * T.sal + T.rent + m.mkt + m.rnd) * 2 / 1000) * 1000; return { start: T.start, buffer: buf, total: T.start + buf, maxLoan: Math.round(T.start * .7) }; };
GP.createCompany = function (type, name, loan) {
  const p = this.p; const cc = this.companyCost(type); if (!name || name.length < 2) return { ok: false, msg: 'Scegli un nome per la società' };
  loan = Math.max(0, Math.min(loan || 0, cc.maxLoan)); const eq = cc.total - loan;
  if (p.cash < eq) return { ok: false, msg: 'Servono ' + M.f.eur(eq) + ' di liquidità personale (hai ' + M.f.eur(p.cash) + ')' };
  if (p.companies.length >= this.coMax()) return { ok: false, msg: this.coMaxMsg() };
  const c = this.newCompany(type, name.trim()); c.cash = cc.buffer; c.debt = loan; c.invested = eq; p.cash -= eq; p.companies.push(c); this.refreshCompany(c);
  this.say('Fondata la società ' + c.name + ' (' + M.CTYPES[type].n + ')', 'up'); return { ok: true, c };
};
GP.companyEbA = function (c) {
  const h = c.hist.slice(-12); if (h.length >= 3) { let s = 0; for (const x of h) s += x.eb; return s / h.length * 12; }
  const m = this.companyMetrics(c); return m.ebitda * 12 * (h.length ? .8 : .6);
};
GP.refreshCompany = function (c) { c.ebA = this.companyEbA(c); c.m = this.companyMetrics(c); };
/* v3.32: dati di mercato: titoli quotati vivi dello stesso settore e sottosettore (mediana P/E, dividendo, rendimento 1 anno, i 3 più grandi); in cache per giorno */
GP.comps = function (sec, sub, withRet) {
  const w = this.w, C = this._compsC && this._compsC.d === w.day ? this._compsC : (this._compsC = { d: w.day, m: {} }), key = sec + '.' + sub + (withRet ? 'r' : '');
  if (C.m[key]) return C.m[key];
  const pe = [], dy = [], rr = [], caps = [];
  for (let i = 0; i < M.NS; i++) { if (w.sec[i] !== sec || w.sub[i] !== sub || !w.alive[i] || (w.res && w.res[i])) continue; const P = w.PX[i], e = w.eps[i]; caps.push([w.capM(i), i]); if (e > 0 && P > 0) { pe.push(P / e); dy.push(w.pay[i] * e / P); } if (withRet) { const r = w.ret(i, 252); if (isFinite(r)) rr.push(r); } }
  const med = a => { if (!a.length) return 0; a.sort((x, y) => x - y); const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
  caps.sort((x, y) => y[0] - x[0]);
  return C.m[key] = { n: caps.length, pe: med(pe), dy: med(dy), r1: withRet ? med(rr) : null, top: caps.slice(0, 3).map(z => z[1]) };
};
/* tipo di società che corrisponde a un titolo quotato (stesso settore e sottosettore) */
GP.typeForStock = function (g) { const sec = this.w.sec[g], sub = this.w.sub[g]; const i = M.CTYPES.findIndex(T => T.sec === sec && T.sub === sub); return i >= 0 ? i : M.CTYPES.findIndex(T => T.sec === sec); };
/* multiplo di valore: P/E statico del settore, mescolato per metà con la mediana vera del sottosettore (limitata a 0,6–1,6 volte) */
GP.liveSecPe = function (T) { const st = M.SECT[T.sec].pe; if (T.sub === undefined || !this.w) return st; const cm = this.comps(T.sec, T.sub); if (cm.n < 5 || !(cm.pe > 0)) return st; return .5 * st + .5 * M.clamp(cm.pe, .6 * st, 1.6 * st); };
GP.companyMult = function (c) { return (3 + (this.st.ext >= 17 ? this.liveSecPe(M.CTYPES[c.type]) : M.SECT[M.CTYPES[c.type].sec].pe) / 12) * (this.st.ext >= 17 ? ([1, 1, 1, .7, 1, 1, 1, .5][c.type] || 1) : 1); };
GP.companyEquity = function (c) {
  let ev = Math.max(.35 * c.book, c.ebA * this.companyMult(c) * (c.listed ? this.w.vf : 1));
  if (c.v0 && !c.listed) { const k = (this.w.day - c.v0[1]) / 252, b = c.v0[0] + Math.max(0, c.book - c.v0[2]); if (k < 1 && ev > b) ev = b + (ev - b) * Math.max(0, k); } /* ext 52: il primo anno il valore parte da quanto è costata e sale con i risultati */
  return Math.max(0, ev - c.debt + c.cash + this.pfValue(c) + this.childEq(c));
};
GP.companyDay = function (c) {
  const m = this.companyMetrics(c); c.m = m; const k = 1 / 21;
  c.cash += m.cf * k; c.acc.rev += m.rev * k; c.acc.eb += m.ebitda * k; c.acc.net += m.net * k; c.acc.units += m.units * k;
  if (c.cash < 0) c.cash += c.cash * (this.w.pol + 8) / 100 / 252;
  c.dm++; if (c.dm >= 21) { c.dm = 0; this.companyMonth(c); if (this.p.companies.includes(c)) this.corpMonth(c); }
  if (c.listed) { c.ebA = this.companyEbA(c); }
  else if (this.w.day % 5 === 0) c.ebA = this.companyEbA(c);
};
GP.companyMonth = function (c) {
  const T = M.CTYPES[c.type], w = this.w, r = this.rng; const m = c.m || this.companyMetrics(c);
  c.hist.push({ d: w.day, rev: c.acc.rev, eb: c.acc.eb, net: c.acc.net, units: c.acc.units, util: m.util, price: c.price, cash: c.cash, debt: c.debt, emp: c.emp, q: c.quality, b: c.brand, sites: c.sites, fr: c.fr || 0, roy: m.roy || 0, cap: m.cap, dem: m.demand }); if (c.hist.length > 60) c.hist.shift();
  if (c.fr || c.frT) this.frMonth(c);
  if (c.ceo && c.ceo.aut) this.ceoRun(c);
  const refRev = this.coRefRev(c);
  const qT = 30 + this.coPos(c).q + 65 * (1 - Math.exp(-c.rnd / (M.QK * (.12 * refRev + 8000)))) - 5 * (c.fr || 0) / ((c.fr || 0) + 25) + (c.sup === 1 ? -4 : c.sup === 2 ? 5 : 0) + (c.gfx ? c.gfx.q : 0); c.quality = M.clamp(c.quality + .08 * (qT - c.quality), 5, 99);
  const bT = 8 + 85 * (1 - Math.exp(-c.mkt / (M.QK * (.08 * refRev + 5000)))) + (c.sup === 2 ? 3 : 0) + (c.gfx ? c.gfx.b : 0); c.brand = M.clamp(c.brand + .06 * (bT - c.brand), 0, 98);
  c.book = Math.max(0, c.book - c.book0 / (this.st.ext >= 52 ? 96 : 60));
  c.shock = M.clamp(1 + .05 * r.n(), .85, 1.15);
  for (const k of ['strike', 'viral', 'sup', 'rival', 'wage', 'brk']) if (c.ev[k] > 0) c.ev[k]--;
  c.ev.demand = 0;
  if (r.u() < (this.st.ext >= 34 ? .085 : .06)) {
    const e = r.i(this.st.ext >= 34 ? 11 : 5); const mo = Math.max(5000, m.ebitda);
    if (e === 0) { c.ev.strike = 1; c.lastEv = 'Sciopero: capacità produttiva ridotta del 20% per un mese'; }
    else if (e === 1) { const cost = this.riskCost(c, Math.round(mo * (.6 + r.u()) / 1000) * 1000 + 8000); c.cash -= cost; c.lastEv = 'Causa legale: pagati ' + M.f.eur(cost); }
    else if (e === 2) { c.ev.viral = 1; c.brand = Math.min(98, c.brand + 8); c.lastEv = 'Recensione virale: domanda in aumento per un mese'; }
    else if (e === 3) { c.ev.sup = 3; c.lastEv = 'Rincaro delle materie prime: costi variabili +12% per 3 mesi'; }
    else if (e === 4) { const g = Math.round(c.emp * T.sal * .8 / 1000) * 1000; c.cash += g; c.lastEv = 'Bando pubblico vinto: contributo di ' + M.f.eur(g); }
    else if (e === 5 && this.rvOn && this.rvOn(c)) { const R = this.rvEntry(c, true); c.lastEv = R.n + ' apre vicino a te: ora hai ' + c.rv.length + ' concorrenti in zona'; }
    else if (e === 5) { c.ev.rival = c.brand >= 55 ? 2 : 4; c.lastEv = 'Un concorrente apre vicino a te: domanda −10% per ' + c.ev.rival + ' mesi' + (c.brand >= 55 ? ' (il tuo marchio forte limita il danno)' : ''); }
    else if (e === 6) { const cost = this.riskCost(c, Math.round(Math.max(6000, .02 * m.rev) / 1000) * 1000); c.cash -= cost; c.lastEv = 'Controllo fiscale: regolarizzazioni e consulenti per ' + M.f.eur(cost); }
    else if (e === 7) { c.ev.wage = 6; c.lastEv = 'Pressione sui salari: stipendi +6% per 6 mesi'; }
    else if (e === 8) { c.ev.brk = c.auto >= 3 ? 1 : 2; const cost = this.riskCost(c, Math.round(Math.max(4000, .25 * m.ebitda) / 1000) * 1000); c.cash -= cost; c.lastEv = 'Guasto agli impianti: capacità −15% per ' + c.ev.brk + (c.ev.brk > 1 ? ' mesi' : ' mese') + ', riparazione ' + M.f.eur(cost) + (c.auto >= 3 ? ' (l\'automazione ha ridotto i tempi)' : ''); }
    else if (e === 9) { const g = Math.round(Math.max(8000, 1.5 * mo) / 1000) * 1000; c.cash += g; c.lastEv = 'Commessa importante: incassati ' + M.f.eur(g); }
    else { const g = Math.round(Math.max(5000, c.book0 / 12) / 1000) * 1000; c.cash += g; c.lastEv = 'Incentivo per gli investimenti: contributo di ' + M.f.eur(g); }
    (c.log = c.log || []).push({ d: this.w.day, t: c.lastEv }); if (c.log.length > 15) c.log.shift();
    this.say(c.name + ': ' + c.lastEv, e === 2 || e === 4 || e === 9 || e === 10 ? 'up' : 'dn');
  }
  c.acc = { rev: 0, eb: 0, net: 0, units: 0 };
  if (c.listed && c.payout > 0 && c.cash > 0) {
    const div = Math.min(c.cash * .5, Math.max(0, c.hist[c.hist.length - 1].net) * c.payout);
    if (div > 0) { c.cash -= div; const own = (this.p.pos[c.gid] ? this.p.pos[c.gid].q : 0) / c.sharesTot; const v = div * own * (1 - (this.st.tax ? TAXDIV : 0)); this.p.cash += v; this.p.divRecv += v; }
  }
  if (c.cash < -(3 * (m.sal + m.rent + m.varc) + .3 * c.book0)) { this.companyBankrupt(c); return; }
  if (this.p.offers.length === 0 || w.day % 63 < 21) { }
  if (w.day % 63 === 0) this.genOffers();
};
GP.companyBankrupt = function (c) {
  this.say(c.name + ' è fallita: i creditori prendono il controllo', 'dn');
  if (c.listed) { const x = this.p.pos[c.gid]; if (x) { this.w.PX[c.gid] = Math.max(.01, this.w.PX[c.gid] * .03); } const wx = this.w.extra.findIndex(e => e.gid === c.gid); if (wx >= 0) this.w.extra.splice(wx, 1); }
  this.p.companies = this.p.companies.filter(x => x !== c); this.p.hb = this.p.hb.filter(b => b.cid !== c.id); for (const z of this.p.companies) if (z.of === c.id) z.of = 0;
};
GP.setCo = function (c, k, v) { c[k] = v; this.refreshCompany(c); this.dirty = true; };
GP.hire = function (c, n) {
  const T = M.CTYPES[c.type]; const cost = Math.abs(n) * T.sal * this.w.cpi * (n > 0 ? 1 : 3);
  if (n < 0 && c.emp + n < 1) return { ok: false, msg: 'Servono almeno 1 dipendente' };
  if (n > 0 && c.cash < cost) return { ok: false, msg: 'La società non ha cassa sufficiente' };
  c.cash -= cost; c.emp += n; this.refreshCompany(c); this.dirty = true; return { ok: true, cost };
};
/* v3.42 (partite nuove, ext 52): ricerca, pubblicità e automazione costano di più a chi ha molte sedi; prima una rete di 10 sedi spendeva quanto un negozio solo */
GP.coRefRev = function (c) { const T = M.CTYPES[c.type]; return T.mkt * T.refP * this.w.cpi * .5 * (this.st.ext >= 52 && !c.hired && c.sites > 1 ? Math.pow(c.sites, .7) : 1); };
GP.autoCost = function (c) { const T = M.CTYPES[c.type]; return Math.round(T.start * .25 * (1 + .5 * c.auto) * (this.st.ext >= 52 && !c.hired ? this.w.cpi * Math.pow(c.sites, .6) : 1) / 1000) * 1000; };
/* costo di una sede in più; nelle partite nuove (ext 52) segue l'inflazione, come l'automazione */
GP.siteCost = function (c) { const T = M.CTYPES[c.type]; return Math.round(T.start * (1 + .1 * (c.sites - 1)) * (this.st.ext >= 52 && !c.hired ? this.w.cpi : 1) / 1000) * 1000; };
GP.capex = function (c, what) {
  const T = M.CTYPES[c.type]; const cost = what === 'auto' ? this.autoCost(c) : this.siteCost(c);
  if (what === 'auto' && c.auto >= 5) return { ok: false, msg: 'Automazione già al massimo' };
  if (what === 'site' && c.sites >= 100) return { ok: false, msg: 'Massimo 100 sedi' };
  if (c.cash < cost) return { ok: false, msg: 'Servono ' + M.f.eur(cost) + ' in cassa nella società' };
  c.cash -= cost; c.book += cost; c.book0 += cost; if (what === 'auto') c.auto++; else c.sites++; if (what === 'site') c.emp += Math.ceil(c.emp * .5 / c.sites * 2 / 2) || 1; this.refreshCompany(c); this.dirty = true; return { ok: true, cost };
};
GP.maxDebt = function (c) { return Math.max(0, 3.5 * Math.max(0, c.ebA) + .5 * c.book - c.debt); };
GP.borrow = function (c, x) { const mx = this.maxDebt(c); if (x > mx + 1) return { ok: false, msg: 'La banca concede al massimo ancora ' + M.f.eur(mx) }; c.debt += x; c.cash += x; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
GP.repay = function (c, x) { x = Math.min(x, c.debt - (c.bd || 0)); if (c.cash < x) return { ok: false, msg: 'Cassa insufficiente' }; c.cash -= x; c.debt -= x; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
GP.injectCo = function (c, x) { if (c.listed) return { ok: false, msg: 'Non disponibile per società quotate' }; if (this.p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; this.p.cash -= x; c.cash += x; c.invested += x; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
GP.withdrawCo = function (c, x) {
  if (c.listed) return { ok: false, msg: 'La società quotata paga dividendi automaticamente' };
  const T = M.CTYPES[c.type], m = c.m || this.companyMetrics(c); const keep = 2 * (m.sal + m.rent + c.mkt + c.rnd); const mx = Math.max(0, c.cash - keep);
  if (x > mx + 1) return { ok: false, msg: 'Puoi prelevare al massimo ' + M.f.eur(mx) + ' (restano 2 mesi di costi in cassa)' };
  c.cash -= x; this.p.cash += x * (1 - (this.st.tax ? TAXDIV : 0)); this.refreshCompany(c); this.dirty = true; return { ok: true };
};
GP.sellCompany = function (c) {
  if (c.listed) return { ok: false, msg: 'Per uscire da una società quotata vendi le azioni sul mercato' };
  const price = this.companyEquity(c) * .92; const gain = Math.max(0, price - c.invested); const tax = this.st.tax && !c.of ? gain * TAXCG : 0;
  if (c.of) { const par = this.p.companies.find(z => z.id === c.of); if (par) { par.cash += price; this.refreshCompany(par); } else this.p.cash += price - tax; } else this.p.cash += price - tax; this.p.taxPaid += tax; this.p.companies = this.p.companies.filter(x => x !== c);
  this.say('Venduta ' + c.name + ' per ' + M.f.eur(price), 'up'); return { ok: true, price, tax };
};
GP.ipoInfo = function (c) {
  const age = this.w.day - c.born; const ev = this.companyEquity(c);
  const ok = !c.of && age >= 252 && c.ebA > 0 && ev >= 3e6 && !c.listed;
  return { ok, age, ev, why: c.of ? 'È una divisione di un\'altra società' : c.listed ? 'Già quotata' : age < 252 ? 'Servono almeno 12 mesi di attività (' + Math.floor(age / 21) + ' finora)' : c.ebA <= 0 ? 'La società deve essere in utile' : ev < 3e6 ? 'Valore minimo per quotarsi: 3 milioni di euro' : '' };
};
GP.ipo = function (c, floatPct) {
  const info = this.ipoInfo(c); if (!info.ok) return { ok: false, msg: info.why };
  const f = M.clamp(floatPct, .1, .49); const old = c.sharesTot; const P0 = info.ev * .93 / old; const n = Math.floor(f / (1 - f) * old);
  const proceeds = n * P0, fee = proceeds * .04;
  let gid = -1; for (let g = M.RANGE.P[0]; g < M.RANGE.P[1]; g++) if (!this.w.A[g]) { gid = g; break; } if (gid < 0) return { ok: false, msg: 'Nessuno slot di quotazione libero' };
  c.cash += proceeds - fee; c.sharesTot = old + n; c.listed = true; c.gid = gid; c.payout = .3;
  let tk = c.name.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4); while (this.w.A.some(a => a && a.tk === tk)) tk = tk.slice(0, 3) + String.fromCharCode(65 + this.rng.i(26));
  this.regListed(c, tk, P0);
  this.p.pos[gid] = { q: old, c: c.invested / old }; this.initHolders(c, f);
  this.say(c.name + ' sbarca in Borsa: ' + M.f.pc(f, 0) + ' del capitale collocato a ' + M.f.px(P0) + ' per azione, raccolti ' + M.f.eur(proceeds - fee), 'up');
  this.refreshCompany(c); return { ok: true, P0, proceeds };
};
GP.regListed = function (c, tk, P0) {
  const w = this.w, gid = c.gid; w.A[gid] = { gid, cls: 'p', name: c.name, tk, listed: true }; w.PX[gid] = P0; w.TI[gid] = 100; if (!w.gids.includes(gid)) w.gids.push(gid);
  const G = this; const T = c.isH ? { sec: 0 } : M.CTYPES[c.type];
  w.extra.push({ gid, step(wd) {
    const co = c.isH ? G.holdOf(c.id) : G.p.companies.find(x => x.id === c.id); if (!co || !co.listed) return;
    const fairEq = (c.isH ? G.holdEq(co) * .88 : G.companyEquity(co)) * (co.exv || 1); const fair = Math.max(.01, fairEq / co.sharesTot); const P = wd.PX[gid];
    let a = .02 * Math.log(fair / P); a = M.clamp(a, -.012, .012); const hb = c.isH ? null : G.p.hb.find(z => z.cid === co.id && z.st === 'run'); if (hb) a = M.clamp(a + .08 * Math.log(hb.price * .96 / P), -.02, .03);
    if (wd.isClosed(gid)) { wd.TR[gid] = 0; return; }
    let ret = wd.rm + .8 * wd.rs[T.sec] + wd.rr[1] * .5 + .013 * wd.vs * G.rng.n() + a; ret = M.clamp(ret, -.3, .4);
    wd.TR[gid] = ret; wd.PX[gid] = Math.max(.01, P * (1 + ret)); wd.TI[gid] *= 1 + ret;
  } });
};
GP.buyback = function (c, x) {
  if (!c.listed) return { ok: false, msg: 'Solo per società quotate' }; x = Math.min(x, c.cash * .5); if (x < 1000) return { ok: false, msg: 'Importo troppo basso o cassa insufficiente' };
  const P = this.px(c.gid) * 1.01; const n = Math.min(x / P, c.sharesTot * .1); c.cash -= n * P; c.sharesTot -= n; this.say(c.name + ': riacquistate ' + M.f.n0(n) + ' azioni proprie', 'up'); return { ok: true };
};
GP.genOffers = function () {
  const r = this.rng, out = []; const used = new Set();
  for (let k = 0; k < 4; k++) {
    let t = r.i(M.CTYPES.length); while (used.has(t)) t = r.i(M.CTYPES.length); used.add(t); const T = M.CTYPES[t];
    const sc = r.r(.7, 1.6); const sites = sc > 1.3 ? 2 : 1;
    const c = this.newCompany(t, M.genStem(r, 0) + ' ' + ['S.r.l.', 'Group', '& Figli', 'Italia'][r.i(4)], { quality: r.r(45, 72), brand: r.r(25, 60), emp: Math.ceil(T.mkt * sc * sites * .55 / T.prod), sites, auto: r.i(3), book0: T.start * sc * sites * .8, book: T.start * sc * sites * .55, debt: 0, cash: 0 });
    c.price = T.refP * this.w.cpi * r.r(.95, 1.12); c.mkt = Math.round(.03 * T.mkt * T.refP * sc / 100) * 100; c.rnd = Math.round(.025 * T.mkt * T.refP * sc / 100) * 100;
    const m = this.companyMetrics(c); c.cash = Math.round((m.sal + m.rent) * 2 / 1000) * 1000; c.ebA = m.ebitda * 12 * .9; c.hist = [];
    const ask = Math.round(this.companyEquity(c) * r.r(1.05, 1.25) / 1000) * 1000; const bots = this.w.rivals.filter(x => x.arch !== 'ins'); const sl = bots.length ? bots[r.i(bots.length)] : null; out.push({ c, ask, ebA: c.ebA, rev: m.rev * 12, seller: sl ? sl.name : '' });
  }
  this.p.offers = out;
};
GP.bidsDay = function () {
  const w = this.w, p = this.p; if (w.day % 21 !== 0) return; p.bids = p.bids.filter(b => b.exp > w.day && p.companies.find(c => c.id === b.cid));
  const r = this.rng; const buyers = w.rivals.filter(x => x.arch === 'hf' || x.arch === 'val' || x.arch === 'quant'); if (!buyers.length) return;
  for (const c of p.companies) { if (c.listed || c.of || c.hired || p.bids.find(b => b.cid === c.id)) continue; if (w.day - c.born < 126) continue; if (r.u() < .13) { const R = buyers[r.i(buyers.length)]; const price = Math.round(this.companyEquity(c) * r.r(1.1, 1.45) / 1000) * 1000; p.bids.push({ cid: c.id, by: R.name, price, exp: w.day + 25 }); this.say(R.name + ' offre ' + M.f.eur(price) + ' per ' + c.name, 'up'); } }
};
GP.acceptBid = function (i) {
  const b = this.p.bids[i]; if (!b) return { ok: false, msg: 'Offerta scaduta' }; const c = this.p.companies.find(x => x.id === b.cid); if (!c) return { ok: false, msg: 'Società non più disponibile' };
  const gain = Math.max(0, b.price - c.invested); const tax = this.st.tax ? gain * TAXCG : 0; this.p.cash += b.price - tax; this.p.taxPaid += tax; this.p.companies = this.p.companies.filter(x => x !== c); this.p.bids.splice(i, 1);
  this.say('Ceduta ' + c.name + ' a ' + b.by + ' per ' + M.f.eur(b.price), 'up'); return { ok: true, price: b.price, tax };
};
GP.buyOffer = function (i) {
  const o = this.p.offers[i]; if (!o) return { ok: false, msg: 'Offerta non valida' }; if (this.p.cash < o.ask) return { ok: false, msg: 'Servono ' + M.f.eur(o.ask) + ' di liquidità personale' };
  if (this.p.companies.length >= this.coMax()) return { ok: false, msg: this.coMaxMsg() };
  this.p.cash -= o.ask; const c = o.c; c.id = this.p.cid++; c.born = this.w.day; c.invested = o.ask; this.p.companies.push(c); this.p.offers.splice(i, 1); this.refreshCompany(c); this.say('Rilevata ' + c.name + ' per ' + M.f.eur(o.ask), 'up'); return { ok: true, c };
};

