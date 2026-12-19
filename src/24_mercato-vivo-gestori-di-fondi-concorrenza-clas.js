/* ============ Mercato Vivo — Gestori di fondi: concorrenza, classifica, livelli della società ============
   Stesso schema dei consulenti: duecento società rivali che seguono il vero mercato del gioco, un punteggio 0-100 con gli stessi pesi
   (qualità dei prodotti, soddisfazione degli investitori, reputazione, dimensioni, crescita) e livelli da scalare (boutique → gruppo globale).
   Tutto vive nello stato della società (p.am): i salvataggi vecchi lo creano al primo utilizzo. */
M.AMT = [
  { n: 'Boutique', aum: 0, sc: 0, cost: 0, mo: 0, staff: 30, dist: 3, funds: 12, mult: 1, d: 'Un piccolo team: pochi fondi e un marchio ancora sconosciuto.' },
  { n: 'SGR regionale', aum: 5e7, sc: 38, cost: 4e5, mo: 9e3, staff: 40, dist: 5, funds: 20, mult: 1.12, d: 'Una sede vera, più analisti e le prime reti di distribuzione.' },
  { n: 'SGR nazionale', aum: 4e8, sc: 50, cost: 3e6, mo: 55e3, staff: 55, dist: 7, funds: 35, mult: 1.26, d: 'Conosciuta in tutta Italia: i consulenti propongono i tuoi fondi.' },
  { n: 'Gestore europeo', aum: 3e9, sc: 60, cost: 2e7, mo: 35e4, staff: 75, dist: 8, funds: 60, mult: 1.42, d: 'Uffici in più paesi e accordi con le grandi banche.' },
  { n: 'Gruppo globale', aum: 15e9, sc: 70, cost: 12e7, mo: 22e5, staff: 100, dist: 12, funds: 100, mult: 1.6, d: 'Un marchio mondiale: tra i grandi nomi del risparmio gestito.' }];
