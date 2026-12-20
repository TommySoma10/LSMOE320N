/* ============ Mercato Vivo — Gestori di fondi: interfaccia di classifica e livelli ============ */
const amChip = (k, v, on, label) => `<button class="chip ${on ? 'on' : ''}" data-am2="${k}" data-a="${v}">${label}</button>`;
const amNum = x => x.toFixed(1).replace('.', ',');
function amRankCard(onBoard) {
  const a = G.p.am; if (!a) return ''; const b = G.amBoard(), me = b.find(x => x.me), T = M.AMT[a.tier || 0]; if (a.emp) return `<div class="card acc"><small class="mut">LA TUA SOCIETÀ NELLA CLASSIFICA</small><div class="hero">${me.rank}°<span class="mut" style="font-size:18px"> su ${b.length}</span></div><div class="note" style="margin:6px 0 0">${esc(a.name)} · ${T.n}. È la società per cui lavori, confrontata con tutte le altre.</div>${onBoard ? '' : '<button class="btn ghost blk" style="margin-top:8px" data-am2="board">Vedi la classifica completa</button>'}<div id="m"></div></div>`; const nx = G.amNextTier(), cu = nx ? G.amCanUpgrade() : null;
  let h = `<div class="card acc"><div class="row"><div class="sp"><small class="mut">CLASSIFICA DEI GESTORI</small><div class="hero">${me.rank}°<span class="mut" style="font-size:18px"> su ${b.length}</span></div></div><div style="text-align:right"><small class="mut">PUNTEGGIO</small><div class="big">${amNum(me.score)}</div><small class="mut">${esc(T.n)}</small></div></div><div class="row" style="margin-top:6px"><span class="sp mut">Rating della società</span>${stars(me.stars)}</div>`;
  h += `<div class="note" style="margin:8px 0 0">${esc(T.d)}</div>`;
  if (nx) h += `<div class="note" style="margin:10px 0 6px"><b>Prossimo livello: ${esc(nx.n)}</b><br>Servono ${F.big(nx.aum)} di patrimonio, punteggio ${nx.sc}, ${F.big(nx.cost)} di cassa. Poi fino a ${nx.funds} fondi, ${nx.staff} persone e più raccolta (+${Math.round((nx.mult / T.mult - 1) * 100)}%).</div><button class="btn ${cu.ok ? 'primary' : 'ghost'} blk" data-am2="up">Passa a ${esc(nx.n)}</button>${cu.ok ? '' : `<div class="note" style="margin:6px 0 0">${esc(cu.msg)}</div>`}`;
  else h += `<div class="note" style="margin:10px 0 0">Hai raggiunto il livello massimo.</div>`;
  h += `${onBoard ? '' : '<button class="btn ghost blk" style="margin-top:8px" data-am2="board">Vedi la classifica completa</button>'}<div id="m"></div></div>`;
  return h;
}
function viewAMBoard() {
  const a = G.p.am, b = G.amBoard(), me = b.find(x => x.me); ui.amv = ui.amv || 'all'; ui.amn = ui.amn || 'all'; ui.amp = ui.amp || 0;
  const TY = [['all', 'Tutti'], ...Object.keys(M.AMRT).map(k => [k, { bou: 'Boutique', sgr: 'SGR', big: 'Grandi gruppi', pas: 'Case di ETF', alt: 'Specialisti', ban: 'Banche', ass: 'Assicurazioni', prev: 'Fondi pensione' }[k]])];
  const L = b.filter(r => (ui.amv === 'all' || r.me || r.t === ui.amv) && (ui.amn === 'all' || r.me || (ui.amn === 'IT' ? r.nat === 'IT' : r.nat !== 'IT'))), per = 25, np = Math.max(1, Math.ceil(L.length / per)); ui.amp = Math.min(ui.amp, np - 1); const page = L.slice(ui.amp * per, ui.amp * per + per);
  let h = G.st.role === 'gestore' ? '' : `<button class="btn ghost blk" style="margin-bottom:8px" data-am2="back">‹ Torna alla sfida</button>`; h += amRankCard(true);
  h += `<h3>La concorrenza</h3><div class="note" style="margin-top:0">Oltre duecento società di gestione italiane e straniere — boutique, SGR, grandi gruppi, case di ETF e specialisti — lavorano sul tuo stesso mercato. Seguono il vero andamento dei mercati del gioco: crolli, rialzi e crisi le colpiscono come te. Se i tuoi fondi deludono, gli investitori vanno da loro.</div>`;
  h += `<div class="chips" style="flex-wrap:wrap">${TY.map(([k, n]) => amChip('rvf', k, ui.amv === k, n)).join('')}</div><div class="chips">${[['all', 'Ovunque'], ['IT', 'Italia'], ['EX', 'Estero']].map(([k, n]) => amChip('rvn', k, ui.amn === k, n)).join('')}<button class="chip" data-am2="rvme">Vai alla mia posizione</button></div>`;
  h += `<div class="card list" style="padding:2px 12px">${page.map(r => { const dl = r.prev !== null && r.prev !== undefined ? r.score - r.prev : null; return `<button class="li" ${r.me ? 'style="font-weight:800" data-am2="nop"' : `data-am2="rv" data-a="${r.id}"`}><span class="num mut" style="width:32px">${r.rank}</span><div class="t"><b>${r.me ? '<span class="tag me">tu</span>' : ''}${esc(r.name)}</b><small>${esc(r.style)} · ${F.big(r.aum)} · ${'★'.repeat(r.stars)}</small></div><div class="p"><b class="num">${amNum(r.score)}</b>${dl === null ? '' : `<span class="num ${cl(dl)}" style="font-size:12px">${dl > 0.05 ? '▲' : dl < -0.05 ? '▼' : '='} ${amNum(Math.abs(dl))}</span>`}</div></button>`; }).join('')}</div>`;
  if (np > 1) h += `<div class="row" style="justify-content:center;gap:10px;margin-top:10px">${ui.amp > 0 ? `<button class="chip" data-am2="rvp" data-a="-1">‹</button>` : ''}<span class="note" style="margin:0">Pagina ${ui.amp + 1} di ${np} · ${L.length} nomi</span>${ui.amp < np - 1 ? `<button class="chip" data-am2="rvp" data-a="1">›</button>` : ''}</div>`;
  const nw = a.rnews || []; if (nw.length) h += `<h3>Dal mondo del risparmio gestito</h3><div class="card" style="padding:4px 12px">${nw.slice(0, 8).map(x => `<div class="note" style="margin:8px 0"><b class="${x.k === 'dn' ? 'dn' : x.k === 'up' ? 'up' : ''}">${G.w.day - x.d < 21 ? 'di recente' : Math.round((G.w.day - x.d) / 21) + ' mesi fa'}</b> · ${esc(x.m)}</div>`).join('')}</div>`;
  h += `<div class="note">Il punteggio (0-100) usa gli stessi pesi dei consulenti: qualità dei tuoi fondi (stelle) 34%, soddisfazione degli investitori 24%, reputazione, dimensioni del patrimonio gestito e crescita 14% ciascuno, meno le multe e il personale troppo scarso. I livelli (boutique, SGR regionale e nazionale, gestore europeo, gruppo globale) danno più fondi, più raccolta e più persone.</div>`;
  return h;
}
function openAMRival(id) {
  openSheet('Concorrente', S => {
    const a = G.p.am, R = (a.riv || []).find(x => x.id === id); if (!R) { setTimeout(() => S.close(), 0); return '<div class="note">Non esiste più.</div>'; }
    const sc = R.sc !== undefined ? R.sc : G.amRivScore(R), rk = G.amBoard().findIndex(x => x.id === id) + 1, str = [], wk = [];
    if (R.sk > .72) str.push('ottimi gestori'); if (R.sk < .5) wk.push('competenza limitata'); if (R.eth > .8) str.push('fama di correttezza'); if (R.eth < .5) wk.push('rischio di multe per vendite scorrette'); if (R.ch > .75) str.push('grande capacità di raccolta'); if (R.fee < .3) str.push('commissioni minime'); if (R.fee > 1.6) wk.push('commissioni alte'); if (R.aum > 1e10) str.push('forza di un grande marchio');
    let h = `<div class="card acc"><span class="tag">${M.AMRT[R.t]}</span><span class="tag">${R.natn || 'Italia'}</span><span class="tag">${M.AST[R.st]}</span><div class="row" style="margin-top:8px"><span class="sp mut">Rating della società</span>${stars(G.amRating(id))}</div>${(() => { const I = G.issuers().find(x => x.id === id), sp = I && I.spec ? I.spec.map(k => M.FAM[k] ? M.FAM[k].lab : k) : []; return sp.length ? '<div class="note" style="margin:6px 0 0"><b>Specializzazioni:</b> ' + sp.join(', ') + '</div>' : ''; })()}<div class="note" style="margin:6px 0 0">${R.nf} prodotti · commissione media ${R.fee.toFixed(2).replace('.', ',')}%</div></div>`;
    h += G.entLine ? G.entLine(id) : '';
    h += bmRivHtml(R);
    h += `<div class="card"><div class="row"><div class="sp"><small class="mut">POSIZIONE</small><div class="big">${rk}°</div></div><div style="text-align:center"><small class="mut">PATRIMONIO</small><div class="big" style="white-space:nowrap">${F.big(R.aum)}</div></div><div style="text-align:right"><small class="mut">PUNTEGGIO</small><div class="big">${amNum(sc)}</div></div></div><div id="ch-am" style="margin-top:10px"></div></div>`;
    h += `<div class="card"><div class="grid2">${kvh('Reputazione', Math.round(R.rep))}${kvh('Soddisfazione investitori', Math.round(R.sat))}${kvh('Rendimento 12 mesi', R.perf === undefined ? '—' : F.pct(R.perf, 1), R.perf === undefined ? '' : cl(R.perf))}${kvh('Contro il suo mercato', R.rel === undefined ? '—' : F.pct(R.rel, 1), R.rel === undefined ? '' : cl(R.rel))}</div></div>`;
    h += `<div class="card"><div class="note" style="margin:0">${str.length ? '<b class="up">Punti di forza:</b> ' + str.join(', ') + '.<br>' : ''}${wk.length ? '<b class="dn">Punti deboli:</b> ' + wk.join(', ') + '.' : ''}${!str.length && !wk.length ? 'Un concorrente nella media.' : ''}</div></div>`;
    const news = (a.rnews || []).filter(x => x.m.includes(R.n)).slice(0, 4); if (news.length) h += `<h3>Notizie</h3><div class="card" style="padding:4px 12px">${news.map(x => `<div class="note" style="margin:8px 0">${esc(x.m)}</div>`).join('')}</div>`;
    h += amProdList(id);
    h += `<h3>Mosse</h3><div class="card">`;
    if (R.t === 'big' || R.t === 'pas') h += `<div class="note" style="margin:0">Non è in vendita: sei tu quello piccolo.</div>`;
    else h += `<div class="note" style="margin:0 0 8px"><b>Acquistare la società:</b> ti porta circa ${F.big(R.aum * .7)} di patrimonio nei tuoi fondi, al prezzo di ${F.big(G.amBuyPrice(R))}. Serve reputazione 35 e che valga al massimo una volta e mezza il tuo patrimonio gestito.</div><button class="btn primary blk" data-am2="buy" data-a="${id}">Acquista ${esc(R.n)}</button>`;
    return h + `<div id="m"></div></div>`;
  }, { after: S => { const R = (G.p.am.riv || []).find(x => x.id === id); const e = $('#ch-am', S.body); if (R && e && R.aumh.length > 2) { const n = R.aumh.length; mountChart(e, R.aumh, R.aumh.map((_, i) => G.w.dates[Math.max(0, G.w.day - 21 * (n - 1 - i))]), { h: 130, id: 'am2', fv: v => F.big(v * 1e6), fy: v => F.big(v * 1e6) }); } } });
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-am2]') : null; if (!t || !G || !G.p.am) return; const k = t.dataset.am2, a = t.dataset.a, top = ui.sheets && ui.sheets[ui.sheets.length - 1];
  if (k === 'nop') return; e.preventDefault();
  if (k === 'up') { const r = G.amUpgrade(); if (!r.ok) toast(r.msg, true); else toast(r.msg); refresh(true); }
  else if (k === 'board') { ui.tab = 'sfi'; ui.amSfi = true; refresh(true); }
  else if (k === 'back') { ui.amSfi = false; refresh(true); }
  else if (k === 'rv') openAMRival(+a);
  else if (k === 'rvf') { ui.amv = a; ui.amp = 0; refresh(true); }
  else if (k === 'rvn') { ui.amn = a; ui.amp = 0; refresh(true); }
  else if (k === 'rvp') { ui.amp = Math.max(0, (ui.amp || 0) + +a); refresh(true); }
  else if (k === 'rvme') { ui.amv = 'all'; ui.amn = 'all'; ui.amp = Math.floor(G.amBoard().findIndex(x => x.me) / 25); refresh(true); }
  else if (k === 'ofa') { const r = G.amOfferAnswer(+a, +t.dataset.b); if (!r.ok) toast(r.msg, true); else if (r.sold) { refresh(true); openAMSold(); return; } else toast(r.msg); refresh(true); }
  else if (k === 'buy') { const r = G.amBuyRival(+a); if (!r.ok) toast(r.msg, true); else { toast('Società acquisita!'); if (top) top.close(); refresh(true); } }
});

