/* ============ Mercato Vivo — scenari storici ============
   Ogni scenario fissa data, condizioni iniziali e una sceneggiatura macro (fasi del ciclo, tassi, inflazione,
   spinte su settori/aree/materie prime/cripto, shock e notizie). Le aziende restano fittizie e gli eventi
   societari restano casuali: cambia il "tempo" in cui si gioca. Dopo la fine della sceneggiatura il mondo
   torna casuale. Formato voci: [data, tipo, ...parametri]. */
M.SCEN = [
  {
    id: 'dot', n: 'Bolla delle dotcom', per: '1998–2003', yrs: 5, start: '1998-10-05', end: '2003-12-31', noCrypto: 1,
    d: 'Internet cambia il mondo e i titoli tecnologici volano. Poi la bolla scoppia e restano le macerie.',
    init: { reg: 3, pol: 4.5, infl: 1.5, vf: 1.15 },
    s: [
      ['1998-10-05', 'news', 'Dopo la crisi di un grande fondo speculativo la banca centrale taglia i tassi. Parte la corsa a Internet', 'up'],
      ['1998-10-05', 'push', 'sec', 0, .0017, 365], ['1998-10-05', 'push', 'sec', 10, .0010, 330],
      ['1999-01-04', 'reg', 0], ['1999-01-04', 'push', 'mkt', 0, .0004, 330], ['1999-06-01', 'vf', 1.35], ['1999-06-30', 'polTo', 5.0], ['1999-11-16', 'polTo', 5.5],
      ['2000-03-10', 'news', 'I titoli tecnologici toccano il massimo storico. Le valutazioni non sono mai state così alte', 'mid'],
      ['2000-03-13', 'vf', .8], ['2000-03-13', 'reg', 1], ['2000-03-13', 'push', 'mkt', 0, -.0004, 250], ['2000-03-13', 'push', 'sec', 0, -.0016, 250], ['2000-03-13', 'push', 'sec', 10, -.0016, 300],
      ['2000-05-16', 'polTo', 5.75], ['2001-01-03', 'polTo', 5.0], ['2001-03-12', 'reg', 2], ['2001-03-20', 'polTo', 4.25], ['2001-08-21', 'polTo', 3.5],
      ['2001-09-11', 'news', 'Attentati negli Stati Uniti: le borse restano chiuse e riaprono in forte calo', 'dn'], ['2001-09-17', 'shock', -.06, 0], ['2001-09-17', 'push', 'mkt', 0, -.0015, 25],
      ['2001-10-01', 'push', 'mkt', 0, -.0002, 260], ['2001-10-01', 'push', 'sec', 0, -.0005, 260], ['2001-11-06', 'polTo', 2.0], ['2001-11-06', 'reg', 1],
      ['2002-10-09', 'news', 'I mercati toccano il minimo: la bolla è sgonfiata e molte società tecnologiche non esistono più', 'mid'],
      ['2002-10-10', 'reg', 3], ['2002-10-10', 'vf', 1.0], ['2002-10-10', 'push', 'mkt', 0, .0008, 300], ['2003-03-10', 'reg', 0], ['2003-06-25', 'polTo', 1.0]
    ]
  },
  {
    id: 'gfc', n: 'Crisi finanziaria globale', per: '2007–2010', yrs: 4, start: '2007-06-04', end: '2010-12-31', noCrypto: 1,
    d: 'Mutui spazzatura, banche che saltano, mercati in caduta libera. Poi la ripresa sostenuta dalle banche centrali.',
    init: { reg: 0, pol: 4.0, infl: 2.3, vf: 1.2 },
    s: [
      ['2007-06-04', 'push', 'mkt', 0, .0004, 100],
      ['2007-07-26', 'news', 'Crisi dei mutui americani: due fondi speculativi crollano', 'dn'],
      ['2007-08-09', 'shock', -.035, 0], ['2007-08-09', 'reg', 1],
      ['2007-10-10', 'news', 'Le borse toccano i massimi, ma il credito inizia a bloccarsi', 'mid'],
      ['2007-11-01', 'push', 'mkt', 0, -.0007, 140], ['2007-11-01', 'push', 'sec', 1, -.0013, 300], ['2007-11-01', 'push', 'sec', 9, -.0011, 300],
      ['2008-01-21', 'shock', -.045, 0], ['2008-03-01', 'push', 'cm', 0, .0030, 90], ['2008-03-01', 'push', 'cm', 1, .0018, 90], ['2008-03-01', 'infl', 3.6],
      ['2008-03-17', 'news', 'Una grande banca d\'affari viene salvata in extremis', 'dn'], ['2008-07-03', 'polTo', 4.25], ['2008-07-15', 'push', 'cm', 0, -.0065, 110],
      ['2008-09-15', 'news', 'Fallisce una delle maggiori banche d\'affari del mondo: panico sui mercati', 'dn'],
      ['2008-09-15', 'reg', 2], ['2008-09-15', 'shock', -.09, 0], ['2008-09-15', 'vf', .7], ['2008-09-15', 'h', 3.2],
      ['2008-09-15', 'push', 'mkt', 0, -.0038, 130], ['2008-09-15', 'push', 'sec', 1, -.0028, 130], ['2008-09-15', 'push', 'sec', 9, -.0018, 130],
      ['2008-10-01', 'infl', .3], ['2008-10-08', 'polTo', 3.75], ['2008-11-12', 'polTo', 3.25], ['2008-12-11', 'polTo', 2.5], ['2009-01-15', 'polTo', 2.0], ['2009-03-05', 'polTo', 1.5], ['2009-05-07', 'polTo', 1.0],
      ['2008-10-10', 'debt', 0, 2], ['2008-10-10', 'debt', 3, 2],
      ['2009-03-09', 'news', 'Il minimo di marzo: banche centrali e governi mettono in campo stimoli senza precedenti', 'up'],
      ['2009-03-10', 'reg', 3], ['2009-03-10', 'vf', .95], ['2009-03-10', 'push', 'mkt', 0, .0014, 200], ['2009-03-10', 'push', 'sec', 1, .0020, 150],
      ['2009-10-01', 'reg', 0], ['2009-10-01', 'infl', 1.5], ['2009-10-01', 'vf', 1.0],
      ['2010-04-23', 'news', 'Crisi del debito greco: gli spread dei Paesi deboli si allargano', 'dn'], ['2010-04-23', 'debt', 6, 6], ['2010-05-03', 'push', 'mkt', 0, -.0010, 40]
    ]
  },
  {
    id: 'eur', n: 'Crisi del debito europeo', per: '2011–2013', yrs: 3, start: '2011-05-02', end: '2013-12-31', noCrypto: 1,
    d: 'Gli spread dei Paesi del Sud Europa esplodono. L\'euro rischia di rompersi finché la banca centrale non interviene.',
    init: { reg: 0, pol: 1.25, infl: 2.7, vf: 1.0 },
    s: [
      ['2011-07-07', 'polTo', 1.5], ['2011-07-12', 'reg', 1], ['2011-07-12', 'debt', 0, 3], ['2011-07-12', 'debt', 3, 3], ['2011-07-12', 'debt', 6, 10],
      ['2011-08-01', 'news', 'Declassato il debito americano: i mercati crollano e gli spread italiani volano', 'dn'], ['2011-08-01', 'shock', -.05, 0],
      ['2011-08-01', 'push', 'mkt', 0, -.0012, 60], ['2011-08-01', 'push', 'rr', 0, -.0010, 150], ['2011-08-01', 'push', 'rr', 1, -.0006, 150], ['2011-08-01', 'push', 'sec', 1, -.0014, 150],
      ['2011-11-09', 'news', 'Lo spread tra BTP e Bund supera quota 500', 'dn'], ['2011-11-09', 'debt', 0, 3.5], ['2011-11-03', 'polTo', 1.25], ['2011-12-08', 'polTo', 1.0],
      ['2012-07-26', 'news', '"Faremo tutto il necessario": la banca centrale europea rassicura i mercati', 'up'],
      ['2012-07-26', 'debt', 0, -3.5], ['2012-07-26', 'debt', 3, -3.5], ['2012-07-26', 'debt', 6, -8], ['2012-07-26', 'reg', 0],
      ['2012-07-26', 'push', 'mkt', 0, .0012, 150], ['2012-07-26', 'push', 'rr', 0, .0010, 150], ['2012-07-26', 'push', 'rr', 1, .0006, 150],
      ['2013-05-02', 'polTo', .5]
    ]
  },
  {
    id: 'cov', n: 'Pandemia e rimbalzo', per: '2020–2022', yrs: 2, start: '2020-01-02', end: '2022-02-28',
    d: 'Il crollo più rapido della storia, il petrolio sotto zero, poi un rimbalzo incredibile e la mania delle cripto.',
    init: { reg: 0, pol: 0, infl: 1.2, vf: 1.15 },
    s: [
      ['2020-01-23', 'news', 'Un nuovo virus si diffonde in Asia: arrivano i primi casi in Europa', 'dn'],
      ['2020-02-20', 'reg', 2], ['2020-02-20', 'vf', .75], ['2020-02-24', 'h', 3.5],
      ['2020-02-20', 'push', 'mkt', 0, -.0100, 23], ['2020-02-20', 'push', 'sec', 3, -.0040, 25], ['2020-02-20', 'push', 'sec', 4, -.0030, 25], ['2020-02-20', 'push', 'sec', 9, -.0025, 25],
      ['2020-03-01', 'push', 'cm', 0, -.0100, 45], ['2020-03-12', 'push', 'cry', 0, -.0150, 10],
      ['2020-03-09', 'shock', -.06, -.2], ['2020-03-16', 'shock', -.09, 0],
      ['2020-03-23', 'news', 'Le banche centrali intervengono con stimoli mai visti: i mercati toccano il minimo', 'up'],
      ['2020-03-24', 'reg', 3], ['2020-03-24', 'vf', 1.0], ['2020-03-24', 'push', 'mkt', 0, .0021, 80], ['2020-11-10', 'push', 'mkt', 0, .0004, 260], ['2021-03-01', 'push', 'mkt', 0, .0002, 200], ['2020-03-24', 'push', 'sec', 0, .0010, 200], ['2020-03-24', 'push', 'sec', 2, .0006, 150], ['2020-04-20', 'push', 'cm', 0, .0035, 90],
      ['2020-10-01', 'push', 'cry', 0, .0042, 380],
      ['2020-11-09', 'news', 'Annunciato il primo vaccino efficace: le borse festeggiano', 'up'], ['2020-11-09', 'shock', .05, 0],
      ['2020-11-10', 'reg', 0], ['2020-11-10', 'vf', 1.2], ['2020-11-10', 'push', 'sec', 1, .0010, 60], ['2020-11-10', 'push', 'sec', 7, .0006, 120],
      ['2021-06-01', 'infl', 3.0], ['2021-10-01', 'infl', 5.0], ['2021-11-10', 'push', 'cry', 0, -.0030, 50]
    ]
  },
  {
    id: 'war', n: 'Inflazione e guerra', per: '2021–2023', yrs: 3, start: '2021-11-01', end: '2024-02-29',
    d: 'Inflazione ai massimi da 40 anni, tassi alle stelle, energia alle stelle. Azioni e obbligazioni crollano insieme.',
    init: { reg: 0, pol: 0, infl: 4.5, vf: 1.25 },
    s: [
      ['2021-11-01', 'infl', 6.5], ['2022-02-24', 'news', 'Guerra in Europa: gas e petrolio alle stelle, le borse crollano', 'dn'], ['2022-02-24', 'shock', -.04, .1],
      ['2022-02-24', 'push', 'cm', 0, .0040, 90], ['2022-02-24', 'push', 'cm', 1, .0090, 120], ['2022-02-24', 'push', 'sec', 3, .0012, 150], ['2022-02-24', 'infl', 9.0],
      ['2022-01-03', 'reg', 1], ['2022-01-03', 'vf', .9], ['2022-01-03', 'push', 'mkt', 0, -.0005, 250], ['2022-01-03', 'push', 'sec', 0, -.0012, 250],
      ['2022-03-16', 'polTo', .25], ['2022-05-04', 'polTo', .75], ['2022-06-15', 'polTo', 1.5], ['2022-07-27', 'polTo', 2.25], ['2022-09-21', 'polTo', 3.0], ['2022-11-02', 'polTo', 4.0], ['2022-12-14', 'polTo', 4.5],
      ['2022-05-09', 'push', 'cry', 0, -.0040, 200], ['2022-11-08', 'news', 'Fallisce uno dei più grandi exchange di cripto: panico tra i risparmiatori', 'dn'], ['2022-11-08', 'push', 'cry', 0, -.0120, 8],
      ['2022-10-13', 'news', 'Primi segnali di calo dell\'inflazione: i mercati rimbalzano', 'up'], ['2022-10-13', 'push', 'mkt', 0, .0012, 150], ['2022-10-13', 'infl', 5.0],
      ['2023-03-10', 'news', 'Crisi bancaria: fallisce una banca regionale americana, contagio in Europa', 'dn'], ['2023-03-10', 'shock', -.03, 0], ['2023-03-10', 'push', 'sec', 1, -.0020, 20],
      ['2023-04-01', 'reg', 0], ['2023-04-01', 'vf', 1.05], ['2023-04-01', 'infl', 3.5], ['2023-06-01', 'push', 'sec', 0, .0012, 150], ['2023-07-26', 'polTo', 4.75]
    ]
  },
  {
    id: 'stag', n: 'Stagflazione anni \'70', per: '1973–1976', yrs: 3, start: '1973-10-01', end: '1976-12-31', noCrypto: 1,
    d: 'Embargo petrolifero, inflazione a due cifre, recessione e borse a picco. Vince chi ha materie prime e coraggio.',
    init: { reg: 1, pol: 7.5, infl: 6.0, vf: 1.05 },
    s: [
      ['1973-10-17', 'news', 'Embargo petrolifero: il prezzo del greggio quadruplica nel giro di pochi mesi', 'dn'], ['1973-10-17', 'push', 'cm', 0, .0120, 60], ['1973-10-17', 'push', 'cm', 2, .0020, 200], ['1973-10-17', 'push', 'cm', 1, .0060, 90],
      ['1973-10-17', 'infl', 11], ['1973-11-01', 'polTo', 8.5], ['1974-01-02', 'reg', 2], ['1974-01-02', 'vf', .7], ['1974-01-02', 'h', 2.5],
      ['1974-01-02', 'push', 'mkt', 0, -.0006, 330], ['1974-01-02', 'push', 'sec', 3, .0006, 200], ['1974-01-02', 'push', 'sec', 4, -.0010, 300], ['1974-01-02', 'push', 'sec', 6, -.0008, 300], ['1974-06-03', 'polTo', 9.5],
      ['1974-12-06', 'news', 'Le borse toccano il minimo dopo due anni di calo: il petrolio si stabilizza', 'mid'],
      ['1975-01-02', 'reg', 3], ['1975-01-02', 'vf', .9], ['1975-01-02', 'push', 'mkt', 0, .0013, 200], ['1975-04-01', 'polTo', 7.5], ['1975-04-01', 'infl', 7.0],
      ['1975-10-01', 'reg', 0], ['1975-10-01', 'vf', 1.0], ['1975-10-01', 'infl', 5.5]
    ]
  },
  {
    id: 'blk', n: 'Lunedì nero 1987', per: '1987–1989', yrs: 2, start: '1987-08-03', end: '1989-12-31', noCrypto: 1,
    d: 'Un anno di euforia, poi un solo giorno cancella un quinto del valore dei mercati. Sai restare lucido?',
    init: { reg: 0, pol: 4.0, infl: 3.5, vf: 1.3 },
    s: [
      ['1987-08-03', 'push', 'mkt', 0, .0008, 30], ['1987-09-04', 'news', 'Le borse toccano i massimi storici, ma i tassi salgono e i mercati sono nervosi', 'mid'],
      ['1987-10-14', 'shock', -.025, 0], ['1987-10-15', 'shock', -.03, 0], ['1987-10-16', 'shock', -.04, 0],
      ['1987-10-19', 'news', 'Lunedì nero: le borse crollano di oltre il 20% in un solo giorno', 'dn'], ['1987-10-19', 'shock', -.14, 0], ['1987-10-19', 'h', 6.0], ['1987-10-19', 'vf', .85],
      ['1987-10-20', 'shock', .02, 0], ['1987-10-21', 'shock', .02, 0], ['1987-10-20', 'reg', 1], ['1987-10-22', 'shock', -.03, 0],
      ['1987-10-23', 'polTo', 3.5], ['1987-10-23', 'push', 'mkt', 0, -.0014, 40], ['1988-01-04', 'reg', 3], ['1988-01-04', 'vf', 1.0], ['1988-01-04', 'push', 'mkt', 0, .0003, 150], ['1988-07-01', 'reg', 0]
    ]
  },
  {
    id: 'cry', n: 'Mania delle cripto', per: '2017–2019', yrs: 3, start: '2017-01-02', end: '2019-12-31',
    d: 'Le cripto salgono di dieci volte in un anno e poi perdono quasi tutto. Fortune e disastri in 24 mesi.',
    init: { reg: 0, pol: 1.0, infl: 1.6, vf: 1.1 },
    s: [
      ['2017-01-02', 'news', 'Esplode l\'interesse per le monete digitali: nuove offerte di token ogni giorno', 'up'], ['2017-01-02', 'push', 'cry', 0, .0072, 340],
      ['2017-12-17', 'news', 'Le cripto toccano il massimo storico: i taxisti ne parlano, i grandi investitori iniziano a vendere', 'mid'],
      ['2017-12-18', 'push', 'cry', 0, -.0050, 260], ['2018-02-05', 'news', 'Volatilità record sui mercati azionari: le borse perdono il 10% in una settimana', 'dn'], ['2018-02-05', 'shock', -.04, 0], ['2018-02-05', 'h', 2.8],
      ['2018-02-05', 'reg', 1], ['2018-04-01', 'reg', 0], ['2018-10-01', 'push', 'mkt', 0, -.0010, 60], ['2018-10-01', 'reg', 1], ['2018-12-24', 'news', 'Dicembre nero: le borse chiudono l\'anno ai minimi, poi la banca centrale cambia rotta', 'dn'],
      ['2018-12-26', 'reg', 3], ['2018-12-26', 'push', 'mkt', 0, .0012, 100], ['2019-04-01', 'reg', 0], ['2019-04-01', 'push', 'cry', 0, .0030, 90], ['2019-07-31', 'polTo', .5]
    ]
  },
  {
    id: 'asi', n: 'Crisi asiatica e LTCM', per: '1997–1999', yrs: 3, start: '1997-07-01', end: '1999-12-31', noCrypto: 1,
    d: 'Il contagio parte da Bangkok, la Russia fallisce e un fondo speculativo rischia di far saltare la finanza. Poi arriva la corsa alla tecnologia.',
    init: { reg: 0, pol: 3.0, infl: 2.0, vf: 1.1 },
    s: [
      ['1997-07-02', 'news', 'La Thailandia abbandona l\'aggancio al dollaro: il baht crolla e il contagio si estende all\'Asia', 'dn'], ['1997-07-02', 'shock', -.01, 0], ['1997-07-02', 'push', 'rr', 3, -.0030, 60], ['1997-07-02', 'push', 'rr', 4, -.0025, 60], ['1997-07-02', 'push', 'cm', 4, -.0020, 90], ['1997-07-02', 'debt', 12, .8], ['1997-07-02', 'debt', 7, .6],
      ['1997-10-27', 'news', 'Lunedì nero asiatico: Hong Kong crolla e Wall Street perde il 7% in un giorno', 'dn'], ['1997-10-27', 'shock', -.06, 0], ['1997-10-27', 'h', 3.0], ['1997-11-05', 'shock', .03, 0],
      ['1998-01-02', 'push', 'sec', 0, .0010, 200], ['1998-01-02', 'push', 'mkt', 0, .0004, 200],
      ['1998-08-17', 'news', 'La Russia dichiara il default sul debito e svaluta il rublo: i fondi speculativi in difficoltà', 'dn'], ['1998-08-17', 'shock', -.035, -.03], ['1998-08-17', 'push', 'cm', 0, -.0040, 60], ['1998-08-17', 'push', 'rr', 4, -.0040, 40], ['1998-08-17', 'debt', 7, 1.0], ['1998-08-17', 'debt', 12, 1.5], ['1998-08-17', 'h', 3.2],
      ['1998-09-23', 'news', 'Salvataggio del fondo LTCM: le grandi banche mettono 3,6 miliardi per evitare il crollo', 'mid'], ['1998-10-08', 'shock', -.04, 0],
      ['1998-09-29', 'polTo', 2.75], ['1998-10-15', 'news', 'Taglio a sorpresa dei tassi: le borse rimbalzano', 'up'], ['1998-10-15', 'polTo', 2.5], ['1998-10-15', 'shock', .05, 0], ['1998-11-17', 'polTo', 2.25],
      ['1999-01-04', 'news', 'Nasce l\'euro: undici paesi adottano la moneta unica', 'up'], ['1999-01-04', 'push', 'sec', 1, .0006, 60], ['1999-01-04', 'debt', 0, -.5],
      ['1999-02-01', 'push', 'sec', 0, .0020, 300], ['1999-02-01', 'push', 'mkt', 0, .0005, 200], ['1999-06-30', 'polTo', 2.5], ['1999-11-15', 'vf', 1.2],
      ['1999-12-31', 'news', 'Fine millennio: la tecnologia ha guadagnato oltre l\'80% in un anno', 'up']
    ]
  },
  {
    id: 'oil', n: 'Petrolio, QE e Cina', per: '2013–2016', yrs: 3, start: '2013-05-01', end: '2016-05-31',
    d: 'Dal «taper tantrum» al crollo del petrolio, dal QE della Bce alla Grecia e alle paure sulla Cina. Tre anni di tassi a zero e shock continui.',
    init: { reg: 3, pol: .5, infl: 1.5, vf: 1.1 },
    s: [
      ['2013-05-01', 'push', 'mkt', 0, -.00025, 800],
      ['2013-05-22', 'news', 'La Fed accenna a ridurre gli acquisti di titoli: crollano le valute emergenti (taper tantrum)', 'dn'], ['2013-05-22', 'shock', -.03, 0], ['2013-05-22', 'push', 'rr', 4, -.0030, 30], ['2013-05-22', 'debt', 13, .8], ['2013-05-22', 'debt', 12, .8],
      ['2013-09-18', 'news', 'La Fed rinvia la riduzione degli acquisti: respirano i mercati', 'up'], ['2013-09-18', 'shock', .02, 0],
      ['2014-06-20', 'news', 'Il petrolio inizia a scendere: l\'OPEC non taglia la produzione', 'dn'], ['2014-06-20', 'push', 'cm', 0, -.0055, 150], ['2014-06-20', 'push', 'sec', 3, -.0012, 250], ['2014-06-20', 'infl', 0.5],
      ['2015-01-15', 'news', 'La Svizzera abbandona il cambio minimo con l\'euro: il franco vola, caos sui mercati', 'dn'], ['2015-01-15', 'shock', -.02, 0],
      ['2015-01-22', 'news', 'La Bce avvia il Quantitative Easing: acquisti per 60 miliardi al mese', 'up'], ['2015-01-22', 'push', 'mkt', 0, .0010, 90], ['2015-01-22', 'debt', 0, -.5], ['2015-01-22', 'debt', 3, -.3], ['2015-03-11', 'polTo', .1],
      ['2015-06-29', 'news', 'Grecia: banche chiuse e controlli sui capitali, il referendum fa tremare l\'Europa', 'dn'], ['2015-06-29', 'shock', -.035, 0], ['2015-06-29', 'debt', 6, 4.0], ['2015-06-29', 'debt', 0, .5],
      ['2015-07-13', 'news', 'Accordo con la Grecia: l\'euro regge', 'up'], ['2015-07-13', 'shock', .02, 0], ['2015-07-13', 'debt', 6, -2.0],
      ['2015-08-11', 'news', 'La Cina svaluta lo yuan: crollano le borse asiatiche e le materie prime', 'dn'], ['2015-08-11', 'shock', -.02, 0], ['2015-08-11', 'push', 'rr', 3, -.0030, 80], ['2015-08-11', 'push', 'cm', 4, -.0040, 120],
      ['2015-08-24', 'news', 'Lunedì nero: Wall Street perde 1.000 punti in apertura, panico globale', 'dn'], ['2015-08-24', 'shock', -.05, 0], ['2015-08-24', 'h', 2.8], ['2015-10-01', 'reg', 3], ['2015-10-01', 'push', 'mkt', 0, .0010, 60],
      ['2016-01-04', 'news', 'Cina: circuit breaker e panico, il peggior inizio d\'anno di sempre', 'dn'], ['2016-01-04', 'shock', -.025, 0], ['2016-01-04', 'push', 'mkt', 0, -.0012, 40], ['2016-01-04', 'push', 'cm', 0, -.0040, 30],
      ['2016-02-11', 'news', 'Petrolio ai minimi da 12 anni, a 27 dollari: le banche con crediti energetici sotto pressione', 'dn'], ['2016-02-11', 'push', 'sec', 1, -.0020, 12],
      ['2016-02-12', 'shock', .03, 0], ['2016-02-12', 'push', 'mkt', 0, .0010, 80], ['2016-02-12', 'push', 'sec', 3, .0012, 100], ['2016-03-10', 'polTo', .0]
    ]
  },
  {
    id: 'brx', n: 'Brexit, Trump e dazi', per: '2016–2018', yrs: 3, start: '2016-06-01', end: '2018-12-31',
    d: 'Il referendum britannico, l\'elezione di Trump, gli anni di calma assoluta e poi la guerra dei dazi, la crisi italiana e il dicembre nero.',
    init: { reg: 0, pol: .0, infl: 1.0, vf: 1.15 },
    s: [
      ['2016-06-01', 'push', 'mkt', 0, -.00012, 670],
      ['2016-06-24', 'news', 'Brexit: il Regno Unito esce dall\'Ue, la sterlina crolla e le borse bruciano miliardi', 'dn'], ['2016-06-24', 'shock', -.06, 0], ['2016-06-24', 'push', 'rr', 1, -.0040, 5], ['2016-06-24', 'push', 'sec', 1, -.0060, 8], ['2016-06-24', 'debt', 5, .3], ['2016-06-24', 'debt', 0, .4],
      ['2016-07-01', 'shock', .03, 0], ['2016-07-01', 'push', 'mkt', 0, .0008, 60],
      ['2016-11-08', 'news', 'Trump vince le elezioni americane: i mercati prima crollano e poi volano', 'mid'], ['2016-11-08', 'shock', -.01, 0],
      ['2016-11-10', 'push', 'sec', 1, .0030, 20], ['2016-11-10', 'push', 'sec', 6, .0015, 40], ['2016-11-10', 'push', 'sec', 2, -.0020, 15], ['2016-11-10', 'push', 'mkt', 0, .0010, 60], ['2016-11-10', 'infl', 1.8],
      ['2017-01-02', 'reg', 0], ['2017-01-02', 'vf', 1.2], ['2017-01-02', 'push', 'mkt', 0, .0005, 250], ['2017-01-02', 'push', 'sec', 0, .0008, 250],
      ['2017-04-23', 'news', 'Francia: Macron al ballottaggio, scampato il pericolo per l\'euro', 'up'], ['2017-04-23', 'push', 'rr', 1, .0020, 10], ['2017-04-23', 'debt', 2, -.1],
      ['2017-12-18', 'news', 'Corsa alle cripto: il Bitcoin sfiora i 20.000 dollari', 'up'], ['2017-12-18', 'push', 'cry', 0, .0120, 40], ['2018-01-17', 'push', 'cry', 0, -.0090, 60],
      ['2018-02-05', 'news', 'Volatilità record: le borse perdono il 10% in una settimana', 'dn'], ['2018-02-05', 'shock', -.04, 0], ['2018-02-05', 'h', 2.8], ['2018-02-05', 'reg', 1], ['2018-04-01', 'reg', 0],
      ['2018-03-22', 'news', 'Trump annuncia dazi su acciaio, alluminio e Cina: parte la guerra commerciale', 'dn'], ['2018-03-22', 'shock', -.02, 0], ['2018-03-22', 'push', 'rr', 3, -.0014, 90], ['2018-03-22', 'push', 'sec', 6, -.0008, 120], ['2018-03-22', 'push', 'sec', 7, -.0008, 120],
      ['2018-05-29', 'news', 'Crisi politica in Italia: lo spread tra Btp e Bund vola oltre 300 punti', 'dn'], ['2018-05-29', 'debt', 0, 1.6], ['2018-05-29', 'push', 'rr', 0, -.0030, 20], ['2018-05-29', 'push', 'sec', 1, -.0030, 20], ['2018-10-15', 'debt', 0, .4],
      ['2018-10-03', 'news', 'La Fed: «Lontani dal livello neutrale dei tassi»: ottobre nero sui mercati', 'dn'], ['2018-10-03', 'push', 'mkt', 0, -.0020, 60], ['2018-10-03', 'reg', 1],
      ['2018-12-24', 'news', 'Natale nero: il peggior dicembre dal 1931, la Fed rassicura sui tassi', 'dn'], ['2018-12-24', 'shock', -.03, 0], ['2018-12-26', 'shock', .05, 0], ['2018-12-26', 'reg', 3]
    ]
  },
  {
    id: 'ai', n: 'Tassi alti e boom dell\'IA', per: '2023–2025', yrs: 3, start: '2023-01-02', end: '2025-06-30',
    d: 'Tassi al massimo, una crisi bancaria, la corsa all\'intelligenza artificiale, il carry trade che si rompe e i dazi di «Liberation Day».',
    init: { reg: 1, pol: 4.5, infl: 6.0, vf: 1.0 },
    s: [
      ['2023-01-02', 'push', 'mkt', 0, -.00015, 650],
      ['2023-03-10', 'news', 'Crisi bancaria: fallisce la Silicon Valley Bank, Credit Suisse salvata in extremis', 'dn'], ['2023-03-10', 'shock', -.03, 0], ['2023-03-10', 'push', 'sec', 1, -.0030, 25],
      ['2023-05-25', 'news', 'Il boom dell\'intelligenza artificiale: la tecnologia vola', 'up'], ['2023-05-25', 'push', 'sec', 0, .0020, 200], ['2023-05-25', 'push', 'mkt', 0, .0005, 150], ['2023-07-26', 'polTo', 4.75],
      ['2023-10-19', 'news', 'I rendimenti dei titoli di Stato Usa a 10 anni superano il 5%: ottobre difficile per azioni e obbligazioni', 'dn'], ['2023-10-19', 'shock', -.02, 0], ['2023-10-19', 'push', 'sec', 9, -.0020, 30], ['2023-10-19', 'push', 'sec', 8, -.0010, 30],
      ['2023-11-14', 'news', 'Inflazione in calo: i mercati scommettono sui tagli dei tassi, rally di fine anno', 'up'], ['2023-11-14', 'shock', .03, 0], ['2023-11-14', 'push', 'mkt', 0, .0012, 40], ['2023-11-14', 'push', 'sec', 0, .0010, 50], ['2023-11-14', 'reg', 0], ['2023-11-14', 'infl', 3.0],
      ['2024-06-06', 'polTo', 4.5], ['2024-09-18', 'polTo', 4.25], ['2024-12-12', 'polTo', 3.75],
      ['2024-08-05', 'news', 'Il carry trade sullo yen si spezza: crolli in Asia e volatilità alle stelle, poi rimbalzo', 'dn'], ['2024-08-05', 'shock', -.045, 0], ['2024-08-05', 'h', 3.2], ['2024-08-05', 'push', 'rr', 3, -.0030, 5], ['2024-08-07', 'shock', .03, 0],
      ['2024-11-06', 'news', 'Trump rieletto: banche e cripto volano, il dollaro sale', 'up'], ['2024-11-06', 'shock', .01, 0], ['2024-11-06', 'push', 'sec', 1, .0030, 15], ['2024-11-06', 'push', 'cry', 0, .0100, 30],
      ['2025-01-27', 'news', 'Un modello cinese di IA a basso costo spaventa Wall Street: crollano i titoli del settore', 'dn'], ['2025-01-27', 'shock', -.012, 0], ['2025-01-27', 'push', 'sec', 0, -.0040, 5], ['2025-03-06', 'polTo', 3.25],
      ['2025-04-02', 'news', '«Liberation Day»: dazi su quasi tutti i paesi, le borse crollano', 'dn'], ['2025-04-02', 'shock', -.05, 0], ['2025-04-02', 'h', 3.5], ['2025-04-02', 'push', 'mkt', 0, -.0030, 5], ['2025-04-02', 'push', 'rr', 3, -.0030, 10], ['2025-04-02', 'push', 'rr', 1, -.0020, 10],
      ['2025-04-09', 'news', 'Pausa di 90 giorni sui dazi: i mercati volano', 'up'], ['2025-04-09', 'shock', .07, 0], ['2025-04-09', 'push', 'mkt', 0, .0010, 30], ['2025-06-05', 'polTo', 2.75]
    ]
  }
];
M.SCEN_IX = {"dot": [["1998-10-05", 1020], ["1999-01-04", 1229], ["1999-12-31", 1469], ["2000-03-24", 1527], ["2000-09-01", 1520], ["2001-04-04", 1103], ["2001-09-10", 1092], ["2001-09-21", 965], ["2001-12-31", 1148], ["2002-07-23", 797], ["2002-10-09", 777], ["2003-03-11", 800], ["2003-12-31", 1112]], "gfc": [["2007-06-04", 1536], ["2007-10-09", 1565], ["2008-01-22", 1310], ["2008-03-17", 1276], ["2008-05-19", 1426], ["2008-09-12", 1252], ["2008-09-15", 1193], ["2008-10-10", 899], ["2008-11-20", 752], ["2009-03-09", 677], ["2009-06-30", 919], ["2009-12-31", 1115], ["2010-04-23", 1207], ["2010-07-02", 1022], ["2010-12-31", 1257]], "eur": [["2011-05-02", 1364], ["2011-07-22", 1345], ["2011-10-03", 1099], ["2011-12-30", 1257], ["2012-06-01", 1278], ["2012-09-14", 1465], ["2012-12-31", 1426], ["2013-06-24", 1573], ["2013-12-31", 1848]], "cov": [["2020-01-02", 3258], ["2020-02-19", 3386], ["2020-03-23", 2237], ["2020-06-30", 3100], ["2020-09-02", 3580], ["2020-10-30", 3270], ["2020-12-31", 3756], ["2021-06-30", 4297], ["2021-12-31", 4766], ["2022-02-28", 4374]], "war": [["2021-11-01", 4613], ["2021-12-31", 4766], ["2022-06-16", 3667], ["2022-08-16", 4305], ["2022-10-12", 3577], ["2022-12-30", 3840], ["2023-03-13", 3855], ["2023-06-30", 4450], ["2023-10-27", 4117], ["2023-12-29", 4770], ["2024-02-29", 5096]], "stag": [["1973-10-01", 108], ["1973-12-31", 97], ["1974-06-28", 93], ["1974-10-03", 62], ["1974-12-31", 68], ["1975-06-30", 95], ["1975-12-31", 90], ["1976-09-21", 107], ["1976-12-31", 105]], "blk": [["1987-08-03", 320], ["1987-08-25", 336], ["1987-10-16", 282], ["1987-10-19", 225], ["1987-12-04", 223], ["1987-12-31", 247], ["1988-06-30", 273], ["1988-12-30", 277], ["1989-10-10", 350], ["1989-10-13", 334], ["1989-12-29", 353]], "cry": [["2017-01-03", 2258], ["2017-12-29", 2674], ["2018-01-26", 2872], ["2018-02-08", 2581], ["2018-09-20", 2931], ["2018-12-24", 2351], ["2019-04-30", 2945], ["2019-08-05", 2844], ["2019-12-31", 3230]], "asi": [["1997-07-01", 885], ["1997-10-07", 983], ["1997-10-27", 876], ["1997-12-31", 970], ["1998-07-17", 1187], ["1998-08-31", 957], ["1998-10-08", 959], ["1998-12-31", 1229], ["1999-04-30", 1335], ["1999-12-31", 1469]], "oil": [["2013-05-01", 1598], ["2013-12-31", 1848], ["2014-06-30", 1960], ["2014-12-31", 2059], ["2015-05-21", 2130], ["2015-08-25", 1867], ["2015-11-03", 2109], ["2016-02-11", 1829], ["2016-05-31", 2099]], "brx": [["2016-06-01", 2106], ["2016-06-27", 2000], ["2016-11-08", 2139], ["2016-12-30", 2239], ["2017-12-29", 2674], ["2018-01-26", 2872], ["2018-02-08", 2581], ["2018-09-20", 2931], ["2018-12-24", 2351], ["2018-12-31", 2507]], "ai": [["2023-01-03", 3824], ["2023-03-13", 3855], ["2023-06-30", 4450], ["2023-10-27", 4117], ["2023-12-29", 4770], ["2024-04-19", 4967], ["2024-07-16", 5667], ["2024-08-05", 5186], ["2024-12-31", 5882], ["2025-02-19", 6144], ["2025-04-08", 4983], ["2025-06-30", 6205]]};
for (const s of M.SCEN) if (M.SCEN_IX[s.id]) s.ix = M.SCEN_IX[s.id];
M.SCEN_BY = {}; for (const s of M.SCEN) M.SCEN_BY[s.id] = s;
M.getScen = function (id) { return id && M.SCEN_BY[id] ? M.SCEN_BY[id] : null; };

