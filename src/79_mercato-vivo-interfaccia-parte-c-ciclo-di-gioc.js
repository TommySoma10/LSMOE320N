/* ============ Mercato Vivo — interfaccia (parte C: ciclo di gioco, eventi, salvataggi, avvio) ============ */
const KEY = 'mv_save_v3';
function isDark() { const r = document.documentElement, t = r.getAttribute('data-theme'); return t ? t === 'dark' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
function applyTheme(t) { const r = document.documentElement; if (t === 'dark' || t === 'light') r.setAttribute('data-theme', t); const b = document.getElementById('b-theme'); if (b) b.textContent = isDark() ? '☀' : '☾'; }
function goHome() { while (ui.sheets.length) ui.sheets[ui.sheets.length - 1].close(); ui.tab = 'mer'; ui.cls = 's'; ui.q = ''; ui.sec = -1; ui.sub = -1; ui.fz = {}; ui.reg = -1; ui.exc = -1; ui.page = 1; ui.sort = 'cap'; ui.sfi = 'cl'; refresh(true); const m = $('#main'); if (m) m.scrollTop = 0; }
function buildApp() {
  try { const t = localStorage.getItem('mv_theme'); if (t) document.documentElement.setAttribute('data-theme', t); ui.loc = localStorage.getItem('mv_loc') !== '0'; } catch (e) { }
  const app = $('#app'); app.innerHTML = `<header class="top"><div class="brand">Mercato <i>Vivo</i></div><div class="nwbox"><b class="num" id="h-nw"></b><small class="num" id="h-ch"></small></div><div class="ctl"><div class="tg"><button class="cb ico" data-home id="b-home" aria-label="Home">⌂</button><button class="cb ico" data-theme id="b-theme" aria-label="Tema chiaro o scuro">☾</button><span class="date" id="h-date"></span></div><div class="tg"><button class="cb pl" id="b-play" data-play title="Avvia / Pausa (barra spaziatrice)" aria-label="Avvia o ferma il tempo">▶ Avvia</button><div class="sg" role="group" aria-label="Velocità del tempo"><button class="cb on" data-speed="1" title="Velocità normale (tasto 1)">1×</button><button class="cb" data-speed="2" title="2 volte più veloce (tasto 2)">2×</button><button class="cb" data-speed="3" title="3 volte più veloce (tasto 3)">3×</button><button class="cb" data-speed="5" title="5 volte più veloce, il massimo (tasto 4)">5×</button></div></div><div class="tg"><span class="lb">Salta</span><button class="cb sk" data-adv="1" title="Avanza di un giorno (tasto G)">1 giorno</button><button class="cb sk" data-adv="5" title="Avanza di una settimana (tasto S)">1 sett.</button><button class="cb sk" data-adv="21" title="Avanza di un mese (tasto M)">1 mese</button></div></div></header><main id="main"></main><nav class="tabs">${TABS.map(([k, n]) => `<button data-tab="${k}"><svg viewBox="0 0 24 24">${SV[k]}</svg>${n}</button>`).join('')}</nav>`;
}
function setGame(g) { while (ui.sheets.length) ui.sheets[ui.sheets.length - 1].close(); stopRun(); G = g; ui.overShown = false; ui.lastLog = G.log[0]; ui.page = 1; ui.q = ''; lastPubRet = null; refresh(true); }
function stopRun() { ui.run = false; const b = $('#b-play'); if (b) b.textContent = '▶ Avvia'; }
function startRun() { if (!G || G.over) return; ui.run = true; $('#b-play').textContent = '⏸ Pausa'; }
function headerUpdate() {
  const w = G.w, n = G.nw().total, h = G.p.nwh, prev = h.length > 1 ? h[h.length - 2] : n;
  $('#h-nw').textContent = eur(n); const ch = $('#h-ch'); ch.className = 'num ' + cl(n - prev); ch.textContent = (n >= prev ? '+' : '') + F.pct(prev ? n / prev - 1 : 0, 2).replace('+', '') + ' oggi · ' + F.pct(n / G.p.nw0 - 1, 1) + ' tot.';
  $('#h-date').textContent = M.fmtDate(w.dates[w.day]);
  document.querySelectorAll('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === ui.tab));
  { const fb = document.querySelector('nav.tabs [data-tab=fin]'); if (fb) { const nm = G.p.adv ? 'Clienti' : 'Finanza'; if (fb.lastChild && fb.lastChild.textContent !== nm) fb.lastChild.textContent = nm; fb.dataset.bd = G.p.adv && typeof aMsgUnread === 'function' ? Math.min(99, aMsgUnread()) : 0; } }
  { const pb = document.querySelector('nav.tabs [data-tab=por]'); if (pb) { const P = G.p, w = G.w; if (ui.tab === 'por' || P.nseen === undefined) P.nseen = w.day; let n = 0; const A = G.allNews(); for (let i = 0; i < A.length && A[i].day >= P.nseen && n < 99; i++) { const g = A[i].gid; if (g >= 0 && P.pos && P.pos[g] && A[i].day > P.nseen - 1 && A[i].day >= P.nseen) n++; } pb.dataset.bd = n; } }
  if (G.p.sdq && G.p.sdq.length && !ui.sheets.length && !G.over && typeof scDecSheet === 'function') { stopRun(); scDecSheet(G.p.sdq.shift()); }
  if (!G.p.welcomed && G.w.day < 40 && !ui.sheets.length) { G.p.welcomed = 1; setTimeout(() => { try { if (!ui.sheets.length) window.mvGuide(); } catch (e) { } }, 400); }
  const dot = document.querySelector('nav.tabs [data-tab=imp]'); 
}
function renderMain(force) {
  const m = $('#main'); const ae = document.activeElement; const inMain = ae && m.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName);
  if (inMain && !force) return;
  const sc = m.scrollTop, fid = ae && inMain ? ae.id : null, ss = fid && ae.selectionStart != null ? ae.selectionStart : null;
  post.length = 0;
  m.innerHTML = { mer: viewMarket, por: viewPortfolio, imp: viewCompanies, fin: viewFinance, sfi: viewChallenge, men: viewMenu }[ui.tab]();
  m.scrollTop = sc;
  if (fid) { const e = document.getElementById(fid); if (e) { e.focus(); if (ss != null) try { e.setSelectionRange(ss, ss); } catch (x) { } } }
  if (ui.tab === 'mer') { const s = $('#sort'); if (s) s.value = ui.sort; const a = $('#sec'); if (a) a.value = ui.sec; const sb = $('#sub'); if (sb) sb.value = ui.sub; const b = $('#reg'); if (b) b.value = ui.reg; const x = $('#exc'); if (x) x.value = ui.exc; }
  for (const f of post.splice(0)) f();
}
let refreshCnt = 0;
function refresh(force) {
  if (!G) return; headerUpdate(); renderMain(!!force);
  const ts = topSheet(); if (ts && ts.live && !force) ts.live();
  // notifiche
  if (G.log[0] !== ui.lastLog) { let k = 0; const arr = []; while (k < G.log.length && G.log[k] !== ui.lastLog && k < 8) { arr.push(G.log[k]); k++; } ui.lastLog = G.log[0]; const imp = arr.find(l => l.tone === 'dn' && /Margin|fallit|risoluzione/.test(l.t)) || arr.find(l => l.tone !== 'mid'); if (imp) toast(imp.t, imp.tone === 'dn'); }
  if (G.over && !ui.overShown) { ui.overShown = true; stopRun(); seasonEnd(); }
  const bp = $('#b-play'); if (bp) bp.disabled = G.over; document.querySelectorAll('.cb.sk').forEach(b => b.disabled = !!G.over);
}
function seasonEnd() {
  if (G.st.role === 'ceo' && G.p.ceo) { const e = G.p.ceo, c = G.ceoCo(); saveLocal(true);
    const sh = openSheet('Stagione conclusa', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">La tua carriera da amministratore delegato</div><div class="hero">${c ? esc(M.CEOLV[e.lv].n) : 'In cerca di un incarico'}</div><div class="note">${c ? esc(c.name) + ' · fiducia del CdA ' + Math.round(e.trust) + '/100 · ricavi ' + F.big(c.hist.slice(-12).reduce((s, x) => s + x.rev, 0)) : 'Al momento non dirigi nessuna società.'}<br>Anni di mandato ${e.years || 0} · guadagni ${F.big(e.earned || 0)} (bonus ${F.big(e.bonusTot || 0)})<br>Patrimonio personale ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-contin>Continua senza fine</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`);
    sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.contin !== undefined) { G.st.years = 0; G.over = false; sh.close(); refresh(true); return true; } return false; }; return; }
  if (G.st.role === 'gestore' && G.st.emp) { const e = G.p.emp, a = G.p.am; saveLocal(true); const LV = M.EMPLV[(e && e.lv) || 0];
    const sh = openSheet('Stagione conclusa', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">La tua carriera da gestore</div><div class="hero">${a && a.emp ? esc(LV.n) : 'In cerca di lavoro'}</div><div class="note">${a && a.emp ? esc(e.firm.n) + ' · fiducia ' + Math.round(e.trust) + '/100 · ' + a.funds.length + ' fondi · patrimonio gestito ' + F.big(G.amAum()) + '<br>Mandati completati ' + (e.done || 0) + ' · non raggiunti ' + (e.fail || 0) : 'Al momento non lavori per nessuna società.'}<br>Guadagni da dipendente ${F.big(e ? e.earned || 0 : 0)} · patrimonio personale ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-contin>Continua senza fine</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`);
    sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.contin !== undefined) { G.st.years = 0; G.over = false; sh.close(); refresh(true); return true; } return false; }; return; }
  if (G.st.role === 'gestore' && G.p.am) { const b = G.amBoard(), me = b.find(x => x.me), a = G.p.am; saveLocal(true); const T = M.AMT[a.tier || 0];
    const sh = openSheet('Stagione conclusa', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">Il tuo punteggio da gestore</div><div class="hero">${me.rank}° posto su ${b.length}</div><div class="big">${me.score.toFixed(1).replace('.', ',')} / 100</div><div class="note">${esc(a.name)} · ${T.n}<br>Patrimonio gestito ${F.big(G.amAum())} · ${a.funds.length} fondi · reputazione ${Math.round(a.rep)} · soddisfazione ${Math.round(a.sat)}<br>Valore della società ${F.big(G.amValue())} · patrimonio personale ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-contin>Continua senza fine</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`);
    sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.contin !== undefined) { G.st.years = 0; G.over = false; sh.close(); refresh(true); return true; } return false; }; return; }
  if (G.p.adv) { const b = G.advBoard(), me = b.find(x => x.me); saveLocal(true); const S = G.p.adv.st; const sh = openSheet('Stagione conclusa', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">Il tuo punteggio da consulente</div><div class="hero">${me.rank}° posto su ${b.length}</div><div class="big">${me.score.toFixed(1).replace('.', ',')} / 100</div><div class="note">Patrimonio gestito ${F.big(G.advAum())} · ${G.p.adv.clients.length} clienti · reputazione ${G.p.adv.rep.toFixed(0)}<br>Obiettivi centrati ${S.ok}, parziali ${S.part}, mancati ${S.fail} · clienti persi ${S.left}<br>Patrimonio personale e dello studio ${F.big(G.nw().total)}</div></div><button class="btn primary blk" data-contin>Continua senza fine</button><button class="btn ghost blk" data-ng style="margin-top:8px">Nuova partita</button>`); sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.contin !== undefined) { G.st.years = 0; G.over = false; sh.close(); refresh(true); return true; } return false; }; return; }
  const lb = G.leaderboard(), me = lb.find(x => x.me); const pr = profSeason(lb, me); publishScore(true); saveLocal(true);
  const sh = openSheet('Stagione conclusa', () => `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">Il tuo risultato finale</div><div class="hero">${me.rank}° posto su ${lb.length}</div><div class="big ${cl(me.ret)}">${F.pct(me.ret, 1)}</div><div class="note">Patrimonio ${eur(me.nw)} · mercato ${F.pct(G.benchmark(), 1)}</div>${typeof scStarsHtml === 'function' ? scStarsHtml(me.ret) : ''}${pr ? `<div class="note" style="color:var(--ink)">Rating <b class="num ${cl(pr.delta)}">${pr.delta >= 0 ? '+' : ''}${pr.delta}</b> → <b class="num">${PROF.rating}</b> (${ratingTitle(PROF.rating)})${pr.unl ? '<br><b class="up">Livello ' + pr.level + ' sbloccato!</b>' : ''}</div>` : ''}</div><div class="card list" style="padding:2px 12px">${lb.slice(0, 6).map(r => `<div class="li"><span class="num mut" style="width:22px">${r.rank}</span><div class="t"><b>${esc(r.name)}</b></div><b class="num ${cl(r.ret)}">${F.pct(r.ret, 1)}</b></div>`).join('')}</div><button class="btn ac blk" data-ng>Nuova partita</button><button class="btn ghost blk" style="margin-top:8px" data-contin>Continua a giocare senza limiti</button>`);
  sh.onAct = t => { if (t.dataset.ng !== undefined) { sh.close(); newGameScreen(false); return true; } if (t.dataset.contin !== undefined) { G.st.years = 0; G.over = false; sh.close(); refresh(true); return true; } return false; };
}
/* ---------- salvataggio ---------- */
let lastSave = 0;
function saveLocal(force) {
  if (!G) return; const now = Date.now(); if (!force && now - lastSave < 8000) return; lastSave = now;
  try { localStorage.setItem(KEY, G.serialize()); ui.hasSave = true; } catch (e) {
    try { const A = G.p.adv; if (A) { if (A.msgs) A.msgs.length = Math.min(A.msgs.length, 60); for (const x of A.clients) { if (x.sn && x.sn.length > 30) x.sn = x.sn.slice(-30); } } localStorage.setItem(KEY, G.serialize()); ui.hasSave = true; }
    catch (e2) { if (!ui.saveWarn) { ui.saveWarn = 1; toast('Spazio pieno: il salvataggio automatico non riesce. Esporta o libera spazio.', true); } } }
  if (ui.cloud && ui.uid && (force || now - (ui.lastCloud || 0) > 60000)) { ui.lastCloud = now; Promise.resolve().then(() => ui.cloud.doc('data/users/' + ui.uid + '/save').set({ json: G.serialize(), t: now, name: G.st.name, day: G.w.day })).catch(() => { }); }
  publishScore(false);
}
function ldProg(f, ms) { const b = document.getElementById('ld-b'), n = document.getElementById('ld-n'); if (b) b.style.width = Math.round(f * 100) + '%'; if (n) { const left = f > .03 ? Math.round(ms * (1 - f) / f / 1000) : null; n.textContent = Math.round(f * 100) + '%' + (left !== null ? ' · circa ' + left + ' s rimanenti' : ''); } }
async function loadSaved() {
  let js = null; try { js = localStorage.getItem(KEY); } catch (e) { }
  if (!js) return false; const ov = document.createElement('div'); ov.className = 'ov'; ov.style.alignItems = 'center'; ov.innerHTML = '<div class="card" style="margin:20px;min-width:240px"><b>Carico la partita…</b><div class="note" id="ld-n">Preparo il mercato</div><div style="height:6px;background:var(--line);border-radius:3px;margin-top:8px"><div id="ld-b" style="height:6px;width:0;background:var(--ac);border-radius:3px"></div></div></div>'; document.body.appendChild(ov);
  await new Promise(r => setTimeout(r, 40));
  try { const g = await M.Game.loadAsync(js, ldProg); ov.remove(); setGame(g); return true; } catch (e) { ov.remove(); toast('Salvataggio non leggibile', true); return false; }
}
async function loadCloud() {
  if (!ui.cloud || !ui.uid) return;
  try { const s = await ui.cloud.doc('data/users/' + ui.uid + '/save').get(); if (!s.exists) { toast('Nessun salvataggio nel cloud', true); return; } const ov = document.createElement('div'); ov.className = 'ov'; ov.style.alignItems = 'center'; ov.innerHTML = '<div class="card" style="margin:20px"><b>Carico dal cloud…</b></div>'; document.body.appendChild(ov); await new Promise(r => setTimeout(r, 40)); try { const g = M.Game.load(s.data().json); ov.remove(); setGame(g); toast('Partita caricata'); } catch (e) { ov.remove(); toast('Salvataggio non leggibile', true); } } catch (e) { toast('Cloud non disponibile', true); }
}
async function initCloud() {
  try { if (typeof claude === 'undefined') return; const db = await claude.use('db'); const user = await claude.use('user'); if (db && user) { const id = await user.id(); if (id) { ui.cloud = db; ui.uid = id; profCloud(); if (G) refresh(true); } } } catch (e) { }
}
/* ---------- eventi ---------- */
function handle(t) {
  const d = t.dataset; if ((d.empint !== undefined || d.emplock !== undefined || d.empacc !== undefined || d.empfound !== undefined || d.empres !== undefined || d.empsw !== undefined || d.empdec !== undefined || d.empneg !== undefined || d.empraise !== undefined) && empAct(d, t)) return; if (d.ae !== undefined && G.p.adv && aeAct(d, t)) return; if (d.cp !== undefined && corpAct(t)) return;
  if ((d.rs !== undefined || d.rinfo !== undefined || d.rbuy !== undefined) && rsAct(t)) return;
  if (d.ad !== undefined && G.p.adv && advAct(t)) return;
  if (d.home !== undefined) return goHome(); if (d.toggleloc !== undefined) { ui.loc = !useLoc(); try { localStorage.setItem('mv_loc', ui.loc ? '1' : '0'); } catch (e) { } refresh(true); return; } if (d.exch !== undefined) return openExchange(+d.exch); if (d.tut !== undefined) return openTutorial(false); if (d.asset) return openAsset(+d.asset); if (d.fund) return openFund(+d.fund); if (d.co) return openCompany(+d.co); if (d.offer) return openOffer(+d.offer); if (d.rival) return openRival(+d.rival);
  if (d.sfi) { ui.sfi = d.sfi; refresh(true); return; } if (d.feedmore !== undefined) { ui.feedN = (ui.feedN || 25) + 25; refresh(true); return; }
  if (d.bidacc !== undefined) { if (res(G.acceptBid(+d.bidacc), 'Società ceduta')) refresh(true); return; } if (d.bidrej !== undefined) { G.p.bids.splice(+d.bidrej, 1); refresh(true); return; }
  if (d.dl !== undefined) { dlAct(t); return; }
  if (d.mn !== undefined) { mnAct(t); return; }
  if (d.amr !== undefined) { amrAct(t); return; }
  if (d.cjdec !== undefined) { const r = G.ceoDecide(+d.cjdec); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjstr !== undefined) { G.ceoStrat(d.cjstr); refresh(true); return; }
  if (d.cjlev !== undefined) { const [k, s] = d.cjlev.split(':'); const r = G.ceoLev(k, +s); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjact !== undefined) { const a = d.cjact, r = a === 'qual' ? G.ceoQual() : a === 'rep' ? G.ceoDebt(-1) : a === 'bor' ? G.ceoDebt(1) : G.ceoBudget(); if (r.msg) toast(r.msg, !r.ok); refresh(true); return; }
  if (d.cjhire !== undefined) { const [k, i] = d.cjhire.split(':'); const r = G.ceoHire(k, +i); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjfire !== undefined) { const r = G.ceoFire(d.cjfire); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjts !== undefined) { const [k, s] = d.cjts.split(':'); const r = G.ceoTSal(k, +s); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjpo !== undefined) { G.ceoPo(d.cjpo); refresh(true); return; }
  if (d.cjdiv !== undefined) { const r = G.ceoDiv(+d.cjdiv); if (r.msg) toast(r.msg, !r.ok); refresh(true); return; }
  if (d.cjteam !== undefined) { const r = G.ceoTeam(d.cjteam); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.cjacc !== undefined) { const r = G.ceoAccept(+d.cjacc); if (!r.ok) toast(r.msg, true); refresh(true); return; }
  if (d.grp !== undefined && typeof openGroup === 'function') return openGroup();
  if (d.newco !== undefined) return openNewCompany(); if (d.newfund !== undefined) return openFundWizard();
  if (d.newbond !== undefined) return openBondWizard(+d.newbond); if (d.mgbond !== undefined) return openBondManage(+d.mgbond); if (d.newcry !== undefined) return openCryptoWizard(); if (d.mycry !== undefined) return openMyCrypto(); if (d.mgc !== undefined) return openCryptoManage(+d.mgc);
  if (d.tab) { ui.tab = d.tab; refresh(true); $('#main').scrollTop = 0; return; }
  if (d.agenda !== undefined) { openAgenda(); return; }
  if (d.pana !== undefined) { openPortfolioAnalysis(); return; }
  if (d.loans !== undefined) { openLoans(); return; }
  if (d.resid !== undefined) { openResidence(); return; }
  if (d.scr !== undefined) { openScreener(); return; }
  if (d.nf) { const [k, v] = d.nf.split(':'); ui.nf = ui.nf || { ex: -1, f: 'all', imp: 2 }; ui.nf[k] = k === 'imp' ? +v : v; renderMain(true); return; }
  if (d.eurmon !== undefined) { ui.cls = 'e'; ui.mfs = ui.mfs || {}; const MFe = ui.mfs.e || (ui.mfs.e = { sort: 'star', dir: 0, f1: '', f2: '', sub: 'corpb' }); MFe.f1 = 'Monetario'; ui.page = 1; ui.q = ''; refresh(true); return; }
  if (d.eurfx !== undefined) { const tb = document.querySelector('nav.tabs [data-tab=imp]'); if (tb) tb.click(); return; }
  if (d.cls) { ui.cls = d.cls; ui.page = 1; ui.q = ''; refresh(true); return; } if (d.more !== undefined) { ui.page++; refresh(true); return; }
  if (d.fin) { ui.fin = d.fin; refresh(true); return; }
  if (d.copt) { const r = G.closeOpt(+d.copt); toast(r.ok ? 'Posizione chiusa' : r.msg, !r.ok); refresh(true); return; }
  if (d.cfut) { const r = G.closeFut(+d.cfut); toast(r.ok ? 'Posizione chiusa' : r.msg, !r.ok); refresh(true); return; }
  if (d.deriv !== undefined) { openDerivs(+d.deriv); return; }
  if (d.delord) { G.cancelOrder(+d.delord); refresh(true); return; }
  if (d.delpac) { G.cancelPac(+d.delpac); refresh(true); return; }
  if (d.st) { const s = +d.d; if (['staff', 'amkt', 'dist', 'comp'].includes(d.st)) stepAM(d.st, s); else stepBank(d.st, s); refresh(true); return; }
  if (d.amcreate !== undefined) { const r = G.createAM($('#amname').value.trim() || 'Asset Management', pnum($('#amcap').value)); if (!r.ok) { $('#m').innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return; } refresh(true); return; }
  if (d.amx) { const x = pnum($('#amamt').value); if (!x) return toast('Inserisci un importo', true); if (res(G.amTransfer(+d.amx * x))) refresh(true); return; }
  if (d.bkcreate !== undefined) { const r = G.createBank($('#bkname').value.trim() || 'Banca', pnum($('#bkcap').value), false, { dig: $('#bkdig').value === '1', sm: $('#bkdig').value === '2', ct: $('#bkct').value ? [+$('#bkct').value] : [] }); if (!r.ok) { $('#m').innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return; } refresh(true); return; }
  if (d.bkx) { const x = pnum($('#bkamt').value); if (!x) return toast('Inserisci un importo', true); if (res(G.bankInject(+d.bkx * x))) refresh(true); return; }
  if (d.copycode !== undefined) { try { navigator.clipboard.writeText(challengeCode(G.st)).then(() => toast('Codice copiato'), () => toast(challengeCode(G.st))); } catch (e) { toast(challengeCode(G.st)); } return; }
  if (d.mkreset !== undefined) { ui.sec = -1; ui.sub = -1; ui.reg = -1; ui.exc = -1; ui.fz = {}; ui.q = ''; ui.page = 1; renderMain(true); return; }
  if (d.fzreset !== undefined) { ui.fz = {}; ui.page = 1; renderMain(true); return; } if (d.frn !== undefined) { const r = G.renameFirm(($('#frn') || {}).value); toast(r.ok ? 'Nome aggiornato' : r.msg, !r.ok); if (r.ok) { saveLocal(true); refresh(true); } return; } if (d.newgame !== undefined) return newGameScreen(false); if (d.savenow !== undefined) { saveLocal(true); toast('Partita salvata'); return; } if (d.cloudload !== undefined) return loadCloud(); if (d.export !== undefined) return openExport(); if (d.help !== undefined) return openHelp();
}
document.addEventListener('click', e => {
  { const th = e.target.closest('button[data-theme]'); if (th) { const t = isDark() ? 'light' : 'dark'; try { localStorage.setItem('mv_theme', t); } catch (x) { } applyTheme(t); return; } }
  if (!G) return; const t = e.target.closest('button,[data-asset]'); if (!t || t.closest('.start') || t.closest('.toast')) return;
  if (t.matches('[data-play]')) { ui.run ? (stopRun(), saveLocal(true)) : startRun(); return; }
  if (t.matches('[data-speed]')) { ui.speed = +t.dataset.speed; document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b === t)); return; }
  if (t.dataset.adv) { stopRun(); G.advance(+t.dataset.adv); refresh(true); const ts = topSheet(); if (ts && ts.live) ts.live(); saveLocal(false); return; }
  const ts = topSheet(); if (ts && ts.ov.contains(t)) { if (ts.onAct && ts.onAct(t)) return; if (t.closest('[data-x]')) return; handle(t); return; }
  handle(t);
});
document.addEventListener('input', e => {
  const t = e.target; if (!G || !$('#main').contains(t)) return;
  if (t.id === 'q') { ui.q = t.value; ui.page = 1; clearTimeout(ui.qt); ui.qt = setTimeout(() => renderMain(true), 160); }
});
document.addEventListener('change', e => {
  const t = e.target; if (!G || !$('#main').contains(t)) return;
  if (t.id === 'nfex') { ui.nf = ui.nf || { ex: -1, f: 'all', imp: 2 }; ui.nf.ex = +t.value; renderMain(true); } else if (t.dataset && t.dataset.fz) { ui.fz = ui.fz || {}; ui.fz[t.dataset.fz] = t.value; ui.page = 1; renderMain(true); } else if (t.id === 'sort2') { ui.sort2 = t.value; ui.page = 1; renderMain(true); } else if (t.id === 'sort') { ui.sort = t.value; ui.page = 1; renderMain(true); } else if (t.id === 'sub') { ui.sub = +t.value; ui.page = 1; renderMain(true); } else if (t.id === 'sec') { ui.sec = +t.value; ui.sub = -1; ui.page = 1; renderMain(true); } else if (t.id === 'reg') { ui.reg = +t.value; ui.page = 1; renderMain(true); } else if (t.id === 'exc') { ui.exc = +t.value; ui.page = 1; renderMain(true); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && G) { stopRun(); saveLocal(true); } });
