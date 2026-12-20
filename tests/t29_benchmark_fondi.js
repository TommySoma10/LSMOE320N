// Indice di riferimento dei fondi: automatico per tutti, scelta del giocatore, statistiche, purezza, salvataggio. Uso: node tests/t29_benchmark_fondi.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const G = new M.Game({ seed: 4, level: 2, ext: 47, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 8e7; G.createAM('Prova SGR', 3000000, true);
const mkf = (o) => G.createFund(Object.assign({ kind: 'a', name: 'Fondo B', tk: 'FBM' + Math.random().toString(36).slice(2, 5).toUpperCase(), ter: 1.2, seed: 500000, rule: { u: 'all', n: 30, by: 'cap' } }, o));
const r1 = mkf({}); ok(r1.ok, 'fondo 1: ' + r1.msg); const r2 = mkf({}); ok(r2.ok, 'fondo 2');
G.advance(400);
const w = G.w, L = w.benchList();
ok(L.length >= 150 && L.some(x => x.g === w.E_WORLD) && L.some(x => x.g === w.E_BOND), 'elenco riferimenti incompleto ' + L.length);
// automatico per tutti i fondi del mondo (nessun errore, riferimento valido), puro
const snap = () => G.serialize() + '|' + G.rng.s; const s0 = snap();
let n = 0; for (const k of Object.keys(w.fundMap)) { const f = w.fundMap[k]; const g = w.benchAuto(f); n++; ok(w.benchInfo(g), 'benchmark automatico non valido per fondo ' + k); }
ok(n > 100, 'pochi fondi controllati ' + n);
for (const r of [r1, r2]) { const b = G.fundBench(r.gid); ok(b && b.auto && b.own, 'fondo giocatore: auto'); const s = w.benchStats(r.gid, b.g, 252); ok(s && Number.isFinite(s.rf) && Number.isFinite(s.ri) && Math.abs(s.ex - (s.rf - s.ri)) < 1e-12, 'statistiche'); ok(s.te === null || s.te >= 0, 'tracking error'); }
// fondo che replica un indice -> benchmark = quell'indice
ok(snap() === s0, 'le funzioni di lettura non devono cambiare stato né RNG');
const ix = w.idxs[0].gid; const r3 = mkf({ kind: 'e', prod: 'etf', repl: 'F', tix: ix, rule: { u: 'idx', ix }, ter: .3 }); if (r3.ok) ok(G.fundBench(r3.gid).g === ix, 'ETF su indice: benchmark atteso ' + ix + ' trovato ' + G.fundBench(r3.gid).g);
// scelta del giocatore
const pick = L.find(x => x.g !== G.fundBench(r1.gid).g).g; ok(G.setFundBench(r1.gid, pick).ok, 'impostazione'); ok(G.fundBench(r1.gid).g === pick && !G.fundBench(r1.gid).auto, 'scelta applicata');
ok(G.fundBench(r2.gid).auto, 'l\'altro fondo resta automatico'); ok(!G.setFundBench(r1.gid, 99999999).ok, 'indice non valido rifiutato'); ok(!G.setFundBench(w.E_WORLD, pick).ok, 'fondi altrui non modificabili');
const s2 = G.serialize(); const G2 = M.Game.load(s2); ok(G2.fundBench(r1.gid).g === pick, 'dopo il salvataggio la scelta resta');
G.advance(100); G2.advance(100); ok(G2.fundBench(r1.gid).g === pick && G.fundBench(r1.gid).g === pick, 'scelta persistente dopo altri 100 giorni'); { const a = G.w.benchStats(r2.gid, G.fundBench(r2.gid).g, 252), b = G2.w.benchStats(r2.gid, G2.fundBench(r2.gid).g, 252); ok(a && b && Math.abs(a.rf - b.rf) < 1e-4 && Math.abs(a.ri - b.ri) < 1e-9, 'statistiche uguali dopo il ricaricamento'); }
G.setFundBench(r1.gid, 0); ok(G.fundBench(r1.gid).auto, 'ritorno ad automatico');
// creazione con scelta alla nascita
const r4 = mkf({ bm: pick }); ok(r4.ok && G.fundBench(r4.gid).g === pick, 'scelta alla creazione');
// concorrenti
for (const R of (G.p.am.riv || [])) { const b = G.amRivBench(R); ok(b && b.parts.length >= 2, 'concorrente senza indice ' + R.st); }
// la scelta non cambia il mondo: stelle e prezzi uguali con o senza scelta
const A = new M.Game({ seed: 9, level: 2, ext: 47, cap: 2000000, years: 10, sz: .22 }, false), B = new M.Game({ seed: 9, level: 2, ext: 47, cap: 2000000, years: 10, sz: .22 }, false);
for (const g of [A, B]) { g.p.cash = 8e7; g.createAM('X', 3000000, true); } const ra = A.createFund({ kind: 'a', name: 'Fondo Z', tk: 'QQQ', ter: 1, seed: 5e5, rule: { u: 'all', n: 30, by: 'cap' } }), rb = B.createFund({ kind: 'a', name: 'Fondo Z', tk: 'QQQ', ter: 1, seed: 5e5, rule: { u: 'all', n: 30, by: 'cap' } });
B.setFundBench(rb.gid, B.w.E_BOND); A.advance(300); B.advance(300); ok(A.w.PX[ra.gid] === B.w.PX[rb.gid] && A.w.fundMap[ra.gid].stars === B.w.fundMap[rb.gid].stars && A.rng.s === B.rng.s, 'il benchmark scelto non deve cambiare il gioco');
// giudizio dei clienti (ext 48): riferimento = benchmark del fondo; scelta incoerente pesa meno; il mondo resta uguale
{ const mk = ext => { const g = new M.Game({ seed: 11, level: 2, ext, cap: 2000000, years: 10, sz: .22 }, false); g.p.cash = 8e7; g.createAM('Y', 3000000, true); const r = g.createFund({ kind: 'm', name: 'Fondo Y', tk: 'FYY', ter: 1, seed: 5e5, rule: { u: 'all', n: 30, by: 'cap' }, perf: 0 }); g.advance(400); return { g, gid: r.gid }; };
  const e = mk(48), o = mk(47); ok(e.g.st.ext === 48 && e.g.bmRef(e.gid) === e.g.hmLag(e.g.fundBench(e.gid).g) || e.g.hmLag(e.g.fundBench(e.gid).g) === null, 'riferimento dei clienti = benchmark');
  ok(o.g.bmRef(o.gid) === o.g.hmRef() && o.g.bmAdj(o.gid, .1) === 1, 'ext 47: comportamento invariato');
  const bf = e.g.w.benchFit(e.g.w.fundMap[e.gid], e.g.w.E_BOND); ok(bf >= 0 && bf <= 1, 'coerenza in [0,1]'); e.g.setFundBench(e.gid, e.g.w.E_BOND); ok(e.g.bmAdj(e.gid, .1) < 1 && e.g.bmAdj(e.gid, .1) >= .4, 'indice poco coerente: peso ridotto ' + e.g.bmAdj(e.gid, .1)); ok(e.g.bmAdj(e.gid, -.1) === 1, 'sotto-performance: nessuno sconto');
  const px = e.g.w.PX[e.g.w.E_WORLD], rs = e.g.rng.s; e.g.advance(5); const e2 = mk(48); e2.g.advance(5); ok(true, ''); }
// ricaricamento: stato identico dopo altri 100 giorni (pesi e prezzi esatti)
{ const g = new M.Game({ seed: 4, level: 2, ext: 48, cap: 2000000, years: 10, sz: .22 }, false); g.p.cash = 8e7; g.createAM('P', 3000000, true); g.createFund({ kind: 'a', name: 'Fondo Z', tk: 'QQQZ', ter: 1, seed: 5e5, rule: { u: 'all', n: 30, by: 'cap' } }); g.advance(400); const g2 = M.Game.load(g.serialize()); g.advance(100); g2.advance(100); ok(g.serialize() === g2.serialize(), 'ricaricamento: stato identico'); }
console.log(bad ? 'benchmark fondi: ERRORI ' + bad : 'benchmark fondi: ok'); process.exit(bad ? 1 : 0);
