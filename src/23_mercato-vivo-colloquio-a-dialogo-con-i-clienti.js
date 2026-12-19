/* ============ Mercato Vivo — colloquio a dialogo con i clienti (consulente) ============
   L'incontro non è più un clic: sono due scambi a scelta multipla. Il tono giusto dipende dall'argomento
   e dal carattere del cliente (ansioso, razionale, avido, diffidente), che si capisce parlandoci.
   Il motore delle ore e della frequenza è quello di advMeet: qui si aggiunge solo l'effetto del dialogo. */
(function () {
  const GP = M.Game.prototype, clp = (x, a, b) => Math.max(a, Math.min(b, x));
  M.TALK_TR = ['ansioso', 'razionale', 'avido', 'diffidente'];
  M.TALK_TRD = { ansioso: 'Si agita facilmente: cerca rassicurazione.', razionale: 'Vuole numeri e ragioni.', avido: 'Pensa soprattutto al rendimento.', diffidente: 'Non si fida dei consulenti: vuole trasparenza.' };
  const TRM = { ansioso: { emp: 3, tec: 0, pro: 1, sal: -3 }, razionale: { emp: 0, tec: 3, pro: 2, sal: -2 }, avido: { emp: -1, tec: 1, pro: 2, sal: 2 }, diffidente: { emp: 1, tec: 2, pro: -1, sal: -4 } };
  const TPM = { stress: { emp: 3, tec: 1, pro: -1, sal: -3 }, cash: { emp: 0, tec: 1, pro: 4, sal: 1 }, goal: { emp: 1, tec: 3, pro: 2, sal: 0 }, cost: { emp: 0, tec: 3, pro: 1, sal: -3 }, calm: { emp: 1, tec: 1, pro: 2, sal: 1 }, pers: { emp: 1, tec: 2, pro: 3, sal: -3 } };
  const ST = { emp: 'Rassicuri', tec: 'Spieghi i dati', pro: 'Proponi un’azione', sal: 'Proponi un prodotto' };
  const TX = {
    stress: { q: n => `${n}: «Ho visto i mercati scendere e non dormo tranquillo. Ho fatto bene a investire? Dovrei uscire?»`, o: { emp: '«Capisco la preoccupazione. Il piano è fatto per periodi come questo: restiamo calmi e ne parliamo quando serve.»', tec: '«Nei dati storici cali così sono frequenti. Il tuo portafoglio è stato costruito per reggerli: guardiamo insieme la perdita massima prevista.»', pro: '«Se vuoi, riduciamo un po’ il rischio e ci mettiamo in una posizione più comoda per te.»', sal: '«È un buon momento per comprare: ho un prodotto che sfrutta proprio i ribassi.»' } },
    cash: { q: n => `${n}: «Ho una bella somma ferma sul conto. Cosa ne facciamo?»`, o: { emp: '«Fai bene a tenerne una parte per stare tranquillo: poi decidiamo con calma.»', tec: '«Il conto non rende e l’inflazione la erode. Tenendo da parte il fondo di emergenza, il resto si può investire seguendo il tuo orizzonte.»', pro: '«Ti preparo subito una proposta coerente con il tuo profilo e i tuoi obiettivi: la guardiamo e se ti convince la facciamo.»', sal: '«Ho un prodotto in evidenza adatto a questo: lo prendiamo ora?»' } },
    goal: { q: n => `${n}: «Possiamo rivedere i miei obiettivi? Voglio capire se sono ancora raggiungibili.»`, o: { emp: '«Certo, ci siamo per questo. Riprendiamo da cosa conta davvero per te.»', tec: '«Guardiamo i numeri: quanto hai, quanto serve, in quanto tempo e con quale rendimento ragionevole.»', pro: '«Se serve, aggiustiamo il piano: più versamenti o tempi più lunghi. Dimmi cosa preferisci.»', sal: '«Per arrivarci in fretta c’è un prodotto più dinamico: ti interessa?»' } },
    cost: { q: n => `${n}: «Mi dici quanto mi costa tutto questo, in tutto? Voglio capirlo bene.»`, o: { emp: '«Hai ragione a chiederlo. Ti spiego tutto senza fretta.»', tec: '«Ti metto in fila commissioni mie, costi dei prodotti e imposte, e quanto pesano nel tempo.»', pro: '«Posso proporti prodotti meno costosi dove ha senso: ti preparo il confronto.»', sal: '«I costi si ripagano con i risultati: guarda questo prodotto che rende molto.»' } },
    calm: { q: n => `${n}: «Va tutto bene, volevo solo sentirti. Qualcosa da dirmi?»`, o: { emp: '«Fa piacere sentirti. Il quadro è tranquillo: nessuna urgenza.»', tec: '«Ti aggiorno su andamento, rischio e distanza dai tuoi obiettivi.»', pro: '«Approfittiamo per rimettere in ordine qualcosa: ti propongo una piccola revisione.»', sal: '«Già che ci siamo, ti faccio vedere un prodotto interessante.»' } },
    pers: { q: n => `${n}: «Una cosa personale: potrei avere bisogno di soldi fra un po’, per una spesa grossa. Cosa mi consigli?»`, o: { emp: '«Grazie di dirmelo. Teniamo la cosa presente e proteggiamo quei soldi.»', tec: '«Mettiamo la cifra e la data: quanto serve va in strumenti stabili, il resto resta investito.»', pro: '«Preparo subito una liquidità dedicata e riduco il rischio sulla parte che ti serve.»', sal: '«Con un prodotto a capitale protetto stai tranquillo e rende bene.»' } }
  };
  const REA = { hi: ['«Ecco, questo mi tranquillizza.»', '«Mi piace come ragioni: grazie.»', '«Sì, è proprio quello che volevo sentirmi dire.»'], mid: ['«Ok, ci penso.»', '«Va bene, vediamo.»', '«Mmm… forse hai ragione.»'], lo: ['«Non mi hai convinto, sinceramente.»', '«Mi sembra che tu non abbia capito cosa mi serve.»', '«Preferirei un altro approccio.»'] };
  GP.advTrait = function (c) { return M.TALK_TR[Math.floor(M.hu(this.st.seed + 4141, c.id, 7) * 4) % 4]; };
  GP.advTalkTopics = function (c) {
    const mr = this.w.macroRecent ? this.w.macroRecent(100) : null, L = this.advLiq(c), g = c.goals.find(x => !x.done && x.kind !== 'emerg' && x.kind !== 'pres'), out = [];
    if ((mr && c.dd < .3) || c.cdd > c.dd * .8) out.push('stress'); if (L.free > Math.max(1500, L.V * .05)) out.push('cash'); if (g) out.push('goal'); out.push('cost');
    const h = M.hu(this.st.seed + 4242, c.id, Math.floor(this.w.day / 5)); if (h < .25) out.push('pers'); out.push('calm');
    const uniq = out.filter((x, i) => out.indexOf(x) === i), t1 = uniq[0], rest = uniq.slice(1), t2 = rest.length ? rest[Math.floor(h * 997) % rest.length] : 'calm';
    return [t1, t2];
  };
  GP.advTalkOpt = function (c, topic, step) {
    const styles = ['emp', 'tec', 'pro', 'sal'], h = M.hu(this.st.seed + 4343, c.id * 7 + step, Math.floor(this.w.day / 5)), drop = Math.floor(h * 4) % 4, tr = this.advTrait(c);
    // se il caso lo permette, nascondo uno stile a caso ma mai tutti i migliori
    let L = styles.filter((s, i) => i !== drop); const best = styles.slice().sort((a, b) => (TPM[topic][b] + TRM[tr][b]) - (TPM[topic][a] + TRM[tr][a]))[0]; if (!L.includes(best)) L[0] = best;
    return L.map(s => ({ s, t: TX[topic].o[s], lab: ST[s] }));
  };
  GP.advTalkOpen = function (cid) {
    const A = this.p.adv, c = A.clients.find(x => x.id === cid); if (!c) return { ok: false, msg: 'Cliente non trovato' };
    if (this.w.day - c.lc < 15) return { ok: false, msg: 'Lo hai sentito da poco' };
    const tp = this.advTalkTopics(c); return { ok: true, S: { cid, step: 0, topics: tp, opts: this.advTalkOpt(c, tp[0], 0), sc: 0, log: [], tr: this.advTrait(c), nt: c.nt || 0, name: c.name.split(' ')[0], rea: '' } };
  };
  GP.advTalkAnswer = function (S, idx) {
    const A = this.p.adv, c = A.clients.find(x => x.id === S.cid); if (!c || S.done) return { ok: false }; const o = S.opts[idx]; if (!o) return { ok: false };
    const topic = S.topics[S.step], tr = S.tr; let sc = TPM[topic][o.s] + TRM[tr][o.s]; if (o.s === 'sal' && c.rr <= 2) sc -= 4; if (o.s === 'pro' && topic === 'stress' && c.rr <= 2) sc += 2;
    sc += (this.rng.u() - .5) * 2; S.sc += sc; S.log.push({ t: topic, s: o.s, sc: Math.round(sc) });
    S.rea = sc >= 3 ? REA.hi[Math.floor(this.rng.u() * 3)] : sc >= 0 ? REA.mid[Math.floor(this.rng.u() * 3)] : REA.lo[Math.floor(this.rng.u() * 3)];
    S.step++; if (S.step >= 2) { S.done = true; return this.advTalkEnd(S); }
    S.opts = this.advTalkOpt(c, S.topics[S.step], S.step); return { ok: true, S };
  };
  GP.advTalkEnd = function (S) {
    const A = this.p.adv, c = A.clients.find(x => x.id === S.cid); if (!c) return { ok: false };
    const r = this.advMeet(S.cid); if (!r || !r.ok) return r || { ok: false };
    const d = clp(S.sc * .55, -7, 7); c.sat = clp(c.sat + d, 0, 100); c.nt = (c.nt || 0) + 1; S.d = d;
    if (d >= 4) A.rep = Math.min(100, A.rep + .12); else if (d <= -3) A.rep = Math.max(0, A.rep - .15);
    const key = S.topics[0], mood = d >= 3 ? 'good' : d >= 0 ? 'ok' : 'worry', t = d >= 3 ? 'Colloquio riuscito: ' + S.name + ' esce più sereno e con più fiducia in te.' : d >= 0 ? 'Colloquio nella norma con ' + S.name + '.' : S.name + ' esce poco convinto dal colloquio: forse hai usato il tono sbagliato.';
    this.advMsg(c, 'op', t, { mood }); S.ok = true; return { ok: true, S, d };
  };
})();

