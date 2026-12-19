/* ============ Mercato Vivo — Ricerca: interfaccia ============
   Scheda "Ricerca" del Mercato: Oggi · Settori · Consigli · Rendita · Confronta, più la scheda dettagliata di ogni strumento. */
const RS0 = () => ({ tab: 'oggi', cat: 'etf', grp: 'tutti', sort: 'cons', sec: -1, exc: -1, cap: '', bond: 'corpb', typ: 'all', freq: 'all', min: 0, q: '', target: 500, prof: 'bil', A: -1, B: -1, page: 1, ipage: 1 });
const rsS = () => ui.rs || (ui.rs = RS0());
const rsStar = n => `<span style="color:var(--ac);letter-spacing:1px">${'★'.repeat(n || 0)}<span style="opacity:.28">${'☆'.repeat(5 - (n || 0))}</span></span>`;
const rsVote = sc => Math.max(1, Math.min(9.9, Math.round(100 / (1 + Math.exp(-sc * 1.5))) / 10));
const rsPct = (x, d) => x === null || x === undefined ? '–' : F.pct(x, d === undefined ? 1 : d);
const rsTone = x => x === null || x === undefined ? 'mut' : cl(x);
const rsSel = (key, lab, opts, val) => `<div><small class="mut" style="display:block;margin:0 0 3px">${lab}</small><select class="inp" data-rsel="${key}" style="height:40px">${opts.map(([v, n]) => `<option value="${esc(String(v))}"${String(val) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
const rsChip = (k, v, on, label) => `<button class="chip ${on ? 'on' : ''}" data-rs="${k}:${v}">${label}</button>`;
const rsBox = (t, b, o) => `<div class="card" ${o && o.acc ? 'style="border-color:var(--ac)"' : ''}>${t ? `<b>${t}</b>` : ''}${b}</div>`;
const rsWhy = (r, n) => `<div style="margin-top:6px;font-size:13px;line-height:1.4">${r.why.slice(0, n || 4).map(x => `<div><span class="up">✓</span> ${esc(x[0])}</div>`).join('')}${r.bad.map(x => `<div><span class="dn">⚠</span> ${esc(x[0])}</div>`).join('')}</div>`;
const rsMonthNames = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

function viewResearch() {
  const S = rsS(); const tabs = [['oggi', 'Oggi'], ...(G.p.adv ? [['cli', 'Clienti']] : []), ['sett', 'Settori'], ['cons', 'Consigli'], ['rend', 'Rendita'], ['conf', 'Confronta']]; if (S.tab === 'cli' && !G.p.adv) S.tab = 'oggi';
  let h = `<div class="card acc"><b>🔬 Centro ricerca</b><div class="note" style="margin:4px 0 0">Qui studi dove investire: schede dettagliate, consigli con i motivi, settori che salgono o rallentano e strumenti che pagano dividendi. Tutto è calcolato sui prezzi del gioco e si aggiorna ogni giorno.</div></div>`;
  if (G.st.ext < 4) h += `<div class="card"><div class="note" style="margin:0">Questa partita è iniziata prima dell'arrivo di tutti gli ETF e fondi a distribuzione${G.st.ext < 3 ? ' e degli ETF dei paesi mancanti (Grecia, Polonia, Taiwan…)' : ''}: per averli inizia una nuova partita. Il resto della Ricerca funziona uguale.</div></div>`;
  h += `<div class="seg" style="margin:10px 0">${tabs.map(([k, n]) => `<button data-rs="tab:${k}" class="${S.tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  h += ({ oggi: rsToday, cli: rsClients, sett: rsSectors, cons: rsRecs, rend: rsIncome, conf: rsCompare }[S.tab] || rsToday)();
  h += `<div class="note" style="margin:14px 0 6px;font-size:12px">I consigli valgono solo dentro il gioco: derivano dalla simulazione e non garantiscono il futuro.</div>`;
  return h;
}

/* ---- Oggi ---- */
function rsToday() {
  const w = G.w, SC = M.Res.sectors(G), S = SC.S.filter(s => s.cap > 0); let h = '';
  const world = w.funds.find(f => f.tk === 'MV1000'), wi = world ? M.Res.info(G, world.gid) : null;
  const up = S.slice().sort((a, b) => b.rs - a.rs), best = up[0], worst = up[up.length - 1];
  h += `<div class="grid2"><div class="kv"><small>Mercato azionario mondiale</small><b class="num ${rsTone(wi && wi.r3m)}">${wi ? rsPct(wi.r3m, 1) : '–'}</b><small>ultimi 3 mesi · 12 mesi ${wi ? rsPct(wi.r1y, 1) : '–'}</small></div>`
    + `<div class="kv"><small>Tassi della banca centrale</small><b class="num">${F.n2(w.pol)}%</b><small>influenzano obbligazioni e liquidità</small></div>`
    + `<div class="kv"><small>Settore più forte</small><b class="up">${esc(best.n)}</b><small>${rsPct(best.r3, 1)} in 3 mesi</small></div>`
    + `<div class="kv"><small>Settore più debole</small><b class="dn">${esc(worst.n)}</b><small>${rsPct(worst.r3, 1)} in 3 mesi</small></div></div>`;
  h += `<h3>Cosa va forte e cosa rallenta</h3><div class="card list" style="padding:2px 12px">${up.slice(0, 3).concat(up.slice(-2)).map(s => `<button class="li" data-rs="sector:${s.i}"><div class="t"><b>${esc(s.n)}</b><small style="white-space:normal">${esc(s.why)}</small></div><div class="p"><span class="tag" style="background:${s.vc > 0 ? 'var(--upb,#e3f3e8)' : s.vc < 0 ? 'var(--dnb,#f8e3e0)' : 'var(--sf2)'};color:${s.vc > 0 ? 'var(--up)' : s.vc < 0 ? 'var(--dn)' : 'var(--mut)'}">${s.v}</span><span class="num ${rsTone(s.r3)}" style="font-size:12.5px">${rsPct(s.r3, 1)}</span></div></button>`).join('')}</div>`;
  const e = M.Res.recsFunds(G, 'e', 'tutti', 'cons').slice(0, 3), a = M.Res.recsStocks(G, -1, 'cons').slice(0, 3), inc = M.Res.incomeList(G, { typ: 'etf' }).slice(0, 3);
  const row = (g, sub, why, right) => `<button class="li" data-rinfo="${g}"><div class="t"><b>${esc(w.A[g].name)}</b><small>${esc(sub)}</small><small style="white-space:normal;color:var(--ink)">✓ ${esc(why)}</small></div><div class="p">${right}</div></button>`;
  h += `<h3>ETF da studiare oggi</h3><div class="card list" style="padding:2px 12px">${e.map(r => row(r.g, r.x.kind + ' · costo ' + F.n2(r.x.ter) + '%', r.why[0] ? r.why[0][0] : 'Equilibrato per costo e rischio', `<b class="num">${rsVote(r.score).toFixed(1).replace('.', ',')}</b><span style="font-size:11px" class="mut">voto /10</span>`)).join('')}</div>`;
  h += `<h3>Azioni da studiare oggi</h3><div class="card list" style="padding:2px 12px">${a.map(r => row(r.g, M.SECT[r.r.s].n + ' · P/E ' + F.n1(r.r.pe) + ' · div. ' + F.pc(r.r.dy, 1), r.why[0] ? r.why[0][0] : 'Buon equilibrio tra prezzo e crescita', `<b class="num">${rsVote(r.score).toFixed(1).replace('.', ',')}</b><span style="font-size:11px" class="mut">voto /10</span>`)).join('')}</div>`;
  h += `<h3>Per chi cerca una rendita</h3><div class="card list" style="padding:2px 12px">${inc.map(r => `<button class="li" data-rinfo="${r.g}"><div class="t"><b>${esc(r.name)}</b><small>${esc(r.sub)} · paga ${M.Res.FREQ[r.q]}</small></div><div class="p"><b class="num up">${F.pc(r.y, 1)}</b><span style="font-size:11px" class="mut">all'anno</span></div></button>`).join('')}</div>`;
  h += `<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sp" data-rs="tab:cons">Tutti i consigli</button><button class="btn ghost sp" data-rs="tab:rend">Costruisci una rendita</button></div>`;
  return h;
}

/* ---- Settori ---- */
function rsSectors() {
  const SC = M.Res.sectors(G), S = SC.S.filter(s => s.cap > 0).sort((a, b) => b.rs - a.rs), mk = SC.mk; let h = '';
  h += `<div class="note" style="margin:0 0 8px">Mercato intero: ${rsPct(mk.r1, 1)} in 1 mese · ${rsPct(mk.r3, 1)} in 3 mesi · ${rsPct(mk.r12, 1)} in 12 mesi. Un settore è <b>in rialzo</b> se sale e non resta indietro, <b>resiste meglio</b> se perde meno del mercato, <b>in frenata o in calo</b> se resta indietro di oltre 2,5 punti. "Caro" significa P/E sopra il 20% del valore normale del settore.</div>`;
  for (const s of S) {
    const etf = M.Res.recsFunds(G, 'e', 'tutti', 'cons').filter(r => r.x.f.rule && r.x.f.rule.u === 'sec' && r.x.f.rule.v === s.i).slice(0, 1)[0];
    h += `<div class="card"><div class="row"><div class="sp"><b>${esc(s.n)}</b></div><span class="tag" style="background:${s.vc > 0 ? 'var(--upb,#e3f3e8)' : s.vc < 0 ? 'var(--dnb,#f8e3e0)' : 'var(--sf2)'};color:${s.vc > 0 ? 'var(--up)' : s.vc < 0 ? 'var(--dn)' : 'var(--mut)'}">${s.v}</span>${s.val === 'caro' ? '<span class="tag" style="margin-left:4px;background:var(--dnb,#f8e3e0);color:var(--dn)">caro</span>' : s.val === 'economico' ? '<span class="tag" style="margin-left:4px;background:var(--upb,#e3f3e8);color:var(--up)">economico</span>' : ''}</div>`
      + `<div class="row" style="gap:16px;margin-top:8px;font-size:13px">${[['1 mese', s.r1], ['3 mesi', s.r3], ['12 mesi', s.r12]].map(([l, v]) => `<span><span class="mut">${l}</span> <b class="num ${rsTone(v)}">${rsPct(v, 1)}</b></span>`).join('')}</div>`
      + `<div class="row" style="font-size:12.5px;margin-top:6px;flex-wrap:wrap;gap:2px 14px"><span>P/E mediano <b class="num">${F.n1(s.pe)}</b> <span class="mut">(normale ${F.n0(s.fair)})</span></span><span>Dividendo medio <b class="num">${F.pc(s.dy, 1)}</b></span><span class="mut">${s.cnt} società</span></div>`
      + `<div class="note" style="margin:6px 0 0">${esc(s.why)}</div>`
      + `<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sp" data-rs="stocks:${s.i}">Azioni del settore</button>${etf ? `<button class="btn ghost sp" data-rinfo="${etf.g}">ETF: ${esc(etf.x.name.replace(/ (Equal Weight|Top 25|Globale|Dividendi|Momentum|Bassa Volatilità)/, '')).slice(0, 22)}</button>` : ''}</div></div>`;
  }
  return h;
}

/* ---- Consigli ---- */
function rsExcOpts(sec) {
  const w = G.w, cn = {}; for (let g = 0; g < M.NS; g++) { if (!w.alive[g] || !G.tradable(g)) continue; if (sec >= 0 && w.sec[g] !== sec) continue; cn[w.exch[g]] = (cn[w.exch[g]] || 0) + 1; }
  return [[-1, 'Tutte le borse']].concat(M.EXCH.map((e, i) => [i, e]).filter(([i]) => cn[i] || i === +rsS().exc).map(([i, e]) => [i, e.n + ' · ' + (cn[i] || 0) + ' titoli']));
}
function rsRecs() {
  const S = rsS(); let h = `<div class="chips" style="margin-bottom:8px">${[['fav', '★ Preferiti'], ['etf', 'ETF'], ['fund', 'Fondi'], ['stock', 'Azioni'], ['bond', 'Obbligazioni']].map(([k, n]) => rsChip('cat', k, S.cat === k, n)).join('')}</div>`;
  let L = [], sels = '';
  if (S.cat === 'fav') { sels = '<div></div>'; const W = G.p.watch.filter(g => G.w.A[g]), SK = {}; const pool = (key, fn) => SK[key] || (SK[key] = fn());
    for (const g of W) { const k = M.cls(g); let r = null;
      if (k === 's') r = pool('s', () => M.Res.recsStocks(G, -1, 'cons')).find(x => x.g === g);
      else if (k === 'e' || k === 'm' || k === 'u') { const f = G.w.fundMap[g]; if (f) r = pool('f' + f.kind, () => M.Res.recsFunds(G, f.kind, 'tutti', 'cons')).find(x => x.g === g); }
      else if (k === 'b') { const bd = G.w.bonds.find(b => b.gid === g); if (bd) r = pool('b' + (bd.corp >= 0 ? 'c' : 'g'), () => M.Res.recsBonds(G, bd.corp >= 0 ? 'corpb' : 'govb', 'cons')).find(x => x.g === g); }
      if (r) L.push(r); }
    if (!L.length) sels = '<div class="note" style="margin:0">Nessun preferito analizzabile: apri la scheda di un titolo, fondo o ETF e premi ☆ Aggiungi ai preferiti. Dai preferiti potrai poi scegliere i titoli quando crei un fondo o un ETF.</div>'; }
  else if (S.cat === 'etf' || S.cat === 'fund') { sels = rsSel('grp', 'Tipo', M.Res.GRPN, S.grp) + rsSel('sort', 'Ordina per', Object.entries(M.Res.SORTN), S.sort); L = M.Res.recsFunds(G, S.cat === 'etf' ? 'e' : 'm', S.grp, S.sort); }
  else if (S.cat === 'stock') { sels = rsSel('sec', 'Settore', [[-1, 'Tutti i settori']].concat(M.SECT.map((s, i) => [i, s.n])), S.sec) + rsSel('exc', 'Borsa', rsExcOpts(+S.sec), S.exc) + rsSel('cap', 'Capitalizzazione', M.CAPB.map(b => [b[0], b[0] ? b[1] : 'Tutte']), S.cap) + rsSel('sort', 'Ordina per', [['cons', 'Consiglio del gioco'], ['r1y', 'Rendimento 12 mesi'], ['yld', 'Dividendo'], ['pe', 'P/E più basso'], ['vol', 'Meno volatili']], S.sort); L = M.Res.recsStocks(G, +S.sec, S.sort, +S.exc, S.cap); }
  else { sels = rsSel('bond', 'Tipo', [['corpb', 'Societarie'], ['govb', 'Titoli di Stato']], S.bond) + rsSel('sort', 'Ordina per', [['cons', 'Consiglio del gioco'], ['yld', 'Rendimento'], ['vol', 'Scadenza più breve']], S.sort); L = M.Res.recsBonds(G, S.bond, S.sort); }
  h += `<div class="grid2" style="margin-bottom:8px">${sels}</div>`;
  if (S.cat === 'stock' && (+S.sec >= 0 || +S.exc >= 0 || S.cap)) h += `<button class="btn ghost sm" style="margin-bottom:8px" data-rs="rsreset:stock">✕ Azzera i filtri (${(+S.sec >= 0 ? 1 : 0) + (+S.exc >= 0 ? 1 : 0) + (S.cap ? 1 : 0)} attiv${(+S.sec >= 0) + (+S.exc >= 0) + (S.cap ? 1 : 0) === 1 ? 'o' : 'i'})</button>`;
  if (S.cat !== 'fav') { h += `<input class="inp" data-rin="q2" placeholder="Cerca per nome o ticker" value="${esc(S.q2 || '')}" autocomplete="off" style="margin:0 0 8px">`; if (S.q2) { const qq = S.q2.toLowerCase(); L = L.filter(r => (G.w.A[r.g].name + ' ' + G.w.A[r.g].tk).toLowerCase().includes(qq)); } }
  const HM = rsHeldMap();
  const lim = S.page * 12; h += `<div class="note" style="margin:0 0 8px">${L.length} strumenti analizzati. Il <b>voto</b> da 1 a 10 mette insieme costi, rischio, rendimento e andamento del settore: sotto trovi i motivi.</div>`;
  h += L.slice(0, lim).map((r, i) => {
    const w = G.w, g = r.g, a = w.A[g]; let sub = '', right = '';
    if (r.x) { sub = `${r.x.kind} · ${rsStar(r.x.stars)} · costo ${F.n2(r.x.ter)}%${r.x.dist ? ' · distribuisce' : ''}`; right = `<span class="num ${rsTone(r.x.r1y === null ? r.x.ann : r.x.r1y)}">${rsPct(r.x.r1y === null ? r.x.ann : r.x.r1y, 1)}</span><span class="mut" style="font-size:11px">12 mesi</span>`; }
    else if (r.r) { sub = `${M.SECT[r.r.s].n} · P/E ${F.n1(r.r.pe)} · div. ${F.pc(r.r.dy, 1)}`; right = `<span class="num ${rsTone(r.r.r1y)}">${rsPct(r.r.r1y, 1)}</span><span class="mut" style="font-size:11px">12 mesi</span>`; }
    else { sub = `${r.b.corp >= 0 ? 'Rating ' + r.b.rat : M.CT[r.b.ct].n} · scad. ${F.n1(r.T)} anni`; right = `<span class="num up">${F.n2(r.ytm)}%</span><span class="mut" style="font-size:11px">rendimento</span>`; }
    return `<div class="card"><div class="row" style="align-items:flex-start;gap:10px"><div style="width:26px;height:26px;border-radius:50%;background:var(--sf2);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex:none">${i + 1}</div><div class="sp" style="min-width:0"><b>${esc(a.name)}</b><div class="note" style="margin:2px 0 0">${sub}</div>${HM[g] ? `<div style="margin-top:4px"><span class="tag" style="background:var(--acf);color:var(--ac)">nei portafogli di ${HM[g]} client${HM[g] === 1 ? 'e' : 'i'}</span></div>` : ''}${G.p.pos[g] ? '<div style="margin-top:4px"><span class="tag">lo possiedi</span></div>' : ''}</div><div style="text-align:right;flex:none"><b class="num" style="font-size:18px">${rsVote(r.score).toFixed(1).replace('.', ',')}</b><div class="mut" style="font-size:11px">voto /10</div></div></div>${rsWhy(r)}<div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost sp" data-rinfo="${g}">Scheda completa</button><button class="btn ghost sp" data-asset="${g}">Compra</button></div></div>`;
  }).join('');
  if (L.length > lim) h += `<button class="btn ghost blk" data-rs="more:1">Mostra altri (${L.length - lim})</button>`;
  if (!L.length) h += `<div class="card"><div class="note" style="margin:0">Nessuno strumento con questi filtri.</div></div>`;
  return h;
}

/* ---- Rendita ---- */
function rsIncome() {
  const S = rsS(), w = G.w; let h = '';
  h += `<div class="note" style="margin:0 0 8px">Le <b>azioni</b> pagano il dividendo ogni trimestre, le <b>obbligazioni</b> accreditano la cedola giorno per giorno, gli <b>ETF a distribuzione</b> staccano un dividendo mensile, trimestrale o semestrale. Gli altri ETF e fondi <b>accumulano</b>: reinvestono tutto nel prezzo e non pagano nulla. Sulla cifra incassata paghi le tasse (26% su dividendi, 12,5% sui titoli di Stato).</div>`;
  /* costruttore */
  const B = M.Res.buildIncome(G, S.target, S.prof); const pr = M.Res.PROF;
  h += `<h3>Costruisci la tua rendita</h3><div class="card"><div class="grid2" style="align-items:end"><div><small class="mut" style="display:block;margin:0 0 3px">Quanto vuoi al mese (netto)</small><input class="inp" type="number" inputmode="numeric" min="50" step="50" value="${S.target}" data-rin="target" style="height:42px"></div>${rsSel('prof', 'Stile', Object.entries(pr).map(([k, v]) => [k, v[0]]), S.prof)}</div>`;
  if (B) {
    const cash = G.p.cash, tot = B.K; const have = Math.min(1, cash / Math.max(1, tot));
    h += `<div style="margin-top:12px"><small class="mut">Capitale necessario</small><div class="hero num" style="font-size:30px">${F.big(B.K)}</div><div class="note" style="margin:0">Rendimento medio del mix <b>${F.pc(B.y, 1)}</b> lordo, <b>${F.pc(B.net, 1)}</b> netto. Per incassare ${F.big(S.target)} al mese servono ${F.big(B.K)}; tu hai ${F.big(cash)} in liquidità (${F.pc(have, 0)}).</div></div>`;
    h += `<div class="card list" style="padding:2px 12px;margin-top:10px">${B.slices.map(s => `<button class="li" data-rinfo="${s.g}"><div class="t"><b>${esc(s.name)}</b><small>${s.lab} · ${F.pc(s.w, 0)} · paga ${M.Res.FREQ[s.q]}${s.nxt ? ' · prossimo tra ' + s.nxt + ' giorni' : ''}</small></div><div class="p"><b class="num">${F.big(B.K * s.w)}</b><span class="num up" style="font-size:12.5px">${F.pc(s.y, 1)}</span></div></button>`).join('')}</div>`;
    const mnow = M.dateParts(w.dates[w.day]).m - 1; const labs = []; for (let i = 0; i < 12; i++) labs.push(rsMonthNames[(mnow + 1 + i) % 12]);
    h += `<div class="note" style="margin:10px 0 2px"><b>Incassi mese per mese</b> (netti, nei prossimi 12 mesi)</div>${bars(B.months, { h: 90 })}<div class="row" style="justify-content:space-between;font-size:10.5px;color:var(--mut);margin-top:2px">${labs.map(l => `<span>${l}</span>`).join('')}</div>`;
    h += `<div class="row" style="gap:8px;margin-top:12px"><button class="btn primary sp" data-rbuy="1" ${cash < 100 ? 'disabled' : ''}>${cash >= tot ? 'Compra il portafoglio' : 'Compra con la liquidità che hai'}</button></div><div class="note" style="margin:6px 0 0">${cash >= tot ? 'Hai abbastanza liquidità.' : 'Compra in proporzione con ' + F.big(cash * .98) + ': incasserai circa ' + F.big(S.target * have * .98) + ' al mese.'}</div>`;
  } else h += `<div class="note">Nessun ETF a distribuzione disponibile.</div>`;
  h += `</div>`;
  /* lista */
  const L = M.Res.incomeList(G, S.typ === 'az' ? S : Object.assign({}, S, { exc: -1 })), lim = S.ipage * 25;
  h += `<h3>Quanto stacca ogni strumento</h3><div class="chips" style="margin-bottom:6px">${[['all', 'Tutti'], ['etf', 'ETF'], ['az', 'Azioni'], ['ob', 'Obbligazioni']].map(([k, n]) => rsChip('typ', k, S.typ === k, n)).join('')}</div><div class="chips" style="margin-bottom:8px">${[['all', 'Ogni frequenza'], ['m', 'Mensile'], ['q', 'Trimestrale'], ['s', 'Semestrale']].map(([k, n]) => rsChip('freq', k, S.freq === k, n)).join('')}</div>`;
  h += `<div class="grid2" style="margin-bottom:8px">${S.typ === 'az' ? rsSel('exc', 'Borsa', rsExcOpts(-1), S.exc) + rsSel('cap', 'Capitalizzazione', M.CAPB.map(b => [b[0], b[0] ? b[1] : 'Tutte']), S.cap) : ''}${rsSel('min', 'Rendimento minimo', [[0, 'Qualsiasi'], [2, 'almeno 2%'], [3, 'almeno 3%'], [4, 'almeno 4%'], [5, 'almeno 5%'], [6, 'almeno 6%']], S.min)}<div><small class="mut" style="display:block;margin:0 0 3px">Cerca</small><input class="inp" data-rin="q" placeholder="nome…" value="${esc(S.q)}" style="height:40px" autocomplete="off"></div></div>`;
  h += `<div class="note" style="margin:0 0 6px">${L.length} strumenti. Sotto il rendimento vedi quanto incassi ogni anno con 10.000 €.</div>`;
  h += `<div class="card list" style="padding:2px 12px">${L.slice(0, lim).map(x => `<button class="li" data-rinfo="${x.g}"><div class="t"><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><small>${x.t === 'etf' ? 'ETF' : x.t === 'az' ? 'Azione' : 'Obbligazione'} · paga ${M.Res.FREQ[x.q]}</small></div><div class="p"><b class="num up">${F.pc(x.y, 1)}</b><span class="mut" style="font-size:11.5px">${F.big(10000 * x.y)} l'anno</span></div></button>`).join('') || '<div class="note" style="margin:8px 0">Nessuno strumento con questi filtri.</div>'}</div>`;
  if (L.length > lim) h += `<button class="btn ghost blk" data-rs="imore:1" style="margin-top:8px">Mostra altri (${L.length - lim})</button>`;
  return h;
}

/* ---- Confronta ---- */
function rsCompareOpts(sel) {
  const w = G.w; let o = `<option value="-1">Scegli uno strumento…</option>`;
  const fs = w.funds.filter(f => f.owner === 'sys' && f.kind !== 'i' && G.tradable(f.gid)).sort((a, b) => a.name.localeCompare(b.name, 'it'));
  o += `<optgroup label="ETF">${fs.filter(f => f.kind === 'e').map(f => `<option value="${f.gid}"${+sel === f.gid ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</optgroup>`;
  o += `<optgroup label="Fondi">${fs.filter(f => f.kind === 'm').map(f => `<option value="${f.gid}"${+sel === f.gid ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</optgroup>`;
  const st = M.Res.recsStocks(G, -1, 'cons').slice(0, 80).map(r => r.g).sort((a, b) => w.A[a].name.localeCompare(w.A[b].name, 'it'));
  o += `<optgroup label="Azioni (le 80 più consigliate)">${st.map(g => `<option value="${g}"${+sel === g ? ' selected' : ''}>${esc(w.A[g].name)}</option>`).join('')}</optgroup>`;
  return o;
}
function rsCmpTable(A, B) {
  const rows = [['Tipo', x => x.cat], ['Stelle', x => x.stars ? rsStar(x.stars) : '–'], ['Costo annuo', x => x.ter !== undefined ? F.n2(x.ter) + '%' : '–', x => x.ter, -1], ['Rendimento 1 mese', x => rsPct(x.r1m, 1), x => x.r1m, 1], ['Rendimento 3 mesi', x => rsPct(x.r3m, 1), x => x.r3m, 1], ['Rendimento 12 mesi', x => rsPct(x.r1y, 1), x => x.r1y, 1], ['Rendimento 3 anni (annuo)', x => rsPct(x.r3y, 1), x => x.r3y, 1],
    ['Rischio (oscillazione annua)', x => F.pc(x.vol, 0), x => x.vol, -1], ['Caduta massima', x => F.pc(x.dd, 0), x => x.dd, 1], ['Rendimento per rischio', x => F.n2(x.sh).replace('.', ','), x => x.sh, 1], ['Reddito annuo', x => x.yld > .0005 ? F.pc(x.yld, 1) : 'nessuno', x => x.yld, 1], ['Pagamento', x => M.Res.freqName(x.freq)]];
  return `<div class="card" style="padding:4px 12px"><div class="row" style="padding:6px 0;font-weight:700;font-size:13px"><span class="sp"></span><span style="width:38%;text-align:right">${esc(A.name)}</span><span style="width:38%;text-align:right">${esc(B.name)}</span></div>${rows.map(([l, f, k, dir]) => { let ca = '', cb = ''; if (k) { const a = k(A), b = k(B); if (a !== null && b !== null && a !== undefined && b !== undefined && Math.abs(a - b) > 1e-9) { const wa = (a - b) * dir > 0; ca = wa ? 'up' : ''; cb = wa ? '' : 'up'; } } return `<div class="row" style="padding:5px 0;border-top:1px solid var(--line);font-size:13px"><span class="sp mut">${l}</span><b class="num ${ca}" style="width:38%;text-align:right;font-weight:600">${f(A)}</b><b class="num ${cb}" style="width:38%;text-align:right;font-weight:600">${f(B)}</b></div>`; }).join('')}</div>`;
}
function rsVerdict(A, B) {
  const t = [];
  if (A.ter !== undefined && B.ter !== undefined) { const lo = A.ter < B.ter ? A : B, hi = lo === A ? B : A; if (Math.abs(A.ter - B.ter) > .02) t.push(lo.name + ' costa meno: ' + F.n2(lo.ter) + '% contro ' + F.n2(hi.ter) + '% l\'anno'); }
  if (A.r1y !== null && B.r1y !== null) { const w = A.r1y > B.r1y ? A : B, l = w === A ? B : A; t.push(w.name + ' ha reso di più in 12 mesi: ' + F.pct(w.r1y, 1) + ' contro ' + F.pct(l.r1y, 1)); }
  { const w = A.vol < B.vol ? A : B, l = w === A ? B : A; t.push(w.name + ' è meno rischioso: oscilla ' + F.pc(w.vol, 0) + ' contro ' + F.pc(l.vol, 0)); }
  if (A.sh !== B.sh) { const w = A.sh > B.sh ? A : B; t.push('Rapportato al rischio, rende meglio ' + w.name); }
  return t.length ? `<div class="card"><b>In sintesi</b><div style="margin-top:6px;font-size:13px;line-height:1.5">${t.map(x => `<div>• ${esc(x)}</div>`).join('')}</div></div>` : '';
}
function rsCompare() {
  const S = rsS(); let h = `<div class="note" style="margin:0 0 8px">Scegli due strumenti e confronta costi, rendimenti, rischio e reddito. In verde il migliore per ogni riga.</div>`;
  h += `<div class="grid2" style="margin-bottom:10px"><div><small class="mut" style="display:block;margin:0 0 3px">Primo</small><select class="inp" data-rsel="A" style="height:42px">${rsCompareOpts(S.A)}</select></div><div><small class="mut" style="display:block;margin:0 0 3px">Secondo</small><select class="inp" data-rsel="B" style="height:42px">${rsCompareOpts(S.B)}</select></div></div>`;
  if (S.A >= 0 && S.B >= 0 && S.A !== S.B) { const A = M.Res.info(G, +S.A), B = M.Res.info(G, +S.B); if (A && B) h += rsCmpTable(A, B) + rsVerdict(A, B) + `<div class="row" style="gap:8px"><button class="btn ghost sp" data-rinfo="${S.A}">Scheda di ${esc(A.name).slice(0, 18)}</button><button class="btn ghost sp" data-rinfo="${S.B}">Scheda di ${esc(B.name).slice(0, 18)}</button></div>`; }
  else h += `<div class="card"><div class="note" style="margin:0">Seleziona due strumenti diversi per vedere il confronto.</div></div>`;
  return h;
}

/* ---- scheda dettagliata ---- */
function openResearch(g) {
  const w = G.w; const S = { cmp: -1 };
  const sh = openSheet(esc(w.A[g].name), sh => {
    const x = M.Res.info(G, g), k = x.k, f = x.f; let h = '';
    const pos = G.p.pos[g]; const vote = (() => { const r = k === 's' ? (M.Res.recsStocks(G, -1, 'cons').find(r => r.g === g)) : f ? (M.Res.recsFunds(G, f.kind, 'tutti', 'cons').find(r => r.g === g)) : null; return r; })();
    h += `<div class="row" style="align-items:flex-start;gap:10px"><div class="sp"><div class="mut" style="font-size:12.5px">${esc(x.tk)} · ${x.cat}${x.kind ? ' · ' + esc(x.kind) : ''}</div><div style="margin-top:2px"><b class="num" style="font-size:22px">${F.px(x.P)}</b> <span class="num ${rsTone(x.r1m)}">${rsPct(x.r1m, 1)} 1M</span></div>${x.stars ? `<div style="margin-top:2px">${rsStar(x.stars)} <span class="mut" style="font-size:12px">rating</span></div>` : ''}</div>${vote ? `<div style="text-align:right"><b class="num" style="font-size:26px">${rsVote(vote.score).toFixed(1).replace('.', ',')}</b><div class="mut" style="font-size:11px">voto /10</div></div>` : ''}</div>`;
    h += `<div class="seg" style="margin:10px 0 4px">${[[63, '3M'], [126, '6M'], [252, '1A'], [756, '3A']].map(([n, l]) => `<button data-rrng="${n}" class="${(S.rng || 252) === n ? 'on' : ''}">${l}</button>`).join('')}</div><div id="r-ch"></div>`;
    h += `<h3>Rendimenti e rischio</h3><div class="grid3">${[['1 mese', rsPct(x.r1m, 1), rsTone(x.r1m)], ['3 mesi', rsPct(x.r3m, 1), rsTone(x.r3m)], ['6 mesi', rsPct(x.r6m, 1), rsTone(x.r6m)], ['12 mesi', rsPct(x.r1y, 1), rsTone(x.r1y)], ['3 anni (annuo)', rsPct(x.r3y, 1), rsTone(x.r3y)], ['5 anni (annuo)', rsPct(x.r5y, 1), rsTone(x.r5y)], ['Rischio annuo', F.pc(x.vol, 0), ''], ['Caduta massima', F.pc(x.dd, 0), 'dn'], ['Rend./rischio', F.n2(x.sh).replace('.', ','), '']].map(([l, v, c]) => `<div class="kv"><small>${l}</small><b class="num ${c}">${v}</b></div>`).join('')}</div>`;
    if (x.young) h += `<div class="note" style="margin:6px 0 0">Strumento recente: alcune finestre di rendimento non sono ancora disponibili.</div>`;
    /* reddito */
    h += `<h3>Dividendi e reddito</h3><div class="card">`;
    if (x.freq === 0) h += `<div class="row"><div class="sp"><b>Ad accumulazione</b><div class="note" style="margin:0">Non paga nulla: dividendi e cedole dei titoli in portafoglio restano dentro e fanno salire il prezzo. Reddito teorico dei titoli: ${F.pc(x.yld, 1)} l'anno.</div></div></div>`;
    else { const nx = M.Res.nextPay(w, g); h += `<div class="grid3">${[['Rendimento annuo', F.pc(x.yld, 1), 'up'], ['Frequenza', M.Res.freqName(x.freq), ''], ['Con 10.000 €', F.big(10000 * x.yld) + '/anno', '']].map(([l, v, c]) => `<div class="kv"><small>${l}</small><b class="num ${c}">${v}</b></div>`).join('')}</div>`; if (x.freq === 365) h += `<div class="note" style="margin:6px 0 0">La cedola viene accreditata sul conto giorno per giorno. Prezzo ${F.n2(x.P)} su 100 di nominale.</div>`; else if (nx !== null) h += `<div class="note" style="margin:6px 0 0">Prossimo pagamento tra circa ${nx} giorni${f && f.lastDiv ? ' · ultimo ' + F.n2(f.lastDiv) + ' € a quota' : ''}.</div>`; }
    h += `</div>`;
    /* composizione / fondamentali */
    if (f) {
      const cp = M.Res.compo(G, g); if (cp) {
        h += `<h3>Cosa c'è dentro</h3><div class="card"><div class="row" style="font-size:13px;flex-wrap:wrap;gap:2px 14px"><span>Azioni <b class="num">${F.pc(cp.eq, 0)}</b></span><span>Obbligazioni <b class="num">${F.pc(cp.bd, 0)}</b></span>${cp.cm > .005 ? `<span>Altro <b class="num">${F.pc(cp.cm, 0)}</b></span>` : ''}${cp.cash > .005 ? `<span>Liquidità <b class="num">${F.pc(cp.cash, 0)}</b></span>` : ''}<span class="mut">${cp.n} titoli</span></div>`
          + (cp.dur ? `<div class="note" style="margin:6px 0 0">Scadenza media delle obbligazioni ${F.n1(cp.dur)} anni${cp.rat ? ' · rating medio ' + cp.rat : ''}. Se i tassi salgono di 1 punto, il valore scende di circa ${F.n1(cp.dur * .85 * cp.bd)}%.</div>` : '')
          + (cp.sec.length && cp.eq > .05 ? `<div class="note" style="margin:8px 0 2px"><b>Settori</b></div>${aHBars(cp.sec.map(([n, v]) => [n, v, F.pc(v / Math.max(.01, cp.eq), 0)]), { lw: 110 })}` : '')
          + (cp.reg.length ? `<div class="note" style="margin:8px 0 2px"><b>Aree e paesi</b></div>${aHBars(cp.reg.map(([n, v]) => [n, v, F.pc(v, 0)]), { lw: 110 })}` : '')
          + `<div class="note" style="margin:8px 0 2px"><b>Prime posizioni</b></div>${cp.top.slice(0, 8).map(t => `<div class="row" style="padding:3px 0;font-size:13px"><span class="sp" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(t.name)}</span><b class="num">${F.pc(t.w, 1)}</b></div>`).join('')}</div>`;
      }
      h += `<h3>Come si confronta</h3>`; const rec = vote; if (rec) { const cs = rec.cs; h += `<div class="card"><div class="row" style="font-size:13px;flex-wrap:wrap;gap:4px 14px"><span>Categoria <b>${esc(x.kind)}</b></span><span>Costo medio <b class="num">${F.n2(cs.ter)}%</b></span><span>Rendimento medio 12M <b class="num">${rsPct(cs.r1, 1)}</b></span><span>Rischio medio <b class="num">${F.pc(cs.vol, 0)}</b></span></div></div>`; }
    } else if (k === 's') {
      const SE = M.Res.sectors(G).S[x.sec]; h += `<h3>Fondamentali</h3><div class="grid3">${[['Capitalizz.', F.big(x.cap * 1e6)], ['P/E', x.pe ? F.n1(x.pe) : '–'], ['P/E del settore', F.n1(SE.pe)], ['Crescita attesa', F.pc(x.gr, 0)], ['Settore', M.SECT[x.sec].n], ['Beta', F.n2(x.beta).replace('.', ',')]].map(([l, v]) => `<div class="kv"><small>${l}</small><b class="num">${v}</b></div>`).join('')}</div>`;
      h += `<div class="note" style="margin:6px 0 0">Il settore ${esc(M.SECT[x.sec].n.toLowerCase())} è <b>${SE.v.toLowerCase()}</b>: ${esc(SE.why)}</div>`;
    } else if (k === 'b') {
      h += `<h3>Titolo</h3><div class="grid3">${[['Rendimento', F.n2(x.ytm) + '%'], ['Cedola', F.n2(x.cpn) + '%'], ['Scadenza', F.n1(x.T) + ' anni'], ['Rating', x.gov ? M.SRAT[w.srat[x.b.ct]] : x.rat || '–'], ['Prezzo', F.n2(x.P)], ['Se i tassi +1%', '−' + F.n1(Math.max(.2, x.T * .85)) + '%']].map(([l, v]) => `<div class="kv"><small>${l}</small><b class="num">${v}</b></div>`).join('')}</div>`;
    }
    if (vote) { h += `<h3>Perché sì e perché no</h3><div class="card">${vote.why.length || vote.bad.length ? rsWhy(vote, 6) : '<div class="note" style="margin:0">Strumento nella media: nessun punto di forza o debolezza particolare.</div>'}</div>`; }
    /* confronta */
    const peers = k === 's' ? M.Res.recsStocks(G, x.sec, 'cons').slice(0, 15).filter(r => r.g !== g).map(r => r.g) : f ? M.Res.recsFunds(G, f.kind, 'tutti', 'cons').filter(r => r.x.kind === x.kind && r.g !== g).slice(0, 15).map(r => r.g) : [];
    if (peers.length) { h += `<h3>Confrontalo con</h3><select class="inp" data-rpeer="1" style="height:42px"><option value="-1">Scegli un concorrente…</option>${peers.map(p => `<option value="${p}"${+S.cmp === p ? ' selected' : ''}>${esc(w.A[p].name)}</option>`).join('')}</select>`; if (S.cmp >= 0) { const B = M.Res.info(G, +S.cmp); h += `<div style="margin-top:8px">${rsCmpTable(x, B)}${rsVerdict(x, B)}</div>`; } }
    h += `<div class="row" style="gap:8px;margin:14px 0 4px"><button class="btn primary sp" data-asset="${g}">Compra o vendi</button><button class="btn ghost sp" data-rwatch="${g}">${G.p.watch.includes(g) ? '★ Nei preferiti' : '☆ Aggiungi ai preferiti'}</button></div>${pos ? '<div class="note" style="margin:0">Lo hai già in portafoglio.</div>' : ''}`;
    return h;
  }, { wide: true, after: sh => { const el = $('#r-ch', sh.body); if (!el) return; const n = S.rng || 252, v = M.Res.series(w, g, n), dts = w.series(g, n).d; if (v.length > 2) mountChart(el, v.map(z => +z.toFixed(4)), dts.length === v.length ? dts : null, { h: 150, id: 'rch', fv: z => F.px(z), fy: z => F.px(z) }); } });
  sh.autoR = () => sh.render();
  sh.body.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.rpeer) { S.cmp = +t.value; sh.render(); } });
  sh.onAct = t => { if (t.dataset.rrng) { S.rng = +t.dataset.rrng; sh.render(); return true; } if (t.dataset.rwatch) { const i = G.p.watch.indexOf(+t.dataset.rwatch); if (i >= 0) G.p.watch.splice(i, 1); else G.p.watch.push(+t.dataset.rwatch); sh.render(); return true; } return false; };
  return sh;
}

