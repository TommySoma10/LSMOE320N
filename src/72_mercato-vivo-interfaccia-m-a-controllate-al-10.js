/* ============ Mercato Vivo — interfaccia M&A, controllate al 100%, Holding ============ */
const mnB = (a, label, x, y, cls) => `<button class="btn ${cls || 'ghost'} sm" data-mn="${a}"${x !== undefined ? ` data-a="${x}"` : ''}${y !== undefined ? ` data-b="${y}"` : ''}>${label}</button>`;
function mnNum(s) { s = String(s || '').trim(); if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return parseFloat(s.replace(',', '.')) || 0; }
function mnaHtml() {
  const S = G.p.mna; if (!S || (!S.deals.length && !S.hist.length)) return '';
  let h = '<h3>Fusioni e acquisizioni sul mercato</h3><div class="card" style="padding:4px 12px">';
  for (const x of S.deals) {
    const K = M.MNA_K[x.kind], held = G.mnaHeld(x.tgt), left = Math.max(0, x.end - G.w.day);
    h += `<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="row"><div class="sp"><b>${esc(G.nameOf(x.acq))}</b> → <b>${esc(G.nameOf(x.tgt))}</b><div class="note" style="margin:0">${K[0]} · premio ${F.pct(x.prem, 0)} · prezzo offerto ${F.px(x.p0 * (1 + x.prem))} · chiusura tra ${left} giorni</div></div></div>`;
    if (held > 0 && !G.p.ctl[x.tgt]) h += `<div class="row" style="gap:8px;margin-top:6px"><span class="sp note" style="margin:0">Hai titoli per ${eur(held)}: puoi aderire ora al prezzo dell'offerta oppure aspettare l'esito (può fallire).</span>${mnB('tender', 'Aderisci', x.id, undefined, 'ac')}</div>`;
    h += `<button class="btn ghost sm" style="margin-top:6px" data-asset="${x.tgt}">Apri il titolo</button></div>`;
  }
  for (const x of S.hist.slice(0, 5)) h += `<div class="news ${x.st === 'done' ? 'up' : 'dn'}"><span class="tx">${esc(G.nameOf(x.acq))} → ${esc(G.nameOf(x.tgt))}: ${x.st === 'done' ? 'completata' : 'saltata'} (${M.MNA_K[x.kind][0]})${x.fe ? ` · utile per azione ${x.fe >= 1 ? '+' : ''}${F.pct(x.fe - 1, 1)}${x.ns ? ', azioni +' + F.pct(x.ns, 0) : ''}` : ''}</span></div>`;
  return h + '</div>';
}
function holdHtml() {
  const p = G.p; const L = p.hold || []; let h = `<h3>Holding</h3><div class="card">`;
  if (!L.length) h += `<div class="note" style="margin:0">Una holding possiede le tue società e incassa i loro dividendi: le plusvalenze sulle cessioni e i dividendi dalle controllate sono tassati all'1,2% invece che al 26%, la cassa in eccesso sale da sola in alto e puoi usarla per nuove acquisizioni. Capitale minimo 50.000 €.</div>`;
  for (const hd of L) { const s = G.holdStats(hd); h += `<button class="card" data-mn="hopen" data-a="${hd.id}" style="display:block;width:100%;text-align:left;margin-top:8px"><div class="row"><div class="sp"><b>${esc(hd.name)}</b><div class="note" style="margin:0">${s.n} società · ricavi ${eur(s.rev)}/anno · cassa ${eur(hd.cash)}</div></div><div class="v"><b class="num">${eur(s.tot)}</b></div></div></button>`; }
  if (L.length < 3) h += `<div class="row" style="margin-top:8px">${mnB('hnewf', '+ Costituisci una holding')}</div>`;
  return h + '</div>';
}
function openHoldNew() {
  const sh = openSheet('Nuova holding', () => `<div class="note" style="margin-top:0">Costi di costituzione 4.500 € più il capitale che versi. Hai ${eur(G.p.cash)} di liquidità.</div><label class="f">Nome</label><input class="inp" id="hn-n" placeholder="es. Brianza Holding" autocomplete="off"><label class="f">Capitale iniziale (€)</label><input class="inp num" id="hn-c" inputmode="numeric" value="100000"><div id="m"></div><button class="btn ac blk" style="margin-top:10px" data-mn="hcreate">Costituisci</button>`);
}
function openHolding(id) {
  const sh = openSheet('Holding', () => {
    const hd = G.holdOf(id); if (!hd) return '<div class="note">Holding non più disponibile.</div>'; const s = G.holdStats(hd); const p = G.p;
    let h = `<div class="row"><h2 class="sp" style="margin:0">${esc(hd.name)}</h2></div><div class="grid3">${kvh('Valore gruppo', eur(s.tot))}${kvh('Cassa holding', eur(hd.cash))}${kvh('Società', s.n)}</div><div class="grid3" style="margin-top:6px">${kvh('Ricavi/anno', eur(s.rev))}${kvh('EBITDA/anno', eur(s.eb))}${kvh('Debito', eur(s.debt))}</div><div class="note">${s.emp} dipendenti nel gruppo. Dividendi e cessioni delle società in holding: imposta effettiva 1,2%.</div>`;
    h += `<label class="f">Importo (€)</label><input class="inp num" id="hm-x" inputmode="numeric" placeholder="es. 50000"><div id="m"></div><div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${mnB('hinj', 'Versa dalla cassa personale', id)}${mnB('hpay', 'Distribuisci a me (dividendo)', id)}</div>`;
    if (hd.listed) { const P = G.px(hd.gid), mine = (p.pos[hd.gid] ? p.pos[hd.gid].q : 0) / hd.sharesTot; h += `<h3>Quotazione</h3><div class="grid3">${kvh('Prezzo', F.px(P))}${kvh('Capitalizzazione', eur(P * hd.sharesTot))}${kvh('Tua quota', F.pct(mine, 0))}</div><div class="row" style="padding:6px 0;margin-top:6px"><span class="sp">Dividendo: ${F.pct(hd.payout || 0, 0)} degli utili delle società</span>${mnB('hpayo', '−5', id, -.05)}${mnB('hpayo', '+5', id, .05)}</div><button class="btn ghost sm" data-asset="${hd.gid}">Apri il titolo</button><div class="note">Il titolo tratta con uno sconto da holding sul valore delle società. Ti restano le azioni che non hai collocato.</div>`; }
    else { const ii = G.holdIpoInfo(hd); h += `<h3>Quotazione in Borsa</h3>` + (ii.ok ? `<div class="note" style="margin-top:0">Valore ${eur(ii.ev)}. Colloca una parte del capitale sul mercato: incassi nella holding (commissioni 4%) e il titolo tratta con uno sconto tipico da holding. Poi puoi usare la cassa per OPA.</div>${exSelectHtml()}<div class="row" style="gap:8px;margin-top:8px">${mnB('hipo', 'Quota 20%', id, .2, 'ac')}${mnB('hipo', '30%', id, .3, 'ac')}${mnB('hipo', '40%', id, .4, 'ac')}</div>` : `<div class="note" style="margin-top:0">${esc(ii.why)}.</div>`); }
    if (hd.listed) h += shHtml(hd);
    const pfk = Object.keys(hd.pf || {}).map(Number);
    h += `<h3>Partecipazioni e OPA</h3>` + (pfk.length ? pfk.map(g => { const x = hd.pf[g], S = G.sharesOut(g); return `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${esc(G.nameOf(g))}</b><div class="note" style="margin:0">${S ? F.pct(x.q / S, 1) + ' del capitale · ' : ''}${eur(x.q * G.px(g))}</div></div><button class="btn ghost sm" data-asset="${g}">Apri</button>${mnB('hsell', 'Cedi', id, g)}</div>`; }).join('') : '<div class="note">Nessuna. Per lanciare un\'OPA apri un titolo quotato, scegli “Lancia un\'OPA” e seleziona questa holding come offerente.</div>');
    const mem = p.companies.filter(c => c.hd === id && !c.of);
    h += `<h3>Società in holding</h3>` + (mem.length ? mem.map(c => `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${esc(c.name)}</b><div class="note" style="margin:0">Valore ${eur(G.companyEquity(c))} · cassa ${eur(c.cash)}</div></div>${mnB('hfund', 'Capitalizza', id, c.id)}${mnB('hrem', 'Togli', c.id)}</div>`).join('') : '<div class="note">Nessuna società ancora.</div>');
    const free = p.companies.filter(c => !c.hd && !c.of && !c.hired);
    if (free.length) h += `<h3>Conferisci una tua società</h3>` + free.map(c => `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${esc(c.name)}</b><div class="note" style="margin:0">Valore ${eur(G.companyEquity(c))}</div></div>${mnB('hadd', 'Conferisci', id, c.id, 'ac')}</div>`).join('');
    if (p.offers && p.offers.length && !G.st.role.match(/^ceo$/)) h += `<h3>Acquista con la holding</h3>` + p.offers.map((o, i) => `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${esc(o.c.name)}</b><div class="note" style="margin:0">${M.CTYPES[o.c.type].n} · prezzo ${eur(o.ask)}</div></div>${mnB('hbuy', 'Rileva', id, i, 'ac')}</div>`).join('');
    h += `<div class="row" style="margin-top:12px">${mnB('hclose', 'Liquida la holding', id, undefined, 'dn')}</div>`;
    return h;
  });
}
function mnCtlHtml(g) {
  if (!G.ctlFull(g)) return '';
  const p = G.p, un = p.companies.filter(c => !c.listed && !c.hired && !c.of), ty = G.ctlTypeFor(g);
  let h = `<h3 style="margin:12px 0 4px">Controllata al ${F.pct(G.stake(g), 0)}: cosa ne fai?</h3><div class="note" style="margin:0">Valore ${eur(G.ctlValue(g))}. Puoi tenerla come società controllata, con il suo marchio e la sua quotazione (usa le azioni di governance qui sopra e “Rientra in Borsa” se è stata ritirata), oppure incorporarla.</div>`;
  if (un.length) h += un.map(c => { const same = ty === c.type; return `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">${same ? 'Fondi in ' : 'Divisione di '}${esc(c.name)}</b><div class="note" style="margin:0">${same ? 'Fusione: stesso settore, sinergie e sei mesi di integrazione.' : 'Resta con il suo nome, consolidata nel gruppo.'}</div></div>${mnB('abs', same ? 'Fondi' : 'Incorpora', g, c.id)}</div>`; }).join('');
  if (ty >= 0 && p.companies.length < 8) h += `<div class="row" style="padding:6px 0;gap:8px"><div class="sp"><b style="font-size:13.5px">Tua società autonoma</b><div class="note" style="margin:0">Esce dalla Borsa e diventa una tua impresa (${M.CTYPES[ty].n}).</div></div>${mnB('abs', 'Incorpora', g, 0)}</div>`;
  return h + `<div class="note">L'incorporazione ritira il titolo dal mercato per te: l'operazione è definitiva.</div>`;
}
function mnAct(t) {
  const d = t.dataset, k = d.mn, a = d.a, b = d.b; const top = topSheet();
  const fin = (r, ok) => { if (!r.ok) { const m = top && $('#m', top.body); if (m) m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; else toast(r.msg || 'Operazione non riuscita', true); return false; } if (ok) toast(ok); corpRerender(); return true; };
  const val = id => { const el = (top && $('#' + id, top.body)) || document.getElementById(id); return mnNum(el ? el.value : ''); };
  if (k === 'tender') { const r = G.mnaTender(+a); fin(r, 'Hai aderito'); return; }
  if (k === 'abs') { const r = G.ctlAbsorb(+a, +b); if (fin(r, 'Operazione completata') && top && top.title !== undefined) { /* resta nella scheda */ } return; }
  if (k === 'bidneg') { openBidNeg(+a); return; }
  if (k === 'ofrneg') { openOfferNeg(+a); return; }
  if (k === 'bidb') { const r = G.bidBluff(+a); if (!r.ok) { fin(r); return; } toast(r.msg); corpRerender(); return; }
  if (k === 'ofrdd') { const r = G.offerDd(+a); if (!r.ok) { fin(r); return; } toast(r.msg); corpRerender(); return; }
  if (k === 'bida') { const r = G.acceptBid(+a); if (fin(r, 'Società ceduta') && top) top.close(); return; }
  if (k === 'bidc') { const ee = top && $('#ng-e', top.body); const r = G.bidCounter(+a, val('ng-x'), !!(ee && ee.checked)); if (!r.ok) { fin(r); return; } toast(r.msg || (r.res === 'acc' ? 'Società ceduta' : '')); if (r.res === 'acc' || r.res === 'walk') { if (top) top.close(); corpRerender(); } else corpRerender(); return; }
  if (k === 'ofr') { const r = G.offerBid(+a, val('ng-x')); if (!r.ok) { fin(r); return; } toast(r.msg); corpRerender(); return; }
  if (k === 'ofrbuy') { const r = G.buyOffer(+a); if (fin(r, 'Società acquistata') && top) { top.close(); setTimeout(() => openCompany(r.c.id), 30); } return; }
  if (k === 'shs') { fin(G.shSplit(a, +b), 'Fatto'); return; }
  if (k === 'shi') { fin(G.shIssue(a, val('sh-n'), b), 'Azioni emesse'); return; }
  if (k === 'dlo') { fin(G.delistOwn(a), 'Titolo ritirato dalla Borsa'); return; }
  if (k === 'fxb' || k === 'fxs') { const cu = +(document.getElementById('fx-cu') || {}).value, x = val('fx-x'); const r = k === 'fxb' ? G.fxBuy(cu, x) : G.fxSell(cu, x / G.w.fxL[cu]); fin(r, k === 'fxb' ? 'Valuta acquistata' : 'Valuta venduta'); refresh(true); return; }
  if (k === 'fxc') { const fr = (document.getElementById('fx-from') || {}).value, to = (document.getElementById('fx-to') || {}).value; fin(G.fxCross(fr, to, val('fx-xc')), 'Cambio eseguito'); refresh(true); return; }
  if (k === 'peers') { openPeers(+a); return; }
  if (k === 'peersort' || k === 'peerflt') { const P = ui.peers = ui.peers || {}; if (k === 'peersort') P.sort = a; else P[a] = !P[a]; const bx = document.getElementById('peers-b'); if (bx) bx.innerHTML = peersBody(ui.peerG); return; }
  if (k === 'cohed') { fin(G.coHedge(a, +b === 1), 'Copertura aggiornata'); return; }
  if (k === 'fxf') { const sel = (top && $('#fx-fc', top.body)) || document.getElementById('fx-fc'); fin(G.fxFund(a, +(sel || {}).value, val('fx-fa')), 'Versamento effettuato'); return; }
  if (k === 'cocur') { const sel = (top && $('#co-cu', top.body)) || document.getElementById('co-cu'); fin(G.coCurrency(a, sel ? sel.value : ''), 'Valuta di bilancio aggiornata'); return; }
  if (k === 'shb') { fin(G.shBuyN(a, val('sh-n')), 'Azioni riacquistate'); return; }
  if (k === 'cpw') { const c = G.p.companies.find(z => z.id === +a); if (c && c.ceo) { const pw = G.ceoPw(c.ceo); pw[b] = pw[b] ? 0 : 1; corpRerender(); } return; }
  if (k === 'hnewf') { openHoldNew(); return; }
  if (k === 'hcreate') { const r = G.holdCreate(top && $('#hn-n', top.body).value, val('hn-c')); if (fin(r, 'Holding costituita')) { top.close(); if (r.h) setTimeout(() => openHolding(r.h.id), 30); } return; }
  if (k === 'hopen') { openHolding(+a); return; }
  if (k === 'hinj') { fin(G.holdInject(+a, val('hm-x')), 'Versato'); return; }
  if (k === 'hpay') { fin(G.holdPayout(+a, val('hm-x')), 'Dividendo incassato'); return; }
  if (k === 'hfund') { fin(G.holdFund(+a, +b, val('hm-x')), 'Società capitalizzata'); return; }
  if (k === 'hadd') { fin(G.holdAdd(+a, +b), 'Conferita'); return; }
  if (k === 'hrem') { fin(G.holdRemove(+a), 'Tolta dalla holding'); return; }
  if (k === 'hbuy') { fin(G.holdBuy(+a, +b), 'Società rilevata'); return; }
  if (k === 'hipo') { const r = G.holdIpo(+a, +b, ui.exSel !== undefined ? ui.exSel : 0, ui.exCf !== false); if (fin(r, 'Holding quotata')) { /* aggiorna */ } return; }
  if (k === 'hpayo') { fin(G.holdPay(+a, +b)); return; }
  if (k === 'hsell') { fin(G.holdSell(+a, +b), 'Partecipazione ceduta'); return; }
  if (k === 'hclose') { const r = G.holdClose(+a); if (fin(r, 'Holding liquidata') && top) top.close(); return; }
}

