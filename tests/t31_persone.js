// Persone e organizzazione delle società (ext 48): politica salariale, formazione, clima, ricambio, sciopero; neutralità a impostazioni di mercato; purezza; salvataggio. Uso: node tests/t31_persone.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-9) * Math.max(1, Math.abs(a), Math.abs(b));
const mk = ext => { const G = new M.Game({ seed: 7, level: 2, ext, cap: 100000, years: 10, sz: .22 }, false); G.p.cash = 5e7; const cs = [0, 12, 30].map((t, i) => G.createCompany(t, 'Prova ' + i, 0).c); return { G, cs }; };
// 1) ext 47: nessun effetto, nessuno stato nuovo
{ const { G, cs } = mk(47); G.advance(300); ok(G.pplFx(cs[0]) === null, 'ext 47: nessun effetto'); ok(cs.every(c => c.mor === undefined && c.trn === undefined), 'ext 47: nessuno stato aggiunto'); ok(!G.pplSet(cs[0], 'pay', 1.1).ok, 'ext 47: leve non disponibili'); }
// 2) ext 48, impostazioni neutre: conti identici a quelli senza il modulo (clima 55, mercato, niente formazione)
{ const { G, cs } = mk(48); G.advance(20); const c = cs[0]; c.mor = 55; c.trn = 0; c.pay = 1; c.trb = 0; const a = G.companyMetrics(c); const f = G.pplFx; G.pplFx = () => null; const b = G.companyMetrics(c); G.pplFx = f;
  for (const k of ['rev', 'sal', 'admin', 'ebitda', 'cap', 'net']) ok(near(a[k], b[k], 1e-12), 'neutro: ' + k + ' ' + a[k] + ' vs ' + b[k]); }
// 3) politica salariale e formazione: direzione degli effetti, a regime
{ const { G, cs } = mk(48); G.advance(60); const c = cs[0]; const w0 = G.pplWhatIf(c, {}), up = G.pplWhatIf(c, { pay: 1.2 }), dn = G.pplWhatIf(c, { pay: .9 }), tr = G.pplWhatIf(c, { trb: 3 });
  ok(up.mor1 > w0.mor1 && dn.mor1 < w0.mor1, 'stipendi più alti → clima più alto'); ok(up.m1.sal > w0.m1.sal && dn.m1.sal < w0.m1.sal, 'costo del personale coerente con la politica'); ok(up.turn1 < w0.turn1 && dn.turn1 > w0.turn1, 'ricambio: sale con stipendi bassi');
  ok(tr.m1.cap > w0.m1.cap && tr.m1.admin > w0.m1.admin, 'formazione: più capacità, più costi'); ok(tr.trn1 > 0, 'competenze a regime');
  // nel tempo il clima si muove piano verso il regime
  c.pay = 1.2; const m0 = c.mor === undefined ? 55 : c.mor; G.advance(21 * 3); const m3 = c.mor; G.advance(21 * 24); ok(m3 > m0 && m3 < up.mor1 + .5 && c.mor > m3 - 1e-9, 'clima: sale gradualmente ' + m0 + ' → ' + m3 + ' → ' + c.mor + ' (regime ' + up.mor1 + ')'); ok(Math.abs(c.mor - G.pplTarget(c, c.m)) < 8, 'clima vicino al regime dopo 2 anni');
  ok(G.pplSet(c, 'trb', 3).ok && G.pplSet(c, 'pay', 1.1).ok, 'impostazioni valide'); ok(!G.pplSet(c, 'pay', 2).ok && !G.pplSet(c, 'trb', 9).ok && !G.pplSet(c, 'x', 1).ok, 'valori non validi rifiutati'); G.advance(21 * 24); ok(c.trn > 60, 'competenze cresciute con la formazione ' + c.trn); }
// 4) sciopero se il clima resta molto basso
{ const { G, cs } = mk(48); G.advance(30); const c = cs[1]; c.pay = .85; c.mor = 18; c.ev.strike = 0; let hit = false; for (let d = 0; d < 21 * 4 && !hit; d++) { G.advance(1); if (c.ev.strike > 0 && /clima/i.test(c.lastEv || '')) hit = true; } ok(hit, 'sciopero con clima molto basso'); }
// 5) simulatore puro
{ const { G, cs } = mk(48); G.advance(100); const snap = () => G.serialize() + '|' + G.rng.s; const s0 = snap(); G.pplWhatIf(cs[0], { pay: 1.3, trb: 5 }); G.pplFx(cs[0]); G.pplTarget(cs[0], cs[0].m); ok(snap() === s0, 'simulatore: nessun effetto sullo stato'); }
// 6) identità contabili del bilancio ancora valide con persone attive; salvataggio
{ const { G, cs } = mk(48); const c = cs[0]; G.pplSet(c, 'pay', 1.15); G.pplSet(c, 'trb', 2); G.advance(21 * 30);
  for (const e of (c.exs || [])) { const costs = e.varc + e.sal + e.rent + e.admin + e.mkt + e.rnd; ok(near(e.rev - costs, e.eb, 1e-9), 'es.' + e.n + ': ricavi - costi != EBITDA'); const f = G.coCashFlow(c, e); ok(near(f.oper + f.inv + f.dDebt + f.other, f.dCash, 1e-9), 'rendiconto non quadra'); }
  ok((c.exs || []).length >= 2, 'esercizi chiusi');
  const G2 = M.Game.load(G.serialize()), c2 = G2.p.companies[0]; ok(c2.pay === 1.15 && c2.trb === 2 && near(c2.mor, c.mor, 1e-12) && near(c2.trn, c.trn, 1e-12), 'salvataggio: impostazioni e clima'); G.advance(21 * 6); G2.advance(21 * 6); ok(near(G2.p.companies[0].mor, c.mor, 1e-9) && near(G2.p.companies[0].cash, c.cash, 1e-6), 'dopo il ricaricamento il gioco prosegue uguale'); }
// 7) determinismo
{ const a = mk(48), b = mk(48); for (const x of [a, b]) { x.G.pplSet(x.cs[0], 'pay', 1.1); x.G.advance(500); } ok(a.G.serialize() === b.G.serialize(), 'due partite uguali restano uguali'); }
console.log(bad ? 'persone: ERRORI ' + bad : 'persone: ok'); process.exit(bad ? 1 : 0);
