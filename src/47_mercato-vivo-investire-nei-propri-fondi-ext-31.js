/* ============ Mercato Vivo — investire nei propri fondi (ext 31) ============
   Il tuo investimento è capitale proprio: non entra nel patrimonio gestito (soglie di crescita, rating, ricavi).
   Regole sui conflitti di interesse: detenzione minima di 6 mesi, finestra di blocco di 10 giorni dopo ogni modifica del fondo, comunicazione alla compliance di ogni operazione. */
(function () {
  const GP = M.Game.prototype; M.OWN_HOLD = 126; M.OWN_BLK = 10;
  GP.ownOn = function () { return this.st.ext >= 31 && !!this.p.am; };
  GP.ownIs = function (g) { const a = this.p.am; return !!(a && a.fd && a.fd[g] && a.funds.includes(g)); };
  GP.ownBlk = function (g, n) { if (!this.ownOn() || !this.ownIs(g)) return; const d = this.p.am.fd[g]; d.bo = Math.max(d.bo || 0, this.w.day + (n || M.OWN_BLK)); };
  GP.ownLog = function (g) { const a = this.p.am; return ((a.pers || []).filter(x => x.g === g)); };
  const o0 = GP.order;
  GP.order = function (g, qty, quiet) {
    if (!this.ownOn() || this._force || !this.ownIs(g)) return o0.call(this, g, qty, quiet);
    const a = this.p.am, d = a.fd[g], day = this.w.day; a.own = a.own || {}; const O = a.own[g] = a.own[g] || { t0: -1e9 }; const f = this.w.fundMap[g];
    if (d.bo && d.bo > day) return { ok: false, msg: 'Finestra di blocco: hai appena modificato ' + f.name + ', non puoi operare a titolo personale per altri ' + (d.bo - day) + ' giorni' };
    if (qty < 0) { const left = O.t0 + M.OWN_HOLD - day; if (left > 0) return { ok: false, msg: 'Detenzione minima di 6 mesi sui fondi che gestisci: ancora ' + Math.ceil(left) + ' giorni' }; }
    const r = o0.call(this, g, qty, quiet);
    if (r && r.ok) { if (qty > 0) O.t0 = day; a.pers = a.pers || []; a.pers.unshift({ d: day, g, s: qty > 0 ? 'b' : 's', v: Math.abs(r.val || 0) }); if (a.pers.length > 60) a.pers.length = 60; if (!quiet) this.say('Operazione sul tuo fondo ' + f.name + ' comunicata alla compliance (' + M.f.eur(Math.abs(r.val || 0)) + ')', 'mid'); }
    return r;
  };
  const cf = GP.createFund; GP.createFund = function (spec) { const r = cf.call(this, spec); if (r && r.ok) this.ownBlk(r.gid, M.OWN_BLK); return r; };
  const ew = GP.editFundWeights; GP.editFundWeights = function (gid) { const r = ew.apply(this, arguments); if (r && r.ok) this.ownBlk(gid, M.OWN_BLK); return r; };
  if (GP.rbApply) { const ra = GP.rbApply; GP.rbApply = function (g) { const r = ra.apply(this, arguments); this.ownBlk(g, M.OWN_BLK); return r; }; }
  GP.ownVal = function (g) { const x = this.p.pos[g]; return x ? x.q * this.w.PX[g] : 0; };
})();

