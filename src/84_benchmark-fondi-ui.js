/* ============ Mercato Vivo — indice di riferimento dei fondi: interfaccia (v3.35) ============ */
const bmOpts = (sel, withAuto, autoName) => `<select class="inp" id="bmsel">${withAuto ? `<option value="0"${!sel ? ' selected' : ''}>Automatico${autoName ? ' — ' + esc(autoName) : ''}</option>` : ''}${G.w.benchList().map(x => `<option value="${x.g}"${sel === x.g ? ' selected' : ''}>${esc(x.name)}${x.ref && x.sub ? '' : ''}</option>`).join('')}</select>`;
const bmPc = v => v === null || v === undefined ? '—' : F.pct(v, 1);
function bmStatsHtml(gid, bg) {
  const w = G.w, rows = w.benchPeriods(gid, bg).map(r => [r.lb, r.s]);
  if (!rows.length) return '<div class="note" style="margin:6px 0 0">Serve almeno un mese di storia del fondo per il confronto.</div>';
  let h = `<table class="tbl" style="width:100%;margin-top:8px"><tr><th></th><th>Fondo</th><th>Indice</th><th>Differenza</th></tr>${rows.map(([lb, s]) => `<tr><td>${lb}</td><td class="num ${cl(s.rf)}">${bmPc(s.rf)}</td><td class="num ${cl(s.ri)}">${bmPc(s.ri)}</td><td class="num ${cl(s.ex)}">${bmPc(s.ex)}</td></tr>`).join('')}</table>`;
  const l = rows[rows.length - 1][1]; const te = rows.map(r => r[1]).filter(s => s.te !== null).pop(), ir = rows.map(r => r[1]).filter(s => s.ir !== null).pop();
  if (te || ir) h += `<div class="grid2" style="margin-top:8px">${kvh('Tracking error (annuo)', te ? bmPc(te.te) : '—')}${kvh('Information ratio', ir ? F.n2(ir.ir) : '—')}</div>`;
  return h;
}
function bmFundHtml(gid) {
  const b = G.fundBench(gid); if (!b) return '';
  return `<h3>Indice di riferimento</h3><div class="card"><label class="f" style="margin-top:0">Confronto con</label>${bmOpts(b.auto ? 0 : b.g, true, b.auto ? b.info.name : '')}<div class="note" style="margin:6px 0 0">${b.auto ? 'Scelta automatica: l\'indice più simile alla composizione del fondo.' : 'Scelto da te.'} ${G.st.ext >= 48 ? '' : 'Serve a leggere i risultati.'}</div>${bmVerdict(gid, b)}${bmStatsHtml(gid, b.g)}</div>`;
}
function bmVerdict(gid, b) {
  const ps = G.w.benchPeriods(gid, b.g)[0]; if (!ps) return ''; const s = ps.s, pt = Math.abs(s.ex * 100).toFixed(1).replace('.', ',');
  let h = `<div style="margin-top:8px"><b class="${cl(s.ex)}">${Math.abs(s.ex) < .0005 ? 'In linea con l\'indice' : s.ex > 0 ? 'Batti l\'indice di ' + pt + ' punti' : 'Resti sotto l\'indice di ' + pt + ' punti'}</b> <small class="mut">(${ps.k === 252 ? 'ultimo anno' : ps.lb.toLowerCase().replace(' (', ', ').replace(')', '')})</small></div>`;
  if (G.st.ext >= 48) { const fit = Math.round(G.w.benchFit(G.w.fundMap[gid], b.g) * 100); h += `<div class="note" style="margin:4px 0 0">I clienti giudicano il fondo contro questo indice.${!b.auto && fit < 70 ? ' Coerenza con il fondo ' + fit + '%: un indice poco simile rende meno credibile il sorpasso.' : ''}</div>`; }
  return h;
}
function bmAssetHtml(gid) {
  const b = G.fundBench(gid); if (!b || b.own) return '';
  return `<h3>Indice di riferimento</h3><div class="card"><div class="row"><div class="sp"><b>${esc(b.info.name)}</b></div><small class="mut">scelto dal gestore</small></div>${bmStatsHtml(gid, b.g)}</div>`;
}
function bmRivHtml(R) {
  const x = G.amRivBench(R); if (!x) return '';
  const nm = x.parts.map(p => F.pc(p[0], 0) + ' ' + p[1]).join(' + ');
  return `<div class="card"><small class="mut">INDICE DI RIFERIMENTO DEL GESTORE</small><div style="margin-top:4px"><b>${nm}${x.cash > .005 ? ' + ' + F.pc(x.cash, 0) + ' liquidità' : ''}</b></div>${x.why ? `<div class="note" style="margin:4px 0 0">${x.why === 'facile' ? 'Indice più facile da battere del suo portafoglio: i clienti attenti ne tengono conto.' : x.why === 'ambizioso' ? 'Ha scelto un indice difficile da battere.' : 'Scelto perché è il più simile al suo portafoglio.'} Scostamento annuo ${F.pc(x.te || 0, 1)}.</div>` : ''}<div class="note" style="margin:6px 0 0">Rendimento rispetto all'indice (12 mesi): <b class="num ${cl(R.rel || 0)}">${R.rel === undefined ? '—' : F.pct(R.rel, 1)}</b></div></div>`;
}
function bmBind(sh, gid) {
  const e = $('#bmsel', sh.body); if (!e) return;
  e.addEventListener('change', () => { G.setFundBench(gid, +e.value); sh.render(); });
}
