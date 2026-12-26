/* ============ Mercato Vivo — logica del giocatore ============ */
M.CTYPES = [
  { k: 'rist', kPos: [0.05,1,0.34,0.18], n: 'Ristorazione', sec: 5, u: 'coperti', refP: 28, vc: 10.28, prod: 300, sal: 2700, rent: 5500, mkt: 3000, e: 1.4, start: 180000, d: 'Locali e ristoranti. Margini sottili, brand e prezzo contano molto.' },
  { k: 'soft', kPos: [0.05,1,0.18,0.06], n: 'Software SaaS', sec: 0, u: 'abbonati', refP: 49, vc: 5.54, prod: 300, sal: 6200, rent: 3500, mkt: 2500, e: 1.1, start: 320000, d: 'Abbonamenti software. Costi variabili bassi, la qualità fa la differenza.' },
  { k: 'manu', kPos: [0.05,1,0.12,0.05], n: 'Manifattura', sec: 6, u: 'pezzi', refP: 120, vc: 64.23, prod: 160, sal: 3000, rent: 12000, mkt: 2500, e: 1.2, start: 700000, d: 'Produzione industriale. Servono capitali e automazione.' },
  { k: 'ecom', kPos: [0.22,1,0.27,0.1], n: 'E-commerce', sec: 4, u: 'ordini', refP: 45, vc: 30.29, prod: 600, sal: 2800, rent: 5000, mkt: 4000, e: 1.6, start: 220000, d: 'Vendita online. Concorrenza di prezzo molto forte.' },
  { k: 'bio', kPos: [0.05,1,0.09,0.05], n: 'Biotecnologie', sec: 2, u: 'dosi', refP: 1400, vc: 323.26, prod: 8, sal: 5500, rent: 15000, mkt: 120, e: .6, start: 450000, d: 'Farmaci e diagnostica. Pochi clienti, ricavi alti, la R&S è decisiva.' },
  { k: 'ener', kPos: [0.05,1,0.19,0.05], n: 'Energia rinnovabile', sec: 8, u: 'MWh', refP: 45, vc: 7.22, prod: 800, sal: 3800, rent: 20000, mkt: 8000, e: .9, start: 2500000, d: 'Impianti solari ed eolici. Investimenti enormi, ricavi stabili.' },
  { k: 'immo', kPos: [0.05,1,0.15,0.05], n: 'Immobiliare (affitti)', sec: 9, u: 'mq', refP: 16, vc: 3.41, prod: 3000, sal: 3200, rent: 8000, mkt: 30000, e: .8, start: 4000000, d: 'Immobili in affitto. Reddito costante, sensibile ai tassi.' },
  { k: 'logi', kPos: [0.05,1,0.11,0.05], n: 'Logistica', sec: 6, u: 'consegne', refP: 22, vc: 13.79, prod: 1000, sal: 2500, rent: 9000, mkt: 20000, e: 1.3, start: 600000, d: 'Trasporti e corrieri. Volumi alti, margini sottili.' },
  { k: 'trasp', kPos: [0.05,1,0.53,0.19], n: 'Autotrasporti (flotta)', sec: 6, u: 'viaggi', refP: 650, vc: 405.07, prod: 22, sal: 3200, rent: 6000, mkt: 1200, e: 1.5, start: 900000, en: 'Autisti', vcn: 'Carburante, pedaggi e manutenzione', d: 'Camion e trasporto merci su lunga distanza. Tanti autisti, carburante e manutenzione pesano; margini sottili, contratti con i grandi clienti.' },
  { k: 'rapp', kPos: [0.1,1,0.8,0.32], rqS: .3, n: 'Agenzia di rappresentanza', sec: 4, u: 'contratti', refP: 1100, vc: 748.23, prod: 12, sal: 1800, rent: 2500, mkt: 120, e: 1.2, start: 150000, en: 'Agenti', vcn: 'Provvigioni agli agenti e rimborsi', d: 'Agenti di commercio che vendono per conto di aziende e incassano provvigioni. Poco capitale, conta il brand e il numero di agenti.' }
];
/* v3.32: 38 attività in più: ogni sottosettore dei titoli quotati (11 settori x 4 sottosettori) ha almeno un tipo di società da fondare o comprare */
M.CTYPES.push(
  { k: 'hard', kPos: [0.05,1,0.18,0.08], n: 'Assemblaggio hardware', sec: 0, sub: 0, u: 'dispositivi', refP: 320, vc: 208.34, prod: 90, sal: 3000, rent: 9000, mkt: 2200, e: 1.5, start: 2070000, d: 'Assembli e vendi dispositivi elettronici. Componenti costosi, margini sottili, la qualità fa la reputazione.' },
  { k: 'itsv', kPos: [0.05,1,0.18,0.08], n: 'Servizi e consulenza IT', sec: 0, sub: 1, u: 'giornate', refP: 520, vc: 181.49, prod: 20, sal: 3600, rent: 4000, mkt: 700, e: 1.1, start: 730000, d: 'Sistemisti e consulenti per le aziende clienti. Si vende il tempo delle persone: contano brand e competenze.' },
  { k: 'chip', kPos: [0.05,1,0.18,0.08], n: 'Progettazione di chip', sec: 0, sub: 3, u: 'lotti', refP: 2400, vc: 1068.87, prod: 10, sal: 5200, rent: 22000, mkt: 304, e: 0.8, start: 5250000, d: 'Componenti e semiconduttori. Costi di ricerca enormi, pochi clienti industriali, margini alti se il prodotto è buono.' },
  { k: 'cred', kPos: [0.05,1,0.18,0.08], n: 'Credito alle PMI', sec: 1, sub: 0, u: 'pratiche', refP: 750, vc: 390.1, prod: 30, sal: 3500, rent: 5000, mkt: 900, e: 1, start: 3500000, d: 'Finanziamenti e prestiti alle piccole imprese. Ricavi dagli interessi e dalle commissioni, serve capitale e cautela.' },
  { k: 'fint', kPos: [0.05,1,0.18,0.08], n: 'Pagamenti digitali (fintech)', sec: 1, sub: 1, u: 'clienti', refP: 40, vc: 18.46, prod: 400, sal: 3800, rent: 6000, mkt: 9000, e: 1.3, start: 1290000, d: 'Servizi di pagamento e app finanziarie. Costi variabili bassi, conta la base di clienti.' },
  { k: 'assi', kPos: [0.05,1,0.18,0.08], n: 'Agenzia assicurativa', sec: 1, sub: 2, u: 'polizze', refP: 380, vc: 211.04, prod: 60, sal: 3000, rent: 3500, mkt: 900, e: 1, start: 690000, d: 'Polizze auto, casa e vita per famiglie e imprese. Provvigioni ricorrenti, fiducia e rete di clienti.' },
  { k: 'pat', kPos: [0.05,1,0.18,0.08], n: 'Consulenza e gestione patrimoni', sec: 1, sub: 3, u: 'mandati', refP: 2200, vc: 729.57, prod: 8, sal: 5500, rent: 6000, mkt: 200, e: 0.9, start: 1520000, d: 'Gestione dei patrimoni dei clienti. Pochi clienti ricchi, commissioni alte, conta la reputazione.' },
  { k: 'farm', kPos: [0.05,1,0.18,0.08], n: 'Farmaci generici', sec: 2, sub: 0, u: 'lotti', refP: 5200, vc: 2826.53, prod: 6, sal: 3800, rent: 22000, mkt: 90, e: 0.7, start: 2700000, d: 'Produzione di farmaci generici. Impianti certificati e margini ridotti dalla concorrenza.' },
  { k: 'clin', kPos: [0.05,1,0.18,0.08], n: 'Poliambulatorio e cliniche', sec: 2, sub: 2, u: 'visite', refP: 90, vc: 40.17, prod: 150, sal: 3600, rent: 9000, mkt: 3500, e: 1, start: 730000, d: 'Visite e cure private. Medici e personale pesano sui costi, conta la qualità percepita.' },
  { k: 'medi', kPos: [0.05,1,0.18,0.08], n: 'Dispositivi medici e diagnostica', sec: 2, sub: 3, u: 'dispositivi', refP: 1800, vc: 746.55, prod: 12, sal: 4200, rent: 16000, mkt: 160, e: 0.8, start: 1490000, d: 'Apparecchi e test diagnostici per ospedali. Regole stringenti, clienti pubblici e privati.' },
  { k: 'carb', kPos: [0.05,1,0.18,0.08], n: 'Distribuzione di carburanti e gas', sec: 3, sub: 0, u: 'forniture', refP: 2400, vc: 1853.64, prod: 40, sal: 3000, rent: 3500, mkt: 297, e: 1.6, start: 2760000, d: 'Rete di rifornimento e vendita di combustibili. Volumi alti, margini sottili, prezzi legati al petrolio.' },
  { k: 'raff', kPos: [0.05,1,0.18,0.08], n: 'Depositi e raffinazione', sec: 3, sub: 1, u: 'lotti', refP: 9500, vc: 6551.75, prod: 6, sal: 3600, rent: 20000, mkt: 77, e: 1.2, start: 6130000, d: 'Stoccaggio e trasformazione di prodotti petroliferi. Impianti molto costosi, margini ciclici.' },
  { k: 'pozz', kPos: [0.05,1,0.18,0.08], n: 'Servizi per pozzi e giacimenti', sec: 3, sub: 2, u: 'interventi', refP: 16000, vc: 10466.53, prod: 3, sal: 4500, rent: 11000, mkt: 46, e: 0.9, start: 4150000, d: 'Manutenzioni e perforazioni per il petrolio e il gas. Pochi contratti grandi, dipendenti dal prezzo del petrolio.' },
  { k: 'solar', kPos: [0.05,1,0.18,0.08], n: 'Installazione solare e accumuli', sec: 3, sub: 3, u: 'impianti', refP: 14000, vc: 9440.22, prod: 3, sal: 3200, rent: 4000, mkt: 52, e: 1.3, start: 2220000, d: 'Impianti fotovoltaici e batterie per case e imprese. Incentivi, cantieri e passaparola.' },
  { k: 'neg', kPos: [0.05,1,0.18,0.08], n: 'Catena di negozi', sec: 4, sub: 0, u: 'scontrini', refP: 34, vc: 20.89, prod: 500, sal: 2300, rent: 16000, mkt: 15000, e: 1.7, start: 1180000, d: 'Negozi al dettaglio. Posizione, assortimento e prezzo; affitti e personale pesano.' },
  { k: 'auto', kPos: [0.05,1,0.18,0.08], n: 'Concessionaria e officina', sec: 4, sub: 1, u: 'veicoli', refP: 18500, vc: 14243.37, prod: 6, sal: 3000, rent: 8000, mkt: 39, e: 1.5, start: 3410000, d: 'Vendita di auto e moto e assistenza. Capitali immobilizzati nei veicoli, margini sul post-vendita.' },
  { k: 'moda', kPos: [0.05,1,0.18,0.08], n: 'Moda e atelier di lusso', sec: 4, sub: 2, u: 'capi', refP: 380, vc: 169.78, prod: 30, sal: 2800, rent: 10000, mkt: 1800, e: 1.2, start: 2360000, d: 'Collezioni di abbigliamento e accessori. Il marchio vale quasi tutto e giustifica prezzi alti.' },
  { k: 'hotel', kPos: [0.05,1,0.18,0.08], n: 'Hotel e turismo', sec: 4, sub: 3, u: 'notti', refP: 110, vc: 57.84, prod: 120, sal: 2400, rent: 15000, mkt: 6000, e: 1.4, start: 4560000, d: 'Strutture ricettive. Stagionalità forte, costi fissi alti, conta il brand e la recensione.' },
  { k: 'alim', kPos: [0.05,1,0.18,0.08], n: 'Industria alimentare', sec: 5, sub: 0, u: 'quintali', refP: 140, vc: 51.95, prod: 60, sal: 2600, rent: 12000, mkt: 1500, e: 1.4, start: 600000, d: 'Pasta, formaggi, conserve e prodotti trasformati. Materie prime agricole e grande distribuzione.' },
  { k: 'beva', kPos: [0.05,1,0.18,0.08], n: 'Birrificio e bevande', sec: 5, sub: 1, u: 'ettolitri', refP: 160, vc: 72.26, prod: 70, sal: 2700, rent: 9000, mkt: 1800, e: 1.5, start: 1030000, d: 'Birra, vino e bibite. Il marchio sostiene il prezzo, la distribuzione fa i volumi.' },
  { k: 'casa', kPos: [0.05,1,0.18,0.08], n: 'Cosmetici e prodotti per la casa', sec: 5, sub: 2, u: 'confezioni', refP: 9, vc: 5.03, prod: 3000, sal: 2500, rent: 8000, mkt: 15000, e: 1.6, start: 310000, d: 'Detersivi, igiene, cosmetici. Marchio, pubblicità e margini in grande distribuzione.' },
  { k: 'super', kPos: [0.05,1,0.18,0.08], n: 'Supermercato', sec: 5, sub: 3, u: 'spese', refP: 48, vc: 34.68, prod: 800, sal: 2200, rent: 18000, mkt: 14648, e: 1.8, start: 1620000, d: 'Spesa quotidiana. Margini bassissimi, ricavi alti, conta la posizione e il prezzo.' },
  { k: 'aero', kPos: [0.05,1,0.18,0.08], n: 'Componenti aerospaziali e difesa', sec: 6, sub: 1, u: 'componenti', refP: 4200, vc: 2463.24, prod: 10, sal: 4400, rent: 22500, mkt: 174, e: 0.7, start: 4440000, d: 'Parti per aerei, droni e sistemi di difesa. Certificazioni lunghe, pochi clienti e commesse pluriennali.' },
  { k: 'cost', kPos: [0.05,1,0.18,0.08], n: 'Impresa di costruzioni', sec: 6, sub: 3, u: 'cantieri', refP: 68000, vc: 51752, prod: 1.5, sal: 3300, rent: 4500, mkt: 11, e: 1.2, start: 3920000, d: 'Appalti per edifici e infrastrutture. Pochi cantieri grandi, anticipi e rischio sui costi.' },
  { k: 'acci', kPos: [0.05,1,0.18,0.08], n: 'Acciaio e lavorazione dei metalli', sec: 7, sub: 0, u: 'tonnellate', refP: 780, vc: 449.52, prod: 25, sal: 2900, rent: 26000, mkt: 900, e: 1.3, start: 4120000, d: 'Fonderie e laminati. Energia e rottami pesano, cicli industriali.' },
  { k: 'chim', kPos: [0.05,1,0.18,0.08], n: 'Chimica industriale', sec: 7, sub: 1, u: 'tonnellate', refP: 1300, vc: 709.83, prod: 18, sal: 3400, rent: 29000, mkt: 561, e: 1.1, start: 3840000, d: 'Prodotti chimici per le industrie. Impianti costosi e normative ambientali.' },
  { k: 'cava', kPos: [0.05,1,0.18,0.08], n: 'Cave e materiali edili', sec: 7, sub: 2, u: 'metri cubi', refP: 42, vc: 18.26, prod: 300, sal: 2800, rent: 15000, mkt: 9000, e: 1.2, start: 1740000, d: 'Cemento, inerti e laterizi. Trasporto e autorizzazioni, domanda legata all\'edilizia.' },
  { k: 'cart', kPos: [0.05,1,0.18,0.08], n: 'Cartotecnica e imballaggi', sec: 7, sub: 3, u: 'pallet', refP: 210, vc: 110.74, prod: 60, sal: 2700, rent: 10000, mkt: 2500, e: 1.3, start: 1510000, d: 'Scatole, carta e plastica per il commercio. Volumi e rapporti con i clienti industriali.' },
  { k: 'multi', kPos: [0.05,1,0.18,0.08], n: 'Multiutility locale', sec: 8, sub: 0, u: 'utenze', refP: 420, vc: 303.95, prod: 200, sal: 3000, rent: 7500, mkt: 1736, e: 0.9, start: 6500000, d: 'Luce, acqua, gas e rifiuti per un territorio. Contratti stabili e investimenti sulle reti.' },
  { k: 'idric', kPos: [0.05,1,0.18,0.08], n: 'Gestione acquedotto', sec: 8, sub: 1, u: 'migliaia di m³', refP: 950, vc: 642.54, prod: 80, sal: 3000, rent: 11000, mkt: 757, e: 0.7, start: 6500000, d: 'Acquedotti e depurazione. Tariffe regolate, ricavi stabili, investimenti continui.' },
  { k: 'gasd', kPos: [0.05,1,0.18,0.08], n: 'Distribuzione del gas', sec: 8, sub: 3, u: 'utenze', refP: 260, vc: 176.08, prod: 350, sal: 2900, rent: 11000, mkt: 2644, e: 0.8, start: 6500000, d: 'Reti del gas per le famiglie. Concessioni, tariffe regolate e manutenzione delle condotte.' },
  { k: 'uffi', kPos: [0.05,1,0.18,0.08], n: 'Immobili per uffici', sec: 9, sub: 0, u: 'mq', refP: 24, vc: 9.28, prod: 2500, sal: 3400, rent: 9000, mkt: 26000, e: 0.9, start: 6500000, d: 'Uffici e spazi commerciali in affitto. Pochi inquilini, contratti lunghi, sensibili ai tassi e al lavoro da remoto.' },
  { k: 'svil', kPos: [0.05,1,0.18,0.08], n: 'Sviluppo immobiliare', sec: 9, sub: 2, u: 'appartamenti', refP: 240000, vc: 166632, prod: 0.5, sal: 3600, rent: 4500, mkt: 3, e: 1.3, start: 4150000, d: 'Acquisti terreni, costruisci e vendi. Pochi progetti grandi, finanziati a debito.' },
  { k: 'reit', kPos: [0.05,1,0.18,0.08], n: 'Patrimonio immobiliare diversificato', sec: 9, sub: 3, u: 'mq', refP: 20, vc: 8.23, prod: 3500, sal: 3300, rent: 10000, mkt: 32000, e: 0.8, start: 6500000, d: 'Un portafoglio di immobili vari (negozi, logistica, uffici) che distribuisce quasi tutto l\'utile.' },
  { k: 'agen', kPos: [0.05,1,0.18,0.08], n: 'Agenzia di comunicazione', sec: 10, sub: 0, u: 'campagne', refP: 3800, vc: 2184.51, prod: 6, sal: 3300, rent: 4500, mkt: 192, e: 1.1, start: 1530000, d: 'Pubblicità e relazioni pubbliche per i clienti. Si vende creatività: conta il brand e le persone.' },
  { k: 'edit', kPos: [0.05,1,0.18,0.08], n: 'Casa editrice e media', sec: 10, sub: 1, u: 'abbonati', refP: 22, vc: 12.61, prod: 900, sal: 3000, rent: 8000, mkt: 14000, e: 1.3, start: 760000, d: 'Giornali, libri e contenuti. Abbonamenti e pubblicità, concorrenza dei nuovi media.' },
  { k: 'mvno', kPos: [0.05,1,0.18,0.08], n: 'Operatore mobile virtuale', sec: 10, sub: 2, u: 'SIM', refP: 9, vc: 5.1, prod: 2500, sal: 3000, rent: 12000, mkt: 30000, e: 1.9, start: 1380000, d: 'Vendi SIM e piani su una rete affittata. Poco capitale, margini ridotti e molta concorrenza di prezzo.' },
  { k: 'fibra', kPos: [0.05,1,0.18,0.08], n: 'Reti in fibra locale', sec: 10, sub: 3, u: 'abbonati', refP: 29, vc: 16.13, prod: 1200, sal: 3000, rent: 14000, mkt: 18000, e: 0.9, start: 6500000, d: 'Posa e gestione di fibra per un territorio. Investimento enorme, ricavi ricorrenti per anni.' }
);
M.CTYPES.slice(0, 10).forEach((t, i) => { t.sub = [0, 2, 0, 0, 1, 2, 1, 2, 2, 0][i]; });
M.CT_F16 = [1.047, 0.857, 0.980, 1.061, 1.092, 0.629, 0.670, 1.015, 1, 1]; M.CTYPES.forEach(t => { t.refP0 = t.refP; t.start0 = t.start; });
M.CT_S17 = [1, 1, 1.2, 2.0, 1, 1, 1.05, 2.2, 1, 1]; M.CT_F16 = M.CT_F16.concat(new Array(M.CTYPES.length - M.CT_F16.length).fill(1)); M.CT_S17 = M.CT_S17.concat(new Array(M.CTYPES.length - M.CT_S17.length).fill(1));
M.setCT = function (on, on17) { M.CTYPES.forEach((t, i) => { t.refP = +(t.refP0 * (on ? M.CT_F16[i] : 1)).toFixed(3); t.start = Math.round(t.start0 * (on17 ? M.CT_S17[i] : 1) / 1000) * 1000; }); };
M.ROLES = {
  trader: { n: 'Trader', d: 'Parti con 100.000 € da investire sui mercati.', cash: 100000 },
  imprenditore: { n: 'Imprenditore', d: 'Parti con 400.000 € per fondare e far crescere società.', cash: 400000 },
  gestore: { n: 'Gestore di fondi', d: 'Una società di gestione con 1,5 milioni di capitale: crea fondi e ETF.', cash: 100000, am: 1500000 },
  banchiere: { n: 'Banchiere', d: 'Dirigi una banca con 60 milioni di patrimonio.', cash: 250000, bank: 60e6 },
  assicuratore: { n: 'Assicuratore', d: 'Dirigi una compagnia assicurativa con 40 milioni di capitale: premi, sinistri, riserve da investire.', cash: 250000, ins: 40e6 },
  private: { n: 'Private equity', d: 'Compri aziende con i soldi di altri investitori, le fai crescere e le rivendi. Parti con un fondo da 60 milioni.', cash: 150000, pe: 4e6, peFund: 6e7 },
  consulente: { n: 'Consulente finanziario', d: 'Apri il tuo studio: i clienti ti affidano risparmi e obiettivi, tu devi realizzarli.', cash: 60000, adv: 1 },
  libero: { n: 'Modalità libera', d: 'Parti con 1.000.000 € e fai tutto quello che vuoi.', cash: 1000000 }
};
let TAXCG = .26, TAXDIV = .26, TAXBOND = .125, TAXCO = .24;
/* residenza fiscale: aliquote (plusvalenze, dividendi, interessi su obbligazioni, imposta societaria) approssimate per paese */
M.TAXC = { 'Italia': [.26, .26, .125, .24], 'Germania': [.26375, .26375, .26375, .30], 'Francia': [.30, .30, .30, .25], 'Spagna': [.23, .23, .23, .25], 'Paesi Bassi': [.30, .30, .30, .25], 'Svizzera': [0, .30, .30, .15], 'Regno Unito': [.20, .20, .20, .25], 'Svezia': [.30, .30, .30, .206], 'Danimarca': [.27, .27, .27, .22], 'Finlandia': [.30, .30, .30, .20], 'Norvegia': [.22, .22, .22, .22], 'Belgio': [0, .30, .30, .25], 'Austria': [.275, .275, .275, .24], 'Grecia': [.15, .05, .15, .22], 'Polonia': [.19, .19, .19, .19], 'Turchia': [.15, .15, .15, .25], 'Stati Uniti': [.15, .15, .24, .21], 'Canada': [.25, .25, .30, .26], 'Giappone': [.20315, .20315, .20315, .30], 'Cina': [.20, .20, .20, .25], 'Hong Kong': [0, 0, 0, .165], 'India': [.125, .10, .20, .25], 'Corea del Sud': [.22, .15, .15, .24], 'Taiwan': [0, .20, .20, .20], 'Singapore': [0, 0, 0, .17], 'Australia': [.25, .25, .30, .30], 'Brasile': [.15, .0, .15, .34], 'Messico': [.10, .10, .20, .30], 'Sudafrica': [.18, .20, .25, .27], 'Arabia Saudita': [0, .05, 0, .20], 'Irlanda': [.33, .25, .25, .125], 'Israele': [.25, .25, .25, .23], 'Emirati Arabi Uniti': [0, 0, 0, .09] };
M.taxOf = function (c) { return M.TAXC[c] || [.2, .2, .2, .25]; };


