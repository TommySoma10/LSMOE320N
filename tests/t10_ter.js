// Modifica del TER di un fondo esistente: limiti, attesa di 12 mesi, effetto sulla raccolta, salvataggio. Uso: node tests/t10_ter.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ERRORE:', m); } };
const mk = () => { const G = new M.Game({ seed: 4, level: 2, ext: 40, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 8e6; G.createAM('Prova SGR', 3000000, true);
  let tk = 'FTER', i = 0; while (G.tkTaken(tk)) tk = 'FTE' + (i++); const r = G.createFund({ kind: 'a', name: 'Fondo TER', tk, ter: 1.2, seed: 500000, rule: { u: 'all', n: 30, by: 'cap' } }); ok(r && r.ok !== false, 'fondo non creato ' + JSON.stringify(r && r.msg)); return { G, gid: r.gid }; };
const run = (G, n) => { for (let d = 0; d < n; d++) G.advance(1); };
{ const { G, gid } = mk(); const R = G.terRange(gid); run(G, 30);
  ok(!G.fundSetTer(gid, R.min - .3).ok, 'TER sotto il minimo accettato'); ok(!G.fundSetTer(gid, 3).ok, 'TER sopra il massimo accettato'); ok(!G.fundSetTer(gid, 1.2).ok, 'TER invariato accettato');
  const aum0 = G.p.am.fd[gid].aum; const r = G.fundSetTer(gid, 2.0); ok(r.ok, 'rialzo rifiutato ' + r.msg); ok(G.w.fundMap[gid].ter === 2, 'TER non aggiornato'); ok(G.p.am.fd[gid].aum < aum0, 'il rialzo non fa uscire capitali');
  ok(!G.fundSetTer(gid, 1.5).ok && G.terWait(gid) > 0, 'seconda modifica ravvicinata accettata'); run(G, 252); ok(G.terWait(gid) === 0, 'attesa non scaduta'); ok(G.fundSetTer(gid, 1.5).ok, 'modifica dopo 12 mesi rifiutata'); }
{ // ribasso: più raccolta rispetto allo stesso fondo senza modifica
  const A = mk(), B = mk(); run(A.G, 30); run(B.G, 30); ok(B.G.fundSetTer(B.gid, R(B)).ok, 'ribasso rifiutato'); function R(x) { return x.G.terRange(x.gid).min + .2; }
  const f0 = A.G.p.am.fd[A.gid].flows, g0 = B.G.p.am.fd[B.gid].flows; run(A.G, 63); run(B.G, 63);
  ok(B.G.p.am.fd[B.gid].flows - g0 > A.G.p.am.fd[A.gid].flows - f0, 'il ribasso non aumenta la raccolta: ' + Math.round(B.G.p.am.fd[B.gid].flows - g0) + ' contro ' + Math.round(A.G.p.am.fd[A.gid].flows - f0)); }
{ // salvataggio e ricarico
  const { G, gid } = mk(); run(G, 40); G.fundSetTer(gid, 1.9); run(G, 10); const H = M.Game.load(G.serialize());
  ok(H.w.fundMap[gid].ter === 1.9, 'TER non salvato'); ok(H.terWait(gid) === G.terWait(gid), 'attesa diversa dopo il ricarico'); ok(!H.fundSetTer(gid, 1.4).ok, 'blocco di 12 mesi perso al ricarico');
  run(G, 60); run(H, 60); ok(Math.abs(G.w.PX[gid] / H.w.PX[gid] - 1) < 2e-6, 'quota diversa dopo il ricarico'); }
console.log(bad ? '  TER: ERRORI ' + bad : '  TER: ok'); process.exit(bad ? 1 : 0);
