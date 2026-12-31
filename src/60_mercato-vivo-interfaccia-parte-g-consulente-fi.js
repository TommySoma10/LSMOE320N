/* ============ Mercato Vivo — interfaccia (parte G: consulente finanziario) ============ */
const aBtn = (act, label, o) => { o = o || {}; return `<button class="btn ${o.cls || 'ghost'} ${o.sm === false ? '' : 'sm'}" data-ad="${act}"${o.a !== undefined ? ` data-a="${o.a}"` : ''}${o.b !== undefined ? ` data-b="${o.b}"` : ''}>${label}</button>`; };
const aSat = s => s >= 68 ? 'up' : s >= 42 ? '' : 'dn';
const aDot = s => `<span class="${aSat(s)}" style="font-weight:800">●</span>`;
const aMon = d => { const m = Math.round(d / 21); return m <= 0 ? 'scaduto' : m < 12 ? m + ' mesi' : (m / 12).toFixed(1).replace('.', ',') + ' anni'; };
const aChip = (a, b, on, label) => `<button class="chip ${on ? 'on' : ''}" data-ad="${a}" data-a="${b}">${label}</button>`;
function aEvCard(e, c) { return `<div class="card ${e.key === 'panic' || e.key === 'scam' ? 'acc' : ''}"><b>${esc(c.name)}</b> ${e.key === 'panic' ? '<span class="tag" style="background:var(--dnb);color:var(--dn)">urgente</span>' : ''}<div class="note" style="margin:4px 0 8px">${esc(M.AEV[e.key].tx(c, e.x || {}))}</div>${aEvExtra(e, c)}<div class="note" style="margin:0 0 8px;font-size:12px">Rispondi entro ${Math.max(0, Math.round((e.exp - G.w.day)))} giorni.</div><div style="display:flex;flex-direction:column;gap:6px">${M.AEV[e.key].o.map((o, i) => `<button class="btn ghost" data-ad="ans" data-a="${e.id}" data-b="${i}" style="text-align:left;justify-content:flex-start;height:auto;padding:9px 12px">${esc(o[0])}</button>`).join('')}</div></div>`; }
function aRe() { for (const s of ui.sheets.slice()) { try { s.render(); } catch (e) { } } refresh(true); }
function viewAdv() {
  if (G.p.adv.emp && G.p.adv.emp.status === 'cerca') return viewAdvJobs();
  const s = viewAdv0(); if (ui.adv === 'cl' || ui.adv === 'pr' || ui.adv === 'ms') return s; const i = s.indexOf('</div>') + 6; return s.slice(0, i) + '<div class="cols2">' + s.slice(i) + (ui.adv === 'ho' ? aVoices() : '') + '</div>';
}
function viewAdv0() {
  const A = G.p.adv; ui.adv = ui.adv || 'ho'; const H = G.advHours(); const aum = G.advAum();
  const open = A.inbox.filter(e => !e.done).length, pro = A.prospects.length;
  let h = `<div class="seg" style="margin-bottom:12px">${[['ho', 'Oggi' + (open ? ' (' + open + ')' : '')], ['cl', 'Clienti'], ['pr', 'Nuovi' + (pro ? ' (' + pro + ')' : '')], ['ms', 'Messaggi' + (aMsgUnread() ? ' (' + aMsgUnread() + ')' : '')], ['st', A.emp ? 'Carriera' : 'Studio']].map(([k, n]) => `<button data-ad="tab" data-a="${k}" class="${ui.adv === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (ui.adv === 'cl') return h + viewAdvClients();
  if (ui.adv === 'pr') return h + viewAdvProspects();
  if (ui.adv === 'ms') return h + aMessages();
  if (ui.adv === 'st') return h + viewAdvStudio();
  const rep = A.rep, over = H.used / H.cap;
  h += `<div class="card acc"><div class="row"><div class="sp"><small class="mut">REPUTAZIONE</small><div class="hero">${rep.toFixed(0)}<span class="mut" style="font-size:18px">/100</span></div></div><div style="text-align:right"><small class="mut">PATRIMONIO GESTITO</small><div class="big">${F.big(aum)}</div><small class="mut">${A.clients.length} clienti · soddisfazione media ${A.clients.length ? Math.round(A.avgSat || 0) : '–'}</small></div></div>`
    + `<div class="bar" style="margin-top:10px"><i style="width:${Math.min(100, over * 100)}%;background:${over > 1 ? 'var(--dn)' : 'var(--ac)'}"></i></div><div class="note" style="margin-bottom:0">Ore di lavoro: ${H.used.toFixed(0)} su ${H.cap} al mese${over > 1 ? ' — <b class="dn">sei sovraccarico: i clienti se ne accorgono</b>' : ''}. Ricavi ricorrenti stimati: ${F.big(A.rrr / 12)} al mese · cassa ${F.big(G.p.cash)}.</div></div>`;
  const ev = A.inbox.filter(e => !e.done);
  h += `<h3>Richieste dei clienti</h3>`;
  if (!ev.length) h += `<div class="card"><div class="note" style="margin:0">${A.clients.length ? 'Nessuna richiesta aperta. Se i clienti non sentono la tua voce per troppo tempo si innervosiscono: ogni tanto incontrali dalla scheda Clienti.' : 'Non hai ancora clienti: quando li avrai, qui trovi le loro richieste.'}</div>${!A.clients.length && pro ? `<button class="btn ${ppOn() ? 'ghost' : 'ac'} blk" data-ad="tab" data-a="pr" style="margin-top:10px">${pro > 1 ? pro + ' persone cercano' : 'Una persona cerca'} un consulente</button>` : ''}</div>`;
  for (const e of ev) { const c = A.clients.find(x => x.id === e.cid); if (!c) continue; h += aEvCard(e, c); }
  if (A.tn && A.tn.length) h += `<h3>Dal team</h3>` + A.tn.map(n => { const ad = A.team.find(x => x.id === n.tid); return ad ? `<div class="card acc"><b>${esc(ad.n)}</b> ha un'offerta da ${esc(n.rv || 'un concorrente')}.<div class="row" style="gap:8px;margin-top:8px">${aBtn('tnans', 'Aumenta lo stipendio del 18%', { a: n.id, b: 0 })}${aBtn('tnans', 'Lascialo andare', { a: n.id, b: 1 })}</div></div>` : ''; }).join('');
  h += aOffers(A);
  const last = A.inbox.filter(e => e.done && e.res).slice(0, 4); if (last.length) { h += `<h3>Esiti recenti</h3><div class="card" style="padding:4px 12px">${last.map(e => { const c = A.clients.find(x => x.id === e.cid); return `<div class="note" style="margin:8px 0"><b>${c ? esc(c.name) : 'Cliente'}</b>: ${esc(e.res)}</div>`; }).join('')}</div>`; }
  const warn = A.clients.map(c => ({ c, v: G.advViol(c).filter(x => x.s >= 1) })).filter(x => x.v.length || x.c.sat < 40).sort((a, b) => a.c.sat - b.c.sat).slice(0, 6);
  if (warn.length) { h += `<h3>Da guardare</h3><div class="card list" style="padding:2px 12px">${warn.map(({ c, v }) => `<button class="li" data-ad="cl" data-a="${c.id}"><div class="t"><b>${aDot(c.sat)} ${esc(c.name)} ${c.op ? aMoodE(c.op.mood) : ''}</b><small>${c.sat < 40 ? 'Insoddisfatto · ' : ''}${v.length ? v.length + ' avvisi di idoneità' : ''}</small></div><div class="p"><b class="num">${F.big(G.advVal(c))}</b></div></button>`).join('')}</div>`; }
  h += `<div class="note">Premi ▶ Avvia (o Salta): ogni mese incassi le commissioni e i clienti valutano il tuo lavoro. Ogni cliente ha obiettivi, un'idea del rischio e richieste precise sugli strumenti: il punteggio finale conta quanti obiettivi realizzi e quanto sono contenti.</div>`;
  return h;
}
function viewAdvClients() {
  const A = G.p.adv; ui.acs = ui.acs || 'sat'; const L = A.clients.slice();
  L.sort(ui.acs === 'v' ? (a, b) => G.advVal(b) - G.advVal(a) : ui.acs === 'ct' ? (a, b) => (G.w.day - b.lc) / b.ci - (G.w.day - a.lc) / a.ci : (a, b) => a.sat - b.sat);
  let h = `<div class="chips">${[['sat', 'Meno soddisfatti'], ['v', 'Più grandi'], ['ct', 'Da sentire']].map(([k, n]) => aChip('sort', k, ui.acs === k, n)).join('')}</div>`;
  if (!L.length) return h + `<div class="card"><div class="note" style="margin:0">Non hai ancora clienti. Vai in "Nuovi" e accogli i primi.</div></div>`;
  const nLate = L.filter(c => G.w.day - c.lc > c.ci).length, nBad = L.filter(c => c.sat < 40).length, nReq = L.filter(c => A.inbox.some(e => !e.done && e.cid === c.id)).length;
  h += `<div class="note" style="margin:6px 2px"><b>${L.length}</b> client${L.length === 1 ? 'e' : 'i'}${nBad ? ' · <b class="dn">' + nBad + ' insoddisfatt' + (nBad === 1 ? 'o' : 'i') + '</b>' : ''}${nLate ? ' · <b class="dn">' + nLate + ' da sentire</b>' : ''}${nReq ? ' · <b>' + nReq + ' con richieste</b>' : ''}${!nBad && !nLate && !nReq ? ' · tutto in ordine' : ''}</div>`;
  h += `<div class="card list" style="padding:2px 12px">${L.map(c => { const V = G.advVal(c), days = G.w.day - c.lc, late = days > c.ci, req = A.inbox.some(e => !e.done && e.cid === c.id), face = c.sat >= 70 ? '😊' : c.sat >= 50 ? '🙂' : c.sat >= 35 ? '😕' : '😠', why = req ? 'Ha una richiesta per te' : c.sat < 40 ? 'Insoddisfatto: parlagli' : late ? 'Non lo senti da ' + days + ' giorni' : c.cdd > c.dd * .8 ? 'Portafoglio in forte calo' : 'Tutto tranquillo'; return `<button class="li" data-ad="cl" data-a="${c.id}"><div class="t"><b>${face} ${esc(c.name)}</b><small style="display:block;white-space:normal"><span class="${req || c.sat < 40 || late || c.cdd > c.dd * .8 ? 'dn' : 'mut'}">${why}</span> · ${Math.round(c.sat)}/100</small><small style="display:block;white-space:normal;opacity:.75">${esc(M.AARCH[c.tag].n)}</small></div><div class="p"><b class="num">${F.big(V)}</b><span class="num ${cl(c.nav - 100)}" style="font-size:12.5px">${F.pct(c.nav / 100 - 1, 1)}</span></div></button>`; }).join('')}</div>`;
  if (A.gone.length) h += `<h3>Hanno lasciato lo studio</h3><div class="card" style="padding:4px 12px">${A.gone.slice(-5).reverse().map(g => `<div class="note" style="margin:8px 0">${esc(g.n)} · ${F.big(g.v)} · ${esc(g.why)}</div>`).join('')}</div>`;
  return h;
}
const aCol = ['#8a8f98', '#5b7fa6', '#6b8f5c', '#c9a227', '#b5651d'], aNm = ['Liquidità', 'Obbligazioni', 'Azioni', 'Oro e materie prime', 'Cripto'];
function aAllocBar(e) { let h = `<div class="bar" style="margin:8px 0 6px;height:12px">${e.map((x, i) => x > .002 ? `<i style="width:${x * 100}%;background:${aCol[i]}"></i>` : '').join('')}</div><div class="row" style="flex-wrap:wrap;gap:2px 12px;font-size:12px">${e.map((x, i) => x > .002 ? `<span><span style="color:${aCol[i]}">●</span> ${aNm[i]} ${F.pc(x, 0)}</span>` : '').join('')}</div>`; return h; }
function aGoalHtml(c, pl, hide) {
  return c.goals.map(g => {
    const p = pl && pl.gl.find(x => x.id === g.id); const ic = g.done ? (g.out === 'ok' ? '✓' : g.out === 'part' ? '◐' : '✗') : '';
    const hid = hide && !(c.rev && c.rev.goal);
    let d = g.kind === 'emerg' ? 'sempre disponibile' : g.kind === 'income' ? F.big(g.amt) + ' l\'anno' : g.kind === 'pres' ? 'continuo' : (g.done ? 'concluso' : 'tra ' + aMon(g.due - G.w.day));
    const val = g.kind === 'income' || g.kind === 'pres' ? '' : F.big(g.amt);
    return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row"><div class="sp"><b>${ic} ${esc(g.n)}</b><div class="note" style="margin:0">${hid ? 'Importo e scadenza: da chiedere nel colloquio' : val + (val ? ' · ' : '') + d}</div></div>${g.done ? `<b class="${g.out === 'ok' ? 'up' : g.out === 'fail' ? 'dn' : ''}">${g.out === 'ok' ? 'riuscito' : g.out === 'part' ? 'parziale' : 'mancato'}</b>` : p && !hide ? `<div style="text-align:right"><b class="num ${p.P > .7 ? 'up' : p.P < .4 ? 'dn' : ''}">${Math.round(p.P * 100)}%</b><div class="note" style="margin:0;font-size:11px">probabilità</div></div>` : ''}</div>${p && !g.done && !hide ? `<div class="bar" style="margin-top:6px;height:6px"><i style="width:${Math.round(p.prog * 100)}%;background:var(--${p.P > .7 ? 'up' : p.P < .4 ? 'dn' : 'ac'})"></i></div>` : ''}</div>`;
  }).join('');
}
function aRiskHtml(c, who) {
  const R = G.advRisk(c), X = R.X, rv = c.rev || {}; const max = .32, pos = x => Math.min(100, x / max * 100);
  const state = R.ratio > 1.5 ? ['Molto oltre la capacità del cliente', 'dn'] : R.ratio > 1.15 ? ['Oltre la capacità del cliente', 'dn'] : R.ratio < .45 ? ['Molto prudente rispetto alla capacità: forse sprechi rendimento', ''] : ['In linea con la capacità del cliente', 'up'];
  let h = `<div class="card"><div class="row"><div class="sp"><small class="mut">RISCHIO DEL PORTAFOGLIO</small><div class="big">${R.lab}</div></div><div style="text-align:right"><small class="mut">OSCILLAZIONE ANNUA</small><div class="big num">${F.pc(R.sd, 1)}</div></div></div>`
    + `<div style="position:relative;margin:14px 0 6px"><div class="bar" style="height:10px"><i style="width:${pos(R.sd)}%;background:var(--${R.ratio > 1.15 ? 'dn' : 'ac'})"></i></div><div style="position:absolute;left:${pos(R.lim)}%;top:-5px;height:20px;border-left:2px dashed var(--ink)"></div></div><div class="note" style="margin:0;font-size:12px">La linea tratteggiata è il limite adatto a questo cliente (${F.pc(R.lim, 0)}). <b class="${state[1]}">${state[0]}.</b></div>`
    + aAllocBar(X.e)
    + `<div class="grid2" style="margin-top:10px">${kvh('Rendimento atteso', F.pc(R.mu, 1) + ' l\'anno')}${kvh('Anno negativo', F.pc(R.pLoss, 0) + ' di probabilità')}${kvh('Anno cattivo (1 su 20)', F.pct(R.worst, 1) + ' · ' + F.big(R.worstE))}${kvh('Scenario estremo (1 su 100)', F.pct(R.tail, 1) + ' · ' + F.big(R.tailE))}${kvh('Calo massimo tipico', '−' + F.pc(R.ddTyp, 0))}${kvh('Soglia di panico', rv.loss ? '−' + F.pc(Math.round(c.dd * 20) / 20, 0) + ' · ' + F.big(R.tolE) : 'da scoprire')}</div>`
    + `<div class="note" style="margin:10px 0 0">Il cliente dice di sopportare un rischio ${c.rs}/5${rv.cap ? ` ma la sua capacità reale è <b>${c.rr}/5</b>` : ' (capacità reale da scoprire nel colloquio)'}. Se il portafoglio perde più della soglia di panico, rischia di vendere nel momento peggiore.${X.maxS > .2 ? ` <b class="dn">Un solo titolo pesa il ${F.pc(X.maxS, 0)}.</b>` : ''}</div></div>`;
  return h;
}
function aSlow(x) {
  if (x.g < 0 || typeof rsBench !== 'function') return ''; const i = M.Res.info(G, x.g); if (!i) return '';
  const b = rsBench(i), ex = x.r12 - b.v; return ex < -.03 ? `<small class="dn" style="white-space:normal">🔻 Rende poco: ${F.pc(Math.abs(ex), 0)} meno di ${b.n}</small>` : '';
}
function aPoSummary(c) {
  const L = G.advHoldings(c).filter(x => x.g >= 0), V = G.advVal(c) || 1, inv = L.reduce((s, x) => s + x.v, 0), slow = L.filter(x => { const i = typeof rsBench === 'function' ? M.Res.info(G, x.g) : null; return i && x.r12 - rsBench(i).v < -.03; });
  const sv = slow.reduce((s, x) => s + x.v, 0), top = L.slice().sort((a, b) => b.v - a.v)[0];
  return `<div class="card acc"><div class="row"><div class="sp"><small class="mut">PATRIMONIO</small><div class="big">${F.big(V)}</div></div><div style="text-align:right"><small class="mut">INVESTITO · LIQUIDO</small><div class="big" style="font-size:17px">${F.pc(inv / V, 0)} · ${F.pc(Math.max(0, 1 - inv / V), 0)}</div></div></div><div class="note" style="margin:8px 0 0">${L.length} strument${L.length === 1 ? 'o' : 'i'}${top ? ' · il più grande: <b>' + esc(top.name) + '</b> (' + F.pc(top.v / V, 0) + ')' : ''}.${slow.length ? ' <b class="dn">' + slow.length + ' ' + (slow.length === 1 ? 'rende' : 'rendono') + ' poco (' + F.big(sv) + ')</b>: li trovi segnati con 🔻.' : ' Nessun titolo è rimasto indietro sul riferimento.'}</div></div>`;
}
function aHoldHtml(c) {
  const L = G.advHoldings(c); if (!L.length) return '<div class="card"><div class="note" style="margin:0">Il portafoglio è vuoto.</div></div>';
  const groups = {}; for (const x of L) (groups[x.type] = groups[x.type] || []).push(x); const V = G.advVal(c) || 1; let h = '';
  for (const t of Object.keys(groups).sort((a, b) => groups[b].reduce((s, x) => s + x.v, 0) - groups[a].reduce((s, x) => s + x.v, 0))) {
    const gs = groups[t], tot = gs.reduce((s, x) => s + x.v, 0);
    h += `<div class="row" style="margin:12px 0 4px"><b>${t}</b><span class="sp"></span><span class="num mut">${F.big(tot)} · ${F.pc(tot / V, 0)}</span></div><div class="card list" style="padding:2px 12px">${gs.map(x => `<button class="li" data-ad="hold" data-a="${c.id}" data-b="${x.g}"><div class="t"><b>${esc(x.name)}</b><small>${x.g < 0 ? 'liquidità' : F.pc(x.w, 1) + ' del portafoglio · 12 mesi <span class="${cl(x.r12)}">' + F.pct(x.r12, 0) + '</span>'}</small>${aSlow(x)}</div><div class="p"><b class="num">${F.big(x.v)}</b>${x.g < 0 ? '' : `<span class="num ${cl(x.pnl)}" style="font-size:12.5px">${F.pct(x.pnlp, 1)}</span>`}</div></button>`).join('')}</div>`;
  }
  return h;
}
function aChat(c) {
  const rv = c.rev || {}; const done = M.AQ.filter(q => rv[q.k]), todo = M.AQ.filter(q => !rv[q.k]);
  let h = `<div class="note" style="margin-top:0">Ogni domanda richiede un quarto d'ora del tuo tempo. Ciò che non chiedi resta nascosto, ma conta lo stesso.</div>`;
  h += done.map(q => `<div style="margin:8px 0"><div class="note" style="margin:0 0 3px"><b>Tu:</b> ${esc(q.q)}</div><div style="background:var(--sf2);padding:9px 12px;border-radius:12px;font-size:14px"><b>${esc(c.name.split(' ')[0])}:</b> “${esc(rv[q.k])}”</div></div>`).join('');
  if (todo.length) h += `<div class="note" style="margin-bottom:6px">Cosa chiedi?</div><div style="display:flex;flex-direction:column;gap:6px">${todo.map(q => `<button class="btn ghost" data-ad="qk" data-a="${c.id}" data-b="${q.k}" style="text-align:left;justify-content:flex-start;height:auto;padding:9px 12px">${esc(q.q)}</button>`).join('')}</div>`;
  else h += `<div class="note">Hai chiesto tutto: ora conosci bene questo cliente.</div>`;
  return h;
}
function aKnown(c) {
  const rv = c.rev || {}; const q = (k, t) => rv[k] ? t : '<span class="mut">?</span>';
  return `<div class="card"><div class="note" style="margin:0">Età ${c.age} · ${esc(c.job)} · ${esc(c.city)}<br>Dichiara di tollerare un rischio <b>${c.rs}/5</b> e una perdita fino al ${F.pc(c.sdd, 0)}.<br>Capacità di rischio reale: ${q('cap', '<b>' + c.rr + '/5</b>')} · Soglia di panico: ${q('loss', '<b>−' + F.pc(Math.round(c.dd * 20) / 20, 0) + '</b>')}<br>Sensibilità ai costi: ${q('cost', '<b>' + (c.fs > .7 ? 'alta' : c.fs > .45 ? 'media' : 'bassa') + '</b>')} · Pazienza: ${q('past', '<b>' + (c.pa > .65 ? 'alta' : c.pa > .35 ? 'media' : 'bassa') + '</b>')} · Voglia di rischiare: ${q('exp', '<b>' + (c.gr > .65 ? 'alta' : c.gr > .4 ? 'media' : 'bassa') + '</b>')}<br>Versamento mensile: ${q('fam', '<b>' + (c.contrib ? F.eur(c.contrib) : 'nessuno') + '</b>')}</div><div style="margin-top:8px">${rv.want ? (c.wants.length ? c.wants.map(w => `<span class="tag">${esc(M.AWANT[w] || w)}</span>`).join('') : '<span class="note">Nessuna richiesta particolare.</span>') : '<span class="note">Richieste sugli strumenti: da chiedere nel colloquio.</span>'}</div></div>`;
}
function aWlog(c) { return (c.wlog && c.wlog.length) ? `<h3>Come sono cambiate le richieste</h3><div class="card" style="padding:4px 12px">${c.wlog.map(x => `<div class="note" style="margin:8px 0"><b>${aMon(Math.max(0, G.w.day - x.d)) === 'scaduto' ? 'oggi' : aMon(G.w.day - x.d) + ' fa'}</b> · ${esc(x.m)}</div>`).join('')}</div>` : ''; }
function aPitch(c) {
  const d = G.w.day, last = {}; for (const x of (c.pl || [])) if (!last[x.k]) last[x.k] = x;
  let h = `<h3>Parla con ${esc(c.name.split(' ')[0])}</h3><div class="note" style="margin-top:0">Proponi, spiega, rassicura: ogni cliente reagisce secondo il suo carattere. Lo stesso argomento si può riaprire dopo un mese.</div>`;
  h += (c.pl || []).slice(0, 4).map(x => { const p = M.APITCH.find(y => y.k === x.k); return `<div style="margin:8px 0"><div class="note" style="margin:0 0 3px"><b>Tu:</b> ${esc(p.n)}</div><div style="background:var(--sf2);padding:9px 12px;border-radius:12px;font-size:14px"><b class="${x.o === 'yes' ? 'up' : x.o === 'no' ? 'dn' : ''}">${esc(c.name.split(' ')[0])}:</b> “${esc(M.APR[x.k][x.o])}”</div></div>`; }).join('');
  h += `<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">${M.APITCH.map(p => { const w = c.pc && c.pc[p.k] !== undefined ? 30 - (d - c.pc[p.k]) : 0; return `<button class="btn ghost" ${w > 0 ? 'disabled style="opacity:.45;text-align:left;justify-content:flex-start;height:auto;padding:9px 12px"' : 'style="text-align:left;justify-content:flex-start;height:auto;padding:9px 12px"'} data-ad="pitch" data-a="${c.id}" data-b="${p.k}"><span><b>${esc(p.n)}</b><br><small class="mut">${w > 0 ? 'ne avete parlato da poco' : esc(p.d)}</small></span></button>`; }).join('')}</div><div id="m"></div>`;
  return h;
}