window.addEventListener('pagehide', () => { if (G) saveLocal(true); });
/* ---------- ciclo ---------- */
let acc = 0, fr = 0;
setInterval(() => {
  if (!G || !ui.run) return; acc += ui.speed * .1; let n = 0; const t0 = performance.now();
  while (acc >= 1 && !G.over && performance.now() - t0 < 70) { G.tick(); acc -= 1; n++; } if (acc > 40) acc = 0;
  if (n) { fr++; headerUpdate(); const ts = topSheet(); if (ts && ts.live) ts.live(); if (ts && ts.autoR && fr % 5 === 0) { const ac = document.activeElement; if (!(ac && ts.body.contains(ac) && /^(INPUT|SELECT|TEXTAREA)$/.test(ac.tagName)) && !ts.body.querySelector('details[open]')) { try { ts.autoR(); } catch (e) { } } } if (fr % 4 === 0 || ui.speed === 1) renderMain(false); refresh(false); if (fr % 40 === 0) saveLocal(false); }
  if (G.over) stopRun();
}, 100);
/* ---------- avvio ---------- */
async function boot() {
  buildApp(); applyTheme(); initCloud(); try { ui.hasSave = !!localStorage.getItem(KEY); } catch (e) { ui.hasSave = false; }
  if (ui.hasSave && await loadSaved()) return; newGameScreen(true);
}
boot();

document.addEventListener('keydown', e => {
  if (!G || e.metaKey || e.ctrlKey || e.altKey) return; const t = e.target; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return; const k = e.key.toLowerCase(); let b = null;
  if (k === ' ') b = $('#b-play'); else if (k === '1') b = document.querySelector('[data-speed="1"]'); else if (k === '2') b = document.querySelector('[data-speed="2"]'); else if (k === '3') b = document.querySelector('[data-speed="3"]'); else if (k === '4') b = document.querySelector('[data-speed="5"]'); else if (k === 'g') b = document.querySelector('[data-adv="1"]'); else if (k === 's') b = document.querySelector('[data-adv="5"]'); else if (k === 'm') b = document.querySelector('[data-adv="21"]');
  if (b && !b.disabled && !document.querySelector('.start:not([hidden])')) { e.preventDefault(); b.click(); }
});


;setTimeout(function(){var b=document.getElementById('boot');if(b)b.remove()},0);
