/* ============ Analisi del portafoglio ============ */
function pfBreakdown(posIn) {
  const w = G.w, p = G.p, PS = posIn || G.p.pos, B = { cls: {}, ct: {}, sec: {}, cur: {} }; let gross = 0; const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  const rows = [];
  for (const g in PS) {
    const gi = +g, x = PS[g], v = x.q * w.PX[gi], av = Math.abs(v), c = M.cls(gi); gross += av;
    let ct = 'Diversificato', sec = 'Non applicabile', cu = 'Euro';
    if (gi < M.NS) { const E = M.EXCH[w.exch[gi]]; ct = E.ct; sec = M.SECT[w.sec[gi]].n; const ci = w.cur_[gi]; cu = ci === M.EURI ? 'Euro' : M.CUR[ci].n; }
    else if (c === 'b') { const a = w.A[gi], b = w.bondOf(gi); ct = a.ct || 'Diversificato'; sec = b.corp >= 0 ? 'Obbligazioni societarie' : 'Titoli di Stato'; cu = b.cu === M.EURI ? 'Euro' : M.CUR[b.cu].n; }
    else if (c === 'c') { ct = 'Globale'; sec = 'Materie prime'; cu = M.CUR[0].n; }
    else if (c === 'x') { ct = 'Globale'; sec = 'Cripto'; cu = M.CUR[0].n; }
    else if (c === 'y') { const k = w.fxg.indexOf(gi); ct = 'Valute'; sec = 'Valute'; cu = k >= 0 ? M.CUR[k].n : 'Euro'; }
    else if (c === 'e' || c === 'm' || c === 'u') { sec = 'Fondi e ETF'; }
    let E2 = null; if (c === 'e' || c === 'm' || c === 'u') { try { E2 = G.fundExpo(gi); } catch (e) { E2 = null; } }
    add(B.cls, CLS[c] || (c === 'y' ? 'Valute' : c), av); add(B.cur, cu, av);
    if (E2 && E2.ct.length) { for (const [n, s] of E2.ct) add(B.ct, n, av * s); for (const [n, s] of E2.sec) add(B.sec, n, av * s); } else { add(B.ct, ct, av); add(B.sec, sec, av); }
    rows.push({ g: gi, v, pl: (w.PX[gi] - x.c) * x.q });
  }
  return { B, gross, rows };
}
function pfStats() {
  const p = G.p, w = G.w, v = p.nwh.slice(-253); const r = []; for (let i = 1; i < v.length; i++) if (v[i - 1] > 0) r.push(v[i] / v[i - 1] - 1);
  if (r.length < 20) return null;
  const mean = r.reduce((a, b) => a + b, 0) / r.length, sd = Math.sqrt(r.reduce((a, b) => a + (b - mean) ** 2, 0) / r.length);
  const m = w.series(w.E_WORLD, r.length + 1).v, mr = []; for (let i = 1; i < m.length; i++) mr.push(m[i] / m[i - 1] - 1);
  const n = Math.min(r.length, mr.length); let beta = NaN, corr = NaN;
  if (n > 20) { const a = r.slice(-n), b = mr.slice(-n); const ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let cv = 0, vb = 0, va = 0; for (let i = 0; i < n; i++) { cv += (a[i] - ma) * (b[i] - mb); vb += (b[i] - mb) ** 2; va += (a[i] - ma) ** 2; } beta = cv / vb; corr = cv / Math.sqrt(va * vb); }
  let pk = 0, dd = 0; for (const x of p.nwh) { if (x > pk) pk = x; if (pk > 0) dd = Math.min(dd, x / pk - 1); }
  let best = -1, worst = 1; for (const x of r) { if (x > best) best = x; if (x < worst) worst = x; }
  const vol = sd * Math.sqrt(252), ret = v[v.length - 1] / v[0] - 1; return { vol, ret, beta, corr, dd, best, worst, sharpe: vol > 0 ? (mean * 252 - .02) / vol : 0, days: r.length };
}
function ptfSharedHtml(pos, cash, P, noPos) {
  const w = G.w, { B, gross, rows } = pfBreakdown(pos); let h = '';
  const bar = (o, tot, fl) => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]); return '<div class="card" style="padding:8px 12px">' + e.map(([k, v]) => `<div style="margin:6px 0"><div class="row" style="font-size:13px"><span class="sp">${fl ? (/Non attribuibile|Diversificato|Globale|Valute|Altri/.test(k) ? '🌐' : M.flag(k)) + ' ' : ''}${esc(k)}</span><b class="num">${F.pc(v / tot, 1)}</b><span class="mut num" style="min-width:74px;text-align:right">${eur(v)}</span></div><div class="bar" style="margin:3px 0 0"><i style="width:${Math.min(100, v / tot * 100)}%;background:var(--ac)"></i></div></div>`).join('') + '</div>'; };
  if (typeof ptfSummaryHtml === 'function' && P) h += ptfSummaryHtml(P, true);
  if (!rows.length) return h + '<div class="note" style="margin-top:0">' + (noPos || 'Non ci sono ancora posizioni da analizzare.') + '</div>';
    const cashW = Math.max(0, cash), tot = gross + cashW;
    const top = rows.slice().sort((a, b) => Math.abs(b.v) - Math.abs(a.v)); const hhi = rows.reduce((s, r) => s + (Math.abs(r.v) / gross) ** 2, 0);
    h += `<div class="note">Concentrazione: la posizione maggiore pesa il <b>${F.pc(Math.abs(top[0].v) / gross, 0)}</b> dell'investito; le prime tre il <b>${F.pc(top.slice(0, 3).reduce((s, r) => s + Math.abs(r.v), 0) / gross, 0)}</b>. Numero equivalente di titoli indipendenti: <b>${F.n1(1 / hhi)}</b> su ${rows.length}${1 / hhi < 4 ? ' — portafoglio molto concentrato' : 1 / hhi > 12 ? ' — ben diversificato' : ''}.</div>`;
    const A2 = Object.assign({}, B.cls); if (cashW > 0) A2['Liquidità'] = cashW;
    h += '<h3>Per tipo di strumento</h3>' + bar(A2, tot) + '<h3>Per nazione (guardando dentro fondi, ETF e obbligazioni)</h3>' + bar(B.ct, gross, true) + '<h3>Per settore</h3>' + bar(B.sec, gross) + '<h3>Per valuta (rischio di cambio)</h3>' + bar(B.cur, gross);
    const eurW = (B.cur['Euro'] || 0) / gross; h += `<div class="note">Il ${F.pc(1 - eurW, 0)} dell'investito è esposto a valute diverse dall'euro: se l'euro si rafforza, quella parte perde valore anche se i prezzi locali non cambiano.</div>`;
  return h;
}
function openPortfolioAnalysis() {
  openSheet('Analisi del portafoglio', sh => {
    const w = G.w, p = G.p, { B, gross, rows } = pfBreakdown(), eq = G.equity(), n = G.nwParts();
    let h = '';
    if (!rows.length) return '<div class="note" style="margin-top:0">Non hai ancora posizioni da analizzare. Compra qualche titolo e torna qui: vedrai come è distribuito il tuo capitale per paese, settore e valuta, quanto rischi e cosa ti ha fatto guadagnare.</div>';
    h += `<div class="grid3">${kvh('Investito (lordo)', eur(gross))}${kvh('Liquidità', eur(p.cash))}${kvh('Leva', (eq > 0 ? F.n2(gross / eq) : '—') + 'x')}</div>`;
    h += ptfSharedHtml(p.pos, p.cash, G.ptfMe());
    const st = pfStats(); h += '<h3>Rischio e rendimento</h3>';
    if (!st) h += '<div class="note">Servono almeno un mese di gioco per calcolare volatilità e correlazione.</div>';
    else {
      const bm = w.ret(w.E_WORLD, Math.min(252, st.days)); h += `<div class="grid3">${kvh('Rendimento (1 anno)', F.pct(st.ret, 1), cl(st.ret))}${kvh('MV1000 (mondo)', F.pct(bm, 1), cl(bm))}${kvh('Differenza', F.pct(st.ret - bm, 1), cl(st.ret - bm))}${kvh('Volatilità annua', F.pc(st.vol, 1))}${kvh('Perdita massima', F.pct(st.dd, 1), 'dn')}${kvh('Beta vs mondo', isNaN(st.beta) ? '—' : F.n2(st.beta))}${kvh('Correlazione', isNaN(st.corr) ? '—' : F.n2(st.corr))}${kvh('Indice di Sharpe', F.n2(st.sharpe))}${kvh('Miglior / peggior giorno', F.pct(st.best, 1) + ' / ' + F.pct(st.worst, 1))}</div><div class="note">Beta sopra 1: il tuo patrimonio amplifica i movimenti del mercato mondiale; sotto 1 li attenua. L'indice di Sharpe misura il rendimento ottenuto per unità di rischio (sopra 1 è buono).</div>`;
    }
    const costs = p.feesPaid + p.taxPaid; h += `<h3>Costi</h3><div class="grid3">${kvh('Commissioni', eur(p.feesPaid))}${kvh('Imposte', eur(p.taxPaid))}${kvh('Dividendi e cedole', eur(p.divRecv), 'up')}</div><div class="note">Costi totali ${eur(costs)} = ${F.pc(costs / Math.max(1, p.nw0), 1)} del capitale iniziale. Gli scambi frequenti fanno salire le commissioni e gli spread; i cambi e le imposte erodono parte dei guadagni.</div>`;
    { const FY = p.fy || {}, ys = Object.keys(FY).sort((a, b) => b - a); if (ys.length) { const rw = y => { const r = FY[y], inc = r.dv + r.cp, tx = r.dt + r.ct + r.ctx; return `<tr><td>${y}</td><td class="num">${eur(r.dv)}</td><td class="num">${eur(r.cp)}</td><td class="num ${r.cg >= 0 ? 'up' : 'dn'}">${eur(r.cg)}</td><td class="num dn">${eur(tx)}</td></tr>`; };
      h += `<h3>Riepilogo fiscale</h3><div class="card" style="overflow-x:auto"><table class="tbl" style="width:100%;font-size:12.5px"><tr><th style="text-align:left">Anno</th><th>Dividendi</th><th>Cedole</th><th>Plusvalenze</th><th>Tasse</th></tr>${ys.slice(0, 6).map(rw).join('')}</table><div class="note">Dividendi e cedole al lordo; le tasse comprendono il 26% su dividendi e interessi, il 12,5% sui titoli di Stato e il 26% sulle plusvalenze realizzate (pagate a fine anno, compensando le minusvalenze).${G.st.tax ? '' : ' In questa partita le tasse sono disattivate.'}</div></div>`; } }
    const pls = rows.slice().sort((a, b) => b.pl - a.pl), totPl = rows.reduce((s, r) => s + r.pl, 0);
    h += `<h3>Chi sta guadagnando e perdendo</h3><div class="note" style="margin-top:0">Utile non realizzato totale: <b class="${cl(totPl)}">${eur(totPl)}</b></div><div class="card list" style="padding:2px 12px">${pls.slice(0, 5).concat(pls.length > 8 ? pls.slice(-3) : pls.slice(5)).map(r => `<button class="li" data-asset="${r.g}"><div class="t"><b>${esc(w.A[r.g].name)}</b><small>peso ${F.pc(Math.abs(r.v) / gross, 1)}</small></div><div class="p"><b class="num ${cl(r.pl)}">${eur(r.pl)}</b><span class="num mut" style="font-size:12.5px">${totPl ? F.pc(r.pl / Math.abs(totPl), 0) : ''} del totale</span></div></button>`).join('')}</div>`;
    return h;
  }, { wide: true });
}

