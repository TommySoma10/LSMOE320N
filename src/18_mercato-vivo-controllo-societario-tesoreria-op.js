/* ============ Mercato Vivo — controllo societario: tesoreria, OPA, controllate, fusioni, governance ============ */
const CPE = TAXCO * .05; // partecipazioni: quasi esenti (participation exemption)
M.INV = {
  act: ['Ironwood Activist Partners', 'Kestrel Special Situations', 'Blackthorn Value Fund'],
  pe: ['Meridian Private Equity', 'Alder Buyout Partners', 'Castellane Capital'],
  sov: ['Fondo Sovrano Altaria', 'Fondo Pensione Boreale'],
  str: ['Gruppo industriale Voss', 'Holding Tessaro', 'Consorzio Nuova Europa'],
  idx: ['Indicizzato Globale', 'Fondi Indice Atlantici']
};
M.INVL = { act: 'Fondo attivista', pe: 'Private equity', sov: 'Fondo sovrano o pensione', str: 'Gruppo industriale', idx: 'Fondo indicizzato' };
const CLV = [.03, .05, .10, .20, .30, .50, 2 / 3, .90];
const CLVT = [
  'Superata la soglia del 3%: la partecipazione va comunicata al mercato',
  'Oltre il 5%: partecipazione rilevante',
  'Oltre il 10%: hai diritto a un consigliere nel CdA',
  'Oltre il 20%: influenza notevole sulla società',
  'Vicino al 30%: oltre questa soglia si può proseguire solo con un\'OPA',
  'Oltre il 50%: controlli la società (controllata)',
  'Oltre i due terzi: maggioranza qualificata nelle assemblee straordinarie',
  'Oltre il 90%: puoi acquistare il resto (squeeze-out) e ritirare il titolo dalla Borsa'
];
const FAMEX = { mi: 1, sh: 1, sz: 1, hk: 1, kr: 1, tw: 1, in: 1, sa: 1, mx: 1, za: 1, br: 1, tk: 1, at: 1 };

GP.corpInit = function () {
  const p = this.p; p.opa = p.opa || []; p.opaH = p.opaH || []; p.delist = p.delist || {}; p.ctl = p.ctl || {}; p.lv = p.lv || {}; p.hb = p.hb || []; p.wmods = p.wmods || []; p.opaN = p.opaN || 1;
};
GP.isDelisted = function (g) { return !!(this.p.delist && this.p.delist[g]); };

/* ---------- struttura azionaria dei titoli del mercato ---------- */
GP.ownership = function (g) {
  this._ow = this._ow || {}; if (this._ow[g]) return this._ow[g];
  const w = this.w, sd = w.seed, cap = w.capM(g), ex = M.EXCH[w.exch[g]];
  const h1 = M.hn(sd ^ 0x0F17, g, 3), h2 = M.hn(sd ^ 0x0F18, g, 5), h3 = M.hn(sd ^ 0x0F19, g, 7);
  const fam = M.clamp(.26 + .12 * h1 + (cap < 1500 ? .14 : cap > 40000 ? -.12 : 0) + (FAMEX[ex.k] ? .08 : 0), .02, .65);
  const is = M.clamp(.55 + .1 * h2, .25, .8);
  return this._ow[g] = { fam, instShare: is, famW: h3 > .2 };
};
GP.sharesOut = function (g) {
  const c = M.cls(g); if (c === 's') return this.w.shares[g] * 1e6;
  if (c === 'p') { const co = this.p.companies.find(x => x.gid === g); return co ? co.sharesTot : 0; } return 0;
};
GP.groupQ = function (g) {
  let q = 0; const x = this.p.pos[g]; if (x && x.q > 0) q += x.q;
  for (const c of this.pfOwners()) { const y = c.pf && c.pf[g]; if (y) q += y.q; } return q;
};
GP.stake = function (g) { const s = this.sharesOut(g); return s > 0 ? this.groupQ(g) / s : 0; };
GP.capBlock = function (g, qty) {
  const S = this.sharesOut(g); if (!S) return ''; const st = (this.groupQ(g) + qty) / S;
  if (st > .2995) return 'Oltre il 30% del capitale non si può comprare sul mercato: serve un\'OPA (apri la scheda del titolo, sezione Controllo societario)';
  return '';
};
GP.stakePrem = function (g, qty) { const S = this.sharesOut(g); if (!S || M.cls(g) !== 's' || !(qty > 0)) return 0; const st = Math.min(.3, (this.groupQ(g) + qty) / S); return st > .05 ? .5 * (st - .05) : 0; };
GP.corpCheck = function (g) {
  const p = this.p; const st = this.stake(g), prev = p.lv[g] || 0; let lv = 0; for (let i = 0; i < CLV.length; i++) if (st >= CLV[i]) lv = i + 1;
  if (lv > prev) { const i = lv - 1; this.say(this.nameOf(g) + ' (' + M.f.pc(st, 1) + '): ' + CLVT[i], 'up'); }
  p.lv[g] = lv;
  if (st >= .5 && !p.ctl[g] && M.cls(g) === 's') this.ctlNew(g, 0);
  if (st < .5 && p.ctl[g]) { delete p.ctl[g]; this.say('Hai perso il controllo di ' + this.nameOf(g), 'dn'); }
};

/* ---------- tesoreria e partecipazioni delle società ---------- */
GP.pfOwners = function () { return this.p.companies.concat(this.p.hold || []); };
GP.byEnt = function (by) { return by >= 1e6 ? (this.p.hold || []).find(h => h.id === by - 1e6) : this.p.companies.find(c => c.id === by); };
GP.ovVal = function (g) { const k = this.p.ctl[g]; if (!k || !k.ov) return 0; let q; if (k.by === 0) { const x = this.p.pos[g]; q = x ? Math.max(0, x.q) : 0; } else { const c = this.byEnt(k.by); q = c && c.pf && c.pf[g] ? c.pf[g].q : 0; } return k.ov * q * this.px(g); };
GP.pfValue = function (c) { let v = 0; if (c.pf) for (const g in c.pf) { v += c.pf[g].q * this.px(+g); const k = this.p.ctl[g]; if (k && k.by === c.id) v += this.ovVal(+g); } return v; };
GP.coReserve = function (c) { const m = c.m || this.companyMetrics(c); return 2 * (m.sal + m.rent + c.mkt + c.rnd); };
GP.coTradable = function (c, g) { const k = M.cls(g); return (k === 's' || k === 'u' || k === 'e' || k === 'b' || k === 'c') && this.tradable(g) && g !== c.gid; };
GP.coBuy = function (c, g, eur) {
  if (!this.coTradable(c, g)) return { ok: false, msg: 'Titolo non acquistabile dalla società' };
  if (this.w.isClosed(g)) return { ok: false, msg: 'Borsa chiusa oggi per festività' };
  if (!(eur > 0)) return { ok: false, msg: 'Indica un importo' };
  const rs = this.coReserve(c); if (c.cash - eur < rs) return { ok: false, msg: 'La società deve tenere in cassa almeno due mesi di costi (' + M.f.eur(rs) + '): disponibili ' + M.f.eur(Math.max(0, c.cash - rs)) };
  const P = this.px(g); let qty = eur / (P * (1 + this.spreadOf(g) + .02)); const bl = this.capBlock(g, qty); if (bl) return { ok: false, msg: bl };
  const q = this.quote(g, qty); const tot = q.val + q.fee; if (tot > c.cash - rs) { qty *= (c.cash - rs) / tot * .999; if (qty * P < 100) return { ok: false, msg: 'Cassa insufficiente' }; }
  const qq = this.quote(g, qty); c.cash -= qq.val + qq.fee; if (!c.pf) c.pf = {}; const x = c.pf[g] || { q: 0, c: 0 };
  x.c = (x.q * x.c + qty * qq.pe) / (x.q + qty); x.q += qty; c.pf[g] = x; this.refreshCompany(c); this.dirty = true;
  if (M.cls(g) === 's') this.corpCheck(g);
  this.say(c.name + ' acquista ' + this.tkOf(g) + ' per ' + M.f.eur(qq.val), 'mid'); return { ok: true, qty, val: qq.val };
};
GP.coSell = function (c, g, eur) {
  const x = c.pf && c.pf[g]; if (!x) return { ok: false, msg: 'La società non possiede il titolo' };
  if (this.isDelisted(g)) return { ok: false, msg: 'Titolo ritirato dalla Borsa: usa "Vendi il controllo"' };
  if (!this.tradable(g)) return { ok: false, msg: 'Titolo non negoziabile' }; if (this.w.isClosed(g)) return { ok: false, msg: 'Borsa chiusa oggi per festività' };
  const P = this.px(g); let qty = eur === 'all' || eur >= x.q * P * .999 ? x.q : Math.min(x.q, eur / (P * (1 - this.spreadOf(g))));
  if (!(qty > 0)) return { ok: false, msg: 'Indica un importo' };
  const q = this.quote(g, -qty); const gain = (q.pe - x.c) * qty; const tax = this.st.tax && gain > 0 ? gain * (M.cls(g) === 's' ? CPE : TAXCO) : 0;
  c.cash += q.val - q.fee - tax; x.q -= qty; if (x.q < 1e-9) delete c.pf[g]; this.refreshCompany(c); this.dirty = true;
  if (M.cls(g) === 's') this.corpCheck(g);
  this.say(c.name + ' vende ' + this.tkOf(g) + ' per ' + M.f.eur(q.val), 'mid'); return { ok: true, val: q.val };
};

