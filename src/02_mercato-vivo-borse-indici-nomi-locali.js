/* ============ Mercato Vivo — borse, indici, nomi locali ============
   Ogni borsa ha un numero di titoli in scala con la realtà (rapporto circa 1:6–1:8 per le borse grandi,
   quasi reale per quelle piccole) e indici con il numero di componenti reale (FTSE MIB 40, DAX 40, S&P 500, Nikkei 225…).
   Le società restano fittizie. Tutti i prezzi sono espressi in euro. */
const SC = 1; // scala globale dei titoli (per le prove di prestazione)
// k, nome, città, paese, area macro (0 Italia,1 Europa,2 Nord America,3 Asia-Pacifico,4 Emergenti), lingua, forme legali,
// titoli in gioco, titoli quotati reali, spostamento capitalizzazione, stile ticker, obbligazione di riferimento (indice M.CT), pesi settore, indici
const X = (k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, bct, sw, ix) => ({ k, n, city, ct, reg, lang, lg, cnt: Math.max(12, Math.round(cnt * SC)), real, cm, tks, bct, sw: sw || {}, ix: ix || [] });
const I = (k, n, top, base, o) => Object.assign({ k, n, top, base, from: 0, wt: 'cap', etf: 0 }, o || {});
M.EXCH = [
  X('mi', 'Borsa Italiana', 'Milano', 'Italia', 0, 'it', ['S.p.A.'], 190, 400, -.15, 'a', 0, { fin: 1.6, ene: 1.3, uti: 1.5, tec: .4 }, [I('mib', 'FTSE MIB', 40, 34000, { etf: 1 }), I('mid', 'FTSE Italia Mid Cap', 60, 48000, { from: 40 })]),
  X('xe', 'Borsa di Francoforte (Xetra)', 'Francoforte', 'Germania', 1, 'de', ['AG', 'SE', 'AG', 'GmbH & Co. KGaA'], 175, 450, .0, 'a', 1, { ind: 1.5, cic: 1.2, tec: .9 }, [I('dax', 'DAX 40', 40, 18000, { etf: 1 }), I('mdax', 'MDAX', 50, 26000, { from: 40 })]),
  X('pa', 'Euronext Parigi', 'Parigi', 'Francia', 1, 'fr', ['S.A.', 'SE', 'S.A.'], 140, 450, .05, 'a', 2, { cic: 1.7, ind: 1.2 }, [I('cac', 'CAC 40', 40, 7500, { etf: 1 })]),
  X('mc', 'Borsa di Madrid', 'Madrid', 'Spagna', 1, 'es', ['S.A.'], 90, 130, -.1, 'a', 3, { fin: 1.6, uti: 1.7, ene: 1.2 }, [I('ibex', 'IBEX 35', 35, 10000, { etf: 1 })]),
  X('am', 'Euronext Amsterdam', 'Amsterdam', 'Paesi Bassi', 1, 'en', ['N.V.', 'N.V.', 'B.V.'], 75, 150, .1, 'a', 1, { tec: 1.6, ind: 1.2 }, [I('aex', 'AEX', 25, 880, { etf: 1 }), I('amx', 'AMX', 25, 900, { from: 25 })]),
  X('sw', 'SIX Swiss Exchange', 'Zurigo', 'Svizzera', 1, 'de', ['AG', 'SA', 'AG'], 85, 250, .2, 'a', 10, { san: 2.3, dif: 1.7, fin: 1.3, tec: .5 }, [I('smi', 'SMI', 20, 11500, { etf: 1 }), I('smim', 'SMI Mid', 30, 2600, { from: 20 })]),
  X('ln', 'Borsa di Londra', 'Londra', 'Regno Unito', 1, 'en', ['plc', 'plc', 'Group plc'], 520, 1800, .0, 'a', 5, { fin: 1.3, ene: 1.4, mat: 1.4, tec: .4 }, [I('ftse', 'FTSE 100', 100, 8200, { etf: 1 }), I('f250', 'FTSE 250', 250, 20500, { from: 100 })]),
  X('st', 'Borsa di Stoccolma', 'Stoccolma', 'Svezia', 1, 'nord', ['AB', 'AB (publ)'], 125, 450, -.05, 'a', 1, { ind: 2.2, fin: 1.2 }, [I('omx', 'OMX Stockholm 30', 30, 2550, { etf: 1 })]),
  X('cp', 'Borsa di Copenaghen', 'Copenaghen', 'Danimarca', 1, 'nord', ['A/S'], 50, 150, .0, 'a', 1, { san: 3.5, ind: 1.5 }, [I('c25', 'OMX Copenhagen 25', 25, 2300)]),
  X('he', 'Borsa di Helsinki', 'Helsinki', 'Finlandia', 1, 'nord', ['Oyj'], 50, 130, -.1, 'a', 1, { ind: 2, mat: 1.7, tel: 1.8 }, [I('hel25', 'OMX Helsinki 25', 25, 5400)]),
  X('os', 'Borsa di Oslo', 'Oslo', 'Norvegia', 1, 'nord', ['ASA'], 65, 200, -.1, 'a', 1, { ene: 3, mat: 1.4 }, [I('obx', 'OBX', 25, 1450)]),
  X('br', 'Euronext Bruxelles', 'Bruxelles', 'Belgio', 1, 'fr', ['S.A.', 'N.V.'], 45, 130, -.1, 'a', 2, null, [I('bel', 'BEL 20', 20, 4100)]),
  X('li', 'Euronext Lisbona', 'Lisbona', 'Portogallo', 1, 'pt', ['S.A.', 'SGPS S.A.'], 40, 45, -.3, 'a', 3, { uti: 2.5, ene: 1.6 }, [I('psi', 'PSI 20', 20, 6700)]),
  X('vi', 'Borsa di Vienna', 'Vienna', 'Austria', 1, 'de', ['AG'], 45, 70, -.2, 'a', 1, { fin: 1.6, ene: 1.6 }, [I('atx', 'ATX', 20, 3600)]),
  X('at', 'Borsa di Atene', 'Atene', 'Grecia', 1, 'el', ['S.A.', 'A.E.'], 50, 120, -.4, 'a', 6, { fin: 2.2, tel: 1.5 }, [I('athx', 'Athex Large Cap', 25, 1550)]),
  X('wa', 'Borsa di Varsavia', 'Varsavia', 'Polonia', 4, 'de', ['S.A.'], 90, 400, -.4, 'a', 6, { fin: 1.6, ene: 1.4 }, [I('wig', 'WIG20', 20, 2400)]),
  X('is', 'Borsa di Istanbul', 'Istanbul', 'Turchia', 4, 'en', ['A.Ş.'], 110, 550, -.5, 'a', 7, { fin: 1.6, ind: 1.4 }, [I('bist', 'BIST 30', 30, 10500)]),
  X('ny', 'New York Stock Exchange', 'New York', 'Stati Uniti', 2, 'en', ['Inc.', 'Corp.', 'Co.', 'Holdings Inc.'], 400, 2300, .35, 'a', 4, { fin: 1.4, ene: 1.2, dif: 1.2, tec: .6 }, []),
  X('nq', 'Nasdaq', 'New York', 'Stati Uniti', 2, 'en', ['Inc.', 'Corp.', 'Inc.', 'Holdings Inc.'], 550, 3300, .2, 'a', 4, { tec: 2.4, san: 1.5, fin: .4, ene: .3, uti: .3 }, [I('ndx', 'Nasdaq 100', 100, 20000, { etf: 1 })]),
  X('to', 'Borsa di Toronto (TSX)', 'Toronto', 'Canada', 2, 'en', ['Corp.', 'Inc.', 'Ltd.'], 290, 1500, -.2, 'a', 9, { ene: 2, mat: 2.5, fin: 1.6, tec: .5 }, [I('tsx60', 'S&P/TSX 60', 60, 1400, { etf: 1 })]),
  X('tk', 'Borsa di Tokyo', 'Tokyo', 'Giappone', 3, 'ja', ['K.K.', 'Co., Ltd.', 'Holdings K.K.'], 450, 3900, .1, 'd4', 8, { ind: 1.7, cic: 1.5, tec: .8, ene: .4 }, [I('n225', 'Nikkei 225', 225, 38500, { wt: 'px', etf: 1 }), I('top100', 'TOPIX Core 30', 30, 1900)]),
  X('sh', 'Borsa di Shanghai', 'Shanghai', 'Cina', 3, 'zh', ['Co., Ltd.', 'Group Co., Ltd.'], 260, 2200, -.1, 'sh', 4, { fin: 1.8, ene: 1.3, mat: 1.3, dif: 1.4 }, [I('sse50', 'SSE 50', 50, 2700)]),
  X('sz', 'Borsa di Shenzhen', 'Shenzhen', 'Cina', 3, 'zh', ['Co., Ltd.', 'Group Co., Ltd.'], 290, 2800, -.3, 'sz', 4, { tec: 1.9, ind: 1.5, san: 1.3, fin: .4 }, [I('szse100', 'SZSE Component 100', 100, 6500)]),
  X('hk', 'Borsa di Hong Kong', 'Hong Kong', 'Hong Kong', 3, 'zh', ['Holdings Ltd.', 'Group Ltd.', 'Ltd.'], 300, 2600, .0, 'hk', 4, { fin: 1.7, imm: 2.2, tec: 1.4 }, [I('hsi', 'Hang Seng', 80, 18500, { etf: 1 })]),
  X('in', 'Borsa Nazionale dell\'India', 'Mumbai', 'India', 4, 'in', ['Ltd.', 'Limited'], 250, 2100, -.1, 'a', 13, { fin: 1.7, tec: 1.4, ene: 1.4 }, [I('nifty', 'Nifty 50', 50, 22500, { etf: 1 }), I('sensex', 'Sensex', 30, 74000)]),
  X('kr', 'Borsa di Seul (KRX)', 'Seul', 'Corea del Sud', 3, 'ko', ['Co., Ltd.', 'Co., Ltd.', 'Corp.'], 330, 2500, -.1, 'kr', 4, { tec: 2, ind: 1.5, cic: 1.3, fin: .7 }, [I('kospi', 'KOSPI 200', 200, 355, { etf: 1 })]),
  X('tw', 'Borsa di Taiwan', 'Taipei', 'Taiwan', 3, 'zh', ['Co., Ltd.', 'Corp.'], 135, 1000, -.1, 'd4', 4, { tec: 3, fin: 1.5, ind: 1.2 }, [I('tw50', 'Taiwan 50', 50, 22000)]),
  X('sg', 'Borsa di Singapore', 'Singapore', 'Singapore', 3, 'en', ['Ltd.', 'Holdings Ltd.'], 70, 600, -.2, 'a', 4, { fin: 2.2, imm: 2.3 }, [I('sti', 'Straits Times 30', 30, 3300)]),
  X('au', 'Borsa Australiana (ASX)', 'Sydney', 'Australia', 3, 'en', ['Ltd', 'Group Ltd', 'Limited'], 370, 2000, -.1, 'a', 11, { mat: 2.6, fin: 1.7, ene: 1.2, tec: .4 }, [I('asx200', 'S&P/ASX 200', 200, 7800, { etf: 1 }), I('asx50', 'S&P/ASX 50', 50, 7600)]),
  X('br_', 'B3 San Paolo', 'San Paolo', 'Brasile', 4, 'pt', ['S.A.'], 150, 350, -.2, 'a', 12, { mat: 2, ene: 1.8, fin: 1.6, tec: .3 }, [I('ibov', 'Ibovespa', 80, 128000, { etf: 1 })]),
  X('mx', 'Borsa Messicana', 'Città del Messico', 'Messico', 4, 'es', ['S.A.B. de C.V.'], 70, 140, -.3, 'a', 12, { dif: 2, mat: 1.6, tel: 1.8 }, [I('ipc', 'S&P/BMV IPC', 35, 55000)]),
  X('za', 'Borsa di Johannesburg', 'Johannesburg', 'Sudafrica', 4, 'en', ['Ltd', 'Holdings Ltd'], 80, 270, -.3, 'a', 12, { mat: 2.6, fin: 1.6, tel: 1.3 }, [I('j40', 'FTSE/JSE Top 40', 40, 75000)]),
  X('sa', 'Borsa Saudita (Tadawul)', 'Riad', 'Arabia Saudita', 4, 'ar', ['Co.', 'Holding Co.'], 80, 250, -.1, 'a', 4, { ene: 2.6, fin: 2, mat: 1.7, tec: .3 }, [I('tasi', 'Tadawul 30', 30, 12000)])
];
// indici che attraversano più borse
M.XIX = [
  { k: 'spx', n: 'S&P 500', ex: ['ny', 'nq'], top: 500, base: 5300, wt: 'cap', etf: 1, from: 0 },
  { k: 'dji', n: 'Dow Jones 30', ex: ['ny', 'nq'], top: 30, base: 39500, wt: 'px', etf: 1, from: 0 },
  { k: 'csi', n: 'CSI 300', ex: ['sh', 'sz'], top: 300, base: 3600, wt: 'cap', etf: 1, from: 0 },
  { k: 'sx5e', n: 'Euro STOXX 50', ex: ['xe', 'pa', 'mi', 'mc', 'am', 'he', 'br', 'li', 'vi'], top: 50, base: 4900, wt: 'cap', etf: 1, from: 0 },
  { k: 'sxxp', n: 'STOXX Europe 600', ex: ['mi', 'xe', 'pa', 'mc', 'am', 'sw', 'ln', 'st', 'cp', 'he', 'os', 'br', 'li', 'vi', 'at'], top: 600, base: 510, wt: 'cap', etf: 1, from: 0 }
];
// valute: k, nome, simbolo, valore iniziale in euro di 1 unità, unità mostrata nelle quotazioni, volatilità annua %, sensibilità al rischio (>0 si indebolisce nei crolli), deriva annua % (potere d'acquisto), ancoraggio
M.CUR = [
  { k: 'USD', n: 'Dollaro statunitense', s: '$', f0: .92, u: 1, vol: 7, rb: -.10, dr: 0 },
  { k: 'GBP', n: 'Sterlina britannica', s: '£', f0: 1.17, u: 1, vol: 7.5, rb: .08, dr: 0 },
  { k: 'CHF', n: 'Franco svizzero', s: 'CHF ', f0: 1.04, u: 1, vol: 6, rb: -.22, dr: .8 },
  { k: 'JPY', n: 'Yen giapponese', s: '¥', f0: .0062, u: 100, vol: 9.5, rb: -.25, dr: -1 },
  { k: 'CAD', n: 'Dollaro canadese', s: 'C$', f0: .68, u: 1, vol: 6, rb: .12, dr: 0 },
  { k: 'AUD', n: 'Dollaro australiano', s: 'A$', f0: .61, u: 1, vol: 9, rb: .30, dr: 0 },
  { k: 'SEK', n: 'Corona svedese', s: 'kr ', f0: .088, u: 1, vol: 8, rb: .18, dr: 0 },
  { k: 'NOK', n: 'Corona norvegese', s: 'kr ', f0: .086, u: 1, vol: 9, rb: .22, dr: 0 },
  { k: 'DKK', n: 'Corona danese', s: 'kr ', f0: .134, u: 1, vol: 0, rb: 0, dr: 0, peg: 'EUR' },
  { k: 'PLN', n: 'Zloty polacco', s: 'zł ', f0: .23, u: 1, vol: 8.5, rb: .22, dr: 0 },
  { k: 'TRY', n: 'Lira turca', s: '₺', f0: .028, u: 10, vol: 18, rb: .35, dr: -14 },
  { k: 'CNY', n: 'Renminbi cinese', s: 'CN¥', f0: .13, u: 1, vol: 4, rb: .05, dr: 0 },
  { k: 'HKD', n: 'Dollaro di Hong Kong', s: 'HK$', f0: .118, u: 1, vol: 0, rb: 0, dr: 0, peg: 'USD' },
  { k: 'INR', n: 'Rupia indiana', s: '₹', f0: .011, u: 10, vol: 5, rb: .12, dr: -2.5 },
  { k: 'KRW', n: 'Won sudcoreano', s: '₩', f0: .00068, u: 1000, vol: 9, rb: .25, dr: -.5 },
  { k: 'TWD', n: 'Dollaro taiwanese', s: 'NT$', f0: .029, u: 10, vol: 5, rb: .12, dr: 0 },
  { k: 'SGD', n: 'Dollaro di Singapore', s: 'S$', f0: .69, u: 1, vol: 4.5, rb: .05, dr: .3 },
  { k: 'BRL', n: 'Real brasiliano', s: 'R$', f0: .17, u: 1, vol: 15, rb: .35, dr: -4 },
  { k: 'MXN', n: 'Peso messicano', s: 'MX$', f0: .052, u: 10, vol: 12, rb: .32, dr: -1.5 },
  { k: 'ZAR', n: 'Rand sudafricano', s: 'R ', f0: .05, u: 10, vol: 15, rb: .38, dr: -3.5 },
  { k: 'SAR', n: 'Riyal saudita', s: 'SR ', f0: .245, u: 1, vol: 0, rb: 0, dr: 0, peg: 'USD' }
];
M.CUR_BY = {}; M.CUR.forEach((c, i) => { c.i = i; M.CUR_BY[c.k] = i; });
M.NC = M.CUR.length; M.EURI = M.NC; // indice speciale per l'euro
const EXC = { bse: 'INR', kq: 'KRW', tpx: 'TWD', bj: 'CNY', tsv: 'CAD', du: 'EUR', aim: 'GBP', nya: 'USD', egm: 'EUR', mi: 'EUR', xe: 'EUR', pa: 'EUR', mc: 'EUR', am: 'EUR', sw: 'CHF', ln: 'GBP', st: 'SEK', cp: 'DKK', he: 'EUR', os: 'NOK', br: 'EUR', li: 'EUR', vi: 'EUR', at: 'EUR', wa: 'PLN', is: 'TRY', ny: 'USD', nq: 'USD', to: 'CAD', tk: 'JPY', sh: 'CNY', sz: 'CNY', hk: 'HKD', in: 'INR', kr: 'KRW', tw: 'TWD', sg: 'SGD', au: 'AUD', br_: 'BRL', mx: 'MXN', za: 'ZAR', sa: 'SAR' };
for (const e of M.EXCH) { e.cur = EXC[e.k]; e.cu = e.cur === 'EUR' ? M.EURI : M.CUR_BY[e.cur]; }
M.NS = M.EXCH.reduce((a, e) => a + e.cnt, 0);
{ let s = 0; M.EXCH.forEach((e, i) => { e.i = i; e.s0 = s; s += e.cnt; e.s1 = s; }); }
M.EX_BY = {}; M.EXCH.forEach(e => M.EX_BY[e.k] = e);
// elenco piatto degli indici
M.IDX = [];
for (const e of M.EXCH) for (const x of e.ix) M.IDX.push(Object.assign({}, x, { ex: [e.k], cty: e.ct, reg: e.reg }));
for (const x of M.XIX) M.IDX.push(Object.assign({}, x, { cty: x.k === 'spx' || x.k === 'dji' ? 'Stati Uniti' : x.k === 'csi' ? 'Cina' : 'Europa', reg: x.k === 'spx' || x.k === 'dji' ? 2 : x.k === 'csi' ? 3 : 1 }));
M.IDX.forEach((x, i) => { x.i = i; x.exi = x.ex.map(k => M.EX_BY[k].i); x.cu = M.EXCH[x.exi[0]].cu; x.cur = M.EXCH[x.exi[0]].cur; });
M.RANGE = {}; { let a = 0; for (const [k, n] of [['S', M.NS], ['C', 100], ['X', 100], ['B', 900], ['I', 100], ['Y', 30], ['E', 200], ['F', 100], ['U', 100], ['P', 100], ['Z', 140], ['Z2', 70], ['G', 600], ['Z3', 120], ['Z4', 100], ['Z5', 1000], ['Z6', 1800]]) { M.RANGE[k] = [a, a + n]; a += n; } M.NG = a; }
M.cls = function (g) { const R = M.RANGE; if (g >= R.X[0] + 60 && g < R.X[1]) return 'b'; /* posti 60-99 dell'intervallo cripto: obbligazioni del giocatore */ if ((R.Z7 && g >= R.Z7[0]) || (R.Z8 && g >= R.Z8[0])) return 'e'; if (g >= R.Z6[0]) return 'm'; if (g >= R.Z5[0]) return 'e'; if (g >= R.Z4[0]) return 'm'; if (g >= R.Z3[0]) return 'e'; if (g >= R.G[0]) return 'b'; return g < R.S[1] ? 's' : g < R.C[1] ? 'c' : g < R.X[1] ? 'x' : g < R.B[1] ? 'b' : g < R.I[1] ? 'i' : g < R.Y[1] ? 'y' : g < R.E[1] ? 'e' : g < R.F[1] ? 'm' : g < R.U[1] ? 'u' : g < R.P[1] ? 'p' : g < R.Z[1] ? 'e' : 'm'; };
M.bg = function (k) { return k < 900 ? M.RANGE.B[0] + k : M.RANGE.G[0] + k - 900; };
M.bi = function (g) { return g >= M.RANGE.G[0] ? 900 + g - M.RANGE.G[0] : g - M.RANGE.B[0]; };
M.exOf = function (g) { if (g < 0 || g >= M.NS) return null; let lo = 0, hi = M.EXCH.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (M.EXCH[m].s0 <= g) lo = m; else hi = m - 1; } return M.EXCH[lo]; };