/* ---- azioni ---- */
function rsAct(t) {
  const d = t.dataset, S = rsS();
  if (d.rinfo !== undefined) { openResearch(+d.rinfo); return true; }
  if (d.rbuy !== undefined) {
    const B = M.Res.buildIncome(G, S.target, S.prof); if (!B) return true; const cash = G.p.cash, f = Math.min(1, cash * .98 / Math.max(1, B.K)); let n = 0, spent = 0, fail = '';
    for (const s of B.slices) { const eur = B.K * s.w * f; if (eur < 50) continue; const r = G.buyEur(s.g, eur); if (r && r.ok !== false) { n++; spent += eur; } else if (r && r.msg) fail = r.msg; }
    toast(n ? 'Acquistati ' + n + ' strumenti per ' + F.big(spent) : (fail || 'Acquisto non riuscito')); refresh(true); return true;
  }
  if (d.rs === undefined) return false; const [k, v] = d.rs.split(':');
  if (k === 'tab') { S.tab = v; S.page = 1; S.ipage = 1; } else if (k === 'cat') { S.cat = v; S.page = 1; S.sort = 'cons'; if (v === 'stock') S.sec = -1; }
  else if (k === 'typ') { S.typ = v; S.ipage = 1; } else if (k === 'freq') { S.freq = v; S.ipage = 1; } else if (k === 'more') S.page++; else if (k === 'imore') S.ipage++;
  else if (k === 'sector') { S.tab = 'sett'; } else if (k === 'rsreset') { S.sec = -1; S.exc = -1; S.cap = ''; S.page = 1; } else if (k === 'hf') { S.hf = v; S.hp = 1; } else if (k === 'hmore') S.hp = (S.hp || 1) + 1; else if (k === 'hold') { openHold(+v); return true; } else if (k === 'stocks') { S.tab = 'cons'; S.cat = 'stock'; S.sec = +v; S.sort = 'cons'; S.page = 1; }
  renderMain(true); const m = $('#main'); if (m && (k === 'tab' || k === 'stocks')) m.scrollTop = 0; return true;
}
document.addEventListener('change', e => {
  const t = e.target; if (!G || !t || !t.dataset || !$('#main') || !$('#main').contains(t)) return; const S = rsS();
  if (t.dataset.rsel) { const k = t.dataset.rsel; S[k] = ['A', 'B', 'sec', 'min', 'exc'].includes(k) ? +t.value : t.value; S.page = 1; S.ipage = 1; if (k === 'grp' || k === 'cat') S.sort = 'cons'; renderMain(true); }
  else if (t.dataset.rin === 'target') { S.target = Math.max(50, Math.min(100000, Math.round(+t.value || 500))); renderMain(true); }
});
document.addEventListener('input', e => { const t = e.target; if (!G || !t || !t.dataset || (t.dataset.rin !== 'q' && t.dataset.rin !== 'q2')) return; const S = rsS(), kq = t.dataset.rin; S[kq] = t.value; S.ipage = 1; S.page = 1; clearTimeout(S.qt); S.qt = setTimeout(() => { renderMain(true); const el = document.querySelector('[data-rin="' + kq + '"]'); if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (x) { } } }, 220); });

