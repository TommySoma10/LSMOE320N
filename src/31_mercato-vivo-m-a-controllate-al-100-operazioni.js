/* ============ Mercato Vivo — M&A: controllate al 100%, operazioni dell'IA sul mercato, Holding ============ */
(function () {
  const GP = M.Game.prototype, hu = M.hu, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eur = v => M.f.eur(v);

  /* ---------- 1. controllata al 100%: marchio e quotazione, oppure incorporazione ---------- */
  GP.ctlFull = function (g) { const p = this.p; return !!(p.ctl && p.ctl[g]) && this.stake(g) >= .95 && !(p.abs && p.abs[g]); };
  GP.ctlTypeFor = function (g) { const s = this.w.sec[g]; return M.CTYPES.findIndex(T => T.sec === s); };
  GP.ctlBuild = function (g, type) {
    const V = this.ctlValue(g), T = M.CTYPES[type]; let sc = clp(V / (T.start * 1.25), .4, 12), n = null;
    for (let it = 0; it < 4; it++) {
      const sites = Math.min(6, Math.max(1, Math.ceil(sc / 1.4))); 
      n = this.newCompany(type, this.nameOf(g), { quality: 56, brand: 50, emp: Math.ceil(T.mkt * sc * sites * .55 / T.prod), sites, auto: 1, book0: T.start * sc * sites * .8, book: T.start * sc * sites * .55, debt: 0, cash: 0 });
      n.price = T.refP * this.w.cpi * 1.04; n.mkt = Math.round(.03 * T.mkt * T.refP * sc / 100) * 100; n.rnd = Math.round(.025 * T.mkt * T.refP * sc / 100) * 100;
      const m = this.companyMetrics(n); n.cash = Math.round((m.sal + m.rent) * 2 / 1000) * 1000; n.ebA = m.ebitda * 12 * .9; n.hist = [];
      const e = this.companyEquity(n); if (!(e > 0)) { sc *= 1.5; continue; } if (Math.abs(e / V - 1) < .04) break; sc = clp(sc * clp(V / e, .5, 2), .3, 20);
      this.p.cid--; // l'id provvisorio non va sprecato
    }
    const e = this.companyEquity(n); if (V > e) n.cash += V - e; else if (e > V) { const cut = Math.min(n.cash, e - V); n.cash -= cut; n.debt += e - V - cut; }
    n.invested = V; n.fromG = g; this.refreshCompany(n); return n;
  };
  GP.ctlAbsorb = function (g, cid) {
    const p = this.p, k = p.ctl && p.ctl[g]; if (!k) return { ok: false, msg: 'Non controlli questa società' };
    if (this.stake(g) < .95) return { ok: false, msg: 'Per incorporarla serve almeno il 95% del capitale (hai il ' + M.f.pct(this.stake(g), 1) + ')' };
    if (p.abs && p.abs[g]) return { ok: false, msg: 'Già incorporata' };
    const acq = cid ? p.companies.find(z => z.id === cid) : null; if (cid && !acq) return { ok: false, msg: 'Società non trovata' }; if (acq && acq.listed) return { ok: false, msg: 'Una società quotata non può incorporare con questa procedura' };
    let type = this.ctlTypeFor(g); if (type < 0) { if (!acq) return { ok: false, msg: 'Settore non gestibile come tua società: scegli una società che la incorpori' }; type = acq.type; }
    if (!acq && p.companies.length >= this.coMax()) return { ok: false, msg: this.coMaxMsg() };
    const nm = this.nameOf(g), V = this.ctlValue(g); const n = this.ctlBuild(g, type); n.id = p.cid++; n.born = this.w.day;
    let res;
    if (acq && type === acq.type) {
      const kc = this.mergeCost(acq, n), sf = Math.max(0, Math.ceil(this.coReserve(acq) * .5 - (acq.cash + n.cash - kc.adv - kc.sev)));
      if (sf > p.cash) return { ok: false, msg: 'Per la fusione servono altri ' + eur(sf) + ' di liquidità personale (consulenti ' + eur(kc.adv) + ' + buonuscite ' + eur(kc.sev) + ')' };
      acq.cash += sf; p.cash -= sf; acq.invested += sf; p.companies.push(n); res = this.merge(acq.id, n.id);
      if (!res.ok) { p.companies = p.companies.filter(x => x !== n); acq.cash -= sf; p.cash += sf; acq.invested -= sf; return res; }
    }
    else { if (acq) { n.of = acq.of || acq.id; if (acq.hd) n.hd = acq.hd; } p.companies.push(n); this.refreshCompany(n); res = { ok: true, c: n }; }
    delete p.pos[g]; for (const c of this.pfOwners()) if (c.pf && c.pf[g]) delete c.pf[g];
    delete p.ctl[g]; p.delist = p.delist || {}; p.delist[g] = true; p.abs = p.abs || {}; p.abs[g] = n.id; p.lv[g] = 0;
    this.say(nm + ' è stata incorporata' + (acq ? (type === acq.type ? ' in ' + acq.name + ': fusione completata' : ' come divisione di ' + acq.name) : ' come tua società autonoma') + ' (valore ' + eur(V) + ')', 'up'); this.dirty = true; return res;
  };
  /* azioni aggiuntive di governance sulla controllata (marchio e quotazione restano) */
  const ca0 = GP.ctlActs;
  GP.ctlActs = function (g) {
    const r = ca0.call(this, g), V = this.ctlValue(g);
    r.push({ k: 'div', n: 'Dividendo straordinario alla capogruppo', d: 'Incassi il 2,5% del valore; il titolo cede qualcosa.', cost: 0 });
    r.push({ k: 'brand', n: 'Rilancio del marchio', d: 'Campagna sul brand della controllata: costo ora, effetto sul valore tra 4 mesi.', cost: .006 * V });
    return r;
  };
  const cact0 = GP.ctlAct;
  GP.ctlAct = function (g, k) {
    if (k !== 'div' && k !== 'brand') return cact0.call(this, g, k);
    const p = this.p, c = p.ctl[g]; if (!c) return { ok: false, msg: 'Non controlli questa società' };
    if (c.cd[k] && this.w.day - c.cd[k] < 252) return { ok: false, msg: 'Già eseguita da poco: attendi qualche mese' };
    const a = this.ctlActs(g).find(x => x.k === k), V = this.ctlValue(g), owner = c.by === 0 ? null : p.companies.find(z => z.id === c.by), funds = owner ? owner.cash : p.cash;
    if (a.cost > 0 && funds < a.cost) return { ok: false, msg: 'Servono ' + eur(a.cost) + ' liquidi' };
    c.cd[k] = this.w.day;
    if (k === 'div') { const v = .025 * V * (this.stake(g) >= .95 ? 1 : this.stake(g)); const net = v * (owner ? 1 - .012 : 1 - (this.st.tax ? TAXDIV : 0)); if (owner) { owner.cash += net; this.refreshCompany(owner); } else { p.cash += net; p.divRecv += net; } this.queueMod(g, -.012); }
    else { if (owner) { owner.cash -= a.cost; this.refreshCompany(owner); } else p.cash -= a.cost; c.qe.push({ d: this.w.day + 84, ov: .015 + .02 * hu(this.st.seed, this.w.day, g + 5), t: 'Il rilancio del marchio' }); }
    this.say('Controllata ' + this.nameOf(g) + ': ' + a.n.toLowerCase(), 'mid'); this.dirty = true; return { ok: true };
  };
  const rl0 = GP.relist; GP.relist = function (g) { if (this.p.abs && this.p.abs[g]) return { ok: false, msg: 'È stata incorporata: non è più una società quotata tua' }; return rl0.call(this, g); };

  /* ---------- 2. operazioni di fusione e acquisizione dell'IA sul mercato ---------- */
  M.MNA_K = { acq: ['acquisizione per cassa', .85, 42], fus: ['fusione in azioni', .75, 63], ost: ['OPA ostile', .5, 42] };
  GP.mnaCap = function (g) { return this.px(g) * this.w.shares[g] * 1e6; };
  /* personalità dell'AD di ciascun gruppo (deterministica): decide quando e come compra */
  M.MNA_P = { agg: ['aggressivo', 3, [.45, .15, .4], .04, .8, 'Cerca la crescita per acquisizioni, anche ostili, pagando premi alti. Spesso sbaglia il prezzo.'], opp: ['opportunista', 1.6, [.6, .2, .2], 0, 1.8, 'Compra quando i concorrenti sono in difficoltà e i prezzi scendono.'], pru: ['prudente', .5, [.35, .6, .05], -.03, .5, 'Poche operazioni, piccole e quasi sempre concordate.'], cre: ['visionario', 1, [.3, .6, .1], .01, .9, 'Punta su fusioni in azioni per costruire gruppi più grandi.'] };
  /* l'AD di ogni gruppo quotato: persona deterministica (nome, età, abilità, indole) che può essere sostituita nel tempo */
  GP.mnaCeo = function (g) {
    const p = this.p, S = p.mna = p.mna || { n: 1, deals: [], hist: [], cd: {} }; if (!S.ceos) S.ceos = {}; const e = S.ceos[g] || { gen: 0 }, seed = this.st.seed, gen = e.gen;
    const hh = k => hu(seed, g * 13 + gen, 5000 + k), since = e.since !== undefined ? e.since : -Math.floor(hh(3) * 8 * 252), u = gen ? hh(1) : hu(seed, g, 4200);
    return { n: this.ceoName(((seed * 131 + g * 17) | 0), gen, 0), age: 46 + Math.floor(hh(2) * 16) + Math.floor((this.w.day - since) / 252), sk: .3 + .6 * hh(4), since, gen, pers: u < .25 ? 'agg' : u < .55 ? 'opp' : u < .8 ? 'pru' : 'cre' };
  };
  GP.mnaPers = function (g) { return this.mnaCeo(g).pers; };
  GP.mnaCeoChange = function (g, why) {
    const S = this.p.mna, o = this.mnaCeo(g), e = S.ceos[g] || (S.ceos[g] = { gen: 0 }); e.gen++; e.since = this.w.day; const n = this.mnaCeo(g);
    this.queueMod(g, clp((n.sk - o.sk) * .05, -.03, .03));
    if (this.groupQ(g) > 0 || this.p.ctl[g]) this.say(this.nameOf(g) + ': nuovo amministratore delegato ' + n.n + ' (' + M.MNA_P[n.pers][0] + ')' + (why ? ' · ' + why : ''), 'mid');
  };
  GP.mnaDd = function (g) { const v = this.w.series(g, 64).v; let hi = 0; for (const x of v) if (x > hi) hi = x; return hi > 0 ? this.px(g) / hi - 1 : 0; };
  /* ogni giorno alcuni AD valutano se comprare: dipende dalla loro indole, dal prezzo dei bersagli e dal momento del proprio titolo */
  GP.mnaThink = function (A, pool) {
    const p = this.p, w = this.w, S = p.mna, d = w.day, seed = this.st.seed; if ((S.cd[A] || 0) > d) return;
    const PE = M.MNA_P[this.mnaPers(A)], capA = this.mnaCap(A);
    const cand = pool.filter(g => g !== A && w.sec[g] === w.sec[A] && !(p.ctl[g] && this.stake(g) >= .5) && !p.opa.some(o => o.st === 'run' && o.g === g)); if (!cand.length) return;
    let best = null, bs = -1;
    for (let i = 0; i < Math.min(6, cand.length); i++) {
      const T = cand[Math.floor(hu(seed, d * 7 + i, A + 4300) * cand.length)], r = this.mnaCap(T) / capA; if (r < .04 || r > PE[4]) continue;
      const dd = this.mnaDd(T), sc = 1 + 6 * Math.max(0, -dd) + .6 * hu(seed, d + i, T + 4301); if (sc > bs) { bs = sc; best = { T, r, dd }; }
    }
    if (!best) return;
    const mom = this.mnaDd(A) > -.03 ? 1.3 : .8; const pr = .0025 * PE[1] * bs * mom;
    if (hu(seed, d, A + 4302) >= pr) return;
    const hk = hu(seed, d, A + 4303), K = PE[2], kind = hk < K[0] ? 'acq' : hk < K[0] + K[1] ? 'fus' : 'ost', KK = M.MNA_K[kind];
    const prem = clp((kind === 'ost' ? .26 : .15) + .2 * hu(seed, d, A + 4304) + PE[3] - Math.min(.06, Math.max(0, -best.dd) * .3), .08, .6), id = S.n++;
    const T = best.T, fam = kind === 'ost' && this.ownership(T).famW ? .25 : 0, ok = hu(seed, d, A + 4305) < KK[1] + (kind === 'acq' ? .05 : 0) + .1 * (this.mnaCeo(A).sk - .6) - fam - .2 * best.r;
    S.cd[A] = d + 126;
    S.deals.push({ id, acq: A, tgt: T, kind, prem: Math.round(prem * 1000) / 1000, d0: d, end: d + KK[2], st: 'ann', ok, p0: this.px(T), ra: best.r, pe: this.mnaPers(A) });
    this.queueMod(T, prem * .7); this.queueMod(A, -clp(prem * best.r * .25, .004, .05));
    this.say(this.nameOf(A) + ' (AD ' + PE[0] + ') lancia ' + (kind === 'ost' ? 'un\'OPA ostile' : kind === 'fus' ? 'una fusione in azioni' : 'un\'offerta di acquisto') + ' su ' + this.nameOf(T) + ' (premio ' + M.f.pct(prem, 0) + ')', 'mid');
  };
  GP.mnaResolve = function (x) {
    const p = this.p, d = this.w.day; x.st = x.ok ? 'done' : 'fail'; const A = this.nameOf(x.acq), T = this.nameOf(x.tgt), sk = this.mnaCeo(x.acq).sk;
    if (x.ok) {
      this.queueMod(x.tgt, x.prem * .3); this.queueMod(x.acq, .012);
      const syn = (sk - .5) * .05 * Math.min(1, x.ra * 3) + (x.kind === 'fus' ? .01 : 0), burn = (x.kind === 'fus' ? 0 : x.ra * x.prem * .08), over = Math.max(0, x.prem - .3) * .1;
      const W = (dd, g, j) => p.wmods.push({ d: d + dd, g, j: clp(j, -.06, .06) });
      W(21, x.acq, -burn); W(63, x.acq, syn / 2 - over); W(126, x.acq, syn / 2);
      const peers = this._mnaPool ? this._mnaPool.filter(g => g !== x.acq && g !== x.tgt && this.w.sec[g] === this.w.sec[x.acq] && !(p.abs && p.abs[g])).slice(0, 14) : [];
      for (const g of peers) W(2, g, .25 * x.prem * clp(x.ra * 4, .3, 1) * (.5 + hu(this.st.seed, g, x.id + 4400)));
      { const w = this.w, cA = w.capM(x.acq), cT = w.capM(x.tgt), eA = cA * Math.max(0, w.eps[x.acq] / w.PX[x.acq]), eT = cT * Math.max(0, w.eps[x.tgt] / w.PX[x.tgt]), cost = cT * (1 + x.prem);
        if (eA > 0 && cA > 0 && cost > 0) { const stock = x.kind === 'fus', ns = stock ? clp(cost / cA, 0, .5) : 0, E1 = eA + eT * (1 + syn) - (stock ? 0 : cost * .045), fe = clp(E1 / eA / (1 + ns), .75, 1.3);
          p.wmods.push({ d: d + 63, g: x.acq, e: Math.round(fe * 1e4) / 1e4, s: stock ? Math.round((1 + ns) * 1e4) / 1e4 : undefined }); x.fe = fe; x.ns = ns; } }
      this.mnaSettle(x);
      this.say(A + ' completa ' + (x.kind === 'fus' ? 'la fusione con ' : 'l\'acquisto di ') + T + ': il titolo esce dal mercato' + (peers.length ? ' e il settore reagisce' : ''), 'up');
      if (x.kind === 'ost') this.mnaCeoChange(x.tgt, 'sostituito dopo l\'OPA'); 
    } else { this.queueMod(x.tgt, -x.prem * .75); this.queueMod(x.acq, .012); this.say(A + ' rinuncia a ' + T + (x.kind === 'ost' ? ': il cda ha respinto l\'OPA' : ': l\'antitrust blocca l\'operazione'), 'dn'); }
    const S = p.mna; S.hist.unshift(x); if (S.hist.length > 8) S.hist.length = 8; S.deals = S.deals.filter(y => y !== x);
  };
  /* il titolo assorbito esce dal mercato: le quote del giocatore sono convertite in cassa o in azioni dell'acquirente */
  GP.mnaSettle = function (x) {
    const p = this.p, T = x.tgt, A = x.acq, P = x.p0 * (1 + x.prem), stock = x.kind === 'fus', rA = this.px(A), tx = this.st.tax; let cash = 0, sh = 0;
    const toStock = (own, y, isPos) => { const q2 = y.q * P / rA; if (isPos) { const z = p.pos[A] || { q: 0, c: 0 }; z.c = (Math.max(0, z.q) * z.c + y.q * y.c) / (Math.max(0, z.q) + q2); z.q = Math.max(0, z.q) + q2; p.pos[A] = z; } else { if (!own.pf) own.pf = {}; const z = own.pf[A] || { q: 0, c: 0 }; z.c = (z.q * z.c + y.q * y.c) / (z.q + q2); z.q += q2; own.pf[A] = z; } sh += q2; };
    const x0 = p.pos[T]; if (x0 && x0.q > 0) { if (stock) toStock(null, x0, true); else { const v = x0.q * P, gain = v - x0.q * x0.c, t = tx && gain > 0 ? gain * TAXCG : 0; p.cash += v - t; p.taxPaid += t; cash += v; } }
    delete p.pos[T];
    for (const o of this.pfOwners()) { const y = o.pf && o.pf[T]; if (!y) continue; if (stock) toStock(o, y, false); else { const v = y.q * P, gain = v - y.q * y.c, t = tx && gain > 0 ? gain * (o.isH || o.hd ? TAXCG * .05 : TAXCO) : 0; o.cash += v - t; cash += v; } delete o.pf[T]; this.refreshCompany(o); }
    delete p.ctl[T]; p.lv[T] = 0; p.delist = p.delist || {}; p.delist[T] = 1; p.abs = p.abs || {}; p.abs[T] = -1; p.orders = p.orders.filter(o => o.g !== T);
    const S = p.mna; if (!S.gone) S.gone = {}; S.gone[T] = A;
    if (cash > 0) this.say('I tuoi titoli ' + this.nameOf(T) + ' sono stati acquistati: incassati ' + eur(cash), 'up'); if (sh > 0) this.say('I tuoi titoli ' + this.nameOf(T) + ' sono stati convertiti in ' + M.f.n0(sh) + ' azioni ' + this.nameOf(A), 'up'); this.dirty = true;
  };
  /* società considerate dalle operazioni e dalle mosse degli AD; l'elenco si rifà ogni mese (non quando ci sono già 5 operazioni in corso), quindi va salvato: si scrivono solo il mese e le differenze da quello di oggi */
  GP.mnaList = function () { const w = this.w, L = []; for (const g of w.gids) { if (M.cls(g) !== 's') continue; const a = w.A[g]; if (!a || a.closed || !isFinite(w.PX[g]) || !(w.shares[g] > 0)) continue; L.push(g); } return L; };
  const srP = GP.serialize; GP.serialize = function () {
    const S = this.p.mna, P = this._mnaPool; if (S && P) { const a = new Set(this.mnaList()), b = new Set(P); S.pl = [this._mnaPoolD, P.filter(g => !a.has(g)), [...a].filter(g => !b.has(g))]; } return srP.apply(this, arguments);
  };
  const lfP = M.Game.loadFinish; M.Game.loadFinish = function (c) {
    const G = lfP.apply(this, arguments), S = G.p.mna, x = S && S.pl; if (x) { const on = new Set(G.mnaList()); for (const g of x[1]) on.add(g); for (const g of x[2]) on.delete(g); G._mnaPool = G.w.gids.filter(g => on.has(g)); G._mnaPoolD = x[0]; } return G;
  };
  GP.mnaDay = function () {
    const p = this.p, w = this.w, d = w.day; const S = p.mna = p.mna || { n: 1, deals: [], hist: [], cd: {} }; p.abs = p.abs || {}; if (!S.cd) S.cd = {};
    this.negDay(); for (const x of S.deals.slice()) if (x.st === 'ann' && d >= x.end) this.mnaResolve(x);
    if (d < 40 || S.deals.length >= 5) return;
    if (this._mnaPoolD !== ((d / 21) | 0) || !this._mnaPool) { this._mnaPool = this.mnaList(); this._mnaPoolD = (d / 21) | 0; }
    const pool0 = this._mnaPool; if (pool0.length < 4) return;
    for (const g of pool0) if ((g + d) % 63 === 0) { const c = this.mnaCeo(g), ten = (d - c.since) / 252, dd = this.mnaDd(g); if (hu(this.st.seed, d, g + 5100) < .012 + (dd < -.25 ? .05 : 0) + (ten > 9 ? .02 : 0) + (c.sk < .4 ? .01 : 0)) this.mnaCeoChange(g, dd < -.25 ? 'dopo un calo pesante' : ten > 9 ? 'fine mandato' : ''); }
    const busy = new Set(); for (const x of S.deals) { busy.add(x.acq); busy.add(x.tgt); }
    const pool = pool0.filter(g => !busy.has(g) && !(p.abs && p.abs[g]) && !(w.A[g] && w.A[g].closed));
    for (let i = 0; i < 8; i++) { const A = pool[Math.floor(hu(this.st.seed, d * 11 + i, 4301) * pool.length)]; if (A !== undefined) this.mnaThink(A, pool); if (S.deals.length >= 5) break; }
  };
  /* adesione all'offerta: vendi i titoli del bersaglio al prezzo dell'offerta */
  GP.mnaTender = function (id) {
    const p = this.p, x = p.mna && p.mna.deals.find(y => y.id === id); if (!x || x.st !== 'ann') return { ok: false, msg: 'Offerta non più aperta' };
    if (p.ctl[x.tgt]) return { ok: false, msg: 'Controlli questa società: non aderisci a un\'offerta altrui' };
    const P = x.p0 * (1 + x.prem); let tot = 0, n = 0; const tx = this.st.tax;
    const q0 = p.pos[x.tgt]; if (q0 && q0.q > 0) { const v = q0.q * P, gain = v - q0.q * q0.c, tax = tx && gain > 0 ? gain * TAXCG : 0; p.cash += v - tax; p.taxPaid += tax; tot += v; n++; delete p.pos[x.tgt]; }
    for (const c of p.companies) { const y = c.pf && c.pf[x.tgt]; if (y) { const v = y.q * P, gain = v - y.q * y.c, tax = tx && gain > 0 ? gain * (c.hd ? TAXCG * .05 : TAXCO) : 0; c.cash += v - tax; tot += v; n++; delete c.pf[x.tgt]; this.refreshCompany(c); } }
    if (!n) return { ok: false, msg: 'Non hai titoli di questa società' };
    this.say('Aderito all\'offerta di ' + this.nameOf(x.acq) + ' su ' + this.nameOf(x.tgt) + ': incassati ' + eur(tot), 'up'); this.dirty = true; return { ok: true, tot };
  };
  GP.mnaHeld = function (g) { const q = this.groupQ(g); return q > 0 ? q * this.px(g) : 0; };

  /* ---------- 3. Holding ---------- */
  GP.holdList = function () { const L = this.p.hold || []; for (const h of L) { if (!h.isH) h.isH = true; if (!h.pf) h.pf = {}; } return L; };
  GP.holdOf = function (id) { return this.holdList().find(h => h.id === id); };
  GP.holdMembers = function (h) { return this.p.companies.filter(c => c.hd === h.id && !c.of); };
  GP.holdStats = function (h) {
    let eq = 0, rev = 0, eb = 0, debt = 0, emp = 0, n = 0;
    for (const c of this.p.companies) { if (c.hd !== h.id) continue; const m = c.m || this.companyMetrics(c); n++; if (!c.of) eq += this.companyEquity(c); rev += m.rev * 12; eb += m.ebitda * 12; debt += c.debt; emp += c.emp; }
    const pf = this.pfValue(h); return { n, eq, rev, eb, debt, emp, pf, tot: eq + h.cash + pf };
  };
  GP.holdCreate = function (name, cap) {
    const p = this.p; p.hold = p.hold || []; name = (name || '').trim(); cap = Math.round(cap || 0);
    if (name.length < 2) return { ok: false, msg: 'Scegli un nome per la holding' }; if (p.hold.length >= 3) return { ok: false, msg: 'Al massimo tre holding' };
    if (cap < 50000) return { ok: false, msg: 'Capitale minimo 50.000 €' }; const fee = 4500; if (p.cash < cap + fee) return { ok: false, msg: 'Servono ' + eur(cap + fee) + ' (capitale + notaio e costituzione ' + eur(fee) + ')' };
    p.cash -= cap + fee; p.hid = p.hid || 1; const h = { id: p.hid++, name, cash: cap, cap, d0: this.w.day, isH: true, pf: {} }; p.hold.push(h);
    this.say('Costituita la holding ' + name + ' con ' + eur(cap) + ' di capitale', 'up'); this.dirty = true; return { ok: true, h };
  };
  GP.holdInject = function (id, x) {
    const h = this.holdOf(id); if (!h) return { ok: false, msg: 'Holding non trovata' }; x = Math.round(x || 0); if (!(x > 0)) return { ok: false, msg: 'Importo non valido' };
    if (this.p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; this.p.cash -= x; h.cash += x; h.cap += x; this.dirty = true; return { ok: true };
  };
  GP.holdPayout = function (id, x) {
    const h = this.holdOf(id); if (!h) return { ok: false, msg: 'Holding non trovata' }; x = Math.round(x || 0); if (!(x > 0)) return { ok: false, msg: 'Importo non valido' };
    if (h.cash < x) return { ok: false, msg: 'La holding ha solo ' + eur(h.cash) }; const net = x * (1 - (this.st.tax ? TAXDIV : 0)); h.cash -= x; this.p.cash += net; this.p.divRecv += net; this.p.taxPaid += x - net; this.dirty = true; return { ok: true, net };
  };
  GP.holdAdd = function (id, cid) {
    const h = this.holdOf(id), c = this.p.companies.find(z => z.id === cid); if (!h || !c) return { ok: false, msg: 'Non trovata' };
    if (c.of) return { ok: false, msg: 'È una divisione: segue la sua capogruppo' }; if (c.hired) return { ok: false, msg: 'Società non conferibile' }; if (c.hd) return { ok: false, msg: 'È già in una holding' };
    c.hd = h.id; for (const z of this.p.companies) if (z.of === c.id) z.hd = h.id; this.say(c.name + ' conferita alla holding ' + h.name, 'up'); this.dirty = true; return { ok: true };
  };
  GP.holdRemove = function (cid) {
    const c = this.p.companies.find(z => z.id === cid); if (!c || !c.hd) return { ok: false, msg: 'Non è in una holding' };
    c.hd = 0; for (const z of this.p.companies) if (z.of === c.id) z.hd = 0; this.dirty = true; return { ok: true };
  };
  GP.holdFund = function (id, cid, x) {
    const h = this.holdOf(id), c = this.p.companies.find(z => z.id === cid && z.hd === id); x = Math.round(x || 0); if (!h || !c) return { ok: false, msg: 'Società non in questa holding' };
    if (!(x > 0)) return { ok: false, msg: 'Importo non valido' }; if (h.cash < x) return { ok: false, msg: 'La holding ha solo ' + eur(h.cash) };
    h.cash -= x; c.cash += x; c.invested += x; c.inv = (c.inv || 0) + x; c.invD = this.w.day + 252; this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  GP.holdBuy = function (id, i) {
    const p = this.p, h = this.holdOf(id), o = p.offers[i]; if (!h || !o) return { ok: false, msg: 'Offerta non valida' }; if (p.companies.length >= this.coMax()) return { ok: false, msg: this.coMaxMsg() };
    const fee = Math.round(o.ask * .008 / 100) * 100 + 1500; if (h.cash < o.ask + fee) return { ok: false, msg: 'Servono ' + eur(o.ask + fee) + ' nella holding (prezzo ' + eur(o.ask) + ' + consulenti ' + eur(fee) + ')' };
    h.cash -= o.ask + fee; const c = o.c; c.id = p.cid++; c.born = this.w.day; c.invested = o.ask; c.hd = h.id; p.companies.push(c); p.offers.splice(i, 1); this.refreshCompany(c);
    this.say(h.name + ' rileva ' + c.name + ' per ' + eur(o.ask), 'up'); this.dirty = true; return { ok: true, c };
  };
  GP.holdClose = function (id) {
    const p = this.p, h = this.holdOf(id); if (!h) return { ok: false, msg: 'Holding non trovata' }; if (this.holdMembers(h).length || p.companies.some(c => c.hd === id)) return { ok: false, msg: 'Prima togli le società dalla holding' };
    const gain = Math.max(0, h.cash - h.cap), tax = this.st.tax ? gain * TAXDIV : 0; p.cash += h.cash - tax; p.taxPaid += tax; p.hold = p.hold.filter(z => z !== h);
    this.say('Liquidata la holding ' + h.name + ': ' + eur(h.cash - tax) + ' alla tua cassa', 'mid'); this.dirty = true; return { ok: true };
  };
  GP.holdValue = function () { let v = 0; for (const h of this.holdList()) if (!h.listed) v += h.cash + this.pfValue(h); return v; };
  /* flussi mensili: dividendi dalle controllate (esenti al 95%: 1,2% di imposta) e interessi sulla cassa */
  const cm0 = GP.corpMonth;
  GP.corpMonth = function (c) {
    cm0.call(this, c); if (!c.hd || !this.p.companies.includes(c)) return;
    const h = this.holdOf(c.hd); if (!h) { c.hd = 0; return; } if (c.of) return;
    if (c.inv > 0 && this.w.day > (c.invD || 0)) c.inv = 0; const ex = c.cash - 1.5 * this.coReserve(c) - (c.inv || 0); if (ex > 1000 && c.debt <= 0) { const tx = this.st.tax ? ex * TAXCG * .05 : 0; c.cash -= ex; h.cash += ex - tx; this.p.taxPaid += tx; this.refreshCompany(c); }
  };
  const ed0 = GP.entitiesDay; GP.entitiesDay = function () {
    ed0.call(this); this.mnaDay();
    const p = this.p; if (p.hold && p.hold.length && this.w.day % 21 === 0) for (const h of p.hold) if (h.cash > 0) h.cash += h.cash * this.depRate(h.cash) / 100 / 12 * (this.st.tax ? 1 - TAXDIV : 1);
  };
  const nw0 = GP.nwParts; GP.nwParts = function () { const r = nw0.call(this), v = this.holdValue(); if (v) { r.co += v; r.total += v; } return r; };
  /* la vendita di una società in holding gode della participation exemption (1,2% effettivo) e incassa nella holding */
  const sc0 = GP.sellCompany;
  GP.sellCompany = function (c) {
    const h = c.hd && !c.of ? this.holdOf(c.hd) : null; if (!h || c.listed) return sc0.call(this, c);
    const price = this.companyEquity(c) * .92, gain = Math.max(0, price - c.invested), tax = this.st.tax ? gain * TAXCG * .05 : 0;
    h.cash += price - tax; this.p.taxPaid += tax; this.p.companies = this.p.companies.filter(x => x !== c); for (const z of this.p.companies) if (z.of === c.id) z.of = 0;
    this.say(h.name + ' vende ' + c.name + ' per ' + eur(price) + ' (imposta ' + eur(tax) + ')', 'up'); return { ok: true, price, tax };
  };
  const ab0 = GP.acceptBid;
  GP.acceptBid = function (i) {
    const b = this.p.bids[i], c = b && this.p.companies.find(x => x.id === b.cid), h = c && c.hd && !c.of ? this.holdOf(c.hd) : null; if (!h) return ab0.call(this, i);
    const gain = Math.max(0, b.price - c.invested), tax = this.st.tax ? gain * TAXCG * .05 : 0; h.cash += b.price - tax; this.p.taxPaid += tax; this.p.companies = this.p.companies.filter(x => x !== c); this.p.bids.splice(i, 1);
    this.say(h.name + ' cede ' + c.name + ' a ' + b.by + ' per ' + eur(b.price), 'up'); return { ok: true, price: b.price, tax };
  };

  /* ---------- 4. holding: OPA con la propria cassa e quotazione in Borsa ---------- */
  GP.byEnt = function (by) { return by >= 1e6 ? this.holdOf(by - 1e6) : this.p.companies.find(c => c.id === by); };
  GP.pfOwners = function () { return this.p.companies.concat(this.holdList()); };
  GP.holdEq = function (h) { const s = this.holdStats(h); return s.tot; };
  const rc0 = GP.refreshCompany; GP.refreshCompany = function (c) { if (c && c.isH) return; return rc0.call(this, c); };
  const pv0 = GP.pfValue;
  GP.pfValue = function (c) {
    if (!c.isH) return pv0.call(this, c); let v = 0;
    for (const g in c.pf) { v += c.pf[g].q * this.px(+g); const k = this.p.ctl[g]; if (k && k.by === 1e6 + c.id) v += this.ovVal(+g); } return v;
  };
  const so0 = GP.sharesOut;
  GP.sharesOut = function (g) { if (M.cls(g) === 'p') { const h = this.holdList().find(x => x.gid === g); if (h) return h.sharesTot; } return so0.call(this, g); };
  const co0 = GP.capOfListed; GP.capOfListed = function (g) { const h = this.holdList().find(x => x.gid === g); return h ? this.px(g) * h.sharesTot / 1e6 : co0.call(this, g); };
  GP.holdIpoInfo = function (h) {
    const age = this.w.day - h.d0, ev = this.holdEq(h), n = this.p.companies.filter(c => c.hd === h.id).length + Object.keys(h.pf).length;
    const why = h.listed ? 'Già quotata' : age < 252 ? 'Servono almeno 12 mesi dalla costituzione (' + Math.floor(age / 21) + ' finora)' : n < 1 ? 'Deve possedere almeno una società o una partecipazione' : ev < 3e6 ? 'Valore minimo per quotarsi: 3 milioni di euro' : '';
    return { ok: !why, ev, why };
  };
  GP.holdIpo = function (id, floatPct, ex) {
    const h = this.holdOf(id); if (!h) return { ok: false, msg: 'Holding non trovata' }; const info = this.holdIpoInfo(h); if (!info.ok) return { ok: false, msg: info.why };
    const hasEx = ex !== undefined && ex !== null && ex !== '', q = hasEx ? M.exQ(+ex) : null; if (q && info.ev < q.req) return { ok: false, msg: q.n + ': valore minimo ' + eur(q.req) + ' (il tuo ' + eur(info.ev) + ')' };
    const f = clp(floatPct, .1, .49), old = 1e6, P0 = info.ev * .88 * .93 / old, n = Math.floor(f / (1 - f) * old), proceeds = n * P0, fee = proceeds * (q ? q.fee : .04); if (q) { h.ex = +ex; h.exv = q.v; }
    let gid = -1; for (let g = M.RANGE.P[0]; g < M.RANGE.P[1]; g++) if (!this.w.A[g]) { gid = g; break; } if (gid < 0) return { ok: false, msg: 'Nessuno slot di quotazione libero' };
    let tk = h.name.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 4) || 'HLD'; while (this.w.A.some(a => a && a.tk === tk)) tk = tk.slice(0, 3) + String.fromCharCode(65 + Math.floor(hu(this.st.seed, gid, tk.length) * 26));
    h.cash += proceeds - fee; h.sharesTot = old + n; h.listed = true; h.gid = gid; h.payout = .3; h.cap += 0; this.regListed(h, tk, P0);
    this.p.pos[gid] = { q: old, c: h.cap / old };
    this.say(h.name + ' sbarca in Borsa: ' + M.f.pc(f, 0) + ' del capitale a ' + M.f.px(P0) + ' per azione, raccolti ' + eur(proceeds - fee) + ' (sconto da holding incluso)', 'up'); this.dirty = true; return { ok: true, P0, proceeds };
  };
  GP.holdPay = function (id, d) { const h = this.holdOf(id); if (!h || !h.listed) return { ok: false, msg: 'Non quotata' }; h.payout = clp((h.payout || 0) + d, 0, .9); return { ok: true }; };
  /* dividendo trimestrale della holding quotata: quota degli utili delle società, pro-rata agli azionisti */
  GP.holdListedDay = function () {
    if (this.w.day % 63 !== 0) return;
    for (const h of this.holdList()) {
      if (!h.listed) continue; let net = 0; for (const c of this.p.companies) if (c.hd === h.id && !c.of) net += Math.max(0, (c.m || this.companyMetrics(c)).net) * 3;
      const div = Math.min(h.cash * .4, (h.payout || .3) * net); if (div < 1000) continue; h.cash -= div;
      const own = (this.p.pos[h.gid] ? this.p.pos[h.gid].q : 0) / h.sharesTot, v = div * own * (1 - (this.st.tax ? TAXDIV : 0)); this.p.cash += v; this.p.divRecv += v;
    }
  };
  const ed1 = GP.entitiesDay; GP.entitiesDay = function () { ed1.call(this); this.holdListedDay(); };
  const hi0 = GP.holdInject, hp0 = GP.holdPayout, hc0 = GP.holdClose;
  GP.holdInject = function (id, x) { const h = this.holdOf(id); if (h && h.listed) return { ok: false, msg: 'Quotata: gli aumenti di capitale non sono ancora previsti' }; return hi0.call(this, id, x); };
  GP.holdPayout = function (id, x) { const h = this.holdOf(id); if (h && h.listed) return { ok: false, msg: 'Quotata: i dividendi vanno a tutti gli azionisti (usa la percentuale di distribuzione)' }; return hp0.call(this, id, x); };
  GP.holdClose = function (id) { const h = this.holdOf(id); if (h && h.listed) return { ok: false, msg: 'Una holding quotata non si liquida' }; if (h && Object.keys(h.pf).length) return { ok: false, msg: 'Prima cedi le partecipazioni' }; return hc0.call(this, id); };
  GP.holdSell = function (id, g) {
    const h = this.holdOf(id), x = h && h.pf[g]; if (!x) return { ok: false, msg: 'Partecipazione non trovata' }; if (this.p.ctl[g] && this.p.ctl[g].by === 1e6 + id) return { ok: false, msg: 'È una controllata: usa "Vendi il controllo" dalla scheda del titolo' };
    const v = x.q * this.px(g) * .995, gain = v - x.q * x.c, tax = this.st.tax && gain > 0 ? gain * TAXCG * .05 : 0; h.cash += v - tax; this.p.taxPaid += tax; delete h.pf[g];
    this.say(h.name + ' cede la partecipazione in ' + this.nameOf(g) + ' per ' + eur(v), 'up'); this.dirty = true; return { ok: true };
  };

  /* ---------- 5. trattative: controfferte alle offerte ricevute e offerte tue sulle aziende in vendita ---------- */
  const BARCH = { hf: [3, .12], val: [5, .22], quant: [4, .08] };
  GP.bidInit = function (b) {
    if (b.max) return b; const R = (this.w.rivals || []).find(r => r.name === b.by), A = BARCH[R && R.arch] || [4, .15];
    b.pat = A[0]; b.fx = A[1]; b.max = Math.round(b.price * (1 + A[1] * (.6 + .8 * hu(this.st.seed, b.cid, b.exp + 77))) / 1000) * 1000; b.n = b.n || 0; b.lg = b.lg || [{ w: 'b', p: b.price }]; return b;
  };
  GP.bidHint = function (b) { this.bidInit(b); const g = (b.max - b.price) / b.max; return g > .1 ? 'Sembra avere ancora margine' : g > .04 ? 'Ha un po\' di margine' : 'È vicino al suo limite'; };
  GP.bidSettle = function (i, price, earn) {
    const b = this.p.bids[i], c = this.p.companies.find(x => x.id === b.cid), dest = c && c.hd && !c.of ? c.hd : 0;
    if (earn) { b.price = Math.round(price * .7); const r = this.acceptBid(i); if (r.ok) { this.p.earn = this.p.earn || []; this.p.earn.push({ d: this.w.day + 252, amt: Math.round(price * .3), name: b.by, co: b.cid, dest }); this.say('Earn-out da ' + eur(Math.round(price * .3)) + ' atteso tra 12 mesi da ' + b.by, 'mid'); } return Object.assign({ res: 'acc', earn: true }, r); }
    b.price = price; const r = this.acceptBid(i); return Object.assign({ res: 'acc' }, r);
  };
  GP.bidCounter = function (i, price, earn) {
    const p = this.p, b = p.bids[i]; price = Math.round(price || 0); if (!b) return { ok: false, msg: 'Offerta scaduta' }; if (!(price > 0)) return { ok: false, msg: 'Importo non valido' };
    const c = p.companies.find(x => x.id === b.cid); if (!c) return { ok: false, msg: 'Società non più disponibile' }; this.bidInit(b); b.lg.push({ w: 't', p: price, e: earn ? 1 : 0 });
    const mx = Math.round(b.max * (earn ? 1.1 : 1)), last = b.n >= b.pat;
    if (price <= b.price) return this.bidSettle(i, price, earn);
    if (price <= mx) {
      const pa = last ? .85 : 1 - .7 * (price - b.price) / Math.max(1, mx - b.price) - .08 * b.n;
      if (this.rng.u() < pa) return this.bidSettle(i, price, earn);
      b.price = Math.round((b.price + (price - b.price) * (.35 + .3 * this.rng.u())) / 1000) * 1000; b.n++; b.exp = Math.max(b.exp, this.w.day + 10); b.lg.push({ w: 'b', p: b.price });
      return { ok: true, res: 'cnt', price: b.price, msg: b.by + ' rilancia a ' + eur(b.price) + (b.n >= b.pat ? ' — dice che è la sua ultima offerta' : '') };
    }
    b.n++; if (b.n > b.pat || this.rng.u() < .3) { p.bids.splice(i, 1); this.say(b.by + ' si ritira dalla trattativa per ' + c.name, 'dn'); return { ok: true, res: 'walk', msg: b.by + ' si ritira: la richiesta è troppo alta' }; }
    b.price = Math.min(mx, Math.round(b.price * 1.02 / 1000) * 1000); b.lg.push({ w: 'b', p: b.price });
    return { ok: true, res: 'cnt', price: b.price, msg: b.by + ' non va oltre ' + eur(b.price) };
  };
  /* "ho altre offerte": può far salire il limite, ma se è un bluff scoperto il compratore si irrita */
  GP.bidBluff = function (i) {
    const p = this.p, b = p.bids[i]; if (!b) return { ok: false, msg: 'Offerta scaduta' }; this.bidInit(b); if (b.bl) return { ok: false, msg: 'Lo hai già detto: ripeterlo non è credibile' }; b.bl = 1;
    const r = this.rng.u(), real = !!b.cmp; b.lg.push({ w: 't', p: 0, t: 'Hai altre offerte' });
    if (real ? r < .75 : r < .4) { b.max = Math.round(b.max * 1.05 / 1000) * 1000; b.price = Math.min(b.max, Math.round(b.price * 1.03 / 1000) * 1000); b.lg.push({ w: 'b', p: b.price }); return { ok: true, res: 'cnt', msg: b.by + ' si fa più sotto: ' + eur(b.price) }; }
    if (!real && r > .75) { p.bids.splice(i, 1); this.say(b.by + ' non ti crede e si ritira', 'dn'); return { ok: true, res: 'walk', msg: b.by + ' non ti crede e si ritira' }; }
    return { ok: true, res: 'cnt', msg: b.by + ' non si smuove' };
  };
  /* eventi durante le trattative: concorrenti che si fanno avanti, rilievi dopo la due diligence, earn-out in scadenza */
  GP.negDay = function () {
    const p = this.p, d = this.w.day, seed = this.st.seed;
    if (d % 7 === 0) for (const b of p.bids) {
      this.bidInit(b); const u = hu(seed, b.cid * 31 + d, 6100);
      if (u < .12 && !b.cmp) { b.cmp = 1; b.price = Math.round(b.price * 1.04 / 1000) * 1000; b.max = Math.round(b.max * 1.05 / 1000) * 1000; b.lg.push({ w: 'b', p: b.price, t: 'Un altro compratore si fa avanti' }); this.say('Un secondo compratore si interessa a ' + ((p.companies.find(c => c.id === b.cid) || {}).name || 'una tua società') + ': ' + b.by + ' sale a ' + eur(b.price), 'up'); }
      else if (u < .2 && b.n > 0 && !b.dd) { b.dd = 1; const f = .93 + .04 * hu(seed, b.cid, d); b.price = Math.round(b.price * f / 1000) * 1000; b.max = Math.round(b.max * f / 1000) * 1000; b.lg.push({ w: 'b', p: b.price, t: 'Rilievi dopo la due diligence' }); this.say(b.by + ' ritocca l\'offerta dopo la due diligence: ' + eur(b.price), 'dn'); }
    }
    if (d % 14 === 0) for (const o of p.offers) { if (o.ok || o.cmp) continue; if (hu(seed, Math.floor(o.ask) + d, 6200) < .08) { o.cmp = 1; o.ask = Math.round(o.ask * 1.04 / 1000) * 1000; if (o.min) o.min = Math.round(o.min * 1.04 / 1000) * 1000; this.say('Un altro acquirente guarda ' + o.c.name + ': il venditore sale a ' + eur(o.ask), 'mid'); } }
    if (p.earn) for (const e of p.earn.slice()) if (d >= e.d) {
      const f = clp(.55 + .6 * hu(seed, e.co, e.d), 0, 1), gross = e.amt * f, tax = this.st.tax ? gross * TAXCG * (e.dest ? .05 : 1) : 0, h = e.dest ? this.holdOf(e.dest) : null;
      if (h) h.cash += gross - tax; else this.p.cash += gross - tax; this.p.taxPaid += tax; p.earn = p.earn.filter(z => z !== e);
      this.say('Earn-out di ' + e.name + ': incassi ' + eur(gross - tax) + ' (' + M.f.pct(f, 0) + ' del previsto)', f > .8 ? 'up' : 'mid');
    }
  };
  GP.offerDd = function (i) {
    const o = this.p.offers[i]; if (!o) return { ok: false, msg: 'Offerta non più disponibile' }; if (o.ok) return { ok: false, msg: 'Il venditore ha già accettato' }; if (o.dd) return { ok: false, msg: 'Hai già chiesto uno sconto per i rilievi' }; o.dd = 1; o.lg = o.lg || [{ w: 's', p: o.ask }];
    const r = this.rng.u(); if (r < .55) { const f = .94 + .02 * this.rng.u(); o.ask = Math.round(o.ask * f / 1000) * 1000; if (o.min) o.min = Math.round(o.min * f / 1000) * 1000; o.lg.push({ w: 's', p: o.ask, t: 'Concede uno sconto per i rilievi' }); return { ok: true, res: 'cnt', ask: o.ask, msg: 'Il venditore concede uno sconto: ' + eur(o.ask) }; }
    if (r < .8) return { ok: true, res: 'cnt', ask: o.ask, msg: 'Il venditore non riconosce i rilievi' };
    o.ask = Math.round(o.ask * 1.01 / 1000) * 1000; return { ok: true, res: 'cnt', ask: o.ask, msg: 'Il venditore si irrita e ritocca il prezzo: ' + eur(o.ask) };
  };
  GP.offerBid = function (i, price) {
    const p = this.p, o = p.offers[i]; price = Math.round(price || 0); if (!o) return { ok: false, msg: 'Offerta non più disponibile' }; if (!(price > 0)) return { ok: false, msg: 'Importo non valido' };
    if (o.ok) return { ok: false, msg: 'Il venditore ha già accettato: conferma l\'acquisto' };
    if (!o.min) o.min = Math.round(o.ask * (.8 + .12 * hu(this.st.seed, Math.floor(o.ask), 88)) / 1000) * 1000; o.n = o.n || 0; o.lg = o.lg || [{ w: 's', p: o.ask }]; o.lg.push({ w: 't', p: price });
    if (price >= o.ask) { o.ok = true; o.lg.push({ w: 's', p: o.ask }); return { ok: true, res: 'acc', ask: o.ask, msg: 'Accettato al prezzo richiesto' }; }
    if (price >= o.min) {
      const pa = .3 + .7 * (price - o.min) / Math.max(1, o.ask - o.min) - .08 * o.n;
      if (this.rng.u() < pa) { o.ask = price; o.ok = true; o.lg.push({ w: 's', p: o.ask }); return { ok: true, res: 'acc', ask: o.ask, msg: 'Il venditore accetta ' + eur(price) }; }
      o.ask = Math.max(price, Math.round((o.ask + price) / 2 / 1000) * 1000); o.n++; o.lg.push({ w: 's', p: o.ask }); return { ok: true, res: 'cnt', ask: o.ask, msg: 'Il venditore scende a ' + eur(o.ask) };
    }
    o.n++; if (o.n >= 3 || price < o.min * .85 && this.rng.u() < .4) { p.offers.splice(i, 1); return { ok: true, res: 'walk', msg: 'Il venditore interrompe la trattativa: l\'offerta è troppo bassa' }; }
    o.ask = Math.round(o.ask * 1.01 / 1000) * 1000; o.lg.push({ w: 's', p: o.ask }); return { ok: true, res: 'cnt', ask: o.ask, msg: 'Troppo bassa: il venditore resta a ' + eur(o.ask) };
  };

  /* ---------- 6. gestione delle azioni: frazionamenti, raggruppamenti, nuove emissioni e riacquisti in numero ---------- */
  M.SH_RATIOS = [[2, '2 per 1'], [5, '5 per 1'], [10, '10 per 1'], [.5, '1 per 2'], [.2, '1 per 5'], [.1, '1 per 10']];
  GP.shEnt = function (key) { key = String(key); const id = +key.slice(1); return key[0] === 'h' ? this.holdOf(id) : this.p.companies.find(c => c.id === id); };
  const as0 = GP.applySplit;
  GP.applySplit = function (g, r) { as0.call(this, g, r); for (const h of this.holdList()) if (h.pf && h.pf[g]) { h.pf[g].q *= r; h.pf[g].c /= r; } };
  GP.shSplit = function (key, r) {
    const e = this.shEnt(key); if (!e) return { ok: false, msg: 'Società non trovata' }; if (!M.SH_RATIOS.some(x => x[0] === r)) return { ok: false, msg: 'Rapporto non valido' };
    if (e.sd && this.w.day - e.sd < 126) return { ok: false, msg: 'Hai già modificato le azioni da poco: attendi qualche mese' }; if (!e.sharesTot) e.sharesTot = 1e6;
    if (e.sharesTot * r < 1000) return { ok: false, msg: 'Troppo poche azioni in circolazione' }; if (e.sharesTot * r > 1e10) return { ok: false, msg: 'Troppe azioni in circolazione' };
    e.sharesTot *= r; e.sd = this.w.day;
    if (e.listed) { const g = e.gid, w = this.w, L = M.L; w.PX[g] /= r; for (let i = 0; i < L; i++) w.H[g * L + i] /= r; this.applySplit(g, r); }
    this.say(e.name + ': ' + (r > 1 ? 'frazionamento ' + r + ' per 1' : 'raggruppamento ' + M.f.n0(1 / r) + ' vecchie in 1 nuova') + ', ora ' + M.f.n0(e.sharesTot) + ' azioni in circolazione' + (e.listed ? ' (valore invariato)' : ''), 'mid'); this.dirty = true; return { ok: true };
  };
  GP.shIssue = function (key, n, mode) {
    const e = this.shEnt(key); if (!e || !e.listed) return { ok: false, msg: 'Solo per società quotate' }; n = Math.floor(n || 0); const S = e.sharesTot; if (!(n > 0)) return { ok: false, msg: 'Indica quante azioni emettere' };
    if (n < S * .02) return { ok: false, msg: 'Minimo 2% delle azioni in circolazione (' + M.f.n0(Math.ceil(S * .02)) + ')' }; if (n > S * .5) return { ok: false, msg: 'Massimo 50% delle azioni in circolazione (' + M.f.n0(Math.floor(S * .5)) + ')' };
    const P = this.px(e.gid), pct = n / S, colloc = mode === 'colloc', disc = colloc ? .06 : clp(.05 + .2 * pct, .05, .3), Pi = P * (1 - disc), fee = colloc ? .04 : .03;
    const x = this.p.pos[e.gid] || { q: 0, c: 0 }; let buy = 0;
    if (!colloc) { const mine = x.q / S * n, cost = mine * Pi, sub = Math.min(1, Math.max(0, this.p.cash) / Math.max(1, cost)); buy = mine * sub; this.p.cash -= buy * Pi; }
    if (buy > 0) { x.c = (x.q * x.c + buy * Pi) / (x.q + buy); x.q += buy; this.p.pos[e.gid] = x; }
    const proceeds = n * Pi * (1 - fee); e.cash += proceeds; e.sharesTot += n; if (!e.isH) e.invested += buy * Pi; this.refreshCompany(e);
    this.say(e.name + ': emesse ' + M.f.n0(n) + ' nuove azioni a ' + M.f.px(Pi) + (colloc ? ' (collocamento)' : ' (diritto di opzione)') + ', raccolti ' + eur(proceeds) + (!colloc && buy < n * x.q / S ? '. Non hai sottoscritto tutta la tua quota: sei diluito' : ''), 'mid'); this.dirty = true; return { ok: true, raised: proceeds };
  };
  GP.shBuyN = function (key, n) {
    const e = this.shEnt(key); if (!e || !e.listed) return { ok: false, msg: 'Solo per società quotate' }; n = Math.floor(n || 0); if (!(n > 0)) return { ok: false, msg: 'Indica quante azioni riacquistare' };
    if (n > e.sharesTot * .1) return { ok: false, msg: 'Massimo 10% delle azioni in circolazione (' + M.f.n0(Math.floor(e.sharesTot * .1)) + ')' };
    const P = this.px(e.gid) * 1.01, cost = n * P, free = e.cash - (e.isH ? 0 : this.coReserve(e)); if (cost > free) return { ok: false, msg: 'Servono ' + eur(cost) + ' liberi: ne hai ' + eur(Math.max(0, free)) };
    e.cash -= cost; e.sharesTot -= n; this.refreshCompany(e); this.say(e.name + ': riacquistate e annullate ' + M.f.n0(n) + ' azioni a ' + M.f.px(P), 'up'); this.dirty = true; return { ok: true };
  };

  /* ---------- 7. nomi e nazionalità degli AD; AD autonomi più attivi; mosse degli AD delle quotate ---------- */
  const NP = (fl, m, f, l) => ({ fl, m: m.split(' '), f: f.split(' '), l: l.split(' ') });
  M.NAT = {
    'Italia': NP('🇮🇹', 'Alessandro Matteo Lorenzo Riccardo Tommaso Giacomo Federico Edoardo Nicola Stefano Enrico Vittorio Davide Filippo', 'Giulia Francesca Chiara Beatrice Elisa Martina Alice Camilla Ginevra Silvia Giorgia Valentina Ilaria Cristina', 'Ferri Moretti Serra Bassi Leone Greco Rinaldi Vallauri Conti Barbieri Caruso Marchetti Pellegrini Fontana Sartori Benedetti Galli Costa'),
    'Germania': NP('🇩🇪', 'Lukas Felix Jonas Maximilian Tobias Stefan Matthias Jürgen Klaus Florian Hendrik Dieter', 'Anna Katharina Sabine Julia Lena Monika Greta Ingrid Franziska Claudia Birgit Heike', 'Müller Schneider Fischer Weber Becker Hoffmann Schäfer Koch Richter Wolf Neumann Braun Zimmermann Krüger Hartmann Lehmann'),
    'Francia': NP('🇫🇷', 'Louis Hugo Antoine Julien Mathieu Étienne Baptiste Olivier Thierry Laurent Gaspard Armand', 'Camille Élodie Margaux Hélène Sophie Aurélie Mathilde Inès Claire Juliette Brigitte Nathalie', 'Martin Bernard Dubois Moreau Laurent Lefebvre Girard Fontaine Rousseau Mercier Lambert Roux Morel Faure Perrin Colin'),
    'Spagna': NP('🇪🇸', 'Javier Carlos Alejandro Diego Sergio Álvaro Pablo Rafael Ignacio Joaquín Enrique Andrés', 'Lucía Carmen Marta Elena Paula Irene Pilar Beatriz Rocío Teresa Cristina Inmaculada', 'García Fernández Rodríguez López Martínez Sánchez Pérez Gómez Ruiz Díaz Navarro Torres Domínguez Vega Castillo Ortega Molina'),
    'Portogallo': NP('🇵🇹', 'João Tiago Rui Duarte Nuno Miguel Gonçalo Henrique Rodrigo Paulo', 'Inês Beatriz Mariana Catarina Teresa Sofia Marta Leonor Filipa', 'Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Sousa Carvalho Almeida Ribeiro Teixeira'),
    'Brasile': NP('🇧🇷', 'Rafael Thiago Gustavo Felipe Bruno Caio Leandro Vinícius Renato', 'Fernanda Juliana Camila Larissa Patrícia Gabriela Aline Beatriz Renata', 'Souza Lima Gomes Barbosa Araújo Cardoso Moura Nascimento Fernandes Campos Rocha Machado'),
    'Paesi Bassi': NP('🇳🇱', 'Daan Sem Bram Joost Thijs Ruben Wouter Pieter Maarten Gerrit', 'Sanne Fleur Lotte Eva Marloes Anouk Femke Iris Judith', 'de Vries van Dijk Bakker Visser Smit Meijer de Boer Mulder Bos Vos Peters Kuiper Dekker Hendriks'),
    'Regno Unito': NP('🇬🇧', 'Oliver Harry Jack George Charlie Edward Thomas William Henry Alistair Rupert Duncan', 'Charlotte Amelia Emily Eleanor Harriet Imogen Victoria Fiona Rosalind Philippa', 'Smith Taylor Brown Wilson Hughes Edwards Walker Wright Thompson Clarke Hall Ashworth Pemberton Whitaker Fletcher Hartley'),
    'Stati Uniti': NP('🇺🇸', 'Michael James Ryan Brandon Tyler Kevin Jason Andrew Nathan Gregory Dennis Walter', 'Jennifer Ashley Megan Rachel Lauren Stephanie Kimberly Danielle Courtney Heather', 'Johnson Miller Davis Anderson Thomas Jackson Harris Martin Lewis Robinson Hayes Sullivan Brooks Bennett Coleman Reed'),
    'Svezia': NP('🇸🇪', 'Erik Oskar Anders Johan Magnus Henrik Lars Mattias Gustav Fredrik', 'Ingrid Astrid Linnea Elsa Maja Karin Sofia Emma Helena', 'Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Lindberg Holm Berg Lund Sjöberg'),
    'Norvegia': NP('🇳🇴', 'Henrik Magnus Sander Ola Kristian Tormod Espen Jørgen', 'Ingrid Silje Marte Thea Kari Solveig Nora', 'Hansen Johansen Olsen Larsen Andersen Pedersen Nilsen Kristiansen Jensen Haugen Moe Dahl'),
    'Grecia': NP('🇬🇷', 'Nikos Giorgos Dimitris Kostas Andreas Panagiotis Christos Stavros Yannis Manolis', 'Eleni Maria Katerina Sofia Anna Despina Ioanna Vasiliki', 'Papadopoulos Georgiou Nikolaidis Karagiannis Vlachos Antoniou Ioannou Kyriakou Pappas Mavridis Stavrou Makris'),
    'Polonia': NP('🇵🇱', 'Piotr Krzysztof Tomasz Marcin Paweł Jakub Michał Andrzej Wojciech', 'Agnieszka Katarzyna Małgorzata Joanna Ewa Magdalena Dorota Monika', 'Kowalski Nowak Wiśniewski Wójcik Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski'),
    'Turchia': NP('🇹🇷', 'Mehmet Mustafa Ahmet Emre Burak Hakan Murat Selim Cem Kerem', 'Ayşe Fatma Elif Zeynep Selin Deniz Merve Esra Büşra', 'Yılmaz Kaya Demir Şahin Çelik Yıldız Aydın Özdemir Arslan Doğan Koç Aksoy'),
    'Giappone': NP('🇯🇵', 'Hiroshi Takeshi Kenji Daisuke Satoshi Yuki Masato Haruto Ryota Shinji', 'Yui Sakura Aiko Haruka Emi Naoko Misaki Kaori Mei', 'Tanaka Suzuki Takahashi Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Matsumoto Inoue Kimura Hayashi'),
    'Cina': NP('🇨🇳', 'Wei Jun Hao Ming Lei Tao Jian Chen Bo Yong', 'Li Mei Xiu Ying Fang Jing Hui Lan Yan', 'Wang Zhang Liu Chen Yang Huang Zhao Wu Zhou Xu Sun Ma Zhu Hu Guo Lin'),
    'Corea del Sud': NP('🇰🇷', 'Min-jun Ji-hoon Seung-woo Dong-hyun Joon-ho Sung-min Tae-yang Hyun-woo', 'Seo-yeon Ji-woo Min-seo Ha-eun Soo-jin Yuna Eun-ji', 'Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Shin'),
    'India': NP('🇮🇳', 'Arjun Rohan Vikram Aditya Rahul Sanjay Amit Karan Rajesh Anil', 'Priya Ananya Kavita Neha Sunita Meera Divya Pooja Radhika', 'Sharma Patel Singh Kumar Gupta Mehta Reddy Iyer Nair Chopra Malhotra Desai Bose Kapoor'),
    'Arabia Saudita': NP('🇸🇦', 'Abdullah Faisal Khalid Omar Saud Turki Nasser Majid', 'Noura Layla Hessa Reem Amal Sara Maha', 'Al-Saud Al-Harbi Al-Ghamdi Al-Otaibi Al-Qahtani Al-Zahrani Al-Dosari Bin Laden Al-Rashid')
  };
  M.NAT_HOME = { 'Italia': 'Italia', 'Germania': 'Germania', 'Austria': 'Germania', 'Svizzera': 'Germania', 'Francia': 'Francia', 'Belgio': 'Francia', 'Spagna': 'Spagna', 'Messico': 'Spagna', 'Portogallo': 'Portogallo', 'Brasile': 'Brasile', 'Paesi Bassi': 'Paesi Bassi', 'Regno Unito': 'Regno Unito', 'Australia': 'Regno Unito', 'Sudafrica': 'Regno Unito', 'Stati Uniti': 'Stati Uniti', 'Canada': 'Stati Uniti', 'Svezia': 'Svezia', 'Danimarca': 'Svezia', 'Finlandia': 'Svezia', 'Norvegia': 'Norvegia', 'Grecia': 'Grecia', 'Polonia': 'Polonia', 'Turchia': 'Turchia', 'Giappone': 'Giappone', 'Cina': 'Cina', 'Hong Kong': 'Cina', 'Taiwan': 'Cina', 'Singapore': 'Cina', 'Corea del Sud': 'Corea del Sud', 'India': 'India', 'Arabia Saudita': 'Arabia Saudita' };
  /* nome e nazionalità: di norma quella del paese del gruppo, ma una parte dei manager viene da fuori */
  GP.natName = function (sd, i, home, abroad) {
    const keys = Object.keys(M.NAT), h = k => hu(sd, i, 6300 + k); let ct = M.NAT_HOME[home] || null;
    if (!ct || h(1) < (abroad === undefined ? .3 : abroad)) ct = keys[Math.floor(h(2) * keys.length)];
    const P = M.NAT[ct], fem = h(3) < .42, F = fem ? P.f : P.m;
    return { n: F[Math.floor(h(4) * F.length)] + ' ' + P.l[Math.floor(h(5) * P.l.length)], ct, fl: P.fl, fem };
  };
  GP.ceoName = function (sd, per, i) { return this.natName(sd, per * 9 + i, null).n; };
  const hcE0 = GP.hireCeo;
  GP.hireCeo = function (c, tier, pp, aut) { const r = hcE0.call(this, c, tier, pp, aut); if (r.ok && c.ceo) { const nm = this.natName(((this.st.seed * 31 + c.id * 7 + this.w.day) | 0), c.id, 'Italia', .45); c.ceo.n = nm.n; c.ceo.ct = nm.ct; c.ceo.fl = nm.fl; } return r; };
  const mc0 = GP.mnaCeo;
  GP.mnaCeo = function (g) {
    const r = mc0.call(this, g), ex = M.exOf ? M.exOf(g) : null, nm = this.natName(((this.st.seed * 131 + g * 17) | 0), r.gen * 3 + 1, ex && ex.ct, .28);
    r.n = nm.n; r.ct = nm.ct; r.fl = nm.fl; return r;
  };
  /* mosse degli AD delle quotate: l'indole e l'abilità muovono davvero il titolo */
  const MV = { agg: [['lancia un piano di espansione aggressivo', .006, .04], ['avvia un grande investimento industriale', .0, .045]], opp: [['avvia un riacquisto di azioni proprie', .012, .016], ['cede un ramo d\'azienda al momento giusto', .01, .018]], pru: [['taglia i costi e rafforza i conti', .008, .012], ['alza il dividendo', .01, .01]], cre: [['annuncia una nuova linea di business', .006, .03], ['apre un nuovo mercato', .008, .026]] };
  GP.mnaCeoMove = function (g) {
    const c = this.mnaCeo(g), d = this.w.day, seed = this.st.seed, pe = { agg: .5, opp: .4, pru: .25, cre: .35 }[c.pers]; if (hu(seed, d, g + 5200) > pe) return;
    const E = MV[c.pers][hu(seed, d, g + 5201) < .5 ? 0 : 1], j = clp(E[1] + (c.sk - .5) * .03 + E[2] * (hu(seed, d, g + 5202) - .5) * 2, -.06, .06);
    this.queueMod(g, j); if (this.groupQ(g) > 0 || this.p.ctl[g]) this.say(this.nameOf(g) + ': ' + c.n + ' ' + E[0] + ' (' + (j >= 0 ? '+' : '') + M.f.pct(j, 1) + ')', j >= 0 ? 'up' : 'dn');
  };
  const nd0 = GP.mnaDay; GP.mnaDay = function () { nd0.call(this); const d = this.w.day, pool = this._mnaPool; if (pool) for (const g of pool) if ((g + d + 31) % 63 === 0) this.mnaCeoMove(g); };
  /* AD autonomo: più decisioni (marketing, espansione, acquisizioni) oltre a prezzo, personale e investimenti */
  const cr0 = GP.ceoRun;
  GP.ceoRun = function (c) {
    cr0.call(this, c); const ce = c.ceo; if (!ce || !ce.aut || !this.p.companies.includes(c)) return;
    const P = M.CEOP[ce.p || 0], T = M.CTYPES[c.type], r = this.rng, s = ce.q / 100, res = this.coReserve(c), acts = []; let m = this.companyMetrics(c);
    const fl = Math.round(.02 * T.mkt * T.refP * this.w.cpi / 100) * 100;
    if (m.util < .75 && c.cash > res * 1.2 && m.rev > 0) { const nm = Math.min(Math.round(c.mkt * 1.2 / 100) * 100, Math.round(.08 * m.rev / 100) * 100); if (nm > c.mkt) { acts.push('marketing da ' + M.f.eur(c.mkt) + ' a ' + M.f.eur(nm) + ' al mese per sostenere la domanda'); c.mkt = nm; } }
    else if (m.util > .98 && c.mkt > fl * 1.5) { const nm = Math.max(fl, Math.round(c.mkt * .85 / 100) * 100); acts.push('taglia il marketing a ' + M.f.eur(nm) + ': la capacità è già piena'); c.mkt = nm; }
    m = this.companyMetrics(c); const cost = this.siteCost(c);
    if (m.util > .95 && c.sites < ce.maxS && c.cash > cost * 1.5 + res && r.u() < P.g * .5 * (.4 + s) && this.siteOk(c)) { const o = this.capex(c, 'site'); if (o.ok) acts.push('apre una nuova sede (' + c.sites + ') con la cassa disponibile'); }
    if (false && P.g >= .5 && !c.listed && r.u() < P.g * .12 && this.p.offers && this.p.offers.length) {
      let bi = -1, bs = -1; this.p.offers.forEach((o, i) => { const fit = (o.c.type === c.type ? 1.3 : 1) * o.ebA / Math.max(1, o.ask); if (o.ask <= (c.cash - res) * .85 && fit > bs) { bs = fit; bi = i; } });
      if (bi >= 0) { const nm = this.p.offers[bi].c.name, ask = this.p.offers[bi].ask, rr = this.buyOfferInto(bi, c.id, false); if (rr.ok) acts.push('rileva ' + nm + ' per ' + M.f.eur(ask)); }
    }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };

  /* ---------- 8. poteri dell'AD autonomo: azioni, quotazione, fusioni, holding, acquisizioni e offerte ---------- */
  M.CEO_PW = [['az', 'Azioni (frazionamenti, riacquisti, emissioni)', 1], ['ac', 'Acquisizioni (con trattativa sul prezzo)', 1], ['tr', 'Accettare offerte eccezionali per la società (≥135% del valore)', 0], ['fu', 'Fondere altre tue società dello stesso settore', 1], ['ho', 'Portare la società nella tua holding', 0], ['qu', 'Quotare la società in Borsa', 0]];
  GP.ceoPw = function (ce) { if (!ce.pw) { ce.pw = {}; for (const x of M.CEO_PW) ce.pw[x[0]] = x[2]; } return ce.pw; };
  const cr1 = GP.ceoRun;
  GP.ceoRun = function (c) {
    cr1.call(this, c); const ce = c.ceo; if (!ce || !ce.aut || !this.p.companies.includes(c)) return;
    const PW = this.ceoPw(ce), P = M.CEOP[ce.p || 0], r = this.rng, s = ce.q / 100, res = this.coReserve(c), acts = [], p = this.p, key = 'c' + c.id; let m = c.m || this.companyMetrics(c);
    if (PW.az && c.listed) {
      const px = this.px(c.gid), S = c.sharesTot;
      if (px > 150) { const rt = px > 400 ? 10 : 5; if (this.shSplit(key, rt).ok) acts.push('frazionamento ' + rt + ' per 1 (il prezzo era ' + M.f.px(px) + ')'); }
      else if (px < .8) { if (this.shSplit(key, .1).ok) acts.push('raggruppamento delle azioni 1 per 10'); }
      else if (c.cash > res * P.cashK * 2 && r.u() < (P.dv > .4 ? .3 : .12)) { const n = Math.floor(Math.min(S * .03, (c.cash - res * P.cashK * 1.5) / (px * 1.01) * .9)); if (n >= S * .005 && this.shBuyN(key, n).ok) acts.push('riacquisto e annullamento di ' + M.f.n0(n) + ' azioni'); }
      else if (P.g >= .55 && c.cash < res * 1.2 && m.util > .95 && r.u() < .15) { const n = Math.floor(S * .08); if (this.shIssue(key, n, 'diritto').ok) acts.push('emissione di ' + M.f.n0(n) + ' nuove azioni per finanziare la crescita'); }
    }
    if (PW.qu && !c.listed && ['esp', 'vis', 'mkt', 'inn'].includes(P.k) && r.u() < .06 && this.ipoInfo(c).ok) { const rr = this.ipo(c, .25, M.exBest(this.ipoInfo(c).ev, this.rng.u())); if (rr.ok) acts.push('quotazione in Borsa: collocato il 25% a ' + M.f.px(rr.P0)); }
    if (PW.fu && !c.listed && P.g >= .3 && r.u() < .04 * (.5 + P.g)) {
      const o = p.companies.filter(z => z.id !== c.id && z.type === c.type && !z.listed && !z.hired && !z.of && (z.hd || 0) === (c.hd || 0)).sort((a, b) => this.companyEquity(a) - this.companyEquity(b))[0];
      if (o && !this.mnaMergeBusy) { const nm = o.name, rr = this.merge(c.id, o.id); if (rr.ok) acts.push('incorpora ' + nm + ': fusione e sinergie'); }
    }
    if (PW.ho && !c.hd && p.hold && p.hold.length && !c.listed && r.u() < .25) { if (this.holdAdd(p.hold[0].id, c.id).ok) acts.push('entra nella holding ' + p.hold[0].name); }
    if (PW.tr) for (let i = 0; i < p.bids.length; i++) { const b = p.bids[i]; if (b.cid === c.id && b.price >= 1.35 * this.companyEquity(c)) { const nm = b.by, pr = b.price, rr = this.acceptBid(i); if (rr.ok) { acts.push('accetta l\'offerta eccezionale di ' + nm + ': ' + M.f.eur(pr)); this.ceoLog(c, acts.join(', ')); return; } } }
    if (PW.ac && P.g >= .5 && !c.listed && p.offers.length && r.u() < P.g * .1) {
      let bi = -1, bs = -1; p.offers.forEach((o, i) => { const fit = (o.c.type === c.type ? 1.3 : 1) * o.ebA / Math.max(1, o.ask); if (o.ask <= (c.cash - res) * .95 && fit > bs) { bs = fit; bi = i; } });
      if (bi >= 0) { const o = p.offers[bi]; const nr = this.offerBid(bi, o.ask * (.85 + .1 * s)); const o2 = p.offers[bi]; if (nr.ok && nr.res !== 'walk' && o2 && o2.ok && o2.ask <= (c.cash - res)) { const nm = o2.c.name, ask = o2.ask, rr = this.buyOfferInto(bi, c.id, false); if (rr.ok) acts.push('tratta e rileva ' + nm + ' per ' + M.f.eur(ask)); } }
    }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };

  /* ---------- 9. scelta della Borsa di quotazione ---------- */
  M.exQ = function (i) { const e = M.EXCH[i]; return { i, n: e.n, city: e.city, ct: e.ct, cur: e.cur, req: e.cnt >= 700 ? 50e6 : e.cnt >= 400 ? 20e6 : e.cnt >= 150 ? 8e6 : 3e6, fee: clp(.025 + .02 * e.cnt / 850, .025, .045), v: clp(.88 + .3 * (e.pem - .4) / .86, .88, 1.16) }; };
  M.exBest = function (ev, r) { let b = [], best = -1, bs = -9; M.EXCH.forEach((e, i) => { const q = M.exQ(i); if (ev < q.req) return; const sc = q.v * (1 - q.fee) + .03 * (r === undefined ? 0 : M.hu(i, 77, Math.floor(r * 1e4))); b.push(i); if (sc > bs) { bs = sc; best = i; } }); return best < 0 ? undefined : best; };
  const ipoX = GP.ipo;
  GP.ipo = function (c, f, ex) {
    if (ex === undefined || ex === null || ex === '') return ipoX.call(this, c, f); const q = M.exQ(+ex), info = this.ipoInfo(c); if (!info.ok) return { ok: false, msg: info.why };
    if (info.ev < q.req) return { ok: false, msg: q.n + ': valore minimo ' + eur(q.req) + ' (il tuo ' + eur(info.ev) + ')' };
    c.ex = +ex; c.exv = q.v; const r = ipoX.call(this, c, f); if (!r.ok) { delete c.ex; delete c.exv; return r; }
    c.cash += r.proceeds * (.04 - q.fee); this.refreshCompany(c); this.say(c.name + ' quotata a ' + q.city + ' (' + q.n + ')', 'up'); return r;
  };
  const rl1 = GP.regListed; GP.regListed = function (c, tk, P0) { rl1.call(this, c, tk, P0); if (c.ex !== undefined && M.EXCH[c.ex]) { (this.w.exP = this.w.exP || {})[c.gid] = c.ex; this.w.A[c.gid].ex = c.ex; } };

  /* ---------- 10. delisting volontario + gestione IA dopo l'acquisizione ---------- */
  GP.delistInfo = function (e) {
    const q = (this.p.pos[e.gid] || { q: 0 }).q, pub = Math.max(0, e.sharesTot - q), P = this.px(e.gid) * 1.15, cost = pub * P, fee = cost * .01;
    return { pub, P, cost, fee, tot: cost + fee, mine: q / e.sharesTot };
  };
  GP.delistOwn = function (key) {
    const e = this.shEnt(key), p = this.p; if (!e || !e.listed) return { ok: false, msg: 'Non è quotata' };
    if (p.hb && p.hb.some(z => z.cid === e.id && z.st === 'run')) return { ok: false, msg: 'C\'è un riacquisto in corso: attendi' };
    const i = this.delistInfo(e), gid = e.gid; if (p.cash + e.cash * .8 < i.tot) return { ok: false, msg: 'Servono ' + eur(i.tot) + ' tra cassa personale e della società' };
    let need = i.tot; const fromE = Math.min(need, Math.max(0, e.cash * .8)); e.cash -= fromE; need -= fromE; p.cash -= need;
    for (const o of this.pfOwners()) { const y = o.pf && o.pf[gid]; if (y) { o.cash += y.q * i.P; delete o.pf[gid]; } }
    this.advCashOut(gid, i.P); e.listed = false; e.sharesTot = Math.max(1, Math.round((p.pos[gid] || { q: e.sharesTot }).q)); delete p.pos[gid]; delete p.ctl[gid]; delete e.exv; delete e.ex;
    p.delist = p.delist || {}; p.delist[gid] = 1; p.orders = p.orders.filter(o => o.g !== gid); if (this.w.A[gid]) this.w.A[gid].closed = true;
    this.say(e.name + ' ritirata dalla Borsa (delisting): acquistato il flottante per ' + eur(i.cost), 'up'); this.refreshCompany(e); this.dirty = true; return { ok: true, cost: i.cost };
  };
  GP.advCashOut = function (T, P) { const A = this.p.adv; if (!A || !A.clients) return; let n = 0, tot = 0; for (const c of A.clients) { const q = c.pos && c.pos[T]; if (q > 0) { c.cash = (c.cash || 0) + q * P; tot += q * P; n++; } if (c.pos) delete c.pos[T]; } if (n) this.say('Titolo ' + this.nameOf(T) + ' liquidato nei portafogli di ' + n + ' clienti: ' + eur(tot) + ' in contanti', 'mid'); };
  const ms0 = GP.mnaSettle;
  GP.mnaSettle = function (x) {
    const S = this.p.mna, r = hu(this.st.seed, x.id, 8801), pe = x.pe || 'opp', th = { agg: [.5, .8], opp: [.4, .65], pru: [.25, .45], cre: [.15, .35] }[pe] || [.4, .65];
    const out = r < th[0] ? 'inc' : r < th[1] ? 'priv' : 'sub'; S.sub = S.sub || {};
    if (out === 'sub') { S.sub[x.tgt] = { acq: x.acq, d: this.w.day }; S.gone = S.gone || {}; this.say(this.nameOf(x.tgt) + ' resta quotata come controllata di ' + this.nameOf(x.acq) + ' (marchio e titolo mantenuti)', 'mid'); return; }
    ms0.call(this, x); this.advCashOut(x.tgt, x.p0 * (1 + (x.prem || 0)));
    if (out === 'priv') { this.p.abs[x.tgt] = -2; this.say(this.nameOf(x.tgt) + ' ritirata dalla Borsa da ' + this.nameOf(x.acq) + ': marchio mantenuto, titolo non più negoziabile', 'mid'); }
  };
  const md1 = GP.mnaDay; GP.mnaDay = function () {
    md1.call(this); const S = this.p.mna; if (!S || !S.sub) return; const d = this.w.day;
    for (const t in S.sub) { const z = S.sub[t]; if (d - z.d > 252 && hu(this.st.seed, d, +t + 8802) < .004) { delete S.sub[t]; ms0.call(this, { id: 'x' + t, tgt: +t, acq: z.acq, p0: this.px(+t), prem: .08, kind: 'acq' }); this.advCashOut(+t, this.px(+t) * 1.08); this.p.abs[+t] = -2; this.say(this.nameOf(+t) + ' ritirata dalla Borsa dopo un anno da controllata: ora è un marchio interno', 'mid'); } }
  };

  /* ---------- 11. fondo investimenti: i soldi girati dalla holding vanno investiti ---------- */
  const cx0 = GP.capex;
  GP.capex = function (c, k) { const b = c.cash, r = cx0.apply(this, arguments); if (r && r.ok && c.inv > 0) c.inv = Math.max(0, c.inv - Math.max(0, b - c.cash)); return r; };
  const cr2 = GP.ceoRun;
  GP.ceoRun = function (c) {
    cr2.call(this, c); const ce = c.ceo; if (!ce || !ce.aut || !(c.inv > 1000) || !this.p.companies.includes(c)) return;
    c.inv = Math.min(c.inv, Math.max(0, c.cash)); const T = M.CTYPES[c.type], acts = []; let m = this.companyMetrics(c); const P = M.CEOP[ce.p || 0];
    const cost = this.siteCost(c);
    const age = this.w.day - ((c.invD || 0) - 252), uT = age > 63 ? .55 : .8;
    if (c.sites < ce.maxS && m.util > uT && c.inv >= cost * .9 && c.cash >= cost && this.siteOk(c)) { const o = this.capex(c, 'site'); if (o.ok) acts.push('investe il fondo della holding in una nuova sede (' + c.sites + ')'); }
    else if (c.auto < 5 && m.util > (age > 63 ? .4 : .7)) { const o = this.capex(c, 'auto'); if (o.ok) acts.push('investe il fondo della holding in automazione (' + c.auto + '/5)'); }
    else if (c.debt > 0) { const x = Math.min(c.debt, c.inv); if (x > 0 && this.repay(c, x).ok) { c.inv -= x; acts.push('usa il fondo della holding per rimborsare ' + M.f.eur(x) + ' di debito'); } }
    else if (m.util < .9 && m.rev > 0) { const nm = Math.min(Math.round(c.mkt * 1.25 / 100) * 100, Math.round(.1 * m.rev / 100) * 100); if (nm > c.mkt) { c.inv = Math.max(0, c.inv - (nm - c.mkt) * 6); acts.push('porta il marketing a ' + M.f.eur(nm) + ' al mese con il fondo della holding'); c.mkt = nm; } }
    else if (c.rnd > 0 && m.rev > 0) { const nr = Math.min(Math.round(c.rnd * 1.3 / 100) * 100, Math.round(.1 * m.rev / 100) * 100); if (nr > c.rnd) { c.inv = Math.max(0, c.inv - (nr - c.rnd) * 6); acts.push('porta la ricerca e sviluppo a ' + M.f.eur(nr) + ' al mese con il fondo della holding'); c.rnd = nr; } }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };
})();

