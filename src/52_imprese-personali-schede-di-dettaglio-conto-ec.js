/* ============ Imprese personali: schede di dettaglio (conto economico, bilancio, mercato, persone, valutazione, storico) ============ */
const coTab = {};
const coOpen = { pl: true, hi: true };
function coAcc(k, t, sub, body) {
  return `<button class="card" data-coo="${k}" style="width:100%;text-align:left;display:flex;gap:8px;align-items:center;margin-top:8px"><b class="sp">${t}</b><span class="note" style="margin:0">${sub || ''}</span><span style="font-size:16px">${coOpen[k] ? '▾' : '▸'}</span></button>${coOpen[k] ? body : ''}`;
}
function coRow(l, v, o) { o = o || {}; return `<div class="row" style="padding:5px 0;${o.top ? 'border-top:1px solid var(--bd);margin-top:3px;' : ''}"><span class="sp${o.sub ? ' note' : ''}" style="${o.b ? 'font-weight:700;' : ''}${o.sub ? 'padding-left:10px;margin:0;' : ''}">${l}</span>${o.pct !== undefined ? `<small class="mut num" style="margin-right:10px">${o.pct}</small>` : ''}<span class="num ${o.c || ''}" style="${o.b ? 'font-weight:700' : ''}">${v}</span></div>`; }
function coMkt(c, m) { const T = M.CTYPES[c.type], w = G.w, ev = c.ev || {}; return T.mkt * (1 + .65 * (c.sites - 1)) * w.demand * (1 + (ev.demand || 0)); }