function mnaCeoHtml(g) {
  if (M.cls(g) !== 's' || !G.p) return ''; const c = G.mnaCeo(g), P = M.MNA_P[c.pers], yrs = Math.max(0, (G.w.day - c.since) / 252), q = Math.max(1, Math.min(5, Math.round(c.sk * 5.6)));
  let h = `<h3>Amministratore delegato</h3><div class="card"><div class="row"><div class="sp"><b>${esc(c.n)}</b> <span class="stars">${'★'.repeat(q)}${'☆'.repeat(5 - q)}</span><div class="note" style="margin:0">${c.fl || ''} ${esc(c.ct || '')} · ${c.age} anni · in carica da ${yrs < 1 ? 'meno di un anno' : Math.floor(yrs) + ' anni'} · indole ${P[0]}</div></div></div><div class="note">${P[5]}</div>`;
  const S = G.p.mna; if (S) for (const x of S.deals) if (x.tgt === g || x.acq === g) h += `<div class="note"><b>Operazione in corso:</b> ${esc(G.nameOf(x.acq))} → ${esc(G.nameOf(x.tgt))} (${M.MNA_K[x.kind][0]}, premio ${F.pct(x.prem, 0)})</div>`;
  if (S && S.gone && S.gone[g]) h += `<div class="note">Assorbita da ${esc(G.nameOf(S.gone[g]))}.</div>`;
  return h + '</div>';
}