M.Game = function (st, noSetup) {
  this.st = Object.assign({ seed: 1, level: 1, role: 'trader', years: 3, tax: true, maxLev: 3, name: 'Tu', scen: '' }, st);
  if (this.st.ext === undefined && !noSetup) this.st.ext = 52;
  if (this.st.res === undefined) this.st.res = 'Italia'; this.applyTax();
  this.w = new M.World(this.st.seed, this.st.level, this.st.scen, this.st.ext, this.st.sz); M.refV = .25; M.refV64 = .2;
  this.w.mev = this.st.mev === undefined ? 1 : this.st.mev;
  this.log = []; this.over = false; this.dirty = false;
  this.rng = new M.Rng((this.st.seed ^ 0x3C6EF372) + 11);
  this.p = { cash: 0, pos: {}, orders: [], nid: 1, watch: [], realY: 0, carry: 0, taxPaid: 0, divRecv: 0, feesPaid: 0, nw0: 0, nwh: [], companies: [], offers: [], am: null, bank: null, taxYear: M.dateParts(this.w.dates[0]).y, margins: 0, opts: [], futs: [], did: 1, cid: 1, peak: 0, bids: [], press: {} };
  this.corpInit();
  if (!noSetup) this.setupRole();
};
const GP = M.Game.prototype;
GP.say = function (t, tone) { this.log.unshift({ day: this.w.day, t, tone: tone || 'mid' }); if (this.log.length > 300) this.log.length = 250; this.dirty = true; };
GP.firmName = function (pre) { const f = (this.st.firm || '').trim(); return f || (pre || '') + this.st.name; };
GP.renameFirm = function (name) {
  name = (name || '').trim().replace(/\s+/g, ' ').slice(0, 28); if (name.length < 2) return { ok: false, msg: 'Scegli un nome di almeno 2 caratteri' };
  this.st.firm = name; if (this.p.am) this.p.am.name = name; if (this.p.bank) this.p.bank.name = name; this.dirty = true; return { ok: true };
};
GP.setupRole = function () {
  const R = M.ROLES[this.st.role] || M.ROLES.trader; const K = this.st.cap || 1; this.p.cash = (this.st.emp && (R.am || (R.adv && this.w.ext >= 18)) ? 30000 : R.cash) * K;
  if (this.st.emp && R.am) this.p.emp = { status: 'cerca', cool: {}, hist: [], earned: 0, offers: [], mand: [] };
  if (R.am && !this.st.emp) { this.createAM(this.firmName('Gestioni '), R.am * K, true); }
  if (R.bank) { this.createBank(this.firmName('Banca '), R.bank * K, true, { dig: this.st.bkDig, sm: this.st.bkSm, ct: this.st.bkCt }); }
  if (R.ins) { this.insCreate(this.firmName('Assicurazioni '), R.ins * K, M.INS_T[this.st.insT] ? this.st.insT : 'gen', true); }
  if (R.pe) { this.peCreate(this.firmName('Capitale '), R.pe * K, { free: true, fund: R.peFund * K }); }
  if (R.adv) { this.advInit(); if (this.st.emp && this.w.ext >= 18) this.aeInit(); }
  this.p.ix0 = this.w.PX[this.w.E_WORLD]; /* livello iniziale dell'indice mondiale: base del confronto «mercato» */
  this.p.nw0 = this.nw().total; this.p.peak = this.p.nw0; this.p.nwh.push(Math.round(this.p.nw0));
  this.genOffers();
};

