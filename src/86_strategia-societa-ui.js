/* ============ Mercato Vivo — strategia e prodotti: interfaccia (v3.37) ============ */
function strHtml(c) {
  if (!G.strOn || !G.strOn()) return '<div class="note">Non disponibile in questa partita.</div>';
  const fx = G.strFx(c), m = c.m || G.companyMetrics(c), rd = G.strRead(c), cur = G.strWhatIf(c, {}), yrs = Math.round(fx.age / 12 * 10) / 10;
  let h = `<div class="grid3">${kvh('Linee di prodotto', 1 + fx.ln + '/4')}${kvh('Età della gamma', yrs + ' anni', fx.age > 36 ? 'dn' : '')}${kvh('Effetto gamma datata', fx.lc < 1 ? '−' + F.pc(1 - fx.lc, 1) + ' domanda' : 'nessuno', fx.lc < 1 ? 'dn' : '')}</div>`;
  h += `<div class="note">${rd.st.length ? '<b class="up">Punti di forza:</b> ' + rd.st.join(', ') + '.<br>' : ''}${rd.wk.length ? '<b class="dn">Punti deboli:</b> ' + rd.wk.join(', ') + '.' : ''}${!rd.st.length && !rd.wk.length ? 'Nessun elemento strategico particolare.' : ''}</div>`;
  const line = (lab, w, btn, sub) => { const d = w.m1.ebitda - w.m0.ebitda, dr = w.m1.rev - w.m0.rev; return `<div style="padding:8px 0;border-top:1px solid rgba(0,0,0,.08)"><div class="row"><span class="sp"><b>${lab}</b><br><small class="mut">${sub}</small></span>${btn}</div><div class="note" style="margin:4px 0 0">A regime: ricavi <b class="${cl(dr)}">${dr >= 0 ? '+' : '−'}${F.big(Math.abs(dr))}</b>, EBITDA <b class="${cl(d)}">${d >= 0 ? '+' : '−'}${F.big(Math.abs(d))}</b> al mese.</div></div>`; };
  h += '<div class="card" style="margin-top:6px">';
  if (fx.ln < 3) { const cost = G.strLaunchCost(c); h += line('Nuova linea di prodotto', G.strWhatIf(c, { ln: fx.ln + 1 }), `<button class="btn sm" data-str="launch">Lancia · ${F.big(cost)}</button>`, 'allarga il mercato, smorza gli alti e bassi della domanda, ma aggiunge complessità'); }
  if (fx.ln > 0) h += line('Chiudi l\'ultima linea', G.strWhatIf(c, { ln: fx.ln - 1 }), '<button class="btn ghost sm" data-str="drop">Chiudi</button>', 'niente rimborso: l\'investimento fatto resta');
  const can = fx.age >= 12; h += line('Rinnovo di gamma', G.strWhatIf(c, { renew: 1 }), `<button class="btn ${can ? '' : 'ghost'} sm" data-str="renew">Rinnova · ${F.big(G.strRenewCost(c))}</button>`, can ? 'azzera l\'età della gamma, qualità +3 e marchio +2' : 'rinnovata da poco');
  return h + `</div><div class="note">Dopo 3 anni senza rinnovare la gamma la domanda cala fino al 15%. Le linee aggiuntive rendono sempre meno (la quarta vale molto meno della seconda) e ognuna costa ogni mese in complessità. I costi di sviluppo si ammortizzano in 5 anni.</div>`;
}
