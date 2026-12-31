# Mercato Vivo — sorgenti (v3.33)

Simulatore di mercato e finanza in italiano (HTML singolo, iPhone/iPad/Mac). JavaScript senza librerie.

## Struttura
- `src/NN_nome.js` — i moduli, concatenati in ordine alfabetico. Il primo modulo di interfaccia è `50_…interfaccia-parte-a…`; tutto ciò che viene prima è logica pura (testabile in Node).
- `assets/` — modello HTML (testa e coda), `sw.js` (service worker, `@HASH@` viene sostituito), manifest, icone.
- `build.py` — produce `dist/`: `MercatoVivo.html`, `_iPad.html`, `_Mac.html`, `Da_caricare_su_GitHub/` e il suo `.zip`. Scrive anche `build/logic.js` e `build/ui.js` per i test.
- `tests/` — batteria di test (vedi sotto).

## Comandi
    python3 build.py              # costruisce dist/
    tests/run_all.sh quick        # ~15 minuti
    tests/run_all.sh full         # ~35-40 minuti (prima di ogni pubblicazione)
    MODE=full node tests/t1_compat.js --update   # aggiunge alla baseline SOLO le voci nuove (nuovo ext)

## Regole del progetto
- Il mondo è deterministico dato il seed: `new M.World(seed, livello, scenario, ext, dimensione)`. Il salvataggio rigioca il mondo: cambiare un mondo esistente rompe le partite salvate.
- Ogni cambiamento che modifica il mondo (nomi, titoli, prezzi, sequenza casuale) va protetto con `w.ext` (es. `ext >= 37`) e alza il default `st.ext` in `game.js` (cerca `this.st.ext =`). Le partite in corso restano come sono.
- Livelli di universo (borse, valute, indici): `M.setUniverse(v)` in `exch.js`; il 7 è attivo da ext 36 (ext 37 non cambia l'universo, solo i nomi).
- `tests/t1_compat.js` verifica che i mondi vecchi non cambino mai (baseline in `tests/baseline_fp.json`).
- Dimensioni del mercato: Compatto .22 (predefinita), Standard .5, Esteso 1. Ogni borsa ha un minimo di 14 titoli.
- Nei giochi: tasto Home sempre presente; file HTML singolo + versione iPhone/iPad.

## Pubblicazione (artifact)
1. `tests/run_all.sh full`  2. `python3 build.py`  3. pubblicare `dist/MercatoVivo.html` come `index.html` dell'artifact
4. consegnare `Da_caricare_su_GitHub.zip`, `MercatoVivo.html`, `MercatoVivo_iPad.html` e questo zip dei sorgenti.

## Cronologia recente
v3.8 interfaccia aziende · v3.9 pensioni · v3.10 taratura azioni (ext 33) · v3.11 euro, nuove borse, gestione aziendale (ext 34) · v3.12 nomi fittizi (ext 35) · v3.13 più titoli nelle borse nuove (ext 36, universo 7) · v3.14 nomi veri anche per le borse storiche, nomi arabi in ordine corretto (ext 37) · v3.16 rendimenti di mercato più realistici: volatilità asimmetrica (sale dopo i ribassi), freno ai rialzi estremi, tendenza di lungo periodo più forte sopra la linea (ext 38).

## Limiti noti
- Mai provato su un iPhone vero (solo Chromium a 360 px e 820 px).
- Ribasso mediano di un singolo titolo in 10 anni 61-68% (in linea con le stime dei mercati reali, ma verso l'alto). Anni di indice sopra +40%: circa 7% (mediana su 8 seed, indici di tutti i paesi inclusi gli emergenti); sotto -25%: circa 3-4%, ancora un po' pochi.
- Misura di calibrazione: `node tests/calib.js seed ext anni`.
- Il file iPad è ricostruito: potrebbe differire di poche righe dal primo (aggiunge solo `class="ipad"`).

- v3.16.1: slider «Numero di obbligazioni» (strategia Titoli di Stato e blocchi Stato/societarie/high yield); richieste istituzionali con quota azionaria nel titolo.

- v3.17: quote iniziali diverse per ETF/fondi di sistema (mondi ext 40) e scelta del valore iniziale della quota nei fondi creati dal giocatore.

- v3.18: criptovalute personali (token con pool di liquidità e stablecoin con riserve), solo mondi ext 40+: src/48_zz_cripto-personali-motore.js, src/81_cripto-personali-ui.js, tests/t6_crypto.js e t7_ui_crypto.py.
- v3.18.1 (revisione, blocco 1): patrimonio con pool contato una volta sola (R) e monete proprie fuori da equity/esposizione/garanzie lombard; il buco di riserva di una stablecoin collassata resta a carico dell'emittente; domanda dell'offerta iniziale concava nel marketing. Nuovo test tests/t8_cripto_abusi.js.
- v3.18.2 (revisione, blocchi 2-3): anti-truffa sulla cassa estratta dal pool in 30 giorni (rispetto al massimo del pool); "0.005" letto come decimale; serie salvate a 8 cifre significative (token a prezzo minuscolo, quote da 1 €); sigle dei fondi di sistema indipendenti da quelli del giocatore; ordine dei passi giornalieri salvato (xo); modulo cripto rinumerato 48_zz (stesso ordine di caricamento, build identica). Nuovo test tests/t9_ricarico.js.
- v3.18.3 (blocco 4 e bilanciamento): niente bollo/custodia né garanzie sulle cripto proprie; domanda delle stablecoin con tetto (prima +8.500.000 € di float in 10 anni a rischio zero); testi e riserva predefinita al 100%; t7 accetta larghezza/altezza (iPad).
- v3.19: TER modificabile sui fondi esistenti (src/12 GP.fundSetTer, scheda fondo in src/51): minimo del prodotto–2,5%, una modifica ogni 12 mesi, rialzo = uscite una tantum, ribasso = più raccolta per 63 giorni; test t10_ter.js e t11_ui_ter.py.
- v3.20 (ext 41): obbligazioni societarie del giocatore (src/48_zz_obbligazioni-societarie.js, UI src/82): emissione da una tua società (3/5/7/10 anni, min 500k, max 6 attive), rendimento da leva e tassi, domanda parziale se la cedola è bassa, titolo quotato tra le obbligazioni con prezzo legato a tassi e credito, cedole nel conto economico, rimborso/rifinanziamento, default con conseguenze, riacquisto; test t12_obbligazioni.js, t13_ui_bond.py.
- v3.20.1: i fondi pensione del giocatore compaiono nei filtri per comparto (GP2.fpStyle, src/21), dedotto dalla quota azionaria.
- v3.21 (ext 42): mandati più vari per il gestore dipendente (diversifica, fondi sopra soglia, nessun fondo sotto 3 stelle, mantieni aperti N fondi, porta un fondo a un patrimonio; soglie e orizzonti variabili) e per il consulente dipendente (perdi al massimo un cliente, nessun ritardo di contatto, profili diversi, cliente di fascia alta); 17 nuovi profili di cliente (src/20, x:1); test t14_varieta.js.
- v3.22 (ext 43): ETF a leva e inversi (20 prodotti di sistema in Z7, M.LEVDEF) e fondi/ETF a leva sviluppabili dalla società di gestione (campo f.lev: 2, 3, -1, -2; applicato in stepFund con costo di finanziamento; TER minimo più alto); src/48_zz_leva-e-inversi.js (categoria, filtro catalogo, idoneità del consulente, esclusione dai mandati istituzionali); test t15_leva.js, t16_ui_leva.py.
- v3.23 (ext 44): ricalibrazione leggera del mercato (rimbalzo di Ripresa mu .040, rischio proprio dei titoli x.94; solo partite nuove); raccolta ridotta e ricambio alto per i fondi a leva del giocatore (src/12); minimo obbligazioni societarie 50.000 € con spese legali proporzionali sotto i 500.000 € (M.pbLegal). Strumenti: tests/calib_w.js, calib_i.js, bal_leva.js.
- v3.24: richieste su misura dei clienti istituzionali (src/48_zz_richieste-su-misura.js): fondi o ETF che non hai ancora, micro-settori (difesa in testa), materie prime per tema, fasce di allocazione (area, settore, societarie, obbligazioni, materie prime, peso massimo del titolo); proposta aperta ~7 mesi; test t17_richieste.js. Nessun effetto sul mondo (nessun cambio di ext).
- v3.25 (ext 45): micro-settori ribilanciati alla creazione del mondo (M.pickWordW, SUBMUL in src/02; banche forzate 3 per borsa invece di 5): difesa da ~28 a ~80 titoli, meno banche e servizi IT, più uffici/residenziale/telefonia mobile; test t19_microsettori.js.
- v3.26 (ext 46): ripartizioni di riferimento GICS/MSCI ACWI per le partite nuove: quote dei settori per numero di società (M.SECW46 in src/01) e dei micro-settori (M.SUBT46, M.pickWordW46, parole di riserva M.FB46 in src/02), banche forzate 1 per borsa; difesa ≈1,9% dei titoli (~11% dell industria); test t20_riferimenti.js.
- v3.27 (ext 46): mercato ricalibrato per le partite nuove (ancora di trend riferita al livello iniziale reale dell indice, deriva .00037, freni anno-su-anno): su 8 partite x 20 anni rendimento mondo ~7,3%/anno, volatilità ~15,4%, peggior anno ~-34%, anni negativi ~28%.
- v3.28 (ext 47): compensazione strutturale dei rendimenti per settore (M.SECA47) e regione (M.REGA47) per le partite nuove, ciclo di settore intatto; su 32 partite x 20 anni i settori stanno in media entro circa ±1,5 punti dal mondo (prima fino a ±3,4).
- v3.29: profili "Idea iniziale dall'algoritmo" rivisti (rango del momentum 12-1 mesi al posto di pesi esponenziali sul rendimento a 1 anno, dividendo limitato e penalità payout per Reddito); nella scelta dei titoli ordine per P/E più basso/più alto; test t21.

- v3.32: 38 nuove attività da fondare o comprare (48 in tutto): ognuna corrisponde a un sottosettore dei titoli quotati (11 settori x 4 = 44 sottosettori tutti coperti). Schermata di fondazione raggruppata per settore e sottosettore. Test: t24, t25.
- v3.33: abbinamento delle attività ai titoli quotati con dati di mercato: riga «In Borsa» (titoli simili, P/E mediano, dividendo) e i 3 più grandi nella fondazione; bottone «Fonda un'attività simile» nella scheda di ogni azione; il multiplo di valutazione delle società usa per metà la mediana P/E reale del sottosettore (limitata a 0,6–1,6 volte il valore del settore).
- v3.34: bilancio e analisi delle società (src/48_zz_bilancio-societa.js, UI src/83): esercizi di 12 mesi dalla fondazione con conto economico completo e rendiconto finanziario che torna sempre alla variazione di cassa; confronto con le quotate dello stesso sottosettore (margini, debito, crescita, ROI/ROE); simulatore «e se…?» (prezzo, dipendenti, automazione, sedi) e prezzo che massimizza l'EBITDA, senza effetti sulla partita; riquadro e analisi del gruppo nell'elenco Imprese. Non cambia il mondo né la simulazione (nessun cambio di ext); le società esistenti iniziano il primo esercizio al caricamento. Test t27_bilancio.js, t28_ui_bilancio.py.
- v3.35: indice di riferimento dei fondi (src/48_zz_benchmark-fondi.js, UI src/84): ogni fondo ha un benchmark — automatico (indice replicato o più simile alla composizione) per i fondi del computer e dei gestori, scelto da te per i tuoi fondi (alla creazione e dopo) — con rendimento a confronto, tracking error e information ratio; i concorrenti mostrano il loro indice. Non cambia mondo, stelle né RNG.
- v3.36 (ext 48, di default nelle nuove partite): il benchmark entra nel giudizio — chi insegue il rendimento confronta ogni fondo con il suo indice (se lo scegli tu e non è coerente col fondo, il sorpasso pesa meno); persone e organizzazione delle società (src/48_zz_persone-societa.js, UI src/85): politica salariale, budget di formazione, clima, ricambio del personale e scioperi. Salvataggio: pesi e prezzi dei fondi del giocatore ora esatti, il gioco ricaricato prosegue identico.
- v3.37 (ext 49, di default nelle nuove partite): strategia e prodotti delle società (src/48_zz_strategia-societa.js, UI src/86): fino a 3 linee di prodotto aggiuntive (mercato più largo con rendimenti decrescenti, domanda meno ballerina, costi di complessità) e ciclo di vita della gamma (dopo 2 anni senza rinnovo la domanda cala fino al 20%).
- v3.38 (ext 50, di default nelle nuove partite): rischi e protezione delle società (src/48_zz_rischi-societa.js, UI src/87): assicurazione a tre livelli (premio sui ricavi, rimborso di cause legali, controlli fiscali e guasti, senza cambiare gli eventi), punteggio di rischio per componenti, prove di stress su domanda, costi, tassi e fermo produttivo.
- v3.39: ribilanciamento delle società dopo simulazioni su 7 anni (formazione con rendimenti decrescenti e effetto massimo +5%, stipendi più efficaci, linee di prodotto più utili ma con capacità adeguata, rinnovo di gamma più economico con calo della domanda più rapido, premi assicurativi più bassi) e verifica del mercato Esteso (3 mondi da 20 anni) e compatto nelle partite nuove.
- v3.43:
  - riapertura veloce: il gioco tiene sul dispositivo una fotografia del solo mercato (src/49_zzz_foto-mercato.js, UI src/94) e riparte da lì invece di ricalcolare tutto dal primo giorno; la aggiorna un lavoratore in sottofondo ogni 126 giorni di gioco. Partita di 12 anni: da 56 a 1,4 secondi, risultato identico. Se manca, se è di un'altra partita o di un altro motore si ricalcola come prima (succede una volta dopo ogni aggiornamento del motore);
  - salvataggi grandi: una partita di 12 anni da consulente pesa quasi 4 milioni di caratteri e il browser ne concede circa 5; quando non basta il salvataggio passa da solo nella memoria grande (IndexedDB), e torna indietro appena c'è posto;
  - primi minuti: schermata iniziale tre volte più corta («Altre scelte» raccoglie epoca, durata, avversari, tasse, capitale, codice) con «Inizia a giocare» sempre in vista; guida diversa per ogni ruolo al posto di quella generica; scheda «Primi passi» con tre passi e il pulsante che porta nel posto giusto (src/95); aziende in vendita prima di holding e valute; filtri del mercato raccolti; nome e sigla di un fondo proposti se lasciati vuoti; tra le aziende in vendita prima quelle alla propria portata, per le altre quanto manca; testi corretti;
  - errori corretti in tutte le partite: con 29 Paesi di residenza (es. Lussemburgo, Romania, Israele) la sezione Estero si rompeva e una società con sedi estere bloccava la partita; riaprendo una partita da amministratore delegato il valore della società cambiava leggermente; nei colloqui da gestore il motivo del blocco era illeggibile sul telefono;
  - solo ext 52: una società fondata o comprata non vale subito i guadagni previsti (si poteva rivenderla lo stesso giorno guadagnando fino al 23%): il valore in più si conquista nel primo anno (src/49_zz_societa-giovani.js);
  - prove: t55, t56, t57.
- v3.42 (ext 52, di default nelle nuove partite; quelle iniziate prima restano uguali, salvo le correzioni di errori: verificato confrontando 10 partite di 8 ruoli e i loro salvataggi con la v3.41):
  - concorrenti veri per le tue società (src/49_zz_concorrenti.js, UI src/93): da 2 a 6 rivali con nome, stile, qualità, prezzi, sedi e conti propri; aprono sedi vicino alle tue, fanno guerre di prezzo, ti portano via personale, si uniscono, chiudono; si rispondono con qualità, marca, prezzi, stipendi e programma fedeltà, oppure si comprano (uno l'anno, con l'Antitrust che blocca le quote troppo alte); l'amministratore delegato se ne occupa da solo;
  - crescita più realistica, tarata su partite di 10-14 anni: le sedi nuove partono piano; automazione, qualità, marca, linee e rinnovo costano in proporzione alla dimensione; qualità e marca hanno rendimenti decrescenti; nei settori più redditizi le nuove zone hanno già più operatori; sedi e automazione seguono l'inflazione; gli AD aprono una sede solo se il rientro vero sta nei loro limiti. Con un AD medio la mediana è circa 5 volte l'investito in 10 anni (prima oltre 20); un ristorante singolo non regge lo stipendio di un AD;
  - gli AD scelgono il prezzo contando il personale che servirebbe: prima, dopo qualche dimissione, alzavano i prezzi, perdevano clienti e non riassumevano più (colpiva soprattutto lo «Stratega del marchio»);
  - un AD autonomo che si dimette viene sostituito dal consiglio (si può spegnere); in tutte le partite un avviso segnala le società rimaste senza guida;
  - ammortamenti in 8 anni, che si fermano quando il valore a bilancio è esaurito;
  - corretto per tutte le partite: la protezione dal saldo negativo cancellava di nuovo il debito ogni volta che si ricaricava la partita;
  - corretto per tutte le partite: le obbligazioni in valuta estera alla scadenza rimborsano 100 nella loro valuta e non 100 euro (titoli tuoi, delle società e dei clienti del consulente);
  - corretto per tutte le partite: ricaricando mentre c'erano già 5 fusioni in corso sparivano per un po' le mosse in Borsa degli AD delle grandi società;
  - partite automatiche di 10-14 anni a mercati veri per tutti i ruoli, assicurazioni comprese, con confronto fra partita continuata e ricaricata;
  - prove: t52, t53, t54.
- v3.41 (stesso mondo della v3.40: le novità non cambiano i mercati e valgono anche nelle partite già iniziate):
  - gruppo multinazionale: ogni società può lavorare in altri 27 Paesi con esportazione, filiale o stabilimento; contano domanda, stipendi, tasse, cambio, dazi, crisi politiche e guerre; studio di mercato, copertura dei cambi, uscita, AD che se ne occupa da solo;
  - sede centrale con acquisti, ricerca, marchio, tesoreria, amministrazione e forniture tra società; responsabili di famiglia e limite da 8 fino a 24 società; conti del gruppo per Paese e per settore;
  - private equity: fondi con soldi di altri investitori, occasioni con verifica dei conti, acquisti a debito, progetti, vendita a fondi, industrie o in Borsa, divisione dei guadagni (2% e 20% oltre l'8%), socio esperto automatico, nuovo ruolo;
  - percorsi e carriera: nove strade a tappe con titolo, prossima tappa e storia; nessun effetto sui conti;
  - corretto il traguardo «Prima quotazione in borsa», che scattava alla fondazione di qualsiasi società;
  - prove: t46-t51.
- v3.40 (ext 51, di default nelle nuove partite; le partite iniziate prima restano identiche, verificato confrontando mondi e partite di 7 ruoli con la v3.39):
  - correzioni: periodi del confronto con l'indice solo se esistono davvero; formazione che rende in base al settore e si perde con chi si licenzia; consiglio su linee e rinnovo che tiene conto del personale. Risolti due vecchi errori di salvataggio (media delle stelle dei fondi del giocatore e indice automatico: dopo il ricaricamento potevano cambiare).
  - titoli (src/04_zz_utili-perdite-e-fallimenti.js, solo ext 51): società in perdita, fallimenti, piccole società più volatili.
  - risparmiatori (src/48_zz_risparmiatori.js, UI src/88): fondo monetario, domanda mensile per micro-settore, richieste a cui rispondere con un fondo.
  - computer (src/49_zz_ad-e-rivali-intelligenti.js): consigli con guadagno stimato e tasto «Fallo», AD automatico che usa tutte le leve, concorrenti che scelgono il proprio indice.
  - compagnia assicurativa (src/49_zz_compagnia-assicurativa.js, UI src/89, ruolo Assicuratore): cinque rami e il risparmio, prezzi e ciclo del mercato, catastrofi, riassicurazione, riserve investite, solvibilità, liquidazione. Disponibile anche nelle partite vecchie: non tocca il mondo. Rendimenti medi in simulazione 8-12% l'anno con gestione prudente.
  - prove: t37-t45; run_all.sh esegue più prove insieme; t45_nomi.js ferma i metodi ridefiniti per sbaglio.