/* ---------- OPA ---------- */
GP.bidderName = function (by) { if (by === 0) return 'Tu'; const c = this.byEnt(by); return c ? c.name : '—'; };
GP.opaFunds = function (by) { return by === 0 ? this.p.cash : ((this.byEnt(by) || { cash: 0 }).cash); };
GP.opaCalc = function (g, prem, maxPct) {
  const P = this.px(g), S = this.sharesOut(g), q = this.groupQ(g) / S, price = P * (1 + prem), maxP = Math.max(q, maxPct), sh = (maxP - q) * S;
  const reserve = sh * price; return { P, price, S, q, maxP, sh, reserve, fee: Math.max(2000, reserve * .008) };
};
GP.opaCan = function (g) {
  if (M.cls(g) !== 's' || !this.w.alive[g]) return 'Solo le società quotate del mercato possono essere oggetto di OPA';
  if (!this.tradable(g)) return 'Titolo non disponibile'; if (this.stake(g) >= .999) return 'Possiedi già tutto il capitale';
  if (this.p.opa.some(o => o.st === 'run' && o.g === g)) return 'C\'è già un\'OPA in corso su questo titolo';
  if (this.p.opa.filter(o => o.st === 'run').length >= 3) return 'Massimo 3 OPA contemporanee'; return '';
};
GP.opaStart = function (g, by, prem, maxPct, minPct) {
  const why = this.opaCan(g); if (why) return { ok: false, msg: why };
  if (!(prem >= 0 && prem <= 1)) return { ok: false, msg: 'Premio non valido' };
  const k = this.opaCalc(g, prem, maxPct); if (k.sh < k.S * .005) return { ok: false, msg: 'La quota da acquistare è troppo piccola' };
  const need = k.reserve + k.fee, have = this.opaFunds(by);
  if (have < need) return { ok: false, msg: 'Servono ' + M.f.eur(need) + ' liquidi (offerta ' + M.f.eur(k.reserve) + ' + consulenti ' + M.f.eur(k.fee) + '); ne hai ' + M.f.eur(Math.max(0, have)) };
  if (by === 0) this.p.cash -= need; else { const c = this.byEnt(by); if (!c) return { ok: false, msg: 'Società non trovata' }; c.cash -= need; this.refreshCompany(c); }
  const ow = this.ownership(g); const board = prem >= (ow.famW ? .15 : .22) ? 'friendly' : 'hostile';
  const o = { id: this.p.opaN++, g, by, price: k.price, p0: k.P, maxP: k.maxP, min: minPct || 0, d0: this.w.day, st: 'run', board, pill: 0, wk: null, esc: k.reserve };
  this.p.opa.push(o); this.dirty = true;
  this.say('OPA su ' + this.nameOf(g) + ': ' + (by === 0 ? 'offri' : this.bidderName(by) + ' offre') + ' ' + M.f.px(k.price) + ' per azione (+' + M.f.pc(prem, 0) + '). Il CdA ' + (board === 'friendly' ? 'accoglie con favore l\'offerta' : 'giudica l\'offerta inadeguata'), board === 'friendly' ? 'up' : 'mid');
  return { ok: true, o };
};
GP.opaTend = function (o) {
  const g = o.g, S = this.sharesOut(g), ow = this.ownership(g), P = this.px(g); const q = this.groupQ(g) / S;
  const prem = o.price / P - 1, pool = Math.max(0, 1 - q), fam = Math.min(ow.fam, pool), rest = Math.max(0, pool - fam), inst = rest * ow.instShare, free = rest - inst;
  const bm = o.board === 'friendly' ? 1 : .7, pl = o.pill ? .4 : 1;
  const aFree = Math.pow(M.clamp((prem - .03) / .22, 0, 1), .85) * .93 * bm * pl, aInst = M.clamp((prem - .08) / .20, 0, 1) * .97 * bm * pl;
  const aFam = (ow.famW ? M.clamp((prem - .20) / .25, 0, 1) * .9 : M.clamp((prem - .5) / .3, 0, 1) * .6) * (o.board === 'friendly' ? 1 : .4) * pl;
  let tot = fam * aFam + inst * aInst + free * aFree; tot = Math.min(tot, Math.max(0, o.maxP - q));
  return { prem, tot, fam: fam * aFam, inst: inst * aInst, free: free * aFree, q };
};
GP.opaProg = function (o) { const k = this.w.day - o.d0; return Math.pow(Math.min(1, Math.max(0, k) / 12), .7); };
GP.opaDay = function () {
  const p = this.p; for (const o of p.opa) if (o.st === 'run') this.opaStep(o);
};
GP.opaStep = function (o) {
  const w = this.w, k = w.day - o.d0, r = this.rng;
  if (!w.alive[o.g]) return this.opaEnd(o, 'dead');
  if (k === 3 && o.board === 'hostile' && !o.pill && r.u() < .3) { o.pill = 1; this.say(this.nameOf(o.g) + ': il CdA adotta una poison pill, l\'offerta diventa più difficile', 'dn'); }
  if (k === 7 && o.board === 'hostile' && !o.wk && r.u() < .3) { o.wk = { price: o.price * (1.08 + .1 * r.u()) }; this.say(this.nameOf(o.g) + ': spunta un cavaliere bianco con una controfferta a ' + M.f.px(o.wk.price) + ' per azione. Rilancia entro 4 giorni o perdi la partita', 'dn'); }
  if (o.wk && k >= 11 && o.price < o.wk.price) return this.opaEnd(o, 'lost');
  if (k >= 15) this.opaEnd(o);
};
GP.addHold = function (by, g, q, price) {
  if (by === 0) { const x = this.p.pos[g] || { q: 0, c: 0 }; x.c = (Math.max(0, x.q) * x.c + q * price) / (Math.max(0, x.q) + q); x.q = Math.max(0, x.q) + q; this.p.pos[g] = x; }
  else { const c = this.byEnt(by); if (!c) { this.p.cash += q * price; return; } if (!c.pf) c.pf = {}; const x = c.pf[g] || { q: 0, c: 0 }; x.c = (x.q * x.c + q * price) / (x.q + q); x.q += q; c.pf[g] = x; this.refreshCompany(c); }
};
GP.opaRefund = function (o, v) { if (v <= 0) return; if (o.by === 0) this.p.cash += v; else { const c = this.byEnt(o.by); if (c) { c.cash += v; this.refreshCompany(c); } else this.p.cash += v; } };
GP.opaEnd = function (o, forced) {
  const p = this.p, g = o.g, nm = this.nameOf(g), S = this.sharesOut(g); const t = this.opaTend(o);
  let got = Math.max(0, Math.min(t.tot, o.maxP - t.q)) * S; const after = (this.groupQ(g) + got) / S; let res = 'ok';
  if (forced === 'lost') res = 'lost'; else if (forced === 'dead') res = 'dead';
  else if (got <= S * 1e-5) res = 'none'; else if (after + 1e-9 < o.min) res = 'min';
  const pay = res === 'ok' ? got * o.price : 0; let back = o.esc - pay; const P = this.px(g);
  if (res !== 'ok') { this.opaRefund(o, o.esc); o.st = res === 'lost' ? 'lost' : 'fail'; }
  else {
    this.addHold(o.by, g, got, o.price); o.st = 'done'; let st = this.stake(g);
    const prem = Math.max(0, o.price / P - 1);
    this.say('OPA su ' + nm + ' conclusa: ' + (o.by === 0 ? 'hai acquistato il ' : this.bidderName(o.by) + ' acquista il ') + M.f.pc(got / S, 1) + ' del capitale a ' + M.f.px(o.price) + ' (' + M.f.eur(pay) + '). Quota del gruppo: ' + M.f.pc(st, 1), 'up');
    if (st >= .9 && back >= (1 - st) * S * o.price - 1) {
      const rest = (1 - st) * S; this.addHold(o.by, g, rest, o.price); back -= rest * o.price; st = 1; p.delist[g] = 1; p.orders = p.orders.filter(z => z.g !== g);
      this.say(nm + ' esce dalla Borsa: squeeze-out completato al prezzo dell\'offerta, ora è una tua controllata al 100%', 'up');
    }
    this.opaRefund(o, back); this.corpCheck(g);
    this.queueMod(g, Math.min(.2, .8 * prem));
  }
  if (res !== 'ok') this.say('OPA su ' + nm + ' non riuscita: ' + (res === 'min' ? 'adesioni sotto la soglia minima (' + M.f.pc(after, 1) + '), nessun acquisto' : res === 'lost' ? 'ha vinto il cavaliere bianco' : res === 'dead' ? 'la società non esiste più' : 'nessuno ha aderito'), 'dn');
  p.opaH.unshift({ g, by: o.by, price: o.price, res, stake: this.stake(g), day: this.w.day }); if (p.opaH.length > 12) p.opaH.length = 12;
  p.opa = p.opa.filter(z => z !== o); this.dirty = true;
};
GP.opaRaise = function (id, prem) {
  const o = this.p.opa.find(x => x.id === id && x.st === 'run'); if (!o) return { ok: false, msg: 'OPA non più attiva' };
  const np = o.p0 * (1 + prem); if (np <= o.price * 1.001) return { ok: false, msg: 'Il nuovo prezzo deve superare quello attuale' };
  const S = this.sharesOut(o.g), q = this.groupQ(o.g) / S; const extra = Math.max(0, o.maxP - q) * S * (np - o.price);
  if (this.opaFunds(o.by) < extra) return { ok: false, msg: 'Servono altri ' + M.f.eur(extra) + ' liquidi' };
  if (o.by === 0) this.p.cash -= extra; else { const c = this.byEnt(o.by); c.cash -= extra; this.refreshCompany(c); }
  o.price = np; o.esc += extra; if (o.board === 'hostile' && np / o.p0 - 1 >= .22) o.board = 'friendly'; if (o.pill && np / o.p0 - 1 >= .38) o.pill = 0;
  this.say('Rilancio sull\'OPA di ' + this.nameOf(o.g) + ': nuovo prezzo ' + M.f.px(np), 'mid'); this.dirty = true; return { ok: true };
};
GP.opaWithdraw = function (id) {
  const o = this.p.opa.find(x => x.id === id && x.st === 'run'); if (!o) return { ok: false, msg: 'OPA non più attiva' };
  this.opaRefund(o, o.esc); o.st = 'wd'; this.p.opaH.unshift({ g: o.g, by: o.by, price: o.price, res: 'wd', stake: this.stake(o.g), day: this.w.day }); this.p.opa = this.p.opa.filter(z => z !== o);
  this.say('Ritirata l\'OPA su ' + this.nameOf(o.g) + ' (i costi dei consulenti non sono rimborsati)', 'mid'); this.dirty = true; return { ok: true };
};

