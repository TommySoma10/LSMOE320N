/* ============ Mercato Vivo — criptovalute personali (ext 40) ============
   Due prodotti che il giocatore può lanciare e che compaiono nella lista cripto come le altre:
   • TOKEN: un pool di liquidità (formula x·y=k) fissa il prezzo; acquisti e vendite spostano il prezzo con slippage vero.
     Il mercato esterno aggiunge rendimenti giornalieri (beta sulle cripto, hype, qualità, rischio hack).
     Ritirare la liquidità o vendere in massa le proprie monete è un "rug pull": multa e blocco dei lanci.
   • STABLECOIN agganciata a 1 €: l'emittente tiene una riserva; se la riserva è parziale e il mercato va in panico
     c'è la corsa ai rimborsi e può perdere l'aggancio.
   Tutto è deterministico: il rumore usa funzioni hash (mai l'rng del mondo), così il replay dei salvataggi resta identico. */
(function () {
  const K0 = 20; // i posti 0-19 sono le cripto di sistema (gli intervalli M.RANGE cambiano con la dimensione del mondo: si leggono sempre al momento dell'uso)
  const MAXT = 5;
  M.TOK_DEV = [{ n: 'Essenziale', cost: 20000, q: .3 }, { n: 'Solido', cost: 90000, q: .55 }, { n: 'Eccellente', cost: 300000, q: .8 }];
  M.TOK_AUD = 15000; M.TOK_LEGAL = 12000; M.STB_LEGAL = 35000; M.TOK_MAX = MAXT;
  GP.tokOn = function () { return this.w.ext >= 40 && !(this.w.sc && this.w.sc.noCrypto); };
  GP.tokList = function () { return this.p.tokens || (this.p.tokens = []); };
  GP.tokOf = function (g) { const L = this.p.tokens; if (!L) return null; for (const t of L) if (t.gid === g) return t; return null; };
  /* le monete proprie si valutano per quanto il pool le pagherebbe davvero (non al prezzo di listino): niente patrimonio di carta */
  GP.tokHair = function () { let h = 0; for (const t of this.p.tokens || []) { if (t.kind !== 'tok' || t.dead) continue; const x = this.p.pos[t.gid]; if (!x || x.q <= 0) continue; h += Math.max(0, x.q * this.px(t.gid) - t.R * x.q / (t.T + x.q)); } return h; };
  /* valore a listino delle monete di un proprio token tenute in portafoglio: fuori da patrimonio netto, esposizione e garanzie
     (il loro unico valore reale è il denaro nel pool, contato una sola volta in tokNW) */
  GP.tokHeld = function () { let h = 0; for (const t of this.p.tokens || []) { if (t.kind !== 'tok') continue; const x = this.p.pos[t.gid]; if (x && x.q > 0) h += x.q * this.px(t.gid); } return h; };
  const eqz = GP.equity; GP.equity = function () { return eqz.call(this) - this.tokHeld(); };
  const grz = GP.gross; GP.gross = function () { return grz.call(this) - this.tokHeld(); };
  GP.tokNW = function () { let s = 0; for (const t of this.p.tokens || []) { if (t.kind === 'tok') s += t.dead ? 0 : t.R; else s += t.res - t.U; } return s; };
  const nwp = GP.nwParts; GP.nwParts = function () { const r = nwp.call(this), x = this.tokNW(); if (x) { r.tk = x; r.total += x; } return r; };
  const slot = w => { const X0 = M.RANGE.X[0], XN = M.RANGE.X[1]; for (let g = X0 + K0; g < X0 + 60 && g < XN; g++) if (!w.A[g]) return g; return -1; };
  /* registra il prodotto nel mondo (alla creazione e dopo un caricamento) */
  GP.tokReg = function (t) {
    const w = this.w, g = t.gid, k = g - M.RANGE.X[0], G = this;
    const p0 = t.kind === 'tok' ? t.R / t.T : t.pst;
    w.A[g] = { gid: g, cls: 'x', name: t.name, tk: t.tk, tier: 3, own: 1, tok: t.kind };
    w.xTier[k] = 3; w.xP0[k] = t.p0 || p0; w.xCap0[k] = Math.max(.01, (t.p0 || p0) * (t.kind === 'tok' ? t.S : (t.U || 1)) / 1e6); w.xCap[k] = w.xCap0[k];
    w.PX[g] = p0; w.TI[g] = p0; w.TR[g] = 0; if (!w.gids.includes(g)) w.gids.push(g);
    w.extra.push({ gid: g, step() { const tt = G.tokOf(g); if (tt) G.tokStep(tt); } });
  };
  /* ---------- lancio ---------- */
  GP.tokCreate = function (s) {
    const p = this.p, w = this.w, d = w.day;
    if (!this.tokOn()) return { ok: false, msg: 'Le criptovalute personali non sono disponibili in questa partita' };
    if (p.tokBan && p.tokBan > d) return { ok: false, msg: 'Dopo il sospetto di truffa non puoi lanciare nuove cripto per ancora ' + Math.ceil((p.tokBan - d) / 21) + ' mesi' };
    const L = this.tokList(); if (L.filter(t => !t.dead && !t.collapsed).length >= MAXT) return { ok: false, msg: 'Massimo ' + MAXT + ' cripto attive' };
    const name = (s.name || '').trim(), tk = (s.tk || '').trim().toUpperCase();
    if (name.length < 3 || name.length > 40) return { ok: false, msg: 'Il nome deve avere da 3 a 40 caratteri' };
    if (!/^[A-Z0-9]{3,6}$/.test(tk)) return { ok: false, msg: 'La sigla deve avere 3-6 caratteri (lettere e numeri)' };
    if (this.tkTaken(tk)) return { ok: false, msg: 'Sigla già in uso' };
    const g = slot(w); if (g < 0) return { ok: false, msg: 'Nessuno slot libero' };
    const mk = Math.max(0, +s.mkt || 0);
    let t, cost, msg = '';
    if (s.kind === 'stb') {
      const res0 = +s.res0 || 0, rho = M.clamp(+s.rho || 1, .2, 1);
      if (res0 < 100000) return { ok: false, msg: 'Riserva iniziale minima: 100.000 €' };
      cost = M.STB_LEGAL + mk + res0;
      if (p.cash < cost) return { ok: false, msg: 'Servono ' + M.f.eur(cost) + ' (licenza ' + M.f.eur(M.STB_LEGAL) + ', marketing, riserva iniziale)' };
      p.cash -= cost;
      t = { id: (p.tokId = (p.tokId || 0) + 1), gid: g, kind: 'stb', name, tk, born: d, U: res0, res: res0, rho, H: Math.min(.9, mk / 150000), pst: 1, trust: .5, mkt: mk, paused: false, Upk: res0, fees: 0, interest: 0, p0: 1 };
      p.pos[g] = { q: res0, c: 1 };
    } else {
      const S = Math.round(+s.S), p0 = +s.p0, R0 = +s.liq, sale = M.clamp(+s.sale || 0, 0, .6), dev = M.clamp(Math.round(+s.dev), 0, 2), aud = !!s.aud;
      if (!(S >= 1e5 && S <= 1e13)) return { ok: false, msg: 'Le monete totali devono essere tra 100.000 e 10.000 miliardi' };
      if (!(p0 > 0)) return { ok: false, msg: 'Prezzo iniziale non valido' };
      if (!(R0 >= 20000)) return { ok: false, msg: 'Liquidità iniziale minima: 20.000 €' };
      const T0 = R0 / p0, plan = Math.round(S * sale);
      if (T0 + plan > S * .95) return { ok: false, msg: 'Pool e offerta pubblica superano il 95% delle monete: riduci la liquidità o la quota venduta' };
      cost = M.TOK_DEV[dev].cost + (aud ? M.TOK_AUD : 0) + M.TOK_LEGAL + mk + R0;
      if (p.cash < cost) return { ok: false, msg: 'Servono ' + M.f.eur(cost) + ' (sviluppo, legale, marketing' + (aud ? ', audit' : '') + ' e liquidità)' };
      const Q = M.clamp(M.TOK_DEV[dev].q + .3 * (M.hu(w.seed + 515, g, d) - .5), .05, .95);
      const demand = 20000 + Math.min(.5 * mk, 1200 * Math.sqrt(mk)) + Q * 200000 * (dev === 2 ? 1.4 : 1); // quanto il pubblico è disposto a comprare nell'offerta iniziale
      const soldU = Math.min(plan, Math.floor(demand / p0)), raised = soldU * p0 * .97; // 3% alla piattaforma di offerta
      p.cash -= cost; p.cash += raised;
      t = { id: (p.tokId = (p.tokId || 0) + 1), gid: g, kind: 'tok', name, tk, born: d, S, R: R0, Rpk: R0, T: T0, p0, Q, aud, H: Math.min(.9, mk / Math.max(60000, R0)) + (plan > 0 && soldU >= plan ? .15 : 0), mkt: mk, sold: [], rugTo: 0, ico: { plan, sold: soldU, raised }, dead: false };
      const keep = S - T0 - soldU; p.pos[g] = { q: keep, c: 0 }; /* le monete tenute dall'emittente non hanno costo d'acquisto: ogni vendita è plusvalenza */
      msg = plan === 0 ? '' : soldU < plan ? ' Offerta pubblica: venduto il ' + M.f.pc(soldU / plan, 0) + ' di quanto previsto (' + M.f.eur(raised) + ').' : ' Offerta pubblica esaurita: incassati ' + M.f.eur(raised) + '.';
    }
    this.tokList().push(t); this.tokReg(t); this.dirty = true;
    this.say('Lanciata la cripto ' + name + ' (' + tk + ').' + msg, 'up');
    return { ok: true, gid: g, t };
  };
  /* ---------- dinamica giornaliera ---------- */
  GP.tokStep = function (t) {
    const w = this.w, d = w.day, g = t.gid, p = this.p, seed = w.seed;
    const z = M.hn(seed ^ 0x70C, g, d), u = M.hu(seed ^ 0x70D, g, d), u2 = M.hu(seed ^ 0x70E, g, d);
    if (t.kind === 'tok') {
      if (t.dead) return;
      const mkt = w.cache('tokmk', () => { let s = 0; for (let k = 11; k < 20; k++) s += w.TR[M.RANGE.X[0] + k]; return s / 9; });
      t.H = Math.max(0, t.H * .965);
      if (u < .006 + .02 * t.Q * (1 + t.H)) { t.H = Math.min(1.5, t.H + .35 + .5 * u2); if (t.H > .8 && u2 > .6) this.say(t.name + ': la cripto spopola sui social, volumi in forte crescita', 'up'); }
      const sg = .035 + .03 * (1 - t.Q); let r = 1.5 * mkt + sg * z + .5 * sg * sg * .5 + .005 * (t.H - .3) - .0003 + .0014 * t.Q;
      const hk = t.aud ? .0003 : .0012; if (u2 > 1 - hk) { r -= .35; t.H = 0; this.say(t.name + ': attacco hacker, l\'ecosistema perde fiducia' + (t.aud ? ' (l\'audit ha limitato i danni)' : ''), 'dn'); }
      if (t.rugTo > d) r -= .02;
      r = M.clamp(r, -.6, .8); const s = Math.sqrt(1 + r); t.R *= s; t.T /= s; this.tokSync(t, r);
      if (w.PX[g] < t.p0 * 1e-4) { t.dead = true; this.say(t.name + ' è praticamente azzerata: il mercato ha smesso di scambiarla', 'dn'); }
      return;
    }
    // stablecoin
    if (t.collapsed) { w.TR[g] = 0; return; }
    const stress = [0, .2, 1, .3][w.reg] || 0, cov = t.U > 0 ? t.res / t.U : 1;
    t.H = Math.max(0, t.H * .97); t.trust = M.clamp(t.trust + (cov >= .98 ? .002 : cov < .9 ? -.01 : -.002) - (t.pst < .99 ? .02 : 0), .05, 1);
    const y = Math.max(0, w.cashRet || 0); t.res *= 1 + y; t.interest += t.res * y;
    const room = Math.max(0, 1 - t.U / (4e6 + 20 * t.mkt)); /* la domanda di una singola stablecoin ha un tetto (cresce con il marketing) */
    const mint = t.paused ? 0 : (t.U * (.0003 + .003 * t.H) + 2200 * (1 + 3 * t.H)) * t.trust * room;
    const panic = Math.pow(Math.max(0, .95 - cov), 1.5) * .5 + Math.max(0, .98 - t.pst) * 3;
    let red = t.U * (.0006 + .004 * stress + panic) * (1 + .2 * z * z / 4);
    if (red > t.U) red = t.U;
    const fee = mint * .001; t.fees += fee; p.cash += fee;
    t.U += mint; t.res += t.rho * mint; p.cash += (1 - t.rho) * mint; t.Upk = Math.max(t.Upk, t.U);
    const owed = Math.max(0, t.U - t.res); /* quanto l'emittente deve ancora ai possessori oltre la riserva */
    const pay = Math.min(red, t.res); t.res -= pay; t.U -= red;
    if (pay < red * .999) { // la riserva non basta: crollo
      const fine = .02 * t.Upk; t.collapsed = d; t.U = 0; t.res = 0; t.pst = Math.max(.05, pay / Math.max(1, red)); p.cash -= fine + owed; p.tokBan = d + 504;
      this.say(t.name + ' ha perso l\'aggancio: le riserve non bastano per i rimborsi. Multa ' + M.f.eur(fine) + ', rimborso del buco di riserva a tuo carico (' + M.f.eur(owed) + ') e stop ai nuovi lanci per 2 anni', 'dn');
    } else {
      const ex = t.res - (t.rho * t.U + .02 * t.U); if (ex > 0) { t.res -= ex; p.cash += ex; } // gli interessi oltre la riserva target diventano utile
      const tgt = cov >= .97 ? 1 : cov >= .9 ? 1 - (.97 - cov) * .3 : Math.max(.25, cov + .06); t.pst += .25 * (tgt - t.pst) + .0006 * z; t.pst = M.clamp(t.pst, .05, 1.03);
      if (t.pst < .97 && !t.warned) { t.warned = 1; this.say(t.name + ': l\'aggancio a 1 € vacilla (' + M.f.px(t.pst) + '), cresce la corsa ai rimborsi', 'dn'); } if (t.pst > .995) t.warned = 0;
    }
    const old = w.PX[g]; w.PX[g] = t.pst; w.TR[g] = t.pst / old - 1; w.TI[g] = t.pst;
  };
  GP.tokSync = function (t, r) { const w = this.w, g = t.gid; if (t.kind === 'tok' && !(t.R < (t.Rpk || 0))) t.Rpk = t.R; w.PX[g] = t.R / t.T; w.TR[g] = r || 0; w.TI[g] *= 1 + (r || 0); };
  /* ---------- scambi con il pool ---------- */
  const q0 = GP.quote;
  GP.quote = function (g, qty) {
    const t = this.tokOf(g); if (!t || t.kind !== 'tok') return q0.call(this, g, qty);
    const P = this.px(g), R = t.R, T = t.T; let val;
    if (qty > 0) val = qty >= T * .9 ? 1e18 : R * qty / (T - qty); else val = R * -qty / (T - qty);
    const pe = val / Math.abs(qty), fee = val > 0 && val < 1e17 ? val * this.commOf(g) : 0;
    return { P, pe, val, fee, half: 0, imp: Math.abs(pe / P - 1) };
  };
  const sp0 = GP.spreadOf; GP.spreadOf = function (g) { const t = this.tokOf(g); return t ? (t.kind === 'stb' ? .0004 : 0) : sp0.call(this, g); };
  const ad0 = GP.advOf0; GP.advOf0 = function (g) { const t = this.tokOf(g); return t ? (t.kind === 'stb' ? Math.max(2e5, t.U * .5) : Math.max(1e3, t.R * .25)) : ad0.call(this, g); };
  const cs0 = GP.canShort; GP.canShort = function (g) { return this.tokOf(g) ? false : cs0.call(this, g); };
  const or0 = GP.order;
  GP.order = function (g, qty, quiet) {
    const t = this.tokOf(g);
    if (qty > 0 && !t && this.p.tokens && this.p.tokens.length && this.tokHair() > 1e5) { const q = this.quote(g, qty); if (this.p.cash - q.val - q.fee < 0) return { ok: false, msg: 'Finché hai monete tue in portafoglio non puoi comprare a leva: servono contanti' }; }
    const r = or0.call(this, g, qty, quiet); if (!t || !r || !r.ok || t.kind !== 'tok') return r;
    const d = this.w.day;
    if (qty > 0) { t.R += r.val; t.T -= qty; } else { t.R -= r.val; t.T += -qty; t.sold.push({ d, u: -qty, v: r.val }); this.tokRugCheck(t); }
    this.tokSync(t, 0); return r;
  };
  /* vendite massicce delle proprie monete o ritiro della liquidità: truffa (rug pull) */
  GP.tokRugCheck = function (t) {
    const d = this.w.day; t.sold = t.sold.filter(x => d - x.d <= 30); const u = t.sold.reduce((s, x) => s + x.u, 0), v = t.sold.reduce((s, x) => s + x.v, 0);
    /* conta la cassa estratta dal pool in 30 giorni (ritiri a rate e vendite) rispetto al massimo raggiunto dal pool, oltre alla quota di monete vendute */
    if (t.rugTo < d && (this.tokExtracted(t) > .35 || u > .15 * t.S)) this.tokFlag(t, v);
  };
  GP.tokExtracted = function (t) { const v = t.sold.reduce((s, x) => s + x.v, 0); return v / Math.max(1, t.Rpk || 0, t.R + v); };
  GP.tokFlag = function (t, v) {
    const p = this.p, d = this.w.day; t.rugTo = d + 40; t.H = 0; t.flag = d; const fine = Math.max(10000, .1 * v); p.cash -= fine; p.tokBan = d + 504;
    this.say(t.name + ': sospetta truffa, l\'emittente ha venduto o ritirato troppo. Multa ' + M.f.eur(fine) + ', fiducia azzerata e nessun nuovo lancio per 2 anni', 'dn');
  };
  /* ---------- azioni del proprietario ---------- */
  const byId = (G, id) => G.tokList().find(x => x.id === id);
  GP.tokMarketing = function (id, eur) {
    const t = byId(this, id); if (!t || t.dead || t.collapsed) return { ok: false, msg: 'Cripto non disponibile' }; eur = +eur;
    if (!(eur >= 10000)) return { ok: false, msg: 'Budget minimo: 10.000 €' }; if (this.p.cash < eur) return { ok: false, msg: 'Liquidità insufficiente' };
    const base = t.kind === 'tok' ? Math.max(60000, t.R) : 150000; /* l'effetto si misura sulla profondità reale del pool */
    this.p.cash -= eur; t.mkt += eur; t.H = Math.min(1.5, t.H + Math.min(.8, eur / base)); this.dirty = true;
    this.say('Campagna di marketing per ' + t.name + ': ' + M.f.eur(eur), 'mid'); return { ok: true };
  };
  GP.tokLiqAdd = function (id, eur) {
    const t = byId(this, id), p = this.p; if (!t || t.kind !== 'tok' || t.dead) return { ok: false, msg: 'Cripto non disponibile' }; eur = +eur;
    const P = this.px(t.gid), u = eur / P, pos = p.pos[t.gid]; if (!(eur >= 5000)) return { ok: false, msg: 'Minimo 5.000 €' }; if (p.cash < eur) return { ok: false, msg: 'Liquidità insufficiente' }; if (!pos || pos.q < u) return { ok: false, msg: 'Ti servono ' + M.f.q(u) + ' monete da affiancare ai soldi' };
    p.cash -= eur; pos.q -= u; if (pos.q < 1e-9) delete p.pos[t.gid]; t.R += eur; t.T += u; this.tokSync(t, 0); this.dirty = true; return { ok: true };
  };
  GP.tokLiqRemove = function (id, frac) {
    const t = byId(this, id), p = this.p; if (!t || t.kind !== 'tok' || t.dead) return { ok: false, msg: 'Cripto non disponibile' }; frac = M.clamp(+frac, .05, .95);
    const cash = t.R * frac, u = t.T * frac; t.R -= cash; t.T -= u; p.cash += cash; const pos = p.pos[t.gid] || (p.pos[t.gid] = { q: 0, c: this.px(t.gid) }); pos.q += u; this.tokSync(t, 0);
    const d = this.w.day; t.sold.push({ d, u: u * .6, v: cash }); if (t.rugTo < d) this.tokRugCheck(t);
    this.dirty = true; return { ok: true, cash, units: u };
  };
  GP.stbRho = function (id, rho) {
    const t = byId(this, id), p = this.p; if (!t || t.kind !== 'stb' || t.collapsed) return { ok: false, msg: 'Stablecoin non disponibile' }; rho = M.clamp(+rho, .2, 1);
    if (rho > t.rho) { const need = Math.max(0, rho * t.U - t.res); if (p.cash < need) return { ok: false, msg: 'Per portare la riserva al ' + M.f.pc(rho, 0) + ' servono ' + M.f.eur(need) }; p.cash -= need; t.res += need; }
    t.rho = rho; this.dirty = true; return { ok: true };
  };
  GP.stbReserve = function (id, eur) {
    const t = byId(this, id), p = this.p; if (!t || t.kind !== 'stb' || t.collapsed) return { ok: false, msg: 'Stablecoin non disponibile' }; eur = +eur;
    if (eur > 0) { if (p.cash < eur) return { ok: false, msg: 'Liquidità insufficiente' }; p.cash -= eur; t.res += eur; } else { const x = Math.min(-eur, t.res - t.U); if (x <= 0) return { ok: false, msg: 'Puoi prelevare solo la parte di riserva oltre il 100% delle monete in circolazione' }; t.res -= x; p.cash += x; }
    this.dirty = true; return { ok: true };
  };
  GP.stbPause = function (id) { const t = byId(this, id); if (!t || t.kind !== 'stb') return { ok: false }; t.paused = !t.paused; this.dirty = true; return { ok: true }; };
  /* ---------- salvataggio: le serie dei prezzi si ripristinano dopo il replay ---------- */
  const ser0 = GP.serialize;
  GP.serialize = function () {
    const s = ser0.call(this); const L = this.p.tokens; if (!L || !L.length) return s; const o = JSON.parse(s), w = this.w;
    o.tks = L.map(t => { const x = w.series(t.gid, M.L), t0 = w.day - x.v.length + 1; return { gid: t.gid, s: t0, v: x.v.map(y => y ? +y.toPrecision(8) : 0) }; }); return JSON.stringify(o);
  };
  const lf0 = M.Game.loadFinish;
  M.Game.loadFinish = function (c) {
    const G = lf0.call(this, c), w = G.w, L = G.p.tokens; if (!L || !L.length) return G;
    for (const t of L) {
      G.tokReg(t); const sr = (c.o.tks || []).find(x => x.gid === t.gid);
      if (sr) { for (let i = 0; i < sr.v.length; i++) w.H[t.gid * M.L + ((sr.s + i) % M.L)] = sr.v[i]; }
      const px = t.kind === 'tok' ? t.R / t.T : t.pst; w.PX[t.gid] = px; w.TI[t.gid] = px;
    }
    G.xoFix(c.o.xo);
    return G;
  };
})();
