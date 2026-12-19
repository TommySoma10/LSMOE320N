/* ============ Mercato Vivo — interfaccia (parte F: controllo societario) ============ */
const cpPc = (x, d) => F.pc(x, d === undefined ? 1 : d);
const cpBtn = (act, label, o) => { o = o || {}; return `<button class="btn ${o.cls || 'ghost'} ${o.sm === false ? '' : 'sm'}" data-cp="${act}"${o.a !== undefined ? ` data-a="${o.a}"` : ''}${o.b !== undefined ? ` data-b="${o.b}"` : ''}${o.c !== undefined ? ` data-c="${o.c}"` : ''}>${label}</button>`; };
function cpOwnerBar(g) {
  const p = G.p, own = G.ownership(g), S = G.sharesOut(g); const x = p.pos[g]; const mine = x && x.q > 0 ? x.q / S : 0; const grp = G.stake(g); const co = Math.max(0, grp - mine);
  const fam = Math.min(own.fam, 1 - grp), rest = Math.max(0, 1 - grp - fam), inst = rest * own.instShare, fl = rest - inst;
  const seg = [['Tu', mine, 'var(--ac)'], ['Tue società', co, '#5b7fa6'], ['Soci di riferimento', fam, '#8a6d3b'], ['Istituzionali', inst, '#6b7d5c'], ['Flottante', fl, 'var(--mut)']].filter(z => z[1] > .0005);
  return `<div class="bar" style="margin:8px 0 6px">${seg.map(z => `<i style="width:${z[1] * 100}%;background:${z[2]}"></i>`).join('')}</div><div class="row" style="flex-wrap:wrap;gap:2px 12px;font-size:12px">${seg.map(z => `<span><span style="color:${z[2]}">●</span> ${z[0]} ${cpPc(z[1])}</span>`).join('')}</div>`;
}
function cpOpaCard(o) {
  const g = o.g, k = G.w.day - o.d0, t = G.opaTend(o), pr = G.opaProg(o); const got = t.tot * pr;
  return `<div class="card acc"><div class="row"><div class="sp"><b>OPA su ${esc(G.nameOf(g))}</b><div class="note" style="margin:0">${esc(G.bidderName(o.by))} · ${F.px(o.price)} per azione (${F.pct(o.price / G.px(g) - 1, 0)} sul mercato) · giorno ${Math.min(k, 15)}/15</div></div><b class="num">${cpPc(t.q + got)}</b></div>`
    + `<div class="bar" style="margin:8px 0"><i style="width:${(t.q) * 100}%;background:var(--ac)"></i><i style="width:${got * 100}%;background:var(--up)"></i></div>`
    + `<div class="note" style="margin:0">CdA: ${o.board === 'friendly' ? 'favorevole' : 'contrario'}${o.pill ? ' · poison pill attiva' : ''}${o.wk ? ' · <b class="dn">controfferta a ' + F.px(o.wk.price) + '</b>' : ''}${o.min ? ' · soglia minima ' + cpPc(o.min, 0) : ''}. Adesioni stimate: ${cpPc(got)} del capitale.</div>`
    + `<div class="row" style="gap:8px;margin-top:8px">${cpBtn('raise', 'Rilancia +5%', { a: o.id })}${cpBtn('wd', 'Ritira l\'OPA', { a: o.id })}<button class="btn ghost sm" data-asset="${g}">Apri il titolo</button></div></div>`;
}
function corpAssetHtml(g) {
  if (M.cls(g) !== 's') return '';
  const p = G.p, S = G.sharesOut(g), st = G.stake(g), k = p.ctl[g], dl = G.isDelisted(g);
  let h = mnaCeoHtml(g) + `<h3>Controllo societario</h3><div class="card">`;
  h += `<div class="note" style="margin:0">Struttura del capitale${st > 0 ? ' · il tuo gruppo ha il <b>' + cpPc(st) + '</b>' : ''}</div>` + cpOwnerBar(g);
  if (p.abs && p.abs[g]) h += `<div class="msg ok" style="margin-top:8px;background:var(--acf);color:var(--ac)">${p.abs[g] === -2 ? 'Ritirata dalla Borsa dall\'acquirente (marchio mantenuto): non è più negoziabile.' : p.abs[g] === -1 ? 'Assorbita in un\'operazione di mercato: non è più negoziabile.' : 'Società incorporata nel tuo gruppo: non è più negoziabile.'}</div>`; else if (dl) h += `<div class="msg ok" style="margin-top:8px;background:var(--acf);color:var(--ac)">Titolo ritirato dalla Borsa: è una tua controllata. I dividendi continuano ad arrivarti.</div>`;
  const nxt = CLV.find(x => x > st + 1e-6); if (st > 0 && nxt && !dl) h += `<div class="note">Prossima soglia: ${cpPc(nxt, nxt === 2 / 3 ? 1 : 0)}${nxt > .3 && st <= .3 ? ' (oltre il 30% sul mercato non si compra più: serve un\'OPA)' : ''}.</div>`;
  const runs = p.opa.filter(o => o.g === g && o.st === 'run'); for (const o of runs) h += cpOpaCard(o);
  if (k) {
    const owner = k.by === 0 ? 'Tu' : G.bidderName(k.by); h += `<h3 style="margin:12px 0 4px">Governance della controllata</h3><div class="note" style="margin:0">Controllo esercitato da: ${esc(owner)} · valore della quota ${eur(G.groupQ(g) * G.px(g))}</div>`;
    h += G.ctlActs(g).map(a => { const cd = k.cd[a.k] && G.w.day - k.cd[a.k] < 252; return `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${a.n}</b><div class="note" style="margin:0">${a.d}${a.cost > 0 ? ' Costo ' + eur(a.cost) + '.' : ''}</div></div>${cd ? '<small class="mut">in corso</small>' : cpBtn('ctl', 'Esegui', { a: g, b: a.k })}</div>`; }).join('');
    if (k.qe.length) h += `<div class="note">In arrivo: ${k.qe.map(e => 'tra ' + Math.max(0, e.d - G.w.day) + ' giorni').join(', ')}.</div>`;
    h += mnCtlHtml(g);
    h += `<div class="row" style="gap:8px;margin-top:8px">${dl ? cpBtn('relist', 'Rientra in Borsa', { a: g }) : ''}${cpBtn('sellctl', 'Vendi il controllo', { a: g })}</div>`;
  } else if (dl && !(p.abs && p.abs[g])) h += `<div class="row" style="gap:8px;margin-top:8px">${cpBtn('relist', 'Rientra in Borsa', { a: g })}${cpBtn('sellctl', 'Vendi la quota', { a: g })}</div>`;
  if (!dl) { const why = G.opaCan(g); h += why ? `<div class="note">${esc(why)}.</div>` : `<button class="btn ac blk" data-cp="opa" data-a="${g}" style="margin-top:10px">${st >= .2995 ? 'Prosegui con un\'OPA' : 'Lancia un\'OPA per prendere il controllo'}</button>`; }
  return h + '</div>';
}
function openOpa(g, by0) {
  const S = { by: by0 || 0, prem: 25, maxP: 1, minP: .5 };
  const sh = openSheet('OPA su ' + esc(G.nameOf(g)), () => {
    const prem = S.prem / 100, k = G.opaCalc(g, prem, S.maxP); const fake = { g, price: k.price, board: prem >= (G.ownership(g).famW ? .15 : .22) ? 'friendly' : 'hostile', pill: 0, maxP: k.maxP };
    const t = G.opaTend(fake), have = G.opaFunds(S.by), need = k.reserve + k.fee;
    const after = k.q + t.tot; const cos = G.p.companies.filter(c => !c.listed).map(c => [c.id, c.name]).concat((G.p.hold || []).map(z => [1e6 + z.id, z.name]));
    let h = `<div class="note">Un'offerta pubblica d'acquisto dura 15 giorni di borsa. Le adesioni dipendono dal premio sul prezzo di mercato, dai soci di riferimento e dal giudizio del CdA. Se superi il 90% puoi comprare il resto e ritirare il titolo dalla Borsa. Il denaro dell'offerta viene bloccato subito.</div>`;
    h += `<label class="f">Chi lancia l'offerta</label><div class="row" style="flex-wrap:wrap;gap:6px">${[[0, 'Tu']].concat(cos).map(([id, n]) => `<button class="chip ${S.by === id ? 'on' : ''}" data-cp="obid" data-a="${id}">${esc(n)}</button>`).join('')}</div>`;
    h += `<label class="f">Premio sul prezzo di mercato: +${S.prem}% → ${F.px(k.price)} per azione</label><input type="range" id="op-prem" min="0" max="80" value="${S.prem}" style="width:100%">`;
    h += `<label class="f">Quota massima da raggiungere</label><div class="row" style="gap:6px">${[[.51, '51%'], [2 / 3, '67%'], [1, '100%']].map(([v, l]) => `<button class="chip ${Math.abs(S.maxP - v) < .01 ? 'on' : ''}" data-cp="omax" data-a="${v}">${l}</button>`).join('')}</div>`;
    h += `<label class="f">Soglia minima: se non la raggiungi non compri nulla</label><div class="row" style="gap:6px">${[[0, 'Nessuna'], [.3, '30%'], [.5, '50%'], [.667, '67%'], [.9, '90%']].map(([v, l]) => `<button class="chip ${Math.abs(S.minP - v) < .01 ? 'on' : ''}" data-cp="omin" data-a="${v}">${l}</button>`).join('')}</div>`;
    h += `<div class="grid3" style="margin-top:12px">${kvh('Prezzo mercato', F.px(k.P))}${kvh('Quota attuale', cpPc(k.q))}${kvh('Da acquistare', cpPc(Math.max(0, k.maxP - k.q)))}${kvh('Capitale bloccato', eur(k.reserve))}${kvh('Consulenti', eur(k.fee))}${kvh('Liquidità', eur(have), have < need ? 'dn' : '')}</div>`;
    h += `<div class="card"><b>Stima dell'esito</b><div class="note" style="margin:4px 0 0">CdA ${fake.board === 'friendly' ? 'favorevole' : 'contrario (potrebbe difendersi con una poison pill o cercare un cavaliere bianco)'}. Adesioni attese: <b>${cpPc(t.tot)}</b> del capitale → quota finale circa <b>${cpPc(after)}</b>${after >= .5 ? ' <span class="up">(controllo)</span>' : ' <span class="dn">(sotto il 50%)</span>'}. È solo una stima: gli investitori reagiscono anche al prezzo che il titolo fa nei giorni dell'offerta.</div></div>`;
    h += `<div id="m"></div><button class="btn ac blk" data-cp="ostart">Lancia l'OPA</button>`; return h;
  }, { wide: true, after: sh => { const e = $('#op-prem', sh.body); if (e) e.addEventListener('change', () => { S.prem = +e.value; sh.render(); }); } });
  sh.opa = S; sh.opaG = g;
}
function corpPortfolioHtml() {
  const p = G.p, seen = new Set(); let rows = '';
  const gs = new Set(); for (const g in p.pos) if (M.cls(+g) === 's' || p.delist[g]) gs.add(+g); for (const c of p.companies) if (c.pf) for (const g in c.pf) if (M.cls(+g) === 's') gs.add(+g);
  const lst = [...gs].map(g => [g, G.stake(g)]).filter(z => z[1] >= .03).sort((a, b) => b[1] - a[1]);
  for (const [g, st] of lst) { const k = p.ctl[g]; rows += `<button class="li" data-asset="${g}"><div class="t"><b>${esc(G.nameOf(g))}</b><small>${k ? 'Controllata' : st >= .1 ? 'Influenza notevole' : 'Partecipazione rilevante'}${G.isDelisted(g) ? ' · fuori Borsa' : ''}</small></div><div class="v"><b class="num">${cpPc(st)}</b><small>${eur(G.groupQ(g) * G.px(g))}</small></div></button>`; }
  const runs = p.opa.filter(o => o.st === 'run');
  if (!rows && !runs.length) return '';
  let h = `<h3>Partecipazioni e controllo</h3>`; for (const o of runs) h += cpOpaCard(o);
  if (rows) h += `<div class="card list" style="padding:2px 12px">${rows}</div>`;
  return h;
}
function corpAlertsHtml() {
  const p = G.p; let h = '';
  for (const o of p.opa.filter(x => x.st === 'run')) h += cpOpaCard(o);
  for (const b of p.hb) {
    const c = p.companies.find(x => x.id === b.cid); if (!c) continue; const t = G.hbTender(b, c); const k = Math.max(0, 15 - (G.w.day - b.d0));
    h += `<div class="card acc"><b>${esc(b.by)}</b> ${b.friendly ? 'propone di rilevare' : 'lancia un\'OPA ostile su'} <b>${esc(c.name)}</b><div class="note" style="margin:2px 0 8px">${F.px(b.price)} per azione (${F.pct(b.prem, 0)} sul mercato) · ${M.INVL[b.kd]} · ${k} giorni · adesioni attese ${cpPc(t.tot, 0)} · tua quota ${cpPc(t.stake, 0)}${b.pill ? ' · poison pill attiva' : ''}</div><div class="row" style="flex-wrap:wrap;gap:6px">${cpBtn('hb', 'Accetta', { a: b.id, b: 'accept', cls: 'ac' })}${b.counter ? '' : cpBtn('hb', 'Chiedi +12%', { a: b.id, b: 'counter' })}${b.pill ? '' : cpBtn('hb', 'Poison pill', { a: b.id, b: 'pill' })}${cpBtn('hb', 'Respingi', { a: b.id, b: 'reject' })}</div></div>`;
  }
  for (const c of p.companies) if (c.act) h += `<div class="card acc"><b>${esc(c.act.n)}</b> è entrato nel capitale di <b>${esc(c.name)}</b> e chiede più dividendi e riacquisti.<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">${cpBtn('act', 'Accogli le richieste', { a: c.id, b: 'cede' })}${cpBtn('act', 'Combatti in assemblea', { a: c.id, b: 'fight' })}${cpBtn('act', 'Ignora', { a: c.id, b: 'ignore' })}</div></div>`;
  return h ? `<h3>Da decidere</h3>` + h : '';
}
function cpHoldRow(c, g) {
  const x = c.pf[g], P = G.px(g), pl = (P - x.c) * x.q; const S = M.cls(g) === 's' ? G.sharesOut(g) : 0;
  return `<button class="li" data-cp="cotrade" data-a="${c.id}" data-b="${g}"><div class="t"><b>${esc(G.nameOf(g))}</b><small>${S ? cpPc(x.q / S) + ' del capitale · ' : ''}<span class="${cl(pl)}">${eur(pl)}</span></small></div><div class="v"><b class="num">${eur(x.q * P)}</b></div></button>`;
}
function corpCompanyHtml(c) {
  if (c.hired) return '';
  const p = G.p; let h = '';
  const pf = c.pf ? Object.keys(c.pf).map(Number) : [];
  h += `<h3>Tesoreria e partecipazioni</h3><div class="card"><div class="note" style="margin-top:0">La cassa in eccesso può essere investita in titoli, fondi e obbligazioni, oppure usata per prendere il controllo di altre società. Restano sempre in cassa due mesi di costi (${eur(G.coReserve(c))}). Le plusvalenze sulle azioni sono quasi esenti da imposta per le società.</div>`;
  if (pf.length) h += `<div class="list" style="padding:0">` + pf.sort((a, b) => c.pf[b].q * G.px(b) - c.pf[a].q * G.px(a)).map(g => cpHoldRow(c, g)).join('') + `</div><div class="note">Valore del portafoglio: ${eur(G.pfValue(c))}</div>`;
  h += `<div class="row" style="gap:8px;margin-top:8px">${cpBtn('cosearch', '+ Investi in un titolo', { a: c.id })}</div></div>`;
  // operazioni straordinarie
  const same = p.companies.filter(z => z.id !== c.id && z.type === c.type && !z.listed && !c.listed);
  h += `<h3>Fusioni e acquisizioni</h3><div class="card">`;
  if (c.listed) h += `<div class="note" style="margin:0">Le società quotate non possono incorporare altre società con questa procedura: usa la tesoreria per rilevare quote o lancia un'OPA.</div>`;
  else {
    h += `<div class="note" style="margin-top:0">Incorpora un'altra tua società dello stesso settore: i costi si riducono (sedi e personale duplicati), ma ci vogliono sei mesi di integrazione e pesano consulenti e buonuscite. Per comprare un'azienda in vendita usa la sua scheda e scegli questa società.</div>`;
    if (same.length) h += same.map(z => { const k = G.mergeCost(c, z); return `<div class="row" style="padding:5px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${esc(z.name)}</b><div class="note" style="margin:0">Valore ${eur(G.companyEquity(z))} · costi ${eur(k.adv + k.sev)}</div></div>${cpBtn('merge', 'Incorpora', { a: c.id, b: z.id })}</div>`; }).join('');
    else h += `<div class="note">Non hai altre società di questo settore.</div>`;
    if (c.integ > 0) h += `<div class="note">Integrazione in corso: ancora ${c.integ} mesi${c.syn ? ' · risparmi già ottenuti ' + cpPc(c.syn, 1) + ' dei costi di sede' : ''}.</div>`;
    const sub = p.companies.filter(z => z.of === c.id); if (sub.length) h += `<div class="note">Divisioni consolidate: ${sub.map(z => esc(z.name)).join(', ')}.</div>`;
  }
  h += `</div>`;
  // governance
  const rt = G.creditRating(c);
  h += `<h3>Governance e credito</h3><div class="card"><div class="grid3">${kvh('Merito di credito', rt, rt === 'A' || rt === 'BBB' ? 'up' : 'dn')}${kvh('Spread extra', '+' + F.n2(G.spreadAdd(c)) + '%')}${kvh('Amm. delegato', c.ceo ? esc(c.ceo.n) : 'Tu')}</div>`;
  if (c.ceo) h += `<div class="note">AD con abilità ${c.ceo.q}/100 · costo ${eur(c.ceo.sal)} al mese. ${cpBtn('fireceo', 'Sostituisci', { a: c.id })}</div>`;
  else h += `<div class="note">Gestisci tu l'azienda (abilità di riferimento 50/100). Un manager esperto aumenta la domanda e riduce i costi, ma si paga e può dimettersi.</div><div class="row" style="gap:6px;flex-wrap:wrap">${[0, 1, 2].map(i => { const o = G.ceoOffer(c, i); return cpBtn('ceo', ['Esperto', 'Senior', 'Top'][i] + ' ' + o.q + ' · ' + eur(o.sal) + '/mese', { a: c.id, b: i }); }).join('')}</div>`;
  if (c.listed) {
    const hl = G.holdersOf(c); const grid = [['Tu', hl.pl, 'var(--ac)']].concat(hl.hs.map(z => [z.n, z.q, z.a === 'act' ? 'var(--dn)' : '#6b7d5c'])).concat([['Flottante', hl.ret, 'var(--mut)']]).filter(z => z[1] > .0005);
    h += `<h3 style="margin:12px 0 4px">Azionisti</h3><div class="bar" style="margin:6px 0">${grid.map(z => `<i style="width:${z[1] * 100}%;background:${z[2]}"></i>`).join('')}</div>${grid.map(z => `<div class="row" style="font-size:13px"><span class="sp"><span style="color:${z[2]}">●</span> ${esc(z[0])}</span><b class="num">${cpPc(z[1])}</b></div>`).join('')}`;
    h += `<div class="row" style="padding:6px 0;margin-top:6px"><span class="sp">Dividendo: ${cpPc(c.payout || 0, 0)} degli utili</span>${cpBtn('pay', '−5', { a: c.id, b: -.05 })}${cpBtn('pay', '+5', { a: c.id, b: .05 })}</div>`;
    h += `<div class="row" style="gap:8px;flex-wrap:wrap">${cpBtn('rights', 'Aumento di capitale 10%', { a: c.id, b: .1 })}${cpBtn('rights', '20%', { a: c.id, b: .2 })}</div><div class="note">Le nuove azioni sono offerte a sconto: se non sottoscrivi la tua quota (con la tua liquidità) vieni diluito.</div>`;
  }
  return h + `</div>` + shHtml(c);
}
function corpRerender() { for (const s of ui.sheets.slice()) { try { s.render(); } catch (e) { } } refresh(true); }
function openCoSearch(cid) {
  const S = { q: '' };
  const sh = openSheet('Dove investire', () => {
    const q = S.q.trim().toLowerCase(); let rows = '';
    if (q.length >= 2) { let n = 0; for (const g of G.w.gids) { const k = M.cls(g); if (k !== 's' && k !== 'u' && k !== 'e' && k !== 'b') continue; const a = G.w.A[g]; if (!a || !G.tradable(g)) continue; if ((a.name || '').toLowerCase().includes(q) || (a.tk || '').toLowerCase() === q) { rows += `<button class="li" data-cp="cotrade" data-a="${cid}" data-b="${g}"><div class="t"><b>${esc(a.name)}</b><small>${esc(a.tk || '')}</small></div><div class="v"><b class="num">${F.px(G.px(g))}</b></div></button>`; if (++n >= 15) break; } } }
    return `<input class="inp" id="cs-q" placeholder="Nome o ticker (almeno 2 lettere)" value="${esc(S.q)}" autocomplete="off"><div class="card list" style="padding:2px 12px;margin-top:8px">${rows || '<div class="note">Cerca un\'azione, un fondo, un ETF o un\'obbligazione.</div>'}</div>`;
  }, { after: sh => { const e = $('#cs-q', sh.body); if (e) { e.addEventListener('input', () => { S.q = e.value; const pos = e.selectionStart; sh.render(); const e2 = $('#cs-q', sh.body); if (e2) { e2.focus(); try { e2.setSelectionRange(pos, pos); } catch (x) { } } }); } } });
}
function openCoTrade(cid, g) {
  const c = G.p.companies.find(x => x.id === cid); if (!c) return; const S = { eur: '' };
  const sh = openSheet(esc(G.nameOf(g)), () => {
    const c2 = G.p.companies.find(x => x.id === cid); if (!c2) return '<div class="note">Società non disponibile.</div>'; const x = c2.pf && c2.pf[g], P = G.px(g), st = M.cls(g) === 's' ? G.stake(g) : 0;
    let h = `<div class="note">Per conto di <b>${esc(c2.name)}</b> · cassa ${eur(c2.cash)} (liberi ${eur(Math.max(0, c2.cash - G.coReserve(c2)))})</div><div class="grid3">${kvh('Prezzo', F.px(P))}${kvh('Posseduto', x ? eur(x.q * P) : '—')}${kvh('Quota del gruppo', st ? cpPc(st) : '—')}</div>`;
    h += `<label class="f">Importo in euro</label><input class="inp num" id="ct-eur" inputmode="decimal" placeholder="es. 100000" value="${esc(S.eur)}"><div id="m"></div><div class="grid2" style="margin-top:8px"><button class="btn up" data-cp="cobuy" data-a="${cid}" data-b="${g}">Compra</button><button class="btn dn" data-cp="cosell" data-a="${cid}" data-b="${g}">Vendi</button></div>`;
    if (M.cls(g) === 's') h += `<button class="btn ac blk" style="margin-top:10px" data-cp="opa2" data-a="${g}" data-c="${cid}">Lancia un'OPA da questa società</button><button class="btn ghost blk" style="margin-top:8px" data-asset="${g}">Apri la scheda del titolo (struttura del capitale)</button>`;
    return h;
  }, { after: sh => { const e = $('#ct-eur', sh.body); if (e) e.addEventListener('input', () => { S.eur = e.value; }); } });
  sh.ct = S;
}
function corpOfferHtml(i) {
  const cs = G.p.companies.filter(c => !c.listed); if (!cs.length) return '';
  return `<h3>Acquista con una tua società</h3><div class="card"><div class="note" style="margin-top:0">Se è dello stesso settore viene incorporata (sinergie, sei mesi di integrazione); altrimenti diventa una divisione consolidata nel gruppo (la sua cassa in eccesso sale alla capogruppo). Si paga con la cassa della società, con un finanziamento bancario se manca.</div>` + cs.map(c => `<div class="row" style="padding:5px 0;gap:6px"><div class="sp"><b style="font-size:13.5px">${esc(c.name)}</b><div class="note" style="margin:0">cassa ${eur(c.cash)}</div></div>${cpBtn('offinto', 'Cassa', { a: i, b: c.id, c: 0 })}${cpBtn('offinto', 'Con debito', { a: i, b: c.id, c: 1 })}</div>`).join('') + `</div>`;
}
function corpAct(t) {
  const d = t.dataset; if (d.cp === undefined) return false; const a = d.a, b = d.b; const k = d.cp;
  const top = topSheet(); const fin = r => { if (!r.ok) { const m = top && $('#m', top.body); if (m) m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; else toast(r.msg || 'Operazione non riuscita', true); return false; } corpRerender(); return true; };
  if (k === 'opa') { openOpa(+a); return true; }
  if (k === 'opa2') { openOpa(+a, +d.c); return true; }
  if (k === 'obid' || k === 'omax' || k === 'omin') { if (top && top.opa) { if (k === 'obid') top.opa.by = +a; else if (k === 'omax') top.opa.maxP = +a; else top.opa.minP = +a; top.render(); } return true; }
  if (k === 'ostart') { const S = top && top.opa; if (!S) return true; const r = G.opaStart(top.opaG, S.by, S.prem / 100, S.maxP, S.minP); if (fin(r)) { top.close(); toast('OPA lanciata'); } return true; }
  if (k === 'raise') { const o = G.p.opa.find(x => x.id === +a); if (o) { const r = G.opaRaise(+a, o.price / o.p0 - 1 + .05); fin(r); } return true; }
  if (k === 'wd') { fin(G.opaWithdraw(+a)); return true; }
  if (k === 'ctl') { fin(G.ctlAct(+a, b)); return true; }
  if (k === 'sellctl') { const r = G.sellControl(+a); if (fin(r)) toast('Quota ceduta per ' + eur(r.tot)); return true; }
  if (k === 'relist') { fin(G.relist(+a)); return true; }
  if (k === 'hb') { fin(G.hbAct(+a, b)); return true; }
  if (k === 'act') { fin(G.activistResolve(G.p.companies.find(x => x.id === +a), b)); return true; }
  if (k === 'cosearch') { openCoSearch(+a); return true; }
  if (k === 'cotrade') { openCoTrade(+a, +b); return true; }
  if (k === 'cobuy' || k === 'cosell') { const x = pnum($('#ct-eur', top.body).value); const c = G.p.companies.find(z => z.id === +a); if (!x) { toast('Inserisci un importo', true); return true; } const r = k === 'cobuy' ? G.coBuy(c, +b, x) : G.coSell(c, +b, x); if (fin(r)) toast(k === 'cobuy' ? 'Acquisto eseguito' : 'Vendita eseguita'); return true; }
  if (k === 'merge') { const r = G.merge(+a, +b); if (fin(r)) toast('Fusione completata'); return true; }
  if (k === 'offinto') { const r = G.buyOfferInto(+a, +b, d.c === '1'); if (r.ok) { if (top) top.close(); toast('Acquisizione completata'); corpRerender(); } else fin(r); return true; }
  if (k === 'ceo') { fin(G.hireCeo(G.p.companies.find(z => z.id === +a), +b)); return true; }
  if (k === 'fireceo') { fin(G.fireCeo(G.p.companies.find(z => z.id === +a))); return true; }
  if (k === 'pay') { const c = G.p.companies.find(z => z.id === +a); fin(G.setPayout(c, (c.payout || 0) + +b)); return true; }
  if (k === 'rights') { const r = G.rightsIssue(G.p.companies.find(z => z.id === +a), +b); if (fin(r)) toast('Raccolti ' + eur(r.raised)); return true; }
  return false;
}

