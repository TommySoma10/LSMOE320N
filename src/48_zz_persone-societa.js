/* ============ Mercato Vivo — persone e organizzazione delle società (v3.36, ext 48) ============
   Stato nella società (salvato con p): pay (politica salariale, 1 = mercato), trb (budget formazione, % della massa salariale),
   mor (clima 0-100), trn (competenze 0-100), lowm (mesi di clima molto basso). Nessun RNG: tutto è deterministico.
   - pagare sopra/sotto il mercato costa/risparmia e sposta il clima; il clima cambia produttività e ricambio del personale
   - il ricambio costa (selezione, affiancamento); la formazione costa ogni mese ma alza le competenze, lentamente
   - clima molto basso per due mesi di fila → sciopero di un mese
   - da ext 51 la formazione è una scelta vera: rende molto dove conta il sapere (tecnologia, sanità, finanza) e poco dove il lavoro è semplice,
     toglie ore al lavoro finché dura, e chi se ne va si porta via le competenze (con un ricambio alto rende meno)
   Con ext < 48 non cambia niente. A impostazioni neutre (mercato, niente formazione, clima 55) l'effetto sui conti è nullo. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, BASE_MOR = 55, BASE_TURN = .0155;
  GP.pplOn = function () { return this.st.ext >= 48; };
  GP.pplTrnT = function (trb) { return 100 * (1 - Math.exp(-trb / 1.5)); }; /* rendimenti decrescenti: il primo punto di formazione vale più del quarto */
  GP.pplTurn = function (mor) { return clp(.0155 + .0007 * (BASE_MOR - mor), .004, .06); };
  /* produttività massima ottenibile con competenze a 100, per settore (ext 51); prima era 5% per tutti */
  M.PPL_KN = { tec: .09, fin: .065, san: .08, ene: .035, cic: .02, dif: .018, ind: .045, mat: .026, uti: .028, imm: .015, tel: .045 };
  GP.pplKn = function (c) { return this.st.ext >= 51 ? M.PPL_KN[M.SECT[M.CTYPES[c.type].sec].k] : .05; };
  GP.pplKeep = function (turn) { return this.st.ext >= 51 ? clp(1 - 22 * (turn - BASE_TURN), .4, 1.15) : 1; }; /* competenze che restano in azienda */
  GP.pplTrnG = function (c) { return Math.min(100, this.pplTrnT(c.trb || 0) * this.pplKeep(this.pplTurn(c.mor === undefined ? BASE_MOR : c.mor))); };
  /* effetti sul conto economico: pm (produttività), sm (stipendi), extra (ricambio + formazione, al mese) */
  GP.pplFx = function (c) {
    if (!this.pplOn()) return null; const T = M.CTYPES[c.type], cpi = this.w.cpi, pay = c.pay || 1, mor = c.mor === undefined ? BASE_MOR : c.mor, trn = c.trn || 0, trb = c.trb || 0;
    const turn = this.pplTurn(mor), base = c.emp * T.sal * cpi * pay;
    return { pay, mor, trn, trb, turn, pm: (1 + .0035 * (mor - BASE_MOR)) * (1 + this.pplKn(c) * trn / 100) * (this.st.ext >= 51 ? 1 - .007 * trb : 1), sm: pay, extra: (turn - BASE_TURN) * base * .8 + trb / 100 * base };
  };
  /* clima di regime con le impostazioni date (serve al simulatore e al monthly) */
  GP.pplTarget = function (c, m) {
    const ceoq = c.ceo ? c.ceo.q : 50, pay = c.pay || 1, trb = c.trb || 0, util = m ? m.util : 0, over = 8 * Math.max(0, util - .9) / .1;
    return clp(55 + 110 * (pay - 1) + (this.st.ext >= 51 ? 3 : 8) * Math.min(trb, 3) / 3 + (ceoq - 50) / 10 - over - (m && m.net < 0 ? 5 : 0) - (c.ev && c.ev.wage > 0 ? 3 : 0), 5, 95);
  };
  const cm0 = GP.companyMonth;
  GP.companyMonth = function (c) {
    cm0.apply(this, arguments);
    if (!this.pplOn() || !this.p.companies.includes(c)) return;
    const m = c.m || this.companyMetrics(c); if (c.mor === undefined) c.mor = BASE_MOR; if (c.trn === undefined) c.trn = 0;
    c.mor = clp(c.mor + .18 * (this.pplTarget(c, m) - c.mor), 0, 100); c.trn = clp(c.trn + .1 * (this.pplTrnG(c) - c.trn), 0, 100);
    c.lowm = c.mor < 30 ? (c.lowm || 0) + 1 : 0;
    if (c.lowm >= 2 && !(c.ev && c.ev.strike > 0)) { c.ev.strike = 1; c.lastEv = 'Sciopero: il clima in azienda è troppo basso, capacità −20% per un mese'; }
  };
  GP.pplSet = function (c, k, v) {
    if (!this.pplOn()) return { ok: false, msg: 'Non disponibile in questa partita' };
    if (k === 'pay') { v = Math.round(v * 100) / 100; if (!(v >= .85 && v <= 1.3)) return { ok: false, msg: 'Politica salariale non valida' }; c.pay = v; }
    else if (k === 'trb') { v = +v; if (!(v >= 0 && v <= 5)) return { ok: false, msg: 'Budget di formazione non valido' }; c.trb = v; }
    else return { ok: false, msg: 'Leva sconosciuta' };
    this.refreshCompany(c); this.dirty = true; return { ok: true };
  };
  /* anteprima a regime (pura): cosa succede ai conti con politica salariale e formazione diverse */
  GP.pplWhatIf = function (c, ch) {
    const m0 = this.companyMetrics(c), c2 = Object.assign({}, c, ch || {}); const tgt = this.pplTarget(c2, m0); c2.mor = tgt; c2.trn = this.pplTrnG(c2);
    const m1 = this.companyMetrics(c2); return { m0, m1, mor0: c.mor === undefined ? BASE_MOR : c.mor, mor1: tgt, trn1: c2.trn, turn1: this.pplTurn(tgt) };
  };
})();
