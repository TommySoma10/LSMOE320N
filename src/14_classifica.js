/* ================= classifica ================= */
GP.leaderboard = function () {
  const rows = this.w.rivals.map(R => { const nw = this.w.rivalValue(R); return { id: R.id, name: R.name, arch: R.arch, nw, ret: nw / R.nw0 - 1, mood: R.mood }; });
  const t = this.nw().total; rows.push({ me: true, name: this.st.name || 'Tu', arch: 'me', nw: t, ret: t / this.p.nw0 - 1 });
  rows.sort((a, b) => b.ret - a.ret); rows.forEach((r, i) => { r.rank = i + 1; }); const mi = rows.findIndex(r => r.me); if (mi > 0) rows[mi - 1].nem = true; return rows;
};
/* rendimento dell'indice mondiale dall'inizio della partita (l'indice non parte da 100: il livello iniziale è in p.ix0) */
GP.benchmark = function () { const b0 = this.p.ix0 > 0 ? this.p.ix0 : 100; return this.w.PX[this.w.E_WORLD] / b0 - 1; };