/* ---------- diario degli eventi del mondo ---------- */
function openMacroLog() {
  openSheet('Eventi del mondo', S => {
    const w = G.w, mm = w.macro; const L = mm ? mm.hist : []; const now = G.msnap(), A = G.p.adv;
    let h = `<div class="note" style="margin-top:0">Guerre, pandemie, crisi e svolte che muovono i mercati. Per ogni evento vedi cosa ha fatto l'indice mondiale, il tuo patrimonio${A ? ', il patrimonio dei tuoi clienti e il loro umore' : ''}.</div>`;
    if (!L.length) return h + `<div class="card"><div class="note" style="margin:0">${G.st.ext >= 6 ? (w.mev === 0 ? 'In questa partita gli eventi sono disattivati.' : 'Nessun evento importante finora: il mondo è tranquillo.') : 'Questa partita è stata creata prima degli eventi del mondo: inizia una nuova partita per viverli.'}</div></div>`;
    const pc = (a, b) => b > 0 && a > 0 ? F.pct(a / b - 1, 1) : '—', cx = (a, b) => b > 0 && a > 0 ? cl(a / b - 1) : '';
    for (const e of L.slice(0, 12)) {
      const ago = w.day - e.d, s0 = e.s0 || now; const dt = M.fmtDate(w.dates[Math.min(e.d, w.dates.length - 1)]);
      const col = e.sev >= 3 ? 'dn' : e.dir > 0 ? 'up' : '';
      const mk = (lab, a, b) => `<div class="kv"><small>${lab}</small><b class="num ${cx(a, b)}">${pc(a, b)}</b></div>`;
      let rows = mk('Indice mondiale', now.px, e.px0 || s0.px);
      if (e.s60) rows += mk('Indice a 60 giorni', e.s60.px, e.px0 || s0.px);
      rows += mk('Tuo patrimonio', now.eq, s0.eq);
      if (A && s0.aum) rows += mk('Patrimonio clienti', now.aum, s0.aum);
      if (A && s0.n) rows += `<div class="kv"><small>Umore dei clienti</small><b class="num ${now.sat - s0.sat >= 0 ? 'up' : 'dn'}">${now.sat - s0.sat >= 0 ? '+' : '−'}${Math.abs(now.sat - s0.sat).toFixed(1).replace('.', ',')}</b></div>`;
      const rq = A && A.msgs ? A.msgs.filter(m => m.key === 'macro' && m.kind === 'req' && m.d >= e.d && m.d <= e.d + 120).length : 0;
      h += `<div class="card"><div class="row"><b class="sp ${col}">${esc(e.n)}</b><small class="mut">${esc(dt)} · ${ago} giorni fa</small></div><div class="note" style="margin:3px 0 8px">${esc(e.head)}</div><div class="grid2">${rows}</div>${rq ? `<div class="note" style="margin:8px 0 0">${rq} clienti ti hanno scritto per questo evento.</div>` : ''}</div>`;
    }
    return h;
  });
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-mac]') : null; if (t) { e.preventDefault(); openMacroLog(); } });

