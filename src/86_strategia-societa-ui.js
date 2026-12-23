/* ============ Mercato Vivo — strategia e prodotti: interfaccia (v3.37) ============ */
function strHtml(c) {
  if (!G.strOn || !G.strOn()) return '<div class="note">Non disponibile in questa partita.</div>';
  const fx = G.strFx(c), m = c.m || G.companyMetrics(c), rd = G.strRead(c), yrs = Math.round(fx.age / 12 * 10) / 10;
  let h = `<div class="grid3">${kvh('Linee di prodotto', 1 + fx.ln + '/4')}${kvh('Età della gamma', yrs + ' anni', fx.age > 24 ? 'dn' : '')}${kvh('Effetto gamma datata', fx.lc < 1 ? '−' + F.pc(1 - fx.lc, 1) + ' domanda' : 'nessuno', fx.lc < 1 ? 'dn' : '')}</div>`;
  h += `<div class="note">${rd.st.length ? '<b class="up">Punti di forza:</b> ' + rd.st.join(', ') + '.<br>' : ''}${rd.wk.length ? '<b class="dn">Punti deboli:</b> ' + rd.wk.join(', ') + '.' : ''}${!rd.st.length && !rd.wk.length ? 'Nessun elemento strategico particolare.' : ''}</div>`;
  const T = M.CTYPES[c.type], ppl = (T.en || 'dipendenti').toLowerCase(), sg = x => `<b class="${cl(x)}">${x >= 0 ? '+' : '−'}${F.big(Math.abs(x))}</b>`, mth = x => { const n = Math.max(1, Math.round(x)); return n === 1 ? '1 mese' : n + ' mesi'; };
  const row = (lab, sub, btn, body) => `<div style="padding:8px 0;border-top:1px solid rgba(0,0,0,.08)"><div class="row"><span class="sp"><b>${lab}</b><br><small class="mut">${sub}</small></span>${btn}</div>${body}</div>`;
  /* consiglio: conviene adesso / prima assumi / non conviene, con i numeri che lo spiegano */
  const plan = p => {
    const what = p.kind === 'line' ? 'la linea' : 'il rinnovo', tag = { ok: ['Conviene adesso', 'up'], grow: ['Prima assumi', 'dn'], no: ['Non conviene adesso', 'dn'], wait: ['Non serve ancora', 'mut'] }[p.v];
    let t = `<b class="${tag[1]}">${tag[0]}.</b> `;
    if (p.v === 'wait') return `<div class="note" style="margin:4px 0 0">${t}La gamma è fresca: il calo della domanda comincia tra ${mth(p.wait)}.</div>`;
    if (p.v === 'grow') t += `Oggi servi solo il ${F.pc(p.served, 0)} dei clienti che vorrebbero comprare: nuova domanda andrebbe persa. Con ${F.n0(p.full)} ${ppl} in più guadagni già ${sg(p.fullGain)} al mese senza spendere in sviluppo; poi ${what} aggiunge ${sg(p.gain)}.`;
    else if (p.v === 'ok') t += `${p.add > 0 ? `Assumendo anche ${F.n0(p.add)} ${ppl}` : 'Con le persone di oggi'} rende ${sg(p.gain)} al mese e rientri in circa ${mth(p.pb)}.`;
    else t += p.gain > 0 ? `Renderebbe ${sg(p.gain)} al mese, ma il rientro richiede circa ${mth(p.pb)}.` : 'La domanda in più non basta a coprire i costi.';
    return `<div class="note" style="margin:4px 0 0">${t}${p.add > 0 ? `<br>Senza assumere nessuno: ${sg(p.now)} al mese.` : ''}</div>`;
  };
  h += '<div class="card" style="margin-top:6px">';
  if (fx.ln < 3) h += row('Nuova linea di prodotto', 'allarga il mercato e smorza gli alti e bassi della domanda, ma aggiunge complessità', `<button class="btn sm" data-str="launch">Lancia · ${F.big(G.strLaunchCost(c))}</button>`, plan(G.strPlan(c, 'line')));
  if (fx.ln > 0) { const w = G.strWhatIf(c, { ln: fx.ln - 1 }), d = w.m1.ebitda - w.m0.ebitda; h += row('Chiudi l\'ultima linea', 'niente rimborso: l\'investimento fatto resta', '<button class="btn ghost sm" data-str="drop">Chiudi</button>', `<div class="note" style="margin:4px 0 0">Con le persone di oggi: EBITDA ${sg(d)} al mese.</div>`); }
  const can = fx.age >= 12; h += row('Rinnovo di gamma', can ? 'azzera l\'età della gamma, qualità +3 e marchio +2' : 'rinnovata da poco: attendi almeno un anno', `<button class="btn ${can ? '' : 'ghost'} sm" data-str="renew">Rinnova · ${F.big(G.strRenewCost(c))}</button>`, plan(G.strPlan(c, 'renew')));
  return h + `</div><div class="note">Dopo 2 anni senza rinnovare la gamma la domanda cala fino al 20%. Linee e rinnovo portano <b>più clienti</b>, non più capacità: rendono solo se hai le persone per servirli. Le linee aggiuntive rendono sempre meno (la quarta vale molto meno della seconda) e ognuna costa ogni mese in complessità. I costi di sviluppo si ammortizzano in 5 anni.</div>`;
}
