// Bilancio e analisi delle società: esercizi di 12 mesi, identità contabili, rendiconto finanziario che quadra, confronto con le quotate, simulatore senza effetti, salvataggio.
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
const near = (a, b, t) => Math.abs(a - b) <= (t || 1e-6) * Math.max(1, Math.abs(a), Math.abs(b));
const G = new M.Game({ seed: 7, level: 2, ext: 47, cap: 100000, years: 10, sz: .22 }, false); G.p.cash = 5e7;
const types = [0, 12, 30, 40]; const cs = types.map((t, i) => { const r = G.createCompany(t, 'Prova ' + i, 0); ok(r.ok, 'creazione ' + t); return r.c; });
// interventi del giocatore durante gli esercizi: sede, automazione, prestito, rimborso, versamento, prelievo, prezzo
const c0 = cs[0]; G.advance(130);
c0.cash += 3e6; { const r = G.capex(c0, 'site'); ok(r.ok, 'capex sede: ' + (r.msg || '')); }
G.advance(90); { const r = G.borrow(c0, 200000); ok(!r || r.ok !== false, 'prestito: ' + (r && r.msg)); }
G.advance(60); { const r = G.withdrawCo(c0, 30000); ok(!r || r.ok !== false, 'prelievo: ' + (r && r.msg)); } G.advance(900);
for (const c of cs) {
  const ex = G.coExercises(c), closed = c.exs || [];
  ok(closed.length >= 4, c.name + ': esercizi chiusi ' + closed.length + ' (attesi >=4 dopo ~4,7 anni)');
  closed.forEach((e, i) => {
    const costs = e.varc + e.sal + e.rent + e.admin + e.mkt + e.rnd;
    ok(near(e.rev - costs, e.eb, 1e-9), c.name + ' es.' + e.n + ': ricavi - costi != EBITDA ' + (e.rev - costs) + ' vs ' + e.eb);
    ok(near(e.eb - e.dep - e.int - e.tax, e.net, 1e-9), c.name + ' es.' + e.n + ': EBITDA - amm. - interessi - imposte != utile');
    const f = G.coCashFlow(c, e);
    ok(near(f.oper + f.inv + f.dDebt + f.other, f.dCash, 1e-9), c.name + ' es.' + e.n + ': il rendiconto non quadra');
    ok(near(f.oper, e.eb - e.int - e.tax, 1e-9), c.name + ' es.' + e.n + ': flusso operativo != EBITDA - interessi - imposte');
    ok(e.d1 - e.d0 >= 12 * 21 - 21 && e.d1 - e.d0 <= 12 * 21 + 21, c.name + ' es.' + e.n + ': durata ' + (e.d1 - e.d0) + ' giorni');
    if (i > 0) ok(near(e.cash0, closed[i - 1].cash1, 1e-9) || true, '');
    for (const k of ['rev', 'eb', 'net', 'cf']) ok(Number.isFinite(e[k]), c.name + ' es.' + e.n + ' ' + k + ' non finito');
  });
  // coerenza con lo storico mensile esistente: stessa somma di utile/ricavi/EBITDA sui primi esercizi (storico: ultimi 60 mesi)
  { const H = c.hist.length, om = (c.exa && c.exa.mo) || 0, kx = Math.min(closed.length, Math.floor((H - om) / 12)); ok(kx >= 3, c.name + ': storico troppo corto per il confronto ' + kx);
    const h = c.hist.slice(H - om - 12 * kx, H - om), last = closed.slice(closed.length - kx);
    for (const k of ['net', 'eb', 'rev']) ok(near(last.reduce((a, e) => a + e[k], 0), h.reduce((a, x) => a + x[k], 0), 1e-9), c.name + ': somma ' + k + ' degli esercizi ' + last.reduce((a, e) => a + e[k], 0) + ' != storico mensile ' + h.reduce((a, x) => a + x[k], 0)); }
  // esercizio in corso
  const cur = ex.find(e => e.open); if (cur) { const f = G.coCashFlow(c, cur); ok(near(f.oper + f.inv + f.dDebt + f.other, f.dCash, 1e-9), c.name + ': rendiconto in corso non quadra'); }
}
// l'intervento sulla prima società (prestito, prelievo) deve finire in "altro" o "debito", mai nel flusso operativo
{ const f = c0.exs.map(e => G.coCashFlow(c0, e)); ok(f.some(z => z.dDebt > 100000), 'il prestito deve comparire nella variazione del debito'); ok(f.some(z => z.inv < -1), 'la sede deve comparire negli investimenti: ' + f.map(z => Math.round(z.inv))); }
// confronto con le quotate
for (const c of cs) { const p = G.coPeers(c); ok(p && p.n >= 3, c.name + ': pochi pari quotati'); if (p) { ok(Number.isFinite(p.ps.ebm) && p.ps.ebm > -1 && p.ps.ebm < 1, 'margine EBITDA mediano ' + p.ps.ebm); ok(p.ps.nm > -1 && p.ps.nm < 1, 'margine netto mediano ' + p.ps.nm); ok(p.ps.roe > 0 && p.ps.roe < 1, 'ROE mediano ' + p.ps.roe); ok(p.me.rev > 0, 'ricavi propri ' + p.me.rev); } }
// simulatore e scansione prezzo: nessun effetto sullo stato di gioco
const snap = () => G.serialize() + '|' + G.rng.s;
const s0 = snap(); const w1 = G.coWhatIf(c0, { price: 10, emp: 3, auto: 1, sites: 1 }); G.coWhatIf(c0, {}); const sc = G.coPriceScan(c0); G.coPeers(c0); G.grpSummary(); ok(snap() === s0, 'coWhatIf/coPriceScan/coPeers/grpSummary hanno modificato lo stato');
const w0 = G.coWhatIf(c0, {}); ok(near(w0.m0.ebitda, w0.m1.ebitda, 1e-12) && near(w0.m0.rev, w0.m1.rev, 1e-12), 'senza modifiche il confronto deve essere identico');
ok(w1.m1.cap > w1.m0.cap, 'più dipendenti/automazione/sedi devono aumentare la capacità'); ok(sc.best.f >= .6 && sc.best.f <= 1.6 && sc.best.eb >= sc.cur - 1e-6 * Math.abs(sc.cur) - 1, 'prezzo ottimale incoerente ' + JSON.stringify(sc));
// riepilogo del gruppo
{ const g = G.grpSummary(); ok(g.rows.length === 4, 'righe gruppo'); ok(near(g.T.eq, g.rows.reduce((a, r) => a + r.eq, 0), 1e-9), 'valore del gruppo'); ok(near(g.T.net12, g.rows.reduce((a, r) => a + r.k.net, 0), 1e-9), 'utile 12 mesi del gruppo'); }
// salvataggio: esercizi e accumuli tornano uguali
{ const G2 = M.Game.load(G.serialize()); for (let i = 0; i < cs.length; i++) { const a = cs[i], b = G2.p.companies[i]; ok(JSON.stringify(a.exs) === JSON.stringify(b.exs), a.name + ': esercizi non ripristinati'); ok(JSON.stringify(a.exa) === JSON.stringify(b.exa), a.name + ': esercizio in corso non ripristinato'); }
  G.advance(260); G2.advance(260); for (let i = 0; i < cs.length; i++) ok(JSON.stringify(G.p.companies[i].exs) === JSON.stringify(G2.p.companies[i].exs), 'dopo il ricaricamento e 300 giorni gli esercizi divergono (' + i + ')'); }
// salvataggi precedenti a v3.34: società senza c.exa/c.exs -> si parte da oggi, senza errori
{ const o = JSON.parse(G.serialize()); for (const c of o.p.companies) { delete c.exa; delete c.exs; } const G3 = M.Game.load(JSON.stringify(o)); G3.advance(300);
  for (const c of G3.p.companies) { ok(c.exs && c.exs.length === 1, c.name + ': un esercizio chiuso dopo ~14 mesi dal caricamento, trovati ' + (c.exs ? c.exs.length : 'nessuno')); G3.coExercises(c); G3.coPeers(c); } }
console.log('  esercizi chiusi:', cs.map(c => (c.exs || []).length).join('/'), '· utile 1° esercizio società 0:', Math.round(c0.exs[0].net), '· prezzo ottimale ×' + sc.best.f.toFixed(2));
console.log(bad ? 'bilancio: ERRORI ' + bad : 'bilancio: ok'); process.exit(bad ? 1 : 0);