// calibrazione per borsa: quota di capitalizzazione mondiale (%), PE e rendimento da dividendo obiettivo (%), valori di partenza misurati,
// premio di crescita locale (% annuo) per compensare svalutazione e volatilità delle valute emergenti
M.EXV = { mi: [.7, 14, 4.5, 21, 3.8, 0], xe: [1.9, 16, 3.0, 23, 3.4, 0], pa: [2.7, 16, 3.3, 21, 2.9, 0], mc: [.8, 13, 4.2, 21, 3.3, 0], am: [1.0, 20, 2.5, 22, 2.9, 0], sw: [1.9, 20, 3.3, 19, 3.5, 0], ln: [2.9, 14.5, 3.8, 21, 3.6, 0], st: [.85, 17, 3.0, 18, 3.6, .3], cp: [.6, 21, 2.0, 22, 2.9, 0], he: [.25, 16, 4.5, 20, 3.3, 0], os: [.35, 12, 4.5, 21, 3.3, .8], br: [.3, 15, 3.3, 20, 3.5, 0], li: [.1, 15, 4.0, 17, 3.5, 0], vi: [.15, 11, 3.5, 19, 3.1, 0], at: [.1, 11, 3.5, 21, 2.8, 0], wa: [.2, 10, 4.5, 19, 4.5, 3], is: [.25, 7, 3.5, 18, 5.3, 5],
  ny: [24, 22, 1.5, 21, 3.4, 0], nq: [25, 29, .8, 23, 2.5, 0], to: [2.8, 17, 3.2, 20, 3.5, 0], tk: [5.4, 16, 2.3, 22, 2.9, 0], sh: [5.5, 13, 2.4, 22, 3.1, .5], sz: [3.8, 24, 1.4, 24, 2.5, .5], hk: [4.0, 11.5, 3.2, 22, 3.1, 0], in: [4.3, 23, 1.3, 20, 4.6, 3.5], kr: [1.7, 12, 2.0, 22, 2.7, 1.5], tw: [2.2, 18, 2.8, 24, 2.6, 0], sg: [.45, 14, 4.2, 21, 3.4, 0], au: [1.5, 19, 4.0, 21, 3.7, 1], br_: [.85, 9, 5.5, 19, 4.5, 4], mx: [.4, 14, 3.5, 20, 6.3, 3.5], za: [.5, 11, 4.5, 18, 5.1, 4], sa: [2.3, 18, 3.5, 17, 5.7, 2] };
{ let tot = 0; for (const e of M.EXCH) tot += M.EXV[e.k][0]; M.WORLD_CAP = 9.5e7; /* milioni di euro */
  for (const e of M.EXCH) { const v = M.EXV[e.k]; e.capT = v[0] / tot * M.WORLD_CAP; e.pem = v[1] / v[3]; e.pym = (v[2] / v[4]) * e.pem; e.gx = (-(M.CUR[e.cu === M.EURI ? 0 : e.cu] ? (e.cu === M.EURI ? 0 : M.CUR[e.cu].dr) : 0) * .85 + v[5] - 2.6) / 100; } }