/* ---------- team e società ---------- */
const aWord = (v, a) => v < .4 ? a[0] : v < .55 ? a[1] : v < .7 ? a[2] : v < .85 ? a[3] : a[4];
const aBar = (v, col) => `<div class="bar" style="height:7px"><i style="width:${Math.round(clp(v, 0, 1) * 100)}%;background:var(--${col || 'ac'})"></i></div>`;
const aTierN = sp => M.A_TIER[sp[0]].n + (sp[1] > sp[0] ? ' → ' + M.A_TIER[sp[1]].n : '');
function aStat(n, v, a, sec) { return `<div class="row" style="font-size:13px;margin:6px 0"><span style="width:104px">${n}</span><div class="sp">${aBar(v)}</div><b style="min-width:84px;text-align:right">${a ? aWord(v, a) : ''}</b></div>`; }
function aTeamSec() {
  const A = G.advT(), hq = M.AHQ[A.hq], nx = M.AHQ[A.hq + 1]; let h = `<h3>La tua società</h3>`;
  if (!G.advTeamOpen()) return h + `<div class="card"><div class="note" style="margin:0">Quando lo studio diventa noto potrai assumere consulenti che seguono i clienti al posto tuo. Servono reputazione <b>30</b> (ora ${Math.round(A.rep)}) e <b>2 mln</b> di patrimonio gestito (ora ${F.big(G.advAum())}).</div></div>`;
  h += `<div class="card acc"><div class="row"><div class="sp"><small class="mut">SEDE</small><div class="big" style="font-size:19px">${hq.n}</div></div><div style="text-align:right"><small class="mut">CONSULENTI</small><div class="big">${A.team.length}/${hq.team}</div></div></div>`
    + (nx ? `<div class="note">Per diventare <b>${nx.n}</b>: reputazione ${nx.rep} (ora ${Math.round(A.rep)}) · patrimonio ${F.big(nx.aum)} (ora ${F.big(G.advAum())}) · investimento ${F.big(nx.cost)}. Più posti per il team, affitto e costi più alti, valore dell'azienda maggiore.</div><button class="btn primary blk" data-ad="hq">Fai il grande salto: ${nx.n}</button>` : `<div class="note" style="margin-bottom:0">Hai raggiunto la dimensione massima.</div>`) + `<div class="note" style="margin-top:8px"><b>Fondi della casa:</b> ${['i consulenti propongono solo fondi del mercato', 'ogni tanto propongono i fondi della tua società di gestione', 'spingono con decisione i tuoi fondi: più commissioni per te, ma i clienti ne risentono e la reputazione rischia'][A.house || 0]}.</div><button class="btn blk" data-ad="house">Cambia: ${['neutrale', 'moderato', 'aggressivo'][A.house || 0]}</button><div id="m"></div></div>`;
  for (const n of A.tn) { const ad = A.team.find(x => x.id === n.tid); if (!ad) continue; h += `<div class="card acc"><b>${esc(ad.n)}</b> ha ricevuto un'offerta da un concorrente. Scade tra ${Math.max(1, Math.round((n.exp - G.w.day) / 5))} settimane.<div class="row" style="gap:8px;margin-top:8px">${aBtn('tnans', 'Aumenta lo stipendio del 18%', { a: n.id, b: 0 })}${aBtn('tnans', 'Lascialo andare', { a: n.id, b: 1 })}</div></div>`; }
  h += `<div class="row" style="margin:12px 0 4px"><b>Il tuo team</b><span class="sp"></span><span class="note" style="margin:0">stipendi ${F.big(A.team.reduce((s, x) => s + x.sal, 0))}/mese</span></div>`;
  if (!A.team.length) h += `<div class="card"><div class="note" style="margin:0">Nessun consulente. Scegli tra i candidati qui sotto: leggi bene il profilo e fai il colloquio prima di assumere.</div></div>`;
  else h += `<div class="card list" style="padding:2px 12px">${A.team.map(ad => { const P = M.APROF.find(x => x.k === ad.pf), cl = A.clients.filter(c => c.ad === ad.id), ov = ad.over || 0; return `<button class="li" data-ad="tm" data-a="${ad.id}"><div class="t"><b>${aDot(ad.mood)} ${esc(ad.n)}</b><small>${esc(P.n)} · ${cl.length} clienti · carico <span class="${ov > 1.15 ? 'dn' : ''}">${Math.round(ov * 100)}%</span></small></div><div class="p"><b class="num">${F.big(cl.reduce((s, c) => s + G.advVal(c), 0))}</b><span class="mut" style="font-size:12px">${F.big(ad.sal)}/mese</span></div></button>`; }).join('')}</div>`;
  h += `<div class="row" style="margin:12px 0 4px"><b>Candidati</b><span class="sp"></span><span class="note" style="margin:0">${A.cand.length} disponibili</span></div>`;
  h += A.cand.length ? `<div class="card list" style="padding:2px 12px">${A.cand.map(c => { const P = M.APROF.find(x => x.k === c.pf); return `<button class="li" data-ad="cd" data-a="${c.id}"><div class="t"><b>${esc(c.n)}</b><small>${esc(P.n)} · ${c.age} anni · ${aTierN(c.spec)}</small></div><div class="p"><b class="num">${F.big(c.sal)}</b><span class="mut" style="font-size:12px">al mese</span></div></button>`; }).join('')}</div>` : `<div class="card"><div class="note" style="margin:0">Nessun candidato per ora: ne arrivano di nuovi ogni mese, di livello più alto quando cresce la reputazione.</div></div>`;
  return h;
}
const aStars = r => { const n = Math.round(r * 5 * 2) / 2; let s = ''; for (let i = 1; i <= 5; i++) s += i <= n ? '★' : (i - .5 === n ? '⯨' : '☆'); return s; };
function aPrefBars(pf, top) {
  const L = M.APB.map(b => [b[1], pf[b[0]] || 0]).sort((a, b) => b[1] - a[1]); const tt = L.reduce((s, x) => s + x[1], 0) || 1;
  return L.map(([n, v]) => { const p = v / tt; return `<div class="row" style="font-size:12.5px;margin:4px 0"><span style="width:150px">${n}</span><div class="sp">${aBar(p / (L[0][1] / tt || 1), 'ac')}</div><b class="num" style="min-width:40px;text-align:right">${Math.round(p * 100)}%</b></div>`; }).join('');
}
function aPastTable(arr, lab) { if (!arr.length) return '<div class="note" style="margin:0">Nessuno storico: è alla prima esperienza.</div>'; const avg = arr.reduce((a, b) => a + b, 0) / arr.length; return `<div class="note" style="margin:0 0 4px">${lab}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${arr.map((x, i) => `<span class="tag ${x < 0 ? 'dn' : ''}">anno ${i + 1}: ${F.pct(x, 1)}</span>`).join('')}</div><div class="note" style="margin:4px 0 0">Media ${F.pct(avg, 1)} l'anno (il mercato ha reso circa +6%).</div>`; }
function openCand(id) {
  openSheet('Candidato', S => {
    const A = G.advT(), c = A.cand.find(x => x.id === id); if (!c) { setTimeout(() => S.close(), 0); return '<div class="note">Il candidato non è più disponibile.</div>'; }
    const P = M.APROF.find(x => x.k === c.pf), rv = c.rv, v = c.v, ver = rv.eth, shownRate = clp(c.rate + (v.ch - c.ch) * .5, 0, 1);
    const Q = [
      ['rep', 'Che reputazione hai sul mercato?', () => `Valutazione dei clienti e colleghi: ${aStars(shownRate)} (${(1 + shownRate * 4).toFixed(1).replace('.', ',')}/5) da circa ${c.nrev} recensioni.`],
      ['sk', 'Che risultati hai ottenuto finora?', () => `Mi descrive risultati ${aWord(v.sk, ['modesti', 'discreti', 'buoni', 'molto buoni', 'eccellenti'])}. A occhio direi competenza ${aWord(v.sk, ['bassa', 'media', 'buona', 'molto alta', 'eccellente'])}.`],
      ['rec', 'Raccontami i tuoi rendimenti anno per anno', () => aPastTable(c.cpast, 'Quelli che dichiara:') + (ver ? `<div style="margin-top:8px">${aPastTable(c.past, 'Verificati dalle referenze:')}</div>` : '<div class="note" style="margin:6px 0 0">Non sai se sono tutti veri: chiedi le referenze per verificarli.</div>')],
      ['aum', 'Quanti clienti e che patrimoni hai gestito?', () => `${c.yrs} ${c.yrs === 1 ? 'anno' : 'anni'} di esperienza, circa ${c.ncl} clienti e ${F.big(c.aumPast)} gestiti in tutto.`],
      ['cli', 'Con che tipo di clienti ti trovi meglio?', () => `Meglio con ${aTierN(c.spec)}. ${c.spec[1] < 5 ? 'Con i patrimoni più grandi non si sente a suo agio.' : ''}${c.spec[0] > 0 ? ' Non gli interessano i piccoli risparmi.' : ''}`],
      ['st', 'Che approccio hai con rischio e portafogli?', () => `Approccio ${M.AST[c.st]}. ${c.st === 'agg' ? 'Ama le scommesse e non teme la volatilità.' : c.st === 'pru' ? 'Preferisce la sicurezza al rendimento.' : c.st === 'pas' ? 'Solo ETF a basso costo, poche operazioni.' : 'Cerca un buon equilibrio tra rischio e rendimento.'}`],
      ['pf', 'Quali strumenti usi di solito, e in che percentuale?', () => `<div class="note" style="margin:0 0 4px">Mi dice di usare più o meno così:</div>${aPrefBars(c.vpf)}`],
      ['pan', 'Cosa fai se i mercati crollano?', () => c.st === 'agg' ? 'Cerca di approfittarne: compra e a volte raddoppia. I clienti più cauti potrebbero non apprezzarlo.' : c.st === 'pru' ? 'Riduce il rischio subito e chiama i clienti uno a uno.' : v.sk > .6 ? 'Mantiene la calma, rivede i piani con i clienti e ribilancia con metodo.' : 'Prende tempo e chiede istruzioni: non ha mai gestito una vera crisi.'],
      ['ch', 'Come ti rapporti con i clienti?', () => `Carisma ${aWord(v.ch, ['basso', 'discreto', 'buono', 'alto', 'travolgente'])}: ${v.ch > .75 ? 'i clienti si fidano subito.' : v.ch < .45 ? 'è più tecnico che empatico.' : 'ottime maniere, senza esagerare.'}`],
      ['dl', 'Come organizzi il tuo lavoro?', () => `Affidabilità ${aWord(v.dl, ['bassa', 'media', 'buona', 'alta', 'altissima'])}. Riesce a seguire circa ${Math.round(90 + 60 * v.dl)} ore di clienti al mese.`],
      ['why', 'Perché vorresti lavorare per noi?', () => `${M.ADRV.find(x => x[0] === c.drv)[1]}.`],
      ['neg', 'Quanto chiedi davvero come stipendio?', () => `Parte da ${F.eur(c.sal)} al mese, ma per il lavoro giusto potrebbe scendere fino a circa ${F.eur(Math.round(c.sal * c.flex / 50) * 50)}.`],
      ['eth', 'Posso sentire le tue referenze? (richiede più tempo)', () => v.eth > .75 ? 'Referenze ottime: tutti parlano di una persona integra.' : v.eth > .55 ? 'Nessun problema serio, ma qualche ombra qua e là.' : v.eth > .35 ? 'Referenze tiepide e qualche segnalazione dei clienti.' : 'Ci sono segnalazioni serie sul suo comportamento. Occhio.']];
    let h = `<div class="card acc"><span class="tag">${esc(P.n)}</span><span class="tag">${c.age} anni</span><div class="note" style="margin:6px 0 0">${esc(P.d)}</div><div class="note" style="margin:6px 0 0">Specialità: <b>${aTierN(c.spec)}</b> · stile dichiarato: <b>${rv.st ? M.AST[c.st] : '?'}</b></div><div class="note" style="margin:6px 0 0">Valutazione pubblica: <b>${aStars(shownRate)}</b> · risultati dichiarati <b>${aWord(c.claim, ['modesti', 'discreti', 'buoni', 'molto buoni', 'straordinari'])}</b> (potrebbe esagerare).</div></div>`;
    h += `<h3>Colloquio (${Q.filter(q => rv[q[0]]).length}/${Q.length})</h3>` + Q.filter(q => rv[q[0]]).map(q => `<div style="margin:8px 0"><div class="note" style="margin:0 0 3px"><b>Tu:</b> ${esc(q[1])}</div><div style="background:var(--sf2);padding:9px 12px;border-radius:12px;font-size:14px">${q[2]()}</div></div>`).join('');
    const todo = Q.filter(q => !rv[q[0]]); if (todo.length) h += `<div class="note">Ogni domanda costa tempo (lo togli ai tuoi clienti).</div><div style="display:flex;flex-direction:column;gap:6px">${todo.map(q => `<button class="btn ghost" data-ad="cask" data-a="${c.id}" data-b="${q[0]}" style="text-align:left;justify-content:flex-start;height:auto;padding:9px 12px">${esc(q[1])}</button>`).join('')}</div>`;
    h += `<h3>Offerta</h3><div class="card"><div class="note" style="margin:0 0 8px">Chiede circa <b>${F.eur(c.sal)}</b> al mese, più una quota del ${c.q === 'kick' ? 12 : 6}% dei ricavi dei suoi clienti. Se offri troppo poco rifiuta e rischi di perderlo.</div><div class="chips">${[.9, .95, 1, 1.1].map(x => `<button class="chip" data-ad="hire" data-a="${c.id}" data-b="${Math.round(c.sal * x / 50) * 50}">${F.eur(Math.round(c.sal * x / 50) * 50)}</button>`).join('')}</div><div id="m"></div></div>`;
    return h;
  });
}
function openAdvisor(tid) {
  openSheet('Consulente', S => {
    const A = G.advT(), ad = A.team.find(x => x.id === tid); if (!ad) { setTimeout(() => S.close(), 0); return ''; } const P = M.APROF.find(x => x.k === ad.pf), mo = (G.w.day - ad.day0) / 21, kn = clp(mo / 9, 0, 1), sh = k => ad.v[k] * (1 - kn) + ad[k] * kn;
    const cl = A.clients.filter(c => c.ad === tid).sort((a, b) => G.advVal(b) - G.advVal(a)), aum = cl.reduce((s, c) => s + G.advVal(c), 0), avg = cl.length ? cl.reduce((s, c) => s + c.sat, 0) / cl.length : 0;
    let h = `<div class="card acc"><b>${esc(ad.n)}</b><div class="note" style="margin:4px 0 0">${esc(P.n)} · ${ad.age} anni · stile ${M.AST[ad.st]} · specialità ${aTierN(ad.spec)}</div><div class="note" style="margin:6px 0 0">${esc(P.d)}</div></div>`;
    h += `<div class="card">${aStat('Competenza', sh('sk'), ['bassa', 'media', 'buona', 'molto alta', 'eccellente'])}${aStat('Integrità', sh('eth'), ['dubbia', 'incerta', 'discreta', 'buona', 'ottima'])}${aStat('Carisma', sh('ch'), ['basso', 'discreto', 'buono', 'alto', 'travolgente'])}${aStat('Affidabilità', sh('dl'), ['bassa', 'media', 'buona', 'alta', 'altissima'])}${aStat('Umore', ad.mood / 100, ['pessimo', 'basso', 'discreto', 'buono', 'ottimo'])}<div class="note" style="margin-bottom:0">${kn < 1 ? 'Lo conosci da ' + (G.w.day - ad.day0 < 21 ? 'poco' : aMon(G.w.day - ad.day0)) + ': i giudizi si affinano col tempo.' : 'Lo conosci bene ormai.'} Ha ${ad.inc ? '<b class="dn">' + ad.inc + ' incidenti</b> alle spalle' : 'un curriculum pulito qui da te'}.</div></div>`;
    h += `<div class="card"><div class="row"><div class="sp"><small class="mut">CARICO DI LAVORO</small><div class="big ${ad.over > 1.15 ? 'dn' : ''}">${Math.round((ad.over || 0) * 100)}%</div></div><div style="text-align:right"><small class="mut">STIPENDIO</small><div class="big">${F.big(ad.sal)}</div></div></div>${aBar((ad.over || 0) / 1.5, ad.over > 1.15 ? 'dn' : 'ac')}<div class="note" style="margin-bottom:0">${cl.length} clienti · ${F.big(aum)} gestiti · soddisfazione media ${Math.round(avg)} · ricavi generati ${F.big(ad.rt || 0)}</div></div>`;
    const ST = G.advAdvisorStats(ad), pfk = {}; for (const b of M.APB) pfk[b[0]] = (ad.vpf && ad.vpf[b[0]] || 0) * (1 - kn) + (ad.pref && ad.pref[b[0]] || 0) * kn;
    h += `<h3>Prima di entrare da te</h3><div class="card"><div class="note" style="margin:0">${ad.yrs} anni di esperienza · circa ${ad.ncl} clienti e ${F.big(ad.aumPast)} gestiti · valutazione pubblica <b>${aStars(clp(ad.rate, 0, 1))}</b></div><div style="margin-top:8px">${aPastTable(ad.past || [], 'Rendimenti verificati negli anni precedenti:')}</div></div>`;
    h += `<h3>Risultati con i tuoi clienti</h3><div class="card"><div class="grid2">${kvh('Rendimento 12 mesi', ST.perf === null ? '—' : F.pct(ST.perf, 1), ST.perf === null ? '' : cl(ST.perf))}${kvh('Soddisfazione media', Math.round(ST.sat))}${kvh('Obiettivi centrati', ST.go.ok)}${kvh('Parziali / mancati', ST.go.part + ' / ' + ST.go.fail)}</div></div>`;
    h += `<h3>Strumenti che preferisce</h3><div class="card">${aPrefBars(pfk)}<div class="note" style="margin-bottom:0">${kn < 1 ? 'Stima che si precisa col tempo.' : 'Le sue abitudini ormai sono chiare.'} Tende a usarli anche quando non sono i più adatti: più è bravo, meno lo fa.</div></div>`;
    if (ST.tot > 0) h += `<h3>Cosa hanno in portafoglio i suoi clienti</h3><div class="card">${Object.entries(ST.byType).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<div class="row" style="font-size:12.5px;margin:4px 0"><span style="width:150px">${esc(n)}</span><div class="sp">${aBar(v / ST.tot)}</div><b class="num" style="min-width:40px;text-align:right">${Math.round(v / ST.tot * 100)}%</b></div>`).join('')}</div>`;
    h += `<h3>Affida clienti</h3><div class="note" style="margin-top:0">Quelli che affidi li segue lui: tu risparmi ore. Più si allontanano dalla sua specialità, peggio vanno.</div><div class="chips" style="flex-wrap:wrap">${[['0-1', 'Piccoli e famiglie'], ['2-3', 'Benestanti e patrimoniali'], ['4-5', 'Grandi patrimoni'], ['0-5', 'Tutti']].map(([k, n]) => `<button class="chip" data-ad="atier" data-a="${tid}" data-b="${k}">${n}</button>`).join('')}</div><div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap">${aBtn('atake', 'Riprendi tutti i clienti', { a: tid })}${aBtn('araise', 'Aumenta lo stipendio del 10%', { a: tid })}${aBtn('afire', 'Licenzia (2 mensilità)', { a: tid })}</div><div id="m"></div>`;
    if (cl.length) h += `<h3>Clienti affidati</h3><div class="card list" style="padding:2px 12px">${cl.slice(0, 30).map(c => `<button class="li" data-ad="cl" data-a="${c.id}"><div class="t"><b>${aDot(c.sat)} ${esc(c.name)}</b><small>${esc(M.A_TIER[c.tier].n)}</small></div><div class="p"><b class="num">${F.big(G.advVal(c))}</b></div></button>`).join('')}</div>`;
    return h;
  });
}
function openAssign(cid) {
  openSheet('Affida a un consulente', S => {
    const A = G.advT(), c = A.clients.find(x => x.id === cid); if (!c) { setTimeout(() => S.close(), 0); return ''; }
    let h = `<div class="note" style="margin-top:0">${esc(c.name)} · ${esc(M.A_TIER[c.tier].n)} · richiede circa ${M.A_TIER[c.tier].hrs} ore al mese.</div><button class="card" style="width:100%;text-align:left;${!c.ad ? 'outline:2px solid var(--ac)' : ''}" data-ad="asgto" data-a="${cid}" data-b="0"><b>Lo seguo io</b></button>`;
    h += A.team.map(ad => { const fit = c.tier >= ad.spec[0] && c.tier <= ad.spec[1]; return `<button class="card" style="width:100%;text-align:left;${c.ad === ad.id ? 'outline:2px solid var(--ac)' : ''}" data-ad="asgto" data-a="${cid}" data-b="${ad.id}"><div class="row"><div class="sp"><b>${esc(ad.n)}</b><div class="note" style="margin:0">${esc(M.APROF.find(x => x.k === ad.pf).n)} · specialità ${aTierN(ad.spec)}</div></div><div style="text-align:right"><span class="tag" style="${fit ? '' : 'background:var(--dnb)'}">${fit ? 'adatto' : 'fuori specialità'}</span><div class="note" style="margin:2px 0 0">carico ${Math.round((ad.over || 0) * 100)}%</div></div></div></button>`; }).join('');
    if (!A.team.length) h += `<div class="note">Non hai ancora consulenti: assumili dalla scheda Studio.</div>`;
    return h;
  });
}
function aSeg(S, tabs) { return `<div class="seg sc" style="margin-bottom:12px">${tabs.map(([k, n]) => `<button data-ad="stab" data-a="${k}" class="${S.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`; }
function aOverview(c, V, pl, viol, T, S) {
  S.open = S.open || {}; const P = {};
  const R = G.advRisk(c), d = G.w.day, A = G.p.adv, adv = c.ad && A.team.find(x => x.id === c.ad), first = c.name.split(' ')[0];
  const st = c.sat >= 75 ? ['Contento', 'up'] : c.sat >= 58 ? ['Tranquillo', ''] : c.sat >= 42 ? ['Insoddisfatto', 'dn'] : ['Vuole lasciarti', 'dn'];
  const rk = R.ratio > 1.15 ? ['Troppo alto', 'dn'] : R.ratio < .45 ? ['Troppo prudente', ''] : ['In linea', 'up'];
  const open = c.goals.filter(g => !g.done && g.kind !== 'pres'), pg = id => (pl && pl.gl.find(x => x.id === id)) || { P: .5, prog: .5 };
  const good = open.filter(g => pg(g.id).P >= .7).length, bad = open.filter(g => pg(g.id).P < .4).length;
  const since = Math.max(0, d - c.lc), liq = c.cash / (V || 1);
  const todo = [];
  for (const v of viol) if (v.s >= 1) todo.push({ s: v.s >= 2 ? 3 : 2, t: (v.s >= 2 ? '⛔ ' : '⚠️ ') + v.t, b: aBtn('stab', 'Portafoglio', { a: 'po' }) });
  if (R.ratio > 1.15) todo.push({ s: 3, t: 'Portafoglio troppo rischioso: oscilla il ' + F.pc(R.sd, 0) + ' contro un limite del ' + F.pc(R.lim, 0), b: aBtn('stab', 'Riduci il rischio', { a: 'po' }) });
  if (since > c.ci * 1.2) todo.push({ s: since > c.ci * 2 ? 3 : 2, t: 'Non lo senti da ' + since + ' giorni (di solito ogni ~' + c.ci + ')', b: aBtn('meet', 'Incontra', { a: c.id }) });
  for (const g of open) { const p = pg(g.id); if (p.P < .4) todo.push({ s: 2, t: 'Obiettivo a rischio: ' + g.n + ' (' + Math.round(p.P * 100) + '% di probabilità)', b: aBtn('stab', 'Obiettivi', { a: 'ob' }) }); }
  if (R.ratio < .45 && bad) todo.push({ s: 1, t: 'Portafoglio troppo prudente per raggiungere i suoi obiettivi', b: aBtn('stab', 'Portafoglio', { a: 'po' }) });
  { const LQ = G.advLiq(c); if (LQ.free > Math.max(1000, V * .04)) todo.push({ s: 1, t: 'Ha ' + F.big(LQ.free) + ' da investire, oltre al fondo emergenza', b: aBtn('invfree', 'Investi', { a: c.id }) }); else if (LQ.short > Math.max(500, V * .02) && c.cash < LQ.em * .5) todo.push({ s: 1, t: 'Il fondo emergenza è scoperto: mancano ' + F.big(LQ.short), b: aBtn('stab', 'Portafoglio', { a: 'po' }) }); }
  if (c.nw && Object.values(c.nw).some(x => x > d) && c.wlog && c.wlog.length && d - c.wlog[0].d < 30) todo.push({ s: 2, t: 'Ha cambiato richieste: ' + c.wlog[0].m, b: aBtn('stab', 'Colloquio', { a: 'co' }) });
  todo.sort((x, y) => y.s - x.s);
  P.head = `<div class="card acc"><div class="row"><div class="sp"><b>${c.age} anni · ${esc(M.AARCH[c.tag].n)}</b></div><span class="tag">${T.n}</span></div>${adv ? '<span class="tag">seguito da ' + esc(adv.n) + '</span>' : ''}<div class="note" style="margin:6px 0 0">${esc(c.story)}</div></div>`;
  P.stats = `<div class="grid2" style="margin-top:10px"><div class="kv"><small>Patrimonio</small><b class="num">${F.big(V)}</b><small class="num ${cl(c.nav - 100)}">${F.pct(c.nav / 100 - 1, 1)} dall'inizio</small></div><div class="kv"><small>Umore</small><b class="${st[1]}">${st[0]}</b><small>soddisfazione ${Math.round(c.sat)}/100 · fiducia in te: ${(c.fid || 0) > .25 ? 'alta' : (c.fid || 0) < -.25 ? 'bassa' : 'media'}</small></div><div class="kv"><small>Rischio del portafoglio</small><b class="${rk[1]}">${rk[0]}</b><small>oscilla ${F.pc(R.sd, 0)} · limite ${F.pc(R.lim, 0)}</small></div><div class="kv"><small>Obiettivi</small><b class="${bad ? 'dn' : good === open.length && open.length ? 'up' : ''}">${open.length ? good + ' su ' + open.length + ' in rotta' : 'nessuno aperto'}</b><small>${bad ? bad + ' a rischio' : 'ultimo contatto ' + since + ' giorni fa'}</small></div></div>`;
  P.op = aOpinionCard(c, true);
  { const my = G.p.adv.inbox.filter(e => !e.done && e.cid === c.id); if (my.length) P.rq = `<h3>Richieste di ${esc(c.name.split(' ')[0])}</h3>` + my.map(e => aEvCard(e, c)).join('');
    const fx = c.fx || [], Vv = G.advVal(c);
    P.liq = aLiqCard(c);
    P.vs = `<h3>Versamenti e prelievi</h3><div class="card" style="padding:4px 12px">${c.contrib > 0 ? `<div class="row" style="padding:7px 0;font-size:13px"><span class="sp">Versamento regolare</span><b class="num">${F.big(c.contrib)} al mese</b></div>` : '<div class="note" style="margin:6px 0">Nessun versamento regolare.</div>'}${c.pac ? `<div class="note" style="margin:0 0 6px">Di cui il ${F.pc(c.pac.pct, 0)} va nel PAC.</div>` : ''}${fx.length ? '<div class="note" style="margin:8px 0 2px"><b>Movimenti extra</b></div>' + fx.slice(0, 6).map(x => `<div class="row" style="padding:4px 0;font-size:13px"><span class="sp">${M.fmtDate(G.w.dates[Math.min(x.d, G.w.dates.length - 1)])}</span><b class="num ${cl(x.a)}">${x.a >= 0 ? '+' : '−'}${F.big(Math.abs(x.a))}</b><span class="mut" style="min-width:90px;text-align:right">${x.a >= 0 ? 'versamento' : 'prelievo'}</span></div>`).join('') : '<div class="note" style="margin:6px 0 2px">Nessun versamento o prelievo extra finora. Quando il cliente vuole versare di più, la richiesta compare qui e in Messaggi.</div>'}</div>`; }
  P.todo = `<h3>Da fare ora</h3><div class="card" style="padding:4px 12px">${todo.length ? todo.slice(0, 5).map(x => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);gap:8px"><div class="sp note" style="margin:0;color:${x.s >= 3 ? 'var(--dn)' : 'var(--ink)'}">${esc(x.t)}</div>${x.b}</div>`).join('') : `<div class="note" style="margin:8px 0">✓ Tutto a posto: nessuna azione urgente per ${esc(first)}.</div>`}</div>`;
  P.nav = '';
  P.go = `<h3>Obiettivi in breve</h3><div class="card" style="padding:2px 12px">${open.length ? open.slice(0, 4).map(g => { const p = pg(g.id), col = p.P > .7 ? 'up' : p.P < .4 ? 'dn' : 'ac'; return `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row"><div class="sp"><b>${esc(g.n)}</b><div class="note" style="margin:0">${g.kind === 'emerg' ? 'sempre disponibile' : g.kind === 'income' ? F.big(g.amt) + ' l\'anno' : F.big(g.amt) + ' · tra ' + aMon(g.due - d)}</div></div><b class="num ${col === 'ac' ? '' : col}">${Math.round(p.P * 100)}%</b></div><div class="bar" style="margin-top:5px;height:6px"><i style="width:${Math.round(p.prog * 100)}%;background:var(--${col})"></i></div></div>`; }).join('') + (open.length > 4 ? `<div class="note" style="margin:8px 0">e altri ${open.length - 4}…</div>` : '') : '<div class="note" style="margin:8px 0">Nessun obiettivo aperto.</div>'}</div>`;
  const H = G.advHoldings(c);
  P.pf = `<h3>Portafoglio in breve</h3><div class="card">${aAllocBar(R.X.e)}${H.length ? `<div style="margin-top:10px">${H.slice(0, 5).map(x => `<button class="li" data-ad="hold" data-a="${c.id}" data-b="${x.g}" style="width:100%;padding:6px 0"><div class="t"><b>${esc(x.name)}</b><small>${esc(x.type)}</small></div><div class="p"><b class="num">${F.pc(x.w, 0)}</b>${x.g >= 0 ? `<span class="num ${cl(x.pnlp)}" style="font-size:12px">${F.pct(x.pnlp, 0)}</span>` : ''}</div></button>`).join('')}${H.length > 5 ? `<div class="note" style="margin:6px 0 0">e altri ${H.length - 5} strumenti…</div>` : ''}</div>` : ''}</div>`;
  P.nav2 = `<h3>Andamento</h3><div class="card"><div id="ch-nav"></div></div>`;
  P.mood = `<h3>Come si sente</h3><div class="card"><div id="ch-sat"></div>${c.cmp ? ['Obiettivi|g', 'Rendimento|p', 'Tenuta nei cali|d', 'Costi|f', 'Contatto|c', 'Idoneità|v'].map(s => { const [n, k] = s.split('|'); const v = Math.round(c.cmp[k] * 100); return `<div class="row" style="font-size:13px;margin-top:6px"><span style="width:110px">${n}</span><div class="bar sp" style="height:7px"><i style="width:${v}%;background:var(--${v >= 66 ? 'up' : v >= 40 ? 'ac' : 'dn'})"></i></div><b class="num" style="width:32px;text-align:right">${v}</b></div>`; }).join('') : ''}<div class="note" style="margin-bottom:0">Costo totale annuo per il cliente: ${F.pc(G.advCosts(c), 2)} · tua commissione ${c.fee.aum.toFixed(2).replace('.', ',')}%${c.fee.fix ? ' + fisso ' + F.eur(T.fix) : ''}${c.fee.perf ? ' + performance' : ''}.</div></div>`;
  P.who = `<h3>Chi è</h3>` + aKnown(c);
  P.mng = `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${G.advT().team.length ? aBtn('asg', c.ad ? 'Cambia consulente' : 'Affida a un consulente', { a: c.id }) : ''}${aBtn('fee', 'Commissione…', { a: c.id })}${aBtn('dismiss', 'Congeda', { a: c.id })}</div>`;
  const strip = x => (x || '').replace(/^<h3>[\s\S]*?<\/h3>/, ''), first2 = c.name.split(' ')[0];
  const acc = (k, t, sub, bd) => bd ? `<button class="card" data-ad="sec" data-a="${k}" style="width:100%;text-align:left;display:flex;gap:8px;align-items:center;margin-top:8px"><b class="sp">${t}</b><span class="note" style="margin:0">${sub || ''}</span><span style="font-size:16px">${S.open[k] ? '▾' : '▸'}</span></button>${S.open[k] ? bd : ''}` : '';
  let h = P.head + P.stats;
  h += `<div id="m"></div><button class="btn primary blk" data-ad="meet" data-a="${c.id}" style="height:54px;font-size:16px;margin-top:12px">💬 Parla con ${esc(first2)}</button><div class="note" style="margin:6px 0 0;text-align:center">${since < 1 ? 'Sentito oggi' : 'Ultimo contatto ' + since + ' giorni fa'} · di solito ogni ~${c.ci} giorni${(c.nt || 0) >= 2 ? ' · carattere: ' + G.advTrait(c) : ''}</div>`;
  h += P.todo + (P.rq || '') + (P.op || '');
  h += `<button class="btn ghost blk" style="margin-top:12px" data-ad="stab" data-a="co">✉️ Colloqui e richieste</button>`;
  h += acc('go', 'Obiettivi in breve', open.length + ' aperti', strip(P.go)) + acc('pf', 'Portafoglio in breve', F.big(V), strip(P.pf)) + acc('liq', 'Liquidità e versamenti', F.big(c.cash) + ' sul conto', (P.liq || '') + strip(P.vs));
  h += acc('nav', 'Andamento', F.pct(c.nav / 100 - 1, 1), strip(P.nav2)) + acc('mood', 'Come si sente', 'soddisfazione ' + Math.round(c.sat), strip(P.mood)) + acc('who', 'Chi è', '', strip(P.who));
  h += acc('mng', 'Gestione del cliente', 'commissione, congedo', P.mng || '');
  return h;
}

function openClient(id) {
  const c0 = G.p.adv.clients.find(x => x.id === id); if (!c0) return;
  openSheet(esc(c0.name), S => {
    const c = G.p.adv.clients.find(x => x.id === id); if (!c) { setTimeout(() => S.close(), 0); return ''; } S.tab = S.tab || 'pa'; S.cid = id;
    const V = G.advVal(c), pl = G.advPlan(c), viol = G.advViol(c), T = M.A_TIER[c.tier];
    let h = aSeg(S, [['pa', 'Panoramica'], ['gr', 'Grafici'], ['po', 'Portafoglio'], ['ob', 'Obiettivi'], ['co', 'Colloquio']]);
    if (S.tab === 'pa') {
      h += aOverview(c, V, pl, viol, T, S);
    } else if (S.tab === 'po') {
      S.open = S.open || {}; const acc2 = (k, t, sub, bd) => `<button class="card" data-ad="sec" data-a="${k}" style="width:100%;text-align:left;display:flex;gap:8px;align-items:center;margin-top:8px"><b class="sp">${t}</b><span class="note" style="margin:0">${sub || ''}</span><span style="font-size:16px">${S.open[k] ? '▾' : '▸'}</span></button>${S.open[k] ? bd : ''}`;
      h += aPoSummary(c) + ptfSummaryHtml(G.ptfProfile(c)) + `<button class="btn ghost blk" data-cpana="${c.id}" style="margin-bottom:10px">📊 Analisi del portafoglio (paesi, settori, valute)</button>` + `<button class="btn primary blk" style="margin-top:10px" data-ad="cat" data-a="${c.id}">+ Aggiungi uno strumento</button><div class="note" style="margin:8px 0 0">Tocca uno strumento per vedere il grafico, comprare, vendere o spostare il denaro.</div>` + aHoldHtml(c) + `<h3>Rischio, liquidità e piani</h3>` + acc2('prk', 'Rischio del portafoglio', 'oscillazione e limite', aRiskHtml(c)) + acc2('pli', 'Liquidità e fondo emergenza', F.big(G.advLiq(c).free) + ' liberi', aLiqCard(c)) + acc2('pre', 'Rendita e reddito', '', aRentCard(c)) + acc2('ppa', 'Piano di accumulo e rendimenti', '', aPacCard(c) + aResCard(c));
    } else if (S.tab === 'ob') {
      h += `<div class="card" style="padding:2px 12px">${aGoalHtml(c, pl)}<div class="note">Probabilità stimata con il portafoglio attuale (rendimento atteso ${F.pc(pl.mu, 1)}, oscillazione annua ${F.pc(pl.sd, 0)}). Versamento mensile: ${c.jl > G.w.day ? '<b class="dn">sospeso (senza lavoro)</b>' : F.eur(c.contrib)}. Liquidità prontamente disponibile: ${F.big(pl.liq)}.</div></div>`;
      if (c.hist.length) h += `<h3>Obiettivi chiusi</h3><div class="card" style="padding:4px 12px">${c.hist.map(x => `<div class="note" style="margin:8px 0">${esc(x.n)} · <b class="${x.o === 'ok' ? 'up' : x.o === 'fail' ? 'dn' : ''}">${x.o === 'ok' ? 'riuscito' : x.o === 'part' ? 'parziale' : 'mancato'}</b> (${F.pc(x.r, 0)})</div>`).join('')}</div>`;
    } else if (S.tab === 'gr') h += aCharts(c);
    else h += aOpinionCard(c) + aOpHist(c) + aProposalsHtml(c) + aChat(c) + aPitch(c) + aWlog(c) + `<h3>Quello che sai</h3>` + aKnown(c);
    return h;
  }, { after: S => { const c = G.p.adv.clients.find(x => x.id === id); if (!c) return; if (S.tab === 'gr') { aChartsMount(S, c); return; } const e = $('#ch-nav', S.body); if (e && c.ser.length > 2) mountChart(e, c.ser, c.ser.map((_, i) => G.w.dates[Math.min(G.w.day, c.day0 + i * 5)]), { h: 150, id: 'cn', fv: v => 'indice ' + v.toFixed(1), fy: v => v.toFixed(0) }); const s = $('#ch-sat', S.body); if (s && c.sath.length > 2) s.innerHTML = chartSVG(c.sath, { h: 90, id: 'cs', fy: v => Math.round(v), col: 'var(--ac)' }); } });
}
function viewAdvProspects() {
  const A = G.p.adv, H = G.advHours(); const L = A.prospects.slice().sort((a, b) => b.v0 - a.v0);
  let h = A.emp ? `<div class="note" style="margin-top:0"><b>Clienti della banca.</b> Le commissioni le fissa la banca (tariffario adattato a ciò che il cliente accetta): tu scegli chi accogliere e come gestirlo.</div>` : '';
  h += `<div class="note" style="margin-top:0">Ore libere: ${Math.max(0, H.cap - H.used).toFixed(0)} su ${H.cap}. Ogni persona che bussa alla porta resta disponibile per un po', poi se ne va. Una reputazione alta porta clienti più ricchi.</div>`;
  if (!L.length) return h + `<div class="card"><div class="note" style="margin:0">Nessuno ha prenotato un appuntamento. Alza la reputazione o investi in marketing nello Studio.</div></div>`;
  for (const p of L) { const T = M.A_TIER[p.tier]; h += `<button class="card" style="text-align:left;width:100%" data-ad="pro" data-a="${p.id}"><div class="row"><div class="sp"><b>${esc(p.name)}</b><div class="note" style="margin:2px 0 0"><span class="tag">${esc(M.AARCH[p.tag].n)}</span><span class="tag">${T.n}</span></div></div><div style="text-align:right"><b class="num">${F.big(p.v0)}</b><div class="note" style="margin:0;font-size:11px">scade tra ${Math.max(1, Math.round((p.exp - G.w.day) / 5))} sett.</div></div></div><div class="note" style="margin:6px 0 0">${esc(p.story)}</div></button>`; }
  return h;
}
function openProspect(id) {
  const p0 = G.p.adv.prospects.find(x => x.id === id); if (!p0) return;
  openSheet(esc(p0.name), S => {
    const p = G.p.adv.prospects.find(x => x.id === id); if (!p) { setTimeout(() => S.close(), 0); return ''; } S.tab = S.tab || 'co'; const T = M.A_TIER[p.tier], f = S.fee || (S.fee = { aum: Math.round(T.fee * .8 * 10) / 10, fix: 0, ent: 0, perf: 0 }); const rv = p.rev || {};
    const eff = G.advCost(p, f) * 100; let h = `<div class="card acc"><span class="tag">${esc(M.AARCH[p.tag].n)}</span><span class="tag">${T.n}</span><div class="note" style="margin:6px 0 0">${esc(p.story)}</div><div class="note" style="margin:6px 0 0">Capitale dichiarato <b>${F.big(p.v0)}</b></div></div>` + aSeg(S, [['co', 'Colloquio (' + Object.keys(rv).length + '/' + M.AQ.length + ')'], ['pr', 'Profilo'], ['ct', 'Condizioni']]);
    if (S.tab === 'co') h += aChat(p);
    else if (S.tab === 'pr') {
      h += aKnown(p) + `<h3>Obiettivi</h3><div class="card" style="padding:2px 12px">${aGoalHtml(p, null, true)}</div><h3>Portafoglio attuale</h3>` + (rv.hist ? ptfSummaryHtml(G.ptfProfile(p)) + aRiskHtml(p) + aHoldHtml(p).replace(/data-ad="hold"/g, 'data-ad="nop"') : '<div class="card"><div class="note" style="margin:0">Non sai ancora cosa possiede: chiedilo nel colloquio ("Cosa ha già e perché lo ha scelto?").</div></div>');
    } else {
      h += `<div class="card"><div class="note" style="margin:0 0 6px">Commissione annua sul patrimonio</div><div class="chips">${[0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8, 2.1].map(x => aChip('pf', x, Math.abs(f.aum - x) < .001, x.toFixed(1).replace('.', ',') + '%')).join('')}</div><div class="row" style="gap:8px;flex-wrap:wrap">${[['fix', 'Quota fissa ' + F.eur(T.fix)], ['ent', 'Commissione d\'ingresso ' + (M.ADV.ent * T.ent / 2.5).toFixed(1).replace('.', ',') + '%'], ['perf', 'Performance 15%']].map(([k, n]) => `<button class="chip ${f[k] ? 'on' : ''}" data-ad="pt" data-a="${k}">${n}</button>`).join('')}</div><div class="note">Costo effettivo per il cliente: circa <b>${eff.toFixed(2).replace('.', ',')}%</b> l'anno. ${rv.cost ? 'Dal colloquio: non pagherebbe più di circa <b>' + (p.maxfee + G.p.adv.rep / 200).toFixed(2).replace('.', ',') + '%</b>.' : 'Non sai quanto è disposto a pagare: chiedilo nel colloquio.'}</div></div>`;
    }
    h += `<div id="m"></div><div class="row" style="gap:8px;margin-top:10px">${aBtn('acc', 'Accogli il cliente', { a: id, cls: 'primary' })}${aBtn('dec', 'Rifiuta', { a: id })}</div>`;
    return h;
  });
}
/* ---------- catalogo e strumenti ---------- */
function openCatalog(cid, o) {
  o = o || {}; const S0 = { cat: (G.aeOn && G.aeOn() && G.aeShelf().length && !o.from) ? 'bank' : 'etf', sec: -1, sort: 'def', dir: 0, f1: '', f2: '', pg: 0, q: '' };
  openSheet(o.from ? 'Sposta in…' : 'Scegli uno strumento', S => {
    Object.assign(S, S.st || (S.st = S0)); const st = S.st; const SHF = G.aeOn && G.aeOn() ? G.aeShelf() : [], SHG = new Set(SHF.map(x => x.g)); let L = st.cat === 'bank' ? G.advCatalog('etf', {}).filter(x => SHG.has(x.g)).map(x => Object.assign({}, x, { name: '★ ' + SHF.find(y => y.g === x.g).nm, sub: 'Prodotto della banca · commissione di collocamento 0,8% a carico del cliente · ' + x.sub })) : st.cat === 'fav' ? [].concat(...M.ACATS.map(([k]) => G.advCatalog(k, {}))).filter(x => G.p.watch.includes(x.g)) : G.advCatalog(st.cat, { sec: st.sec, sort: st.sort, dir: st.dir, f1: st.f1, f2: st.f2, f3: st.f3, f4: st.f4, f5: st.f5, f6: st.f6, f7: st.f7, f8: st.f8, fy: st.fy }); const q = st.q.trim().toLowerCase(); if (q) L = L.filter(x => x.name.toLowerCase().includes(q) || (x.tk || '').toLowerCase() === q);
    const per = 25, np = Math.max(1, Math.ceil(L.length / per)); st.pg = Math.min(st.pg, np - 1); const page = L.slice(st.pg * per, st.pg * per + per);
    let h = `<div class="chips" style="flex-wrap:wrap">${(SHF.length ? [['bank', '★ Banca (' + SHF.length + ')']] : []).concat([['fav', '★ Preferiti (' + G.p.watch.length + ')']]).concat(M.ACATS).map(([k, n]) => aChip('catc', k, st.cat === k, n)).join('')}</div>`;
    if (st.cat === 'stock') h += `<div class="chips" style="flex-wrap:wrap"><button class="chip ${st.sec < 0 ? 'on' : ''}" data-ad="cats" data-a="-1">Tutti i settori</button>${M.SECT.map((s, i) => aChip('cats', i, st.sec === i, s.n)).join('')}</div>`;
    const SO = M.ASORT[st.cat] || [], cur = SO.find(x => x[0] === st.sort) || SO[0], ed = st.dir || (cur ? cur[2] : 1);
    const sel = (key, lab, opts, val) => `<div><small class="mut" style="display:block;margin:0 0 3px">${lab}</small><select class="inp" data-cs="${key}" style="height:40px">${opts.map(([v, n]) => `<option value="${esc(v)}" ${(val || '') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
    if (st.cat !== 'fav' && st.cat !== 'bank') h += `<div class="grid2" style="margin-top:10px;align-items:end">${sel('sort', 'Ordina per', SO.map(([k, n]) => [k, n]), st.sort)}${st.sort !== 'def' ? `<button class="btn ghost" style="height:40px" data-ad="catd">${ed > 0 ? '↑ Dal più basso' : '↓ Dal più alto'}</button>` : '<span></span>'}</div>`;
    const FL = st.cat === 'fav' || st.cat === 'bank' ? [] : (M.ACF[st.cat] || []); if (FL.length) h += `<div class="grid2" style="margin-top:8px">${FL.map(F2 => sel(F2.k, F2.n, F2.o, st[F2.k])).join('')}</div>`;
    { const FK = (M.ACF[st.cat] || []).map(x => x.k), nfa = st.cat === 'fav' ? 0 : FK.filter(k => st[k]).length + (st.cat === 'stock' && st.sec >= 0 ? 1 : 0) + (st.q && st.q.trim() ? 1 : 0); if (nfa) h += `<button class="btn ghost sm" style="margin-top:8px" data-ad="catx">✕ Azzera i filtri (${nfa} attiv${nfa === 1 ? 'o' : 'i'})</button>`; }
    h += `<input class="inp" id="cq" placeholder="Cerca per nome o ticker" value="${esc(st.q)}" autocomplete="off" style="margin:10px 0 8px"><div class="note" style="margin:0 0 6px">${L.length} strumenti</div>${st.cat === 'bank' ? '<div class="note">I prodotti che la banca ti chiede di collocare: se li compri per un cliente, lui paga la commissione di collocamento (0,8%) e tu ricevi lo 0,35% nel bonus. Propongili solo a chi sono adatti.</div>' : ''}${st.cat === 'fav' && !L.length ? '<div class="note">Nessun preferito: apri uno strumento e tocca ☆ per aggiungerlo. Puoi aggiungerli anche dal Centro ricerca.</div>' : ''}`;
    h += `<div class="card list cat" style="padding:2px 12px">${page.map(x => `<button class="li" data-ad="instr" data-a="${cid}" data-b="${x.g}" data-c="${o.from !== undefined ? o.from : ''}"><div class="t"><b>${SHG.has(x.g) && st.cat !== 'bank' ? '★ ' : ''}${esc(x.name)}</b><small>${esc(x.sub)}${SHG.has(x.g) && st.cat !== 'bank' ? ' · ★ prodotto della banca' : ''}</small></div><div class="p"><b class="num">${F.px(x.P)}</b><span class="num ${cl(x.r12)}" style="font-size:12.5px">${F.pct(x.r12, 0)} (12m)</span></div></button>`).join('') || '<div class="note">Nessuno strumento trovato.</div>'}</div>`;
    if (np > 1) h += `<div class="row" style="justify-content:center;gap:10px;margin-top:10px">${st.pg > 0 ? aBtn('catp', '‹', { a: -1 }) : ''}<span class="note" style="margin:0">Pagina ${st.pg + 1} di ${np} · ${L.length} strumenti</span>${st.pg < np - 1 ? aBtn('catp', '›', { a: 1 }) : ''}</div>`;
    return h;
  }, { after: S => { S.body.querySelectorAll('select[data-cs]').forEach(sl => sl.addEventListener('change', () => { const k = sl.dataset.cs; if (k === 'sort') { S.st.sort = sl.value; S.st.dir = 0; } else S.st[k] = sl.value; S.st.pg = 0; S.render(); })); const e = $('#cq', S.body); if (e) e.addEventListener('input', () => { S.st.q = e.value; S.st.pg = 0; const pos = e.selectionStart; S.render(); const e2 = $('#cq', S.body); if (e2) { e2.focus(); try { e2.setSelectionRange(pos, pos); } catch (x) { } } }); } });
}
function openInstr(cid, g, from) {
  openSheet(g < 0 ? 'Liquidità' : esc(G.nameOf(g)), S => {
    const c = G.p.adv.clients.find(x => x.id === cid); if (!c) { setTimeout(() => S.close(), 0); return ''; } S.from = from; const V = G.advVal(c), q = c.pos[g] || 0, P = g < 0 ? 1 : G.px(g), v = q * P, cost = (c.bk || {})[g] || v; const cx = g >= 0 ? G.advClassify(g) : null;
    let h = `<div class="card"><div class="note" style="margin:0">${g < 0 ? 'Denaro fermo sul conto del cliente.' : (M.ATYPE[M.cls(g)] || '') + ' · prezzo ' + F.px(P)}${cx && cx.ter ? ' · costo ' + (cx.ter * 100).toFixed(2).replace('.', ',') + '%' : ''}</div>${g >= 0 ? '<div id="ch-px" style="margin-top:8px"></div>' : ''}</div>`;
    { const sf = g >= 0 && G.aeOn && G.aeOn() ? G.aeShelfOf(g) : null; if (sf) h += `<div class="card acc"><b>★ Prodotto della banca: ${esc(sf.nm)}</b><div class="note" style="margin:4px 0 0">La banca vuole collocarlo. Se lo compri, il cliente paga lo 0,8% di commissione di collocamento e tu ricevi lo 0,35% nel bonus. Se non è adatto al suo profilo, il cliente se ne accorge: la banca paga le sanzioni e perdi fiducia.</div></div>`; }
    h += `<div class="card"><div class="grid2">${kvh('Posseduto', q ? F.big(v) : '—')}${kvh('Quota del portafoglio', q ? F.pc(v / V, 1) : '—')}${kvh('Costo di carico', q ? F.big(cost) : '—')}${kvh('Guadagno', q ? F.big(v - cost) + ' (' + F.pct(v / cost - 1, 1) + ')' : '—')}</div><div class="note">Liquidità del cliente: <b>${F.big(c.cash)}</b>. Patrimonio: ${F.big(V)}.</div></div>`;
    if (g >= 0) {
      h += `<button class="btn ghost blk" style="margin-bottom:8px" data-ad="fav" data-a="${g}">${G.p.watch.includes(g) ? '★ Nei preferiti (tocca per toglierlo)' : '☆ Aggiungi ai preferiti'}</button><label class="f">Importo in euro</label><input class="inp num" id="in-eur" inputmode="decimal" placeholder="es. 5000"><div class="chips" style="margin-top:8px">${[1, 5, 10, 20].map(p => `<button class="chip" data-ad="qa" data-a="${Math.round(V * p / 100)}">${p}% del portafoglio</button>`).join('')}${q ? `<button class="chip" data-ad="qa" data-a="${Math.round(v / 2)}">metà posizione</button><button class="chip" data-ad="qa" data-a="${Math.round(v)}">tutta la posizione</button>` : ''}</div><div id="m"></div>`;
      h += `<div class="grid2" style="margin-top:8px"><button class="btn up" data-ad="buy" data-a="${cid}" data-b="${g}">${from !== undefined && from !== '' ? 'Sposta qui' : 'Compra'}</button>${q ? `<button class="btn dn" data-ad="sell" data-a="${cid}" data-b="${g}">Vendi</button>` : '<span></span>'}</div>`;
      if (from !== undefined && from !== '') h += `<div class="note">Si sposta il denaro da <b>${esc(G.nameOf(+from))}</b>.</div>`;
      if (q) h += `<div class="note">La linea tratteggiata è il prezzo medio di carico (${F.px(cost / q)}).</div>`;
      if (M.Res && (G.w.fundMap[g] || M.cls(g) === 's')) h += `<button class="btn ghost blk" style="margin-top:8px" data-rinfo="${g}">Scheda Ricerca (rating, costi, reddito)</button>`;
      if (q) h += `<button class="btn ghost blk" style="margin-top:8px" data-ad="cat2" data-a="${cid}" data-b="${g}">Sposta in un altro strumento…</button>`;
    } else h += `<button class="btn primary blk" data-ad="cat" data-a="${cid}">Investi la liquidità…</button>`;
    return h;
  }, { after: S => { const e = $('#ch-px', S.body); if (e && g >= 0) { const s = G.w.series(g, 253); if (s.v.length > 2) mountChart(e, s.v, s.d, { h: 150, id: 'px', base: (() => { const c1 = G.p.adv.clients.find(x => x.id === cid), q1 = c1 ? c1.pos[g] || 0 : 0, k1 = c1 && c1.bk ? c1.bk[g] : 0; return q1 > 0 && k1 > 0 ? k1 / q1 : undefined; })() }); } } });
}

function aIdent() {
  const I = G.advIdent(); if (!I) return ''; const A = G.advT();
  const bars = M.AIC.map(([k, n]) => [n, I.mix[k]]).sort((a, b) => b[1] - a[1]).filter(x => x[1] >= .005).map(([n, v]) => `<div class="row" style="font-size:12.5px;margin:4px 0"><span style="width:150px">${n}</span><div class="sp">${aBar(Math.min(1, v / (Math.max(.01, ...M.AIC.map(([k]) => I.mix[k])))), 'ac')}</div><b class="num" style="min-width:40px;text-align:right">${Math.round(v * 100)}%</b></div>`).join('');
  const hist = (A.idh || []).slice(-4, -1).reverse();
  return `<h3>Il tuo identikit</h3><div class="card acc"><b style="font-size:16px">${esc(I.title)}</b><div class="note" style="margin:4px 0 8px">${esc(I.line)}</div>${I.pro.length ? `<div class="note" style="margin:0;color:var(--up)">✓ ${I.pro.map(esc).join(' · ')}</div>` : ''}${I.con.length ? `<div class="note" style="margin:4px 0 0;color:var(--dn)">✗ ${I.con.map(esc).join(' · ')}</div>` : ''}<div class="note" style="margin:10px 0 2px"><b>Strumenti nei portafogli dei tuoi clienti</b></div>${bars}${hist.length ? `<div class="note" style="margin:8px 0 0">Prima eri: ${hist.map(x => esc(x.t)).join(' → ')}</div>` : ''}<div class="note" style="margin:6px 0 0">Si aggiorna da solo in base a come gestisci.</div></div>`;
}
function viewAdvStudio() {
  if (G.p.adv.emp) return viewAdvCareer();
  const A = G.advT(), S = A.st, H = G.advHours(); const cost = M.ADV.rent * M.AHQ[A.hq || 0].rent + A.team.reduce((q, x) => q + x.sal, 0) + A.ass * M.ADV.assC + A.comp * M.ADV.compC + M.ADV.mktC[A.mkt];
  const row = (n, d, c, plus, minus) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="sp"><b>${n}</b><div class="note" style="margin:0">${d}</div></div><div style="display:flex;gap:6px;align-items:center">${minus}<b class="num" style="min-width:28px;text-align:center">${c}</b>${plus}</div></div>`;
  const mrev = A.rrr / 12, prof = mrev - cost, over = H.used / H.cap;
  let h = `<div class="card acc"><div class="row"><div class="sp"><small class="mut">UTILE MENSILE STIMATO</small><div class="hero ${prof >= 0 ? 'up' : 'dn'}">${prof >= 0 ? '+' : '−'}${F.big(Math.abs(prof))}</div></div><div style="text-align:right"><small class="mut">VALORE DELLO STUDIO</small><div class="big">${F.big(G.advFirm())}</div></div></div><div class="grid3" style="margin-top:10px">${kvh('Ricavi / mese', F.big(mrev))}${kvh('Costi / mese', F.big(cost))}${kvh('Cassa', F.big(G.p.cash))}</div><div class="row" style="font-size:12px;margin-top:10px"><span class="sp mut">Ore di lavoro al mese</span><b class="${over > 1 ? 'dn' : ''}">${H.used.toFixed(0)} / ${H.cap}</b></div><div class="bar" style="margin:4px 0 0"><i style="width:${Math.min(100, over * 100)}%;background:${over > 1 ? 'var(--dn)' : 'var(--ac)'}"></i></div>${G.p.cash < cost * 3 ? '<div class="note dn" style="margin:6px 0 0">⚠️ ' + (G.p.cash < 0 ? 'Cassa in rosso: ogni mese tagliamo i costi finché torna positiva.' : 'La cassa copre meno di 3 mesi di costi.') + '</div>' : ''}${over > 1 ? '<div class="note dn" style="margin:6px 0 0">Sei sovraccarico: i clienti se ne accorgono. Assumi un assistente.</div>' : prof < 0 ? '<div class="note dn" style="margin:6px 0 0">Lo studio perde soldi ogni mese: servono più clienti o meno costi.</div>' : ''}</div>`;
  h += `<h3>Costi: dove vanno i soldi</h3><div class="card" style="padding:2px 12px">`
    + row('Assistenti', `+${M.ADV.ass} ore al mese ciascuno · ${F.eur(M.ADV.assC)}/mese l'uno`, A.ass, aBtn('st', '+', { a: 'ass', b: 1 }), aBtn('st', '−', { a: 'ass', b: -1 }))
    + row('Responsabile compliance', `Meno ispezioni e sanzioni · ${F.eur(M.ADV.compC)}/mese`, A.comp, aBtn('st', '+', { a: 'comp', b: 1 }), aBtn('st', '−', { a: 'comp', b: -1 }))
    + row('Marketing', `Più persone bussano alla porta · ${F.eur(M.ADV.mktC[Math.min(3, A.mkt + 1)])}/mese al livello dopo`, A.mkt, aBtn('st', '+', { a: 'mkt', b: 1 }), aBtn('st', '−', { a: 'mkt', b: -1 }))
    + `<div class="note" style="margin:8px 0">Sede ${F.eur(Math.round(M.ADV.rent * M.AHQ[A.hq || 0].rent))}/mese${A.team.length ? ' · stipendi del team ' + F.big(A.team.reduce((q, x) => q + x.sal, 0)) + '/mese' : ''}.</div></div>`;
  h += aTeamSec();
  h += `<h3>Risultati dello studio</h3><div class="card"><div class="grid2">${kvh('Clienti accolti', S.acc + ' · rifiutati ' + S.dec)}${kvh('Clienti persi', S.left)}${kvh('Obiettivi centrati', S.ok)}${kvh('Parziali / mancati', S.part + ' / ' + S.fail)}${kvh('Panico gestito', S.saved + ' su ' + S.panics)}${kvh('Ispezioni', S.aud + ' · sanzioni ' + F.big(S.fines))}${kvh('Ricavi totali', F.big(S.rev))}${kvh('Costi · imposte', F.big(S.cost) + ' · ' + F.big(S.tax))}</div></div>`;
  h += aIdent();
  return h;
}
function aOffers(A) {
  const L = A.offers || []; if (!L.length) return '';
  let h = `<h3>Offerte per il tuo studio</h3>`;
  for (const o of L) {
    const wk = Math.max(1, Math.round((o.exp - G.w.day) / 5)), who = `<b>${esc(o.rn)}</b> (${M.ARTYPE[o.rt]}${o.nat !== 'Italia' ? ', ' + o.nat : ''})`;
    const t = o.kind === 'buy' ? `${who} vuole <b>acquistare il tuo studio</b> per <b>${F.big(o.price)}</b>. Se accetti vendi tutto: clienti, team e marchio. Potrai fondare un nuovo studio con metà della reputazione.`
      : o.kind === 'merge' ? `${who} propone una <b>fusione</b>: ti porta circa <b>${F.big(o.aum)}</b> di clienti e un consulente, in cambio del <b>${Math.round(o.share * 100)}%</b> dei tuoi ricavi per sempre.`
      : `${who} vuole <b>investire</b>: ti dà <b>${F.big(o.price)}</b> subito (per assumere o fare il salto di sede) in cambio del <b>${Math.round(o.share * 100)}%</b> dei tuoi ricavi per sempre.`;
    h += `<div class="card acc"><div class="note" style="margin:0">${t}</div><div class="note" style="margin:6px 0 8px;font-size:12px">Scade tra ${wk} settimane${o.cn ? ' · hai già trattato' : ''}.</div><div class="row" style="gap:8px;flex-wrap:wrap">${aBtn('ofa', o.kind === 'buy' ? 'Vendi…' : 'Accetta', { a: o.id, b: 0, cls: 'primary' })}${o.cn ? '' : aBtn('ofa', 'Tratta', { a: o.id, b: 1 })}${aBtn('ofa', 'Rifiuta', { a: o.id, b: 2 })}</div></div>`;
  }
  return h + '<div id="m"></div>';
}
function openSold() {
  const A = G.p.adv, S = A.sold; if (!S) return;
  const sh = openSheet('Studio venduto', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">Hai venduto il tuo studio a ${esc(S.n)}</div><div class="hero">${F.big(S.price)}</div><div class="note">Alla vendita eri ${S.rank}° in classifica con ${F.big(S.aum)} gestiti e ${S.cl} clienti. Punteggio ${S.score.toFixed(1).replace('.', ',')}.<br>Patrimonio personale: ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-cont>Fonda un nuovo studio</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`);
  sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.cont !== undefined) { sh.close(); refresh(true); return true; } return false; };
}
function viewAdvBoard() {
  const A = G.p.adv, b = G.advBoard(), me = b.find(x => x.me); ui.arv = ui.arv || 'all'; ui.arn = ui.arn || 'all'; ui.arp = ui.arp || 0;
  const TY = [['all', 'Tutti'], ...Object.keys(M.ARTYPE).map(k => [k, M.ARTYPE[k].replace('Consulente indipendente', 'Indipendenti').replace('Boutique di consulenza', 'Boutique').replace('Fintech / robo-advisor', 'Fintech').replace('Grande gruppo', 'Grandi gruppi').replace('Studio specializzato', 'Specializzati').replace('SGR / assicurazione', 'SGR')])];
  const L = b.filter(r => (ui.arv === 'all' || r.me || r.t === ui.arv) && (ui.arn === 'all' || r.me || (ui.arn === 'IT' ? r.nat === 'IT' : r.nat !== 'IT'))), per = 25, np = Math.max(1, Math.ceil(L.length / per)); ui.arp = Math.min(ui.arp, np - 1); const page = L.slice(ui.arp * per, ui.arp * per + per);
  let h = `<div class="card acc"><div class="row"><div class="sp"><small class="mut">LA TUA POSIZIONE</small><div class="hero">${me.rank}°<span class="mut" style="font-size:18px"> su ${b.length}</span></div></div><div style="text-align:right"><small class="mut">PUNTEGGIO</small><div class="big">${me.score.toFixed(1).replace('.', ',')}</div><small class="mut">gestisci ${F.big(me.aum)}</small></div></div></div>`;
  h += aOffers(A);
  h += `<h3>La concorrenza</h3><div class="note" style="margin-top:0">Cinquecento tra consulenti, boutique, banche, family office, fintech e grandi gruppi, italiani e stranieri, lavorano sul tuo stesso mercato. Se trascuri i clienti, te li portano via. Quando diventi famoso arrivano offerte per il tuo studio.</div>`;
  h += `<div class="chips" style="flex-wrap:wrap">${TY.map(([k, n]) => aChip('rvf', k, ui.arv === k, n)).join('')}</div><div class="chips">${[['all', 'Ovunque'], ['IT', 'Italia'], ['EX', 'Estero']].map(([k, n]) => aChip('rvn', k, ui.arn === k, n)).join('')}<button class="chip" data-ad="rvme">Vai alla mia posizione</button></div>`;
  h += `<div class="card list" style="padding:2px 12px">${page.map(r => { const dl = r.prev !== null && r.prev !== undefined ? r.score - r.prev : null; return `<button class="li" ${r.me ? 'style="font-weight:800" data-ad="nop"' : `data-ad="rv" data-a="${r.id}"`}><span class="num mut" style="width:32px">${r.rank}</span><div class="t"><b>${r.me ? '<span class="tag me">tu</span>' : ''}${esc(r.name)}</b><small>${esc(r.style)} · ${F.big(r.aum)}</small></div><div class="p"><b class="num">${r.score.toFixed(1).replace('.', ',')}</b>${dl === null ? '' : `<span class="num ${cl(dl)}" style="font-size:12px">${dl > 0.05 ? '▲' : dl < -0.05 ? '▼' : '='} ${Math.abs(dl).toFixed(1).replace('.', ',')}</span>`}</div></button>`; }).join('')}</div>`;
  if (np > 1) h += `<div class="row" style="justify-content:center;gap:10px;margin-top:10px">${ui.arp > 0 ? aBtn('rvp', '‹', { a: -1 }) : ''}<span class="note" style="margin:0">Pagina ${ui.arp + 1} di ${np} · ${L.length} nomi</span>${ui.arp < np - 1 ? aBtn('rvp', '›', { a: 1 }) : ''}</div>`;
  const nw = A.rnews || []; if (nw.length) h += `<h3>Dal mondo della consulenza</h3><div class="card" style="padding:4px 12px">${nw.slice(0, 8).map(x => `<div class="note" style="margin:8px 0"><b class="${x.k === 'dn' ? 'dn' : x.k === 'up' ? 'up' : ''}">${aMon(Math.max(1, G.w.day - x.d)) === 'scaduto' ? 'ora' : aMon(G.w.day - x.d) + ' fa'}</b> · ${esc(x.m)}</div>`).join('')}</div>`;
  h += `<div class="note">Il punteggio (0-100) pesa gli obiettivi dei clienti centrati (34%), la loro soddisfazione (24%), reputazione, dimensioni del patrimonio gestito e crescita, meno i clienti persi e le sanzioni. I concorrenti seguono il vero mercato del gioco: crolli, rialzi e crisi li colpiscono quanto te.</div>`;
  return h;
}
function openSaleConfirm(id) {
  openSheet('Vendere lo studio?', S => { const o = (G.p.adv.offers || []).find(x => x.id === id); if (!o) { setTimeout(() => S.close(), 0); return ''; } return `<div class="card acc"><div class="note" style="margin:0">Vendi a <b>${esc(o.rn)}</b> per <b>${F.big(o.price)}</b>. Perdi clienti, team, sede e metà della reputazione. Non si torna indietro.</div></div><button class="btn primary blk" data-ad="ofy" data-a="${id}">Sì, vendo lo studio</button><button class="btn ghost blk" style="margin-top:8px" data-x>No, ci penso</button>`; });
}
function openAdvRival(id) {
  openSheet('Concorrente', S => {
    const A = G.p.adv, R = (A.riv || []).find(x => x.id === id); if (!R) { setTimeout(() => S.close(), 0); return '<div class="note">Non esiste più.</div>'; }
    const pf = Object.assign({}, M.APST[R.st]); for (const k in (M.APMOD.ban || {})) { } const sc = R.sc !== undefined ? R.sc : G.advRivScore(R), b = G.advBoard(), rk = b.findIndex(x => x.id === id) + 1;
    const str = [], wk = []; if (R.sk > .72) str.push('risultati d\'eccellenza'); if (R.sk < .5) wk.push('competenza limitata'); if (R.eth > .8) str.push('ottima fama di correttezza'); if (R.eth < .5) wk.push('rischio di scandali per vendite scorrette'); if (R.ch > .75) str.push('grande capacità di attrarre clienti'); if (R.fee < .7) str.push('commissioni molto basse'); if (R.fee > 1.4) wk.push('commissioni alte'); if (R.aum > 1e9) str.push('forza di un grande marchio'); if (R.t === 'ind' && R.aum > 1e8) wk.push('al limite delle sue forze: non riesce a crescere ancora');
    let h = `<div class="card acc"><span class="tag">${M.ARTYPE[R.t]}</span><span class="tag">${R.natn || 'Italia'}</span><span class="tag">${M.AST[R.st]}</span><div class="note" style="margin:6px 0 0">${R.tm ? R.tm + ' consulenti · ' : ''}${R.cl.toLocaleString('it-IT')} clienti · commissione media ${R.fee.toFixed(2).replace('.', ',')}%</div></div>`;
    h += `<div class="card"><div class="row"><div class="sp"><small class="mut">POSIZIONE</small><div class="big">${rk}°</div></div><div style="text-align:center"><small class="mut">PATRIMONIO</small><div class="big" style="white-space:nowrap">${F.big(R.aum)}</div></div><div style="text-align:right"><small class="mut">PUNTEGGIO</small><div class="big">${sc.toFixed(1).replace('.', ',')}</div></div></div><div id="ch-rv" style="margin-top:10px"></div></div>`;
    h += `<div class="card"><div class="grid2">${kvh('Reputazione', Math.round(R.rep))}${kvh('Soddisfazione clienti', Math.round(R.sat))}${kvh('Rendimento 12 mesi', R.perf === undefined ? '—' : F.pct(R.perf, 1), R.perf === undefined ? '' : cl(R.perf))}${kvh('Contro il suo mercato', R.rel === undefined ? '—' : F.pct(R.rel, 1), R.rel === undefined ? '' : cl(R.rel))}</div></div>`;
    h += `<div class="card"><div class="note" style="margin:0">${str.length ? '<b class="up">Punti di forza:</b> ' + str.join(', ') + '.<br>' : ''}${wk.length ? '<b class="dn">Punti deboli:</b> ' + wk.join(', ') + '.' : ''}${!str.length && !wk.length ? 'Un concorrente nella media.' : ''}</div></div>`;
    h += `<h3>Strumenti che usa</h3><div class="card">${aPrefBars(pf)}<div class="note" style="margin-bottom:0">Stima in base al suo stile.</div></div>`;
    const news = (A.rnews || []).filter(x => x.m.includes(R.n)).slice(0, 4); if (news.length) h += `<h3>Notizie</h3><div class="card" style="padding:4px 12px">${news.map(x => `<div class="note" style="margin:8px 0">${esc(x.m)}</div>`).join('')}</div>`;
    const share = Math.min(R.aum * .6, 9e7), price = share * R.fee / 100 * 1.7 * (.8 + .4 * R.rep / 100), sal = Math.round((3500 + 7000 * R.sk) / 50) * 50;
    h += `<h3>Mosse</h3><div class="card"><div class="note" style="margin:0 0 8px"><b>Strappargli un consulente:</b> bonus di ingaggio ${F.eur(sal * 3)}, poi ${F.eur(sal)} al mese. Può rifiutare.</div><button class="btn ghost blk" data-ad="rvpoach" data-a="${id}">Strappa un consulente</button><div class="note" style="margin:12px 0 8px">${R.t === 'ind' || R.t === 'bou' || R.t === 'spc' ? `<b>Acquistare la società:</b> ti porta circa ${F.big(share)} di clienti (non tutti) al prezzo di ${F.big(price)}. Serve reputazione 40.` : '<b>Acquisto:</b> non è in vendita.'}</div>${R.t === 'ind' || R.t === 'bou' || R.t === 'spc' ? `<button class="btn primary blk" data-ad="rvbuy" data-a="${id}">Acquista ${esc(R.n)}</button>` : ''}<div id="m"></div></div>`;
    return h;
  }, { after: S => { const R = (G.p.adv.riv || []).find(x => x.id === id); const e = $('#ch-rv', S.body); if (R && e && R.aumh.length > 2) { const n = R.aumh.length; mountChart(e, R.aumh, R.aumh.map((_, i) => G.w.dates[Math.max(0, G.w.day - 21 * (n - 1 - i))]), { h: 130, id: 'rv', fv: v => v.toFixed(1) + ' mln', fy: v => Math.round(v) }); } } });
}
function advAct(t) {
  const d = t.dataset, k = d.ad, a = d.a, A = G.p.adv; if (k === undefined) return false;
  const top = topSheet(); const fail = m => { const x = top && $('#m', top.body); if (x) x.innerHTML = `<div class="msg">${esc(m)}</div>`; else toast(m, true); };
  if (k === 'tab') { ui.adv = a; refresh(true); return true; }
  if (k === 'mf') { ui.amf = a; refresh(true); return true; }
  if (k === 'sort') { ui.acs = a; refresh(true); return true; }
  if (k === 'cl') { openClient(+a); return true; }
  if (k === 'pro') { openProspect(+a); return true; }
  if (k === 'ans') { const sl = document.querySelector('select[data-pq="' + a + '"]'); if (sl) { const ev0 = G.p.adv.inbox.find(x => x.id === +a); if (ev0 && ev0.x) ev0.x.sel = +sl.value; } const r = G.advAnswer(+a, +d.b); toast(r.msg); aRe(); return true; }
  if (k === 'st') { const r = G.advStaff(a, +d.b); if (r && !r.ok) toast(r.msg, true); aRe(); return true; }
  if (k === 'meet') { const o = G.advTalkOpen(+a); if (!o.ok) fail(o.msg || 'Non possibile'); else openTalk(o.S); return true; }
  if (k === 'sec') { if (top) { top.open = top.open || {}; top.open[a] = !top.open[a]; top.render(); } return true; }
  if (k === 'pf') { if (top && top.fee) { top.fee.aum = +a; top.render(); } return true; }
  if (k === 'pt') { if (top && top.fee) { top.fee[a] = top.fee[a] ? 0 : 1; top.render(); } return true; }
  if (k === 'acc') { const r = G.advAccept(+a, top && top.fee ? top.fee : null); if (!r.ok) fail(r.msg); else { toast('Nuovo cliente: ' + r.c.name); if (top) top.close(); aRe(); } return true; }
  if (k === 'pacset') { const gi = +document.getElementById('pac-g').value, pp = +document.getElementById('pac-p').value / 100; const r = G.advSetPac(+a, gi, pp, +document.getElementById('pac-f').value); toast(r.msg, !r.ok); aRe(); return true; }
  if (k === 'pacoff') { const c = G.p.adv.clients.find(x => x.id === +a); if (c) { c.pac = null; c.sat = Math.max(0, c.sat - 1); toast('PAC fermato: i versamenti restano in cassa'); aRe(); } return true; }
  if (k === 'prop') { const r = G.advPropose(+a, d.b); if (!r.ok) fail(r.msg); else { toast(r.t); aRe(); } return true; }
  if (k === 'pitch') { const r = G.advPitch(+a, d.b); if (!r.ok) fail(r.msg); else { toast(r.t); aRe(); } return true; }
  if (k === 'tm') { openAdvisor(+a); return true; }
  if (k === 'cd') { openCand(+a); return true; }
  if (k === 'cask') { const r = G.advCandAsk(+a, d.b); if (!r.ok) fail(r.msg); else aRe(); return true; }
  if (k === 'hire') { const r = G.advHire(+a, +d.b); if (!r.ok) fail(r.msg); else { toast(r.ad.n + ' assunto'); if (top) top.close(); aRe(); } return true; }
  if (k === 'atier') { const [t0, t1] = d.b.split('-').map(Number); const n = G.advAssignTier(+a, t0, t1); if (!n) fail('Nessun cliente da affidare: sono già assegnati o il consulente è al limite.'); else { toast(n + ' clienti affidati'); aRe(); } return true; }
  if (k === 'atake') { for (const c of A.clients) if (c.ad === +a) c.ad = 0; aRe(); return true; }
  if (k === 'araise') { G.advRaise(+a, .1); aRe(); return true; }
  if (k === 'afire') { G.advRelease(+a, true); if (top) top.close(); aRe(); return true; }
  if (k === 'asg') { openAssign(+a); return true; }
  if (k === 'asgto') { const r = G.advAssign(+a, +d.b); if (!r.ok) fail(r.msg); else { if (top) top.close(); aRe(); } return true; }
  if (k === 'house') { const r = G.advHouseSet(); if (!r.ok) fail(r.msg); else { toast(r.msg); aRe(); } return true; }
  if (k === 'hq') { const r = G.advHQ(); if (!r.ok) fail(r.msg); else { toast('Nuova sede!'); aRe(); } return true; }
  if (k === 'tnans') { const r = G.advTeamAnswer(+a, +d.b); toast(r.msg || 'Fatto'); aRe(); return true; }
  if (k === 'rv') { openAdvRival(+a); return true; }
  if (k === 'rvf') { ui.arv = a; refresh(true); return true; }
  if (k === 'rvbuy') { const r = G.advBuyRival(+a); if (!r.ok) fail(r.msg); else { toast('Società acquisita!'); if (top) top.close(); aRe(); } return true; }
  if (k === 'rvpoach') { const r = G.advPoachRival(+a); if (!r.ok) fail(r.msg); else { toast(r.msg); if (!r.fail && top) top.close(); aRe(); } return true; }
  if (k === 'rvn') { ui.arn = a; ui.arp = 0; refresh(true); return true; }
  if (k === 'rvp') { ui.arp = Math.max(0, (ui.arp || 0) + +a); refresh(true); return true; }
  if (k === 'rvme') { ui.arv = 'all'; ui.arn = 'all'; const bd = G.advBoard(); ui.arp = Math.floor((bd.findIndex(x => x.me)) / 25); refresh(true); return true; }
  if (k === 'ofa') { const o = (A.offers || []).find(x => x.id === +a); if (+d.b === 0 && o && o.kind === 'buy') { openSaleConfirm(+a); return true; } const r = G.advOfferAnswer(+a, +d.b); if (!r.ok) fail(r.msg); else { toast(r.msg); aRe(); } return true; }
  if (k === 'ofy') { const r = G.advOfferAnswer(+a, 0); if (top) top.close(); if (r.sold) openSold(); aRe(); return true; }
  if (k === 'stab') { if (top) { top.tab = a; top.render(); } return true; }
  if (k === 'qk') { const r = G.advAsk(+a, d.b); if (!r.ok) fail(r.msg); else aRe(); return true; }
  if (k === 'hold') { openInstr(+a, +d.b); return true; }
  if (k === 'fav') { const gg = +a, i = G.p.watch.indexOf(gg); if (i >= 0) G.p.watch.splice(i, 1); else G.p.watch.push(gg); if (top) top.render(); return true; }
  if (k === 'nop') return true;
  if (k === 'cat') { openCatalog(+a); return true; }
  if (k === 'rentbuild') { const c = G.p.adv.clients.find(x => x.id === +a); if (c) { const r = G.advRentBuild(c); toast(r && r.done > 300 ? 'Portafoglio reso a distribuzione: ' + F.big(r.done) + ' investiti' : 'Capitale liberabile insufficiente'); aRe(); } return true; }
  if (k === 'invres') { const c = G.p.adv.clients.find(x => x.id === +a); if (c) { const L = G.advLiq(c), c0 = c.cash; G.advTrade(c, +d.b, L.free); const n = c0 - c.cash; if (n > 0) { c.sat = Math.min(100, c.sat + 2); toast('Investiti ' + F.big(n) + ' per ' + c.name.split(' ')[0]); } else toast('Niente da investire'); aRe(); } return true; }
  if (k === 'invfree') { const c = G.p.adv.clients.find(x => x.id === +a); if (c) { const n = G.advInvestFree(c); if (n > 0) { c.sat = Math.min(100, c.sat + 2); toast('Investiti ' + F.big(n) + ' per ' + c.name.split(' ')[0]); } else toast('Niente da investire oltre al fondo emergenza'); aRe(); } return true; }
  if (k === 'cat2') { openCatalog(+a, { from: +d.b }); return true; }
  if (k === 'catc') { if (top && top.st) { top.st.cat = a; top.st.sec = -1; top.st.pg = 0; top.st.sort = 'def'; top.st.dir = 0; top.st.f1 = ''; top.st.f2 = ''; top.st.f3 = ''; top.st.f4 = ''; top.st.f5 = ''; top.st.f6 = ''; top.st.f7 = ''; top.st.f8 = ''; top.st.fy = ''; top.render(); } return true; }
  if (k === 'catx') { if (top && top.st) { for (const q of ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'fy', 'q']) top.st[q] = ''; top.st.sec = -1; top.st.pg = 0; top.render(); } return true; }
  if (k === 'cats') { if (top && top.st) { top.st.sec = +a; top.st.pg = 0; top.render(); } return true; }
  if (k === 'cats2') { if (top && top.st) { const S1 = top.st; const SO = M.ASORT[S1.cat] || [], cur = SO.find(x => x[0] === a); if (S1.sort === a && a !== 'def') S1.dir = -(S1.dir || (cur ? cur[2] : 1)); else { S1.sort = a; S1.dir = 0; } S1.pg = 0; top.render(); } return true; }
  if (k === 'catd') { if (top && top.st) { const S1 = top.st, SO = M.ASORT[S1.cat] || [], cur = SO.find(x => x[0] === S1.sort) || SO[0]; S1.dir = -(S1.dir || (cur ? cur[2] : 1)); S1.pg = 0; top.render(); } return true; }
  if (k === 'catf') { if (top && top.st) { top.st[a] = d.b || ''; top.st.pg = 0; top.render(); } return true; }
  if (k === 'catp') { if (top && top.st) { top.st.pg = Math.max(0, top.st.pg + +a); top.render(); } return true; }
  if (k === 'instr') { openInstr(+a, +d.b, d.c); return true; }
  if (k === 'qa') { const e = top && $('#in-eur', top.body); if (e) e.value = a; return true; }
  if (k === 'buy' || k === 'sell') {
    const e = top && $('#in-eur', top.body); const v = parseFloat(String(e && e.value || '').replace(/\./g, '').replace(',', '.')); if (!(v >= 1)) { fail('Indica un importo in euro'); return true; }
    const cid = +a, g = +d.b; let r;
    if (k === 'sell') r = G.advMove(cid, g, -v);
    else { const from = top.from; r = from !== undefined && from !== '' && !isNaN(+from) ? G.advSwap(cid, +from, g, v) : G.advMove(cid, g, v); }
    if (!r.ok) fail(r.msg || 'Operazione non riuscita'); else { toast(k === 'buy' ? 'Acquisto eseguito' : 'Vendita eseguita'); for (let z = 0; z < 5 && topSheet() && topSheet().cid !== cid; z++) topSheet().close(); aRe(); }
    return true;
  }
  if (k === 'fee') { openFee(+a); return true; }
  if (k === 'dismiss') { G.advDismiss(+a); if (top) top.close(); aRe(); return true; }
  if (k === 'int') { const r = G.advInterview(+a); if (!r.ok) fail(r.msg || 'Già fatto'); else { const p = A.prospects.find(x => x.id === +a); if (p) { p.int = 1; } aRe(); } return true; }
  if (k === 'dec') { G.advDecline(+a); if (top) top.close(); aRe(); return true; }
  if (k === 'fx') { const c = A.clients.find(x => x.id === +a); if (c) { c.fee.aum = +d.b; aRe(); } return true; }
  return false;
}
function openFee(id) {
  const sh = openSheet('Commissione', () => { const c = G.p.adv.clients.find(x => x.id === id); if (!c) return ''; return `<div class="note" style="margin-top:0">Commissione attuale ${c.fee.aum.toFixed(2).replace('.', ',')}% l'anno. Ridurla piace al cliente ma riduce i tuoi ricavi; aumentarla lo irrita se è sensibile ai costi (${Math.round(c.fs * 100)}/100).</div><div class="chips">${[0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8].map(x => `<button class="chip ${Math.abs(c.fee.aum - x) < .001 ? 'on' : ''}" data-ad="fx" data-a="${id}" data-b="${x}">${x.toFixed(1).replace('.', ',')}%</button>`).join('')}</div>`; });
}

