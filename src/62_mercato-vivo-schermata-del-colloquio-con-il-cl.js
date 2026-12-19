/* ============ Mercato Vivo — schermata del colloquio con il cliente ============ */
function openTalk(S) {
  const sh = openSheet('Colloquio con ' + esc(S.name), () => {
    const c = G.p.adv.clients.find(x => x.id === S.cid); if (!c) { setTimeout(() => sh.close(), 0); return ''; }
    if (S.done) { const d = S.d || 0, good = d >= 3, bad = d < 0; return `<div class="card acc" style="text-align:center"><div style="font-size:34px">${good ? '😊' : bad ? '😕' : '🙂'}</div><b>${good ? 'Colloquio riuscito' : bad ? 'Colloquio difficile' : 'Colloquio nella norma'}</b><div class="note" style="margin:6px 0 0">Soddisfazione di ${esc(S.name)}: <b class="${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '+' : ''}${d.toFixed(1)}</b> (ora ${Math.round(c.sat)}/100)</div></div>${S.log.map((x, i) => `<div class="card"><small class="mut">Scambio ${i + 1} · ${esc(({ stress: 'preoccupazione per il mercato', cash: 'liquidità ferma', goal: 'obiettivi', cost: 'costi', calm: 'aggiornamento', pers: 'esigenza personale' })[x.t])}</small><div class="note" style="margin:2px 0 0">Hai scelto: <b>${esc(({ emp: 'Rassicuri', tec: 'Spieghi i dati', pro: 'Proponi un’azione', sal: 'Proponi un prodotto' })[x.s])}</b> · <b class="${x.sc >= 3 ? 'up' : x.sc < 0 ? 'dn' : ''}">${x.sc >= 3 ? 'ottima mossa' : x.sc >= 0 ? 'accettabile' : 'poco adatta'}</b></div></div>`).join('')}<div class="note">${(c.nt || 0) >= 2 ? 'Ora lo conosci: <b>' + esc(S.tr) + '</b>. ' + esc(M.TALK_TRD[S.tr]) : 'Parlandoci di più capirai meglio il suo carattere e quale tono funziona.'}</div><button class="btn primary blk" data-talkclose>Chiudi</button>`; }
    const n = S.step + 1, topic = S.topics[S.step];
    let h = `<div class="row" style="gap:6px;margin-bottom:8px"><span class="tag">Scambio ${n} di 2</span><span class="tag">${esc(M.A_TIER[c.tier].n)}</span><span class="note sp" style="margin:0;text-align:right">${S.nt >= 2 ? esc(S.tr) : 'carattere: ancora da capire'}</span></div>`;
    if (S.rea && S.step > 0) h += `<div class="card" style="border-left:3px solid var(--ac)"><small class="mut">${esc(S.name)}</small><div style="margin-top:2px">${esc(S.rea)}</div></div>`;
    h += `<div class="card acc"><small class="mut">${esc(S.name)} ti dice</small><div style="margin-top:4px;font-size:15px">${esc(TALKQ[topic](S.name).replace(/^[^:]+: /, ''))}</div></div><h3>Come rispondi?</h3>`;
    h += S.opts.map((o, i) => `<button class="card" data-talkans="${i}" style="width:100%;text-align:left;margin-bottom:8px"><span class="tag" style="margin-bottom:4px">${esc(o.lab)}</span><div style="margin-top:4px">${esc(o.t)}</div></button>`).join('');
    h += `<div class="note" style="margin-top:0">Il tono giusto dipende da ciò che il cliente vive e dal suo carattere.</div><button class="btn ghost blk sm" data-talkquick>Incontro rapido (senza dialogo)</button>`;
    return h;
  });
  sh.onAct = t => {
    const d = t.dataset;
    if (d.talkans !== undefined) { const r = G.advTalkAnswer(S, +d.talkans); if (!r || !r.ok) { toast((r && r.msg) || 'Non possibile', true); sh.close(); return true; } sh.render(); if (S.done) refresh(true); return true; }
    if (d.talkquick !== undefined) { const r = G.advMeet(S.cid); if (!r.ok) toast(r.msg || 'Non possibile', true); else toast('Incontro rapido fatto'); sh.close(); aRe(); return true; }
    if (d.talkclose !== undefined) { sh.close(); aRe(); return true; }
    return false;
  };
}
const TALKQ = {
  stress: n => `${n}: «Ho visto i mercati scendere e non dormo tranquillo. Ho fatto bene a investire? Dovrei uscire?»`,
  cash: n => `${n}: «Ho una bella somma ferma sul conto. Cosa ne facciamo?»`,
  goal: n => `${n}: «Possiamo rivedere i miei obiettivi? Voglio capire se sono ancora raggiungibili.»`,
  cost: n => `${n}: «Mi dici quanto mi costa tutto questo, in tutto? Voglio capirlo bene.»`,
  calm: n => `${n}: «Va tutto bene, volevo solo sentirti. Qualcosa da dirmi?»`,
  pers: n => `${n}: «Una cosa personale: potrei avere bisogno di soldi fra un po’, per una spesa grossa. Cosa mi consigli?»`
};

