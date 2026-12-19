/* ============ Mercato Vivo — prestiti dalle banche nazionali quotate, merito creditizio, insolvenze e fallimenti ============ */
M.LTERMS = [12, 24, 36, 60, 84, 120];
const lnAnn = (i, n) => i > 0 ? i / (1 - Math.pow(1 + i, -n)) : 1 / n;
/* finanziatori: tutte le banche quotate nel paese di residenza (più le prime finanziarie per il credito al consumo) */
GP.lenders = function () {
  const w = this.w, c = this.st.res || 'Italia', key = this.st.seed + ':' + c + ':' + Math.floor(w.day / 21); if (this._lnd && this._lndK === key) return this._lnd;
  const exs = new Set(this.resEx().map(e => e.i)), bk = [], fs = [];
  for (let i = 0; i < M.NS; i++) { if (w.sec[i] !== 1 || !w.alive[i] || (w.res && w.res[i]) || !exs.has(w.A[i].ex)) continue; const sn = M.subName(1, w.sub[i]); if (sn === 'Banche') bk.push(i); else if (sn === 'Servizi finanziari') fs.push(i); }
  const cap = i => w.capM(i); bk.sort((x, y) => cap(y) - cap(x)); fs.sort((x, y) => cap(y) - cap(x));
  const out = [], nb = bk.length, mk = (g, rank, fin) => {
    const h = M.hu(this.st.seed + 7777, g, 1), h2 = M.hu(this.st.seed + 7778, g, 2), h3 = M.hu(this.st.seed + 7779, g, 3), a = w.A[g], rt = w.ret(g, 63) || 0, weak = rt < -.25 ? 1 : 0;
    const o = { id: g, g, n: a.name, tk: a.tk, city: M.EXCH[a.ex].city, cap: cap(g), fin, weak, rank, sp: (fin ? 6.4 + 1.6 * h : 3.4 + 1.8 * h + Math.min(1.2, rank * .05)) + weak, fee: fin ? .02 : [0, .005, .008, .010, .012, .015][Math.floor(h2 * 6)], ap: (fin ? .62 + .1 * h3 : .3 + .25 * h3) * (weak ? .75 : 1) };
    if (!fin && rank < Math.min(8, Math.max(2, Math.ceil(nb * .4)))) o.lomb = { ltv: +(.5 + .1 * h2).toFixed(2), sp: +(1.1 + .5 * h3 + weak * .5).toFixed(2) };
    o.d = (fin ? 'Società finanziaria quotata: approva con più facilità ma costa di più. ' : 'Banca quotata. ') + a.tk + ' · ' + o.city + ' · capitalizzazione ' + M.f.big(o.cap * 1e6) + '.' + (weak ? ' Il titolo ha perso molto in Borsa: condizioni più rigide.' : '') + (o.lomb ? ' Offre credito lombard.' : '');
    return o;
  };
  bk.forEach((g, k) => out.push(mk(g, k, 0))); fs.slice(0, 2).forEach((g, k) => out.push(mk(g, nb + k, 1)));
  this._lnd = out; this._lndK = key; return out;
};
GP.lenderOf = function (id) { return this.lenders().find(x => x.id === id) || null; };
GP.loanList = function () { return this.p.loans = this.p.loans || []; };
GP.loanDebt = function () { const L = this.p.loans; if (!L || !L.length) return 0; let s = 0; for (const x of L) s += x.bal; return s; };
GP.loanAssets = function () { return this.equity() + this.loanDebt(); };
GP.loanSec = function () { let s = 0; for (const g in this.p.pos) { if (this.tokOf && this.tokOf(+g)) continue; /* le cripto create dal giocatore non valgono come garanzia */ const v = this.p.pos[g].q * this.px(+g); if (v > 0) s += v; } return s; };
GP.cscore = function () { return this.p.cs === undefined ? 720 : this.p.cs; };
GP.csAdd = function (x) { this.p.cs = Math.max(300, Math.min(850, this.cscore() + x)); };
GP.bkrLock = function () { const p = this.p; return p.bkr !== undefined && this.w.day < p.bkr + 504 ? p.bkr + 504 - this.w.day : 0; };
GP.loanMax = function (b) { if (this.bkrLock()) return 0; const cs = this.cscore(), k = cs < 500 ? 0 : cs < 600 ? .5 : 1; return Math.max(0, Math.floor((b.ap * k * this.loanAssets() - this.loanDebt()) / 100) * 100); };
GP.loanQuote = function (b, amt, months) {
  const pol = this.resPol(), A = Math.max(1, this.loanAssets()), ratio = (this.loanDebt() + amt) / A, cs = this.cscore();
  const rate = pol + b.sp + 1.6 * ratio / b.ap + Math.max(0, months - 36) / 12 * .12 + Math.max(0, 720 - cs) / 100 * .9; const i = rate / 1200, pay = amt * lnAnn(i, months);
  return { rate, pay, fee: Math.round(amt * b.fee), tot: pay * months, int: pay * months - amt };
};
GP.takeLoan = function (id, amt, months) {
  const b = this.lenderOf(id); if (!b) return { ok: false, msg: 'Banca non trovata' }; amt = Math.floor(amt);
  if (this.bkrLock()) return { ok: false, msg: 'Dopo il fallimento personale nessuna banca ti concede credito per altri ' + Math.ceil(this.bkrLock() / 21) + ' mesi' };
  if (!(amt >= 1000)) return { ok: false, msg: 'Importo minimo: 1.000 €' }; if (!M.LTERMS.includes(months)) return { ok: false, msg: 'Durata non valida' };
  if (this.cscore() < 500) return { ok: false, msg: 'Merito creditizio troppo basso (' + this.cscore() + '): nessuna banca approva la richiesta' };
  const mx = this.loanMax(b); if (amt > mx) return { ok: false, msg: b.n + ' ti concede al massimo ' + M.f.eur(mx) + ' (rapporto debiti/patrimonio o merito creditizio)' };
  const q = this.loanQuote(b, amt, months), p = this.p; p.cash += amt - q.fee; p.feesPaid += q.fee; p.lid = (p.lid || 1) + 1;
  this.loanList().push({ id: p.lid, bank: b.id, bn: b.n, kind: 'pers', P0: amt, bal: amt, rate: q.rate, n: months, left: months, pay: q.pay, d0: this.w.day, dm: 0, paidInt: 0, late: 0 });
  this.say('Prestito di ' + M.f.eur(amt) + ' da ' + b.n + ' al ' + M.f.n2(q.rate) + '% per ' + months + ' mesi: rata ' + M.f.eur(q.pay), 'mid'); this.dirty = true; return { ok: true };
};
GP.lombLimit = function (b) { if (this.bkrLock() || this.cscore() < 500) return 0; const L = this.loanList().find(x => x.kind === 'lomb' && x.bank === b.id); return Math.max(0, b.lomb.ltv * this.loanSec() - (L ? L.bal : 0)); };
GP.lombDraw = function (id, amt) {
  const b = this.lenderOf(id); if (!b || !b.lomb) return { ok: false, msg: 'Questa banca non offre credito lombard' }; amt = Math.floor(amt); if (!(amt >= 1000)) return { ok: false, msg: 'Importo minimo: 1.000 €' };
  const lim = this.lombLimit(b); if (amt > lim) return { ok: false, msg: 'Puoi usare al massimo ' + M.f.eur(lim) + ' (' + Math.round(b.lomb.ltv * 100) + '% del valore dei titoli che possiedi)' };
  const p = this.p; let L = this.loanList().find(x => x.kind === 'lomb' && x.bank === b.id);
  if (!L) { p.lid = (p.lid || 1) + 1; L = { id: p.lid, bank: b.id, bn: b.n, kind: 'lomb', P0: 0, bal: 0, sp: b.lomb.sp, ltv: b.lomb.ltv, d0: this.w.day, dm: 0, paidInt: 0, late: 0 }; this.loanList().push(L); }
  L.bal += amt; L.P0 += amt; p.cash += amt; this.say('Credito lombard ' + b.n + ': utilizzati ' + M.f.eur(amt), 'mid'); this.dirty = true; return { ok: true };
};
GP.repayLoan = function (id, amt) {
  const p = this.p, L = this.loanList().find(x => x.id === id); if (!L) return { ok: false, msg: 'Prestito non trovato' }; amt = Math.min(Math.floor(amt), Math.ceil(L.bal));
  if (!(amt > 0)) return { ok: false, msg: 'Importo non valido' }; const fee = L.kind === 'pers' ? amt * .01 : 0; if (p.cash < amt + fee) return { ok: false, msg: 'Liquidità insufficiente (serve ' + M.f.eur(amt + fee) + ', con penale dell\'1% sull\'estinzione anticipata)' };
  p.cash -= amt + fee; p.feesPaid += fee; L.bal -= amt;
  if (L.bal < 1) this.loanList().splice(this.loanList().indexOf(L), 1); else if (L.kind === 'pers') { const i = L.rate / 1200, k = L.bal * i / L.pay; L.left = k < 1 ? Math.max(1, Math.ceil(-Math.log(1 - k) / Math.log(1 + i))) : L.left; }
  this.dirty = true; return { ok: true };
};
/* vende i titoli per ottenere liquidità fino a coprire need; restituisce l'incasso */
GP.loanLiquidate = function (need) {
  const p = this.p; let got = 0;
  for (let k = 0; k < 60 && got < need - 1; k++) { let bg = null, bv = 0; for (const g in p.pos) { const v = p.pos[g].q * this.px(+g); if (v > bv) { bv = v; bg = +g; } } if (bg === null || bv < 1) break; const sell = Math.min(bv, need - got), c0 = p.cash; if (!this.forceClose(bg, -p.pos[bg].q * (sell / bv))) break; got += Math.max(0, p.cash - c0); }
  return got;
};
GP.loanDefault = function (L) {
  const p = this.p, ln = this.loanList(); this.say('Insolvenza: ' + (L.bn || 'la banca') + ' avvia il recupero crediti sul prestito', 'dn'); this.csAdd(-120);
  const need = L.bal - Math.max(0, p.cash); if (need > 0) this.loanLiquidate(need);
  const pay = Math.min(L.bal, Math.max(0, p.cash)); p.cash -= pay; L.bal -= pay;
  if (L.bal < 1) { ln.splice(ln.indexOf(L), 1); this.say('Il prestito è stato recuperato vendendo i tuoi beni', 'dn'); return; }
  // fallimento personale: si liquida tutto, i debiti residui vengono cancellati e per due anni nessuna banca presta
  this.loanLiquidate(1e15); let left = Math.max(0, p.cash);
  for (const x of ln.slice()) { const y = Math.min(x.bal, left); left -= y; p.cash -= y; x.bal -= y; }
  const forgiven = this.loanDebt(); p.loans = []; p.bkr = this.w.day; p.cs = 300; this.say('FALLIMENTO PERSONALE: debiti residui per ' + M.f.eur(forgiven) + ' cancellati. Per due anni non otterrai più prestiti', 'dn'); this.dirty = true;
};
GP.loansDay = function () {
  const p = this.p, w = this.w; if (!p.loans || !p.loans.length) return; const pol = this.resPol();
  for (const L of p.loans.slice()) {
    if (!p.loans.includes(L)) continue;
    if (!w.alive[L.bank]) { const nl = this.lenders().filter(x => w.alive[x.id] && !x.fin).sort((a, b) => b.cap - a.cap)[0]; if (nl) { this.say('La banca ' + (L.bn || '') + ' è fallita: il tuo debito viene ceduto a ' + nl.n + ' alle stesse condizioni', 'dn'); L.bank = nl.id; L.bn = nl.n; } else { this.say('La banca ' + (L.bn || '') + ' è fallita e il tuo debito è stato rilevato dallo Stato', 'mid'); L.bank = -1; } }
    if (L.dm === 15 && L.kind === 'pers' && p.cash < L.pay * 1.05) this.say('Attenzione: tra una settimana scade la rata di ' + M.f.eur(L.pay) + ' ' + (L.bn || '') + ' e la liquidità non basta', 'dn');
    if (++L.dm < 21) continue; L.dm = 0; const bn = L.bn || 'Banca';
    if (L.kind === 'pers') {
      const i = L.rate / 1200, int = L.bal * i; let pr = L.pay - int; if (L.left <= 1 || pr >= L.bal) pr = L.bal; const due = int + pr;
      if (p.cash >= due) { p.cash -= due; L.bal -= pr; L.left--; L.paidInt += int; p.intTot = (p.intTot || 0) + int; p.feesPaid += int; L.late = 0; this.csAdd(2); if (L.bal < .5) { p.loans.splice(p.loans.indexOf(L), 1); this.say('Prestito ' + bn + ' estinto', 'up'); } }
      else { L.late = (L.late || 0) + 1; const fee = due * .04; L.bal += int + fee; p.feesPaid += fee; this.csAdd(-35); this.say('Rata non pagata a ' + bn + ' (' + L.late + '/3): mora di ' + M.f.eur(fee) + ' e interessi capitalizzati', 'dn'); if (L.late >= 3) this.loanDefault(L); }
    } else { const int = L.bal * (pol + L.sp) / 1200; if (p.cash >= int) { p.cash -= int; L.paidInt += int; p.intTot = (p.intTot || 0) + int; p.feesPaid += int; } else { L.bal += int; L.late = (L.late || 0) + 1; this.csAdd(-15); } }
  }
  this.dirty = true;
};
GP.lombCheck = function () {
  const p = this.p; if (!p.loans || !p.loans.length) return; const sec = this.loanSec();
  for (const L of p.loans.filter(x => x.kind === 'lomb')) {
    if (L.bal <= 0) continue; const lim = L.ltv + .15; if (L.bal <= lim * sec) continue;
    const need = (L.bal - L.ltv * sec) / (1 - L.ltv); this.say('Richiamo del credito lombard: la banca vende titoli per riportare il debito sotto il ' + Math.round(L.ltv * 100) + '% del portafoglio', 'dn'); this.csAdd(-10);
    const c0 = p.cash, got = this.loanLiquidate(need); const pay = Math.min(L.bal, got); p.cash -= pay; L.bal -= pay; if (L.bal < 1) p.loans.splice(p.loans.indexOf(L), 1);
  }
};

