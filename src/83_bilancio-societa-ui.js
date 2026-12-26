/* ============ Mercato Vivo — bilancio e analisi delle società: schermate (v3.34) ============ */
const coAn = {}, coWi = {};
const coLab = { price: 'Prezzo', emp: 'Dipendenti', auto: 'Automazione', sites: 'Sedi' };
const coStep = { price: [-10, -5, 5, 10], emp: [-5, -1, 1, 5], auto: [-1, 1], sites: [-1, 1] };
const coSfx = { price: '%', emp: '', auto: '', sites: '' };
function coPctTxt(x) { return x === null || !isFinite(x) ? '—' : (x >= 0 ? '+' : '−') + F.pc(Math.abs(x), 0); }
/* percentuale senza «-0%» e leva finanziaria leggibile (debito netto negativo = cassa netta) */
function coPc(v, d) { const t = F.pc(v, d); return /^[-−]0(,0+)?%$/.test(t) ? t.replace(/^[-−]/, '') : t; }
function coLev(v) { return v === null || v === undefined || !isFinite(v) ? '—' : v <= 0 ? 'cassa netta' : F.n1(v) + '×'; }
function coGrowth(cur, prev) { return prev && prev > 0 ? cur / prev - 1 : null; }

/* ---- bilanci annuali + rendiconto finanziario ---- */
function coAnnualHtml(c) {
  const L = G.coExercises(c);
  if (!L.length) return '<div class="note">Il primo esercizio comincia al primo mese di attività: i conti si chiudono ogni 12 mesi dalla fondazione.</div>';
  let ix = coAn[c.id] === undefined ? L.length - 1 : coAn[c.id]; ix = Math.max(0, Math.min(L.length - 1, ix));
  const T = M.CTYPES[c.type], e = L[ix], prev = ix > 0 ? L[ix - 1] : null, f = G.coCashFlow(c, e);
  const from = Math.max(0, L.length - 4);
  let h = `<div class="seg" style="margin-bottom:8px">${L.slice(from).map((x, j) => `<button data-coan="${from + j}" class="${from + j === ix ? 'on' : ''}">${x.open ? 'In corso ' + x.mo + '/12' : 'Anno ' + x.n}</button>`).join('')}</div>`;
  if (e.open) h += `<div class="note" style="margin-top:0">Esercizio in corso: ${e.mo} mesi su 12. I confronti sono con l'esercizio chiuso prima, quindi i totali parziali risultano più bassi.</div>`;
  const r = e.rev, share = v => r > 0 ? coPc(v / r, 0) : '—', chg = k => prev ? coPctTxt(coGrowth(e[k], prev[k])) : '';
  const row = (l, k, o) => { o = o || {}; const v = e[k], neg = o.cost; const txt = (neg && Math.abs(v) >= .5 ? '−' : '') + eur(Math.abs(v)); const sh = o.noShare ? '' : share(Math.abs(v)); const cg = o.noChg ? '' : chg(k); return coRow(l, txt, { sub: o.sub, b: o.b, top: o.top, c: o.sign ? cl(v) : '', pct: [sh, cg].filter(x => x && x !== '—').join(' · ') }); };
  h += `<div class="note" style="margin:6px 0 2px">Conto economico · % dei ricavi · variazione sull'esercizio prima</div><div class="card">`
    + row('Ricavi', 'rev', { b: 1, noShare: 1 }) + row(T.vcn || 'Costo del venduto', 'varc', { sub: 1, cost: 1 }) + row('Personale', 'sal', { sub: 1, cost: 1 }) + row('Affitti sedi', 'rent', { sub: 1, cost: 1 })
    + row('Amministrazione', 'admin', { sub: 1, cost: 1 }) + row('Marketing', 'mkt', { sub: 1, cost: 1 }) + row('Ricerca e sviluppo', 'rnd', { sub: 1, cost: 1 })
    + row('EBITDA', 'eb', { b: 1, top: 1, sign: 1 }) + row('Ammortamenti', 'dep', { sub: 1, cost: 1 }) + row('Interessi', 'int', { sub: 1, cost: 1 }) + row('Imposte', 'tax', { sub: 1, cost: 1 })
    + row('Utile netto', 'net', { b: 1, top: 1, sign: 1 }) + '</div>';
  const other = f.other, sg = v => (v >= -.5 ? '' : '−') + eur(Math.abs(v) < .5 ? 0 : Math.abs(v));
  h += `<div class="note" style="margin:10px 0 2px">Rendiconto finanziario</div><div class="card">`
    + coRow('Cassa a inizio esercizio', eur(f.cash0)) + coRow('Flusso operativo (EBITDA − interessi − imposte)', sg(f.oper), { sub: 1, c: cl(f.oper) })
    + coRow('Investimenti (sedi, automazione)', sg(f.inv), { sub: 1, c: cl(f.inv) }) + coRow('Prestiti presi e rimborsati (netto)', sg(f.dDebt), { sub: 1, c: cl(f.dDebt) })
    + coRow('Versamenti, prelievi e altro', sg(other), { sub: 1, c: cl(other) }) + coRow('Variazione di cassa', sg(f.dCash), { b: 1, top: 1, c: cl(f.dCash) }) + coRow('Cassa a fine esercizio', eur(f.cash1), { b: 1, c: f.cash1 < 0 ? 'dn' : '' }) + '</div>';
  const lev = e.eb > 0 ? (e.debt1 - e.cash1) / e.eb : null;
  h += `<div class="grid3" style="margin-top:10px">${kvh('Margine EBITDA', r > 0 ? coPc(e.eb / r, 0) : '—', r > 0 ? cl(e.eb) : '')}${kvh('Margine netto', r > 0 ? coPc(e.net / r, 0) : '—', r > 0 ? cl(e.net) : '')}${kvh('Ricavi per dipendente', e.emp > 0 ? F.big(r / e.emp) : '—')}${kvh('Debito a fine esercizio', F.big(e.debt1), e.debt1 > 0 ? 'dn' : '')}${kvh('Debito netto / EBITDA', coLev(lev), lev !== null && lev > 4 ? 'dn' : '')}${kvh('Valore a fine esercizio', e.eq !== undefined ? F.big(e.eq) : F.big(G.companyEquity(c)))}</div>`;
  return h + `<div class="note">Gli esercizi durano 12 mesi dalla fondazione o dall'acquisto. Il rendiconto torna sempre alla variazione di cassa: ciò che non è operativo, investimento o debito finisce in «versamenti, prelievi e altro» (dividendi, capitale versato, interessi sullo scoperto).</div>`;
}

