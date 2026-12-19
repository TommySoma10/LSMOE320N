/* ============ Mercato Vivo — filtro per nazione su fondi ed ETF ============
   L'esposizione per nazione si calcola dai titoli e dalle obbligazioni in portafoglio. Il filtro mostra i prodotti con almeno il 75% in quella nazione. */
(function () {
  const GP = M.Game.prototype, LIM = .75;
  M.geoList = () => [...new Set(M.EXCH.map(e => e.ct))].sort((a, b) => a.localeCompare(b, 'it')); M.GEO_LIST = M.geoList();
  GP.fundGeo = function (g) {
    const w = this.w, f = w.fundMap[g]; if (!f || !f.mem || !f.mem.length) return null; const b = (w.day / 64) | 0, c = f._geo; if (c && c.b === b && c.n === f.mem.length) return c.m;
    const m = {}; let tot = 0; for (let j = 0; j < f.mem.length; j++) { const x = f.mem[j], wj = f.w ? f.w[j] : 0; if (!(wj > 0)) continue; let ct = null;
      if (x < M.NS) { const e = M.EXCH[w.exch[x]]; ct = e ? e.ct : null; } else if (M.cls(x) === 'b') { const bd = w._bmap ? w._bmap.get(x) : (w._bmap = new Map(w.bonds.map(y => [y.gid, y]))).get(x); if (bd) { if (bd.corp >= 0 && w.exch && bd.corp < M.NS && M.EXCH[w.exch[bd.corp]]) ct = M.EXCH[w.exch[bd.corp]].ct; else if (M.CT[bd.ct]) ct = M.CT[bd.ct].n; } }
      if (!ct) continue; m[ct] = (m[ct] || 0) + wj; tot += wj; }
    if (tot <= 0) { f._geo = { b, n: f.mem.length, m: null }; return null; } for (const k in m) m[k] /= tot; f._geo = { b, n: f.mem.length, m }; return m;
  };
  GP.geoOk = function (g, ct) { const m = this.fundGeo(g); return !!(m && (m[ct] || 0) >= LIM); };
  GP.geoTxt = function (g, ct) { const m = this.fundGeo(g); return m && m[ct] ? ct + ' ' + Math.round(m[ct] * 100) + '%' : ''; };
  const opts = [['', 'Tutte']].concat(M.geoList().map(c => [c, c]));
  for (const k of ['etf', 'fund']) if (M.ACF && M.ACF[k] && !M.ACF[k].some(x => x.k === 'f8')) M.ACF[k].push({ k: 'f8', n: 'Nazione (almeno 75%)', o: opts });
  const ac = GP.advCatalog;
  GP.advCatalog = function (cat, o) {
    const L = ac.call(this, cat, o); if (!o || typeof o !== 'object' || !o.f8 || (cat !== 'etf' && cat !== 'fund')) return L;
    const out = []; for (const x of L) { if (!this.geoOk(x.g, o.f8)) continue; x.sub = (this.geoTxt(x.g, o.f8) + ' · ' + x.sub); out.push(x); } return out;
  };
})();

