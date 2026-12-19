// v3.30: vincoli delle richieste ai gestori più vari + scaffale dei prodotti della banca per il consulente dipendente. Uso: node tests/t22_richieste_scaffale.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
// 1) varietà dei vincoli di base
{const G=new M.Game({seed:5,level:2,ext:47,cap:2e6,years:12,sz:.22},false);G.p.cash=9e6;G.createAM('Prova SGR',3e6,true);
 const sig=new Set(),ter=new Set(),st=new Set();let n=0;
 for(const t of ['prev','ass','ban']){for(const cat of Object.keys(M.INST_PROF[t].w)){if(cat==='mon')continue;for(let k=0;k<60;k++){const u=j=>M.hu(900+k*17,t.length*31+cat.length,j);const R=G.instReq(M.INST_PROF[t],cat,u,t);n++;
  sig.add([t,cat,R.stars,R.days,R.vol,R.noHy,R.xc?R.xc[0].max:0].join('|'));st.add(R.stars);if(R.xc)ter.add(R.xc[0].max);ok(R.vol>0&&R.days>=126&&R.stars>=3&&R.stars<=4,'vincolo non valido '+JSON.stringify(R));}}}
 console.log('  combinazioni di vincoli',sig.size,'su',n,'| stelle',[...st].join(','),'| tetti di costo',ter.size);
 ok(sig.size>n*.6,'vincoli ancora troppo uguali: '+sig.size+' su '+n);ok(st.has(4)&&st.has(3),'stelle non variate');ok(ter.size>=4,'pochi tetti al costo');
 // il tetto al costo viene applicato
 const r=G.createFund({kind:'m',prod:'fc',name:'Costoso',tk:'COST',ter:1.9,seed:3e5,rule:{u:'all',n:100,by:'cap'}});ok(r.ok,'fondo non creato');
 const f=G.w.fundMap[r.gid];for(let d=0;d<130;d++)G.advance(1);
 const o={cat:G.instFund(f).cat,req:{vol:2,stars:1,days:21,xc:[{k:'ter',max:.5}]}};const why=G.instCheck(f,o);ok(why.some(x=>/costo del fondo/.test(x)),'tetto al costo non applicato: '+why.join(';'));
 ok(/costo annuo del fondo non oltre/.test(G.instReqTxt(o)),'testo del vincolo di costo mancante');
 const why2=new Set();for(let i=0;i<40;i++)why2.add(M.instWhy({rt:'prev',iss:i,size:1e6+i*1e5},5,100+i*7));ok(why2.size>=4,'motivazioni poco varie');
}
// 2) scaffale della banca
{const G=new M.Game({seed:6,level:2,role:'consulente',emp:true,ext:42,cap:200000,years:8,sz:.22},false);
 const R=G.aeRoster()[0];G.aeStart(R,30000,0,false);
 if(!G.aeJob()){console.log('  (consulente dipendente non avviato: salto)');}else{
  G.aePrefs(true);const sh=G.aeShelf();console.log('  scaffale:',sh.map(x=>x.nm).join(' | '));
  ok(sh.length>=3,'scaffale troppo corto');ok(sh.every(x=>x.nm.includes(R.n)&&Number.isInteger(x.g)&&x.g>=0),'prodotti senza marchio della banca o gid non valido');
  ok(sh.every(x=>G.aeShelfOf(x.g)&&G.aeShelfOf(x.g).k===x.k),'ricerca dello scaffale per gid');
  const cat=G.advCatalog('etf',{});ok(sh.every(x=>cat.some(y=>y.g===x.g)),'prodotto della banca non presente nel catalogo ETF');
 }}
console.log(bad?'  scaffale/richieste: ERRORI '+bad:'  scaffale/richieste: ok');process.exit(bad?1:0);
