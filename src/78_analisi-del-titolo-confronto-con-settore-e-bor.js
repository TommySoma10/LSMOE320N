/* ============ Analisi del titolo: confronto con settore e borsa (solo calcoli sui dati esistenti) ============ */
function stockAnalysis(g) {
  const w = G.w; if (!(g < M.NS) || !w.alive[g]) return '';
  const med = a => { a = a.filter(x => isFinite(x)).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : NaN; };
  const sec = w.sec[g], ex = w.exch[g], P = w.PX[g], eps = w.eps[g];
  const peers = [], sameEx = [];
  for (let i = 0; i < M.NS; i++) { if (!w.alive[i]) continue; if (w.sec[i] === sec) peers.push(i); if (w.exch[i] === ex) sameEx.push(i); }
  const pe = P / eps, dy = w.yieldOf(g);
  const peM = med(peers.filter(i => w.eps[i] > 0).map(i => w.PX[i] / w.eps[i])), dyM = med(peers.map(i => w.yieldOf(i)));
  const rk = (L, f) => L.filter(i => f(i) > f(g)).length + 1;
  const rkEx = rk(sameEx, i => w.capM(i)), rkSec = rk(peers, i => w.capM(i));
  const s = w.series(g, 252).v; let vol = NaN, dd = 0, beta = NaN;
  if (s.length > 40) {
    const r = []; for (let k = 1; k < s.length; k++) r.push(Math.log(s[k] / s[k - 1]));
    const m = r.reduce((a, b) => a + b, 0) / r.length; vol = Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / r.length) * Math.sqrt(252);
    let pk = s[0]; for (const v of s) { if (v > pk) pk = v; dd = Math.min(dd, v / pk - 1); }
    const b = w.series(w.E_WORLD, 252).v;
    if (b.length === s.length) { const q = []; for (let k = 1; k < b.length; k++) q.push(Math.log(b[k] / b[k - 1])); const mq = q.reduce((a, c) => a + c, 0) / q.length; let cv = 0, vq = 0; for (let k = 0; k < q.length; k++) { cv += (r[k] - m) * (q[k] - mq); vq += (q[k] - mq) ** 2; } if (vq > 0) beta = cv / vq; }
  }
  const [lo, hi] = w.hiLo(g, 252), pos52 = hi > lo ? Math.min(1, Math.max(0, (P - lo) / (hi - lo))) : .5;
  const kv = (k, v, c) => `<div class="kv"><small>${k}</small><b class="num ${c || ''}">${v}</b></div>`;
  const cmp = (v, m, lowGood) => !isFinite(v) || !isFinite(m) || !m ? '' : (v < m * .85 ? (lowGood ? 'up' : 'dn') : v > m * 1.15 ? (lowGood ? 'dn' : 'up') : '');
  let h = '<h3>Analisi del titolo</h3><div class="grid3">';
  h += kv('P/E', eps > 0 ? F.n1(pe) : 'in perdita', eps > 0 ? cmp(pe, peM, true) : 'dn') + kv('P/E mediano settore', isFinite(peM) ? F.n1(peM) : '—');
  h += kv('Dividendo', F.pc(dy, 1), cmp(dy, dyM, false)) + kv('Dividendo mediano settore', F.pc(dyM || 0, 1));
  h += kv('Payout (utile distribuito)', F.pc(w.pay[g], 0)) + kv('Volatilità annua', isFinite(vol) ? F.pc(vol, 0) : '—');
  h += kv('Beta vs mondo', isFinite(beta) ? F.n2(beta) : '—') + kv('Calo massimo 1A', F.pct(dd, 0), 'dn') + kv('Posizione nel range 1A', F.pc(pos52, 0));
  h += kv('In borsa', rkEx + '° su ' + sameEx.length) + kv('Nel settore (mondo)', rkSec + '° su ' + peers.length) + kv('Prossimi utili', 'tra ' + w.nextEarn(g) + ' g');
  h += '</div>';
  const notes = [];
  if (eps > 0 && isFinite(peM)) notes.push(pe < peM * .85 ? 'Costa meno della maggior parte del settore (P/E basso): potrebbe essere un affare o un segnale di problemi.' : pe > peM * 1.15 ? 'Costa più del settore: il mercato sconta una crescita superiore alla media.' : 'Valutazione in linea con il settore.');
  if (eps <= 0) notes.push(w.lq && w.lq[g] >= 4 ? 'È in perdita da ' + w.lq[g] + ' trimestri: se non torna in utile può finire in crisi di liquidità e, nei casi peggiori, fallire.' : 'È in perdita: niente dividendo finché non torna in utile. Il prezzo riflette gli utili attesi in futuro.');
  if (isFinite(beta)) notes.push(beta > 1.2 ? 'Amplifica i movimenti del mercato (beta alto).' : beta < .8 ? 'Si muove meno del mercato (beta basso): più difensivo.' : 'Segue il mercato da vicino.');
  if (w.pay[g] > .9 && eps > 0) notes.push('Distribuisce quasi tutto l\'utile: il dividendo ha poco margine se gli utili calano.');
  if (notes.length) h += `<div class="note">${notes.join(' ')}</div>`;
  const sub = w.sub[g], sim = peers.filter(i => i !== g && w.sub[i] === sub).sort((a, b) => Math.abs(Math.log(w.capM(a) / w.capM(g))) - Math.abs(Math.log(w.capM(b) / w.capM(g)))).slice(0, 4);
  if (sim.length) h += '<h3>Titoli simili (stesso sottosettore)</h3><div class="card list" style="padding:2px 12px">' + sim.map(i => { const r = w.ret(i, 252); return `<button class="li" data-asset="${i}" style="width:100%;text-align:left"><div class="t"><b>${esc(w.A[i].name)}</b><small>${esc(M.EXCH[w.exch[i]].n)} · ${w.eps[i] > 0 ? 'P/E ' + F.n1(w.PX[i] / w.eps[i]) : 'in perdita'} · ${F.pct(r, 0)} in 1 anno</small></div></button>`; }).join('') + '</div>';
  return h;
}

