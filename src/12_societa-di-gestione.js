/* ================= SOCIETÀ DI GESTIONE ================= */
GP.createAM = function (name, capital, free) {
  const p = this.p; if (p.am) return { ok: false, msg: 'Hai già una società di gestione' };
  if (!free) { if (capital < 250000) return { ok: false, msg: 'Capitale minimo: 250.000 €' };
    const bk = this.amBank(); if (bk) { const e = this.bankCanGive(capital); if (e) return { ok: false, msg: e }; bk.cash -= capital; capital -= 50000; }
    else { if (p.cash < capital) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= capital; capital -= 50000; } }
  p.am = { name, cash: capital, staff: 3, mkt: 3000, dist: 0, comp: 1, born: this.w.day, funds: [], fd: {}, invested: free ? capital : capital + 50000, hist: [], acc: { rev: 0, cost: 0, perf: 0 }, dm: 0, closed: [] };
  this.say('Fondata la società di gestione ' + name, 'up'); return { ok: true };
};
GP.costK = function () { return this.st.aid && this.w.day < 252 ? .5 : 1; };
GP.amCost = function () { const a = this.p.am; const x15 = this.w.ext >= 15; let fx = 0; for (const g of a.funds) { const f = this.w.fundMap[g]; if (f) fx += this.fundFixedYear(f) / 12; } return fx + this.costK() * (a.staff * (x15 ? 3500 : 4500) + (x15 ? 3200 : 6000) + a.mkt + a.dist * (x15 ? 4500 : 6000) + a.comp * 2500 + M.AMT[Math.min(M.AMT.length - 1, a.tier || 0)].mo); };
GP.amAum = function () { let s = 0; for (const g of this.p.am.funds) s += this.p.am.fd[g].aum; return s; };
GP.amFunds = function () { return this.p.am ? this.p.am.funds.map(g => ({ g, f: this.w.fundMap[g], d: this.p.am.fd[g] })) : []; };
GP.amTTM = function () { const h = this.p.am.hist.slice(-12); let s = 0; for (const x of h) s += x.net; return h.length ? s / h.length * 12 : 0; };
GP.amValue = function () {
  const a = this.p.am; let seed = 0; for (const g of a.funds) { const d = a.fd[g]; seed += d.seedU * this.px(g); }
  const fr = Math.max(0, this.amTTM()) * 4; return a.cash + seed + fr;
};
GP.allocGid = function (lo, hi) { for (let g = lo; g < hi; g++) if (!this.w.A[g]) return g; return -1; };
GP.tkTaken = function (tk) { return this.w.A.some(a => a && a.tk === tk); };
const PRODF = { ul: 1.25, gs: 1.7, fp: 1.9 }; // canali captive (polizze, risparmio previdenziale): raccolta più stabile
GP.terMin = function (kind, prod, repl, lev) { const b = GP.terMin0.call(this, kind, prod, repl); return lev ? Math.max(b, lev === 2 ? .45 : lev === 3 ? .7 : lev === -1 ? .55 : .7) : b; };
GP.terMin0 = function (kind, prod, repl) { return kind === 'e' ? ({ F: .12, C: .08, S: .06 }[repl] || .05) : ((this.st.ext >= 23 ? { fc: .75, ul: 1.5, gs: 1.0, fp: .5, hdg: 1.0, peq: 1.5 } : this.st.ext >= 21 ? { fc: .75, ul: 1.5, gs: 1.0, fp: .5 } : { fc: .75, ul: 1.1, gs: .8, fp: .5 })[prod] || .75); };
GP.fundFixedYear = function (f) { return f.kind === 'e' ? 15000 : ({ ul: 36000, gs: 20000, fp: 20000 }[f.prod] || 16000); }; // depositario, revisione, amministrazione, quotazione: obbligatori anche con TER basso
GP.createFund = function (spec) { // spec: kind, name, tk, ter, perf, seed, rule, w(manual)
  const a = this.p.am; if (!a) return { ok: false, msg: 'Serve una società di gestione' }; const w = this.w;
  if (a.funds.length >= this.amLim().funds) return { ok: false, msg: 'Massimo ' + this.amLim().funds + ' fondi attivi: sali di livello per averne di più' };
  const name = (spec.name || '').trim(); const tk = (spec.tk || '').trim().toUpperCase();
  if (name.length < 3) return { ok: false, msg: 'Scegli un nome (almeno 3 caratteri)' }; if (name.length > 70) return { ok: false, msg: 'Il nome può avere al massimo 70 caratteri' }; if (!/^[A-Z0-9.\-_&$#@!+*%^=~]{3,8}$/.test(tk)) return { ok: false, msg: 'La sigla deve avere 3-8 caratteri: lettere, numeri e . - _ & $ # @ ! + * % ^ = ~' };
  if (this.tkTaken(tk)) return { ok: false, msg: 'Ticker già in uso' };
  const nav0 = spec.nav0 === undefined || spec.nav0 === null || spec.nav0 === '' ? 100 : +spec.nav0; if (!(nav0 >= 1 && nav0 <= 10000)) return { ok: false, msg: 'Il valore iniziale della quota deve essere tra 1 € e 10.000 €' };
  let lev = 0; if (spec.lev) { lev = +spec.lev; if (!(this.st.ext >= 43) || ![2, 3, -1, -2].includes(lev)) return { ok: false, msg: 'Leva non valida' }; if (!(spec.kind === 'e' || spec.prod === 'fc' || spec.prod === 'hdg')) return { ok: false, msg: 'La leva è possibile solo per ETF e fondi comuni' }; }
  const seed = spec.seed || 0; if (seed < 100000) return { ok: false, msg: 'Capitale iniziale minimo: 100.000 €' }; if (a.cash - seed < 40000) return { ok: false, msg: 'La società deve mantenere almeno 40.000 € di cassa' };
  const gid = this.allocGid(M.RANGE.U[0], M.RANGE.U[1]); if (gid < 0) return { ok: false, msg: 'Nessuno slot libero' };
  if (spec.wmanual && !spec.wmanual.length) return { ok: false, msg: 'Aggiungi almeno un titolo al portafoglio' }; if (spec.wmanual) { const bad = spec.wmanual.find(x => !this.w.A[x.g] || (this.w.fundMap[x.g] && (this.w.fundMap[x.g].owner === 'player' || this.w.fundMap[x.g].closed))); if (bad) return { ok: false, msg: 'Un titolo scelto non è disponibile' }; }
  const rule = JSON.parse(JSON.stringify(spec.rule)); delete rule.tilt;
  const f = w.mkFund(gid, { kind: spec.kind, name, tk, ter: M.clamp(Math.max(spec.ter, this.terMin(spec.kind, spec.kind === 'e' ? 'etf' : spec.prod, spec.repl, lev, M.monSpec(spec))), .05, 2.5), rule, desc: spec.desc || '', owner: 'player' }); if (lev) f.lev = lev; if (M.monSpec(spec)) f.mon = 1;
  if (spec.wmanual && spec.wmanual.length) { const tot = spec.wmanual.reduce((s, x) => s + x.w, 0) + (spec.cashW || 0); f.manual = true; f.mem = spec.wmanual.map(x => x.g); f.w = Float64Array.from(spec.wmanual.map(x => x.w / tot)); f.cashW = (spec.cashW || 0) / tot; f.rule = this.manualRule(spec.wmanual, f.cashW); }
  if (spec.repl && spec.tix !== undefined && w.fundMap[spec.tix]) { f.repl = spec.repl; f.tix = spec.tix; if (spec.repl === 'S') f.cp = w.alive[spec.cp] ? spec.cp : w.pickBank(new M.Rng(gid + 7), -1); }
  if (spec.blk) f.blk = JSON.parse(JSON.stringify(spec.blk));
  if (spec.riskT !== undefined && spec.riskT !== null) f.riskT = spec.riskT; f.perf = spec.kind === 'm' && !(this.st.ext >= 21 && (spec.prod === 'gs' || spec.prod === 'fp')) ? M.clamp(spec.perf || 0, 0, .25) : 0; f.alpha = 0; f.closed = false; f.prod = spec.kind === 'e' ? 'etf' : ((this.st.ext >= 23 ? ['fc', 'ul', 'gs', 'fp', 'hdg', 'peq'] : ['fc', 'ul', 'gs', 'fp']).includes(spec.prod) ? spec.prod : 'fc'); f.ent = f.prod === 'ul' || f.prod === 'gs' ? 'ass' : f.prod === 'fp' ? 'prev' : 'sgr';
  w.extra.push({ gid, step(wd) { const ff = wd.fundMap[gid]; if (!ff || ff.closed) return; wd.stepFund(ff); if (!ff.manual && wd.day > ff.born && (wd.day - ff.born) % 63 === 0) wd.rebalance(ff); } });
  w.PX[gid] = nav0; w.TI[gid] = nav0; a.cash -= seed; a.funds.push(gid); a.fd[gid] = { aum: seed, seedU: seed / nav0, hwm: nav0, pk: nav0, flows: 0, fees: 0, perfFees: 0, mk: 0, born: w.day };
  this.amStaffPenalty(); this.say('Lanciato ' + (spec.kind === 'e' ? 'l\'ETF ' : 'il fondo ') + name + ' (' + tk + ') con ' + M.f.eur(seed), 'up'); return { ok: true, gid };
};
GP.amStaffPenalty = function () { const a = this.p.am, n = a.funds.length, pen = Math.max(0, n - 2 * a.staff); for (const g of a.funds) { const f = this.w.fundMap[g]; if (f) f.alpha = f.kind === 'm' ? -pen * 1.0 : 0; } };
GP.closeFund = function (gid) {
  const a = this.p.am, f = this.w.fundMap[gid]; if (!a || !f) return { ok: false }; const d = a.fd[gid]; a.cash += d.seedU * this.px(gid); f.closed = true; a.funds = a.funds.filter(x => x !== gid); a.closed.push({ gid, name: f.name, tk: f.tk }); delete a.fd[gid];
  this.w.extra = this.w.extra.filter(e => e.gid !== gid); const i = this.w.funds.indexOf(f); if (i >= 0) this.w.funds.splice(i, 1); this.w.A[gid].closed = true; this.amStaffPenalty();
  this.say('Chiuso il fondo ' + f.name + ': gli investitori vengono rimborsati', 'mid'); return { ok: true };
};
/* modifica del TER di un fondo esistente: una volta ogni 12 mesi, tra il minimo del prodotto e 2,5%; vale da subito, la storia della quota non cambia */
M.TER_WAIT = 252;
GP.terRange = function (gid) { const f = this.w.fundMap[gid]; if (!f) return null; return { min: this.terMin(f.kind, f.kind === 'e' ? 'etf' : f.prod, f.repl, f.lev, f.mon), max: 2.5 }; };
GP.terWait = function (gid) { const f = this.w.fundMap[gid]; return f && f.terD !== undefined ? Math.max(0, f.terD + M.TER_WAIT - this.w.day) : 0; };
GP.fundSetTer = function (gid, ter) {
  const a = this.p.am, d = a && a.fd[gid], f = this.w.fundMap[gid]; if (!d || !f || f.closed) return { ok: false, msg: 'Prodotto non disponibile' };
  const R = this.terRange(gid); ter = Math.round(+ter * 100) / 100; if (!(ter > 0)) return { ok: false, msg: 'Inserisci un TER valido' };
  if (ter < R.min - 1e-9) return { ok: false, msg: 'Il TER minimo per questo prodotto è ' + M.f.n2(R.min) + '%' }; if (ter > R.max + 1e-9) return { ok: false, msg: 'Il TER massimo è ' + M.f.n2(R.max) + '%' };
  const wt = this.terWait(gid); if (wt > 0) return { ok: false, msg: 'Puoi cambiare il TER una volta ogni 12 mesi: tra ' + Math.ceil(wt / 21) + ' mesi' };
  const old = f.ter; if (Math.abs(ter - old) < .005) return { ok: false, msg: 'Il TER è già ' + M.f.n2(old) + '%' };
  const cap = f.prod === 'fp' || f.prod === 'ul' || f.prod === 'gs' || f.prod === 'hdg' || f.prod === 'peq'; let msg;
  if (ter > old) { const out = d.aum * Math.min(.08, .06 * (ter - old)) * (cap ? .35 : 1); d.aum = Math.max(0, d.aum - out); d.flows -= out; d.tbl = 0; msg = 'TER di ' + f.name + ' alzato al ' + M.f.n2(ter) + '%: alcuni risparmiatori escono (' + M.f.eur(out) + ')'; }
  else { d.tbl = 63; d.tbm = Math.min(.6, 1.5 * (old - ter) / old) * (cap ? .35 : 1); msg = 'TER di ' + f.name + ' ridotto al ' + M.f.n2(ter) + '%: la raccolta aumenterà nelle prossime settimane'; }
  f.ter = ter; f.terD = this.w.day; this.say(msg, ter > old ? 'dn' : 'up'); this.dirty = true; return { ok: true };
};
GP.fundSeed = function (gid, delta) { const a = this.p.am, d = a.fd[gid]; if (!d) return { ok: false }; if (delta > 0) { if (a.cash - delta < 40000) return { ok: false, msg: 'Cassa insufficiente' }; a.cash -= delta; d.seedU += delta / this.px(gid); d.aum += delta; } else { const x = Math.min(-delta, d.seedU * this.px(gid)); a.cash += x; d.seedU -= x / this.px(gid); d.aum = Math.max(0, d.aum - x); } this.dirty = true; return { ok: true }; };
GP.manualRule = function (list, cashW) { let b = 0, t = 0; for (const x of list) { t += x.w; if (M.cls(x.g) === 'b') b += x.w; } t += cashW || 0; b = t ? b / t : 0; return b > .65 ? { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 10] } : b > .15 ? { mix: [{ w: 1, rule: { cash: true } }] } : { u: 'all', n: Math.max(5, list.length), by: 'cap' }; };
GP.editFundWeights = function (gid, list, cashW, riskT) {
  const f = this.w.fundMap[gid]; if (!f || f.owner !== 'player' || f.orph || f.closed) return { ok: false, msg: 'Puoi modificare a mano solo i tuoi prodotti' }; if (!list.length && !(cashW > 0)) return { ok: false, msg: 'Il portafoglio non può essere vuoto' }; if (list.some(x => !this.w.A[x.g] || (this.w.fundMap[x.g] && (this.w.fundMap[x.g].owner === 'player' || this.w.fundMap[x.g].closed)))) return { ok: false, msg: 'Un titolo scelto non è disponibile' }; const tot = list.reduce((s, x) => s + x.w, 0) + cashW; if (Math.abs(tot - 1) > .02) return { ok: false, msg: 'I pesi devono sommare al 100% (ora ' + M.f.pc(tot, 0) + ')' };
  let turn = 0; const old = new Map(); f.mem.forEach((g, j) => old.set(g, f.w[j])); for (const x of list) turn += Math.abs(x.w - (old.get(x.g) || 0)); for (const [g, v] of old) if (!list.find(x => x.g === g)) turn += v;
  if (riskT !== undefined && riskT !== null) f.riskT = riskT; f.manual = true; f.mem = list.map(x => x.g); f.w = Float64Array.from(list.map(x => x.w / tot)); f.cashW = cashW / tot; f.rule = this.manualRule(list, cashW); const cost = turn * .5 * .0012; this.w.PX[gid] *= 1 - cost; this.w.TI[gid] = this.w.PX[gid]; this.say('Ribilanciato ' + f.name + ' (costi di transazione ' + M.f.pc(cost, 2) + ' del NAV)', 'mid'); return { ok: true };
};
GP.editFundBlocks = function (gid, rule, blk) {
  const f = this.w.fundMap[gid]; if (!f || f.owner !== 'player' || f.orph || f.closed) return { ok: false, msg: 'Puoi modificare solo i tuoi prodotti' };
  const b = this.w.buildWeights(JSON.parse(JSON.stringify(rule))); if (!b.mem.length && !(b.cashW > 0)) return { ok: false, msg: 'La composizione risulta vuota' };
  let turn = 0; const old = new Map(); f.mem.forEach((g, j) => old.set(g, f.w[j])); const nw = new Map(); b.mem.forEach((g, j) => nw.set(g, b.w[j])); for (const [g, v] of nw) turn += Math.abs(v - (old.get(g) || 0)); for (const [g, v] of old) if (!nw.has(g)) turn += v;
  f.rule = JSON.parse(JSON.stringify(rule)); delete f.rule.tilt; f.blk = JSON.parse(JSON.stringify(blk)); f.manual = false; f.mem = b.mem; f.w = Float64Array.from(b.w); f.cashW = b.cashW || 0;
  const cost = turn * .5 * .0012; this.w.PX[gid] *= 1 - cost; this.w.TI[gid] = this.w.PX[gid]; this.say('Composizione di ' + f.name + ' ridefinita (costi di transazione ' + M.f.pc(cost, 2) + ')', 'dn'); return { ok: true };
};
GP.amDay = function () {
  const a = this.p.am, w = this.w, r = this.rng; let rev = 0; const cost = this.amCost() / 21; let xc = 0; const mS = a.mkt / (a.mkt + 80000);
  for (const g of a.funds) {
    const f = w.fundMap[g], d = a.fd[g]; if (!f) continue; const nr = w.TR[g]; const aum0 = d.aum; d.aum = aum0 * (1 + nr);
    const fee = aum0 * f.ter / 100 / 252; rev += fee; d.fees += fee; xc += (f.kind === 'e' ? aum0 * .00015 / 252 : 0) + fee * (f.kind === 'e' ? .08 : .2) + aum0 * .0004 / 252; // licenza indice, retrocessioni ai distributori, back office proporzionale al patrimonio
    const st = f.stars; const sm = [.15, .5, 1, 2.2, 4][st - 1]; const ter = f.ter;
    const x21 = w.ext >= 21, cap = x21 && (f.prod === 'fp' || f.prod === 'ul' || f.prod === 'gs' || (w.ext >= 23 && (f.prod === 'hdg' || f.prod === 'peq'))); // prodotti vincolati: previdenza, polizze, gestioni separate
    const tm = f.kind === 'e' ? (w.ext >= 15 ? (ter < .15 ? 10 : ter < .3 ? 7 : ter < .6 ? 3.5 : ter < 1 ? 1.6 : .6) : (ter < .15 ? 2.2 : ter < .3 ? 1.8 : ter < .6 ? 1.2 : ter < 1 ? .8 : .45)) : (ter > 1.5 && !cap ? .7 : 1);
    const young = w.day - f.born < 126 ? 1.25 : 1;
    const botF = w.nFnd * (st >= 4 ? 1800 : st === 3 ? 450 : 0) * (f.kind === 'e' ? (ter < .3 ? 1.5 : .8) : (ter > 1.5 && !cap ? .6 : 1)); d.bot = (d.bot || 0) + botF;
    const pf = { ul: PRODF.ul, gs: PRODF.gs, fp: PRODF.fp, hdg: .5, peq: .3 }[f.prod] || 1; let nm = botF + 12000 * (1 + 3 * mS + 1.2 * a.dist) * sm * tm * young * pf * M.AMT[Math.min(M.AMT.length - 1, a.tier || 0)].mult / (1 + d.aum / 2e9) * Math.max(0, 1 + .25 * r.n());
    let prop = d.aum * (.00045 * (st - 2.5) - .00005 * Math.max(0, (ter - .6) / .6));
    if (f.lev) { nm *= .4; prop -= d.aum * .0006; if (nr < -.04) prop -= d.aum * Math.min(.05, -nr * .6); } // prodotti a leva: nicchia di trader, raccolta ridotta, ricambio alto e fughe dopo i crolli
    if (cap && prop < 0) prop *= .35;
    if (w.rm < -.025) prop -= d.aum * .004 * (1 + Math.abs(w.rm) * 20) * (cap ? (f.prod === 'fp' ? .1 : .4) : 1);
    if (cap && f.prod === 'fp') nm += d.aum * .04 / 252; // contributi periodici (TFR, lavoratore, datore): la raccolta previdenziale è quasi costante
    if (cap && f.prod === 'ul' && nm > 0) { const ld = nm * .025; rev += ld; d.fees += ld; nm -= ld; } // costi di ingresso della polizza (caricamenti)
    if (w.ext >= 23) { // polizze: garanzia caso morte (costa quando il fondo è sotto i massimi) e penali di riscatto incassate; alternativi: nessun contributo periodico
      if (f.prod === 'ul' || f.prod === 'gs') { const px = w.PX[g]; d.pk = Math.max(d.pk || 100, px); if (f.prod === 'ul') xc += aum0 * .0035 / 252 * Math.min(.5, Math.max(0, 1 - px / d.pk)); if (prop < 0) { const pen = -prop * (f.prod === 'ul' ? .025 : .015); rev += pen; d.fees += pen; } }
    }
    if (cap && f.prod === 'gs' && f.gap > 0) xc += aum0 * f.gap; // minimo garantito: la differenza la copre la compagnia
    if (d.tbl > 0) { d.tbl--; if (nm > 0) nm *= 1 + d.tbm; } // dopo un ribasso del TER la raccolta cresce per qualche settimana
    const fl = nm + prop; d.aum = Math.max(0, d.aum + fl); d.flows += fl;
  }
  a.cash += rev - cost - xc; a.acc.rev += rev; a.acc.cost += cost + xc;
  if (a.cash < 0) a.cash += a.cash * (w.pol + 6) / 100 / 252;
  a.dm++; if (a.dm >= 21) { a.dm = 0; const prof = a.acc.rev + a.acc.perf - a.acc.cost; const tax = Math.max(0, prof) * TAXCO; a.cash -= tax; a.hist.push({ d: w.day, rev: a.acc.rev + a.acc.perf, cost: a.acc.cost, net: prof - tax, aum: this.amAum() }); if (a.hist.length > 60) a.hist.shift(); a.acc = { rev: 0, cost: 0, perf: 0 }; }
};
GP.amYearEnd = function () {
  const a = this.p.am, w = this.w;
  for (const g of a.funds) {
    const f = w.fundMap[g], d = a.fd[g]; if (!f || !(f.perf > 0)) continue; const nav = this.px(g);
    if (nav > d.hwm) { const pf = f.perf * (nav - d.hwm) / nav; const fee = pf * d.aum; w.PX[g] = nav * (1 - pf); w.TI[g] = w.PX[g]; d.aum -= fee; d.perfFees += fee; a.cash += fee; a.acc.perf += fee; d.hwm = w.PX[g]; this.say('Commissioni di performance su ' + f.name + ': ' + M.f.eur(fee), 'up'); }
  }
};
GP.setAM = function (k, v) { const a = this.p.am; a[k] = v; if (k === 'staff') this.amStaffPenalty(); this.dirty = true; };
GP.amBank = function () { const b = this.p.bank; return this.st.role === 'banchiere' && b && !b.failed ? b : null; };
GP.bankCanGive = function (x) { const b = this.p.bank; if (b.cash - x < .06 * b.dep) return 'La banca deve mantenere almeno il 6% dei depositi in liquidità'; const rwa = this.bankRwa(b); if ((b.eq() - x) / Math.max(1, rwa) < .105) return 'La banca scenderebbe sotto il 10,5% di CET1: troppo capitale ceduto alla società di gestione'; return null; };
GP.amTransfer = function (x) { const a = this.p.am; const bk = this.amBank(); if (bk) { if (x > 0) { const e = this.bankCanGive(x); if (e) return { ok: false, msg: e }; bk.cash -= x; a.cash += x; a.invested += x; } else { const y = -x; if (a.cash - y < 40000) return { ok: false, msg: 'La società deve mantenere 40.000 € di cassa' }; a.cash -= y; bk.cash += y; } this.dirty = true; return { ok: true }; } if (x > 0) { if (this.p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; this.p.cash -= x; a.cash += x; a.invested += x; } else { const y = -x; if (a.cash - y < 40000) return { ok: false, msg: 'La società deve mantenere 40.000 € di cassa' }; a.cash -= y; this.p.cash += y * (1 - (this.st.tax ? TAXDIV : 0)); } this.dirty = true; return { ok: true }; };

