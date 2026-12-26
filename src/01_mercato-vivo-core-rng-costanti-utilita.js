/* ============ Mercato Vivo — core: RNG, costanti, utilità ============ */
const M = {};
M.L = 1300;      // giorni di storico per asset (circa 5 anni)
M.START = '2026-11-09';

/* ---------- RNG deterministico ---------- */
function Rng(seed) { this.s = (seed >>> 0) || 1; }
Rng.prototype.u = function () {
  let a = this.s = (this.s + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
Rng.prototype.n = function () { const u = this.u() || 1e-12, v = this.u(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * v); };
Rng.prototype.nc = function () { if (this.sp !== undefined) { const v = this.sp; this.sp = undefined; return v; } const u = this.u() || 1e-12, v = this.u(); const m = Math.sqrt(-2 * Math.log(u)); this.sp = m * Math.sin(6.283185307179586 * v); return m * Math.cos(6.283185307179586 * v); };
Rng.prototype.ftc = function () { const z = this.nc(); return this.u() < 0.035 ? z * 2.3 : z; };
Rng.prototype.ft = function () { const z = this.n(); return this.u() < 0.035 ? z * 2.3 : z; };
Rng.prototype.r = function (a, b) { return a + (b - a) * this.u(); };
Rng.prototype.i = function (n) { return Math.floor(this.u() * n); };
Rng.prototype.p = function (arr) { return arr[this.i(arr.length)]; };
Rng.prototype.c = function (p) { return this.u() < p; };
Rng.prototype.poisson = function (lam) { if (lam <= 0) return 0; const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= this.u(); } while (p > L && k < 50); return k - 1; };
Rng.prototype.shuffle = function (a) { for (let i = a.length - 1; i > 0; i--) { const j = this.i(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
M.Rng = Rng;

function hash32(a, b, c) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; }
M.hu = function (a, b, c) { return (hash32(a, b, c) + 0.5) / 4294967296; };
M.hn = function (a, b, c) { const u = M.hu(a, b, c), v = M.hu(a + 1013, b + 7, c + 91); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * v); };

/* ---------- Costanti di mercato ---------- */
M.SECT = [
  { k: 'tec', n: 'Tecnologia', beta: 1.25, sv: .85, pe: 27, g: .11, pay: .12, rate: -3.0, oil: -.02, w: .14 },
  { k: 'fin', n: 'Finanza', beta: 1.10, sv: .70, pe: 11, g: .05, pay: .50, rate: 2.0, oil: 0, w: .14 },
  { k: 'san', n: 'Sanità', beta: .80, sv: .60, pe: 21, g: .07, pay: .30, rate: -1.0, oil: 0, w: .10 },
  { k: 'ene', n: 'Energia', beta: 1.0, sv: .95, pe: 11, g: .03, pay: .50, rate: 0, oil: .35, w: .07 },
  { k: 'cic', n: 'Consumi ciclici', beta: 1.15, sv: .80, pe: 19, g: .07, pay: .28, rate: -1.5, oil: -.08, w: .12 },
  { k: 'dif', n: 'Consumi difensivi', beta: .60, sv: .50, pe: 21, g: .045, pay: .60, rate: -1.0, oil: -.03, w: .08 },
  { k: 'ind', n: 'Industria', beta: 1.10, sv: .70, pe: 18, g: .06, pay: .38, rate: -1.0, oil: -.08, w: .14 },
  { k: 'mat', n: 'Materiali', beta: 1.15, sv: .85, pe: 13, g: .04, pay: .40, rate: -.5, oil: .10, w: .07 },
  { k: 'uti', n: 'Utility', beta: .50, sv: .50, pe: 16, g: .03, pay: .70, rate: -2.5, oil: .02, w: .04 },
  { k: 'imm', n: 'Immobiliare', beta: .90, sv: .70, pe: 17, g: .035, pay: .80, rate: -3.0, oil: 0, w: .06 },
  { k: 'tel', n: 'Telecomunicazioni', beta: .70, sv: .55, pe: 15, g: .03, pay: .65, rate: -1.0, oil: 0, w: .04 }
];
/* ext 46: pesi di estrazione dei settori tarati sul numero di società MSCI ACWI (sulle borse con sw=1; le borse con sw propri deviano di poco) */
M.SECW46 = { tec: 0.1290, fin: 0.1693, san: 0.0700, ene: 0.0383, cic: 0.1054, dif: 0.0669, ind: 0.1760, mat: 0.0834, uti: 0.0612, imm: 0.0453, tel: 0.0600 };
/* ext 46: ritocchi di composizione per borsa dove i dati disponibili (US: Health Care >900 società al Nasdaq; Borsa Italiana: finanza ~16%, utility ~4%) la discostano dal gioco */
M.SWADJ46 = { nq: { tec: .78, fin: 1.7, san: 1.65 }, ny: { tec: 1.35, san: 1.4 }, mi: { fin: .82, uti: .55 }, at: { fin: .55 }, bud: { fin: .7 } };
/* ext 46: parametri di riequilibrio del mercato (sostegno sotto il trend, freno ai crolli, volatilità) */
M._K46 = { lo: .0007, loMax: .0030, ddT: .22, dd: .0045, ddMax: .0035, sg: 1.04, hi: .0020, hiMax: .0055, upT: .14, up: .0075, upMax: .0055, dr: 0, tr: .00037 };
M.SUBS = [
  ['Hardware e tecnologie', 'Sistemi e servizi IT', 'Software', 'Semiconduttori'],
  ['Banche', 'Servizi finanziari', 'Assicurazioni', 'Asset management e mercati dei capitali'],
  ['Farmaceutica', 'Biotecnologie', 'Servizi sanitari', 'Diagnostica e dispositivi medici'],
  ['Energia integrata', 'Raffinazione e petrolio', 'Oil & gas: esplorazione e servizi', 'Energie rinnovabili'],
  ['Distribuzione e retail', 'Auto e moto', 'Moda e lusso', 'Viaggi e tempo libero'],
  ['Alimentari', 'Bevande', 'Prodotti per casa e persona', 'Supermercati e distribuzione'],
  ['Macchinari e industria', 'Aerospazio e difesa', 'Logistica e trasporti', 'Ingegneria e costruzioni'],
  ['Metalli e acciaio', 'Chimica', 'Miniere e materiali edili', 'Carta e imballaggi'],
  ['Multiutility', 'Servizi idrici', 'Energia elettrica', 'Reti gas'],
  ['Uffici e immobili commerciali', 'Residenziale', 'Sviluppo e terreni', 'REIT e patrimoni immobiliari'],
  ['Comunicazione e servizi', 'Media ed editoria', 'Telefonia mobile e wireless', 'Telecomunicazioni e reti']
];
M.subName = function (sec, k) { const L = M.SUBS[sec]; return L ? L[k] || L[0] : ''; };
M.REG = [
  { k: 'ita', n: 'Italia', rb: 1.05, rv: .30, w: .12 },
  { k: 'eur', n: 'Europa', rb: 1.0, rv: .28, w: .23 },
  { k: 'usa', n: 'Nord America', rb: 1.0, rv: .32, w: .35 },
  { k: 'asi', n: 'Asia-Pacifico', rb: 1.05, rv: .38, w: .20 },
  { k: 'em', n: 'Emergenti', rb: 1.3, rv: .50, w: .10 }
];
M.RG = [
  { n: 'Espansione', mu: .017, sg: .60, ga: .03, pol: .5, infl: 2.6, dem: 1.04, c: 'up' },
  { n: 'Rallentamento', mu: -.013, sg: .75, ga: -.02, pol: 0, infl: 2.8, dem: .98, c: 'mid' },
  { n: 'Recessione', mu: -.05, sg: 1.1, ga: -.08, pol: -2.5, infl: 1.0, dem: .84, c: 'dn' },
  { n: 'Ripresa', mu: .048, sg: .90, ga: .08, pol: -.5, infl: 1.8, dem: 1.0, c: 'up' }
];
M.RT = [[0, .0012, .0003, 0], [.004, 0, .0035, 0], [0, 0, 0, .011], [.007, .0015, .001, 0]];

M.CM = [
  { n: 'Petrolio Brent', tk: 'BRENT', u: 'barile', p: 72, vol: 1.9, b: .35, gl: 1.0, grp: 0 },
  { n: 'Gas naturale', tk: 'GAS', u: 'MWh', p: 36, vol: 2.8, b: .2, gl: .9, grp: 0, sea: 1 },
  { n: 'Oro', tk: 'ORO', u: 'oncia', p: 1950, vol: .85, b: -.05, gl: 1.0, grp: 3 },
  { n: 'Argento', tk: 'ARGENTO', u: 'oncia', p: 24, vol: 1.6, b: .25, gl: .8, grp: 3 },
  { n: 'Rame', tk: 'RAME', u: 'tonn.', p: 8400, vol: 1.35, b: .7, gl: 1.0, grp: 1 },
  { n: 'Platino', tk: 'PLATINO', u: 'oncia', p: 930, vol: 1.3, b: .5, gl: .8, grp: 1 },
  { n: 'Litio', tk: 'LITIO', u: 'tonn.', p: 15500, vol: 2.1, b: .6, gl: .6, grp: 1 },
  { n: 'Grano', tk: 'GRANO', u: 'tonn.', p: 230, vol: 1.5, b: .1, gl: 1.0, grp: 2 },
  { n: 'Mais', tk: 'MAIS', u: 'tonn.', p: 185, vol: 1.4, b: .1, gl: 1.0, grp: 2 },
  { n: 'Caffè', tk: 'CAFFE', u: 'tonn.', p: 3900, vol: 2.0, b: .1, gl: .7, grp: 2 },
  { n: 'Cacao', tk: 'CACAO', u: 'tonn.', p: 5200, vol: 2.4, b: 0, gl: .8, grp: 2 },
  { n: 'Zucchero', tk: 'ZUCCHERO', u: 'tonn.', p: 520, vol: 1.6, b: .05, gl: .9, grp: 2 }
];
M.VER = 'v3.42';
/* ext 47: compensazione strutturale dei rendimenti medi per settore e regione (annua, in punti), misurata su 16 partite x 20 anni.
   Il ciclo di settore (M.sectTr) resta: alcuni settori possono battere gli altri per anni, ma nel lungo periodo non hanno più un vantaggio fisso. */
M.SECA47 = [-.027, .006, .007, -.016, .031, .016, .026, .012, .021, .026, .025]; /* tec fin san ene cic dif ind mat uti imm tel */
M.REGA47 = [.011, 0, .011, .002, -.026]; /* ita eur usa asi em */
M.CT = [
  { cur: 'EUR', n: 'Italia', bn: 'BTP', tkc: 'BTP', off: .15, base: 1.30, vol: 1.0, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Germania', bn: 'Bund', tkc: 'BUN', off: -.25, base: 0, vol: .5, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Francia', bn: 'OAT', tkc: 'OAT', off: -.10, base: .45, vol: .7, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Spagna', bn: 'Bonos', tkc: 'BON', off: .05, base: .85, vol: .9, tn: [2, 5, 10, 30] },
  { cur: 'USD', n: 'Stati Uniti', bn: 'Treasury', tkc: 'UST', off: .55, base: .25, vol: .8, tn: [2, 5, 10, 30] },
  { cur: 'GBP', n: 'Regno Unito', bn: 'Gilt', tkc: 'GLT', off: .35, base: .45, vol: .9, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Grecia', bn: 'Bond ellenici', tkc: 'GRE', off: .20, base: 2.3, vol: 1.5, tn: [2, 5, 10] },
  { cur: 'TRY', n: 'Turchia', bn: 'Bond turchi', tkc: 'TUR', off: 6.0, base: 4.5, vol: 2.2, tn: [2, 5, 10] },
  { cur: 'JPY', n: 'Giappone', bn: 'JGB', tkc: 'JGB', off: -2.2, base: .15, vol: .4, tn: [2, 5, 10, 30] },
  { cur: 'CAD', n: 'Canada', bn: 'Canada', tkc: 'CAN', off: .10, base: .15, vol: .7, tn: [2, 5, 10, 30] },
  { cur: 'CHF', n: 'Svizzera', bn: 'Eidgenossen', tkc: 'CHE', off: -1.9, base: .0, vol: .3, tn: [2, 5, 10] },
  { cur: 'AUD', n: 'Australia', bn: 'ACGB', tkc: 'AUS', off: .35, base: .20, vol: .8, tn: [2, 5, 10] },
  { cur: 'BRL', n: 'Brasile', bn: 'Tesouro', tkc: 'BRA', off: 7.2, base: 3.0, vol: 2.0, tn: [2, 5, 10] },
  { cur: 'INR', n: 'India', bn: 'G-Sec', tkc: 'IND', off: 3.8, base: 1.2, vol: 1.2, tn: [2, 5, 10] },
  { cur: 'EUR', n: 'Portogallo', bn: 'Obrigações', tkc: 'POR', off: .10, base: .75, vol: .9, tn: [2, 5, 10] },
  { cur: 'EUR', n: 'Irlanda', bn: 'Irish Gilt', tkc: 'IRL', off: -.10, base: .30, vol: .6, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Paesi Bassi', bn: 'DSL', tkc: 'NLD', off: -.20, base: .10, vol: .5, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Austria', bn: 'Bund austriaci', tkc: 'AUT', off: -.05, base: .30, vol: .6, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Belgio', bn: 'OLO', tkc: 'BEL', off: -.05, base: .40, vol: .7, tn: [2, 5, 10, 30] },
  { cur: 'EUR', n: 'Finlandia', bn: 'Bond finlandesi', tkc: 'FIN', off: -.05, base: .25, vol: .6, tn: [2, 5, 10] },
  { cur: 'SEK', n: 'Svezia', bn: 'Statsobl.', tkc: 'SWE', off: -.20, base: .05, vol: .5, tn: [2, 5, 10] },
  { cur: 'NOK', n: 'Norvegia', bn: 'NGB', tkc: 'NOR', off: .10, base: .05, vol: .6, tn: [2, 5, 10] },
  { cur: 'DKK', n: 'Danimarca', bn: 'Bond danesi', tkc: 'DNK', off: -.10, base: .15, vol: .5, tn: [2, 5, 10] },
  { cur: 'PLN', n: 'Polonia', bn: 'Bond polacchi', tkc: 'POL', off: 1.0, base: 1.1, vol: 1.1, tn: [2, 5, 10] },
  { cur: 'CNY', n: 'Cina', bn: 'CGB', tkc: 'CHN', off: -.8, base: .6, vol: .5, tn: [2, 5, 10, 30] },
  { cur: 'KRW', n: 'Corea del Sud', bn: 'KTB', tkc: 'KOR', off: .2, base: .4, vol: .7, tn: [2, 5, 10] },
  { cur: 'MXN', n: 'Messico', bn: 'Bonos M', tkc: 'MEX', off: 3.0, base: 2.2, vol: 1.5, tn: [2, 5, 10] },
  { cur: 'ZAR', n: 'Sudafrica', bn: 'Bond sudafricani', tkc: 'ZAF', off: 4.0, base: 3.2, vol: 1.8, tn: [2, 5, 10] }
];
M.NCT0 = 14; // paesi disponibili nei mondi precedenti all'ext 7
M.CRYPTO_NAMES = ['Aurex', 'Novacoin', 'Helion', 'Kryo', 'Zenit', 'Orbis', 'Lumen', 'Vortex', 'Nexa', 'Solaris', 'Quanta', 'Ethos', 'Arka', 'Pulsar', 'Mythril', 'Cobaltex', 'Ionis', 'Draco', 'Tessera', 'Valora', 'Onyx', 'Ryft', 'Halcyon', 'Bitora'];

/* ---------- Formattazione ---------- */
const nf0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const nf1 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nfc = {}; function nfd(d) { return nfc[d] || (nfc[d] = new Intl.NumberFormat('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d })); }
M.f = {
  n0: x => nf0.format(x), n1: x => nf1.format(x), n2: x => nf2.format(x),
  eur: function (x, d) { if (!isFinite(x)) return '–'; const a = Math.abs(x); if (d === undefined) d = a >= 1000 ? 0 : 2; return (x < 0 ? '−' : '') + '€' + (d === 0 ? nf0 : nf2).format(a); },
  big: function (x) { if (!isFinite(x)) return '–'; const a = Math.abs(x), s = x < 0 ? '−' : ''; if (a >= 1e12) return s + '€' + nf2.format(a / 1e12) + ' bln'; if (a >= 1e9) return s + '€' + nf2.format(a / 1e9) + ' mld'; if (a >= 1e6) return s + '€' + nf2.format(a / 1e6) + ' mln'; if (a >= 1e4) return s + '€' + nf1.format(a / 1e3) + ' k'; return s + '€' + nf0.format(a); },
  px: function (x) { if (!isFinite(x)) return '–'; if (x >= 1000) return nf0.format(x); if (x >= 10) return nf2.format(x); if (x >= 1) return nf2.format(x); return new Intl.NumberFormat('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 4 }).format(x); },
  pct: function (x, d) { if (!isFinite(x)) return '–'; if (d === undefined) d = 2; const v = x * 100, s = nfd(d).format(Math.abs(v)); return (+Math.abs(v).toFixed(d) === 0 ? '' : v > 0 ? '+' : '−') + s + '%'; },
  pc: function (x, d) { if (!isFinite(x)) return '–'; if (d === undefined) d = 1; return nfd(d).format(x * 100) + '%'; },
  q: function (x) { const a = Math.abs(x); if (a >= 100) return nf0.format(x); if (a >= 1) return new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 }).format(x); return new Intl.NumberFormat('it-IT', { maximumFractionDigits: 5 }).format(x); }
};
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
M.dateParts = function (iso) { const y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10); const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return { y, m, d, wd }; };
M.fmtDate = function (iso, long) { const p = M.dateParts(iso); return long ? GIORNI[p.wd] + ' ' + p.d + ' ' + MESI[p.m - 1] + ' ' + p.y : p.d + ' ' + MESI[p.m - 1] + ' ' + String(p.y).slice(2); };
M.nextDate = function (iso) { const p = M.dateParts(iso); const dt = new Date(Date.UTC(p.y, p.m - 1, p.d + 1)); if (dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() + 2); else if (dt.getUTCDay() === 0) dt.setUTCDate(dt.getUTCDate() + 1); return dt.toISOString().slice(0, 10); };
M.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };

M.FLAGC = { 'Italia': 'it', 'Germania': 'de', 'Francia': 'fr', 'Spagna': 'es', 'Paesi Bassi': 'nl', 'Svizzera': 'ch', 'Regno Unito': 'gb', 'Svezia': 'se', 'Danimarca': 'dk', 'Finlandia': 'fi', 'Norvegia': 'no', 'Belgio': 'be', 'Portogallo': 'pt', 'Austria': 'at', 'Grecia': 'gr', 'Polonia': 'pl', 'Turchia': 'tr', 'Stati Uniti': 'us', 'USA': 'us', 'Canada': 'ca', 'Giappone': 'jp', 'Cina': 'cn', 'Hong Kong': 'hk', 'India': 'in', 'Corea del Sud': 'kr', 'Taiwan': 'tw', 'Singapore': 'sg', 'Australia': 'au', 'Brasile': 'br', 'Messico': 'mx', 'Sudafrica': 'za', 'Arabia Saudita': 'sa', 'Irlanda': 'ie' };
M.flag = function (n) { const k = M.FLAGC[n]; return k ? String.fromCodePoint(...[...k.toUpperCase()].map(ch => 127397 + ch.charCodeAt(0))) : '🌐'; };

/* ---- fasce di capitalizzazione uniformi (valori in milioni di euro) ---- */
M.CAPB = [['', 'Qualsiasi', 0, Infinity], ['mega', 'Mega (oltre 100 mld)', 1e5, Infinity], ['large', 'Grandi (10–100 mld)', 1e4, 1e5], ['mid', 'Medie (2–10 mld)', 2e3, 1e4], ['small', 'Piccole (0,5–2 mld)', 500, 2e3], ['micro', 'Micro (sotto 0,5 mld)', 0, 500]];
M.capOk = function (cp, k, mn, mx) { if (k && k !== 'all') { const b = M.CAPB.find(x => x[0] === k); if (b && (cp < b[2] || cp >= b[3])) return false; } if (mn !== undefined && mn !== null && mn !== '' && cp < +mn * 1000) return false; if (mx !== undefined && mx !== null && mx !== '' && cp > +mx * 1000) return false; return true; };

M.refV = .25; M.refV64 = .2;
M.riskOf = function (v) { return Math.round(M.clamp(50 * v / M.refV, 0, 100)); };
M.riskOf64 = function (v) { return Math.round(M.clamp(50 * v / M.refV64, 0, 100)); };
M.riskPen = function (v, t) { const r = M.riskOf(v); return Math.min(.6, (Math.max(0, r - t - 35) + Math.max(0, t - r - 45)) / 100 * 2); };
M.RISKPRE = { ap: 15, ab: 40, ad: 60, aa: 85, ay: 35 };