/* ---------- nomi con sapore locale ---------- */
// o = attacchi, v = vocali, c = code, suf = desinenze tipiche, pre = prefissi/toponimi tipici
const SY = {
  it: { o: ['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'tr', 'pr', 'gr', 'cr', 'fr'], v: ['a', 'e', 'i', 'o', 'u'], c: ['', '', '', '', 'n', 'r', 'l', 's'], suf: ['ini', 'etti', 'ani', 'oni', 'ara', 'ona', 'ino', 'ello', 'ardi', 'ucci', 'ale', 'ente', 'ata', 'ia', 'ola', 'esi', 'ano', 'ico'], pre: ['Monte', 'Val', 'Porto', 'San', 'Villa', 'Terre', 'Casa', 'Alta', 'Nuova', 'Santa'] },
  de: { o: ['k', 'h', 'w', 'sch', 'v', 'd', 'br', 'gr', 'st', 'fr', 'm', 'n', 'l', 'r', 'b', 't', 'kr', 'sp'], v: ['a', 'e', 'o', 'i', 'u', 'ei', 'au', 'ö', 'ü'], c: ['n', 'r', 's', 't', 'l', 'ch', 'm', 'nd', 'rt', 'ss', 'ck'], suf: ['mann', 'berg', 'stein', 'hof', 'bach', 'feld', 'burg', 'hagen', 'wald', 'kamp', 'haus', 'ner', 'ler', 'ing', 'er', 'sen', 'heim', 'dorf'], pre: ['Nord', 'Süd', 'Rhein', 'Alpen', 'Bayern', 'Hansa', 'Neu', 'Ober', 'Saxo'] },
  fr: { o: ['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'ch', 'br', 'pl', 'tr', 'gr'], v: ['a', 'e', 'i', 'o', 'u', 'ou', 'ai', 'oi', 'é'], c: ['', '', 'n', 'r', 't', 'l', 's'], suf: ['ard', 'eau', 'ier', 'ot', 'in', 'et', 'ac', 'ois', 'ault', 'y', 'elle', 'on', 'ont', 'ine', 'ais', 'ère'], pre: ['Saint', 'Val de', 'Grand', 'Bel', 'Haute', 'Mont', 'Nouvelle', 'Port', 'Loire', 'Rhône'] },
  es: { o: ['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'gr', 'tr', 'cr'], v: ['a', 'e', 'i', 'o', 'u'], c: ['', '', '', 'n', 'r', 's', 'l'], suf: ['ez', 'ado', 'ero', 'illo', 'ana', 'ales', 'ón', 'ia', 'oso', 'ara', 'ita', 'eda', 'ino', 'anes'], pre: ['San', 'Villa', 'Nueva', 'Costa', 'Sierra', 'Gran', 'Rio', 'Puerto', 'Castilla', 'Ibérica'] },
  pt: { o: ['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'gr', 'lh', 'nh'], v: ['a', 'e', 'i', 'o', 'u'], c: ['', '', '', 'n', 'r', 's', 'l', 'm'], suf: ['eira', 'inho', 'ão', 'ense', 'ada', 'ares', 'ões', 'ia', 'ento', 'ora', 'ança', 'ela', 'eiro', 'ana'], pre: ['São', 'Vila', 'Nova', 'Costa', 'Serra', 'Grão', 'Rio', 'Porto', 'Alto', 'Atlântica'] },
  en: { o: ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'st', 'tr', 'cl', 'br', 'th', 'wh', 'sh', 'pr', 'gl'], v: ['a', 'e', 'i', 'o', 'u', 'ea', 'oo', 'ay'], c: ['', 'n', 'r', 'x', 'm', 'l', 't', 's', 'k', 'rd'], suf: ['ton', 'ford', 'field', 'wood', 'well', 'ley', 'worth', 'ham', 'son', 'man', 'ing', 'by', 'stone', 'ridge', 'dale', 'ward', 'more', 'wick', 'mont', 'view', 'point', 'gate', 'er', 'ex', 'ora', 'ix'], pre: [] },
  nl: { o: ['b', 'd', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'sch', 'br', 'kr', 'st'], v: ['a', 'e', 'i', 'o', 'u', 'aa', 'oo', 'ui', 'ij', 'ee'], c: ['n', 'r', 's', 't', 'l', 'k', 'm', 'nd'], suf: ['en', 'dijk', 'hoven', 'man', 'meer', 'veld', 'berg', 'maker', 'sma', 'huis', 'laan', 'stra', 'dam', 'burg'], pre: ['Van', 'De', 'Noord', 'Zuid', 'Oranje', 'Rijn', 'Hollandse', 'Nieuw'] },
  sv: { o: ['b', 'd', 'f', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'sk', 'st', 'kr', 'fj'], v: ['a', 'e', 'i', 'o', 'u', 'å', 'ä', 'ö', 'y'], c: ['n', 'r', 's', 'l', 'm', 'k', 'd', 'ng'], suf: ['sson', 'berg', 'ström', 'lund', 'gren', 'dahl', 'holm', 'fors', 'ström', 'vik', 'by', 'ssons', 'kvist', 'stad'], pre: ['Nord', 'Svea', 'Göta', 'Skåne', 'Stora', 'Norr', 'Sydsvenska', 'Östra'] },
  da: { o: ['b', 'd', 'f', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'sk', 'st', 'kr'], v: ['a', 'e', 'i', 'o', 'u', 'å', 'æ', 'ø', 'y'], c: ['n', 'r', 's', 'l', 'm', 'k', 'd', 'g'], suf: ['sen', 'gaard', 'holm', 'strup', 'borg', 'lund', 'by', 'rup', 'dal', 'bæk', 'skov', 'høj'], pre: ['Nord', 'Dansk', 'Jysk', 'Fyn', 'Øresund', 'Stor', 'Kong', 'Nye'] },
  fi: { o: ['h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'kr', 'pr', 'st', 'tr'], v: ['a', 'e', 'i', 'o', 'u', 'ä', 'ö', 'y', 'aa', 'uo', 'ie'], c: ['', 'n', 'l', 'r', 's', 't', 'k', 'nn', 'kk'], suf: ['nen', 'la', 'ma', 'kko', 'ri', 'ola', 'vaara', 'mäki', 'järvi', 'talo', 'lainen', 'ranta', 'salo', 'niemi'], pre: ['Suomen', 'Pohjola', 'Itä', 'Länsi', 'Kaakkois', 'Uusi', 'Etelä', 'Savon'] },
  no: { o: ['b', 'd', 'f', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'sk', 'st', 'kr', 'fj'], v: ['a', 'e', 'i', 'o', 'u', 'å', 'æ', 'ø', 'y'], c: ['n', 'r', 's', 'l', 'm', 'k', 'd', 'g'], suf: ['sen', 'vik', 'fjord', 'dal', 'stad', 'heim', 'by', 'nes', 'berg', 'land', 'haug', 'rud'], pre: ['Nord', 'Norsk', 'Vest', 'Fjord', 'Stor', 'Sør', 'Nye', 'Kongsberg'] },
  pl: { o: ['b', 'd', 'g', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w', 'z', 'cz', 'sz', 'br', 'kr', 'st', 'pr'], v: ['a', 'e', 'i', 'o', 'u', 'y', 'ó'], c: ['', 'n', 'r', 'k', 'l', 'm', 'ł'], suf: ['ski', 'wicz', 'czyk', 'ak', 'owski', 'ów', 'ice', 'in', 'ek', 'ska', 'owo', 'ewicz', 'arz', 'any'], pre: ['Polska', 'Mazowiecka', 'Śląska', 'Wielkopolska', 'Nowa', 'Baltycka', 'Tatra', 'Wisła'] },
  tr: { o: ['b', 'd', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'y', 'z', 'ç', 'ş', 'kr', 'tr'], v: ['a', 'e', 'i', 'o', 'u', 'ı', 'ü', 'ö'], c: ['', 'n', 'r', 'k', 'l', 'm', 'z', 't'], suf: ['oğlu', 'soy', 'er', 'tan', 'kaya', 'doğan', 'yıldız', 'tepe', 'lar', 'ay', 'han', 'gül', 'can', 'bey'], pre: ['Anadolu', 'Türk', 'Ege', 'Marmara', 'Karadeniz', 'Boğaziçi', 'Doğu', 'Yeni'] },
  el: { o: ['k', 'p', 't', 'm', 'n', 'l', 'r', 's', 'v', 'g', 'd', 'th', 'ch', 'ps', 'tr', 'pr', 'st'], v: ['a', 'e', 'i', 'o', 'u', 'ia', 'io'], c: ['', 'n', 's', 'r', 'l', 'k'], suf: ['opoulos', 'idis', 'akis', 'atos', 'ou', 'as', 'is', 'ikos', 'eas', 'andros', 'ellis', 'aris'], pre: ['Hellenic', 'Aegean', 'Attiki', 'Olympia', 'Ionian', 'Thessaloniki', 'Kriti', 'Mediterranean'] },
  ja: { o: ['k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'sh', 'ch', 'z', 'j', 'w'], v: ['a', 'i', 'u', 'e', 'o'], c: ['', '', '', 'n'], suf: ['moto', 'shita', 'da', 'ta', 'mura', 'zawa', 'gawa', 'hara', 'no', 'kawa', 'yama', 'saki', 'bayashi', 'ya', 'ra'], pre: ['Nippon', 'Tokai', 'Asahi', 'Fuji', 'Sakura', 'Kita', 'Nishi', 'Higashi', 'Minami', 'Taiyo', 'Hoshi', 'Mitsu'] },
  zh: { o: ['zh', 'x', 'q', 'l', 'h', 'j', 'sh', 'w', 't', 'y', 'ch', 'g', 'f', 'd', 'z', 'm'], v: ['a', 'i', 'u', 'e', 'o', 'ao', 'ei', 'ua', 'ong', 'ang', 'eng', 'ian'], c: ['', 'n', 'ng'], suf: ['hua', 'xin', 'tian', 'jin', 'hai', 'yong', 'guang', 'hong', 'long', 'sheng', 'tai', 'feng', 'rui', 'heng', 'da', 'yuan', 'fu', 'kang', 'yi', 'chang', 'wei'], pre: ['Zhong', 'Hua', 'Dong', 'Xin', 'Tian', 'Jin', 'Hai', 'Yong', 'Guang', 'Hong', 'Da', 'Bei', 'Nan', 'Yu', 'Sheng'] },
  ko: { o: ['k', 's', 'h', 'j', 'd', 'b', 'm', 'n', 'g', 'ch', 'y'], v: ['a', 'e', 'i', 'o', 'u', 'eo', 'ae', 'eu'], c: ['', '', 'n', 'ng', 'm'], suf: ['han', 'sung', 'jin', 'hyun', 'kyung', 'dong', 'young', 'il', 'woo', 'seo', 'mirae', 'shin', 'tae', 'yang', 'gwang', 'bo'], pre: ['Dae', 'Han', 'Sam', 'Sung', 'Kum', 'Hana', 'Pung', 'Dong', 'Young', 'Shin', 'Mirae', 'Hyun'] },
  in: { o: ['b', 'c', 'd', 'g', 'j', 'k', 'm', 'n', 'p', 'r', 's', 't', 'v', 'bh', 'sh', 'ch', 'dh', 'kr', 'pr'], v: ['a', 'i', 'u', 'e', 'o', 'aa'], c: ['', '', 'n', 'r', 'l', 'sh', 't', 'm'], suf: ['ya', 'esh', 'an', 'ant', 'ika', 'ti', 'la', 'ha', 'ar', 'dhan', 'sagar', 'vardhan', 'ara', 'endra', 'pati', 'kumar'], pre: ['Bharat', 'Hindustan', 'Indo', 'Sri', 'Jai', 'Maha', 'Vijay', 'Deccan', 'Ganga', 'Surya', 'Aditya', 'Ram'] },
  ar: { o: ['m', 'h', 's', 'k', 'f', 'n', 'r', 't', 'w', 'b', 'd', 'sh', 'kh', 'j', 'z'], v: ['a', 'i', 'u', 'aa', 'ou'], c: ['n', 'r', 'm', 'd', 'h', 'l', 'f', 'q'], suf: ['an', 'ah', 'ir', 'oun', 'iyah', 'ar', 'id', 'im', 'ani', 'awi'], pre: ['Al', 'Al', 'Al', 'Saudi', 'Arabian', 'Gulf', 'Riyadh', 'Najd', 'Red Sea', 'Tuwaiq', 'Yamama'] }
};
const WDS = {
  it: 'Tecnologie,Digitale,Sistemi,Software|Banca,Finanziaria,Assicurazioni,Capital|Pharma,Biotech,Sanità,Diagnostica|Energia,Petroli,Gas,Rinnovabili|Moda,Auto,Viaggi,Lusso|Alimentari,Bevande,Distribuzione,Igiene|Industrie,Meccanica,Impianti,Aerospazio,Difesa,Costruzioni,Ingegneria,Logistica,Aerolinee,Ferrovie,Trasporti,Macchine|Metalli,Chimica,Acciaierie,Carta|Acqua,Reti,Servizi,Ambiente|Immobiliare,Property,Edilizia,Terreni|Telecomunicazioni,Media,Editoriale,Telecom',
  en: 'Technologies,Systems,Software,Semiconductor|Bancorp,Financial,Insurance,Capital|Pharmaceuticals,Biosciences,Health,Therapeutics|Energy,Petroleum,Oil & Gas,Renewables|Retail,Motors,Brands,Travel|Foods,Beverages,Consumer Products,Stores|Industries,Machinery,Systems,Aerospace,Defense,Construction,Engineering,Logistics,Airlines,Railways,Transport,Shipping|Metals,Chemicals,Mining,Paper|Utilities,Water,Power,Gas Networks|Properties,Realty,Land,REIT|Communications,Media,Wireless,Telecom',
  de: 'Technik,Systeme,Software,Elektronik|Bank,Versicherung,Finanz,Kapital|Pharma,Medizin,Biotech,Diagnostik|Energie,Öl,Gas,Erneuerbare|Mode,Automobile,Reisen,Luxus|Lebensmittel,Getränke,Handel,Hygiene|Industrie,Maschinenbau,Anlagenbau,Luftfahrt,Verteidigung,Bau,Ingenieurbüro,Logistik,Fluglinien,Eisenbahn,Verkehr,Schifffahrt|Metall,Chemie,Stahl,Papier|Wasser,Netze,Versorgung,Umwelt|Immobilien,Wohnbau,Gewerbe,Grundbesitz|Telekom,Medien,Verlag,Kommunikation',
  fr: 'Technologies,Systèmes,Numérique,Logiciels|Banque,Assurances,Finance,Capital|Pharma,Santé,Biotech,Diagnostic|Énergie,Pétrole,Gaz,Renouvelables|Mode,Automobile,Voyages,Luxe|Alimentaire,Boissons,Distribution,Hygiène|Industries,Mécanique,Équipements,Aérospatiale,Défense,Construction,Ingénierie,Logistique,Compagnie aérienne,Ferroviaire,Transports,Maritime|Métaux,Chimie,Aciéries,Papier|Eaux,Réseaux,Services,Environnement|Immobilier,Foncière,Résidences,Patrimoine|Télécom,Médias,Édition,Communication',
  es: 'Tecnología,Sistemas,Digital,Software|Banco,Seguros,Financiera,Capital|Farma,Salud,Biotech,Diagnóstica|Energía,Petróleo,Gas,Renovables|Moda,Automoción,Viajes,Lujo|Alimentación,Bebidas,Distribución,Higiene|Industrias,Mecánica,Equipos,Aeroespacial,Defensa,Construcciones,Ingeniería,Logística,Aerolíneas,Ferrocarriles,Transportes,Navieras|Metales,Química,Siderúrgica,Papel|Aguas,Redes,Servicios,Medio Ambiente|Inmobiliaria,Propiedades,Promociones,Suelo|Telecomunicaciones,Medios,Editorial,Telecom',
  pt: 'Tecnologia,Sistemas,Digital,Software|Banco,Seguros,Financeira,Capital|Farma,Saúde,Biotech,Diagnóstica|Energia,Petróleo,Gás,Renováveis|Moda,Automóveis,Viagens,Luxo|Alimentos,Bebidas,Distribuição,Higiene|Indústrias,Mecânica,Equipamentos,Aeroespacial,Defesa,Construções,Engenharia,Logística,Companhia aérea,Ferrovias,Transportes,Navegação|Metais,Química,Siderúrgica,Papel|Águas,Redes,Serviços,Ambiente|Imobiliária,Propriedades,Empreendimentos,Terrenos|Telecomunicações,Media,Editora,Telecom',
  nl: 'Techniek,Systemen,Software,Elektronica|Bank,Verzekeringen,Financiën,Kapitaal|Farma,Zorg,Biotech,Diagnostiek|Energie,Olie,Gas,Duurzaam|Mode,Automotive,Reizen,Luxe|Voeding,Dranken,Handel,Hygiëne|Industrie,Machinebouw,Installaties,Luchtvaart,Defensie,Bouw,Ingenieursbureau,Logistiek,Luchtvaartmaatschappij,Spoorwegen,Transport,Scheepvaart|Metaal,Chemie,Staal,Papier|Water,Netwerken,Nutsbedrijven,Milieu|Vastgoed,Woningen,Kantoren,Grond|Telecom,Media,Uitgeverij,Communicatie',
  sv: 'Teknik,System,Programvara,Elektronik|Bank,Försäkring,Finans,Kapital|Läkemedel,Vård,Bioteknik,Diagnostik|Energi,Olja,Gas,Förnybar|Mode,Bil,Resor,Lyx|Livsmedel,Dryck,Handel,Hygien|Industri,Maskin,Bygg,Logistik|Metall,Kemi,Stål,Papper|Vatten,Nät,Kraft,Miljö|Fastigheter,Bostäder,Lokaler,Mark|Telekom,Media,Förlag,Kommunikation',
  da: 'Teknik,Systemer,Software,Elektronik|Bank,Forsikring,Finans,Kapital|Medicin,Sundhed,Bioteknologi,Diagnostik|Energi,Olie,Gas,Vedvarende|Mode,Bil,Rejser,Luksus|Fødevarer,Drikkevarer,Handel,Hygiejne|Industri,Maskiner,Byg,Logistik|Metal,Kemi,Stål,Papir|Vand,Net,Forsyning,Miljø|Ejendomme,Bolig,Erhverv,Grunde|Tele,Medier,Forlag,Kommunikation',
  fi: 'Teknologia,Järjestelmät,Ohjelmisto,Elektroniikka|Pankki,Vakuutus,Rahoitus,Pääoma|Lääke,Terveys,Bioteknologia,Diagnostiikka|Energia,Öljy,Kaasu,Uusiutuva|Muoti,Auto,Matkailu,Ylellisyys|Ruoka,Juoma,Kauppa,Hygienia|Teollisuus,Konepaja,Rakennus,Logistiikka|Metalli,Kemia,Teräs,Paperi|Vesi,Verkko,Voima,Ympäristö|Kiinteistöt,Asunnot,Toimitilat,Maa|Tele,Media,Kustannus,Viestintä',
  no: 'Teknologi,Systemer,Programvare,Elektronikk|Bank,Forsikring,Finans,Kapital|Legemidler,Helse,Bioteknologi,Diagnostikk|Energi,Olje,Gass,Fornybar|Mote,Bil,Reiser,Luksus|Mat,Drikke,Handel,Hygiene|Industri,Maskin,Bygg,Logistikk|Metall,Kjemi,Stål,Papir|Vann,Nett,Kraft,Miljø|Eiendom,Bolig,Næringsbygg,Tomter|Telekom,Media,Forlag,Kommunikasjon',
  pl: 'Technologie,Systemy,Oprogramowanie,Elektronika|Bank,Ubezpieczenia,Finanse,Kapitał|Farmacja,Zdrowie,Biotechnologia,Diagnostyka|Energia,Nafta,Gaz,Odnawialne|Moda,Motoryzacja,Turystyka,Luksus|Spożywcze,Napoje,Handel,Higiena|Przemysł,Maszyny,Budownictwo,Logistyka|Metale,Chemia,Stal,Papier|Wodociągi,Sieci,Usługi,Środowisko|Nieruchomości,Mieszkania,Biura,Grunty|Telekom,Media,Wydawnictwo,Komunikacja',
  tr: 'Teknoloji,Sistemler,Yazılım,Elektronik|Bankası,Sigorta,Finans,Sermaye|İlaç,Sağlık,Biyoteknoloji,Teşhis|Enerji,Petrol,Gaz,Yenilenebilir|Moda,Otomotiv,Turizm,Lüks|Gıda,İçecek,Ticaret,Hijyen|Sanayi,Makine,İnşaat,Lojistik|Metal,Kimya,Çelik,Kağıt|Su,Şebeke,Hizmetler,Çevre|Gayrimenkul,Konut,Ofis,Arsa|Telekom,Medya,Yayıncılık,İletişim',
  el: 'Technologia,Systimata,Logismiko,Ilektronika|Trapeza,Asfalistiki,Chrimatodotiki,Ependyseis|Farmaka,Ygeia,Viotechnologia,Diagnostika|Energeia,Petrelaia,Aerio,Ananeosimes|Moda,Aftokinita,Taxidia,Luxury|Trofima,Pota,Emporio,Ygieini|Viomichania,Michanimata,Kataskeves,Logistiki|Metalla,Chimika,Chalyvourgia,Xartiki|Ydreftika,Diktya,Ypiresies,Perivallon|Akinita,Katoikies,Grafeia,Gi|Tilepikoinonies,Media,Ekdotiki,Epikoinonia',
  ja: 'Gijutsu,Denshi,Systems,Soft|Ginko,Hoken,Financial,Shoken|Seiyaku,Iryo,Bio,Shindan|Enerugi,Sekiyu,Gas,Saisei Energy|Shoji,Jidosha,Ryoko,Fashion|Shokuhin,Inryo,Ryutsu,Seikatsu|Kogyo,Kikai,Kensetsu,Butsuryu|Kinzoku,Kagaku,Seiko,Seishi|Suido,Dengyo,Kankyo,Service|Fudosan,Jutaku,Office,Tochi|Tsushin,Mobile,Media,Hikari',
  zh: 'Technology,Electronics,Software,Semiconductor|Bank,Insurance,Securities,Capital|Pharmaceutical,Biotech,Healthcare,Medical|Energy,Petroleum,Gas,New Energy|Retail,Automobile,Tourism,Luxury|Food,Beverage,Dairy,Supermarket|Industrial,Machinery,Construction,Logistics|Metals,Chemical,Steel,Mining|Water,Power Grid,Environmental,Utilities|Real Estate,Land,Properties,Development|Telecom,Media,Communications,Culture',
  ko: 'Technology,Electronics,Display,Semiconductor|Bank,Insurance,Securities,Financial|Pharm,Bio,Healthcare,Medical|Energy,Petrochemical,Gas,Solar|Motors,Retail,Travel,Fashion|Foods,Beverage,Mart,Cosmetics|Heavy Industries,Machinery,Engineering,Shipbuilding|Steel,Chemical,Materials,Paper|Power,Water,City Gas,Environment|Development,Properties,Land,Construction|Telecom,Media,Broadcasting,Games',
  in: 'Infotech,Systems,Software,Digital|Bank,Finance,Insurance,Capital|Pharma,Laboratories,Healthcare,Biotech|Power,Petroleum,Energy,Renewables|Motors,Retail,Textiles,Hotels|Foods,Consumer,Beverages,Agro|Engineering,Infra,Industries,Logistics|Steel,Chemicals,Cement,Metals|Power Grid,Water,Utilities,Gas|Realty,Developers,Estates,Housing|Telecom,Media,Communications,Broadband',
  ar: 'Technology,Systems,Software,Digital|Bank,Insurance,Finance,Investment|Pharmaceutical,Medical,Healthcare,Laboratories|Petrochemical,Petroleum,Energy,Gas|Retail,Motors,Tourism,Luxury|Food,Beverages,Dairy,Agriculture|Industries,Contracting,Engineering,Logistics|Cement,Chemicals,Steel,Mining|Water,Electricity,Utilities,Environment|Real Estate,Properties,Development,Land|Telecom,Media,Communications,Publishing'
};

const SUBR = [
  [[3, /semicond/], [2, /soft|logic|programv|oprogram|ohjelm|yaz.l.m|logism|numeri|digit/], [0, /electr|elektr|ilektr|denshi|display|hardware/]],
  [[2, /assic|insur|versich|assur|seguro|verzeker|forsik|forsak|vakuut|ubezp|sigorta|asfal|^hoken$/], [0, /ban|trapez|ginko|banco|pankki/], [3, /capita|kapita|paaoma|sermaye|invest|ependys|securit|shoken|inversi/]],
  [[1, /bio|viotech|biyo/], [3, /diagn|teshis|shindan|laborat|therap|medical|medizin/], [0, /pharm|farm|medicin|lakemed|laake|legemid|ilac|seiyaku/]],
  [[3, /renew|rinnov|erneuer|renouv|renov|duurzaam|fornybar|vedvar|uusiut|odnawial|yenilen|ananeos|saisei|solar/], [2, /oil & gas|gas|gaz|gass|kaasu|aerio/], [1, /petrol|petroch|olie|olje|olja|oljy|^oel$|^ol$|nafta|sekiyu|petrelaia|olio/]],
  [[1, /auto|motor|^bil$|otomotiv|jidosha|aftokin/], [3, /viagg|travel|reis|reiz|voyage|viaje|viage|resa|resor|rejs|matka|turyst|turizm|taxidi|ryoko|tourism|hotel/], [2, /mode|moda|mote|muoti|lyx|luxu|luxe|lujo|luxo|lusso|luksus|ylellis|luks|fashion|brand|textile/]],
  [[1, /beverag|bevand|getrank|boisson|bebida|dranken|dryck|drikke|juoma|napoje|icecek|^pota$|inryo/], [2, /hyg|hijyen|igien|higien|ygiein|seikatsu|cosmetic|consumer/], [3, /distrib|handel|stores|kauppa|ticaret|emporio|ryutsu|supermarket|mart/]],
  [[0, /mach|maschin|mecc|mecan|maskin|konepaja|maszyn|makine|michanim|kikai/], [1, /aerosp|aeroesp|aerospatial|luftfahrt|luchtvaart$|difesa|defen|verteidig|defens|defesa|^defense$/], [2, /logist|butsuryu|lojist|shipbuild|shipping|aerolin|airline|fluglin|aerien|ferrov|railw|eisenbahn|spoorweg|ferrocarr|navier|maritim|schifffahrt|scheepvaart|navegac|^transport|^trasport|^verkehr|luchtvaartmaatschappij|compagnie aerienne|companhia aerea/], [3, /^bau$|costru|constru|bouw|bygg|^byg$|rakenn|budown|insaat|kataskev|kensetsu|engineer|infra|contract|ingegn|ingenier|ingenieur/]],
  [[1, /chem|chim|quim|kemi|kjemi|chemia|kimya|kagaku|chimika/], [3, /paper|carta|papier|papel|papir|papper|kag.t|xartiki|seishi/], [2, /mining|cement|material/]],
  [[3, /power grid|city gas|gas|^net$|^nat$|nett|verkko|sieci|sebeke|diktya|reti|redes|reseaux|netze|netwerk/], [1, /water|acqua|wasser|eaux|aguas|vatten|^vand$|vesi|^vann$|wodoc|^su$|ydreftika|suido/], [2, /power|electric|kraft|voima|dengyo/]],
  [[1, /wohn|resid|bolig|bostad|asunn|mieszk|konut|katoik|jutaku|housing|woning/], [0, /gewerbe|kantoor|lokaler|erhverv|toimitil|naeringsbygg|biura|ofis|grafeia|office|commerc|^kantoren$/], [2, /land|terren|suelo|grund|grond|^mark$|^maa$|tomter|grunt|arsa|^gi$|tochi|promoc|empreend|development|developers|construction|edilizia/]],
  [[2, /wireless|mobile/], [1, /media|medien|medier|medios|medias|medya|editor|verlag|forlag|edition|kustannus|wydawn|yay.n|ekdotiki|uitgever|publishing|culture|broadcast|games/], [3, /telecom|^tele$|tilepik|tsushin|broadband|hikari|telekom/]]
];
const SUBD = [1, 1, 2, 0, 0, 0, 0, 0, 0, 3, 0];
M.subOf = function (sec, word) { const w = String(word || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); for (const [k, re] of SUBR[sec]) if (re.test(w)) return k; return SUBD[sec]; };
/* ext 45: riequilibrio dei micro-settori. Moltiplicatori di probabilità per sottosettore (stesso numero di estrazioni dell'rng di prima: cambiano solo le parole scelte) */
const SUBMUL = [[1.45, .55, 1.3, 1.35], [.35, 1.9, 2.1, 2.2], [1, 1, 1, 1], [1, 1, 1, 1.6], [1.3, 1, 1, 1], [1, 1, 1, 1], [.67, 4, .78, 1], [.75, 1.3, 1.3, 1.2], [.6, 2, 1.5, 1], [8, 9, 1, .4], [1, 1, 5, .9]];
/* ext 46: quote dei micro-settori sul totale del settore (per numero di società), tradotte dai pesi GICS MSCI ACWI. Peso per parola = quota / n. parole del sottosettore */
M.SUBT46 = [[33, 15, 30, 22], [40, 18, 24, 18], [36, 16, 22, 26], [22, 22, 46, 10], [32, 22, 20, 26], [38, 18, 20, 24], [36, 10, 28, 26], [24, 36, 28, 12], [22, 8, 58, 12], [20, 15, 30, 35], [22, 30, 12, 36]];
M.FB46 = [[['Electronics', 'Hardware'], ['Systems', 'Consulting'], ['Software'], ['Semiconductor']], [['Bank'], ['Financial', 'Finance'], ['Insurance'], ['Capital']], [['Pharma'], ['Biotech'], ['Health'], ['Diagnostics']], [['Energy'], ['Petroleum'], ['Oil & Gas'], ['Renewables']], [['Retail'], ['Motors'], ['Brands'], ['Travel']], [['Foods'], ['Beverages'], ['Consumer Products'], ['Stores']], [['Machinery'], ['Defense', 'Aerospace'], ['Logistics'], ['Engineering', 'Construction']], [['Metals'], ['Chemicals'], ['Mining'], ['Paper']], [['Utilities'], ['Water'], ['Power'], ['Gas Networks']], [['Offices', 'Commercial'], ['Residential'], ['Land'], ['REIT']], [['Communications'], ['Media'], ['Wireless'], ['Telecom']]];
M.pickWordW46 = function (r, L, sec, lang) { const T = M.SUBT46[sec]; let u = r.u() * 100, k = 0; for (; k < 3; k++) { if (u < T[k]) break; u -= T[k]; } let C = L.filter(x => M.subOf(sec, x) === k); if (!C.length) C = M.FB46[sec][k]; return C[Math.min(C.length - 1, Math.floor(u / T[k] * C.length))]; };
M.pickWordW = function (r, L, sec, lang) { if (M._nv46) return M.pickWordW46(r, L, sec, lang); const m = SUBMUL[sec] || [1, 1, 1, 1]; let t = 0; const w = L.map(x => { const v = m[M.subOf(sec, x)] || 1; t += v; return v; }); let u = r.u() * t; for (let i = 0; i < L.length; i++) { if (u < w[i]) return L[i]; u -= w[i]; } return L[L.length - 1]; };
const WD = {}; for (const k in WDS) WD[k] = WDS[k].split('|').map(s => s.split(',')); M._WD = WD;
// prefissi per le borse di lingua inglese e mix linguistici
const PFX = { ny: ['American', 'United', 'National', 'First', 'Pacific', 'Atlantic', 'Liberty', 'Summit', 'Pioneer', 'Heritage', 'Continental', 'Frontier'], nq: ['Digital', 'Quantum', 'Nova', 'Vertex', 'Apex', 'Cloud', 'Bright', 'Next'], ln: ['British', 'Royal', 'Northern', 'Thames', 'Albion', 'Anglo', 'Caledonian', 'Sterling', 'Wessex', 'Mercia'], to: ['Canadian', 'Northern', 'Maple', 'Great Lakes', 'Laurentian', 'Prairie', 'Pacific', 'Rocky Mountain'], au: ['Australian', 'Southern', 'Pacific', 'Outback', 'Great Southern', 'Coral', 'Tasman', 'Murray'], sg: ['Singapore', 'Straits', 'Asia', 'Pacific', 'Orchid', 'Merlion'], hk: ['Hong Kong', 'Pearl River', 'Victoria', 'Kowloon', 'China', 'Oriental'], za: ['South African', 'Cape', 'Rand', 'Springbok', 'Kalahari', 'Highveld', 'Karoo'] };
const MIX = { sg: [['en', .6, 'Ltd.'], ['zh', .4, 'Holdings Ltd.']], to: [['en', .88, 'Inc.'], ['fr', .12, 'Inc.']], sw: [['de', .62, 'AG'], ['fr', .26, 'SA'], ['it', .12, 'SA']], br: [['fr', .5, 'S.A.'], ['nl', .5, 'N.V.']] };
const XLANG = { am: 'nl', st: 'sv', cp: 'da', he: 'fi', os: 'no', wa: 'pl', is: 'tr', at: 'el', vi: 'de' };
for (const e of M.EXCH) if (XLANG[e.k]) e.lang = XLANG[e.k];
const VOW = 'aeiouyàáâäèéêëìíîïòóôöùúûüåæøıAEIOU';
const jn = (a, b) => { let x = (a && b && VOW.includes(a[a.length - 1]) && VOW.includes(b[0]) && a.length > 1) ? a.slice(0, -1) + b : (a.length > 1 && a[a.length - 1].toLowerCase() === b[0].toLowerCase() ? a + b.slice(1) : a + b); return x.replace(/(.)\1{2,}/gi, '$1$1'); };
const ENR = ['Ash', 'Bar', 'Bell', 'Black', 'Blue', 'Bright', 'Brook', 'Cal', 'Car', 'Clear', 'Cliff', 'Cole', 'Crest', 'Dun', 'East', 'Elm', 'Fair', 'Fern', 'Fox', 'Glen', 'Gold', 'Green', 'Grey', 'Hale', 'Hart', 'High', 'Hill', 'Kent', 'King', 'Lake', 'Lang', 'Lin', 'Mar', 'Mill', 'Moor', 'North', 'Oak', 'Park', 'Pine', 'Red', 'Rich', 'River', 'Rock', 'Rose', 'Sand', 'Silver', 'South', 'Spring', 'Stan', 'Star', 'Stone', 'Sun', 'Swan', 'Tay', 'Thorn', 'Wal', 'West', 'White', 'Wil', 'Wolf', 'York', 'Ben', 'Dar', 'Har', 'Mont', 'Pem', 'Rad', 'Sher', 'Wick', 'Alder', 'Birch', 'Cedar', 'Ember', 'Falcon', 'Harbor', 'Iron', 'Jasper', 'Keystone', 'Lumen', 'Meridian', 'Nimbus', 'Orion', 'Presto', 'Quarry', 'Raven', 'Sable', 'Talon', 'Vale', 'Willow', 'Zenith'];
const ENS = ['ton', 'ford', 'field', 'wood', 'well', 'ley', 'worth', 'ham', 'son', 'man', 'by', 'stone', 'ridge', 'dale', 'ward', 'more', 'wick', 'mont', 'view', 'point', 'gate', 'brook', 'land', 'port', 'cliff', 'haven', 'crest', 'burn', 'shire', 'bridge'];
const REAL = {
  it: ['Aurelia', 'Montefiore', 'Rinaldi', 'Benedetti', 'Castellani', 'Marchesini', 'Vittoria', 'Adriatica', 'Lombarda', 'Tirrena', 'Serenissima', 'Ligure', 'Altamura', 'Valdarno', 'Brianza', 'Salentina', 'Orobica', 'Gardesana', 'Cremonesi', 'Fontana', 'Bellavista', 'Pontelli', 'Ferrante', 'Caruso', 'Delmonte', 'Sorrentino', 'Cavalieri', 'Granelli', 'Parodi', 'Zanchetta', 'Valtellina', 'Maremma', 'Colombo', 'Lazzari', 'Barovier', 'Sabelli', 'Piemontese', 'Veneta', 'Sannita', 'Etrusca'],
  de: ['Brandt', 'Keller', 'Hansen', 'Richter', 'Vogel', 'Baumann', 'Reuter', 'Lindner', 'Falkner', 'Hartmann', 'Rheinland', 'Schwarzwald', 'Elbe', 'Isar', 'Neckar', 'Westfalen', 'Bergmann', 'Sachs', 'Konrad', 'Albrecht', 'Eichhorn', 'Steiner', 'Wagner', 'Hellmann', 'Rothenburg', 'Altmark', 'Bodensee', 'Lausitz', 'Franken', 'Holstein', 'Kessler', 'Zimmer', 'Lorenz', 'Ostsee', 'Harz', 'Weser'],
  fr: ['Lemaire', 'Beaumont', 'Delacroix', 'Montclair', 'Girard', 'Fontaine', 'Rivière', 'Aquitaine', 'Armor', 'Provence', 'Lorraine', 'Bourgogne', 'Savoie', 'Dupuis', 'Marchand', 'Valmont', 'Laurent', 'Bellevue', 'Castelnau', 'Rochefort', 'Mercier', 'Chambord', 'Vendée', 'Camargue', 'Auvergne', 'Béarn', 'Lacroix', 'Moreau', 'Sainte-Claire', 'Beauvais', 'Gascogne', 'Normandie'],
  es: ['Navarro', 'Aldana', 'Castillo', 'Ibérica', 'Cantábrica', 'Levante', 'Andaluza', 'Galicia', 'Monteverde', 'Salazar', 'Herrera', 'Arroyo', 'Valcárcel', 'Sierra Nevada', 'Mediterránea', 'Ebro', 'Duero', 'Guadalquivir', 'Soria', 'Vidal', 'Iturbe', 'Echeverría', 'Mendoza', 'Quintana', 'Roca', 'Olivares', 'Asturiana', 'Canaria', 'Vega', 'Santander'],
  pt: ['Alentejo', 'Douro', 'Tejo', 'Atlântica', 'Lusitana', 'Mondego', 'Sagres', 'Algarve', 'Costa Azul', 'Tavares', 'Almeida', 'Carvalho', 'Pestana', 'Ribeiro', 'Monsanto', 'Beira', 'Minho', 'Évora', 'Magalhães', 'Teixeira', 'Valadares', 'Serrano', 'Madeira', 'Açores'],
  nl: ['Van Dijk', 'De Wit', 'Bakker', 'Visser', 'Maas', 'Rijn', 'Zeeland', 'Friesland', 'Brabant', 'Veluwe', 'Hollandse', 'Noordzee', 'Amstel', 'Vermeer', 'Hoekstra', 'Dekker', 'Smit', 'Kuiper', 'Janssen', 'Waal', 'Schelde', 'Texel', 'De Groot', 'Van Leeuwen'],
  sv: ['Lindqvist', 'Bergström', 'Nordin', 'Sjöberg', 'Holm', 'Ekström', 'Dalarna', 'Skåne', 'Götaland', 'Mälar', 'Norrland', 'Vasa', 'Svea', 'Öresund', 'Lund', 'Falk', 'Åkesson', 'Wallin', 'Hedlund', 'Strand'],
  da: ['Jensen', 'Nielsen', 'Thorsen', 'Juhl', 'Kragh', 'Sjælland', 'Jylland', 'Fyn', 'Øresund', 'Bornholm', 'Lindholm', 'Hedegaard', 'Skov', 'Vinter', 'Dalgaard', 'Nordlys', 'Storm', 'Krogh'],
  fi: ['Virtanen', 'Lehto', 'Saarinen', 'Kallio', 'Laakso', 'Karjala', 'Lappi', 'Saimaa', 'Pohjola', 'Aalto', 'Koski', 'Niemi', 'Hakala', 'Tuulia', 'Kaleva', 'Uusimaa', 'Päijänne', 'Metsä'],
  no: ['Hagen', 'Berg', 'Dahl', 'Bakke', 'Fjord', 'Nordsjø', 'Vestland', 'Telemark', 'Lofoten', 'Hardanger', 'Solberg', 'Lund', 'Tangen', 'Haugen', 'Viking', 'Nordland', 'Sørland', 'Ryfylke'],
  pl: ['Kowalski', 'Wiśniewski', 'Mazur', 'Kaczmarek', 'Wisła', 'Odra', 'Mazowsze', 'Pomorze', 'Śląsk', 'Małopolska', 'Tatra', 'Baltyk', 'Podhale', 'Warmia', 'Jagiełło', 'Piast', 'Nowak', 'Zieliński', 'Lewandowski', 'Orzeł'],
  tr: ['Yıldız', 'Demir', 'Kaya', 'Aydın', 'Çelik', 'Anadolu', 'Ege', 'Marmara', 'Karadeniz', 'Toros', 'Boğaziçi', 'Kızılırmak', 'Trakya', 'Akdeniz', 'Kapadokya', 'Selçuk', 'Osman', 'Doğan', 'Şahin', 'Arslan'],
  el: ['Pappas', 'Georgiou', 'Nikolaou', 'Alexiou', 'Aegean', 'Attiki', 'Ionian', 'Kriti', 'Makedonia', 'Thessalia', 'Peloponnisos', 'Hellenic', 'Olympos', 'Delphi', 'Karras', 'Stavros', 'Mykonos', 'Rodos', 'Pindos', 'Kyklades']
};
const IT_STEMS = ['Colombo', 'Brambilla', 'Galbiati', 'Sartori', 'Donati', 'Marchetti', 'Villa', 'Moretti', 'Bernardi', 'Fumagalli', 'Pellegrini', 'Gatti', 'Ferraris', 'Vitale', 'Leone', 'Basile', 'Lombardo', 'Monti', 'Silvestri', 'Orlando', 'Guerra', 'Ruggeri', 'Palumbo', 'Sala', 'Bonetti', 'Cattaneo', 'Mazzoni', 'Piccoli', 'Tosi', 'Carbone', 'Negri', 'Riva', 'Zanetti', 'Bellini', 'Ricci', 'Longo', 'Serra', 'Valentini', 'Fabbri', 'Conte', 'Paoletti', 'Gentile', 'Mancini', 'Morelli', 'Giuliani', 'Rossetti', 'Bassi', 'Arcari', 'Baldini', 'Ghezzi', 'Tagliabue', 'Cavallo', 'Righi', 'Pavesi', 'Orsini', 'Sanna', 'Pinna', 'Cossu', 'Carta', 'Murgia', 'Floris', 'Perrone', 'Messina', 'Grasso', 'Amato', 'Greco', 'Villani', 'Rota', 'Locatelli', 'Mauri', 'Sironi', 'Vimercati', 'Redaelli', 'Casiraghi', 'Crippa', 'Mapelli', 'Cereda', 'Spada', 'Bonfanti', 'Bosisio', 'Alpi', 'Appennino', 'Dolomiti', 'Garda', 'Verbano', 'Ticino', 'Sebino', 'Adda', 'Trebbia', 'Magra', 'Arno', 'Tevere', 'Ombrone', 'Piave', 'Isonzo', 'Brenta', 'Sele', 'Salento', 'Gargano', 'Ciociaria', 'Maiella', 'Sila', 'Aspromonte', 'Madonie', 'Barbagia', 'Gallura', 'Franciacorta', 'Lunigiana', 'Garfagnana', 'Casentino', 'Valsesia', 'Valcamonica', 'Valdinievole', 'Valpolicella', 'Monferrato', 'Roero', 'Langhe', 'Polesine', 'Carso', 'Cilento', 'Irpinia', 'Conero', 'Sibillini', 'Argentario', 'Versilia', 'Riviera', 'Levante', 'Ponente', 'Tramontana', 'Mistral', 'Meridiana', 'Orizzonte', 'Cardinale', 'Sestante', 'Pegaso', 'Cometa', 'Ambra', 'Granito'];
const NS35 = {
  byma: ['Pampa', 'Patagonia', 'Cuyo', 'Mendoza', 'Rosario', 'Córdoba', 'Tucumán', 'Salta', 'Chaco', 'Litoral', 'Pampeana', 'Andina', 'Austral', 'Río de la Plata', 'Paraná', 'Uruguay', 'Bariloche', 'Ushuaia', 'Aconcagua', 'Gaucho', 'Chacarera', 'Sarmiento', 'Belgrano', 'Quiroga', 'Ferreyra', 'Acosta', 'Benítez', 'Domínguez', 'Luna', 'Molina', 'Sosa', 'Peralta', 'Ledesma', 'Figueroa', 'Cabrera', 'Ibarra', 'Medina', 'Rojas', 'Villalba', 'Giménez'],
  bvl: ['Andes', 'Pacífico', 'Amazonía', 'Titicaca', 'Cusco', 'Arequipa', 'Trujillo', 'Piura', 'Chavín', 'Nazca', 'Huascarán', 'Inca', 'Quechua', 'Urubamba', 'Marañón', 'Ucayali', 'Chimú', 'Paracas', 'Sechín', 'Vargas', 'Quispe', 'Huamán', 'Chávez', 'Mendoza', 'Paredes', 'Cárdenas', 'Salinas', 'Valdivia', 'Espinoza', 'Bustamante', 'Carrión', 'Zevallos', 'Rivas', 'Tello', 'Palacios'],
  psx: ['Indus', 'Karakoram', 'Sindh', 'Punjab', 'Lahore', 'Multan', 'Hunza', 'Chenab', 'Jhelum', 'Ravi', 'Sutlej', 'Khyber', 'Baloch', 'Makran', 'Margalla', 'Shalimar', 'Faisal', 'Hamza', 'Rehman', 'Qureshi', 'Siddiqui', 'Chaudhry', 'Malik', 'Javed', 'Akhtar', 'Hashmi', 'Saeed', 'Farooq', 'Mirza', 'Baig', 'Anwar', 'Zaman', 'Ghazi', 'Nishat', 'Gwadar', 'Hazara', 'Swat', 'Chitral'],
  ngx: ['Niger', 'Benue', 'Eko', 'Kano', 'Ibadan', 'Calabar', 'Abuja', 'Delta', 'Anambra', 'Oyo', 'Ogun', 'Enugu', 'Jos', 'Sahel', 'Savannah', 'Harmattan', 'Okafor', 'Adeyemi', 'Balogun', 'Eze', 'Nwosu', 'Okonkwo', 'Adebayo', 'Olawale', 'Abubakar', 'Danjuma', 'Bello', 'Ogunleye', 'Chukwu', 'Igwe', 'Obi', 'Ojo', 'Yaro', 'Zaria', 'Bauchi', 'Lekki', 'Osun', 'Rivers'],
  nse: ['Simba', 'Tembo', 'Kilimanjaro', 'Rift', 'Mara', 'Tsavo', 'Amboseli', 'Naivasha', 'Nakuru', 'Mombasa', 'Kisumu', 'Lamu', 'Mwangi', 'Kamau', 'Otieno', 'Njoroge', 'Wanjiru', 'Kiprop', 'Omondi', 'Mutua', 'Kariuki', 'Odhiambo', 'Kimani', 'Wekesa', 'Chebet', 'Baraka', 'Jambo', 'Umoja', 'Sawa', 'Pwani', 'Nyali', 'Kipepeo', 'Savanna'],
  csm: ['Atlas', 'Rif', 'Souss', 'Marrakech', 'Fès', 'Meknès', 'Tanger', 'Agadir', 'Essaouira', 'Chefchaouen', 'Oasis', 'Médina', 'Kasbah', 'Sahara', 'Tafilalet', 'Ouarzazate', 'Benali', 'Alaoui', 'Idrissi', 'Tazi', 'Berrada', 'Lahlou', 'Bennani', 'Cherkaoui', 'Fassi', 'Skalli', 'Mekouar', 'Lamrani', 'Zniber', 'Haddad', 'Amrani', 'Doukkala', 'Gharb', 'Tadla', 'Chaouia', 'Anfa'],
  kwt: ['Al Noor', 'Al Bahar', 'Al Salam', 'Al Watan', 'Al Khaleej', 'Al Safwa', 'Al Manar', 'Al Rawda', 'Al Sharq', 'Al Wafra', 'Al Jahra', 'Al Dana', 'Al Fajr', 'Al Hilal', 'Al Nakheel', 'Al Sadu', 'Al Marsa', 'Al Qasr', 'Al Najma', 'Al Wahat', 'Al Ufuq', 'Al Faisal', 'Al Mansour', 'Al Rashid', 'Al Ghanim', 'Al Thuraya', 'Al Majd', 'Al Basma', 'Al Iwan', 'Al Yarmouk', 'Al Khair', 'Al Tamimi'],
  tll: ['Saaremaa', 'Hiiumaa', 'Peipsi', 'Pärnu', 'Tartu', 'Narva', 'Viru', 'Läänemere', 'Emajõgi', 'Vooremaa', 'Otepää', 'Haapsalu', 'Rakvere', 'Sepp', 'Tamm', 'Saar', 'Mägi', 'Kask', 'Rebane', 'Ilves', 'Koppel', 'Lepik', 'Kukk', 'Pärn', 'Oja', 'Põder', 'Luik', 'Jõgi', 'Rand', 'Laine'],
  rig: ['Daugava', 'Gauja', 'Kurzeme', 'Vidzeme', 'Latgale', 'Zemgale', 'Jūrmala', 'Liepāja', 'Sigulda', 'Rēzekne', 'Ventspils', 'Amata', 'Kalnins', 'Ozols', 'Liepa', 'Bērziņš', 'Krūmiņš', 'Ozoliņš', 'Kalniņš', 'Eglītis', 'Zariņš', 'Balodis', 'Jansons', 'Vītols', 'Priede', 'Lapsa', 'Vilks', 'Lācis', 'Baltais', 'Zeltaine'],
  vln: ['Nemunas', 'Neris', 'Žemaitija', 'Aukštaitija', 'Dzūkija', 'Kaunas', 'Klaipėda', 'Šiauliai', 'Palanga', 'Trakai', 'Nida', 'Kuršių', 'Baltija', 'Kazlauskas', 'Petrauskas', 'Jankauskas', 'Butkus', 'Paulauskas', 'Stankevičius', 'Vaitkus', 'Žukauskas', 'Mockus', 'Gedimino', 'Vytautas', 'Rūta', 'Ąžuolas', 'Eglė', 'Žalgiris', 'Gintaras', 'Dubysa'],
  lux: ['Moselle', 'Alzette', 'Sûre', 'Ardennes', 'Gutland', 'Éislek', 'Müllerthal', 'Clervaux', 'Echternach', 'Vianden', 'Diekirch', 'Grevenmacher', 'Wiltz', 'Remich', 'Schengen', 'Kirchberg', 'Weber', 'Muller', 'Schmit', 'Wagner', 'Hoffmann', 'Thill', 'Kieffer', 'Reuter', 'Schroeder', 'Mersch', 'Bettendorf', 'Steinmetz', 'Kremer', 'Welter', 'Feltgen']
};
/* nomi veri (ext >= 37): niente sillabe a caso */
const EN_SURN = ['Harlow', 'Whitfield', 'Calloway', 'Pemberton', 'Hargrove', 'Lockwood', 'Thornbury', 'Fairbanks', 'Kingsley', 'Prescott', 'Langdon', 'Merrick', 'Sutton', 'Wexford', 'Aldridge', 'Bannister', 'Carlisle', 'Dunmore', 'Everett', 'Fenwick', 'Garrick', 'Hollis', 'Jarvis', 'Kendrick', 'Lyndon', 'Maddox', 'Norwood', 'Osborne', 'Pickering', 'Quinlan', 'Radcliffe', 'Stanhope', 'Tavistock', 'Underhill', 'Vaughan', 'Wetherby', 'Yardley', 'Ashworth', 'Blackwell', 'Cranston', 'Davenport', 'Eastwood', 'Fletcher', 'Gresham', 'Hawthorne', 'Islington', 'Kirkwood', 'Lancaster', 'Mallory', 'Nettleton', 'Oakley', 'Pritchard', 'Ravenscroft', 'Saxton', 'Thackeray', 'Upton', 'Vickers', 'Warrington', 'Abernathy', 'Bradshaw', 'Caldwell', 'Dalton', 'Emerson', 'Fairchild', 'Gallagher', 'Haddon', 'Irving', 'Jennings', 'Kimball', 'Larkin', 'Mercer', 'Nolan', 'Overton', 'Parrish', 'Quincy', 'Rawlings', 'Sheridan', 'Tennyson', 'Ulrich', 'Valentine', 'Whitaker', 'Yates', 'Zimmer', 'Ainsley', 'Brantley', 'Corbett', 'Drummond', 'Ellsworth', 'Farrington', 'Gilmore', 'Hartley', 'Kessler', 'Linwood', 'Montague', 'Northam', 'Orchard', 'Pennington', 'Redmond', 'Sinclair', 'Trevor', 'Wainwright', 'Atwood', 'Beckett', 'Chandler', 'Donovan', 'Fulton', 'Grafton', 'Holbrook', 'Kenyon', 'Lombard', 'Marlowe', 'Newbury', 'Oldham', 'Prentice', 'Rutland', 'Stirling', 'Tolliver', 'Weston', 'Winslow', 'Carver', 'Hudson', 'Mitchell', 'Calder', 'Dawson', 'Ellis', 'Foster', 'Graham', 'Holden', 'Jordan', 'Keller', 'Lawson', 'Morgan', 'Nelson', 'Palmer', 'Quinn', 'Reeves', 'Spencer', 'Turner', 'Vance', 'Walker', 'Barlow', 'Chapman', 'Dixon', 'Eaton', 'Finch', 'Gordon', 'Harper', 'Ingles', 'Jessup', 'Kemp', 'Lowell', 'Marsh', 'Newell', 'Oliver', 'Parker', 'Rhodes', 'Shaw', 'Tucker', 'Wade', 'Archer', 'Brewster', 'Cooper', 'Dalby', 'Egerton', 'Frost', 'Gibbs', 'Hamlin', 'Irwin', 'Jolley', 'Kirby', 'Lyle', 'Mason', 'Noble', 'Owens', 'Pryor', 'Rowe', 'Stokes', 'Tate', 'Vernon', 'Wells', 'Young', 'Hale', 'Bishop', 'Abbot', 'Armitage', 'Blythe', 'Cobham', 'Dexter', 'Fraser', 'Gaines', 'Hutton', 'Ives', 'Kerr', 'Lacey', 'Mayfield', 'Neville', 'Ogden', 'Pratt', 'Roper', 'Selwyn', 'Thorne', 'Walsh', 'Yorke'];
const cmp = (A, B, cap) => { const o = []; for (const a of A) for (const b of B) o.push(a + b); return o; };
const ja_pool = ['Yamada', 'Takeda', 'Hayashi', 'Kimura', 'Matsuda', 'Ishikawa', 'Fujimoto', 'Okada', 'Hasegawa', 'Sakamoto', 'Nagano', 'Mizuno', 'Kitagawa', 'Higashiyama', 'Minamikaze', 'Shirakawa', 'Kurokawa', 'Aoyama', 'Tsukuba', 'Hokuriku', 'Setouchi', 'Tohoku', 'Kansai', 'Kyushu', 'Shinano', 'Echigo', 'Tosa', 'Satsuma', 'Awaji', 'Mutsu', 'Dewa', 'Kaga', 'Wakayama', 'Sakura', 'Asahi', 'Kawabata', 'Morita', 'Ogawa', 'Tanabe', 'Nakagawa', 'Inoue', 'Kondo', 'Saito', 'Ueda', 'Noguchi', 'Iwasaki', 'Kamiya', 'Arai', 'Sugiyama', 'Matsubara', 'Fukuda', 'Maeda', 'Harada', 'Nomura', 'Shimizu', 'Hirose', 'Takagi', 'Miyazaki', 'Ohashi', 'Yoshida', 'Tachibana', 'Sasaki', 'Kojima', 'Ono', 'Endo', 'Hoshino', 'Kikuchi', 'Imai', 'Taniguchi', 'Okamoto', 'Murata', 'Kuwabara'].concat(cmp(['Kita', 'Minami', 'Higashi', 'Nishi', 'Naka', 'Shin', 'Taka', 'Yama', 'Kawa', 'Mori', 'Ishi', 'Hana', 'Tsuki', 'Asahi', 'Sakura', 'Aoi', 'Shira', 'Kuro', 'Oo', 'Kami', 'Shimo', 'Fuku', 'Wada', 'Toyo', 'Sumi'], ['yama', 'kawa', 'mori', 'shima', 'hara', 'ta', 'mura', 'saki', 'oka', 'zaki', 'bashi', 'dani', 'gawa', 'kita']));
const P37 = {
  ja: ja_pool, zh: [], ko: [], in: ['Sharma', 'Iyer', 'Nair', 'Menon', 'Reddy', 'Naidu', 'Patil', 'Kulkarni', 'Deshmukh', 'Chopra', 'Malhotra', 'Kapoor', 'Bhatia', 'Sethi', 'Khanna', 'Mehta', 'Shah', 'Desai', 'Joshi', 'Banerjee', 'Chatterjee', 'Mukherjee', 'Bose', 'Sen', 'Ghosh', 'Rao', 'Pillai', 'Verma', 'Mishra', 'Pandey', 'Saxena', 'Deccan', 'Malabar', 'Konkan', 'Coromandel', 'Vindhya', 'Satpura', 'Nilgiri', 'Aravali', 'Kaveri', 'Godavari', 'Krishna', 'Narmada', 'Tapti', 'Ganga', 'Yamuna', 'Sahyadri', 'Himalaya', 'Brahmaputra', 'Kathiawar', 'Marwar', 'Mewar', 'Awadh', 'Telangana', 'Kalinga', 'Mysore', 'Konark', 'Hampi', 'Surya', 'Chandra', 'Agni', 'Vayu', 'Prithvi', 'Aakash', 'Tara', 'Kesari', 'Sagar', 'Vikram', 'Arjun', 'Dhruv', 'Nandini', 'Lakshmi', 'Saraswati', 'Hindustan', 'Bharat', 'Utkal', 'Vanguard', 'Rajput', 'Peshwa', 'Maratha', 'Chola', 'Pallava', 'Maurya'], ar: ['Al Noor', 'Al Bahar', 'Al Salam', 'Al Watan', 'Al Khaleej', 'Al Safwa', 'Al Manar', 'Al Rawda', 'Al Sharq', 'Al Fajr', 'Al Hilal', 'Al Nakheel', 'Al Marsa', 'Al Qasr', 'Al Najma', 'Al Wahat', 'Al Ufuq', 'Al Majd', 'Al Nahda', 'Al Reef', 'Al Sahra', 'Al Qimma', 'Al Wadi', 'Al Bustan', 'Al Shams', 'Al Hayat', 'Al Yamama', 'Al Najd', 'Al Hijaz', 'Al Asir', 'Al Qassim', 'Al Madar', 'Al Jawhara', 'Al Dar', 'Al Rimal', 'Al Qamar', 'Al Sama', 'Al Wefaq', 'Al Imtiaz', 'Al Zahra', 'Al Maha', 'Al Amal', 'Al Burj', 'Al Falah', 'Al Hadaf', 'Al Nasr', 'Al Wasat'],
  sv: REAL.sv.concat(['Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson', 'Svensson', 'Gustafsson', 'Pettersson', 'Jonsson', 'Jansson', 'Hansson', 'Bengtsson', 'Lindgren', 'Jakobsson', 'Magnusson', 'Olofsson', 'Lindström', 'Axelsson', 'Berglund', 'Lundgren', 'Fredriksson', 'Sandberg', 'Henriksson', 'Forsberg', 'Sundberg', 'Håkansson', 'Ekman', 'Nyström', 'Hellström', 'Blomqvist', 'Wikström', 'Isaksson', 'Engström', 'Claesson', 'Lundberg', 'Åberg', 'Ström', 'Björk', 'Skog', 'Sjö', 'Fors', 'Vik']), da: REAL.da.concat(['Andersen', 'Pedersen', 'Christensen', 'Larsen', 'Sørensen', 'Rasmussen', 'Jørgensen', 'Madsen', 'Kristensen', 'Olsen', 'Poulsen', 'Johansen', 'Møller', 'Mortensen', 'Knudsen', 'Jakobsen', 'Jacobsen', 'Mikkelsen', 'Frederiksen', 'Lauritzen', 'Hansen', 'Holm', 'Bruun', 'Winther', 'Lund', 'Brandt', 'Skov', 'Bjerg', 'Vang', 'Strand', 'Kjær', 'Aagaard', 'Dam', 'Bach', 'Thygesen']), no: REAL.no.concat(['Johansen', 'Olsen', 'Larsen', 'Andersen', 'Nilsen', 'Pedersen', 'Kristiansen', 'Jensen', 'Karlsen', 'Johnsen', 'Pettersen', 'Eriksen', 'Berg', 'Haugen', 'Hagen', 'Johannessen', 'Andreassen', 'Jacobsen', 'Dahl', 'Jørgensen', 'Halvorsen', 'Henriksen', 'Lund', 'Sørensen', 'Jakobsen', 'Moen', 'Gundersen', 'Iversen', 'Strand', 'Solberg', 'Svendsen', 'Eide', 'Knutsen', 'Martinsen', 'Paulsen', 'Bakken', 'Kristoffersen', 'Mathisen', 'Lie', 'Amundsen', 'Nguyen', 'Rasmussen', 'Ali', 'Lunde', 'Kristensen', 'Nygård', 'Berge']), fi: REAL.fi.concat(['Korhonen', 'Virtanen', 'Mäkinen', 'Nieminen', 'Mäkelä', 'Hämäläinen', 'Laine', 'Heikkinen', 'Koskinen', 'Järvinen', 'Lehtonen', 'Lehtinen', 'Saarinen', 'Salminen', 'Heinonen', 'Niemi', 'Heikkilä', 'Kinnunen', 'Salonen', 'Turunen', 'Salo', 'Laitinen', 'Tuominen', 'Rantanen', 'Karjalainen', 'Jokinen', 'Mattila', 'Savolainen', 'Lahtinen', 'Ahonen', 'Kangas', 'Peltonen', 'Hirvonen', 'Leppänen', 'Väisänen', 'Aaltonen', 'Koivisto']), pl: REAL.pl.concat(['Nowak', 'Kowalska', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Kwiatkowski', 'Krawczyk', 'Piotrowski', 'Grabowski', 'Nowakowski', 'Pawłowski', 'Michalski', 'Nowicki', 'Adamczyk', 'Dudek', 'Zając', 'Wieczorek', 'Jabłoński', 'Król', 'Majewski', 'Olszewski', 'Jaworski', 'Wróbel', 'Malinowski', 'Pawlak', 'Witkowski', 'Walczak', 'Stępień', 'Górski', 'Rutkowski', 'Michalak', 'Sikora', 'Ostrowski', 'Baran', 'Duda', 'Szewczyk', 'Tomaszewski', 'Pietrzak', 'Marciniak', 'Wróblewski', 'Zalewski', 'Jakubowski', 'Jasiński', 'Zawadzki', 'Sadowski', 'Bąk', 'Chmielewski', 'Włodarczyk', 'Borkowski', 'Czarnecki', 'Sawicki', 'Sokołowski', 'Urbański', 'Kubiak', 'Maciejewski', 'Szczepański', 'Kucharski', 'Wilk', 'Kalinowski', 'Lis', 'Mazurek', 'Wysocki', 'Adamski', 'Kaźmierczak']), tr: REAL.tr.concat(['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özkan', 'Şimşek', 'Polat', 'Korkmaz', 'Özcan', 'Çakır', 'Erdoğan', 'Yavuz', 'Can', 'Acar', 'Şen', 'Aksoy', 'Aktaş', 'Güneş', 'Karaca', 'Güler', 'Tekin', 'Eren', 'Bozkurt', 'Ateş', 'Duman', 'Kaplan', 'Taş', 'Uysal', 'Bayrak', 'Ergin', 'Çınar', 'Ay']), el: REAL.el.concat(['Papadopoulos', 'Vlachos', 'Angelopoulos', 'Nikolaidis', 'Georgiou', 'Petrou', 'Karagiannis', 'Papadakis', 'Christodoulou', 'Antoniou', 'Makris', 'Dimitriou', 'Konstantinou', 'Michailidis', 'Oikonomou', 'Ioannou', 'Vasileiou', 'Kostopoulos', 'Mavridis', 'Alexiou', 'Pappas', 'Theodorou', 'Stavrou', 'Anagnostou', 'Kalogeras', 'Zografos', 'Iliopoulos', 'Laskaris', 'Doukas', 'Palaiologos'])
};
P37.zh = cmp(['Hua', 'Zhong', 'Jin', 'Long', 'Tian', 'Hai', 'Dong', 'Nan', 'Bei', 'Xin', 'Hong', 'Yuan', 'Ming', 'Sheng', 'Tai', 'Jiang', 'Shan', 'Yun', 'Rui', 'Kang', 'Fu', 'An', 'Heng', 'Yi', 'Guo', 'Rong', 'Wan'], ['xin', 'sheng', 'tai', 'long', 'yuan', 'hai', 'tong', 'yang', 'kang', 'an', 'fu', 'hui', 'cheng', 'lian', 'shun', 'ye', 'bao', 'tai']);
P37.ko = ['Han', 'Daeseong', 'Hanbit', 'Seorak', 'Jirisan', 'Namhae', 'Hallasan', 'Geumgang', 'Nakdong', 'Taebaek', 'Sejong', 'Cheongju', 'Daejeon', 'Gwangju', 'Jeonju', 'Haeun', 'Dongseo', 'Bukhan', 'Hangang', 'Seohae', 'Baekdu', 'Kim', 'Park', 'Choi', 'Jung', 'Kang', 'Yoon', 'Lim', 'Hwang', 'Shin', 'Seo', 'Moon', 'Baek', 'Hong', 'Song', 'Noh', 'Ahn', 'Cheongdam', 'Hwaseong', 'Mirae', 'Saebom', 'Daehan', 'Namsan', 'Hanrim', 'Eunha'].concat(cmp(['Dae', 'Han', 'Seo', 'Nam', 'Buk', 'Dong', 'Hae', 'San', 'Gang', 'Cheon', 'Mun', 'Yeo'], ['seong', 'bit', 'woo', 'yang', 'san', 'dong', 'il', 'young', 'min', 'bong', 'ho', 'gil']));
P37.de = REAL.de.concat(cmp(['Berg', 'Wald', 'Stein', 'Eichen', 'Linden', 'Rhein', 'Nord', 'Süd', 'Alt', 'Neu', 'Hoch', 'Klar', 'Frei', 'Gold', 'Silber', 'Eisen', 'Wolf', 'Adler', 'Falken', 'Brand', 'Buchen', 'Tannen', 'Bern', 'Kron', 'Gruen', 'Weiss', 'Rot', 'Sonnen'], ['berg', 'wald', 'stein', 'tal', 'bach', 'feld', 'burg', 'hof', 'brück', 'au', 'dorf', 'heim', 'see', 'horn', 'kamp']));
P37.fr = REAL.fr.concat(cmp(['Beau', 'Mont', 'Val', 'Clair', 'Bel', 'Fort', 'Haut', 'Bois', 'Roche', 'Source', 'Rive', 'Chêne', 'Pré', 'Vigne', 'Ar', 'Lac', 'Bon'], ['mont', 'val', 'champ', 'ville', 'fort', 'mare', 'lac', 'pré', 'court', 'bourg', 'lieu', 'fontaine']));
P37.es = REAL.es.concat(cmp(['Monte', 'Villa', 'Valle', 'Sierra', 'Puerto', 'Campo', 'Río', 'Casa', 'Torre', 'Fuente', 'Peña', 'Alto', 'Costa', 'Vega'], ['verde', 'blanca', 'alta', 'nueva', 'real', 'mayor', 'dorada', 'clara', 'hermosa', 'grande', 'fría', 'roja']));
P37.pt = REAL.pt.concat(cmp(['Serra', 'Vila', 'Monte', 'Porto', 'Ponte', 'Quinta', 'Casal', 'Praia', 'Vale', 'Pedra', 'Rio'], ['verde', 'nova', 'alta', 'grande', 'real', 'dourada', 'clara', 'formosa', 'branca', 'velha']));
P37.nl = REAL.nl.concat(cmp(['Noord', 'Zuid', 'Oost', 'West', 'Groen', 'Hoog', 'Diep', 'Rijn', 'Maas', 'Duin', 'Klein', 'Wit', 'Zwart', 'Lang'], ['dam', 'veld', 'burg', 'berg', 'dijk', 'stad', 'kamp', 'hof', 'wijk', 'hoek', 'zee', 'vliet', 'water']));
const ENR_SHORT = ENR.filter(x => x.length <= 5);
const ENR_FULL = ENR.filter(x => !['Bar', 'Cal', 'Car', 'Dun', 'Lin', 'Mar', 'Stan', 'Tay', 'Wal', 'Wil', 'Ben', 'Dar', 'Har', 'Mont', 'Pem', 'Rad', 'Sher', 'Wick', 'Lang', 'Rich'].includes(x));
M.genStem = function (r, lang, ex) {
  if (M._nv35 && ex && NS35[ex.k]) { r.u(); return r.p(NS35[ex.k]); }
  if (M._nv35 && lang === 'it') { const R = REAL.it.concat(IT_STEMS); r.u(); return r.p(R); }
  if (M._nv37 && lang === 'en') { const u = r.u(); if (u < .4) return r.p(EN_SURN); if (u < .65) return r.p(ENR_FULL); return r.p(ENR_SHORT) + r.p(ENS); }
  if (M._nv37 && P37[lang]) { r.u(); return r.p(P37[lang]); }
  { const R = REAL[lang]; if (R && r.u() < .6) { const w = r.p(R); return w; } }
  const S = SY[lang] || SY.en; const roll = r.u();
  if (lang === 'en') { const u = r.u(); if (u < .45) return r.p(ENR) + r.p(ENS); if (u < .7) return r.p(ENR); const syl = () => r.p(S.o) + r.p(['a', 'e', 'i', 'o', 'u']); let w = syl() + syl(); w = w.charAt(0).toUpperCase() + w.slice(1); return jn(w, r.p(['ton', 'ford', 'ex', 'ora', 'ix', 'ell', 'on', 'is', 'er', 'ium'])); }
  const syl = () => r.p(S.o) + r.p(S.v) + (r.u() < .2 ? r.p(S.c) : '');
  let w = syl(); if (r.u() < (lang === 'ja' ? .15 : lang === 'zh' || lang === 'ko' ? .5 : .3)) w += syl();
  w = w.charAt(0).toUpperCase() + w.slice(1);
  if (lang === 'zh' || lang === 'ko') { w = r.p(S.pre) + r.p(S.suf); return w.charAt(0).toUpperCase() + w.slice(1); }
  w = jn(w, r.p(S.suf));
  if (lang === 'ar') return (roll < .7 ? 'Al ' : r.p(S.pre) + ' ') + w;
  if (S.pre.length && roll < .16) w = r.p(S.pre) + ' ' + w;
  return w;
};
M.genTicker = function (r, ex, stem, usedTk) {
  for (let t = 0; t < 200; t++) {
    let tk;
    switch (ex.tks) {
      case 'd4': tk = String(1000 + r.i(9000)); break;
      case 'hk': tk = String(1 + r.i(9990)).padStart(4, '0'); break;
      case 'sh': tk = String(600000 + r.i(5900)); break;
      case 'sz': tk = r.u() < .6 ? String(r.i(3999) + 1).padStart(6, '0') : String(300000 + r.i(1500)); break;
      case 'kr': tk = String(100 + r.i(399900)).padStart(6, '0'); break;
      default: { let b = stem.replace(/[aeiouy]/gi, '').toUpperCase(); if (b.length < 3) b = stem.toUpperCase(); tk = b.slice(0, t < 20 ? (3 + (t % 2)) : 4); if (t >= 20) tk = tk.slice(0, 3) + String.fromCharCode(65 + r.i(26)); }
    }
    if (!usedTk.has(tk)) { usedTk.add(tk); return tk; }
  }
  { const L = stem.toUpperCase().replace(/[^A-Z]/g, '') || 'XYZ'; for (let t = 0; t < 400; t++) { let tk = ''; const n = t < 200 ? 3 : 4; for (let k = 0; k < n; k++) tk += k === 0 ? L[0] : L[r.i(L.length)]; if (!usedTk.has(tk)) { usedTk.add(tk); return tk; } } }
  const tk = 'X' + usedTk.size; usedTk.add(tk); return tk;
};
/* varia la struttura del nome senza consumare numeri casuali: stessa radice (e stessa sigla), forma diversa per lingua e settore */
const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const GRP = { it: ['Gruppo', 'Holding'], de: ['Gruppe', 'Holding'], fr: ['Groupe', 'Holding'], es: ['Grupo', 'Holding'], pt: ['Grupo', 'Holding'], nl: ['Groep', 'Holding'], sv: ['Group', 'Holding'], da: ['Group', 'Holding'], no: ['Group', 'Holding'], fi: ['Group', 'Holding'], pl: ['Grupa', 'Holding'] };
M.varyName = function (stem, word, lg, lang, sec, wi, base) {
  const u = hs(base + '#v'), g = GRP[lang] || ['Group', 'Holdings'], bank = sec === 1 && wi === 0;
  const first = stem.split(' ')[0];
  if (M._nv37 && (lang === 'ar' || lang === 'ja' || lang === 'zh' || lang === 'ko' || lang === 'in')) return u < .6 ? base : stem + ' ' + g[0] + ' ' + lg;
  if (lang === 'en') { if (u < .28) return base; if (u < .42) return stem + ' ' + lg; if (u < .56) return stem + ' Group ' + lg; if (u < .66) return stem + ' Holdings ' + lg; if (u < .76) return stem + ' ' + word + ' Group ' + lg; if (u < .84) return stem + ' & Co. ' + lg; if (u < .92 && bank) return 'First ' + first + ' ' + word + ' ' + lg; return base; }
  if (u < .26) return base;
  if (u < .46) return bank || u < .34 ? word + ' ' + stem + ' ' + lg : g[0] + ' ' + stem + ' ' + lg;
  if (u < .60) return stem + ' ' + lg;
  if (u < .72) return (lang === 'it' || lang === 'es' || lang === 'pt' || lang === 'fr' ? g[0] + ' ' + stem : stem + ' ' + g[0]) + ' ' + lg;
  if (u < .82) return stem + ' ' + g[1] + ' ' + lg;
  if (u < .90) return stem + ' ' + word + ' ' + g[0] + (lang === 'it' || lang === 'es' || lang === 'pt' || lang === 'fr' ? '' : '') + ' ' + lg;
  return stem + ' ' + word + ' ' + lg;
};
const ITW = { Capital: 'Investimenti', Property: 'Immobili', Pharma: 'Farmaceutica', Biotech: 'Biotecnologie', Software: 'Informatica', Digitale: 'Telematica' };
M.genCompany = function (r, ex, sec, used, usedTk, fb) {
  for (let t = 0; t < 60; t++) {
    let lang = ex.lang, lg = r.p(ex.lg);
    const mx = MIX[ex.k]; if (mx) { let u = r.u(), a = 0; for (const m of mx) { a += m[1]; if (u < a) { lang = m[0]; lg = m[2]; break; } } }
    const wl = WD[lang] || WD.en; const stem = M.genStem(r, lang, ex); let word = M._nv45 ? M.pickWordW(r, wl[sec], sec, lang) : r.p(wl[sec]); if (fb && sec === 1 && wl[1] && wl[1][0]) word = wl[1][0]; if (M._nv35 && lang === 'it' && ITW[word]) word = ITW[word];
    const pf = PFX[ex.k]; const u = r.u(); let name;
    if (lang === 'en' && pf && u < .22) name = r.p(pf) + ' ' + stem.split(' ').pop() + ' ' + word + ' ' + lg;
    else if (lang === 'en' && u < .4) name = stem + ' ' + lg;
    else if (lang === 'ar') name = stem + ' ' + word + ' ' + lg;
    else if (lang === 'ja') name = stem + ' ' + word + ' ' + lg;
    else name = stem + ' ' + word + ' ' + lg;
    name = name.replace(/\s+/g, ' ').trim(); if (used.has(name)) continue; const wi0 = M.subOf(sec, word); let nv = M.varyName(stem, word, lg, lang, sec, wi0, name).replace(/\s+/g, ' ').trim(); if (nv !== name && !used.has(nv) && !/\b(\p{L}+) \1\b/iu.test(nv) && !/(Group|Gruppe|Gruppo|Groupe|Grupo|Groep|Grupa|Holdings?)\b.*\b(Group|Gruppe|Gruppo|Groupe|Grupo|Groep|Grupa|Holdings?)\b/i.test(nv)) name = nv; used.add(name);
    return { wi: wi0, name, tk: M.genTicker(r, ex, stem.replace(/ø/gi, 'o').replace(/æ/gi, 'ae').replace(/ł/gi, 'l').replace(/ı/gi, 'i').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z]/g, ''), usedTk), stem };
  }
  const name = 'Societa ' + used.size + ' ' + ex.lg[0]; used.add(name); return { name, tk: M.genTicker(r, ex, 'X' + used.size, usedTk), stem: 'X' };
};

/* ---------- festività e orari delle borse ---------- */
M.dnum = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
M.easter = y => { const a = y % 19, b = (y / 100) | 0, c = y % 100, dd = (b / 4) | 0, e = b % 4, f = ((b + 8) / 25) | 0, g = ((b - f + 1) / 3) | 0, h = (19 * a + b - dd - g + 15) % 30, i = (c / 4) | 0, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = ((a + 11 * h + 22 * l) / 451) | 0, mo = ((h + l - 7 * m + 114) / 31) | 0, da = ((h + l - 7 * m + 114) % 31) + 1; return M.dnum(y, mo, da); };
// capodanno cinese: luna nuova tra 21 gennaio e 20 febbraio (approssimazione)
M.cny = y => { const syn = 29.530588853, ref = 10957.2646 + 5.6; /* luna nuova 6 gen 2000 18:14 UT ≈ giorno 10962 */ let best = 0; const lo = M.dnum(y, 1, 21), hi = M.dnum(y, 2, 20); const k0 = Math.floor((lo - 10962.26) / syn); for (let k = k0 - 1; k <= k0 + 2; k++) { const nm = Math.round(10962.26 + k * syn); if (nm >= lo && nm <= hi) best = nm; } return best || lo; };
const nth = (y, m, wd, n) => { if (n > 0) { const f = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); return 1 + ((wd - f + 7) % 7) + 7 * (n - 1); } const ld = new Date(Date.UTC(y, m, 0)).getUTCDate(), l = new Date(Date.UTC(y, m - 1, ld)).getUTCDay(); return ld - ((l - wd + 7) % 7); };
const HF = (m, d, obs) => ({ t: 'f', m, d, obs }), HE = (...o) => ({ t: 'e', o }), HN = (m, wd, n) => ({ t: 'n', m, wd, n }), HC = (...o) => ({ t: 'c', o }), HR = (m, d1, d2) => ({ t: 'r', m, d1, d2 });
const XM = [HF(12, 24), HF(12, 25), HF(12, 26), HF(12, 31)];
M.HOL = {
  'Italia': [HF(1, 1), HE(-2, 1), HF(5, 1), ...XM], 'Germania': [HF(1, 1), HE(-2, 1), HF(5, 1), ...XM], 'Francia': [HF(1, 1), HE(-2, 1), HF(5, 1), HF(12, 25), HF(12, 26)],
  'Paesi Bassi': [HF(1, 1), HE(-2, 1), HF(5, 1), HF(12, 25), HF(12, 26)], 'Belgio': [HF(1, 1), HE(-2, 1), HF(5, 1), HF(12, 25), HF(12, 26)], 'Portogallo': [HF(1, 1), HE(-2, 1), HF(5, 1), HF(12, 25), HF(12, 26)],
  'Spagna': [HF(1, 1), HE(-2, 1), HF(5, 1), ...XM], 'Svizzera': [HF(1, 1), HF(1, 2), HE(-2, 1, 39, 50), HF(5, 1), HF(8, 1), ...XM],
  'Regno Unito': [HF(1, 1, 1), HE(-2, 1), HN(5, 1, 1), HN(5, 1, -1), HN(8, 1, -1), HF(12, 25, 1), HF(12, 26, 1)],
  'Svezia': [HF(1, 1), HF(1, 6), HE(-2, 1, 39), HF(5, 1), HF(6, 6), ...XM], 'Danimarca': [HF(1, 1), HE(-3, -2, 1, 39, 50), HF(5, 1), ...XM], 'Finlandia': [HF(1, 1), HF(1, 6), HE(-2, 1, 39), HF(5, 1), ...XM], 'Norvegia': [HF(1, 1), HE(-3, -2, 1, 39, 50), HF(5, 1), HF(5, 17), ...XM],
  'Austria': [HF(1, 1), HF(1, 6), HE(1, 39, 50, 60), HF(5, 1), HF(8, 15), HF(10, 26), HF(11, 1), HF(12, 8), ...XM], 'Grecia': [HF(1, 1), HF(1, 6), HF(3, 25), HE(-2, 1), HF(5, 1), HF(8, 15), HF(10, 28), HF(12, 25), HF(12, 26)],
  'Polonia': [HF(1, 1), HF(1, 6), HE(1, 60), HF(5, 1), HF(5, 3), HF(8, 15), HF(11, 1), HF(11, 11), HF(12, 24), HF(12, 25), HF(12, 26)], 'Turchia': [HF(1, 1), HF(4, 23), HF(5, 1), HF(5, 19), HF(7, 15), HF(8, 30), HF(10, 29)],
  'Stati Uniti': [HF(1, 1), HN(1, 1, 3), HN(2, 1, 3), HE(-2), HN(5, 1, -1), HF(6, 19, 1), HF(7, 4, 1), HN(9, 1, 1), HN(11, 4, 4), HF(12, 25, 1)],
  'Canada': [HF(1, 1), HN(2, 1, 3), HE(-2), { t: 'v' }, HF(7, 1), HN(8, 1, 1), HN(9, 1, 1), HN(10, 1, 2), HF(12, 25), HF(12, 26)],
  'Giappone': [HF(1, 1), HF(1, 2), HF(1, 3), HN(1, 1, 2), HF(2, 11), HF(2, 23), HF(3, 20), HF(4, 29), HF(5, 3), HF(5, 4), HF(5, 5), HN(7, 1, 3), HF(8, 11), HN(9, 1, 3), HF(9, 23), HN(10, 1, 2), HF(11, 3), HF(11, 23), HF(12, 31)],
  'Cina': [HF(1, 1), HC(-1, 0, 1, 2, 3, 4, 5), HF(4, 4), HF(5, 1), HF(5, 2), HF(5, 3), HR(10, 1, 7)], 'Hong Kong': [HF(1, 1), HC(0, 1, 2), HE(-2, 1), HF(4, 4), HF(5, 1), HF(7, 1), HF(10, 1), HF(12, 25), HF(12, 26)],
  'Corea del Sud': [HF(1, 1), HC(-1, 0, 1), HF(3, 1), HF(5, 5), HF(6, 6), HF(8, 15), HF(10, 3), HF(10, 9), HF(12, 25), HF(12, 31)], 'Taiwan': [HF(1, 1), HC(-2, -1, 0, 1, 2, 3, 4), HF(2, 28), HF(4, 4), HF(5, 1), HF(10, 10)],
  'Singapore': [HF(1, 1), HC(0, 1), HE(-2), HF(5, 1), HF(8, 9), HF(12, 25)], 'Australia': [HF(1, 1, 1), HF(1, 26, 1), HE(-2, 1), HF(4, 25), HN(6, 1, 2), HF(12, 25, 1), HF(12, 26, 1)],
  'India': [HF(1, 26), HE(-2), HF(4, 14), HF(5, 1), HF(8, 15), HF(10, 2), HF(12, 25)], 'Brasile': [HF(1, 1), HE(-48, -47, -2, 60), HF(4, 21), HF(5, 1), HF(9, 7), HF(10, 12), HF(11, 2), HF(11, 15), HF(12, 24), HF(12, 25), HF(12, 31)],
  'Messico': [HF(1, 1), HN(2, 1, 1), HN(3, 1, 3), HE(-3, -2), HF(5, 1), HF(9, 16), HF(11, 2), HN(11, 1, 3), HF(12, 12), HF(12, 25)], 'Sudafrica': [HF(1, 1), HF(3, 21), HE(-2, 1), HF(4, 27), HF(5, 1), HF(6, 16), HF(8, 9), HF(9, 24), HF(12, 16), HF(12, 25), HF(12, 26)],
  'Arabia Saudita': [HF(2, 22), HF(9, 23)]
};
M.isHol = function (ct, y, m, d) {
  const rules = M.HOL[ct] || [HF(1, 1), HF(12, 25)]; const dn = M.dnum(y, m, d), E = M.easter(y), wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  for (const r of rules) {
    if (r.t === 'f') { if (r.m === m && r.d === d) return true; if (r.obs) { const dd = new Date(Date.UTC(y, r.m - 1, r.d)).getUTCDay(); if (dd === 0 && dn === M.dnum(y, r.m, r.d) + 1) return true; if (dd === 6 && !(r.m === 1 && r.d === 1) && dn === M.dnum(y, r.m, r.d) - 1) return true; } }
    else if (r.t === 'e') { for (const o of r.o) if (dn === E + o) return true; }
    else if (r.t === 'n') { if (r.m === m && wd === r.wd && d === nth(y, m, r.wd, r.n)) return true; }
    else if (r.t === 'c') { const c = M.cny(y); for (const o of r.o) if (dn === c + o) return true; }
    else if (r.t === 'r') { if (m === r.m && d >= r.d1 && d <= r.d2) return true; }
    else if (r.t === 'v') { if (m === 5 && wd === 1 && d >= 18 && d <= 24) return true; }
  }
  return false;
};
// orari locali di negoziazione e fuso (ore rispetto a UTC, senza ora legale)
M.HRS = { 'Italia': ['09:00', '17:30', 'CET'], 'Germania': ['09:00', '17:30', 'CET'], 'Francia': ['09:00', '17:30', 'CET'], 'Spagna': ['09:00', '17:30', 'CET'], 'Paesi Bassi': ['09:00', '17:30', 'CET'], 'Svizzera': ['09:00', '17:30', 'CET'], 'Regno Unito': ['08:00', '16:30', 'GMT'], 'Svezia': ['09:00', '17:30', 'CET'], 'Danimarca': ['09:00', '17:00', 'CET'], 'Finlandia': ['10:00', '18:30', 'EET'], 'Norvegia': ['09:00', '16:20', 'CET'], 'Belgio': ['09:00', '17:30', 'CET'], 'Portogallo': ['08:00', '16:30', 'WET'], 'Austria': ['09:00', '17:30', 'CET'], 'Grecia': ['10:30', '17:20', 'EET'], 'Polonia': ['09:00', '17:00', 'CET'], 'Turchia': ['10:00', '18:00', 'TRT'], 'Stati Uniti': ['09:30', '16:00', 'ET'], 'Canada': ['09:30', '16:00', 'ET'], 'Giappone': ['09:00', '15:30', 'JST'], 'Cina': ['09:30', '15:00', 'CST'], 'Hong Kong': ['09:30', '16:00', 'HKT'], 'Corea del Sud': ['09:00', '15:30', 'KST'], 'Taiwan': ['09:00', '13:30', 'CST'], 'Singapore': ['09:00', '17:00', 'SGT'], 'Australia': ['10:00', '16:00', 'AEST'], 'India': ['09:15', '15:30', 'IST'], 'Brasile': ['10:00', '17:00', 'BRT'], 'Messico': ['08:30', '15:00', 'CST'], 'Sudafrica': ['09:00', '17:00', 'SAST'], 'Arabia Saudita': ['10:00', '15:00', 'AST'] };

// banche centrali: tasso di riferimento strutturale rispetto al tasso BCE e nome
{ const PO = { USD: .55, GBP: .35, CHF: -1.9, JPY: -2.2, CAD: .1, AUD: .35, SEK: 0, NOK: .8, DKK: 0, PLN: 1.5, TRY: 6, CNY: -.3, HKD: .55, INR: 3.8, KRW: .5, TWD: -1, SGD: 0, BRL: 7.2, MXN: 5, ZAR: 5.5, SAR: .55 };
  const CBN = { USD: 'Federal Reserve', GBP: 'Bank of England', CHF: 'Banca nazionale svizzera', JPY: 'Banca del Giappone', CAD: 'Banca del Canada', AUD: 'Banca d\'Australia', SEK: 'Riksbank', NOK: 'Norges Bank', DKK: 'Banca danese', PLN: 'Banca di Polonia', TRY: 'Banca centrale turca', CNY: 'Banca popolare cinese', HKD: 'Autorità monetaria di Hong Kong', INR: 'Banca di riserva indiana', KRW: 'Banca di Corea', TWD: 'Banca centrale di Taiwan', SGD: 'Autorità monetaria di Singapore', BRL: 'Banca centrale del Brasile', MXN: 'Banxico', ZAR: 'Banca di riserva sudafricana', SAR: 'Banca centrale saudita' };
  M.CUR.forEach(c => { c.po = PO[c.k] || 0; c.cbn = CBN[c.k] || 'Banca centrale'; });
  M.CT.forEach(c => { c.cu = c.cur === 'EUR' ? M.EURI : M.CUR_BY[c.cur]; }); }

M.ctMenu = function (ci) { const t = M.CT[ci].tn, mx = Math.max.apply(null, t); return mx >= 30 ? [2, 3, 5, 7, 10, 15, 20, 30] : mx >= 10 ? [2, 3, 5, 7, 10] : t; };
M.tnB = function (T) { return T < 1.02 ? 1 : T < 3.5 ? 2 : T < 7.5 ? 5 : T < 17 ? 10 : 30; };

M.BILLN = { Treasury: 'T-Bill', BTP: 'BOT', Bund: 'Bubill', OAT: 'BTF', Bonos: 'Letras', Gilt: 'UK T-Bill', JGB: 'JGB Bill' };
M.billTn = [.25, .5, 1];

M.EXVF = {mi:1.25,xe:1.13,pa:1.16,mc:1.18,he:1.2,at:1.42,vi:1.1,nq:1.36,tk:1.3,sh:1.22,sz:1.27,hk:1.34,ln:.75,br:.79,li:.79,wa:.81,to:.67,in:.58,sg:.68,au:.56,mx:.6,za:.56,kr:.85,tw:.85,sa:.92,is:1.07,os:.95};
for (const e of M.EXCH) e.vf = M.EXVF[e.k] || 1;


// ---- universo ampliato (partite nuove, ext >= 11): più titoli per le borse grandi e altre borse reali. Le partite già salvate usano l'universo base.
{
  const N = (k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, bct, sw, parent) => Object.assign(X(k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, bct, sw, []), { v1: 1, parent });
  M.EXCH_NEW = [
    N('bse', 'Borsa di Bombay (BSE)', 'Mumbai', 'India', 4, 'in', ['Ltd.', 'Limited'], 380, 5300, -.2, 'a', 13, { fin: 1.5, tec: 1.2, ene: 1.4, mat: 1.4 }, 'in'),
    N('kq', 'KOSDAQ', 'Seul', 'Corea del Sud', 3, 'ko', ['Co., Ltd.', 'Corp.'], 280, 1600, -.3, 'kr', 4, { tec: 2.4, san: 2.2, fin: .3 }, 'kr'),
    N('tpx', 'Borsa TPEx di Taipei', 'Taipei', 'Taiwan', 3, 'zh', ['Co., Ltd.', 'Corp.'], 200, 800, -.3, 'd4', 4, { tec: 2.6, ind: 1.4, san: 1.3 }, 'tw'),
    N('bj', 'Borsa di Pechino', 'Pechino', 'Cina', 3, 'zh', ['Co., Ltd.', 'Group Co., Ltd.'], 90, 250, -.5, 'sz', 4, { ind: 2, tec: 1.8, mat: 1.2 }, 'sz'),
    N('tsv', 'TSX Venture Exchange', 'Toronto', 'Canada', 2, 'en', ['Corp.', 'Inc.', 'Ltd.'], 210, 1700, -.5, 'a', 9, { mat: 3.2, ene: 1.8, tec: 1.2, san: 1.1 }, 'to'),
    N('du', 'Euronext Dublino', 'Dublino', 'Irlanda', 1, 'en', ['plc', 'Group plc'], 25, 30, -.2, 'a', 1, { fin: 1.6, dif: 1.5, san: 1.4 }, 'li'),
    N('aim', 'AIM Londra', 'Londra', 'Regno Unito', 1, 'en', ['plc', 'Group plc'], 200, 800, -.5, 'a', 5, { mat: 1.8, san: 1.6, tec: 1.4, ene: 1.2 }, 'ln'),
    N('nya', 'NYSE American', 'New York', 'Stati Uniti', 2, 'en', ['Inc.', 'Corp.', 'Co.'], 130, 250, -.4, 'a', 4, { mat: 2, ene: 1.8, san: 1.4 }, 'ny'),
    N('egm', 'Euronext Growth Milan', 'Milano', 'Italia', 0, 'it', ['S.p.A.'], 100, 190, -.4, 'a', 0, { tec: 1.4, ind: 1.5, cic: 1.3 }, 'mi')
  ];
  M.EXV_NEW = { bse: [1.0, 24, 1.2, 20, 4.6, 3.5], kq: [.5, 16, 1.4, 22, 2.7, 1.5], tpx: [.35, 20, 2.4, 24, 2.6, 0], bj: [.08, 28, 1.0, 24, 2.5, .5], tsv: [.12, 14, 1.0, 20, 3.5, 0], du: [.05, 15, 3.0, 17, 3.5, 0], aim: [.25, 14, 2.4, 21, 3.6, 0], nya: [.3, 16, 1.6, 21, 3.4, 0], egm: [.06, 16, 2.5, 21, 3.8, 0] };
  M.EXCH_ALL = M.EXCH.slice(); for (const e of M.EXCH_NEW) M.EXCH_ALL.push(e);
  M.EXCH_BASE = M.EXCH.slice(); for (const e of M.EXCH_BASE) e.cnt0 = e.cnt;
  // numero di titoli nell'universo ampliato (le borse grandi sono molto sotto-rappresentate nel base)
  const C1 = { mi: 230, xe: 230, pa: 185, mc: 115, am: 90, sw: 115, ln: 560, st: 160, cp: 70, he: 65, os: 90, br: 55, li: 45, vi: 60, at: 80, wa: 170, is: 210, ny: 680, nq: 820, to: 380, tk: 680, sh: 420, sz: 450, hk: 450, in: 420, kr: 450, tw: 240, sg: 115, au: 450, br_: 200, mx: 95, za: 115, sa: 120 };
  for (const e of M.EXCH_BASE) e.cnt1 = C1[e.k] || e.cnt0; for (const e of M.EXCH_NEW) { e.cnt0 = 0; e.cnt1 = e.cnt; }
  for (const e of M.EXCH_NEW) { const p = M.EX_BY[e.parent]; e.ix = []; }
  Object.assign(M.EXV, M.EXV_NEW);

  // ---- universo 2 (ext >= 12): altre valute, titoli di Stato e borse reali (Israele, Sud-Est asiatico, Golfo, Europa centro-orientale, Balcani, America latina, Egitto)
  M.CUR_BASE = M.CUR.slice(); M.CT_BASE = M.CT.slice(); M.NCT_B = M.CT.length;
  M.CUR_NEW = [
    { k: 'ILS', n: 'Nuovo shekel israeliano', s: '₪', f0: .25, u: 1, vol: 7, rb: -.15, dr: .3, po: 1.2, cbn: 'Banca d\'Israele' },
    { k: 'THB', n: 'Baht thailandese', s: '฿', f0: .026, u: 10, vol: 6, rb: .12, dr: -.4, po: .2, cbn: 'Banca di Thailandia' },
    { k: 'MYR', n: 'Ringgit malese', s: 'RM ', f0: .205, u: 1, vol: 6, rb: .15, dr: -.3, po: .5, cbn: 'Bank Negara Malaysia' },
    { k: 'IDR', n: 'Rupia indonesiana', s: 'Rp ', f0: .000057, u: 10000, vol: 8, rb: .28, dr: -2.5, po: 3.5, cbn: 'Banca d\'Indonesia' },
    { k: 'PHP', n: 'Peso filippino', s: '₱', f0: .016, u: 10, vol: 7, rb: .2, dr: -1.5, po: 2.5, cbn: 'Banca centrale delle Filippine' },
    { k: 'VND', n: 'Dong vietnamita', s: '₫', f0: .000036, u: 10000, vol: 5, rb: .15, dr: -2, po: 1.5, cbn: 'Banca statale del Vietnam' },
    { k: 'AED', n: 'Dirham degli Emirati', s: 'AED ', f0: .25, u: 1, vol: 0, rb: 0, dr: 0, peg: 'USD', po: .55, cbn: 'Banca centrale degli Emirati' },
    { k: 'QAR', n: 'Riyal del Qatar', s: 'QR ', f0: .25, u: 1, vol: 0, rb: 0, dr: 0, peg: 'USD', po: .55, cbn: 'Banca centrale del Qatar' },
    { k: 'CZK', n: 'Corona ceca', s: 'Kč ', f0: .041, u: 10, vol: 7, rb: .18, dr: 0, po: .4, cbn: 'Banca nazionale ceca' },
    { k: 'HUF', n: 'Fiorino ungherese', s: 'Ft ', f0: .0025, u: 100, vol: 10, rb: .28, dr: -1.5, po: 3.5, cbn: 'Banca nazionale d\'Ungheria' },
    { k: 'RON', n: 'Leu rumeno', s: 'lei ', f0: .2, u: 1, vol: 4.5, rb: .2, dr: -1.5, po: 3, cbn: 'Banca nazionale di Romania' },
    { k: 'RSD', n: 'Dinaro serbo', s: 'din ', f0: .0085, u: 100, vol: 3, rb: .1, dr: -1, po: 2.5, cbn: 'Banca nazionale di Serbia' },
    { k: 'CLP', n: 'Peso cileno', s: 'CL$', f0: .00098, u: 1000, vol: 11, rb: .3, dr: -1.5, po: 3, cbn: 'Banca centrale del Cile' },
    { k: 'COP', n: 'Peso colombiano', s: 'CO$', f0: .00022, u: 1000, vol: 12, rb: .32, dr: -2.5, po: 5.5, cbn: 'Banca della Repubblica' },
    { k: 'EGP', n: 'Sterlina egiziana', s: 'E£', f0: .019, u: 10, vol: 14, rb: .3, dr: -8, po: 9, cbn: 'Banca centrale d\'Egitto' }
  ];
  const CTN = (cur, n, bn, tkc, off, base, vol, tn) => ({ cur, n, bn, tkc, off, base, vol, tn });
  M.CT_NEW = [
    CTN('ILS', 'Israele', 'Shahar', 'ISR', 1.2, .6, 1.0, [2, 5, 10]), CTN('THB', 'Thailandia', 'Bond thailandesi', 'THA', .2, .3, .6, [2, 5, 10]), CTN('MYR', 'Malesia', 'MGS', 'MYS', .8, .3, .6, [2, 5, 10]),
    CTN('IDR', 'Indonesia', 'Bond indonesiani', 'IDN', 4.2, 1.0, 1.3, [2, 5, 10]), CTN('PHP', 'Filippine', 'Bond filippini', 'PHL', 3.5, .8, 1.2, [2, 5, 10]), CTN('VND', 'Vietnam', 'Bond vietnamiti', 'VNM', 2.0, 1.0, 1.0, [2, 5, 10]),
    CTN('AED', 'Emirati Arabi Uniti', 'Bond emiratini', 'ARE', .6, .2, .6, [2, 5, 10]), CTN('QAR', 'Qatar', 'Bond qatarioti', 'QAT', .5, .3, .6, [2, 5, 10]), CTN('CZK', 'Repubblica Ceca', 'Bond cechi', 'CZE', 1.4, .6, 1.0, [2, 5, 10]),
    CTN('HUF', 'Ungheria', 'Bond ungheresi', 'HUN', 4.5, 1.2, 1.6, [2, 5, 10]), CTN('RON', 'Romania', 'Bond rumeni', 'ROU', 5.0, 1.4, 1.6, [2, 5, 10]), CTN('RSD', 'Serbia', 'Bond serbi', 'SRB', 3.8, 1.5, 1.4, [2, 5]),
    CTN('CLP', 'Cile', 'Bonos BCU', 'CHL', 2.5, 1.0, 1.2, [2, 5, 10]), CTN('COP', 'Colombia', 'TES', 'COL', 7.5, 2.5, 1.8, [2, 5, 10]), CTN('EGP', 'Egitto', 'Bond egiziani', 'EGY', 12, 3.5, 2.6, [2, 5]),
    CTN('EUR', 'Croazia', 'Bond croati', 'HRV', .15, .9, .9, [2, 5, 10]), CTN('EUR', 'Slovenia', 'Bond sloveni', 'SVN', 0, .5, .7, [2, 5, 10]), CTN('EUR', 'Bulgaria', 'Bond bulgari', 'BGR', .25, .8, .9, [2, 5, 10])
  ];
  const BC = k => M.NCT_B + M.CT_NEW.findIndex(c => c.n === k);
  const N2 = (k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, sw, bctName) => Object.assign(X(k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, BC(bctName || ct), sw, []), { v1: 2, parent: null });
  M.EXCH_NEW2 = [
    N2('tlv', 'Borsa di Tel Aviv', 'Tel Aviv', 'Israele', 4, 'he', ['Ltd.'], 90, 450, -.2, 'a', { tec: 2.2, fin: 1.7, san: 1.5, imm: 1.4 }),
    N2('set', 'Borsa della Thailandia (SET)', 'Bangkok', 'Thailandia', 4, 'th', ['PCL', 'Public Co. Ltd.'], 120, 900, -.3, 'a', { ene: 1.8, fin: 1.5, dif: 1.4, tel: 1.3 }),
    N2('bsm', 'Bursa Malaysia', 'Kuala Lumpur', 'Malesia', 4, 'id', ['Berhad', 'Bhd'], 110, 1000, -.3, 'a', { fin: 1.9, mat: 1.4, uti: 1.5, dif: 1.4 }),
    N2('idx', 'Borsa dell\'Indonesia (IDX)', 'Giacarta', 'Indonesia', 4, 'id', ['Tbk', 'Tbk PT'], 130, 900, -.3, 'a', { fin: 2.2, mat: 1.8, ene: 1.6, dif: 1.4 }),
    N2('pse', 'Borsa delle Filippine (PSE)', 'Manila', 'Filippine', 4, 'en', ['Inc.', 'Corp.'], 50, 280, -.4, 'a', { imm: 2.2, fin: 1.7, uti: 1.5, ind: 1.4 }),
    N2('hose', 'Borsa di Ho Chi Minh (HOSE)', 'Ho Chi Minh', 'Vietnam', 4, 'vi', ['JSC', 'Joint Stock Co.'], 90, 400, -.4, 'a', { fin: 2.2, imm: 2, mat: 1.5, dif: 1.3 }),
    N2('dfm', 'Dubai Financial Market', 'Dubai', 'Emirati Arabi Uniti', 4, 'ar', ['PJSC'], 45, 70, -.3, 'a', { fin: 2.4, imm: 2.4, ind: 1.3 }),
    N2('adx', 'Borsa di Abu Dhabi (ADX)', 'Abu Dhabi', 'Emirati Arabi Uniti', 4, 'ar', ['PJSC', 'PSC'], 50, 100, -.2, 'a', { ene: 2.4, fin: 1.8, uti: 1.6, tel: 1.3 }),
    N2('qse', 'Borsa del Qatar', 'Doha', 'Qatar', 4, 'ar', ['QPSC', 'Q.P.S.C.'], 45, 50, -.2, 'a', { fin: 2.6, ene: 1.8, ind: 1.5 }),
    N2('prg', 'Borsa di Praga', 'Praga', 'Repubblica Ceca', 4, 'cs', ['a.s.'], 14, 25, -.4, 'a', { ene: 2.4, fin: 2, uti: 1.6 }),
    N2('bud', 'Borsa di Budapest', 'Budapest', 'Ungheria', 4, 'hu', ['Nyrt.', 'Zrt.'], 35, 45, -.4, 'a', { fin: 2.2, san: 1.8, ene: 1.8 }),
    N2('buc', 'Borsa di Bucarest', 'Bucarest', 'Romania', 4, 'ro', ['S.A.'], 60, 80, -.5, 'a', { ene: 2.4, fin: 2.2, uti: 1.7 }),
    N2('beg', 'Borsa di Belgrado', 'Belgrado', 'Serbia', 4, 'sl', ['a.d.'], 30, 70, -.6, 'a', { ene: 2, dif: 1.8, fin: 1.5 }),
    N2('zag', 'Borsa di Zagabria', 'Zagabria', 'Croazia', 1, 'sl', ['d.d.'], 40, 100, -.5, 'a', { tur: 1, dif: 1.7, ene: 1.5, fin: 1.6 }),
    N2('lju', 'Borsa di Lubiana', 'Lubiana', 'Slovenia', 1, 'sl', ['d.d.'], 16, 30, -.5, 'a', { san: 2, ene: 1.8, fin: 1.6 }),
    N2('sof', 'Borsa di Sofia', 'Sofia', 'Bulgaria', 1, 'sl', ['AD'], 35, 100, -.6, 'a', { fin: 2, ene: 1.6, uti: 1.6 }),
    N2('scl', 'Borsa di Santiago', 'Santiago', 'Cile', 4, 'es', ['S.A.'], 60, 200, -.3, 'a', { mat: 2.2, uti: 1.8, dif: 1.5, fin: 1.3 }),
    N2('bvc', 'Borsa di Bogotà', 'Bogotà', 'Colombia', 4, 'es', ['S.A.'], 30, 60, -.5, 'a', { ene: 2.4, fin: 2.2, uti: 1.6 }),
    N2('cai', 'Borsa Egiziana (EGX)', 'Il Cairo', 'Egitto', 4, 'ar', ['S.A.E.'], 60, 230, -.6, 'a', { fin: 2.2, imm: 2, ind: 1.5, dif: 1.4 })
  ];
  Object.assign(M.EXV, { tlv: [.35, 16, 2.5, 19, 4.5, 1], set: [.4, 15, 3.4, 19, 4.5, 1.5], bsm: [.35, 15, 3.6, 19, 4.5, 1.5], idx: [.5, 13, 3.6, 19, 5, 3], pse: [.1, 13, 2.2, 19, 4.5, 2], hose: [.12, 14, 1.6, 19, 4.5, 3.5], dfm: [.15, 10, 4.5, 17, 5.7, 1.5], adx: [.35, 18, 2.6, 19, 5.3, 1.5], qse: [.2, 12, 4.5, 18, 5.1, 1.5], prg: [.04, 11, 6, 18, 5.1, 2], bud: [.07, 8, 4, 18, 5.1, 3], buc: [.08, 9, 5, 18, 5.1, 3], beg: [.01, 12, 3, 19, 4.5, 2], zag: [.03, 11, 3.5, 19, 4.5, 1.5], lju: [.02, 10, 4, 19, 4.5, 1], sof: [.025, 9, 3.5, 19, 4.5, 2], scl: [.18, 11, 4.5, 18, 5.1, 2], bvc: [.08, 8, 5.5, 18, 5.1, 4], cai: [.1, 8, 4, 18, 5.1, 7] });
  Object.assign(EXC, { tlv: 'ILS', set: 'THB', bsm: 'MYR', idx: 'IDR', pse: 'PHP', hose: 'VND', dfm: 'AED', adx: 'AED', qse: 'QAR', prg: 'CZK', bud: 'HUF', buc: 'RON', beg: 'RSD', zag: 'EUR', lju: 'EUR', sof: 'EUR', scl: 'CLP', bvc: 'COP', cai: 'EGP' });
  Object.assign(SY, {
    he: { o: ['sh', 'm', 'y', 'd', 'b', 'g', 'l', 'n', 'r', 't', 'k', 'z', 'ts', 'h'], v: ['a', 'e', 'i', 'o', 'u'], c: ['', '', 'n', 'l', 'r', 'm', 't'], suf: ['ov', 'man', 'berg', 'el', 'on', 'it', 'ai', 'ia', 'tov', 'ron'], pre: ['Tel', 'Kfar', 'Ramat', 'Gan', 'Neve'] },
    th: { o: ['s', 'p', 'k', 't', 'ch', 'm', 'n', 'th', 'r', 'l', 'w', 'ph', 'kh'], v: ['a', 'i', 'u', 'o', 'e', 'ai', 'ua', 'ao'], c: ['', 'n', 'ng', 'm', 't'], suf: ['porn', 'chai', 'sak', 'wat', 'pong', 'kul', 'rat', 'sit'], pre: ['Siam', 'Thai', 'Bang', 'Chao', 'Sri'] },
    id: { o: ['b', 'd', 'g', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'w', 'ng', 'sr'], v: ['a', 'i', 'u', 'e', 'o', 'ai'], c: ['', '', 'n', 'ng', 'r', 'm', 'h'], suf: ['wan', 'ndo', 'jaya', 'karta', 'mulyo', 'tama', 'sari', 'yanto', 'putra'], pre: ['Nusa', 'Bumi', 'Surya', 'Sinar', 'Maju', 'Citra'] },
    vi: { o: ['n', 't', 'l', 'h', 'th', 'ph', 'kh', 'tr', 'ng', 'v', 'd', 'b', 'm', 'q', 'c'], v: ['a', 'o', 'u', 'i', 'e', 'ie', 'ua', 'uo'], c: ['', 'n', 'ng', 'm', 't', 'c', 'p'], suf: ['an', 'anh', 'hung', 'phat', 'tien', 'thanh', 'long', 'dat'], pre: ['Viet', 'Sai Gon', 'Ha Noi', 'Hoa', 'Dai', 'Phu'] },
    cs: { o: ['b', 'd', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'kr', 'pr', 'st', 'dr'], v: ['a', 'e', 'i', 'o', 'u', 'y', 'á', 'é'], c: ['', '', 'n', 'k', 'l', 'r', 's', 't'], suf: ['ský', 'ický', 'ová', 'ek', 'ák', 'ice', 'any', 'ov', 'ín'], pre: ['Praga', 'Morava', 'Bohemia', 'Sudety', 'Vltava'] },
    hu: { o: ['b', 'd', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'gy', 'sz', 'cs', 'kr', 'fr'], v: ['a', 'e', 'i', 'o', 'u', 'ö', 'ü', 'á', 'é'], c: ['', 'n', 'r', 'l', 's', 't', 'k', 'm'], suf: ['ffy', 'hegyi', 'falvi', 'házi', 'ász', 'ós', 'ok', 'ing', 'ár'], pre: ['Duna', 'Tisza', 'Balaton', 'Magyar', 'Buda'] },
    ro: { o: ['b', 'c', 'd', 'f', 'g', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'pr', 'tr', 'gr'], v: ['a', 'e', 'i', 'o', 'u', 'ă', 'â'], c: ['', '', 'n', 'r', 'l', 's', 't'], suf: ['escu', 'eanu', 'ar', 'ici', 'ion', 'ul', 'aș', 'ilă', 'ești'], pre: ['Carpați', 'Dunărea', 'Transilvania', 'Bucovina', 'Dacia'] },
    sl: { o: ['b', 'd', 'g', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'z', 'br', 'kr', 'pr', 'st', 'tr', 'gr', 'č', 'š'], v: ['a', 'e', 'i', 'o', 'u'], c: ['', '', 'n', 'r', 'l', 'k', 's', 'm'], suf: ['ić', 'ović', 'ski', 'ec', 'ac', 'ar', 'nik', 'ica', 'ovac', 'ina'], pre: ['Jadran', 'Sava', 'Dunav', 'Balkan', 'Adria', 'Morava'] }
  });
  const WDS2 = {
    he: 'Tekhnologiyot,Maarakhot,Tokhna,Elektronika|Bank,Bitukh,Finansim,Hon|Farma,Briut,Biotekh,Ofi|Energia,Neft,Gaz,Mitkhadshot|Ofna,Rekhev,Nofesh,Yukra|Mazon,Mashkaot,Smikha,Khimikalim|Taasiya,Mekhonot,Bniya,Lojistika|Mitkhanot,Plada,Neyar,Khomrim|Mayim,Reshatot,Sherutim,Svivá|Nadlan,Dirot,Misradim,Karka|Tikshoret,Media,Selulari,Internet',
    th: 'Technology,Electronics,Software,Digital|Bank,Insurance,Finance,Capital|Pharma,Hospital,Healthcare,Medical|Energy,Petroleum,Gas,Power|Auto,Retail,Hotels,Travel|Foods,Beverage,Agro,Consumer|Industrial,Engineering,Construction,Logistics|Steel,Chemicals,Paper,Plastics|Water,Utilities,Energy Service,Environment|Property,Land,Residence,Estate|Telecom,Media,Broadcast,Communication',
    id: 'Teknologi,Sistem,Perangkat Lunak,Elektronik|Bank,Asuransi,Keuangan,Modal|Farmasi,Kesehatan,Bioteknologi,Diagnostik|Energi,Minyak,Gas,Batubara|Otomotif,Ritel,Pariwisata,Mode|Pangan,Minuman,Konsumen,Perkebunan|Industri,Mesin,Konstruksi,Logistik|Logam,Kimia,Baja,Kertas|Listrik,Air,Jasa,Lingkungan|Properti,Perumahan,Perkantoran,Tanah|Telekomunikasi,Media,Penyiaran,Komunikasi',
    vi: 'Cong nghe,He thong,Phan mem,Dien tu|Ngan hang,Bao hiem,Tai chinh,Chung khoan|Duoc,Y te,Cong nghe sinh hoc,Benh vien|Nang luong,Dau khi,Dien,Than|Xe hoi,Ban le,Du lich,Thoi trang|Thuc pham,Do uong,Nong san,Tieu dung|Cong nghiep,Co khi,Xay dung,Van tai|Thep,Hoa chat,Giay,Nhua|Dien luc,Nuoc,Moi truong,Dich vu|Bat dong san,Dia oc,Nha o,Van phong|Vien thong,Truyen thong,Phat thanh,Internet',
    cs: 'Technologie,Systémy,Software,Elektronika|Banka,Pojišťovna,Finance,Kapitál|Farmacie,Zdraví,Biotechnologie,Diagnostika|Energie,Ropa,Plyn,Obnovitelné|Móda,Automobily,Cestování,Luxus|Potraviny,Nápoje,Obchod,Zemědělství|Průmysl,Stroje,Stavebnictví,Logistika|Kovy,Chemie,Ocel,Papír|Voda,Sítě,Služby,Životní prostředí|Nemovitosti,Bydlení,Kanceláře,Pozemky|Telekom,Média,Vydavatelství,Komunikace',
    hu: 'Technológia,Rendszerek,Szoftver,Elektronika|Bank,Biztosító,Pénzügy,Tőke|Gyógyszer,Egészség,Biotechnológia,Diagnosztika|Energia,Olaj,Gáz,Megújuló|Divat,Autó,Utazás,Luxus|Élelmiszer,Ital,Kereskedelem,Mezőgazdaság|Ipar,Gépgyártás,Építőipar,Logisztika|Fém,Vegyipar,Acél,Papír|Víz,Hálózat,Szolgáltatás,Környezet|Ingatlan,Lakás,Iroda,Telek|Telekom,Média,Kiadó,Kommunikáció',
    ro: 'Tehnologie,Sisteme,Software,Electronice|Banca,Asigurări,Finanțe,Capital|Farma,Sănătate,Biotehnologie,Diagnostic|Energie,Petrol,Gaze,Regenerabile|Modă,Auto,Turism,Lux|Alimente,Băuturi,Comerț,Agricultură|Industrie,Utilaje,Construcții,Logistică|Metale,Chimie,Oțel,Hârtie|Apă,Rețele,Servicii,Mediu|Imobiliare,Locuințe,Birouri,Terenuri|Telecom,Media,Editură,Comunicații',
    sl: 'Tehnologija,Sistemi,Softver,Elektronika|Banka,Osiguranje,Finansije,Kapital|Farmacija,Zdravlje,Biotehnologija,Dijagnostika|Energija,Nafta,Gas,Obnovljivi|Moda,Auto,Turizam,Luksuz|Prehrana,Pića,Trgovina,Poljoprivreda|Industrija,Strojevi,Građevina,Logistika|Metali,Kemija,Čelik,Papir|Voda,Mreže,Usluge,Okoliš|Nekretnine,Stanovi,Uredi,Zemljište|Telekom,Mediji,Izdavaštvo,Komunikacije'
  };
  for (const k in WDS2) WD[k] = WDS2[k].split('|').map(s => s.split(','));
  Object.assign(M.FLAGC, { 'Israele': 'il', 'Thailandia': 'th', 'Malesia': 'my', 'Indonesia': 'id', 'Filippine': 'ph', 'Vietnam': 'vn', 'Emirati Arabi Uniti': 'ae', 'Qatar': 'qa', 'Repubblica Ceca': 'cz', 'Ungheria': 'hu', 'Romania': 'ro', 'Serbia': 'rs', 'Croazia': 'hr', 'Slovenia': 'si', 'Bulgaria': 'bg', 'Cile': 'cl', 'Colombia': 'co', 'Egitto': 'eg' });
  Object.assign(M.HRS, { 'Israele': ['09:59', '17:25', 'IST'], 'Thailandia': ['10:00', '16:30', 'ICT'], 'Malesia': ['09:00', '17:00', 'MYT'], 'Indonesia': ['09:00', '15:50', 'WIB'], 'Filippine': ['09:30', '15:30', 'PHT'], 'Vietnam': ['09:00', '15:00', 'ICT'], 'Emirati Arabi Uniti': ['10:00', '15:00', 'GST'], 'Qatar': ['09:30', '13:15', 'AST'], 'Repubblica Ceca': ['09:00', '16:20', 'CET'], 'Ungheria': ['09:00', '17:00', 'CET'], 'Romania': ['10:00', '18:00', 'EET'], 'Serbia': ['09:00', '14:00', 'CET'], 'Croazia': ['09:00', '16:00', 'CET'], 'Slovenia': ['09:30', '16:00', 'CET'], 'Bulgaria': ['10:00', '16:55', 'EET'], 'Cile': ['09:30', '17:00', 'CLT'], 'Colombia': ['09:30', '16:00', 'COT'], 'Egitto': ['10:00', '14:30', 'EET'] });
  for (const e of M.EXCH_NEW2) e.cnt0 = 0, e.cnt1 = e.cnt;
  M.EXCH_ALL = M.EXCH_ALL.concat(M.EXCH_NEW2);

  /* ---------- universo 6 (ext 34): altre borse, valute e paesi ---------- */
  M.CUR_NEW3 = [
    { k: 'ARS', n: 'Peso argentino', s: 'AR$', f0: .0009, u: 1000, vol: 20, rb: .45, dr: -9, po: 10, cbn: 'Banca centrale argentina' },
    { k: 'PEN', n: 'Sol peruviano', s: 'S/ ', f0: .25, u: 1, vol: 5, rb: .15, dr: -.3, po: 1.5, cbn: 'Banca centrale di riserva del Perù' },
    { k: 'PKR', n: 'Rupia pakistana', s: 'Rs ', f0: .0033, u: 100, vol: 8, rb: .3, dr: -6, po: 8, cbn: 'Banca statale del Pakistan' },
    { k: 'NGN', n: 'Naira nigeriana', s: '₦', f0: .0006, u: 1000, vol: 16, rb: .4, dr: -9, po: 10, cbn: 'Banca centrale della Nigeria' },
    { k: 'KES', n: 'Scellino keniota', s: 'KSh ', f0: .0071, u: 100, vol: 7, rb: .2, dr: -3, po: 5.5, cbn: 'Banca centrale del Kenya' },
    { k: 'MAD', n: 'Dirham marocchino', s: 'MAD ', f0: .1, u: 1, vol: 3.5, rb: .12, dr: -.2, po: 1, cbn: 'Bank Al-Maghrib' },
    { k: 'KWD', n: 'Dinaro kuwaitiano', s: 'KD ', f0: 3, u: 1, vol: 2, rb: .05, dr: 0, po: .5, cbn: 'Banca centrale del Kuwait' }
  ];
  M.CT_NEW3 = [
    CTN('ARS', 'Argentina', 'Bonar', 'ARG', 14, 6, 3.5, [2, 5]), CTN('PEN', 'Perù', 'Bond peruviani', 'PER', 2.5, .9, 1.1, [2, 5, 10]), CTN('PKR', 'Pakistan', 'Bond pakistani', 'PAK', 8, 2.5, 2.2, [2, 5]),
    CTN('NGN', 'Nigeria', 'Bond nigeriani', 'NGA', 9, 3, 2.2, [2, 5]), CTN('KES', 'Kenya', 'Bond kenioti', 'KEN', 7, 2.5, 2, [2, 5]), CTN('MAD', 'Marocco', 'Bond marocchini', 'MAR', 1.5, .6, .9, [2, 5, 10]),
    CTN('KWD', 'Kuwait', 'Bond kuwaitiani', 'KWT', .8, .3, .6, [2, 5]), CTN('EUR', 'Estonia', 'Bond estoni', 'EST', .3, .8, .9, [2, 5]), CTN('EUR', 'Lettonia', 'Bond lettoni', 'LVA', .4, .9, .9, [2, 5]),
    CTN('EUR', 'Lituania', 'Bond lituani', 'LTU', .35, .8, .9, [2, 5]), CTN('EUR', 'Lussemburgo', 'Bond lussemburghesi', 'LUX', 0, .3, .5, [2, 5, 10])
  ];
  const BC3 = k => M.NCT_B + M.CT_NEW.length + M.CT_NEW3.findIndex(c => c.n === k);
  const N3 = (k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, sw) => Object.assign(X(k, n, city, ct, reg, lang, lg, cnt, real, cm, tks, BC3(ct), sw, []), { v1: 6, parent: null });
  M.EXCH_NEW3 = [
    N3('byma', 'Borsa di Buenos Aires (BYMA)', 'Buenos Aires', 'Argentina', 4, 'es', ['S.A.'], 28, 85, -.5, 'a', { ene: 2.4, fin: 2.2, mat: 1.6 }),
    N3('bvl', 'Borsa di Lima (BVL)', 'Lima', 'Perù', 4, 'es', ['S.A.A.'], 22, 200, -.4, 'a', { mat: 2.6, fin: 2, uti: 1.5 }),
    N3('psx', 'Borsa del Pakistan (PSX)', 'Karachi', 'Pakistan', 4, 'en', ['Ltd.'], 55, 530, -.5, 'a', { fin: 2.4, ene: 2, mat: 1.7 }),
    N3('ngx', 'Borsa della Nigeria (NGX)', 'Lagos', 'Nigeria', 4, 'en', ['Plc'], 35, 150, -.6, 'a', { fin: 2.6, ene: 2, dif: 1.6 }),
    N3('nse', 'Borsa di Nairobi (NSE)', 'Nairobi', 'Kenya', 4, 'en', ['PLC', 'Ltd'], 18, 60, -.5, 'a', { fin: 2.4, tel: 2, dif: 1.6 }),
    N3('csm', 'Borsa di Casablanca', 'Casablanca', 'Marocco', 4, 'fr', ['S.A.'], 24, 75, -.4, 'a', { fin: 2.4, tel: 1.7, imm: 1.6 }),
    N3('kwt', 'Boursa Kuwait', 'Kuwait City', 'Kuwait', 4, 'ar', ['K.S.C.P.', 'K.S.C.'], 40, 140, -.3, 'a', { fin: 2.8, imm: 1.8, ind: 1.5 }),
    N3('tll', 'Nasdaq Tallinn', 'Tallinn', 'Estonia', 1, 'en', ['AS'], 10, 25, -.4, 'a', { ene: 1.6, fin: 2, dif: 1.5 }),
    N3('rig', 'Nasdaq Riga', 'Riga', 'Lettonia', 1, 'en', ['AS'], 10, 25, -.4, 'a', { fin: 2, ene: 1.6, uti: 1.5 }),
    N3('vln', 'Nasdaq Vilnius', 'Vilnius', 'Lituania', 1, 'en', ['AB'], 12, 30, -.4, 'a', { ene: 1.8, fin: 1.8, dif: 1.5 }),
    N3('lux', 'Borsa del Lussemburgo', 'Lussemburgo', 'Lussemburgo', 1, 'fr', ['S.A.'], 14, 25, -.3, 'a', { fin: 2.6, ind: 2, mat: 1.6 })
  ];
  Object.assign(M.EXV, { byma: [.12, 9, 3, 19, 5.5, 4], bvl: [.1, 11, 4, 19, 5.1, 2], psx: [.12, 7, 7, 19, 5.5, 4], ngx: [.1, 8, 5, 19, 5.5, 5], nse: [.04, 8, 6, 19, 5.1, 3], csm: [.1, 15, 3.5, 19, 4.5, 1.5], kwt: [.25, 14, 3.5, 19, 4.5, 1], tll: [.015, 14, 5, 19, 4.5, 1.5], rig: [.012, 13, 5, 19, 4.5, 1.5], vln: [.02, 13, 4.5, 19, 4.5, 1.5], lux: [.05, 13, 4, 21, 3.5, 0] });
  Object.assign(EXC, { byma: 'ARS', bvl: 'PEN', psx: 'PKR', ngx: 'NGN', nse: 'KES', csm: 'MAD', kwt: 'KWD', tll: 'EUR', rig: 'EUR', vln: 'EUR', lux: 'EUR' });
  Object.assign(M.FLAGC, { 'Argentina': 'ar', 'Perù': 'pe', 'Pakistan': 'pk', 'Nigeria': 'ng', 'Kenya': 'ke', 'Marocco': 'ma', 'Kuwait': 'kw', 'Estonia': 'ee', 'Lettonia': 'lv', 'Lituania': 'lt', 'Lussemburgo': 'lu' });
  Object.assign(M.HRS, { 'Argentina': ['11:00', '17:00', 'ART'], 'Perù': ['09:00', '16:00', 'PET'], 'Pakistan': ['09:32', '15:30', 'PKT'], 'Nigeria': ['10:00', '14:30', 'WAT'], 'Kenya': ['09:00', '15:00', 'EAT'], 'Marocco': ['09:30', '15:30', 'WET'], 'Kuwait': ['09:00', '12:40', 'AST'], 'Estonia': ['10:00', '16:00', 'EET'], 'Lettonia': ['10:00', '16:00', 'EET'], 'Lituania': ['10:00', '16:00', 'EET'], 'Lussemburgo': ['09:00', '17:30', 'CET'] });
  for (const e of M.EXCH_NEW3) e.cnt0 = 0, e.cnt1 = e.cnt;
  { const C7 = { byma: 50, bvl: 40, ngx: 55, nse: 40, csm: 45, kwt: 60, tll: 28, rig: 28, vln: 28, lux: 28 }; for (const e of M.EXCH_NEW3) e.cnt7 = C7[e.k] || e.cnt; }
  M.IDX_BASE = M.IDX.slice(); M.IDX_N0 = M.IDX.length;
  { const I = (k, n, ex, top, base, cty, reg, wt) => ({ k, n, ex, top, base, wt: wt || 'cap', etf: 0, from: 0, cty, reg });
    M.IDX_NEW = [
      I('ta35', 'TA-35', ['tlv'], 35, 2100, 'Israele', 4), I('set50', 'SET50', ['set'], 50, 1400, 'Thailandia', 4), I('klci', 'KLCI 30', ['bsm'], 30, 1500, 'Malesia', 4), I('lq45', 'LQ45', ['idx'], 45, 950, 'Indonesia', 4),
      I('psei', 'PSEi 30', ['pse'], 30, 6500, 'Filippine', 4), I('vn30', 'VN30', ['hose'], 30, 1250, 'Vietnam', 4), I('dfmgi', 'DFM 30', ['dfm'], 30, 4500, 'Emirati Arabi Uniti', 4), I('adxgi', 'ADX 40', ['adx'], 40, 9500, 'Emirati Arabi Uniti', 4),
      I('qeidx', 'QE 20', ['qse'], 20, 10500, 'Qatar', 4), I('px', 'PX Praga', ['prg'], 10, 1800, 'Repubblica Ceca', 4), I('bux', 'BUX', ['bud'], 15, 80000, 'Ungheria', 4), I('bet', 'BET', ['buc'], 20, 18000, 'Romania', 4),
      I('belex', 'BELEX 15', ['beg'], 15, 900, 'Serbia', 4), I('crobex', 'CROBEX', ['zag'], 30, 3000, 'Croazia', 1), I('sbitop', 'SBITOP', ['lju'], 10, 1600, 'Slovenia', 1), I('sofix', 'SOFIX', ['sof'], 15, 900, 'Bulgaria', 1),
      I('ipsa', 'IPSA', ['scl'], 30, 6500, 'Cile', 4), I('colcap', 'COLCAP', ['bvc'], 20, 1600, 'Colombia', 4), I('egx30', 'EGX 30', ['cai'], 30, 30000, 'Egitto', 4),
      I('kosdaq', 'KOSDAQ 150', ['kq'], 150, 1300, 'Corea del Sud', 3), I('tpex', 'TPEx 50', ['tpx'], 50, 280, 'Taiwan', 3), I('bse100', 'BSE 100', ['bse'], 100, 25000, 'India', 4), I('bj50', 'Pechino 50', ['bj'], 50, 1000, 'Cina', 3),
      I('tsxv', 'TSX Venture 100', ['tsv'], 100, 650, 'Canada', 2), I('aim100', 'AIM 100', ['aim'], 100, 4000, 'Regno Unito', 1), I('nyaa', 'NYSE American 50', ['nya'], 50, 2500, 'Stati Uniti', 2), I('egmi', 'Euronext Growth Milan 40', ['egm'], 40, 1700, 'Italia', 0), I('iseq', 'ISEQ 20', ['du'], 20, 9500, 'Irlanda', 1),
      I('asean', 'ASEAN 100', ['set', 'bsm', 'idx', 'pse', 'hose', 'sg'], 100, 1000, 'Sud-Est asiatico', 4), I('gcc', 'Golfo GCC 60', ['qse', 'dfm', 'adx', 'sa'], 60, 1000, 'Golfo', 4),
      I('balk', 'Balcani 50', ['zag', 'lju', 'beg', 'sof', 'buc'], 50, 1000, 'Balcani', 1), I('ceeu', 'Europa Centro-Orientale 60', ['wa', 'prg', 'bud', 'buc'], 60, 1000, 'Europa centro-orientale', 4),
      I('latam', 'America Latina 80', ['br_', 'mx', 'scl', 'bvc'], 80, 1000, 'America Latina', 4), I('mea', 'Medio Oriente e Africa 100', ['tlv', 'sa', 'za', 'cai', 'qse', 'dfm', 'adx'], 100, 1000, 'Medio Oriente e Africa', 4)
    ]; }
  { const I3 = (k, n, ex, top, from, cty, reg, base) => ({ k, n, ex, top, from: from || 0, base: base || 1000, wt: 'cap', etf: 0, cty, reg });
    const AFR = ['ngx', 'nse', 'csm', 'za', 'cai'], FRO = ['byma', 'psx', 'ngx', 'nse', 'kwt', 'csm', 'bvl', 'hose'], BALT = ['tll', 'rig', 'vln'], NORD = ['st', 'cp', 'he', 'os'];
    M.IDX_NEW3 = [
      I3('merval', 'MERVAL', ['byma'], 15, 0, 'Argentina', 4, 1500), I3('bvlgen', 'S&P/BVL Perù Generale', ['bvl'], 15, 0, 'Perù', 4, 22000), I3('kse100', 'KSE-100', ['psx'], 30, 0, 'Pakistan', 4, 60000),
      I3('ngxasi', 'NGX All-Share', ['ngx'], 25, 0, 'Nigeria', 4, 55000), I3('nse20', 'NSE 20', ['nse'], 12, 0, 'Kenya', 4, 1900), I3('masi', 'MASI', ['csm'], 20, 0, 'Marocco', 4, 11000),
      I3('kwmain', 'Kuwait Main 50', ['kwt'], 30, 0, 'Kuwait', 4, 6500), I3('baltic', 'OMX Baltic Benchmark', BALT, 20, 0, 'Paesi baltici', 1, 800), I3('lux', 'LuxX', ['lux'], 8, 0, 'Lussemburgo', 1, 1700),
      I3('afr50', 'Africa 50', AFR, 50, 0, 'Africa', 4, 1000), I3('front', 'Mercati di frontiera 60', FRO, 60, 0, 'Mercati di frontiera', 4, 1000),
      I3('nordic', 'Paesi nordici 40', NORD, 40, 0, 'Paesi nordici', 1, 1000), I3('benelux', 'Benelux 60', ['am', 'br', 'lux'], 60, 0, 'Benelux', 1, 1000), I3('iberia', 'Penisola iberica 50', ['mc', 'li'], 50, 0, 'Penisola iberica', 1, 1000),
      I3('dach', 'Germania, Svizzera, Austria 80', ['xe', 'sw', 'vi'], 80, 0, 'DACH', 1, 1000), I3('mediter', 'Europa mediterranea 70', ['mi', 'mc', 'li', 'at'], 70, 0, 'Europa mediterranea', 1, 1000),
      I3('angl', 'Mondo anglosassone 150', ['ny', 'nq', 'ln', 'to', 'au'], 150, 0, 'Mondo anglosassone', 2, 1000), I3('brics', 'BRICS 100', ['br_', 'za', 'in', 'sh', 'sz'], 100, 0, 'BRICS', 4, 1000),
      I3('asiaem', 'Asia emergente 150', ['sh', 'sz', 'in', 'kr', 'tw', 'set', 'bsm', 'idx', 'pse', 'hose'], 150, 0, 'Asia emergente', 4, 1000), I3('setx', 'SET 100', ['set'], 100, 0, 'Thailandia', 4, 1500),
      I3('jci', 'Jakarta Composite', ['idx'], 130, 0, 'Indonesia', 4, 7000), I3('vnall', 'VN-Index', ['hose'], 90, 0, 'Vietnam', 4, 1200), I3('ta125', 'TA-125', ['tlv'], 90, 0, 'Israele', 4, 2000),
      I3('mibmid', 'FTSE Italia Star', ['mi'], 45, 30, 'Italia', 0, 40000), I3('hstech', 'Hang Seng Tech', ['hk'], 30, 5, 'Hong Kong', 3, 5000), I3('hscei', 'Hang Seng China Enterprises', ['hk'], 50, 0, 'Hong Kong', 3, 7000),
      I3('mexs', 'Messico Mid e Small', ['mx'], 50, 20, 'Messico', 4, 1000), I3('zaall', 'Sudafrica Mid Cap', ['za'], 50, 40, 'Sudafrica', 4, 1000), I3('dm800x', 'Mercati sviluppati ex USA 300', ['ln', 'xe', 'pa', 'mi', 'mc', 'am', 'sw', 'st', 'tk', 'to', 'au', 'hk', 'sg'], 300, 0, 'Mercati sviluppati ex USA', 1, 1000)
    ]; }
  { const J = (k, n, ex, top, from, cty, reg, base) => ({ k, n, ex, top, from: from || 0, base: base || 1000, wt: 'cap', etf: 0, cty, reg });
    const ALL = M.EXCH_ALL.map(e => e.k), EM = M.EXCH_ALL.filter(e => e.reg === 4).map(e => e.k), DEV = M.EXCH_ALL.filter(e => e.reg <= 2 || ['Giappone', 'Australia', 'Singapore', 'Hong Kong'].includes(e.ct)).map(e => e.k), EA = ['mi', 'xe', 'pa', 'mc', 'am', 'he', 'br', 'li', 'vi', 'at'], EU = ['mi', 'xe', 'pa', 'mc', 'am', 'sw', 'ln', 'st', 'cp', 'he', 'os', 'br', 'li', 'vi', 'at'], US = ['ny', 'nq'];
    M.IDX_NEW2 = [
      J('ixic', 'Nasdaq Composite', ['nq'], 820, 0, 'Stati Uniti', 2, 4500), J('nyc', 'NYSE Composite', ['ny'], 680, 0, 'Stati Uniti', 2, 15000), J('sp400', 'S&P MidCap 400', US, 400, 500, 'Stati Uniti', 2, 2800), J('sp600', 'S&P SmallCap 600', US, 600, 900, 'Stati Uniti', 2, 1200),
      J('sp1500', 'S&P Composite 1500', US, 1500, 0, 'Stati Uniti', 2, 1400), J('rut2', 'Russell 2000', US, 800, 600, 'Stati Uniti', 2, 1900), J('wil', 'Wilshire US Total Market', ['ny', 'nq', 'nya'], 1700, 0, 'Stati Uniti', 2, 12000), J('tsxc', 'S&P/TSX Composite', ['to'], 250, 0, 'Canada', 2, 20000),
      J('ftse350', 'FTSE 350', ['ln'], 350, 0, 'Regno Unito', 1, 4000), J('ftseas', 'FTSE All-Share', ['ln'], 560, 0, 'Regno Unito', 1, 4300), J('itasr', 'FTSE Italia All-Share', ['mi'], 230, 0, 'Italia', 0, 40000), J('cdax', 'CDAX', ['xe'], 230, 0, 'Germania', 1, 1000),
      J('sdax', 'SDAX', ['xe'], 70, 90, 'Germania', 1, 13000), J('cacm', 'CAC Mid 60', ['pa'], 60, 40, 'Francia', 1, 14000), J('cacas', 'CAC All-Tradable', ['pa'], 185, 0, 'Francia', 1, 6000), J('ibexm', 'IBEX Medium Cap', ['mc'], 20, 35, 'Spagna', 1, 16000),
      J('ibexs', 'IBEX Small Cap', ['mc'], 30, 55, 'Spagna', 1, 8000), J('spi', 'SPI Swiss Performance', ['sw'], 115, 0, 'Svizzera', 1, 16000), J('omxas', 'OMX Stockholm All-Share', ['st'], 160, 0, 'Svezia', 1, 900), J('aexas', 'AEX All-Share', ['am'], 90, 0, 'Paesi Bassi', 1, 1000),
      J('s200l', 'STOXX Europe Large 200', EU, 200, 0, 'Europa', 1, 400), J('s200m', 'STOXX Europe Mid 200', EU, 200, 200, 'Europa', 1, 500), J('s200s', 'STOXX Europe Small 200', EU, 200, 400, 'Europa', 1, 350), J('euro300', 'Euro STOXX Broad 300', EA, 300, 0, 'Eurozona', 1, 500),
      J('topix', 'TOPIX', ['tk'], 680, 0, 'Giappone', 3, 2500), J('jpx400', 'JPX-Nikkei 400', ['tk'], 400, 0, 'Giappone', 3, 22000), J('hscomp', 'Hang Seng Composite', ['hk'], 450, 0, 'Hong Kong', 3, 4000), J('csi500', 'CSI 500', ['sh', 'sz'], 300, 300, 'Cina', 3, 6000),
      J('csi800', 'CSI 800', ['sh', 'sz'], 600, 0, 'Cina', 3, 4500), J('csi1000', 'CSI 1000', ['sh', 'sz'], 250, 600, 'Cina', 3, 6500), J('nifty500', 'Nifty 500', ['in', 'bse'], 400, 0, 'India', 4, 21000), J('niftym', 'Nifty Midcap 100', ['in'], 100, 50, 'India', 4, 55000),
      J('niftys', 'Nifty Smallcap 100', ['in'], 100, 150, 'India', 4, 17000), J('krx300', 'KRX 300', ['kr'], 300, 0, 'Corea del Sud', 3, 1800), J('asx300', 'S&P/ASX 300', ['au'], 300, 0, 'Australia', 3, 8000), J('asxso', 'S&P/ASX Small Ordinaries', ['au'], 200, 200, 'Australia', 3, 3000),
      J('taiex', 'TAIEX', ['tw'], 240, 0, 'Taiwan', 3, 20000), J('bist100', 'BIST 100', ['is'], 100, 0, 'Turchia', 4, 10000), J('ibrx', 'IBrX 100', ['br_'], 100, 0, 'Brasile', 4, 50000), J('jall', 'FTSE/JSE All Share', ['za'], 100, 0, 'Sudafrica', 4, 80000),
      J('w500', 'Mondo Large 500', ALL, 500, 0, 'Mondo', 2, 1000), J('w1000', 'Mondo 1000', ALL, 1000, 0, 'Mondo', 2, 1000), J('dm800', 'Mercati sviluppati 800', DEV, 800, 0, 'Mercati sviluppati', 2, 1000), J('em400', 'Mercati emergenti 400', EM, 400, 0, 'Mercati emergenti', 4, 1000)
    ]; }
  { const E_ = HE, F_ = HF, N_ = HN;
    M.HOL_NEW = {
      'Irlanda': [F_(1, 1, 1), F_(3, 17, 1), E_(1), N_(5, 1, 1), N_(6, 1, 1), N_(8, 1, 1), N_(10, 1, -1), F_(12, 25, 1), F_(12, 26, 1)],
      'Israele': [F_(3, 14), F_(4, 2), F_(4, 8), F_(5, 14), F_(5, 22), F_(9, 23), F_(9, 24), F_(10, 2), F_(10, 7), F_(10, 14)],
      'Thailandia': [F_(1, 1), F_(4, 6), F_(4, 13), F_(4, 14), F_(4, 15), F_(5, 1), F_(5, 4), F_(6, 3), F_(7, 28), F_(8, 12), F_(10, 13), F_(10, 23), F_(12, 5), F_(12, 10), F_(12, 31)],
      'Malesia': [F_(1, 1), { t: 'c', o: [0, 1] }, F_(5, 1), F_(8, 31), F_(9, 16), F_(12, 25)],
      'Indonesia': [F_(1, 1), { t: 'c', o: [0] }, E_(-2, 39), F_(5, 1), F_(6, 1), F_(8, 17), F_(12, 25), F_(12, 26)],
      'Filippine': [F_(1, 1), E_(-3, -2), F_(4, 9), F_(5, 1), F_(6, 12), N_(8, 1, -1), F_(11, 1), F_(11, 30), F_(12, 8), F_(12, 25), F_(12, 30), F_(12, 31)],
      'Vietnam': [F_(1, 1), { t: 'c', o: [-2, -1, 0, 1, 2, 3] }, F_(4, 30), F_(5, 1), F_(9, 2)],
      'Emirati Arabi Uniti': [F_(1, 1), F_(12, 2), F_(12, 3)], 'Qatar': [N_(2, 2, 2), F_(12, 18)],
      'Repubblica Ceca': [F_(1, 1), E_(-2, 1), F_(5, 1), F_(5, 8), F_(7, 5), F_(7, 6), F_(9, 28), F_(10, 28), F_(11, 17), F_(12, 24), F_(12, 25), F_(12, 26)],
      'Ungheria': [F_(1, 1), F_(3, 15), E_(-2, 1, 50), F_(5, 1), F_(8, 20), F_(10, 23), F_(11, 1), F_(12, 24), F_(12, 25), F_(12, 26)],
      'Romania': [F_(1, 1), F_(1, 2), F_(1, 24), E_(-2, 1), F_(5, 1), F_(6, 1), F_(8, 15), F_(11, 30), F_(12, 1), F_(12, 25), F_(12, 26)],
      'Serbia': [F_(1, 1), F_(1, 2), F_(1, 7), F_(2, 15), F_(2, 16), E_(-2, 1), F_(5, 1), F_(5, 2), F_(11, 11)],
      'Croazia': [F_(1, 1), F_(1, 6), E_(1, 60), F_(5, 1), F_(5, 30), F_(6, 22), F_(6, 25), F_(8, 5), F_(8, 15), F_(11, 1), F_(11, 18), F_(12, 25), F_(12, 26)],
      'Slovenia': [F_(1, 1), F_(1, 2), F_(2, 8), E_(1), F_(4, 27), F_(5, 1), F_(5, 2), F_(6, 25), F_(8, 15), F_(10, 31), F_(11, 1), F_(12, 25), F_(12, 26)],
      'Bulgaria': [F_(1, 1), F_(3, 3), E_(-2, 1), F_(5, 1), F_(5, 6), F_(5, 24), F_(9, 6), F_(9, 22), F_(12, 24), F_(12, 25), F_(12, 26)],
      'Cile': [F_(1, 1), E_(-2, -1), F_(5, 1), F_(5, 21), F_(6, 20), F_(6, 29), F_(7, 16), F_(8, 15), F_(9, 18), F_(9, 19), F_(10, 12), F_(10, 31), F_(11, 1), F_(12, 8), F_(12, 25)],
      'Colombia': [F_(1, 1), F_(1, 6), E_(-3, -2), F_(5, 1), F_(7, 20), F_(8, 7), F_(8, 15), F_(10, 12), F_(11, 1), F_(11, 11), F_(12, 8), F_(12, 25)],
      'Egitto': [F_(1, 7), F_(1, 25), F_(4, 25), F_(5, 1), F_(6, 30), F_(7, 23), F_(10, 6)],
      'Argentina': [F_(1, 1), F_(3, 24), F_(4, 2), F_(5, 1), F_(5, 25), F_(7, 9), F_(12, 8), F_(12, 25)], 'Perù': [F_(1, 1), F_(5, 1), F_(6, 29), F_(7, 28), F_(7, 29), F_(8, 30), F_(10, 8), F_(12, 8), F_(12, 25)],
      'Pakistan': [F_(2, 5), F_(3, 23), F_(5, 1), F_(8, 14), F_(11, 9), F_(12, 25)], 'Nigeria': [F_(1, 1), F_(5, 1), F_(6, 12), F_(10, 1), F_(12, 25), F_(12, 26)], 'Kenya': [F_(1, 1), F_(5, 1), F_(6, 1), F_(10, 20), F_(12, 12), F_(12, 25)],
      'Marocco': [F_(1, 1), F_(1, 11), F_(5, 1), F_(7, 30), F_(8, 14), F_(8, 20), F_(11, 6), F_(11, 18)], 'Kuwait': [F_(1, 1), F_(2, 25), F_(2, 26)],
      'Estonia': [F_(1, 1), F_(2, 24), F_(5, 1), F_(6, 23), F_(6, 24), F_(8, 20), F_(12, 24), F_(12, 25), F_(12, 26)], 'Lettonia': [F_(1, 1), F_(5, 1), F_(6, 23), F_(6, 24), F_(11, 18), F_(12, 24), F_(12, 25), F_(12, 26)],
      'Lituania': [F_(1, 1), F_(2, 16), F_(3, 11), F_(5, 1), F_(6, 24), F_(7, 6), F_(8, 15), F_(11, 1), F_(12, 24), F_(12, 25), F_(12, 26)], 'Lussemburgo': [F_(1, 1), F_(5, 1), F_(5, 9), F_(6, 23), F_(8, 15), F_(11, 1), F_(12, 25), F_(12, 26)]
    }; M.HOL_OLD = {}; for (const k in M.HOL_NEW) M.HOL_OLD[k] = M.HOL[k]; }
  M.EXCH_ALL = M.EXCH_ALL.concat(M.EXCH_NEW3); /* dopo le liste degli indici globali: questi non includono le borse nuove */
  M.uni = 0;
  M.setUniverse = function (v) {
    v = v >= 7 ? 7 : v >= 6 ? 6 : v >= 5 ? 5 : v >= 4 ? 4 : v >= 3 ? 3 : v >= 2 ? 2 : v >= 1 ? 1 : 0; const key = v + (M.resOn ? .5 : 0) + ':' + (M.szF || 1); if (M.uniKey === key) return; M.uniKey = key; M.uni = v;
    M.CUR.length = 0; for (const c of M.CUR_BASE) M.CUR.push(c); if (v >= 2) for (const c of M.CUR_NEW) M.CUR.push(c); if (v >= 6) for (const c of M.CUR_NEW3) M.CUR.push(c);
    M.CUR.forEach((c, i) => { c.i = i; M.CUR_BY[c.k] = i; }); M.NC = M.CUR.length; M.EURI = M.NC;
    M.CT.length = 0; for (const c of M.CT_BASE) M.CT.push(c); if (v >= 2) for (const c of M.CT_NEW) M.CT.push(c); if (v >= 6) for (const c of M.CT_NEW3) M.CT.push(c);
    M.CT.forEach(c => { c.cu = c.cur === 'EUR' ? M.EURI : M.CUR_BY[c.cur]; });
    M.EXCH.length = 0; for (const e of M.EXCH_ALL) if (!e.v1 || e.v1 <= v) M.EXCH.push(e);
    for (const e of M.EXCH) { e.cnt = v ? (v >= 7 && e.cnt7 ? e.cnt7 : e.cnt1) : e.cnt0; if ((M.szF || 1) < 1 && e.cnt > 0) e.cnt = Math.max(14, Math.round(e.cnt * M.szF)); e.cur = EXC[e.k]; e.cu = e.cur === 'EUR' ? M.EURI : M.CUR_BY[e.cur]; if (XLANG[e.k]) e.lang = XLANG[e.k]; e.vf = M.EXVF[e.k] || (e.parent && M.EXVF[e.parent]) || (e.v1 === 2 ? .8 : 1); e.res = M.resOn && e.cnt > 0 ? Math.max(1, Math.round(e.cnt * .035)) : 0; e.cnt += e.res; }
    let s = 0; M.EXCH.forEach((e, i) => { e.i = i; e.s0 = s; s += e.cnt; e.s1 = s; }); M.NS = s; M.EX_BY = {}; M.EXCH_ALL.forEach(e => { M.EX_BY[e.k] = e; });
    for (const k of Object.keys(M.RANGE)) delete M.RANGE[k];
    let a = 0; for (const [k, n] of [['S', M.NS], ['C', 100], ['X', 100], ['B', 900], ['I', v >= 6 ? 180 : v >= 5 ? 140 : 100], ['Y', v >= 6 ? 50 : v >= 2 ? 40 : 30], ['E', 200], ['F', 100], ['U', 100], ['P', 100], ['Z', 140], ['Z2', 70], ['G', v >= 2 ? 1400 : 600], ['Z3', 120], ['Z4', 100], ['Z5', 1000], ['Z6', 1800]].concat(v >= 3 ? [['Z7', 150]] : []).concat(v >= 4 ? [['Z8', v >= 6 ? 110 : 80]] : [])) { M.RANGE[k] = [a, a + n]; a += n; } M.NG = a;
    for (const k in M.HOL_NEW) { if (v >= 3) M.HOL[k] = M.HOL_NEW[k]; else if (M.HOL_OLD[k] === undefined) delete M.HOL[k]; else M.HOL[k] = M.HOL_OLD[k]; }
    M.IDX.length = 0; for (const x of M.IDX_BASE) M.IDX.push(x); if (v >= 3) for (const x of M.IDX_NEW) M.IDX.push(x); if (v >= 4) for (const x of M.IDX_NEW2) M.IDX.push(x); if (v >= 6) for (const x of M.IDX_NEW3) M.IDX.push(x);
    M.IDX.forEach((x, i) => { x.i = i; x.exi = x.ex.map(k => M.EX_BY[k].i); x.cu = M.EXCH[x.exi[0]].cu; x.cur = M.EXCH[x.exi[0]].cur; });
    let tot = 0; for (const e of M.EXCH) tot += M.EXV[e.k][0];
    for (const e of M.EXCH) { const q = M.EXV[e.k]; e.capT = q[0] / tot * M.WORLD_CAP; e.pem = q[1] / q[3]; e.pym = (q[2] / q[4]) * e.pem; e.gx = (-(M.CUR[e.cu === M.EURI ? 0 : e.cu] ? (e.cu === M.EURI ? 0 : M.CUR[e.cu].dr) : 0) * .85 + q[5] - 2.6) / 100; }
  };
}
M.HRS['Irlanda'] = ['08:00', '16:30', 'GMT'];