/* ---------- controllate: governance, vendita, rientro in Borsa ---------- */
GP.ctlNew = function (g, ov) {
  const x = this.p.pos[g]; let by = 0, best = x && x.q > 0 ? x.q : 0;
  for (const c of this.pfOwners()) { const y = c.pf && c.pf[g]; if (y && y.q > best) { best = y.q; by = c.isH ? 1e6 + c.id : c.id; } }
  this.p.ctl[g] = { d0: this.w.day, by, ov: ov || 0, qe: [], cd: {} };
};
GP.ctlValue = function (g) { const k = this.p.ctl[g]; if (!k) return 0; return this.groupQ(g) * this.px(g); };
GP.ctlActs = function (g) {
  const V = this.ctlValue(g);
  return [
    { k: 'ceo', n: 'Sostituisci l\'amministratore delegato', d: 'Un nuovo manager può dare slancio… o no. Effetto tra circa 3 mesi.', cost: .004 * V },
    { k: 'rist', n: 'Piano di ristrutturazione', d: 'Tagli e riorganizzazione: costo subito, benefici in 6 mesi (non garantiti).', cost: .015 * V },
    { k: 'assets', n: 'Cedi i rami non strategici', d: 'Incassi subito il 3% del valore ma il perimetro si riduce.', cost: 0 },
    { k: 'syn', n: 'Integra con una tua società dello stesso settore', d: 'Sinergie commerciali: disponibile se possiedi una società del settore.', cost: .01 * V }
  ];
};
GP.ctlAct = function (g, k) {
  const p = this.p, c = p.ctl[g]; if (!c) return { ok: false, msg: 'Non controlli questa società' };
  const a = this.ctlActs(g).find(x => x.k === k); if (!a) return { ok: false, msg: 'Azione non valida' };
  if (c.cd[k] && this.w.day - c.cd[k] < 252) return { ok: false, msg: 'Già eseguita da poco: attendi qualche mese' };
  const V = this.ctlValue(g); const r = this.rng; const owner = c.by === 0 ? null : this.byEnt(c.by);
  const funds = owner ? owner.cash : p.cash;
  if (k === 'syn') { const sec = this.w.sec[g]; const mine = p.companies.find(z => M.CTYPES[z.type].sec === sec); if (!mine) return { ok: false, msg: 'Non hai società nel settore ' + M.SECT[sec].n }; }
  if (a.cost > 0 && funds < a.cost) return { ok: false, msg: 'Servono ' + M.f.eur(a.cost) + ' liquidi' };
  if (a.cost > 0) { if (owner) { owner.cash -= a.cost; this.refreshCompany(owner); } else p.cash -= a.cost; }
  c.cd[k] = this.w.day;
  if (k === 'ceo') c.qe.push({ d: this.w.day + 63, ov: M.clamp(.02 + .04 * r.n(), -.05, .1), t: 'Il nuovo AD ha cambiato la rotta' });
  else if (k === 'rist') c.qe.push({ d: this.w.day + 126, ov: r.u() < .75 ? .04 + .06 * r.u() : -.04, t: 'Il piano di ristrutturazione' });
  else if (k === 'assets') { const v = .03 * V; if (owner) { owner.cash += v; this.refreshCompany(owner); } else p.cash += v; this.queueMod(g, -.01); }
  else if (k === 'syn') { this.queueMod(g, .03); }
  this.say('Controllata ' + this.nameOf(g) + ': ' + a.n.toLowerCase(), 'mid'); this.dirty = true; return { ok: true };
};
GP.ctlDay = function () {
  const p = this.p, d = this.w.day;
  for (const g in p.ctl) {
    const c = p.ctl[g]; if (!c.qe.length) continue; const keep = [];
    for (const e of c.qe) { if (e.d <= d) { this.queueMod(+g, e.ov); this.say(e.t + ' su ' + this.nameOf(+g) + (e.ov >= 0 ? ': valore in aumento (' : ': valore in calo (') + M.f.pct(e.ov, 1) + ')', e.ov >= 0 ? 'up' : 'dn'); } else keep.push(e); }
    c.qe = keep;
  }
};
GP.sellControl = function (g) {
  const p = this.p; const k = p.ctl[g]; const q = this.groupQ(g); if (q <= 0) return { ok: false, msg: 'Nessuna quota da vendere' };
  const f = (1 + (k ? k.ov : 0) + (this.isDelisted(g) ? .03 : .07)) * (1 - .012); const P = this.px(g); let tot = 0;
  const x = p.pos[g]; if (x && x.q > 0) { const v = x.q * P * f; const gain = v - x.q * x.c; const tax = this.st.tax && gain > 0 ? gain * TAXCG : 0; p.cash += v - tax; p.taxPaid += tax; tot += v; delete p.pos[g]; }
  for (const c of this.pfOwners()) { const y = c.pf && c.pf[g]; if (y) { const v = y.q * P * f; const gain = v - y.q * y.c; const tax = this.st.tax && gain > 0 ? gain * CPE : 0; c.cash += v - tax; tot += v; delete c.pf[g]; this.refreshCompany(c); } }
  delete p.ctl[g]; p.lv[g] = 0; this.say('Ceduta la partecipazione in ' + this.nameOf(g) + ' per ' + M.f.eur(tot), 'up'); this.dirty = true; return { ok: true, tot };
};
GP.relist = function (g) {
  const p = this.p; if (!this.isDelisted(g)) return { ok: false, msg: 'Il titolo è già quotato' };
  const k = p.ctl[g]; const owner = k && k.by ? this.byEnt(k.by) : null; const fee = .008 * this.groupQ(g) * this.px(g);
  if ((owner ? owner.cash : p.cash) < fee) return { ok: false, msg: 'Servono ' + M.f.eur(fee) + ' per la riquotazione' };
  if (owner) { owner.cash -= fee; this.refreshCompany(owner); } else p.cash -= fee; delete p.delist[g];
  this.say(this.nameOf(g) + ' torna in Borsa', 'up'); this.dirty = true; return { ok: true };
};

