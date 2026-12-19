/* ============ Mercato Vivo — Ricerca: i titoli nei portafogli dei clienti ============ */
function rsBench(x) {
  // rendimento di riferimento a 12 mesi per il tipo di strumento
  const w = G.w, wf = w.funds.find(f => f.tk === 'MV1000'), wi = wf ? M.Res.info(G, wf.gid) : null, eq = wi && wi.r1y !== null && wi.r1y !== undefined ? wi.r1y : wf ? w.ret(wf.gid, 252) : 0, rf = Math.max(0, (w.pol || 0) / 100);
  if (x.k === 'b') return { v: rf + .005, n: 'tassi + 0,5%' };
  if (x.f) { const gp = M.fundGroup(x.f); if (gp === 'Obbligazionari') return { v: rf + .005, n: 'tassi + 0,5%' }; if (gp === 'Bilanciati') return { v: .6 * eq + .4 * (rf + .005), n: 'mix 60/40' }; }
  return { v: eq, n: 'indice mondiale' };
}
function rsHold() {
  const A = G.p.adv; if (!A) return null; const w = G.w, M0 = {}, cache = {};
  for (const c of A.clients) for (const g in c.pos) { const q = c.pos[g]; if (!(q > 0)) continue; const gg = +g, v = q * w.PX[gg]; if (v < 50) continue; const bk = (c.bk && c.bk[gg]) || v; (M0[gg] = M0[gg] || { g: gg, v: 0, bk: 0, cl: [] }); M0[gg].v += v; M0[gg].bk += bk; M0[gg].cl.push({ c, v, bk }); }
  const L = [], tot = { v: 0, poor: 0, watch: 0, short: 0 };
  for (const g in M0) {
    const h = M0[g], x = M.Res.info(G, h.g); if (!x) continue; const bn = rsBench(x), r1 = x.r1y, ex = r1 === null || r1 === undefined ? null : r1 - bn.v, why = [];
    let poor = false, watch = false;
    if (ex !== null && ex < -.03) { poor = true; why.push(`ha reso ${F.pct(r1, 1)} in 12 mesi, ${F.pc(Math.abs(ex), 1)} meno di ${bn.n} (${F.pct(bn.v, 1)})`); }
    if (r1 !== null && r1 !== undefined && r1 < 0 && !poor) { watch = true; why.push(`in perdita da 12 mesi (${F.pct(r1, 1)})`); }
    if (x.f && x.ter !== undefined) { const lim = x.kind === 'ETF' || x.k === 'e' ? .6 : 1.6; if (x.ter > lim) { watch = true; why.push(`costo alto: ${F.n2(x.ter)}% l'anno`); } }
    if (x.f && x.stars && x.stars <= 2) { watch = true; why.push(`giudizio basso (${x.stars}★)`); }
    if (x.k === 's') { const SE = M.Res.sectors(G).S[x.sec]; if (SE && SE.vc < 0 && r1 !== null && r1 < bn.v) { watch = true; why.push(`il settore ${SE.n.toLowerCase()} è ${SE.v.toLowerCase()}`); } }
    const st = poor ? 'poor' : watch ? 'watch' : 'ok', short = ex !== null && ex < 0 ? -ex * h.v : 0;
    L.push({ g: h.g, v: h.v, bk: h.bk, gain: h.bk > 0 ? h.v / h.bk - 1 : 0, cl: h.cl, x, r1, ex, bn, why, st, short }); tot.v += h.v; if (st === 'poor') { tot.poor += h.v; tot.short += short; } else if (st === 'watch') tot.watch += h.v;
  }
  return { L, tot, nCl: A.clients.length };
}
function rsHeldMap() { const A = G.p.adv, o = {}; if (!A) return o; for (const c of A.clients) for (const g in c.pos) if (c.pos[g] > 0) o[g] = (o[g] || 0) + 1; return o; }
function rsClients() {
  const S = rsS(), H = rsHold(); S.hf = S.hf || 'poor';
  if (!H || !H.nCl) return `<div class="card"><div class="note" style="margin:0">Non hai ancora clienti: quando ne avrai, qui vedrai quali titoli dei loro portafogli rendono poco.</div></div>`;
  const T = H.tot, sh = a => T.v ? F.pc(a / T.v, 0) : '0%', cnt = k => H.L.filter(r => r.st === k).length;
  let h = `<div class="card acc"><div class="row"><div class="sp"><small class="mut">PATRIMONIO IN TITOLI</small><div class="big">${F.big(T.v)}</div><small class="mut">${H.L.length} strumenti · ${H.nCl} clienti</small></div><div style="text-align:right"><small class="mut">RENDONO POCO</small><div class="big ${T.poor ? 'dn' : 'up'}">${sh(T.poor)}</div><small class="mut">${F.big(T.poor)} · ${cnt('poor')} strumenti</small></div></div>`
    + `<div class="bar" style="margin:10px 0 4px;height:10px;display:flex"><i style="width:${T.v ? T.poor / T.v * 100 : 0}%;background:var(--dn)"></i><i style="width:${T.v ? T.watch / T.v * 100 : 0}%;background:var(--ac)"></i><i style="flex:1;background:var(--up);opacity:.55"></i></div><div class="row" style="gap:12px;font-size:11.5px;flex-wrap:wrap"><span><span class="dn">●</span> rende poco ${sh(T.poor)}</span><span><span style="color:var(--ac)">●</span> da guardare ${sh(T.watch)}</span><span><span class="up">●</span> in ordine ${sh(T.v - T.poor - T.watch)}</span></div>`
    + `<div class="note" style="margin:8px 0 0">${T.poor ? `Rispetto al riferimento (indice mondiale per le azioni, tassi per le obbligazioni) questi titoli sono costati ai clienti circa <b class="dn">${F.big(T.short)}</b> in 12 mesi.` : 'Nessun titolo nei portafogli è rimasto indietro in modo netto sul riferimento.'}</div></div>`;
  h += `<div class="chips" style="margin:10px 0 8px">${[['poor', 'Rendono poco (' + cnt('poor') + ')'], ['watch', 'Da guardare (' + cnt('watch') + ')'], ['ok', 'In ordine (' + cnt('ok') + ')'], ['all', 'Tutti']].map(([k, n]) => rsChip('hf', k, S.hf === k, n)).join('')}</div>`;
  let L = H.L.filter(r => S.hf === 'all' || r.st === S.hf).sort((a, b) => S.hf === 'ok' ? b.v - a.v : (b.short - a.short) || (b.v - a.v));
  if (!L.length) return h + `<div class="card"><div class="note" style="margin:0">${S.hf === 'poor' ? 'Nessun titolo rende poco: ottimo lavoro.' : 'Nessuno strumento in questa lista.'}</div></div>`;
  const lim = (S.hp || 1) * 12;
  h += `<div class="card list" style="padding:2px 12px">${L.slice(0, lim).map(r => `<button class="li" data-rs="hold:${r.g}"><div class="t"><b>${r.st === 'poor' ? '🔻 ' : r.st === 'watch' ? '⚠️ ' : ''}${esc(r.x.name)}</b><small style="white-space:normal">${esc(r.x.cat)} · ${r.cl.length} client${r.cl.length === 1 ? 'e' : 'i'} · ${F.big(r.v)} · dall'acquisto <span class="${rsTone(r.gain)}">${F.pct(r.gain, 1)}</span></small><small style="white-space:normal" class="${r.st === 'ok' ? 'mut' : r.st === 'poor' ? 'dn' : ''}">${r.why.length ? esc(r.why[0].charAt(0).toUpperCase() + r.why[0].slice(1)) : 'In linea o meglio del riferimento'}</small></div><div class="p" style="text-align:right;min-width:92px"><b class="num ${rsTone(r.r1)}">${rsPct(r.r1, 1)}</b><span class="mut" style="font-size:11px;display:block">12 mesi</span>${r.ex !== null ? `<span class="num ${rsTone(r.ex)}" style="font-size:11.5px;display:block">${r.ex >= 0 ? '+' : '−'}${F.pc(Math.abs(r.ex), 1)} vs rif.</span>` : ''}</div></button>`).join('')}</div>`;
  if (L.length > lim) h += `<button class="btn ghost blk" data-rs="hmore:1">Mostra altri (${L.length - lim})</button>`;
  h += `<div class="note">"Rende poco" = in ritardo di oltre 3 punti sul riferimento negli ultimi 12 mesi. "Da guardare" = in perdita, costoso, giudizio basso o settore in difficoltà. Un titolo comprato da poco può risultare indietro solo per il momento: guarda anche il guadagno dall'acquisto di ogni cliente.</div>`;
  return h;
}
function openHold(g) {
  const sh = openSheet('Chi lo possiede', () => {
    const H = rsHold(), r = H && H.L.find(x => x.g === g); if (!r) { setTimeout(() => sh.close(), 0); return '<div class="note">Nessun cliente lo possiede più.</div>'; }
    const x = r.x; let h = `<div class="card acc"><b style="font-size:16px">${esc(x.name)}</b><div class="note" style="margin:2px 0 8px">${esc(x.cat)}${x.kind ? ' · ' + esc(x.kind) : ''}</div><div class="grid3">${kvh('12 mesi', rsPct(r.r1, 1), rsTone(r.r1))}${kvh('Riferimento', rsPct(r.bn.v, 1))}${kvh('Differenza', r.ex === null ? '–' : (r.ex >= 0 ? '+' : '−') + F.pc(Math.abs(r.ex), 1), rsTone(r.ex))}</div><div class="note" style="margin:8px 0 0">Riferimento: ${r.bn.n}. ${r.why.length ? '<b>' + r.why.map(w => esc(w.charAt(0).toUpperCase() + w.slice(1))).join('. ') + '.</b>' : 'Nessun problema segnalato.'}</div></div>`;
    h += `<h3>Clienti che lo hanno</h3><div class="card list" style="padding:2px 12px">${r.cl.slice().sort((a, b) => b.v - a.v).map(z => `<button class="li" data-ad="cl" data-a="${z.c.id}"><div class="t"><b>${esc(z.c.name)}</b><small style="white-space:normal">${F.pc(z.v / Math.max(1, G.advVal(z.c)), 0)} del suo patrimonio · guadagno dall'acquisto <span class="${cl(z.v - z.bk)}">${F.pct(z.bk > 0 ? z.v / z.bk - 1 : 0, 1)}</span></small></div><div class="p"><b class="num">${F.big(z.v)}</b></div></button>`).join('')}</div>`;
    let alt = []; if (x.k === 's') alt = M.Res.recsStocks(G, x.sec, 'cons').filter(a => a.g !== g).slice(0, 3); else if (x.f) alt = M.Res.recsFunds(G, x.f.kind, 'tutti', 'cons').filter(a => a.x.kind === x.kind && a.g !== g).slice(0, 3);
    if (alt.length) h += `<h3>Alternative consigliate</h3><div class="card list" style="padding:2px 12px">${alt.map(a => `<button class="li" data-rinfo="${a.g}"><div class="t"><b>${esc(G.w.A[a.g].name)}</b><small style="white-space:normal">${a.why[0] ? '✓ ' + esc(a.why[0][0]) : 'Equilibrato per costo e rischio'}</small></div><div class="p"><b class="num">${rsVote(a.score).toFixed(1).replace('.', ',')}</b><span class="mut" style="font-size:11px">voto /10</span></div></button>`).join('')}</div>`;
    h += `<div class="row" style="gap:8px;margin-top:10px"><button class="btn ghost sp" data-rinfo="${g}">Scheda Ricerca</button></div><div class="note">Per sostituirlo apri il cliente, vai in Portafoglio e sposta l'importo sull'alternativa scelta.</div>`;
    return h;
  }, { wide: true });
  return sh;
}

