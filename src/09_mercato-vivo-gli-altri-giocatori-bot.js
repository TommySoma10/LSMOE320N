/* ============ Mercato Vivo — gli altri giocatori (bot) ============ */
M.ARCH = {
  risp: { n: 'Risparmiatore', d: 'Versa e dimentica, ma nel panico a volte vende' }, mom: { n: 'Trader da social', d: 'Insegue i titoli che salgono e seguono la folla' },
  val: { n: 'Investitore value', d: 'Cerca titoli a sconto e dividendi, con pazienza' }, cry: { n: 'Cripto-appassionato', d: 'Tutto sulle criptovalute, nel bene e nel male' },
  obb: { n: 'Prudente', d: 'Obbligazioni, oro e pochi rischi' }, quant: { n: 'Gestore quant', d: 'Modelli statistici su momentum e rischio' },
  ins: { n: 'Insider', d: 'Conosce in anticipo notizie e utili. Può anche depistare' }, hf: { n: 'Hedge fund', d: 'Lungo sui forti, corto sui deboli, con la leva' },
  fnd: { n: 'Consulente di fondi', d: 'Compra i fondi con più stelle e segue le classifiche' }
};
M.LEVELS = [
  null,
  { n: 'Persone comuni', d: 'Ventidue risparmiatori e trader da social. Nessun insider.', mix: { risp: 5, mom: 6, val: 3, cry: 3, obb: 3, fnd: 2 }, ins: null },
  { n: 'Professionisti', d: 'Ventitré giocatori: gestori quant, un hedge fund e tre insider con informazioni limitate.', mix: { risp: 3, mom: 4, val: 3, cry: 2, obb: 2, quant: 3, hf: 1, fnd: 2, ins: 3 }, ins: { acc: .62, lead: 2, lev: 1.0, cov: .38, covE: .04 } },
  { n: 'Insider', d: 'Ventiquattro giocatori, sette dei quali insider che vedono le notizie con 3 giorni di anticipo.', mix: { risp: 2, mom: 3, val: 2, cry: 2, obb: 1, quant: 3, hf: 2, fnd: 2, ins: 7 }, ins: { acc: .72, lead: 3, lev: 1.3, cov: .42, covE: .05 } },
  { n: 'Élite', d: 'Venticinque giocatori: dieci insider con leva e 4 giorni di vantaggio, tre hedge fund, nessuna pietà.', mix: { risp: 1, mom: 3, val: 2, cry: 1, obb: 1, quant: 3, hf: 3, fnd: 1, ins: 10 }, ins: { acc: .80, lead: 4, lev: 1.3, cov: .46, covE: .05 } }
];
const RS = s => s.split('|');
M.ROSTER = {
  risp: ['Marco R.|34|Impiegato|Versa ogni mese sull\'ETF mondo e non apre quasi mai l\'app', 'Giulia T.|41|Insegnante|Prudente: odia le perdite e nel panico a volte vende tutto', 'Roberto V.|58|Artigiano|Vuole solo battere l\'inflazione', 'Elena S.|29|Infermiera|Ha iniziato con un corso online e fa tutto con calma', 'Giorgio P.|63|Pensionato|Obbligazioni e un po\' di azioni, dorme sereno'].map(RS),
  mom: ['Simone B.|23|Studente|Segue i consigli dei social e compra ciò che sale', 'Chiara L.|27|Influencer|Posta ogni operazione e ama i titoli del momento', 'Davide M.|31|Programmatore|Insegue il momentum con entusiasmo da neofita', 'Francesca D.|26|Barista|Entra tardi ed esce presto', 'Matteo G.|35|Commerciale|Se un titolo fa +10% lo compra senza pensarci', 'Alessia F.|22|Studentessa|Fa trading la sera dopo le lezioni', 'Nicola C.|38|Agente|Si crede un genio dopo tre guadagni di fila'].map(RS),
  val: ['Stefano A.|52|Commercialista|Compra solo ciò che costa poco rispetto agli utili', 'Laura N.|47|Docente di economia|Dividendi e pazienza', 'Fabio O.|60|Imprenditore|Società solide, bilanci chiari', 'Silvia E.|44|Notaia|Legge i bilanci a letto'].map(RS),
  cry: ['Luca X.|25|Sviluppatore|Crede nei token più che negli stati', 'Valentina H.|28|Grafica|Compra le cripto che salgono e vende quando calano', 'Paolo K.|33|Freelance|Tutto o niente sulle cripto', 'Elisa W.|30|Creator|Segue le mode digitali'].map(RS),
  obb: ['Andrea Q.|66|Pensionato|Solo titoli di Stato', 'Martina Z.|39|Dirigente|Preferisce dormire che guadagnare', 'Federica I.|55|Medico|Obbligazioni, oro e dividendi', 'Gianni U.|70|Ex bancario|Non si fida delle azioni', 'Anna Y.|49|Insegnante|Sicurezza prima di tutto'].map(RS),
  quant: ['Dr. Vega|40|Matematico|Modelli statistici su momentum e rischio', 'Aurora Q.|36|Fisica|Ottimizza il rapporto rendimento/rischio', 'Prof. Bianchi|50|Docente|Backtest su backtest', 'Sigma Capital|45|Gestore|Ruota 25 titoli ogni mese'].map(RS),
  hf: ['Hedge Sette|42|Gestore|Lungo sui forti, corto sui deboli', 'Corvo Capital|39|Gestore|Leva e disciplina', 'Nordic Alpha|44|Gestore|Cerca vantaggio nei divari'].map(RS),
  fnd: ['Consulenza Rossi|48|Consulente|Compra i fondi con più stelle', 'Marta D.|37|Consulente|Segue le classifiche dei fondi', 'Banca del Sole|55|Private banker|Allocazione nei migliori fondi gestiti'].map(RS),
  ins: ['La Talpa|—|Insider|Sa sempre qualcosa prima degli altri', 'Gola Profonda|—|Insider|Fonti in tutte le sale riunioni', 'Mister X|—|Insider|Nessuno sa chi sia', 'L\'Oracolo|—|Insider|Le sue previsioni sono troppo precise', 'Il Cassiere|—|Insider|Conosce i conti prima della stampa', 'L\'Ombra|—|Insider|Opera di notte, a volte depista', 'Lupo di Borsa|—|Insider|Preda senza pietà', 'Il Consigliere|—|Insider|Amico dei consigli di amministrazione', 'Lo Squalo|—|Insider|Sente l\'odore del sangue', 'Il Dottore|—|Insider|Ha sempre la diagnosi prima degli altri'].map(RS)
};
const TRAIT = { risp: [1, .5, .3], mom: [1.1, .25, .9], val: [1, .8, .2], cry: [1.2, .25, .9], obb: [.7, .6, .1], quant: [1, .95, 0], hf: [1.2, .9, .1], fnd: [1, .6, .3], ins: [1, .9, .2] };
const SOCIAL = { mom: 1, cry: 1, val: 1, risp: 1 };

