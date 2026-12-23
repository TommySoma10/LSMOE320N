/* ============ Mercato Vivo — computer più intelligente (v3.40) ============
   1. coTune / riskBest / coBest: funzioni pure che, con gli stessi conti che vede il giocatore, dicono quali leve rendono di più e quanto
      (prezzo, personale, stipendi e formazione, linee, rinnovo, turni, automazione, sedi, polizza, debito). Le usano sia «Cosa conviene fare» sia l'AD autonomo.
   2. AD autonomo (partite nuove, ext >= 51): oltre a prezzo, personale e sedi decide stipendi, formazione, linee di prodotto, rinnovo di gamma e polizza.
      Più è bravo, più spesso ci arriva; la personalità cambia cosa preferisce.
   3. Gestori concorrenti (ext >= 51): scelgono l'indice di riferimento guardando i propri rendimenti; i meno corretti ne prendono uno facile, ma i clienti
      danno meno peso a un indice poco coerente. Raccolgono anche le richieste dei risparmiatori a cui il giocatore non risponde. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu;
  const PAYS = [.94, .97, 1, 1.03, 1.06, 1.1, 1.15], TRBS = [0, 1, 2, 3, 4];
  /* ---- 1. valutazioni pure ---- */
  /* stipendi e formazione che rendono di più a regime, con il personale adeguato alla domanda */
  GP.coTune = function (c, o) {
    if (!this.pplOn()) return null; o = o || {}; const m0 = this.companyMetrics(c), ev = Object.assign({}, c.ev, { wage: 0, strike: 0, brk: 0 });
    const val = (pay, trb) => { const z = Object.assign({}, c, { pay, trb, ev }); z.mor = this.pplTarget(z, Object.assign({}, m0, { util: Math.min(m0.util, .94) })); z.trn = this.pplTrnG(z); const b = this.strBest ? this.strBest(z) : { emp: z.emp, m: this.companyMetrics(z) }; return { pay, trb, mor: z.mor, eb: b.m.ebitda, emp: b.emp }; };
    const cp = c.pay || 1, ct = c.trb || 0, cur = val(cp, ct); let best = cur;
    for (const p of PAYS) for (const t of TRBS) { if (p === cp && t === ct) continue; if (o.maxPay && p > o.maxPay || o.minPay && p < o.minPay) continue; const x = val(p, t); if (x.mor < 36) continue; /* sotto questo clima arrivano gli scioperi */ if (x.eb > best.eb + 1) best = x; }
    return { pay: best.pay, trb: best.trb, mor: best.mor, gain: best.eb - cur.eb, cur };
  };
  /* danni attesi al mese dagli eventi assicurabili (stesse probabilità del motore) e polizza che conviene */
  GP.riskExp = function (c, m) { m = m || c.m || this.companyMetrics(c); const mo = Math.max(5000, m.ebitda), p = this.st.ext >= 34 ? .085 / 11 : .06 / 5; return p * (mo * 1.1 + 8000 + (this.st.ext >= 34 ? Math.max(6000, .02 * m.rev) + Math.max(4000, .25 * m.ebitda) : 0)); };
  GP.riskBest = function (c, aver) { // aver > 1: chi teme le sorprese dà più peso al danno evitato
    if (!this.riskOn()) return null; const m = c.m || this.companyMetrics(c), X = this.riskExp(c, m), rv = m.rev - (m.roy || 0), L = M.RISK_INS.map((I, i) => ({ i, net: I.cov * X - I.p * rv, adj: I.cov * X * (aver || 1) - I.p * rv })); const b = L.reduce((a, x) => x.adj > a.adj + 1 ? x : a, L[0]);
    return { lv: b.i, gain: b.net - L[clp(c.ins || 0, 0, 2)].net, exp: X, L };
  };
  const E = x => M.f.eur(Math.round(x)), rnd2 = p => +p.toFixed(p < 10 ? 3 : 2);
  /* elenco ordinato delle mosse che migliorano i conti: { k, t (cosa), d (perché), gain (€/mese), cost, pb (mesi), v (valore da applicare) } — nessun effetto sullo stato */
  GP.coBest = function (c) {
    const T = M.CTYPES[c.type], m = this.companyMetrics(c), A = [], min = Math.max(150, .01 * Math.abs(m.ebitda)), add = (k, t, d, gain, cost, v) => { if (!(gain > min)) return; const pb = cost > 0 ? cost / (gain * .76) : 0; if (pb > 60) return; A.push({ k, t, d, gain, cost, pb, v, ok: c.cash >= cost, sc: gain * .76 - cost / 48 }); };
    { let b = null; for (const q of [.85, .9, .94, .97, 1.03, 1.06, 1.1, 1.15]) { const p = rnd2(c.price * q), x = this.companyMetrics(Object.assign({}, c, { price: p })).ebitda; if (!b || x > b.x) b = { x, p, q }; } if (b) add('price', (b.q > 1 ? 'Alza' : 'Abbassa') + ' il prezzo del ' + Math.round(Math.abs(b.q - 1) * 100) + '%', b.q > 1 ? 'la domanda regge un prezzo più alto' : 'arrivano abbastanza clienti in più da guadagnarci', b.x - m.ebitda, 0, b.p); }
    if (this.strBest) { const b = this.strBest(c), n = b.emp - c.emp; if (n) add('emp', n > 0 ? 'Assumi ' + n + (n === 1 ? ' persona' : ' persone') : 'Riduci il personale di ' + -n, n > 0 ? 'oggi perdi clienti perché manca chi li serve' : 'paghi personale che non serve alla domanda di oggi', b.m.ebitda - m.ebitda, Math.abs(n) * T.sal * this.w.cpi * (n > 0 ? 1 : 3), n); }
    if (m.util > .97 && !c.hrs) add('hrs', 'Attiva i turni estesi', 'capacità +15% con stipendi +10%', this.companyMetrics(Object.assign({}, c, { hrs: 1 })).ebitda - m.ebitda, 0, 1); else if (c.hrs) add('hrs', 'Torna agli orari normali', 'la capacità in più non serve', this.companyMetrics(Object.assign({}, c, { hrs: 0 })).ebitda - m.ebitda, 0, 0);
    const P = this.coTune(c); if (P && (P.pay !== (c.pay || 1) || P.trb !== (c.trb || 0))) { const L = []; if (P.pay !== (c.pay || 1)) L.push('stipendi al ' + Math.round(P.pay * 100) + '% del mercato'); if (P.trb !== (c.trb || 0)) L.push('formazione al ' + P.trb + '%'); add('ppl', 'Persone: ' + L.join(', '), 'effetto a regime, dopo circa un anno: clima ' + Math.round(P.mor) + '/100', P.gain, 0, { pay: P.pay, trb: P.trb }); }
    if (this.strOn && this.strOn()) for (const k of ['line', 'renew']) { const s = this.strPlan(c, k); if (s && s.v === 'ok') add(k, k === 'line' ? 'Lancia una nuova linea di prodotto' : 'Rinnova la gamma', k === 'line' ? 'allarga il mercato' + (s.addLine ? ', con ' + s.addLine + ' assunzioni' : '') : 'la gamma sta invecchiando e perde clienti', s.gain, s.cost, 1); }
    if (this.riskOn && this.riskOn()) { const R = this.riskBest(c); if (R && R.lv !== (c.ins || 0) && R.gain > 25) A.push({ k: 'ins', t: R.lv ? 'Polizza ' + M.RISK_INS[R.lv].n.toLowerCase() : 'Togli la polizza', d: R.lv ? 'i danni attesi sono circa ' + E(R.exp) + ' al mese, più del premio' : 'il premio costa più dei danni attesi', gain: R.gain, cost: 0, pb: 0, v: R.lv, ok: true, sc: R.gain * .76 }); }
    if (c.auto < 5) { const z = Object.assign({}, c, { auto: c.auto + 1 }), b = this.strBest ? this.strBest(z).m : this.companyMetrics(z), a0 = this.strBest ? this.strBest(c).m : m; add('auto', 'Automatizza (' + (c.auto + 1) + '/5)', 'più capacità per addetto e meno costi variabili', b.ebitda - a0.ebitda, Math.round(T.start * .25 * (1 + .5 * c.auto) / 1000) * 1000, 1); }
    if (m.util > .9 && this.coSiteView) { const V = this.coSiteView(c); if (V.pb !== null && V.pb <= 60) add('site', 'Apri una nuova sede', 'la capacità è quasi piena', V.ebitda * .7, V.cost, 1); }
    { const res = this.coReserve(c), x = Math.min(Math.max(0, c.debt - (c.bd || 0)), Math.floor((c.cash - 2 * res) / 1000) * 1000); if (x >= 5000) { const g = m.interest - this.companyMetrics(Object.assign({}, c, { debt: c.debt - x, cash: c.cash - x })).interest; if (g > 20) A.push({ k: 'debt', t: 'Rimborsa ' + E(x) + ' di debito', d: 'la cassa in più non rende, il debito costa', gain: g, cost: 0, pb: 0, v: x, ok: true, sc: g * .76 }); } }
    return A.sort((x, y) => y.sc - x.sc);
  };
  GP.coDo = function (c, k) { // applica una mossa consigliata, ricalcolata adesso
    const a = this.coBest(c).find(x => x.k === k); if (!a) return { ok: false, msg: 'Non conviene più: i conti sono cambiati' }; let r = { ok: true };
    if (k === 'price') this.setCo(c, 'price', a.v); else if (k === 'emp') r = this.hire(c, a.v); else if (k === 'hrs') r = this.coSet(c, 'hrs', a.v); else if (k === 'ppl') { r = this.pplSet(c, 'pay', a.v.pay); if (r.ok) r = this.pplSet(c, 'trb', a.v.trb); }
    else if (k === 'line') r = this.strLaunch(c); else if (k === 'renew') r = this.strRenew(c); else if (k === 'ins') r = this.riskSet(c, a.v); else if (k === 'auto' || k === 'site') r = this.capex(c, k); else if (k === 'debt') r = this.repay(c, a.v);
    return r.ok ? { ok: true, msg: a.t + ': fatto' } : r;
  };
  /* ---- 2. AD autonomo ---- */
  const cr = GP.ceoRun;
  GP.ceoRun = function (c) {
    cr.call(this, c); const ce = c.ceo; if (!ce || !ce.aut || this.st.ext < 51 || !this.p.companies.includes(c)) return;
    const P = M.CEOP[ce.p || 0], r = this.rng, s = ce.q / 100, res = this.coReserve(c), acts = [], mo = Math.floor(this.w.day / 21) + c.id, sees = r.u() < .3 + .65 * s; if (!sees) return;
    if (mo % 6 === 0) { // persone: due volte l'anno, un passo alla volta verso la scelta migliore
      const t = this.coTune(c, P.k === 'eff' ? { maxPay: 1.03 } : P.k === 'ren' ? { maxPay: 1.06 } : null), cp = c.pay || 1, ct = c.trb || 0; if (t && t.gain > 0) { const np = clp(t.pay, cp - .05, cp + .05), nt = clp(t.trb + (P.k === 'inn' && t.trb > 0 ? 1 : 0), Math.max(0, ct - 1), Math.min(4, ct + 1)); if (Math.abs(np - cp) > .004 && this.pplSet(c, 'pay', np).ok) acts.push('porta gli stipendi al ' + Math.round(np * 100) + '% del mercato'); if (nt !== ct && this.pplSet(c, 'trb', nt).ok) acts.push((nt > ct ? 'aumenta' : 'riduce') + ' la formazione al ' + nt + '% degli stipendi'); }
    }
    if (mo % 6 === 3) { const R = this.riskBest(c, { pru: 1.8, ren: 1.3, bil: 1.2, esp: .9, vis: .8, eff: .9 }[P.k] || 1); if (R && R.lv !== (c.ins || 0) && this.riskSet(c, R.lv).ok) acts.push(R.lv ? 'sottoscrive la polizza ' + M.RISK_INS[R.lv].n.toLowerCase() : 'disdice la polizza: costa più dei danni attesi'); }
    for (const k of ['renew', 'line']) {
      const x = this.strPlan(c, k); if (!x || x.v !== 'ok') continue; const need = x.cost + res * (P.cashK * .4), go = k === 'renew' ? .75 : .25 + .5 * P.g; if (r.u() > go) continue;
      if (c.cash < need && P.debt > 0 && c.ebA > 0 && x.pb < 24) { const b = Math.min(this.maxDebt(c) * P.debt * .5, need - c.cash); if (b > 1000) this.borrow(c, Math.round(b)); }
      if (c.cash < need) continue; const o = k === 'renew' ? this.strRenew(c) : this.strLaunch(c); if (o.ok) { acts.push(k === 'renew' ? 'rinnova la gamma per ' + M.f.eur(o.cost) : 'lancia una nuova linea di prodotto per ' + M.f.eur(o.cost) + ' (rientro stimato ' + Math.round(x.pb) + ' mesi)'); break; }
    }
    if ((c.ln || 0) > 0 && mo % 12 === 5) { const a = this.strBest(c).m.ebitda, b = this.strBest(Object.assign({}, c, { ln: c.ln - 1 })).m.ebitda; if (b > a * 1.03 + 200 && this.strDrop(c).ok) acts.push('chiude una linea che non rende'); }
    if (acts.length) { this.ceoLog(c, acts.join(', ')); this.refreshCompany(c); }
  };
  /* ---- 3. gestori concorrenti: scelta dell'indice ---- */
  M.RBMK = [['Azioni mondo', 1, 0, 0], ['80% azioni, 20% obbligazioni', .8, .2, 0], ['60% azioni, 40% obbligazioni', .6, .4, 0], ['40% azioni, 60% obbligazioni', .4, .6, 0], ['20% azioni, 80% obbligazioni', .2, .8, 0], ['Obbligazioni governative', 0, 1, 0], ['Liquidità e obbligazioni brevi', 0, .3, 0], ['Oro', 0, 0, 1]];
  GP.rvbOn = function () { return this.st.ext >= 51 && this.rivOn(); };
  const rb0 = GP.amRivBench;
  GP.amRivBench = function (R) {
    if (R.bk === undefined || !M.RBMK[R.bk]) return rb0.call(this, R); const b = M.RBMK[R.bk], parts = [[b[1], 'azioni mondo'], [b[2], 'obbligazioni governative'], [b[3], 'oro']].filter(x => x[0] > 0);
    return { parts, cash: Math.max(0, 1 - b[1] - b[2] - b[3]), why: R.bkw, te: R.bkt, d: R.bkd };
  };
  const rbRet = (b, h) => b[1] * h[0] + b[2] * h[1] + b[3] * h[2];
  const rbStat = (R, H, b) => { const n = Math.min(H.length, R.navh.length - 1); let s = 0, s2 = 0; for (let j = 0; j < n; j++) { const y = R.navh[R.navh.length - 1 - j] / R.navh[R.navh.length - 2 - j] - 1, x = rbRet(b, H[H.length - 1 - j]), d = y - x; s += d; s2 += d * d; } return n ? { n, ex: s / n * 12, te: Math.sqrt(Math.max(0, s2 / n - (s / n) * (s / n))) * Math.sqrt(12) } : null; };
  GP.amRivPick = function (R, H) { // onesti: il più simile; furbi: tra quelli non troppo lontani, il più facile da battere; ambiziosi e bravi: il più difficile tra i simili
    const L = M.RBMK.map((b, i) => Object.assign({ i }, rbStat(R, H, b))); const mn = Math.min(...L.map(x => x.te)), near = L.filter(x => x.te <= mn + .035 && x.te <= Math.max(.05, mn * 1.6)); let b, w;
    if (R.eth < .58 && near.length > 1) { b = near.reduce((a, x) => x.ex > a.ex ? x : a); w = b.te > mn + .004 ? 'facile' : 'coerente'; } else if (R.sk > .75 && R.ch > .6 && near.length > 1) { b = near.reduce((a, x) => x.ex < a.ex ? x : a); w = b.te > mn + .004 ? 'ambizioso' : 'coerente'; } else { b = L.reduce((a, x) => x.te < a.te ? x : a); w = 'coerente'; }
    return { i: b.i, te: b.te, w };
  };
  const rm = GP.amRivMonth;
  GP.amRivMonth = function () {
    const a = this.p.am, p0 = a && a.rvp ? { e: a.rvp.e, b: a.rvp.b, g: a.rvp.g } : null; rm.apply(this, arguments); if (!this.rvbOn() || !a.riv || !p0 || !(p0.e > 0) || !a.rvp) return;
    const H = a.rvh || (a.rvh = []); H.push([a.rvp.e / p0.e - 1, a.rvp.b / p0.b - 1, a.rvp.g / p0.g - 1].map(x => +x.toFixed(6))); if (H.length > 13) H.shift(); let nw = 0;
    for (const R of a.riv) {
      if (!R.navh || R.navh.length < 8 || H.length < 7) continue; const bad = (R.rel || 0) < -.04 && R.eth < .62, wait = R.bkd === undefined ? 0 : bad ? 252 : 504;
      if (R.bkd === undefined || this.w.day - R.bkd >= wait + (R.id % 6) * 21) { const x = this.amRivPick(R, H), ch = R.bk !== undefined && x.i !== R.bk; if (ch) { R.rep = Math.max(3, R.rep - (bad ? 1.5 : .3)); if (nw < 1 && R.aum > 3e8) { nw++; this.amRivNews(R.n + ' cambia indice di riferimento: ora si confronta con «' + M.RBMK[x.i][0] + '»' + (bad ? ' dopo un anno sotto le attese' : ''), 'mid'); } } R.bk = x.i; R.bkw = x.w; R.bkt = +x.te.toFixed(4); R.bkd = this.w.day; }
      const b = M.RBMK[R.bk], n = Math.min(H.length, R.navh.length - 1, 13); R.bch = H.slice(-n).map(h => rbRet(b, h)); const st = rbStat(R, H, b); if (st) R.bkt = +st.te.toFixed(4);
      const b12 = R.bch.reduce((x, y) => x * (1 + y), 1) - 1, full = R.nav / R.navh[R.navh.length - 1 - n] - 1 - b12; R.rel = full * clp(1 - 4 * (R.bkt - .06), .35, 1); // indice poco coerente: il sorpasso vale meno agli occhi dei clienti
    }
  };
  /* richieste dei risparmiatori non servite: le raccoglie un concorrente con nome */
  GP.rtLost = function (q) {
    const a = this.p.am, L = (a.riv || []).filter(R => R.aum > 0 && (q.k === 'e' ? ['pas', 'big', 'sgr'] : ['sgr', 'big', 'bou', 'alt']).includes(R.t)); if (!L.length) return ''; let t = 0; for (const R of L) t += R.rep; let u = hu(this.st.seed + 4848, q.id, q.d0) * t, R = L[L.length - 1]; for (const x of L) { if (u < x.rep) { R = x; break; } u -= x.rep; }
    R.aum += q.size; R.rep = Math.min(98, R.rep + .3); this.amRivNews(R.n + ' lancia ' + (q.k === 'e' ? 'un ETF' : 'un fondo') + ' su «' + M.rtName(q) + '» e raccoglie ' + M.f.big(q.size), 'mid'); return R.n;
  };
})();