const T0 = c => M.CTYPES[c.type];
function coPL(c, m) {
  const r = m.rev, pc = x => r > 0 ? F.pc(x / r, 0) : '—';
  return `<div class="card">${coRow('Ricavi', eur(m.rev), { b: 1 })}${coRow(T0(c).vcn || 'Costo del venduto', '−' + eur(m.varc), { sub: 1, pct: pc(m.varc) })}${coRow('Personale', '−' + eur(m.sal), { sub: 1, pct: pc(m.sal) })}${coRow('Affitti sedi', '−' + eur(m.rent), { sub: 1, pct: pc(m.rent) })}${coRow('Amministrazione' + (c.ceo ? ' e AD' : ''), '−' + eur(m.admin), { sub: 1, pct: pc(m.admin) })}${coRow('Marketing', '−' + eur(c.mkt), { sub: 1, pct: pc(c.mkt) })}${coRow('Ricerca e sviluppo', '−' + eur(c.rnd), { sub: 1, pct: pc(c.rnd) })}${coRow('EBITDA', eur(m.ebitda), { b: 1, top: 1, c: cl(m.ebitda), pct: pc(m.ebitda) })}${coRow('Ammortamenti', '−' + eur(m.dep), { sub: 1 })}${coRow('Interessi sul debito', '−' + eur(m.interest), { sub: 1 })}${coRow('Imposte', '−' + eur(m.tax), { sub: 1 })}${coRow('Utile netto', eur(m.net), { b: 1, top: 1, c: cl(m.net), pct: pc(m.net) })}${coRow('Flusso di cassa', eur(m.cf), { c: cl(m.cf) })}<div class="note">Valori mensili stimati sulla situazione di oggi. Il costo del venduto cresce con le vendite; personale, affitti, marketing e ricerca sono costi fissi che paghi anche se la domanda cala.</div></div>`;
}
function coBS(c, m) {
  const T = M.CTYPES[c.type], eq = G.companyEquity(c), pf = G.pfValue ? G.pfValue(c) : 0, ch = G.childEq ? G.childEq(c) : 0, eb = c.ebA || m.ebitda * 12;
  const lev = eb > 0 ? c.debt / eb : (c.debt > 0 ? Infinity : 0), cov = m.interest > 0 ? m.ebitda / m.interest : Infinity;
  const burn = m.cf < 0 ? c.cash / -m.cf : Infinity;
  return `<div class="card">${coRow('Cassa', eur(c.cash), { c: c.cash < 0 ? 'dn' : '' })}${coRow('Impianti e immobilizzazioni (valore a libro)', eur(c.book))}${pf ? coRow('Titoli in portafoglio', eur(pf)) : ''}${ch ? coRow('Partecipazioni', eur(ch)) : ''}${coRow('Debito', '−' + eur(c.debt), { c: c.debt > 0 ? 'dn' : '' })}${coRow('Valore stimato dell\'impresa', eur(eq), { b: 1, top: 1 })}${coRow('Debito / EBITDA annuo', isFinite(lev) ? F.n1(lev) + '×' : (c.debt > 0 ? 'n.d.' : '—'), { c: lev > 4 ? 'dn' : '' })}${coRow('Copertura degli interessi', isFinite(cov) ? F.n1(cov) + '×' : '—', { c: cov < 2 ? 'dn' : '' })}${coRow('Autonomia di cassa', isFinite(burn) ? F.n1(burn) + ' mesi' : 'flusso positivo', { c: burn < 4 ? 'dn' : '' })}<div class="note">${lev > 4 ? 'Debito alto rispetto agli utili: la banca può alzarti lo spread.' : c.cash < 0 ? 'Cassa negativa: paghi interessi alti, versa capitale o prendi un prestito.' : burn < 4 ? 'La cassa si esaurisce in pochi mesi: riduci i costi o versa capitale.' : 'Struttura finanziaria equilibrata.'}</div></div>`;
}
/* quota di mercato: con i concorrenti veri (partite nuove) è la fetta dei clienti della zona che scelgono te */
function coQuota(c, m) { if (m.rvd) return G.rvQuota(m); const k = coMkt(c, m); return k > 0 ? (m.home ? m.home.units : m.units) / k : 0; }
function coMarket(c, m) {
  const T = M.CTYPES[c.type], ms = coMkt(c, m), share = coQuota(c, m), pr = c.price / m.refP - 1, rpc = c.emp > 0 ? m.rev / c.emp : 0;
  return `<div class="grid3">${kvh('Clienti / vendite al mese', F.n0(m.units) + ' ' + T.u)}${kvh('Domanda stimata', F.n0(m.demand))}${kvh('Capacità', F.n0(m.cap))}${kvh('Mercato della zona', F.n0(ms))}${kvh('Quota di mercato', F.pc(share, 1))}${kvh('Attrattività', F.n2(m.attract))}${kvh('Prezzo vs mercato', (pr >= 0 ? '+' : '') + F.pc(pr, 0), pr > .15 ? 'dn' : '')}${kvh('Qualità', Math.round(c.quality) + '/100')}${kvh('Brand', Math.round(c.brand) + '/100')}</div><div class="note">${m.util > .98 ? 'Domanda oltre la capacità: stai rinunciando a clienti. Assumi, automatizza o apri una sede.' : m.util < .55 ? 'Capacità inutilizzata: abbassa il prezzo, spingi marketing o riduci il personale.' : 'Capacità e domanda sono ben allineate.'} ${pr > .15 ? 'Il prezzo è molto sopra il mercato: la domanda cala in modo rapido.' : pr < -.15 ? 'Prezzo molto sotto il mercato: potresti guadagnare di più alzandolo un po\'.' : ''} Ricavi per dipendente: ${eur(rpc)} al mese.</div>`;
}
function coPeople(c, m) {
  const T = M.CTYPES[c.type], sal = c.emp * T.sal * G.w.cpi;
  return `<div class="grid3">${kvh(T.en || 'Dipendenti', c.emp)}${kvh('Sedi', c.sites + '/100')}${kvh('Automazione', c.auto + '/5')}${kvh('Costo medio mensile', eur(T.sal * G.w.cpi))}${kvh('Costo del personale', eur(sal))}${kvh('Produttività', F.n0(T.prod * (1 + .22 * c.auto)) + ' ' + T.u + '/dip.')}</div>${c.ceo ? `<div class="note">Amministratore delegato: <b>${esc(c.ceo.n)}</b> · competenza ${Math.round(c.ceo.q)}/100 · compenso ${eur(c.ceo.sal)}/mese · in carica da ${Math.max(0, Math.round((G.w.day - c.ceo.d0) / 21))} mesi.</div>` : `<div class="note">Nessun amministratore delegato: la gestione dipende solo da te.</div>`}${typeof pplHtml === 'function' ? pplHtml(c) : ''}`;
}
function coValue(c, m) {
  const mult = G.companyMult(c), eb = c.ebA || m.ebitda * 12, eq = G.companyEquity(c), inv = c.invested || 0, age = Math.max(1, (G.w.day - c.born) / 252);
  const net12 = c.hist.slice(-12).reduce((a, x) => a + x.net, 0), tot = c.hist.reduce((a, x) => a + x.net, 0);
  const roi = inv > 0 ? (eq - inv) / inv : null, cagr = inv > 0 && eq > 0 ? Math.pow(eq / inv, 1 / age) - 1 : null;
  return `<div class="grid3">${kvh('EBITDA annuo', F.big(eb), cl(eb))}${kvh('Multiplo usato', F.n1(mult) + '×')}${kvh('Valore stimato', F.big(eq))}${kvh('Capitale investito', inv ? F.big(inv) : '—')}${kvh('Guadagno complessivo', roi === null ? '—' : (roi >= 0 ? '+' : '') + F.pc(roi, 0), roi === null ? '' : cl(roi))}${kvh('Rendimento annuo', cagr === null ? '—' : (cagr >= 0 ? '+' : '') + F.pc(cagr, 1), cagr === null ? '' : cl(cagr))}${kvh('Utile ultimi 12 mesi', F.big(net12), cl(net12))}${kvh('Utile dalla fondazione', F.big(tot), cl(tot))}${kvh('Età', age < 1 ? Math.round(age * 12) + ' mesi' : F.n1(age) + ' anni')}</div><div class="note">Il valore è l'EBITDA annuo per il multiplo del settore, meno il debito più la cassa. Per far salire il valore: aumenta ricavi e margini, riduci il debito, tieni alta la qualità.</div>`;
}
const coH = {}, coC = {};
function lineChart(ser, o) {
  o = o || {}; const W = 600, H = o.h || 150, L = 46, R = 10, Tp = 10, B = 20, n = Math.max(...ser.map(z => z.v.length)); if (n < 2) return '';
  let lo = Infinity, hi = -Infinity; for (const z of ser) for (const x of z.v) { if (x < lo) lo = x; if (x > hi) hi = x; }
  if (o.min !== undefined) lo = Math.min(lo, o.min); if (o.max !== undefined) hi = Math.max(hi, o.max); if (o.zero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
  if (hi - lo < 1e-9) { hi += 1; lo -= 1; } const pad = (hi - lo) * .06; if (o.min === undefined) lo -= pad; if (o.max === undefined) hi += pad;
  const fm = o.fmt || (v => F.big(v)), X = i => L + (W - L - R) * i / (n - 1), Y = v => Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo));
  let s = `<svg class="chart" style="height:${H}px;width:100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img">`;
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3, y = Y(v); s += `<line x1="${L}" x2="${W - R}" y1="${y}" y2="${y}" stroke="var(--mut)" stroke-opacity=".22" stroke-width="1" vector-effect="non-scaling-stroke"/><text x="${L - 5}" y="${y + 3.5}" text-anchor="end" font-size="11" fill="var(--mut)">${fm(v)}</text>`; }
  if (lo < 0 && hi > 0) s += `<line x1="${L}" x2="${W - R}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--fg,currentColor)" stroke-opacity=".5" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  s += `<text x="${L}" y="${H - 5}" font-size="11" fill="var(--mut)">−${n - 1} mesi</text><text x="${W - R}" y="${H - 5}" text-anchor="end" font-size="11" fill="var(--mut)">ora</text>`;
  ser.forEach((z, j) => { const pts = z.v.map((v, i) => `${X(i + n - z.v.length).toFixed(1)},${Y(v).toFixed(1)}`); const col = z.c || 'var(--ac)';
    if (z.fill) s += `<polygon points="${X(n - z.v.length)},${Y(Math.max(lo, Math.min(hi, 0)))} ${pts.join(' ')} ${X(n - 1)},${Y(Math.max(lo, Math.min(hi, 0)))}" fill="${col}" fill-opacity=".14"/>`;
    s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"${z.dash ? ' stroke-dasharray="6 4"' : ''}/>`;
    const lx = X(n - 1), ly = Y(z.v[z.v.length - 1]); s += `<circle cx="${lx}" cy="${ly}" r="3.6" fill="${col}"/>`; });
  return s + '</svg>';
}
function coLeg(ser, fm) { return `<div class="note" style="margin:2px 0 8px;display:flex;flex-wrap:wrap;gap:4px 14px">${ser.map(z => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${z.c || 'var(--ac)'};margin-right:5px;vertical-align:-1px"></i>${z.n} <b class="num">${(fm || F.big)(z.v[z.v.length - 1])}</b></span>`).join('')}</div>`; }
function coChart(title, ser, o) { o = o || {}; return `<div class="card" style="margin-bottom:8px"><small class="mut" style="letter-spacing:.06em">${title}</small>${coLeg(ser, o.fmt)}${lineChart(ser, o)}${o.note ? `<div class="note" style="margin:4px 0 0">${o.note}</div>` : ''}</div>`; }
function coHistory(c) {
  const all = c.hist; if (all.length < 2) return '<div class="note">Servono almeno due mesi di storico per mostrare i grafici.</div>';
  const rg = Math.min(coH[c.id] || 24, 60), h = all.slice(-rg), AC = 'var(--ac)', UP = 'var(--up)', DN = 'var(--dn)', AM = '#d9962b', BL = '#6b8ef5', VI = '#a07be0', pc0 = v => Math.round(v) + '%', n1 = v => F.n1 ? F.n1(v) : v.toFixed(1);
  let s = `<div class="seg" style="margin-bottom:10px">${[6, 12, 24, 60].map(k => `<button data-cho="${k}" class="${rg === k ? 'on' : ''}">${k < 12 ? k + ' mesi' : k === 60 ? '5 anni' : k / 12 + (k === 12 ? ' anno' : ' anni')}</button>`).join('')}</div>`;
  const rev = h.map(x => x.rev), eb = h.map(x => x.eb), nt = h.map(x => x.net), tot = nt.reduce((a, x) => a + x, 0), r0 = rev[0] || 0, r1 = rev[rev.length - 1], mg = rev.reduce((a, x) => a + x, 0) > 0 ? eb.reduce((a, x) => a + x, 0) / rev.reduce((a, x) => a + x, 0) : 0;
  s += `<div class="grid3" style="margin-bottom:10px">${kvh('Ricavi nel periodo', F.big(rev.reduce((a, x) => a + x, 0)))}${kvh('Utile netto cumulato', F.big(tot), cl(tot))}${kvh('Margine EBITDA medio', F.pc(mg, 0), cl(mg))}${kvh('Crescita ricavi', r0 > 0 ? (r1 / r0 - 1 >= 0 ? '+' : '') + F.pc(r1 / r0 - 1, 0) : '—', r0 > 0 ? cl(r1 / r0 - 1) : '')}${kvh('Mesi in utile', nt.filter(x => x > 0).length + '/' + nt.length)}${kvh('Cassa attuale', F.big(c.cash), c.cash < 0 ? 'dn' : '')}</div>`;
  s += coChart('RICAVI, EBITDA E UTILE NETTO (MENSILI)', [{ n: 'Ricavi', v: rev, c: AC, fill: 1 }, { n: 'EBITDA', v: eb, c: AM }, { n: 'Utile', v: nt, c: UP }], { zero: 1 });
  s += coChart('CASSA E DEBITO', [{ n: 'Cassa', v: h.map(x => x.cash), c: UP, fill: 1 }, { n: 'Debito', v: h.map(x => x.debt || 0), c: DN }], { zero: 1 });
  if (h.some(x => x.dem !== undefined)) s += coChart('DOMANDA E CAPACITÀ (' + M.CTYPES[c.type].u.toUpperCase() + ' AL MESE)', [{ n: 'Domanda', v: h.map(x => x.dem || 0), c: BL }, { n: 'Capacità', v: h.map(x => x.cap || 0), c: AM, dash: 1 }], { fmt: v => F.n0(v), zero: 1, note: 'Quando la domanda supera la capacità perdi vendite: assumi, automatizza o apri sedi. Quando è molto sotto, paghi personale che non serve.' });
  s += coChart('UTILIZZO DELLA CAPACITÀ', [{ n: 'Utilizzo', v: h.map(x => (x.util || 0) * 100), c: AC, fill: 1 }], { fmt: pc0, min: 0, max: 100 });
  s += coChart('QUALITÀ E BRAND', [{ n: 'Qualità', v: h.map(x => x.q || 0), c: VI }, { n: 'Brand', v: h.map(x => x.b || 0), c: AM }], { fmt: v => Math.round(v), min: 0, max: 100 });
  s += coChart('PREZZO PRATICATO', [{ n: 'Prezzo', v: h.map(x => x.price), c: AC }], { fmt: v => F.n2(v) });
  s += coChart('PERSONALE E SEDI', [{ n: M.CTYPES[c.type].en || 'Dipendenti', v: h.map(x => x.emp || 0), c: BL, fill: 1 }, { n: 'Sedi proprie', v: h.map(x => x.sites || 1), c: AM }], { fmt: v => F.n0(v), zero: 1 });
  if (h.some(x => x.fr > 0)) s += coChart('FRANCHISING: AFFILIATI E ROYALTY', [{ n: 'Affiliati', v: h.map(x => x.fr || 0), c: VI }, { n: 'Royalty/mese', v: h.map(x => x.roy || 0), c: UP }], { fmt: v => v >= 1000 ? F.big(v) : F.n0(v), zero: 1 });
  const best = h.reduce((a, x) => x.net > a.net ? x : a, h[0]), worst = h.reduce((a, x) => x.net < a.net ? x : a, h[0]);
  return s + `<div class="note">Mese migliore: ${eur(best.net)} di utile · peggiore: ${eur(worst.net)}.</div>`;
}
function coLog(c) {
  const L = (c.log || []).slice().reverse(); if (!L.length && !c.lastEv) return '<div class="note">Nessun evento finora: ogni tanto scioperi, cause, recensioni virali, rincari o bandi pubblici cambiano la vita dell\'impresa.</div>';
  const rows = L.length ? L : [{ d: G.w.day, t: c.lastEv }];
  return `<div class="card list" style="padding:2px 12px">${rows.map(x => `<div class="li"><div class="t"><b style="font-weight:600">${esc(x.t)}</b><small>${esc(G.w.dates[x.d] || '')}</small></div></div>`).join('')}</div>`;
}
function coAdvice(c, m) {
  const A = [], T = M.CTYPES[c.type], eb = c.ebA || m.ebitda * 12;
  if (c.cash < 0) A.push('Cassa negativa: gli interessi sullo scoperto sono alti, rimedia subito.');
  else if (m.cf < 0 && c.cash / -m.cf < 6) A.push('Il flusso di cassa è negativo e la cassa basta per meno di 6 mesi.');
  if (eb > 0 && c.debt > 4 * eb) A.push('Il debito supera 4 volte l\'EBITDA: rimborsane una parte appena puoi.');
  if (m.util < .55) A.push('Capacità sfruttata poco: prima di assumere spingi il marketing o ribassa un po\' il prezzo.');
  if (c.quality < 45 && c.rnd < .02 * T.mkt * T.refP / 100) A.push('La qualità è bassa e la ricerca quasi ferma: aumentare la ricerca la migliora lentamente.');
  if (!c.ceo && c.sites > 2) A.push('Con più sedi serve un amministratore delegato che ti aiuti nella gestione.');
  const B = G.coBest(c).slice(0, 6), aut = c.ceo && c.ceo.aut; let h = A.length ? `<div class="card">${A.map(x => `<div class="note" style="margin:6px 0">• ${x}</div>`).join('')}</div>` : '';
  if (!B.length) return h + `<div class="card"><div class="note" style="margin:6px 0">Nessuna mossa migliora i conti in modo chiaro: la società è già ben regolata. Continua a seguire prezzo, capacità e cassa.</div></div>`;
  h += `<div class="card" style="padding:4px 12px">${B.map(x => `<div class="row" style="gap:10px;padding:10px 0;border-bottom:1px solid var(--bd)"><div class="sp" style="min-width:0"><b>${esc(x.t)}</b><div class="note" style="margin:2px 0 0">${esc(x.d)}.${x.cost > 0 ? ' Costa ' + eur(x.cost) + ', rientro in circa ' + Math.max(1, Math.round(x.pb)) + ' mesi.' : ''}${x.ok ? '' : ' <span class="dn">La cassa non basta.</span>'}</div></div><div style="text-align:right"><b class="num up" style="white-space:nowrap">+${eur(x.gain)}</b><div class="note" style="margin:0 0 4px">al mese</div><button class="btn ghost sm" data-cad="${x.k}" data-c="${c.id}" ${x.ok ? '' : 'disabled'}>Fallo</button></div></div>`).join('')}</div>`;
  return h + `<div class="note">Stime fatte con i conti di oggi, una mossa alla volta e prima delle tasse: gli effetti non si sommano.${aut ? ' Il tuo AD autonomo decide già da solo: se cambi tu, può correggere il mese dopo.' : ''}</div>`;
}
function coPlus(c) {
  const m = c.m || G.companyMetrics(c);
  return `<h3>Analisi dell'impresa</h3>` + coAcc('pl', 'Conto economico', 'mensile', coPL(c, m)) + coAcc('bs', 'Situazione patrimoniale', F.big(G.companyEquity(c)), coBS(c, m)) + coAcc('mk', 'Mercato e clienti', 'quota ' + F.pc(coQuota(c, m), 1), coMarket(c, m)) + coAcc('pe', 'Persone e organizzazione', c.emp + ' dip.', coPeople(c, m)) + (typeof strHtml === 'function' && G.strOn && G.strOn() ? coAcc('sp', 'Strategia e prodotti', (1 + G.strFx(c).ln) + (G.strFx(c).ln ? ' linee' : ' linea'), coOpen.sp ? strHtml(c) : '') : '') + (typeof riskHtml === 'function' && G.riskOn && G.riskOn() ? coAcc('rk', 'Rischi e protezione', coOpen.rk ? (G.riskScore(c).tot < 35 ? 'basso' : G.riskScore(c).tot < 60 ? 'medio' : 'alto') : '', coOpen.rk ? riskHtml(c) : '') : '') + coAcc('va', 'Valutazione e rendimento', '', coValue(c, m)) + (typeof coAnnualHtml === 'function' ? coAcc('an', 'Bilanci annuali', (c.exs ? c.exs.length : 0) + ' chiusi', coOpen.an ? coAnnualHtml(c) : '') + coAcc('pr', 'Confronto con le quotate', '', coOpen.pr ? coPeersHtml(c) : '') + coAcc('wi', 'Simulatore «e se…?»', '', coOpen.wi ? coWhatIfHtml(c) : '') : '') + coAcc('hi', 'Storico', c.hist.length + ' mesi', coHistory(c)) + coAcc('lg', 'Eventi', '', coLog(c)) + coAcc('ad', 'Cosa conviene fare', '', coOpen.ad ? coAdvice(c, m) : '');
}