W.initRivals = function () {
  const lv = M.LEVELS[this.level]; const r = new M.Rng(this.seed ^ 0x51ED270B); this.rivals = []; this.feed = []; let id = 0;
  const mix = Object.assign({}, lv.mix); if (this.sc && this.sc.noCrypto) { mix.mom += mix.cry || 0; delete mix.cry; }
  const order = ['risp', 'mom', 'val', 'cry', 'obb', 'quant', 'hf', 'fnd', 'ins']; const pools = {}; for (const a of order) pools[a] = r.shuffle(M.ROSTER[a].slice());
  for (const arch of order) for (let k = 0; k < (mix[arch] || 0); k++) {
    const ch = pools[arch][k % pools[arch].length]; const tr = TRAIT[arch]; const rr = new M.Rng(this.seed + 977 * (id + 1));
    const R = { id: id++, arch, name: ch[0], prof: { age: ch[1], job: ch[2], bio: ch[3], risk: +(tr[0] * (.85 + .3 * rr.u())).toFixed(2), disc: +M.clamp(tr[1] + .2 * (rr.u() - .5), .05, .98).toFixed(2), fomo: +M.clamp(tr[2] + .2 * (rr.u() - .5), 0, 1).toFixed(2) },
      cash: 100000, units: {}, nw: 100000, nw0: 100000, hist: [100000], period: arch === 'ins' ? 1 : arch === 'mom' || arch === 'cry' ? 5 : arch === 'quant' || arch === 'hf' ? 21 : 63, off: 0, rng: rr, sig: '', until: 0, mood: 0, panic: 0, fomoUntil: 0, peak: 100000, last: {} };
    R.off = R.rng.i(R.period); if (arch === 'ins') Object.assign(R, lv.ins);
    this.rivals.push(R);
  }
  this.nRiv = this.rivals.length; this.nFnd = this.rivals.filter(x => x.arch === 'fnd').length; this.nObb = this.rivals.filter(x => x.arch === 'obb' || x.arch === 'risp').length;
  for (const R of this.rivals) this.rivalSet(R, this.rivalTarget(R), 0);
};
W.rivalValue = function (R) { let v = R.cash; for (const g in R.units) v += R.units[g] * this.TI[g]; return v; };
W.rivalSet = function (R, tgt, cost) {
  let nw = this.rivalValue(R); let turn = 0;
  for (const g in tgt) { const u = tgt[g] * nw / this.TI[g]; turn += Math.abs(u - (R.units[g] || 0)) * this.TI[g]; }
  for (const g in R.units) if (!(g in tgt)) turn += Math.abs(R.units[g]) * this.TI[g];
  // impulsi di folla: i trader da social muovono le piccole società
  if (R.arch === 'mom' && nw > 0) {
    const a = .0045 * R.prof.risk;
    for (const g in tgt) { if (+g >= M.NS) continue; const dw = tgt[g] - (R.units[g] || 0) * this.TI[g] / nw; if (dw > .02) this.herd(+g, a); }
    for (const g in R.units) { if (+g >= M.NS || g in tgt) continue; if (R.units[g] * this.TI[g] / nw > .02) this.herd(+g, -a); }
  }
  nw -= turn * (cost === undefined ? .001 : cost) * .5;
  R.units = {}; let inv = 0; for (const g in tgt) { const u = tgt[g] * nw / this.TI[g]; R.units[g] = u; inv += u * this.TI[g]; }
  R.cash = nw - inv;
};
W.herd = function (g, a) { const sf = M.clamp(1 - this.capM(g) / 25000, 0, 1); if (sf <= 0) return; this.crowd[g] += a * sf; this.tail[g] += a * sf; };
W.qlist = function () {
  return this.cache('qlist', () => { const a = []; for (let i = 0; i < M.NS; i++) if (this.alive[i]) a.push([i, this.ret(i, 126) - this.ivol[i] * 8 + 1.5 * this.eps[i] / this.PX[i]]); a.sort((x, y) => y[1] - x[1]); return a.map(x => x[0]); });
};
W.rivalTarget = function (R) {
  let t = {}; const ew = (arr, w) => { arr.forEach(g => { t[g] = (t[g] || 0) + w / arr.length; }); };
  const mkDd = this.PX[this.E_WORLD] / this.hiLo(this.E_WORLD, 60)[1] - 1;
  switch (R.arch) {
    case 'risp': t[this.E_WORLD] = .8; t[this.E_BOND] = .2; break;
    case 'obb': t[this.E_BOND] = .6; t[this.E_DIV] = .25; t[this.E_ORO] = .1; return t;
    case 'mom': { if (mkDd < -.12) R.until = this.day + 21; const inv = this.day < R.until ? .3 : 1;
      ew(this.topStocks('mom63', 10, i => this.ret(i, 63) + 1e-9 * this.capM(i)), .9 * inv); t[this.E_WORLD] = (t[this.E_WORLD] || 0) + (1 - .9 * inv); break; }
    case 'val': ew(this.topStocks('valdiv', 12, i => this.eps[i] / this.PX[i] + 2 * this.yieldOf(i)), .95); t[this.E_DIV] = .05; break;
    case 'quant': ew(this.qlist().slice(0, 25), 1); return t;
    case 'hf': { const q = this.qlist(); ew(q.slice(0, 12), 1.2); ew(q.slice(-12), -.5); return t; }
    case 'fnd': { const fs = this.funds.filter(f => f.owner === 'sys' && f.kind === 'm' && (f.starsW || 3) >= 4).sort((a, b) => this.ret(b.gid, 252) - this.ret(a.gid, 252)).slice(0, 5).map(f => f.gid); if (fs.length) ew(fs, .95); else t[this.E_WORLD] = .95; t[this.E_BOND] = .05; return t; }
    case 'cry': { if (this.sc && this.sc.noCrypto) { t[this.E_BOND] = 1; return t; } const idx = []; for (let k = 0; k < 20; k++) idx.push(M.RANGE.X[0] + k); idx.sort((a, b) => this.ret(b, 30) - this.ret(a, 30)); const top = idx.slice(0, 4).filter(g => this.ret(g, 30) > -.05); ew(top, top.length ? .85 : 0); if (!top.length) t[this.E_BOND] = .5; break; }
    case 'ins': return this.insiderTargets(R);
  }
  // umore, entusiasmo e panico (solo i giocatori "umani")
  const p = R.prof, day = this.day;
  if (R.panic > day) { for (const g in t) t[g] *= .2; t[this.E_BOND] = (t[this.E_BOND] || 0) + .35; }
  else {
    let ex = M.clamp(1 + .55 * p.fomo * R.mood, .5, 1.3); if (R.fomoUntil > day) ex = Math.max(ex, 1.2);
    let s = 0; for (const g in t) { t[g] *= ex; s += t[g]; } if (s > 1.12) for (const g in t) t[g] *= 1.12 / s;
  }
  return t;
};
W.insiderTargets = function (R) {
  const d = this.day, seed = this.seed; const cand = [];
  for (let k = this.evPtr; k < this.evq.length; k++) {
    const e = this.evq[k]; if (e.day > d + R.lead) break; if (e.day <= d || e.gid < 0) continue;
    if (M.hu(seed, e.gid * 7 + e.day, R.id) >= R.cov) continue;
    const s = M.hu(seed + 1, e.gid + e.day * 3, R.id) < R.acc ? Math.sign(e.pct) : -Math.sign(e.pct);
    cand.push({ g: e.gid, m: Math.abs(e.pct), s, k: e.gid + ':' + e.day });
  }
  const ew = this.cache('ew', () => { const o = []; for (let i = 0; i < M.NS; i++) { if (!this.alive[i]) continue; const nx = (63 - ((d + this.offs[i]) % 63)) % 63; if (nx >= 1 && nx <= 5) o.push(i, nx); } return o; });
  for (let z = 0; z < ew.length; z += 2) {
    const i = ew[z], nx = ew[z + 1]; if (nx > R.lead) continue;
    const q = (((d + nx) / 63) | 0) + 0;
    if (M.hu(seed + 2, i * 5 + q, R.id) >= R.covE) continue;
    const sur = .035 * M.hn(seed, i, (((d + nx + this.offs[i]) / 63) | 0)); if (Math.abs(sur) < .035) continue;
    const s = M.hu(seed + 3, i + q * 11, R.id) < R.acc ? Math.sign(sur) : -Math.sign(sur); cand.push({ g: i, m: Math.abs(sur), s, k: 'e' + i + ':' + q });
  }
  cand.sort((a, b) => b.m - a.m); const top = cand.slice(0, 5); const sig = top.map(x => x.k + x.s).join('|');
  const t = {}; t[this.E_WORLD] = 1;
  for (const c of top) t[c.g] = (t[c.g] || 0) + c.s * R.lev * .017 * Math.min(2, c.m / .08);
  R._sig = sig; R._top = top; return t;
};
/* ---------- feed sociale ---------- */
W.post = function (R, kind, text, g, dir) {
  this.feed.unshift({ day: this.day, rid: R.id, name: R.name, arch: R.arch, kind, text, gid: g === undefined ? -1 : g, dir: dir || 0, px0: g >= 0 ? this.PX[g] : 0 });
  if (this.feed.length > 160) this.feed.length = 120;
};
const pickT = (r, a) => a[r.i(a.length)];
W.nm = function (g) { return this.A[g] ? this.A[g].name : '?'; };
W.rivalsStep = function () {
  const d = this.day; const rl = this.pol; const dailyPos = Math.max(0, rl - .5) / 100 / 252, dailyNeg = (rl + 2) / 100 / 252;
  let panicN = 0, fomoN = 0; const mk25 = this.ret(this.E_WORLD, 25), mkDd = this.PX[this.E_WORLD] / this.hiLo(this.E_WORLD, 60)[1] - 1;
  for (const R of this.rivals) {
    R.cash *= 1 + (R.cash > 0 ? dailyPos : dailyNeg);
    if (R.arch === 'hf') { let sh = 0; for (const g in R.units) if (R.units[g] < 0) sh -= R.units[g] * this.TI[g]; R.cash -= sh * .02 / 252; }
    if (R.panic > d) panicN++; if (R.fomoUntil > d) fomoN++;
    const due = (d + R.off) % R.period === 0, rec = d % 5 === 0;
    if (!due && !rec) continue;
    let nw = this.rivalValue(R);
    if (nw < 2000) { R.units = {}; R.cash = Math.max(0, nw); nw = R.cash; }
    R.nw = nw; if (nw > R.peak) R.peak = nw;
    if (rec) { // umore
      const ref = R.hist.length > 5 ? R.hist[R.hist.length - 5] : R.nw0; const perf = R.nw / ref - 1;
      R.mood = M.clamp(.8 * R.mood + .2 * M.clamp(perf * 9, -1, 1), -1, 1);
    }
    if (due && nw > 2000) {
      const r = R.rng; const human = R.arch === 'risp' || R.arch === 'mom' || R.arch === 'val' || R.arch === 'cry';
      if (human) { // panico e FOMO
        if (R.panic <= d && mkDd < -.14 && R.prof.disc < .55 && r.u() < .6) { R.panic = d + 15 + r.i(30); if (SOCIAL[R.arch]) this.post(R, 'panic', pickT(r, ['Basta, vendo tutto. Questo mercato è impazzito.', 'Ho tagliato le posizioni: meglio liquidità che notti in bianco.', 'Non reggo più questi cali, esco.'])); }
        else if (R.panic > 0 && R.panic <= d && R.panic !== -1) { R.panic = -1; if (this.ret(this.E_WORLD, 21) > .05) { R.fomoUntil = d + 30; R.mood = Math.max(R.mood, .4); if (SOCIAL[R.arch]) this.post(R, 'fomo', pickT(r, ['Eccomi di nuovo dentro: non posso perdermi il rimbalzo.', 'Ho sbagliato a vendere. Rientro adesso.', 'Il mercato sale e io ero fuori. Mai più.'])); } }
        if (R.panic === -1 && R.fomoUntil <= d) R.panic = 0;
      }
      const t = this.rivalTarget(R);
      if (R.arch === 'ins') { if (R._sig !== R.lastSig) { this.rivalSet(R, t, .001); R.lastSig = R._sig; this.insTip(R); } }
      else {
        const prev = Object.keys(R.units).filter(g => R.units[g] > 0 && +g < M.NS);
        this.rivalSet(R, t, R.arch === 'hf' ? .0015 : undefined);
        if (R.arch === 'mom' && r.u() < .5) { const nb = Object.keys(R.units).filter(g => +g < M.NS && !prev.includes(g)); if (nb.length) { const g = +nb[0]; this.post(R, 'buy', pickT(r, ['Appena entrato su ' + this.nm(g) + ': ' + M.f.pct(this.ret(g, 63), 0) + ' in tre mesi, la rotta è chiara.', 'Tutti parlano di ' + this.nm(g) + '. Io ho già comprato.', this.nm(g) + ' sembra pronto a decollare, non perdetelo.']), g, 1); } }
        else if (R.arch === 'val' && r.u() < .25) { const gs = Object.keys(R.units).filter(g => +g < M.NS); if (gs.length) { const g = +gs[r.i(gs.length)]; this.post(R, 'buy', this.nm(g) + ': PE ' + M.f.n1(this.PX[g] / this.eps[g]) + ' e dividendo del ' + M.f.pc(this.yieldOf(g), 1) + '. Prezzo troppo basso per essere vero.', g, 1); } }
        else if (R.arch === 'cry' && r.u() < .4 && !(this.sc && this.sc.noCrypto)) { const gs = Object.keys(R.units).filter(g => +g >= M.RANGE.X[0] && +g < M.RANGE.X[1]); if (gs.length) { const g = +gs[0]; this.post(R, 'buy', pickT(r, [this.nm(g) + ' sta per esplodere, ci scommetto tutto.', 'Ancora ' + this.nm(g) + ': ' + M.f.pct(this.ret(g, 30), 0) + ' in un mese.']), g, 1); } }
        if (R.mood > .55 && r.u() < .25 && SOCIAL[R.arch]) this.post(R, 'brag', pickT(r, ['Questo mese ' + M.f.pct(R.nw / (R.hist[Math.max(0, R.hist.length - 5)] || R.nw0) - 1, 1) + '! Il mercato non mi batte.', 'Portafoglio a ' + M.f.big(R.nw) + '. Chi mi segue lo sa.']));
      }
      R.nw = this.rivalValue(R);
    }
    if (rec) { R.hist.push(R.nw); if (R.hist.length > 600) R.hist.shift(); }
  }
  // sentimento collettivo: panico e rientro spostano un po' tutto il mercato (e rientrano)
  this.crowdMkt = this.nRiv ? -.0010 * panicN / this.nRiv + .0006 * fomoN / this.nRiv : 0;
  this.panicN = panicN; this.fomoN = fomoN;
  // reazioni alle notizie
  for (const e of this.todayEv) {
    if (e.gid < 0 || e.gid >= M.NS || Math.abs(e.pct) < .09 || !this.rivals.length) continue;
    const soc = this.rivals.filter(x => SOCIAL[x.arch]); if (!soc.length) continue; const R = soc[M.hu(this.seed, e.gid, d) * soc.length | 0], r = R.rng;
    if (r.u() < .5) this.post(R, 'react', (e.pct > 0 ? pickT(r, ['Hai visto ' + this.nm(e.gid) + '? ', 'Che botta per chi era corto su ' + this.nm(e.gid) + '. ', 'Notizia enorme su ' + this.nm(e.gid) + ': ']) : pickT(r, ['Ahi, ' + this.nm(e.gid) + '. ', 'Chi aveva ' + this.nm(e.gid) + ' in portafoglio oggi soffre. ', 'Brutta giornata per ' + this.nm(e.gid) + ': '])) + M.f.pct(e.pct, 0) + '.', e.gid, Math.sign(e.pct));
  }
};
W.insTip = function (R) {
  const top = R._top; if (!top || !top.length || R.rng.u() > .45) return; const c = top[0], r = R.rng; const bluff = r.u() < .25; const claim = bluff ? -c.s : c.s;
  this.post(R, bluff ? 'tipx' : 'tip', claim > 0 ? pickT(r, ['Fossi in voi darei un\'occhiata a ' + this.nm(c.g) + '.', 'Su ' + this.nm(c.g) + ' ho buone sensazioni. Molto buone.', 'Sentito qualcosa di interessante su ' + this.nm(c.g) + '…']) : pickT(r, ['Terrei alla larga ' + this.nm(c.g) + ' per un po\'.', 'Su ' + this.nm(c.g) + ' c\'è aria di brutte notizie.', 'Vendere ' + this.nm(c.g) + ' prima che sia tardi? Io non aspetterei.']), c.g, claim);
};