function negLog(lg, a, b) { return (lg || []).map(x => `<div class="row" style="padding:2px 0;font-size:13px"><span class="sp">${x.t ? esc(x.t) : (x.w === 't' ? 'Tu' : x.w === 'b' ? a : b) + (x.e ? ' (con earn-out)' : '')}</span><b class="num">${x.p ? eur(x.p) : ''}</b></div>`).join(''); }
function openBidNeg(i) {
  const b0 = G.p.bids[i]; if (!b0) return; const cid = b0.cid;
  const sh = openSheet('Trattativa', () => {
    const k = G.p.bids.findIndex(x => x.cid === cid && x === b0), b = G.p.bids[k]; if (!b) return '<div class="note">Trattativa conclusa.</div>';
    const c = G.p.companies.find(x => x.id === cid), ev = c ? G.companyEquity(c) : 0;
    return `<div class="note" style="margin-top:0"><b>${esc(b.by)}</b> vuole <b>${esc(c ? c.name : '')}</b>. Valore stimato ${eur(ev)}. Puoi fare fino a tre controproposte: se tiri troppo, il compratore può ritirarsi.</div><div class="grid3">${kvh('Offerta attuale', eur(b.price))}${kvh('Vs valore', F.pct(b.price / Math.max(1, ev) - 1, 0))}${kvh('Scade tra', Math.max(0, b.exp - G.w.day) + ' gg')}</div><div class="note"><b>${esc(G.bidHint(b))}.</b> Round ${b.n || 0}/${b.pat || 4}${b.cmp ? ' · c\'è un secondo compratore' : ''}${b.dd ? ' · rilievi già emersi' : ''}.</div><label class="f">Tua controproposta (€)</label><input class="inp num" id="ng-x" inputmode="numeric" value="${Math.round(b.price * 1.1 / 1000) * 1000}"><label class="f" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ng-e"> Con earn-out: 70% subito, 30% tra 12 mesi (in base ai risultati), il compratore accetta un prezzo più alto</label><div id="m"></div><div class="row" style="gap:8px;margin-top:8px"><button class="btn ac sp" data-mn="bidc" data-a="${k}">Proponi</button><button class="btn ghost sp" data-mn="bida" data-a="${k}">Accetta ${eur(b.price)}</button></div><button class="btn ghost sm blk" style="margin-top:6px" data-mn="bidb" data-a="${k}">“Ho altre offerte”</button>${b.lg && b.lg.length ? '<h3>Trattativa</h3>' + negLog(b.lg, esc(b.by), esc(b.by)) : ''}`;
  });
}
function openOfferNeg(i) {
  const o0 = G.p.offers[i]; if (!o0) return;
  const sh = openSheet('Fai un\'offerta', () => {
    const k = G.p.offers.indexOf(o0), o = G.p.offers[k]; if (!o) return '<div class="note">Trattativa conclusa: il venditore si è ritirato.</div>';
    return `<div class="note" style="margin-top:0"><b>${esc(o.c.name)}</b>${o.seller ? ' · venditore ' + esc(o.seller) : ''}. ${o.ok ? 'Il venditore ha accettato: conferma l\'acquisto.' : 'Offri meno del prezzo richiesto: oltre tre tentativi o un\'offerta troppo bassa chiudono la trattativa.'}</div><div class="grid3">${kvh('Prezzo richiesto', eur(o.ask))}${kvh('Round', (o.n || 0) + '/3')}${kvh('La tua liquidità', eur(G.p.cash))}</div>${o.cmp ? '<div class="note">Un altro acquirente è interessato: il prezzo è salito.</div>' : ''}${o.ok ? `<button class="btn ac blk" style="margin-top:10px" data-mn="ofrbuy" data-a="${k}">Acquista per ${eur(o.ask)}</button>` : `<label class="f">La tua offerta (€)</label><input class="inp num" id="ng-x" inputmode="numeric" value="${Math.round(o.ask * .9 / 1000) * 1000}"><div id="m"></div><button class="btn ac blk" style="margin-top:8px" data-mn="ofr" data-a="${k}">Offri</button><button class="btn ghost sm blk" style="margin-top:6px" data-mn="ofrdd" data-a="${k}">Chiedi uno sconto per i rilievi della due diligence</button>`}${o.lg && o.lg.length ? '<h3>Trattativa</h3>' + negLog(o.lg, 'Venditore', 'Venditore') : ''}`;
  });
}

