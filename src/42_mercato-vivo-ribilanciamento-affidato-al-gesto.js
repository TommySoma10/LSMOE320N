/* ============ Mercato Vivo — ribilanciamento affidato al gestore, con discrezionalità decisa da te (ext 27) ============
   Nei fondi a pesi manuali il gestore può ribilanciare ogni mese riportando il portafoglio ai TUOI pesi obiettivo, con un margine di scostamento
   che scegli tu: nessuno, lieve (±2 punti), medio (±5), ampio (±10). Non cambia mai i titoli e nessuna posizione si sposta più della metà del suo peso.
   Puoi chiedere che ogni scostamento ti sia sottoposto (approvi o rifiuti) oppure lasciarlo fare. Un gestore bravo con margine aggiunge rendimento, uno scarso lo toglie. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu;
  M.RB_LV = [['Nessuna', 0], ['Lieve', .02], ['Media', .05], ['Ampia', .10]];
  GP.rbOn = function () { return this.st.ext >= 27 && this.dgOn(); };
  GP.rbOk = function (g) { const a = this.p.am, f = this.w.fundMap[g]; return !!(this.rbOn() && f && f.kind === 'm' && f.manual && a.fd[g]); };
  GP.rbOf = function (g) { const d = this.p.am.fd[g]; return d && d.rb ? d.rb : null; };
  GP.rbDev = function (g) { const f = this.w.fundMap[g], rb = this.rbOf(g); if (!f || !rb) return 0; let mx = 0; f.mem.forEach((x, j) => { mx = Math.max(mx, Math.abs(f.w[j] - (rb.tw[x] || 0))); }); return mx; };
  GP.rbEffect = function (g) {
    const rb = this.rbOf(g); if (!rb || !rb.lv) return 0; const L = this.amRoster(), i = this.dgMgrOf(g), p = L[i]; if (!p) return -.3 * rb.lv; return (p.sk - 3) * .2 * rb.lv * (p.role === 'Gestore' ? 1 : .7);
  };
  const sp1 = GP.amStaffPenalty;
  GP.amStaffPenalty = function () { sp1.call(this); if (!this.rbOn()) return; for (const g of this.p.am.funds) { const f = this.w.fundMap[g]; if (f && f.kind === 'm' && this.rbOf(g)) f.alpha = (f.alpha || 0) + this.rbEffect(g); } };
  GP.rbApply = function (g, dev, why) {
    const f = this.w.fundMap[g], rb = this.rbOf(g); if (!f || !rb) return 0; const tc = rb.tc !== undefined ? rb.tc : f.cashW; let turn = 0, s = tc; const nw = f.mem.map((x, j) => { const v = Math.max(0, (rb.tw[x] || 0) + (dev[x] || 0)); s += v; return v; });
    nw.forEach((v, j) => { const w1 = v / s; turn += Math.abs(w1 - f.w[j]); f.w[j] = w1; }); f.cashW = tc / s; const cost = turn * .5 * .0012; this.w.PX[g] *= 1 - cost; this.w.TI[g] = this.w.PX[g];
    rb.log = rb.log || []; rb.log.unshift({ d: this.w.day, t: why, c: cost }); if (rb.log.length > 5) rb.log.length = 5; rb.cost = (rb.cost || 0) + cost; return cost;
  };
  GP.rbPlan = function (g) { // scostamenti proposti dal gestore, mai oltre la fascia e mai oltre la metà del peso obiettivo
    const f = this.w.fundMap[g], rb = this.rbOf(g), a = this.p.am, L = this.amRoster(), p = L[this.dgMgrOf(g)], sk = p ? p.sk : 2, band = M.RB_LV[rb.lv][1]; if (!band || !f.mem.length) return null;
    const r = f.mem.map(x => { const s = this.w.series(x, 64).v; return s.length > 5 ? s[s.length - 1] / s[0] - 1 : 0; }), m = r.reduce((x, y) => x + y, 0) / r.length, sd = Math.sqrt(r.reduce((x, y) => x + (y - m) ** 2, 0) / r.length) || 1e-9;
    const dir = hu(this.st.seed + 9595, g * 53 + this.w.day, 1) < .4 + .1 * sk ? 1 : -1, dev = {}; let net = 0;
    f.mem.forEach((x, j) => { const tw = rb.tw[x] || 0, z = clp((r[j] - m) / sd, -2, 2), cap = Math.min(band, tw * .5); dev[x] = clp(dir * z / 2 * band, -cap, cap); net += dev[x]; });
    const n = f.mem.length; f.mem.forEach(x => { const tw = rb.tw[x] || 0, cap = Math.min(band, tw * .5); dev[x] = clp(dev[x] - net / n, -cap, cap); });
    const big = f.mem.map(x => [x, dev[x]]).filter(x => Math.abs(x[1]) >= .003).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 3); if (!big.length) return null;
    const nm = x => (this.w.A[x] || {}).name || ('#' + x), txt = big.map(([x, v]) => (v > 0 ? 'più ' : 'meno ') + nm(x) + ' (' + (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(1).replace('.', ',') + ' punti)').join(', ');
    return { dev, txt: (dir > 0 ? 'punta sui titoli più forti: ' : 'preferisce i titoli rimasti indietro: ') + txt };
  };
  GP.rbSet = function (g, o) {
    if (!this.rbOk(g)) return { ok: false, msg: 'Il ribilanciamento al gestore vale per i fondi attivi a pesi manuali' }; const a = this.p.am, d = a.fd[g], f = this.w.fundMap[g];
    if (!d.rb) { const tw = {}; f.mem.forEach((x, j) => { tw[x] = f.w[j]; }); d.rb = { lv: 0, ask: 0, tw, tc: f.cashW, log: [], cost: 0 }; }
    if (o.lv !== undefined) { const lv = clp(Math.round(o.lv), 0, 3); if (lv === 0 && d.rb.lv > 0) { this.rbApply(g, {}, 'ritorno ai pesi obiettivo'); a.rbq = (a.rbq || []).filter(q => q.g !== g); } d.rb.lv = lv; }
    if (o.ask !== undefined) d.rb.ask = o.ask ? 1 : 0; if (this.dgMgrOf(g) < 0) this.dgAuto(g); this.amStaffPenalty(); this.dirty = true; return { ok: true };
  };
  GP.rbDecide = function (id, yes) {
    const a = this.p.am, q = (a.rbq || []).find(x => x.id === id); if (!q) return { ok: false, msg: 'La richiesta è scaduta' }; a.rbq = a.rbq.filter(x => x !== q); const f = this.w.fundMap[q.g]; if (!yes || !f || !this.rbOf(q.g)) return { ok: true, msg: 'Scostamento rifiutato: il fondo resta come prima' };
    const c = this.rbApply(q.g, q.dev, q.txt); this.dirty = true; return { ok: true, msg: 'Approvato: ' + q.wn + ' ribilancia ' + f.name + ' (costi ' + M.f.pc(c, 2) + ' del NAV)' };
  };
  const dd0 = GP.dgDay;
  GP.dgDay = function () {
    dd0.call(this); if (!this.rbOn()) return; const a = this.p.am, w = this.w; a.rbq = (a.rbq || []).filter(q => q.exp > w.day && this.rbOf(q.g));
    for (const g of a.funds) {
      const rb = this.rbOf(g); if (!rb || !rb.lv || (w.day + g) % 21 !== 0 || !this.rbOk(g)) continue; if (a.rbq.some(q => q.g === g)) continue;
      const pl = this.rbPlan(g); if (!pl) continue; const f = w.fundMap[g], p = this.amRoster()[this.dgMgrOf(g)], wn = p ? p.n : 'Il gestore';
      if (rb.ask) { a.rbq.push({ id: (a.rbid = (a.rbid || 0) + 1), g, wn, gn: f.name, dev: pl.dev, txt: pl.txt, d: w.day, exp: w.day + 10 }); this.say(wn + ' chiede di scostarsi dai tuoi pesi in ' + f.name + ': decidi dalla scheda del fondo', 'up'); }
      else { const c = this.rbApply(g, pl.dev, pl.txt); this.say(wn + ' ribilancia ' + f.name + ': ' + pl.txt + ' (costi ' + M.f.pc(c, 2) + ' del NAV)', 'mid'); }
    }
  };
  const ew0 = GP.editFundWeights;
  GP.editFundWeights = function (gid, list, cashW, riskT) {
    const r = ew0.call(this, gid, list, cashW, riskT); if (r.ok && this.st.ext >= 27) { const rb = this.rbOf(gid), f = this.w.fundMap[gid]; if (rb) { const tw = {}; f.mem.forEach((x, j) => { tw[x] = f.w[j]; }); rb.tw = tw; rb.tc = f.cashW; this.p.am.rbq = (this.p.am.rbq || []).filter(q => q.g !== gid); } } return r;
  };
})();

