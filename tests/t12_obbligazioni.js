// Obbligazioni societarie del giocatore: emissione, domanda, prezzo, cedole, rimborso, default, salvataggio. Uso: node tests/t12_obbligazioni.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  ERRORE:', m); } };
const run = (G, n) => { for (let d = 0; d < n; d++) G.advance(1); };
const mk = () => { const G = new M.Game({ seed: 4, level: 2, ext: 41, cap: 2000000, years: 10, sz: .22 }, false); G.p.cash = 5e7; const r = G.createCompany(0, 'Alfa Srl', 0); ok(r.ok, 'società non creata'); const c = r.c; run(G, 30); c.book = c.book0 = 4e6; c.cash = 2e6; G.refreshCompany(c); return { G, c }; };
{ const { G, c } = mk(); const w = G.w; const q = G.pbQuote(c, 1e6, 5, 0); ok(q.yF > 1 && q.yF < 20, 'rendimento di mercato implausibile ' + q.yF);
  const lowq = G.pbQuote(c, 1e6, 5, q.fair - 1.5), hi = G.pbQuote(c, 1e6, 5, q.fair); ok(hi.placed >= 1e6 - 1, 'a cedola di mercato non colloca tutto: ' + hi.placed); ok(lowq.placed < hi.placed, 'cedola bassa non riduce il collocamento');
  ok(!G.pbIssue(c.id, { face: 1e6, tn: 5, cpn: Math.max(.25, q.fair - 6) }).ok, 'emissione senza domanda accettata'); ok(!G.pbIssue(c.id, { face: 3e4, tn: 5, cpn: 5 }).ok, 'importo sotto il minimo accettato'); { const qs = G.pbQuote(c, 6e4, 5, G.pbQuote(c, 6e4, 5, 0).fair); ok(qs.placed >= 6e4 - 1 && qs.fee < 6e4 * .15, 'emissione piccola: costi sproporzionati ' + qs.fee); const qb = G.pbQuote(c, 1e6, 5, q.fair); ok(Math.abs(qb.fee - (qb.placed * .01 + 15000)) < 1, 'spese legali da 1 mln cambiate'); }; ok(!G.pbIssue(c.id, { face: 9e8, tn: 5, cpn: 5 }).ok, 'importo oltre la capacità accettato');
  const cash0 = c.cash, debt0 = c.debt, r = G.pbIssue(c.id, { face: 1e6, tn: 5, cpn: q.fair }); ok(r.ok, 'emissione rifiutata ' + r.msg);
  ok(Math.abs(c.debt - debt0 - r.placed) < 1, 'debito non aumentato'); ok(Math.abs(c.cash - cash0 - (r.placed - r.fee)) < 1, 'cassa non aggiornata'); ok(c.bd === r.placed && c.bdc > 0, 'bd/bdc non sincronizzati');
  ok(M.cls(r.gid) === 'b', 'classe non obbligazione'); ok(w.PX[r.gid] > 95 && w.PX[r.gid] < 105, 'prezzo iniziale fuori da 100: ' + w.PX[r.gid]); ok(w.bondOf(r.gid) === r.b, 'bondOf non restituisce il titolo');
  const m = G.companyMetrics(c); ok(m.interest >= c.bdc / 12 - 1, 'cedole non nel conto economico'); ok(!G.sellCompany(c).ok, 'vendita con bond in circolazione consentita');
  const big = G.withdrawCo(c, c.cash); ok(!big.ok, 'prelievo totale con bond consentito');
  run(G, 300); let lo = 1e9, hi2 = 0; for (let d = 0; d < 252; d++) { G.advance(1); lo = Math.min(lo, w.PX[r.gid]); hi2 = Math.max(hi2, w.PX[r.gid]); } ok(lo > 40 && hi2 < 140 && isFinite(lo), 'prezzo fuori scala ' + lo + ' ' + hi2);
  // acquisto e vendita da parte del giocatore, riacquisto della società
  const b = G.order(r.gid, 100, true); ok(b.ok, 'acquisto del giocatore fallito ' + (b.msg || '')); const bb = G.pbBuyback(r.b.id, 1000); ok(bb.ok, 'riacquisto fallito ' + (bb.msg || '')); }
// scadenza con rimborso
{ const { G, c } = mk(); const q = G.pbQuote(c, 1e6, 3, 0), r = G.pbIssue(c.id, { face: 1e6, tn: 3, cpn: q.fair }); ok(r.ok, 'emissione'); G.order(r.gid, 50, true);
  for (let d = 0; d < 3 * 252 + 5; d++) { G.advance(1); if (c.cash < 3e6) c.cash = 3e6; } ok(r.b.done === 1 && c.bd === 0, 'non rimborsata alla scadenza'); ok(!G.p.pos[r.gid], 'posizione non rimborsata'); ok(c.debt < 1, 'debito residuo ' + c.debt); }
// default: cassa negativa
{ const { G, c } = mk(); const q = G.pbQuote(c, 1e6, 5, 0), r = G.pbIssue(c.id, { face: 1e6, tn: 5, cpn: q.fair }); G.order(r.gid, 200, true); const cs0 = G.cscore();
  for (let d = 0; d < 80 && !r.b.def; d++) { G.advance(1); c.cash = -2e6; } ok(r.b.def === 1, 'nessun default con cassa negativa'); ok(!G.p.companies.includes(c), 'società non perduta'); ok(G.cscore() < cs0, 'merito di credito invariato'); ok(G.p.pbBan > G.w.day, 'nessun blocco alle emissioni');
  ok(G.w.PX[r.gid] > 5 && G.w.PX[r.gid] < 80, 'prezzo dopo il default ' + G.w.PX[r.gid]); const { c: c2 } = (() => { const c2 = G.p.companies[0]; return { c: c2 }; })(); }
// salvataggio e ricarico: stessi prezzi e stessa evoluzione
{ const { G, c } = mk(); const q = G.pbQuote(c, 1e6, 5, 0), r = G.pbIssue(c.id, { face: 1e6, tn: 5, cpn: q.fair }); G.order(r.gid, 100, true); run(G, 120);
  const H = M.Game.load(G.serialize()); const f = (X) => X.w.PX[r.gid].toPrecision(7); ok(f(G) === f(H), 'prezzo diverso dopo il ricarico ' + f(G) + ' ' + f(H)); ok(H.pbOf(r.gid) && H.w.bondOf(r.gid) === H.pbOf(r.gid), 'titolo non registrato dopo il ricarico');
  for (let i = 0; i < 90; i++) { G.advance(1); H.advance(1); } ok(f(G) === f(H), 'evoluzione diversa dopo il ricarico ' + f(G) + ' ' + f(H)); ok(Math.round(G.nw().total) === Math.round(H.nw().total), 'patrimonio diverso dopo il ricarico');
  ok(JSON.stringify(G.w.rng.s) === JSON.stringify(H.w.rng.s), 'rng del mondo diverso'); }
{ const { G, c } = mk(); const qs = G.pbQuote(c, 6e4, 3, G.pbQuote(c, 6e4, 3, 0).fair); const rs = G.pbIssue(c.id, { face: 6e4, tn: 3, cpn: qs.fair }); ok(rs.ok, 'emissione da 60k rifiutata ' + (rs.msg || '')); console.log('  emissione piccola ok', rs.ok, rs.placed, Math.round(rs.fee || 0)); if (bad) process.exitCode = 1; }
console.log(bad ? '  obbligazioni: ERRORI ' + bad : '  obbligazioni: ok'); process.exit(bad ? 1 : 0);

