/* ============ Mercato Vivo — deleghe al team: incarichi, proposte, gestore e pubblico di ogni fondo (ext 26) ============ */
function dgStars(n) { return '<span class="stars">' + '★'.repeat(n) + '☆'.repeat(5 - n) + '</span>'; }
function dgTasksHtml() {
  if (!G.dgOn || !G.dgOn()) return ''; const a = G.p.am, L = G.amRoster(); if (!L.length) return ''; const T = G.dgTasks(), busy = {}; for (const t of T) if (t.st === 'work' || t.st === 'ready') busy[t.who] = t;
  let h = `<h3>Incarichi al team</h3><div class="card"><div class="note" style="margin:0 0 6px">Dai le direttive a un dipendente: prepara lui il nuovo prodotto e tu approvi o rifiuti. Più è bravo, più è veloce e più la proposta è curata.</div>`;
  h += L.map((p, i) => `<button class="li" data-dg="new|${i}" ${busy[i] ? 'disabled style="opacity:.55"' : ''}><div class="t"><b>${esc(p.n)}</b> ${dgStars(p.sk)}<div class="note" style="margin:0">${p.role} · ${busy[i] ? (busy[i].st === 'ready' ? 'proposta pronta' : 'sta lavorando a un incarico') : 'libero: tocca per dare un incarico'}</div></div></button>`).join('');
  h += '</div>';
  const ready = T.filter(t => t.st === 'ready'), work = T.filter(t => t.st === 'work');
  for (const o of (a.ofr || [])) h += `<div class="card acc"><b>${esc(o.rival)}</b> vuole portarti via <b>${esc(o.wn)}</b> ${dgStars(o.sk)}<div class="note">Se parte, i clienti più legati a lui possono seguirlo. Scade tra ${Math.max(0, o.exp - G.w.day)} giorni.</div><div class="row" style="gap:8px"><button class="btn ac sm" data-dg="hmk|${o.id}">Trattieni (+25% stipendio)</button><button class="btn ghost sm" data-dg="hml|${o.id}">Lascia andare</button></div></div>`;
  for (const q of (a.rbq || [])) h += `<div class="card acc"><b>${esc(q.wn)}</b> chiede di scostarsi dai pesi di <b>${esc(q.gn)}</b><div class="note">${esc(q.txt)}</div><div class="row" style="gap:8px"><button class="btn ac sm" data-dg="rbok|${q.id}">Approva</button><button class="btn ghost sm" data-dg="rbno|${q.id}">Rifiuta</button></div></div>`;
  for (const t of ready) { const P = t.prop; h += `<div class="card acc"><div class="row"><div class="sp"><b>${esc(P.name)}</b> <span class="mut">(${esc(P.tk)})</span><div class="note" style="margin:0">Proposta di ${esc(t.wn)} ${dgStars(t.sk)}</div></div></div><div class="grid3" style="margin-top:8px">${kvh('Prodotto', P.kind === 'e' ? 'ETF' : M.DG_PROD[P.prod])}${kvh('Costo annuo', F.n2(P.ter) + '%')}${kvh('Capitale', F.big(P.seed))}${P.perf ? kvh('Commissione perf.', Math.round(P.perf * 100) + '%') : ''}${P.n ? kvh('Titoli', P.n) : ''}${P.tg ? kvh('Pubblico', M.DG_TG[P.tg]) : ''}</div><div class="note">${esc(P.note)}</div><div class="row" style="gap:8px"><button class="btn ac sm" data-dg="ok|${t.id}">Approva e lancia</button><button class="btn ghost sm" data-dg="no|${t.id}">Rifiuta</button></div></div>`; }
  for (const t of work) { const left = Math.max(0, t.due - G.w.day), lab = (M.DG_STR.find(x => x[0] === t.b.s) || [0, ''])[1]; h += `<div class="card"><div class="row"><div class="sp"><b>${esc(t.wn)}</b> prepara: ${t.b.kind === 'e' ? 'ETF' : M.DG_PROD[t.b.prod]} · ${esc(lab)}<div class="note" style="margin:0">Pronto tra circa ${left} giorni di borsa</div></div><button class="btn ghost sm" data-dg="no|${t.id}">Annulla</button></div></div>`; }
  return h;
}
function dgFundHtml(g) {
  if (!G.dgOn || !G.dgOn()) return ''; const a = G.p.am, d = a.fd[g], f = G.w.fundMap[g]; if (!d || !f) return ''; const L = G.amRoster(), i = G.dgMgrOf(g), p = L[i], load = G.dgLoad(), ef = G.dgEffect(g), sg = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1).replace('.', ',');
  let h = `<h3>Gestore e pubblico</h3><div class="card">`;
  if (f.kind === 'm') h += `<div class="note" style="margin:0 0 6px">Gestore: <b>${p ? esc(p.n) : 'nessuno'}</b> ${p ? dgStars(p.sk) + ' · ' + p.role : ''}<br>Effetto sul rendimento: <b class="${ef >= 0 ? 'up' : 'dn'}">${sg(ef)} punti l'anno</b>${p && (load[i] || 0) > M.DG_CAP ? ' <span class="dn">(ha troppi fondi: ne segue ' + load[i] + ', oltre ' + M.DG_CAP + ')</span>' : ''}</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${L.map((q, j) => `<button class="chip ${j === i ? 'on' : ''}" data-dg="mgr|${g}|${j}">${esc(q.n.split(' ')[0])} ${q.sk}★ · ${load[j] || 0}</button>`).join('')}</div>`;
  else h += `<div class="note" style="margin:0 0 6px">Gli ETF si gestiscono da soli: il gestore conta per i fondi attivi.</div>`;
  const fit = d.tg ? G.dgFit(g, d.tg) : 1;
  h += `<div class="note" style="margin:10px 0 4px">Pubblico di riferimento${d.tg ? ': <b class="' + (fit >= 1 ? 'up' : 'dn') + '">' + (fit >= 1 ? '+' : '−') + Math.abs(Math.round((fit - 1) * 100)) + '% di raccolta</b> per come si adatta al prodotto' : ' non scelto'}</div><div class="chips" style="flex-wrap:wrap;overflow:visible"><button class="chip ${!d.tg ? 'on' : ''}" data-dg="tg|${g}|">Nessuno</button>${Object.keys(M.DG_TG).map(k => `<button class="chip ${d.tg === k ? 'on' : ''}" data-dg="tg|${g}|${k}">${M.DG_TG[k]}</button>`).join('')}</div></div>`;
  h += dsFundHtml(g); h += ownFundHtml(g);
  h += dgRbHtml(g);
  return h;
}
function ownFundHtml(g) {
  if (!G.ownOn || !G.ownOn() || !G.ownIs(g)) return ''; const a = G.p.am, d = a.fd[g], v = G.ownVal(g), day = G.w.day, O = (a.own || {})[g], lock = O ? Math.max(0, Math.ceil(O.t0 + M.OWN_HOLD - day)) : 0, bo = d.bo && d.bo > day ? d.bo - day : 0, L = G.ownLog(g).slice(0, 4);
  let h = '<h3>Il tuo investimento nel fondo</h3><div class="card"><div class="kv"><small>Capitale proprio</small><b>' + M.f.eur(v) + '</b></div><div class="note">Sono soldi tuoi: non contano nel patrimonio gestito dai clienti, né per le soglie di crescita e il rating, e non portano ricavi alla società. Sono conflitti di interesse regolati: detenzione minima di 6 mesi, blocco di 10 giorni dopo ogni modifica del fondo, ogni operazione è comunicata alla compliance.</div>';
  if (v > 0 && lock > 0) h += '<div class="note" style="color:var(--dn)">Non puoi vendere per altri ' + lock + ' giorni (detenzione minima).</div>';
  if (bo > 0) h += '<div class="note" style="color:var(--dn)">Finestra di blocco: nessuna operazione personale per altri ' + bo + ' giorni.</div>';
  if (L.length) h += '<div class="note" style="margin-top:6px">Comunicazioni alla compliance: ' + L.map(x => M.fmtDate(G.w.dates[x.d]).slice(0, 6) + ' ' + (x.s === 'b' ? 'acquisto' : 'vendita') + ' ' + M.f.eur(x.v)).join(' · ') + '</div>';
  return h + '</div>';
}
function dsFundHtml(g) {
  if (!G.dsOn || !G.dsOn()) return ''; const f = G.w.fundMap[g], ds = G.dsGet(g); if (!ds) return ''; const a = G.p.am, d = a.fd[g], sri = G.sri(g), pc = x => Math.round(x * 100) + '%';
  let h = `<h3>Distribuzione</h3><div class="card"><div class="note" style="margin:0 0 6px">Indicatore di rischio (come sul KID): <b>${sri ? sri + ' su 7' : 'in calcolo (serve più storico)'}</b>${d && d.retro ? ' · retrocessioni pagate finora: <b>' + F.big(d.retro) + '</b>' : ''}</div>`;
  if (f.kind === 'm') {
    h += `<div class="note" style="margin:6px 0 4px">Retrocessioni a banche e reti (quota del costo annuo): più alte spingono la vendita ma costano ricavi</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${[0, .2, .4, .6].map(v => `<button class="chip ${Math.abs(ds.rt - v) < .03 ? 'on' : ''}" data-dg="dsrt|${g}|${v}">${pc(v)}</button>`).join('')}</div>`;
    h += `<div class="note" style="margin:8px 0 4px">Commissione di ingresso (va al distributore, ma frena chi sottoscrive)</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${[0, .01, .02, .03].map(v => `<button class="chip ${Math.abs(ds.en - v) < .004 ? 'on' : ''}" data-dg="dsen|${g}|${v}">${pc(v)}</button>`).join('')}</div>`;
  } else h += `<div class="note" style="margin:0">Gli ETF si comprano in borsa: niente retrocessioni né commissione di ingresso.</div>`;
  h += `<div class="note" style="margin:8px 0 4px">Categoria di sostenibilità (SFDR): chi la dichiara raccoglie un po' di più, ma se poi non la rispetta perde reputazione</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${[6, 8, 9].map(v => { const c = G.dsSfOk(g, v); return `<button class="chip ${ds.sf === v ? 'on' : ''}" ${c.ok ? '' : 'style="opacity:.5"'} data-dg="dssf|${g}|${v}">${M.DS_SF[v]}</button>`; }).join('')}</div></div>`;
  return h;
}
function dgRbHtml(g) {
  if (!G.rbOk || !G.rbOk(g)) return ''; const rb = G.rbOf(g) || { lv: 0, ask: 0, log: [], cost: 0 }, a = G.p.am, q = (a.rbq || []).find(x => x.g === g), ef = G.rbEffect(g), dv = G.rbDev(g), sg = x => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1).replace('.', ',');
  let h = `<h3>Ribilanciamento al gestore</h3><div class="card"><div class="note" style="margin:0 0 6px">Ogni mese il gestore può riportare il fondo ai tuoi pesi e muoversi di poco intorno a essi. I titoli non cambiano mai e nessuna posizione si sposta più di metà del suo peso.</div>`;
  h += `<div class="note" style="margin:6px 0 4px">Margine di discrezionalità</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${M.RB_LV.map(([n, b], i) => `<button class="chip ${rb.lv === i ? 'on' : ''}" data-dg="rblv|${g}|${i}">${n}${b ? ' ±' + Math.round(b * 100) : ''}</button>`).join('')}</div>`;
  if (rb.lv > 0) {
    h += `<div class="note" style="margin:8px 0 4px">Come decide</div><div class="chips" style="flex-wrap:wrap;overflow:visible"><button class="chip ${!rb.ask ? 'on' : ''}" data-dg="rbask|${g}|0">Fa da solo</button><button class="chip ${rb.ask ? 'on' : ''}" data-dg="rbask|${g}|1">Mi chiede ogni volta</button></div>`;
    h += `<div class="note" style="margin:8px 0 0">Valore atteso della discrezionalità: <b class="${ef >= 0 ? 'up' : 'dn'}">${sg(ef)} punti l'anno</b> (dipende dalla bravura del gestore) · scostamento attuale massimo ${(dv * 100).toFixed(1).replace('.', ',')} punti · costi di negoziazione finora ${(rb.cost * 100).toFixed(2).replace('.', ',')}% del NAV${rb.log && rb.log[0] ? '<br>Ultimo intervento: ' + esc(rb.log[0].t) : ''}</div>`;
  } else h += `<div class="note" style="margin:8px 0 0">Con "Nessuna" il fondo resta esattamente sui tuoi pesi.</div>`;
  if (q) h += `<div class="card acc" style="margin-top:8px"><b>${esc(q.wn)} chiede di scostarsi dai tuoi pesi</b><div class="note">${esc(q.txt)}</div><div class="row" style="gap:8px"><button class="btn ac sm" data-dg="rbok|${q.id}">Approva</button><button class="btn ghost sm" data-dg="rbno|${q.id}">Rifiuta</button></div></div>`;
  return h + '</div>';
}
function openDgBrief(who) {
  const a = G.p.am, L = G.amRoster(), p = L[who]; if (!p) return; const T = G.dgTasks(); if (T.some(t => t.who === who && (t.st === 'work' || t.st === 'ready'))) { toast(p.n + ' ha già un incarico in corso', true); return; }
  const S = { kind: 'm', prod: 'fc', s: 'world', sec: 0, reg: 2, cost: 'm', tg: 'ind', perf: 0, seed: Math.max(1e5, Math.min(200000, Math.floor((a.cash - 40000) / 10000) * 10000)) };
  const chip = (f, v, n, on) => `<button class="chip ${on ? 'on' : ''}" data-dgb="${f}:${v}" style="margin:0 4px 6px 0">${esc(n)}</button>`;
  const sh = openSheet('Incarico a ' + esc(p.n), sh => {
    let h = `<div class="note">${esc(p.n)} ${dgStars(p.sk)} (${p.role}) prepara la proposta in circa <b>${G.dgDays(who)} giorni di borsa</b>. Poi decidi tu se lanciarla.</div>`;
    h += `<label class="f">Che cosa deve creare</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${chip('kind', 'e', 'ETF indicizzato', S.kind === 'e')}${chip('kind', 'm', 'Fondo attivo', S.kind === 'm')}</div>`;
    if (S.kind === 'm') h += `<label class="f">Tipo di prodotto</label><div>${Object.keys(M.DG_PROD).filter(k => (k !== 'hdg' && k !== 'peq') || G.st.ext >= 23).map(k => chip('prod', k, M.DG_PROD[k], S.prod === k)).join('')}</div>`;
    h += `<label class="f">Strategia</label><div>${M.DG_STR.map(([k, n]) => chip('s', k, n, S.s === k)).join('')}</div>`;
    if (S.s === 'sec') h += `<label class="f">Settore</label><div>${M.SECT.map((x, i) => chip('sec', i, x.n, S.sec === i)).join('')}</div>`;
    if (S.s === 'reg') h += `<label class="f">Area</label><div>${M.REG.map((x, i) => chip('reg', i, x.n, S.reg === i)).join('')}</div>`;
    const rg = S.kind === 'e' ? { l: '0,08-0,20%', m: '0,20-0,40%', h: '0,40-0,70%' } : { l: '0,6-0,9%', m: '0,9-1,4%', h: '1,4-1,9%' };
    h += `<label class="f">Costo per il cliente</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${Object.keys(M.DG_COST).map(k => chip('cost', k, M.DG_COST[k] + ' (' + rg[k] + ')', S.cost === k)).join('')}</div>`;
    if (S.kind === 'm') h += `<label class="f">Commissione di performance</label><div>${[[0, 'Nessuna'], [.1, '10%'], [.2, '20%']].map(([v, n]) => chip('perf', v, n, S.perf === v)).join('')}</div>`;
    h += `<label class="f">A chi è rivolto</label><div>${chip('tg', '', 'Nessuno', !S.tg)}${Object.keys(M.DG_TG).map(k => chip('tg', k, M.DG_TG[k], S.tg === k)).join('')}</div>`;
    h += `<label class="f">Capitale iniziale (€)</label><input class="inp" id="dgseed" inputmode="numeric" value="${S.seed}"><div id="m"></div><button class="btn ac blk" id="dgo" style="margin-top:10px">Affida l'incarico</button>`;
    return h;
  });
  sh.onAct = t => {
    const keep = () => { const e = $('#dgseed', sh.body); if (e) S.seed = pnum(e.value); };
    if (t.dataset.dgb !== undefined) { keep(); const [f, v] = t.dataset.dgb.split(':'); if (f === 'kind') { S.kind = v; if (v === 'e') S.prod = 'etf'; else if (S.prod === 'etf') S.prod = 'fc'; } else if (f === 'perf') S.perf = +v; else if (f === 'sec' || f === 'reg') S[f] = +v; else S[f] = v; sh.render(); return true; }
    if (t.id === 'dgo') { keep(); const r = G.dgNew(who, S); if (!r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; } toast(p.n + ' si mette al lavoro: pronto tra circa ' + r.days + ' giorni', false); sh.close(); refresh(true); return true; }
    return false;
  };
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-dg]') : null; if (!t || !G) return; e.preventDefault(); e.stopPropagation(); const [k, x, y] = t.dataset.dg.split('|'); let r;
  if (k === 'new') { openDgBrief(+x); return; } if (k === 'ok') r = G.dgApprove(+x); else if (k === 'no') r = G.dgReject(+x); else if (k === 'hmk') r = G.hmOfferDecide(+x, true); else if (k === 'hml') r = G.hmOfferDecide(+x, false); else if (k === 'mgr') r = G.dgSetMgr(+x, +y); else if (k === 'tg') r = G.dgSetTarget(+x, y || null); else if (k === 'dsrt') r = G.dsSet(+x, { rt: +y }); else if (k === 'dsen') r = G.dsSet(+x, { en: +y }); else if (k === 'dssf') r = G.dsSet(+x, { sf: +y }); else if (k === 'rblv') r = G.rbSet(+x, { lv: +y }); else if (k === 'rbask') r = G.rbSet(+x, { ask: +y }); else if (k === 'rbok') r = G.rbDecide(+x, true); else if (k === 'rbno') r = G.rbDecide(+x, false);
  if (r && r.msg) toast(r.msg, !r.ok); refresh(true); const ts = topSheet(); if (ts) ts.render();
}, true);

