/* ============ Mercato Vivo — cosa chiedono i risparmiatori: interfaccia (v3.40) ============ */
const rtBar = h => `<div style="height:6px;border-radius:3px;background:var(--bd);overflow:hidden;margin-top:4px"><div style="height:100%;width:${Math.round(h)}%;background:${h >= 60 ? 'var(--up)' : h < 40 ? 'var(--dn)' : 'var(--ac)'}"></div></div>`;
const rtCls = h => h >= 60 ? 'up' : h < 40 ? 'dn' : 'mut';
const rtRow = (n, sub, h, act) => `<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="row" style="gap:8px"><div class="sp" style="min-width:0"><b>${esc(n)}</b>${sub ? `<div class="note" style="margin:0">${sub}</div>` : ''}</div><div style="text-align:right"><b class="${rtCls(h)}">${M.rtWord(h)}</b><div class="note num" style="margin:0">${Math.round(h)}/100</div></div>${act || ''}</div>${rtBar(h)}</div>`;
const rtEx = x => Math.abs(x) < .01 ? 'in linea con il mercato negli ultimi 6 mesi' : `<span class="num ${cl(x)}">${F.pct(x, 0)}</span> sul mercato in 6 mesi`;
function rtReqHtml(q) {
  const wk = Math.max(1, Math.ceil((q.exp - G.w.day) / 5)), f = q.g !== undefined && q.g >= 0 ? G.w.fundMap[q.g] : null, pg = Math.min(1, q.got / q.size);
  let h = `<div class="card acc"><div class="note" style="margin:0"><b>${esc(q.by)}</b> cercano ${q.k === 'e' ? 'un <b>ETF</b>' : 'un <b>fondo comune</b>'} su <b>«${esc(M.rtName(q))}»</b> con costo fino <b>${M.pcA(q.ter)}</b>. Domanda stimata <b>${F.big(q.size)}</b>.</div>`;
  if (q.end) return h + `<div class="note" style="margin:6px 0 0">${q.end === 'servita' ? 'Richiesta soddisfatta: tutto raccolto.' : q.end === 'chiusa' ? 'Chiusa: raccolti ' + F.big(q.got) + '.' : 'Persa: l\'ha raccolta ' + esc(q.to || 'un concorrente') + '.'}</div></div>`;
  if (f) h += `<div class="note" style="margin:6px 0 4px">Risponde <b>${esc(f.name)}</b>: arrivati ${F.big(q.got)} su ${F.big(q.size)}. Più stelle ha il fondo, più in fretta arriva il resto.</div>${rtBar(pg * 100)}<div class="note" style="margin:6px 0 0;font-size:12px">Si chiude tra ${wk} settimane.</div>`;
  else {
    const near = G.p.am.funds.map(g => [g, G.rtWhy(g, q), G.rtShare(G.w.fundMap[g], q)]).filter(x => x[2] >= .25).sort((a, b) => b[2] - a[2])[0];
    h += `<div class="note" style="margin:6px 0 0;font-size:12px">${near ? `Il tuo fondo più vicino è <b>${esc(G.w.fundMap[near[0]].name)}</b>: ${esc(near[1])}. ` : ''}Serve almeno il 60% nel tema. Scade tra ${wk} settimane, poi la raccoglie un concorrente.</div><button class="btn ac sm" data-rt="mk" data-a="${q.id}" style="margin-top:8px">Crea ${q.k === 'e' ? 'l\'ETF' : 'il fondo'}</button>`;
  }
  return h + '</div>';
}
function rtCard() {
  if (!G.rtOn()) return ''; const S = G.rtS(); if (!S.h) return '';
  const op = S.rq.filter(q => !q.end), L = G.rtList(); let h = '<h3>Cosa chiedono i risparmiatori</h3>'; for (const q of op) h += rtReqHtml(q);
  h += `<div class="card" style="padding:4px 12px 12px"><div class="note" style="margin:8px 0 0">I micro-settori più richiesti oggi${op.length ? '' : '. Nessuna richiesta aperta in questo momento'}.</div>${L.slice(0, 4).map(x => rtRow(x.n, rtEx(x.x), x.h)).join('')}<button class="btn ghost blk sm" data-rt="all" style="margin-top:10px">Vedi tutti i micro-settori e i tipi di fondo</button></div>`;
  return h;
}
function openRetail() {
  const S0 = { v: 'sub' };
  const sh = openSheet('Cosa chiedono i risparmiatori', () => {
    const S = G.rtS(); if (!S.h) return '<div class="note">Serve qualche settimana di mercato.</div>';
    let h = `<div class="seg" style="margin-bottom:10px">${[['sub', 'Micro-settori'], ['cat', 'Tipi di fondo'], ['req', 'Richieste']].map(([k, n]) => `<button data-rv="${k}" class="${S0.v === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (S0.v === 'sub') h += `<div class="note">La domanda segue l'andamento degli ultimi 6 mesi e le mode. Un fondo concentrato su un tema richiesto raccoglie di più, su un tema dimenticato di meno. Si aggiorna ogni mese.</div><div class="card" style="padding:4px 12px">${G.rtList().map(x => rtRow(x.n, esc(M.SECT[x.s].n) + ' · ' + rtEx(x.x), x.h)).join('')}</div>`;
    else if (S0.v === 'cat') h += `<div class="note">I monetari piacciono quando i tassi sono alti o in borsa c'è paura; gli azionari dopo un anno buono.</div><div class="card" style="padding:4px 12px">${Object.keys(S.c).sort((a, b) => S.c[b] - S.c[a]).map(k => rtRow(M.RT_CAT[k], k === 'mon' ? 'tasso di mercato ' + F.n2(G.monNet(0)) + '%' : '', S.c[k])).join('')}</div>`;
    else h += `<div class="grid3">${kvh('Soddisfatte', S.dn)}${kvh('Perse', S.ls, S.ls ? 'dn' : '')}${kvh('Raccolta portata', F.big(S.tot), cl(S.tot))}</div>` + (S.rq.length ? S.rq.map(rtReqHtml).join('') : '<div class="note">Ancora nessuna richiesta. Arrivano più spesso quando la tua reputazione cresce.</div>');
    return h;
  });
  sh.onAct = t => { if (t.dataset.rv) { S0.v = t.dataset.rv; sh.render(); return true; } return false; };
}
function rtFundHtml(gid) {
  if (!G.rtOn()) return ''; const S = G.rtS(), R = S.h ? G.rtFund(gid) : null, d = G.p.am.fd[gid], f = G.w.fundMap[gid]; if (!R || !d) return '';
  const pc = Math.round((R.mult - 1) * 100); let h = `<h3>Domanda dei risparmiatori</h3><div class="card">${f.mon ? `<div class="row"><div class="sp"><b>Rendimento netto per il cliente</b></div><b class="num ${cl(G.monNet(f.ter))}">${F.n2(G.monNet(f.ter))}% l'anno</b></div>` : rtRow(R.top >= 0 ? M.SUBS[R.top >> 2][R.top & 3] : M.RT_CAT[R.cat], R.top >= 0 ? rtEx(S.x[R.top]) : 'tipo di fondo', R.heat)}<div class="note" style="margin:8px 0 0">${Math.abs(pc) < 3 ? 'La domanda non cambia la raccolta di questo fondo.' : `La nuova raccolta è ${pc > 0 ? 'più alta' : 'più bassa'} del <b class="${cl(pc)}">${Math.abs(pc)}%</b> rispetto a un fondo nella media.`}${f.mon ? ' Nei giorni di paura in borsa arriva altro denaro.' : ''}${d.rtl ? ' Dalle richieste dei risparmiatori sono arrivati <b>' + F.big(d.rtl) + '</b>.' : ''}</div></div>`;
  return h;
}
function rtMake(id) {
  const q = G.rtS().rq.find(x => x.id === id); if (!q || q.end) return toast('La richiesta è scaduta', true); const nm = q.t === 'mon' ? 'Monetario Euro' : M.SUBS[q.s][q.b] + (q.r >= 0 ? ' ' + M.REG[q.r].n : '');
  const pre = { kind: q.k, prod: q.k === 'e' ? 'etf' : 'fc', name: nm, ter: q.ter, sk: q.t === 'mon' ? 'mon' : 'flt' }; if (q.t !== 'mon') pre.fl = { rg: q.r >= 0 ? [q.r] : [], ct: [], ex: [], sc: [q.s], sb: [q.b] };
  openFundWizard(pre);
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-rt]') : null; if (!t || typeof G === 'undefined' || !G || !G.p.am) return; const k = t.dataset.rt; if (k !== 'mk' && k !== 'all') return;
  e.preventDefault(); if (k === 'all') openRetail(); else rtMake(+t.dataset.a);
});