function shHtml(e) {
  if (!e) return ''; const invN = !e.isH && e.inv > 1000 && !(e.ceo && e.ceo.aut) ? `<div class="note"><b>Fondo investimenti</b> dalla holding: ${eur(e.inv)} da investire in sedi e automazione (scade tra ${Math.max(0, Math.ceil((e.invD - G.w.day) / 21))} mesi).</div>` : ''; const key = (e.isH ? 'h' : 'c') + e.id, S = e.sharesTot || 1e6; let h = invN + coCurHtml(e) + `<h3>Azioni</h3><div class="card"><div class="grid3">${kvh('In circolazione', F.n0(S))}${kvh('Prezzo', e.listed ? F.px(G.px(e.gid)) : '—')}${kvh('Capitalizzazione', e.listed ? eur(G.px(e.gid) * S) : '—')}</div>`;
  h += `<div class="note">Frazionamento: più azioni, prezzo più basso, valore invariato. Raggruppamento: meno azioni, prezzo più alto.${e.sd && G.w.day - e.sd < 126 ? ' <b>Modificate da poco: attendi.</b>' : ''}</div><div class="row" style="gap:6px;flex-wrap:wrap">${M.SH_RATIOS.map(r => mnB('shs', r[1], key, r[0])).join('')}</div>`;
  if (e.listed) {
    h += `<label class="f">Quante azioni (numero)</label><input class="inp num" id="sh-n" inputmode="numeric" placeholder="es. ${F.n0(Math.round(S * .1))}"><div id="m"></div><div class="note" style="margin-top:4px">Emissione: da ${F.n0(Math.ceil(S * .02))} a ${F.n0(Math.floor(S * .5))} azioni. Riacquisto: fino a ${F.n0(Math.floor(S * .1))}, con la cassa libera (${eur(Math.max(0, e.cash - (e.isH ? 0 : G.coReserve(e))))}).</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${mnB('shi', 'Emetti con diritto di opzione', key, 'diritto', 'ac')}${mnB('shi', 'Emetti con collocamento', key, 'colloc')}${mnB('shb', 'Riacquista e annulla', key)}</div><div class="note">Con il diritto di opzione sottoscrivi la tua parte con la tua liquidità, sconto in base alla dimensione. Con il collocamento non sottoscrivi e vieni diluito.</div>`;
  { const di = G.delistInfo(e); h += `<div class="note" style="margin-top:8px"><b>Delisting</b>: ritiri il titolo dalla Borsa comprando il flottante (${F.pc(1 - di.mine, 0)}) con premio del 15% + 1% di costi: circa ${eur(di.tot)}. Poi la società torna privata.</div>${mnB('dlo', 'Ritira dalla Borsa', key)}`; }
  } else h += `<div class="note">L'emissione e il riacquisto di azioni sono possibili dopo la quotazione.</div>`;
  return h + '</div>';
}

