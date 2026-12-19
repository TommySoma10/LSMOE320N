/* ============ Mercato Vivo — Organico della società di gestione: persone con nome, bravura e stipendio ============ */
(function () {
  const GP = M.Game.prototype, hu = M.hu, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  GP.amPerson = function (i) {
    const a = this.p.am, rs = (a.rs && a.rs[i]) || 0, sd = ((this.st.seed || 7) * 53 + 9001 + (a.born || 0)) | 0, k = i * 17 + rs * 101, fem = hu(sd, k, 1) < .5, A = fem ? M.A_FM : M.A_MM;
    const u = hu(sd, k, 5), sk = u < .08 ? 5 : u < .3 ? 4 : u < .7 ? 3 : u < .92 ? 2 : 1;
    return { n: A[Math.floor(hu(sd, k, 2) * A.length)] + ' ' + M.A_LN[Math.floor(hu(sd, k, 3) * M.A_LN.length)], role: i % 5 < 2 ? 'Gestore' : 'Analista', sk, age: 27 + Math.floor(hu(sd, k, 7) * 30), sm: (a.sm && a.sm[i]) || 1 };
  };
  const fac = p => (.6 + .13 * p.sk) * p.sm;
  GP.amPay = function (p) { return Math.round(this.costK() * (this.w.ext >= 15 ? 3500 : 4500) * fac(p)); };
  GP.amRoster = function () { const a = this.p.am, L = []; if (!a) return L; for (let i = 0; i < a.staff; i++) L.push(this.amPerson(i)); return L; };
  GP.amStaffQ = function () { const L = this.amRoster(); return L.length ? L.reduce((s, p) => s + p.sk, 0) / L.length : 3; };
  const c0 = GP.amCost; GP.amCost = function () { const a = this.p.am; let adj = 0; for (let i = 0; i < a.staff; i++) adj += fac(this.amPerson(i)) - 1; return c0.call(this) + this.costK() * (this.w.ext >= 15 ? 3500 : 4500) * adj; };
  const s0 = GP.amScore; GP.amScore = function () { const a = this.p.am; if (!a) return 0; return clp(s0.call(this) + (this.amStaffQ() - 3) * 1.6, 0, 100); };
  GP.amSal = function (i, pct) { const a = this.p.am; if (!a || i >= a.staff) return { ok: false, msg: 'Persona non trovata' }; a.sm = a.sm || []; const cur = a.sm[i] || 1, nv = Math.round(cur * (1 + pct) * 100) / 100; if (nv < .7 || nv > 2) return { ok: false, msg: 'Stipendio fuori dai limiti di mercato' }; a.sm[i] = nv; this.dirty = true; return { ok: true }; };
  GP.amSwap = function (i) {
    const a = this.p.am; if (!a || i >= a.staff) return { ok: false, msg: 'Persona non trovata' }; const p = this.amPerson(i), cost = this.amPay(p) * 3; if (a.cash < cost) return { ok: false, msg: 'Cassa insufficiente: servono ' + M.f.eur(cost) + ' di buonuscita e selezione' };
    a.cash -= cost; a.rs = a.rs || []; a.rs[i] = (a.rs[i] || 0) + 1; a.sm = a.sm || []; a.sm[i] = 1; this.dirty = true; return { ok: true, msg: p.n + ' sostituito/a. Il nuovo arrivo è ' + this.amPerson(i).n };
  };
})();