/* ---- posizionamento, qualità e brand scelti dal giocatore ---- */
const coT = {};
function coQB(c) {
  const T = M.CTYPES[c.type], w = G.w, PO = G.coPos(c), t = coT[c.id] = coT[c.id] || { q: Math.round(c.quality), b: Math.round(c.brand) };
  const qb = G.coReqBudget(c, 'q', t.q), bb = G.coReqBudget(c, 'b', t.b), mq = Math.round(Math.log(.5) / Math.log(.92)), mb = Math.round(Math.log(.5) / Math.log(.94));
  let h = `<h3>Posizionamento, qualità e brand</h3><div class="card"><div class="seg" style="margin-bottom:6px">${M.COPOS.map((p, i) => `<button data-cpos="${i}" class="${(c.pos === undefined ? 1 : c.pos) === i ? 'on' : ''}">${p.n}</button>`).join('')}</div><div class="note" style="margin-top:0">${PO.d}. Cambiando posizionamento il prezzo si adegua da solo: poi rifinisci tu. Costi variabili ×${F.n2(PO.vc)}, prezzo di riferimento ×${F.n2(PO.pm)}, mercato raggiungibile ×${F.n2(PO.sz)}.</div>`;
  h += `<label class="f">Obiettivo di qualità: <b>${t.q}</b> <span class="mut">(ora ${Math.round(c.quality)})</span></label><input type="range" data-cq min="30" max="92" value="${t.q}"><div class="note" style="margin-top:2px">Serve ${eur(qb)}/mese di ricerca e sviluppo (ora ${eur(c.rnd)}). Metà strada in circa ${mq} mesi.</div><button class="btn ghost sm blk" data-cqa="1">Imposta ricerca a ${eur(qb)}/mese</button>`;
  h += `<label class="f">Obiettivo di brand: <b>${t.b}</b> <span class="mut">(ora ${Math.round(c.brand)})</span></label><input type="range" data-cb min="8" max="90" value="${t.b}"><div class="note" style="margin-top:2px">Serve ${eur(bb)}/mese di marketing (ora ${eur(c.mkt)}). Metà strada in circa ${mb} mesi.</div><button class="btn ghost sm blk" data-cba="1">Imposta marketing a ${eur(bb)}/mese</button>`;
  return h + `<div class="note">Qualità e brand non cambiano di colpo: si avvicinano ogni mese all'obiettivo finanziato. Una qualità alta sostiene prezzo e domanda, ma costa ricerca ogni mese.</div></div>`;
}

