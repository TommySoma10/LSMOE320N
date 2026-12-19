/* ============ Mercato Vivo — deleghe al team della società di gestione (ext 26) ============
   1. Ogni fondo attivo ha un gestore tra i tuoi dipendenti: la sua bravura sposta il rendimento (alfa), e chi ha troppi fondi rende meno.
   2. Puoi affidare la creazione di un fondo a un dipendente: dai le direttive (tipo, strategia, costo, pubblico, capitale), lui prepara la proposta
      in qualche giorno e tu la approvi o la rifiuti. Più è bravo, più la proposta è curata (costi, numero di titoli, scelta dei pesi).
   3. Ogni fondo ha un pubblico di riferimento (risparmiatori, consulenti, gestori, imprese): se il prodotto è adatto raccoglie di più, altrimenti meno. */
(function () {
  const GP = M.Game.prototype, clp = M.clamp, hu = M.hu;
  M.DG_STR = [['world', 'Azioni mondo'], ['sec', 'Un settore'], ['reg', 'Un\'area geografica'], ['div', 'Alti dividendi'], ['val', 'Value'], ['gro', 'Crescita'], ['mom', 'Momentum'], ['vol', 'Bassa volatilità'], ['small', 'Piccole società'], ['bond', 'Titoli di Stato'], ['cig', 'Obbligazioni societarie'], ['chy', 'High yield'], ['bmx', 'Obbligazionario globale'], ['cmd', 'Materie prime'], ['mix', 'Bilanciato 60/40']];
  M.DG_TG = { ind: 'Risparmiatori', adv: 'Consulenti e reti', mgr: 'Gestori e SGR', co: 'Imprese e tesorerie' };
  M.DG_COST = { l: 'Basso', m: 'Medio', h: 'Alto' };
  M.DG_PROD = { fc: 'Fondo comune', ul: 'Polizza unit-linked', gs: 'Gestione separata', fp: 'Fondo pensione', hdg: 'Hedge fund', peq: 'Private equity' };
  GP.dgOn = function () { return this.st.ext >= 26 && !!this.p.am && !this.p.am.emp; };
  const DGCAP = 3; M.DG_CAP = DGCAP;
  /* ---- 1. gestore di ogni fondo ---- */
  GP.dgMgrOf = function (g) { const a = this.p.am, i = a && a.fm ? a.fm[g] : undefined; return i === undefined || i < 0 || i >= a.staff ? -1 : i; };
  GP.dgLoad = function () { const a = this.p.am, c = {}; for (const g of a.funds) { const i = this.dgMgrOf(g); if (i >= 0) c[i] = (c[i] || 0) + 1; } return c; };
  GP.dgAuto = function (g) {
    const a = this.p.am, L = this.amRoster(), c = this.dgLoad(); let best = -1, bl = 1e9; L.forEach((p, i) => { const l = (c[i] || 0) + (p.role === 'Gestore' ? 0 : 1.5) - p.sk * .01; if (l < bl) { bl = l; best = i; } });
    a.fm = a.fm || {}; a.fm[g] = best; return best;
  };
  GP.dgEffect = function (g) { // effetto del gestore sul rendimento annuo, in punti
    const a = this.p.am, L = this.amRoster(), i = this.dgMgrOf(g); if (i < 0 || !L[i]) return -.9; const c = this.dgLoad(), p = L[i];
    return (p.sk - 3) * (p.role === 'Gestore' ? .55 : .38) - Math.max(0, (c[i] || 0) - DGCAP) * .5;
  };
  const sp0 = GP.amStaffPenalty;
  GP.amStaffPenalty = function () {
    sp0.call(this); if (!this.dgOn()) return; const a = this.p.am, L = this.amRoster(); a.fm = a.fm || {};
    for (const g of a.funds) if (this.dgMgrOf(g) < 0 && L.length) this.dgAuto(g);
    const an = L.filter(p => p.role !== 'Gestore'), anE = an.length ? (an.reduce((s, p) => s + p.sk, 0) / an.length - 3) * .25 : -.15;
    for (const g of a.funds) { const f = this.w.fundMap[g]; if (!f || f.kind !== 'm') continue; f.alpha = (f.alpha || 0) + this.dgEffect(g) + anE; }
  };
  const sw0 = GP.amSwap; GP.amSwap = function (i) { const r = sw0.call(this, i); if (r.ok && this.dgOn()) this.amStaffPenalty(); return r; };
  GP.dgSetMgr = function (g, i) {
    if (!this.dgOn()) return { ok: false, msg: 'Non disponibile' }; const a = this.p.am, L = this.amRoster(); if (!a.funds.includes(g)) return { ok: false, msg: 'Fondo non trovato' }; if (!L[i]) return { ok: false, msg: 'Persona non trovata' };
    a.fm = a.fm || {}; a.fm[g] = i; this.amStaffPenalty(); this.dirty = true; return { ok: true, msg: L[i].n + ' segue ora ' + this.w.fundMap[g].name };
  };
  /* ---- 2. pubblico di riferimento ---- */
  const FIT = { ind: { eq: 1.05, bond: 1, mix: 1.12, mon: .92, flx: 1.05, gld: .9 }, adv: { eq: 1.05, bond: 1, mix: 1.1, mon: .9, flx: 1.12, gld: 1 }, mgr: { eq: 1.1, bond: 1.08, mix: .95, mon: 1, flx: .9, gld: 1 }, co: { eq: .8, bond: 1.15, mix: .9, mon: 1.25, flx: .85, gld: .8 } };
  GP.dgFit = function (g, k) {
    const f = this.w.fundMap[g]; if (!f || !k) return 1; let cat = 'eq'; try { cat = (this.instFund(f) || {}).cat || 'eq'; } catch (e) { }
    let s = (FIT[k] || {})[cat] || 1; if (k === 'ind') { if (f.ter > 1.5) s -= .1; if (f.kind === 'e' && f.ter < .3) s += .05; } if (k === 'adv' && (f.stars || 3) >= 4) s += .08; if (k === 'mgr') { if (f.kind === 'e') s += .06; if (f.ter > 1.2) s -= .1; } if (k === 'co' && (f.prod === 'gs' || f.prod === 'fp')) s += .05;
    if (f.prod === 'hdg' || f.prod === 'peq') s *= { ind: .8, adv: 1, mgr: 1.08, co: .95 }[k]; return clp(s, .75, 1.3);
  };
  GP.dgSetTarget = function (g, k) { if (!this.dgOn()) return { ok: false, msg: 'Non disponibile' }; const a = this.p.am, d = a.fd[g]; if (!d) return { ok: false, msg: 'Fondo non trovato' }; if (k && !M.DG_TG[k]) return { ok: false, msg: 'Pubblico non valido' }; if (k) d.tg = k; else delete d.tg; this.dirty = true; return { ok: true }; };
  const ad0 = GP.amDay;
  GP.amDay = function () {
    const a = this.p.am; if (!a || !this.dgOn()) return ad0.call(this); const pre = {}; for (const g of a.funds) { const d = a.fd[g]; if (d && d.tg) pre[g] = d.flows || 0; }
    ad0.call(this); for (const g in pre) { const d = a.fd[g]; if (!d) continue; const dF = (d.flows || 0) - pre[g]; if (dF > 0) { const x = dF * (this.dgFit(+g, d.tg) - 1); d.aum = Math.max(0, d.aum + x); d.flows += x; } }
    this.dgDay();
  };
  const ss0 = GP.amSrcStep;
  GP.amSrcStep = function (pre) {
    const a = this.p.am; if (!a || !this.dgOn() || !a.funds.some(g => a.fd[g] && a.fd[g].tg)) return ss0.call(this, pre);
    const all = a.funds, keep = all.filter(g => !(a.fd[g] && a.fd[g].tg)), base = M.SRCSH;
    try { a.funds = keep; ss0.call(this, pre); for (const g of all) { const d = a.fd[g]; if (!d || !d.tg) continue; const tl = o => { const r = {}; let s = 0; for (const k in o) { r[k] = o[k] * (k === d.tg ? 1.7 : 1); s += r[k]; } for (const k in r) r[k] /= s; return r; }; M.SRCSH = { e: tl(base.e), m: tl(base.m) }; a.funds = [g]; ss0.call(this, pre); } }
    finally { M.SRCSH = base; a.funds = all; }
  };
  /* ---- 3. incarichi ---- */
  const live = t => t.st === 'work' || t.st === 'ready';
  GP.dgTasks = function () { const a = this.p.am; a.dgt = a.dgt || []; return a.dgt; };
  GP.dgDays = function (who) { const L = this.amRoster(), p = L[who]; if (!p) return 0; const an = L.filter((q, i) => i !== who && q.role !== 'Gestore').length; return Math.max(6, Math.round(26 - 3.5 * p.sk - an * 1.5)); };
  GP.dgNew = function (who, b) {
    if (!this.dgOn()) return { ok: false, msg: 'Non disponibile' }; const a = this.p.am, T = this.dgTasks(), L = this.amRoster(), p = L[who]; if (!p) return { ok: false, msg: 'Scegli un dipendente' };
    if (T.some(t => t.who === who && live(t))) return { ok: false, msg: p.n + ' ha già un incarico in corso' }; if (!M.DG_STR.some(x => x[0] === b.s)) return { ok: false, msg: 'Scegli una strategia' };
    const seed = Math.round((+b.seed || 0) / 1e4) * 1e4; if (!(seed >= 1e5)) return { ok: false, msg: 'Capitale iniziale minimo: 100.000 €' };
    if (a.funds.length + T.filter(live).length >= this.amLim().funds) return { ok: false, msg: 'Hai già raggiunto il numero massimo di prodotti (compresi quelli in preparazione)' };
    const id = (a.dgid = (a.dgid || 0) + 1), days = this.dgDays(who); T.push({ id, who, wn: p.n, sk: p.sk, b: { kind: b.kind === 'e' ? 'e' : 'm', prod: b.kind === 'e' ? 'etf' : (M.DG_PROD[b.prod] && (b.prod !== 'hdg' && b.prod !== 'peq' || this.st.ext >= 23) ? b.prod : 'fc'), s: b.s, sec: +b.sec || 0, reg: b.reg === undefined ? 2 : +b.reg, cost: M.DG_COST[b.cost] ? b.cost : 'm', tg: M.DG_TG[b.tg] ? b.tg : '', perf: [0, .1, .2].includes(+b.perf) ? +b.perf : 0, seed }, d0: this.w.day, due: this.w.day + days, st: 'work' });
    this.say(p.n + ' prende in carico il nuovo prodotto: la proposta sarà pronta tra circa ' + days + ' giorni di borsa', 'up'); this.dirty = true; return { ok: true, id, days };
  };
  GP.dgRule = function (b, n, wt) {
    const by = { div: 'div', val: 'val', gro: 'gro', mom: 'mom', vol: 'vol', small: 'small' };
    switch (b.s) { case 'world': return { u: 'all', n, by: 'cap', wt }; case 'sec': return { u: 'sec', v: b.sec, n, by: 'cap', wt }; case 'reg': return { u: 'reg', v: b.reg, n, by: 'cap', wt };
      case 'bond': return { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 10] }; case 'cig': return { cls: 'b', corp: 1, hy: 0 }; case 'chy': return { cls: 'b', corp: 1, hy: 1 };
      case 'bmx': return { mix: [{ w: .7, rule: { cls: 'b', ct: [0, 1, 2, 3, 4], tn: [5, 10] } }, { w: .3, rule: { cls: 'b', corp: 1, hy: 0 } }] }; case 'cmd': return { cls: 'c' };
      case 'mix': return { mix: [{ w: .6, rule: { u: 'all', n, by: 'cap', wt } }, { w: .4, rule: { cls: 'b', ct: [0, 1, 2, 3], tn: [5, 10] } }] }; default: return { u: 'all', n, by: by[b.s] || 'cap', wt }; }
  };
  GP.dgBuild = function (t) {
    const b = t.b, sd = this.st.seed + 9494, h = k => hu(sd, t.id * 37 + k, 1), q = (t.sk - 1) / 4, eqL = ['world', 'sec', 'reg', 'div', 'val', 'gro', 'mom', 'vol', 'small', 'mix'].includes(b.s);
    let n = 60, wt = 'cap'; if (eqL) { if (b.kind === 'e') n = t.sk >= 4 ? 100 : 60; else if (t.sk >= 4) n = 50 + Math.round(h(1) * 30); else if (t.sk === 3) n = 30 + Math.round(h(1) * 30); else n = h(1) < .5 ? 15 + Math.round(h(2) * 10) : 150 + Math.round(h(2) * 60); if (t.sk <= 2 && h(3) < .5) wt = 'eq'; if (['small', 'div', 'val', 'gro', 'mom', 'vol'].includes(b.s) && t.sk >= 4) wt = 'sqrt'; }
    const rg = b.kind === 'e' ? { l: [.08, .2], m: [.2, .4], h: [.4, .7] }[b.cost] : { l: [.6, .9], m: [.9, 1.4], h: [1.4, 1.9] }[b.cost], pos = clp(1 - q + (h(4) - .5) * .3, 0, 1);
    const ter = Math.round(Math.max(rg[0] + (rg[1] - rg[0]) * pos, this.terMin(b.kind, b.prod, b.kind === 'e' ? 'F' : undefined)) * 100) / 100;
    const lab = (M.DG_STR.find(x => x[0] === b.s) || [0, 'Fondo'])[1], sub = b.s === 'sec' ? (M.SECT[b.sec] || {}).n : b.s === 'reg' ? (M.REG[b.reg] || {}).n : '', base = (sub ? lab.replace(/^Un /, '') + ' ' + sub : lab).replace(/^Un'/, '').replace('area geografica', '').trim();
    const house = (this.p.am.name || '').split(/\s+/)[0] || 'Fondo'; let name = (base + (b.kind === 'e' ? ' ETF' : '')).replace(/\s+/g, ' ').trim(); if (name.length > 60) name = name.slice(0, 60);
    const L = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(); const w0 = name.split(' '); let tk0 = (L(w0[0]).slice(0, 3) + (w0[1] ? L(w0[1]).slice(0, 2) : L(house).slice(0, 2))).slice(0, 6), tk = tk0, k = 1; const pend = x => (this.p.am.dgt || []).some(y => y !== t && y.prop && y.prop.tk === x); while (this.tkTaken(tk) || pend(tk) || tk.length < 3) { tk = (tk0 + (k++)).slice(0, 8); if (tk.length < 3) tk = (tk + 'XYZ').slice(0, 3); if (k > 99) break; }
    const nt = t.sk >= 4 ? 'Proposta curata: costi tra i più bassi della fascia scelta e portafoglio ben rifinito.' : t.sk === 3 ? 'Proposta nella norma: costi a metà fascia, portafoglio standard.' : 'Proposta approssimativa: costi vicini al massimo della fascia' + (eqL && b.kind === 'm' ? (n < 40 ? ' e portafoglio molto concentrato.' : n > 120 ? ' e troppi titoli: rischia di somigliare a un indice.' : '.') : '.') + ' Valuta se rifiutarla o chiedere un altro.';
    return { kind: b.kind, prod: b.prod, name: name.charAt(0).toUpperCase() + name.slice(1), tk, ter, perf: b.kind === 'm' ? b.perf : 0, seed: b.seed, rule: this.dgRule(b, n, wt), n: eqL ? n : null, wt, tg: b.tg, note: nt };
  };
  GP.dgDay = function () {
    const a = this.p.am, T = a.dgt; if (!T || !T.length) return; const L = this.amRoster();
    for (const t of T) {
      if (!live(t)) continue; const p = L[t.who]; if (!p || p.n !== t.wn) { t.st = 'rej'; t.why = 'dipendente sostituito'; this.say('L\'incarico per ' + t.wn + ' è annullato: la persona non è più nel team', 'dn'); continue; }
      if (t.st === 'work' && this.w.day >= t.due) { t.prop = this.dgBuild(t); t.st = 'ready'; this.say(t.wn + ' ha preparato la proposta: ' + t.prop.name + '. Aprila dal team per approvarla o rifiutarla', 'up'); }
    }
    while (T.length > 12) { const i = T.findIndex(t => !live(t)); if (i < 0) break; T.splice(i, 1); }
  };
  GP.dgApprove = function (id) {
    const a = this.p.am, t = this.dgTasks().find(x => x.id === id && x.st === 'ready'); if (!t) return { ok: false, msg: 'Proposta non trovata' }; const P = t.prop;
    const r = this.createFund({ kind: P.kind, prod: P.prod, name: P.name, tk: P.tk, ter: P.ter, perf: P.perf, seed: P.seed, rule: P.rule }); if (!r.ok) return r;
    a.fm = a.fm || {}; a.fm[r.gid] = t.who; if (P.tg && a.fd[r.gid]) a.fd[r.gid].tg = P.tg; this.amStaffPenalty(); t.st = 'done'; t.gid = r.gid; this.dirty = true; return { ok: true, gid: r.gid, msg: P.name + ' è stato lanciato: lo segue ' + t.wn };
  };
  GP.dgReject = function (id) { const t = this.dgTasks().find(x => x.id === id && live(x)); if (!t) return { ok: false, msg: 'Incarico non trovato' }; t.st = 'rej'; t.why = 'rifiutata'; this.dirty = true; return { ok: true, msg: 'Proposta rifiutata: ' + t.wn + ' è di nuovo libero' }; };
})();