/* ---------- prezzi e costi di negoziazione ---------- */
GP.px = function (g) { return this.w.PX[g]; };
GP.nameOf = function (g) { const a = this.w.A[g]; return a ? a.name : '?'; };
GP.tkOf = function (g) { const a = this.w.A[g]; return a ? a.tk : '?'; };
GP.canShort = function (g) { const c = M.cls(g); return c === 's' || c === 'c' || c === 'x' || c === 'e' || c === 'y'; };
GP.tradable = function (g) { const c = M.cls(g); if (this.w.A[g] && this.w.A[g].closed) return false; if (this.p.delist && this.p.delist[g]) return false; if (c === 'i') return false; if (c === 'x' && this.w.sc && this.w.sc.noCrypto) return false; if (c === 's') return !!this.w.alive[g]; if (c === 'u') return !(this.w.fundMap[g] && this.w.fundMap[g].closed); return !!this.w.A[g]; };
GP.spreadOf = function (g) {
  const w = this.w, c = M.cls(g);
  if (c === 's' || c === 'p') { const cap = c === 's' ? w.capM(g) : this.capOfListed(g); return cap >= 50000 ? .0002 : cap >= 10000 ? .0004 : cap >= 2000 ? .0008 : cap >= 500 ? .0015 : .003; }
  if (c === 'c') return .0010; if (c === 'x') return [0, .0015, .003, .007][w.xTier[g - M.RANGE.X[0]]];
  if (c === 'b') return .0006; if (c === 'y') return .0002; if (c === 'e') return .0004; if (c === 'u' || c === 'm') return .0003; return 0;
};
GP.commOf = function (g) { const c = M.cls(g), k = this.myAcct ? this.myAcct().cm : 1; return k * (c === 'x' ? .0013 : c === 's' ? .0006 : c === 'c' || c === 'p' ? .0004 : c === 'b' ? .0002 : c === 'e' ? .0003 : c === 'y' ? .0001 : 0); };
GP.advOf = function (g) { const lq = this.liqK(); return lq * this.advOf0(g); };
GP.liqK = function () { const K = this.st.cap || 1; return this.w.ext >= 19 && K > 10 ? Math.sqrt(K / 10) : 1; }; // con capitali molto alti il mercato 'seguito' dal giocatore è più profondo (altrimenti nulla sarebbe negoziabile)
GP.advOf0 = function (g) {
  const w = this.w, c = M.cls(g);
  if (c === 's') return w.capM(g) * 1e6 * .004; if (c === 'p') return this.capOfListed(g) * 1e6 * .004;
  if (c === 'c') return 2e8; if (c === 'x') return [0, 1e9, 1e8, 1e7][w.xTier[g - M.RANGE.X[0]]]; if (c === 'b') return 3e8; if (c === 'y') return 5e9; if (c === 'e') return 5e7; return 1e9;
};
GP.capOfListed = function (g) { const c = this.p.companies.find(x => x.gid === g); return c ? this.px(g) * c.sharesTot / 1e6 : 0; };
GP.quote = function (g, qty) { // prezzo di esecuzione stimato e costi
  const P = this.px(g), n = Math.abs(qty) * P; const half = this.spreadOf(g); const imp = Math.min(.1, .25 * n / this.advOf(g) * (1 + 2 * (this.p.press[g] || 0))) + this.stakePrem(g, qty);
  const side = qty > 0 ? 1 : -1; const pe = P * (1 + side * (half + imp)); const val = Math.abs(qty) * pe; const fee = val > 0 ? Math.max(['s', 'e', 'b'].includes(M.cls(g)) ? this.myAcct().mf : 1, val * this.commOf(g)) : 0;
  return { P, pe, val, fee, half, imp };
};
GP.applyTax = function () { const t = M.taxOf(this.st.res); TAXCG = t[0]; TAXDIV = t[1]; TAXBOND = t[2]; TAXCO = t[3]; };
GP.resEx = function () { const c = this.st.res || 'Italia'; return M.EXCH.filter(e => e.ct === c); };
GP.resPol = function () { const e = this.resEx()[0]; const w = this.w; const v = e && e.cu !== undefined && w.cb ? w.cb[e.cu] : w.pol; return Math.max(0, isFinite(v) ? v : w.pol); };
GP.setRes = function (c) { if (!M.EXCH.some(e => e.ct === c)) return { ok: false, msg: 'Paese non valido' }; this.st.res = c; this.applyTax(); this.dirty = true; return { ok: true }; };
GP.equity = function () { let e = this.p.cash + this.optsMTM(); for (const g in this.p.pos) e += this.p.pos[g].q * this.px(+g); return e - this.loanDebt(); };
GP.gross = function () { let e = this.derGross(); for (const g in this.p.pos) e += Math.abs(this.p.pos[g].q * this.px(+g)); return e; };
GP.posValue = function (g) { const x = this.p.pos[g]; return x ? x.q * this.px(g) : 0; };

