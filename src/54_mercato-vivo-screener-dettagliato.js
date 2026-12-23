/* ============ Mercato Vivo — screener dettagliato ============ */
const SCR0 = () => ({ rt: 'all', exc: -1, reg: -1, cur: -1, sec: -1, size: 'all', pe: 'all', div: 'all', m1: 'all', y1: 'all', hi: 'all', sort: 'cap', page: 1 });
const SCR_OPT = {
  size: [['all', 'Qualsiasi']].concat(M.CAPB.slice(1).map(b => [b[0], b[1]])),
  pe: [['all', 'Qualsiasi'], ['p10', 'Basso: sotto 10'], ['p15', 'Moderato: sotto 15'], ['p25', 'Sotto 25'], ['p25u', 'Caro: sopra 25'], ['loss', 'In perdita (nessun PE)']],
  div: [['all', 'Qualsiasi'], ['d0', 'Paga dividendo'], ['d2', 'Almeno 2%'], ['d3', 'Almeno 3%'], ['d5', 'Almeno 5%'], ['d0n', 'Non paga dividendo']],
  m1: [['all', 'Qualsiasi'], ['up', 'In rialzo'], ['up5', 'Sopra +5%'], ['dn', 'In ribasso'], ['dn10', 'Sotto −10%']],
  y1: [['all', 'Qualsiasi'], ['up', 'In rialzo'], ['up10', 'Sopra +10%'], ['up20', 'Sopra +20%'], ['up50', 'Sopra +50%'], ['dn', 'In ribasso'], ['dn10', 'Sotto −10%'], ['dn20', 'Sotto −20%'], ['dn40', 'Sotto −40%']],
  rt: [['all', 'Qualsiasi'], ['3', '★3 o più'], ['4', '★4 o più'], ['5', '★5']],
  hi: [['all', 'Qualsiasi'], ['h5', 'Vicino ai massimi (entro 5%)'], ['h15', 'Entro 15% dai massimi'], ['l10', 'Vicino ai minimi (entro 10%)'], ['d30', 'Scesi di oltre 30% dai massimi']],
  sort: [['cap', 'Capitalizzazione'], ['pe', 'PE più basso'], ['div', 'Dividendo più alto'], ['m1', 'Andamento 1 mese'], ['y1', 'Andamento 1 anno'], ['rt', 'Rating'], ['hi', 'Più vicini ai massimi']]
};
const SCR_PRE = [
  ['Dividendi solidi', { div: 'd3', size: 'large', pe: 'p25', sort: 'div' }],
  ['Titoli a sconto', { pe: 'p10', y1: 'all', sort: 'pe' }],
  ['Momentum', { y1: 'up20', hi: 'h5', sort: 'y1' }],
  ['Rimbalzo possibile', { hi: 'd30', pe: 'p15', sort: 'hi' }],
  ['Piccole promesse', { size: 'small', y1: 'up20', pe: 'p25', sort: 'y1' }],
  ['Colossi mondiali', { size: 'mega', sort: 'cap' }]
];
function scrRun(S) {
  const w = G.w, out = []; const th = { mega: [1e5, 1e18], large: [1e4, 1e5], mid: [2e3, 1e4], small: [0, 2e3] };
  const needHi = S.hi !== 'all' || S.sort === 'hi';
  for (let g = 0; g < M.NS; g++) {
    if (!w.alive[g]) continue;
    if (S.exc >= 0 && w.exch[g] !== S.exc) continue; if (S.reg >= 0 && w.reg_[g] !== S.reg) continue; if (S.sec >= 0 && w.sec[g] !== S.sec) continue; if (S.cur >= 0 && w.cur_[g] !== S.cur) continue;
    const cap = w.capM(g); if (!M.capOk(cap, S.size)) continue;
    const eps = w.eps[g], P = w.PX[g], pe = eps > 0 ? P / eps : Infinity, dy = eps > 0 ? w.pay[g] * eps / P : 0;
    switch (S.pe) { case 'p10': if (!(pe < 10)) continue; break; case 'p15': if (!(pe < 15)) continue; break; case 'p25': if (!(pe < 25)) continue; break; case 'p25u': if (!(pe >= 25 && pe < Infinity)) continue; break; case 'loss': if (eps > 0) continue; break; }
    switch (S.div) { case 'd0': if (!(dy > 0)) continue; break; case 'd2': if (dy < .02) continue; break; case 'd3': if (dy < .03) continue; break; case 'd5': if (dy < .05) continue; break; case 'd0n': if (dy > 0) continue; break; }
    const m1 = w.ret(g, 21), y1 = w.ret(g, 252);
    switch (S.m1) { case 'up': if (m1 <= 0) continue; break; case 'up5': if (m1 < .05) continue; break; case 'dn': if (m1 >= 0) continue; break; case 'dn10': if (m1 > -.1) continue; break; }
    switch (S.y1) { case 'up': if (y1 <= 0) continue; break; case 'up20': if (y1 < .2) continue; break; case 'up10': if (y1 < .1) continue; break; case 'up50': if (y1 < .5) continue; break; case 'dn': if (y1 >= 0) continue; break; case 'dn20': if (y1 > -.2) continue; break; case 'dn10': if (y1 > -.1) continue; break; case 'dn40': if (y1 > -.4) continue; break; }
    if (S.rt !== 'all' && G.stockStar(g) < +S.rt) continue;
    let nh = 0, nl = 0; if (needHi) { const [lo, hi] = w.hiLo(g, 252); nh = P / hi - 1; nl = P / lo - 1; switch (S.hi) { case 'h5': if (nh < -.05) continue; break; case 'h15': if (nh < -.15) continue; break; case 'l10': if (nl > .1) continue; break; case 'd30': if (nh > -.3) continue; break; } }
    const k = { rt: S.sort === 'rt' ? G.stockStar(g) + y1 * .001 : 0, cap: cap, pe: eps > 0 ? -pe : -1e9, div: dy, m1: m1, y1: y1, hi: nh }[S.sort];
    out.push([g, k, cap, pe, dy, m1, y1]);
  }
  out.sort((a, b) => b[1] - a[1]); return out;
}
function scrSel(id, S, label, hint) { return `<label class="scf"><span>${label}</span><select class="inp" data-sk="${id}">${SCR_OPT[id].map(([k, n]) => `<option value="${k}" ${S[id] === k ? 'selected' : ''}>${n}</option>`).join('')}</select>${hint ? `<small class="mut">${hint}</small>` : ''}</label>`; }
function openScreener() {
  const S = SCR0(); let res = [];
  const sh = openSheet('Screener titoli', sh => {
    res = scrRun(S); const w = G.w;
    const sel = (id, arr, label) => `<label class="scf"><span>${label}</span><select class="inp" data-sk="${id}"><option value="-1">Tutti</option>${arr.map(([v, n]) => `<option value="${v}" ${S[id] === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
    let h = `<div style="position:sticky;top:-1px;z-index:3;background:var(--bg);padding:6px 0;border-bottom:1px solid var(--line,#8883)"><b class="num" style="font-size:18px">${F.n0(res.length)}</b> <span class="mut">titoli trovati su ${F.n0(M.NS)}</span></div><div class="note" style="margin-top:8px">Combina più filtri: vedi subito quanti titoli restano. Parti da un modello oppure imposta tu i criteri.</div><div class="chips">${SCR_PRE.map(([n], i) => `<button class="chip" data-spre="${i}">${n}</button>`).join('')}<button class="chip" data-sreset>Azzera</button></div>`;
    h += `<h3>Dove</h3><div class="scg">${sel('exc', M.EXCH.map((e, i) => [i, e.n]), 'Borsa')}${sel('reg', M.REG.map((e, i) => [i, e.n]), 'Area')}${sel('cur', [[M.EURI, 'Euro'], ...M.CUR.map((c, i) => [i, c.n + ' (' + c.k + ')'])], 'Valuta')}</div>`;
    h += `<h3>Tipo di società</h3><div class="scg">${sel('sec', M.SECT.map((e, i) => [i, e.n]), 'Settore')}${scrSel('size', S, 'Dimensione')}${scrSel('rt', S, 'Rating')}</div>`;
    h += `<h3>Valutazione</h3><div class="scg">${scrSel('pe', S, 'PE (prezzo / utile)', 'Più è basso, più il titolo costa poco rispetto agli utili.')}${scrSel('div', S, 'Dividendo annuo', 'Quota di utile pagata agli azionisti, in % del prezzo.')}</div>`;
    h += `<h3>Andamento</h3><div class="scg">${scrSel('m1', S, 'Ultimo mese')}${scrSel('y1', S, 'Ultimo anno')}${scrSel('hi', S, 'Rispetto a max/min 1 anno')}</div>`;
    h += `<div class="card" style="margin-top:12px"><div class="row"><div class="sp"><b class="num" style="font-size:22px">${F.n0(res.length)}</b> <span class="mut">titoli trovati su ${F.n0(M.NS)}</span></div></div><label class="scf" style="margin-top:8px"><span>Ordina per</span><select class="inp" data-sk="sort">${SCR_OPT.sort.map(([k, n]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>`;
    const lim = S.page * 40, show = res.slice(0, lim);
    h += `<div class="card list" style="padding:2px 12px;margin-top:10px">` + (show.length ? show.map(r => { const g = r[0], a = w.A[g], dr = dayRet(g); return `<button class="li" data-asset="${g}"><div class="t"><b>${esc(a.name)}</b><small>${esc(assetSub(g))} · cap ${F.big(r[2] * 1e6)}</small><small>${r[3] < Infinity ? 'PE ' + F.n1(r[3]) : 'in perdita'} · div ${F.pc(r[4], 1)} · 1M ${F.pct(r[5], 1)} · 1A ${F.pct(r[6], 1)}</small></div><div class="p"><b class="num">${pxStr(g)}</b><span class="num ${cl(dr)}" style="font-size:12.5px">${F.pct(dr, 2)}</span></div></button>`; }).join('') : '<div class="note" style="padding:14px 0">Nessun titolo soddisfa tutti i filtri: prova ad allargare qualche criterio.</div>') + '</div>';
    if (res.length > lim) h += `<button class="btn ghost blk" data-smore>Mostra altri (${res.length - lim})</button>`;
    return h;
  }, { wide: true });
  sh.body.addEventListener('change', e => { const t = e.target; if (!t.dataset.sk) return; const k = t.dataset.sk, v = t.value; S[k] = ['exc', 'reg', 'cur', 'sec'].includes(k) ? +v : v; S.page = 1; sh.render(); });
  sh.onAct = t => {
    if (t.dataset.spre !== undefined) { Object.assign(S, SCR0(), SCR_PRE[+t.dataset.spre][1]); sh.render(); return true; }
    if (t.dataset.sreset !== undefined) { Object.assign(S, SCR0()); sh.render(); return true; }
    if (t.dataset.smore !== undefined) { S.page++; sh.render(); return true; }
    return false;
  };
}

