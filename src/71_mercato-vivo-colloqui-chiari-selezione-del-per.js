/* ============ Mercato Vivo — colloqui chiari, selezione del personale e guida ai mandati (ext 32) ============ */
function colCatChip(c) { return `<span class="pill mid" style="white-space:nowrap">${esc(c)}</span>`; }
function openColloquio(id, adv) {
  const R = adv ? G.aeRoster().find(x => x.id === id) : G.empRoster().find(x => x.id === id); if (!R) { toast('Questa società non cerca più candidati ora', true); return; }
  const Q = adv ? G.aeQuestions(id) : G.empQuestions(id), FM = G.colFmt(R, adv), need = adv ? M.EMPATIER[R.tier].need : G.empNeed(R), tn = adv ? M.EMPATIER[R.tier].n : R.tn;
  const S = { st: 'intro', i: 0, ans: [], res: null }, cats = [...new Set(Q.map(q => q.cat))];
  const sh = openSheet('Colloquio', () => {
    if (S.st === 'intro') return `<div class="card acc"><b style="font-size:17px">${esc(R.n)}</b><div class="note" style="margin:2px 0 8px">${esc(tn)}</div><div class="row" style="gap:8px;margin-bottom:6px">${colCatChip(FM.n)}</div><div class="note">${esc(FM.d)}</div></div>
      <div class="card"><b>Come funziona</b><div class="note" style="margin:6px 0 0">• <b>${Q.length} domande</b> a risposta multipla, una sola è giusta.<br>• Per passare devi rispondere bene ad almeno <b>${need}</b>${need < Q.length ? ' (puoi sbagliarne ' + (Q.length - need) + ')' : ''}.<br>• Aree che verranno toccate: ${cats.map(esc).join(', ')}.<br>• Dopo ogni risposta vedi se era giusta e perché.<br>• Se non passi puoi riprovare con questa società dopo circa 3 mesi.</div></div><button class="btn primary blk" data-colq="go">Inizia il colloquio</button>`;
    if (S.st === 'q') { const q = Q[S.i]; return `<div class="card acc"><div class="row"><b class="sp">${esc(R.n)}</b>${colCatChip(q.cat)}</div><div class="note" style="margin:6px 0 0">Domanda ${S.i + 1} di ${Q.length} · servono ${need} risposte giuste · finora ${S.ans.filter((a, k) => a === Q[k].c).length} giuste</div><div class="bar" style="margin:8px 0 0;height:6px"><i style="width:${Math.round(S.i / Q.length * 100)}%"></i></div></div><div class="card"><b>${esc(q.q)}</b>${q.o.map((o, j) => `<button class="btn ghost blk" style="margin-top:8px;text-align:left;white-space:normal" data-colq="a|${j}">${esc(o)}</button>`).join('')}</div>`; }
    if (S.st === 'fb') { const q = Q[S.i], a = S.ans[S.i], good = a === q.c, last = S.i + 1 >= Q.length; return `<div class="card ${good ? 'acc' : ''}"><div class="row"><b class="sp ${good ? 'up' : 'dn'}">${good ? '✓ Risposta giusta' : '✕ Risposta sbagliata'}</b>${colCatChip(q.cat)}</div><div class="note" style="margin:8px 0 4px"><b>${esc(q.q)}</b></div>${good ? '' : `<div class="note" style="margin:4px 0">La tua risposta: ${esc(q.o[a])}</div>`}<div class="note" style="margin:4px 0"><b>Quella giusta:</b> ${esc(q.o[q.c])}</div><div class="note" style="margin:6px 0 0">${esc(q.e || '')}</div></div><button class="btn primary blk" data-colq="next">${last ? 'Vedi l’esito' : 'Prossima domanda'}</button>`; }
    const r = S.res, per = {}; Q.forEach((q, k) => { const p = per[q.cat] || (per[q.cat] = [0, 0]); p[1]++; if (S.ans[k] === q.c) p[0]++; }); const weak = Object.keys(per).filter(c => per[c][0] < per[c][1]);
    return `<div class="card acc" style="text-align:center"><div class="note" style="margin-top:0">${esc(R.n)} · ${esc(FM.n)}</div><div class="hero">${r.score}/${Q.length}</div><div class="note">${r.hired ? 'Ottimo: la società ti ha fatto un’offerta di <b>' + F.big(r.sal) + '</b> lordi l’anno. La trovi nelle offerte.' : 'Purtroppo non sei stato scelto (servivano ' + need + ' risposte giuste). Potrai riprovare con questa società tra qualche settimana.'}</div></div>
      <div class="card"><b>Risultato per area</b>${Object.keys(per).map(c => `<div class="row" style="margin-top:6px"><span class="sp">${esc(c)}</span><b class="${per[c][0] === per[c][1] ? 'up' : per[c][0] === 0 ? 'dn' : ''}">${per[c][0]}/${per[c][1]}</b></div>`).join('')}${weak.length ? `<div class="note" style="margin-top:8px">Da ripassare: ${weak.map(esc).join(', ')}.</div>` : '<div class="note" style="margin-top:8px">Nessuna lacuna: ottima preparazione.</div>'}</div><button class="btn ${r.hired ? 'primary' : 'ghost'} blk" data-colq="close">${r.hired ? 'Vedi l’offerta' : 'Chiudi'}</button>`;
  });
  sh.onAct = t => {
    const d = t.dataset.colq; if (d === undefined) return false;
    if (d === 'go') { S.st = 'q'; sh.render(); return true; }
    if (d.startsWith('a|')) { S.ans[S.i] = +d.slice(2); S.st = 'fb'; sh.render(); return true; }
    if (d === 'next') { if (S.i + 1 >= Q.length) { S.res = adv ? G.aeInterview(id, S.ans) : G.empInterview(id, S.ans); if (!S.res || !S.res.ok) { toast((S.res && S.res.msg) || 'Colloquio non riuscito', true); sh.close(); return true; } S.st = 'res'; } else { S.i++; S.st = 'q'; } sh.render(); return true; }
    if (d === 'close') { sh.close(); refresh(true); return true; } return false;
  };
}
/* ---------- selezione del personale ---------- */
function openSelezione(i) {
  const a = G.p.am; if (!a || i >= a.staff) return; const S = { t: 0, e: 0, m: 0 };
  const sh = openSheet('Selezione del personale', () => {
    const cur = G.amPerson(i), C = G.colCands(i), cost = G.amPay(cur) * 3;
    let h = `<div class="card acc"><b>Posto di ${cur.role.toLowerCase()}</b><div class="note" style="margin:4px 0 0">Oggi: <b>${esc(cur.n)}</b> ${dgStars(cur.sk)} · ${cur.age} anni. Sostituirlo costa <b>${F.eur(cost)}</b> tra selezione e buonuscita. Scegli tra tre candidati: puoi fare domande a tutti per conoscerli meglio, ma le impressioni non sono perfette.</div></div>`;
    h += `<div class="card"><b>Domande al colloquio</b><div class="note" style="margin:4px 0 8px">Ogni domanda vale per tutti e tre i candidati e non costa nulla.</div><div class="chips">${[['t', 'Preparazione tecnica'], ['e', 'Esperienza'], ['m', 'Motivazione e lealtà']].map(([k, n]) => `<button class="chip ${S[k] ? 'on' : ''}" data-colq="ask|${k}">${n}</button>`).join('')}</div></div>`;
    h += C.map((c, k) => { const p = c.p, L = M.clamp(Math.round(p.sk + (c.noise < .3 ? -1 : c.noise > .7 ? 1 : 0)), 1, 5), T = ['', 'Fatica anche sui concetti di base', 'Risposte generiche, conosce poco le sfumature', 'Preparato sulle basi, va guidato sui casi nuovi', 'Solido: conosce prodotti e rischi, qualche incertezza sui casi complessi', 'Ragiona per scenari e parla di costi, liquidità e rischi estremi'][L];
      const M2 = { leale: 'Cerca stabilità: ha già rifiutato altre offerte', opportunista: 'Guarda soprattutto al compenso: potrebbe ascoltare altre offerte', neutro: 'Motivato dal lavoro, né legato né in cerca di altro' }[c.loy];
      return `<div class="card"><div class="row"><div class="sp"><b>Candidato ${k + 1}: ${esc(p.n)}</b><div class="note" style="margin:0">${p.role} · ${p.age} anni · chiede ${F.eur(c.pay)}/anno</div></div></div>${S.t ? `<div class="note" style="margin:6px 0 0"><b>Tecnica:</b> ${T} ${dgStars(L)}</div>` : ''}${S.e ? `<div class="note" style="margin:4px 0 0"><b>Esperienza:</b> ${c.yrs} anni, ultimo ruolo in ${esc(c.prev)}</div>` : ''}${S.m ? `<div class="note" style="margin:4px 0 0"><b>Motivazione:</b> ${M2}</div>` : ''}${S.t ? '<div class="note" style="margin:4px 0 0;font-size:11.5px">L’impressione sulla preparazione può sbagliare di una stella.</div>' : ''}<button class="btn primary blk" style="margin-top:8px" data-colq="hire|${c.rs}">Assumi ${esc(p.n.split(' ')[0])}</button></div>`; }).join('');
    return h + '<div id="m"></div>';
  });
  sh.onAct = t => {
    const d = t.dataset.colq; if (d === undefined) return false; const [k, x] = d.split('|');
    if (k === 'ask') { S[x] = S[x] ? 0 : 1; sh.render(); return true; }
    if (k === 'hire') { const r = G.colHire(i, +x); if (!r.ok) { const m = sh.body.querySelector('#m'); if (m) m.innerHTML = `<div class="msg">${esc(r.msg)}</div>`; else toast(r.msg, true); return true; } toast(r.msg); sh.close(); refresh(true); return true; } return false;
  };
}
/* ---------- guida ai mandati ---------- */
const MAND_HELP = {
  launch: ['Esiste un fondo lanciato da te dopo l’assegnazione, con il tipo, il costo massimo e il capitale iniziale richiesti.', 'Vai in Società → crea un nuovo fondo e rispetta i limiti scritti qui sopra.'],
  fix: ['Alla scadenza il fondo deve aver battuto il suo riferimento oppure avere almeno 3 stelle.', 'Apri il fondo: puoi cambiarne i pesi o ridurre i costi; chiuderlo risolve il mandato.'],
  theme: ['Un fondo nuovo con una quota minima nel tema richiesto e il capitale iniziale indicato.', 'Nel wizard di creazione scegli il tema (settore o area) e tieni almeno la quota richiesta.'],
  inflow: ['La raccolta netta dei tuoi fondi, misurata da oggi, deve crescere dell’importo richiesto.', 'Aiutano buoni risultati, stelle alte e commissioni basse. Il resto dipende dal mercato.'],
  count: ['Il numero di fondi che gestisci (o di clienti che segui) deve raggiungere l’obiettivo.', 'Crea nuovi fondi (o accogli nuovi clienti) senza chiuderne altri.'],
  aum: ['La somma del patrimonio che gestisci deve arrivare alla soglia indicata.', 'Cresce con la raccolta e con i risultati dei fondi; tieni i costi competitivi.'],
  stars: ['Almeno un tuo fondo deve avere 4 stelle ed essere stato lanciato da almeno 6 mesi.', 'Le stelle dipendono da rendimento e rischio rispetto ai fondi simili: costi bassi aiutano.'],
  cost: ['Alla scadenza il TER medio, pesato per patrimonio, deve essere sotto il limite.', 'Abbassa il costo dei fondi più grandi: pesano di più nella media.'],
  perf: ['Alla scadenza il fondo indicato deve aver reso almeno quanto l’indice azionario mondiale.', 'Controlla i pesi del fondo: un’esposizione molto diversa dal mondo rende il risultato più incerto.'],
  push: ['Devi collocare presso i clienti almeno l’importo richiesto nel tipo di prodotto indicato.', 'Dalla scheda dei clienti proponi i prodotti indicati, solo se adatti al loro profilo.'],
  sat: ['La soddisfazione media dei clienti deve restare sopra la soglia alla scadenza.', 'Ascolta i clienti, evita prodotti non adatti e costi eccessivi.']
};
function mandHelpHtml(m) { const x = MAND_HELP[m.k] || ['Rispetta le condizioni descritte sopra entro la scadenza.', 'Controlla l’avanzamento qui sotto: si aggiorna con il tempo.']; return `<div class="note" style="margin:4px 0 0"><b>Come si valuta:</b> ${esc(x[0])}</div><div class="note" style="margin:2px 0 4px"><b>Come fare:</b> ${esc(x[1])}</div>`; }

