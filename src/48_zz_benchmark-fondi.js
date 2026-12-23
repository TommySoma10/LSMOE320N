/* ============ Mercato Vivo — indice di riferimento (benchmark) dei fondi (v3.35) ============
   Non cambia il mondo né la simulazione: il benchmark serve a leggere i risultati.
   - i fondi del computer (e di ogni altro gestore) hanno un benchmark «scelto dal gestore»: l'indice che si sovrappone di più
     alla composizione del fondo, o quello replicato (tix); in mancanza, azioni mondo oppure obbligazioni. Funzione pura: niente RNG, niente stato nel mondo.
   - i fondi del giocatore hanno lo stesso valore automatico, ma il giocatore può sceglierne un altro (salvato in p.am.fd[gid].bm).
   - statistiche contro l'indice: rendimento, differenza, tracking error settimanale annualizzato e information ratio. */
(function () {
  const GP = M.Game.prototype, W = M.World.prototype;
  /* riferimenti oltre agli indici di Borsa: azioni mondo e obbligazioni governative */
  W.benchList = function () {
    if (this._bmL) return this._bmL;
    const L = this.idxs.map(x => ({ g: x.gid, name: x.d.n, sub: x.d.cty || '' }));
    L.sort((a, b) => a.name.localeCompare(b.name, 'it'));
    const ref = [[this.E_WORLD, 'Azioni mondo'], [this.E_BOND, 'Obbligazioni governative euro']].filter(r => this.A[r[0]]).map(r => ({ g: r[0], name: r[1], sub: this.A[r[0]].name, ref: true }));
    return this._bmL = ref.concat(L);
  };
  W.benchInfo = function (g) { return this.benchList().find(x => x.g === g) || null; };
  /* benchmark automatico: indice replicato, oppure quello con la sovrapposizione maggiore (pesi in comune) */
  W.benchAuto = function (f, fresh) { // fresh: calcolo puro, senza leggere né scrivere la memoria
    if (!f) return this.E_WORLD;
    const C = this._bmA || (this._bmA = new Map()), h = fresh ? null : C.get(f.gid); if (h && this.day - h.d < 126) return h.g;
    let best = -1;
    if (f.tix !== undefined && f.tix >= 0 && this.fundMap[f.tix]) best = f.tix;
    else {
      const wf = new Map(); let bonds = 0, tot = 0;
      f.mem.forEach((m, i) => { const x = f.w[i]; if (!(x > 0)) return; wf.set(m, x); tot += x; if (M.cls(m) === 'b') bonds += x; });
      let bs = 0;
      for (const x of this.idxs) { const fi = this.fundMap[x.gid]; if (!fi || x.gid === f.gid) continue; let ov = 0; for (let i = 0; i < fi.mem.length; i++) { const a = wf.get(fi.mem[i]); if (a) ov += Math.min(a, fi.w[i]); } if (ov > bs) { bs = ov; best = x.gid; } }
      if (bs < .2) best = tot > 0 && bonds / tot > .6 ? this.E_BOND : this.E_WORLD;
    }
    if (best === f.gid) best = this.E_WORLD;
    if (!fresh) C.set(f.gid, { g: best, d: this.day }); return best;
  };
  /* statistiche del fondo contro il suo benchmark su una finestra di n giorni (dalla prima data in cui entrambi hanno un prezzo) */
  W.benchStats = function (gid, bg, n) {
    const L = M.L, d = this.day, H = this.H, st = Math.max(0, d - n, d - L + 1); let t0 = -1;
    for (let t = st; t <= d; t++) { const a = H[gid * L + (t % L)], b = H[bg * L + (t % L)]; if (a === a && b === b && a > 0 && b > 0) { t0 = t; break; } }
    if (t0 < 0 || d - t0 < 20) return null;
    const f0 = H[gid * L + (t0 % L)], i0 = H[bg * L + (t0 % L)], f1 = H[gid * L + (d % L)], i1 = H[bg * L + (d % L)];
    if (!(f1 > 0) || !(i1 > 0)) return null;
    const rf = f1 / f0 - 1, ri = i1 / i0 - 1, act = [];
    for (let t = t0 + 5; t <= d; t += 5) { const fa = H[gid * L + (t % L)], fb = H[gid * L + ((t - 5) % L)], ia = H[bg * L + (t % L)], ib = H[bg * L + ((t - 5) % L)]; if (fa > 0 && fb > 0 && ia > 0 && ib > 0) act.push(Math.log(fa / fb) - Math.log(ia / ib)); }
    let te = null; if (act.length >= 8) { const m = act.reduce((a, x) => a + x, 0) / act.length; te = Math.sqrt(act.reduce((a, x) => a + (x - m) * (x - m), 0) / act.length) * Math.sqrt(52); }
    const yrs = (d - t0) / 252, exAnn = yrs >= .5 ? Math.pow(1 + rf, 1 / yrs) - Math.pow(1 + ri, 1 / yrs) : null;
    return { days: d - t0, rf, ri, ex: rf - ri, te, ir: te !== null && te > 1e-4 && exAnn !== null ? exAnn / te : null, ann: yrs >= 1 };
  };

  /* periodi mostrati nel confronto: «1 anno» e «3 anni» solo se la storia c'è davvero; l'ultima riga copre tutta la storia disponibile.
     Il gioco conserva M.L giorni di prezzi (circa 5 anni): un fondo più vecchio dice «Ultimi 5 anni», non «Dal lancio». */
  W.benchPeriods = function (gid, bg) {
    const f = this.fundMap[gid], all = this.benchStats(gid, bg, M.L); if (!all) return [];
    const yr = d => d >= 252 ? M.f.n1(d / 252) + (Math.abs(d / 252 - 1) < .05 ? ' anno' : ' anni') : d >= 42 ? Math.round(d / 21) + ' mesi' : d + ' giorni', born = f ? f.born || 0 : 0, out = [];
    for (const [n, lb] of [[252, '1 anno'], [756, '3 anni']]) if (all.days > n + 10) { const s = this.benchStats(gid, bg, n); if (s) out.push({ k: n, lb, s }); }
    const full = all.days >= M.L - 6, lb = full && this.day - born > all.days + 10 ? 'Ultimi ' + Math.floor(all.days / 252) + ' anni' : (born > 0 ? 'Dal lancio' : 'Da inizio partita') + ' (' + yr(all.days) + ')';
    out.push({ k: 'all', lb, s: all }); return out;
  };

  /* benchmark effettivo di un fondo: scelta del giocatore (se è un suo fondo) oppure automatico */
  GP.fundBench = function (gid) {
    const w = this.w, f = w.fundMap[gid]; if (!f) return null;
    const a = this.p.am, d = a && a.fd && a.fd[gid], ch = d && d.bm;
    if (ch > 0 && w.benchInfo(ch)) return { g: ch, auto: false, own: !!d, info: w.benchInfo(ch) };
    const g = d ? (f.bma ? f.bma[0] : w.benchAuto(f, true)) : w.benchAuto(f); return { g, auto: true, own: !!d, info: w.benchInfo(g) || { g, name: w.A[g] ? w.A[g].name : '', sub: '' } };
  };
  /* l'indice automatico dei fondi del giocatore si aggiorna ogni sei mesi, solo quando passa il tempo, e si salva: aprire una scheda o ricaricare non lo cambia */
  const ad0 = GP.amDay;
  GP.amDay = function () { const a = this.p.am, w = this.w; if (a) for (const g of a.funds) { const f = w.fundMap[g]; if (f && (!f.bma || w.day - f.bma[1] >= 126)) f.bma = [w.benchAuto(f, true), w.day]; } return ad0.apply(this, arguments); };
  GP.setFundBench = function (gid, g) {
    const a = this.p.am, d = a && a.fd && a.fd[gid]; if (!d) return { ok: false, msg: 'Prodotto non trovato' };
    if (g === null || g === undefined || g === '' || +g === 0) { delete d.bm; return { ok: true }; }
    if (!this.w.benchInfo(+g)) return { ok: false, msg: 'Indice non valido' };
    d.bm = +g; return { ok: true };
  };
  /* coerenza tra fondo e indice (0-1): sovrapposizione dei pesi con un indice; quota azionaria per «azioni mondo»; quota obbligazionaria per le obbligazioni */
  W.benchFit = function (f, bg) {
    if (!f) return 0; const sh = c => { let s = 0; f.mem.forEach((m, i) => { if (M.cls(m) === c) s += f.w[i]; }); return s; };
    if (bg === this.E_WORLD) return Math.min(1, sh('s') + .5 * sh('e'));
    if (bg === this.E_BOND) return Math.min(1, sh('b') + .5 * sh('e') * 0);
    const fi = this.fundMap[bg]; if (!fi) return 0; const wf = new Map(); f.mem.forEach((m, i) => wf.set(m, f.w[i])); let ov = 0; for (let i = 0; i < fi.mem.length; i++) { const a = wf.get(fi.mem[i]); if (a) ov += Math.min(a, fi.w[i]); } return Math.min(1, ov / .6);
  };
  /* il giudizio dei clienti (da v3.36, ext 48): chi insegue il rendimento confronta il fondo con il suo indice, non più sempre con le azioni mondo.
     Un indice poco coerente con il fondo, scelto dal giocatore, rende meno credibile il sorpasso (peso 40-100%). */
  GP.bmRef = function (g) { if (this.st.ext < 48) return this.hmRef(); const b = this.fundBench(g), r = b ? this.hmLag(b.g) : null; return r === null ? this.hmRef() : r; };
  GP.bmAdj = function (g, ex) { if (this.st.ext < 48 || !(ex > 0)) return 1; const b = this.fundBench(g); if (!b || b.auto) return 1; return .4 + .6 * this.w.benchFit(this.w.fundMap[g], b.g); };
  const cf0 = GP.createFund;
  GP.createFund = function (spec) {
    const r = cf0.apply(this, arguments);
    if (r && r.ok && r.gid !== undefined && spec && +spec.bm > 0) this.setFundBench(r.gid, +spec.bm);
    return r;
  };

  /* gestori concorrenti: benchmark = miscela di riferimenti dichiarata dalla strategia (stessi pesi usati nel calcolo del loro rendimento relativo, src 24) */
  M.RIVBM = { pru: [.25, .62, .05], bal: [.5, .38, .05], agg: [.85, .08, .04], pas: [.6, .3, .05] };
  GP.amRivBench = function (R) {
    const m = M.RIVBM[R.st]; if (!m) return null; const w = this.w, g = k => this.advGid(k);
    const parts = [[m[0], 'azioni mondo'], [m[1], 'obbligazioni governative'], [m[2], 'oro']].filter(x => x[0] > 0);
    return { parts, cash: Math.max(0, 1 - m[0] - m[1] - m[2]) };
  };
})();
