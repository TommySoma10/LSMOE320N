/* ============ Mercato Vivo — scenari: decisioni nei momenti chiave, calo massimo, stelle ============ */
(function () {
  const GP = M.Game.prototype;
  /* opzioni: s = vendi quota dei titoli di un settore (indice in M.SECT), a = vendi quota di tutte le azioni, b = compra l'ETF azionario mondiale con quota della liquidità */
  const O = {
    hold: ['Resta fermo', 'Non cambi nulla', []],
    sTec: f => ['Vendi ' + Math.round(f * 100) + '% della tecnologia', 'Realizzi sui titoli del settore', [['s', 0, f]]],
    sFin: f => ['Vendi ' + Math.round(f * 100) + '% dei titoli finanziari', 'Alleggerisci banche e assicurazioni', [['s', 1, f]]],
    sEne: f => ['Vendi ' + Math.round(f * 100) + '% dell\'energia', 'Alleggerisci il settore', [['s', 3, f]]],
    sAll: f => ['Vendi ' + Math.round(f * 100) + '% di tutte le azioni', 'Porti liquidità e riduci il rischio', [['a', f]]],
    buy: f => ['Compra con il ' + Math.round(f * 100) + '% della liquidità', 'Acquisto di un ETF azionario mondiale', [['b', f]]]
  };
  const D = (sc, date, title, text, opts) => ({ id: sc + date, sc, date, title, text, opts });
  M.SCDEC = [
    D('dot', '2000-03-13', 'Il massimo della bolla', 'I titoli tecnologici hanno toccato il record. Le valutazioni sono altissime e da stamattina i prezzi vacillano. Che fai?', [O.sTec(1), O.sTec(.5), O.hold]),
    D('dot', '2002-10-09', 'Il fondo della tempesta', 'L\'indice ha perso quasi metà del valore in due anni e il clima è di sfiducia totale. È il momento di rientrare?', [O.buy(.3), O.buy(.1), O.hold]),
    D('gfc', '2008-03-17', 'Salvataggio di una banca d\'affari', 'Una grande banca viene salvata in extremis. Il credito inizia a bloccarsi e i titoli finanziari sono sotto pressione.', [O.sFin(.5), O.sAll(.2), O.hold]),
    D('gfc', '2008-10-10', 'Panico sui mercati', 'Dopo il fallimento di una grande banca d\'affari le borse crollano ogni giorno. Tutti vendono.', [O.sAll(.3), O.buy(.2), O.hold]),
    D('gfc', '2009-03-09', 'Stimoli senza precedenti', 'Banche centrali e governi lanciano stimoli enormi. Le borse sono ai minimi da anni.', [O.buy(.35), O.buy(.15), O.hold]),
    D('eur', '2011-10-03', 'Gli spread esplodono', 'Il timore che l\'euro si rompa fa crollare le borse europee e volare gli spread.', [O.sFin(.4), O.buy(.2), O.hold]),
    D('cov', '2020-03-16', 'Il crollo della pandemia', 'Frontiere chiuse e borse in caduta libera: il calo più veloce della storia.', [O.sAll(.3), O.buy(.25), O.hold]),
    D('war', '2022-06-16', 'Tassi in rialzo e guerra', 'L\'inflazione obbliga la banca centrale ad alzare i tassi più in fretta. Azioni e obbligazioni scendono insieme.', [O.sTec(.4), O.buy(.2), O.hold]),
    D('war', '2022-10-12', 'Nuovi minimi dell\'anno', 'L\'indice rivede i minimi di giugno. Il pessimismo è diffuso.', [O.buy(.25), O.sAll(.2), O.hold]),
    D('blk', '1987-10-19', 'Lunedì nero', 'In un solo giorno le borse perdono più del 20%. Nessuno ha mai visto un crollo simile.', [O.sAll(.3), O.buy(.2), O.hold]),
    D('stag', '1974-10-03', 'Il fondo degli anni \'70', 'Petrolio, inflazione e recessione hanno dimezzato le borse. Pochi credono in una ripresa.', [O.buy(.3), O.buy(.1), O.hold]),
    D('cry', '2018-12-24', 'Il Natale nero', 'Le borse chiudono l\'anno ai minimi, tra timori sui dazi e sui tassi.', [O.buy(.25), O.sAll(.2), O.hold]),
    D('asi', '1997-10-27', 'La crisi asiatica arriva in Occidente', 'Le valute dell\'Asia crollano e il contagio colpisce le borse americane ed europee.', [O.sAll(.25), O.buy(.2), O.hold]),
    D('oil', '2016-02-11', 'Paura per la Cina e il petrolio', 'Il petrolio è ai minimi e la Cina rallenta: le borse toccano i minimi di inizio anno.', [O.sEne(.5), O.buy(.2), O.hold]),
    D('brx', '2016-06-27', 'Vince la Brexit', 'Il Regno Unito esce dall\'Unione Europea. Le borse perdono molto in due giorni.', [O.buy(.2), O.sAll(.2), O.hold]),
    D('ai', '2025-04-08', 'Dazi e volatilità', 'I nuovi dazi spaventano i mercati: l\'indice perde molto in poche settimane.', [O.buy(.25), O.sAll(.2), O.hold])
  ];

  /* nuovi scenari (l'indice del mondo segue i livelli storici indicati in ix) */
  const NS_ = [
    { id: 'jap', n: 'Bolla giapponese', per: '1989–1992', yrs: 4, start: '1989-06-01', end: '1992-12-31', noCrypto: 1,
      d: 'Immobili e borsa in Giappone valgono più di tutto l\'Occidente. Poi la banca centrale stringe e la bolla scoppia: il mercato perde due terzi in tre anni.',
      init: { reg: 0, pol: 4.5, infl: 3.0, vf: 1.45 },
      s: [['1989-06-01', 'news', 'Il listino di Tokyo vola: i prezzi di case e azioni sono su livelli mai visti', 'up'], ['1989-12-29', 'news', 'Record storico a Tokyo, ma la banca centrale alza i tassi', 'mid'], ['1990-01-04', 'reg', 1], ['1990-01-04', 'vf', 1.15], ['1990-01-04', 'polTo', 5.25], ['1990-03-30', 'news', 'Tokyo crolla: stretta sul credito immobiliare e tassi in rialzo', 'dn'], ['1990-10-01', 'reg', 2], ['1990-10-01', 'vf', .8], ['1990-10-01', 'news', 'Le borse giapponesi hanno perso metà del valore in nove mesi', 'dn'], ['1991-03-18', 'reg', 1], ['1991-03-18', 'polTo', 4.0], ['1992-08-18', 'news', 'Nuovi minimi a Tokyo: banche in difficoltà per i prestiti immobiliari', 'dn'], ['1992-08-18', 'reg', 2], ['1992-10-01', 'reg', 1]],
      ix: [['1989-06-01', 33500], ['1989-12-29', 38916], ['1990-03-30', 29980], ['1990-10-01', 20222], ['1991-03-18', 26400], ['1991-08-30', 22500], ['1992-08-18', 14309], ['1992-12-30', 16925]] },
    { id: 'bull', n: 'Il lungo rialzo', per: '2003–2007', yrs: 4, start: '2003-03-11', end: '2007-06-04', noCrypto: 1,
      d: 'Tassi bassi, credito facile e materie prime in corsa: quattro anni di rialzo con un solo spavento. Ma i rischi si accumulano sotto la superficie.',
      init: { reg: 3, pol: 1.0, infl: 2.0, vf: .95 },
      s: [['2003-03-11', 'news', 'Finita la guerra in Iraq, le borse risalgono dai minimi', 'up'], ['2003-03-11', 'push', 'mkt', 0, .0004, 200], ['2003-06-25', 'polTo', 1.0], ['2004-06-30', 'polTo', 2.0], ['2004-03-01', 'reg', 0], ['2004-03-01', 'push', 'cm', 0, .0020, 400], ['2005-06-01', 'polTo', 3.25], ['2006-05-11', 'news', 'Le borse toccano nuovi massimi, ma il petrolio sale e i tassi anche', 'mid'], ['2006-06-13', 'news', 'Correzione improvvisa: timori di inflazione e tassi più alti', 'dn'], ['2006-06-13', 'shock', -.02, 0], ['2006-08-01', 'push', 'mkt', 0, .0007, 120], ['2007-02-27', 'news', 'Crollo della borsa cinese: contagio breve sui mercati mondiali', 'dn'], ['2007-02-27', 'shock', -.025, 0], ['2007-03-20', 'push', 'mkt', 0, .0008, 70]],
      ix: [['2003-03-11', 800], ['2003-12-31', 1112], ['2004-12-31', 1212], ['2005-12-30', 1248], ['2006-05-11', 1325], ['2006-06-13', 1224], ['2006-12-29', 1418], ['2007-02-27', 1399], ['2007-06-04', 1536]] },
    { id: 'mem', n: 'Meme, tassi zero e boom del 2021', per: '2021', yrs: 1, start: '2021-01-04', end: '2021-12-31',
      d: 'Liquidità a fiumi, risparmiatori sui social, titoli «meme» e cripto alle stelle. Un solo anno, ma velocissimo.',
      init: { reg: 3, pol: .25, infl: 1.4, vf: 1.25 },
      s: [['2021-01-04', 'news', 'Vaccini in arrivo e stimoli enormi: la liquidità spinge le borse', 'up'], ['2021-01-04', 'push', 'mkt', 0, .0004, 120], ['2021-01-27', 'news', 'Piccoli risparmiatori sui social fanno volare titoli «meme»', 'up'], ['2021-01-27', 'push', 'cry', 0, .004, 90], ['2021-02-12', 'push', 'sec', 0, .0010, 60], ['2021-05-12', 'news', 'Inflazione americana ai massimi da anni: i titoli tecnologici scivolano', 'dn'], ['2021-05-12', 'shock', -.02, 0], ['2021-09-30', 'infl', .8], ['2021-11-18', 'news', 'La banca centrale annuncia di ridurre gli acquisti di titoli: la tecnologia accusa il colpo', 'dn']],
      ix: [['2021-01-04', 3700], ['2021-02-12', 3934], ['2021-05-12', 4063], ['2021-07-30', 4395], ['2021-09-30', 4308], ['2021-11-18', 4704], ['2021-12-31', 4766]] }
  ];
  for (const x of NS_) { if (!M.SCEN_BY[x.id]) { M.SCEN.push(x); M.SCEN_BY[x.id] = x; } }
  M.SCDEC.push(
    ((sc, date, title, text, opts) => ({ id: sc + date, sc, date, title, text, opts }))('jap', '1990-03-30', 'Tokyo comincia a crollare', 'Dopo il record di dicembre l\'indice perde un quarto in tre mesi. Molti pensano a una semplice correzione.', [O.sAll(.4), O.buy(.2), O.hold]),
    ((sc, date, title, text, opts) => ({ id: sc + date, sc, date, title, text, opts }))('jap', '1992-08-18', 'Nuovi minimi', 'L\'indice è sceso di due terzi dal massimo. Le banche giapponesi sono in difficoltà.', [O.buy(.25), O.sAll(.2), O.hold]),
    ((sc, date, title, text, opts) => ({ id: sc + date, sc, date, title, text, opts }))('bull', '2006-06-13', 'Correzione improvvisa', 'Dopo anni di rialzo l\'indice perde in fretta il 7%. Tassi e inflazione salgono.', [O.sAll(.2), O.buy(.2), O.hold]),
    ((sc, date, title, text, opts) => ({ id: sc + date, sc, date, title, text, opts }))('mem', '2021-11-18', 'Meno acquisti di titoli dalla banca centrale', 'La liquidità che ha spinto le borse comincia a ritirarsi. Le valutazioni sono altissime.', [O.sTec(.4), O.sAll(.2), O.hold])
  );
  const dayOf = (sc, dt) => { sc._dd = sc._dd || {}; if (sc._dd[dt] !== undefined) return sc._dd[dt]; let d = sc.start, n = 0; while (d < dt && n < 1700) { d = M.nextDate(d); n++; } return sc._dd[dt] = n; };
  GP.scWorldEtf = function () { if (this._we !== undefined) return this._we; for (let i = 0; i < this.w.PX.length; i++) if (M.cls(i) === 'e' && /Mondo Azionario/.test(this.nameOf(i)) && this.tradable(i)) return (this._we = i); return (this._we = -1); };
  GP.scApply = function (opt) {
    const p = this.p, out = []; for (const f of opt[2]) {
      if (f[0] === 's' || f[0] === 'a') { let n = 0, tot = 0; for (const k of Object.keys(p.pos)) { const g = +k; if (M.cls(g) !== 's') continue; if (f[0] === 's' && this.w.sec[g] !== f[1]) continue; const q = p.pos[g].q * f[f[0] === 's' ? 2 : 1]; if (q <= 0) continue; const v = q * this.px(g); const r = this.order(g, -q, true); if (r && r.ok !== false) { n++; tot += v; } } out.push(n ? (n === 1 ? 'venduto 1 titolo' : 'venduti ' + n + ' titoli') + ' per circa ' + Math.round(tot / 1000) + ' mila €' : 'nessun titolo da vendere'); }
      else if (f[0] === 'b') { const e = this.scWorldEtf(), x = Math.max(0, p.cash) * f[1]; if (e < 0 || x < 100) out.push('liquidità insufficiente o ETF non disponibile'); else { const r = this.buyEur(e, x); out.push(r && r.ok === false ? 'acquisto non riuscito: ' + (r.msg || '') : 'acquistato ' + this.nameOf(e) + ' per circa ' + Math.round(x / 1000) + ' mila €'); } }
    } return out.join('; ') || 'nessuna operazione';
  };
  GP.scDecide = function (id, i) {
    const dc = M.SCDEC.find(x => x.id === id), p = this.p; if (!dc) return { ok: false }; p.sdDone = p.sdDone || {}; const opt = dc.opts[i]; if (!opt) { p.sdDone[id] = -1; return { ok: true, msg: '' }; }
    const m = this.scApply(opt); p.sdDone[id] = i; this.pNews && this.pNews('Decisione «' + dc.title + '»: ' + opt[0].toLowerCase() + ' (' + m + ')', 'mid', -1, 3, 'o'); this.say('«' + dc.title + '»: ' + m, 'mid'); this.dirty = true; return { ok: true, msg: m };
  };
  const ed0 = GP.entitiesDay;
  GP.entitiesDay = function () {
    ed0.call(this); const p = this.p, w = this.w, sc = w.sc; if (!sc || w.day > (sc.endDay || 0)) { if (sc && p.pk !== undefined) { } return; }
    p.sdDone = p.sdDone || {}; p.sdq = p.sdq || [];
    for (const dc of M.SCDEC) if (dc.sc === sc.id && p.sdDone[dc.id] === undefined && !p.sdq.includes(dc.id) && w.day >= dayOf(sc, dc.date) && w.day <= dayOf(sc, dc.date) + 5) p.sdq.push(dc.id);
    if (w.day % 2 === 0) { const n = this.nwParts().total, m = w.PX[w.E_WORLD]; if (!(p.pk > 0) || n > p.pk) p.pk = n; if (!(p.mpk > 0) || m > p.mpk) p.mpk = m; p.mdd = Math.max(p.mdd || 0, 1 - n / p.pk); p.mmdd = Math.max(p.mmdd || 0, 1 - m / p.mpk); }
  };
  /* stelle: 1 = in positivo, 2 = batti l'indice, 3 = batti l'indice con un calo massimo non peggiore */
  GP.scStars = function (ret) { const b = this.benchmark(), p = this.p; return (ret > 0 ? 1 : 0) + (ret > b ? 1 : 0) + (ret > b && (p.mdd || 0) <= (p.mmdd || 0) + 1e-9 ? 1 : 0); };
})();

