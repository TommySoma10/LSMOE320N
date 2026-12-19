/* ================= BANCA ================= */
GP.createBank = function (name, capital, free, opt) { opt = opt || {};
  const p = this.p; if (p.bank && !p.bank.failed) return { ok: false, msg: 'Hai già una banca' };
  if (!free) { if (capital < 12e6) return { ok: false, msg: 'Capitale minimo per la licenza bancaria: 12 milioni di euro' }; if (p.cash < capital) return { ok: false, msg: 'Liquidità personale insufficiente' }; p.cash -= capital; }
  const f = capital / 60e6 * (opt.dig || opt.sm ? .4 : 1);
  const b = { name, dig: opt.dig ? 1 : 0, sm: opt.sm ? 1 : 0, preCt: (opt.ct || []).filter(i => M.CT[i] && i !== 0).slice(0, 3), cash: 100e6 * f, mort: 250e6 * f, corp: 250e6 * f, cons: 100e6 * f, secs: 300e6 * f, dep: 940e6 * f, depGap: .8, mM: 0, mC: 0, mK: 0, risk: .5, secShare: .3, dur: 4, payout: .3, born: this.w.day, invested: capital, failed: false, low: 0, hist: [], acc: { nii: 0, fee: 0, opex: 0, prov: 0, mtm: 0, dividends: 0 }, dm: 0, eqHist: [], run: 0, ysec: 0, d0: capital };
  b.ysec = this.w.yld(0, b.dur); b.eq = function () { return this.cash + this.mort + this.corp + this.cons + this.secs - this.dep; };
  p.bank = b; this.say('Avviata la banca ' + name, 'up'); return { ok: true };
};
GP.bankRwa = function (b) { return .55 * b.mort + b.corp + .75 * b.cons + .15 * b.secs; };
GP.bankCet1 = function (b) { return b.eq() / Math.max(1, this.bankRwa(b)); };
/* costi e tassi del conto e del deposito titoli: il tasso sulla liquidità è sotto quello della banca centrale e cresce con il saldo */
GP.bankCostInfo = function () { const it = (this.st.res || 'Italia') === 'Italia', A = this.myAcct(); return { canone: A.canone, bolloConto: it ? 34.2 : 0, bolloTit: it ? .2 : 0, custodia: it ? 0 : .06, minComm: A.mf, comm: A.cm }; };
GP.bankCosts = function () { this.acctCheck(); // ogni trimestre di borsa (63 giorni): canone conto, bollo/custodia titoli
  const w = this.w, p = this.p; if (w.day < 1 || w.day % 63 !== 0) return; const I = this.bankCostInfo(); let sec = 0; for (const g in p.pos) { if (this.tokOf && this.tokOf(+g)) continue; /* niente bollo sulle proprie cripto (valore di carta) */ const v = p.pos[g].q * this.px(+g); if (v > 0) sec += v; }
  let c = I.canone / 4 + (p.cash > 5000 ? I.bolloConto / 4 : 0) + sec * (I.bolloTit + I.custodia) / 100 / 4; if (!(c > 0)) return;
  p.cash -= c; p.feesPaid = (p.feesPaid || 0) + c; p.bankCostTot = (p.bankCostTot || 0) + c; if (c > 100) this.say('Costi del conto e del deposito titoli: ' + M.f.eur(c), 'mid');
};
GP.bankRates = function (b) { const pol = this.w.pol; return { dep: Math.max(0, pol - .8 - b.depGap), mdep: Math.max(0, pol - 1.2), mort: pol + 1.4 + b.mM, corp: pol + 2.4 + b.mC, cons: pol + 5.5 + b.mK }; };
GP.bankDay = function () {
  const b = this.p.bank, w = this.w, r = this.rng; const R = this.bankRates(b); const k = 1 / 252; const X2 = this.bk2Mult(b); R.mort += X2.rm; R.corp += X2.rc; R.cons += X2.rk; R.dep += X2.rd || 0;
  const cet = this.bankCet1(b); const stress = cet < .09 || (b.eqHist.length > 60 && b.eq() < .75 * b.eqHist[b.eqHist.length - 60]);
  // interessi
  const secsInc = b.secs * b.ysec / 100 * k, loanInc = (b.mort * R.mort + b.corp * R.corp + b.cons * R.cons) / 100 * k, cashInc = Math.max(0, b.cash) * Math.max(0, w.pol - .5) / 100 * k;
  const depExp = b.dep * R.dep / 100 * k, wholesale = b.cash < 0 ? -b.cash * (w.pol + .8) / 100 * k : 0;
  const fee = b.dep * .0035 * k * X2.fee, opex = this.bk2Opex(b) * k; if (!b.x.nl) b.x.nl = 1; this.bk2Day(b);
  const reg = w.reg; const ELb = [.30, .8, 2.4, 1.2][reg] / 100 * (.55 + 1.1 * b.risk);
  const nz = Math.exp(.35 * r.n());
  const pm = b.mort * ELb * .6 * nz * k * X2.prov * X2.lm, pc = b.corp * ELb * 1.3 * nz * k * X2.prov * X2.lc, pk = b.cons * ELb * 2.2 * nz * k * X2.prov * X2.lk;
  b.mort -= pm; b.corp -= pc; b.cons -= pk; const prov = pm + pc + pk;
  const nii = secsInc + loanInc + cashInc - depExp - wholesale;
  b.cash += nii + fee - opex; b.acc.nii += nii; b.acc.fee += fee; b.acc.opex += opex; b.acc.prov += prov;
  // titoli: carry già sopra, MTM sul rendimento
  const yN = w.yld(0, b.dur); const dy = yN - b.ysec; const mtm = -b.dur * dy / 100 * b.secs + .5 * (b.dur * b.dur * .9) * (dy / 100) * (dy / 100) * b.secs; b.secs = Math.max(0, b.secs + mtm); b.ysec = yN; b.acc.mtm += mtm;
  // depositi
  const attr = R.dep - R.mdep; let df = b.dep * ((.00018 * attr / .5 + .00008) * X2.gf + .0003 * r.n());
  df += b.dep * .00002 * w.nObb * (attr > -.2 ? 1 : .3);
  if (stress) { b.run = Math.min(1, b.run + .02); df -= b.dep * .004 * b.run * (b.x.part.some(p => p.t === 'liq') ? .5 : 1) * X2.flight; } else b.run = Math.max(0, b.run - .02);
  if (w.rm < -.03) df -= b.dep * .002;
  b.dep = Math.max(0, b.dep + df); b.cash += df;
  // prestiti (crescita)
  const halt = cet < .08 || stress; const liq = b.cash > .06 * b.dep;
  const dem = w.demand - .95; const g = (m, base) => b.risk && !halt ? base * ((.4 + 1.2 * b.risk) * 1 + dem * 3 - m * .35) : (halt ? -.00025 : 0);
  const gm = b.mort * X2.gf * X2.gM * ((.00022 * (.4 + 1.2 * b.risk) + dem * .0006 - b.mM * .00035) * (halt ? 0 : 1) - (halt ? .0002 : 0));
  const gc = b.corp * X2.gf * X2.gC * ((.00022 * (.4 + 1.2 * b.risk) + dem * .0006 - b.mC * .00035) * (halt ? 0 : 1) - (halt ? .0002 : 0));
  const gk = b.cons * X2.gf * X2.gK * ((.00022 * (.4 + 1.2 * b.risk) + dem * .0006 - b.mK * .0002) * (halt ? 0 : 1) - (halt ? .0002 : 0));
  let tot = gm + gc + gk; if (tot > 0 && !liq) { const s = Math.max(0, (b.cash - .03 * b.dep)) / Math.max(1, tot); const q = Math.min(1, s); b.mort += gm * q; b.corp += gc * q; b.cons += gk * q; b.cash -= tot * q; } else { b.mort += gm; b.corp += gc; b.cons += gk; b.cash -= tot; }
  // gestione titoli di Stato
  const assets = b.cash + b.mort + b.corp + b.cons + b.secs; const targetS = b.secShare * assets; const buf = .08 * b.dep;
  if (b.cash > buf * 1.2 && b.secs < targetS) { const x = Math.min(b.cash - buf, targetS - b.secs, assets * .01); b.secs += x; b.cash -= x; }
  else if (b.cash < buf * .8 && b.secs > 0) { const x = Math.min(b.secs, buf - b.cash, assets * .02); b.secs -= x; b.cash += x * (stress ? .95 : .9995); if (stress) b.acc.mtm -= x * .05; }
  if (b.cash < -.02 * b.dep && b.secs > 0) { const x = Math.min(b.secs, -b.cash * 1.05); b.secs -= x; b.cash += x * .94; }
  b.eqHist.push(b.eq()); if (b.eqHist.length > 80) b.eqHist.shift();
  // resolution
  const c2 = this.bankCet1(b); if (c2 < .05 || b.eq() <= 0) { b.low++; if (b.low > 10 || b.eq() <= 0) { b.failed = true; this.say('La banca ' + b.name + ' è stata posta in risoluzione: il capitale è azzerato', 'dn'); return; } } else b.low = 0;
  b.dm++; if (b.dm >= 21) {
    b.dm = 0; this.bk2Month(b); const pre = b.acc.nii + b.acc.fee - b.acc.opex - b.acc.prov + b.acc.mtm; const tax = Math.max(0, pre) * .275; b.cash -= tax;
    const net = pre - tax; let div = 0; if (net > 0 && this.bankCet1(b) > .115) { div = net * b.payout; b.cash -= div; this.p.cash += div * (1 - (this.st.tax ? TAXDIV : 0)); this.p.divRecv += div; }
    b.hist.push({ d: w.day, nii: b.acc.nii, fee: b.acc.fee, opex: b.acc.opex, prov: b.acc.prov, mtm: b.acc.mtm, net, div, cet: this.bankCet1(b) }); if (b.hist.length > 60) b.hist.shift(); b.acc = { nii: 0, fee: 0, opex: 0, prov: 0, mtm: 0, dividends: 0 };
  }
};
GP.bankInject = function (x) { const b = this.p.bank; if (x > 0) { if (this.p.cash < x) return { ok: false, msg: 'Liquidità personale insufficiente' }; this.p.cash -= x; b.cash += x; b.invested += x; } else { const y = -x; if (this.bankCet1(b) < .13) return { ok: false, msg: 'Capitale troppo basso per distribuire' }; if (b.cash < y) return { ok: false, msg: 'Cassa della banca insufficiente' }; b.cash -= y; this.p.cash += y; } this.dirty = true; return { ok: true }; };

