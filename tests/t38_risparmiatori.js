// Fondo monetario e domanda dei risparmiatori per micro-settore (v3.40, ext 51). Uso: node tests/t38_risparmiatori.js
// Tre parti indipendenti (a: monetario e domanda, b: richieste, c: salvataggio) girano insieme; con PART=a|b|c se ne esegue una sola.
if (!process.env.PART) { const cp = require('child_process'); Promise.all(['a', 'b', 'c'].map(p => new Promise(r => { const c = cp.spawn(process.execPath, [__filename], { env: Object.assign({}, process.env, { PART: p }), stdio: 'inherit' }); c.on('exit', x => r(x === 0 ? 0 : 1)); }))).then(v => { const b = v.reduce((x, y) => x + y, 0); console.log(b ? 'risparmiatori: ERRORI in ' + b + ' parti' : 'risparmiatori: ok'); process.exit(b ? 1 : 0); }); return; }
const P = process.env.PART;
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const mk = (seed, ext, o) => { const G = new M.Game({ seed, level: 2, ext, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 9e7; G.createAM('Prova SGR', 2e7, true); G.amMonth2(); Object.assign(G.p.am, { dist: 2, mkt: 40000, staff: 5, rep: 55 }, o || {}); return G; };
let nt = 0; const mkf = (G, o) => { const r = G.createFund(Object.assign({ kind: 'm', prod: 'fc', name: 'Fondo ' + (++nt), tk: 'FR' + (1000 + nt), ter: 1.2, seed: 500000, rule: { u: 'all', n: 30, by: 'cap' } }, o)); ok(r.ok, 'creazione: ' + r.msg); return r.gid; };
if (P === 'a') {
/* 1. regole del monetario */
const mix = (c, r) => ({ mix: [{ w: c, rule: { cash: true } }, { w: 1 - c, rule: r }] }), stB = { cls: 'b', ct: [0, 1, 2, 3], tn: [1, 2] };
ok(M.isMonRule({ cash: true }) && M.isMonRule(mix(.7, stB)) && M.isMonRule({ cls: 'b', ct: [0], tn: [1] }), 'regole monetarie riconosciute');
ok(!M.isMonRule(mix(.2, stB)) && !M.isMonRule(mix(.7, { u: 'all', n: 10 })) && !M.isMonRule({ cls: 'b', tn: [5] }) && !M.isMonRule({ u: 'all' }) && !M.isMonRule(null) && !M.isMonRule(mix(.7, { cls: 'b', corp: 1, tn: [1] })), 'regole non monetarie rifiutate');
const G = mk(4, 51), w = G.w, gm = mkf(G, { rule: { cash: true }, ter: .15 }), gp = mkf(G, { rule: mix(.7, stB), ter: .2 }), gt = mkf(G, { rule: { cls: 'b', ct: [0, 1, 2, 3], tn: [1] }, ter: .1 }), gx = mkf(G, { ter: .1 }), gh = mkf(G, { rule: { cash: true }, ter: .15, prod: 'gs' });
for (const g of [gm, gp, gt]) { ok(w.fundMap[g].mon === 1, 'marcato monetario'); ok(G.terRange(g).min === M.MON_TER.m, 'TER minimo monetario'); }
ok(Math.abs(w.fundMap[gm].ter - .15) < 1e-9 && w.fundMap[gx].ter >= .75 && !w.fundMap[gx].mon && w.fundMap[gh].ter >= .75, 'il costo ridotto vale solo per i monetari');
ok(w.fundMap[gt].mem.length >= 2, 'titoli sotto l\'anno disponibili ' + w.fundMap[gt].mem.length);
const lv = G.createFund({ kind: 'e', name: 'Leva cash', tk: 'LVC', ter: .1, seed: 2e5, rule: { cash: true }, lev: 2 }); ok(!lv.ok || !w.fundMap[lv.gid].mon, 'con la leva non è un monetario');
const px0 = [gm, gp, gt].map(g => w.PX[g]); let ex = 0; for (let i = 0; i < 252; i++) { ex += w.cashRet; G.advance(1); }
[gm, gp, gt].forEach((g, i) => { const r = w.PX[g] / px0[i] - 1, want = ex - w.fundMap[g].ter / 100; ok(Math.abs(r - want) < .012, 'rendimento del monetario ' + r.toFixed(4) + ' atteso circa ' + want.toFixed(4)); ok(Math.abs(w.fundMap[g].alpha) <= .15 + 1e-9, 'alfa piccolissimo ' + w.fundMap[g].alpha); });
{ let mx = 0; for (let i = 0; i < 200; i++) { const v = w.H[gm * M.L + ((w.day - i) % M.L)], q = w.H[gm * M.L + ((w.day - i - 1) % M.L)]; mx = Math.max(mx, Math.abs(v / q - 1)); } ok(mx < .001, 'oscillazione giornaliera quasi nulla ' + mx); }
/* 2. perdita della qualifica */
{ const f = w.fundMap[gp]; f.mem = [0]; f.w = Float64Array.from([.5]); f.cashW = .5; G.monCheck(); ok(!f.mon && f.ter >= .75, 'composizione cambiata: non è più monetario'); }
/* 3. domanda */
const S = G.rtS(); ok(S.h && S.h.length === 44 && S.h.every(h => h >= 4 && h <= 98) && Object.keys(S.c).length === 6, 'calore di 44 micro-settori e 6 tipi');
{ const L = G.rtList(), m = S.h.reduce((s, x) => s + x, 0) / 44; ok(L.length === 44 && L[0].h >= L[43].h && L[0].h - L[43].h > 15, 'graduatoria con differenze ' + L[0].h + ' ' + L[43].h); ok(m > 38 && m < 62, 'media vicina a 50: ' + m); }
{ const s0 = G.serialize() + G.rng.s; G.rtFund(gx); G.rtList(); for (const q of S.rq) { G.rtBest(q); G.rtWhy(gx, q); } ok(G.serialize() + G.rng.s === s0, 'letture senza effetti'); }
{ const h0 = S.h.slice(), d = w.fundMap[gx], k = 27, r0 = G.rtFund(gx).mult; for (let i = 0; i < 44; i++) S.h[i] = 90; const hi = G.rtFund(gx).mult; for (let i = 0; i < 44; i++) S.h[i] = 10; const lo = G.rtFund(gx).mult; ok(hi > r0 && lo < r0 && hi / lo > 1.8, 'il calore sposta la raccolta ' + [lo, r0, hi]); S.h = h0; }
}
if (P === 'b')
/* 4. richieste: arrivano, chi risponde raccoglie, le altre scadono */
{ const H = mk(12, 51, { rep: 80 }), A = H.p.am; mkf(H, {}); let q = null, seen = 0; const kinds = new Set(), subs = new Set(); for (let d = 0; d < 1000 && H.p.am; d++) { H.advance(1); const R = H.rtS().rq.filter(x => !x.end); for (const x of R) if (!x._s) { x._s = 1; seen++; kinds.add(x.t + x.k); if (x.t === 'sub') subs.add(x.s * 4 + x.b); }
    if (!q && R.length && d > 100) { q = R[0]; const g = mkf(H, { kind: q.k, prod: q.k === 'e' ? 'etf' : 'fc', ter: q.ter, rule: M.rtRule(q) }); ok(H.rtWhy(g, q) === '', 'fondo creato su misura adatto: ' + H.rtWhy(g, q)); q._g = g; }
    A.cash = Math.max(A.cash, 5e6); }
  ok(seen >= 6, 'richieste viste ' + seen); ok(subs.size >= 5, 'micro-settori diversi richiesti ' + subs.size); ok(q && q.got > q.size * .5, 'la richiesta servita raccoglie ' + (q && q.got) + '/' + (q && q.size)); ok(H.rtS().ls >= 1, 'quelle senza risposta vanno a un concorrente'); ok(H.rtS().dn >= 1, 'richiesta soddisfatta'); ok(!/NaN|undefined/.test(JSON.stringify(H.rtS())), 'stato pulito'); console.log('  richieste in 4 anni:', seen, 'tipi', [...kinds].join(','), 'micro-settori', subs.size); }
if (P === 'c') {
/* 5. salvataggio identico, ext 50 senza domanda */
{ const A = mk(7, 51), g1 = mkf(A, { rule: { cash: true }, ter: .12 }); mkf(A, { rule: { u: 'flt', rg: [], ct: [], ex: [], sc: [0], sb: [3], n: 20, by: 'cap' } }); A.advance(300); const B = M.Game.load(A.serialize()); ok(B.w.fundMap[g1].mon === 1 && Math.abs(B.w.fundMap[g1].ter - .12) < 1e-9, 'monetario dopo il salvataggio'); A.advance(130); B.advance(130); ok(JSON.stringify(A.p.am.rt) === JSON.stringify(B.p.am.rt), 'domanda identica dopo il ricaricamento'); for (const g of A.p.am.funds) { const x = A.p.am.fd[g].aum, y = B.p.am.fd[g].aum; ok(Math.abs(x / y - 1) < 1e-6, 'patrimonio identico dopo il ricaricamento ' + x + ' ' + y); } }
{ const O = mk(7, 50); mkf(O, {}); O.advance(120); ok(!O.p.am.rt && !O.rtOn(), 'vecchie partite: nessuna domanda per micro-settore'); }
}
if (bad) console.log('  parte ' + P + ': ' + bad + ' errori'); process.exit(bad ? 1 : 0);
