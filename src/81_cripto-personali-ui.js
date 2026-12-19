/* ============ Mercato Vivo — criptovalute personali: schermate ============ */
function cryptoBar() {
  if (!G.tokOn || !G.tokOn()) return '';
  const L = G.tokList(), act = L.filter(t => !t.dead && !t.collapsed).length, d = G.w.day;
  const ban = G.p.tokBan && G.p.tokBan > d ? `<div class="note" style="color:var(--dn)">⚠ Lanci bloccati ancora ${Math.ceil((G.p.tokBan - d) / 21)} mesi (sospetta truffa o crollo di una stablecoin).</div>` : '';
  return `<div class="card"><div class="row"><div class="sp"><b>🪙 Le tue cripto</b><div class="note" style="margin:0">${L.length ? act + ' attive su ' + L.length + ' lanciate. Compaiono qui sotto con la sigla scelta.' : 'Lancia un token (prezzo deciso dal mercato) o una stablecoin agganciata a 1 €, e guarda come reagisce il mercato.'}</div></div></div>${ban}<div class="row" style="gap:8px;margin-top:8px"><button class="btn ac sm" data-newcry>＋ Lancia una cripto</button>${L.length ? '<button class="btn ghost sm" data-mycry>Gestisci le tue</button>' : ''}</div></div>`;
}
function tokAssetRow(g) {
  const t = G.tokOf(g); if (!t) return '';
  return `<div class="card" style="margin:8px 0"><b>🪙 Tua cripto</b><div class="note" style="margin:4px 0 8px">${t.kind === 'tok' ? 'Token con pool di liquidità: ogni acquisto o vendita sposta il prezzo.' : 'Stablecoin agganciata a 1 €.'}</div><button class="btn ghost sm" data-mgc="${t.id}">Gestisci</button></div>`;
}
function tokStatus(t) {
  const w = G.w, P = w.PX[t.gid];
  if (t.kind === 'stb') { if (t.collapsed) return 'ha perso l\'aggancio · chiusa'; const cov = t.U > 0 ? t.res / t.U : 1; return `stablecoin · ${F.big(t.U)} in circolazione · copertura ${F.pc(cov, 0)}${t.paused ? ' · emissione sospesa' : ''}`; }
  return t.dead ? 'azzerata' : `token · prezzo ${F.px(P)} · capitalizz. ${F.big(P * t.S)}`;
}
function openMyCrypto() {
  const sh = openSheet('Le tue cripto', () => {
    const L = G.tokList(); if (!L.length) return '<div class="note">Non hai ancora lanciato nulla.</div><button class="btn ac blk" data-newcry>＋ Lancia una cripto</button>';
    return L.map(t => `<div class="card"><div class="row"><div class="sp"><b>${esc(t.name)}</b> <small class="mut">${esc(t.tk)}</small><div class="note" style="margin:0">${esc(tokStatus(t))}</div></div><button class="btn ghost sm" data-mgc="${t.id}">Gestisci</button></div></div>`).join('') + `<button class="btn ac blk" data-newcry>＋ Lancia un'altra cripto</button>`;
  });
  return sh;
}
function openCryptoWizard() {
  const S = { kind: 'tok', name: '', tk: '', S: '100000000', p0: '0,50', liq: '200000', sale: 20, dev: 1, aud: true, mkt: '50000', res0: '500000', rho: 100 };
  const num = x => { x = String(x).trim().replace(/\s|€/g, ''); const v = /^\d+\.\d{1,2}$/.test(x) ? +x : pnum(x); return isFinite(v) ? v : 0; };
  const sh = openSheet('Lancia una cripto', () => {
    const tok = S.kind === 'tok'; let h = `<div class="seg"><button data-ck="tok" class="${tok ? 'on' : ''}">Token</button><button data-ck="stb" class="${!tok ? 'on' : ''}">Stablecoin</button></div>`;
    h += `<div class="note">${tok ? 'Un token libero di salire o crollare. Un pool di liquidità fissa il prezzo: tu ci metti i soldi e una parte delle monete, il pubblico compra e vende contro il pool. Più liquidità, meno scossoni. Il mercato delle cripto, la qualità del progetto e il marketing fanno il resto: molti token falliscono.' : 'Una moneta che vale sempre 1 €. Tu tieni una riserva a garanzia: i soldi non coperti dalla riserva li incassi tu, ma se arriva una corsa ai rimborsi (crisi di mercato, fiducia che cala) e la riserva non basta, perdi l\'aggancio e paghi una multa.'}</div>`;
    h += `<label class="f">Nome</label><input class="inp" id="cn" maxlength="40" value="${esc(S.name)}" placeholder="${tok ? 'es. Aurora Coin' : 'es. Euro Sicuro'}"><label class="f">Sigla (3-6 caratteri)</label><input class="inp" id="ct" maxlength="6" value="${esc(S.tk)}" placeholder="${tok ? 'AURO' : 'EUSIC'}" autocapitalize="characters">`;
    if (tok) {
      const Sx = Math.round(num(S.S)), p0 = num(S.p0), R0 = num(S.liq), T0 = p0 > 0 ? R0 / p0 : 0, plan = Math.round(Sx * S.sale / 100), D = M.TOK_DEV[S.dev];
      const cost = D.cost + (S.aud ? M.TOK_AUD : 0) + M.TOK_LEGAL + num(S.mkt) + R0;
      h += `<label class="f">Monete totali</label><input class="inp num" id="cS" inputmode="decimal" value="${esc(S.S)}"><label class="f">Prezzo iniziale (€ per moneta)</label><input class="inp num" id="cp" inputmode="decimal" value="${esc(S.p0)}"><label class="f">Liquidità che metti nel pool (€)</label><input class="inp num" id="cl" inputmode="decimal" value="${esc(S.liq)}">`;
      h += `<label class="f">Quota venduta al pubblico nell'offerta iniziale: ${S.sale}%</label><input type="range" id="csale" min="0" max="60" step="5" value="${S.sale}"><div class="note">Il pubblico compra solo se il progetto lo convince (qualità e marketing): se la richiesta è bassa, il resto resta a te.</div>`;
      h += `<label class="f">Sviluppo</label><div class="chips">${M.TOK_DEV.map((x, i) => `<button class="chip ${S.dev === i ? 'on' : ''}" data-cdev="${i}">${x.n} · ${F.big(x.cost)}</button>`).join('')}</div><div class="note">Più sviluppo, più alta la qualità media del progetto: meno rischio di sparire nel nulla, più domanda iniziale.</div>`;
      h += `<label class="f">Audit di sicurezza (${F.big(M.TOK_AUD)})</label><div class="chips"><button class="chip ${S.aud ? 'on' : ''}" data-caud="1">Sì</button><button class="chip ${!S.aud ? 'on' : ''}" data-caud="0">No</button></div><div class="note">Senza audit il rischio di attacco hacker è circa 4 volte più alto.</div>`;
      h += `<label class="f">Marketing di lancio (€)</label><input class="inp num" id="cm" inputmode="decimal" value="${esc(S.mkt)}">`;
      h += `<div class="card" style="margin-top:10px"><small class="mut">RIEPILOGO</small><div class="grid3" style="margin-top:6px">${kvh('Valore di mercato', F.big(p0 * Sx))}${kvh('Monete nel pool', F.n0(T0))}${kvh('Monete tue', F.n0(Math.max(0, Sx - T0 - plan)))}</div><div class="note">Costo totale per te: <b>${eur(cost)}</b> (di cui ${eur(R0)} restano nel pool e contano nel tuo patrimonio). Legale e licenze: ${eur(M.TOK_LEGAL)}. Le monete che tieni si valutano per quanto il pool le pagherebbe davvero, non al prezzo di listino.</div></div>`;
    } else {
      const rho = S.rho / 100, res0 = num(S.res0);
      h += `<label class="f">Riserva iniziale (€) — diventa le prime monete in tuo possesso</label><input class="inp num" id="cr" inputmode="decimal" value="${esc(S.res0)}">`;
      h += `<label class="f">Riserva target: ${S.rho}% delle monete emesse</label><input type="range" id="crho" min="50" max="100" step="1" value="${S.rho}"><div class="note" style="${S.rho < 95 ? 'color:var(--dn)' : ''}">${S.rho >= 100 ? 'Riserva piena: sicura, ma guadagni solo gli interessi sulla riserva e una piccola commissione.' : S.rho >= 95 ? 'Riserva alta: regge solo se controlli la copertura e versi altra riserva quando scende (con le sole riserve iniziali, in qualche mese può esaurirsi). Incassi gli interessi e una piccola commissione.' : S.rho >= 90 ? 'Rischio medio: in una crisi di mercato la corsa ai rimborsi può esaurire la riserva.' : 'Rischio alto: con una riserva così bassa basta un po\' di panico per perdere l\'aggancio. La parte non coperta la incassi subito, ma è un debito verso chi possiede le monete.'}</div>`;
      h += `<label class="f">Marketing di lancio (€)</label><input class="inp num" id="cm" inputmode="decimal" value="${esc(S.mkt)}">`;
      h += `<div class="card" style="margin-top:10px"><small class="mut">RIEPILOGO</small><div class="note">Costo per te: <b>${eur(M.STB_LEGAL + num(S.mkt) + res0)}</b> (licenza ${eur(M.STB_LEGAL)}, marketing e riserva). La riserva è tua finché non viene riscattata; fa parte del tuo patrimonio al netto delle monete emesse.</div></div>`;
    }
    h += `<div id="m"></div><button class="btn ac blk" style="margin-top:12px" id="go">Lancia</button>`; return h;
  }, { after: sh => {
    const bind = (id, fn, ev) => { const e = $('#' + id, sh.body); if (e) e.addEventListener(ev || 'input', () => fn(e)); };
    bind('cn', e => S.name = e.value); bind('ct', e => { S.tk = e.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); e.value = S.tk; });
    for (const [id, k] of [['cS', 'S'], ['cp', 'p0'], ['cl', 'liq'], ['cm', 'mkt'], ['cr', 'res0']]) bind(id, e => S[k] = e.value, 'change');
    bind('csale', e => { S.sale = +e.value; sh.render(); }, 'change'); bind('crho', e => { S.rho = +e.value; sh.render(); }, 'change');
    for (const id of ['cS', 'cp', 'cl', 'cm', 'cr']) bind(id, () => { const keep = {}; sh.render(); }, 'change');
  } });
  sh.onAct = t => {
    const d = t.dataset, keep = () => { const n = $('#cn', sh.body), k = $('#ct', sh.body); if (n) S.name = n.value; if (k) S.tk = k.value; for (const [id, kk] of [['cS', 'S'], ['cp', 'p0'], ['cl', 'liq'], ['cm', 'mkt'], ['cr', 'res0']]) { const e = $('#' + id, sh.body); if (e) S[kk] = e.value; } };
    if (d.ck) { keep(); S.kind = d.ck; sh.render(); return true; }
    if (d.cdev !== undefined) { keep(); S.dev = +d.cdev; sh.render(); return true; }
    if (d.caud !== undefined) { keep(); S.aud = d.caud === '1'; sh.render(); return true; }
    if (t.id === 'go') {
      keep(); const base = { kind: S.kind, name: S.name, tk: S.tk, mkt: num(S.mkt) };
      const spec = S.kind === 'tok' ? Object.assign(base, { S: num(S.S), p0: num(S.p0), liq: num(S.liq), sale: S.sale / 100, dev: S.dev, aud: S.aud }) : Object.assign(base, { res0: num(S.res0), rho: S.rho / 100 });
      const r = G.tokCreate(spec); if (!r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg)}</div>`; return true; }
      sh.close(); refresh(true); openCryptoManage(r.t.id); return true;
    }
    return false;
  };
}
function openCryptoManage(id) {
  const t0 = G.tokList().find(x => x.id === id); if (!t0) return;
  const sh = openSheet(esc(t0.name), () => {
    const t = G.tokList().find(x => x.id === id), w = G.w, P = w.PX[t.gid], pos = G.p.pos[t.gid]; let h = '';
    const msg = '<div id="m"></div>';
    if (t.kind === 'tok') {
      h += `<div class="grid3">${kvh('Prezzo', F.px(P))}${kvh('Capitaliz.', F.big(P * t.S))}${kvh('1 mese', F.pct(w.ret(t.gid, 21), 1))}${kvh('Pool in €', F.big(t.R))}${kvh('Monete nel pool', F.n0(t.T))}${kvh('Monete tue', F.n0(pos ? pos.q : 0))}</div>`;
      h += `<div class="note">Entusiasmo del mercato: <b>${t.H > .8 ? 'alto' : t.H > .3 ? 'medio' : 'basso'}</b> · qualità del progetto ${'★'.repeat(Math.max(1, Math.round(t.Q * 5)))} · audit ${t.aud ? 'sì' : 'no'} · marketing speso ${F.big(t.mkt)}${t.dead ? ' · <b>azzerata</b>' : ''}</div>`;
      if (t.rugTo > w.day) h += `<div class="note" style="color:var(--dn)">⚠ Sospetta truffa: per ancora ${Math.ceil((t.rugTo - w.day) / 21)} mesi la fiducia è a terra e il prezzo soffre.</div>`;
      h += `<div class="row" style="gap:8px;margin-top:8px"><button class="btn ac sm" data-ast="${t.gid}">Compra / vendi</button></div>`;
      h += `<h3>Marketing</h3><div class="row" style="gap:8px"><input class="inp num sp" id="mk" inputmode="decimal" placeholder="Budget in € (min 10.000)"><button class="btn sm" data-cact="mk">Lancia campagna</button></div><div class="note">Fa salire l'entusiasmo per qualche settimana; poi svanisce.</div>`;
      h += `<h3>Liquidità del pool</h3><div class="row" style="gap:8px"><input class="inp num sp" id="la" inputmode="decimal" placeholder="€ da aggiungere (con altrettante monete)"><button class="btn sm" data-cact="la">Aggiungi</button></div>`;
      h += `<div class="row" style="gap:8px;margin-top:8px"><select class="inp sp" id="lr"><option value="10">Ritira il 10%</option><option value="25">Ritira il 25%</option><option value="50">Ritira il 50%</option></select><button class="btn ghost sm" data-cact="lr">Ritira</button></div><div class="note">⚠ Estrarre dal pool più del 35% del suo massimo in un mese (ritiri o vendite delle tue monete), o vendere oltre il 15% delle monete, è considerato una truffa: multa del 10% dei proventi, fiducia azzerata e nessun nuovo lancio per 2 anni.</div>`;
    } else {
      const cov = t.U > 0 ? t.res / t.U : 1;
      h += `<div class="grid3">${kvh('Prezzo', F.px(P))}${kvh('In circolazione', F.big(t.U))}${kvh('Riserva', F.big(t.res))}${kvh('Copertura', F.pc(cov, 1))}${kvh('Commissioni', F.big(t.fees))}${kvh('Fiducia', F.pc(t.trust, 0))}</div>`;
      h += t.collapsed ? `<div class="note" style="color:var(--dn)">Ha perso l'aggancio: le riserve non sono bastate. Il progetto è chiuso e il buco di riserva è rimasto a tuo carico.</div>` : `<div class="note" style="${cov < .95 ? 'color:var(--dn)' : ''}">${cov >= .97 ? 'Copertura solida.' : cov >= .9 ? 'Copertura sotto il 97%: se il mercato va in crisi rischi la corsa ai rimborsi.' : '⚠ Copertura bassa: la corsa ai rimborsi può esaurire la riserva. Aggiungi riserva subito.'} Obiettivo ${F.pc(t.rho, 0)} · interessi maturati sulla riserva ${F.big(t.interest)}.</div>`;
      if (!t.collapsed) {
        h += `<div class="row" style="gap:8px;margin-top:8px"><button class="btn ac sm" data-ast="${t.gid}">Compra / vendi</button><button class="btn ghost sm" data-cact="pz">${t.paused ? 'Riprendi emissione' : 'Sospendi emissione'}</button></div>`;
        h += `<h3>Riserva target</h3><label class="f">${F.pc(t.rho, 0)} delle monete emesse</label><input type="range" id="sr" min="50" max="100" step="1" value="${Math.round(t.rho * 100)}"><button class="btn sm" data-cact="sr" style="margin-top:6px">Applica</button><div class="note">Alzandola servono contanti subito per integrare la riserva; abbassandola l'eccedenza torna a te, il rischio sale e se la stablecoin crolla il buco di riserva resta a tuo carico.</div>`;
        h += `<h3>Riserva</h3><div class="row" style="gap:8px"><input class="inp num sp" id="sa" inputmode="decimal" placeholder="€ da versare"><button class="btn sm" data-cact="sa">Versa</button></div><div class="row" style="gap:8px;margin-top:8px"><input class="inp num sp" id="sw" inputmode="decimal" placeholder="€ da prelevare (solo oltre il 100%)"><button class="btn ghost sm" data-cact="sw">Preleva</button></div>`;
        h += `<h3>Marketing</h3><div class="row" style="gap:8px"><input class="inp num sp" id="mk" inputmode="decimal" placeholder="Budget in € (min 10.000)"><button class="btn sm" data-cact="mk">Lancia campagna</button></div>`;
      }
    }
    return h + msg;
  });
  sh.onAct = t => {
    const d = t.dataset; if (d.ast !== undefined) { sh.close(); openAsset(+d.ast); return true; } if (!d.cact) return false;
    const v = id => { const e = $('#' + id, sh.body); return e ? pnum(e.value) : 0; }, a = d.cact; let r;
    if (a === 'mk') r = G.tokMarketing(id, v('mk')); else if (a === 'la') r = G.tokLiqAdd(id, v('la')); else if (a === 'lr') r = G.tokLiqRemove(id, +$('#lr', sh.body).value / 100);
    else if (a === 'sr') r = G.stbRho(id, +$('#sr', sh.body).value / 100); else if (a === 'sa') r = G.stbReserve(id, v('sa')); else if (a === 'sw') r = G.stbReserve(id, -v('sw')); else if (a === 'pz') r = G.stbPause(id);
    if (r && !r.ok) { $('#m', sh.body).innerHTML = `<div class="msg">${esc(r.msg || 'Operazione non riuscita')}</div>`; return true; }
    refresh(true); sh.render(); return true;
  };
}