/* ---------- ui_h: pareri, proposte e grafici per cliente ---------- */
const aMoodE = m => ({ good: '🙂', ok: '😐', worry: '😟', angry: '😠' }[m] || '');
const aMoodN = m => ({ good: 'Contento', ok: 'Tranquillo', worry: 'Preoccupato', angry: 'Insoddisfatto' }[m] || '');
function aOpAge(c) { const dd = G.w.day - (c.op ? c.op.d : 0); return dd <= 1 ? 'oggi' : dd < 21 ? dd + ' giorni fa' : Math.round(dd / 21) + ' mesi fa'; }
function aOpinionCard(c, compact) {
  const o = c.op; if (!o) return `<h3>Cosa pensa</h3><div class="card"><div class="note" style="margin:0">${esc(c.name.split(' ')[0])} esprime un parere sul portafoglio ogni mese: il primo arriva tra poco.</div></div>`;
  const first = c.name.split(' ')[0], tone = o.mood === 'good' ? 'up' : o.mood === 'ok' ? '' : 'dn';
  let h = `<h3>${compact ? 'Cosa pensa ora' : 'Il parere di ' + esc(first)}</h3><div class="card${o.mood === 'angry' || o.mood === 'worry' ? ' acc' : ''}"><div class="row"><div class="sp"><b class="${tone}" style="font-size:15px">${aMoodE(o.mood)} ${esc(o.head)}</b></div><small class="mut">${aOpAge(c)}</small></div>`;
  h += o.ls.map(l => `<div style="background:var(--sf2);padding:9px 12px;border-radius:12px;font-size:14px;margin-top:8px"><span class="${l.s > 0 ? 'up' : l.s < 0 ? 'dn' : 'mut'}">${l.s > 0 ? '✓' : l.s < 0 ? '!' : '•'}</span> “${esc(l.t)}”</div>`).join('');
  if (o.ask && M.APK[o.ask]) h += `<div class="row" style="margin-top:10px;gap:8px"><div class="sp note" style="margin:0">Cosa vorrebbe: <b>${esc(M.APK[o.ask].n)}</b></div>${compact ? aBtn('stab', 'Vai alle proposte', { a: 'co' }) : ''}</div>`;
  return h + `</div>`;
}
function aOpHist(c) {
  const L = (c.oph || []).slice(1, 7); if (!L.length) return '';
  return `<h3>Pareri precedenti</h3><div class="card" style="padding:4px 12px">${L.map(x => `<div class="note" style="margin:8px 0"><b>${aMoodE(x.mood)} ${aMon(Math.max(0, G.w.day - x.d)) === 'scaduto' ? 'questo mese' : aMon(G.w.day - x.d) + ' fa'}</b> · ${esc(x.head)}<div style="font-size:12.5px;margin-top:2px">“${esc(x.t)}”</div></div>`).join('')}</div>`;
}
function aProposalsHtml(c) {
  const P = G.advProposals(c), ask = c.op && c.op.ask; let h = `<h3>Proposte concrete</h3><div class="note" style="margin-top:0">Ogni proposta è un'operazione precisa sul portafoglio: se il cliente accetta, viene eseguita subito. Reagisce in base al suo carattere, a quanto si fida di te e a come sta il portafoglio.</div>`;
  if (!P.length) h += `<div class="card"><div class="note" style="margin:0">Nessuna proposta sensata in questo momento: il portafoglio è in ordine, oppure ne avete già parlato da poco.</div></div>`;
  else h += P.sort((a, b) => (b.k === ask) - (a.k === ask)).map(p => `<div class="card${p.k === ask ? ' acc' : ''}"><div class="row" style="align-items:flex-start;gap:8px"><div class="sp"><b>${M.APK[p.k].ic} ${esc(M.APK[p.k].n)}</b>${p.k === ask ? ' <span class="tag">lo chiede lui</span>' : ''}<div class="note" style="margin:4px 0 0">${esc(p.det)}</div><div class="note" style="margin:4px 0 0;font-size:12px">${esc(p.imp)}</div></div>${aBtn('prop', 'Proponi', { a: c.id, b: p.id, cls: 'primary' })}</div></div>`).join('');
  if (c.pac) h = `<h3>PAC del cliente</h3><div class="card acc"><div class="row" style="align-items:center;gap:8px"><div class="sp"><b>🔁 ${F.big(Math.round(c.contrib * c.pac.pct))} al mese in ${esc(G.nameOf(c.pac.g))}</b><div class="note" style="margin:2px 0 0">${Math.round(c.pac.pct * 100)}% del versamento mensile · ${c.pac.n || 0} versamenti fatti · investiti ${F.big(c.pac.tot || 0)}</div></div><button class="btn ghost sm" data-ad="pacoff" data-a="${c.id}">Ferma</button></div></div>` + h;
  const L = c.px || []; if (L.length) h += `<h3>Le tue proposte</h3>` + L.slice(0, 5).map(x => `<div style="margin:8px 0"><div class="note" style="margin:0 0 3px"><b>Tu:</b> ${esc(x.n)} · ${esc(x.det)}</div><div style="background:var(--sf2);padding:9px 12px;border-radius:12px;font-size:14px"><b class="${x.o === 'yes' ? 'up' : x.o === 'no' ? 'dn' : ''}">${esc(c.name.split(' ')[0])} (${x.o === 'yes' ? 'accetta' : x.o === 'doubt' ? 'ci pensa' : 'rifiuta'}):</b> “${esc(x.t)}”</div></div>`).join('');
  return h;
}
/* ---- grafici ---- */
function aLegend(items) { return `<div class="row" style="flex-wrap:wrap;gap:2px 14px;font-size:12px;margin-top:6px">${items.map(([col, n, dash]) => `<span><span style="color:${col}">${dash ? '╌╌' : '━'}</span> ${esc(n)}</span>`).join('')}</div>`; }
function aStack(sn) {
  const L = sn.slice(-36), n = L.length; if (n < 2) return ''; const W = 600, H = 150, bw = (W - 8) / n; let s = `<svg class="chart" style="height:${H}px" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">`;
  L.forEach((x, i) => { let y = H; const tot = x.e.reduce((a, b) => a + Math.max(0, b), 0) || 1; x.e.forEach((v, k) => { const hh = Math.max(0, v) / tot * (H - 4); y -= hh; if (hh > .3) s += `<rect x="${4 + i * bw + .5}" y="${y}" width="${Math.max(1, bw - 1)}" height="${hh}" fill="${aCol[k]}"/>`; }); });
  return s + '</svg>';
}
function aHBars(rows, o) { // rows: [label, value, text]
  o = o || {}; const mx = Math.max(1e-9, ...rows.map(r => Math.abs(r[1]))); return rows.map(([n, v, t]) => `<div class="row" style="font-size:12.5px;margin:5px 0;gap:8px"><span style="width:${o.lw || 120}px;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(n)}</span><div class="sp"><div class="bar" style="height:8px"><i style="width:${Math.max(1, Math.abs(v) / mx * 100)}%;background:var(--${o.sign ? (v >= 0 ? 'up' : 'dn') : 'ac'})"></i></div></div><b class="num" style="min-width:54px;text-align:right">${t}</b></div>`).join('');
}
function aCharts(c) {
  const sn = c.sn || [], V = G.advVal(c), H = G.advHoldings(c), mix = G.advMix(c); let h = '';
  if (sn.length < 2) h += `<div class="card"><div class="note" style="margin:0">I grafici si riempiono ogni mese: servono almeno due mesi di storia. Intanto trovi qui la composizione di oggi.</div></div>`;
  if (sn.length >= 2) {
    const n0 = sn[0].nav, b0 = sn[0].bm, a = sn.map(x => +(x.nav / n0 * 100).toFixed(2)), b = sn.map(x => +(x.bm / b0 * 100).toFixed(2)), dates = sn.map(x => G.w.dates[Math.min(x.d, G.w.dates.length - 1)]);
    const dn = a[a.length - 1] - b[b.length - 1];
    const inv = sn.map(x => sn[0].v + ((x.cf || 0) - (sn[0].cf || 0))), pls = []; for (let i = 1; i < sn.length; i++) pls.push(sn[i].v - sn[i - 1].v - ((sn[i].cf || 0) - (sn[i - 1].cf || 0)));
    const last = sn[sn.length - 1], gain = last.v - inv[inv.length - 1];
    h += `<h3>Il portafoglio mese per mese</h3><div class="card"><div id="gc0"></div>${aLegend([['var(--up)', 'Valore del portafoglio'], ['var(--ac)', 'Capitale versato', 1]])}<div class="note" style="margin:6px 0 0">Valore oggi <b>${F.big(last.v)}</b> · capitale messo dal cliente <b>${F.big(inv[inv.length - 1])}</b> · risultato <b class="${cl(gain)}">${gain >= 0 ? '+' : '−'}${F.big(Math.abs(gain))}</b>${c.pac ? ' · versamenti PAC finora ' + F.big(c.pac.tot || 0) : ''}.</div></div>`;
    h += `<h3>Utile o perdita di ogni mese</h3><div class="card">${bars(pls, { h: 100 })}<div class="note" style="margin:6px 0 0">In euro, al netto dei versamenti e dei prelievi. Mese migliore ${pls.length ? '+' + F.big(Math.max(0, Math.max(...pls))) : '-'} · peggiore ${pls.length ? '−' + F.big(Math.abs(Math.min(0, Math.min(...pls)))) : '-'}.</div><div class="note" style="margin:8px 0 2px"><b>Ultimi mesi</b></div>${sn.slice(-6).reverse().map((x, j, A2) => { const i = sn.length - 1 - j; const p = i > 0 ? pls[i - 1] : 0, fl = i > 0 ? (x.cf || 0) - (sn[i - 1].cf || 0) : 0; return `<div class="row" style="padding:3px 0;font-size:13px"><span class="sp">${M.fmtDate(G.w.dates[Math.min(x.d, G.w.dates.length - 1)]).replace(/^\d+ /, '')}</span><span class="num" style="min-width:74px;text-align:right">${F.big(x.v)}</span><span class="num ${cl(p)}" style="min-width:74px;text-align:right">${p >= 0 ? '+' : '−'}${F.big(Math.abs(p))}</span><span class="num mut" style="min-width:64px;text-align:right">${fl ? (fl > 0 ? '+' : '−') + F.big(Math.abs(fl)) : ''}</span></div>`; }).join('')}<div class="row mut" style="font-size:11px;padding-top:2px"><span class="sp">mese</span><span style="min-width:74px;text-align:right">valore</span><span style="min-width:74px;text-align:right">risultato</span><span style="min-width:64px;text-align:right">versato</span></div></div>`;
    h += `<h3>Portafoglio contro indice</h3><div class="card"><div id="gc1"></div>${aLegend([['var(--up)', 'Portafoglio di ' + c.name.split(' ')[0]], ['var(--ac)', 'Indice «' + (M.BGN[c.bg] || '') + '»', 1]])}<div class="note" style="margin:6px 0 0">Da quando seguiamo il portafoglio: <b class="${cl(a[a.length - 1] - 100)}">${F.pct(a[a.length - 1] / 100 - 1, 1)}</b> contro <b>${F.pct(b[b.length - 1] / 100 - 1, 1)}</b> dell'indice scelto in base al rischio del cliente. <b class="${cl(dn)}">${dn >= 0 ? 'Sei avanti' : 'Sei indietro'} di ${Math.abs(dn).toFixed(1).replace('.', ',')} punti.</b></div></div>`;
    const cum = a.map(v => +(v - 100).toFixed(2)), cumB = b.map(v => +(v - 100).toFixed(2));
    let pk = -1e9, ddA = a.map(v => { pk = Math.max(pk, v); return +((v / pk - 1) * 100).toFixed(2); }); const mdd = Math.min(...ddA), ddNow = ddA[ddA.length - 1];
    let pkb = -1e9; const mddB = Math.min(...b.map(v => { pkb = Math.max(pkb, v); return (v / pkb - 1) * 100; }));
    const yrs = Math.max(1 / 12, (last.d - sn[0].d) / 252), tot = a[a.length - 1] / 100 - 1, totB = b[b.length - 1] / 100 - 1, ann = yrs >= 1 ? Math.pow(1 + tot, 1 / yrs) - 1 : null, annB = yrs >= 1 ? Math.pow(1 + totB, 1 / yrs) - 1 : null;
    const per = (k) => { if (sn.length <= k) return null; const i0 = sn.length - 1 - k; return [sn[sn.length - 1].nav / sn[i0].nav - 1, sn[sn.length - 1].bm / sn[i0].bm - 1]; };
    const prow = (lab, r) => `<div class="row" style="padding:4px 0;font-size:13px"><span class="sp">${lab}</span>${r ? `<span class="num ${cl(r[0])}" style="min-width:64px;text-align:right">${F.pct(r[0], 1)}</span><span class="num" style="min-width:64px;text-align:right;color:var(--mut)">${F.pct(r[1], 1)}</span><span class="num ${cl(r[0] - r[1])}" style="min-width:60px;text-align:right">${r[0] - r[1] >= 0 ? '+' : '−'}${(Math.abs(r[0] - r[1]) * 100).toFixed(1).replace('.', ',')}</span>` : '<span class="num" style="color:var(--mut)">–</span>'}</div>`;
    const yy = []; { const ys = {}; sn.forEach((x, i) => { const y = G.w.dates[Math.min(x.d, G.w.dates.length - 1)].slice(0, 4); ys[y] = i; }); let pi = 0; Object.keys(ys).forEach(y => { const ie = ys[y]; if (ie > pi) yy.push([y + (pi === 0 ? ' (da inizio)' : ''), [sn[ie].nav / sn[pi].nav - 1, sn[ie].bm / sn[pi].bm - 1]]); pi = ie; }); }
    h += `<h3>Rendimento del portafoglio</h3><div class="card"><div id="gc7"></div>${aLegend([['var(--up)', 'Portafoglio'], ['var(--ac)', 'Indice', 1]])}<div class="note" style="margin:6px 0 0">Rendimento cumulato dall'inizio: <b class="${cl(tot)}">${F.pct(tot, 1)}</b> contro ${F.pct(totB, 1)} dell'indice${ann !== null ? ` · all'anno <b class="${cl(ann)}">${F.pct(ann, 1)}</b> contro ${F.pct(annB, 1)}` : ''}. Il calcolo toglie l'effetto di versamenti e prelievi.</div></div>`;
    h += `<h3>Rendimento per periodo</h3><div class="card"><div class="row" style="font-size:11.5px;color:var(--mut);padding-bottom:2px"><span class="sp"></span><span style="min-width:64px;text-align:right">Portaf.</span><span style="min-width:64px;text-align:right">Indice</span><span style="min-width:60px;text-align:right">Diff. pt</span></div>${prow('Ultimo mese', per(1))}${prow('3 mesi', per(3))}${prow('6 mesi', per(6))}${prow('12 mesi', per(12))}${prow('Dall\'inizio', [tot, totB])}${yy.length ? '<div class="note" style="margin:8px 0 2px"><b>Anno per anno</b></div>' + yy.map(([y, r]) => prow(y, r)).join('') : ''}</div>`;
    h += `<h3>Caduta dal massimo</h3><div class="card"><div id="gc8"></div><div class="note" style="margin:6px 0 0">Quanto il portafoglio è sotto il suo punto più alto. Oggi <b class="${cl(ddNow)}">${ddNow >= -0.05 ? 'sui massimi' : ddNow.toFixed(1).replace('.', ',') + '%'}</b> · peggior caduta <b class="dn">${mdd.toFixed(1).replace('.', ',')}%</b> contro ${mddB.toFixed(1).replace('.', ',')}% dell'indice.</div></div>`;
    h += `<h3>Come è composto nel tempo</h3><div class="card">${aStack(sn)}<div class="row" style="flex-wrap:wrap;gap:2px 12px;font-size:12px;margin-top:6px">${aNm.map((n, i) => `<span><span style="color:${aCol[i]}">●</span> ${n}</span>`).join('')}</div><div class="note" style="margin:6px 0 0">Ogni colonna è un mese: vedi quando hai cambiato la distribuzione.</div></div>`;
    const rets = []; for (let i = 1; i < sn.length; i++) rets.push(sn[i].nav / sn[i - 1].nav - 1);
    h += `<h3>Rendimento di ogni mese</h3><div class="card">${bars(rets, { h: 100 })}<div class="note" style="margin:6px 0 0">Mese migliore ${F.pct(Math.max(...rets), 1)} · peggiore ${F.pct(Math.min(...rets), 1)} · ${rets.filter(x => x > 0).length} mesi positivi su ${rets.length}.</div></div>`;
    h += `<h3>Rischio nel tempo</h3><div class="card"><div id="gc4"></div><div class="note" style="margin:6px 0 0">Oscillazione annua del portafoglio (%). La linea tratteggiata è il limite adatto al cliente (${F.pc(sn[sn.length - 1].lim, 0)}).</div></div>`;
    S_pending = { cum, cumB, ddA, v0: sn.map(x => x.v), inv, a, b, dates, sd: sn.map(x => +(x.sd * 100).toFixed(2)), lim: sn[sn.length - 1].lim * 100 };
  }
  h += `<h3>Per tipo di strumento</h3><div class="card">${aHBars(M.AIC.map(([k, n]) => [n, mix[k] || 0, _pc0(mix[k] || 0)]).filter(r => r[1] >= .004).sort((x, y) => y[1] - x[1]))}</div>`;
  const hs = H.filter(x => x.g >= 0).sort((x, y) => Math.abs(y.pnl) - Math.abs(x.pnl)).slice(0, 8);
  if (hs.length) h += `<h3>Chi ha guadagnato e chi ha perso</h3><div class="card">${aHBars(hs.map(x => [x.name, x.pnl, (x.pnl >= 0 ? '+' : '−') + F.big(Math.abs(x.pnl))]), { sign: 1, lw: 140 })}<div class="note" style="margin:6px 0 0">Guadagno o perdita rispetto al costo, per le 8 posizioni più rilevanti.</div></div>`;
  const hr = H.filter(x => x.g >= 0 && x.cost > 0).sort((x, y) => y.w - x.w).slice(0, 8);
  if (hr.length) h += `<h3>Rendimento di ogni posizione</h3><div class="card">${aHBars(hr.map(x => [x.name, x.pnlp, F.pct(x.pnlp, 1)]), { sign: 1, lw: 140 })}<div class="note" style="margin:6px 0 0">Variazione rispetto al prezzo medio di carico, per le 8 posizioni più pesanti (nell'ordine del peso).</div></div>`;
  if (c.sath.length > 2) h += `<h3>Soddisfazione nel tempo</h3><div class="card"><div id="gc6"></div></div>`;
  return h;
}
let S_pending = null;
function aChartsMount(S, c) {
  const P = S_pending; S_pending = null; if (!P) { const e = $('#gc6', S.body); if (e && c.sath.length > 2) e.innerHTML = chartSVG(c.sath, { h: 100, id: 'g6', fy: v => Math.round(v), col: 'var(--ac)' }); return; }
  const e0 = $('#gc0', S.body); if (e0) mountChart(e0, P.v0, P.dates, { h: 150, id: 'g0', v2: P.inv, fv: v => F.big(v), fy: v => F.big(v) });
  const e1 = $('#gc1', S.body); if (e1) mountChart(e1, P.a, P.dates, { h: 160, id: 'g1', v2: P.b, fv: v => 'indice ' + v.toFixed(1), fy: v => v.toFixed(0) });
  const e7 = $('#gc7', S.body); if (e7) mountChart(e7, P.cum, P.dates, { h: 150, id: 'g7', nopct: 1, v2: P.cumB, fv: v => (v >= 0 ? '+' : '') + v.toFixed(1) + '%', fy: v => v.toFixed(0) + '%' });
  const e8 = $('#gc8', S.body); if (e8) e8.innerHTML = chartSVG(P.ddA, { h: 110, id: 'g8', col: 'var(--dn)', zero: 1, fy: v => v.toFixed(1).replace('.', ',') + '%' });
  const e4 = $('#gc4', S.body); if (e4) e4.innerHTML = chartSVG(P.sd, { h: 110, id: 'g4', base: P.lim, col: 'var(--ac)', fy: v => v.toFixed(0) + '%' });
  const e6 = $('#gc6', S.body); if (e6 && c.sath.length > 2) e6.innerHTML = chartSVG(c.sath, { h: 100, id: 'g6', fy: v => Math.round(v), col: 'var(--ac)' });
}
function aVoices() {
  const A = G.p.adv, L = A.clients.filter(c => c.op).sort((x, y) => x.op.sc - y.op.sc); if (!L.length) return '';
  const pick = L.filter(c => c.op.mood === 'angry' || c.op.mood === 'worry').slice(0, 3); const good = L.filter(c => c.op.mood === 'good').slice(-1); const rows = pick.concat(good);
  if (!rows.length) return '';
  return `<h3>Cosa dicono i clienti</h3><div class="card list" style="padding:2px 12px">${rows.map(c => `<button class="li" data-ad="cl" data-a="${c.id}"><div class="t"><b>${aMoodE(c.op.mood)} ${esc(c.name)}</b><small style="white-space:normal">“${esc(c.op.ls[0].t)}”</small></div><div class="p"><b class="num">${F.big(G.advVal(c))}</b></div></button>`).join('')}</div>`;
}

