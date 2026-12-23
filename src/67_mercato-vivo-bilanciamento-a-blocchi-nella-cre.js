/* ============ Mercato Vivo — bilanciamento a blocchi nella creazione di un fondo ============
   Il fondo è formato da 1–8 blocchi, ciascuno con la sua percentuale e i suoi filtri (azioni per area/paese/borsa/settore,
   titoli di Stato per paese e scadenza, societarie, high yield, materie prime, cripto, indice). Il computer può proporre la composizione. */
const BLK_K = [['eq', 'Azioni'], ['bond', 'Titoli di Stato'], ['cig', 'Obbligazioni societarie'], ['chy', 'High yield'], ['cmd', 'Materie prime'], ['cry', 'Cripto'], ['mon', 'Liquidità e monetario'], ['prd', 'ETF, fondi e fondi pensione (a scelta)'], ['idx', 'Indice replicato']];
const BLK_BY = [['cap', 'Le più grandi'], ['div', 'Alti dividendi'], ['val', 'Value'], ['gro', 'Crescita'], ['mom', 'Momentum'], ['vol', 'Bassa volatilità'], ['small', 'Piccole società']];
const blkMk = (k, w, o) => Object.assign({ k, w, n: 30, by: 'cap', wt: 'cap', fl: { rg: [], ct: [], ex: [], sc: [], sb: [] }, cts: [0, 1, 2, 3], tns: [5, 10], ixg: 0, nb: 0, xg: [], inv: 0, cm: [], pi: [], cct: [], ctn: [], rt: [], scb: [], xe: [] }, o || {});
const BLKP = {
  cl: () => [blkMk('eq', 60, { n: 60 }), blkMk('bond', 40)],
  pru: () => [blkMk('bond', 70), blkMk('eq', 30, { n: 60 })],
  eq5: () => [blkMk('eq', 50, { n: 60 }), blkMk('bond', 50)],
  din: () => [blkMk('eq', 70, { n: 60 }), blkMk('bond', 20), blkMk('cig', 10)],
  agg: () => [blkMk('eq', 55, { n: 60 }), blkMk('eq', 25, { by: 'gro', n: 40 }), blkMk('eq', 10, { by: 'small', n: 40, wt: 'eq' }), blkMk('cmd', 10)],
  red: () => [blkMk('cig', 40), blkMk('bond', 25), blkMk('eq', 35, { by: 'div', n: 40, wt: 'sqrt' })],
  glo: () => [blkMk('eq', 45, { n: 100 }), blkMk('eq', 10, { by: 'small', n: 40, wt: 'eq' }), blkMk('bond', 25, { cts: [0, 1, 2, 3, 4] }), blkMk('cig', 15), blkMk('cmd', 5)],
  ris: r => { const eq = Math.round((.1 + .8 * r / 100) * 20) * 5, bd = 100 - eq, cm = r >= 70 ? 5 : 0, e2 = eq - cm, st = Math.round(bd * (r < 50 ? .8 : .65) / 5) * 5, L = [blkMk('eq', Math.round(e2 * (r >= 50 ? .7 : .8) / 5) * 5, { n: 60 })]; L.push(blkMk(r >= 50 ? 'eq' : 'eq', e2 - L[0].w, r >= 50 ? { by: 'gro', n: 40 } : { by: 'div', n: 40, wt: 'sqrt' })); L.push(blkMk('bond', st)); L.push(blkMk('cig', bd - st)); if (cm) L.push(blkMk('cmd', cm)); return L.filter(b => b.w > 0); },
  rnd: () => {
    const R = Math.random, pick = a => a[Math.floor(R() * a.length)], n = 3 + Math.floor(R() * 3), kinds = ['eq', 'eq', 'bond', 'cig', 'chy', 'cmd'], L = [];
    for (let i = 0; i < n; i++) { const k = i === 0 ? 'eq' : i === 1 ? 'bond' : pick(kinds), o = {}; if (k === 'eq') { o.by = pick(['cap', 'cap', 'div', 'val', 'gro', 'mom', 'vol']); o.n = pick([30, 40, 60, 100]); const u = R(); if (u < .4) o.fl = { rg: [Math.floor(R() * M.REG.length)], ct: [], ex: [], sc: [], sb: [] }; else if (u < .6) o.fl = { rg: [], ct: [], ex: [], sc: [Math.floor(R() * M.SECT.length)], sb: [] }; } if (k === 'bond') o.cts = [0, 1, 2, 3, 4].filter(() => R() < .7).concat([0]).filter((x, j, a) => a.indexOf(x) === j); L.push(blkMk(k, 0, o)); }
    let rest = 20 - L.length; L.forEach(b => b.w = 5); while (rest > 0) { pick(L).w += 5; rest--; } return L;
  }
};
const blkCtAll = () => { const s = new Set(); M.EXCH.forEach(e => s.add(e.ct)); return [...s]; };
const blkInv = (B, L, all) => B.inv && L.length ? all.filter(x => !L.includes(x)) : L.slice();
function blkRuleOf(B0) {
  const B = B0; const fi = B.fl, I = (L, all) => blkInv(B, L, all);
  if (B.k === 'eq') { const f = { rg: I(fi.rg, M.REG.map((_, j) => j)), ct: I(fi.ct, blkCtAll()), ex: I(fi.ex, M.EXCH.map((_, j) => j)), sc: I(fi.sc, M.SECT.map((_, j) => j)), sb: B.inv ? [] : fi.sb }, any = f.rg.length || f.ct.length || f.ex.length || f.sc.length || f.sb.length, xg = (B.xg || []).slice(); return any ? { u: 'flt', rg: f.rg.slice(), ct: f.ct.slice(), ex: f.ex.slice(), sc: f.sc.slice(), sb: f.sb.slice(), n: B.n, by: B.by, wt: B.wt, xg } : { u: 'all', n: B.n, by: B.by, wt: B.wt, xg }; }
  if (B.k === 'bond') { const r = { cls: 'b', ct: I(B.cts, Array.from({ length: G.w.nct || M.NCT0 }, (_, j) => j)), tn: B.tns.slice() }; if (B.nb) r.nb = B.nb; return r; }
  if (B.k === 'cig' || B.k === 'chy') { const r = { cls: 'b', corp: 1, hy: B.k === 'chy' ? 1 : 0 }, ct = I(B.cct || [], Array.from({ length: G.w.nct || M.NCT0 }, (_, j) => j)), sc = I(B.scb || [], M.SECT.map((_, j) => j)); if (ct.length) r.ct = ct; if ((B.ctn || []).length) r.tn = B.ctn.slice(); if ((B.rt || []).length) r.rat = B.rt.slice(); if (sc.length) r.sc = sc; if (r.ct || r.tn || r.rat || r.sc) r.userBlk = 1; if (B.nb) r.nb = B.nb; return r; }
  if (B.k === 'cmd') { const c = I(B.cm, M.CM.map((_, j) => j)); return c.length ? { cls: 'c', ids: c } : { cls: 'c' }; }
  if (B.k === 'cry') { const xe = (B.xe || []).slice(); return xe.length ? { cls: 'x', n: 20, xe, userBlk: 1 } : { cls: 'x', n: 20 }; }
  if (B.k === 'mon') return { cash: true };
  if (B.k === 'prd') return { gids: B.pi.map(x => x.g), gw: B.pi.map(x => x.w) };
  const w = G.w, f = w.fundMap[B.ixg || w.idxs[0].gid]; return JSON.parse(JSON.stringify(f.rule));
}
function blkRuleAll(S) {
  const L = (S.blk || []).filter(b => b.w > 0), tot = L.reduce((q, b) => q + b.w, 0) || 1;
  if (L.length === 1) return blkRuleOf(L[0]);
  return { mix: L.map(b => ({ w: b.w / tot, rule: blkRuleOf(b) })) };
}
function blkCheck(S) {
  const L = (S.blk || []).filter(b => b.w > 0); if (!L.length) return 'Dai una percentuale ad almeno un blocco';
  for (const b of L) { const nm = BLK_K.find(x => x[0] === b.k)[1]; if (b.k === 'eq') { const r = blkRuleOf(b); if (r.u === 'flt' && G.w.fltCount(r) < 5) return `Il blocco «${nm}» ha filtri che lasciano meno di 5 titoli: allargali`; } if (b.inv && ((b.k === 'eq' && (b.fl.rg.length >= M.REG.length || b.fl.sc.length >= M.SECT.length || b.fl.ex.length >= M.EXCH.length || b.fl.ct.length >= blkCtAll().length)) || (b.k === 'bond' && b.cts.length >= (G.w.nct || M.NCT0)) || (b.k === 'cmd' && b.cm.length >= M.CM.length))) return `Il blocco «${nm}»: hai escluso tutto`; if (b.k === 'bond' && (!blkRuleOf(b).ct.length || !b.tns.length)) return `Il blocco «${nm}»: scegli almeno un paese e una scadenza`; if (b.k === 'prd' && !b.pi.length) return `Il blocco «${nm}»: aggiungi almeno un prodotto`; if ((b.k === 'cig' || b.k === 'chy') && !G.w.buildWeights(blkRuleOf(b)).mem.length) return `Il blocco «${nm}»: nessuna obbligazione corrisponde ai filtri, allargali`; if (b.k === 'cry' && (b.xe || []).length >= 20) return `Il blocco «${nm}»: hai escluso tutte le cripto`; if (b.k === 'cry' && G.w.sc && G.w.sc.noCrypto) return 'In questo scenario le cripto non esistono: togli il blocco'; }
  return '';
}
function blkNbHtml(i, b) { const r0 = blkRuleOf(Object.assign({}, b, { nb: 0 })), tot = G.w.buildWeights(r0).mem.length; if (tot < 2) return `<div class="note">Con questi filtri c'è una sola obbligazione disponibile.</div>`; const v = Math.min(b.nb || tot, tot); return `<label class="f">Numero di obbligazioni: ${v >= tot ? 'tutte (' + tot + ')' : v + ' su ' + tot}</label><input type="range" id="bnb${i}" min="1" max="${tot}" step="1" value="${v}"><div class="note">Se ne scegli meno di quelle disponibili, il blocco ne prende un campione distribuito tra scadenze ed emittenti, a pesi uguali.</div>`; }
function blkHtml(S) {
  S.blk = S.blk || BLKP.cl(); const B = S.blk, tot = B.reduce((q, b) => q + b.w, 0); let h = '';
  h += `<label class="f">Proposta del computer</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${[['pru', '70% Stato · 30% azioni'], ['cl', '60/40'], ['eq5', '50/50'], ['din', 'Dinamico'], ['agg', 'Aggressivo'], ['red', 'Reddito'], ['glo', 'Globale diversificato'], ['ris', 'In base al rischio'], ['rnd', '🎲 A sorpresa']].map(([k, n]) => `<button class="chip ${S.bpre === k ? 'on' : ''}" data-bpre="${k}">${n}</button>`).join('')}</div>`;
  if (S.bpre === 'ris') h += `<label class="f">Rischio obiettivo: ${S.brisk === undefined ? 50 : S.brisk}% (0 prudente, 100 aggressivo)</label><input type="range" id="bri" min="0" max="100" step="5" value="${S.brisk === undefined ? 50 : S.brisk}">`;
  h += `<div class="note">Parti da una proposta e cambia ciò che vuoi: percentuali, tipo di blocco e filtri di ciascuno. Il totale viene riportato a 100%.</div>`;
  B.forEach((b, i) => {
    const inv = `<div class="seg" style="margin:6px 0"><button data-binv="${i}:0" class="${!b.inv ? 'on' : ''}">Solo questi</button><button data-binv="${i}:1" class="${b.inv ? 'on' : ''}">Tutti tranne questi</button></div>`;
    const grp = (t, ks) => `<optgroup label="${t}">${ks.map(k => `<option value="${k}"${b.k === k ? ' selected' : ''}>${BLK_K.find(x => x[0] === k)[1]}</option>`).join('')}</optgroup>`;
    const step = (n, t, sub, body, open) => `<details${open ? ' open' : ''} style="margin-top:8px;border-top:1px solid var(--line,#ddd);padding-top:6px"><summary style="cursor:pointer;font-weight:600">${n} · ${t} <small class="mut" style="font-weight:400">${sub}</small></summary>${body}</details>`;
    h += `<div class="card" style="margin-top:12px"><div class="row" style="gap:8px"><b style="white-space:nowrap">Blocco ${i + 1}</b><select class="inp" id="bk${i}" style="flex:1">${grp('Azioni', ['eq'])}${grp('Obbligazioni', ['bond', 'cig', 'chy'])}${grp('ETF, fondi attivi, fondi pensione', ['prd', 'idx'])}${grp('Altro', ['mon', 'cmd', 'cry'])}</select><button class="btn ghost sm" data-brm="${i}" aria-label="Togli il blocco">✕</button></div>`;
    h += `<label class="f">Peso nel fondo: <b id="bwl${i}">${b.w}%</b>${tot ? ' <small class="mut">(' + F.pc(b.w / (tot || 1), 0) + ' del totale)</small>' : ''}</label><input type="range" id="bw${i}" min="0" max="100" step="1" value="${b.w}">`;
    if (b.k === 'eq') {
      const r = blkRuleOf(b), cnt = r.u === 'flt' ? G.w.fltCount(r) : null, ctL = blkCtAll().sort(), FL = b.fl;
      const chip = (f, v, n) => `<button class="chip ${FL[f].includes(v) ? 'on' : ''}" data-bf="${i}:${f}:${v}" style="margin:0 4px 6px 0">${esc(n)}</button>`;
      const where = FL.rg.length + FL.ct.length + FL.ex.length, what = FL.sc.length + FL.sb.length, xn = (b.xg || []).length;
      const names = (L, f) => L.map(v => f(v)).join(', ');
      h += `<div class="note" style="margin-top:8px">${cnt !== null ? `<b>${cnt}</b> titoli corrispondono${cnt < 5 ? ' — troppo pochi: allarga i filtri' : ''}.` : 'Nessun filtro: tutte le azioni del mondo.'} Il blocco ne userà al massimo <b>${b.n}</b>.</div>`;
      h += `<div class="f" style="margin-top:8px">Cosa fare dei filtri sotto</div>${inv}`;
      h += step('①', 'Dove', where ? '(' + where + (b.inv ? ' esclusi' : ' scelti') + ')' : '(tutto il mondo)', `<label class="f">Macro-area</label><div>${M.REG.map((x, j) => chip('rg', j, x.n)).join('')}</div><details${FL.ct.length ? ' open' : ''}><summary class="f" style="cursor:pointer">Paese ${FL.ct.length ? '(' + FL.ct.length + ')' : '(tutti)'}</summary><div>${ctL.map(c => chip('ct', c, c)).join('')}</div></details><details${FL.ex.length ? ' open' : ''}><summary class="f" style="cursor:pointer">Borsa ${FL.ex.length ? '(' + FL.ex.length + ')' : '(tutte)'}</summary><div>${M.EXCH.map((e, j) => chip('ex', j, e.city + ' · ' + e.ct)).join('')}</div></details>`, where);
      h += step('②', 'Che tipo di società', what ? '(' + what + ')' : '(tutti i settori)', `<label class="f">Settore</label><div>${M.SECT.map((x, j) => chip('sc', j, x.n)).join('')}</div>${FL.sc.length === 1 && !b.inv ? `<label class="f">Sottosettore</label><div>${(M.SUBS[FL.sc[0]] || []).map((x, j) => chip('sb', j, x)).join('')}</div>` : ''}${FL.sc.length === 1 && b.inv ? '<div class="note">Il sottosettore si sceglie solo con «Solo questi».</div>' : ''}`, what);
      h += step('③', 'Quali scegliere', '(' + BLK_BY.find(x => x[0] === b.by)[1].toLowerCase() + ')', `<div class="chips" style="flex-wrap:wrap;overflow:visible">${BLK_BY.map(([k, n]) => `<button class="chip ${b.by === k ? 'on' : ''}" data-bby="${i}:${k}">${n}</button>`).join('')}</div>`, 1);
      h += step('④', 'Quante e con che peso', '(' + b.n + ' titoli)', `<label class="f">Numero di titoli: ${b.n}</label><input type="range" id="bn${i}" min="5" max="150" step="5" value="${b.n}"><div class="seg" style="margin-top:6px">${[['cap', 'Per capitaliz.'], ['sqrt', 'Radice'], ['eq', 'Uguali']].map(([k, n]) => `<button data-bwt="${i}:${k}" class="${b.wt === k ? 'on' : ''}">${n}</button>`).join('')}</div>`, 1);
      h += step('⑤', 'Titoli da escludere', xn ? '(' + xn + ')' : '(nessuno)', `<div style="margin-top:6px">${(b.xg || []).map(g => `<button class="chip on" data-bxd="${i}:${g}" style="margin:0 4px 6px 0">${esc(G.w.A[g].name)} ✕</button>`).join('')}<button class="chip" data-bxa="${i}">+ Escludi titoli</button></div>`, xn);
    }
    if (b.k === 'bond') h += `${inv}<label class="f">Paesi ${b.inv ? '(esclusi quelli scelti)' : ''}</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${M.CT.slice(0, G ? G.w.nct : M.NCT0).map((c, j) => `<button class="chip ${b.cts.includes(j) ? 'on' : ''}" data-bct="${i}:${j}">${c.n}</button>`).join('')}</div><label class="f">Vita residua</label><div class="chips">${[1, 2, 5, 10, 30].map(t => `<button class="chip ${b.tns.includes(t) ? 'on' : ''}" data-btn="${i}:${t}">${t} ${t === 1 ? 'anno' : 'anni'}</button>`).join('')}</div>${blkNbHtml(i, b)}`;
    if (b.k === 'cig' || b.k === 'chy') { const cch = (f, v, t) => `<button class="chip ${(b[f] || []).includes(v) ? 'on' : ''}" data-bcf="${i}:${f}:${v}">${esc(t)}</button>`, RT = b.k === 'chy' ? ['BB', 'B', 'CCC'] : ['AAA', 'AA', 'A', 'BBB']; h += `<div class="note">Paniere delle obbligazioni di aziende ${b.k === 'chy' ? 'fragili (alto rendimento, più rischio)' : 'solide (investment grade)'}, a pesi uguali. Senza filtri: tutte.</div>${inv}<label class="f">Rating ${(b.rt || []).length ? '(' + b.rt.length + ')' : '(tutti)'}</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${RT.map(x => cch('rt', x, x)).join('')}</div><label class="f">Vita residua ${(b.ctn || []).length ? '' : '(tutte)'}</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${[1, 2, 5, 10, 30].map(t => cch('ctn', t, t + (t === 1 ? ' anno' : ' anni'))).join('')}</div><details${(b.cct || []).length ? ' open' : ''}><summary class="f" style="cursor:pointer">Paese dell'emittente ${(b.cct || []).length ? '(' + b.cct.length + (b.inv ? ' esclusi' : '') + ')' : '(tutti)'}</summary><div class="chips" style="flex-wrap:wrap;overflow:visible">${M.CT.slice(0, G ? G.w.nct : M.NCT0).map((c, j) => cch('cct', j, c.n)).join('')}</div></details><details${(b.scb || []).length ? ' open' : ''}><summary class="f" style="cursor:pointer">Settore dell'emittente ${(b.scb || []).length ? '(' + b.scb.length + (b.inv ? ' esclusi' : '') + ')' : '(tutti)'}</summary><div class="chips" style="flex-wrap:wrap;overflow:visible">${M.SECT.map((x, j) => cch('scb', j, x.n)).join('')}</div></details>${blkNbHtml(i, b)}`; }
    if (b.k === 'mon') h += '<div class="note" style="margin-top:8px">Liquidità remunerata al tasso di mercato monetario: smorza le oscillazioni del fondo e serve per i riscatti.</div>';
    if (b.k === 'cry') h += `<div class="note" style="margin-top:8px">Le prime 20 cripto per capitalizzazione. Tocca per <b>escludere</b> una moneta.</div><div class="chips" style="flex-wrap:wrap;overflow:visible">${Array.from({ length: 20 }, (_, k) => `<button class="chip ${(b.xe || []).includes(k) ? 'on' : ''}" data-bcf="${i}:xe:${k}">${esc(G.w.A[M.RANGE.X[0] + k].name)}${(b.xe || []).includes(k) ? ' ✕' : ''}</button>`).join('')}</div>`;
    if (b.k === 'cmd') h += `${inv}<label class="f">Materie prime ${b.cm.length ? '(' + b.cm.length + (b.inv ? ' escluse' : '') + ')' : '(tutte)'}</label><div class="chips" style="flex-wrap:wrap;overflow:visible">${M.CM.map((c, j) => `<button class="chip ${b.cm.includes(j) ? 'on' : ''}" data-bcm="${i}:${j}">${esc(c.n)}</button>`).join('')}</div>`;
    if (b.k === 'prd') h += `<div class="note" style="margin-top:8px">Scegli ETF, fondi attivi, fondi pensione e altri prodotti già sul mercato e dai a ciascuno il suo peso dentro il blocco.</div>${b.pi.map((x, j) => `<div class="row" style="gap:8px;margin-top:8px;align-items:center"><b style="flex:1;min-width:0;overflow-wrap:anywhere;font-size:13px">${esc(G.w.A[x.g].name)}</b><b id="bpl${i}_${j}" style="min-width:42px;text-align:right">${x.w}%</b><button class="btn ghost sm" data-bpd="${i}:${x.g}" aria-label="Togli">✕</button></div><input type="range" id="bpw${i}_${j}" min="0" max="100" step="1" value="${x.w}">`).join('')}<div class="row" style="gap:8px;margin-top:8px"><button class="chip" data-bpa="${i}">+ Aggiungi prodotti</button>${b.pi.length > 1 ? `<button class="chip" data-bpe="${i}">Pesi uguali</button>` : ''}</div>${b.pi.length ? '' : '<div class="note">Nessun prodotto scelto: aggiungine almeno uno.</div>'}`;
    if (b.k === 'idx') h += `<label class="f">Indice</label><select class="inp" id="bix${i}">${G.w.idxs.map(x => `<option value="${x.gid}"${(b.ixg || G.w.idxs[0].gid) === x.gid ? ' selected' : ''}>${esc(x.d.n)} (${esc(x.d.cty)})</option>`).join('')}</select>`;
    h += `</div>`;
  });
  h += `<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sm" data-badd ${B.length >= 8 ? 'disabled' : ''}>+ Aggiungi blocco</button><button class="btn ghost sm" data-bnorm>Porta a 100%</button></div><div class="note" style="margin-top:6px">Totale pesi: <b>${tot}%</b>${tot === 100 ? '' : ' — verrà riportato a 100% mantenendo le proporzioni'}.</div>`;
  return h;
}
function blkMove(B, i, v) {
  v = Math.max(0, Math.min(100, Math.round(v))); const o = B.filter((_, j) => j !== i), so = o.reduce((q, x) => q + x.w, 0);
  if (!o.length) { B[i].w = 100; return; }
  B[i].w = v; const rest = 100 - v;
  if (so > 0) { o.forEach(x => x.w = Math.floor(x.w / so * rest)); } else o.forEach(x => x.w = Math.floor(rest / o.length));
  let dif = rest - o.reduce((q, x) => q + x.w, 0); const big = o.slice().sort((a, b) => b.w - a.w); for (let k = 0; dif > 0; k = (k + 1) % big.length) { big[k].w++; dif--; }
}
function blkEqual(L) { const n = L.length; if (!n) return; L.forEach(x => x.w = Math.floor(100 / n)); for (let k = 0, r = 100 - L.reduce((q, x) => q + x.w, 0); r > 0; k++, r--) L[k % n].w++; }
function blkNorm(L) { const t = L.reduce((q, x) => q + x.w, 0); if (!t) return blkEqual(L); L.forEach(x => x.w = Math.floor(x.w / t * 100)); const big = L.slice().sort((a, b) => b.w - a.w); for (let k = 0, r = 100 - L.reduce((q, x) => q + x.w, 0); r > 0; k++, r--) big[k % big.length].w++; }
function blkBind(sh, S) {
  const on = (id, fn, ev) => { const e = $('#' + id, sh.body); if (e) e.addEventListener(ev || 'change', () => fn(e)); };
  const keepN = () => { const n = $('#fn', sh.body), k = $('#ft', sh.body), s = $('#fsd', sh.body); if (n) S.name = n.value; if (k) S.tk = k.value; if (s) S.seed = pnum(s.value); };
  (S.blk || []).forEach((b, i) => {
    on('bk' + i, e => { keepN(); b.k = e.value; sh.render(); }); on('bby' + i, e => { keepN(); b.by = e.value; sh.render(); }); on('bix' + i, e => { keepN(); b.ixg = +e.value; sh.render(); });
    on('bw' + i, e => { blkMove(S.blk, i, +e.value); S.blk.forEach((x, j) => { const l = $('#bwl' + j, sh.body), r = $('#bw' + j, sh.body); if (l) l.textContent = x.w + '%'; if (r) r.value = x.w; }); }, 'input'); on('bw' + i, e => { keepN(); S.bpre = ''; sh.render(); });
    if (b.k === 'prd') b.pi.forEach((x, j) => { on('bpw' + i + '_' + j, e => { blkMove(b.pi, j, +e.value); b.pi.forEach((y, m) => { const l = $('#bpl' + i + '_' + m, sh.body), r = $('#bpw' + i + '_' + m, sh.body); if (l) l.textContent = y.w + '%'; if (r) r.value = y.w; }); }, 'input'); on('bpw' + i + '_' + j, e => { keepN(); sh.render(); }); });
    on('bn' + i, e => { keepN(); b.n = +e.value; sh.render(); }); on('bnb' + i, e => { keepN(); b.nb = +e.value >= +e.max ? 0 : +e.value; sh.render(); });
  });
  on('bri', e => { keepN(); S.brisk = +e.value; S.blk = BLKP.ris(S.brisk); sh.render(); });
}
function blkAct(S, d, keep, sh) {
  const B = S.blk;
  if (d.bpre !== undefined) { keep(); S.bpre = d.bpre; S.blk = d.bpre === 'ris' ? BLKP.ris(S.brisk === undefined ? 50 : S.brisk) : BLKP[d.bpre](); sh.render(); return true; }
  if (!B) return false;
  if (d.brm !== undefined) { keep(); B.splice(+d.brm, 1); S.bpre = ''; sh.render(); return true; }
  if (d.badd !== undefined) { keep(); if (B.length < 8) B.push(blkMk('eq', 10)); S.bpre = ''; sh.render(); return true; }
  if (d.bnorm !== undefined) { keep(); const tot = B.reduce((q, b) => q + b.w, 0); if (tot > 0) { B.forEach(b => b.w = Math.round(b.w / tot * 100)); const dif = 100 - B.reduce((q, b) => q + b.w, 0); const m = B.reduce((x, b) => b.w > x.w ? b : x, B[0]); m.w += dif; } sh.render(); return true; }
  if (d.bxa !== undefined) { keep(); const i = +d.bxa; pickAsset(gs => { for (const g of gs) if (g < M.NS && !B[i].xg.includes(g)) B[i].xg.push(g); sh.render(); }, false, B[i].xg); return true; }
  if (d.bxd) { keep(); const [i, g] = d.bxd.split(':').map(Number), k = B[i].xg.indexOf(g); if (k >= 0) B[i].xg.splice(k, 1); sh.render(); return true; }
  if (d.binv) { keep(); const [i, v] = d.binv.split(':').map(Number); B[i].inv = v; sh.render(); return true; }
  if (d.bcm) { keep(); const [i, v] = d.bcm.split(':').map(Number), L = B[i].cm, k = L.indexOf(v); if (k >= 0) L.splice(k, 1); else L.push(v); sh.render(); return true; }
  if (d.bby) { keep(); const [i, v] = d.bby.split(':'); B[+i].by = v; sh.render(); return true; }
  if (d.bpa !== undefined) { keep(); const i = +d.bpa; pickAsset(gs => { for (const g of gs) if (!B[i].pi.some(x => x.g === g)) B[i].pi.push({ g, w: 0 }); blkEqual(B[i].pi); sh.render(); }, true, B[i].pi.map(x => x.g)); return true; }
  if (d.bpd) { keep(); const [i, g] = d.bpd.split(':').map(Number), L = B[i].pi, k = L.findIndex(x => x.g === g); if (k >= 0) { L.splice(k, 1); const t = L.reduce((q, x) => q + x.w, 0); if (t > 0) blkNorm(L); else blkEqual(L); } sh.render(); return true; }
  if (d.bpe !== undefined) { keep(); blkEqual(B[+d.bpe].pi); sh.render(); return true; }
  if (d.bwt) { keep(); const [i, v] = d.bwt.split(':'); B[+i].wt = v; sh.render(); return true; }
  if (d.bf) { keep(); const [i, f, v0] = d.bf.split(':'), v = f === 'ct' ? v0 : +v0, L = B[+i].fl[f], k = L.indexOf(v); if (k >= 0) L.splice(k, 1); else L.push(v); if (f === 'sc') B[+i].fl.sb = []; sh.render(); return true; }
  if (d.bcf) { keep(); const [i, f, v0] = d.bcf.split(':'), v = f === 'rt' ? v0 : +v0, b = B[+i]; b[f] = b[f] || []; const k = b[f].indexOf(v); if (k >= 0) b[f].splice(k, 1); else b[f].push(v); sh.render(); return true; }
  if (d.bct) { keep(); const [i, v] = d.bct.split(':').map(Number), L = B[i].cts, k = L.indexOf(v); if (k >= 0) L.splice(k, 1); else L.push(v); sh.render(); return true; }
  if (d.btn) { keep(); const [i, v] = d.btn.split(':').map(Number), L = B[i].tns, k = L.indexOf(v); if (k >= 0) L.splice(k, 1); else L.push(v); sh.render(); return true; }
  return false;
}

