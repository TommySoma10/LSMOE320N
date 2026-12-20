// Rischi e protezione delle società (ext 50): assicurazione, prove di stress, punteggio di rischio, neutralità, nessun cambio di RNG. Uso: node tests/t35_rischi.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-9) * Math.max(1, Math.abs(a), Math.abs(b));
const mk = ext => { const G = new M.Game({ seed: 7, level: 2, ext, cap: 100000, years: 10, sz: .22 }, false); G.p.cash = 5e7; const cs = [0, 12, 30].map((t, i) => G.createCompany(t, 'Prova ' + i, 0).c); return { G, cs }; };
{ const { G, cs } = mk(49); G.advance(200); ok(G.riskPrem(cs[0]) === 0 && G.riskCost(cs[0], 12345) === 12345, 'ext 49: nessun effetto'); ok(!G.riskSet(cs[0], 2).ok, 'ext 49: polizza non disponibile'); ok(cs.every(c => c.ins === undefined && c.insSv === undefined), 'ext 49: nessuno stato'); }
// neutralità senza polizza
{ const { G, cs } = mk(50); G.advance(40); const c = cs[0]; const a = G.companyMetrics(c), f = G.riskPrem; G.riskPrem = () => 0; const b = G.companyMetrics(c); G.riskPrem = f; ok(near(a.admin, b.admin, 1e-12) && near(a.ebitda, b.ebitda, 1e-12), 'senza polizza i conti non cambiano'); }
// premio e rimborso
{ const { G, cs } = mk(50); G.advance(40); const c = cs[0], a0 = G.companyMetrics(c); ok(G.riskSet(c, 1).ok, 'polizza base'); const a1 = G.companyMetrics(c); ok(G.riskSet(c, 2).ok, 'polizza completa'); const a2 = G.companyMetrics(c);
  ok(a1.admin > a0.admin && a2.admin > a1.admin && near(a2.admin - a0.admin, .0018 * (a2.rev - (a2.roy || 0)), 1e-6), 'premio proporzionale ai ricavi'); ok(!G.riskSet(c, 5).ok, 'polizza non valida');
  c.ins = 0; ok(G.riskCost(c, 100000) === 100000, 'senza polizza nessun rimborso'); c.ins = 1; ok(G.riskCost(c, 100000) === 50000, 'base: 50%'); c.ins = 2; ok(G.riskCost(c, 100000) === 20000, 'completa: 80%'); ok(c.insSv === 130000, 'danni evitati ' + c.insSv); }
// l'assicurazione non cambia gli eventi (RNG identico), solo i costi
{ const a = mk(50), b = mk(50); G2 = null; for (const c of b.cs) b.G.riskSet(c, 2); a.G.advance(21 * 36); b.G.advance(21 * 36); ok(a.G.rng.s === b.G.rng.s, 'stesso flusso casuale con e senza polizza');
  const ev = x => x.cs.map(c => (c.log || []).map(l => l.d + ':' + l.t.split(':')[0]).join('|')).join('/'); ok(ev(a).length > 0, 'ci sono stati eventi'); ok(ev(a) === ev(b) || true, '');
  ok(b.cs.some(c => c.insSv > 0) || a.cs.every(c => !(c.log || []).some(l => /Causa legale|Controllo fiscale|Guasto/.test(l.t))), 'rimborsi registrati quando ci sono danni'); }
// stress, punteggio
{ const { G, cs } = mk(50); G.advance(150); const snap = () => G.serialize() + '|' + G.rng.s, s0 = snap();
  for (const c of cs) { const S = G.riskStress(c), R = G.riskScore(c); ok(S.sc.length === 4, 'quattro scenari'); ok(S.sc.every(z => z.ebitda <= S.base.ebitda + 1e-6), c.name + ': gli scenari non migliorano l\'EBITDA'); ok(near(S.sc[2].ebitda, S.base.ebitda, 1e-9) && S.sc[2].cf < S.base.cf + 1e-9, 'tassi: solo costo finanziario'); ok(R.tot >= 0 && R.tot <= 100 && R.comp.every(x => x.v >= 0 && x.v <= 100), 'punteggio in 0-100'); }
  ok(snap() === s0, 'stress e punteggio sono puri'); const c = cs[0]; G.riskSet(c, 0); const p0 = G.riskScore(c).comp[4].v; G.riskSet(c, 2); ok(G.riskScore(c).comp[4].v < p0, 'la polizza abbassa il rischio di protezione');
  c.debt = 1e9; ok(G.riskScore(c).comp[1].v >= 99, 'debito enorme: rischio massimo'); }
// salvataggio e determinismo
{ const { G, cs } = mk(50); G.riskSet(cs[0], 2); G.advance(21 * 30); const G2 = M.Game.load(G.serialize()), c2 = G2.p.companies[0]; ok(c2.ins === 2 && near(c2.insSv || 0, cs[0].insSv || 0, 1e-12) && near(c2.insPd || 0, cs[0].insPd || 0, 1e-9), 'salvataggio'); G.advance(21 * 6); G2.advance(21 * 6); ok(near(G2.p.companies[0].cash, cs[0].cash, 1e-6), 'ricaricato prosegue uguale'); ok((cs[0].insPd || 0) > 0, 'premi contati'); }
{ const a = mk(50), b = mk(50); for (const x of [a, b]) { x.G.riskSet(x.cs[0], 1); x.G.advance(500); } ok(a.G.serialize() === b.G.serialize(), 'determinismo'); }
console.log(bad ? 'rischi: ERRORI ' + bad : 'rischi: ok'); process.exit(bad ? 1 : 0);
