/* ============ Mercato Vivo — percorsi e carriera: interfaccia (v3.41) ============ */
const carV = (x, f) => f === 'e' ? F.big(x) : f === 'p' ? F.pc(x, 0) : F.n1(x).replace(/,0$/, '');
const carReq = x => x.f === 'b' ? `<div class="row" style="padding:3px 0"><span class="sp">${x.n}</span><b class="${x.ok ? 'up' : 'mut'}">${x.ok ? 'fatto' : 'non ancora'}</b></div>` : `<div class="row" style="padding:3px 0;gap:8px"><span class="sp">${x.n}</span><b class="num ${x.ok ? 'up' : ''}" style="white-space:nowrap">${carV(Math.min(x.v, x.t * 99), x.f)} <span class="mut">/ ${carV(x.t, x.f)}</span></b></div>`;
/* striscia compatta: titolo attuale e prossima tappa */
function carStrip(only) {
  if (!G.p.car || !G.p.car.on) G.carCheck(); if (only && !only.includes(G.carKey())) return '';
  const C = G.carState(), n = C.nx;
  if (ppOn()) return `<button class="card" data-car style="display:block;width:100%;text-align:left;padding:8px 14px"><small class="mut"><b>${esc(C.title)}</b>, ${C.lv} di ${C.tot}${n ? '. Prossima tappa: ' + esc(n.t) : ''} ›</small></button>`; /* con i primi passi in vista basta una riga */
  return `<button class="card" data-car style="display:block;width:100%;text-align:left;padding:10px 14px"><div class="row" style="gap:8px"><div class="sp"><b>${esc(C.title)}</b> <small class="mut">${esc(C.n)}, ${C.lv} di ${C.tot}</small></div><small class="mut">Percorso ›</small></div>${n ? `<div class="bar" style="margin:7px 0 5px"><i style="width:${Math.max(2, n.p * 100)}%"></i></div><div class="note" style="margin:0">Prossima tappa: ${esc(n.t)}</div>` : '<div class="note" style="margin:4px 0 0">Hai completato tutto il percorso.</div>'}</button>`;
}
function openCareer() {
  const st = { k: null, all: false }; const sh = openSheet('Percorso e carriera', () => {
    const cur = G.carKey(), C = G.carState(st.k || cur), n = C.nx, yr = d => 'anno ' + (Math.floor(d / 252) + 1);
    let h = `<div class="card acc" style="text-align:center"><small class="mut">${esc(C.n.toUpperCase())}</small><div class="hero" style="font-size:26px">${esc(C.title)}</div><div class="note" style="margin-bottom:0">${esc(C.d)} ${C.lv} tappe su ${C.tot}.</div></div>`;
    if (n) h += `<h3>Prossima tappa</h3><div class="card"><b style="font-size:16px">${esc(n.n)}</b><div class="note" style="margin:2px 0 6px">${esc(n.t)}</div>${n.r.map(carReq).join('')}<div class="bar" style="margin:8px 0 6px"><i style="width:${Math.max(2, n.p * 100)}%"></i></div><div class="note" style="margin-bottom:0">${esc(n.tip)}</div></div>`;
    h += `<h3>Tutte le tappe</h3><div class="card">${C.S.map((s, i) => `<div class="row" style="padding:7px 0;gap:10px;align-items:flex-start;${i ? 'border-top:1px solid var(--bd)' : ''}"><b class="num ${s.d !== undefined ? 'up' : 'mut'}" style="min-width:20px">${s.d !== undefined ? '✓' : i + 1}</b><div class="sp"><b class="${s.d !== undefined || s.now ? '' : 'mut'}">${esc(s.n)}</b><div class="note" style="margin:0">${esc(s.t)}</div></div><small class="mut" style="white-space:nowrap">${s.d !== undefined ? yr(s.d) : ''}</small></div>`).join('')}</div>`;
    if (C.k !== cur) h += `<button class="btn ac blk" data-carpin="${C.k}" style="margin-bottom:10px">Segui questo percorso</button>`;
    h += `<h3>Altri percorsi</h3><div class="note" style="margin-top:0">Puoi portarne avanti più di uno: contano tutti.</div>${Object.keys(M.CAR).filter(k => k !== C.k).map(k => { const x = G.carState(k); return `<button class="opt" data-carsee="${k}"><div class="row"><b class="sp">${esc(x.n)}${k === cur ? ' <span class="tag">il tuo</span>' : ''}</b><span class="num mut">${x.lv}/${x.tot}</span></div><small>${x.lv ? esc(x.title) + '. ' : ''}${esc(x.d)}</small></button>`; }).join('')}`;
    const H = G.carHist(); if (H.length) h += `<h3>La tua storia</h3><div class="card">${H.slice(0, st.all ? 99 : 8).map(x => `<div class="row" style="padding:4px 0;gap:8px"><div class="sp">${esc(x.n)} <small class="mut">${esc(M.CAR[x.k].n)}</small></div><small class="num mut" style="white-space:nowrap">${M.fmtDate(G.w.dates[x.d])}</small></div>`).join('')}${H.length > 8 && !st.all ? '<button class="btn ghost sm" data-carall style="margin-top:6px">Mostra tutto</button>' : ''}</div>`;
    return h + '<button class="btn ghost blk" data-ach>Altri traguardi e riepilogo annuale</button>';
  });
  sh.onAct = t => { const d = t.dataset; if (d.carsee) { st.k = d.carsee; sh.render(); sh.body.scrollTop = 0; return true; } if (d.carpin) { G.carPin(d.carpin); st.k = null; toast('Ora segui: ' + M.CAR[d.carpin].n); sh.render(); refresh(true); return true; } if (d.carall !== undefined) { st.all = true; sh.render(); return true; } return false; };
  return sh;
}
document.addEventListener('click', e => { const t = e.target && e.target.closest ? e.target.closest('[data-car]') : null; if (!t || typeof G === 'undefined' || !G) return; e.preventDefault(); openCareer(); });
