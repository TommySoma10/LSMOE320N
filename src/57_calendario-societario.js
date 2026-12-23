/* ============ Calendario societario ============ */
function evInfo(g) {
  const w = G.w, d = w.day, o = w.offs[g], dd = d + o; let ke = 63 - (dd % 63), kd = 63 - ((dd + 31) % 63);
  const date = k => { let t = w.dates[d]; for (let i = 0; i < k; i++) t = M.nextDate(t); return t; };
  const P = w.PX[g], eps = w.eps[g]; let amt = Math.max(0, eps) * w.pay[g] / 4; if (amt > P * .018) amt = P * .018;
  return { ke, kd, de: date(ke), dd: date(kd), amt, yld: P > 0 ? amt * 4 / P : 0, pays: w.pay[g] > 0 && eps > 0 };
}
function evLabel(g, k) { const e = evInfo(g); if (k === 'e') return M.fmtDate(e.de) + ' (' + e.ke + ' gg)'; return e.pays ? M.fmtDate(e.dd) + ' (' + e.kd + ' gg)' : 'nessun dividendo'; }
function openAgenda() {
  openSheet('Calendario utili e cedole', sh => {
    const w = G.w, ids = new Set([...Object.keys(G.p.pos).map(Number), ...G.p.watch]); const ev = [];
    for (const g of ids) { if (g >= M.NS || !w.alive[g]) continue; const e = evInfo(g), mine = !!G.p.pos[g]; ev.push({ k: e.ke, g, t: 'Presentazione utili', mine }); if (e.pays) ev.push({ k: e.kd, g, t: 'Stacco dividendo ≈ ' + F.px(e.amt) + ' per azione (' + F.pc(e.yld, 1) + ' annuo)', mine }); }
    ev.sort((a, b) => a.k - b.k);
    const hc = Object.keys(G.p.pos).map(Number).filter(g => g < M.NS).length;
    let h = `<div class="note" style="margin-top:0">Date stimate per i titoli in portafoglio e tra i preferiti. Gli utili spostano il prezzo (sorpresa positiva o negativa); allo stacco del dividendo il prezzo scende dell'importo pagato ma incassi la cedola.</div>`;
    if (!ev.length) return h + '<div class="note">Nessun titolo azionario in portafoglio o tra i preferiti. Compra azioni o aggiungi stelle per vedere qui il calendario.</div>';
    h += '<div class="card list" style="padding:2px 12px">' + ev.slice(0, 60).map(e => { const date = (() => { let t = w.dates[w.day]; for (let i = 0; i < e.k; i++) t = M.nextDate(t); return t; })(); return `<button class="li" data-asset="${e.g}"><div class="t"><b>${e.mine ? '<span class="tag me">in portaf.</span>' : ''}${esc(w.A[e.g].name)}</b><small>${e.t}</small></div><div class="p"><b class="num">${M.fmtDate(date)}</b><span class="mut num" style="font-size:12.5px">tra ${e.k} gg</span></div></button>`; }).join('') + '</div>';
    return h;
  }, { wide: true });
}