function ceoPwHtml(c) {
  const inv = c.inv > 1000 ? `<div class="note" style="margin-top:8px"><b>Fondo investimenti</b> dalla holding: ${eur(c.inv)} da investire (sedi, automazione, debito, marketing) entro ${Math.max(0, Math.ceil((c.invD - G.w.day) / 21))} mesi; se non usato torna disponibile.</div>` : '';
  const ce = c.ceo; if (!ce || !ce.aut) return inv; const pw = G.ceoPw(ce);
  return inv + `<div class="note" style="margin-top:8px"><b>Poteri dell'AD</b> — cosa può decidere da solo</div>` + M.CEO_PW.map(x => `<div class="row" style="padding:3px 0"><span class="sp" style="font-size:13px">${x[1]}</span>${mnB('cpw', pw[x[0]] ? 'Sì' : 'No', c.id, x[0], pw[x[0]] ? 'ac' : 'ghost')}</div>`).join('');
}

function exLine(i) { const q = M.exQ(+i); return `${q.n} · valuta ${q.cur} (il titolo resta quotato in euro nel gioco) · valore minimo ${F.big(q.req)} · commissioni ${F.pct(q.fee, 1)} · valutazione ${q.v >= 1 ? '+' : ''}${F.pct(q.v - 1, 0)} rispetto alla media`; }
function exSelectHtml() {
  const sel = ui.exSel !== undefined ? ui.exSel : 0; ui.exSel = sel;
  return `<label class="f">Borsa di quotazione</label><select class="inp" id="ex-sel">${M.EXCH.map((e, i) => ({ e, i })).sort((a, b) => a.e.ct.localeCompare(b.e.ct, 'it') || a.e.city.localeCompare(b.e.city, 'it')).map(x => `<option value="${x.i}"${+sel === x.i ? ' selected' : ''}>${esc(x.e.ct)} · ${esc(x.e.city)} — ${esc(x.e.n)}</option>`).join('')}</select><div class="note" id="ex-info" style="margin-top:4px">${esc(exLine(sel))}</div><label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="ex-cf"${ui.exCf === false ? '' : ' checked'}> Passa il bilancio alla valuta della borsa (se non è l'euro)</label>`;
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'ex-cf') ui.exCf = e.target.checked; if (e.target && e.target.id === 'ex-sel') { ui.exSel = e.target.value; const t = document.getElementById('ex-info'); if (t) t.textContent = exLine(e.target.value); } });

