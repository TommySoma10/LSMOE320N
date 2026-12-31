/* ============ Mercato Vivo — interfaccia consulente dipendente ============ */
function aeFollowTxt(A) {
  let n = 0, s = 0; for (const c of A.clients) { n++; s += G.aeFollowP(c); }
  return n ? 'Se te ne vai oggi, ti seguirebbero circa <b>' + Math.round(s) + ' clienti su ' + n + '</b> (i più soddisfatti).' : 'Non hai ancora clienti.';
}
function aeStudioCard(A, e) {
  const job = e.status === 'ok';
  return `<div class="card"><b>Aprire il tuo studio</b><div class="note" style="margin:4px 0 8px">Puoi farlo in qualsiasi momento. Costa ${F.eur(15000)} (iscrizione, assicurazione, ufficio) e da quel momento i ricavi sono tuoi, ma pagherai anche affitto, assistenti, compliance e imposte.${job ? ' I clienti restano della banca, tranne quelli che decidono di seguirti. ' + aeFollowTxt(A) : ''}</div><button class="btn ${job ? 'ghost' : 'primary'} blk" data-ae="studio">Apri il mio studio…</button><div id="m"></div></div>`;
}
function viewAdvJobs() {
  const A = G.p.adv, e = A.emp, w = G.w, ro = G.aeRoster(); let h = '';
  h += `<div class="card acc"><h2 style="margin-top:0">Cerca lavoro</h2><div class="note">Sei un consulente finanziario e non hai un posto: scegli una banca o una società, fai il colloquio (le più grandi sono più selettive) e inizia con un portafoglio clienti. La banca ti paga lo stipendio, ti dà una quota dei ricavi e ti chiede di vendere certi prodotti.${e.earned ? ' Finora hai guadagnato ' + F.eur(Math.round(e.earned)) + ' netti da dipendente.' : ''}</div></div>`;
  const of = (e.offers || []).filter(o => o.exp >= w.day);
  if (of.length) { h += `<h3>Offerte ricevute</h3>`; for (const o of of) h += `<div class="card acc"><div class="row"><div class="sp"><b>${esc(o.firm.n)}</b><div class="note" style="margin:0">${M.EMPATIER[o.firm.tier].n} · ${M.EMPALV[0].n} · scade tra ${Math.max(1, Math.round((o.exp - w.day) / 5))} settimane</div></div><div style="text-align:right"><b class="num">${F.big(o.sal)}</b><div class="note" style="margin:0">lordi / anno</div></div></div><div class="row" style="gap:8px;margin-top:8px"><button class="btn primary sm" data-ae="acc" data-id="${o.id}">Accetta</button><button class="btn ghost sm" data-ae="dec" data-id="${o.id}">Rifiuta</button></div></div>`; }
  h += `<h3>Banche e società che cercano consulenti</h3><div class="card list" style="padding:2px 12px">`;
  h += ro.length ? ro.slice().sort((a, b) => G.aeGate(b).ok - G.aeGate(a).ok).map(R => { const cd = G.aeCool(R.id), gt = G.aeGate(R), T = M.EMPATIER[R.tier]; return `<button class="li" ${gt.ok ? `data-ae="int" data-id="${R.id}"` : `data-ae="lock" data-id="${R.id}" style="opacity:.6"`}><div class="t"><b>${gt.ok ? '' : '🔒 '}${esc(R.n)}</b><small style="white-space:normal">${T.n}${R.natn !== 'Italia' ? ' · ' + esc(R.natn) : ''} · clienti fino alla fascia ${T.maxT + 1} · quota ricavi ${Math.round(T.pay * 100)}%${cd ? ' · riprova tra ' + Math.max(1, Math.round(cd / 5)) + ' sett.' : ''}</small></div><div class="p"><b class="num">${F.big(R.sal0)}</b><small>${T.nq} domande</small></div></button>`; }).join('') : '<div class="note" style="margin:10px 0">Nessuna società cerca consulenti in questo momento.</div>';
  h += `</div><div class="note">Le società più grandi pagano di più e portano clienti più ricchi, ma chiedono esperienza. Gli annunci cambiano ogni 6 mesi.</div>`;
  h += aeStudioCard(A, e);
  if (e.hist.length) h += `<h3>Cronologia</h3><div class="card" style="padding:4px 12px">${e.hist.slice(-6).reverse().map(x => `<div class="note" style="margin:8px 0"><b>${M.fmtDate(G.w.dates[Math.min(x.d, G.w.dates.length - 1)])}</b> · ${esc(x.t)}</div>`).join('')}</div>`;
  return h;
}
function viewAdvCareer() {
  const A = G.p.adv, e = A.emp, w = G.w, T = M.EMPATIER[e.firm.tier], LV = M.EMPALV[e.lv]; let h = '';
  h += `<div class="card"><div class="row"><div class="sp"><b style="font-size:17px">${esc(e.firm.n)}</b><div class="note" style="margin:0">${esc(LV.n)} · ${T.n}${e.firm.natn !== 'Italia' ? ' · ' + esc(e.firm.natn) : ''} · ${Math.max(1, Math.floor((w.day - e.since) / 21))} mesi qui</div></div><div style="text-align:right"><small class="mut">STIPENDIO LORDO</small><div class="big">${F.big(e.sal)}</div></div></div>`;
  h += `<div class="grid3" style="margin-top:10px">${kvh('Netto / mese', eur(Math.round(e.sal / 12 * .68)))}${kvh('Quota ricavi', Math.round(T.pay * 100) + '%')}${kvh('Bonus accumulato', eur(Math.round(e.pool || 0)))}</div>`;
  h += empLvBar(e.trust, 'Fiducia della direzione') + `<div class="note" style="margin:2px 0 0">${e.trust >= 72 ? 'Alta: alla verifica di fine anno puoi essere promosso.' : e.trust < 30 ? '<span class="dn">Bassa: rischi il licenziamento.</span>' : 'La fiducia sale con clienti soddisfatti e obiettivi raggiunti, scende con obiettivi mancati, sanzioni e troppo lavoro.'}</div></div>`;
  const po = (e.offers || []).filter(o => o.poach && o.exp >= w.day);
  if (po.length) { h += `<h3>Offerte da altre società</h3>`; for (const o of po) { const T2 = M.EMPATIER[o.firm.tier]; h += `<div class="card acc"><div class="row"><div class="sp"><b>${esc(o.firm.n)}</b><div class="note" style="margin:0">${T2.n} · quota ricavi ${Math.round(T2.pay * 100)}% · scade tra ${Math.max(1, Math.round((o.exp - w.day) / 5))} settimane</div></div><div style="text-align:right"><b class="num">${F.big(o.sal)}</b><div class="note" style="margin:0">lordi / anno (ora ${F.big(e.sal)})</div></div></div><div class="note" style="margin:6px 0">Se passi, i clienti restano alla banca: ti seguono solo i più soddisfatti. ${aeFollowTxt(A)}</div><div class="row" style="gap:8px"><button class="btn primary sm" data-ae="sw" data-id="${o.id}">Passa a ${esc(o.firm.n)}</button><button class="btn ghost sm" data-ae="dec" data-id="${o.id}">Rifiuta</button></div></div>`; } }
  const pk = e.push || [];
  h += `<h3>Prodotti che la banca vuole vendere</h3><div class="card"><div class="note" style="margin:0 0 8px">La banca spinge questi prodotti. Quando li compri per un cliente, <b>lui paga una commissione di collocamento dello 0,8%</b> e tu ricevi lo 0,35% dell’importo nel bonus. Se il prodotto non è adatto al suo profilo, il cliente si accorge dei costi e l’idoneità ne risente: la banca paga le sanzioni e tu perdi fiducia.</div>${G.aeShelf().map(x => `<div class="row" style="padding:6px 0;border-top:1px solid var(--line)"><div class="sp"><b>★ ${esc(x.nm)}</b><div class="note" style="margin:0">Strumento: ${esc(x.base)} · lo trovi nel catalogo del cliente, scheda “★ Banca”</div></div><span class="num mut">${F.big(x.plc)} collocati</span></div>`).join('')}</div>`;
  const act = e.mand.filter(m => !m.st), old = e.mand.filter(m => m.st).slice(-3).reverse();
  h += `<h3>Obiettivi della direzione</h3>` + mandList(act, old, m => G.aeProgress(m), m => G.aeFrac(m), { done: e.done || 0, win: 5, bonus: m => m.rw, loss: (m, l, n) => 9 });
  h += aeStudioCard(A, e);
  h += `<div class="card"><b>Lasciare la società</b><div class="note" style="margin:4px 0 8px">Dopo le dimissioni cerchi un nuovo lavoro. I clienti restano alla banca.</div><button class="btn ghost blk" data-ae="res">Dimettiti</button></div>`;
  if (e.hist.length) h += `<h3>Cronologia</h3><div class="card" style="padding:4px 12px">${e.hist.slice(-6).reverse().map(x => `<div class="note" style="margin:8px 0"><b>${M.fmtDate(G.w.dates[Math.min(x.d, G.w.dates.length - 1)])}</b> · ${esc(x.t)}</div>`).join('')}</div>`;
  h += `<div class="note">Hai guadagnato ${F.eur(Math.round(e.earned || 0))} netti da dipendente (di cui ${F.eur(Math.round(e.bonusTot || 0))} di bonus). Dello stipendio ti resta solo una parte: il resto se ne va in spese di vita.</div>`;
  return h;
}
function openAeInterview(id) {
  if (G.colOn && G.colOn()) return openColloquio(id, true);
  const R = G.aeRoster().find(x => x.id === id); if (!R) { toast('Questa società non cerca più candidati ora', true); return; }
  const Q = G.aeQuestions(id), S = { i: 0, ans: [], res: null }, T = M.EMPATIER[R.tier];
  const sh = openSheet('Colloquio', () => {
    if (S.res) { const r = S.res; return `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">${esc(R.n)}</div><div class="hero">${r.score}/${Q.length}</div><div class="note">${r.hired ? 'Ottimo: la società ti ha fatto un’offerta di <b>' + F.big(r.sal) + '</b> lordi l’anno. La trovi in cima alla pagina.' : 'Purtroppo non sei stato scelto. Potrai riprovare con questa società tra qualche settimana.'}</div></div><button class="btn ${r.hired ? 'primary' : 'ghost'} blk" data-aeclose>${r.hired ? 'Vedi l’offerta' : 'Chiudi'}</button>`; }
    const q = Q[S.i]; return `<div class="card acc"><div class="note" style="margin:0"><b>${esc(R.n)}</b> · ${T.n}<br>Domanda ${S.i + 1} di ${Q.length} — servono ${T.need} risposte corrette.</div></div><div class="card"><b>${esc(q.q)}</b>${q.o.map((o, j) => `<button class="btn ghost blk" style="margin-top:8px;text-align:left;white-space:normal" data-aeans="${j}">${esc(o)}</button>`).join('')}</div>`;
  });
  sh.onAct = t => {
    if (t.dataset.aeans !== undefined) { S.ans.push(+t.dataset.aeans); S.i++; if (S.i >= Q.length) S.res = G.aeInterview(id, S.ans); if (S.res && !S.res.ok) { toast(S.res.msg, true); sh.close(); return true; } sh.render(); return true; }
    if (t.dataset.aeclose !== undefined) { sh.close(); refresh(true); return true; } return false;
  };
}
function aeAct(d, t) {
  const k = d.ae, id = +d.id;
  if (k === 'lock') { const R = G.aeRoster().find(x => x.id === id); const gt = R ? G.aeGate(R) : null; toast(gt && gt.msg ? gt.msg : 'Società non disponibile', true); return true; }
  if (k === 'int') { openAeInterview(id); return true; }
  if (k === 'acc') { const r = G.aeAccept(id); if (!r.ok) toast(r.msg, true); else toast('Benvenuto! Hai un portafoglio clienti e i primi obiettivi'); refresh(true); return true; }
  if (k === 'dec') { G.aeDecline(id); refresh(true); return true; }
  if (k === 'sw') { const r = G.aeSwitch(id); if (!r.ok) toast(r.msg, true); else toast('Cambio di società: ti hanno seguito ' + r.kept + ' clienti'); refresh(true); return true; }
  if (k === 'res') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Conferma le dimissioni'; t.classList.add('dn'); return true; } const r = G.aeResign(); if (!r.ok) toast('Non riuscito', true); else toast('Hai lasciato la società'); refresh(true); return true; }
  if (k === 'studio') { if (!t.dataset.sure) { t.dataset.sure = 1; t.textContent = 'Conferma: apri lo studio'; t.classList.add('dn'); return true; } const r = G.aeStudio(); if (!r.ok) { const m = t.parentNode.querySelector('#m'); if (m) m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; else toast(r.msg, true); t.dataset.sure = ''; return true; } toast('Il tuo studio è aperto' + (r.kept ? ': ' + r.kept + ' clienti ti hanno seguito' : '')); ui.adv = 'ho'; refresh(true); return true; }
  return false;
}