M.AMRT = { bou: 'Boutique di gestione', sgr: 'SGR', big: 'Grande gruppo', pas: 'Casa di ETF', alt: 'Specialista' };
M.AMRPLAN = [['bou', 'IT', 32], ['bou', 'EX', 18], ['sgr', 'IT', 35], ['sgr', 'EX', 25], ['big', 'EX', 14], ['big', 'IT', 4], ['pas', 'EX', 20], ['pas', 'IT', 5], ['alt', 'IT', 22], ['alt', 'EX', 18]];
M.AMRPLAN_X = [['bou', 'IT', 28], ['bou', 'EX', 17], ['sgr', 'IT', 22], ['sgr', 'EX', 18], ['big', 'EX', 6], ['pas', 'EX', 8], ['pas', 'IT', 2], ['alt', 'IT', 16], ['alt', 'EX', 12], ['sgr', 'IT', 20], ['sgr', 'EX', 12], ['big', 'EX', 4], ['pas', 'EX', 5], ['alt', 'IT', 10], ['alt', 'EX', 8]];
M.AMPLAN = () => M.AMRPLAN.concat(M.AMRPLAN_X);
M.AMSUB = [['Digital Assets Capital', 'agg'], ['Sostenibilità Partners', 'bal'], ['Private Credit', 'pru'], ['Tech Growth', 'agg'], ['Emerging Markets', 'agg'], ['Infrastrutture', 'pru'], ['Real Estate', 'bal'], ['Healthcare Capital', 'agg']];
const amSc = aum => clp((Math.log10(Math.max(1e5, aum)) - 5.5) / 5.5, 0, 1);
GP.amLim = function () { return M.AMT[Math.min(M.AMT.length - 1, (this.p.am && this.p.am.tier) || 0)]; };
GP.amRivGen = function (i, t, nat, rnd) {
  const pk = (k, arr) => arr[Math.floor(rnd(k) * arr.length) % arr.length], lr = (k, a, b) => a + (b - a) * rnd(k), L = (k, a, b) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * rnd(k));
  const N = nat === 'IT' ? null : pk(1, M.ARNAT), sur = N ? pk(2, N[2]) : pk(2, M.A_LN), city = N ? pk(3, N[3]) : pk(3, M.A_CITY), w1 = pk(4, M.ARW1), w2 = pk(5, M.ARW2), alt = rnd(8) < .5;
  let sub = null, n; if (t === 'alt') sub = pk(9, M.AMSUB);
  if (t === 'bou') n = !N ? (alt ? sur + ' Capital' : w1 + ' ' + w2 + ' Partners') : (alt ? sur + ' Capital Partners' : w1 + ' ' + w2 + ' Asset Management');
  else if (t === 'sgr') n = !N ? (alt ? w1 + ' SGR' : 'Gestioni ' + city) : (alt ? sur + ' Asset Management' : w1 + ' Investment Management');
  else if (t === 'big') n = !N ? (alt ? 'Gruppo ' + sur + ' Investimenti' : 'Gruppo ' + city + ' Risparmio') : (alt ? sur + ' Global Investors' : w1 + ' Group Asset Management');
  else if (t === 'pas') n = !N ? w1 + ' Indici' : (alt ? w1 + ' ETF' : sur + ' Index Solutions');
  else n = w1 + ' ' + sub[0];
  const R = { id: i, n, t, nat: N ? N[0] : 'IT', natn: N ? N[1] : 'Italia', st: 'bal', nav: 100, navh: [100], aumh: [], sch: [], fines: 0, g: lr(11, .5, 1.2), fee: 1, bch: [] };
  if (t === 'bou') { R.aum = L(12, 2e7, 4e8); R.fee = lr(13, .9, 1.8); R.sk = lr(14, .35, .9); R.eth = lr(15, .5, 1); R.ch = lr(16, .4, .9); R.nf = 3 + Math.floor(rnd(17) * 6); R.cap = 3e9; }
  else if (t === 'sgr') { R.aum = L(12, 4e8, 2e10); R.fee = lr(13, .7, 1.5); R.sk = lr(14, .4, .78); R.eth = lr(15, .4, .9); R.ch = lr(16, .35, .8); R.nf = 10 + Math.floor(rnd(17) * 30); R.cap = 6e10; }
  else if (t === 'big') { R.aum = L(12, 2e10, 1e12); R.fee = lr(13, .4, .9); R.sk = lr(14, .5, .8); R.eth = lr(15, .4, .9); R.ch = lr(16, .5, .85); R.nf = 60 + Math.floor(rnd(17) * 300); R.cap = 3e12; R.g = lr(11, .3, .8); }
  else if (t === 'pas') { R.aum = L(12, 1e9, 5e11); R.fee = lr(13, .08, .3); R.sk = lr(14, .55, .75); R.eth = lr(15, .6, .95); R.ch = lr(16, .5, .9); R.nf = 15 + Math.floor(rnd(17) * 110); R.cap = 2e12; R.g = lr(11, .8, 1.5); }
  else { R.aum = L(12, 3e7, 1e9); R.fee = lr(13, 1, 2); R.sk = lr(14, .4, .9); R.eth = lr(15, .5, 1); R.ch = lr(16, .45, .9); R.nf = 2 + Math.floor(rnd(17) * 7); R.cap = 8e9; }
  if (N) { R.fee *= .95; R.eth = Math.min(1, R.eth + .03); }
  R.st = t === 'pas' ? 'pas' : t === 'big' || t === 'sgr' ? (rnd(18) < .5 ? 'bal' : rnd(18) < .5 ? 'pru' : 'agg') : t === 'alt' ? sub[1] : rnd(18) < .25 ? 'pru' : rnd(18) < .7 ? 'bal' : 'agg';
  R.rep = clp(20 + 55 * (.4 * R.sk + .3 * R.eth + .3 * R.ch) + 20 * rnd(19) + (t === 'big' ? 12 : t === 'sgr' ? 6 : 0), 5, 95); R.sat = clp(40 + 40 * (.5 * R.sk + .3 * R.eth + .2 * R.ch) + 12 * rnd(20), 20, 90); R.a0 = R.aum; return R;
};
GP.amRivInit = function () {
  const a = this.p.am, seed = this.st.seed; a.riv = []; const used = new Set(); let i = 0;
  for (const [t, nat, cnt] of M.AMPLAN()) for (let q = 0; q < cnt; q++) { i++; const id = i; const R = this.amRivGen(id, t, nat, k => M.hu(seed + 5151, id, k)); let nm = R.n, x = 2; while (used.has(nm)) nm = R.n + ' ' + (x++); R.n = nm; used.add(nm); a.riv.push(R); }
  a.rvp = null; a.rnews = a.rnews || []; a.rvv = 1; if (a.tier === undefined) a.tier = 0; if (a.rep === undefined) { a.rep = 30; a.sat = 58; a.fines = 0; a.fl0 = 0; }
};
GP.amRivScore = function (R) {
  const gs = clp(.35 + .45 * (.6 * R.sk + .4 * R.eth) + (R.rel || 0) * 1.5, 0, 1), sc = amSc(R.aum), prof = clp(.4 + (R.aum / R.a0 - 1) * .2, 0, 1);
  return clp(100 * (.34 * gs + .24 * R.sat / 100 + .14 * R.rep / 100 + .14 * sc + .14 * prof) - 6 - Math.min(20, R.fines / Math.max(2e5, R.aum * .0005) * 3) - (R.eth < .4 ? 6 : 0), 5, 97);
};
GP.amQuality = function () { const a = this.p.am; let s = 0, t = 0; for (const g of a.funds) { const f = this.w.fundMap[g], d = a.fd[g]; if (!f) continue; const w = Math.max(1, d.aum); s += w * (f.stars - 1) / 4; t += w; } return t ? s / t : .3; };
GP.amScore = function () {
  const a = this.p.am; if (!a) return 0; const aum = this.amAum(), q = this.amQuality(), gs = a.funds.length ? clp(.2 + .8 * q, 0, 1) : .25, sat = (a.sat === undefined ? 58 : a.sat) / 100, rep = (a.rep === undefined ? 30 : a.rep) / 100;
  const prof = clp((this.amValue() / Math.max(1, a.invested) - 1) / 2, 0, 1), pen = Math.min(20, (a.fines || 0) / Math.max(2e5, aum * .0005) * 3);
  return clp(100 * (.34 * gs + .24 * sat + .14 * rep + .14 * amSc(aum) + .14 * prof) - 6 - pen + Math.min(8, (a.tier || 0) * 1.5 + a.staff * .1), 0, 100);
};
GP.amRivNews = function (m, tone) { const a = this.p.am; a.rnews = a.rnews || []; a.rnews.unshift({ d: this.w.day, m, k: tone || 'mid' }); if (a.rnews.length > 30) a.rnews.length = 30; };
GP.amRivNew = function (id) { const r = this.rng, t = r.c(.55) ? 'bou' : 'alt', nat = r.c(.8) ? 'IT' : 'EX'; const R = this.amRivGen(id, t, nat, () => r.u()); R.aum = Math.exp(r.r(Math.log(2e7), Math.log(1.5e8))); R.a0 = R.aum; R.rep = r.r(15, 40); R.sat = r.r(45, 65); return R; };
GP.amRivMonth = function () {
  const a = this.p.am, w = this.w, r = this.rng; if (!a.riv || a.rvv !== 1) this.amRivInit(); if (!a.rnews) a.rnews = [];
  const g = k => this.advGid(k), px = { e: w.PX[g('wld')], b: w.PX[g('g')], g: w.PX[g('gold')] }; const prev = a.rvp; a.rvp = px; if (!prev || !(prev.e > 0)) return;
  const re = px.e / prev.e - 1, rb = px.b / prev.b - 1, rg = px.g / prev.g - 1; const W = { pru: [.25, .62, .05], bal: [.5, .38, .05], agg: [.85, .08, .04], pas: [.6, .3, .05] };
  for (const R of a.riv) {
    const wt = W[R.st], bench = wt[0] * re + wt[1] * rb + wt[2] * rg, alpha = R.t === 'pas' ? -R.fee / 1200 + (r.u() - .5) * .0004 : (R.sk - .5) * .05 / 12 + (r.u() - .5) * .006 * (R.st === 'agg' ? 1.8 : 1);
    const net = bench + alpha - (R.t === 'pas' ? 0 : R.fee / 1200 * .35); R.nav *= 1 + net; R.navh.push(R.nav); if (R.navh.length > 14) R.navh.shift(); R.perf = R.navh.length > 3 ? Math.pow(R.nav / R.navh[0], 12 / (R.navh.length - 1)) - 1 : 0;
    R.bch.push(bench); if (R.bch.length > 13) R.bch.shift(); const b12 = R.bch.reduce((x, y) => x * (1 + y), 1) - 1; R.rel = (R.navh.length > 3 ? R.nav / R.navh[0] - 1 : 0) - b12;
    const tgt = 48 + 38 * (.5 * R.sk + .3 * R.eth + .2 * R.ch - .5) * 2 + clp(R.rel * 150, -14, 14); R.sat = clp(R.sat + (tgt - R.sat) * .12, 10, 95);
    const inflow = (R.rep / 100) * .011 * R.g + Math.max(0, R.sat - 60) / 100 * .008, churn = .0035 + Math.max(0, 55 - R.sat) / 100 * .02; let fl = inflow - churn; if (R.aum > R.cap) fl = Math.min(fl, 0);
    if (w.rm < -.025) fl -= .006 * (1 + Math.abs(w.rm) * 20) * (R.t === 'pas' ? .4 : 1); R.aum = Math.max(1e6, R.aum * (1 + net) * (1 + fl)); R.rep = clp(R.rep + (R.sat - 58) / 220 + R.rel * 3, 3, 98);
    if (R.eth < .5 && r.c(Math.pow(.5 - R.eth, 2) * .05)) { R.aum *= .85; R.rep = Math.max(3, R.rep - 9); R.sat = Math.max(10, R.sat - 12); R.fines += R.aum * .002; if (R.aum > 5e8 || R.rep > 40 || r.c(.3)) this.amRivNews(R.n + ' multata per vendite scorrette dei suoi fondi', 'mid'); }
    R.aumh.push(Math.round(R.aum / 1e4) / 100); if (R.aumh.length > 60) R.aumh.shift(); const sc = this.amRivScore(R); R.sc = sc; R.sch.push(Math.round(sc * 10) / 10); if (R.sch.length > 13) R.sch.shift();
  }
  if (r.c(.3)) { const sm = a.riv.filter(x => x.t === 'bou' || x.t === 'alt'), small = sm[Math.floor(r.u() * sm.length)], bg = a.riv.filter(x => x.t === 'sgr' || x.t === 'big'), big = bg[Math.floor(r.u() * bg.length)]; if (small && big && small.aum < 8e8) { this.amRivNews(big.n + ' rileva ' + small.n + ' (' + M.f.big(small.aum) + ')', 'mid'); big.aum += small.aum * .85; big.rep = Math.min(98, big.rep + .5); const i = a.riv.indexOf(small); a.riv[i] = this.amRivNew(small.id); } }
  for (let i = 0; i < a.riv.length; i++) { const R = a.riv[i]; if ((R.aum < 1.5e7 || R.rep < 5) && (R.t === 'bou' || R.t === 'alt')) { if (R.aum > 2e7) this.amRivNews(R.n + ' chiude i battenti', 'mid'); a.riv[i] = this.amRivNew(R.id); } }
  if (w.rm < -.03 && r.c(.5)) { const worst = a.riv.slice().sort((x, y) => (x.rel || 0) - (y.rel || 0))[0]; if (worst) this.amRivNews(worst.n + ' soffre riscatti dopo il calo dei mercati', 'dn'); }
  const top = a.riv.slice().sort((x, y) => (y.rel || 0) - (x.rel || 0))[0]; if (top && top.rel > .05 && r.c(.25)) this.amRivNews(top.n + ' batte il mercato di ' + (top.rel * 100).toFixed(1).replace('.', ',') + ' punti in 12 mesi', 'up');
};
/* mese della tua società: soddisfazione, reputazione, compliance */
GP.amMonth2 = function () {
  const a = this.p.am, w = this.w, r = this.rng; if (!a.riv || a.rvv !== 1) this.amRivInit(); const aum = this.amAum(), q = this.amQuality();
  let fl = 0; for (const g of a.funds) fl += a.fd[g].flows || 0; const fr = (fl - (a.fl0 || 0)) / Math.max(1e6, aum); a.fl0 = fl;
  const tgt = 45 + 80 * (q - .5) + clp(fr * 500, -12, 12) + (w.rm < -.025 ? -4 : 0); a.sat = clp((a.sat === undefined ? 58 : a.sat) + (tgt - a.sat) * .12, 10, 95);
  const rt = 18 + 55 * q + 14 * amSc(aum) + 3 * (a.comp - 1) + 2 * (a.tier || 0) - Math.min(15, (a.fines || 0) / Math.max(2e5, aum * .0005) * 2); a.rep = clp(a.rep + (rt - a.rep) * .08, 3, 98);
  const need = 1 + Math.floor(Math.max(0, Math.log10(Math.max(1e7, aum) / 1e7)) * 1.1); if (a.comp < need && aum > 2e7 && r.c((need - a.comp) * .012)) {
    const fine = Math.round(aum * (w.ext >= 15 ? .0003 : .0009) * (need - a.comp + 1)); a.fines = (a.fines || 0) + fine; a.cash -= fine; a.rep = Math.max(3, a.rep - 6); a.sat = Math.max(10, a.sat - 5);
    this.say('La vigilanza multa ' + a.name + ' per ' + M.f.big(fine) + ': la compliance è troppo piccola per ' + M.f.big(aum) + ' di patrimonio.', 'dn'); this.amRivNews('Multa di ' + M.f.big(fine) + ' alla tua società: serve più compliance', 'dn'); }
  this.amRivMonth();
};
const amDay0 = GP.amDay;
GP.amDay = function () { amDay0.call(this); const a = this.p.am; if (a && a.dm === 0 && a.hist.length) this.amMonth2(); };
GP.amBoard = function () {
  const a = this.p.am; if (!a.riv || a.rvv !== 1) this.amRivInit();
  const rows = a.riv.map(R => ({ id: R.id, name: R.n, style: M.AMRT[R.t] + (R.nat !== 'IT' ? ' · ' + R.natn : '') + ' · ' + M.AST[R.st], t: R.t, nat: R.nat, score: R.sc !== undefined ? R.sc : this.amRivScore(R), aum: R.aum, nf: R.nf, prev: R.sch && R.sch.length > 12 ? R.sch[R.sch.length - 13] : null }));
  rows.push({ me: true, name: a.name, style: 'la tua società · ' + M.AMT[a.tier || 0].n, t: 'me', nat: 'IT', score: this.amScore(), aum: this.amAum(), nf: a.funds.length }); rows.sort((x, y) => y.score - x.score); rows.forEach((x, i) => { x.rank = i + 1; }); return rows;
};
GP.amNextTier = function () { const a = this.p.am, t = (a.tier || 0) + 1; return t < M.AMT.length ? M.AMT[t] : null; };
GP.amCanUpgrade = function () { const a = this.p.am, nx = this.amNextTier(); if (!nx) return { ok: false, msg: 'Sei già al livello massimo' }; const aum = this.amAum(), sc = this.amScore();
  if (aum < nx.aum) return { ok: false, msg: 'Servono ' + M.f.big(nx.aum) + ' di patrimonio gestito (ora ' + M.f.big(aum) + ')' }; if (sc < nx.sc) return { ok: false, msg: 'Serve un punteggio di almeno ' + nx.sc + ' (ora ' + sc.toFixed(1).replace('.', ',') + ')' };
  if (a.cash - nx.cost < 40000) return { ok: false, msg: 'Servono ' + M.f.big(nx.cost) + ' di cassa nella società (tenendo 40.000 € di riserva)' }; return { ok: true }; };
