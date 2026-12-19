// Criptovalute personali: lancio, dinamica, rug pull, stablecoin, patrimonio coerente, salvataggio identico. Uso: MODE=full node tests/t6_crypto.js
const M = require('./lib.js'); const full = process.env.MODE === 'full'; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ERRORE:', m); } };
const G = new M.Game({ seed: 9, level: 2, ext: 40, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 6e6;
const nw0 = G.nw().total;
const a = G.tokCreate({ kind: 'tok', name: 'Test Uno', tk: 'TUNO', S: 1e8, p0: .5, liq: 150000, sale: .1, dev: 1, aud: true, mkt: 20000 }); ok(a.ok, 'token non creato ' + JSON.stringify(a));
ok(M.cls(a.gid) === 'x', 'classe non cripto'); ok(a.gid >= M.RANGE.X[0] + 20 && a.gid < M.RANGE.X[1], 'gid fuori dall\'intervallo cripto');
const b = G.tokCreate({ kind: 'stb', name: 'Test Stab', tk: 'TSTB', res0: 300000, rho: .97, mkt: 0 }); ok(b.ok, 'stablecoin non creata');
const dup = G.tokCreate({ kind: 'tok', name: 'Doppia', tk: 'TUNO', S: 1e8, p0: .5, liq: 150000, sale: 0, dev: 0 }); ok(!dup.ok, 'sigla duplicata accettata');
ok(!G.tokCreate({ kind: 'tok', name: 'Povero', tk: 'POVR', S: 1e8, p0: .5, liq: 99e6, sale: 0, dev: 0 }).ok, 'lancio senza soldi accettato');
const nw1 = G.nw().total; ok(Math.abs(nw1 - nw0) < 700000, 'patrimonio cambiato troppo al lancio: ' + Math.round(nw1 - nw0));
const days = +process.env.DAYS || (full ? 600 : 150);
for (let d = 0; d < days; d++) { G.advance(1); for (const t of G.p.tokens) { const P = G.w.PX[t.gid]; if (!(P > 0) || !isFinite(P)) { ok(false, 'prezzo non valido ' + t.tk + ' giorno ' + G.w.day); d = days; break; } if (t.kind === 'tok') ok(t.R > 0 && t.T > 0 && isFinite(t.R * t.T), 'pool non valido'); else ok(isFinite(t.res) && isFinite(t.U) && t.U >= 0, 'stablecoin non valida'); } }
const ta = G.tokOf(a.gid), tb = G.tokOf(b.gid);
console.log('  token', G.w.PX[a.gid].toFixed(3), 'H', ta.H.toFixed(2), '| stablecoin U', Math.round(tb.U), 'copertura', (tb.res / Math.max(1, tb.U)).toFixed(2), 'prezzo', tb.pst.toFixed(3));
// scambi e slippage: comprare 10% del pool costa più del prezzo; vendere tutto il pacchetto crolla il prezzo
const px0 = G.w.PX[a.gid], q = G.quote(a.gid, ta.T * .1); ok(q.pe > px0 * 1.1, 'slippage di acquisto troppo basso'); const buy = G.order(a.gid, 1000); ok(buy.ok, 'acquisto fallito'); ok(G.w.PX[a.gid] >= px0, 'il prezzo non sale dopo un acquisto');
const mine = G.p.pos[a.gid].q; const pxS = G.w.PX[a.gid]; const sell = G.order(a.gid, -Math.floor(mine * .3)); ok(sell.ok, 'vendita fallita'); ok(G.w.PX[a.gid] < pxS * .5, 'vendere 30% delle monete non ha fatto crollare il prezzo'); ok(!!ta.flag, 'rug pull non rilevato');
ok(!G.tokCreate({ kind: 'tok', name: 'Dopo Truffa', tk: 'DOPO', S: 1e8, p0: .5, liq: 150000, sale: 0, dev: 0 }).ok, 'lancio permesso durante il blocco');
ok(!G.canShort(a.gid), 'short consentito su cripto proprie');
// stablecoin: azioni
ok(G.stbRho(b.t.id, .99).ok, 'cambio riserva fallito'); ok(G.stbReserve(b.t.id, 10000).ok, 'versamento riserva fallito'); ok(G.stbPause(b.t.id).ok, 'pausa fallita');
// salvataggio e ricarico: stesso prezzo, stesso stato, stessa evoluzione
if (full) {
  const js = G.serialize(), H = M.Game.load(js), f = (X, g) => X.w.PX[g].toPrecision(8);
  ok(f(G, a.gid) === f(H, a.gid) && f(G, b.gid) === f(H, b.gid), 'prezzi diversi dopo il caricamento');
  ok(Math.round(G.nw().total) === Math.round(H.nw().total), 'patrimonio diverso dopo il caricamento');
  for (let i = 0; i < 40; i++) { G.advance(1); H.advance(1); const diff = []; if (f(G, a.gid) !== f(H, a.gid)) diff.push('token'); if (f(G, b.gid) !== f(H, b.gid)) diff.push('stable'); if (f(G, G.w.E_WORLD) !== f(H, H.w.E_WORLD)) diff.push('mondo'); if (Math.round(G.p.cash) !== Math.round(H.p.cash)) diff.push('cassa ' + Math.round(G.p.cash) + ' vs ' + Math.round(H.p.cash)); if (diff.length) { console.log('  prima divergenza al giorno +' + (i + 1) + ': ' + diff.join(', ')); break; } }
  ok(f(G, a.gid) === f(H, a.gid) && f(G, b.gid) === f(H, b.gid) && f(G, G.w.E_WORLD) === f(H, H.w.E_WORLD), 'evoluzione diversa dopo il caricamento');
  ok(Math.round(G.p.cash) === Math.round(H.p.cash), 'cassa diversa dopo il caricamento');
}
console.log(bad ? '  cripto: ERRORI ' + bad : '  cripto: ok'); process.exit(bad ? 1 : 0);