/* scheda comune per obiettivi (consulente) e mandati (gestore) */
function mandList(act, old, prog, frac, o) {
  const w = G.w, n13 = w.ext >= 13, now = w.day;
  const L = act.slice().sort((a, b) => a.due - b.due), urgent = L.filter(m => m.due - now <= 20).length;
  let h = `<div class="note" style="margin:0 2px 8px">${L.length ? '<b>' + L.length + '</b> in corso' + (urgent ? ' · <b class="dn">' + urgent + ' in scadenza</b>' : '') : 'Nessuno in corso: la direzione ne assegnerà presto uno.'}${o.done ? ' · ' + o.done + ' completati finora' : ''}</div>`;
  h += L.map(m => {
    const wk = Math.max(0, Math.round((m.due - now) / 5)), hot = m.due - now <= 20, fr = frac(m), luck = ['stars', 'perf', 'inflow', 'fix'].includes(m.k);
    const bon = o.bonus ? o.bonus(m) : 0, win = o.win ? o.win : n13 ? (luck ? 4 : 5.5) : (luck ? 7 : 9), loss = o.loss(m, luck, n13);
    return `<div class="card" style="${hot ? 'border-left:3px solid var(--dn)' : ''}"><div class="row" style="align-items:flex-start"><div class="sp"><b>${esc(m.t)}</b></div><span class="pill ${hot ? 'dn' : 'mid'}" style="white-space:nowrap">${wk === 0 ? 'ultima settimana' : wk + ' sett.'}</span></div>`
      + (fr === null ? '' : `<div class="bar" style="margin:8px 0 4px;height:8px"><i style="width:${Math.max(3, Math.round(fr * 100))}%;background:var(--${fr >= 1 ? 'up' : hot && fr < .6 ? 'dn' : 'ac'})"></i></div>`)
      + `<div class="row" style="font-size:12.5px"><b class="sp">${esc(prog(m))}</b>${fr === null ? '' : `<b class="num ${fr >= 1 ? 'up' : ''}">${Math.round(fr * 100)}%</b>`}</div><div class="note" style="margin:6px 0 4px">${esc(m.dsc)}</div>${mandHelpHtml(m)}<div class="row" style="gap:12px;font-size:12px;flex-wrap:wrap"><span class="up">Se lo raggiungi: +${String(win).replace('.', ',')} fiducia${bon ? ' · +' + F.eur(bon) + ' bonus' : ''}</span><span class="dn">Se lo manchi: −${loss} fiducia</span></div></div>`;
  }).join('');
  if (old.length) h += `<div class="card" style="padding:4px 12px">${old.map(m => `<div class="note" style="margin:8px 0"><b class="${m.st === 1 ? 'up' : 'dn'}">${m.st === 1 ? '✓ Raggiunto' : '✕ Mancato'}</b> · ${esc(m.t)}</div>`).join('')}</div>`;
  return h;
}

