
/* ================= PRIMI PASSI (v3.43) =================
   Tre passi concreti per ogni ruolo, con il pulsante che porta nel posto giusto. Si vedono nella schermata del ruolo per i primi sei mesi di gioco,
   si spuntano da soli e spariscono quando sono fatti o quando il giocatore li chiude. Non tocca le regole: legge soltanto lo stato della partita. */
const ppGo = (tab, o) => { while (ui.sheets.length) ui.sheets[ui.sheets.length - 1].close(); ui.tab = tab; Object.assign(ui, o || {}); ui.page = 1; refresh(true); $('#main').scrollTop = 0; };
const ppMonth = t => ({ n: 'Fai passare un mese', d: t, ok: G => G.w.day >= 21, go: () => { ppGo(ppHome()); ppFlash('[data-adv="21"]'); }, b: 'Mostrami' });
const ppFlash = s => { const e = document.querySelector(s); if (!e || !e.animate) return; e.animate([{ boxShadow: '0 0 0 0 var(--ac)' }, { boxShadow: '0 0 0 6px var(--ac)' }, { boxShadow: '0 0 0 0 var(--ac)' }], { duration: 700, iterations: 3 }); };
const PPR = {
  trader: { h: 'mer', d: 'Hai 100.000 € sul conto. Compra quello che secondo te salirà, vendi quando è il momento e chiudi la stagione davanti agli altri giocatori.', s: [
    { n: 'Compra un ETF', d: 'Un ETF contiene decine o centinaia di titoli: con un solo acquisto parti già diversificato.', ok: G => Object.keys(G.p.pos).some(g => G.w.fundMap[g]), go: () => ppGo('mer', { cls: 'e' }), b: 'Vedi gli ETF' },
    { n: 'Compra la prima azione', d: 'Apri un\'azienda, guarda utili, P/E e dividendo, poi scegli Compra. Meglio pochi soldi su più titoli che tutto su uno.', ok: G => Object.keys(G.p.pos).some(g => +g < M.NS), go: () => ppGo('mer', { cls: 's' }), b: 'Vedi le azioni' },
    ppMonth('Premi Salta, 1 mese, poi apri Portafoglio: vedi quanto hai guadagnato o perso e perché.')] },
  imprenditore: { h: 'imp', d: 'Hai 400.000 € per costruire le tue società. Guadagni con gli utili di ogni mese e con il valore dell\'azienda, che un giorno puoi vendere o quotare in Borsa.', s: [
    { n: 'Prendi la prima società', d: 'Rileva un\'azienda già avviata tra quelle in vendita qui sotto (incassa da subito), oppure fondane una tua con + Fonda.', ok: G => G.p.companies.length > 0, go: () => { ppGo('imp'); const e = document.getElementById('co-off'); if (e) e.scrollIntoView({ block: 'start' }); }, b: 'Aziende in vendita' },
    { n: 'Scegli chi la guida', d: 'Apri la società, scheda Gestione: senza un amministratore delegato devi seguire tu prezzi, personale e marketing.', ok: G => G.p.companies.some(c => c.ceo), go: () => { ppGo('imp'); const c = G.p.companies[0]; if (c) { coTab[c.id] = 'mg'; openCompany(c.id); } else toast('Prima ti serve una società'); }, b: 'Apri la società' },
    ppMonth('Ogni mese arrivano ricavi, costi e utile: li trovi nella scheda della società.')] },
  gestore: { h: 'fin', d: 'La tua società di gestione ha 1,5 milioni in cassa. Crea fondi ed ETF: chi li compra ti paga una commissione ogni anno. Più soldi gestisci, più guadagni.', s: [
    { n: 'Crea il primo fondo', d: 'Scegli in cosa investe, quanto costa e quanti soldi ci metti tu per partire.', ok: G => G.p.am && G.p.am.funds.length > 0, go: () => openFundWizard(), b: 'Crea un fondo' },
    { n: 'Aggiungine un secondo, diverso', d: 'Un ETF che costa poco e un fondo attivo attirano clienti diversi. Non superare 2 fondi per gestore.', ok: G => G.p.am && G.p.am.funds.length > 1, go: () => openFundWizard(), b: 'Crea un fondo' },
    ppMonth('I costi partono subito, le commissioni crescono con i clienti: controlla che la cassa basti.')] },
  gestore_dip: { h: 'fin', d: 'Cerchi lavoro come gestore. La società che ti assume ti dà fondi da seguire, uno stipendio e un bonus. Se fai bene vieni promosso.', s: [
    { n: 'Fai un colloquio', d: 'Scegli una società senza lucchetto e rispondi alle domande. Se va male, puoi provare con un\'altra.', ok: G => !!G.p.am || (G.p.emp && (G.p.emp.offers || []).length > 0), go: () => { ppGo('fin', { fin: 'am' }); ppFind('Società che cercano gestori'); }, b: 'Vedi le società' },
    { n: 'Accetta un\'offerta', d: 'Le offerte compaiono in cima alla schermata. Conta lo stipendio, ma anche lo stile della società.', ok: G => !!G.p.am, go: () => ppGo('fin', { fin: 'am' }), b: 'Vedi le offerte' },
    ppMonth('La direzione ti assegna dei mandati: portarli a termine fa salire la fiducia.')] },
  banchiere: { h: 'fin', d: 'Dirigi una banca: raccoglie depositi, li presta e guadagna sulla differenza tra i tassi. Prestare di più rende di più, ma serve capitale: il CET1 non deve scendere sotto l\'8%.', s: [
    { n: 'Assumi la squadra', d: 'Direttore generale e responsabile dei rischi si ripagano presto. I candidati cambiano ogni trimestre.', ok: G => G.p.bank && Object.keys(G.bk2(G.p.bank).team || {}).length > 0, go: () => { ppGo('fin', { fin: 'bk', b2tab: 'sq' }); ppFind('Gestione della banca'); }, b: 'Vedi i candidati' },
    { n: 'Apri qualche filiale', d: 'Parti dalle regioni ancora scoperte: più filiali portano depositi e clienti, ma costano 1,1 milioni l\'una.', ok: G => { const x = G.p.bank && G.bk2(G.p.bank); return !!x && (x.br > (G.p.bank.dig || G.p.bank.sm ? 0 : 24) || (x.newB || []).length > 0); }, go: () => { ppGo('fin', { fin: 'bk', b2tab: 'rete' }); ppFind('Gestione della banca'); }, b: 'Vedi la rete' },
    ppMonth('Guarda l\'utile del mese e il CET1: ti dicono se puoi prestare di più.')] },
  assicuratore: { h: 'fin', d: 'Dirigi una compagnia: incassi i premi oggi, paghi i sinistri domani e nel frattempo investi i soldi. La solvibilità deve restare sopra il 100%.', s: [
    { n: 'Sistema i prezzi', d: 'Ogni ramo ha un prezzo consigliato. Più basso porta clienti, più alto porta margine.', ok: G => G.p.ins && Object.values(G.p.ins.L).some(l => l.pr !== 1), go: () => { ppGo('fin', { fin: 'as', insTab: 'rami' }); ppFind('Prezzi del mercato', '.card'); }, b: 'Vedi i prezzi' },
    { n: 'Controlla la protezione', d: 'Una tempesta può costare più di un anno di utili: la riassicurazione ne paga una parte. Guarda quanto rischi.', ok: G => G.p.ins && (G.p.pp || 0) & 2, go: () => { ppMark(2); ppGo('fin', { fin: 'as', insTab: 'prot' }); ppFind('Rami e prezzi', '.chips'); }, b: 'Vedi le catastrofi' },
    ppMonth('Guarda quanto esce ogni 100 € di premi: sotto 100 guadagni già prima degli investimenti.')] },
  private: { h: 'fin', d: 'Hai un fondo da 60 milioni, quasi tutti di altri investitori. Compra aziende, falle crescere e rivendile: una parte del guadagno è tua.', s: [
    { n: 'Studia un\'occasione', d: 'Apri una delle aziende qui sotto e paga la verifica dei conti: può scoprire problemi nascosti.', ok: G => G.p.pe && (G.p.pe.deals.some(d => d.dd) || G.p.pe.funds.some(f => f.co.length || f.ex.length)), go: () => { ppGo('fin', { fin: 'pe', peTab: 'occ' }); ppFind('Occasioni', '.seg'); }, b: 'Vedi le occasioni' },
    { n: 'Compra la prima azienda', d: 'Scegli quanto debito usare: aumenta il guadagno se va bene e la perdita se va male.', ok: G => G.p.pe && G.p.pe.funds.some(f => f.co.length || f.ex.length), go: () => { ppGo('fin', { fin: 'pe', peTab: 'occ' }); ppFind('Occasioni', '.seg'); }, b: 'Vedi le occasioni' },
    ppMonth('Il piano di crescita lavora da solo: segui l\'azienda in Aziende e rivendila dopo qualche anno.')] },
  consulente: { h: 'fin', d: 'Hai aperto il tuo studio. I clienti ti affidano i risparmi e hanno obiettivi precisi: casa, figli, pensione. Vieni pagato ogni anno in base a quanto gestisci.', s: [
    { n: 'Accogli il primo cliente', d: 'Leggi obiettivi e timori, concorda la commissione e accetta. Se chiedi troppo, il cliente rinuncia.', ok: G => G.p.adv.clients.length > 0, go: () => { ppGo('fin', { adv: 'pr' }); ppFind('Messaggi', '.seg'); }, b: 'Vedi chi ti cerca' },
    { n: 'Investi i suoi risparmi', d: 'Apri il cliente e segui le proposte: il portafoglio deve essere adatto al rischio che può sopportare.', ok: G => G.p.adv.clients.some(c => Object.keys(c.pos || c.h || {}).length > 0), go: () => { ppGo('fin', { adv: 'cl' }); ppFind('Messaggi', '.seg'); }, b: 'Apri i clienti' },
    ppMonth('Incassi le commissioni e i clienti ti scrivono: rispondi alle richieste che trovi in Oggi.')] },
  consulente_dip: { h: 'fin', d: 'Cerchi un posto da consulente. La banca che ti assume ti dà uno stipendio, i primi clienti e una quota dei ricavi, ma vuole che vendi certi prodotti.', s: [
    { n: 'Fai un colloquio', d: 'Parti dalle banche senza lucchetto: chiedono meno domande e meno esperienza.', ok: G => { const e = G.p.adv.emp; return !e || e.status === 'ok' || (e.offers || []).length > 0; }, go: () => { ppGo('fin'); ppFind('Banche e società'); }, b: 'Vedi le banche' },
    { n: 'Accetta un\'offerta', d: 'Stipendio, quota dei ricavi e fascia dei clienti cambiano da banca a banca.', ok: G => { const e = G.p.adv.emp; return !e || e.status === 'ok'; }, go: () => ppGo('fin'), b: 'Vedi le offerte' },
    ppMonth('I clienti ti scrivono e la banca ti dà obiettivi di vendita: cerca l\'equilibrio tra i due.')] },
  ceo: { h: 'imp', d: 'Il consiglio di amministrazione (CdA) ti ha affidato una società non tua. Hai tre obiettivi l\'anno: se li centri arrivano bonus e società più grandi, se deludi vieni sostituito.', s: [
    { n: 'Assumi un direttore', d: 'Finanziario, operativo e commerciale: ognuno migliora una parte dei conti. Più stelle, più effetto.', ok: G => { const c = G.ceoCo(); return !!c && !!c.team && Object.values(c.team).some(Boolean); }, go: () => { ppGo('imp'); ppFind('Squadra di direzione'); }, b: 'Vedi i candidati' },
    { n: 'Muovi una leva', d: 'Prezzi, marketing, ricerca, organico: prova una piccola modifica e guarda l\'effetto sugli obiettivi.', ok: G => (G.p.pp || 0) & 2, go: () => { ppGo('imp'); ppFind('Leve operative'); }, b: 'Vedi le leve' },
    ppMonth('Ricavi e margine si aggiornano ogni mese: hai un anno per centrare gli obiettivi.')] },
  libero: { h: 'mer', d: 'Hai 1.000.000 € e nessuna strada obbligata: puoi investire, fondare società, aprire una banca o una compagnia, e fare tutto insieme.', s: [
    { n: 'Metti al lavoro una parte dei soldi', d: 'Un ETF mondiale è il modo più semplice per non lasciare il conto fermo.', ok: G => Object.keys(G.p.pos).length > 0, go: () => ppGo('mer', { cls: 'e' }), b: 'Vedi gli ETF' },
    { n: 'Apri la tua prima attività', d: 'In Imprese compri o fondi una società. In Finanza trovi società di gestione, banca, assicurazione e private equity.', ok: G => G.p.companies.length > 0 || !!(G.p.am || G.p.bank || G.p.ins || G.p.pe), go: () => ppGo('imp'), b: 'Vai a Imprese' },
    ppMonth('Guarda come si muovono il conto e le attività, poi decidi dove mettere il resto.')] }
};
const ppRole = () => { const r = G.st.role || 'trader'; return (r === 'gestore' || r === 'consulente') && G.st.emp ? r + '_dip' : r; };
const ppHome = () => (PPR[ppRole()] || PPR.trader).h;
const ppMark = b => { G.p.pp = (G.p.pp || 0) | b; };
/* porta in vista il titolo di una sezione della schermata */
function ppFind(t, sel) { const m = $('#main'); const e = [...m.querySelectorAll(sel || 'h3')].find(x => x.textContent.toLowerCase().includes(t.toLowerCase())); if (e) e.scrollIntoView({ block: 'start' }); }
/* bit 1: chiuso dal giocatore; bit 2: passo di solo sguardo o leva già fatto */
function ppOn() { const P = G && G.p && PPR[ppRole()]; if (!P || G.over || G.w.day > 126 || (G.p.pp || 0) & 1) return false; return !P.s.every(s => { try { return s.ok(G); } catch (e) { return true; } }); }
function ppCard() {
  if (!ppOn()) return ''; const P = PPR[ppRole()], D = P.s.map(s => { try { return !!s.ok(G); } catch (e) { return true; } }), k = D.indexOf(false);
  return `<div class="card acc" id="pp-card" style="padding:12px 14px"><div class="row"><b class="sp" style="font-size:16px">Primi passi</b><small class="mut num">${D.filter(Boolean).length} su ${D.length}</small><button class="x" data-pp="off" aria-label="Nascondi i primi passi" style="margin-left:10px">✕</button></div>${G.w.day < 3 && ui.ppG !== G ? `<div class="note" style="margin:2px 0 4px">${P.d}</div>` : ''}${P.s.map((s, i) => `<div class="row" style="padding:8px 0 0;gap:10px;align-items:flex-start"><b class="num ${D[i] ? 'up' : i === k ? '' : 'mut'}" style="min-width:16px">${D[i] ? '✓' : i + 1}</b><div class="sp"><b class="${D[i] || i !== k ? 'mut' : ''}">${s.n}</b>${i === k ? `<div class="note" style="margin:2px 0 8px">${s.d}</div><button class="btn ac sm" data-pp="${i}">${s.b}</button>` : ''}</div></div>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target && e.target.closest ? e.target.closest('[data-pp]') : null; if (typeof G === 'undefined' || !G) return;
  if (!t) { if (G.st.role === 'ceo' && e.target.closest && e.target.closest('[data-cjlev]')) ppMark(2); return; }
  if (t.dataset.pp === 'off') { ppMark(1); refresh(true); toast('Li ritrovi in Menu, Come si gioca'); return; } const s = PPR[ppRole()].s[+t.dataset.pp]; if (s) s.go();
});