/* ---------- effetti sul prezzo (riapplicati identici quando si ricarica la partita) ---------- */
GP.queueMod = function (g, j) { this.p.wmods.push({ d: this.w.day + 1, g, j: M.clamp(j, -.2, .2) }); };
M.applyWmods = function (w, mods) {
  const L = M.L, d = w.day; for (const m of mods) if (m.d === d && w.PX[m.g] > 0) { if (m.e) { w.eps[m.g] *= m.e; w.eps0[m.g] *= m.e; if (w.epn !== w.eps) w.epn[m.g] *= m.e; } if (m.s) w.shares[m.g] *= m.s; if (m.j === undefined) continue; const f = 1 + m.j; w.PX[m.g] *= f; w.TI[m.g] *= f; w.H[m.g * L + (d % L)] = w.PX[m.g]; }
};

/* ---------- società proprie: tesoreria, dividendi, dinamiche quotidiane ---------- */
GP.corpDay = function () {
  const w = this.w, p = this.p;
  for (const c of p.companies) {
    if (!c.pf) continue;
    for (const g in c.pf) {
      const x = c.pf[g], gi = +g, k = M.cls(gi);
      if (k === 's') { const d = w.DIV[gi]; if (d > 0) c.cash += x.q * d * (1 - (this.st.tax ? CPE : 0)); }
      else if (k === 'b') c.cash += w.CPN[gi] * x.q * (1 - (this.st.tax ? TAXCO : 0));
    }
  }
  for (const gi of w.redeemed) for (const c of p.companies) { const x = c.pf && c.pf[gi]; if (x) { c.cash += x.q * (w.redP && w.redP[gi] || 100); delete c.pf[gi]; this.say(c.name + ': rimborsato ' + this.nameOf(gi), 'up'); } }
  this.opaDay(); this.ctlDay(); this.hbDay();
};

