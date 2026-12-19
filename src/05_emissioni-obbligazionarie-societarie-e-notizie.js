/* ============ Emissioni obbligazionarie societarie e notizie di colore ============ */
W.corpIssue = function (d) {
  const r = this.rng; if (this.bonds.length >= this.bcap) return; const nIss = r.u() < .75 ? 1 : 2;
  const order = []; for (let i = 0; i < M.NS; i++) if (this.alive[i]) order.push(i); const cp = this.capArr(); order.sort((a, b) => cp[b] - cp[a]);
  const have = new Set(this.bonds.filter(b => b.corp >= 0).map(b => b.corp));
  for (let q = 0; q < nIss; q++) {
    const hy = r.u() < .4; let i = -1; for (let t = 0; t < 40; t++) { const k = hy ? 250 + r.i(1800) : r.i(260); const c = order[k]; if (c !== undefined && !have.has(c)) { i = c; break; } } if (i < 0) continue;
    have.add(i); const ex = M.exOf(i), k = this.bonds.length, g = M.bg(k), tn = r.p(hy ? [3, 5, 5, 7] : [3, 5, 7, 10, 10]), T = tn;
    const rat = hy ? (r.u() < .6 ? 'BB' : 'B') : ['AA', 'A', 'A', 'BBB', 'BBB', 'BBB'][r.i(6)], cs0 = { AA: .45, A: .8, BBB: 1.5, BB: 3.4, B: 5.6 }[rat] * r.r(.85, 1.15);
    const b = { gid: g, ct: ex.bct, tn, T, c: 0, corp: i, hy: hy ? 1 : 0, rat, rat0: rat, rd: 0, cs0, pk: this.PX[i], def: 0, cu: ex.cu };
    const y = this.byield(b, T); b.c = Math.max(.0025, Math.round(y * 4) / 4 / 100); this.bonds.push(b);
    this.PX[g] = M.bondPrice(b.c, y, T) * this.fxL[b.cu]; this.CPN[g] = b.c * 100 / 252 * this.fxL[b.cu]; this.TI[g] = 100; this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g);
    this.addNews(this.A[i].name + ' ' + (hy ? 'torna sul mercato high yield' : 'emette un bond') + ' a ' + tn + ' anni, rating ' + rat + ': cedola ' + M.f.n2(b.c * 100) + '%, domanda ' + M.f.n1(hy ? .9 + r.u() * 1.8 : 1.4 + r.u() * 3.5) + ' volte l\'offerta', hy ? 'mid' : 'up', i);
  }
};
W.colourNews = function (d) {
  const r = this.rng, p = (a) => a[r.i(a.length)], pc = x => M.f.pct(x, 1), JUMP = this.JUMP;
  // 1) storie sulle singole società (circa due al giorno, più spesso le più grandi)
  const n = r.poisson(2.2);
  for (let j = 0; j < n; j++) {
    let i = r.i(M.NS), i2 = r.i(M.NS); if (!this.alive[i] || (this.alive[i2] && this.capM(i2) > this.capM(i))) i = i2; if (!this.alive[i]) continue; const nm = this.A[i].name, ex = M.exOf(i);
    const K = [
      [() => nm + ' cambia amministratore delegato: ' + p(['arriva un manager dall\'esterno', 'il fondatore passa la mano', 'dimissioni a sorpresa, ad interim il direttore finanziario', 'successione concordata dopo anni di crescita']), r.r(-.03, .03)],
      [() => nm + ' presenta ' + p(['un nuovo prodotto di punta', 'una piattaforma digitale per i clienti', 'una linea più efficiente e meno costosa', 'la nuova generazione dei suoi servizi']) + ': gli analisti sono ' + p(['cauti', 'entusiasti', 'divisi']), r.r(.005, .05)],
      [() => nm + ' annuncia una partnership strategica con ' + p(['un grande gruppo asiatico', 'un concorrente europeo', 'una startup in rapida crescita', 'un fondo infrastrutturale']), r.r(.01, .045)],
      [() => nm + ' multata dall\'autorità di vigilanza: ' + p(['pratiche commerciali scorrette', 'violazione delle norme sulla concorrenza', 'ritardi nelle comunicazioni al mercato', 'carenze sui controlli interni']), -r.r(.01, .05)],
      [() => nm + ': richiamo di prodotti e costi straordinari in arrivo', -r.r(.02, .07)],
      [() => nm + ' aumenta il dividendo: ' + p(['cassa abbondante', 'fiducia sul prossimo anno', 'politica di remunerazione più generosa']), r.r(.005, .03)],
      [() => nm + ' taglia il dividendo per ' + p(['preservare la liquidità', 'finanziare gli investimenti', 'una generazione di cassa più debole']), -r.r(.01, .05)],
      [() => nm + ' investe in un nuovo stabilimento: ' + p(['500 nuovi posti di lavoro', 'capacità produttiva raddoppiata', 'l\'obiettivo è ridurre i costi del 10%']), r.r(.002, .02)],
      [() => nm + ' vittima di un attacco informatico: ' + p(['servizi sospesi per ore', 'dati dei clienti a rischio', 'il titolo reagisce male']), -r.r(.01, .06)],
      [() => 'Sciopero alla ' + nm + ': ' + p(['produzione rallentata', 'trattative sindacali in corso', 'rischio di ritardi nelle consegne']), -r.r(.005, .03)],
      [() => nm + ': gli analisti ' + p(['alzano il target di prezzo', 'rivedono al rialzo le stime', 'confermano il giudizio positivo']), r.r(.004, .025)],
      [() => nm + ': gli analisti ' + p(['abbassano il target di prezzo', 'avvertono su margini sotto pressione', 'vedono rischi sulla domanda']), -r.r(.004, .03)],
      [() => nm + ' sul mercato di ' + ex.city + ': ' + p(['grandi investitori in accumulo', 'volumi in aumento', 'cresce l\'interesse degli istituzionali']), r.r(.002, .015)],
      [() => p(['Acquisizione in vista:', 'Offerta sul tavolo:', 'Fusione allo studio:']) + ' ' + nm + ' ' + p(['rileva un rivale più piccolo', 'valuta una mossa da miliardi', 'tratta con un fondo di private equity', 'potrebbe diventare preda di un grande gruppo']), r.r(.01, .07)],
      [() => p(['Conti sopra le attese per ', 'Trimestre in crescita per ', 'Utili in aumento per ']) + nm + ', ' + p(['ricavi spinti dall\'estero', 'margini in miglioramento', 'ordini record', 'costi sotto controllo']), r.r(.01, .05)],
      [() => p(['Conti deludenti per ', 'Trimestre in frenata per ', 'Utili in calo per ']) + nm + ', ' + p(['pesa la domanda debole', 'margini compressi dai costi', 'ordini in rallentamento', 'svalutazioni inattese']), -r.r(.012, .06)],
      [() => nm + ' lancia un piano di riacquisto di azioni proprie ' + p(['da centinaia di milioni', 'per il 5% del capitale', 'su un orizzonte di due anni']), r.r(.004, .025)],
      [() => nm + ' ' + p(['avvia un piano di tagli', 'annuncia una ristrutturazione', 'chiude due sedi storiche', 'riduce l\'organico']) + ': ' + p(['risparmi attesi nel biennio', 'il mercato apprezza il rigore', 'sindacati sul piede di guerra']), r.r(-.02, .025)],
      [() => 'Indagine su ' + nm + ': ' + p(['perquisizioni negli uffici', 'la procura chiede documenti', 'il titolo perde terreno', 'la società collabora con gli inquirenti']), -r.r(.015, .07)],
      [() => nm + ' ottiene ' + p(['una grossa commessa pubblica', 'un contratto pluriennale', 'il via libera dell\'autorità', 'un riconoscimento di settore']) + ' e ' + p(['il titolo sale', 'gli investitori applaudono', 'il mercato approva']), r.r(.01, .05)],
      [() => nm + ' perde ' + p(['un cliente importante', 'il ricorso in tribunale', 'una gara decisiva', 'la fiducia di un grande azionista']), -r.r(.01, .05)],
      [() => p(['Rating: ', 'Giudizio: ', 'Raccomandazione: ']) + 'una grande banca ' + p(['promuove', 'declassa', 'inizia la copertura su', 'conferma']) + ' ' + nm, r.r(-.025, .03)],
      [() => nm + ' ' + p(['apre una filiale in Asia', 'sbarca nel Nord America', 'rafforza la presenza in Europa', 'entra in un nuovo mercato']) + ', ' + p(['obiettivo ricavi +15%', 'investimento da verificare', 'primi segnali incoraggianti']), r.r(.002, .03)],
      [() => nm + ': ' + p(['il titolo scivola', 'il titolo recupera', 'rimbalzo tecnico', 'prese di profitto dopo il rally', 'acquisti dopo i recenti ribassi']) + ' a ' + ex.city + ', ' + p(['senza notizie specifiche', 'in linea con il settore', 'su volumi sopra la media']), r.r(-.02, .02)],
      [() => 'Settore ' + M.SECT[this.sec[i]].n.toLowerCase() + ': ' + nm + ' ' + p(['guida il rialzo', 'resta indietro rispetto ai concorrenti', 'sorprende gli analisti', 'rivede la guidance']), r.r(-.025, .035)],
      [() => nm + ' ' + p(['emette nuove azioni per finanziare la crescita', 'cede un ramo d\'azienda non strategico', 'completa il trasloco della sede', 'rinnova il consiglio di amministrazione']), r.r(-.025, .02)],
      [() => nm + ', ' + p(['la famiglia fondatrice', 'un fondo sovrano', 'un grande investitore', 'un gruppo industriale']) + ' ' + p(['sale oltre il 5%', 'riduce la partecipazione', 'rafforza la quota']), r.r(-.02, .03)]
    ];
    const nBase = K.length; if (this.ext >= 19) for (const z of this.sectorNews(i, nm, p, r)) K.push(z);
    let k, tries = 0; this._lk = this._lk || []; do { const ix = K.length > nBase && r.u() < .5 ? nBase + r.i(K.length - nBase) : r.i(K.length); k = K[ix]; k = [ix, k]; } while (this._lk.includes(k[0]) && ++tries < 12); this._lk.push(k[0]); if (this._lk.length > (this.ext >= 19 ? 22 : 8)) this._lk.shift(); k = k[1]; const pct = k[1]; JUMP[i] += pct; this.addNews(k[0]() + ' (' + pc(pct) + ')', pct >= 0 ? 'up' : 'dn', i);
  }
  // 2) sintesi dei mercati, ogni venerdì circa (ogni 5 giorni)
  if (d % 5 === 0 && d > 5) {
    const best = [], mw = this.ret(this.E_WORLD, 5); const rows = [];
    for (let k = 0; k < M.IDX.length; k++) { const x = this.idxs[k]; if (x && M.IDX[k].exi.length === 1) rows.push([M.IDX[k].n, this.ret(x.gid, 5), M.IDX[k].cty]); }
    rows.sort((a, b) => b[1] - a[1]); const up = rows[0], dn = rows[rows.length - 1];
    if (up && dn) this.addNews(p(['Settimana sui mercati', 'Il punto della settimana', 'Chiusura di settimana']) + ': ' + (mw >= 0 ? 'mondo in rialzo ' : 'mondo in calo ') + pc(mw) + '. ' + p(['Meglio', 'In testa', 'Il migliore']) + ' ' + up[0] + ' (' + pc(up[1]) + '), ' + p(['peggio', 'in coda', 'il più debole']) + ' ' + dn[0] + ' (' + pc(dn[1]) + ')', mw >= 0 ? 'up' : 'dn', -1, 2);
    { let bi = -1, bw = -1, hi = 0, lo = 0; for (let k = 0; k < M.NC; k++) { const g = this.fxg[k]; if (M.CUR[k].peg) continue; const rt = this.ret(g, 5); if (rt > hi) { hi = rt; bi = k; } if (rt < lo) { lo = rt; bw = k; } }
      if ((hi > .018 || lo < -.018) && r.u() < .7) { const k = Math.abs(hi) > Math.abs(lo) ? bi : bw, rt = k === bi ? hi : lo; this.addNews('Valute: ' + M.CUR[k].n + (rt > 0 ? ' in rafforzamento sull\'euro' : ' in indebolimento sull\'euro') + ' (' + pc(rt) + ' in una settimana)' + (M.CUR[k].cbn ? '; occhi puntati su ' + M.CUR[k].cbn : ''), rt > 0 ? 'up' : 'dn', -1, 2); } }
    // materie prime in forte movimento
    for (let k = 0; k < M.CM.length; k++) { const g = M.RANGE.C[0] + k, rt = this.ret(g, 5); if (Math.abs(rt) > .035 && r.u() < .6) this.addNews(M.CM[k].n + (rt > 0 ? ' in forte rialzo' : ' in forte calo') + ' nella settimana (' + pc(rt) + '): ' + p(rt > 0 ? ['pesano le scorte basse', 'domanda sostenuta', 'tensioni sull\'offerta'] : ['domanda debole', 'scorte in aumento', 'prese di profitto']), rt > 0 ? 'up' : 'dn', g, 2); }
  }
  if (d % 21 === 14) {
    const top = this.topStocks('capTop300', 300, i => this.capM(i)), sr = new Float64Array(11), sn = new Float64Array(11);
    for (const i of top) { sr[this.sec[i]] += this.ret(i, 21); sn[this.sec[i]]++; }
    const L = []; for (let s = 0; s < 11; s++) if (sn[s] > 4) L.push([M.SECT[s].n, sr[s] / sn[s]]); L.sort((a, b) => b[1] - a[1]);
    if (L.length > 3) this.addNews('Settori del mese: ' + L[0][0] + ' in testa (' + pc(L[0][1]) + '), ' + L[1][0] + ' (' + pc(L[1][1]) + '); in coda ' + L[L.length - 1][0] + ' (' + pc(L[L.length - 1][1]) + ')', L[0][1] >= 0 ? 'up' : 'dn', -1, 2);
  }
  // dati macroeconomici (due volte al mese), con sorpresa legata al ciclo
  if (d % 21 === 3 || d % 21 === 16) {
    const D = [['occupati non agricoli negli Stati Uniti', 'USA'], ['inflazione al consumo negli Stati Uniti (CPI)', 'USA'], ['PMI manifatturiero dell\'eurozona', 'EUR'], ['vendite al dettaglio negli Stati Uniti', 'USA'], ['produzione industriale tedesca', 'EUR'], ['fiducia dei consumatori negli Stati Uniti', 'USA'], ['PIL trimestrale dell\'eurozona', 'EUR'], ['PMI dei servizi negli Stati Uniti', 'USA'], ['indice ZEW tedesco', 'EUR'], ['sussidi di disoccupazione negli Stati Uniti', 'USA'], ['ordini di beni durevoli negli Stati Uniti', 'USA'], ['inflazione dell\'eurozona', 'EUR'], ['indice Ifo sulla fiducia delle imprese', 'EUR'], ['vendite di case negli Stati Uniti', 'USA']];
    const x = p(D), tilt = [.35, -.15, -.7, .3][this.reg], sur = tilt + r.nc() * .9, hot = /CPI|inflazione/.test(x[0]);
    const good = hot ? sur < 0 : sur > 0, mag = Math.abs(sur) > 1.2 ? 'molto ' : '';
    this.addNews('Dati: ' + x[0] + ' ' + mag + (sur > 0 ? 'sopra' : 'sotto') + ' le attese' + (hot ? (sur > 0 ? ': timori su tassi più alti' : ': spazio per tagli dei tassi') : (sur > 0 ? ': economia più solida del previsto' : ': segnali di rallentamento')), good ? 'up' : 'dn', -1, Math.abs(sur) > 1.2 ? 3 : 2);
    if (this.gov) { const a = (good ? 1 : -1) * Math.min(1.8, Math.abs(sur)) * .0006; this.govPush('mkt', 0, a, 1); if (hot) this.fxK[x[1] === 'USA' ? 0 : 0] += (sur > 0 ? .0015 : -.0015); }
  }
  // 3) commento macro mensile
  if (d % 21 === 7) {
    const RGn = M.RG[this.reg].n.toLowerCase(), inf = this.infl;
    this.addNews(p(['Macro: ', 'Economia: ', 'Analisti: ']) + (inf > 4 ? 'l\'inflazione al ' + M.f.n1(inf) + '% preoccupa le banche centrali, ' : inf < 1 ? 'prezzi quasi fermi (' + M.f.n1(inf) + '%), si discute di ulteriori stimoli, ' : 'inflazione al ' + M.f.n1(inf) + '%, ') + 'il quadro economico resta da interpretare' + (this.pol > 4 ? ', con tassi alti che frenano il credito' : this.pol < 1 ? ', con tassi vicini a zero' : ''), 'mid', -1, 2);
  }
};