/* ---- messaggi ---- */
document.addEventListener('change', e => { const t = e.target; if (t && t.matches && t.matches('select[data-mc]')) { ui.amc = +t.value; refresh(true); } });
const aKI = { req: '✉️', out: '↩️', miss: '⏰', op: '💬', prop: '🤝' };
function aMsgUnread() { const A = G.p && G.p.adv; return A && A.msgs ? A.msgs.reduce((n, m) => n + (m.rd ? 0 : 1), 0) : 0; }
function aMessages() {
  const A = G.p.adv; A.msgs = A.msgs || []; const f = ui.amf || 'all', cid = ui.amc || 0, d = G.w.day;
  const openIds = new Set(A.inbox.filter(e => !e.done).map(e => e.id));
  let L = A.msgs.filter(m => (!cid || m.cid === cid) && (f === 'all' || (f === 'todo' && m.kind === 'req' && openIds.has(m.eid)) || (f === 'op' && m.kind === 'op') || (f === 'out' && (m.kind === 'out' || m.kind === 'miss' || m.kind === 'prop'))));
  const todo = A.inbox.filter(e => !e.done).length, un = aMsgUnread();
  const chips = [['all', 'Tutti' + (un ? ' · ' + un + ' nuovi' : '')], ['todo', 'Da rispondere' + (todo ? ' (' + todo + ')' : '')], ['op', 'Pareri'], ['out', 'Tue risposte']];
  let h = `<div class="seg sc" style="margin-bottom:8px">${chips.map(([k, n]) => `<button data-ad="mf" data-a="${k}" class="${f === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  const cs = A.clients.slice().sort((a, b) => a.name.localeCompare(b.name));
  h += `<select class="inp" data-mc="1" style="height:40px;margin-bottom:10px"><option value="0">Tutti i clienti</option>${cs.map(c => `<option value="${c.id}"${cid === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  if (!L.length) h += `<div class="card"><div class="note" style="margin:0">${A.msgs.length ? 'Nessun messaggio con questo filtro.' : 'Ancora nessun messaggio. Qui trovi tutto quello che i clienti ti scrivono: richieste, pareri mensili, reazioni alle tue proposte e le tue risposte.'}</div></div>`;
  let lastM = '';
  for (const m of L.slice(0, 80)) {
    const c = A.clients.find(x => x.id === m.cid), dt = G.w.dates[Math.min(m.d, G.w.dates.length - 1)], lab = M.fmtDate(dt).replace(/^\d+ /, '');
    if (lab !== lastM) { h += `<h3>${esc(lab)}</h3>`; lastM = lab; }
    const nm = c ? esc(c.name) : 'Cliente', when = M.fmtDate(dt).split(' ').slice(0, 2).join(' '), nw = m.rd ? '' : ' <span class="tag" style="background:var(--ac);color:#fff">nuovo</span>';
    const ev = m.kind === 'req' ? A.inbox.find(e => e.id === m.eid) : null;
    let body = esc(m.t), cls = '';
    if (m.kind === 'op') { cls = m.mood === 'angry' ? ' acc' : ''; }
    if (m.kind === 'out') body = `<span class="mut">Tu${m.ch ? ': ' + esc(m.ch) : ''}</span><br>${esc(m.t)}`;
    if (m.kind === 'prop') body = `<span class="mut">Tu: ${esc(m.n)}</span><br>${esc(m.t)} <span class="tag ${m.o === 'yes' ? 'up' : m.o === 'no' ? 'dn' : ''}">${m.o === 'yes' ? 'accettata' : m.o === 'no' ? 'rifiutata' : 'ci pensa'}</span>`;
    if (m.kind === 'miss') body = `<span class="dn">${esc(m.t)}</span>`;
    let act = '';
    if (ev && !ev.done) act = `${aEvExtra(ev, c)}<div class="note" style="margin:6px 0;font-size:12px">Rispondi entro ${Math.max(0, Math.round(ev.exp - d))} giorni.</div><div style="display:flex;flex-direction:column;gap:6px">${M.AEV[ev.key].o.map((o, i) => `<button class="btn ghost" data-ad="ans" data-a="${ev.id}" data-b="${i}" style="text-align:left;justify-content:flex-start;height:auto;padding:9px 12px">${esc(o[0])}</button>`).join('')}</div>`;
    else if (ev && ev.done) act = `<div class="note" style="margin:6px 0 0;font-size:12px">Già gestita.</div>`;
    h += `<div class="card${cls}" style="margin-bottom:8px"><div class="row" style="align-items:baseline;gap:8px"><b class="sp">${aKI[m.kind] || ''} ${m.mood ? aMoodE(m.mood) + ' ' : ''}${nm}${nw}</b><small class="mut">${esc(when)}</small></div><div style="margin-top:4px;font-size:14px">${body}</div>${act}${c ? `<button class="btn ghost sm" data-ad="cl" data-a="${c.id}" style="margin-top:8px">Apri scheda</button>` : ''}</div>`;
  }
  for (const m of A.msgs) m.rd = 1;
  return h;
}

/* ---- PAC scelto dal consulente ---- */
function aPacOpts(c, sel) {
  const suit = M.pacFind(G, c), fs = G.w.funds.filter(f => (f.kind === 'e' || f.kind === 'm') && G.tradable(f.gid));
  const opt = f => `<option value="${f.gid}"${f.gid === sel ? ' selected' : ''}>${esc(f.tk)} · ${esc(f.name)}${f.kind === 'm' && f.stars ? ' · ' + '★'.repeat(f.stars) : ''} · TER ${String(f.ter.toFixed(2)).replace('.', ',')}%</option>`;
  return (suit ? `<optgroup label="Consigliato per il suo profilo">${opt(suit)}</optgroup>` : '') + `<optgroup label="ETF">${fs.filter(f => f.kind === 'e' && (!suit || f.gid !== suit.gid)).map(opt).join('')}</optgroup><optgroup label="Fondi attivi">${fs.filter(f => f.kind === 'm').sort((a, b) => (b.stars || 0) - (a.stars || 0)).map(opt).join('')}</optgroup>`;
}
function aEvExtra(e, c) {
  if (e.key !== 'pacreq' || !c) return '';
  const f0 = G.advEtfBy({ tk: e.x.tk });
  return `<small class="mut" style="display:block;margin:0 0 3px">Strumento del PAC (puoi cambiarlo: il cliente decide se si fida)</small><select class="inp" data-pq="${e.id}" style="height:42px;margin-bottom:8px">${aPacOpts(c, f0 ? f0.gid : -1)}</select>`;
}
function aLiqCard(c) {
  const L = G.advLiq(c), tot = Math.max(1, L.cash, L.em), pk = L.keep / tot * 100, pf = L.free / tot * 100;
  return `<h3>Liquidità</h3><div class="card"><div class="row" style="font-size:13px;margin-bottom:6px"><span class="sp">Sul conto</span><b class="num">${F.big(L.cash)}</b></div><div class="bar" style="display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--sf2)"><i style="width:${pk}%;background:var(--ac)"></i><i style="width:${pf}%;background:var(--up)"></i></div>`
    + `<div class="row" style="padding:7px 0 2px;font-size:13px"><span class="sp"><span style="color:var(--ac)">●</span> Fondo emergenza da tenere<div class="note" style="margin:0">${L.mo >= 1 ? 'circa ' + Math.round(L.mo) + ' mesi di versamento' : 'riserva per imprevisti'} · ${L.short > 0 ? '<b class="dn">mancano ' + F.big(L.short) + '</b>' : 'coperto'}</div></span><b class="num">${F.big(L.em)}</b></div>`
    + `<div class="row" style="padding:5px 0;font-size:13px"><span class="sp"><span style="color:var(--up)">●</span> Disponibile da investire</span><b class="num ${L.free > 0 ? 'up' : 'mut'}">${F.big(L.free)}</b></div>`
    + `${L.free > Math.max(500, L.V * .02) ? `<button class="btn primary blk" data-ad="invfree" data-a="${c.id}" style="margin-top:6px">Investi ${F.big(L.free)} nel mix attuale</button>` : ''}</div>`;
}
function aRentCard(c) {
  const R = G.advRentInfo(c); if (!R) return '';
  const im = R.inc / 12, pct = Math.min(100, R.cov * 100), ok = R.cov >= 1;
  return `<h3>Rendita richiesta</h3><div class="card"><div class="row" style="font-size:13px"><span class="sp">Preleva al mese</span><b class="num">${F.big(R.draw)}</b></div><div class="row" style="font-size:13px;padding:3px 0"><span class="sp">Dividendi e cedole stimati al mese</span><b class="num ${ok ? 'up' : ''}">${F.big(im)}</b></div><div class="bar" style="height:10px;border-radius:6px;overflow:hidden;background:var(--sf2);margin:6px 0"><i style="display:block;height:100%;width:${pct}%;background:${ok ? 'var(--up)' : 'var(--ac)'}"></i></div><div class="note" style="margin:0">${ok ? 'I proventi coprono il prelievo: il capitale non si consuma.' : 'I proventi coprono il ' + Math.round(R.cov * 100) + '% del prelievo; il resto viene dal capitale.'}</div>${ok ? '' : `<button class="btn primary blk" data-ad="rentbuild" data-a="${c.id}" style="margin-top:8px">Sposta su ETF e fondi a distribuzione</button>`}</div>`;
}
function aResCard(c) {
  if (!M.Res) return ''; const L = G.advLiq(c); const inc = !!c.goals.find(g => g.kind === 'income' && !g.done);
  const grp = inc ? 'dist' : c.rs <= 2 ? 'ob' : c.rs === 3 ? 'bil' : 'az'; let rec = [];
  try { rec = M.Res.recsFunds(G, 'e', grp, 'cons').filter(r => G.tradable(r.g)).slice(0, 3); } catch (e) { rec = []; } if (!rec.length) return '';
  return `<h3>Dalla Ricerca</h3><div class="card list">${rec.map(r => `<div class="li" style="display:block"><div class="row"><b class="sp">${esc(G.nameOf(r.g))}</b><span class="num">${(r.x.yld > .005 ? F.pc(r.x.yld, 1) + ' reddito · ' : '')}${r.x.stars ? '★'.repeat(r.x.stars) : ''}</span></div><div class="note" style="margin:2px 0 6px">${r.why[0] ? esc(r.why[0][0]) : 'Adatto al profilo del cliente'}</div><div class="row" style="gap:6px"><button class="btn ghost sm" data-rinfo="${r.g}">Scheda</button>${L.free > 300 ? `<button class="btn primary sm" data-ad="invres" data-a="${c.id}" data-b="${r.g}">Investi ${F.big(L.free)}</button>` : ''}</div></div>`).join('')}</div><div class="note" style="margin-top:0">Selezione della Ricerca per ${inc ? 'chi vuole una rendita' : 'il profilo di rischio del cliente'}. La scelta resta tua.</div>`;
}
function aPacCard(c) {
  const sel = c.pac ? c.pac.g : -1;
  const fs = G.w.funds.filter(f => (f.kind === 'e' || f.kind === 'm') && G.tradable(f.gid));
  const pct = c.pac ? Math.round(c.pac.pct * 100) : 80;
  let h = '<h3>PAC mensile</h3><div class="card">';
  if (!(c.contrib > 0)) return h + '<div class="note" style="margin:0">Questo cliente non ha un versamento mensile: non si può impostare un PAC.</div></div>';
  h += c.pac ? `<div class="row" style="align-items:center;gap:8px"><div class="sp"><b>🔁 ${F.big(Math.round(c.contrib * c.pac.pct))} al mese in ${esc(G.nameOf(c.pac.g))}</b><div class="note" style="margin:2px 0 0">${c.pac.fr === 3 ? 'ogni trimestre · ' : ''}${c.pac.n || 0} acquisti · investiti ${F.big(c.pac.tot || 0)}</div></div><button class="btn ghost sm" data-ad="pacoff" data-a="${c.id}">Ferma</button></div>` : `<div class="note" style="margin:0 0 8px">Il versamento mensile (${F.eur(c.contrib)}) resta in cassa finché non lo investi. Con il PAC lo investi da solo ogni mese nello strumento che scegli.</div>`;
  h += `<small class="mut" style="display:block;margin:10px 0 3px">Strumento</small><select class="inp" id="pac-g" style="height:42px">${aPacOpts(c, sel)}</select>`;
  h += `<small class="mut" style="display:block;margin:10px 0 3px">Quota del versamento mensile</small><select class="inp" id="pac-p" style="height:42px">${[25, 50, 75, 100].map(v => `<option value="${v}"${v === (pct >= 90 ? 100 : pct >= 63 ? 75 : pct >= 38 ? 50 : 25) ? ' selected' : ''}>${v}%</option>`).join('')}</select>`;
  h += `<small class="mut" style="display:block;margin:10px 0 3px">Frequenza degli acquisti</small><select class="inp" id="pac-f" style="height:42px"><option value="1"${!c.pac || c.pac.fr !== 3 ? ' selected' : ''}>Ogni mese</option><option value="3"${c.pac && c.pac.fr === 3 ? ' selected' : ''}>Ogni trimestre (accumuli 3 versamenti)</option></select>`;
  return h + `<button class="btn primary blk" data-ad="pacset" data-a="${c.id}" style="margin-top:10px">${c.pac ? 'Cambia PAC' : 'Attiva PAC'}</button></div>`;
}

/* blocca il menu contestuale/selezione sul tocco prolungato, tranne nei campi di testo */
document.addEventListener('contextmenu', e => { const t = e.target; if (!(t && t.closest && t.closest('input,textarea,select,.sel'))) e.preventDefault(); });
document.addEventListener('selectstart', e => { const t = e.target && (e.target.nodeType === 3 ? e.target.parentElement : e.target); if (!(t && t.closest && t.closest('input,textarea,select,.sel'))) e.preventDefault(); });


/* ---- filtri del Mercato (ETF, fondi, obbligazioni, materie prime, cripto) ---- */
document.addEventListener('change', e => {
  const t = e.target; if (!(t && t.matches && t.matches('select[data-mf]'))) return;
  const MF = ui.mfs && ui.mfs[ui.cls]; if (!MF) return; if (t.dataset.mf === 'sort') { MF.sort = t.value; MF.dir = 0; } else MF[t.dataset.mf] = t.value; ui.page = 1; renderMain(true);
});
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-mfsub],[data-mfdir],[data-mfreset]') : null; if (!t) return; const MF = ui.mfs && ui.mfs[ui.cls]; if (!MF) return;
  if (t.dataset.mfreset) { MF.f1 = ''; MF.f2 = ''; MF.f3 = ''; MF.f4 = ''; MF.f5 = ''; MF.f6 = ''; MF.f7 = ''; MF.fy = ''; ui.page = 1; renderMain(true); return; }
  if (t.dataset.mfsub) { MF.sub = t.dataset.mfsub; MF.f1 = ''; MF.f2 = ''; MF.sort = 'def'; MF.dir = 0; } else { const SO = M.ASORT[ui.cls === 'b' ? MF.sub : ({ e: 'etf', m: 'fund' })[ui.cls]] || [], cur = SO.find(x => x[0] === MF.sort), ed = MF.dir || (cur ? cur[2] : 1); MF.dir = -ed; }
  ui.page = 1; renderMain(true);
});