/* ---------- investitori istituzionali, attivisti, offerte ostili sulle società quotate ---------- */
GP.initHolders = function (c, floatPct) {
  const r = this.rng, f = floatPct; const names = []; const pick = a => { let x; do { x = a[r.i(a.length)]; } while (names.includes(x)); names.push(x); return x; };
  const hold = []; hold.push({ n: pick(M.INV.idx), a: 'idx', q: f * (.18 + .08 * r.u()) }); hold.push({ n: pick(M.INV.sov), a: 'sov', q: f * (.1 + .08 * r.u()) });
  if (r.u() < .5) hold.push({ n: pick(M.INV.str), a: 'str', q: f * (.05 + .06 * r.u()) });
  c.hold = hold; c.act = null; c.bidD = this.w.day;
};
GP.holdersOf = function (c) {
  const pl = (this.p.pos[c.gid] ? this.p.pos[c.gid].q : 0) / c.sharesTot; const hs = (c.hold || []).map(h => ({ n: h.n, a: h.a, q: h.q }));
  let used = pl; for (const h of hs) used += h.q; return { pl, hs, ret: Math.max(0, 1 - used) };
};
GP.listedMonth = function (c) {
  const r = this.rng, w = this.w, p = this.p; if (!c.hold) this.initHolders(c, Math.max(.05, 1 - (p.pos[c.gid] ? p.pos[c.gid].q : 0) / c.sharesTot));
  const P = this.px(c.gid), fairR = M.clamp(this.companyEquity(c) / c.sharesTot / P, .5, 2);
  for (const h of c.hold) { h.q = Math.max(.003, h.q + .004 * r.n()); }
  const tot = c.hold.reduce((s, h) => s + h.q, 0), fl = Math.max(.02, 1 - (p.pos[c.gid] ? p.pos[c.gid].q : 0) / c.sharesTot); if (tot > fl * .95) for (const h of c.hold) h.q *= fl * .95 / tot;
  const age = w.day - c.born;
  if (!c.act && age > 126 && r.u() < .008) {
    const n = M.INV.act[r.i(M.INV.act.length)], q = Math.min(fl * .5, .03 + .04 * r.u()); c.hold.push({ n, a: 'act', q }); c.act = { n, d0: w.day, st: 'new' };
    this.say(n + ' entra nel capitale di ' + c.name + ' con il ' + M.f.pc(q, 1) + ' e chiede più dividendi e riacquisti. Decidi come rispondere dalla scheda della società', 'dn');
  } else if (c.act && c.act.st === 'new' && w.day - c.act.d0 > 63) { this.activistResolve(c, 'ignore'); }
  if (!p.hb.some(b => b.cid === c.id && b.st === 'run') && age > 126 && w.day - (c.bidD || 0) > 126) {
    const stake = (p.pos[c.gid] ? p.pos[c.gid].q : 0) / c.sharesTot;
    const pb = .004 * (1 + 4 * M.clamp(fairR - 1, 0, .5)) * (stake < .5 ? 1.6 : .6) * (c.act ? 1.5 : 1) * M.clamp(age / 504, .5, 1.5);
    if (r.u() < pb) {
      const kinds = ['pe', 'str', 'sov']; const kd = kinds[r.i(3)]; const by = M.INV[kd][r.i(M.INV[kd].length)];
      const prem = .15 + .3 * r.u(); const friendly = r.u() < .4;
      p.hb.push({ id: p.opaN++, cid: c.id, by, kd, price: P * (1 + prem), prem, d0: w.day, st: 'run', friendly, pill: 0, counter: 0 }); c.bidD = w.day;
      this.say(by + ' lancia un\'' + (friendly ? 'offerta amichevole' : 'OPA ostile') + ' su ' + c.name + ': ' + M.f.px(P * (1 + prem)) + ' per azione (+' + M.f.pc(prem, 0) + '). Hai 15 giorni', friendly ? 'up' : 'dn');
    }
  }
};
GP.activistResolve = function (c, how) {
  const r = this.rng, a = c.act; if (!a) return { ok: false, msg: 'Nessun attivista' };
  if (how === 'cede') { c.payout = Math.min(.9, (c.payout || .3) + .15); const x = Math.min(c.cash * .3, this.companyEquity(c) * .02); if (x > 1000) { const P = this.px(c.gid) * 1.01, n = Math.min(x / P, c.sharesTot * .05); c.cash -= n * P; c.sharesTot -= n; if (this.p.pos[c.gid]) { } }
    c.hold = c.hold.filter(h => h.a !== 'act' || r.u() < .3); this.say('Accordo con ' + a.n + ': dividendi più alti e un riacquisto di azioni. L\'attivista riduce la quota', 'up'); }
  else if (how === 'fight') {
    const cost = .005 * this.companyEquity(c); c.cash -= cost; const stake = (this.p.pos[c.gid] ? this.p.pos[c.gid].q : 0) / c.sharesTot;
    if (stake < .4 && r.u() < .4) { c.payout = Math.min(.9, (c.payout || .3) + .1); this.say('Battaglia in assemblea: ' + a.n + ' conquista un posto nel CdA di ' + c.name + ' e ottiene più dividendi', 'dn'); }
    else { c.hold = c.hold.filter(h => h.a !== 'act'); this.say('Hai respinto ' + a.n + ' in assemblea (costo ' + M.f.eur(cost) + '): l\'attivista esce', 'up'); }
  } else { if (r.u() < .35) { c.payout = Math.min(.9, (c.payout || .3) + .08); this.say(a.n + ' ottiene in assemblea un aumento del dividendo di ' + c.name, 'dn'); } else { c.hold = c.hold.filter(h => h.a !== 'act'); this.say(a.n + ' vende la sua quota in ' + c.name + ': la pressione svanisce', 'mid'); } }
  c.act = null; this.refreshCompany(c); this.dirty = true; return { ok: true };
};
GP.hbTender = function (b, c) {
  const stake = (this.p.pos[c.gid] ? this.p.pos[c.gid].q : 0) / c.sharesTot; const pool = Math.max(0, 1 - stake);
  const a = Math.pow(M.clamp((b.prem - .03) / .25, 0, 1), .85) * .93 * (b.friendly ? 1 : .7) * (b.pill ? .4 : 1);
  return { stake, tot: pool * a };
};
GP.hbDay = function () {
  const w = this.w, p = this.p;
  for (const b of p.hb.slice()) {
    if (b.st !== 'run') continue; const c = p.companies.find(x => x.id === b.cid); if (!c) { b.st = 'dead'; continue; }
    if (w.day - b.d0 >= 15) this.hbResolve(b, c, 'end');
  }
  p.hb = p.hb.filter(b => b.st === 'run');
};
GP.hbSell = function (b, c, price) {
  const p = this.p, g = c.gid, x = p.pos[g]; let v = 0;
  if (x) { v = x.q * price; const gain = v - x.q * x.c; const tax = this.st.tax && gain > 0 ? gain * TAXCG : 0; p.cash += v - tax; p.taxPaid += tax; delete p.pos[g]; }
  p.delist[g] = 1; p.companies = p.companies.filter(z => z !== c); p.orders = p.orders.filter(z => z.g !== g);
  for (const z of p.companies) if (z.of === c.id) z.of = 0;
  this.say(b.by + ' rileva ' + c.name + ' a ' + M.f.px(price) + ' per azione: incassi ' + M.f.eur(v), 'up'); b.st = 'done'; this.dirty = true; return { ok: true, v };
};
GP.hbAct = function (id, act) {
  const b = this.p.hb.find(x => x.id === id && x.st === 'run'); if (!b) return { ok: false, msg: 'Offerta scaduta' }; const c = this.p.companies.find(x => x.id === b.cid); if (!c) return { ok: false, msg: 'Società non trovata' };
  const r = this.rng;
  if (act === 'accept') return this.hbSell(b, c, b.price);
  if (act === 'counter') { if (b.counter) return { ok: false, msg: 'Hai già rilanciato una volta' }; b.counter = 1;
    if (r.u() < (b.friendly ? .6 : .4)) { b.price *= 1.12; b.prem = b.price / this.px(c.gid) - 1; this.say(b.by + ' accetta di rilanciare a ' + M.f.px(b.price) + ' per azione. Ora puoi accettare', 'up'); }
    else { b.st = 'dead'; this.say(b.by + ' non rilancia e ritira l\'offerta su ' + c.name, 'mid'); } return { ok: true }; }
  if (act === 'pill') { if (b.pill) return { ok: false, msg: 'Difesa già attivata' }; const cost = .03 * this.companyEquity(c); c.cash -= cost; b.pill = 1; c.sharesTot *= 1.06; if (this.p.pos[c.gid]) { }
    if (r.u() < .6) { b.st = 'dead'; this.say('La poison pill di ' + c.name + ' scoraggia ' + b.by + ': offerta ritirata (costo ' + M.f.eur(cost) + ')', 'up'); } else this.say('Poison pill attivata (costo ' + M.f.eur(cost) + '): ' + b.by + ' prosegue ma con meno adesioni', 'mid'); this.refreshCompany(c); return { ok: true }; }
  if (act === 'reject') { b.st = 'dead'; this.say('Hai respinto l\'offerta di ' + b.by + ' su ' + c.name, 'mid'); return { ok: true }; }
  return { ok: false, msg: 'Scelta non valida' };
};
GP.hbResolve = function (b, c, how) {
  const t = this.hbTender(b, c); const p = this.p;
  if (t.stake >= .5 || t.tot < .5) { b.st = 'dead'; this.say('L\'offerta di ' + b.by + ' su ' + c.name + ' decade: ' + (t.stake >= .5 ? 'il socio di controllo non aderisce' : 'adesioni insufficienti (' + M.f.pc(t.tot, 0) + ')'), 'up'); return; }
  this.say('Le adesioni a ' + b.by + ' superano il 50% di ' + c.name + ': perdi il controllo e il tuo pacchetto viene acquistato al prezzo dell\'offerta', 'dn'); this.hbSell(b, c, b.price);
};

