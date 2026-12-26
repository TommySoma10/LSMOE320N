/* ============ Mercato Vivo — concorrenti delle tue società: interfaccia (v3.42) ============ */
const rvUi = {}; /* per società: q concorrente aperto, cf acquisto da confermare */
const RVC = ['#c9772b', '#7a5bd0', '#2d8f9c', '#b84a6b', '#6d7f2f', '#8a6a4a'];
const rvCol = (c, R) => RVC[Math.max(0, c.rv.indexOf(R)) % RVC.length];
const rvH = R => R.h < 25 ? ['in difficoltà', 'up'] : R.h < 50 ? ['stabile', 'mut'] : R.h < 78 ? ['solido', 'mut'] : ['molto solido', 'mut'];
const rvBt = (cid, k, v, t, c, off) => `<button class="btn ${c || 'ghost'} sm" data-rvu="${cid}|${k}|${v === undefined ? '' : v}"${off ? ' disabled' : ''}>${t}</button>`;
/* barra delle quote: tu, i concorrenti, gli altri piccoli */
function rvBar(c, S) {
  const seg = (v, col) => `<i style="display:block;flex:0 0 ${(v * 100).toFixed(1)}%;height:100%;background:${col}"></i>`;
  return `<div style="display:flex;height:16px;border-radius:8px;overflow:hidden;background:var(--sf2)" role="img" aria-label="Quote di mercato">${seg(S.me, 'var(--ac)')}${S.L.map(x => seg(x.v, rvCol(c, x.R))).join('')}</div>`;
}
const rvDot = col => `<span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:${col};margin-right:7px"></span>`;
function rvEff(c) { const k = (c.m && c.m.rvd ? c.m.rvd : 1) - 1; return k < -.02 ? `La concorrenza ti toglie il <b class="dn">${F.pc(-k, 0)}</b> dei clienti rispetto a una zona normale.` : k > .02 ? `La tua zona è poco contesa: hai il <b class="up">${F.pc(k, 0)}</b> di clienti in più del normale.` : 'La concorrenza è quella normale per questa attività.'; }
/* scheda nel «Quadro» della società */
function coRivCard(c) {
  if (!G.rvOn || !G.rvOn(c) || !c.rv) return ''; const S = G.rvShare(c), w = c.rv.filter(R => R.w > 0).length, sick = c.rv.filter(R => R.h < 25).length;
  return `<h3>Concorrenti in zona</h3><div class="card">${rvBar(c, S)}<div class="row" style="margin-top:8px"><span class="sp">${rvDot('var(--ac)')}Tu</span><b class="num">${F.pc(S.me, 0)}</b></div>${S.L.slice(0, 3).map(x => `<div class="row" style="margin-top:4px"><span class="sp" style="min-width:0">${rvDot(rvCol(c, x.R))}${esc(x.R.n)}${x.R.w > 0 ? ' <span class="tag" style="color:var(--dn);text-transform:none;letter-spacing:0">prezzi tagliati</span>' : ''}</span><b class="num">${F.pc(x.v, 0)}</b></div>`).join('')}${S.L.length > 3 ? `<div class="note" style="margin:4px 0 0">e altri ${S.L.length - 3 === 1 ? 'uno' : S.L.length - 3}</div>` : ''}<div class="note">${rvEff(c)}${w ? ` ${w > 1 ? w + ' concorrenti stanno' : 'Un concorrente sta'} facendo guerra sui prezzi.` : ''}${sick ? ` ${sick > 1 ? sick + ' sono' : 'Uno è'} in difficoltà: è il momento di comprarlo.` : ''}</div><button class="btn ac blk" data-rvopen="${c.id}">Guarda i concorrenti</button></div>`;
}
function rvCmp(a, b, up) { const d = a - b; return Math.abs(d) < 3 ? '<span class="mut">come te</span>' : d > 0 === up ? '<span class="dn">meglio di te</span>' : '<span class="up">peggio di te</span>'; }
function rvOne(c, x, S) {
  const R = x.R, U = rvUi[c.id], on = U.q === R.id, st = M.RVS[R.st], hh = rvH(R), m = c.m, id = c.id, h = R.hs || [], tr = h.length >= 7 ? h[h.length - 1] - h[h.length - 7] : 0;
  let t = `<button class="opt ${on ? 'on' : ''}" data-rvu="${id}|open|${R.id}"><div class="row"><b class="sp" style="min-width:0">${rvDot(rvCol(c, R))}${esc(R.n)}</b><b class="num">${F.pc(x.v, 0)}</b></div><small>${st.n} · ${R.s} ${R.s > 1 ? 'sedi' : 'sede'} · <span class="${hh[1]}">${hh[0]}</span>${Math.abs(tr) > .012 ? ` · ${tr > 0 ? '<span class="dn">in crescita</span>' : '<span class="up">in calo</span>'}` : ''}${R.w > 0 ? ` · <span class="dn">prezzi tagliati per altri ${R.w > 1 ? R.w + ' mesi' : '1 mese'}</span>` : ''}</small></button>`;
  if (!on) return t; const Q = G.rvQuote(c, R.id), pm = c.price / m.refP, dp = R.p / pm - 1, pb = Q.gain > 0 ? Q.tot / (Q.gain * .76) : null;
  t += `<div class="card" style="margin-top:-4px"><div class="note" style="margin-top:0">${st.d}</div><div class="grid3">${kvh('Qualità', Math.round(R.q) + ' <small>' + rvCmp(R.q, c.quality, true) + '</small>')}${kvh('Marchio', Math.round(R.b) + ' <small>' + rvCmp(R.b, c.brand, true) + '</small>')}${kvh('Prezzo', Math.abs(dp) < .015 ? 'come il tuo' : F.pct(dp, 0) + ' sul tuo', dp < -.015 ? 'dn' : '')}${kvh('Ricavi/mese', F.big(Q.e.rev))}${kvh('Rendimento', F.pc(R.r, 0) + ' l\'anno')}${kvh('Qui da', R.d0 <= c.born + 1 ? 'prima di te' : Math.max(1, Math.round((G.w.day - R.d0) / 21)) + ' mesi')}</div>`;
  t += `<div style="border-top:1px solid var(--bd);margin-top:10px;padding-top:8px"><b>Comprarlo</b><div class="note" style="margin:2px 0 6px">${c.hired ? '' : `Costa circa ${eur(Q.ask)}${R.h < 25 ? ', a sconto perché è in difficoltà' : R.h > 72 ? ', caro perché va bene' : ''}, più ${eur(Q.fee)} di consulenti. Arrivano ${R.s} ${R.s > 1 ? 'sedi' : 'sede'} e ${Q.emp} persone, già avviate. A regime <b class="${cl(Q.gain)}">${eur(Q.gain)}</b> al mese${pb !== null ? ', rientro in ' + (pb > 120 ? 'oltre 10 anni' : pb >= 24 ? F.n1(pb / 12) + ' anni' : Math.round(pb) + ' mesi') : ''}.`}</div>`;
  if (Q.why) t += `<div class="note" style="margin:0"><span class="dn">${esc(Q.why)}.</span></div>`; else if (U.cf === R.id) t += `<div style="display:flex;flex-wrap:wrap;gap:6px">${rvBt(id, 'buy', R.id + ':0', 'Confermi? Paghi ' + F.big(Q.tot) + ' dalla cassa', 'ac', c.cash < Q.need)}${c.cash < Q.need ? rvBt(id, 'buy', R.id + ':1', 'Usa anche un prestito', 'ac', Q.need - c.cash > G.maxDebt(c)) : ''}${rvBt(id, 'ask', '', 'Annulla')}</div>${c.cash < Q.need ? `<div class="note">Nella società ci sono ${eur(c.cash)}; con la riserva ne servono ${eur(Q.need)}.</div>` : ''}`; else t += rvBt(id, 'ask', R.id, 'Compra il concorrente');
  return t + '</div></div>';
}
function openRiv(cid) {
  rvUi[cid] = rvUi[cid] || {}; delete rvUi[cid].cf;
  return openSheet('Concorrenti', () => {
    const c = G.p.companies.find(x => x.id === cid); if (!c || !c.rv) return '<div class="note">Società non più disponibile.</div>'; G.refreshCompany(c); const S = G.rvShare(c), h0 = c.rvh || [], F0 = G.fidBest(c), fid = c.fid || 0;
    let h = `<div class="card acc"><b>${esc(c.name)}</b><div class="note" style="margin:2px 0 8px">${M.CTYPES[c.type].n} · quote nella tua zona</div>${rvBar(c, S)}<div class="grid3" style="margin-top:8px">${kvh('La tua quota', F.pc(S.me, 0))}${kvh('Concorrenti', c.rv.length)}${kvh('Altri piccoli', F.pc(S.ot, 0))}</div><div class="note">${rvEff(c)}</div></div>`;
    if (h0.length > 3) h += `<h3>La tua quota nel tempo</h3>${bars(h0.map(x => Math.round(x * 1000) / 10), { h: 70 })}`;
    h += c.rv.length ? `<h3>Chi sono</h3>${S.L.map(x => rvOne(c, x, S)).join('')}` : '<div class="note">Per ora nessun concorrente di rilievo. Se guadagni molto, qualcuno arriverà.</div>';
    h += `<h3>Come rispondere</h3><div class="card"><div class="row"><b class="sp">Programma fedeltà</b><span class="mut">${fid ? 'costa il ' + F.pc(M.FID[fid].c, 1) + ' dei ricavi' : 'spento'}</span></div><div class="seg" style="margin-top:8px">${M.FID.map((x, i) => `<button data-rvu="${cid}|fid|${i}" class="${fid === i ? 'on' : ''}">${x.n}</button>`).join('')}</div><div class="note">${fid ? 'Trattiene il ' + F.pc(M.FID[fid].e, 0) + ' dei clienti che andrebbero dai concorrenti.' : 'Sconti e premi per chi torna: trattiene una parte dei clienti che andrebbero dai concorrenti.'} ${F0 && F0.lv !== fid && F0.gain > 100 ? `Oggi ti converrebbe «${M.FID[F0.lv].n.toLowerCase()}»: ${eur(F0.gain)} al mese in più.` : 'La scelta di oggi è quella che rende di più.'}</div><div class="note">• Qualità e marchio più alti ti rendono più difficile da imitare.<br>• Se tagli molto i prezzi, qualcuno risponde con una guerra di listini.<br>• Stipendi giusti e un buon clima proteggono il personale dalle offerte degli altri.<br>• Più guadagni, più concorrenti arrivano: gli utili alti vanno difesi.</div></div>`;
    const L = (c.rvl || []).slice().reverse().slice(0, 10); if (L.length) h += `<h3>Cosa è successo</h3><div class="card" style="padding:4px 12px">${L.map(x => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd);gap:10px"><small class="mut" style="white-space:nowrap">${rvAgo(x.d)}</small><span class="sp ${x.u > 0 ? "up" : ""}">${esc(x.t.charAt(0).toUpperCase() + x.t.slice(1))}</span></div>`).join('')}</div>`;
    return h;
  }, { wide: true, after: s => { s.autoR = () => s.render(); } });
}
const rvAgo = d => { const n = Math.floor((G.w.day - d) / 21); return n < 1 ? 'ora' : n === 1 ? '1 mese fa' : n < 24 ? n + ' mesi fa' : F.n1(n / 12) + ' anni fa'; };
document.addEventListener('click', e => {
  const o = e.target.closest('[data-rvopen]'); if (o) { openRiv(+o.dataset.rvopen); return; } const t = e.target.closest('[data-rvu]'); if (!t || t.disabled) return;
  const [cid, k, v] = t.dataset.rvu.split('|'), c = G.p.companies.find(x => x.id === +cid), U = rvUi[cid] = rvUi[cid] || {}; if (!c) return; if (k !== 'ask') delete U.cf;
  if (k === 'open') U.q = U.q === +v ? undefined : +v; else if (k === 'ask') { if (v) U.cf = +v; else delete U.cf; } else if (k === 'fid') { if (!res(G.fidSet(c, +v))) return; }
  else if (k === 'buy') { const [a, b] = v.split(':'), r = G.rvBuy(c, +a, b === '1'); if (!res(r, r.ok ? r.R.n + ' è tuo' : '')) return; delete U.q; }
  for (const s of ui.sheets) s.render(); refresh(true);
});
/* nell'analisi del gruppo: dove i concorrenti pesano di più */
function rvGrpHtml() {
  if (!G.rvOn) return ''; const L = grpList().filter(c => G.rvOn(c) && c.rv && c.m).map(c => ({ c, k: (c.m.rvd || 1) - 1, w: c.rv.filter(R => R.w > 0).length })).sort((a, b) => a.k - b.k); if (!L.length) return '';
  return `<h3>Concorrenza</h3><div class="card list" style="padding:2px 12px">${L.slice(0, 6).map(x => `<button class="li" data-rvopen="${x.c.id}"><div class="sp"><b>${esc(x.c.name)}</b><div class="note" style="margin:0">quota ${F.pc(coQuota(x.c, x.c.m), 0)}${x.w ? ' · <span class="dn">guerra sui prezzi</span>' : ''}</div></div><b class="num ${x.k < -.02 ? 'dn' : x.k > .02 ? 'up' : 'mut'}">${F.pct(x.k, 0)}</b></button>`).join('')}</div><div class="note">Clienti in più o in meno rispetto a una zona normale.</div>`;
}
