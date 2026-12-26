/* ============ Mercato Vivo — percorsi e carriera (v3.41) ============
   Una strada a tappe per ogni modo di giocare, dal primo passo al vertice: titolo attuale, prossima tappa, quanto manca, storia con le date.
   Le tappe si raggiungono in ordine e restano raggiunte. Sono solo una guida: nessun effetto su soldi, mercato o altri giocatori.
   Stato: p.car = { a: { percorso: [giorni in cui ogni tappa è stata raggiunta] }, pin: percorso scelto }. Funziona anche nelle partite già cominciate. */
(function () {
  const GP = M.Game.prototype, E = 'e', N = 'n', P = 'p', B = 'b', Y = 252;
  /* ---------- misure ---------- */
  const own = G => G.p.companies.filter(c => !c.hired), last = (h, k, n) => (h || []).slice(-(n || 12)).reduce((s, x) => s + (x[k] || 0), 0), rev = G => own(G).reduce((s, c) => s + last(c.hist, 'rev'), 0);
  const good = G => own(G).filter(c => (c.hist || []).length >= 12 && last(c.hist, 'net') > 0).length, sites = G => own(G).reduce((s, c) => s + (c.sites || 0) + Math.floor(c.fr || 0), 0), secs = G => new Set(own(G).map(c => M.CTYPES[c.type].sec)).size;
  const abroad = G => new Set([].concat(...own(G).map(c => (c.fo || []).filter(o => (o.op || 0) <= G.w.day).map(o => o.ct)))).size, foRev = G => { let a = 0, t = 0; for (const c of own(G)) { const x = c.m; if (!x) continue; t += x.rev; for (const f of x.fo || []) a += f.rev; } return t > 0 ? a / t : 0; };
  const listed = G => own(G).some(c => c.listed) ? 1 : 0, nw = G => G.nw().total, gain = G => nw(G) / Math.max(1, G.p.nw0);
  const beat = (G, y) => { const h = G.p.nwh, n = y * Y, w = G.w; if (w.day < n || h.length <= n) return 0; const a = h[h.length - 1 - n], s = w.series(w.E_WORLD, n + 1).v; return a > 0 && s[0] > 0 && h[h.length - 1] / a > s[s.length - 1] / s[0] ? 1 : 0; };
  const am = G => G.p.am && !G.p.am.emp ? G.p.am : null, aum = G => am(G) ? G.amAum() : 0, star = G => am(G) ? am(G).funds.reduce((s, g) => { const f = G.w.funds.find(x => x.gid === g); return Math.max(s, f && f.stars || 0); }, 0) : 0;
  const bk = G => G.p.bank && !G.p.bank.failed ? G.p.bank : null, bkA = G => { const b = bk(G); return b ? b.mort + b.corp + b.cons + b.secs + Math.max(0, b.cash) : 0; }, bkE = G => bk(G) ? bk(G).eq() : 0, bkN = G => bk(G) && bk(G).hist.length >= 12 ? last(bk(G).hist, 'net') : 0;
  const ins = G => G.p.ins && !G.p.ins.failed ? G.p.ins : null, insP = G => ins(G) ? G.insPnl(ins(G)) + .1 * ins(G).V : 0, insN = G => ins(G) && ins(G).hist.length >= 12 ? last(ins(G).hist, 'net') : 0;
  const pe = G => G.p.pe && G.p.pe.shut !== 1 ? G.p.pe : null, peD = G => pe(G) ? pe(G).done : [], peM = G => pe(G) ? pe(G).funds.reduce((s, f) => s + (f.end ? 0 : f.size), 0) : 0, peOk = (G, x) => pe(G) ? pe(G).funds.filter(f => f.end && f.res && f.res.tvpi >= x).length : 0;
  const ad = G => G.p.adv, cl = G => ad(G) ? ad(G).clients.length : 0, aA = G => ad(G) ? G.advAum() : 0, em = G => G.p.emp, ce = G => G.p.ceo;
  /* ---------- percorsi: tappa = [titolo, cosa serve, G => [[etichetta, valore, traguardo, formato]...], consiglio] ---------- */
  M.CAR = {
    imp: { n: 'Imprenditore', d: 'Dal bar di quartiere alla multinazionale.', s: [
      ['Titolare', 'Fonda o compra la tua prima società.', G => [['Società', own(G).length, 1, N]], 'Bar, negozi e studi costano poco. Tieni sempre cassa per qualche mese di spese.'],
      ['Bottega che funziona', 'Una società che chiude in utile dodici mesi.', G => [['Società in utile da un anno', good(G), 1, N]], 'Guarda prezzo e personale nella scheda Gestione: sono le leve più rapide.'],
      ['Più insegne', 'Arriva a 5 punti vendita, anche in franchising.', G => [['Sedi e affiliati', sites(G), 5, N]], 'Apri una sede nuova solo se quelle che hai sono piene di clienti.'],
      ['Piccola impresa', 'Le tue società fatturano 5 milioni l\'anno.', G => [['Ricavi 12 mesi', rev(G), 5e6, E]], 'Qualità e marca fanno crescere la domanda più della pubblicità di un mese.'],
      ['Gruppo', 'Tre società in utile da un anno.', G => [['Società in utile da un anno', good(G), 3, N]], 'Con tre società puoi aprire una sede centrale e dividere i costi.'],
      ['Esportatore', 'Una tua società lavora in un Paese estero.', G => [['Paesi esteri', abroad(G), 1, N]], 'Nella scheda Crescita di una società guarda «Estero»: scegli un Paese dove conviene.'],
      ['Media impresa', 'Ricavi per 50 milioni l\'anno.', G => [['Ricavi 12 mesi', rev(G), 5e7, E]], 'Comprare un concorrente è spesso più rapido che crescere da soli.'],
      ['Grande impresa', 'Quota una società in Borsa, oppure arriva a 200 milioni di ricavi.', G => [['In Borsa, o ricavi 12 mesi', listed(G) ? 2e8 : rev(G), 2e8, E]], 'La Borsa porta capitale fresco, ma gli azionisti vogliono conti in ordine.'],
      ['Multinazionale', 'Presente in 5 Paesi esteri, con un quinto dei ricavi fuori casa.', G => [['Paesi esteri', abroad(G), 5, N], ['Ricavi esteri', foRev(G), .2, P]], 'Non serve essere ovunque: meglio pochi Paesi con attività grandi.'],
      ['Grande gruppo mondiale', 'Ricavi per 500 milioni l\'anno in almeno 4 settori.', G => [['Ricavi 12 mesi', rev(G), 5e8, E], ['Settori', secs(G), 4, N]], 'Responsabili per famiglia di attività e sede centrale tengono bassi gli sprechi.']] },
    inv: { n: 'Investitore', d: 'Dal primo acquisto ai grandi patrimoni.', s: [
      ['Risparmiatore', 'Compra il tuo primo titolo.', G => [['Titoli in portafoglio', Object.keys(G.p.pos).length, 1, N]], 'Un ETF mondiale è un buon inizio: con un solo acquisto hai migliaia di aziende.'],
      ['Portafoglio vero', 'Tieni 8 titoli o fondi diversi.', G => [['Titoli in portafoglio', Object.keys(G.p.pos).length, 8, N]], 'Azioni, obbligazioni e Paesi diversi: così un errore pesa meno.'],
      ['Investitore', 'Fai crescere il patrimonio del 25%.', G => [['Patrimonio rispetto all\'inizio', gain(G) - 1, .25, P]], 'La pazienza conta più dei tentativi: ogni compravendita costa.'],
      ['Meglio del mercato', 'Batti la Borsa mondiale nell\'arco di un anno.', G => [['Hai battuto il mercato in 12 mesi', beat(G, 1), 1, B]], 'Usa la ricerca titoli per trovare aziende solide che costano poco.'],
      ['Raddoppio', 'Raddoppia il patrimonio iniziale.', G => [['Volte il patrimonio iniziale', gain(G), 2, N]], 'La leva accelera i guadagni e anche le perdite: usala poco.'],
      ['Mano sicura', 'Batti la Borsa mondiale nell\'arco di tre anni.', G => [['Hai battuto il mercato in 3 anni', beat(G, 3), 1, B]], 'Taglia le perdite presto e lascia correre ciò che funziona.'],
      ['Grande investitore', 'Moltiplica per 5 il patrimonio iniziale.', G => [['Volte il patrimonio iniziale', gain(G), 5, N]], 'Con molto capitale puoi entrare nel controllo delle società quotate.'],
      ['Decuplicatore', 'Moltiplica per 10 il patrimonio iniziale.', G => [['Volte il patrimonio iniziale', gain(G), 10, N]], 'I ribassi capitano a tutti: tieni liquidità per comprare allora.'],
      ['Maestro dei mercati', 'Patrimonio di 100 milioni e tre anni sopra il mercato.', G => [['Patrimonio', nw(G), 1e8, E], ['Mercato battuto in 3 anni', beat(G, 3), 1, B]], 'I grandi ordini muovono i prezzi: compra a pezzi.'],
      ['Leggenda', 'Patrimonio di un miliardo.', G => [['Patrimonio', nw(G), 1e9, E]], 'A questo livello conta soprattutto non perdere.']] },
    ges: { n: 'Gestore di fondi', d: 'Da una piccola boutique a un marchio mondiale.', s: [
      ['Fondatore', 'Apri una società di gestione.', G => [['Società di gestione', am(G) ? 1 : 0, 1, B]], 'Serve capitale per i primi anni: le commissioni arrivano piano.'],
      ['Primo fondo', 'Lancia un fondo o un ETF.', G => [['Fondi', am(G) ? am(G).funds.length : 0, 1, N]], 'Scegli una categoria richiesta dai risparmiatori e costi in linea con gli altri.'],
      ['Clienti veri', 'Gestisci 10 milioni.', G => [['Patrimonio gestito', aum(G), 1e7, E]], 'Pubblicità e distribuzione portano sottoscrizioni; i risultati le trattengono.'],
      ['Gamma', 'Hai 4 fondi e gestisci 50 milioni.', G => [['Fondi', am(G) ? am(G).funds.length : 0, 4, N], ['Patrimonio gestito', aum(G), 5e7, E]], 'Fondi di categorie diverse soffrono in momenti diversi.'],
      ['Quattro stelle', 'Un tuo fondo ha almeno 4 stelle.', G => [['Stelle del fondo migliore', star(G), 4, N]], 'Le stelle guardano rendimento e rischio: attenzione alla volatilità.'],
      ['Società conosciuta', 'Gestisci 400 milioni.', G => [['Patrimonio gestito', aum(G), 4e8, E]], 'I clienti istituzionali portano somme grandi in una volta sola.'],
      ['Gestore europeo', 'Gestisci 3 miliardi.', G => [['Patrimonio gestito', aum(G), 3e9, E]], 'Passa di livello: più sedi, più analisti, più accordi con le banche.'],
      ['Grande casa', 'Gestisci 15 miliardi.', G => [['Patrimonio gestito', aum(G), 1.5e10, E]], 'Comprare un\'altra società di gestione può far prima della crescita interna.'],
      ['Marchio mondiale', 'Gestisci 50 miliardi.', G => [['Patrimonio gestito', aum(G), 5e10, E]], 'Costi bassi sugli ETF e qualità sui fondi attivi: servono tutti e due.']] },
    ged: { n: 'Gestore dipendente', d: 'Carriera dentro una società di gestione.', s: [
      ['Assunto', 'Supera un colloquio.', G => [['Assunto', em(G) && (em(G).status === 'ok' || G.p.am && G.p.am.emp) ? 1 : 0, 1, B]], 'Le società piccole assumono più facilmente.'],
      ['Primo mandato', 'Porta a termine un mandato.', G => [['Mandati completati', em(G) ? em(G).done || 0 : 0, 1, N]], 'Leggi bene la scadenza e che cosa viene misurato.'],
      ['Portfolio manager', 'Ottieni la prima promozione.', G => [['Promozioni', em(G) ? em(G).lv || 0 : 0, 1, N]], 'La fiducia dei capi cresce con i mandati raggiunti.'],
      ['Senior', 'Diventa senior portfolio manager.', G => [['Promozioni', em(G) ? em(G).lv || 0 : 0, 2, N]], 'Meglio pochi fondi buoni che tanti mediocri.'],
      ['Responsabile', 'Diventa responsabile della gestione.', G => [['Promozioni', em(G) ? em(G).lv || 0 : 0, 3, N]], 'Da qui puoi trattare offerte di società più grandi.'],
      ['Dieci mandati', 'Porta a termine 10 mandati.', G => [['Mandati completati', em(G) ? em(G).done || 0 : 0, 10, N]], 'Poi, se vuoi, apri una società tua.']] },
    ban: { n: 'Banchiere', d: 'Da una banca locale a un grande gruppo.', s: [
      ['Alla guida', 'Hai una banca tua.', G => [['Banca', bk(G) ? 1 : 0, 1, B]], 'Tieni il patrimonio di vigilanza ben sopra il minimo.'],
      ['Conti in ordine', 'Un anno in utile con patrimonio sopra l\'11%.', G => [['Utile 12 mesi', bkN(G) > 0 ? 1 : 0, 1, B], ['Patrimonio di vigilanza', bk(G) ? G.bankCet1(bk(G)) : 0, .11, P]], 'Tassi sui prestiti e sui depositi: è lì che si guadagna.'],
      ['Banca solida', 'Capitale proprio di 100 milioni.', G => [['Capitale proprio', bkE(G), 1e8, E]], 'Trattieni gli utili invece di distribuirli tutti.'],
      ['Buon rendimento', 'Un utile annuo pari al 10% del capitale.', G => [['Utile sul capitale', bkE(G) > 0 ? Math.max(0, bkN(G) / bkE(G)) : 0, .1, P]], 'Commissioni e costi contano quanto i tassi.'],
      ['Banca regionale', 'Attivi per 2 miliardi.', G => [['Attivi', bkA(G), 2e9, E]], 'Filiali, app e acquisti di altre banche portano clienti.'],
      ['Banca nazionale', 'Attivi per 5 miliardi.', G => [['Attivi', bkA(G), 5e9, E]], 'Crescere troppo in fretta consuma il patrimonio.'],
      ['Gruppo bancario', 'Attivi per 15 miliardi e capitale di un miliardo.', G => [['Attivi', bkA(G), 1.5e10, E], ['Capitale proprio', bkE(G), 1e9, E]], 'L\'estero e i dirigenti giusti aiutano a reggere le dimensioni.']] },
    ass: { n: 'Assicuratore', d: 'Dalla prima polizza a una grande compagnia.', s: [
      ['Autorizzato', 'Hai una compagnia assicurativa.', G => [['Compagnia', ins(G) ? 1 : 0, 1, B]], 'Servono almeno 5 milioni di capitale.'],
      ['In attivo', 'Un anno in utile con solvibilità sopra il 150%.', G => [['Utile 12 mesi', insN(G) > 0 ? 1 : 0, 1, B], ['Solvibilità', ins(G) ? G.insSol(ins(G)) : 0, 1.5, P]], 'Usa il prezzo consigliato in ogni ramo e non restare senza riassicurazione.'],
      ['Più rami', 'Lavora in almeno 4 rami.', G => [['Rami aperti', ins(G) ? Object.keys(ins(G).L).filter(k => ins(G).L[k].on).length : 0, 4, N]], 'Rami diversi hanno cicli e catastrofi diverse.'],
      ['Cento milioni', 'Raccolta annua di 100 milioni.', G => [['Premi e risparmi', insP(G), 1e8, E]], 'Cresci quando i prezzi del mercato sono alti.'],
      ['Compagnia nazionale', 'Raccolta annua di 300 milioni.', G => [['Premi e risparmi', insP(G), 3e8, E]], 'Agenzie, broker e internet raggiungono clienti diversi.'],
      ['Grande compagnia', 'Raccolta annua di 800 milioni.', G => [['Premi e risparmi', insP(G), 8e8, E]], 'Più cresci, più capitale serve: non distribuire troppi utili.'],
      ['Colosso', 'Raccolta di 2 miliardi e capitale di 500 milioni.', G => [['Premi e risparmi', insP(G), 2e9, E], ['Capitale proprio', ins(G) ? G.insEq(ins(G)) : 0, 5e8, E]], 'Una catastrofe può costare anni di utili: proteggiti.']] },
    pri: { n: 'Private equity', d: 'Dal primo acquisto ai grandi fondi.', s: [
      ['Socio fondatore', 'Hai una società di private equity.', G => [['Società', pe(G) ? 1 : 0, 1, B]], 'Il capitale paga la squadra finché non raccogli un fondo.'],
      ['Primo affare', 'Compra la prima azienda.', G => [['Aziende comprate', pe(G) ? G.peN() + peD(G).length : 0, 1, N]], 'Verifica i conti prima di offrire.'],
      ['Affare riuscito', 'Vendi un\'azienda ad almeno il doppio del capitale.', G => [['Miglior vendita, volte il capitale', peD(G).reduce((s, d) => Math.max(s, d.moic), 0), 2, N]], 'Aspetta che i progetti siano finiti prima di vendere.'],
      ['Investitori contenti', 'Chiudi un fondo restituendo 1,5 euro per ogni euro.', G => [['Fondi chiusi bene', peOk(G, 1.5), 1, N]], 'Meglio poche aziende seguite bene.'],
      ['Cento milioni', 'Gestisci fondi per 100 milioni.', G => [['Soldi gestiti', peM(G), 1e8, E]], 'I risultati passati decidono quanto puoi raccogliere.'],
      ['Nome di rispetto', 'Reputazione 80 e 10 aziende vendute.', G => [['Reputazione', pe(G) ? pe(G).rep : 0, 80, N], ['Aziende vendute', peD(G).length, 10, N]], 'Una vendita in perdita pesa più di una buona.'],
      ['Mezzo miliardo', 'Gestisci fondi per 500 milioni.', G => [['Soldi gestiti', peM(G), 5e8, E]], 'Allarga la squadra: ogni professionista segue due aziende.'],
      ['Tra i grandi', 'Chiudi 3 fondi buoni e gestisci un miliardo.', G => [['Fondi chiusi bene', peOk(G, 1.5), 3, N], ['Soldi gestiti', peM(G), 1e9, E]], 'Fondi grandi, aziende grandi: la Borsa diventa l\'uscita migliore.']] },
    con: { n: 'Consulente finanziario', d: 'Dal primo cliente a una grande rete.', s: [
      ['Studio aperto', 'Comincia l\'attività di consulente.', G => [['Attività', ad(G) ? 1 : 0, 1, B]], 'All\'inizio contano gli incontri: cerca clienti ogni settimana.'],
      ['Primo cliente', 'Acquisisci un cliente.', G => [['Clienti', cl(G), 1, N]], 'Rispondi in fretta ai contatti nuovi.'],
      ['Dieci famiglie', 'Segui 10 clienti.', G => [['Clienti', cl(G), 10, N]], 'Clienti soddisfatti ne portano altri.'],
      ['Obiettivi centrati', 'Fai raggiungere 5 obiettivi ai tuoi clienti.', G => [['Obiettivi centrati', ad(G) && ad(G).st ? ad(G).st.ok || 0 : 0, 5, N]], 'Adatta il rischio al tempo che manca.'],
      ['Studio affermato', 'Gestisci 10 milioni.', G => [['Patrimonio dei clienti', aA(G), 1e7, E]], 'I clienti più ricchi chiedono più tempo e più competenza.'],
      ['Grande studio', '30 clienti e 40 milioni.', G => [['Clienti', cl(G), 30, N], ['Patrimonio dei clienti', aA(G), 4e7, E]], 'Assistenti e colleghi liberano ore per gli incontri.'],
      ['Rete', 'Gestisci 150 milioni.', G => [['Patrimonio dei clienti', aA(G), 1.5e8, E]], 'Una squadra di consulenti moltiplica i contatti.'],
      ['Grande rete', 'Gestisci 500 milioni.', G => [['Patrimonio dei clienti', aA(G), 5e8, E]], 'Tieni alta la soddisfazione: perdere clienti costa più che trovarne.']] },
    adl: { n: 'Amministratore delegato', d: 'Carriera alla guida di aziende di altri.', s: [
      ['Nominato', 'Ottieni il primo incarico.', G => [['Incarico', ce(G) && ce(G).cid ? 1 : 0, 1, B]], 'Leggi gli obiettivi del consiglio prima di muoverti.'],
      ['Confermato', 'Completa un anno di mandato.', G => [['Anni di mandato', ce(G) ? ce(G).years || 0 : 0, 1, N]], 'La fiducia del consiglio vale più di un buon trimestre.'],
      ['Azienda media', 'Guida un\'azienda media.', G => [['Livello', ce(G) ? ce(G).lv || 0 : 0, 1, N]], 'Obiettivi raggiunti portano offerte migliori.'],
      ['Grande gruppo', 'Guida un grande gruppo.', G => [['Livello', ce(G) ? ce(G).lv || 0 : 0, 2, N]], 'Più sedi e più persone: delega e controlla.'],
      ['Milione guadagnato', 'Guadagna un milione tra stipendi e bonus.', G => [['Guadagni', ce(G) ? ce(G).earned || 0 : 0, 1e6, E]], 'I bonus arrivano quando superi gli obiettivi.'],
      ['Dieci anni al comando', 'Completa 10 anni di mandato.', G => [['Anni di mandato', ce(G) ? ce(G).years || 0 : 0, 10, N]], 'Poi, con i risparmi, puoi fondare una società tua.']] }
  };
  const ROLE = { trader: 'inv', imprenditore: 'imp', gestore: 'ges', banchiere: 'ban', assicuratore: 'ass', private: 'pri', consulente: 'con', ceo: 'adl' }, KS = Object.keys(M.CAR);
  const req = (G, s) => { let L; try { L = s[2](G); } catch (e) { L = [[s[1], 0, 1, B]]; } return L.map(x => ({ n: x[0], v: isFinite(x[1]) ? x[1] : 0, t: x[2], f: x[3], ok: x[1] >= x[2] * (1 - 1e-9) })); };
  GP.carLv = function (k) { const c = this.p.car; return c && c.a[k] ? c.a[k].length : 0; };
  /* percorso mostrato: quello scelto, altrimenti quello del ruolo; in modalità libera quello più avanti */
  GP.carKey = function () {
    const c = this.p.car; if (c && M.CAR[c.pin]) return c.pin; if (this.st.role === 'gestore' && this.st.emp && !(this.p.am && !this.p.am.emp)) return 'ged'; if (ROLE[this.st.role]) return ROLE[this.st.role];
    let b = 'imp', n = -1; for (const k of KS) { const x = this.carLv(k) / M.CAR[k].s.length; if (x > n + 1e-9) { n = x; b = k; } } return n > 0 ? b : 'imp';
  };
  GP.carPin = function (k) { const c = this.p.car = this.p.car || { a: {} }; if (k && !M.CAR[k]) return { ok: false, msg: 'Percorso non valido' }; if (k) c.pin = k; else delete c.pin; this.dirty = true; return { ok: true }; };
  /* stato di un percorso (puro) */
  GP.carState = function (k) {
    k = k || this.carKey(); const C = M.CAR[k], a = (this.p.car && this.p.car.a[k]) || [], lv = a.length, S = C.s.map((s, i) => ({ n: s[0], t: s[1], tip: s[3], d: i < lv ? a[i] : undefined, now: i === lv })), nx = S[lv] || null; if (nx) { nx.r = req(this, C.s[lv]); nx.p = nx.r.reduce((q, x) => q + Math.max(0, Math.min(1, x.v / x.t)), 0) / nx.r.length; }
    return { k, n: C.n, d: C.d, lv, tot: S.length, S, nx, title: lv ? S[lv - 1].n : 'Agli inizi' };
  };
  GP.carHist = function () { const c = this.p.car, out = []; if (c) for (const k in c.a) c.a[k].forEach((d, i) => { if (M.CAR[k] && M.CAR[k].s[i]) out.push({ d, k, i, n: M.CAR[k].s[i][0] }); }); return out.sort((x, y) => y.d - x.d || y.i - x.i); };
  /* controllo: la prima volta segna in silenzio tutto ciò che è già stato raggiunto */
  GP.carCheck = function () {
    const p = this.p, d = this.w.day, first = !p.car || !p.car.on; const c = p.car = p.car || { a: {} }; c.on = 1; const cur = this.carKey(), got = [];
    for (const k of KS) { const C = M.CAR[k], a = c.a[k] || []; let n = 0; while (a.length < C.s.length && req(this, C.s[a.length]).every(x => x.ok)) { a.push(d); n++; } if (n) { c.a[k] = a; if (!first) got.push([k, a.length - 1]); } }
    for (const g of got) { const C = M.CAR[g[0]]; if (g[0] === cur || g[1] > 0) this.pNews(C.n + ', tappa ' + (g[1] + 1) + ' di ' + C.s.length + ': ' + C.s[g[1]][0], 'up', -1, 3, 'o'); } return got;
  };
  const ed = GP.entitiesDay; GP.entitiesDay = function () { ed.apply(this, arguments); if (this.w.day % 5 === 0 || !this.p.car || !this.p.car.on) this.carCheck(); };
})();