/* ---- conto e deposito titoli: ogni banca ha tipo, canone, tasso e commissioni propri, che cambiano nel tempo ---- */
M.BARCH = { onl: { n: 'Banca online', d: 'Niente canone e commissioni basse, ma tassi sui depositi bassi.' }, tra: { n: 'Banca tradizionale', d: 'Filiali e consulenza: canone medio e commissioni più alte.' }, pre: { n: 'Banca privata', d: 'Canone alto, tassi migliori sui grandi saldi e commissioni contenute.' } };
GP.acctOf = function (g) {
  const w = this.w, st = this.st.seed, yr = Math.floor(w.day / 252), h = k => M.hu(st + 4141 + k, g, 1), h2 = k => M.hu(st + 4242 + k, g, yr), a = h(1), arch = a < .4 ? 'onl' : a < .85 ? 'tra' : 'pre';
  const weak = (w.ret(g, 63) || 0) < -.25 ? 1 : 0, drift = Math.pow(1 + (h2(2) - .45) * .12, 1) * Math.pow(1.04, yr) * (weak ? 1.15 : 1); // revisione annuale dei canoni
  const base = { onl: { c: 0, gap: 1.2, beta: .9, cm: .55, mf: 1.5, tb: 0 }, tra: { c: 70, gap: .55, beta: .75, cm: 1.5, mf: 5, tb: .15 }, pre: { c: 180, gap: .35, beta: .8, cm: .8, mf: 4, tb: .5 } }[arch];
  const v = 1 + (h(3) - .5) * .5;
  const canone = arch === 'onl' ? (h(4) < .3 ? 24 : 0) : Math.round(base.c * v * drift / 6) * 6, gap = Math.max(.05, base.gap * v + (weak ? -.3 : 0)); // la banca in difficoltà paga di più per attrarre depositi
  return { g, arch, an: M.BARCH[arch].n, d: M.BARCH[arch].d, canone, gap, beta: base.beta, tb: base.tb, cm: base.cm * v, mf: Math.max(1, +(base.mf * (.8 + .4 * h(5))).toFixed(1)), weak };
};
GP.accBanks = function () { // le banche reali quotate: prima quelle del tuo paese, poi le maggiori del mondo
  const w = this.w, key = w.day + ':' + this.st.res; if (this._abK === key) return this._abV; const loc = new Set(this.lenders().filter(x => !x.fin).map(x => x.id)), all = [];
  for (let i = 0; i < M.NS; i++) if (w.sec[i] === 1 && w.alive[i] && !(w.res && w.res[i]) && M.subName(1, w.sub[i]) === 'Banche') all.push(i);
  const cap = i => w.capM(i); all.sort((a, b) => cap(b) - cap(a)); const L = all.filter(i => loc.has(i)), G = all.filter(i => !loc.has(i));
  const v = L.map(i => ({ i, loc: 1 })).concat(G.map(i => ({ i, loc: 0 }))).map(o => Object.assign({ n: w.A[o.i].name, tk: w.A[o.i].tk, cap: cap(o.i), loc: o.loc, ret: w.ret(o.i, 252) || 0 }, this.acctOf(o.i)));
  this._abK = key; this._abV = v; return v; };
