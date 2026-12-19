/* ============ Derivati: catena opzioni e futures ============ */
const niceStep = x => { const e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
function openDerivs(g) {
  const S = { k: 1, call: true, K: null, n: 1, fn: 1 };
  const sh = openSheet('Opzioni e futures · ' + esc(G.w.A[g].name), sh => {
    const w = G.w, sp = G.px(g), slots = G.expSlots(), sl = slots[S.k], step = niceStep(sp * .025);
    const Ks = [.8, .85, .9, .95, 1, 1.05, 1.1, 1.15, 1.2].map(m => Math.max(step, Math.round(sp * m / step) * step)).filter((v, i, a) => a.indexOf(v) === i);
    if (S.K === null || !Ks.includes(S.K)) S.K = Ks.reduce((b, k) => Math.abs(k - sp) < Math.abs(b - sp) ? k : b, Ks[0]);
    let h = `<div class="note" style="margin-top:0">Un'<b>opzione</b> dà il diritto (non l'obbligo) di comprare (<b>call</b>) o vendere (<b>put</b>) a un prezzo prefissato (<b>strike</b>) alla scadenza. Chi compra rischia solo il premio pagato; chi vende incassa il premio ma può perdere molto di più, quindi serve margine. Ogni contratto vale ${M.OPM} unità. Regolamento in contanti alla scadenza.</div>`;
    h += `<div class="grid3">${kvh('Prezzo sottostante', F.px(sp))}${kvh('Volatilità attesa', F.pc(G.volOf(g), 0))}${kvh('Tasso', F.n2(w.pol) + '%')}</div>`;
    h += `<h3>Scadenza</h3><div class="seg">${slots.map((s, i) => `<button data-dexp="${i}" class="${S.k === i ? 'on' : ''}">${M.fmtDate(G.expDate(s.exp)).slice(0, 6)} · ${s.days}g</button>`).join('')}</div>`;
    h += `<h3>Catena</h3><div class="card" style="padding:4px 8px"><div class="row" style="font-size:11.5px;padding:4px 0"><span class="sp mut" style="text-align:center">CALL (premio)</span><span class="mut" style="width:70px;text-align:center">STRIKE</span><span class="sp mut" style="text-align:center">PUT (premio)</span></div>`;
    h += Ks.map(K => { const c = G.optQuote(g, true, K, sl.exp), p = G.optQuote(g, false, K, sl.exp); const itmC = K < sp, atm = Math.abs(K - sp) < step * .6; return `<div class="row" style="gap:4px;padding:3px 0;border-top:1px solid var(--line,#8883)"><button class="chip ${S.K === K && S.call ? 'on' : ''}" data-dsel="c:${K}" style="flex:1;${itmC ? 'font-weight:700' : ''}">${F.n2(c.ask)}</button><b class="num" style="width:70px;text-align:center;${atm ? 'color:var(--ac)' : ''}">${F.px(K)}</b><button class="chip ${S.K === K && !S.call ? 'on' : ''}" data-dsel="p:${K}" style="flex:1;${!itmC && !atm ? 'font-weight:700' : ''}">${F.n2(p.ask)}</button></div>`; }).join('') + '</div><div class="note">Il grassetto indica le opzioni già “in the money”, cioè con valore intrinseco.</div>';
    const q = G.optQuote(g, S.call, S.K, sl.exp), be = S.call ? S.K + q.ask : S.K - q.ask, cost = q.ask * M.OPM * S.n, got = q.bid * M.OPM * S.n, marg = .3 * M.OPM * sp * S.n;
    h += `<h3>Il tuo ordine</h3><div class="card"><b>${S.call ? 'Call' : 'Put'} strike ${F.px(S.K)} · scade ${M.fmtDate(G.expDate(sl.exp))}</b><div class="grid3" style="margin-top:8px">${kvh('Acquisto (ask)', F.n2(q.ask))}${kvh('Vendita (bid)', F.n2(q.bid))}${kvh('Pareggio', F.px(be))}</div><div class="row" style="margin:10px 0"><button class="btn ghost sm" data-dstep="o:-1">−</button><b class="num sp" style="text-align:center">${S.n} ${S.n === 1 ? 'contratto' : 'contratti'}</b><button class="btn ghost sm" data-dstep="o:1">+</button><button class="btn ghost sm" data-dstep="o:5">+5</button></div><div class="grid2"><button class="btn ac" data-dbuy>Compra · ${eur(cost)}</button><button class="btn ghost" data-dsell>Vendi (scrivi) · incassi ${eur(got)}</button></div><div class="note" style="margin-bottom:0">Compri: perdita massima ${eur(cost)}${S.call ? ', guadagno illimitato' : ''}. Vendi: margine richiesto circa ${eur(marg)} e rischio elevato.</div></div>`;
    if (G.futable(g)) {
      const fe = G.futSlot(), F0 = G.futPrice(g, fe), not = F0 * M.FUM * S.fn;
      h += `<h3>Future sull'indice</h3><div class="card"><div class="note" style="margin-top:0">Un <b>future</b> è un impegno a comprare (long) o vendere (short) l'indice a una data futura. Non paghi nulla subito: versi un margine e ogni giorno guadagni o perdi la variazione del prezzo (variation margin), accreditata o addebitata sulla liquidità. Alla scadenza si chiude in contanti.</div><div class="grid3">${kvh('Prezzo future', F.px(F0))}${kvh('Scadenza', M.fmtDate(G.expDate(fe)).slice(0, 6))}${kvh('Valore contratto', eur(F0 * M.FUM))}</div><div class="row" style="margin:10px 0"><button class="btn ghost sm" data-dstep="f:-1">−</button><b class="num sp" style="text-align:center">${S.fn} ${S.fn === 1 ? 'contratto' : 'contratti'} · esposizione ${eur(not)}</b><button class="btn ghost sm" data-dstep="f:1">+</button></div><div class="grid2"><button class="btn ac" data-fbuy>Long (sale = guadagni)</button><button class="btn ghost" data-fsell>Short (scende = guadagni)</button></div><div class="note" style="margin-bottom:0">Effetto leva: una variazione dell'1% dell'indice vale circa ${eur(not * .01)} sul tuo patrimonio.</div></div>`;
    }
    return h;
  }, { wide: true });
  sh.onAct = t => {
    const d = t.dataset, res = r => { toast(r.ok ? 'Eseguito' : r.msg, !r.ok); sh.render(); if (typeof refresh === 'function') refresh(false); };
    if (d.dexp !== undefined) { S.k = +d.dexp; sh.render(); return true; }
    if (d.dsel !== undefined) { const [ty, K] = d.dsel.split(':'); S.call = ty === 'c'; S.K = +K; sh.render(); return true; }
    if (d.dstep !== undefined) { const [k, v] = d.dstep.split(':'); if (k === 'o') S.n = Math.max(1, S.n + +v); else S.fn = Math.max(1, S.fn + +v); sh.render(); return true; }
    if (d.dbuy !== undefined) { res(G.optTrade(g, S.call, S.K, G.expSlots()[S.k].exp, S.n)); return true; }
    if (d.dsell !== undefined) { res(G.optTrade(g, S.call, S.K, G.expSlots()[S.k].exp, -S.n)); return true; }
    if (d.fbuy !== undefined) { res(G.futTrade(g, S.fn)); return true; }
    if (d.fsell !== undefined) { res(G.futTrade(g, -S.fn)); return true; }
    return false;
  };
}
function derPositionsHtml() {
  const p = G.p, w = G.w; if (!p.opts.length && !p.futs.length) return '';
  let h = '<h3>Derivati</h3><div class="card list" style="padding:2px 12px">';
  for (const o of p.opts) { const q = G.optQuote(o.g, o.call, o.K, o.exp), val = o.q * M.OPM * q.mid, pl = (q.mid - o.c) * M.OPM * o.q; h += `<div class="li" style="cursor:default"><div class="t"><b>${o.q < 0 ? '<span class="tag ins">venduta</span>' : ''}${o.call ? 'Call' : 'Put'} ${esc(G.tkOf(o.g))} ${F.px(o.K)}</b><small>${Math.abs(o.q)} contr. · scade ${M.fmtDate(G.expDate(o.exp))} · premio medio ${F.n2(o.c)}</small></div><div class="p"><b class="num">${eur(val)}</b><span class="num ${cl(pl)}" style="font-size:12.5px">${eur(pl)}</span><button class="btn ghost sm" data-copt="${o.id}" style="margin-top:4px">Chiudi</button></div></div>`; }
  for (const f of p.futs) { const F0 = G.futPrice(f.g, f.exp), pl = f.q * M.FUM * (F0 - f.last); h += `<div class="li" style="cursor:default"><div class="t"><b>${f.q < 0 ? '<span class="tag ins">short</span>' : ''}Future ${esc(G.nameOf(f.g))}</b><small>${Math.abs(f.q)} contr. · scade ${M.fmtDate(G.expDate(f.exp))} · prezzo ${F.px(F0)}</small></div><div class="p"><b class="num">${eur(Math.abs(f.q) * M.FUM * F0)}</b><span class="mut" style="font-size:12px">esposizione</span><button class="btn ghost sm" data-cfut="${f.id}" style="margin-top:4px">Chiudi</button></div></div>`; }
  return h + '</div>';
}

