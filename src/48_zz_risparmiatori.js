/* ============ Mercato Vivo — cosa chiedono i risparmiatori, fondo monetario (v3.40) ============
   1. Fondo monetario: liquidità e titoli a brevissima scadenza, con costi minimi più bassi degli altri fondi (il rendimento netto è il tasso di mercato meno il TER).
      Chi lo compra guarda il rendimento netto: raccoglie quando i tassi sono alti e quando in borsa c'è paura, si svuota quando il TER mangia il tasso.
   2. Domanda dei privati (partite nuove, ext >= 51): per ciascuno dei 44 micro-settori e per i grandi tipi di fondo c'è un «calore» da 0 a 100 che segue
      l'andamento degli ultimi 6 mesi rispetto al mercato e le mode; la raccolta dei tuoi fondi cresce o cala di conseguenza.
   3. Richieste aperte: i risparmiatori cercano un fondo comune (o un ETF) su un micro-settore preciso, a volte in una sola area, con un costo massimo.
      Se il tuo fondo è adatto il denaro arriva un po' alla volta; se nessuno lo offre se lo prende un concorrente.
   Tutto nasce da hash del seme e del giorno e vive in p.am.rt: nessun effetto sul mondo né sul replay dei salvataggi. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu, NK = M.SUBS.length * 4, MINW = .6;
  /* ---- 1. fondo monetario ---- */
  M.MON_TER = { m: .08, e: .05 };
  const shortB = r => !!r && r.cls === 'b' && !r.corp && !r.hy && Array.isArray(r.tn) && r.tn.length > 0 && r.tn.every(t => t === 1);
  M.isMonRule = function (r) { // liquidità almeno al 40% oppure titoli di Stato sotto l'anno; il resto solo Stato fino a 3 anni
    if (!r) return false; if (r.cash || shortB(r)) return true; if (!r.mix || !r.mix.length) return false; let tot = 0, liq = 0;
    for (const p of r.mix) { tot += p.w; const q = p.rule || {}; if (q.cash || shortB(q)) liq += p.w; else if (!(q.cls === 'b' && !q.corp && !q.hy && Array.isArray(q.tn) && q.tn.length && q.tn.every(t => t <= 2))) return false; }
    return tot > 0 && liq / tot >= .4 - 1e-9;
  };
  M.monSpec = s => !!s && !s.wmanual && !s.lev && (s.kind === 'e' || s.prod === 'fc' || !s.prod) && M.isMonRule(s.rule);
  const tm0 = GP.terMin; GP.terMin = function (kind, prod, repl, lev, mon) { return mon ? (kind === 'e' ? M.MON_TER.e : M.MON_TER.m) : tm0.call(this, kind, prod, repl, lev); };
  GP.fundIsMon = function (g) { const f = this.w.fundMap[g]; return !!(f && f.mon); };
  // rendimento annuo netto atteso di oggi: tasso di mercato monetario meno il costo
  GP.monNet = function (ter) { return this.w.cashRet * 252 * 100 - ter; };
  const pn0 = GP.amStaffPenalty;
  GP.amStaffPenalty = function () { pn0.call(this); const a = this.p.am; if (a) for (const g of a.funds) { const f = this.w.fundMap[g]; if (f && f.mon && f.kind === 'm') f.alpha = clp((f.alpha || 0) * .08, -.15, .15); } }; // chi gestisce liquidità può aggiungere pochissimo
  GP.monCheck = function () { // composizione cambiata: non è più un monetario, tornano i costi minimi normali
    const a = this.p.am; for (const g of a.funds) { const f = this.w.fundMap[g]; if (!f || !f.mon) continue; const X = this.instFund(f); if ((X.cash || 0) + X.b >= .97 && X.s + X.c + X.x < .02 && X.T <= 2.2 && !(X.hy > .01) && !(X.corp > .05)) continue; f.mon = 0; f.ter = Math.max(f.ter, this.terMin(f.kind, f.kind === 'e' ? 'etf' : f.prod, f.repl, f.lev)); this.amStaffPenalty(); this.say(f.name + ' non è più un fondo monetario: la composizione è cambiata e il costo sale al minimo degli altri fondi (' + M.f.n2(f.ter) + '%)', 'mid'); }
  };
  // stelle: un monetario si confronta con gli altri monetari sul rendimento netto, non sul rapporto con una volatilità quasi nulla
  GP.monStars = function () {
    const a = this.p.am, w = this.w, my = a.funds.map(g => w.fundMap[g]).filter(f => f && f.mon && w.day - f.born >= 63); if (!my.length) return;
    const sys = w.funds.filter(f => f.owner !== 'player' && !f.closed && M.isMonRule(f.rule)), base = w.cashRet * 252 * 100;
    for (const f of my) { const n = Math.min(252, w.day - f.born), y = w.ret(f.gid, n); if (y === null || !isFinite(y)) continue; const L = sys.map(s => w.ret(s.gid, n)).filter(v => v !== null && isFinite(v)); if (L.length < 3) { f.stars = f.ter < .15 ? 4 : f.ter < .4 ? 3 : f.ter < base ? 2 : 1; continue; } const p = (L.filter(v => v < y).length + .5 * L.filter(v => v === y).length) / L.length; f.stars = p > .9 ? 5 : p > .65 ? 4 : p > .35 ? 3 : p > .1 ? 2 : 1; }
  };
  /* ---- 2. domanda ---- */
  GP.rtOn = function () { return this.st.ext >= 51 && !!this.p.am && !this.p.am.emp && this.dgOn(); };
  GP.rtS = function () { const a = this.p.am; return a.rt || (a.rt = { h: null, x: null, c: null, fm: {}, rq: [], nid: 1, dn: 0, ls: 0, tot: 0 }); };
  const fad = (sd, k, day) => { const L = 189, t = (day + Math.floor(hu(sd + 6161, k, 1) * L)) / L, e = Math.floor(t), q = t - e, s = q * q * (3 - 2 * q), v = j => 2 * hu(sd + 6161, k, 10 + j) - 1; return v(e) * (1 - s) + v(e + 1) * s; }; // mode che durano circa 9 mesi
  GP.rtHeat = function () {
    const w = this.w, S = this.rtS(), n = Math.min(126, w.day - 1), sw = new Float64Array(NK), sr = new Float64Array(NK); let tw = 0, tr = 0;
    if (n >= 40) { const cap = w.capArr(); for (let i = 0; i < M.NS; i++) { if (!w.alive[i] || !(cap[i] > 0)) continue; const r = w.ret(i, n); if (r === null || !isFinite(r)) continue; const k = w.sec[i] * 4 + w.sub[i], q = cap[i], rr = clp(r, -.9, 2); sw[k] += q; sr[k] += q * rr; tw += q; tr += q * rr; } }
    const mk = tw > 0 ? tr / tw : 0, h0 = S.h, h = [], x = [];
    for (let k = 0; k < NK; k++) { const ex = sw[k] > 0 ? sr[k] / sw[k] - mk : 0, v = 50 + 140 * clp(ex, -.22, .22) + 24 * fad(this.st.seed, k, w.day), nv = clp(h0 ? .65 * h0[k] + .35 * v : v, 4, 98); h.push(+nv.toFixed(2)); x.push(+ex.toFixed(4)); }
    const P = this.p.am.pan || 0, m12 = w.ret(w.E_WORLD, Math.min(252, Math.max(21, w.day - 1))) || 0, y1 = w.cashRet * 25200, y10 = w.yld(0, 10) || 0, gd = w.ret(w.E_ORO, Math.min(126, Math.max(21, w.day - 1))) || 0, C = {
      eq: 50 + 90 * clp(m12 - .05, -.25, .25) - 25 * P, mix: 52 + 40 * clp(m12 - .04, -.2, .2), bond: 34 + 5.5 * y10 + 8 * P - 30 * clp(m12 - .05, -.2, .2), mon: 22 + 13 * y1 + 35 * P, gld: 46 + 110 * clp(gd, -.2, .2) + 25 * P, rea: 62 - 5 * y10 + 50 * clp(m12 - .05, -.2, .2) };
    S.c = {}; for (const k in C) S.c[k] = +clp(C[k], 5, 97).toFixed(2); S.h = h; S.x = x; S.d = w.day; S.fm = {};
  };
  M.pcA = v => (v < 1 ? 'allo ' : v < 2 ? 'all\'' : 'al ') + M.f.n2(v) + '%'; M.pcDi = v => (v < 1 ? 'dello ' : v < 2 ? 'dell\'' : 'del ') + M.f.n2(v) + '%'; // articolo giusto davanti al numero
  M.rtWord = v => v >= 75 ? 'molto alta' : v >= 60 ? 'alta' : v >= 40 ? 'normale' : v >= 25 ? 'bassa' : 'molto bassa';
  GP.rtFund = function (g) { // calore e moltiplicatore della raccolta di un fondo
    const S = this.rtS(), f = this.w.fundMap[g]; if (!f || !S.h) return null; const X = this.instFund(f), cat = f.mon ? 'mon' : X.cat && S.c[X.cat] !== undefined ? X.cat : X.s >= .5 ? 'eq' : X.b >= .5 ? 'bond' : 'mix'; let s = 0, t = 0; for (const k in X.subw) { s += X.subw[k] * S.h[k]; t += X.subw[k]; }
    const mic = t > .05 ? s / t : 50, c = S.c[cat] === undefined ? 50 : S.c[cat], top = Object.keys(X.subw).sort((p, q) => X.subw[q] - X.subw[p])[0]; let mult = clp((1 + (mic - 50) / 50 * .85 * Math.min(1, t)) * (.55 + .9 * c / 100), .25, 2.2);
    if (f.mon) mult = clp(.25 + .42 * this.monNet(f.ter), .08, 2.2); return { cat, c, mic, heat: f.mon ? c : t > .3 ? .6 * mic + .4 * c : c, mult: +mult.toFixed(4), top: top !== undefined && X.subw[top] >= .5 ? +top : -1 };
  };
  M.RT_CAT = { eq: 'Azionari', mix: 'Bilanciati', bond: 'Obbligazionari', mon: 'Monetari', gld: 'Oro e materie prime', rea: 'Immobiliari e utility' };
  /* ---- 3. richieste aperte ---- */
  M.rtName = q => q.t === 'mon' ? 'Monetario' : M.SUBS[q.s][q.b] + (q.r === undefined || q.r < 0 ? '' : ' · ' + M.REG[q.r].n);
  M.rtRule = q => q.t === 'mon' ? { cash: true } : { u: 'flt', rg: q.r === undefined || q.r < 0 ? [] : [q.r], ct: [], ex: [], sc: [q.s], sb: [q.b], n: 30, by: 'cap', wt: 'cap' };
  GP.rtShare = function (f, q) { if (q.t === 'mon') return f.mon ? 1 : 0; const w = this.w; let t = 0; for (let j = 0; j < f.mem.length; j++) { const g = f.mem[j]; if (M.cls(g) === 's' && w.sec[g] === q.s && w.sub[g] === q.b && (q.r === undefined || q.r < 0 || w.reg_[g] === q.r)) t += f.w[j]; } return t; };
  GP.rtWhy = function (g, q) { // '' se il fondo è adatto, altrimenti il motivo
    const f = this.w.fundMap[g]; if (!f || f.closed) return 'fondo chiuso'; if (q.k === 'e' && f.kind !== 'e') return 'serve un ETF'; if (q.k === 'm' && f.kind === 'e') return 'serve un fondo comune, non un ETF'; if (f.lev) return 'niente prodotti a leva'; if (f.kind !== 'e' && f.prod && f.prod !== 'fc') return 'serve un fondo comune'; if (f.ter > q.ter + .0001) return 'costa ' + M.f.n2(f.ter) + '%: il massimo è ' + M.f.n2(q.ter) + '%';
    const x = this.rtShare(f, q); return x < MINW ? 'ha solo il ' + M.f.pc(x, 0) + ' nel tema richiesto (serve il ' + M.f.pc(MINW, 0) + ')' : '';
  };
  GP.rtBest = function (q) { const L = this.p.am.funds.filter(g => !this.rtWhy(g, q)); if (!L.length) return -1; const F = this.w.fundMap; L.sort((x, y) => (F[y].stars || 3) - (F[x].stars || 3) || F[x].ter - F[y].ter || x - y); return L[0]; };
  GP.rtBase = function () { const a = this.p.am, mS = a.mkt / (a.mkt + 80000); return 12000 * (1 + 3 * mS + 1.2 * a.dist) * M.AMT[Math.min(M.AMT.length - 1, a.tier || 0)].mult; };
  const FROM = ['I clienti delle banche', 'I risparmiatori del Nord', 'I clienti delle reti di consulenti', 'I giovani che investono dall\'app', 'I piccoli risparmiatori', 'I clienti dei comparatori online', 'Le famiglie con un piano di accumulo', 'I risparmiatori del Centro e del Sud'];
  GP.rtNew = function () {
    const S = this.rtS(), w = this.w, a = this.p.am, u = k => hu(this.st.seed + 4747, w.day, k), op = S.rq.filter(q => !q.end); if (w.day < 63 || op.length >= 3 || u(1) > .26 + .3 * clp((a.rep || 30) / 70, 0, 1)) return null;
    let q = null; const mon = S.c.mon >= 55 && !op.some(o => o.t === 'mon') && u(2) < .16 + .004 * (S.c.mon - 55);
    if (mon) q = { t: 'mon', k: u(3) < .7 ? 'm' : 'e', ter: [.15, .2, .3][Math.floor(u(4) * 3)], heat: S.c.mon };
    else {
      const L = []; let t = 0; for (let k = 0; k < NK; k++) { if (op.some(o => o.t === 'sub' && o.s * 4 + o.b === k) || (S.rc || []).includes(k)) continue; const v = Math.pow(Math.max(0, S.h[k] - 38) / 60, 2); if (v > 0) { L.push([k, v]); t += v; } } if (!L.length) return null;
      let r = u(5) * t, k = L[L.length - 1][0]; for (const [kk, v] of L) { if (r < v) { k = kk; break; } r -= v; }
      q = { t: 'sub', s: k >> 2, b: k & 3, r: -1, k: u(3) < .72 ? 'm' : 'e', heat: S.h[k] }; if (u(6) < .4) { const rg = Math.floor(u(7) * M.REG.length); q.r = rg; if (w.fltCount(M.rtRule(q)) < 8) q.r = -1; } if (w.fltCount(M.rtRule(q)) < 5) return null; q.ter = q.k === 'e' ? [.35, .45, .6][Math.floor(u(4) * 3)] : [1.1, 1.4, 1.7][Math.floor(u(4) * 3)]; (S.rc || (S.rc = [])).push(k); if (S.rc.length > 7) S.rc.shift();
    }
    const m = this.rtBase() * 126 * (.45 + .75 * u(8)) * (.6 + q.heat / 125) * (q.r >= 0 ? .8 : 1) * (q.t === 'mon' ? 1.3 : 1); q.size = Math.max(4e5, Math.round(m / 1e5) * 1e5); q.id = S.nid++; q.by = FROM[Math.floor(u(9) * FROM.length) % FROM.length]; q.got = 0; q.d0 = w.day; q.exp = w.day + 168; q.heat = Math.round(q.heat); S.rq.unshift(q);
    this.say(q.by + ' cercano ' + (q.k === 'e' ? 'un ETF' : 'un fondo comune') + ' su «' + M.rtName(q) + '» con costo fino ' + M.pcA(q.ter) + ': domanda stimata ' + M.f.big(q.size), 'up'); return q;
  };
  GP.rtDay = function (pre) {
    const a = this.p.am, w = this.w, S = this.rtS(); if (!S.h || w.day - S.d >= 21) { this.rtHeat(); this.monCheck(); for (const q of S.rq) if (!q.end && w.day >= q.exp) { q.end = q.got > 0 ? 'chiusa' : 'persa'; q.dE = w.day; if (!q.got) { S.ls++; q.to = this.rtLost ? this.rtLost(q) : ''; this.say('La richiesta di ' + (q.k === 'e' ? 'un ETF' : 'un fondo') + ' su «' + M.rtName(q) + '» è stata raccolta da ' + (q.to || 'un concorrente'), 'mid'); } } S.rq = S.rq.filter(q => !q.end || w.day - q.dE < 126).slice(0, 12); this.rtNew(); }
    for (const g of a.funds) {
      const d = a.fd[g], f = w.fundMap[g]; if (!d || !f) continue; if (S.fm[g] === undefined || w.day % 5 === 0) { const R = this.rtFund(g); S.fm[g] = R ? R.mult : 1; }
      const dF = (d.flows || 0) - (pre[g] === undefined ? d.flows || 0 : pre[g]); let x = 0; if (dF > 0) x = dF * (S.fm[g] - 1); else if (S.fm[g] < .6) x = -d.aum * .00025 * (.6 - S.fm[g]) / .6;
      if (f.mon) { const net = this.monNet(f.ter), P = a.pan || 0; if (P > 0) x += d.aum * P * .0012; if (w.rm < -.025) x += d.aum * .004 * (1 + Math.abs(w.rm) * 20) * 1.4; if (net < 0) x -= d.aum * Math.min(.004, .0012 * -net + .0006); } // paura in borsa: si torna alla liquidità; se il costo supera il tasso, si esce
      if (x) { x = Math.max(x, -d.aum * .2); d.aum = Math.max(0, d.aum + x); d.flows += x; }
    }
    for (const q of S.rq) {
      if (q.end) continue; if (q.g === undefined || q.g < 0 || w.day % 5 === 0) { const g = this.rtBest(q); if (g >= 0 && (q.g === undefined || q.g < 0) && !q.got) { q.exp = Math.max(q.exp, w.day + 168); this.say(w.fundMap[g].name + ' risponde alla richiesta su «' + M.rtName(q) + '»: la raccolta arriva un po\' alla volta', 'up'); } q.g = g; }
      if (q.g < 0) continue; const f = w.fundMap[q.g], d = a.fd[q.g]; if (!d || !f) { q.g = -1; continue; } const add = Math.min(q.size - q.got, q.size / 105 * [.35, .65, 1, 1.25, 1.5][clp((f.stars || 3) - 1, 0, 4)]); q.got += add; d.aum += add; d.flows += add; d.rtl = (d.rtl || 0) + add; S.tot += add;
      if (q.got >= q.size - 1) { q.end = 'servita'; q.dE = w.day; S.dn++; a.rep = Math.min(98, (a.rep || 0) + .6); this.say('Richiesta su «' + M.rtName(q) + '» soddisfatta: ' + M.f.big(q.size) + ' raccolti in ' + f.name, 'up'); }
    }
  };
  const ad = GP.amDay;
  GP.amDay = function () {
    if (!this.rtOn()) return ad.call(this); const a = this.p.am, pre = {}; for (const g of a.funds) { const d = a.fd[g]; if (d) pre[g] = d.flows || 0; }
    ad.call(this); if (!this.p.am || this.p.am !== a) return; this.rtDay(pre); if (this.w.day % 21 === 0) this.monStars();
  };
  /* elenco ordinato per l'interfaccia */
  GP.rtList = function () { const S = this.rtS(); if (!S.h) return []; return S.h.map((h, k) => ({ k, s: k >> 2, b: k & 3, n: M.SUBS[k >> 2][k & 3], h, x: S.x[k] })).sort((p, q) => q.h - p.h || p.k - q.k); };
})();