GP.acctCheck = function () { const p = this.p, w = this.w; if (p.accBank === undefined) { const m = this.myAcct(); if (m.g >= 0) p.accBank = m.g; return; } if (w.alive[p.accBank]) return; const old = w.A[p.accBank].name, nb = this.accBanks()[0]; const loss = Math.max(0, p.cash - 100000) * .3; p.cash -= loss; p.accBank = nb ? nb.g : undefined; this._acK = null; this.say('La banca ' + old + ' è fallita: il tuo conto passa a ' + (nb ? nb.n : 'un\'altra banca') + (loss > 0 ? '. Sopra i 100.000 € garantiti hai perso ' + M.f.eur(loss) : '. I depositi sono garantiti'), 'dn'); };
GP.myAcct = function () { const key = this.w.day + ':' + this.p.accBank + ':' + this.st.res; if (this._acK === key) return this._acV; const v = this.myAcct0(); this._acK = key; this._acV = v; return v; };
GP.myAcct0 = function () { const w = this.w, ab = this.p.accBank; if (ab !== undefined && ab >= 0 && w.alive[ab]) return Object.assign({ n: w.A[ab].name, tk: w.A[ab].tk }, this.acctOf(ab)); const L = this.lenders().filter(x => !x.fin).map(x => Object.assign({ n: x.n, tk: x.tk }, this.acctOf(x.id))); if (!L.length) return { g: -1, arch: 'tra', an: 'Conto standard', canone: 60, gap: .6, beta: .75, tb: .15, cm: 1.3, mf: 4, n: 'Conto standard', weak: 0 }; let b = L.find(x => x.g === this.p.accBank); if (!b) { b = L[Math.min(L.length - 1, 1)]; } return b; };
GP.setAcct = function (g) { const b = this.accBanks().find(x => x.g === g); if (!b) return { ok: false, msg: 'Banca non disponibile' }; this.p.accBank = g; this.say('Conto trasferito presso ' + b.n, 'mid'); return { ok: true }; };
GP.depRate = function (cash) { const pol = this.resPol(), a = this.myAcct(), tier = cash < 25000 ? 0 : cash < 250000 ? .35 : cash < 1e6 ? .6 : .85; return Math.max(0, Math.min(pol - .1, pol * a.beta - a.gap + tier * (1 + a.tb * 2))); };