/* ---------- operazioni straordinarie: fusioni e acquisizioni ---------- */
GP.mergeCan = function (a, b) {
  if (!a || !b || a === b) return 'Scegli due società diverse'; if (a.listed || b.listed) return 'Non puoi fondere società quotate';
  if (a.type !== b.type) return 'Le fusioni riguardano società dello stesso settore'; return '';
};
GP.mergeCost = function (a, b) {
  const T = M.CTYPES[a.type]; const eqB = this.companyEquity(b); const cut = Math.round((a.emp + b.emp) * .08);
  return { adv: Math.round(eqB * .012 / 100) * 100 + 2000, sev: cut * 3 * T.sal * this.w.cpi, cut };
};
GP.merge = function (aId, bId) {
  const p = this.p, a = p.companies.find(x => x.id === aId), b = p.companies.find(x => x.id === bId); const why = this.mergeCan(a, b); if (why) return { ok: false, msg: why };
  const T = M.CTYPES[a.type], k = this.mergeCost(a, b); const cash2 = a.cash + b.cash - k.adv - k.sev;
  if (cash2 < this.coReserve(a) * .5) return { ok: false, msg: 'Dopo la fusione resterebbe poca cassa: servono altri ' + M.f.eur(this.coReserve(a) * .5 - cash2) + ' (costi dei consulenti ' + M.f.eur(k.adv) + ' + buonuscite ' + M.f.eur(k.sev) + ')' };
  const wa = a.emp / (a.emp + b.emp);
  a.quality = a.quality * wa + b.quality * (1 - wa); a.brand = a.brand * wa + b.brand * (1 - wa);
  a.emp = Math.max(1, a.emp + b.emp - k.cut); a.sites = Math.min(6, a.sites + b.sites - 1 || 1); a.auto = Math.max(a.auto, b.auto);
  a.cash = cash2; a.debt += b.debt; a.book += b.book; a.book0 += b.book0; a.invested += b.invested; a.mkt = Math.round(Math.max(a.mkt, b.mkt) * 1.3 / 100) * 100; a.rnd = Math.round((a.rnd + b.rnd) * .8 / 100) * 100;
  if (b.pf) { a.pf = a.pf || {}; for (const g in b.pf) { const y = a.pf[g]; if (y) { y.c = (y.q * y.c + b.pf[g].q * b.pf[g].c) / (y.q + b.pf[g].q); y.q += b.pf[g].q; } else a.pf[g] = b.pf[g]; } }
  for (const g in p.ctl) if (p.ctl[g].by === b.id) p.ctl[g].by = a.id;
  a.integ = 6; a.synT = .05; a.syn = a.syn || 0; p.companies = p.companies.filter(x => x !== b); for (const z of p.companies) if (z.of === b.id) z.of = a.id;
  this.refreshCompany(a); this.say(a.name + ' incorpora ' + b.name + ': sinergie attese a regime, sei mesi di integrazione', 'up'); this.dirty = true; return { ok: true, c: a };
};
GP.buyOfferInto = function (i, cid, finance) {
  const p = this.p, o = p.offers[i], c = p.companies.find(x => x.id === cid); if (!o) return { ok: false, msg: 'Offerta non valida' }; if (!c) return { ok: false, msg: 'Società acquirente non trovata' };
  if (c.listed) return { ok: false, msg: 'Una società quotata non può acquistare in questo modo' }; if (p.companies.length >= this.coMax() && o.c.type !== c.type) return { ok: false, msg: this.coMaxMsg() };
  const fee = Math.round(o.ask * .008 / 100) * 100 + 1500; const need = o.ask + fee + this.coReserve(c) * .5;
  if (c.cash < need) { if (!finance) return { ok: false, msg: 'Cassa insufficiente: servono ' + M.f.eur(need) + ' (prezzo ' + M.f.eur(o.ask) + ' + consulenti ' + M.f.eur(fee) + ' + riserva)' };
    const gap = need - c.cash; const mx = this.maxDebt(c); if (gap > mx) return { ok: false, msg: 'La banca finanzia al massimo ' + M.f.eur(mx) + ' e ne servono ' + M.f.eur(gap) }; c.debt += gap; c.cash += gap; }
  c.cash -= o.ask + fee; const n = o.c; n.id = p.cid++; n.born = this.w.day; n.invested = o.ask; p.offers.splice(i, 1);
  if (n.type === c.type) {
    p.companies.push(n); const r = this.merge(c.id, n.id);
    if (!r.ok) { c.cash += o.ask; p.companies = p.companies.filter(x => x !== n); p.offers.splice(i, 0, o); return r; } this.say(c.name + ' acquisisce ' + n.name + ' per ' + M.f.eur(o.ask) + ' e la integra', 'up'); return { ok: true, c };
  }
  n.of = c.of || c.id; p.companies.push(n); this.refreshCompany(n); this.refreshCompany(c); this.say(c.name + ' acquisisce ' + n.name + ' per ' + M.f.eur(o.ask) + ': diventa una divisione consolidata, la cassa in eccesso sale alla capogruppo', 'up'); return { ok: true, c: n };
};

