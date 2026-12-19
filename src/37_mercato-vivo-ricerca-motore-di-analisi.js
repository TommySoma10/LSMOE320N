/* ============ Mercato Vivo — Ricerca: motore di analisi ============
   Tutto è calcolato sui prezzi, sui dividendi e sulle cedole del mercato simulato (nessun testo fisso sui numeri).
   Le funzioni prendono il gioco G e usano G.w (il mondo). I risultati sono messi in cache per giorno. */
M.Res = (function () {
  const R = {}; let C = { w: null, d: -1, m: {}, sec: null, rec: {}, inc: null };
  const F = M.f;
  const cache = w => { if (C.w !== w || C.d !== w.day) C = { w, d: w.day, m: {}, sec: null, rec: {}, inc: null }; return C; };
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const sd = a => { if (a.length < 2) return 1; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1)) || 1; };
  const med = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
  const clampz = z => Math.max(-2.5, Math.min(2.5, z));
  R.FREQ = { 12: 'ogni mese', 4: 'ogni trimestre', 2: 'ogni semestre', 1: 'una volta l\'anno', 0: 'accumulo', 365: 'ogni giorno' };
  R.freqName = q => q === 12 ? 'Mensile' : q === 4 ? 'Trimestrale' : q === 2 ? 'Semestrale' : q === 1 ? 'Annuale' : q === 365 ? 'Giornaliera' : 'Accumulo';

  /* ---- serie e metriche di rendimento/rischio ---- */
  const trSer = (w, g, n) => { const f = w.fundMap[g]; if (f && f.dist && f.trh) { const d = w.day, m = Math.min(n, 252, d), o = []; for (let t = d - m; t <= d; t++) o.push(f.trh[t % 253]); return o; } return w.series(g, n).v; };
  R.series = (w, g, n) => trSer(w, g, n);
  R.perf = function (w, g) {
    const v = trSer(w, g, M.L), n = v.length, last = v[n - 1]; const o = { n, last };
    const at = k => n > k && v[n - 1 - k] > 0 ? last / v[n - 1 - k] - 1 : null;
    o.r1m = at(21); o.r3m = at(63); o.r6m = at(126); o.r1y = at(252); o.young = n < 253;
    o.r3y = n > 756 ? Math.pow(last / v[n - 1 - 756], 1 / 3) - 1 : null; o.r5y = n > 1250 ? Math.pow(last / v[0], 252 / (n - 1)) - 1 : null;
    const m = Math.min(n - 1, 252); let s1 = 0, s2 = 0; for (let i = n - m; i < n; i++) { const x = v[i] / v[i - 1] - 1; s1 += x; s2 += x * x; }
    const mu = m > 0 ? s1 / m : 0; o.vol = m > 10 ? Math.sqrt(Math.max(0, s2 / m - mu * mu)) * 15.87 : 0;
    const k = Math.min(n, 756); let pk = 0, dd = 0; for (let i = n - k; i < n; i++) { if (v[i] > pk) pk = v[i]; const x = v[i] / pk - 1; if (x < dd) dd = x; } o.dd = dd;
    const ann = o.r1y !== null ? o.r1y : (n > 30 ? Math.pow(last / v[0], 252 / (n - 1)) - 1 : 0); o.ann = ann; const rf = Math.max(0, w.pol) / 100;
    o.sh = o.vol > .002 ? (ann - rf) / o.vol : 0; return o;
  };

  /* ---- reddito (dividendi / cedole) ---- */
  const yieldOfInst = (w, g) => { const k = M.cls(g); if (k === 's') return w.PX[g] > 0 ? Math.min(.072, w.eps[g] * w.pay[g] / w.PX[g]) : 0; if (k === 'b') { const b = w.bondOf(g); if (!b || b.def || b.bill) return 0; return w.PX[g] > 0 ? w.CPN[g] * 252 / w.PX[g] : 0; } return 0; };
  R.yieldOf = function (w, g) {
    const k = M.cls(g); if (k === 's' || k === 'b') return yieldOfInst(w, g);
    const f = w.fundMap[g]; if (!f || !f.mem) return 0; let y = 0; for (let j = 0; j < f.mem.length; j++) y += f.w[j] * yieldOfInst(w, f.mem[j]); return Math.max(0, y);
  };
  R.freqOf = function (w, g) { const k = M.cls(g); if (k === 's' || k === 'p') return 4; if (k === 'b') return 365; const f = w.fundMap[g]; return f && f.dist ? f.dist : 0; };
  // giorni mancanti al prossimo pagamento
  R.nextPay = function (w, g) { const k = M.cls(g), d = w.day; if (k === 's') { for (let o = 1; o <= 63; o++) if (w.exDiv(g, d + o)) return o; return 63; } const f = w.fundMap[g]; if (f && f.dist) { for (let o = 1; o <= f.dper; o++) if ((d + o + f.dph) % f.dper === 0) return o; } return null; };

  /* ---- scheda di uno strumento ---- */
  R.catOf = function (w, g) {
    const k = M.cls(g); if (k === 's') return 'Azione'; if (k === 'b') { const b = w.bondOf(g); return b && b.corp >= 0 ? 'Obbligazione societaria' : 'Titolo di Stato'; }
    if (k === 'c') return 'Materia prima'; if (k === 'x') return 'Cripto'; const f = w.fundMap[g]; if (!f) return 'Strumento';
    return (k === 'e' ? 'ETF' : 'Fondo') + (f.dist ? ' a distribuzione' : ' ad accumulazione');
  };
  R.info = function (G, g) {
    const w = G.w, c = cache(w); if (c.m[g]) return c.m[g]; const k = M.cls(g), a = w.A[g]; if (!a) return null; const f = w.fundMap[g];
    const o = { g, name: a.name, tk: a.tk, k, f, cat: R.catOf(w, g), P: w.PX[g] }; Object.assign(o, R.perf(w, g));
    if (f) { o.stars = f.stars || 3; o.ter = f.ter; o.kind = M.fundKind(f); o.grp = M.fundGroup(f); o.dist = f.dist || 0; }
    o.yld = R.yieldOf(w, g); o.freq = R.freqOf(w, g);
    if (k === 's') { o.pe = w.eps[g] > 0 ? w.PX[g] / w.eps[g] : null; o.sec = w.sec[g]; o.gr = w.gt[g] + M.SECT[w.sec[g]].g; o.beta = w.beta[g]; o.cap = w.capM(g); o.lv = w.score('vol', g); }
    if (k === 'b') { const b = w.bondOf(g); o.b = b; o.ytm = w.bondYield(g); o.T = b.T; o.rat = b.rat || null; o.gov = b.corp < 0; o.cpn = b.c * 100; }
    return (c.m[g] = o);
  };

  /* ---- settori ---- */
  R.sectors = function (G) {
    const w = G.w, c = cache(w); if (c.sec) return c.sec; const S = M.SECT.map((s, i) => ({ i, n: s.n, cap: 0, a1: 0, a3: 0, a6: 0, a12: 0, pes: [], dys: [], cnt: 0, fair: s.pe }));
    let T = { cap: 0, a1: 0, a3: 0, a6: 0, a12: 0 };
    for (let g = 0; g < M.NS; g++) {
      if (!w.alive[g]) continue; const s = S[w.sec[g]], cp = w.capM(g); if (!(cp > 0)) continue; const r1 = w.ret(g, 21), r3 = w.ret(g, 63), r6 = w.ret(g, 126), r12 = w.ret(g, 252);
      s.cap += cp; s.a1 += cp * r1; s.a3 += cp * r3; s.a6 += cp * r6; s.a12 += cp * r12; s.cnt++; T.cap += cp; T.a1 += cp * r1; T.a3 += cp * r3; T.a6 += cp * r6; T.a12 += cp * r12;
      if (w.eps[g] > 0) { const pe = w.PX[g] / w.eps[g]; if (pe < 200) s.pes.push(pe); } const dy = w.eps[g] * w.pay[g] / w.PX[g]; if (dy >= 0) s.dys.push(dy);
    }
    const mk = { r1: T.a1 / T.cap, r3: T.a3 / T.cap, r6: T.a6 / T.cap, r12: T.a12 / T.cap };
    for (const s of S) {
      if (!s.cap) { s.r1 = s.r3 = s.r6 = s.r12 = 0; s.pe = s.fair; s.dy = 0; s.v = 'Neutro'; s.vc = 0; s.why = ''; continue; }
      s.r1 = s.a1 / s.cap; s.r3 = s.a3 / s.cap; s.r6 = s.a6 / s.cap; s.r12 = s.a12 / s.cap; s.pe = med(s.pes); s.dy = mean(s.dys); s.pe_r = s.fair > 0 ? s.pe / s.fair : 1; s.rs = s.r3 - mk.r3; s.rs12 = s.r12 - mk.r12;
      const up = s.r3 > .02 && s.rs > -.01, rel = !up && s.rs > .025, dn = s.rs < -.025 && s.r3 < -.03, fr = !dn && s.rs < -.025;
      s.v = up ? 'In rialzo' : rel ? 'Resiste meglio' : dn ? 'In calo' : fr ? 'In frenata' : 'Neutro'; s.vc = up ? 1 : rel ? .5 : (dn || fr) ? -1 : 0; s.val = s.pe_r > 1.2 ? 'caro' : s.pe_r < .85 ? 'economico' : 'in linea';
      const p = [];
      p.push(s.v === 'In rialzo' ? 'Sale: ' + F.pct(s.r3, 1) + ' in 3 mesi contro ' + F.pct(mk.r3, 1) + ' del mercato' : s.v === 'Resiste meglio' ? 'Perde meno del mercato: ' + F.pct(s.r3, 1) + ' in 3 mesi contro ' + F.pct(mk.r3, 1) : s.v === 'In calo' ? 'Scende più del mercato: ' + F.pct(s.r3, 1) + ' in 3 mesi contro ' + F.pct(mk.r3, 1) : s.v === 'In frenata' ? 'Rallenta: ' + F.pct(s.r3, 1) + ' in 3 mesi contro ' + F.pct(mk.r3, 1) + ' del mercato' : 'In linea con il mercato (' + F.pct(s.r3, 1) + ' in 3 mesi)');
      p.push(s.val === 'caro' ? 'i prezzi sono alti: P/E mediano ' + F.n1(s.pe) + ' contro ' + F.n0(s.fair) + ' di norma' : s.val === 'economico' ? 'prezzi bassi: P/E mediano ' + F.n1(s.pe) + ' contro ' + F.n0(s.fair) + ' di norma' : 'valutazione normale (P/E ' + F.n1(s.pe) + ')');
      if (s.dy > .035) p.push('dividendo medio ' + F.pc(s.dy, 1)); s.why = p.join('; ') + '.';
    }
    c.sec = { S, mk }; return c.sec;
  };

  /* ---- composizione di un fondo/ETF ---- */
  R.compo = function (G, g) {
    const w = G.w, f = w.fundMap[g]; if (!f || !f.mem) return null; const top = []; const sec = {}, reg = {}; let eq = 0, bd = 0, cm = 0, cash = f.cashW || 0, T = 0, Tn = 0, ratN = 0, ratS = 0;
    for (let j = 0; j < f.mem.length; j++) {
      const m = f.mem[j], x = f.w[j], k = M.cls(m); top.push([m, x]);
      if (k === 's') { eq += x; const s = M.SECT[w.sec[m]].n; sec[s] = (sec[s] || 0) + x; const r = M.REG[w.reg_[m]].n; reg[r] = (reg[r] || 0) + x; }
      else if (k === 'b') { bd += x; const b = w.bondOf(m); if (b) { T += x * Math.max(0, b.T); Tn += x; if (b.rat) { ratS += x * M.CRAT.indexOf(b.rat); ratN += x; } const rn = b.corp >= 0 ? 'Societarie' : M.CT[b.ct].n; reg[rn] = (reg[rn] || 0) + x; } }
      else cm += x;
    }
    top.sort((a, b) => b[1] - a[1]); const arr = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return { top: top.slice(0, 10).map(([m, x]) => ({ g: m, name: w.A[m] ? w.A[m].name : '?', w: x })), n: f.mem.length, eq, bd, cm, cash, sec: arr(sec).slice(0, 6), reg: arr(reg).slice(0, 6), dur: Tn > 0 ? T / Tn : 0, rat: ratN > 0 ? M.CRAT[Math.round(ratS / ratN)] : null };
  };

  /* ---- consigli ---- */
  const poolFunds = (G, kind) => G.w.funds.filter(f => f.kind === kind && f.owner === 'sys' && G.tradable(f.gid) && (G.w.day < 70 || G.w.day - f.born >= 63));
  const GRP = { az: f => M.fundGroup(f) === 'Azionari', ob: f => M.fundGroup(f) === 'Obbligazionari', bil: f => M.fundGroup(f) === 'Bilanciati', dist: f => !!f.dist };
  R.GRPN = [['tutti', 'Tutti'], ['az', 'Azionari'], ['ob', 'Obbligazionari'], ['bil', 'Bilanciati'], ['dist', 'A distribuzione']];
  R.SORTN = { cons: 'Consiglio del gioco', r1y: 'Rendimento 12 mesi', ter: 'Costo più basso', yld: 'Reddito (dividendi)', vol: 'Rischio più basso', star: 'Stelle' };
  const sectorOfFund = (w, f) => { const r = f.rule || {}; return r.u === 'sec' ? r.v : -1; };
  R.recsFunds = function (G, kind, grp, sort) {
    const w = G.w, c = cache(w), key = 'f' + kind + grp + sort; if (c.rec[key]) return c.rec[key];
    const early = w.day < 70; let L = poolFunds(G, kind); if (grp && grp !== 'tutti') L = L.filter(GRP[grp]);
    // a inizio partita non c'è ancora storico: il voto si basa su costi, stelle e struttura del fondo
    const vol0 = x => x.grp === 'Azionari' ? .17 : x.grp === 'Bilanciati' ? .1 : .05;
    const I = L.map(f => R.info(G, f.gid)).filter(x => x && (x.n > 60 || early)).map(x => x.n > 60 ? x : Object.assign({}, x, { early: true, ann: 0, r1y: null, vol: vol0(x), sh: 0, dd: 0 }));
    const byK = {}; for (const x of I) (byK[x.kind] = byK[x.kind] || []).push(x); const ST = {};
    for (const k in byK) { const A = byK[k]; ST[k] = { r1: mean(A.map(x => x.r1y === null ? x.ann : x.r1y)), vol: mean(A.map(x => x.vol)), ter: med(A.map(x => x.ter)), sh: mean(A.map(x => x.sh)), shs: sd(A.map(x => x.sh)), n: A.length, dd: mean(A.map(x => x.dd)) }; }
    const SE = R.sectors(G).S; const mkRec = x => {
      const s = ST[x.kind], why = [], bad = []; const r1 = x.r1y === null ? x.ann : x.r1y;
      const z = clampz((x.sh - s.sh) / (s.shs || 1)); const secI = sectorOfFund(w, x.f), sv = secI >= 0 ? SE[secI] : null;
      let sc = .35 * z + .2 * ((x.stars - 3) / 1.5) + .2 * clampz((s.ter - x.ter) / Math.max(.05, s.ter) * 1.5) + .15 * clampz((r1 - s.r1) * 8) + .1 * (sv ? sv.vc : 0);
      if (x.stars >= 4) why.push(['Rating ' + x.stars + ' stelle: tra i migliori della sua categoria', 1]); else if (x.stars <= 2) bad.push(['Rating solo ' + x.stars + ' stelle', 0]);
      if (x.ter <= s.ter * .8) why.push(['Costo basso: ' + F.n2(x.ter) + '% l\'anno contro ' + F.n2(s.ter) + '% della categoria', 1]); else if (x.ter >= s.ter * 1.25) bad.push(['Costo alto: ' + F.n2(x.ter) + '% contro ' + F.n2(s.ter) + '% della categoria', 0]);
      if (r1 - s.r1 > .015) why.push(['Rendimento a 12 mesi ' + F.pct(r1, 1) + ' contro ' + F.pct(s.r1, 1) + ' della categoria', 1]); else if (r1 - s.r1 < -.02) bad.push(['Rende meno della categoria: ' + F.pct(r1, 1) + ' contro ' + F.pct(s.r1, 1), 0]);
      if (x.vol < s.vol * .9) why.push(['Rischio contenuto: oscilla ' + F.pc(x.vol, 0) + ' l\'anno contro ' + F.pc(s.vol, 0) + ' della categoria', 1]); else if (x.vol > s.vol * 1.2) bad.push(['Più volatile della categoria (' + F.pc(x.vol, 0) + ')', 0]);
      if (x.sh > s.sh + s.shs * .5) why.push(['Buon rendimento per il rischio preso (indice di Sharpe ' + F.n2(x.sh).replace('.', ',') + ')', 1]);
      if (sv && sv.vc > 0) why.push(['Il settore ' + sv.n.toLowerCase() + (sv.vc === 1 ? ' è in rialzo' : ' resiste meglio del mercato'), 1]); if (sv && sv.vc < 0) bad.push(['Il settore ' + sv.n.toLowerCase() + ' è ' + sv.v.toLowerCase(), 0]); if (sv && sv.val === 'caro') bad.push(['Settore caro: P/E mediano ' + F.n1(sv.pe), 0]);
      if (x.dist && x.yld > .02) why.push(['Distribuisce circa il ' + F.pc(x.yld, 1) + ' l\'anno, ' + R.FREQ[x.dist], 1]);
      if (x.dd < s.dd * 1.3 && x.dd < -.15) bad.push(['Nel periodo ha avuto una caduta massima di ' + F.pc(x.dd, 0), 0]);
      return { g: x.g, x, score: sc, why: why.slice(0, 4), bad: bad.slice(0, 2), cs: s };
    };
    const out = I.map(mkRec); const SO = { cons: (a, b) => b.score - a.score, r1y: (a, b) => (b.x.r1y === null ? b.x.ann : b.x.r1y) - (a.x.r1y === null ? a.x.ann : a.x.r1y), ter: (a, b) => a.x.ter - b.x.ter, yld: (a, b) => b.x.yld - a.x.yld, vol: (a, b) => a.x.vol - b.x.vol, star: (a, b) => b.x.stars - a.x.stars || b.score - a.score };
    out.sort(SO[sort] || SO.cons); return (c.rec[key] = out);
  };
  R.recsStocks = function (G, sec, sort, ex, cb) {
    ex = ex === undefined || ex === null ? -1 : +ex; cb = cb || ''; const w = G.w, c = cache(w), key = 's' + sec + sort + (ex >= 0 ? 'x' + ex : '') + (cb ? 'c' + cb : ''); if (c.rec[key]) return c.rec[key];
    const SE = R.sectors(G).S, ids = []; const caps = []; for (let g = 0; g < M.NS; g++) if (w.alive[g] && G.tradable(g)) caps.push(w.capM(g)); const mc = med(caps);
    for (let g = 0; g < M.NS; g++) { if (!w.alive[g] || !G.tradable(g)) continue; if (sec >= 0 && w.sec[g] !== sec) continue; if (ex >= 0 && w.exch[g] !== ex) continue; if (cb ? !M.capOk(w.capM(g), cb) : w.capM(g) < mc) continue; if (!(w.eps[g] > 0)) continue; ids.push(g); }
    const rows = ids.map(g => { const s = w.sec[g], pe = w.PX[g] / w.eps[g], gr = w.gt[g] + M.SECT[s].g, dy = Math.min(.072, w.eps[g] * w.pay[g] / w.PX[g]); return { g, s, pe, gr, dy, r6: w.ret(g, 126), r1y: w.ret(g, 252), r1: w.ret(g, 21), lv: w.score('vol', g), per: pe / SE[s].fair }; });
    const sdv = k => sd(rows.map(r => r[k])), mu = k => mean(rows.map(r => r[k])); const Z = {}; for (const k of ['gr', 'dy', 'r6', 'lv', 'per']) Z[k] = [mu(k), sdv(k)];
    const z = (r, k) => clampz((r[k] - Z[k][0]) / Z[k][1]);
    const out = rows.map(r => {
      const sv = SE[r.s]; const sc = .28 * z(r, 'gr') - .22 * z(r, 'per') + .2 * z(r, 'r6') + .15 * z(r, 'dy') + .15 * z(r, 'lv') + .08 * sv.vc; const why = [], bad = [];
      if (r.gr > Z.gr[0] + Z.gr[1] * .5) why.push(['Utili in crescita attesa del ' + F.pc(r.gr, 0) + ' l\'anno', 1]); if (r.per < .85) why.push(['Prezzo basso: P/E ' + F.n1(r.pe) + ' contro ' + F.n0(sv.fair) + ' di norma per il settore', 1]); else if (r.per > 1.4) bad.push(['Titolo caro: P/E ' + F.n1(r.pe) + ' contro ' + F.n0(sv.fair) + ' di norma', 0]);
      if (r.r6 > .08) why.push(['Trend positivo: ' + F.pct(r.r6, 0) + ' in 6 mesi', 1]); else if (r.r6 < -.08) bad.push(['Trend negativo: ' + F.pct(r.r6, 0) + ' in 6 mesi', 0]);
      if (r.dy > .03) why.push(['Dividendo del ' + F.pc(r.dy, 1) + ', pagato ogni trimestre', 1]); if (r.lv > Z.lv[0] + Z.lv[1] * .5) why.push(['Poco volatile rispetto agli altri titoli', 1]); else if (r.lv < Z.lv[0] - Z.lv[1]) bad.push(['Molto volatile: può muoversi forte in entrambe le direzioni', 0]);
      if (sv.vc > 0) why.push(['Il settore ' + sv.n.toLowerCase() + ' è in rialzo', 1]); if (sv.vc < 0) bad.push(['Il settore ' + sv.n.toLowerCase() + ' è ' + sv.v.toLowerCase(), 0]);
      return { g: r.g, r, score: sc, why: why.slice(0, 4), bad: bad.slice(0, 2) };
    });
    const SO = { cons: (a, b) => b.score - a.score, r1y: (a, b) => b.r.r1y - a.r.r1y, yld: (a, b) => b.r.dy - a.r.dy, vol: (a, b) => b.r.lv - a.r.lv, pe: (a, b) => a.r.pe - b.r.pe, ter: (a, b) => b.score - a.score, star: (a, b) => b.score - a.score };
    out.sort(SO[sort] || SO.cons); return (c.rec[key] = out);
  };
  R.recsBonds = function (G, kind, sort) { // kind: 'govb' | 'corpb'
    const w = G.w, c = cache(w), key = 'b' + kind + sort; if (c.rec[key]) return c.rec[key]; const out = [];
    for (const b of w.bonds) {
      const g = b.gid; if (b.bill || b.def || !G.tradable(g) || !w.A[g]) continue; const gov = b.corp < 0; if ((kind === 'govb') !== gov) continue; const ytm = w.bondYield(g); if (!(ytm > 0) || ytm > 90) continue;
      const ri = b.rat ? M.CRAT.indexOf(b.rat) : 0, T = b.T; const sc = ytm - ri * .45 - Math.max(0, T - 6) * .08 - (gov ? 0 : .0); const why = [], bad = [];
      why.push(['Rendimento a scadenza ' + F.n2(ytm) + '% all\'anno', 1]); if (!gov) why.push(['Rating ' + b.rat + (ri <= 3 ? ': emittente affidabile' : ': più rendimento ma più rischio'), ri <= 3 ? 1 : 0]);
      if (T <= 3.5) why.push(['Scadenza vicina (' + F.n1(T) + ' anni): poco sensibile ai tassi', 1]); else if (T >= 10) bad.push(['Scadenza lunga (' + F.n1(T) + ' anni): se i tassi salgono il prezzo scende molto', 0]);
      if (ri >= 4) bad.push(['Rischio di insolvenza più alto (rating ' + b.rat + ')', 0]); why.push(['Cedola ' + F.n2(b.c * 100) + '% accreditata durante l\'anno', 1]);
      out.push({ g, score: sc, ytm, b, why: why.slice(0, 4), bad: bad.slice(0, 2), T, ri });
    }
    const SO = { cons: (a, b) => b.score - a.score, yld: (a, b) => b.ytm - a.ytm, vol: (a, b) => a.T - b.T, r1y: (a, b) => b.ytm - a.ytm, ter: (a, b) => b.score - a.score, star: (a, b) => b.score - a.score };
    out.sort(SO[sort] || SO.cons); return (c.rec[key] = out);
  };

  /* ---- Dividendi e rendita ---- */
  // universo: ETF a distribuzione, azioni che pagano, obbligazioni
  R.income = function (G) {
    const w = G.w, c = cache(w); if (c.inc) return c.inc; const out = [];
    for (const f of w.funds) { if (!f.dist || !G.tradable(f.gid)) continue; const y = R.yieldOf(w, f.gid), p = R.perf(w, f.gid); out.push({ g: f.gid, t: 'etf', y, q: f.dist, vol: p.vol, r1y: p.r1y === null ? p.ann : p.r1y, name: w.A[f.gid].name, sub: M.fundKind(f) }); }
    const caps = []; for (let g = 0; g < M.NS; g++) if (w.alive[g]) caps.push(w.capM(g)); const mc = med(caps);
    for (let g = 0; g < M.NS; g++) { if (!w.alive[g] || !G.tradable(g)) continue; const y = yieldOfInst(w, g); if (y < .01 || w.capM(g) < mc * .6) continue; out.push({ g, t: 'az', y, q: 4, vol: 0, r1y: w.ret(g, 252), name: w.A[g].name, sub: M.SECT[w.sec[g]].n + ' · ' + M.REG[w.reg_[g]].n }); }
    for (const b of w.bonds) { const g = b.gid; if (b.bill || b.def || !G.tradable(g) || !w.A[g]) continue; const y = yieldOfInst(w, g); if (y < .005) continue; out.push({ g, t: 'ob', y, q: 365, vol: 0, r1y: 0, name: w.A[g].name, sub: (b.corp >= 0 ? 'Rating ' + b.rat + (b.rat === 'CCC' || b.rat === 'B' ? ' ⚠ rischio default alto' : '') : M.CT[b.ct].n) + ' · scad. ' + F.n1(b.T) + ' anni', rat: b.rat || null, T: b.T }); }
    return (c.inc = out);
  };
  R.incomeList = function (G, o) {
    let L = R.income(G); if (o.typ && o.typ !== 'all') L = L.filter(x => x.t === o.typ);
    if (o.freq && o.freq !== 'all') L = L.filter(x => o.freq === 'm' ? (x.q === 12 || x.q === 365) : o.freq === 'q' ? x.q === 4 : o.freq === 's' ? x.q === 2 : x.q === 1);
    if (o.exc !== undefined && +o.exc >= 0) L = L.filter(x => x.t === 'az' && x.g < M.NS && G.w.exch[x.g] === +o.exc); if (o.cap) L = L.filter(x => x.t === 'az' && x.g < M.NS && M.capOk(G.w.capM(x.g), o.cap)); if (o.min) L = L.filter(x => x.y >= o.min / 100); const q = (o.q || '').trim().toLowerCase(); if (q) L = L.filter(x => x.name.toLowerCase().includes(q));
    return L.slice().sort((a, b) => b.y - a.y);
  };
  // costruttore di rendita: propone un mix di strumenti reali a distribuzione
  R.PROF = { pru: ['Prudente', [['Governativi', .5, 'govd'], ['Societarie', .35, 'cord'], ['Dividendi', .15, 'divd']]], bil: ['Equilibrato', [['Obbligazioni', .35, 'cord'], ['Multi-asset', .3, 'multi'], ['Dividendi', .35, 'divd']]], din: ['Dinamico', [['High yield', .25, 'hyd'], ['Multi-asset', .25, 'multi'], ['Dividendi', .5, 'divd']]] };
  R.buildIncome = function (G, target, prof) {
    const w = G.w, fn = { govd: f => f.rule && f.rule.cls === 'b' && !f.rule.corp, cord: f => f.rule && f.rule.cls === 'b' && f.rule.corp && !f.rule.hy, hyd: f => f.rule && f.rule.cls === 'b' && f.rule.corp && f.rule.hy, multi: f => f.rule && f.rule.mix, divd: f => f.rule && !f.rule.mix && f.rule.cls !== 'b' && /Dividend|Alti|Mondo|Nord America|Europa|Italia/.test(f.name) };
    const P = R.PROF[prof] || R.PROF.bil, slices = []; let tw = 0, ty = 0;
    for (const [lab, wt, k] of P[1]) {
      const cand = w.funds.filter(f => f.dist && G.tradable(f.gid) && fn[k](f)).map(f => { const y = R.yieldOf(w, f.gid), p = R.perf(w, f.gid); return { f, y, sh: p.sh, vol: p.vol, q: f.dist }; });
      if (!cand.length) continue; cand.sort((a, b) => (b.y * 4 + (b.sh || 0) * .01 + (b.q >= 12 ? .004 : 0)) - (a.y * 4 + (a.sh || 0) * .01 + (a.q >= 12 ? .004 : 0))); const best = cand[0];
      slices.push({ lab, w: wt, g: best.f.gid, name: w.A[best.f.gid].name, y: best.y, q: best.q, nxt: R.nextPay(w, best.f.gid) }); tw += wt; ty += wt * best.y;
    }
    if (!slices.length) return null; for (const s of slices) s.w /= tw; const y = slices.reduce((s, x) => s + x.w * x.y, 0), net = y * (1 - .26);
    const K = net > 0 ? target * 12 / net : 0; const months = new Array(12).fill(0);
    for (const s of slices) { const per = K * s.w * s.y * (1 - .26), q = s.q; if (q === 12) for (let m = 0; m < 12; m++) months[m] += per / 12; else { const dper = Math.round(252 / q); let o = s.nxt || dper; while (o < 252) { months[Math.min(11, Math.floor(o / 21))] += per / q; o += dper; } } }
    return { slices, y, net, K, months };
  };
  return R;
})();

