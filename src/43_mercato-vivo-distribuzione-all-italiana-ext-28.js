/* ============ Mercato Vivo — distribuzione all'italiana (ext 28) ============
   Retrocessioni a banche e reti (quota del costo annuo che va a chi vende il fondo), commissione di ingresso, indicatore di rischio da 1 a 7 (come sul KID),
   categoria di sostenibilità europea (articoli 6, 8 e 9 del regolamento SFDR). */
(function () {
  const GP = M.Game.prototype, clp = M.clamp;
  M.DS_RT = { fc: .45, ul: .55, gs: .5, fp: .1, hdg: .3, peq: .2 }; M.DS_SF = { 6: 'Art. 6', 8: 'Art. 8', 9: 'Art. 9' };
  GP.dsOn = function () { return this.st.ext >= 28 && this.dgOn(); };
  GP.dsDef = function (f) { return f.kind === 'e' ? { rt: 0, en: 0, sf: 6 } : { rt: M.DS_RT[f.prod] !== undefined ? M.DS_RT[f.prod] : .45, en: f.prod === 'fc' ? .01 : 0, sf: 6 }; };
  GP.dsGet = function (g) { const d = this.p.am.fd[g], f = this.w.fundMap[g]; if (!d || !f) return null; if (!d.ds) d.ds = this.dsDef(f); return d.ds; };
  /* indicatore sintetico di rischio: classi di volatilità annua del KID (0,5 - 5 - 12 - 20 - 30 - 80 %) */
  GP.sri = function (g) {
    const a = this.p; a.sriC = a.sriC || {}; const c = a.sriC[g], day = this.w.day; if (c && day - c.d < 21) return c.v; const x = this.instVol(g); let v = null;
    if (x !== null && isFinite(x)) { const vol = x * 100; v = vol < .5 ? 1 : vol < 5 ? 2 : vol < 12 ? 3 : vol < 20 ? 4 : vol < 30 ? 5 : vol < 80 ? 6 : 7; }
    a.sriC[g] = { d: day, v }; return v;
  };
  GP.dsSfOk = function (g, art) {
    const f = this.w.fundMap[g]; if (!f) return { ok: false, why: 'Fondo non trovato' }; if (art === 6) return { ok: true }; let F; try { F = this.instFund(f); } catch (e) { return { ok: false, why: 'Composizione non disponibile' }; }
    if (!['eq', 'mix', 'flx'].includes(F.cat) && !(F.cat === 'bond' && art === 8)) return { ok: false, why: 'Vale per fondi azionari, bilanciati o flessibili' };
    if (art === 8 && F.en > .03) return { ok: false, why: 'Energia fossile al ' + M.f.n1(F.en * 100) + '%: il limite è 3%' };
    if (art === 9 && (F.en > 0 || F.s < .5 || (f.n || f.mem.length) > 80)) return { ok: false, why: 'Serve zero fossile, almeno il 50% in azioni e un portafoglio selezionato (fino a 80 titoli)' }; return { ok: true };
  };
  GP.dsSet = function (g, o) {
    if (!this.dsOn()) return { ok: false, msg: 'Non disponibile' }; const ds = this.dsGet(g), f = this.w.fundMap[g]; if (!ds) return { ok: false, msg: 'Fondo non trovato' }; if (f.kind === 'e' && (o.rt || o.en)) return { ok: false, msg: 'Gli ETF si comprano in borsa: niente retrocessioni né commissione di ingresso' };
    if (o.rt !== undefined) ds.rt = clp(Math.round(o.rt * 20) / 20, 0, .7); if (o.en !== undefined) ds.en = clp(Math.round(o.en * 200) / 200, 0, .03);
    if (o.sf !== undefined) { const c = this.dsSfOk(g, o.sf); if (!c.ok) return { ok: false, msg: c.why }; ds.sf = o.sf; ds.sfD = this.w.day; } this.dirty = true; return { ok: true };
  };
  GP.dsChan = function (d) { const s = d.sa; if (!s || !(d.aum > 0)) return .8; return clp(((s.ind || 0) + (s.adv || 0)) / d.aum, 0, 1); };
  GP.dsMult = function (g) { // effetto di retrocessioni, commissione di ingresso e categoria sulla raccolta
    const f = this.w.fundMap[g], ds = this.dsGet(g); if (!ds || f.kind === 'e') return 1; const base = M.DS_RT[f.prod] !== undefined ? M.DS_RT[f.prod] : .45;
    return clp(1 + .9 * (ds.rt - base), .5, 1.5) * (1 - 5 * ds.en) * (ds.sf === 9 ? 1.1 : ds.sf === 8 ? 1.05 : 1);
  };
  const ad1 = GP.amDay;
  GP.amDay = function () {
    const a = this.p.am; if (!a || !this.dsOn()) return ad1.call(this); const pre = {}; for (const g of a.funds) { const d = a.fd[g]; if (d) pre[g] = d.flows || 0; }
    ad1.call(this); let cost = 0;
    for (const g of a.funds) {
      const d = a.fd[g], f = this.w.fundMap[g]; if (!d || !f || f.kind === 'e') continue; const ds = this.dsGet(g), dF = (d.flows || 0) - pre[g], ch = this.dsChan(d);
      if (dF > 0) { const x = dF * (this.dsMult(g) - 1) * (.35 + .65 * ch); d.aum = Math.max(0, d.aum + x); d.flows += x; }
      const c = d.aum * f.ter / 100 / 252 * ds.rt * ch; if (c > 0) { cost += c; d.retro = (d.retro || 0) + c; }
    }
    if (cost > 0) { a.cash -= cost; a.acc.cost += cost; a.retroTot = (a.retroTot || 0) + cost; }
    if (this.w.day % 63 === 0) for (const g of a.funds) { const ds = a.fd[g] && a.fd[g].ds; if (ds && ds.sf > 6 && !this.dsSfOk(g, ds.sf).ok) { const nm = this.w.fundMap[g].name; ds.sf = 6; a.rep = Math.max(0, (a.rep || 0) - 3); this.say(nm + ' non rispetta più i criteri dichiarati: ritorna in articolo 6 e perdi reputazione (rischio di greenwashing)', 'dn'); } }
  };
  const fit1 = GP.dgFit;
  GP.dgFit = function (g, k) { let s = fit1.call(this, g, k); if (this.st.ext < 28 || !k) return s; const v = this.sri(g); if (v) { if (k === 'ind' && v >= 6) s *= .8; else if (k === 'ind' && v <= 2) s *= 1.04; if (k === 'co' && v >= 5) s *= .85; } return clp(s, .7, 1.35); };
})();
// indicatore di rischio dei fondi del catalogo, mostrato accanto al patrimonio
M.Game.prototype.sriW = function (g) { const v = this.sri(g); return v ? ' · rischio ' + v + '/7' : ''; };