/* ---------- vertici, credito, aumenti di capitale, politica dei dividendi ---------- */
M.CEOP = [
  { k: 'bil', n: 'Equilibrato', d: 'Nessun eccesso: mantiene qualità, brand e costi in linea con il mercato e cresce con gradualità.', tq: 0, tb: 0, g: .5, debt: .3, cashK: 2, pm: 1, sl: .06, dv: .5, mis: 1, sal: 1, rs: 1, au: .3, ro: .06 },
  { k: 'pru', n: 'Prudente', d: 'Tiene molta cassa, evita il debito, assume con cautela. Pochi errori, crescita lenta.', tq: 6, tb: 4, g: .3, debt: 0, cashK: 4, pm: .98, sl: .14, dv: .35, mis: .55, sal: .95, rs: .5, au: .15, ro: .07 },
  { k: 'esp', n: 'Espansionista', d: 'Apre sedi e affiliati appena può e usa il debito. Cresce in fretta ma con più rischio di errori.', tq: 0, tb: 2, g: .55, debt: .5, cashK: 1.6, pm: 1.0, sl: .02, dv: .2, mis: 2.6, sal: 1.1, rs: 1.4, au: .4, ro: .05 },
  { k: 'inn', n: 'Innovatore', d: 'Punta tutto sulla qualità: molta ricerca e prodotti migliori, prezzi più alti, costi maggiori.', tq: 14, tb: 0, g: .5, debt: .3, cashK: 2.2, pm: 1.05, sl: .06, dv: .3, mis: 1.2, sal: 1.2, rs: 1.3, au: .3, ro: .07 },
  { k: 'mkt', n: 'Stratega del marchio', d: 'Costruisce il brand e il franchising: marketing alto, affiliati ben selezionati.', tq: 0, tb: 18, g: .6, debt: .3, cashK: 2, pm: 1.06, sl: .05, dv: .35, mis: 1.1, sal: 1.15, rs: 1, au: .2, ro: .06 },
  { k: 'eff', n: 'Tagliacosti', d: 'Automazione, personale al minimo e prezzi bassi: margini solidi, ma qualità e brand ne risentono.', tq: -9, tb: -14, g: .3, debt: .2, cashK: 2, pm: .98, sl: .03, dv: .6, mis: 1.1, sal: .9, rs: .8, au: .35, ro: .08 },
  { k: 'ren', n: 'Rendista', d: 'Obiettivo dividendi: distribuisce quasi tutta la cassa in più, investe poco.', tq: 0, tb: 0, g: .2, debt: 0, cashK: 2.5, pm: 1, sl: .08, dv: 1, mis: .7, sal: .95, rs: .7, au: .2, ro: .07 },
  { k: 'vis', n: 'Visionario', d: 'Grandi obiettivi di qualità e brand e molta espansione: può fare la differenza o sbagliare molto.', tq: 10, tb: 12, g: .85, debt: .6, cashK: 1.5, pm: 1.04, sl: .03, dv: .15, mis: 1.3, sal: 1.15, rs: 1.6, au: .4, ro: .055 }
];
GP.ceoOffer = function (c, tier, p) {
  const T = M.CTYPES[c.type], P = M.CEOP[p || 0], aut = false; const q = [62, 76, 90][tier], sal = Math.round(T.sal * this.w.cpi * [1.6, 2.6, 4.2][tier] * P.sal / 100) * 100;
  return { q, sal, fee: sal * 4, salA: Math.round(sal * 1.25 / 100) * 100 };
};
GP.hireCeo = function (c, tier, p, aut) {
  p = p || 0; const o = this.ceoOffer(c, tier, p); if (c.cash < o.fee + this.coReserve(c) * .25) return { ok: false, msg: 'Servono ' + M.f.eur(o.fee) + ' in cassa per la selezione' };
  const r = this.rng; const N = ['Alberto Ferri', 'Carla Moretti', 'Giovanni Serra', 'Elena Bassi', 'Matteo Leone', 'Sofia Greco', 'Paolo Rinaldi', 'Chiara Valli', 'Luca Marchi', 'Irene Costa', 'Davide Conti', 'Marta Fontana', 'Stefano Riva', 'Giulia Barbieri', 'Andrea Lombardi', 'Francesca Gallo'];
  c.cash -= o.fee; c.ceo = { n: N[r.i(N.length)], q: o.q, sal: aut ? o.salA : o.sal, d0: this.w.day, p, aut: !!aut, maxS: Math.max(c.sites, 10), maxF: c.frT || 0, pay: true, act: [] }; this.refreshCompany(c); this.say(c.name + ': nuovo amministratore delegato ' + c.ceo.n + ' (' + M.CEOP[p].n + ')', 'up'); this.dirty = true; return { ok: true };
};
GP.ceoSet = function (c, k, v) {
  const ce = c.ceo; if (!ce) return { ok: false, msg: 'Nessun AD' }; const o = this.ceoOffer(c, ce.q >= 90 ? 2 : ce.q >= 76 ? 1 : 0, ce.p || 0);
  if (k === 'aut') { ce.aut = !!v; ce.sal = v ? o.salA : o.sal; } else if (k === 'maxS') ce.maxS = M.clamp(Math.round(v), 1, 100); else if (k === 'maxF') ce.maxF = M.clamp(Math.round(v), 0, 300); else if (k === 'pay') ce.pay = !!v;
  this.refreshCompany(c); this.dirty = true; return { ok: true };
};
GP.ceoLog = function (c, t) { const ce = c.ceo; (ce.act = ce.act || []).push({ d: this.w.day, t }); if (ce.act.length > 12) ce.act.shift(); (c.log = c.log || []).push({ d: this.w.day, t: 'AD: ' + t }); if (c.log.length > 15) c.log.shift(); };
/* gestione autonoma: ogni mese l'AD decide prezzo, personale, ricerca, marketing, espansione, franchising, debito e dividendi secondo la sua personalità */
GP.ceoRun = function (c) {
  const ce = c.ceo; if (!ce || !ce.aut) return; const P = M.CEOP[ce.p || 0], T = M.CTYPES[c.type], r = this.rng, s = ce.q / 100, err = (1 - s) * P.mis, PO = this.coPos(c);
  let m = this.companyMetrics(c); const res = this.coReserve(c), acts = [];
  // prezzo
  /* ext 52: ogni prezzo si valuta con il personale che servirebbe; prima, dopo qualche dimissione, l'AD alzava il prezzo per riempire i posti rimasti, i clienti calavano, non riassumeva più e la società si restringeva da sola */
  const perP = T.prod * PO.pr * (1 + .22 * c.auto), ebAt = y => { if (!(this.st.ext >= 52) || c.hired) { c.price = y; return this.companyMetrics(c).ebitda; } const z = Object.assign({}, c, { price: y }); z.emp = Math.max(1, Math.ceil(this.companyMetrics(z).demand * (1 + P.sl) / perP)); return this.companyMetrics(z).ebitda; };
  const p0 = c.price; let best = p0, bv = this.st.ext >= 52 && !c.hired ? ebAt(p0) : m.ebitda;
  for (const k of [.9, .95, .98, 1.03, 1.06, 1.1]) { const x = ebAt(p0 * k); if (x > bv) { bv = x; best = p0 * k; } }
  let np = p0 + (best - p0) * (.5 + .4 * s); np *= 1 + (P.pm - 1) * .25 + err * .02 * r.n(); const rp = T.refP * this.w.cpi * PO.pm; np = M.clamp(np, rp * .6, rp * 1.9); c.price = +np.toFixed(np < 10 ? 3 : 2);
  if (Math.abs(c.price / p0 - 1) > .03) acts.push((c.price > p0 ? 'alzato' : 'abbassato') + ' il prezzo del ' + Math.round(Math.abs(c.price / p0 - 1) * 100) + '%');
  m = this.companyMetrics(c);
  // personale
  const per = T.prod * PO.pr * (1 + .22 * c.auto), tEmp = Math.max(1, Math.ceil(m.demand * (1 + P.sl) / per)); let d = tEmp - c.emp; d = M.clamp(d, -Math.ceil(c.emp * .15), Math.ceil(c.emp * .2));
  if (d > 0 && c.cash > this.coReserve(c) * .6) { const o = this.hire(c, d); if (o.ok) acts.push('assunti ' + d + ' ' + (T.en || 'dipendenti').toLowerCase()); } else if (d < 0 && m.util < .72) { const o = this.hire(c, d); if (o.ok) acts.push('ridotto il personale di ' + (-d)); }
  m = this.companyMetrics(c);
  // ricerca e marketing
  const tq = M.clamp(Math.max(PO.rq ? PO.rq + 4 : 0, 50 + P.tq + (s - .7) * 10), 30, 92), tb = M.clamp(Math.max(PO.rb ? PO.rb + 4 : 0, 28 + P.tb + (s - .7) * 10), 8, 90);
  const nq = this.coReqBudget(c, 'q', tq), nb = this.coReqBudget(c, 'b', tb); const pool = Math.max(.04 * m.rev, .5 * (m.ebitda + c.rnd + c.mkt)), sc = Math.min(1, pool / Math.max(1, nq + nb));
  const fl = Math.round(.02 * T.mkt * T.refP * this.w.cpi / 100) * 100;
  if (c.cash > res * .5 || m.ebitda > 0) { c.rnd = Math.max(fl, Math.round(nq * sc / 100) * 100); c.mkt = Math.max(fl, Math.round(nb * sc / 100) * 100); }
  m = this.companyMetrics(c);
  // espansione
  const h = c.hist.slice(-3), prof = h.length >= 3 && h.every(x => x.net > 0), cost = this.siteCost(c);
  if (prof && m.util > .93 && c.sites < ce.maxS && r.u() < P.g * (.35 + .5 * s) && this.siteOk(c)) {
    if (c.cash - cost < res * P.cashK * .5 && P.debt > 0 && c.ebA > 0) { const x = Math.min(this.maxDebt(c) * P.debt * .6, cost); if (x > 0) this.borrow(c, x); }
    const o = this.capex(c, 'site'); if (o.ok) acts.push('aperta una nuova sede (' + c.sites + ')');
  } else if (m.util > .9 && c.auto < 5 && r.u() < P.au * .5) { const o = this.capex(c, 'auto'); if (o.ok) acts.push('investito in automazione (' + c.auto + '/5)'); }
  // franchising
  if (ce.maxF > 0 && c.brand >= 25 && c.quality >= 42 && (m.ebitda > 0)) { const f0 = c.frT || 0; if (f0 < ce.maxF && r.u() < .3 + .5 * P.g) { c.frT = Math.min(ce.maxF, f0 + Math.ceil(P.g * 3)); c.frR = P.ro; acts.push('aumentato l\'obiettivo di affiliati a ' + c.frT); } }
  // debito e dividendi
  if (c.debt > 0 && c.cash > res * P.cashK * 1.3) { const x = Math.min(c.debt, c.cash - res * P.cashK * 1.3); if (x > 0 && this.repay(c, x).ok) acts.push('rimborsato debito per ' + M.f.eur(x)); }
  if (ce.pay && !c.listed && c.cash > res * P.cashK + cost * (P.g > .5 ? .5 : .1)) { const x = Math.floor((c.cash - res * P.cashK - cost * (P.g > .5 ? .5 : .1)) * P.dv * .5 / 1000) * 1000; if (x >= 1000 && this.withdrawCo(c, x).ok) acts.push('distribuiti ' + M.f.eur(x) + ' al proprietario'); }
  // errori di giudizio
  if (r.u() < err * .05) { const k = r.i(3); if (k === 0) { const cs = Math.round(Math.max(5000, m.ebitda * (.3 + r.u() * .5)) / 1000) * 1000; c.cash -= cs; acts.push('errore di valutazione costato ' + M.f.eur(cs)); } else if (k === 1) { c.brand = Math.max(0, c.brand - 4); acts.push('campagna sbagliata: brand −4'); } else { c.quality = Math.max(5, c.quality - 3); acts.push('problema di produzione: qualità −3'); } }
  if (acts.length) this.ceoLog(c, acts.join(', ')); this.refreshCompany(c);
};
GP.fireCeo = function (c) { if (!c.ceo) return { ok: false, msg: 'Nessun AD da sostituire' }; const sev = c.ceo.sal * 6; if (c.cash < sev) return { ok: false, msg: 'Servono ' + M.f.eur(sev) + ' per la buonuscita' }; c.cash -= sev; this.say(c.name + ': ' + c.ceo.n + ' lascia la guida della società', 'mid'); c.ceo = null; this.refreshCompany(c); this.dirty = true; return { ok: true }; };
GP.spreadAdd = function (c) { const nd = Math.max(0, c.debt - Math.max(0, c.cash)); const lev = nd / Math.max(8000, c.ebA || 0); return M.clamp((lev - 1.5) * .55, 0, 3.5); };
GP.creditRating = function (c) { const nd = Math.max(0, c.debt - Math.max(0, c.cash)); const lev = nd / Math.max(8000, c.ebA || 0); return lev < .5 ? 'A' : lev < 1.5 ? 'BBB' : lev < 3 ? 'BB' : lev < 4.5 ? 'B' : 'CCC'; };
GP.rightsIssue = function (c, pct) {
  if (!c.listed) return { ok: false, msg: 'Solo per società quotate' }; pct = M.clamp(pct, .02, .25); const P = this.px(c.gid), Pi = P * .88, n = c.sharesTot * pct;
  const x = this.p.pos[c.gid] || { q: 0, c: 0 }; const mine = x.q / c.sharesTot * n, cost = mine * Pi;
  const sub = Math.min(1, Math.max(0, this.p.cash) / Math.max(1, cost)); const buy = mine * sub;
  this.p.cash -= buy * Pi; if (buy > 0) { x.c = (x.q * x.c + buy * Pi) / (x.q + buy); x.q += buy; this.p.pos[c.gid] = x; }
  c.cash += n * Pi * .97; c.sharesTot += n; c.invested += buy * Pi; this.refreshCompany(c);
  this.say(c.name + ': aumento di capitale del ' + M.f.pc(pct, 0) + ' a ' + M.f.px(Pi) + ' per azione, raccolti ' + M.f.eur(n * Pi * .97) + (sub < 1 ? '. Non hai sottoscritto tutta la tua quota: sei diluito' : ''), 'mid'); this.dirty = true; return { ok: true, raised: n * Pi * .97, sub };
};
GP.setPayout = function (c, v) {
  if (!c.listed) return { ok: false, msg: 'Solo per società quotate' }; if (this.w.day - (c.payD || -999) < 63) return { ok: false, msg: 'La politica dei dividendi si cambia al massimo ogni trimestre' };
  c.payout = M.clamp(v, 0, .9); c.payD = this.w.day; this.dirty = true; return { ok: true };
};
GP.childEq = function (c) { let v = 0; for (const z of this.p.companies) if (z.of === c.id) v += this.companyEquity(z); return v; };
GP.corpMonth = function (c) {
  const r = this.rng;
  if (c.of) { const par = this.p.companies.find(z => z.id === c.of); if (par) { const ex = c.cash - 1.5 * this.coReserve(c); if (ex > 0) { c.cash -= ex; par.cash += ex; this.refreshCompany(par); } } else c.of = 0; }
  if (c.integ > 0) c.integ--; if (c.synT) c.syn = (c.syn || 0) + (c.synT - (c.syn || 0)) * .25;
  if (c.ceo && r.u() < .008 * (M.CEOP[c.ceo.p || 0].rs || 1)) { this.say(c.name + ': l\'amministratore delegato ' + c.ceo.n + ' si dimette per un\'offerta concorrente', 'dn'); c.ceo = null; }
  if (c.listed) this.listedMonth(c);
};

