/* ============ Mercato Vivo — strategia e prodotti delle società (v3.37, ext 49) ============
   Stato nella società (salvato con p): ln (linee di prodotto aggiuntive, 0-3), rnw (giorno dell'ultimo rinnovo di gamma; assente = fondazione).
   - Linee aggiuntive: allargano il mercato raggiungibile con rendimenti decrescenti, riducono la volatilità della domanda, ma costano
     (sviluppo capitalizzato + complessità ogni mese) e diluiscono un po' l'attrattività.
   - Ciclo di vita: dopo 2 anni senza rinnovare la gamma la domanda cala fino al −20%; rinnovarla costa, alza qualità e marca una tantum.
   Nessun RNG. Con ext < 49 non cambia niente. Nessuna linea e gamma fresca (o con meno di 2 anni) = conti identici a prima. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, MS = [0, .22, .38, .48], MAXL = 3, GRACE = 24;
  GP.strOn = function () { return this.st.ext >= 49; };
  GP.strAge = function (c) { return Math.max(0, (this.w.day - (c.rnw === undefined ? c.born : c.rnw)) / 21); };
  GP.strFx = function (c) {
    if (!this.strOn()) return null; const ln = clp(c.ln || 0, 0, MAXL), age = this.strAge(c);
    return { ln, age, ms: 1 + MS[ln], at: 1 - .015 * ln, lc: 1 - Math.min(.2, Math.max(0, age - GRACE) * .003), cx: .008 * ln, vol: 1 / Math.sqrt(1 + .5 * ln) };
  };
  const cm0 = GP.companyMonth;
  GP.companyMonth = function (c) {
    const s0 = c.shock; cm0.apply(this, arguments);
    if (!this.strOn() || !this.p.companies.includes(c)) return;
    if (c.ln > 0 && c.shock !== s0) c.shock = clp(1 + (c.shock - 1) * this.strFx(c).vol, .85, 1.15); /* la diversificazione smorza la variabilità della domanda (nessun nuovo numero casuale) */
  };
  GP.strLaunchCost = function (c) { const m = c.m || this.companyMetrics(c); return Math.round(Math.max(15000 * this.w.cpi, (this.st.ext >= 52 && !c.hired ? 1.7 : 0.9) * m.rev) / 1000) * 1000; };
  GP.strRenewCost = function (c) { const m = c.m || this.companyMetrics(c); return Math.round(Math.max(6000 * this.w.cpi, (this.st.ext >= 52 && !c.hired ? .8 : .5) * m.rev) / 1000) * 1000; };
  const spend = (g, c, cost) => { c.cash -= cost; c.book += cost; c.book0 += cost; g.refreshCompany(c); g.dirty = true; };
  GP.strLaunch = function (c) {
    if (!this.strOn()) return { ok: false, msg: 'Non disponibile in questa partita' }; if ((c.ln || 0) >= MAXL) return { ok: false, msg: 'Hai già il massimo di linee di prodotto' };
    const cost = this.strLaunchCost(c); if (c.cash < cost) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + M.f.eur(cost) };
    c.ln = (c.ln || 0) + 1; spend(this, c, cost); c.lastEv = 'Lanciata una nuova linea di prodotto (' + M.f.eur(cost) + ')'; return { ok: true, cost };
  };
  GP.strDrop = function (c) { if (!this.strOn() || !(c.ln > 0)) return { ok: false, msg: 'Nessuna linea aggiuntiva da chiudere' }; c.ln--; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
  GP.strRenew = function (c) {
    if (!this.strOn()) return { ok: false, msg: 'Non disponibile in questa partita' }; if (this.strAge(c) < 12) return { ok: false, msg: 'La gamma è stata rinnovata da poco: attendi almeno un anno' };
    const cost = this.strRenewCost(c); if (c.cash < cost) return { ok: false, msg: 'La società non ha cassa sufficiente: servono ' + M.f.eur(cost) };
    c.rnw = this.w.day; c.quality = Math.min(98, c.quality + 3); c.brand = Math.min(98, c.brand + 2); spend(this, c, cost); c.lastEv = 'Rinnovo di gamma completato (' + M.f.eur(cost) + ')'; return { ok: true, cost };
  };
  /* anteprima a regime (pura) */
  GP.strWhatIf = function (c, ch) {
    const m0 = this.companyMetrics(c), c2 = Object.assign({}, c, ch || {}); if (ch && ch.renew) { c2.rnw = this.w.day; c2.quality = Math.min(98, c.quality + 3); c2.brand = Math.min(98, c.brand + 2); }
    return { m0, m1: this.companyMetrics(c2), fx0: this.strFx(c), fx1: this.strFx(c2) };
  };
  /* personale che rende di più con l'offerta di oggi (pura): la capacità che pareggia la domanda, se conviene rispetto a quella attuale */
  GP.strBest = function (c) {
    const m = this.companyMetrics(c); let b = { emp: c.emp, m }; if (!(m.cap > 0)) return b; const z = Object.assign({}, c), e0 = c.emp * m.demand / m.cap;
    for (const k of [.96, 1, 1.04]) { const e = Math.max(1, Math.round(e0 * k)); if (e === c.emp) continue; z.emp = e; const x = this.companyMetrics(z); if (x.ebitda > b.m.ebitda) b = { emp: e, m: x }; }
    return b;
  };
  /* conviene lanciare una linea ('line') o rinnovare la gamma ('renew')? (pura) Confronta la società al suo meglio con e senza la scelta:
     una linea porta domanda, e la domanda vale solo se ci sono (o si assumono) le persone per servirla.
     v: 'ok' conviene · 'grow' prima assumi · 'no' non conviene · 'wait' gamma ancora fresca */
  GP.strPlan = function (c, kind) {
    if (!this.strOn()) return null; const T = M.CTYPES[c.type], day = this.w.day, line = kind === 'line', age = this.strAge(c), eb = (z, e) => this.companyMetrics(Object.assign({}, z, { emp: e })).ebitda;
    if (line && (c.ln || 0) >= MAXL) return null;
    /* rinnovo: si confronta tra due anni, con la gamma rinnovata oggi oppure lasciata invecchiare; ricerca e pubblicità decidono la qualità di lungo periodo, quindi i +3/+2 non contano */
    const z0 = line ? Object.assign({}, c) : Object.assign({}, c, { rnw: Math.round(day - (age + 24) * 21) }), z1 = line ? Object.assign({}, c, { ln: (c.ln || 0) + 1 }) : Object.assign({}, c, { rnw: Math.round(day - 24 * 21) });
    const cost = line ? this.strLaunchCost(c) : this.strRenewCost(c), A = this.strBest(z0), B = this.strBest(z1), base = Math.max(A.emp, c.emp), add = Math.max(0, B.emp - base), hire = T.sal * this.w.cpi;
    const now = eb(z1, c.emp) - eb(z0, c.emp), gain = B.m.ebitda - A.m.ebitda, tot = cost + add * hire, pb = gain > 0 ? tot / (gain * .76) : null, full = Math.max(0, A.emp - c.emp), cur = this.companyMetrics(c);
    let v = pb !== null && pb <= (line ? 60 : 42) ? (c.emp < .85 * A.emp ? 'grow' : 'ok') : 'no'; if (!line && age < GRACE - 3) v = 'wait';
    return { kind, v, cost, now, gain, add: Math.max(0, B.emp - c.emp), addLine: add, full, fullGain: A.m.ebitda - eb(z0, c.emp), pb, served: cur.demand > 0 ? Math.min(1, cur.cap / cur.demand) : 1, wait: Math.max(0, GRACE - age) };
  };
  /* lettura strategica: forze e debolezze derivate dai numeri */
  GP.strRead = function (c) {
    const m = c.m || this.companyMetrics(c), fx = this.strFx(c), st = [], wk = [], p = this.peerStats ? this.peerStats(M.CTYPES[c.type].sec, M.CTYPES[c.type].sub) : null;
    if (c.quality >= 65) st.push('qualità alta'); if (c.quality < 45) wk.push('qualità bassa'); if (c.brand >= 55) st.push('marchio forte'); if (c.brand < 20) wk.push('marchio poco noto');
    if (m.margin >= .2) st.push('margini elevati'); if (m.margin < .05) wk.push('margini sottili'); if (m.util > .97) wk.push('capacità al limite: la domanda in più va persa'); if (m.util < .6) wk.push('capacità sottoutilizzata');
    if (fx) { if (fx.age > GRACE) wk.push('gamma datata da ' + Math.round(fx.age / 12 * 10) / 10 + ' anni'); if (fx.ln >= 2) st.push('offerta diversificata'); if (fx.ln === 0 && c.sites <= 1) wk.push('un solo prodotto e una sola sede: alta dipendenza'); }
    return { st, wk };
  };
})();