function finHtml(g) {
  const f = G.finOf(g); if (!f) return ''; const m = x => F.big(x * 1e6), pc = x => F.pct(x, 1);
  let h = `<h3>Bilancio (stima)</h3><div class="card"><div class="grid3">${kvh('Ricavi', m(f.rev))}${kvh('EBITDA', m(f.ebitda))}${kvh('Utile netto', m(f.ni))}${kvh('Debito', m(f.debt))}${kvh('Liquidità', m(f.cash))}${kvh('Patrimonio netto', m(f.equity))}${kvh('Attivo', m(f.assets))}${kvh('Dipendenti', F.n0(f.emp))}${kvh('Dividendi', m(f.pay))}</div>`;
  h += `<div class="grid3" style="margin-top:6px">${kvh('Margine netto', pc(f.nm))}${kvh('ROE', pc(f.roe))}${kvh('Debito netto/EBITDA', f.lev === null ? '–' : f.lev.toFixed(1) + '×')}</div>`;
  h += `<div style="overflow-x:auto"><table class="tbl" style="margin-top:8px;width:100%"><tr><td></td>${f.yrs.map(y => `<td>${esc(y.lab)}${y.est ? '*' : ''}</td>`).join('')}</tr><tr><td>Ricavi</td>${f.yrs.map(y => `<td>${m(y.rev)}</td>`).join('')}</tr><tr><td>Utile</td>${f.yrs.map(y => `<td>${m(y.ni)}</td>`).join('')}</tr></table></div>`;
  h += `<div class="note" style="margin-top:6px">Utili: valori reali del gioco a fine anno; i ricavi sono ricostruiti col margine attuale. * = anno precedente alla tua partita, stimato dalla crescita.</div>`;
  const S = (G.p.mna && G.p.mna.cons && G.p.mna.cons[g]) || [];
  if (S.length) h += `<div class="note" style="margin-top:6px"><b>Effetto delle acquisizioni</b></div>` + S.slice(-5).reverse().map(z => `<div class="row" style="padding:2px 0;font-size:13px"><span class="sp">${esc(G.nameOf(z.t))} <small>· giorno ${z.d} · ${z.kind === 'fus' ? 'in azioni' : 'in contanti'}</small></span><span>debito +${m(z.debt)}, avviamento ${m(z.gw)}${z.fe ? ', utile/az. ' + (z.fe >= 1 ? '+' : '') + F.pct(z.fe - 1, 1) : ''}${z.ns ? ', azioni +' + F.pct(z.ns, 0) : ''}</span></div>`).join('');
  h += `<button class="btn ghost blk" style="margin-top:8px" data-mn="peers" data-a="${g}" data-b="">Confronta con i concorrenti</button></div>`; return h;
}
function peersBody(g) {
  const w = G.w, sec = w.sec[g], P = ui.peers = ui.peers || { sort: 'cap', all: false, low: false, roe: false };
  const rows = []; for (let i = 0; i < M.NS; i++) { if (!w.alive[i] || !(w.shares[i] > 0)) continue; if (!P.all && w.sec[i] !== sec) continue; const cap = w.capM(i); if (cap < (P.all ? 3000 : 300)) continue; rows.push({ i, cap }); }
  rows.sort((a, b) => b.cap - a.cap); const L = []; for (const r of rows.slice(0, 160)) { const f = G.finOf(r.i); if (!f) continue; if (P.low && !(f.lev !== null && f.lev < 2)) continue; if (P.roe && !(f.roe > .1)) continue; L.push({ i: r.i, cap: r.cap, f }); }
  const key = { cap: x => -x.cap, nm: x => -x.f.nm, roe: x => -x.f.roe, lev: x => x.f.lev === null ? 99 : x.f.lev, pb: x => x.f.pb }[P.sort] || (x => -x.cap); L.sort((a, b) => key(a) - key(b));
  const tab = (k, t) => mnB('peersort', t, k, '', P.sort === k ? 'ac' : 'ghost');
  let h = `<div class="row" style="gap:6px;flex-wrap:wrap">${tab('cap', 'Capitalizzazione')}${tab('nm', 'Margine')}${tab('roe', 'ROE')}${tab('lev', 'Debito')}${tab('pb', 'Prezzo/patrimonio')}</div><div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${mnB('peerflt', 'Tutti i settori', 'all', '', P.all ? 'ac' : 'ghost')}${mnB('peerflt', 'Debito basso', 'low', '', P.low ? 'ac' : 'ghost')}${mnB('peerflt', 'ROE > 10%', 'roe', '', P.roe ? 'ac' : 'ghost')}</div>`;
  h += `<div style="overflow-x:auto"><table class="tbl" style="width:100%"><tr><td>Titolo</td><td>Cap.</td><td>Marg.</td><td>ROE</td><td>Deb./EBITDA</td><td>P/PN</td></tr>` + L.slice(0, 40).map(x => `<tr${x.i === g ? ' style="font-weight:700"' : ''}><td><a data-asset="${x.i}" style="cursor:pointer">${esc(G.w.A[x.i].tk || G.nameOf(x.i))}</a></td><td>${F.big(x.cap * 1e6)}</td><td>${F.pct(x.f.nm, 0)}</td><td>${F.pct(x.f.roe, 0)}</td><td>${x.f.lev === null ? '–' : x.f.lev.toFixed(1) + '×'}</td><td>${x.f.pb.toFixed(1)}</td></tr>`).join('') + `</table></div>` + (L.length ? '' : '<div class="note">Nessun titolo con questi filtri.</div>');
  return h + `<div class="note" style="margin-top:6px">Primi 40 per capitalizzazione tra quelli che rispettano i filtri. Tocca il simbolo per aprire il titolo.</div>`;
}
function openPeers(g) { ui.peerG = g; openSheet('Confronto bilanci · ' + G.nameOf(g), () => `<div id="peers-b">${peersBody(g)}</div>`); }
function fxHtml() {
  const p = G.p, w = G.w, own = p.fxc || {}, ks = Object.keys(own); let h = `<h3>Conto in valute</h3><div class="card">`;
  if (!ks.length) h += `<div class="note" style="margin:0 0 6px">Cambia euro in altre valute al cambio di mercato (spread 0,3%). Guadagni o perdi con il cambio e incassi gli interessi della banca centrale di quella valuta.</div>`;
  for (const k of ks) { const u = own[k], v = u * w.fxL[+k], b = (p.fxb || {})[k] || 0; h += `<div class="row" style="padding:3px 0"><span class="sp">${esc(M.CUR[+k].n)}<small> · ${F.n0(u)} ${M.CUR[+k].k}</small></span><b>${eur(v)}</b><span class="${v >= b ? 'up' : 'dn'}" style="margin-left:6px">${v >= b ? '+' : '−'}${eur(Math.abs(v - b))}</span></div>`; }
  h += `<label class="f">Valuta</label><select class="inp" id="fx-cu">${M.CUR.map((c, i) => `<option value="${i}">${esc(c.k)} — ${esc(c.n)} (1 ${esc(c.k)} = ${F.px(w.fxL[i])} €)</option>`).join('')}</select><label class="f">Importo in euro (per vendere: quanti euro vale la parte da vendere)</label><input class="inp num" id="fx-x" inputmode="numeric" data-money="1" placeholder="es. 10.000"><div id="m"></div><div class="row" style="gap:8px;margin-top:8px">${mnB('fxb', 'Compra valuta', '', '')}${mnB('fxs', 'Vendi valuta', '', '', 'ghost')}</div></div>`;
  { const fo = ks.map(k => `<option value="${k}">${esc(M.CUR[+k].k)} (${eur(G.fxVal(+k))})</option>`).join(''); h += `<h3>Cambia tra valute</h3><div class="card"><div class="note" style="margin:0 0 6px">L'euro è la tua valuta di conto: comprare euro significa riportare i saldi esteri in liquidità. Puoi anche passare direttamente da una valuta all'altra (spread 0,3% a passaggio).</div><div class="row" style="gap:6px"><select class="inp" id="fx-from" style="flex:1;min-width:0"><option value="eur">EUR — Euro (${eur(p.cash)})</option>${fo}</select><select class="inp" id="fx-to" style="flex:1;min-width:0"><option value="eur">EUR — Euro</option>${M.CUR.map((c, i) => `<option value="${i}">${esc(c.k)} — ${esc(c.n)}</option>`).join('')}</select></div><input class="inp num" id="fx-xc" inputmode="numeric" data-money="1" placeholder="importo in euro, es. 5.000" style="margin-top:6px"><div id="m"></div>${mnB('fxc', 'Cambia', '', '')}</div>`; }
  return h;
}
function coCurHtml(e) {
  const cu = e.cur === undefined || e.cur === null ? '' : e.cur; let h = `<h3>Valuta di bilancio</h3><div class="card"><select class="inp" id="co-cu"><option value="">Euro (€)</option>${M.CUR.map((c, i) => `<option value="${i}"${String(cu) === String(i) ? ' selected' : ''}>${esc(c.k)} — ${esc(c.n)}</option>`).join('')}</select>`;
  h += `<div class="note" style="margin-top:6px">Con il bilancio in valuta estera la cassa netta (cassa meno debito) segue il cambio e anche i ricavi e i costi mensili: il risultato operativo vale di più o di meno secondo il cambio rispetto a quando hai scelto la valuta. ${e.cur !== undefined && e.cur !== null && M.CUR[e.cur] ? `Effetto sulla cassa finora: ${eur(e.fxG || 0)}, sul risultato operativo: ${eur(e.opG || 0)}.` : ''} Cambiare valuta costa lo 0,3% della cassa.</div>${e.cur !== undefined && e.cur !== null && M.CUR[e.cur] && !e.isH && e.m ? `<div class="grid3" style="margin-top:6px">${kvh('Ricavi/mese in ' + M.CUR[e.cur].k, F.n0(e.m.rev / G.w.fxL[e.cur]))}${kvh('Costi/mese in ' + M.CUR[e.cur].k, F.n0((e.m.rev - e.m.ebitda) / G.w.fxL[e.cur]))}${kvh('Cambio su ricavi', (e.opRev >= 0 ? '+' : '−') + eur(Math.abs(e.opRev || 0)))}</div>` : ''}${mnB('cocur', 'Applica valuta', (e.isH ? 'h' : 'c') + e.id, '')}`;
  const key = (e.isH ? 'h' : 'c') + e.id; if (e.cur !== undefined && e.cur !== null && M.CUR[e.cur]) h += `<div class="row" style="padding:6px 0"><span class="sp" style="font-size:13px">Copertura del cambio (0,15% al mese dell'esposizione${e.hedgeC ? '; speso finora ' + eur(e.hedgeC) : ''})</span>${mnB('cohed', e.hedge ? 'Attiva' : 'Spenta', key, e.hedge ? 0 : 1, e.hedge ? 'ac' : 'ghost')}</div>`;
  const fk = Object.keys(G.p.fxc || {}); if (fk.length) h += `<label class="f">Versa dal conto in valute</label><div class="row" style="gap:6px"><select class="inp" id="fx-fc">${fk.map(k => `<option value="${k}">${esc(M.CUR[+k].k)} (${eur(G.fxVal(+k))})</option>`).join('')}</select><input class="inp num" id="fx-fa" inputmode="numeric" data-money="1" placeholder="importo" style="flex:1;min-width:0"></div>${mnB('fxf', 'Versa', key, '')}`;
  return h + '</div>';
}

