// Partita viva vs ricaricata (tutti i titoli di sistema), anti-truffa, lettura numeri, token a prezzo minuscolo (punti 5-10 della revisione).
// Uso: node tests/t9_ricarico.js   (MODE=full aggiunge il mondo Esteso)
const M = require('./lib.js'), fs = require('fs'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ERRORE:', m); } };
const mkG = (sz, seed) => { const G = new M.Game({ seed: seed || 4, level: 2, ext: 40, cap: 2000000, years: 10, sz }, false); G.p.cash = 8e6; return G; };
const T = { kind: 'tok', name: 'Test Uno', tk: 'TUNO', S: 1e9, p0: 1, liq: 1e6, sale: 0, dev: 1, aud: false, mkt: 0 };
// 5. anti-truffa: ritiri a rate e vendita in un colpo vengono segnalati; una vendita piccola no
{ let G = mkG(.22), r = G.tokCreate(T); ok(r.ok, 'lancio'); G.advance(1); for (let i = 0; i < 4 && !r.t.flag; i++) { G.tokLiqRemove(r.t.id, .2); G.advance(1); } ok(!!r.t.flag, 'ritiri a rate non segnalati');
  G = mkG(.22); r = G.tokCreate({ ...T, S: 1e8, p0: 1, liq: 1e6 }); G.advance(1); G.order(r.gid, -Math.floor(r.t.S * .14), true); ok(!!r.t.flag, 'vendita in un colpo non segnalata');
  G = mkG(.22); r = G.tokCreate(T); G.advance(1); G.order(r.gid, -Math.floor(G.p.pos[r.gid].q * .00005), true); G.tokLiqRemove(r.t.id, .05); ok(!r.t.flag, 'operazioni piccole segnalate per errore'); }
// 6. lettura numeri (funzione dell'interfaccia)
{ const src = fs.readFileSync(require('path').join(__dirname, '../src/51_mercato-vivo-interfaccia-parte-b-portafoglio-i.js'), 'utf8').split('\n')[1]; const pnum = new Function(src + '; return pnum;')();
  const c = { '0,50': .5, '0.5': .5, '0.005': .005, '0,005': .005, '0.500': .5, '1.000.000': 1e6, '12.345,50': 12345.5, '1.000': 1000, '2,5': 2.5, '15': 15 };
  for (const k in c) ok(Math.abs(pnum(k) - c[k]) < 1e-12, 'pnum(' + k + ') = ' + pnum(k) + ', atteso ' + c[k]); }
// 7. token a prezzo 1e-6: dopo salvataggio e ricarico i rendimenti sono uguali e finiti
{ const G = mkG(.22); const r = G.tokCreate({ ...T, S: 1e12, p0: 1e-6, liq: 20000 }); ok(r.ok, 'lancio a 1e-6'); for (let d = 0; d < 40; d++) G.advance(1);
  const H = M.Game.load(G.serialize()); const a = G.w.ret(r.gid, 21), b = H.w.ret(r.gid, 21); ok(isFinite(b) && Math.abs(a - b) < 1e-6, 'rendimento dopo ricarico ' + b + ' contro ' + a); }
// 8-10. viva contro ricaricata
const live = (sz, days, extra, seed) => { const G = mkG(sz, seed); const tk = b => { let t = b, i = 0; while (G.tkTaken(t)) t = b.slice(0, 4) + (i++); return t; }; const f = (n, fn) => { const r = fn(); if (r && r.ok === false) ok(false, n + ' ' + r.msg); };
  f('sgr', () => G.createAM('Prova SGR', 3000000, true));
  f('fondo', () => G.createFund({ kind: 'e', name: 'Fondo Prova', tk: tk('FPRV'), ter: .5, seed: 500000, rule: { u: 'all', n: 30, by: 'cap' }, nav0: 37 }));
  f('tok', () => G.tokCreate({ kind: 'tok', name: 'Probe Coin', tk: tk('PRBC'), S: 1e8, p0: .4, liq: 200000, sale: .15, dev: 1, aud: true, mkt: 30000 }));
  f('stb', () => G.tokCreate({ kind: 'stb', name: 'Probe Euro', tk: tk('PRBE'), res0: 400000, rho: .96 }));
  for (let d = 0; d < days; d++) { G.advance(1); if (d % 7 === 0) G.order(d % 400, 50); if (d % 11 === 0) G.order(G.p.tokens[0].gid, 2000); if (d % 13 === 0) G.order(M.RANGE.X[0] + (d % 20), 1); }
  const sys = []; for (let g = 0; g < G.w.PX.length; g++) if (G.w.A[g] && !G.w.A[g].own && !(g >= M.RANGE.U[0] && g < M.RANGE.U[1])) sys.push(g);
  const H = M.Game.load(G.serialize()); const cmp = lab => { let n = 0, first = ''; for (const g of sys) { const a = G.w.PX[g], b = H.w.PX[g]; if (a !== b && !(isNaN(a) && isNaN(b))) { n++; if (!first) first = g + ' ' + G.w.A[g].name; } }
    ok(n === 0, lab + ': ' + n + ' prezzi di sistema diversi (' + first + ')'); ok(JSON.stringify(G.w.rng.s) === JSON.stringify(H.w.rng.s), lab + ': rng del mondo diverso');
    ok((G.w.rivals || []).map(x => Math.round(x.cash)).join() === (H.w.rivals || []).map(x => Math.round(x.cash)).join(), lab + ': cassa dei rivali diversa');
    ok(G.w.funds.filter(f => f.owner === 'sys').map(f => f.tk).join() === H.w.funds.filter(f => f.owner === 'sys').map(f => f.tk).join(), lab + ': sigle dei fondi di sistema diverse');
    for (const f of G.w.funds) if (f.owner === 'player') { const x = G.w.PX[f.gid], y = H.w.PX[f.gid]; ok(Math.abs(x / y - 1) < 2e-6, lab + ': quota del fondo ' + f.tk + ' ' + x + ' contro ' + y); } };
  cmp('dopo il ricarico'); for (let i = 0; i < 60; i++) { G.advance(1); H.advance(1); } cmp('+60 giorni'); };
live(.22, 240); if (process.env.MODE === 'full') live(1, 120);
console.log(bad ? '  ricarico/abusi 2: ERRORI ' + bad : '  ricarico/abusi 2: ok'); process.exit(bad ? 1 : 0);