/* ---- confronto con le quotate ---- */
function coPeersHtml(c) {
  const p = G.coPeers(c), T = M.CTYPES[c.type];
  if (!p) return '<div class="note">Questa attività non ha un sottosettore di riferimento tra i titoli quotati.</div>';
  const me = p.me, ps = p.ps, SB = T.sub !== undefined ? M.subName(T.sec, T.sub) : '';
  const line = (lab, val, cc, sub) => `<div style="padding:7px 0;border-top:1px solid var(--bd)"><div class="row"><span class="sp">${lab}</span><b class="num ${cc}">${val}</b></div><small class="mut">${sub}</small></div>`;
  const one = (lab, a, b, fm, tol, low) => {
    const okA = a !== null && a !== undefined && isFinite(a), okB = b !== null && b !== undefined && isFinite(b);
    if (!okA || !okB) return line(lab, okA ? fm(a) : '—', '', 'quotate ' + (okB ? fm(b) : '—'));
    const d = low && a <= 0 && b <= 0 ? 0 : (a - b) * (low ? -1 : 1), v = d > tol ? 'meglio' : d < -tol ? 'peggio' : 'in linea';
    return line(lab, fm(a), d > tol ? 'up' : d < -tol ? 'dn' : '', (lab.indexOf('ROI') >= 0 ? 'ROE mediano quotate ' : 'mediana quotate ') + fm(b) + ' · ' + v);
  };
  const pc = v => coPc(v, 0), x1 = v => coLev(v);
  let h = `<div class="note" style="margin-top:0">Confronto con ${p.n} titoli quotati di «${esc(SB)}» (mediane).${me.est ? ' La società ha meno di 12 mesi: i dati sono sul ritmo attuale.' : ' Dati sugli ultimi 12 mesi.'}</div><div class="card" style="padding-top:0;padding-bottom:4px">`
    + one('Margine EBITDA', me.ebm, ps.ebm, pc, .02) + one('Margine netto', me.nm, ps.nm, pc, .02) + one('Debito netto / EBITDA', me.lev, ps.lev, x1, .5, true)
    + one('Crescita dei ricavi', me.gr, ps.gr, pc, .03) + one('Rendimento sul capitale (ROI)', me.roi, ps.roe, pc, .03) + '</div>';
  const mult = G.companyMult(c);
  h += `<div class="grid3" style="margin-top:10px">${kvh('Il tuo multiplo', F.n1(mult) + '× EBITDA')}${kvh('P/E mediano quotate', ps.pe ? F.n1(ps.pe) : '—')}${kvh('Dividendo mediano', ps.dy ? F.pc(ps.dy, 1) : '—')}</div>`;
  return h + `<div class="note">Le quotate sono le società del mercato nello stesso settore e sottosettore. Se sei «peggio» su margini e debito, guarda prezzo, personale e automazione; se sei «meglio» ma cresci meno, forse c'è spazio per nuove sedi.</div>`;
}

