/* ============ Mercato Vivo — clienti istituzionali, deleghe e piattaforme (ext >= 21): scheda nella società di gestione ============ */
function instCard() {
  const a = G.p.am; if (!a || a.emp || G.w.ext < 21) return ''; const S = a.inst; if (!S || (!S.ms.length && !S.of.length && !S.pl.length)) return '';
  const btn = (k, label, id, kind, cls) => `<button class="btn ${cls || 'ghost'} sm" data-inst="${k}" data-a="${id}"${kind ? ` data-b="${kind}"` : ''}>${label}</button>`;
  const T = t => M.INST_T[t] || 'Cliente', pc = (x, tot) => tot > 0 ? F.pc(x / tot, 0) : '–';
  let h = '';
  if (S.of.length) {
    h += '<h3>Proposte di clienti e di altri gestori</h3>';
    for (const o of S.of) {
      const wk = Math.max(1, Math.round((o.exp - G.w.day) / 5)), tail = `<div class="note" style="margin:6px 0 8px;font-size:12px">Scade tra ${wk} settimane${o.cn ? ' · hai già trattato' : ''}.</div>`;
      const acts = (neg) => `<div class="row" style="gap:8px;flex-wrap:wrap">${btn('acc', 'Accetta', o.id, '', 'primary')}${o.cn ? '' : btn('neg', neg, o.id)}${btn('dec', 'Rifiuta', o.id)}</div>`;
      if (o.k === 'pl') {
        h += `<div class="card acc"><div class="note" style="margin:0"><b>${esc(o.rn)}</b> (${T(o.rt)}) vuole inserire <b>${esc(o.gn)}</b> nella sua piattaforma di distribuzione${o.cat ? ' come fondo ' + M.INST_CAT[o.cat] : ''}. La raccolta del fondo cresce, ma trattiene il <b>${Math.round(o.share * 100)}%</b> della commissione che incassi su quel fondo. Resta in piattaforma finché rispetta le sue regole: categoria, volatilità, costo e almeno 3 stelle.</div>${tail}${acts('Tratta la quota')}</div>`;
        continue;
      }
      const del = o.k === 'del', share = pc(o.size, G.amAum() + o.size);
      h += `<div class="card acc"><div class="note" style="margin:0"><b>${esc(o.rn)}</b> (${T(o.rt)}) ${del ? `vuole <b>delegarti la gestione ${esc(M.instCatTxt(o))}</b> del suo fondo «${esc(o.fn)}»` : `vuole affidarti un <b>mandato ${esc(M.instCatTxt(o))}</b>${o.wl ? ' con il <b>marchio della banca</b> (fondo bianco: la sua rete lo distribuisce)' : ''}`} per <b>${F.big(o.size)}</b>, commissione <b>${F.n2(o.fee)}%</b> l'anno.${o.why ? ` <i>${esc(o.why)}</i>` : ''}</div>
      <div class="note" style="margin:6px 0 0;font-size:12px">${del ? `Gestore con ${F.big(o.P)} di patrimonio` : `Patrimonio del cliente circa ${F.big(o.P)}`}${o.want > o.size ? ` · avrebbe voluto ${F.big(o.want)}, ma oltre il ${share} del tuo patrimonio sarebbe troppa concentrazione` : ''} · pesa il ${share} del tuo patrimonio gestito.</div>
      <div class="note" style="margin:6px 0 0;font-size:12px"><b>Vincoli:</b> ${esc(G.instReqTxt(o))}. Benchmark: ${esc(G.instBenchTxt(o))}. ${!del && G.rivBidTxt && G.rivBidTxt(o) ? `<b>Gara:</b> il cliente confronta il tuo fondo con ${esc(G.rivBidTxt(o))}. ` : ''}${o.custom ? `<b>Su misura:</b> ${o.fk === 'e' ? 'serve un tuo ETF' : 'serve un tuo fondo gestito'} che rispetti questi vincoli; se non ce l'hai, puoi crearlo entro la scadenza. ` : ''}Dopo l'accettazione c'è una due diligence di 4 settimane; poi ogni 3 mesi un esame sul rendimento e sui vincoli: due esami negativi di fila e il mandato viene revocato.</div>${tail}${acts('Tratta la commissione')}</div>`;
    }
  }
  if (S.ms.length || S.pl.length) {
    h += `<h3>Clienti, deleghe e piattaforme</h3><div class="card" style="padding:4px 12px"><div class="note" style="margin:6px 0">In gestione per conto di clienti: <b>${F.big(G.instAum())}</b> · posti usati ${S.ms.length + S.pl.length} su ${G.instLim() * 2}</div>`;
    for (const m of S.ms) {
      const cat = m.cat || m.cls, dd = m.dd ? Math.max(1, Math.ceil((m.dd - G.w.day) / 5)) : 0;
      const st = dd ? `due diligence in corso: ancora ${dd} settimane` : m.rel === undefined ? 'prima revisione a breve' : (m.bad >= 1 ? 'sotto osservazione' + (m.why ? ' (' + m.why + ')' : '') : 'ok') + ' · ' + F.pct(m.rel, 1) + ' sul benchmark';
      h += `<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="row"><div class="sp"><b>${esc(m.rn)}</b><div class="note" style="margin:0">${m.k === 'del' ? 'Delega' : 'Mandato'} ${esc(M.instCatTxt(m))}${m.wl ? ' · marchio della banca' : ''} · gestito come ${esc(m.gn)} · commissione ${F.n2(m.fee)}%</div><div class="note" style="margin:0">${st}</div></div><div style="text-align:right"><b class="num">${F.big(dd ? m.size : m.aum)}</b><div class="note" style="margin:0">${dd ? 'in arrivo' : 'incassati ' + F.big(m.earn)}</div></div></div><div style="margin-top:6px">${btn('end', 'Rinuncia', m.id, 'm')}</div></div>`;
    }
    for (const p of S.pl) h += `<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><div class="row"><div class="sp"><b>${esc(p.rn)}</b><div class="note" style="margin:0">Piattaforma · ${esc(p.gn)} · quota ceduta ${Math.round(p.share * 100)}%</div><div class="note" style="margin:0">raccolta portata ${F.big(p.fl)} · commissioni cedute ${F.big(p.rc)}${p.bad ? ' · sotto osservazione' + (p.why ? ' (' + p.why + ')' : '') : ''}</div></div></div><div style="margin-top:6px">${btn('end', 'Ritira il fondo', p.id, 'p')}</div></div>`;
    h += '</div>';
  }
  return h + '<div id="m"></div>';
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-inst]'); if (!t || !G) return; e.preventDefault();
  const k = t.dataset.inst, id = +t.dataset.a, r = k === 'end' ? G.instEnd(t.dataset.b, id) : G.instAnswer(id, k === 'acc' ? 0 : k === 'neg' ? 1 : 2);
  toast(r.msg, !r.ok); refresh(true);
});

