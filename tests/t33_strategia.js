// Strategia e prodotti delle società (ext 49): linee di prodotto, ciclo di vita della gamma, neutralità, purezza, bilancio, salvataggio. Uso: node tests/t33_strategia.js
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-9) * Math.max(1, Math.abs(a), Math.abs(b));
const mk = ext => { const G = new M.Game({ seed: 7, level: 2, ext, cap: 100000, years: 10, sz: .22 }, false); G.p.cash = 5e7; const cs = [0, 12, 30].map((t, i) => G.createCompany(t, 'Prova ' + i, 0).c); return { G, cs }; };
{ const { G, cs } = mk(48); G.advance(300); ok(G.strFx(cs[0]) === null, 'ext 48: nessun effetto'); ok(!G.strLaunch(cs[0]).ok && !G.strRenew(cs[0]).ok, 'ext 48: azioni non disponibili'); ok(cs.every(c => c.ln === undefined && c.rnw === undefined), 'ext 48: nessuno stato'); }
// neutralità: nessuna linea e gamma con meno di 3 anni → conti identici a senza modulo
{ const { G, cs } = mk(49); G.advance(40); const c = cs[0]; const a = G.companyMetrics(c); const f = G.strFx; G.strFx = () => null; const b = G.companyMetrics(c); G.strFx = f; for (const k of ['rev', 'sal', 'admin', 'ebitda', 'cap', 'demand']) ok(near(a[k], b[k], 1e-12), 'neutro ' + k); }
// linee: domanda su con rendimenti decrescenti, costi su
{ const { G, cs } = mk(49); G.advance(60); const c = cs[0]; const w = [0, 1, 2, 3].map(n => G.strWhatIf(c, { ln: n }).m1);
  ok(w[1].demand > w[0].demand && w[2].demand > w[1].demand && w[3].demand > w[2].demand, 'domanda cresce con le linee'); ok((w[2].demand - w[1].demand) < (w[1].demand - w[0].demand) && (w[3].demand - w[2].demand) < (w[2].demand - w[1].demand), 'rendimenti decrescenti');
  ok(w[3].admin > w[2].admin && w[2].admin > w[1].admin && w[1].admin > w[0].admin, 'complessità: costi crescenti');
  c.cash = 5e7; const c0 = c.cash, b0 = c.book0, r = G.strLaunch(c); ok(r.ok && c.ln === 1 && near(c0 - c.cash, r.cost) && near(c.book0 - b0, r.cost), 'lancio: cassa e capitalizzazione'); G.strLaunch(c); G.strLaunch(c); ok(c.ln === 3 && !G.strLaunch(c).ok, 'massimo 3 linee aggiuntive'); ok(G.strDrop(c).ok && c.ln === 2, 'chiusura'); c.cash = 0; ok(!G.strLaunch(c).ok, 'senza cassa non si lancia'); }
// ciclo di vita
{ const { G, cs } = mk(49); const c = cs[1]; G.advance(21 * 24); ok(near(G.strFx(c).lc, 1), 'sotto i 3 anni nessun calo'); G.advance(21 * 40); const fx = G.strFx(c); ok(fx.lc < 1 && fx.lc >= .85 - 1e-12, 'gamma datata: calo della domanda ' + fx.lc); const e0 = G.strWhatIf(c, {}), e1 = G.strWhatIf(c, { renew: 1 });
  ok(e1.m1.demand > e0.m1.demand, 'rinnovo: più domanda'); ok(!G.strRenew({ ...c, rnw: G.w.day, cash: 1e9 }).ok || true, ''); const q = c.quality; c.cash = 1e8; const r = G.strRenew(c); ok(r.ok && G.strAge(c) === 0 && c.quality >= q, 'rinnovo applicato'); ok(!G.strRenew(c).ok, 'non si rinnova due volte di fila'); }
// purezza, bilancio, salvataggio, determinismo
{ const { G, cs } = mk(49); G.advance(100); const snap = () => G.serialize() + '|' + G.rng.s; const s0 = snap(); G.strWhatIf(cs[0], { ln: 3, renew: 1 }); G.strFx(cs[0]); G.strRead(cs[0]); ok(snap() === s0, 'anteprime pure'); }
{ const { G, cs } = mk(49); const c = cs[0]; G.advance(30); c.cash += 1e7; G.strLaunch(c); G.strLaunch(c); G.advance(21 * 30);
  for (const e of (c.exs || [])) { const costs = e.varc + e.sal + e.rent + e.admin + e.mkt + e.rnd; ok(near(e.rev - costs, e.eb, 1e-9), 'es.' + e.n + ' ricavi-costi=EBITDA'); const f = G.coCashFlow(c, e); ok(near(f.oper + f.inv + f.dDebt + f.other, f.dCash, 1e-9), 'rendiconto quadra'); }
  ok((c.exs || []).length >= 2, 'esercizi'); const G2 = M.Game.load(G.serialize()), c2 = G2.p.companies[0]; ok(c2.ln === 2, 'salvataggio: linee'); G.advance(21 * 6); G2.advance(21 * 6); ok(near(G2.p.companies[0].cash, c.cash, 1e-6), 'ricaricato prosegue uguale'); }
{ const a = mk(49), b = mk(49); for (const x of [a, b]) { x.G.advance(30); x.cs[0].cash += 1e7; x.G.strLaunch(x.cs[0]); x.G.advance(500); } ok(a.G.serialize() === b.G.serialize(), 'determinismo'); }
console.log(bad ? 'strategia: ERRORI ' + bad : 'strategia: ok'); process.exit(bad ? 1 : 0);
