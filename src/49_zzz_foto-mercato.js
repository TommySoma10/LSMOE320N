
/* ================= FOTOGRAFIA DEL MERCATO (v3.43) =================
   Riaprire una partita ricalcolava tutto il mercato dal primo giorno. Qui si copia lo stato del solo mercato (senza le cose del giocatore) a un certo giorno:
   chi carica riparte da lì e ricalcola solo i giorni rimasti. Il risultato è identico; se la fotografia manca, è di un'altra partita, di un altro motore
   o non corrisponde agli effetti sui prezzi salvati, non si usa e si ricalcola tutto come prima. */
M.LH = '@LH@'; /* impronta del motore, messa da build.py: con un motore diverso la fotografia non vale */
(function () {
  const PO = Object.prototype.toString, plain = new Set(['Object', 'Array', 'Map', 'Set']);
  M.fotoKey = st => JSON.stringify([M.LH, st.seed, st.level, st.scen || '', st.ext, st.sz === undefined ? null : st.sz, st.mev === undefined ? 1 : st.mev]);
  /* impronta degli effetti sui prezzi applicati fino al giorno d: distingue due partite nate uguali ma giocate in modo diverso */
  M.fotoMods = (mods, d) => { let h = 2166136261, n = 0; for (const m of mods || []) if (m.d <= d) { const s = m.d + ',' + m.g + ',' + m.j + ',' + m.e + ',' + m.s; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); n++; } return n + ':' + (h >>> 0); };
  /* copia pronta da salvare (riferimenti allo stato vivo: va clonata subito); null se c'è qualcosa che non si può copiare */
  M.fotoMake = function (w, st, mods) {
    const o = {}, R = [], seen = new Set(), q = []; for (const k of Object.keys(w)) if (k !== 'H') { o[k] = w[k]; q.push(w[k]); }
    while (q.length) {
      const x = q.pop(); if (typeof x === 'function') return null; if (x === null || typeof x !== 'object' || seen.has(x)) continue; seen.add(x); if (ArrayBuffer.isView(x)) continue;
      const P = Object.getPrototypeOf(x); if (P === M.Rng.prototype) { R.push(x); continue; } if (P !== null && !(P.constructor && plain.has(P.constructor.name) && plain.has(PO.call(x).slice(8, -1)))) return null;
      if (Array.isArray(x)) { x.forEach(y => { if (y !== null && typeof y === 'object' || typeof y === 'function') q.push(y); }); if (Object.keys(x).length === x.length) continue; }
      if (x instanceof Map) for (const [a, b] of x) q.push(a, b); else if (x instanceof Set) for (const a of x) q.push(a);
      for (const k in x) { const y = x[k]; if (y !== null && typeof y === 'object' || typeof y === 'function') q.push(y); }
    }
    /* storico: le righe che non cambiano mai (posti ancora vuoti) si riducono a un numero */
    const L = M.L, H = w.H, n = H.length / L, c = new Float32Array(n), rows = []; for (let g = 0; g < n; g++) { const a = g * L, v = H[a]; let i = 1; while (i < L && Object.is(H[a + i], v)) i++; if (i < L) rows.push(g); else c[g] = v; }
    const h = new Float32Array(rows.length * L); rows.forEach((g, i) => h.set(H.subarray(g * L, g * L + L), i * L));
    return { m: { k: M.fotoKey(st), d: w.day, w: M.fotoMods(mods, w.day) }, o, R, c, rows: Int32Array.from(rows), h, ref: [M.refV, M.refV64] };
  };
  /* questa fotografia va bene per questo salvataggio? */
  M.fotoOk = (m, o) => !!(m && o && m.d > 0 && m.d <= o.day && m.k === M.fotoKey(o.st) && m.w === M.fotoMods(o.p && o.p.wmods, m.d));
  /* mette lo stato fotografato dentro un mondo appena creato con gli stessi dati di partenza; restituisce il giorno raggiunto */
  M.fotoApply = function (w, f) {
    const L = M.L; if (f.c.length * L !== w.H.length || f.h.length !== f.rows.length * L || f.o.day !== f.m.d) throw new Error('fotografia non valida');
    for (const x of f.R) Object.setPrototypeOf(x, M.Rng.prototype); for (const k of Object.keys(w)) if (k !== 'H' && !(k in f.o)) delete w[k]; for (const k in f.o) w[k] = f.o[k];
    for (let g = 0; g < f.c.length; g++) w.H.fill(f.c[g], g * L, g * L + L); f.rows.forEach((g, i) => w.H.set(f.h.subarray(i * L, i * L + L), g * L));
    M.refV = f.ref[0]; M.refV64 = f.ref[1]; return w.day;
  };
  /* mercato puro di una partita al giorno richiesto, ripartendo dalla fotografia se c'è: serve a chi lavora in sottofondo */
  M.fotoAdvance = function (o, f) {
    let w = new M.Game(o.st, true).w; if (f && M.fotoOk(f.m, o)) try { M.fotoApply(w, f); } catch (e) { w = new M.Game(o.st, true).w; }
    const mods = o.p.wmods || []; while (w.day < o.day) { w.step(); M.applyWmods(w, mods); } return M.fotoMake(w, o.st, mods);
  };
})();
/*@@FINE-MOTORE@@*/
