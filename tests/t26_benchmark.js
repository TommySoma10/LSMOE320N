// "Mercato" (benchmark) = rendimento dell'indice mondiale dall'INIZIO della partita: 0% al giorno 0 (l'indice non parte da 100), ripristinato anche da salvataggi senza il livello iniziale.
const M = require('./lib.js'); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  KO', m); } };
for (const seed of [1, 2, 3, 4]) {
  const G = new M.Game({ seed, level: 2, ext: 47, cap: 100000, years: 3, sz: .22 }, false), w = G.w, E = w.E_WORLD;
  const px0 = w.PX[E]; ok(Math.abs(px0 - 100) > 1, 'seed ' + seed + ': l\'indice parte da ' + px0 + ' (il test perde senso se è 100)');
  ok(Math.abs(G.benchmark()) < 1e-9, 'seed ' + seed + ': benchmark al giorno 0 = ' + G.benchmark());
  G.advance(126); const att = w.PX[E] / px0 - 1; ok(Math.abs(G.benchmark() - att) < 1e-9, 'seed ' + seed + ': benchmark ' + G.benchmark() + ' atteso ' + att);
  const js = G.serialize(), G2 = M.Game.load(js); ok(Math.abs(G2.benchmark() - G.benchmark()) < 1e-9, 'seed ' + seed + ': dopo il caricamento ' + G2.benchmark());
  const o = JSON.parse(js); delete o.p.ix0; const G3 = M.Game.load(JSON.stringify(o)); ok(Math.abs(G3.benchmark() - G.benchmark()) < 1e-9, 'seed ' + seed + ': salvataggio vecchio senza ix0 -> ' + G3.benchmark());
  console.log('  seed', seed, 'indice iniziale', px0.toFixed(1), 'dopo 126 giorni', (att * 100).toFixed(1) + '%');
}
const pf = M.f ? M.f.pct : null; if (pf) { ok(!/^[+−-]/.test(pf(-0.00001, 1)), 'pct(-0,001%) non deve avere segno: ' + pf(-0.00001, 1)); ok(pf(-0.0123, 1).startsWith('−'), 'pct negativo'); ok(pf(0.0123, 1).startsWith('+'), 'pct positivo'); }
console.log(bad ? 'benchmark: ERRORI ' + bad : 'benchmark: ok'); process.exit(bad ? 1 : 0);