GP.applySplit = function (g, r) {
  const p = this.p, x = p.pos[g];
  if (x) { x.q *= r; x.c /= r; this.say('Frazionamento ' + r + ' per 1 su ' + this.nameOf(g) + ': ora hai ' + M.f.q(x.q) + ' azioni (valore invariato)', 'mid'); }
  for (const o of p.orders) if (o.g === g) { o.px /= r; if (o.qty) o.qty *= r; }
  for (const c of p.companies) if (c.pf && c.pf[g]) { c.pf[g].q *= r; c.pf[g].c /= r; }
  for (const o of p.opa) if (o.g === g && o.st === 'run') { o.price /= r; o.p0 /= r; if (o.wk) o.wk.price /= r; }
  for (const b of p.hb) if (b.cid === g) { }
};
GP.applySpin = function (sp) {
  const p = this.p, g = sp.g, c = sp.c, x = p.pos[g], f1 = 1 - sp.fv;
  if (x && x.q) { p.pos[c] = Object.assign({}, x, { q: x.q * sp.k, c: x.c * sp.fv / sp.k }); x.c *= f1; this.say('Scissione di ' + this.nameOf(g) + ': ricevi ' + M.f.q(x.q * sp.k) + ' azioni di ' + this.nameOf(c), 'mid'); }
  for (const o of p.orders) if (o.g === g) o.px *= f1;
  for (const co of p.companies) if (co.pf && co.pf[g]) { const y = co.pf[g]; co.pf[c] = Object.assign({}, y, { q: y.q * sp.k, c: y.c * sp.fv / sp.k }); y.c *= f1; }
};
/* ---------- ordini ---------- */
GP.order = function (g, qty, quiet) {
  const p = this.p, w = this.w;
  if (!this.tradable(g)) return { ok: false, msg: 'Titolo non negoziabile' };
  if (!this._force && this.w.isClosed(g)) return { ok: false, msg: 'Borsa chiusa oggi per festività (' + M.EXCH[this.w.exch[g]].city + '): riapre al prossimo giorno di negoziazione' };
  if (!(qty > 0 || qty < 0)) return { ok: false, msg: 'Quantità nulla' };
  const pos = p.pos[g] || { q: 0, c: 0 }; const q0 = pos.q;
  if (qty > 0 && !this._force && M.cls(g) === 's') { const bl = this.capBlock(g, qty); if (bl) return { ok: false, msg: bl }; }
  if (q0 + qty < -1e-9 && !this.canShort(g)) return { ok: false, msg: 'Questo strumento non si può vendere allo scoperto' };
  if (qty < 0 && M.cls(g) === 's' && q0 + qty < 0 && w.PX[g] < .5) return { ok: false, msg: 'Prezzo troppo basso per lo short' };
  const q = this.quote(g, qty);
  const cash1 = p.cash - Math.sign(qty) * q.val - q.fee;
  // controllo margine
  let eq = cash1 + this.optsMTM(), gr = this.derGross(); const seen = {};
  for (const k in p.pos) { const v = (+k === g ? q0 + qty : p.pos[k].q) * this.px(+k); eq += v; gr += Math.abs(v); seen[k] = 1; }
  if (!seen[g]) { const v = qty * q.P; eq += v; gr += Math.abs(v); }
  if (eq <= 0) return { ok: false, msg: 'Patrimonio insufficiente' };
  if (gr > this.st.maxLev * eq + 1e-6) return { ok: false, msg: 'Supereresti la leva massima di ' + this.st.maxLev + 'x. Riduci l\'importo.' };
  if (qty > 0 && p.cash - q.val - q.fee < -(this.st.maxLev - 1) * eq - 1e-6) return { ok: false, msg: 'Liquidità insufficiente' };
  // esecuzione
  let realized = -q.fee;
  if (q0 === 0 || Math.sign(q0) === Math.sign(qty)) { const nq = q0 + qty; pos.c = (Math.abs(q0) * pos.c + Math.abs(qty) * q.pe) / Math.abs(nq); pos.q = nq; }
  else {
    const close = Math.min(Math.abs(qty), Math.abs(q0)); realized += q0 > 0 ? (q.pe - pos.c) * close : (pos.c - q.pe) * close;
    pos.q = q0 + qty; const open = Math.abs(qty) - close; if (open > 1e-12) { pos.q = Math.sign(qty) * open; pos.c = q.pe; }
  }
  p.cash = cash1; p.realY += realized; if (this.txBk) this.txBk(g, realized - (0)); p.feesPaid += q.fee; p.press[g] = Math.min(1.5, (p.press[g] || 0) + q.imp * 6);
  if (Math.abs(pos.q) < 1e-9) delete p.pos[g]; else p.pos[g] = pos;
  this.dirty = true; if (M.cls(g) === 's') this.corpCheck(g);
  if (!quiet) this.say((qty > 0 ? 'Acquisto ' : 'Vendita ') + M.f.q(Math.abs(qty)) + ' ' + this.tkOf(g) + ' a ' + M.f.px(q.pe) + ' (' + M.f.eur(q.val) + ')', 'mid');
  return { ok: true, qty, price: q.pe, val: q.val, fee: q.fee, realized };
};
GP.buyEur = function (g, eur) { const P = this.px(g); const est = eur / (P * (1 + this.spreadOf(g) + .01) * (1 + this.commOf(g))); let r = this.order(g, eur / (P * (1 + this.spreadOf(g)) * (1 + this.commOf(g)) * (1 + Math.min(.1, .25 * eur / this.advOf(g))))); return r; };
GP.sellEur = function (g, eur) { const P = this.px(g); return this.order(g, -eur / (P * (1 - this.spreadOf(g)))); };
GP.closePos = function (g) { const x = this.p.pos[g]; if (!x) return { ok: false, msg: 'Nessuna posizione' }; return this.order(g, -x.q); };
GP.addOrder = function (o) { o.id = this.p.nid++; o.day = this.w.day; this.p.orders.push(o); this.dirty = true; this.say('Ordine ' + (o.type === 'limit' ? 'limite' : 'stop') + ' ' + (o.side === 'buy' ? 'di acquisto' : 'di vendita') + ' su ' + this.tkOf(o.g) + ' a ' + M.f.px(o.px), 'mid'); return o; };
GP.addPac = function (g, eur, every, n) {
  const p = this.p; p.pac = p.pac || []; if (!this.tradable(g)) return { ok: false, msg: 'Titolo non negoziabile' };
  if (!(eur >= 50)) return { ok: false, msg: 'Importo minimo 50 €' };
  const o = { id: p.nid++, g, eur: Math.round(eur), every, next: this.w.day + every, left: n > 0 ? n : 0, done: 0, tot: 0 };
  p.pac.push(o); this.dirty = true; this.say('PAC attivato su ' + this.tkOf(g) + ': ' + M.f.eur(o.eur) + ' ogni ' + (every === 5 ? 'settimana' : every === 21 ? 'mese' : 'trimestre') + (n > 0 ? ' per ' + n + ' versamenti' : ''), 'mid'); return { ok: true, o };
};
GP.cancelPac = function (id) { this.p.pac = (this.p.pac || []).filter(o => o.id !== id); this.dirty = true; };
GP.pacDay = function () {
  const p = this.p; if (!p.pac || !p.pac.length) return; const keep = [];
  for (const o of p.pac) {
    if (this.w.day < o.next) { keep.push(o); continue; }
    if (this.w.isClosed(o.g)) { keep.push(o); continue; }
    const bp = Math.max(0, this.st.maxLev * this.equity() - this.gross());
    if (p.cash < o.eur || bp < o.eur) { this.say('PAC su ' + this.tkOf(o.g) + ' saltato: liquidità insufficiente', 'dn'); o.next += o.every; keep.push(o); continue; }
    const r = this.buyEur(o.g, o.eur);
    if (r.ok) { o.done++; o.tot += o.eur; this.say('PAC: acquistati ' + M.f.eur(o.eur) + ' di ' + this.tkOf(o.g) + ' a ' + M.f.px(r.price), 'up'); } else this.say('PAC su ' + this.tkOf(o.g) + ' non eseguito: ' + r.msg, 'dn');
    o.next += o.every; if (o.left > 0 && o.done >= o.left) { this.say('PAC su ' + this.tkOf(o.g) + ' completato: ' + M.f.eur(o.tot) + ' investiti in ' + o.done + ' versamenti', 'up'); continue; }
    keep.push(o);
  }
  p.pac = keep;
};
GP.cancelOrder = function (id) { this.p.orders = this.p.orders.filter(o => o.id !== id); this.dirty = true; };
GP.checkOrders = function () {
  const keep = [];
  for (const o of this.p.orders) {
    const P = this.px(o.g); let hit = false;
    if (o.type === 'limit') hit = o.side === 'buy' ? P <= o.px : P >= o.px; else hit = o.side === 'sell' ? P <= o.px : P >= o.px;
    if (!hit || this.w.isClosed(o.g)) { keep.push(o); continue; }
    let r;
    if (o.side === 'buy') r = this.buyEur(o.g, o.eur); else { const x = this.p.pos[o.g]; r = x && x.q > 0 ? this.order(o.g, -(o.all ? x.q : Math.min(x.q, o.qty || x.q))) : { ok: false, msg: 'Nessuna posizione' }; }
    this.say('Ordine su ' + this.tkOf(o.g) + (r.ok ? ' eseguito a ' + M.f.px(r.price) : ' non eseguito: ' + r.msg), r.ok ? 'up' : 'dn');
  }
  this.p.orders = keep;
};
GP.marginCheck = function () {
  const p = this.p; let eq = this.equity(), gr = this.gross();
  if (gr < 1) { if (p.cash < 0 && !(p.futs && p.futs.length) && !(p.opts && p.opts.length) && !Object.keys(p.pos).length && !p.nbp) { p.nbp = 1; /* salvato con la partita: prima ricaricare cancellava di nuovo il debito */ this.say('Protezione dal saldo negativo: il broker azzera il debito residuo (come per i clienti retail europei)', 'mid'); p.cash = 0; } return; }
  if (p.nbp) delete p.nbp;
  if (eq < .15 * gr) {
    this.say('Margin call: le posizioni vengono ridotte automaticamente', 'dn');
    this._force = 1; for (const f of this.p.futs.slice()) this.closeFut(f.id); for (const o of this.p.opts.slice()) if (o.q < 0) this.closeOpt(o.id); this._force = 0;
    for (let k = 0; k < 40; k++) {
      eq = this.equity(); gr = this.gross(); if (eq >= .25 * gr || gr < 1) break;
      let bg = null, bv = 0; for (const g in p.pos) { const v = Math.abs(p.pos[g].q * this.px(+g)); if (v > bv) { bv = v; bg = +g; } }
      if (bg === null) break; const x = p.pos[bg]; const frac = Math.min(1, Math.max(.25, (gr * .25 - eq) / (bv * .75 + 1)));
      const r = this.forceClose(bg, -x.q * frac); if (!r) break;
    }
  }
};
GP.forceClose = function (g, qty) { const save = this.st.maxLev; this.st.maxLev = 99; this._force = 1; const r = this.order(g, qty, true); this._force = 0; this.st.maxLev = save; return r.ok; };