/* ---- sedi e franchising ---- */
function coFran(c) {
  const T = M.CTYPES[c.type], o = G.frOutlet(c), m = c.m || G.companyMetrics(c), fr = c.fr || 0, tg = c.frT || 0, rate = c.frR || .06, per = o.rev / (1 + fr / 60);
  let h = `<h3>Sedi e franchising</h3><div class="card"><div class="grid3">${kvh('Sedi proprie', c.sites + '/100')}${kvh('Affiliati', fr + ' / ' + tg)}${kvh('Royalty al mese', eur(m.roy || 0), (m.roy || 0) > 0 ? 'up' : '')}${kvh('Ricavi per affiliato', eur(per))}${kvh('Margine affiliato', F.pc(o.fm, 0), cl(o.fm))}${kvh('Quota di ingresso', eur(o.fee))}</div>`;
  h += `<label class="f" style="margin-top:10px">Obiettivo di affiliati (massimo ${o.cap} con il brand attuale)</label><div class="seg">${[-10, -1, 1, 10, 25].map(k => `<button data-frt="${k}">${k > 0 ? '+' : '−'}${Math.abs(k)}</button>`).join('')}</div>`;
  h += `<label class="f" style="margin-top:10px">Royalty sui ricavi degli affiliati: <b>${F.pc(rate, 0)}</b></label><div class="seg">${[3, 5, 6, 8, 10, 12].map(k => `<button data-frr="${k}" class="${Math.round(rate * 100) === k ? 'on' : ''}">${k}%</button>`).join('')}</div>`;
  const W = []; if (c.brand < 12) W.push('Serve un brand di almeno 12 per attrarre i primi affiliati.'); if (o.fm <= 0) W.push('Con questa royalty gli affiliati non hanno margine: se ne vanno.'); if (fr > 0) W.push('Costo di assistenza agli affiliati: ' + eur(m.frSup || 0) + ' al mese; ogni affiliato riduce un po\' la qualità percepita e complica la gestione' + (c.ceo ? '.' : ': con molti affiliati serve un amministratore delegato.')); if (m.cxl > .05) W.push('La complessità di sedi e affiliati aumenta personale e affitti del ' + F.pc(m.cxl, 0) + (c.ceo ? ' (ridotto dal tuo AD).' : '.'));
  h += `<div class="note">Gli affiliati pagano una quota d'ingresso e una royalty sui loro ricavi, senza che tu investa in nuove sedi. Più brand e qualità hai, più affiliati puoi avere. Ogni sede propria in più rende meno della precedente (mercato in parte già servito).${W.map(x => '<br>• ' + x).join('')}</div></div>`;
  return h;
}
/* ---- vista per sede ed eventi ---- */
function coSiteHtml(c) {
  if (!G.coSiteView) return ''; const V = G.coSiteView(c), ev = c.ev || {}, EV = [['strike', 'Sciopero'], ['viral', 'Recensione virale'], ['sup', 'Rincaro materie prime'], ['rival', 'Concorrente vicino'], ['wage', 'Salari in aumento'], ['brk', 'Guasto agli impianti']].filter(x => ev[x[0]] > 0);
  let h = `<h3>Per sede</h3><div class="card"><div class="grid3">${kvh('Sedi proprie', String(V.n))}${kvh('Ricavi/sede', eur(V.rev))}${kvh('EBITDA/sede', eur(V.ebitda), cl(V.ebitda))}${kvh('Margine', F.pc(V.margin, 0), cl(V.margin))}${kvh('Addetti/sede', V.emp.toFixed(1))}${kvh('Nuova sede', eur(V.cost))}</div>`;
  h += `<div class="row" style="margin-top:8px"><span class="sp">Rientro di una nuova sede</span><b class="num">${V.pb === null ? 'non stimabile' : V.pb > 120 ? 'oltre 10 anni' : V.pb < 12 ? Math.round(V.pb) + ' mesi' : F.n1(V.pb / 12) + ' anni'}</b></div><div class="note" style="margin:4px 0 0">${V.tip}</div>`;
  if (EV.length || c.lastEv) h += `<div class="note" style="margin-top:6px">${EV.length ? '<b>In corso</b>: ' + EV.map(x => x[1] + ' (' + ev[x[0]] + ' ' + (ev[x[0]] > 1 ? 'mesi' : 'mese') + ')').join(', ') + '.<br>' : ''}${c.lastEv ? '<b>Ultimo evento</b>: ' + esc(c.lastEv) : ''}</div>`; if (c.rmp > .3) h += `<div class="note" style="margin-top:6px">Hai sedi aperte da poco: ci mettono circa un anno ad arrivare a regime.</div>`;
  return h + '</div>';
}
function coLeversHtml(c) {
  if (!G.coSet) return ''; const sup = c.sup || 0;
  let h = `<h3>Fornitori e turni</h3><div class="card"><div class="note" style="margin:0 0 6px">Fornitori: ${M.CO_SUP[sup][1]}.</div><div class="seg">${M.CO_SUP.map((x, i) => `<button data-cset="sup:${i}" class="${sup === i ? 'on' : ''}">${x[0]}</button>`).join('')}</div>`;
  h += `<div class="row" style="margin-top:10px"><span class="sp">Turni estesi <small class="mut">capacità +15%, stipendi +10%</small></span><button class="btn ${c.hrs ? '' : 'ghost'} sm" data-cset="hrs:${c.hrs ? 0 : 1}">${c.hrs ? 'Attivi' : 'Spenti'}</button></div></div>`;
  return h;
}
/* società guidata da un AD che ha lasciato da meno di due anni: nessuno decide più prezzi e personale */
function coNoCeo(c) { return !c.ceo && !c.hired && !c.of && (c.log || []).some(x => /^AD: /.test(x.t) && G.w.day - x.d < 504); }
/* ---- amministratore delegato: personalità e autonomia ---- */
function coCeo(c) {
  const T = M.CTYPES[c.type], ce = c.ceo, st = coC[c.id] = coC[c.id] || { p: 0, t: 1, a: 1 }, m = c.m || G.companyMetrics(c);
  let h = `<h3>Amministratore delegato</h3><div class="card">`;
  if (ce) {
    const P = M.CEOP[ce.p || 0];
    h += `<div class="grid3">${kvh('Nome', esc(ce.n))}${kvh('Personalità', P.n)}${kvh('Abilità', Math.round(ce.q) + '/100')}${kvh('Compenso', eur(ce.sal) + '/mese')}${kvh('Gestione', ce.aut ? 'Autonomia totale' : 'Consulente')}${kvh('In carica da', Math.max(0, Math.round((G.w.day - ce.d0) / 21)) + ' mesi')}</div><div class="note">${esc(P.d)}</div>`;
    { const V = G.ceoValue ? G.ceoValue(c) : null; if (V) h += `<div class="card" style="margin:8px 0"><div class="row"><span class="sp">Valore dell'AD al mese</span><b class="num ${V.net >= 0 ? 'up' : 'dn'}">${V.net >= 0 ? '+' : '−'}${eur(Math.abs(V.net))}</b></div><div class="note" style="margin:4px 0 0">Differenza di EBITDA tra gestire con lui e senza (compenso già detratto). Domanda ${V.dem >= 0 ? '+' : '−'}${F.pc(Math.abs(V.dem), 1)}, costo unitario ${V.vc >= 0 ? '+' : '−'}${F.pc(Math.abs(V.vc), 1)}.${V.net < 0 ? ' Oggi costa più di quanto rende: con più sedi o affiliati la resa cresce.' : ''}</div></div>`; }
    h += `<div class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0"><button class="btn ${ce.aut ? '' : 'ghost'} sm" data-ceoa="${ce.aut ? 0 : 1}">${ce.aut ? 'Autonomia totale: attiva' : 'Attiva autonomia totale'}</button><button class="btn ghost sm" data-ceof="1">Sostituisci (${eur(ce.sal * 6)})</button></div>`;
    if (ce.aut) {
      h += `<div class="note" style="margin:4px 0">Con l'autonomia totale l'AD decide da solo ogni mese: prezzi, assunzioni, ricerca, marketing, nuove sedi, automazione, affiliati, debito e dividendi, in base alla sua personalità e abilità. Il compenso sale del 25%. Imposta i suoi limiti:</div>`;
      h += `<label class="f">Sedi proprie massime: <b>${ce.maxS}</b></label><div class="seg">${[-5, -1, 1, 5].map(k => `<button data-ceos="S${k}">${k > 0 ? '+' : '−'}${Math.abs(k)}</button>`).join('')}</div>`;
      h += `<label class="f" style="margin-top:8px">Affiliati massimi: <b>${ce.maxF}</b></label><div class="seg">${[-25, -5, 5, 25].map(k => `<button data-ceos="F${k}">${k > 0 ? '+' : '−'}${Math.abs(k)}</button>`).join('')}</div>`;
      if (!c.listed) h += `<div class="row" style="margin-top:8px"><button class="btn ${ce.pay ? '' : 'ghost'} sm" data-ceos="P">${ce.pay ? 'Distribuisce gli utili a te: sì' : 'Distribuisce gli utili a te: no'}</button></div>`;
      if (G.st.ext >= 52) h += `<div class="row" style="margin-top:8px"><button class="btn ${ce.suc === 0 ? 'ghost' : ''} sm" data-ceos="X">${ce.suc === 0 ? 'Se si dimette ne scelgo io un altro' : 'Se si dimette lo sostituisce il consiglio: sì'}</button></div>`;
      h += ceoPwHtml(c);
      const L = (ce.act || []).slice(-6).reverse(); h += L.length ? `<div class="note" style="margin-top:8px"><b>Ultime decisioni</b>${L.map(x => `<br>• mese ${Math.max(1, Math.round(x.d / 21))}: ${esc(x.t)}`).join('')}</div>` : '<div class="note">Nessuna decisione ancora: l\'AD interviene alla fine di ogni mese.</div>';
    } else h += `<div class="note">Come consulente l'AD migliora domanda e costi in base all'abilità e riduce la complessità di molte sedi, ma le decisioni restano tue.</div>`;
  } else {
    h += `<div class="note" style="margin:0 0 8px">Ora gestisci tu l'impresa. Un AD riduce la complessità di molte sedi e affiliati e, se gli dai autonomia totale, prende le decisioni al posto tuo. Scegli la personalità:</div><div class="row" style="gap:6px;flex-wrap:wrap">${M.CEOP.map((p, i) => `<button class="btn ${st.p === i ? '' : 'ghost'} sm" data-ceop="${i}">${p.n}</button>`).join('')}</div><div class="note" style="margin:8px 0">${esc(M.CEOP[st.p].d)}</div>`;
    h += `<div class="row" style="gap:6px;flex-wrap:wrap">${[0, 1, 2].map(i => { const o = G.ceoOffer(c, i, st.p); return `<button class="btn ${st.t === i ? '' : 'ghost'} sm" data-ceot="${i}">${['Esperto', 'Senior', 'Top'][i]} ${o.q}<br><small>${eur(st.a ? o.salA : o.sal)}/mese</small></button>`; }).join('')}</div>`;
    h += `<div class="note" style="margin:8px 0 0"><b>Cosa dà ogni livello</b>${[0, 1, 2].map(i => { const q = G.ceoOffer(c, i, st.p).q; return `<br>• ${['Esperto', 'Senior', 'Top'][i]} (${q}): domanda ${q >= 50 ? '+' : '−'}${F.pc(Math.abs(q - 50) / 450, 1)}, costi variabili −${F.pc((q - 50) / 1000, 1)}, complessità delle sedi ×${Math.max(.25, 1.15 - q / 100).toFixed(2)}, errori di giudizio ${F.pc(1 - q / 100, 0)}`; }).join('')}<br>Un livello più alto rende di più solo se l'azienda è abbastanza grande da ripagare il compenso.</div>`;
    const o = G.ceoOffer(c, st.t, st.p), sal = st.a ? o.salA : o.sal, ratio = m.ebitda > 0 ? sal / m.ebitda : 9;
    h += `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn ${st.a ? '' : 'ghost'} sm" data-ceoh="a">${st.a ? 'Autonomia totale: sì' : 'Autonomia totale: no (consulente)'}</button><button class="btn" data-ceoh="go">Assumi · selezione ${eur(o.fee)}</button></div>`;
    h += `<div class="note">Compenso ${eur(sal)} al mese = ${ratio > 5 ? 'più del tuo EBITDA attuale' : F.pc(ratio, 0) + ' del tuo EBITDA attuale'}.${ratio > .5 ? ' Per un\'impresa piccola un AD costoso rischia di far entrare in perdita: conviene con più sedi o affiliati.' : ''}</div>`;
  }
  return h + `</div>`;
}

