/* ============ Mercato Vivo — fisco italiano più fedele e mercati in tensione (ext 30) ============
   Fisco: i titoli di Stato pagano il 12,5% (anche sulle plusvalenze), le cedole societarie il 26%; le plusvalenze su fondi ed ETF sono "redditi di capitale"
   e non si compensano con le minusvalenze; le minusvalenze durano 4 anni, poi si perdono; una perdita sui titoli di Stato compensa solo per il 48%.
   Mercati: nelle crisi gli spread denaro-lettera si allargano e i volumi calano. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp;
  GP.txOn = function () { return this.w.ext >= 30 && !!this.st.tax; };
  const sov = (w, g) => { if (!w._sovMap) { w._sovMap = new Map(); for (const b of w.bonds) w._sovMap.set(b.gid, b.corp === -1); } return w._sovMap.get(g); };
  GP.txKind = function (g) { const c = M.cls(g), w = this.w; if (c === 'b') return sov(w, g) ? 'gov' : 'gen'; if (c === 'e' || c === 'm' || c === 'u') { const f = w.fundMap[g]; return f && ['fp', 'ul', 'gs', 'peq', 'hdg'].includes(f.prod) ? 'gen' : 'cap'; } return 'gen'; };
  GP.bondRate = function (g, tb, tcg) { if (!this.txOn() || tb === tcg) return null; return this.txKind(g) === 'gov' ? tb : tcg; };
  // chiamato da trade: sposta la parte fiscalmente speciale fuori dal conto generico
  GP.txBk = function (g, realized) {
    if (!this.txOn() || !realized) return; const p = this.p, k = this.txKind(g);
    if (k === 'gov') { p.rgv = (p.rgv || 0) + realized; p.realY -= realized; }
    else if (k === 'cap' && realized > 0) { p.rcp = (p.rcp || 0) + realized; p.realY -= realized; }
  };
  const ye0 = GP.yearEnd;
  GP.yearEnd = function () {
    if (!this.txOn()) return ye0.call(this); const p = this.p, y = p.taxYear, T = M.taxOf(this.st.res);
    let L = p.cq; if (!L) L = p.cq = p.carry < 0 ? [{ y: y - 1, v: p.carry }] : []; p.cq = L.filter(x => x.y + 4 >= y); p.carry = p.cq.reduce((s, x) => s + x.v, 0);
    const gov = p.rgv || 0, cap = p.rcp || 0; p.rgv = 0; p.rcp = 0; return this.txFinish(ye0, gov, cap, T[0], T[2]);
  };
  GP.txFinish = function (ye0, gov, cap, TCG, TB) {
    const p = this.p, y = p.taxYear; 
    const base = p.realY + p.carry; // generico + riporti
    let govTax = 0, govUsed = 0;
    if (gov > 0) { const k = TCG / TB; if (base < 0) { govUsed = Math.min(-base, gov / k); govTax = (gov - govUsed * k) * TB; } else govTax = gov * TB; }
    else if (gov < 0) { p.realY += gov * (TB / TCG); } // perdita sui titoli di Stato: vale il 48% sul resto
    const capTax = cap > 0 ? cap * TCG : 0;
    p.realY += govUsed; // consumo di perdita già incluso nel riporto: la parte usata sale verso zero
    const S0 = p.cq.reduce((s, x) => s + x.v, 0);
    this.fyAdd('cg', gov + cap); const tot = govTax + capTax; if (tot > 0) { this.fyAdd('ctx', tot); p.cash -= tot; p.taxPaid += tot; this.say('Imposta su titoli di Stato (12,5%) e plusvalenze di fondi/ETF (26%, non compensabili): ' + M.f.eur(tot), 'dn'); }
    ye0.call(this); // imposta generica e azzeramento
    // aggiorna l'elenco dei riporti con il nuovo totale
    const T = p.carry; let L = p.cq; if (T === 0) p.cq = []; else if (T < S0) L.push({ y, v: T - S0 }); else if (T > S0) { let used = T - S0; for (const x of L) { if (used <= 0) break; const t = Math.min(used, -x.v); x.v += t; used -= t; } p.cq = L.filter(x => x.v < -1e-9); }
  };
  /* ---- mercati in tensione ---- */
  GP.mkStress = function () { const w = this.w, p = this.p; if (w.ext < 30) return 0; if (p._msD === w.day) return p._ms; const px = w.PX[w.E_WORLD]; p.mkhi = Math.max(px, (p.mkhi || px) * (1 - .00015)); p._ms = clp((1 - px / p.mkhi - .08) / .22, 0, 1); p._msD = w.day; return p._ms; };
  const sp0 = GP.spreadOf, av0 = GP.advOf0;
  GP.spreadOf = function (g) { const s = sp0.call(this, g); if (this.w.ext < 30 || !s) return s; const S = this.mkStress(); if (!S) return s; const c = M.cls(g); return s * (1 + S * (c === 'b' ? 5 : c === 's' && s >= .0015 ? 4 : c === 'x' ? 3 : 2)); };
  GP.advOf0 = function (g) { const v = av0.call(this, g); if (this.w.ext < 30) return v; const S = this.mkStress(); return S ? v * (1 - .55 * S) : v; };
})();