/* ---------- derivati: opzioni europee e futures su indici ---------- */
M.ncdf = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2); const p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; };
M.bs = (S, K, T, r, v, call) => { if (T <= 1e-6) return Math.max(0, call ? S - K : K - S); const sq = v * Math.sqrt(T), d1 = (Math.log(S / K) + (r + .5 * v * v) * T) / sq, d2 = d1 - sq; return call ? S * M.ncdf(d1) - K * Math.exp(-r * T) * M.ncdf(d2) : K * Math.exp(-r * T) * M.ncdf(-d2) - S * M.ncdf(-d1); };
M.OPM = 100; M.FUM = 200;
GP.optable = function (g) { if (this.p.delist && this.p.delist[g]) return false; const c = M.cls(g); return (c === 's' && g < M.NS && this.w.alive[g]) || c === 'i'; };
GP.futable = function (g) { return M.cls(g) === 'i'; };
GP.volOf = function (g) {
  return this.w.cache('iv' + g, () => { const s = this.w.series(g, 64).v; if (s.length < 12) return .3; let m = 0, q = 0, n = 0; for (let i = 1; i < s.length; i++) { const r = Math.log(s[i] / s[i - 1]); m += r; q += r * r; n++; } const v = Math.sqrt(Math.max(0, q / n - (m / n) * (m / n)) * 252); return M.clamp(v * 1.1 + .02, .1, 1.3); });
};
GP.retVec = function (g) { return this.w.cache('rv' + g, () => { const v = this.w.series(g, 64).v, r = []; for (let i = 1; i < v.length; i++) { const x = Math.log(v[i] / v[i - 1]); r.push(isFinite(x) ? x : 0); } return r; }); };
GP.covOf = function (gs) { const n = gs.length, R = gs.map(g => this.retVec(g)); let L = Math.min(...R.map(r => r.length)); if (!(L >= 12)) return null; const mu = R.map(r => { let m = 0; for (let t = r.length - L; t < r.length; t++) m += r[t]; return m / L; }), C = new Float64Array(n * n); for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { let c = 0; const a = R[i], b = R[j], oa = a.length - L, ob = b.length - L; for (let t = 0; t < L; t++) c += (a[oa + t] - mu[i]) * (b[ob + t] - mu[j]); c = c / L * 252 * 1.1; C[i * n + j] = C[j * n + i] = c; } return C; };
GP.pfVolW = function (C, ws) { const n = ws.length; let s = 0; for (let i = 0; i < n; i++) { if (!ws[i]) continue; for (let j = 0; j < n; j++) s += ws[i] * ws[j] * C[i * n + j]; } return Math.sqrt(Math.max(0, s)) + .01; };
GP.pfRisk = function (items) { if (this.w.refV64) { M.refV = this.w.refV; M.refV64 = this.w.refV64; } const gs = items.map(x => x.g), n = gs.length; if (!n) return 0; const C = this.covOf(gs), ws = items.map(x => x.w); let v; if (C) v = this.pfVolW(C, ws); else { let t = 0, q = 0; for (let i = 0; i < n; i++) { t += ws[i] * Math.max(.08, this.volOf(gs[i])); q += ws[i]; } v = .72 * t; } return M.riskOf64(v); };
GP.expSlots = function () { const d = this.w.day; let b = (Math.floor(d / 21) + 1) * 21; if (b - d < 5) b += 21; return [b, b + 21, b + 42, b + 105].map(e => ({ exp: e, T: (e - d) / 252, days: e - d })); };
GP.expDate = function (e) { let t = this.w.dates[this.w.day]; for (let i = this.w.day; i < e; i++) t = M.nextDate(t); return t; };
GP.optQuote = function (g, call, K, exp) {
  const S = this.px(g), T = Math.max(0, (exp - this.w.day) / 252), r = this.w.pol / 100; let iv = this.volOf(g); iv *= K < S ? 1 + .6 * (1 - K / S) : 1 + .15 * (K / S - 1);
  const mid = M.bs(S, K, T, r, iv, call), sp = Math.max(.02, mid * .035);
  return { S, T, iv, mid, bid: Math.max(.01, mid - sp), ask: mid + sp + .01 };
};
GP.optsMTM = function () { let v = 0; for (const o of this.p.opts) { const q = this.optQuote(o.g, o.call, o.K, o.exp); v += o.q * M.OPM * q.mid; } return v; };
GP.derGross = function () { let v = 0; const w = this.w; for (const o of this.p.opts) { const S = this.px(o.g); v += o.q < 0 ? .3 * M.OPM * S * -o.q : o.q * M.OPM * this.optQuote(o.g, o.call, o.K, o.exp).mid; } for (const f of this.p.futs) v += .2 * M.FUM * this.px(f.g) * Math.abs(f.q); return v; };
GP.futSlot = function () { const d = this.w.day; let e = (Math.floor(d / 63) + 1) * 63; if (e - d < 5) e += 63; return e; };
GP.futPrice = function (g, exp) { return this.px(g) * (1 + this.w.pol / 100 * Math.max(0, exp - this.w.day) / 252); };
GP.derCheck = function (snap, msg) {
  const eq = this.equity(), gr = this.gross(); if (!this._force && (eq <= 0 || gr > this.st.maxLev * eq + 1e-6 || this.p.cash < -(this.st.maxLev - 1) * eq - 1e-6)) { this.p.cash = snap.cash; this.p.opts = snap.opts; this.p.futs = snap.futs; return { ok: false, msg: 'Margine insufficiente: ' + (msg || 'riduci i contratti') + ' (leva massima ' + this.st.maxLev + 'x)' }; }
  return { ok: true };
};
GP.optTrade = function (g, call, K, exp, qty) {
  const p = this.p; if (!this.optable(g)) return { ok: false, msg: 'Opzioni non disponibili su questo titolo' };
  if (this.w.isClosed(g)) return { ok: false, msg: 'Borsa chiusa oggi per festività' };
  if (!(qty > 0 || qty < 0) || !Number.isInteger(qty)) return { ok: false, msg: 'Indica un numero intero di contratti' };
  if (exp - this.w.day < 1) return { ok: false, msg: 'Scadenza non valida' };
  const snap = { cash: p.cash, opts: JSON.parse(JSON.stringify(p.opts)), futs: p.futs };
  const q = this.optQuote(g, call, K, exp), price = qty > 0 ? q.ask : q.bid, fee = 1.5 * Math.abs(qty);
  let o = p.opts.find(x => x.g === g && x.call === call && x.K === K && x.exp === exp); const q0 = o ? o.q : 0;
  if (!o) { o = { id: p.did++, g, call, K, exp, q: 0, c: 0 }; p.opts.push(o); }
  let realized = -fee;
  if (q0 !== 0 && Math.sign(q0) !== Math.sign(qty)) { const cl = Math.min(Math.abs(q0), Math.abs(qty)) * Math.sign(q0); realized += (price - o.c) * M.OPM * cl; }
  const q1 = q0 + qty;
  if (q0 === 0 || Math.sign(q0) === Math.sign(qty)) o.c = (Math.abs(q0) * o.c + Math.abs(qty) * price) / Math.abs(q1); else if (Math.sign(q1) === Math.sign(qty) && q1 !== 0) o.c = price;
  o.q = q1; if (q1 === 0) p.opts = p.opts.filter(x => x !== o);
  p.cash += -Math.sign(qty) * price * M.OPM * Math.abs(qty) - fee; p.feesPaid += fee; p.realY += realized;
  const r = this.derCheck(snap, 'premio e margine'); if (!r.ok) return r;
  this.say((qty > 0 ? 'Comprate ' : 'Vendute ') + Math.abs(qty) + ' opzioni ' + (call ? 'call' : 'put') + ' ' + this.tkOf(g) + ' strike ' + M.f.px(K) + ' a ' + M.f.px(price), 'mid');
  return { ok: true, price, fee };
};
GP.futTrade = function (g, qty) {
  const p = this.p; if (!this.futable(g)) return { ok: false, msg: 'Future non disponibile' };
  if (!(qty > 0 || qty < 0) || !Number.isInteger(qty)) return { ok: false, msg: 'Indica un numero intero di contratti' };
  const exp = this.futSlot(), F = this.futPrice(g, exp), snap = { cash: p.cash, opts: p.opts, futs: JSON.parse(JSON.stringify(p.futs)) };
  let f = p.futs.find(x => x.g === g && x.exp === exp); if (!f) { f = { id: p.did++, g, exp, q: 0, last: F }; p.futs.push(f); }
  const vm = f.q * M.FUM * (F - f.last); p.cash += vm; p.realY += vm; f.last = F;
  const fee = 2 * Math.abs(qty) + Math.abs(qty) * M.FUM * F * .0002; p.cash -= fee; p.feesPaid += fee; p.realY -= fee;
  f.q += qty; if (f.q === 0) p.futs = p.futs.filter(x => x !== f);
  const r = this.derCheck(snap, 'margine iniziale'); if (!r.ok) return r;
  this.say((qty > 0 ? 'Future long ' : 'Future short ') + Math.abs(qty) + ' contratti su ' + this.nameOf(g) + ' a ' + M.f.px(F), 'mid'); return { ok: true, price: F, fee };
};
GP.closeOpt = function (id) { const o = this.p.opts.find(x => x.id === id); return o ? this.optTrade(o.g, o.call, o.K, o.exp, -o.q) : { ok: false, msg: 'Posizione non trovata' }; };
GP.closeFut = function (id) { const f = this.p.futs.find(x => x.id === id); return f ? this.futTrade(f.g, -f.q) : { ok: false, msg: 'Posizione non trovata' }; };
GP.derTick = function () {
  const p = this.p, d = this.w.day; if (!p.opts.length && !p.futs.length) return;
  for (const f of p.futs.slice()) { const F = f.exp <= d ? this.px(f.g) : this.futPrice(f.g, f.exp); const vm = f.q * M.FUM * (F - f.last); p.cash += vm; p.realY += vm; f.last = F;
    if (f.exp <= d) { p.futs = p.futs.filter(x => x !== f); this.say('Scaduto il future su ' + this.nameOf(f.g) + ': saldo finale ' + M.f.eur(vm), vm >= 0 ? 'up' : 'dn'); } }
  for (const o of p.opts.slice()) if (o.exp <= d) { const S = this.px(o.g), iv = Math.max(0, o.call ? S - o.K : o.K - S); const v = o.q * M.OPM * iv; p.cash += v; p.realY += (iv - o.c) * M.OPM * o.q; p.opts = p.opts.filter(x => x !== o);
    this.say('Scaduta opzione ' + (o.call ? 'call' : 'put') + ' ' + this.tkOf(o.g) + ' strike ' + M.f.px(o.K) + (iv > 0 ? ': valore finale ' + M.f.eur(v) : ': scaduta senza valore'), (iv - o.c) * o.q >= 0 ? 'up' : 'dn'); }
};