/* ---------- guida unica: il ruolo, il tempo, dove sono le cose, le regole ---------- */
function openTutorial(first) {
  const P = PPR[ppRole()] || PPR.trader, r = M.ROLES[G.st.role] || M.ROLES.trader, S = { n: 0 };
  const goal = G.p.adv ? 'A fine stagione il punteggio conta quanti obiettivi dei clienti hai realizzato e quanto sono contenti.' : G.p.ceo ? 'In Sfida ti confronti con gli altri amministratori delegati.' : G.st.role === 'gestore' ? 'In Sfida trovi la classifica delle società di gestione.' : 'Nella stagione hai 22-25 avversari: vince chi fa crescere di più, in percentuale, il patrimonio di partenza.';
  const L = [
    [r.n + (G.st.emp ? ', da dipendente' : ''), `<p>${P.d}</p><p>${goal}</p><b>I primi passi</b>${P.s.map((s, i) => `<div class="row" style="gap:10px;padding:8px 0 0;align-items:flex-start"><b class="num" style="min-width:16px">${i + 1}</b><div class="sp"><b>${s.n}</b><div class="mut" style="font-size:13.5px">${s.d}</div></div></div>`).join('')}`],
    ['Il tempo lo decidi tu', '<p>All\'inizio è tutto fermo: puoi guardarti intorno con calma.</p><p><b>▶ Avvia</b> fa scorrere i giorni e <b>Pausa</b> li ferma. 1×, 2×, 3× e 5× sono le velocità.</p><p><b>Salta</b> avanza subito di 1 giorno, 1 settimana o 1 mese.</p><p>La partita si salva da sola.</p>'],
    ['Dove trovi le cose', `<p><b>Mercato</b>: azioni, ETF, fondi, obbligazioni, valute, materie prime e notizie.</p><p><b>Portafoglio</b>: quello che possiedi e quanto rende.</p><p><b>Imprese</b>: le tue società.</p><p><b>${G.p.adv ? 'Clienti' : 'Finanza'}</b>: ${G.p.adv ? 'il tuo studio, i clienti e i loro messaggi.' : 'società di gestione, banca, assicurazione, private equity.'}</p><p><b>Sfida</b>: classifica, avversari e social. <b>Menu</b>: salvataggi, guida e nuova partita.</p>`]
  ];
  const sh = openSheet(first ? 'Benvenuto' : 'Guida', () => `<div class="row" style="gap:6px;margin-bottom:10px">${L.map((_, i) => `<i style="flex:1;height:4px;border-radius:2px;background:${i <= S.n ? 'var(--ac)' : 'var(--sf2)'}"></i>`).join('')}</div><h2 style="margin:0 0 6px">${esc(L[S.n][0])}</h2><div class="note" style="font-size:14.5px;color:var(--ink)">${L[S.n][1]}</div><div class="row" style="margin-top:14px;gap:8px">${S.n > 0 ? '<button class="btn ghost sp" data-tp="-1">Indietro</button>' : first ? '<button class="btn ghost sp" data-tp="9">Salta la guida</button>' : ''}<button class="btn ac sp" data-tp="1">${S.n < L.length - 1 ? 'Avanti' : first ? 'Inizia' : 'Chiudi'}</button></div>${first ? '' : '<button class="btn ghost blk" data-help style="margin-top:8px">Tutte le regole</button>'}`);
  sh.onAct = t => { if (t.dataset.tp) { const d = +t.dataset.tp; if (S.n + d >= L.length) { sh.close(); return true; } S.n = Math.max(0, S.n + d); sh.render(); sh.body.scrollTop = 0; return true; } return false; };
}
/* nella schermata Mercato i primi passi compaiono solo ai ruoli che cominciano da lì */
function ppMarket() { return ppHome() === 'mer' ? ppCard() : ''; }
/* a inizio partita: la guida del ruolo si apre da sola la prima volta che lo si sceglie, poi restano i primi passi nella schermata */
function ppStart() {
  G.p.welcomed = 1; const r = ppRole(); let L = []; try { L = (localStorage.getItem('mv_tut') || '').split(','); } catch (e) { } if (L.includes(r)) return;
  try { localStorage.setItem('mv_tut', L.filter(x => PPR[x]).concat(r).join()); } catch (e) { } ui.ppG = G; refresh(true); openTutorial(true);
}
/* nome e sigla proposti quando chi crea un fondo li lascia vuoti */
function fundAuto(S, base) {
  if (!S.name.trim()) { const has = n => G.w.funds.some(f => f.name === n), b = base.replace(/[^\p{L}\p{N} %+-]/gu, '').trim().slice(0, 50) || 'Fondo'; let n = b, k = 2; while (has(n)) n = b + ' ' + k++; S.name = n; }
  if (!S.tk.trim()) { const W = S.name.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').toUpperCase().split(/\s+/).filter(Boolean), b = ((W[0] || 'FON').slice(0, W.length > 1 ? 3 : 5) + W.slice(1).map(x => x.slice(0, 2)).join('')).slice(0, 5).padEnd(3, 'X'); let t = b, k = 2; while (G.tkTaken(t)) t = b + k++; S.tk = t; }
}
