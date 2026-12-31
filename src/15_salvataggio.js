/* ================= salvataggio ================= */
const rd = (x, n) => { const k = Math.pow(10, n || 4); return Math.round(x * k) / k; };
GP.serialize = function () {
  const w = this.w, p = this.p; const uf = [];
  const saveSeries = g => { const s = w.series(g, M.L); const t0 = w.day - s.v.length + 1; return { s: t0, v: s.v.map(x => x ? +x.toPrecision(15) : 0), px: w.PX[g], ti: w.TI[g] }; /* prezzo e indice esatti (la serie è in precisione ridotta): il gioco ricaricato prosegue identico */ /* cifre significative: i valori piccoli (quota da 1 €, cripto a prezzo minuscolo) non si perdono */ };
  for (const f of w.funds) if (f.owner === 'player') uf.push({ gid: f.gid, kind: f.kind, name: f.name, tk: f.tk, ter: f.ter, rule: f.rule, desc: f.desc, mem: f.mem, w: Array.from(f.w), cashW: f.cashW, born: f.born, stars: f.stars, perf: f.perf || 0, manual: !!f.manual, alpha: f.alpha, closed: !!f.closed, riskT: f.riskT, repl: f.repl, tix: f.tix, cp: f.cp, cpHit: f.cpHit, cpLoss: f.cpLoss, cpSt: f.cpSt, orph: f.orph || 0, orphFirm: f.orphFirm, prod: f.prod, ent: f.ent, blk: f.blk, sm: f.sm, gfl: f.gfl, gar: f.gar, terD: f.terD, lev: f.lev || 0, mon: f.mon || undefined, bma: f.bma, rt: f._shs === undefined && f.starsW === undefined ? undefined : [f._shs, f._rt || 0, f.starsW], ser: saveSeries(f.gid) });
  const lst = p.companies.filter(c => c.listed).concat((p.hold || []).filter(h => h.listed)).map(c => ({ gid: c.gid, tk: w.A[c.gid].tk, ser: saveSeries(c.gid) }));
  const pc = JSON.parse(JSON.stringify(p, (k, v) => (k === 'm' ? undefined : v)));
  if (pc.bank) { delete pc.bank.eq; }
  return JSON.stringify({ v: 15, st: this.st, day: w.day, p: pc, uf, lst, rs: this.rng.s, xo: w.extra.filter(e => e.gid !== undefined).map(e => e.gid), over: this.over, log: this.log.slice(0, 60) });
};
/* rimette i passi giornalieri di fondi, società e cripto del giocatore nell'ordine in cui erano stati creati (conta se un fondo ne contiene un altro) */
GP.xoFix = function (xo) {
  if (!xo || !xo.length) return; const ex = this.w.extra, pos = new Map(); xo.forEach((g, i) => { if (!pos.has(g)) pos.set(g, []); pos.get(g).push(i); });
  const idx = [], cnt = new Map(), kv = []; ex.forEach((e, i) => { if (e.gid !== undefined && pos.has(e.gid)) { const q = pos.get(e.gid), c = cnt.get(e.gid) || 0; cnt.set(e.gid, c + 1); idx.push(i); kv.push({ e, k: q[Math.min(c, q.length - 1)] }); } });
  kv.sort((a, b) => a.k - b.k); idx.forEach((i, j) => { ex[i] = kv[j].e; });
};
M.Game.loadBegin = function (json) {
  const o = typeof json === 'string' ? JSON.parse(json) : json; if (o.v !== 14 && o.v !== 15) throw new Error('salvataggio di una versione precedente');
  if (o.st && o.st.ext === undefined) { // salvataggio senza marcatore: dedurre se usa gli strumenti dell'ultimo ampliamento
    let ext = 1; try { const w1 = new M.World(o.st.seed, o.st.level, o.st.scen, 1), tk1 = new Set(w1.funds.map(f => f.tk)), nw = new M.World(o.st.seed, o.st.level, o.st.scen, 2), add = new Set(nw.funds.filter(f => !tk1.has(f.tk)).map(f => f.gid)); const txt = typeof json === 'string' ? json : JSON.stringify(o.p); const re = /"(\d{3,5})":|"g":(\d{3,5})/g; let m; while ((m = re.exec(txt))) { if (add.has(+(m[1] || m[2]))) { ext = 2; break; } } } catch (e) { ext = 1; }
    o.st.ext = ext;
  } const G = new M.Game(o.st, true); const w = G.w;
  return { o, G, w, wm: (o.p && o.p.wmods) || [], ix0: w.PX[w.E_WORLD] /* mondo al giorno 0: serve ai salvataggi senza p.ix0 */ };
};
M.Game.loadFinish = function (c) {
  const { o, G, w } = c; if (w.fundEv) w.fundEv.length = 0;
  G.p = o.p; if (!(G.p.ix0 > 0) && c.ix0 > 0) G.p.ix0 = c.ix0; G.p.opts = G.p.opts || []; G.p.futs = G.p.futs || []; G.p.did = G.p.did || 1; G.corpInit(); G.rng.s = o.rs; G.over = !!o.over; G.log = o.log || [];
  const restoreSeries = (g, ser) => { for (let i = 0; i < ser.v.length; i++) { const t = ser.s + i; w.H[g * M.L + (t % M.L)] = ser.v[i]; } w.PX[g] = ser.px > 0 ? ser.px : ser.v[ser.v.length - 1]; w.TI[g] = ser.ti > 0 ? ser.ti : w.PX[g]; };
  for (const u of o.uf) {
    const f = w.mkFund(u.gid, { kind: u.kind, name: u.name, tk: u.tk, ter: u.ter, rule: u.rule, desc: u.desc, owner: 'player' });
    f.mem = u.mem; f.w = Float64Array.from(u.w); f.cashW = u.cashW; f.born = u.born; f.stars = u.stars; f.perf = u.perf; f.manual = !!u.manual; if (u.blk) f.blk = u.blk; f.alpha = u.alpha; f.closed = u.closed; if (u.riskT !== undefined && u.riskT !== null) f.riskT = u.riskT; f.ter = Math.max(f.ter, G.terMin(f.kind, u.prod === 'etf' ? 'etf' : u.prod, u.repl, 0, u.mon)); if (u.mon) f.mon = 1; if (u.bma) f.bma = u.bma; if (u.rt) { /* media mobile del rating: senza, dopo un ricaricamento le stelle ripartivano da un altro punto */ if (typeof u.rt[0] === 'number') f._shs = u.rt[0]; if (u.rt[1]) f._rt = u.rt[1]; if (u.rt[2]) f.starsW = u.rt[2]; } if (u.repl) { f.repl = u.repl; f.tix = u.tix; f.cp = u.cp; f.cpHit = u.cpHit; f.cpLoss = u.cpLoss; f.cpSt = u.cpSt; } if (u.orph) { f.orph = 1; f.orphFirm = u.orphFirm; } if (u.prod) { f.prod = u.prod; f.ent = u.ent; } if (u.sm !== undefined) f.sm = u.sm; if (u.gfl !== undefined) f.gfl = u.gfl; if (u.gar) f.gar = u.gar; if (u.terD !== undefined) f.terD = u.terD; if (u.lev) f.lev = u.lev; restoreSeries(u.gid, u.ser);
    if (u.closed) { const i = w.funds.indexOf(f); if (i >= 0) w.funds.splice(i, 1); w.A[u.gid].closed = true; }
    else { const gid = u.gid; w.extra.push({ gid, step(wd) { const ff = wd.fundMap[gid]; if (!ff || ff.closed) return; wd.stepFund(ff); if (!ff.manual && wd.day > ff.born && (wd.day - ff.born) % 63 === 0) wd.rebalance(ff); } }); }
  }
  for (const l of o.lst) { const c = G.p.companies.find(x => x.gid === l.gid) || (G.p.hold || []).find(x => x.gid === l.gid); if (c) { G.regListed(c, l.tk, 1); restoreSeries(l.gid, l.ser); } }
  if (G.p.bank) { const b = G.p.bank; b.eq = function () { return this.cash + this.mort + this.corp + this.cons + this.secs - this.dep; }; }
  for (const c of G.p.companies) { const e = c.ebA; G.refreshCompany(c); if (isFinite(e) && e !== null) c.ebA = e; } /* il valore resta quello salvato: riaprire non deve cambiare la partita */
  G.xoFix(o.xo);
  return G;
};
M.Game.load = function (json, onProgress) { const c = M.Game.loadBegin(json); for (let d = 0; d < c.o.day; d++) { c.w.step(); M.applyWmods(c.w, c.wm); } return M.Game.loadFinish(c); };
/* caricamento a blocchi: l'interfaccia resta viva e mostra avanzamento e tempo stimato */
/* opt.foto: fotografia del mercato da cui ripartire; opt.base(mondo, dati, giorno di partenza): chiamata quando il mercato è pronto e non contiene ancora le cose del giocatore */
M.Game.loadAsync = async function (json, onProgress, opt) {
  let c = M.Game.loadBegin(json), d = 0; const N = c.o.day, f = opt && opt.foto; if (f && M.fotoOk(f.m, c.o)) try { d = M.fotoApply(c.w, f); } catch (e) { c = M.Game.loadBegin(json); d = 0; }
  const d0 = d, t0 = Date.now();
  while (d < N) { const e = Math.min(N, d + 12); for (; d < e; d++) { c.w.step(); M.applyWmods(c.w, c.wm); } if (onProgress) onProgress((d - d0) / (N - d0), Date.now() - t0); await new Promise(r => setTimeout(r, 0)); }
  if (opt && opt.base) try { opt.base(c.w, c.o, d0); } catch (e) { }
  return M.Game.loadFinish(c);
};