/* ---------- patrimonio ---------- */
GP.nwParts = function () {
  const pers = this.equity(); let co = 0, am = 0, bk = 0;
  for (const c of this.p.companies) if (!c.listed && !c.of && !c.hired) co += this.companyEquity(c);
  for (const g in this.p.ctl) if (this.p.ctl[g].by === 0) co += this.ovVal(+g);
  if (this.p.am) am = this.amValue(); if (this.p.bank && !this.p.bank.failed) bk = Math.max(0, this.p.bank.eq());
  const ad = this.p.adv ? this.advFirm() : 0;
  return { pers, co, am, bk, ad, total: pers + co + am + bk + ad };
};
GP.nw = function () { return this.nwParts(); };

/* ---------- avanzamento ---------- */
GP.tick = function () {
  const w = this.w, p = this.p; const nw0 = p.nwh.length ? p.nwh[p.nwh.length - 1] : 0;
  w.step(); M.applyWmods(w, p.wmods); if (w.fundEv && w.fundEv.length) { const ev = w.fundEv.splice(0); this.fundEvents(ev); }
  for (const sp of w.splitsToday) this.applySplit(sp.g, sp.r);
  for (const sp of w.spinsToday) this.applySpin(sp);
  const tx = this.st.tax;
  for (const g in p.pos) {
    const x = p.pos[g], gi = +g, c = M.cls(gi);
    if (c === 's' || ((c === 'e' || c === 'm') && w.fundMap[gi] && w.fundMap[gi].dist)) { const d = w.DIV[gi]; if (d > 0) { const v = x.q * d * (1 - (tx ? TAXDIV : 0)); if (this.divCredit && c === 's') this.divCredit(gi, v); else p.cash += v; p.divRecv += v; this.fyAdd('dv', x.q * d); if (tx) this.fyAdd('dt', x.q * d * TAXDIV); } }
    else if (c === 'y') { const cu = w.A[gi].cu, cv = x.q * w.PX[gi] * (w.cb[cu] - w.pol) / 100 / 252; const v = cv > 0 ? cv * (1 - (tx ? TAXDIV : 0)) : cv; p.cash += v; p.divRecv += v; if (cv > 0) { this.fyAdd('cp', cv); if (tx) this.fyAdd('ct', cv * TAXDIV); } }
    else if (c === 'b') { const tb = (this.bondRate && this.bondRate(gi, TAXBOND, TAXCG)) || TAXBOND; const cp = w.CPN[gi] * x.q * (1 - (tx ? tb : 0)); p.cash += cp; p.divRecv += cp; this.fyAdd('cp', cp / (1 - (tx ? tb : 0))); if (tx) this.fyAdd('ct', cp / (1 - tb) * tb); }
  }
  for (const gi of w.redeemed) { const x = p.pos[gi]; if (x) { const P = w.redP && w.redP[gi] || 100, v = x.q * P; p.cash += v; p.realY += (P - x.c) * x.q; delete p.pos[gi]; this.say('Rimborsato ' + this.nameOf(gi) + ': ' + M.f.eur(v), 'up'); } }
  this.derTick();
  // interessi su liquidità / margine
  const pol = this.resPol(); if (p.cash > 0) p.cash += p.cash * this.depRate(p.cash) / 100 / 252 * (tx ? 1 - TAXDIV : 1); else p.cash += p.cash * (pol + 2.2) / 100 / 252;
  for (const g in p.pos) { const x = p.pos[g]; if (x.q < 0) p.cash -= Math.abs(x.q * this.px(+g)) * .01 / 252; }
  this.bankCosts();
  // calendario fiscale
  const y = M.dateParts(w.dates[w.day]).y;
  if (y !== p.taxYear) { this.yearEnd(); p.taxYear = y; }
  for (const k in p.press) { p.press[k] *= .85; if (p.press[k] < .02) delete p.press[k]; }
  this.checkOrders(); this.pacDay();
  this.entitiesDay();
  if (p.adv) this.advDay();
  this.macroSnap();
  this.loansDay(); this.lombCheck();
  this.marginCheck();
  const t = this.nw().total; p.nwh.push(Math.round(t)); if (p.nwh.length > M.L) p.nwh.shift(); if (t > p.peak) p.peak = t;
  if (!this.over && this.st.years > 0 && w.day >= this.st.years * 252) { this.over = true; this.say('La stagione è finita! Controlla la classifica finale.', 'up'); }
  this.dirty = true;
};
GP.fyAdd = function (k, v) { const p = this.p, y = p.taxYear; p.fy = p.fy || {}; const r = p.fy[y] = p.fy[y] || { dv: 0, dt: 0, cp: 0, ct: 0, cg: 0, ctx: 0 }; r[k] += v; };
GP.msnap = function () { const p = this.p, A = p.adv; let sat = 0, n = 0; if (A) for (const c of A.clients) { sat += c.sat; n++; } return { px: this.w.PX[this.w.E_WORLD], eq: p.nwh.length ? p.nwh[p.nwh.length - 1] : 0, aum: A ? this.advAum() : 0, sat: n ? sat / n : 0, n }; };
GP.macroSnap = function () { const mm = this.w.macro; if (!mm || !mm.hist.length) return; const d = this.w.day; for (let i = 0; i < Math.min(3, mm.hist.length); i++) { const h = mm.hist[i]; if (!h.s0) h.s0 = this.msnap(); else if (!h.s60 && d - h.d >= 60) h.s60 = this.msnap(); } };
GP.advance = function (n) { for (let i = 0; i < n; i++) this.tick(); };
GP.yearEnd = function () {
  const p = this.p; if (this.st.tax) { const base = p.realY + p.carry; this.fyAdd('cg', p.realY); if (base > 0) { const tax = base * TAXCG; this.fyAdd('ctx', tax); p.cash -= tax; p.taxPaid += tax; p.carry = 0; this.say('Imposta sulle plusvalenze dell\'anno: ' + M.f.eur(tax), 'dn'); } else p.carry = base; }
  p.realY = 0;
  if (p.am) this.amYearEnd();
};
GP.entitiesDay = function () {
  this.bidsDay(); this.corpDay(); if (this.p.ceo) this.ceoDay();
  for (const c of this.p.companies) this.companyDay(c);
  if (this.p.am) this.amDay();
  if (this.p.bank && !this.p.bank.failed) this.bankDay();
};

