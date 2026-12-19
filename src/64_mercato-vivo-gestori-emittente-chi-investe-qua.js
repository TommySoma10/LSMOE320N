/* ============ Mercato Vivo — Gestori: emittente, chi investe, quanto guadagni, statistiche ============ */
function amIssuerRow(g) {
  if (!G || !G.issuerOf) return ''; const fn = G.w.fundMap[g]; if (!fn || fn.kind === 'i') return ''; const R = G.issuerOf(g); if (!R) return '';
  const a = G.p.am, rv = a && a.riv && !R.me ? a.riv.find(x => x.id === R.id) : null, rt = G.issRating(R);
  return `<div class="note" style="margin:6px 0">Emesso da <b>${esc(R.n)}</b>${R.natn ? ' · ' + esc(R.natn) : ''}${R.t && R.t !== 'me' ? ' · ' + M.AMRT[R.t] : ''}${rt ? ' · ' + stars(rt) : ''}${R.me ? '' : ` <button class="chip" data-iss="${R.id}" style="margin-left:6px">Società</button>`}${(() => { const A = G.rivFundAum && G.st.ext >= 24 ? G.rivFundAum(g) : null; return A ? `<br><small class="mut">Patrimonio ${A.sim ? 'del fondo' : 'stimato del fondo'}: <b>${M.f.big(A.aum)}</b> · ${A.share >= .01 ? Math.round(A.share * 100) : (A.share * 100).toFixed(1).replace('.', ',')}% di ${M.f.big(A.tot)} gestiti dalla società${G.st.ext >= 28 && G.sriW ? G.sriW(g) : ''}${A.sim ? ' · flussi netti ~12 mesi: <b class="' + (A.flow >= 0 ? 'up' : 'dn') + '">' + (A.flow >= 0 ? '+' : '−') + M.f.big(Math.abs(A.flow)) + '</b>' : ''}</small>` : ''; })()}</div>${fn.prod && M.PROD[fn.prod] && fn.prod !== 'fc' && fn.prod !== 'etf' ? `<div class="note" style="margin:0 0 6px"><b>${M.PROD[fn.prod]}</b>: si acquista come un fondo, ma l'emittente è ${esc(M.ISST[R.t] ? M.ISST[R.t].toLowerCase() : 'una società')}.</div>` : ''}`;
}
function amProdList(id, lim) {
  if (!G.issuerFunds) return ''; const L = G.issuerFunds(id); if (!L.length) return ''; const w = G.w;
  const rows = L.map(g => ({ g, f: w.fundMap[g], r: w.ret(g, 252) })).filter(x => x.f).sort((x, y) => y.r - x.r);
  return `<h3>Prodotti sul mercato (${rows.length})</h3><div class="card list" style="padding:2px 12px">${rows.slice(0, lim || 12).map(x => `<button class="li" data-asset="${x.g}"><div class="t"><b>${esc(x.f.name)}</b><small>${x.f.kind === 'e' ? 'ETF' : 'Fondo'} · TER ${F.n2(x.f.ter)}% · ${'★'.repeat(x.f.stars || 0)}</small></div><div class="p num ${cl(x.r)}">${F.pct(x.r, 1)}</div></button>`).join('')}${rows.length > (lim || 12) ? `<div class="note" style="margin:8px 0">… e altri ${rows.length - (lim || 12)}</div>` : ''}</div>`;
}
function amSrcBars(sa, fs) {
  const tot = M.SRC.reduce((s, [k]) => s + (sa[k] || 0), 0) || 1;
  return M.SRC.map(([k, n]) => `<div style="margin:7px 0"><div class="row"><span class="sp">${n}</span><b class="num">${F.big(sa[k] || 0)}</b><span class="num mut" style="width:48px;text-align:right">${F.pc((sa[k] || 0) / tot, 0)}</span></div><div style="height:5px;border-radius:3px;background:var(--line,#8883)"><div style="height:5px;border-radius:3px;width:${Math.max(1, 100 * (sa[k] || 0) / tot)}%;background:var(--ac,#4a90d9)"></div></div>${fs ? `<div class="note" style="margin:2px 0 0">Commissioni incassate da loro: ${F.big(fs[k] || 0)}</div>` : ''}</div>`).join('');
}
function amNamed(tab, none) {
  const L = Object.keys(tab || {}).map(k => tab[k]).sort((x, y) => y.v - x.v).slice(0, 6); if (!L.length) return `<div class="note">${none}</div>`;
  return L.map(x => `<div class="row" style="padding:3px 0"><span class="sp" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.n)}</span><b class="num">${F.big(x.v)}</b></div>`).join('');
}
function amFundSources(g) {
  const a = G.p.am, d = a && a.fd[g]; if (!d || !d.sa) return `<div class="note">Le quote per tipo di investitore compaiono dopo il primo giorno di gestione.</div>`;
  const earn = M.SRC.reduce((s, [k]) => s + (d.fs ? d.fs[k] : 0), 0);
  return `<h3>Chi investe nel fondo</h3><div class="card">${amSrcBars(d.sa, d.fs)}<small class="mut">GESTORI E SGR CHE HANNO COMPRATO</small>${amNamed(d.rv, 'Ancora nessuna sottoscrizione da altri gestori.')}<small class="mut" style="display:block;margin-top:8px">SOCIETÀ E TESORERIE</small>${amNamed(d.co, 'Ancora nessuna società ha investito.')}<div class="note">Le commissioni totali incassate dal fondo sono ${F.big(earn)} (più la parte di performance). Gli investitori individuali arrivano dal mercato, i clienti dei consulenti dalle reti di distribuzione.</div></div>`;
}
function amEarnCard() {
  const a = G.p.am, S = G.amStats(); const last = a.hist.length ? a.hist[a.hist.length - 1] : null;
  return `<h3>Quanto guadagni</h3><div class="card"><div class="grid3">${kvh('Ricavi ultimo mese', last ? F.big(last.rev) : '-')}${kvh('Utile ultimo mese', last ? F.big(last.net) : '-', last ? cl(last.net) : '')}${kvh('Utile 12 mesi', S.months ? F.big(S.net12) : '-', cl(S.net12))}</div><div class="note" style="margin-top:8px">Dai tuoi fondi: individuali ${F.big(S.fs.ind)}, consulenti ${F.big(S.fs.adv)}, gestori ${F.big(S.fs.mgr)}, società ${F.big(S.fs.co)}.</div><button class="btn ghost blk" data-am2="stats">Statistiche complete</button></div>`;
}
function openAMStats() {
  openSheet('Statistiche', sh => {
    const a = G.p.am; if (!a) return ''; const S = G.amStats(), p = G.p, nw = G.nw().total, v = G.amValue(), rk = G.amBoard().findIndex(x => x.me) + 1, of = G.amBoard().length;
    let h = `<h3 style="margin-top:0">La società</h3><div class="card"><div class="grid3">${kvh('Patrimonio gestito', F.big(S.aum))}${kvh('Prodotti', S.n)}${kvh('Commissione media', F.n2(S.ter) + '%')}${kvh('Quota di mercato', F.pc(S.share, 2))}${kvh('Posizione', rk + '° su ' + of)}${kvh('Livello', M.AMT[a.tier || 0].n)}${kvh('Rating società', '★'.repeat(G.amRating('me')))}${kvh('Ricavi 12 mesi', F.big(S.rev12))}${kvh('Costi 12 mesi', F.big(S.cost12))}${kvh('Utile netto 12 mesi', F.big(S.net12), cl(S.net12))}</div></div>`;
    h += `<h3>Da chi arriva il patrimonio</h3><div class="card">${amSrcBars(S.src, S.fs)}<div class="note">Equivale a circa ${Math.round(S.ind).toLocaleString('it-IT')} risparmiatori individuali (ticket medio 12 mila €).</div></div>`;
    if (a.buyers && a.buyers.length) h += `<h3>Grandi sottoscrizioni recenti</h3><div class="card" style="padding:4px 12px">${a.buyers.slice(0, 8).map(b => { const f = G.w.fundMap[b.g]; return `<div class="row" style="padding:4px 0"><span class="sp"><b>${esc(b.who)}</b><div class="note" style="margin:0">${f ? esc(f.name) : ''} · ${G.w.dates[Math.min(b.d, G.w.dates.length - 1)] || ''}</div></span><b class="num up">${F.big(b.amt)}</b></div>`; }).join('')}</div>`;
    h += `<h3>Fondo per fondo</h3><div class="card list" style="padding:2px 12px">${S.rows.sort((x, y) => y.d.aum - x.d.aum).map(x => `<button class="li" data-fund="${x.g}"><div class="t"><b>${esc(x.f.name)}</b><small>${F.big(x.d.aum)} · ${'★'.repeat(x.f.stars || 0)} · commissioni ${F.big(x.fee)}</small></div><div class="p num ${cl(x.r12)}">${F.pct(x.r12, 1)}</div></button>`).join('') || '<div class="note" style="margin:8px 0">Nessun fondo.</div>'}</div>`;
    const sold = p.amSold ? 1 : 0, ex = p.amExits || 0;
    h += `<h3>Le tue statistiche personali</h3><div class="card"><div class="grid3">${kvh('Patrimonio personale', F.big(nw))}${kvh('Valore della società', F.big(v))}${kvh('Liquidità personale', F.big(p.cash))}${kvh('Giorni di gioco', G.w.day)}${kvh('Società vendute', ex + sold)}${kvh('Utile da inizio', F.big(nw - p.nw0), cl(nw - p.nw0))}</div>${p.nwh && p.nwh.length > 2 ? '<div id="stc" style="margin-top:8px"></div>' : ''}</div>`;
    return h;
  }, { wide: true, after: sh => { const e = $('#stc', sh.body); if (e && G.p.nwh.length > 2) mountChart(e, G.p.nwh, G.p.nwh.map((_, i) => G.w.dates[Math.max(0, G.w.day - (G.p.nwh.length - 1 - i))]), { h: 120, id: 'stc', fv: F.big, fy: F.big }); } });
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-am2="stats"]') : null; if (!t || !G || !G.p.am) return; e.preventDefault(); e.stopPropagation(); openAMStats(); }, true);
/* scheda di una società emittente (per tutti i ruoli) */
function openIssuer(id) {
  if (G.p.am && G.p.am.riv && G.p.am.riv.some(x => x.id === id) && G.st.role === 'gestore') return openAMRival(id);
  const L = G.issuers(), R = L.find(x => x.id === id); if (!R) return; const rt = G.issRating(R), fs = G.issuerFunds(id).map(g => G.w.fundMap[g]).filter(Boolean);
  const live = G.p.am && G.p.am.riv ? G.p.am.riv.find(x => x.id === id) : null, nm = live ? live.n : R.n;
  openSheet(esc(nm), () => { const ne = fs.filter(f => f.kind === 'e').length, nf = fs.length - ne, avg = fs.length ? fs.reduce((s, f) => s + f.ter, 0) / fs.length : 0, st = fs.length ? fs.reduce((s, f) => s + (f.stars || 3), 0) / fs.length : 0;
    const sp = (R.spec || []).map(k => M.FAM[k] ? M.FAM[k].lab : k);
    let h = `<div class="card acc"><span class="tag">${esc(M.ISST[R.t] || M.AMRT[R.t] || '')}</span><span class="tag">${esc(R.natn || 'Italia')}</span><div class="row" style="margin-top:8px"><span class="sp mut">Rating della società</span>${stars(rt)}</div>${sp.length ? `<div class="note" style="margin:8px 0 0"><b>Specializzazioni:</b> ${sp.map(esc).join(', ')}</div>` : ''}</div>`;
    h += G.entLine ? G.entLine(id) : ''; h += `<div class="card"><div class="grid3">${kvh('Prodotti', fs.length)}${kvh('ETF', ne)}${kvh('Fondi', nf)}${kvh('Costo medio', fs.length ? F.n2(avg) + '%' : '-')}${kvh('Stelle medie', fs.length ? F.n2(st).replace('.', ',') : '-')}</div></div>`;
    return h + amProdList(id, 40);
  });
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-iss]') : null; if (!t || !G) return; e.preventDefault(); e.stopPropagation(); openIssuer(+t.dataset.iss); }, true);

