/* ============ Mercato Vivo — AD: leve operative, dirigenti nominati, bilancio, CdA e soci ============ */
(function () {
  const GP = M.Game.prototype, clp = (v, a, b) => Math.max(a, Math.min(b, v)), hu = M.hu;
  const ROLEFX = { cfo: 'Interessi sul debito', coo: 'Costi variabili', cmo: 'Domanda' };
  const base = c => { const m = c.m || null; return m ? m.rev : 0; };
  /* migrazione: i vecchi salvataggi hanno team[k] = 1 senza persona */
  GP.ceoTm = function (c) {
    c.tm = c.tm || {}; c.team = c.team || { cfo: 0, coo: 0, cmo: 0 };
    for (const k in M.CEOTEAM) if (c.team[k] && !c.tm[k]) { const n = this.ceoName(c.id + k.length * 7, 0, 3); c.tm[k] = { n, sk: 3, sal: this.ceoMkSal(c, 3), age: 45, d: this.w.day }; }
    return c.tm;
  };
  GP.ceoName = function (sd, per, i) {
    const FM = M.A_FM, MM = M.A_MM, LN = M.A_LN, fem = hu(sd, per * 9 + i, 11) < .5, A = fem ? FM : MM;
    return A[Math.floor(hu(sd, per * 9 + i, 21) * A.length)] + ' ' + LN[Math.floor(hu(sd, per * 9 + i, 31) * LN.length)];
  };
  GP.ceoMkSal = function (c, sk) { const m = c.m || this.companyMetrics(c); return Math.round(Math.max(1500 * this.w.cpi, .004 * m.rev) * 12 * (.55 + .15 * sk) / 1000) * 1000; };
  GP.ceoCands = function (k) {
    const c = this.ceoCo(); if (!c) return []; const per = Math.floor(this.w.day / 63), sd = ((this.st.seed || 7) * 131 + c.id * 17 + [...k].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 5)) | 0, used = {}, L = [];
    this.ceoTm(c); for (const q in c.tm) used[c.tm[q].n] = 1;
    for (let i = 0; i < 3; i++) { let n = '', j = 0; do { n = this.ceoName(sd + j * 101, per, i); j++; } while ((used[n] || L.some(x => x.n === n)) && j < 12); const u = hu(sd, per * 9 + i, 5), sk = u < .08 ? 5 : u < .3 ? 4 : u < .7 ? 3 : u < .92 ? 2 : 1; L.push({ n, sk, sal: Math.round(this.ceoMkSal(c, sk) * (.93 + .14 * hu(sd, per * 9 + i, 6)) / 1000) * 1000, age: 34 + Math.floor(hu(sd, per * 9 + i, 7) * 26) }); }
    return L;
  };
  const pay = G => function (c) { G.ceoTm(c); let s = 0; for (const k in c.tm) if (c.team[k]) s += c.tm[k].sal / 12; return s; };
  GP.ceoTeamPay = function (c) { return pay(this)(c); };
  GP.ceoHire = function (k, i) {
    const c = this.ceoCo(); if (!c || !M.CEOTEAM[k]) return { ok: false, msg: 'Non disponibile' }; const t = this.ceoCands(k)[i]; if (!t) return { ok: false, msg: 'Candidato non valido' }; this.ceoTm(c);
    const old = c.tm[k]; if (old && c.team[k]) { const sev = old.sal * .5; if (c.cash < sev) return { ok: false, msg: 'Cassa insufficiente per la buonuscita' }; c.cash -= sev; }
    c.tm[k] = { n: t.n, sk: t.sk, sal: t.sal, age: t.age, d: this.w.day }; c.team[k] = t.sk / 3; c.tp = this.ceoTeamPay(c); this.refreshCompany(c); this.dirty = true; this.ceoCLog(t.n + ' è il nuovo ' + M.CEOTEAM[k].toLowerCase(), 'up'); return { ok: true };
  };
  GP.ceoFire = function (k) {
    const c = this.ceoCo(); if (!c || !c.team || !c.team[k]) return { ok: false, msg: 'Ruolo vuoto' }; this.ceoTm(c); const t = c.tm[k], sev = t.sal * .5; if (c.cash < sev) return { ok: false, msg: 'Cassa insufficiente per la buonuscita' };
    c.cash -= sev; c.team[k] = 0; delete c.tm[k]; c.tp = this.ceoTeamPay(c); this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  GP.ceoTSal = function (k, pct) {
    const c = this.ceoCo(); if (!c || !c.team || !c.team[k]) return { ok: false, msg: 'Ruolo vuoto' }; this.ceoTm(c); const t = c.tm[k], mk = this.ceoMkSal(c, t.sk), ns = Math.round(t.sal * (1 + pct) / 1000) * 1000;
    if (ns < mk * .7 || ns > mk * 2) return { ok: false, msg: 'Stipendio fuori dai limiti di mercato' }; t.sal = ns; c.tp = this.ceoTeamPay(c); this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  GP.ceoTeam = function () { return { ok: false, msg: 'Scegli un candidato' }; };
  /* ---- leve operative ---- */
  const LEV = { price: ['Prezzi', .03, .85, 1.15], mkt: ['Marketing', .1, .5, 2], rnd: ['Ricerca e sviluppo', .1, .5, 2], emp: ['Organico', .05, .8, 1.4] };
  M.CEOLEV = LEV;
  GP.ceoLev = function (k, dir) {
    const c = this.ceoCo(), e = this.p.ceo, L = LEV[k]; if (!c || !L || e.status !== 'ok') return { ok: false, msg: 'Non disponibile' };
    c.l0 = c.l0 || { price: c.price, mkt: c.mkt, rnd: c.rnd, emp: c.emp }; const B = c.l0[k], cur = c[k], nv = k === 'emp' ? Math.max(1, Math.round(cur * (1 + dir * L[1]))) : k === 'price' ? cur * (1 + dir * L[1]) : Math.round(cur * (1 + dir * L[1]) / 100) * 100;
    if (nv < B * L[2] || nv > B * L[3]) return { ok: false, msg: 'Limite del mandato raggiunto (' + Math.round(L[2] * 100) + '–' + Math.round(L[3] * 100) + '% del livello iniziale)' };
    if (nv === cur) return { ok: false, msg: 'Nessun cambiamento' };
    if (k === 'emp' && dir < 0) { const n = cur - nv; if (c.cash < n * 6000) return { ok: false, msg: 'Cassa insufficiente per le buonuscite' }; c.cash -= n * 6000; c.quality = Math.max(5, c.quality - .4 * n / Math.max(1, cur) * 20); e.trust = clp(e.trust - .6, 0, 100); }
    if (k === 'emp' && dir > 0) { const n = nv - cur; if (c.cash < n * 3000) return { ok: false, msg: 'Cassa insufficiente' }; c.cash -= n * 3000; }
    if (k === 'price' && dir > 0) c.brand = Math.max(0, c.brand - .8); c[k] = nv; this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  GP.ceoQual = function () {
    const c = this.ceoCo(), e = this.p.ceo; if (!c || e.status !== 'ok') return { ok: false, msg: 'Non disponibile' }; if (this.w.day < (c.qcd || 0)) return { ok: false, msg: 'Programma qualità già in corso: attendi circa un mese' };
    const cost = Math.round(c.rnd * 3 / 1000) * 1000; if (c.cash < cost + this.ceoRes(c)) return { ok: false, msg: 'Cassa insufficiente: servono ' + M.f.eur(cost) + ' oltre la riserva' };
    c.cash -= cost; c.quality = Math.min(98, c.quality + 1.2); c.qcd = this.w.day + 21; this.refreshCompany(c); this.dirty = true; return { ok: true, msg: 'Qualità +1,2 (costo ' + M.f.eur(cost) + ')' };
  };
  GP.ceoDebt = function (dir) {
    const c = this.ceoCo(), e = this.p.ceo; if (!c || e.status !== 'ok') return { ok: false, msg: 'Non disponibile' }; const x = Math.round(c.book * .1 / 1000) * 1000;
    if (dir > 0) { if (c.debt + x > c.book * .6) return { ok: false, msg: 'Il debito non può superare il 60% degli immobilizzi' }; c.debt += x; c.cash += x; e.trust = clp(e.trust - .4, 0, 100); }
    else { const r = Math.min(x, c.debt); if (r <= 0) return { ok: false, msg: 'Nessun debito da rimborsare' }; if (c.cash - r < this.ceoRes(c)) return { ok: false, msg: 'Cassa insufficiente: servirebbe sotto la riserva' }; c.debt -= r; c.cash -= r; }
    this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  /* ---- CdA e soci ---- */
  GP.ceoPo = function (p) { const e = this.p.ceo; if (!['pru', 'std', 'amb'].includes(p)) return { ok: false, msg: 'Non valido' }; e.nextPo = p === 'std' ? null : p; return { ok: true }; };
  GP.ceoDiv = function (pct) {
    const c = this.ceoCo(), e = this.p.ceo; if (!c || e.status !== 'ok') return { ok: false, msg: 'Non disponibile' }; if (this.w.day < (e.divCd || 0)) return { ok: false, msg: 'Hai già proposto un dividendo: puoi riproporlo tra ' + Math.ceil((e.divCd - this.w.day) / 21) + ' mesi' };
    const m = c.m || this.companyMetrics(c), d = Math.max(0, c.cash * pct); if (c.cash - d < this.ceoRes(c) * 1.2) return { ok: false, msg: 'Il CdA boccia la proposta: dopo il dividendo la cassa scenderebbe sotto la riserva' };
    c.cash -= d; e.divCd = this.w.day + 252; e.trust = clp(e.trust + (m.net > 0 ? 2 + pct * 12 : -1), 0, 100); e.divTot = (e.divTot || 0) + d; this.refreshCompany(c); this.dirty = true; this.ceoCLog('Dividendo ai soci: ' + M.f.eur(d), m.net > 0 ? 'up' : 'mid'); return { ok: true, msg: 'Distribuiti ' + M.f.eur(d) };
  };
  GP.ceoBudget = function () {
    const c = this.ceoCo(), e = this.p.ceo; if (!c || e.status !== 'ok') return { ok: false, msg: 'Non disponibile' }; if (this.w.day < (e.budCd || 0)) return { ok: false, msg: 'Hai già chiesto fondi di recente' };
    const x = Math.round(c.book * .12 / 1000) * 1000; e.budCd = this.w.day + 252;
    if (e.trust >= 55) { c.cash += x; e.trust = clp(e.trust - 2, 0, 100); this.refreshCompany(c); this.dirty = true; this.ceoCLog('I soci approvano un aumento di capitale di ' + M.f.eur(x), 'up'); return { ok: true, msg: 'Aumento di capitale approvato: ' + M.f.eur(x) }; }
    e.trust = clp(e.trust - 4, 0, 100); this.dirty = true; this.ceoCLog('I soci rifiutano l\'aumento di capitale: poca fiducia', 'dn'); return { ok: false, msg: 'I soci rifiutano: la fiducia è troppo bassa' };
  };
  const mand0 = GP.ceoMandate; GP.ceoMandate = function (c) {
    mand0.call(this, c); const e = this.p.ceo, o = e.obj, p = e.nextPo || 'std'; e.nextPo = null; o.po = p; if (p === 'amb') { o.rev = Math.round(o.rev * 1.08 / 1000) * 1000; o.mg = Math.round((o.mg + .012) * 1000) / 1000; } else if (p === 'pru') { o.rev = Math.round(o.rev * .95 / 1000) * 1000; o.mg = Math.round(Math.max(.05, o.mg - .008) * 1000) / 1000; }
  };
  /* ---- bilancio ---- */
  GP.ceoBil = function (c) {
    const m = c.m || this.companyMetrics(c), h = c.hist.slice(-12); let rev = 0, eb = 0, net = 0; for (const x of h) { rev += x.rev; eb += x.eb; net += x.net || 0; }
    return { m, rev12: rev, eb12: eb, net12: net, eq: c.cash + c.book - c.debt, h };
  };
})();

