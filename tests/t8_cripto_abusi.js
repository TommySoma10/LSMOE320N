// Cripto personali: nessuno sfruttamento del patrimonio (punti 1-4 della revisione). Uso: node tests/t8_cripto_abusi.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ERRORE:', m); } };
const mk = () => { const G = new M.Game({ seed: 9, level: 2, ext: 40, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 3e7; return G; };
const T = { kind: 'tok', name: 'Test Uno', tk: 'TUNO', S: 1e9, p0: 1, liq: 5e6, sale: .1, dev: 1, aud: false, mkt: 0 };
// 1. patrimonio al lancio e dopo il ritiro della liquidità
{ const G = mk(); const n0 = G.nw().total; const r = G.tokCreate(T); ok(r.ok, 'lancio fallito');
  const fixed = M.TOK_DEV[1].cost + M.TOK_LEGAL, n1 = G.nw().total, raised = r.t.ico.raised;
  ok(n1 <= n0 - fixed + raised + 1, 'patrimonio gonfiato al lancio: ' + Math.round(n1 - n0) + ' (costi ' + fixed + ', raccolti ' + Math.round(raised) + ')');
  G.advance(1); const rm = G.tokLiqRemove(r.t.id, .95); ok(rm.ok, 'ritiro fallito');
  const q = G.p.pos[r.gid]; if (q && q.q > 0) G.order(r.gid, -q.q, true);
  const n2 = G.nw().total; ok(n2 >= n1 - .12 * 5e6 - 2e5, 'patrimonio crolla dopo ritiro e vendita: ' + Math.round(n2 - n1)); }
// 2. credito lombard e margine non crescono lanciando un token
{ const G = mk(); const s0 = G.loanSec(), e0 = G.equity(), g0 = G.gross(); const r = G.tokCreate({ ...T, liq: 1e6 });
  ok(Math.abs(G.loanSec() - s0) < 1, 'loanSec aumentata: ' + Math.round(G.loanSec() - s0));
  ok(G.equity() <= e0 + 1, 'equity aumentata: ' + Math.round(G.equity() - e0)); ok(G.gross() <= g0 + 1, 'esposizione aumentata'); }
// 3. stablecoin: riserva abbassata + crollo deve finire peggio della strategia onesta
{ const run = (cheat) => { const G = mk(); const r = G.tokCreate({ kind: 'stb', name: 'Stab Uno', tk: 'STBU', res0: 5e5, rho: 1, mkt: 1e6 }); ok(r.ok, 'stable non creata');
    for (let d = 0; d < 240; d++) G.advance(1);
    if (cheat) G.stbRho(r.t.id, .2); for (let d = 0; d < 360; d++) G.advance(1);
    return { nw: G.nw().total, col: !!r.t.collapsed }; };
  const h = run(false), c = run(true); ok(c.col, 'la strategia furba non è collassata'); ok(c.nw < h.nw, 'collasso voluto conviene: ' + Math.round(c.nw) + ' contro ' + Math.round(h.nw)); }
// 4. offerta iniziale: la raccolta aggiuntiva è sempre inferiore al marketing
{ let r0 = null; for (const m of [0, 1e5, 1e6, 5e6, 1e7]) { const G = mk(); const n0 = G.nw().total; const r = G.tokCreate({ ...T, S: 1e12, p0: .01, liq: 1e5, sale: .5, mkt: m }); ok(r.ok, 'lancio fallito ' + m);
    const rs = r.t.ico.raised; if (m === 0) r0 = rs; else ok(rs - r0 < m * .6, 'raccolta aggiuntiva troppo alta con marketing ' + m + ': ' + Math.round(rs - r0));
    if (m >= 1e6) ok(G.nw().total < n0, 'patrimonio sale lanciando con marketing ' + m); } }
console.log(bad ? '  abusi cripto: ERRORI ' + bad : '  abusi cripto: ok'); process.exit(bad ? 1 : 0);