/* ---- simulatore «e se…?» ---- */
function coWhatIfHtml(c) {
  const s = coWi[c.id] || (coWi[c.id] = { price: 0, emp: 0, auto: 0, sites: 0 }), W = G.coWhatIf(c, s), m0 = W.m0, m1 = W.m1, c2 = W.c2, any = s.price || s.emp || s.auto || s.sites;
  const lev = k => { const st = coStep[k], v = s[k], lab = coLab[k], cur = k === 'price' ? F.n2(c.price) : k === 'emp' ? c.emp : k === 'auto' ? c.auto + '/5' : c.sites;
    const btn = x => `<button class="btn ghost sm" style="flex:1;padding-left:2px;padding-right:2px" data-cow="${k}:${x}">${x > 0 ? '+' : '−'}${Math.abs(x)}${coSfx[k]}</button>`;
    return `<div style="padding:6px 0"><div class="row"><span class="sp">${lab} <small class="mut">ora ${cur}</small></span><b class="num ${v ? (v > 0 ? 'up' : 'dn') : 'mut'}">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}${coSfx[k]}</b></div><div style="display:flex;gap:6px;margin-top:4px">${st.map(btn).join('')}</div></div>`; };
  const ms0 = coMkt(c, m0), ms1 = coMkt(c2, m1);
  const cmp = (l, a, b, fm, up) => { const d = b - a, cc = Math.abs(d) < 1e-9 ? '' : ((d > 0) === (up !== false) ? 'up' : 'dn'); return `<div class="row" style="padding:5px 0"><span class="sp">${l}</span><span class="num" style="min-width:76px;text-align:right">${fm(a)}</span><span class="num ${cc}" style="min-width:76px;text-align:right;font-weight:700">${fm(b)}</span></div>`; };
  let h = `<div class="note" style="margin-top:0">Prova una leva senza applicarla: la stima usa le stesse regole del gioco, a regime, per un mese tipo.</div><div class="card">${['price', 'emp', 'auto', 'sites'].map(lev).join('')}${any ? '<button class="btn ghost sm blk" style="margin-top:6px" data-cow="reset">Azzera</button>' : ''}</div>`;
  h += `<div class="card"><div class="row" style="padding:0 0 4px"><span class="sp note" style="margin:0">Al mese</span><small class="mut" style="min-width:76px;text-align:right">Oggi</small><small class="mut" style="min-width:76px;text-align:right">Con la modifica</small></div>`
    + cmp('Ricavi', m0.rev, m1.rev, F.big) + cmp('EBITDA', m0.ebitda, m1.ebitda, F.big) + cmp('Utile netto', m0.net, m1.net, F.big) + cmp('Flusso di cassa', m0.cf, m1.cf, F.big)
    + cmp('Capacità sfruttata', m0.util, m1.util, v => F.pc(v, 0), false) + cmp('Quota di mercato', ms0 > 0 ? m0.units / ms0 : 0, ms1 > 0 ? m1.units / ms1 : 0, v => F.pc(v, 1)) + '</div>';
  if (any) h += `<div class="note">Non include i costi una tantum di assunzione, nuove sedi e automazione, né i tempi di effetto: dipendenti e sedi lavorano subito solo nella stima.</div>`;
  const sc = G.coPriceScan(c), pb = sc.best, dp = pb.f - 1;
  h += `<div class="card acc"><b>Prezzo</b><div class="note" style="margin:4px 0 0">Con le regole attuali della domanda, l'EBITDA mensile è massimo a circa <b>${F.n2(c.price * pb.f)}</b> (${Math.abs(dp) < .03 ? 'il prezzo attuale è già vicino' : (dp > 0 ? '+' : '−') + F.pc(Math.abs(dp), 0) + ' rispetto a ora'}): da ${F.big(sc.cur)} a ${F.big(pb.eb)} al mese.${sc.be !== null && sc.cur < 0 ? ` Per andare in pareggio servirebbe almeno ${F.n2(c.price * sc.be)}.` : ''} Marca e qualità restano ferme.</div></div>`;
  return h;
}
function coWhatIfAct(c, a) {
  const s = coWi[c.id] || (coWi[c.id] = { price: 0, emp: 0, auto: 0, sites: 0 });
  if (a === 'reset') { s.price = s.emp = s.auto = s.sites = 0; return; }
  const [k, v] = a.split(':'); if (!(k in s)) return; s[k] += +v;
  s.price = Math.max(-50, Math.min(100, s.price)); s.emp = Math.max(1 - c.emp, Math.min(500, s.emp)); s.auto = Math.max(-c.auto, Math.min(5 - c.auto, s.auto)); s.sites = Math.max(1 - c.sites, Math.min(100 - c.sites, s.sites));
}

