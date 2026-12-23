/* ============ Mercato Vivo — società in perdita, crisi, fallimenti e nuove quotazioni (v3.40, ext 51) ============
   Prima ogni società quotata era sempre in utile e quasi nessuna usciva dalla Borsa.
   - epn = utile normale per azione: è l'àncora del prezzo (come prima lo era eps). eps = utile dichiarato = epn × redditività: può essere negativo.
   - la redditività (pf) ha una parte strutturale (pfM: biotech, software e rinnovabili giovani bruciano cassa) e una ciclica (pfZ), e cambia solo alle trimestrali.
   - una crisi aziendale abbassa la redditività; dopo quattro trimestri in rosso la società può cercare un accordo coi creditori: poi si salva o fallisce.
   - le piccole società oscillano di più (ivx); ogni anno alcune società nuove si quotano, usando i posti riservati di ogni borsa.
   Le scelte nascono da hash del seme (M.hn, M.hu): il risultato è lo stesso a ogni ricaricamento. Con ext < 51 niente di questo file viene usato. */
(function () {
  const W = M.World.prototype, clp = M.clamp;
  /* quanto un micro-settore tende a essere in perdita (1 = media) */
  const LOSS = { '2,1': 4.2, '0,2': 1.7, '0,3': 1.1, '0,0': 1, '0,1': .8, '3,3': 2.2, '3,2': 1.5, '3,0': .5, '3,1': .7, '2,0': .8, '2,2': .7, '2,3': 1.1, '1,0': .25, '1,1': .7, '1,2': .3, '1,3': .5, '4,3': 1.3, '4,0': 1, '4,1': 1, '4,2': .7, '7,2': 1.4, '10,1': 1.2 };
  const LS = { 0: 1, 1: .5, 2: 1, 3: 1, 4: 1, 5: .45, 6: .7, 7: .9, 8: .3, 9: .7, 10: .7 }; /* per gli altri micro-settori: valore del settore */
  W.profK = function (i) { const k = LOSS[this.sec[i] + ',' + this.sub[i]]; return k === undefined ? LS[this.sec[i]] : k; };
  /* dimensione rispetto al mercato: 0 = mediana, positivo = piccola, negativo = grande */
  W.profSize = function (i) { return clp(Math.log(this.pfCap / Math.max(1, this.capM(i))) / 1.35, -1.6, 2); };
  W.profInit = function () {
    const N = M.NS, s = this.seed; this.epn = Float64Array.from(this.eps); this.pfM = new Float64Array(N); this.pfZ = new Float64Array(N); this.pfS = new Float64Array(N); this.ivx = new Float64Array(N).fill(1); this.lq = new Uint8Array(N); this.dst = new Uint8Array(N);
    const caps = []; for (let i = 0; i < N; i++) caps.push(this.capM(i)); caps.sort((a, b) => a - b); this.pfCap = caps[N >> 1];
    for (let i = 0; i < N; i++) {
      const z = this.profSize(i), k = this.profK(i), u = M.hu(s ^ 0xB41, i, 1), ps = Math.min(.72, (.045 + .15 * Math.max(0, z + .5)) * k);
      this.pfS[i] = clp((.24 + .09 * Math.max(0, z)) * (.75 + .35 * Math.min(k, 2)), .12, .55);
      this.pfM[i] = u < ps ? .1 - 1.5 * M.hu(s ^ 0xB42, i, 2) : 1; this.pfZ[i] = M.hn(s ^ 0xB43, i, 3);
      this.ivx[i] = clp((1.1 + .33 * Math.max(0, z)) * Math.exp(.14 * M.hn(s ^ 0xB44, i, 4)), .85, 2.3);
      this.profSet(i); this.lq[i] = this.eps[i] > 0 ? 0 : 1 + Math.floor(3 * M.hu(s ^ 0xB45, i, 5));
    }
  };
  W.profSet = function (i) { let pf = clp(this.pfM[i] + this.pfS[i] * this.pfZ[i] - (this.reg === 2 ? .1 : 0), -3, 2); if (Math.abs(pf) < .07) pf = pf < 0 ? -.07 : .07; this.eps[i] = this.epn[i] * pf; return pf; };
  W.profSpin = function (i, c, fv, kk) { this.epn[c] = this.epn[i] * fv / kk; for (const nm of ['pfM', 'pfZ', 'pfS', 'ivx', 'lq']) this[nm][c] = this[nm][i]; this.dst[c] = 0; };
  const pick = (L, u) => L[Math.floor(u * L.length) % L.length];
  /* trimestrale: aggiorna la redditività e restituisce l'effetto in più sul prezzo (oltre alla sorpresa sugli utili) */
  W.profQ = function (i, q, sur) {
    const s = this.seed, u = k => M.hu(s ^ (0xC100 + k), i, q), z = this.profSize(i), k = this.profK(i), was = this.eps[i] > 0, nm = this.A[i].name; let j = 0;
    const show = this.capM(i) > 5000 || (i + q) % 6 === 0;
    if (this.dst[i] === 2) { this.dst[i] = 0; this.pfM[i] = Math.max(this.pfM[i], .7); }
    this.pfZ[i] = .8 * this.pfZ[i] + .6 * (.6 * sur / .035 + .8 * M.hn(s ^ 0xB46, i, q)); this.pfM[i] += .028 * (1 - this.pfM[i]);
    if (u(1) < (.0035 + .0095 * Math.max(0, z + .3)) * k * (this.reg === 2 ? 2 : 1)) { /* crisi aziendale */
      this.pfM[i] -= 1 + u(2); this.epn[i] *= .88; j -= .06 + .1 * u(3);
      if (show) this.addNews(nm + pick([': persi clienti importanti, conti in forte peggioramento', ' avvia una ristrutturazione: svalutazioni e tagli', ': costi fuori controllo, a rischio gli obiettivi dell\'anno', ' svaluta gli investimenti e rivede il piano industriale'], u(4)), 'dn', i);
    }
    const pf = this.profSet(i), now = this.eps[i] > 0; this.lq[i] = now ? 0 : Math.min(200, this.lq[i] + 1);
    if (was && !now) { j -= .015 + .025 * u(5); if (show) this.addNews(nm + pick([' chiude il trimestre in perdita', ': conti in rosso, dividendo sospeso', ' passa in perdita: utile negativo nel trimestre'], u(6)), 'dn', i); }
    else if (!was && now) { j += .015 + .025 * u(5); if (show) this.addNews(nm + pick([' torna in utile', ': di nuovo in attivo dopo i trimestri in rosso', ' chiude il trimestre in attivo: torna l\'utile'], u(6)), 'up', i); }
    if (this.lq[i] >= 4 && pf < -.2 && !this.dst[i] && u(7) < .05 * clp(.3 + .5 * z, .04, 1.3) * (this.reg === 2 ? 1.6 : 1)) { /* crisi di liquidità: fallimento o salvataggio */
      const dead = u(8) < .62, e = dead ? { day: this.day + 12 + Math.floor(30 * u(9)), gid: i, kind: 'bankr', pct: -.97, dead: 1 } : { day: this.day + 12 + Math.floor(30 * u(9)), gid: i, kind: 'resc', pct: .1 + .16 * u(10) };
      this.dst[i] = dead ? 1 : 2; this.pushEv(e); this.maybeRumor(e, this.day); j -= .16 + .14 * u(11);
      this.addNews(nm + pick([' a corto di liquidità: trattativa con i creditori', ': il revisore ha dubbi sulla continuità aziendale', ' chiede tempo alle banche: rischio di insolvenza'], u(12)), 'dn', i);
    }
    return j;
  };
  /* nuove quotazioni: un posto riservato di una borsa diventa una società appena quotata */
  W.ipoStep = function (d) {
    const n = this.rng.poisson(.004 * M.NS / 252); if (!n || (this.sc && this.sc.lock)) return;
    for (let x = 0; x < n; x++) { const L = []; for (const e of M.EXCH) for (let k = e.s1 - (e.res || 0); k < e.s1; k++) if (this.res[k] === 1 && !this.alive[k]) L.push(k); if (L.length < 12) return; /* gli ultimi posti restano alle scissioni */ this.ipoNew(L[this.rng.i(L.length)], d); }
  };
  W.ipoNew = function (c, d) {
    const L = M.L, H = this.H, g = clp(this.PX[this.E_WORLD] / (this.pxw0 || 100), .5, 20), e = M.EXCH[this.exch[c]], u = k => M.hu(this.seed ^ 0xB47, c * 7 + k, d);
    this.shares[c] *= g * (.5 + .6 * u(1)); const P = clp(this.epn[c] * this.peT[c] * this.vf * (.9 + .25 * u(2)), 1.2, 900); this.PX[c] = P; this.profSet(c);
    this.TI[c] = 100; this.TR[c] = 0; this.DIV[c] = 0; this.pend[c] = 0; this.pdiv[c] = 0; for (let t = 0; t < L; t++) H[c * L + t] = NaN; H[c * L + (d % L)] = P;
    this.alive[c] = 1; this.res[c] = 2; this._c = null; (this.ipos = this.ipos || []).push({ g: c, d }); if (this.ipos.length > 60) this.ipos.shift();
    this.addNews(this.A[c].name + ' debutta in Borsa a ' + e.city + ': collocamento a ' + M.f.px(P) + ' per azione, vale ' + M.f.big(this.capM(c) * 1e6), 'up', c);
  };
})();