function amOffers() {
  const a = G.p.am, L = (a && a.offers) || []; if (!L.length) return ''; let h = `<h3>Offerte per la tua società</h3>`;
  for (const o of L) { const wk = Math.max(1, Math.round((o.exp - G.w.day) / 5));
    h += `<div class="card acc"><div class="note" style="margin:0"><b>${esc(o.rn)}</b> (${M.AMRT[o.rt] || 'Gestore'}${o.nat !== 'Italia' ? ', ' + esc(o.nat) : ''}) vuole <b>acquistare ${esc(a.name)}</b> per <b>${F.big(o.price)}</b>. Se accetti vendi tutto: fondi, team e marchio, (la cassa della società è compresa nel prezzo). Potrai fondarne un'altra da zero.</div><div class="note" style="margin:6px 0 8px;font-size:12px">Scade tra ${wk} settimane${o.cn ? ' · hai già trattato' : ''}.</div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn primary sm" data-am2="ofa" data-a="${o.id}" data-b="0">Vendi…</button>${o.cn ? '' : `<button class="btn sm" data-am2="ofa" data-a="${o.id}" data-b="1">Tratta</button>`}<button class="btn ghost sm" data-am2="ofa" data-a="${o.id}" data-b="2">Rifiuta</button></div></div>`; }
  return h + '<div id="m"></div>';
}
function openAMSold() {
  const S = G.p.amSold; if (!S) return;
  const sh = openSheet('Società venduta', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">Hai venduto ${esc(S.name)} a ${esc(S.n)}</div><div class="hero">${F.big(S.price)}</div><div class="note">Alla vendita eri ${S.rank}° su ${S.of} in classifica, livello ${esc(M.AMT[S.tier].n)}, con ${F.big(S.aum)} gestiti e ${S.nf} fondi. Punteggio ${S.score.toFixed(1).replace('.', ',')}.<br>Patrimonio personale: ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-cont>Fonda una nuova società</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`);
  sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.cont !== undefined) { sh.close(); ui.tab = 'fin'; ui.fin = 'am'; refresh(true); return true; } return false; };
}