/* ---- gruppo ---- */
function grpList() { return G.p.companies.filter(c => !c.of); }
function grpHtml() {
  if (G.st.role === 'ceo' || grpList().length < 2) return '';
  const g = G.grpSummary(), T = g.T;
  return `<h3>Il tuo gruppo</h3><div class="card"><div class="grid3">${kvh('Valore', F.big(T.eq))}${kvh('Ricavi/mese', F.big(T.rev))}${kvh('Utile/mese', F.big(T.net), cl(T.net))}${kvh('EBITDA/mese', F.big(T.eb), cl(T.eb))}${kvh('Debito', F.big(T.debt), T.debt > 0 ? 'dn' : '')}${kvh('Cassa', F.big(T.cash), T.cash < 0 ? 'dn' : '')}</div><button class="btn ghost blk" style="margin-top:8px" data-grp>Analisi del gruppo</button></div>`;
}
function openGroup() {
  const sh = openSheet('Analisi del gruppo', () => {
    const g = G.grpSummary(), T = g.T; if (!g.rows.length) return '<div class="note">Nessuna società.</div>';
    const roi = T.inv > 0 ? T.net12 / T.inv : null;
    let h = `<div class="grid3">${kvh('Valore del gruppo', F.big(T.eq))}${kvh('Capitale investito', T.inv ? F.big(T.inv) : '—')}${kvh('Rendimento 12 mesi', roi === null ? '—' : coPctTxt(roi), roi === null ? '' : cl(roi))}${kvh('Ricavi 12 mesi', F.big(T.rev12))}${kvh('Utile 12 mesi', F.big(T.net12), cl(T.net12))}${kvh('Dipendenti', F.n0(T.emp))}</div><h3>Società per valore</h3>`;
    for (const r of g.rows) { const c = r.c, k = r.k, sharev = T.eq > 0 ? r.eq / T.eq : 0, lev = k.lev;
      h += `<button class="card" data-co="${c.id}" style="display:block;width:100%;text-align:left"><div class="row"><div class="sp"><b>${esc(c.name)}</b><div class="note" style="margin:0">${M.CTYPES[c.type].n} · ${F.pc(sharev, 0)} del valore</div></div><b class="num">${F.big(r.eq)}</b></div><div class="grid3" style="margin-top:8px">${kvh('Utile 12 mesi', F.big(k.net), cl(k.net))}${kvh('Margine EBITDA', k.ebm === null ? '—' : coPc(k.ebm, 0), k.ebm === null ? '' : cl(k.ebm))}${kvh('Debito netto/EBITDA', coLev(lev), lev !== null && lev > 4 ? 'dn' : '')}</div></button>`; }
    const worst = g.rows.slice().sort((a, b) => a.k.net - b.k.net)[0], best = g.rows.slice().sort((a, b) => b.k.net - a.k.net)[0];
    if (g.rows.length > 1) h += `<div class="note">${best.k.net > 0 ? `Contributo maggiore all'utile: <b>${esc(best.c.name)}</b> (${F.big(best.k.net)}).` : `Nessuna società è in utile negli ultimi 12 mesi; la più vicina al pareggio è <b>${esc(best.c.name)}</b> (${F.big(best.k.net)}).`} ${worst.k.net < 0 && worst.c !== best.c ? `Perdita maggiore: <b>${esc(worst.c.name)}</b> (${F.big(worst.k.net)}): apri la scheda e guarda «Cosa conviene fare» e il simulatore.` : worst.k.net < 0 ? 'Apri la scheda e guarda «Cosa conviene fare» e il simulatore.' : 'Tutte le società chiudono gli ultimi 12 mesi in utile.'}${g.rows.some(r => r.k.est) ? ' Alcune società hanno meno di 12 mesi: i loro dati sono sul ritmo attuale.' : ''}</div>`;
    return h + grpGeoHtml();
  });
  return sh;
}