/* ---------- copia di sicurezza: esporta / importa il salvataggio ---------- */
async function exportSave() {
  let js; try { js = G.serialize(); } catch (e) { toast('Impossibile creare la copia', true); return; }
  const name = 'MercatoVivo_giorno' + G.w.day + '.json', blob = new Blob([js], { type: 'application/json' });
  try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Mercato Vivo – salvataggio' }); toast('Salvataggio condiviso: scegli "Salva su File"'); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('Copia scaricata'); } catch (e) { toast('Download non disponibile su questo dispositivo', true); }
}
function importSave() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain'; inp.style.display = 'none'; document.body.appendChild(inp);
  inp.addEventListener('change', async () => {
    const f = inp.files && inp.files[0]; inp.remove(); if (!f) return; const ov = document.createElement('div'); ov.className = 'ov'; ov.style.alignItems = 'center'; ov.innerHTML = '<div class="card" style="margin:20px"><b>Carico la copia…</b><div class="note" id="ld-n">Può richiedere qualche decina di secondi.</div><div style="height:6px;background:var(--line);border-radius:3px;margin-top:8px"><div id="ld-b" style="height:6px;width:0;background:var(--ac);border-radius:3px"></div></div></div>'; document.body.appendChild(ov);
    try { const js = await f.text(); await new Promise(r => setTimeout(r, 40)); const g = await M.Game.loadAsync(js, ldProg); try { localStorage.setItem(KEY, js); ui.hasSave = true; } catch (e) { toast('Copia caricata, ma non salvata su questo dispositivo', true); } ov.remove(); setGame(g); toast('Partita ripristinata'); }
    catch (e) { ov.remove(); toast('File non valido o di una versione incompatibile', true); }
  });
  inp.click();
}
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-svx],[data-svi]'); if (!t) return; e.preventDefault(); if (t.hasAttribute('data-svx')) exportSave(); else importSave(); });
/* guida iniziale breve */
(function () {
  const html = () => '<div class="note" style="margin-top:0"><b>Come si gioca, in 6 punti</b></div>' + ['<b>Mercato</b>: scegli titoli, ETF, valute, materie prime. Il prezzo si muove con notizie, settori e tassi.', '<b>Portafoglio</b>: il segnalino rosso indica notizie nuove sui titoli che possiedi.', '<b>Notizie</b>: filtra per borsa, importanza o categoria (Operazioni, Utili, Società, Cambi…). Alcune voci sono false e vengono smentite.', '<b>Imprese</b>: fonda società e holding, assumi un AD, quotale in borsa, acquista altre aziende o delista.', '<b>Valute</b>: tieni un conto in valuta, società in valuta estera con rischio cambio e copertura.', '<b>Menu</b>: Esporta/Importa il salvataggio, Home per tornare al mercato.'].map(t => '<div class="note">' + t + '</div>').join('');
  window.mvGuide = function () { if (typeof openSheet === 'function') openSheet('Guida rapida', html); };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-guide]'); if (t) { e.preventDefault(); window.mvGuide(); } });
})();
/* traguardi e riepilogo annuale */
(function () {
  const pc = v => v === null || v === undefined ? '–' : (v >= 0 ? '+' : '') + (Math.round(v * 1000) / 10).toString().replace('.', ',') + '%';
  const html = () => {
    const L = G.achList(), ys = G.p.ys || [], done = L.filter(a => a.d !== undefined).length;
    let h = '<div class="note" style="margin-top:0"><b>Traguardi ' + done + '/' + L.length + '</b></div>' + L.map(a => '<div class="note">' + (a.d !== undefined ? '✅ ' : '⬜ ') + esc(a.n) + (a.d !== undefined ? ' <small>· anno ' + (Math.floor(a.d / 252) + 1) + '</small>' : '') + '</div>').join('');
    h += '<div class="note"><b>Riepilogo annuale</b></div>';
    h += ys.length ? ys.slice().reverse().map(r => '<div class="note">Anno ' + r.y + ': patrimonio ' + eur(r.nw) + ' (' + pc(r.ret) + ') · dividendi ' + eur(r.div) + ' · fusioni e acquisizioni sul mercato ' + r.ops + '</div>').join('') : '<div class="note">Il primo riepilogo arriva a fine anno.</div>';
    return h;
  };
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('[data-ach]'); if (t) { e.preventDefault(); openSheet('Traguardi', html); } });
})();
/* scenari: decisioni nei momenti chiave e stelle finali */
function scDecSheet(id) {
  const dc = M.SCDEC.find(x => x.id === id); if (!dc) return;
  let done = false; const sh = openSheet(dc.title, () => `<div class="note" style="margin-top:0">${esc(dc.text)}</div>` + dc.opts.map((o, i) => `<button class="btn ${i === dc.opts.length - 1 ? 'ghost' : ''} blk" data-scd="${i}" style="margin-top:8px">${esc(o[0])}<br><small>${esc(o[1])}</small></button>`).join('') + '<div class="note">Se chiudi senza scegliere, resti fermo.</div>');
  sh.onAct = t => { if (t.dataset.scd === undefined) return false; if (done) return true; done = true; const r = G.scDecide(id, +t.dataset.scd); sh.close(); refresh(true); return true; };
}
function scStarsHtml(ret) {
  if (!G.w.sc) return ''; const n = G.scStars(ret), p = G.p, sc = G.w.sc;
  try { const k = 'mv_sc_stars', o = JSON.parse(localStorage.getItem(k) || '{}'); if ((o[sc.id] || 0) < n) { o[sc.id] = n; localStorage.setItem(k, JSON.stringify(o)); } } catch (e) { }
  const pc = v => Math.round(v * 1000) / 10 + '%';
  return `<div class="note" style="color:var(--ink)"><b>${'★'.repeat(n)}${'☆'.repeat(3 - n)}</b> · scenario «${esc(sc.n)}»<br><small>★ chiudi in positivo · ★★ batti l'indice · ★★★ batti l'indice con un calo massimo non peggiore del mercato (tuo ${pc(p.mdd || 0)}, mercato ${pc(p.mmdd || 0)})</small></div>`;
}
/* profilo del portafoglio: tipologia e indice di rischio, uguali per te e per i clienti */
function ptfSummaryHtml(P, inSheet) {
  if (!P) return ''; const segs = [1, 2, 3, 4, 5, 6, 7].map(i => `<i style="flex:1;height:10px;border-radius:3px;background:${i <= P.idx ? (P.limIdx && P.idx > P.limIdx ? 'var(--dn)' : 'var(--ac)') : 'var(--line, rgba(128,128,128,.25))'};${P.limIdx === i ? 'outline:2px dashed var(--ink);outline-offset:1px;' : ''}"></i>`).join('');
  const cap = P.limIdx ? `<div class="note" style="margin:6px 0 0;font-size:12px">Limite adatto al cliente: indice <b>${P.limIdx}/7</b> (linea tratteggiata). ${P.idx > P.limIdx ? '<b class="dn">Il portafoglio è oltre il limite.</b>' : P.idx < P.limIdx - 1 ? 'Il portafoglio è molto prudente rispetto al limite.' : '<b class="up">In linea.</b>'}</div>` : '';
  return `<div class="card${inSheet ? '' : ''}" style="margin-bottom:10px"><div class="row"><div class="sp"><small class="mut">TIPOLOGIA</small><div class="big">${esc(P.type)}</div></div><div style="text-align:right"><small class="mut">INDICE DI RISCHIO</small><div class="big num">${P.idx}<small>/7</small></div></div></div>`
    + `<div class="row" style="gap:3px;margin:10px 0 4px">${segs}</div><div class="row" style="justify-content:space-between;font-size:12px"><span class="mut">${esc(P.lab)}</span><span class="mut">oscilla del ${F.pc(P.sd, 1)} l'anno</span></div>${cap}`
    + (P.tags.length ? `<div style="margin-top:8px">${P.tags.map(t => `<span class="tag">${esc(t)}</span>`).join(' ')}</div>` : '')
    + `<div class="grid2" style="margin-top:10px">${kvh('Rendimento atteso', F.pc(P.mu, 1) + ' l\'anno')}${kvh('Anno cattivo (1 su 20)', F.pct(P.worst, 1))}</div></div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-cpana]'); if (!t) return; e.preventDefault(); const c = G.p.adv && G.p.adv.clients.find(x => x.id === +t.dataset.cpana); if (!c) return;
  openSheet('Analisi del portafoglio · ' + c.name, () => ptfSharedHtml(G.ptfPosOf(c), c.cash, G.ptfProfile(c), 'Il cliente non ha ancora titoli: è tutto in liquidità.'), { wide: true });
});

