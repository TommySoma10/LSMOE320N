/* ============ Autorità: Presidente degli Stati Uniti, Fed, BCE (agiscono da sole, reagiscono all'economia) ============ */
const GOV_F = ['Harlan', 'Marcus', 'Eleanor', 'Calvin', 'Diane', 'Thomas', 'Natalie', 'Russell', 'Helen', 'Gordon', 'Vivian', 'Walter', 'Franklin', 'Margaret'];
const GOV_L = ['Whitfield', 'Delaney', 'Brandt', 'Rourke', 'Holloway', 'Garrity', 'Voss', 'Kincaid', 'Marlowe', 'Pryce', 'Ashcroft', 'Sinclair', 'Thornton', 'Calloway'];
const BCE_F = ['Mathilde', 'Jens', 'Alessandro', 'Pieter', 'Sofia', 'Luis', 'Katarina', 'Étienne', 'Ingrid', 'Matteo'];
const BCE_L = ['Laurent', 'Hoffmann', 'Ferri', 'Van Duin', 'Marques', 'Ortega', 'Novak', 'Moreau', 'Lindqvist', 'Bellandi'];
const PARTIES = ['Partito dell\'Unione', 'Partito Civico'];
W.govName = function (a, b) { const r = this.rng; return a[r.i(a.length)] + ' ' + b[r.i(b.length)]; };
W.govPres = function (party) {
  const r = this.rng, p = party === 0; // 0 = più favorevole alle imprese e ai dazi; 1 = più alla spesa pubblica
  return { name: this.govName(GOV_F, GOV_L), party, pro: M.clamp((p ? .65 : .4) + r.nc() * .15, .1, .95), prot: M.clamp((p ? .6 : .35) + r.nc() * .2, 0, 1), spend: M.clamp((p ? .35 : .65) + r.nc() * .15, .05, 1), press: M.clamp(.45 + r.nc() * .25, 0, 1), since: this.day, terms: 1 };
};
W.govInit = function () {
  if (this.sc) { this.gov = null; return; }
  const r = this.rng;
  this.gov = { pres: this.govPres(r.i(2)), elect: null, appr: 48 + r.nc() * 4, ev: [], press: 0, usd: 0,
    fed: { name: this.govName(GOV_F, GOV_L), h: M.clamp(r.nc() * .25, -.5, .5), since: 0, last: 'invariato' }, bce: { name: this.govName(BCE_F, BCE_L), h: M.clamp(r.nc() * .25, -.5, .5), since: 0 }, pushes: [] };
  this.gov.pres.since = -300 - r.i(900); // già in carica da un po'
};
W.govLog = function (txt, tone, imp) { this.gov.ev.unshift({ day: this.day, text: txt }); if (this.gov.ev.length > 40) this.gov.ev.length = 40; this.addNews(txt, tone || 'mid', -1, imp || 3); };
W.govPush = function (k, i, a, n) { this.gov.pushes.push({ k, i, a, to: this.day + n }); };
W.govStep = function (d) {
  const out = { mkt: 0, oil: 0 }; const g = this.gov; if (!g) return out; const r = this.rng, P = g.pres, RGc = M.RG[this.reg];
  const dp = M.dateParts(this.dates[d]), yr = dp.y;
  // gradimento
  const tgtA = 48 + [3, -3, -10, 6][this.reg] - 3 * (this.infl - 2.5); g.appr = M.clamp(g.appr + .012 * (tgtA - g.appr) + .5 * r.nc(), 22, 72);
  g.press *= .993;
  // elezioni (primo martedì dopo il primo lunedì di novembre) e insediamento
  if (dp.m === 11 && dp.wd === 2 && dp.d >= 2 && dp.d <= 8) {
    if (yr % 4 === 0) {
      const can = P.terms < 2; const keep = M.clamp(.58 + (g.appr - 47) / 50, .12, .9) * (can ? 1 : .8);
      if (r.u() < keep) { g.elect = can ? { ...P, terms: P.terms + 1, re: 1 } : this.govPres(P.party); } else g.elect = this.govPres(1 - P.party);
      const E = g.elect; const dv = (E.pro - P.pro) * .03 - (E.spend - P.spend) * .01;
      this.govLog(E.re ? 'Elezioni negli Stati Uniti: ' + P.name + ' è rieletto/a (' + PARTIES[P.party] + ')' : 'Elezioni negli Stati Uniti: vince ' + E.name + ' (' + PARTIES[E.party] + '), sfidando ' + P.name, dv >= 0 ? 'up' : 'dn', 3);
      this.govPush('mkt', 0, dv / 3, 3); this.govPush('rr', 2, dv / 6, 6);
    } else if (yr % 4 === 2) {
      const lost = g.appr < 46 && r.u() < .7; this.govLog('Elezioni di metà mandato negli Stati Uniti: ' + (lost ? 'il partito del presidente perde il Congresso, i provvedimenti si bloccano' : 'il presidente mantiene la maggioranza'), lost ? 'dn' : 'up', 3); g.gridlock = lost ? d + 520 : 0; if (lost) this.govPush('mkt', 0, -.0004, 4);
    }
  }
  if (g.elect && dp.m === 1 && dp.d >= 20) { g.pres = g.elect; g.pres.since = d; g.elect = null; g.appr = 52 + r.nc() * 3; this.govLog('Si insedia alla Casa Bianca ' + g.pres.name + ' (' + PARTIES[g.pres.party] + '): ' + (g.pres.prot > .55 ? 'linea dura sul commercio' : g.pres.spend > .55 ? 'agenda di spesa pubblica' : 'linea pragmatica'), 'mid', 3); }
  // azioni autonome del presidente (circa 12 all'anno, meno se il Congresso è bloccato)
  const grid = g.gridlock && d < g.gridlock ? .45 : 1; const Pc = g.pres;
  if (r.u() < 9 / 252 * grid) {
    const rec = this.reg === 2 || this.reg === 1 ? 1 : 0;
    const W8 = [['tariff', .15 + 2.2 * Pc.prot], ['stim', .2 + 1.6 * Pc.spend + (rec ? 1.4 : 0)], ['dereg', .15 + 1.8 * Pc.pro], ['fed', .05 + 1.0 * Pc.press + (this.pol > 3.5 ? .5 : 0) + (rec ? .4 : 0)], ['sanct', .5], ['deal', .2 + 1.8 * (1 - Pc.prot)], ['shut', g.appr < 44 ? .9 : .15]];
    let tot = 0; for (const x of W8) tot += x[1]; let u = r.u() * tot, k = 'sanct'; for (const x of W8) { u -= x[1]; if (u <= 0) { k = x[0]; break; } }
    const nm = Pc.name, tgi = r.i(5), tg = ['la Cina', 'l\'Unione Europea', 'il Messico', 'l\'India', 'il Giappone'][tgi], tgs = ['sulla Cina', 'sull\'Unione Europea', 'sul Messico', 'sull\'India', 'sul Giappone'][tgi];
    if (k === 'tariff') { this.govLog(nm + ' annuncia nuovi dazi ' + tgs + ': ritorsioni all\'orizzonte, il dollaro sale', 'dn', 3); this.govPush('mkt', 0, -.0012, 5); this.govPush('sec', 6, -.0015, 8); this.govPush('sec', 4, -.001, 8); this.govPush('rr', 4, -.0012, 8); this.fxK[0] += .004; this.infl += .1; g.appr -= .8; }
    else if (k === 'stim') { this.govLog(nm + ' vara un pacchetto di spesa e tagli fiscali: più crescita ma anche più inflazione e debito', 'up', 3); this.govPush('mkt', 0, .0004, 8); this.govPush('sec', 6, .0005, 10); this.infl += .15; this.spr[4] += .04; g.appr += 1.2; }
    else if (k === 'dereg') { this.govLog(nm + ' allenta la regolamentazione su banche ed energia', 'up', 3); this.govPush('sec', 1, .0006, 10); this.govPush('sec', 3, .0004, 10); this.govPush('mkt', 0, .0001, 6); }
    else if (k === 'fed') { g.press = Math.min(1.5, g.press + .35); this.govLog(nm + ' attacca la Fed: "' + (this.pol > 3 ? 'i tassi sono troppo alti' : 'serve di più per sostenere l\'economia') + '", il dollaro scivola', 'mid', 3); this.fxK[0] -= .002; this.govPush('mkt', 0, .0001, 3); }
    else if (k === 'sanct') { this.govLog(nm + ' impone nuove sanzioni sull\'energia: il petrolio sale', 'dn', 3); this.govPush('cm', 0, .004, 6); this.govPush('sec', 3, .0006, 8); this.govPush('mkt', 0, -.0004, 4); this.infl += .05; }
    else if (k === 'deal') { this.govLog(nm + ' firma un accordo commerciale con ' + tg + ': tregua sui dazi', 'up', 3); this.govPush('mkt', 0, .0004, 6); this.govPush('rr', 4, .0005, 8); this.fxK[0] -= .0015; g.appr += .6; }
    else { this.govLog('Blocco parziale delle attività del governo degli Stati Uniti (shutdown): i mercati diffidano', 'dn', 3); this.govPush('mkt', 0, -.0008, 5); g.appr -= 1; }
  }
  // Fed: riunione ogni 42 giorni di mercato, decide in base all'inflazione statunitense, al ciclo, al presidente della Fed e alle pressioni politiche
  const F = g.fed; g.usd = .97 * g.usd + .05 * r.nc();
  if (d % 32 === 20) {
    const usInf = this.infl + g.usd, tgt = Math.max(0, 2 + (usInf - 2) + RGc.pol + F.h - .6 * g.press + M.CUR[0].po), cur = this.cb[0], diff = tgt - cur; let st = 0;
    if (diff > .62) st = .5; else if (diff > .3) st = .25; else if (diff < -.62) st = -.5; else if (diff < -.3) st = -.25; if (r.u() < .12) st = 0;
    if (st) { const nb = Math.max(0, cur + st); st = nb - cur; this.cb[0] = nb; this.fxK[0] += .006 * st / .25; this.govPush('mkt', 0, -.004 * st / .25, 1); F.last = st > 0 ? 'rialzo' : 'taglio'; }
    else F.last = 'invariato';
    this.govLog('Fed (' + F.name + '): tassi ' + (st > 0 ? 'alzati' : st < 0 ? 'tagliati' : 'invariati') + (st ? ' di ' + M.f.n2(Math.abs(st)) + ' punti' : '') + ' al ' + M.f.n2(this.cb[0]) + '%' + (st > 0 && g.press > .5 ? ', nonostante le pressioni del presidente' : st < 0 && g.press > .5 ? ', in linea con le richieste del presidente' : '') + ' · inflazione statunitense ' + M.f.n1(usInf) + '%', 'mid', 3);
    if (r.u() < .02) { const old = F.name; F.name = this.govName(GOV_F, GOV_L); F.h = M.clamp(r.nc() * .3, -.5, .5); F.since = d; this.govLog('Nuovo presidente della Fed: ' + F.name + ' succede a ' + old + ' (' + (F.h > .12 ? 'orientamento da falco' : F.h < -.12 ? 'orientamento da colomba' : 'profilo centrista') + ')', 'mid', 3); }
  }
  // BCE: avviso prima della riunione e cambio del presidente
  const B = g.bce;
  if (d % 31 === 26) { const h = B.h > .12 ? 'falco' : B.h < -.12 ? 'colomba' : 'equilibrata'; this.addNews('BCE, ' + B.name + ' (linea ' + h + '): "decideremo in base ai dati"; inflazione eurozona al ' + M.f.n1(this.infl) + '%', 'mid', -1, 2); }
  if (d % 31 === 5 && r.u() < .015) { const old = B.name; B.name = this.govName(BCE_F, BCE_L); B.h = M.clamp(r.nc() * .3, -.5, .5); B.since = d; this.govLog('Nuovo presidente della BCE: ' + B.name + ' succede a ' + old + ' (' + (B.h > .12 ? 'falco' : B.h < -.12 ? 'colomba' : 'centrista') + ')', 'mid', 3); }
  if (this.ext >= 6) this.macroStep(d, out);
  // applica spinte
  this.pSec.fill(0); this.pReg.fill(0); this.pCm.fill(0);
  if (this.ext >= 6) this.cryPush = 0;
  for (let j = g.pushes.length - 1; j >= 0; j--) { const p = g.pushes[j]; if (d > p.to) { g.pushes.splice(j, 1); continue; } if (p.k === 'mkt') out.mkt += p.a; else if (p.k === 'sec') this.pSec[p.i] += p.a; else if (p.k === 'rr') this.pReg[p.i] += p.a; else if (p.k === 'cm') this.pCm[p.i] += p.a; else if (p.k === 'cry') this.cryPush += p.a; }
  return out;
};