function openBlkEdit(gid) {
  const f = G.w.fundMap[gid]; if (!f || !f.blk) return;
  const S = { blk: JSON.parse(JSON.stringify(f.blk)), bpre: '', brisk: 50 };
  const sh = openSheet('Blocchi · ' + esc(f.name), () => blkHtml(S).replace(/<label class="f">Proposta del computer<\/label>[\s\S]*?<\/div>/, '<label class="f">Proposta del computer</label><div class="chips" style="flex-wrap:wrap;overflow:visible">' + [['pru', '70% Stato · 30% azioni'], ['cl', '60/40'], ['eq5', '50/50'], ['din', 'Dinamico'], ['red', 'Reddito'], ['glo', 'Globale']].map(([k, n]) => `<button class="chip" data-bpre="${k}">${n}</button>`).join('') + '</div>') + '<div class="row" style="gap:8px;margin-top:12px"><button class="btn ac" id="bsave">Applica</button><button class="btn ghost" id="bcanc">Annulla</button></div><div class="note">Ridefinire i blocchi costa circa 0,06% del valore per ogni 100% di movimento; il fondo si ribilancerà poi su queste regole.</div><div id="m"></div>', { wide: true, after: s => blkBind(s, S) });
  sh.onAct = t => {
    if (t.id === 'bcanc') { sh.close(); return true; }
    if (t.id === 'bsave') { const er = blkCheck(S); if (er) { $('#m', sh.body).innerHTML = `<div class="msg">${er}</div>`; return true; } const r = G.editFundBlocks(gid, blkRuleAll(S), S.blk); if (!r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; } sh.close(); toast('Composizione aggiornata'); refresh(true); return true; }
    return blkAct(S, t.dataset, () => {}, sh);
  };
}

