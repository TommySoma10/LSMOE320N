/* ============ Mercato Vivo — Gestori terzi: mandati personali e fondi white-label per la banca ============ */
(function () {
  const GP = M.Game.prototype, hu = M.hu, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* indice di rischio SRRI 1–7 → quota azionaria del portafoglio */
  const WE = [0, .06, .2, .4, .6, .85, 1.05];
  M.DL_CAT = { mon: ['Monetario', 1, 2, 'Liquidità e titoli a brevissima scadenza'], obb: ['Obbligazionario', 2, 4, 'Titoli di Stato e corporate'], bil: ['Bilanciato', 3, 5, 'Mix di azioni e obbligazioni'], azi: ['Azionario', 5, 7, 'Prevalentemente azioni'], fle: ['Flessibile', 3, 6, 'Il gestore sposta liberamente il rischio'] };
  M.DL_ST = { pru: ['Prudente', -.08], bal: ['Equilibrato', 0], agg: ['Aggressivo', .08] };
  const CLS = { R: ['Retail', 0, 0], P: ['Private', .35, 1e5], I: ['Istituzionale', .7, 1e6] };
  M.DL_CLS = CLS;
  const TY = { bou: ['Boutique', 2.5e5, .8, 1.15], sgr: ['SGR', 1e5, .75, .95], big: ['Grande gruppo', 5e4, .55, .75], alt: ['Specialista', 5e5, .9, 1.3] };
  M.DL_TY = TY;
  const pickName = (sd, i, nat) => { const fem = hu(sd, i, 91) < .5, A = fem ? M.A_FM : M.A_MM; let LN = M.A_LN; const N = nat && nat !== 'IT' && M.ARNAT && M.ARNAT.find(x => x[0] === nat); if (N) LN = N[2]; return A[Math.floor(hu(sd, i, 92) * A.length)] + ' ' + LN[Math.floor(hu(sd, i, 93) * LN.length)]; };
  GP.dlInit = function () {
    const p = this.p; if (p.dl) return p.dl; const sd = ((this.st.seed || 7) * 7 + 777) | 0, L = [], types = ['bou', 'bou', 'bou', 'bou', 'bou', 'bou', 'bou', 'bou', 'sgr', 'sgr', 'sgr', 'sgr', 'sgr', 'sgr', 'big', 'big', 'big', 'alt', 'alt', 'alt'];
    types.forEach((t, i) => { const rnd = k => hu(sd, i, 50 + k), nat = rnd(40) < .65 ? 'IT' : 'X'; const R = this.amRivGen(i, t, nat, rnd); const ty = TY[t];
      L.push({ id: i, n: R.n, t, nat: R.nat, natn: R.natn, lead: pickName(sd, i, R.nat), age: 38 + Math.floor(rnd(41) * 24), sk: Math.round(clp(R.sk, .3, .92) * 100) / 100, pr: Math.round(clp(R.sk + (rnd(60) - .5) * .3, .2, .95) * 100) / 100, eth: Math.round(R.eth * 100) / 100, fee: Math.round(clp(R.fee, .3, 2.2) * 100) / 100, pf: t === 'big' ? 0 : t === 'alt' ? 20 : Math.round((10 + 10 * rnd(42)) / 5) * 5, rt: Math.round((.3 + .25 * rnd(43)) * 100) / 100, minT: ty[1], st: R.st, aum: R.aum, year: 1990 + Math.floor(rnd(44) * 30) }); });
    p.dl = { mg: L, mand: [], wl: [], nid: 1, sd }; return p.dl;
  };
  GP.dlValue = function () { const d = this.p.dl; if (!d) return 0; let s = 0; for (const q of d.mand) s += q.v; return s; };
  const nwp0 = GP.nwParts; GP.nwParts = function () { const r = nwp0.call(this), v = this.dlValue(); if (v) { r.pers += v; r.total += v; } return r; };
  /* serie di mercato giornaliere (deterministiche, derivate dal mondo) */
  GP.dlMk = function () {
    const w = this.w; if (this._dlMkD === w.day && this._dlMk) return this._dlMk; const I = M.RANGE.I[0]; let s = 0, n = 0; for (let k = 0; k < 12; k++) { const t = w.TR[I + k]; if (isFinite(t)) { s += t; n++; } }
    const mr = n ? s / n : 0, pol = w.pol || 0, cash = Math.max(0, pol) / 100 / 252 * .9, bond = (Math.max(0, pol) + 1.8) / 100 / 252 + .1 * mr; this._dlMkD = w.day; this._dlMk = { mr, cash, bond }; return this._dlMk;
  };
  const gauss = (sd, a, b) => (hu(sd, a, b) + hu(sd, a, b + 1) + hu(sd, a, b + 2) - 1.5) * 2;
  /* rendimento giornaliero di un portafoglio: [lordo, benchmark] */
  GP.dlRet = function (mg, srri, cat, st, esg, key) {
    const k = this.dlMk(), w = this.w, we0 = WE[clp(srri, 1, 7) - 1], tilt = cat === 'fle' || cat === 'bil' ? M.DL_ST[st][1] * (cat === 'fle' ? 1 : .4) : 0, we = clp(we0 + tilt * (srri > 1 ? 1 : 0), 0, 1.1);
    const fi = srri <= 1 ? k.cash : k.bond, bench = we0 * k.mr + (1 - we0) * fi, base = we * k.mr + (1 - we) * fi;
    const al = ((mg.sk - .6) * .11 + (1 - mg.eth) * -.004) / 252 * (.25 + we), te = (.01 + .04 * (1 - mg.sk)) * (.3 + we) / Math.sqrt(252) * gauss(this.p.dl.sd + key, w.day, 3);
    return [base + al + te, bench];
  };
  /* ================= mandati personali ================= */
  GP.dlQuote = function (mid, amt) { const g = this.dlInit().mg[mid]; if (!g) return null; const f = Math.round(g.fee * (amt >= 5e6 ? .8 : amt >= 1e6 ? .88 : amt >= 5e5 ? .94 : 1) * 100) / 100; return { fee: f, pf: g.pf, ent: g.t === 'bou' || g.t === 'alt' ? .5 : .25, minT: g.minT }; };
  GP.dlOpen = function (mid, amt, srri, cat, st, dist, esg) {
    const d = this.dlInit(), g = d.mg[mid], p = this.p; if (!g) return { ok: false, msg: 'Gestore non valido' }; const C = M.DL_CAT[cat]; if (!C) return { ok: false, msg: 'Categoria non valida' }; srri = +srri;
    if (srri < C[1] || srri > C[2]) return { ok: false, msg: 'Per un fondo ' + C[0].toLowerCase() + ' il rischio va da ' + C[1] + ' a ' + C[2] }; if (!M.DL_ST[st]) st = 'bal'; const q = this.dlQuote(mid, amt);
    if (!(amt >= q.minT)) return { ok: false, msg: 'Minimo di sottoscrizione ' + M.f.eur(q.minT) }; if (p.cash < amt) return { ok: false, msg: 'Liquidità insufficiente' }; if (d.mand.filter(m => m.mg === mid).length) return { ok: false, msg: 'Hai già un mandato con questo gestore' };
    const ent = amt * q.ent / 100; p.cash -= amt; d.mand.push({ id: d.nid++, mg: mid, v: amt - ent, cost: amt - ent, hwm: amt - ent, d0: this.w.day, dh: this.w.day, srri, cat, st, dist: !!dist, esg: !!esg, fee: q.fee, pf: q.pf, fees: ent, pfees: 0, divs: 0, nv: 100, bv: 100, h: [[this.w.day, 100, 100]] });
    this.dirty = true; return { ok: true, msg: 'Mandato affidato a ' + g.n + ' (commissione ' + q.fee + '% annua)' };
  };
  GP.dlAdd = function (id, amt) { const d = this.dlInit(), q = d.mand.find(x => x.id === id), p = this.p; if (!q) return { ok: false, msg: 'Mandato non trovato' }; if (!(amt > 0) || p.cash < amt) return { ok: false, msg: 'Liquidità insufficiente' }; p.cash -= amt; q.v += amt; q.cost += amt; this.dirty = true; return { ok: true }; };
  GP.dlRedeem = function (id, pct) {
    const d = this.dlInit(), q = d.mand.find(x => x.id === id), p = this.p; if (!q) return { ok: false, msg: 'Mandato non trovato' }; pct = clp(+pct || 1, .01, 1); const amt = q.v * pct, gain = (q.v - q.cost) * pct;
    const ex = this.w.day - q.d0 < 252 ? amt * .01 : 0; if (this.st.tax) p.realY += gain; p.cash += amt - ex; q.fees += ex; q.v -= amt; q.cost -= q.cost * pct; q.hwm *= 1 - pct; this.dirty = true;
    if (q.v < 1) d.mand = d.mand.filter(x => x !== q); return { ok: true, msg: 'Riscattati ' + M.f.eur(amt - ex) + (ex ? ' (penale di uscita 1% entro un anno)' : '') };
  };
  GP.dlDay = function () {
    const d = this.p.dl; if (!d) return; const w = this.w;
    for (const q of d.mand) { const g = d.mg[q.mg], r = this.dlRet(g, q.srri, q.cat, q.st, q.esg, q.id * 13), fee = q.fee / 100 / 252; q.v *= 1 + r[0] - fee - (q.esg ? .0005 / 252 : 0); q.fees += q.v * fee; q.nv *= 1 + r[0] - fee; q.bv *= 1 + r[1];
      if ((w.day - q.dh) % 21 === 0) { q.h.push([w.day, q.nv, q.bv]); if (q.h.length > 40) q.h.shift(); }
      if ((w.day - q.d0) % 252 === 251) { if (q.pf > 0 && q.v > q.hwm) { const pfee = (q.v - q.hwm) * q.pf / 100; q.v -= pfee; q.pfees += pfee; q.nv *= 1 - pfee / (q.v + pfee); } q.hwm = Math.max(q.hwm, q.v); if (q.dist && q.v > q.cost * 1.0) { const dv = Math.max(0, (q.v - q.cost) * .5); if (dv > 1) { q.v -= dv; q.divs += dv; if (this.st.tax) this.p.realY += dv; this.p.cash += dv; } } } }
    for (const f of d.wl) this.dlFundDay(f, d);
    if (d.wl.length && w.day % 21 === 0 && this.p.bank && !this.p.bank.failed) for (const f of d.wl) this.dlFundMonth(f, d);
  };
  /* ================= fondi white-label della banca ================= */
  const seg = x => x.seg || (x.seg = { f: .42, a: .30, p: .13, i: .15 });
  GP.dlTer = (f, c) => Math.max(.2, f.ter - CLS[c][1]);
  GP.dlCreate = function (spec) {
    const b = this.p.bank, d = this.dlInit(); if (!b || b.failed) return { ok: false, msg: 'Serve una banca attiva' }; const g = d.mg[spec.mg], C = M.DL_CAT[spec.cat]; if (!g || !C) return { ok: false, msg: 'Dati non validi' };
    const srri = +spec.srri; if (srri < C[1] || srri > C[2]) return { ok: false, msg: 'Per un fondo ' + C[0].toLowerCase() + ' il rischio va da ' + C[1] + ' a ' + C[2] };
    const name = (spec.name || '').trim() || (b.name + ' ' + C[0]), ter = clp(+spec.ter || g.fee, .3, 2.5); if (ter < g.fee * .75) return { ok: false, msg: g.n + ' non accetta una commissione sotto ' + (Math.round(g.fee * 75) / 100) + '%' };
    if (d.wl.filter(f => !f.closed).length >= 8) return { ok: false, msg: 'Massimo 8 fondi attivi' }; const cost = 150000 + (g.t === 'big' ? 100000 : 0); if (b.cash - cost < .05 * b.dep) return { ok: false, msg: 'Liquidità della banca insufficiente per il lancio (' + M.f.eur(cost) + ')' };
    b.cash -= cost; b.acc.opex += cost; const rt = clp(g.rt - (g.t === 'big' ? .05 : 0) + (spec.rtB ? .0 : 0), .2, .7);
    d.wl.push({ id: d.nid++, n: name, mg: spec.mg, cat: spec.cat, srri, st: spec.st && M.DL_ST[spec.st] ? spec.st : 'bal', dist: !!spec.dist, esg: !!spec.esg, ter: Math.round(ter * 100) / 100, ent: clp(+spec.ent || 0, 0, 3), ext: clp(+spec.ext || 0, 0, 1), rt, d0: this.w.day, nav: { R: 100, P: 100, I: 100 }, aum: { R: 0, P: 0, I: 0 }, bn: 100, h: [[this.w.day, 100, 100]], inc: 0, ent$: 0, ret$: 0, flows: 0, closed: false });
    this.dirty = true; return { ok: true, msg: 'Fondo "' + name + '" lanciato con ' + g.n };
  };
  GP.dlFundDay = function (f, d) {
    if (f.closed) return; const g = d.mg[f.mg], r = this.dlRet(g, f.srri, f.cat, f.st, f.esg, f.id * 101 + 5); f.bn *= 1 + r[1];
    for (const c of ['R', 'P', 'I']) { const t = this.dlTer(f, c) / 100 / 252 + (f.esg ? .0005 / 252 : 0), k = 1 + r[0] - t; f.nav[c] *= k; f.aum[c] *= k; }
    if (f.dist && (this.w.day - f.d0) % 252 === 251) { for (const c of ['R', 'P', 'I']) { const base = f.nav[c] > 100 ? (f.nav[c] - 100) / f.nav[c] * .5 : 0, dv = f.aum[c] * base; if (dv > 1) { f.aum[c] -= dv; f.nav[c] -= f.nav[c] * base; const b = this.p.bank; if (b && !b.failed) { b.dep += dv; b.cash += dv; } } } }
  };
  GP.dlStars = function (f) { const h = f.h, n = h.length; if (n < 3) return 0; const a = h[Math.max(0, n - 13)], z = h[n - 1], ex = (z[1] / a[1]) / (z[2] / a[2]) - 1; return clp(Math.round(3 + ex * 14), 1, 5); };
  GP.dlFundMonth = function (f, d) {
    if (f.closed) return; const b = this.p.bank, x = this.bk2(b), w = this.w, g = d.mg[f.mg]; f.h.push([w.day, f.nav.R, f.bn]); if (f.h.length > 40) f.h.shift();
    const n = f.h.length, a = f.h[Math.max(0, n - 4)], z = f.h[n - 1], ex3 = (z[1] / a[1]) / (z[2] / a[2]) - 1, ret3 = z[1] / a[1] - 1, sg = seg(x), st = this.dlStars(f) || 3;
    const sui = { f: [1.5, 1.3, 1, .6, .3, .15, .08], a: [1, 1.1, 1.2, 1, .7, .4, .2], p: [.5, .7, 1, 1.2, 1.2, 1, .7], i: [.6, .8, 1, 1.1, 1.2, 1.1, .9] }, ix = f.srri - 1;
    const base = b.dep * .0011 * Math.max(.4, x.rep) * (1 + .08 * x.app) * (w.reg === 2 ? .5 : 1) * Math.exp(2 * clp(ex3, -.3, .3)) * (.6 + .2 * st) * (f.esg ? 1.1 : 1) * (1 - Math.min(.5, f.ter / 6)) / Math.max(1, d.wl.filter(q => !q.closed).length ** .6);
    const w2 = { R: sg.f * sui.f[ix] + sg.a * sui.a[ix] * .6, P: sg.p * sui.p[ix] + sg.a * sui.a[ix] * .4, I: sg.i * sui.i[ix] };
    let sub = 0, red = 0, entI = 0, extI = 0;
    for (const c of ['R', 'P', 'I']) {
      const a2 = base * w2[c]; if (a2 > 0 && b.cash - a2 > .03 * b.dep) { const e = a2 * f.ent / 100; b.dep -= a2; b.cash -= a2 - e; f.aum[c] += a2 - e; sub += a2; entI += e; }
      let rr = .006 + (ex3 < -.05 ? .03 : 0) + (ret3 < -.1 ? .02 : 0) + (st <= 2 ? .008 : 0) + (f.dist ? .002 : 0), rd = Math.min(1, rr) * f.aum[c]; if (rd > 0) { const e = rd * f.ext / 100; f.aum[c] -= rd; b.dep += rd - e; b.cash += e; b.cash += 0; red += rd; extI += e; }
    }
    let at = f.aum.R + f.aum.P + f.aum.I; const retro = at * (this.dlTer(f, 'R') * f.aum.R + this.dlTer(f, 'P') * f.aum.P + this.dlTer(f, 'I') * f.aum.I) / Math.max(1, at) / 100 * f.rt / 12;
    const inc = entI + extI + retro; b.cash += inc; b.acc.fee += inc; f.inc += inc; f.flows += sub - red; f.ent$ += entI + extI; f.ret$ += retro; f.aumT = at;
    if (st <= 1 && ret3 < -.08) x.rep = Math.max(.6, x.rep - .004); else if (st >= 4) x.rep = Math.min(1.25, x.rep + .001);
  };
  GP.dlClose = function (id) {
    const d = this.dlInit(), f = d.wl.find(q => q.id === id), b = this.p.bank; if (!f || f.closed) return { ok: false, msg: 'Fondo non trovato' }; const at = f.aum.R + f.aum.P + f.aum.I;
    if (b && !b.failed) { b.dep += at; b.cash += at; } f.aum = { R: 0, P: 0, I: 0 }; f.closed = true; if (b && b.x) b.x.rep = Math.max(.6, b.x.rep - .01); this.dirty = true; return { ok: true, msg: 'Fondo liquidato: ' + M.f.eur(at) + ' restituiti ai clienti' };
  };
  const ed0 = GP.entitiesDay; GP.entitiesDay = function () { ed0.call(this); if (this.p.dl) this.dlDay(); };
})();