/* ---------- motore degli scenari ---------- */
const WS = M.World.prototype;
WS.lockMacro = function (d) { return !!(this.sc && this.sc.lock && d < this.sc.endDay); };
WS.initScenario = function () {
  this.pSec = new Float64Array(11); this.pReg = new Float64Array(5); this.pCm = new Float64Array(M.CM.length); this.cryPush = 0;
  const sc = this.sc; if (!sc) return;
  // calendario: giorno di negoziazione corrispondente a ogni data
  const cal = [sc.start]; const endDate = sc.end; while (cal[cal.length - 1] < endDate && cal.length < 1600) cal.push(M.nextDate(cal[cal.length - 1]));
  const dayOf = dt => { let lo = 0, hi = cal.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cal[m] < dt) lo = m + 1; else hi = m; } return lo; };
  sc.endDay = cal.length - 1; sc.lock = 1;
  const it = sc.init || {}; if (it.reg !== undefined) this.reg = it.reg; if (it.pol !== undefined) this.pol = it.pol; if (it.infl !== undefined) this.infl = it.infl; if (it.vf !== undefined) this.vfBias = it.vf;
  this.h = M.RG[this.reg].sg * M.RG[this.reg].sg; this.demand = M.RG[this.reg].dem; this.rL = 2.4 + .6 * (this.infl - 2); this.cashRet = Math.max(0, this.pol - .5) / 100 / 252; this.vf = this.vfTarget();
  this.script = sc.s.map(x => ({ d: dayOf(x[0]), x })).sort((a, b) => a.d - b.d);
  this.script.push({ d: sc.endDay, x: ['', 'release'] }); this.scPtr = 0;
  this.ixT = null; if (sc.ix && sc.ix.length > 1) { const A = sc.ix.map(a => ({ d: dayOf(a[0]), l: Math.log(a[1]) })); A.sort((a, b) => a.d - b.d); const l0 = A[0].l; this.ixT = A.map(a => ({ d: a.d, l: a.l - l0 })); this.ixBase = null; }
  // il primo giorno nelle spinte parte subito
  const first = this.script.filter(e => e.d === 0); // verranno applicate al primo step
};
WS.runScript = function (d) {
  const out = { mkt: 0, oil: 0, rate: 0 };
  while (this.scPtr < this.script.length && this.script[this.scPtr].d <= d) {
    const x = this.script[this.scPtr++].x; const k = x[1];
    if (k === 'reg') { this.reg = x[2]; this.regSince = d;  }
    else if (k === 'polTo') { const delta = +(x[2] - this.pol).toFixed(2); if (delta !== 0) { out.rate += delta; this.addNews('BCE: tassi ' + (delta > 0 ? 'alzati' : 'tagliati') + ' di ' + M.f.n2(Math.abs(delta)) + ' punti, ora al ' + M.f.n2(x[2]) + '%', 'mid'); out.mkt += -.004 * delta / .25; } }
    else if (k === 'shock') { out.mkt += x[2]; out.oil += x[3] || 0; }
    else if (k === 'vf') this.vfBias = x[2];
    else if (k === 'infl') this.inflT = x[2];
    else if (k === 'h') this.h = x[2] * x[2];
    else if (k === 'debt') this.spr[x[2]] = Math.max(0, this.spr[x[2]] + x[3]);
    else if (k === 'news') this.addNews(x[2], x[3] || 'mid');
    else if (k === 'push') this.pushes.push({ k: x[2], i: x[3], a: x[4], to: d + x[5] });
    else if (k === 'release') { this.vfBias = 1; this.inflT = null; this.addNews('Fine dello scenario storico: da ora il mondo evolve in modo casuale', 'mid'); }
  }
  this.pSec.fill(0); this.pReg.fill(0); this.pCm.fill(0); this.cryPush = 0;
  for (let j = this.pushes.length - 1; j >= 0; j--) {
    const p = this.pushes[j]; if (d > p.to) { this.pushes.splice(j, 1); continue; }
    if (p.k === 'mkt') out.mkt += p.a; else if (p.k === 'sec') this.pSec[p.i] += p.a; else if (p.k === 'rr') this.pReg[p.i] += p.a; else if (p.k === 'cm') this.pCm[p.i] += p.a; else if (p.k === 'cry') this.cryPush += p.a;
  }
  if (this.ixT && d <= this.sc.endDay) { // aggancio morbido all'andamento storico dell'indice: la traiettoria segue la storia, i titoli restano casuali
    const T = this.ixT, cur = Math.log(this.PX[this.E_WORLD]); if (this.ixBase === null) this.ixBase = cur - T[0].l;
    const tg = dd => { if (dd <= T[0].d) return T[0].l; for (let i = 1; i < T.length; i++) if (dd <= T[i].d) { const a = T[i - 1], b = T[i], f = (dd - a.d) / Math.max(1, b.d - a.d); return a.l + (b.l - a.l) * f; } return T[T.length - 1].l; };
    const err = tg(d) + this.ixBase - cur, ff = tg(d + 1) - tg(d); out.mkt += M.clamp(.55 * ff + .035 * err, -.012, .012);
  }
  return out;
};

