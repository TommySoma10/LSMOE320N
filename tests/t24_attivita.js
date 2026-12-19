// v3.32: ogni sottosettore dei titoli quotati ha almeno un tipo di società; economia sana; nessun NaN dopo un anno di gestione. Uso: node tests/t24_attivita.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const pairs=new Set();M.CTYPES.forEach(T=>{if(T.sub!==undefined)pairs.add(T.sec+'.'+T.sub)});
let miss=[];for(let s=0;s<M.SECT.length;s++)for(let b=0;b<M.SUBS[s].length;b++)if(!pairs.has(s+'.'+b))miss.push(M.SECT[s].k+'.'+b);
console.log('  tipi di società',M.CTYPES.length,'| sottosettori coperti',pairs.size,'su',M.SECT.reduce((a,x,i)=>a+M.SUBS[i].length,0));ok(!miss.length,'sottosettori senza attività: '+miss.join(','));
ok(new Set(M.CTYPES.map(T=>T.k)).size===M.CTYPES.length,'chiavi duplicate');ok(new Set(M.CTYPES.map(T=>T.n)).size===M.CTYPES.length,'nomi duplicati');
ok(M.CT_F16.length>=M.CTYPES.length&&M.CT_S17.length>=M.CTYPES.length,'tabelle di taratura troppo corte');
const G=new M.Game({seed:5,level:2,ext:47,cap:3e7,years:6,sz:.22},false);G.p.cash=3e7;
for(let i=0;i<M.CTYPES.length;i++){const T=M.CTYPES[i];ok(isFinite(T.refP)&&T.refP>0&&isFinite(T.vc)&&T.vc>0&&T.vc<T.refP&&T.prod>0&&T.mkt>0&&T.start>0&&T.d&&T.u,'dati non validi '+T.k);
  const c=G.newCompany(i,'x'),m=G.companyMetrics(c);if(i>=10)ok(m.ebitda>0&&m.ebitda/m.rev<.6&&m.rev<5e5,'economia fuori scala '+T.k+' margine '+(m.ebitda/m.rev).toFixed(2)+' ricavi '+Math.round(m.rev));
  const cc=G.companyCost(i);ok(cc.total>0&&isFinite(cc.total)&&cc.total<3e7,'costo di avvio '+T.k+' '+cc.total);}
let n=0;for(let i=10;i<M.CTYPES.length;i+=3){const r=G.createCompany(i,'Prova '+i,0);if(r.ok)n++;}
for(let d=0;d<260;d++)G.advance(1);
for(const c of G.p.companies){const m=G.companyMetrics(c);ok(isFinite(c.cash)&&isFinite(m.rev)&&isFinite(c.quality),'NaN in '+M.CTYPES[c.type].k)}
const seen=new Set();for(let i=0;i<80;i++){G.genOffers();G.p.offers.forEach(o=>seen.add(o.c.type))}console.log('  società fondate',n,'| tipi visti tra le aziende in vendita',seen.size);ok(seen.size>=40,'poca varietà tra le aziende in vendita');

// abbinamento ai titoli quotati: ogni titolo vivo ha un tipo con stesso settore, e se esiste con stesso sottosettore; dati di mercato sani
let exact=0,tot=0,wrong=0;for(let g=0;g<M.NS;g+=7){if(!G.w.alive[g]||!G.w.A[g])continue;const ti=G.typeForStock(g);tot++;const T=M.CTYPES[ti];if(!T||T.sec!==G.w.sec[g]){wrong++;continue}if(T.sub===G.w.sub[g])exact++;}
console.log('  titoli abbinati',tot,'| stesso sottosettore',(100*exact/tot).toFixed(1)+'%','| settore sbagliato',wrong);ok(wrong===0,'titoli abbinati a settore sbagliato');ok(exact/tot>.97,'abbinamento esatto troppo basso');
let cmN=0;for(let s2=0;s2<M.SECT.length;s2++)for(let b=0;b<M.SUBS[s2].length;b++){const cm=G.comps(s2,b);cmN+=cm.n;if(cm.n>=5)ok(cm.pe>2&&cm.pe<200&&isFinite(cm.dy)&&cm.dy>=0&&cm.dy<.2,'comparabili strani '+s2+'.'+b+' pe '+cm.pe+' dy '+cm.dy);ok(cm.n===0||cm.top.length>0,'top vuoto')}
console.log('  titoli nei 44 sottosettori',cmN);ok(cmN>M.NS*.8,'comparabili: troppi titoli fuori dai sottosettori');
for(let i=0;i<M.CTYPES.length;i++){const m=G.liveSecPe(M.CTYPES[i]),st=M.SECT[M.CTYPES[i].sec].pe;ok(m>=.8*st-1e-9&&m<=1.3*st+1e-9,'multiplo vivo fuori limiti '+M.CTYPES[i].k+' '+m+' vs '+st)}
console.log(bad?'  attività: ERRORI '+bad:'  attività: ok');process.exit(bad?1:0);