/* ---- prestiti da banche reali ---- */
const LN = { bank: 0, term: 60, amt: '' };
function loansHtml() {
  const L = G.loanList(), debt = G.loanDebt(), A = G.loanAssets(), pol = G.resPol(), cs = G.cscore(), lock = G.bkrLock();
  let h = `<div class="grid3">${kvh('Debiti verso banche', eur(debt), debt > 0 ? 'dn' : '')}${kvh('Patrimonio netto', eur(G.equity()))}${kvh('Debiti / patrimonio', F.pc(debt / Math.max(1, A), 0))}${kvh('Tasso della banca centrale', F.n2(pol) + '%')}${kvh('Merito creditizio', cs + (cs >= 700 ? ' · ottimo' : cs >= 600 ? ' · buono' : cs >= 500 ? ' · basso' : ' · bocciato'), cs >= 600 ? 'up' : 'dn')}${kvh('Interessi pagati', eur(G.p.intTot || 0))}${kvh('Titoli posseduti', eur(G.loanSec()))}${kvh('Rate mensili', eur(L.filter(x => x.kind === 'pers').reduce((a, x) => a + x.pay, 0)))}</div>`;
  { const I = G.bankCostInfo(), A = G.myAcct(), BK = G.accBanks(); h += `<h3>Il tuo conto: ${esc(A.n)}</h3><div class="card"><div class="grid3">${kvh('Tasso sulla liquidità', F.n2(G.depRate(Math.max(0, G.p.cash))) + '%')}${kvh('Canone conto', eur(A.canone) + '/anno')}${kvh('Commissioni', F.n2(A.cm * .06) + '% (min ' + eur(A.mf) + ')')}</div><div class="note">${esc(A.an)}: ${esc(A.d || '')} ${I.bolloTit ? 'Bollo ' + F.n2(I.bolloTit) + '%/anno sui titoli e ' + eur(I.bolloConto) + ' sul conto sopra 5.000 €.' : 'Custodia titoli ' + F.n2(I.custodia) + '%/anno.'} Costi pagati ogni trimestre. Finora: <b>${eur(G.p.bankCostTot || 0)}</b>. Tassi e canoni cambiano con la banca centrale e con la salute della banca.</div></div><h3>Confronta le banche (${BK.length} quotate)</h3><div class="note">Sono tutte le banche quotate del gioco: ${BK.filter(b => b.loc).length} nel tuo paese e ${BK.filter(b => !b.loc).length} estere.</div>${BK.slice(0, LN.nb || 15).map(b => `<div class="card"><div class="row"><div class="sp"><b>${esc(b.n)}</b><div class="note" style="margin:0">${esc(b.an)} · ${esc(b.tk)}${b.loc ? '' : ' · estera'} · titolo ${b.ret >= 0 ? '+' : ''}${(b.ret * 100).toFixed(0)}% in 1 anno${b.weak ? ' · in difficoltà' : ''}</div></div><div class="num">${F.n2(Math.max(0, Math.min(G.resPol() - .1, G.resPol() * b.beta - b.gap + .35 * (1 + b.tb * 2))))}% · ${eur(b.canone)}/anno · min ${eur(b.mf)}</div></div>${b.g === A.g ? '<div class="note">Il tuo conto attuale</div>' : `<button class="btn ghost blk" data-lnacc="${b.g}">Sposta il conto qui</button> <button class="btn ghost" data-lnas="${b.g}">Vedi il titolo</button>`}</div>`).join('')}${BK.length > (LN.nb || 15) ? '<button class="btn ghost blk" data-lnmore="1">Mostra altre banche (' + Math.min(25, BK.length - (LN.nb || 15)) + ')</button>' : ''}`; }
  if (L.length) {
    h += `<h3>I tuoi finanziamenti</h3>`;
    for (const x of L) { const b = { n: x.bn || 'Banca' };
      h += `<div class="card"><div class="row"><div class="sp"><b>${esc(b.n)}</b><div class="note" style="margin:0">${x.kind === 'pers' ? 'Prestito personale · tasso fisso ' + F.n2(x.rate) + '% · rata ' + eur(x.pay) + ' · ' + x.left + ' rate residue' : 'Credito lombard · tasso variabile ' + F.n2(pol + x.sp) + '% (solo interessi) · massimo ' + Math.round(x.ltv * 100) + '% dei titoli'}</div></div><div style="text-align:right"><b class="num">${eur(x.bal)}</b><div class="note num" style="margin:0">residuo</div></div></div>`
        + `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><input class="inp num" id="rp-${x.id}" inputmode="decimal" placeholder="Importo da rimborsare" style="flex:1;min-width:130px"><button class="btn ghost sm" data-lnrep="${x.id}">Rimborsa</button><button class="btn ghost sm" data-lnrepall="${x.id}">Estingui tutto</button></div>${x.kind === 'pers' ? '<div class="note">L\'estinzione anticipata costa l\'1% dell\'importo rimborsato.</div>' : ''}</div>`;
    }
  }
  if (lock) h += `<div class="msg">Fallimento personale: nessuna banca ti concede credito per altri ${Math.ceil(lock / 21)} mesi.</div>`;
  if (!G.lenders().length) return h + '<div class="note">Nel tuo paese non ci sono banche quotate: cambia residenza dal Menu.</div>';
  const LS = G.lenders(), b = LS.find(z => z.id === LN.bank) || LS[0], mx = G.loanMax(b); LN.bank = b.id;
  h += `<h3>Scegli la banca (${esc(G.st.res || 'Italia')})</h3><select class="inp" id="ln-bank">${LS.map(z => `<option value="${z.id}"${z.id === b.id ? ' selected' : ''}>${esc(z.n)} · da ${F.n2(pol + z.sp)}%${z.fin ? ' · finanziaria' : ''}</option>`).join('')}</select>`;
  h += `<div class="card" style="margin-top:8px"><div class="row"><div class="sp"><b>${esc(b.n)}</b></div><button class="btn ghost sm" data-lnas="${b.g}">Vedi il titolo</button></div><div class="note" style="margin:2px 0 8px">${esc(b.d)}</div><div class="grid3">${kvh('Tasso da', F.n2(pol + b.sp) + '%')}${kvh('Spese istruttoria', F.pc(b.fee, 1))}${kvh('Puoi chiedere fino a', eur(mx))}</div>`;
  h += `<label class="f" style="margin-top:10px">Importo</label><input class="inp num" id="ln-amt" inputmode="decimal" placeholder="es. 10000" value="${esc(String(LN.amt))}"><label class="f" style="margin-top:8px">Durata</label><div class="seg">${M.LTERMS.map(k => `<button data-lnt="${k}" class="${LN.term === k ? 'on' : ''}">${k % 12 ? k + ' m' : k / 12 + (k === 12 ? ' anno' : ' anni')}</button>`).join('')}</div><div id="ln-prev" class="note" style="margin:8px 0"></div><button class="btn blk" data-lnok="1">Richiedi il prestito</button><div id="m"></div></div>`;
  if (b.lomb) {
    const lim = G.lombLimit(b), cur = L.find(x => x.kind === 'lomb' && x.bank === b.id);
    h += `<div class="card"><b>Credito lombard · ${esc(b.n)}</b><div class="note" style="margin:2px 0 8px">Una linea di credito garantita dai titoli che possiedi: paghi solo gli interessi (tasso variabile) e usi i soldi quando vuoi. Se i titoli scendono troppo la banca vende le posizioni per rientrare (richiamo di margine).</div><div class="grid3">${kvh('Tasso', F.n2(pol + b.lomb.sp) + '%')}${kvh('Fino al', Math.round(b.lomb.ltv * 100) + '% dei titoli')}${kvh('Disponibile', eur(lim))}</div>${cur ? `<div class="note">Già utilizzati ${eur(cur.bal)}.</div>` : ''}<div class="row" style="gap:6px;margin-top:8px"><input class="inp num" id="lb-amt" inputmode="decimal" placeholder="Importo da usare" style="flex:1"><button class="btn sm" data-lnlb="1">Usa credito</button></div></div>`;
  }
  return h + `<div class="note">Le banche valutano il rapporto tra debiti e patrimonio: più è alto, più il tasso sale e meno concedono. I prestiti personali hanno rata costante e tasso fisso; se non hai liquidità per una rata il conto va in negativo e scatta il margin call. I finanziatori sono le banche e le finanziarie quotate nel mercato del gioco: se il loro titolo crolla diventano più rigide.</div>`;
}
function lnPrev(sh) {
  const el = $('#ln-prev', sh.body); if (!el) return; const LS = G.lenders(), b = LS.find(z => z.id === LN.bank) || LS[0], a = Math.floor(pnum($('#ln-amt', sh.body).value) || 0); LN.amt = $('#ln-amt', sh.body).value;
  if (a < 1000) { el.textContent = 'Inserisci un importo di almeno 1.000 €.'; return; } const q = G.loanQuote(b, a, LN.term);
  el.innerHTML = `Tasso fisso <b>${F.n2(q.rate)}%</b> · rata <b>${eur(q.pay)}</b> al mese · spese ${eur(q.fee)} · interessi totali ${eur(q.int)}${a > G.loanMax(b) ? '<br><span class="dn">Supera il massimo concesso da questa banca.</span>' : ''}`;
}
function openLoans() {
  const sh = openSheet('Prestiti dalle banche', () => loansHtml(), { after: s => { const i = $('#ln-amt', s.body); if (i) { i.oninput = () => lnPrev(s); lnPrev(s); } const sl = $('#ln-bank', s.body); if (sl) sl.onchange = () => { LN.bank = +sl.value; LN.amt = i ? i.value : ''; s.render(); }; } });
  sh.autoR = () => { const i = $('#ln-amt', sh.body); if (i) LN.amt = i.value; sh.render(); };
  const msg = r => { if (!r.ok) { const m = $('#m', sh.body); if (m) m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; else toast(r.msg, true); return; } sh.render(); refresh(true); };
  sh.onAct = t => {
    const d = t.dataset;
    if (d.lnas) { openAsset(+d.lnas); return true; }
    if (d.lnmore) { LN.nb = (LN.nb || 15) + 25; sh.render(); return true; }
    if (d.lnacc) { const r = G.setAcct(+d.lnacc); if (r.ok) toast('Conto spostato'); msg(r); sh.render(); return true; }
    if (d.lnb) { LN.bank = +d.lnb; sh.render(); return true; }
    if (d.lnt) { LN.amt = $('#ln-amt', sh.body).value; LN.term = +d.lnt; sh.render(); return true; }
    if (d.lnok) { const r = G.takeLoan(LN.bank, pnum($('#ln-amt', sh.body).value) || 0, LN.term); if (r.ok) { LN.amt = ''; toast('Prestito accreditato'); } msg(r); return true; }
    if (d.lnlb) { const r = G.lombDraw(LN.bank, pnum($('#lb-amt', sh.body).value) || 0); if (r.ok) toast('Credito accreditato'); msg(r); return true; }
    if (d.lnrep) { msg(G.repayLoan(+d.lnrep, pnum($('#rp-' + d.lnrep, sh.body).value) || 0)); return true; }
    if (d.lnrepall) { const x = G.loanList().find(z => z.id === +d.lnrepall); msg(x ? G.repayLoan(x.id, x.bal) : { ok: false, msg: 'Non trovato' }); return true; }
    return false;
  };
}