W.govIssue = function (ci, T, y, bill) {
  const c = M.CT[ci], cr = c.cur, cu = cr === 'EUR' ? M.EURI : M.CUR_BY[cr], g = M.bg(this.bonds.length);
  const b = { gid: g, ct: ci, tn: T, T, c: bill ? 0 : Math.max(.0025, Math.round(y * 4) / 4 / 100), corp: -1, cu, born: this.day }; if (bill) b.bill = 1; this.bonds.push(b);
  this.PX[g] = M.bondPrice(b.c, y, T) * this.fxL[cu]; this.CPN[g] = b.c * 100 / 252 * this.fxL[cu]; this.TI[g] = 100; this.A[g] = { gid: g, cls: 'b', name: '', tk: '' }; this.bondName(b); this.gids.push(g); return b;
};

M.newsCat = function (t, gid) {
  if (/^Dati:|Fed|BCE|Banca|tassi|inflazione|Presidente|presidente|dazi|sanzioni|Elezioni|elezioni|shutdown|Macro|Economia|Analisti:|Cambio di fase|rating del debito|Agenzie di rating/.test(t) && !/azioni proprie/.test(t)) return 'm';
  if (/Asta|asta|Riapertura|Nuova emissione|emette un bond|rifinanzia|high yield|Scaduto|Default|cedola/.test(t)) return 'b';
  if (/Settimana|punto della settimana|Chiusura di settimana|Settori:|in forte (rialzo|calo)|petrolio|Petrolio|Oro|Gas/.test(t) && gid < 0 || /^(Settimana|Il punto|Chiusura|Settori|Valute)/.test(t)) return 'k';
  if (/utili|trimestrale|conti|margini|ricavi/.test(t)) return 'u';
  return 's';
};

