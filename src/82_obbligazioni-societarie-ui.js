/* ============ Mercato Vivo — obbligazioni societarie: schermate ============ */
function pbStatus(b) {
  const w = G.w;
  if (b.def) return 'in default · recupero ' + F.pc(b.rec || 0, 0);
  if (b.done) return 'rimborsata';
  return `${F.big(b.units * 100)} in circolazione · cedola ${F.n2(b.c * 100)}% · scade ${b.my} · prezzo ${F.n2(w.PX[b.gid])}`;
}
function pbBlock(c) {
  if (!G.pbOn || !G.pbOn()) return '';
  const L = G.pbList().filter(b => b.cid === c.id), d = G.w.day;
  const ban = G.p.pbBan && G.p.pbBan > d ? `<div class="note" style="color:var(--dn)">⚠ Emissioni bloccate ancora ${Math.ceil((G.p.pbBan - d) / 21)} mesi (default).</div>` : '';
  let h = `<h3>Obbligazioni</h3><div class="card"><div class="note" style="margin:0 0 8px">Raccogli denaro dal mercato invece che dalle banche. Paghi una cedola ogni anno (pesa sul conto economico) e rimborsi alla scadenza.${c.bd > 0 ? ' In circolazione: <b>' + eur(c.bd) + '</b>, cedole ' + eur(c.bdc || 0) + ' all\'anno.' : ''}</div>${ban}`;
  h += L.map(b => `<div class="row" style="margin-bottom:6px"><div class="sp"><b>${esc(b.name)}</b> <small class="mut">${esc(b.tk)}</small><div class="note" style="margin:0">${esc(pbStatus(b))}</div></div><button class="btn ghost sm" data-mgbond="${b.id}">Gestisci</button></div>`).join('');
  h += `<button class="btn ac blk" data-newbond="${c.id}" ${G.p.pbBan > d ? 'disabled' : ''}>＋ Emetti obbligazioni</button></div>`; return h;
}
function pbAssetRow(g) {
  const b = G.pbOf(g); if (!b) return '';
  const c = G.pbCo(b);
  return `<div class="card" style="margin:8px 0"><b>📜 Obbligazione di una tua società</b><div class="note" style="margin:4px 0 8px">${esc(b.cname)}: ${esc(pbStatus(b))}. Le cedole le paga la società; se non riesce a pagare o a rimborsare c'è il default.</div>${c ? `<button class="btn ghost sm" data-mgbond="${b.id}">Gestisci l'emissione</button>` : ''}</div>`;
}
function openBondWizard(cid) {
  const c = G.p.companies.find(x => x.id === cid); if (!c) return;
  const S = { face: String(Math.max(M.PB_MIN, Math.min(2e6, Math.floor(G.maxDebt(c) / 1e4) * 1e4))), tn: 5, cpn: '', auto: true };
  const num = x => { x = String(x).trim().replace(/\s|€|%/g, ''); const v = pnum(x); return isFinite(v) ? v : 0; };
  const sh = openSheet('Emetti obbligazioni · ' + esc(c.name), () => {
    const face = Math.round(num(S.face) / 1e4) * 1e4, T = S.tn; let q = G.pbQuote(c, face, T, 0); if (S.auto) S.cpn = String(q.fair).replace('.', ',');
    const cpn = num(S.cpn); q = G.pbQuote(c, face, T, cpn);
    let h = `<div class="note">Il mercato compra se la cedola è in linea con il rendimento richiesto, che dipende da quanto è indebitata la società e dai tassi. Con una cedola più bassa colloca solo una parte.</div>`;
    h += `<label class="f">Importo da emettere (€, minimo ${F.big(M.PB_MIN)})</label><input class="inp num" id="bf" inputmode="decimal" value="${esc(S.face)}"><div class="note">Debito ancora sostenibile dai conti: ${eur(G.maxDebt(c))}</div>`;
    h += `<label class="f">Durata</label><div class="chips">${M.PB_TEN.map(t => `<button class="chip ${S.tn === t ? 'on' : ''}" data-bt="${t}">${t} anni</button>`).join('')}</div>`;
    h += `<label class="f">Cedola annua (%)</label><div class="row" style="gap:8px"><input class="inp num sp" id="bc" inputmode="decimal" value="${esc(S.cpn)}"><button class="btn ghost sm" data-bauto="1">Rendimento di mercato</button></div>`;
    h += `<div class="card" style="margin-top:10px"><small class="mut">ANTEPRIMA</small><div class="grid3" style="margin-top:6px">${kvh('Rating atteso', q.rat)}${kvh('Rendimento di mercato', F.n2(q.yF) + '%')}${kvh('Domanda', F.n1(q.m) + '×', q.m >= 1 ? 'up' : 'dn')}${kvh('Collocato', F.big(q.placed))}${kvh('Costi', F.big(q.fee))}${kvh('Incasso netto', F.big(q.net))}</div><div class="note">Cedole: <b>${eur(q.cpnYear)}</b> all'anno. Leva dopo l'emissione: ${F.n1(q.lev)}× l'EBITDA. ${q.placed < face ? 'Il mercato non copre tutta l\'offerta: alza la cedola o riduci l\'importo.' : ''}</div></div>`;
    h += `<div class="note" style="color:var(--dn)">Se la cassa della società resta negativa per due mesi, o alla scadenza non si trovano i soldi per il capitale, è default: perdi la società, rispondi in parte con i tuoi soldi e per 5 anni nessuno ti presta denaro sul mercato.</div>`;
    h += `<div id="m"></div><button class="btn ac blk" style="margin-top:12px" id="go">Emetti</button>`; return h;
  }, { after: sh => {
    const bind = (id, fn) => { const e = $('#' + id, sh.body); if (e) e.addEventListener('change', () => fn(e)); };
    bind('bf', e => { S.face = e.value; sh.render(); }); bind('bc', e => { S.cpn = e.value; S.auto = false; sh.render(); });
  } });
  sh.onAct = t => {
    const d = t.dataset;
    if (d.bt) { const e = $('#bf', sh.body); if (e) S.face = e.value; S.tn = +d.bt; sh.render(); return true; }
    if (d.bauto) { const e = $('#bf', sh.body); if (e) S.face = e.value; S.auto = true; sh.render(); return true; }
    if (t.id === 'go') {
      const e = $('#bf', sh.body), k = $('#bc', sh.body); if (e) S.face = e.value; if (k) S.cpn = k.value;
      const r = G.pbIssue(cid, { face: num(S.face), tn: S.tn, cpn: num(S.cpn) });
      if (!r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; }
      toast('Obbligazioni emesse'); sh.close(); { const ts = topSheet(); if (ts && ts.render) ts.render(); } refresh(true); return true;
    }
    return false;
  };
  return sh;
}
function openBondManage(id) {
  const sh = openSheet('Obbligazioni', () => {
    const b = G.pbList().find(x => x.id === id); if (!b) return '<div class="note">Titolo non trovato.</div>';
    const w = G.w, c = G.pbCo(b);
    let h = `<div class="row"><div class="sp"><div class="hero num">${F.n2(w.PX[b.gid])}</div><div class="note" style="margin:0">${esc(b.name)} · ${esc(b.tk)}</div></div><div style="text-align:right"><b>${b.def ? 'D' : esc(b.rat)}</b><div class="note" style="margin:0">rating all'emissione</div></div></div>`;
    h += `<div class="grid3" style="margin-top:10px">${kvh('In circolazione', F.big(b.units * 100))}${kvh('Cedola', F.n2(b.c * 100) + '%')}${kvh('Scadenza', b.my + ' (' + F.n1(b.T) + 'A)')}${kvh('Rendimento', b.def ? '—' : F.n2(b.yN) + '%')}${kvh('Cedole annue', F.big(b.units * 100 * b.c))}${kvh('Emesso', F.big(b.face0))}</div>`;
    h += `<div class="note">${esc(pbStatus(b))}${c ? ' · società ' + esc(c.name) + ', cassa ' + eur(c.cash) : ''}</div><button class="btn ghost sm" data-ast="${b.gid}">Apri la scheda di mercato</button>`;
    if (!b.def && !b.done && c) {
      h += `<h3>Riacquisto</h3><div class="card"><div class="row" style="gap:8px"><input class="inp num sp" id="bq" inputmode="decimal" placeholder="Quante obbligazioni (valore nominale 100)"><button class="btn ghost sm" data-bb="1">Riacquista</button></div><div class="note">La società le compra sul mercato al prezzo di oggi (${F.n2(w.PX[b.gid])}) più un piccolo costo, con la propria cassa: così riduci il debito. Se il prezzo è sotto 100 ci guadagni.</div><div id="m"></div></div>`;
    }
    return h;
  });
  sh.onAct = t => {
    const d = t.dataset; if (d.ast !== undefined) { sh.close(); openAsset(+d.ast); return true; }
    if (d.bb) { const x = pnum($('#bq', sh.body).value); if (!x) { toast('Inserisci la quantità', true); return true; } const r = G.pbBuyback(id, x); if (!r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; } sh.render(); { const ts = topSheet(); if (ts && ts.render) ts.render(); } refresh(true); return true; }
    return false;
  };
  return sh;
}