function openResidence() {
  const cs = [...new Set(M.EXCH.map(e => e.ct))].sort(), sh = openSheet('Residenza fiscale', () => {
    const cur = G.st.res || 'Italia', t = M.taxOf(cur);
    return `<div class="card"><div class="row"><div class="sp"><b>${esc(cur)}</b><div class="note" style="margin:0">Plusvalenze ${F.pc(t[0], 1)} · dividendi ${F.pc(t[1], 1)} · interessi su obbligazioni ${F.pc(t[2], 1)} · imposta societaria ${F.pc(t[3], 1)}</div></div></div><div class="note">Il paese di residenza decide le tasse e le banche da cui puoi ottenere prestiti (solo quelle quotate nel tuo paese). Se cambi residenza i prestiti già accesi restano alle condizioni attuali.</div></div><h3>Cambia paese</h3><div class="row" style="gap:6px;flex-wrap:wrap">${cs.map(c => `<button class="btn ${c === cur ? '' : 'ghost'} sm" data-rsc="${esc(c)}">${esc(c)} · ${Math.round(M.taxOf(c)[0] * 1000) / 10}%</button>`).join('')}</div>`;
  });
  sh.onAct = t => { const d = t.dataset; if (d.rsc) { const r = G.setRes(d.rsc); if (r.ok) { toast('Residenza fiscale: ' + d.rsc); sh.render(); refresh(true); } return true; } return false; };
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-cad]') : null; if (!t || t.disabled || typeof G === 'undefined' || !G) return; const c = G.p.companies.find(x => x.id === +t.dataset.c); if (!c) return;
  e.preventDefault(); const r = G.coDo(c, t.dataset.cad); toast(r.msg, !r.ok); const s = topSheet(); if (s) s.render(); refresh(true);
});