GP.amUpgrade = function () { const c = this.amCanUpgrade(); if (!c.ok) return c; const a = this.p.am, nx = this.amNextTier(); a.cash -= nx.cost; a.tier = (a.tier || 0) + 1; a.rep = Math.min(98, a.rep + 3);
  const msg = a.name + ' diventa ' + nx.n + '!'; this.say(msg, 'up'); this.amRivNews(msg, 'up'); return { ok: true, msg }; };
GP.amBuyPrice = function (R) { return Math.round(R.aum * R.fee / 100 * 3.2 * (.8 + .4 * R.rep / 100) / 1e3) * 1e3; };
GP.amBuyRival = function (id) {
  const a = this.p.am, i = a.riv.findIndex(x => x.id === id), R = a.riv[i]; if (!R) return { ok: false, msg: 'Non esiste più' }; if (R.t === 'big' || R.t === 'pas') return { ok: false, msg: 'I grandi gruppi e le case di ETF non sono in vendita.' };
  const aum = this.amAum(); if (R.aum > Math.max(6e7, aum * 1.5)) return { ok: false, msg: 'È troppo grande per te: deve valere al massimo una volta e mezza il tuo patrimonio gestito.' }; if (a.rep < 35) return { ok: false, msg: 'Serve reputazione 35 (ora ' + Math.round(a.rep) + ').' };
  if (!a.funds.length) return { ok: false, msg: 'Servono fondi a cui assegnare i nuovi investitori.' }; const price = this.amBuyPrice(R); if (a.cash - price < 40000) return { ok: false, msg: 'Servono ' + M.f.big(price) + ' di cassa nella società.' };
  a.cash -= price; a.invested += 0; const got = R.aum * .7, tot = this.amAum() || 1; for (const g of a.funds) { const d = a.fd[g]; const add = got * Math.max(1, d.aum) / tot; d.aum += add; d.flows += add; }
  a.staff = Math.min(this.amLim().staff, a.staff + Math.min(4, Math.max(1, Math.round(R.aum / 1.5e8)))); a.rep = Math.min(98, a.rep + 2);
  const msg = 'Hai acquisito ' + R.n + ': ' + M.f.big(got) + ' di patrimonio per ' + M.f.big(price) + '.'; this.amRivNews('Tu acquisisci ' + R.n, 'up'); a.riv[i] = this.amRivNew(R.id); this.say(msg, 'up'); return { ok: true, msg };
};
/* ---------- offerte di acquisto della tua società di gestione, vendita e nuova fondazione (come per i consulenti) ---------- */
const amMonth2b = GP.amMonth2;
GP.amMonth2 = function () {
  amMonth2b.call(this); const a = this.p.am, w = this.w; if (!a) return; a.offers = (a.offers || []).filter(o => o.exp > w.day);
  const u = k => M.hu(this.st.seed + 7777, w.day, k), aum = this.amAum(); if (a.offers.length || w.day < 126 || aum < 2e7 || a.rep < 35 || u(1) > .045 * (a.rep / 60)) return;
  const big = a.riv.filter(x => ['sgr', 'big', 'pas'].includes(x.t) && x.aum > aum * 1.3); if (!big.length) return; const R = big[Math.floor(u(2) * big.length) % big.length];
  const price = Math.round(Math.max(1e5, this.amValue() * (1.3 + .6 * u(3)) + aum * .004) / 1e3) * 1e3;
  a.eid = (a.eid || 0) + 1; a.offers.push({ id: a.eid, rid: R.id, rn: R.n, rt: R.t, nat: R.natn || 'Italia', price, day: w.day, exp: w.day + 63, cn: 0 }); this.say(R.n + ' vuole acquistare la tua società di gestione', 'up');
};
GP.amOfferAnswer = function (id, i) {
  const a = this.p.am, P = this.p, o = a && (a.offers || []).find(x => x.id === id); if (!o) return { ok: false, msg: 'L\'offerta è scaduta' }; const rm = () => { a.offers = a.offers.filter(x => x !== o); };
  if (i === 2) { rm(); return { ok: true, msg: 'Hai rifiutato l\'offerta di ' + o.rn + '.' }; }
  if (i === 1) { if (o.cn) return { ok: false, msg: 'Hai già provato a trattare: ora prendere o lasciare.' }; o.cn = 1; const x = M.hu(this.st.seed + 8888, this.w.day, id);
    if (x < .5) { o.price = Math.round(o.price * 1.1 / 1e3) * 1e3; return { ok: true, msg: o.rn + ' accetta di migliorare l\'offerta.' }; } if (x < .85) return { ok: true, msg: o.rn + ' conferma l\'offerta così com\'è.' }; rm(); return { ok: true, msg: o.rn + ' si offende e ritira l\'offerta.' }; }
  const b = this.amBoard(), me = b.find(x => x.me), R = a.riv.find(x => x.id === o.rid), aum = this.amAum(), n = a.funds.length, sc = this.amScore();
  const sold = { n: o.rn, price: o.price, d: this.w.day, score: sc, aum, nf: n, rank: me.rank, of: b.length, tier: a.tier || 0, name: a.name, nat: o.nat };
  for (const g of a.funds.slice()) this.closeFund(g); P.cash += o.price; if (R) { R.aum += aum; R.nf = (R.nf || 0) + n; } this.amRivNews(o.rn + ' acquisisce ' + a.name, 'up');
  P.amSold = sold; P.amExits = (P.amExits || 0) + 1; P.am = null; this.say('Hai venduto ' + sold.name + ' a ' + o.rn + ' per ' + M.f.big(o.price), 'up'); return { ok: true, sold: true, msg: 'Società venduta' };
};

