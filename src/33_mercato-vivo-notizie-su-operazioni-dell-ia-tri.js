/* ============ Mercato Vivo — notizie su operazioni dell'IA, trimestrali, dividendi, cambi, voci ============ */
(function () {
  const GP = M.Game.prototype, hu = M.hu, clp = (v, a, b) => Math.max(a, Math.min(b, v));
  GP.pNews = function (text, tone, gid, imp, cat) {
    const p = this.p, w = this.w, a = p.mnews = p.mnews || [];
    a.unshift({ day: w.day, text, tone: tone || 'mid', gid: gid === undefined ? -1 : gid, imp: imp || 2, ex: gid >= 0 && gid < M.NS ? w.exch[gid] : -1, cat: cat || 'o' }); if (a.length > 400) a.length = 300;
  };
  GP.pNewsLater = function (text, tone, gid, imp, cat) { (this.p.nq = this.p.nq || []).push({ d: this.w.day + 1, text, tone, gid, imp, cat }); };
  GP.allNews = function () { const A = this.w.news, B = (this.p && this.p.mnews) || []; if (!B.length) return A; const out = []; let i = 0, j = 0; while (i < A.length || j < B.length) { if (j >= B.length || (i < A.length && A[i].day >= B[j].day)) out.push(A[i++]); else out.push(B[j++]); } return out; };
  const impOf = (w, g) => { if (g < 0 || g >= M.NS) return 2; const c = w.capM(g); return c > 40000 ? 3 : c > 5000 ? 2 : 1; };
  const nm = (G, g) => G.nameOf(g);
  const KT = { acq: 'l\'acquisto di', fus: 'la fusione con', ost: 'un\'OPA ostile su' };

  /* operazioni dell'IA: annuncio ed esito */
  const md0 = GP.mnaDay;
  GP.mnaDay = function () {
    md0.call(this); const S = this.p.mna; if (!S) return; const w = this.w;
    for (const x of S.deals) if (!x.nws) { x.nws = 1; const pr = Math.round(x.prem * 100); this.pNewsLater(nm(this, x.acq) + ' annuncia ' + (x.kind === 'ost' ? 'un\'OPA ostile su ' : x.kind === 'fus' ? 'la fusione con ' : 'l\'acquisto di ') + nm(this, x.tgt) + ' con un premio del ' + pr + '%', 'mid', x.tgt, Math.max(impOf(w, x.acq), impOf(w, x.tgt))); }
    for (const x of S.hist) if (!x.nwr) { x.nwr = 1; if (x.st === 'done' || x.ok) { this.pNewsLater(nm(this, x.acq) + ' completa ' + (x.kind === 'fus' ? 'la fusione con ' : 'l\'acquisto di ') + nm(this, x.tgt) + (x.fe ? ' · utile per azione ' + (x.fe >= 1 ? '+' : '') + (Math.round((x.fe - 1) * 1000) / 10) + '%' : ''), 'up', x.tgt, Math.max(impOf(w, x.acq), impOf(w, x.tgt))); } else this.pNewsLater(nm(this, x.acq) + ' rinuncia a ' + nm(this, x.tgt) + (x.kind === 'ost' ? ': il cda respinge l\'OPA' : ': operazione bloccata'), 'dn', x.tgt, Math.max(impOf(w, x.acq), impOf(w, x.tgt))); }
  };
  const cc0 = GP.mnaCeoChange;
  GP.mnaCeoChange = function (g, why) { cc0.call(this, g, why); const w = this.w; if (w.capM(g) > 15000) { const n = this.mnaCeo(g); this.pNews(nm(this, g) + ': nuovo amministratore delegato ' + n.n + (n.ct ? ' (' + n.ct + ')' : '') + (why ? ' · ' + why : ''), 'mid', g, impOf(w, g)); } };

  /* giornaliero: trimestrali, dividendi, cambi, voci */
  const ed0 = GP.entitiesDay;
  GP.entitiesDay = function () {
    ed0.call(this); const p = this.p, w = this.w, d = w.day, seed = this.st.seed;
    // code di notizie differite (smentite, ecc.)
    if (p.nq && p.nq.length) { const keep = []; for (const q of p.nq) { if (q.d <= d) { this.pNews(q.text, q.tone, q.gid, q.imp, q.cat); if (q.j) this.queueMod(q.gid, q.j); } else keep.push(q); } p.nq = keep; }
    // trimestrali
    if (d > 0 && d % 63 === 0) {
      const ord = w.capOrder().slice(0, 60), held = Object.keys(p.pos).map(Number).filter(g => g < M.NS && w.alive[g]), set = new Set(); let n = 0;
      for (const g of held.concat(ord)) { if (set.has(g)) continue; set.add(g); const hold = held.includes(g); if (!hold && hu(seed, g, d + 11) > .2) continue; if (n++ >= 14) break;
        const s = (hu(seed, g, d + 12) - .5) * .18, pc = Math.round(s * 1000) / 10; if (Math.abs(pc) < 1) continue;
        this.pNewsLater(nm(this, g) + ': utile trimestrale ' + (pc > 0 ? '+' : '') + pc + '% rispetto alle attese', pc > 0 ? 'up' : 'dn', g, impOf(w, g), 'u'); this.queueMod(g, clp(s * .55, -.06, .06)); }
    }
    // dividendi in arrivo (titoli posseduti e grandi società)
    if (d % 3 === 0) {
      const ord = w.capOrder().slice(0, 25), held = Object.keys(p.pos).map(Number).filter(g => g < M.NS && w.alive[g]), set = new Set(held.concat(ord));
      for (const g of set) if (w.pay[g] > .05 && w.exDiv(g, d + 3) && !(p.dvAnn && p.dvAnn[g] === d + 3)) { (p.dvAnn = p.dvAnn || {})[g] = d + 3; this.pNews(nm(this, g) + ': stacco del dividendo tra 3 giorni', 'mid', g, held.includes(g) ? 3 : impOf(w, g), 's'); }
    }
    // cambi: variazione mensile
    if (d % 21 === 0) {
      const pv = p.fxPrev = p.fxPrev || {}, mine = new Set(Object.keys(p.fxc || {}).map(Number)); for (const e of (p.companies || []).concat(p.hold || [])) if (e.cur !== undefined && e.cur !== null) mine.add(e.cur);
      for (let c = 0; c < M.NC; c++) { const f = w.fxL[c]; if (pv[c] > 0) { const r = f / pv[c] - 1, mineC = mine.has(c); if (Math.abs(r) > (mineC ? .035 : .07)) this.pNews(M.CUR[c].n + ': ' + (r > 0 ? '+' : '') + (Math.round(r * 1000) / 10) + '% sull\'euro nell\'ultimo mese' + (mineC ? ' · tocca il tuo conto o le tue società' : ''), r > 0 ? 'up' : 'dn', -1, mineC ? 3 : 2, 'k'); } pv[c] = f; }
    }
    // voci di acquisizione, a volte false
    if (d % 5 === 0 && hu(seed, d, 8811) < .22) {
      const ord = w.capOrder(), g = ord[Math.floor(hu(seed, d, 8812) * Math.min(ord.length, 900))], S = p.mna, busy = S && S.deals.some(x => x.tgt === g); if (g !== undefined && !busy && w.capM(g) > 600) {
        const true_ = hu(seed, d, 8813) > .45, a = ord[Math.floor(hu(seed, d, 8814) * Math.min(ord.length, 120))]; if (a !== g) {
          this.pNewsLater('Voci di mercato: ' + nm(this, a) + ' interessata a ' + nm(this, g), 'mid', g, impOf(w, g)); this.queueMod(g, .03);
          if (!true_) { (p.nq = p.nq || []).push({ d: d + 6 + Math.floor(hu(seed, d, 8815) * 6), text: nm(this, a) + ' smentisce l\'interesse per ' + nm(this, g), tone: 'dn', gid: g, imp: impOf(w, g), j: -.03 }); } } }
    }
  };

  const eu = v => { const a = Math.abs(v); return (v < 0 ? '-' : '') + (a >= 1e9 ? (a / 1e9).toFixed(2).replace('.', ',') + ' mld €' : a >= 1e6 ? (a / 1e6).toFixed(2).replace('.', ',') + ' mln €' : Math.round(a / 1000) + ' mila €'); };
  /* traguardi e riepilogo annuale */
  const AC = [
    ['nw1', 'Primo milione', G => G.nw().total >= 1e6], ['nw10', '10 milioni', G => G.nw().total >= 1e7], ['nw100', '100 milioni', G => G.nw().total >= 1e8], ['nw1b', 'Miliardario', G => G.nw().total >= 1e9],
    ['co', 'Prima società', G => (G.p.companies || []).length > 0], ['lst', 'Prima quotazione in borsa', G => (G.p.companies || []).some(c => c.gid !== undefined && c.gid !== null && c.gid >= 0)],
    ['hol', 'Prima holding', G => (G.p.hold || []).length > 0], ['mna', 'Prima acquisizione completata', G => Object.keys(G.p.ctl || {}).length > 0],
    ['fx', 'Primo conto in valuta', G => Object.keys(G.p.fxc || {}).some(k => G.p.fxc[k] > 0)], ['div', 'Dividendi incassati: 100.000 €', G => (G.p.divRecv || 0) >= 1e5], ['y10', '10 anni di gioco', G => G.w.day >= 2520]
  ];
  GP.achList = function () { const o = this.p.ach || {}; return AC.map(a => ({ k: a[0], n: a[1], d: o[a[0]] })); };
  const ed1 = GP.entitiesDay;
  GP.entitiesDay = function () {
    ed1.call(this); const p = this.p, d = this.w.day; if (d % 5 === 0 || d % 252 === 251) {
      const o = p.ach = p.ach || {}; for (const a of AC) if (o[a[0]] === undefined) { let ok = false; try { ok = a[2](this); } catch (e) { } if (ok) { o[a[0]] = d; this.pNews('Traguardo raggiunto: ' + a[1], 'up', -1, 3, 'o'); } }
    }
    if (d % 252 === 251 && d > 0) {
      const ys = p.ys = p.ys || [], n = this.nw().total, pv = ys.length ? ys[ys.length - 1] : null, y = Math.floor(d / 252) + 1, dv = p.divRecv || 0, nd = (p.mna && p.mna.n) || 0;
      const r = { y, nw: n, ret: pv && pv.nw > 0 ? n / pv.nw - 1 : null, div: pv ? dv - pv.dvc : dv, dvc: dv, ops: pv ? nd - pv.nd : nd, nd }; ys.push(r);
      this.pNews('Riepilogo anno ' + y + ': patrimonio ' + eu(n) + (r.ret !== null ? ' (' + (r.ret >= 0 ? '+' : '') + Math.round(r.ret * 1000) / 10 + '%)' : '') + ' · dividendi ' + eu(r.div), r.ret !== null && r.ret < 0 ? 'dn' : 'up', -1, 3, 'o');
    }
  };
})();

