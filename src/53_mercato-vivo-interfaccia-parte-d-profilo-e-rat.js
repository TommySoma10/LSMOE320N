/* ============ Mercato Vivo — interfaccia (parte D: profilo e rating, social, rivali, scenari) ============ */
const PKEY = 'mv_profile';
const PROF = { rating: 1000, games: 0, best: 0, h2h: {}, unlocked: 2 };
const TITLES = [[900, 'Apprendista'], [1050, 'Trader'], [1200, 'Gestore'], [1350, 'Stratega'], [1e9, 'Leggenda']];
function ratingTitle(r) { for (const [m, n] of TITLES) if (r < m) return n; return 'Leggenda'; }
function profLoad(o) { if (!o || typeof o !== 'object') return; for (const k of ['rating', 'games', 'best', 'unlocked']) if (typeof o[k] === 'number' && isFinite(o[k])) PROF[k] = o[k]; if (o.h2h && typeof o.h2h === 'object') PROF.h2h = o.h2h; PROF.unlocked = Math.max(2, Math.min(4, PROF.unlocked)); }
function profSave() {
  try { localStorage.setItem(PKEY, JSON.stringify(PROF)); } catch (e) { }
  if (ui.cloud && ui.uid) Promise.resolve().then(() => ui.cloud.doc('data/users/' + ui.uid + '/profile').set(JSON.parse(JSON.stringify(PROF)))).catch(() => { });
}
try { profLoad(JSON.parse(localStorage.getItem(PKEY))); } catch (e) { }
async function profCloud() {
  if (!ui.cloud || !ui.uid) return; try { const s = await ui.cloud.doc('data/users/' + ui.uid + '/profile').get(); if (s.exists) { const o = s.data(); if ((o.games || 0) > PROF.games) { profLoad(o); try { localStorage.setItem(PKEY, JSON.stringify(PROF)); } catch (e) { } } } } catch (e) { }
}
/* chiude la stagione una sola volta: aggiorna rating, scontri diretti, sblocchi */
function profSeason(lb, me) {
  if (G.st.counted || !(G.st.years > 0)) return null; G.st.counted = 1;
  const N = lb.length, lv = G.st.level; const score = (N - me.rank) / (N - 1); const delta = Math.round(48 * (score - (.5 - .06 * (lv - 1))));
  PROF.rating = Math.max(100, PROF.rating + delta); PROF.games++; PROF.best = PROF.best ? Math.min(PROF.best, me.rank) : me.rank;
  for (const r of lb) { if (r.me) continue; const h = PROF.h2h[r.name] || (PROF.h2h[r.name] = [0, 0]); if (me.ret > r.ret) h[0]++; else h[1]++; }
  let unl = false; if (me.rank <= Math.ceil(N * .25) && lv >= PROF.unlocked && lv < 4) { PROF.unlocked = lv + 1; unl = true; }
  profSave(); return { delta, unl, level: PROF.unlocked };
}
/* ---------- codice sfida ---------- */
function challengeCode(st) { return 'MV-' + (st.seed >>> 0).toString(36).toUpperCase() + '-' + st.level + (st.years >= 0 ? st.years : 0) + (st.scen ? '-' + st.scen.toUpperCase() : '') + (st.sz && st.sz < 1 ? '-S' + Math.round(st.sz * 100) : ''); }
function parseCode(s) {
  const m = /^\s*MV-([0-9A-Z]+)-(\d)(\d+)(?:-([A-Z]+))?(?:-S(\d+))?\s*$/i.exec(s || ''); if (!m) return null; const seed = parseInt(m[1], 36); if (!(seed > 0)) return null;
  const sc = m[4] ? m[4].toLowerCase() : ''; if (sc && !M.SCEN_BY[sc]) return null; return { seed, level: Math.min(4, Math.max(1, +m[2])), years: +m[3], scen: sc, sz: m[5] ? Math.min(1, Math.max(.1, +m[5] / 100)) : 1 };
}
/* ---------- umore e avatar ---------- */
function moodOf(R) {
  const d = G.w.day; if (R.panic > d) return { n: 'In panico', c: 'var(--dn)', v: -1 }; if (R.fomoUntil > d) return { n: 'Preda del FOMO', c: 'var(--ac)', v: .8 };
  const m = R.mood || 0; if (m > .55) return { n: 'Euforico', c: 'var(--up)', v: m }; if (m > .15) return { n: 'Fiducioso', c: 'var(--up)', v: m }; if (m > -.25) return { n: 'Neutro', c: 'var(--mut)', v: m }; if (m > -.6) return { n: 'Preoccupato', c: 'var(--ac)', v: m }; return { n: 'Scoraggiato', c: 'var(--dn)', v: m };
}
function avatar(name, arch) { const ini = (String(name).replace(/[^A-Za-zÀ-ú ]/g, '').split(/\s+/).map(x => x[0]).join('').slice(0, 2) || '?').toUpperCase(); return `<span class="av ${arch === 'ins' ? 'ins' : ''}">${esc(ini)}</span>`; }
const KIND = { buy: 'Operazione', panic: 'Panico', fomo: 'FOMO', brag: 'Vanto', react: 'Commento', tip: 'Consiglio', tipx: 'Consiglio' };
/* ---------- sfida: classifica / social / profilo ---------- */
function viewChallenge() {
  if (G.p.adv) return viewAdvBoard();
  if (G.p.ceo) return viewCeoBoard();
  if (G.p.am && (G.st.role === 'gestore' || ui.amSfi)) return viewAMBoard();
  const w = G.w, lb = G.leaderboard(), me = lb.find(x => x.me), L = M.LEVELS[G.st.level]; const left = G.st.years > 0 ? G.st.years * 252 - w.day : 0; ui.sfi = ui.sfi || 'cl';
  let h = `<div class="seg" style="margin-bottom:10px">${[['cl', 'Classifica'], ['so', 'Social'], ['pr', 'Profilo']].map(([k, n]) => `<button data-sfi="${k}" class="${ui.sfi === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (ui.sfi === 'so') return h + viewFeed();
  if (ui.sfi === 'pr') return h + viewProfile();
  h += `<div class="card ${me.rank === 1 ? 'acc' : ''}"><div class="row"><div class="sp"><small class="mut">LA TUA POSIZIONE</small><div class="hero">${me.rank}° <span class="mut" style="font-size:20px">su ${lb.length}</span></div></div><div style="text-align:right"><div class="big ${cl(me.ret)}">${F.pct(me.ret, 1)}</div><div class="note num" style="margin:0">mercato ${F.pct(G.benchmark(), 1)}</div></div></div>`;
  if (G.st.years > 0) h += `<div class="bar" style="margin-top:12px"><i style="width:${Math.min(100, w.day / (G.st.years * 252) * 100)}%;background:var(--ac)"></i></div><div class="note">${G.over ? 'Stagione conclusa' : 'Mancano ' + Math.ceil(left / 21) + ' mesi alla fine della stagione (' + G.st.years + ' ' + (G.st.years > 1 ? 'anni' : 'anno') + ')'}</div>`;
  h += `<div class="note">Livello ${G.st.level}: <b>${L.n}</b>. ${L.d}</div>${w.sc ? `<div class="note">Epoca: <b>${esc(w.sc.n)}</b> · ${w.sc.per}</div>` : ''}</div>`;
  const nem = lb.find(r => r.nem);
  if (nem) { const dd = nem.ret - me.ret; h += `<button class="card nem" data-rival="${nem.id}" style="display:block;width:100%;text-align:left"><small class="mut">IL TUO RIVALE DIRETTO</small><div class="row"><div class="sp"><b>${esc(nem.name)}</b> <span class="tag">${M.ARCH[nem.arch].n}</span></div><b class="num dn">+${F.pct(dd, 1).replace('+', '')} su di te</b></div></button>`; }
  h += `<h3>Classifica per rendimento</h3><div class="card list" style="padding:2px 12px">${lb.map(r => { const mo = !r.me && G.w.rivals[r.id] ? moodOf(G.w.rivals[r.id]) : null; return `<button class="li ${r.nem ? 'nemrow' : ''}" ${r.me ? '' : `data-rival="${r.id}"`}><span class="num mut" style="width:22px">${r.rank}</span>${r.me ? '' : avatar(r.name, r.arch)}<div class="t"><b>${r.me ? '<span class="tag me">tu</span>' : ''}${esc(r.name)}</b><small>${r.me ? esc(M.ROLES[G.st.role].n) : `<span class="tag ${r.arch === 'ins' ? 'ins' : ''}">${M.ARCH[r.arch].n}</span>${mo ? `<span style="color:${mo.c}">● ${mo.n}</span>` : ''}`}</small></div><div class="p"><b class="num ${cl(r.ret)}">${F.pct(r.ret, 1)}</b><span class="num mut" style="font-size:12.5px">${F.big(r.nw)}</span></div></button>`; }).join('')}</div><div class="note">Tutti partono da 100.000 € tranne te, che parti dal tuo ruolo: conta il rendimento percentuale sul patrimonio iniziale.</div>`;
  h += `<h3>Sfida altri giocatori</h3><div class="card"><div class="note" style="margin-top:0">Chi gioca con lo stesso <b>codice sfida</b> trova lo stesso mercato: stesse azioni, stessi eventi, stessi avversari. Confrontate i rendimenti!</div><div class="row"><div class="guil mn sp" style="font-size:18px;text-align:center;font-weight:700;letter-spacing:.04em">${challengeCode(G.st)}</div><button class="btn ghost sm" data-copycode>Copia</button></div><div id="cloudlb"></div></div>`;
  post.push(loadCloudBoard);
  return h;
}
function postVerdict(f) {
  const w = G.w; if (f.gid < 0 || !f.dir || !f.px0 || !(w.PX[f.gid] > 0)) return ''; const r = f.dir * (w.PX[f.gid] / f.px0 - 1), age = w.day - f.day;
  const raw = w.PX[f.gid] / f.px0 - 1; const s = `<span class="num ${cl(raw)}">${F.pct(raw, 1)} da allora</span>`;
  if (age < 5) return `<span class="pill mid">in corso</span> ${s}`; if (r > .01) return `<span class="pill up">azzeccato</span> ${s}`; if (r < -.01) return `<span class="pill dn">sbagliato</span> ${s}`; return `<span class="pill mid">in pari</span> ${s}`;
}
function viewFeed() {
  const w = G.w, n = ui.feedN || 25; const fs = w.feed.slice(0, n);
  let h = `<div class="note" style="margin-top:0">Cosa dicono gli altri giocatori. Attenzione: chi ha fretta di convincerti spesso ha già comprato. Gli insider a volte dicono la verità, a volte bluffano.</div>`;
  if (!fs.length) return h + '<div class="card"><div class="note" style="margin:0">Ancora silenzio. Fai passare qualche giorno.</div></div>';
  h += fs.map(f => `<div class="card post"><div class="row" style="align-items:flex-start;gap:10px">${avatar(f.name, f.arch)}<div class="sp" style="min-width:0"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="lnk" data-rival="${f.rid}"><b>${esc(f.name)}</b></button><span class="tag ${f.arch === 'ins' ? 'ins' : ''}">${M.ARCH[f.arch].n}</span><small class="mut">${M.fmtDate(w.dates[Math.min(f.day, w.day)]).slice(0, 6)} · ${KIND[f.kind] || ''}</small></div><div style="margin:4px 0 6px">${esc(f.text)}</div>${f.gid >= 0 && w.A[f.gid] ? `<div class="row" style="gap:8px;flex-wrap:wrap"><button class="chip" data-asset="${f.gid}">${esc(w.A[f.gid].name)}</button>${postVerdict(f)}</div>` : ''}</div></div></div>`).join('');
  if (w.feed.length > n) h += `<button class="btn ghost blk" data-feedmore>Mostra altri</button>`;
  return h;
}
function viewProfile() {
  const r = PROF.rating, ti = TITLES.findIndex(t => r < t[0]); const lo = ti > 0 ? TITLES[ti - 1][0] : 600, hi = TITLES[ti] && TITLES[ti][0] < 1e9 ? TITLES[ti][0] : r + 1; const pc = ti < 0 || TITLES[ti][0] >= 1e9 ? 100 : Math.max(0, Math.min(100, (r - lo) / (hi - lo) * 100));
  let h = `<div class="card"><small class="mut">IL TUO RATING</small><div class="row"><div class="hero num sp">${r}</div><div style="text-align:right"><b>${ratingTitle(r)}</b><div class="note" style="margin:0">${PROF.games} stagioni${PROF.best ? ' · miglior piazzamento ' + PROF.best + '°' : ''}</div></div></div><div class="bar" style="margin-top:10px"><i style="width:${pc}%;background:var(--ac)"></i></div><div class="note">Il rating sale se chiudi le stagioni nella parte alta della classifica. Più il livello è alto, meno ti serve per guadagnare punti.</div></div>`;
  h += `<div class="card"><b>Livelli sbloccati</b><div class="note">${M.LEVELS.slice(1).map((l, i) => `${i + 1 <= PROF.unlocked ? '✓' : '🔒'} ${i + 1} ${l.n}`).join(' · ')}</div></div>`;
  const hh = Object.entries(PROF.h2h).map(([n, v]) => ({ n, w: v[0], l: v[1] })).sort((a, b) => (b.w + b.l) - (a.w + a.l) || b.w - a.w).slice(0, 10);
  h += `<h3>Scontri diretti</h3>` + (hh.length ? `<div class="card list" style="padding:2px 12px">${hh.map(x => `<div class="li"><div class="t"><b>${esc(x.n)}</b></div><div class="p num"><b class="${x.w >= x.l ? 'up' : 'dn'}">${x.w}–${x.l}</b></div></div>`).join('')}</div><div class="note">Vittorie e sconfitte contro gli stessi rivali nelle stagioni concluse.</div>` : '<div class="card"><div class="note" style="margin:0">Chiudi una stagione per vedere i tuoi scontri diretti.</div></div>');
  return h;
}
/* ---------- scheda rivale ---------- */
function openRival(id) {
  const w = G.w, R = w.rivals.find(x => x.id === id); if (!R) return; const nw = w.rivalValue(R); const A = M.ARCH[R.arch], p = R.prof || {}, mo = moodOf(R);
  const ids = Object.keys(R.units).map(Number).map(g => ({ g, v: R.units[g] * w.TI[g] })).filter(x => x.v > 1).sort((a, b) => b.v - a.v); const hh = PROF.h2h[R.name]; const lbr = G.leaderboard().find(x => x.id === id);
  const posts = w.feed.filter(f => f.rid === id).slice(0, 5);
  let h = `<div class="row" style="gap:12px">${avatar(R.name, R.arch)}<div class="sp"><b>${esc(p.job || '')}${p.age && p.age !== '—' ? ' · ' + p.age + ' anni' : ''}</b><div class="note" style="margin:0">${esc(p.bio || '')}</div></div></div>${lbr && lbr.nem ? '<div class="msg" style="background:var(--acf);color:var(--ac);margin-top:10px">È il tuo rivale diretto: il giocatore subito sopra di te in classifica.</div>' : ''}`;
  h += `<div class="note">${A.d}</div><div class="grid3">${kvh('Patrimonio', eur(nw))}${kvh('Rendimento', F.pct(nw / R.nw0 - 1, 1), cl(nw / R.nw0 - 1))}${kvh('Liquidità', F.pc(R.cash / nw, 0))}</div>`;
  h += `<div class="card" style="margin-top:10px"><div class="row"><span class="sp">Umore</span><b style="color:${mo.c}">${mo.n}</b></div><div class="mood"><i style="left:${Math.round((Math.max(-1, Math.min(1, mo.v)) + 1) * 50)}%;background:${mo.c}"></i></div>${hh ? `<div class="row" style="margin-top:8px"><span class="sp">Scontri diretti con te</span><b class="num ${hh[0] >= hh[1] ? 'up' : 'dn'}">${hh[0]}–${hh[1]}</b></div>` : ''}</div>`;
  if (R.arch === 'ins') h += `<div class="note">Gli insider sanno in anticipo cosa accadrà a certi titoli. Le loro posizioni non sono pubbliche, ma i loro risultati sì.</div>`;
  else h += `<h3>Posizioni principali</h3><div class="card list" style="padding:2px 12px">${ids.slice(0, 8).map(x => `<button class="li" data-asset="${x.g}"><div class="t"><b>${esc(w.A[x.g] ? w.A[x.g].name : '?')}</b></div><div class="p num">${F.pc(x.v / nw, 1)}</div></button>`).join('') || '<div class="note">Solo liquidità</div>'}</div>`;
  if (posts.length) h += `<h3>Ultimi post</h3>` + posts.map(f => `<div class="card post"><div>${esc(f.text)}</div><div class="row" style="gap:8px;margin-top:6px;flex-wrap:wrap"><small class="mut">${M.fmtDate(w.dates[Math.min(f.day, w.day)]).slice(0, 6)}</small>${f.gid >= 0 && w.A[f.gid] ? `<button class="chip" data-asset="${f.gid}">${esc(w.A[f.gid].name)}</button>${postVerdict(f)}` : ''}</div></div>`).join('');
  h += `<h3>Andamento</h3><div id="rc" class="card"></div>`;
  openSheet(`${esc(R.name)} <span class="tag ${R.arch === 'ins' ? 'ins' : ''}" style="vertical-align:middle">${A.n}</span>`, () => h, { after: sh => { const v = R.hist.slice(-400); if (v.length > 2) mountChart($('#rc', sh.body), v, null, { fv: eur, fy: F.big, id: 'r' }); } });
}
/* ---------- borse, indici, tutorial ---------- */
function exCap(i) { const w = G.w, E = M.EXCH[i]; let s = 0; for (let g = E.s0; g < E.s1; g++) if (w.alive[g]) s += w.capM(g); return s * 1e6; }
function viewExchanges() {
  const w = G.w; let h = `<div class="note" style="margin-top:0">${M.EXCH.length} borse, ${F.n0(M.NS)} titoli in gioco e ${M.IDX.length} indici. I titoli sono in scala con il numero reale di società quotate. Ogni borsa quota nella sua valuta; il tuo patrimonio è sempre in euro.</div>`;
  M.REG.forEach((R, rg) => {
    const L = M.EXCH.filter(e => e.reg === rg); if (!L.length) return;
    h += `<h3>${R.n}</h3><div class="card list" style="padding:2px 12px">` + L.map(e => {
      const x = e.ix[0] || M.XIX.find(y => y.ex.includes(e.k)); const gi = x ? w.idxOf[M.IDX.findIndex(z => z.k === x.k)] : -1;
      const lv = gi >= 0 ? `<b class="num">${idxLvl(gi)}</b><span class="num ${cl(dayRet(gi))}" style="font-size:12.5px">${F.pct(dayRet(gi), 2)}</span>` : '<span class="mut">–</span>';
      return `<button class="li" data-exch="${e.i}"><div class="t"><b>${esc(e.n)}</b><small>${esc(e.city)}, ${esc(e.ct)} · ${F.n0(e.cnt - (e.res || 0))} titoli${x ? ' · ' + esc(x.n) : ''}</small></div><div class="p">${lv}</div></button>`;
    }).join('') + '</div>';
  });
  return h;
}
function exHours(i) {
  const w = G.w, E = M.EXCH[i], hr = M.HRS[E.ct] || ['09:00', '17:30', ''], closed = w.closedEx[i] === 1;
  const hol = []; let dt = w.dates[w.day]; for (let k = 0; k < 160 && hol.length < 4; k++) { dt = M.nextDate(dt); const p = M.dateParts(dt); if (M.isHol(E.ct, p.y, p.m, p.d)) hol.push(M.fmtDate(dt, true)); }
  return `<h3>Orari e festività</h3><div class="card"><div class="row"><div class="sp"><b>Oggi: ${closed ? 'chiusa per festività' : 'aperta'}</b><div class="note" style="margin:0">Lun–Ven ${hr[0]}–${hr[1]} (${hr[2]}). Nei giorni festivi i prezzi restano fermi e le notizie si accumulano: alla riapertura il titolo recupera il movimento (gap).</div></div><span class="pill ${closed ? 'dn' : 'up'}">${closed ? 'Chiusa' : 'Aperta'}</span></div>${hol.length ? `<div class="note" style="margin-bottom:0">Prossime chiusure: ${hol.join(' · ')}</div>` : ''}</div>`;
}
function openExchange(i) {
  const w = G.w, E = M.EXCH[i]; const ids = []; for (let g = E.s0; g < E.s1; g++) if (w.alive[g]) ids.push(g); ids.sort((a, b) => w.capM(b) - w.capM(a));
  const myIdx = w.idxs.filter(x => x.d.exi.includes(i)); const sc = Math.round(E.real / (E.cnt - (E.res || 0)));
  openSheet(esc(E.n), sh => {
    let h = `<div class="note" style="margin-top:0">${esc(E.city)}, ${esc(E.ct)} · area ${M.REG[E.reg].n} · valuta: ${E.cu === M.EURI ? 'euro' : esc(M.CUR[E.cu].n) + ' (' + E.cur + ')'}</div><div class="grid3">${kvh('Titoli in gioco', F.n0(ids.length))}${kvh('Quotate nel mondo', '≈ ' + F.n0(E.real))}${kvh('Capitaliz. totale', F.big(exCap(i)))}</div><div class="note">Scala di gioco circa 1:${sc}: per l'indice principale i componenti sono quelli reali.</div>`;
    h += exHours(i);
    if (myIdx.length) h += `<h3>Indici</h3><div class="card list" style="padding:2px 12px">${myIdx.map(x => `<button class="li" data-asset="${x.gid}"><div class="t"><b>${esc(x.d.n)}</b><small>${x.d.top} società${x.d.wt === 'px' ? ' · pesato per prezzo' : ''}</small></div><div class="p"><b class="num">${idxLvl(x.gid)}</b><span class="num ${cl(dayRet(x.gid))}" style="font-size:12.5px">${F.pct(dayRet(x.gid), 2)}</span></div></button>`).join('')}</div>`;
    h += `<h3>Maggiori società</h3><div class="card list" style="padding:2px 12px">${ids.slice(0, 10).map(g => assetRow(g, F.big(w.capM(g) * 1e6))).join('')}</div><button class="btn ac blk" data-allex style="margin-top:10px">Vedi tutti i ${F.n0(ids.length)} titoli</button>`;
    return h;
  }, { wide: true }); const sh = topSheet();
  sh.onAct = t => { if (t.dataset.allex !== undefined) { ui.cls = 's'; ui.exc = i; ui.page = 1; ui.q = ''; sh.close(); refresh(true); $('#main').scrollTop = 0; return true; } return false; };
}
function openIndex(g) {
  const w = G.w, a = w.A[g], f = w.fundMap[g], x = w.idxs.find(z => z.gid === g).d; const S = { range: 252 }; const etf = w.funds.find(z => z.kind === 'e' && z.rule === f.rule);
  const sh = openSheet(esc(a.name), sh => {
    const P = a.ib * w.PX[g] / 100, dr = dayRet(g);
    let h = `<div class="row"><div class="sp"><div class="hero num" id="a-px">${idxLvl(g)}</div><div class="num ${cl(dr)}" id="a-dr">${F.pct(dr, 2)} oggi</div></div><span class="tag">indice</span></div>`;
    h += `<div class="seg" style="margin:12px 0 4px">${[[21, '1M'], [63, '3M'], [126, '6M'], [252, '1A'], [756, '3A'], [1300, 'Max']].map(([n, l]) => `<button data-rng="${n}" class="${S.range === n ? 'on' : ''}">${l}</button>`).join('')}</div><div id="a-ch"></div>`;
    h += `<div class="grid3" style="margin-top:12px">${kvh('1 mese', F.pct(w.ret(g, 21), 1), cl(w.ret(g, 21)))}${kvh('1 anno', F.pct(w.ret(g, 252), 1), cl(w.ret(g, 252)))}${kvh('Componenti', f.mem.length)}</div>`;
    h += `<div class="note">${esc(x.cty)} · ${x.wt === 'px' ? 'pesato per prezzo come il Nikkei e il Dow Jones' : 'pesato per capitalizzazione'} · rivisto ogni trimestre. Include i dividendi reinvestiti ed è espresso in ${x.cu === M.EURI ? 'euro' : M.CUR[x.cu].k}. Un indice non si compra direttamente: ${etf ? 'usa l\'ETF qui sotto.' : 'nessun ETF in gioco lo replica, ma puoi comprarne le società.'}</div>`;
    h += `<button class="btn ac blk" data-deriv="${g}" style="margin:8px 0">Opzioni e futures su ${esc(a.name)}</button>`;
    if (etf) h += `<button class="li" data-asset="${etf.gid}" style="width:100%;text-align:left"><div class="t"><b>${esc(etf.name)}</b><small>${esc(etf.tk)} · TER ${F.n2(etf.ter)}%</small></div><div class="p"><b class="num">${F.px(w.PX[etf.gid])}</b></div></button>`;
    const idx = f.mem.map((m, i) => i).sort((p, q) => f.w[q] - f.w[p]).slice(0, 12);
    h += `<h3>Principali componenti</h3><div class="card list" style="padding:2px 12px">${idx.map(i => `<button class="li" data-asset="${f.mem[i]}"><div class="t"><b>${esc(w.A[f.mem[i]].name)}</b><small>${esc(M.EXCH[w.A[f.mem[i]].ex].city)}</small></div><div class="p num">${F.pc(f.w[i], 1)}</div></button>`).join('')}</div>`;
    return h;
  }, { wide: true, after: sh => { const ser = w.series(g, S.range); const k = a.ib / 100; const fx = a.cu < M.NC ? w.series(w.fxg[a.cu], S.range) : null; const v = ser.v.map((x, i) => fx ? x * k / (fx.v[i] / w.fx0[a.cu]) : x * k); mountChart($('#a-ch', sh.body), v, ser.d, { fv: v => v >= 1000 ? F.n0(v) : F.n2(v), id: 'ix' }); } });
  sh.live = () => { const e = $('#a-px', sh.body); if (e) { e.textContent = idxLvl(g); const d = $('#a-dr', sh.body), dr = dayRet(g); d.className = 'num ' + cl(dr); d.textContent = F.pct(dr, 2) + ' oggi'; } };
  sh.onAct = t => { if (t.dataset.rng) { S.range = +t.dataset.rng; sh.render(); return true; } return false; };
}
function openTutorial(first) {
  const S = { n: 0 };
  const P = [
    ['Obiettivo', `<p><b>Batti gli altri giocatori.</b> Nella tua stagione (da 1 a 10 anni) competi contro 22–25 giocatori simulati, ciascuno con la sua personalità. Vince chi ottiene il rendimento percentuale più alto sul patrimonio iniziale.</p><p>Il patrimonio conta tutto: portafoglio, imprese, società di gestione, banca e assicurazione. A fine stagione guadagni o perdi <b>rating</b>; chiudere nel primo quarto sblocca i livelli più difficili.</p>`],
    ['Il tempo scorre', `<p>Premi <b>▶ Avvia</b> per far scorrere il tempo (<b>Pausa</b> lo ferma) e scegli la velocità con <b>1×, 2×, 3×, 5×</b> (5× è il massimo). Con <b>Salta</b> avanzi subito di <b>1 giorno</b>, <b>1 settimana</b> o <b>1 mese</b>. Quando il gioco è fermo il mercato non si muove: puoi ragionare con calma.</p><p>Notizie, voci e post dei rivali arrivano ogni giorno. Le notizie sono certe, le voci no.</p>`],
    ['Il mondo', `<p><b>${F.n0(M.NS)} azioni</b> su <b>${M.EXCH.length} borse</b> (da Milano a Wall Street, da Tokyo a Riad), <b>${M.IDX.length} indici</b> come FTSE MIB, DAX, S&amp;P 500, Nikkei 225 e Hang Seng.</p><p>Poi <b>21 valute</b> con i loro cambi, materie prime, cripto, titoli di Stato di 14 paesi, obbligazioni societarie, ETF e fondi. Ogni titolo è quotato nella sua valuta (puoi vederlo anche in euro dal Menu) e il tuo patrimonio è in euro: il cambio conta! In <b>Mercato → Borse</b> trovi il numero di società quotate di ogni piazza.</p>`],
    ['Come si investe', `<p>Apri uno strumento e scegli <b>Compra</b>, <b>Vendi</b> o <b>Short</b>. Ci sono spread, commissioni e tasse del 26% sulle plusvalenze: operare troppo costa.</p><p>Per diversificare usa gli <b>ETF</b> sugli indici. Per scommettere sul rialzo di un'azienda guarda utili, PE e dividendi. Puoi usare ordini limite e stop e, se la partita lo consente, la leva fino a 3×.</p>`],
    ['Rivali e social', `<p>In <b>Sfida</b> vedi la classifica, il <b>rivale diretto</b> che ti precede e il <b>Social</b>: i bot commentano il mercato e danno consigli. Gli insider a volte dicono la verità, a volte bluffano.</p><p>Quando il mercato crolla alcuni vanno in panico, quando risale arriva il FOMO: il loro umore sposta davvero i prezzi dei titoli piccoli.</p>`],
    ['Altre strade', `<p>Puoi fondare <b>imprese</b> e quotarle in Borsa, aprire una <b>società di gestione</b> con fondi e ETF tuoi, dirigere una <b>banca</b> o una <b>compagnia assicurativa</b>, comprare e rivendere aziende con il <b>private equity</b>, oppure fare l'<b>amministratore delegato</b> di una società che non è tua, con obiettivi, bonus e promozioni. Nelle partite storiche rivivi le grandi crisi, dalla bolla dotcom al 2022.</p><p>Il codice sfida ti fa giocare lo stesso mercato di un amico. Buona fortuna!</p>`]
  ];
  const sh = openSheet('Tutorial', () => `<div class="row" style="gap:6px;margin-bottom:10px">${P.map((_, i) => `<i style="flex:1;height:4px;border-radius:2px;background:${i <= S.n ? 'var(--ac)' : 'var(--sf2)'}"></i>`).join('')}</div><h2 style="margin:0 0 6px">${P[S.n][0]}</h2><div class="note" style="font-size:14.5px;color:var(--ink)">${P[S.n][1]}</div><div class="row" style="margin-top:12px;gap:8px">${S.n > 0 ? '<button class="btn ghost sp" data-tp="-1">Indietro</button>' : ''}<button class="btn ac sp" data-tp="1">${S.n < P.length - 1 ? 'Avanti' : 'Inizia'}</button></div>`);
  sh.onAct = t => { if (t.dataset.tp) { const d = +t.dataset.tp; if (S.n + d >= P.length) { sh.close(); return true; } S.n = Math.max(0, S.n + d); sh.render(); return true; } return false; };
}

