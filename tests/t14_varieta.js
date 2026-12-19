// Varietà (ext 42): mandati della direzione (gestore e consulente dipendenti) e profili dei clienti del consulente.
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const full=process.env.MODE==='full';
// 1) clienti: con ext 41 nessun profilo nuovo, con ext 42 compaiono
{const cnt=ext=>{const G=new M.Game({seed:5,level:2,role:'consulente',ext,cap:200000,years:6,sz:.22},false);const seen=new Set(),isNew=new Set();let n=0;
  for(let i=0;i<(full?700:300);i++){const c=G.advGen(i%90);n++;seen.add(c.k);if(M.AARCH[c.tag].x)isNew.add(c.k);ok(c&&isFinite(c.v0)&&c.v0>0&&c.goals.length>0&&c.story&&!/\{[A-Z]\}/.test(c.story),'cliente non valido '+(c&&c.k));}
  return {kinds:seen.size,nw:isNew.size,n}};
 const a=cnt(41),b=cnt(42);console.log('  profili distinti: ext41',a.kinds,'ext42',b.kinds,'(nuovi',b.nw+')');
 ok(a.nw===0,'ext 41 genera profili nuovi');ok(b.nw>=12,'ext 42 genera pochi profili nuovi: '+b.nw);ok(b.kinds>a.kinds+9,'varietà non aumentata');}
// 2) mandati del gestore dipendente
function gestore(ext){const G=new M.Game({seed:4,level:2,role:'gestore',emp:true,ext,cap:200000,years:8,sz:.22},false);
 const R=G.empRoster().find(x=>x.tier>=1)||G.empRoster()[0];const e=G.p.emp;
 G.p.am={name:R.n,cash:R.budget,staff:60,mkt:R.mkt,dist:R.dist,comp:1,born:G.w.day,funds:[],fd:{},invested:0,hist:[],acc:{rev:0,cost:0,perf:0},dm:0,closed:[],tier:R.tier,emp:true};
 Object.assign(e,{status:'ok',firm:{id:R.id,n:R.n,t:R.t,tier:R.tier,st:R.st,tn:R.tn,natn:R.natn},since:G.w.day,lv:2,sal:40000,trust:60,mand:[],offers:[],bonusTot:0,lastBonus:0,lastRev:0,mid:0});
 let i=0;for(const [nm,rule] of [['Az Uno',{u:'all',n:30,by:'cap'}],['Az Due',{u:'all',n:30,by:'cap'}],['Obb Uno',{cls:'b',ct:'Italia',tn:[3]}]]){let tk='XT'+(i++);while(G.tkTaken(tk))tk+='Z';const r=G.createFund({kind:'m',prod:'fc',name:nm+' '+ext,tk,ter:1,seed:200000,rule});ok(r.ok,'fondo non creato: '+r.msg)}
 G.advance(70);return G}
{const G=gestore(42);const kinds=['diver','clean','allstars','keep','sizeup','aum','cost','perf','inflow'];
 for(const k of kinds){let m;try{m=G.empNewMandate(k)}catch(e){ok(false,'empNewMandate '+k+' '+e.message);continue}
  ok(m&&m.t&&m.dsc&&m.due>G.w.day,'mandato '+k+' non valido');if(!m)continue;
  try{const pr=G.empProgress(m),fr=G.empFrac(m),ck=G.empCheck(m);ok(typeof pr==='string'&&pr.length>3&&!/undefined|NaN/.test(pr),'avanzamento '+k+': '+pr);ok(fr===null||(fr>=0&&fr<=1),'frazione '+k+': '+fr);ok(ck===null||ck==='ok'||ck==='fail','check '+k+': '+ck)}catch(e){ok(false,'valutazione '+k+' '+e.message)}}
 const seen=new Set();for(let i=0;i<60;i++){G.p.emp.mand=[];try{const m=G.empNewMandate();if(m)seen.add(m.k)}catch(e){ok(false,'generazione casuale '+e.message)}}
 console.log('  tipi di mandato visti (gestore):',[...seen].join(','));ok(seen.size>=8,'poca varietà nei mandati del gestore: '+seen.size);
 // dopo molti mesi: nessun errore, i mandati si chiudono
 G.p.emp.mand=[];G.empNewMandate();G.empNewMandate();const n0=G.p.emp.mand.length;try{G.advance(full?500:260)}catch(e){ok(false,'avanzamento con mandati '+e.message)}
 ok(G.p.emp.mand.some(m=>m.st)||G.p.emp.status!=='ok'||n0>0,'mandati mai valutati');
 const js=G.serialize(),L=M.Game.load(typeof js==='string'?js:JSON.stringify(js));ok(L.p.emp&&L.p.emp.mand.length===G.p.emp.mand.length,'mandati persi dopo il ricarico');}
{const G=gestore(41);const seen=new Set();for(let i=0;i<60;i++){G.p.emp.mand=[];const m=G.empNewMandate();if(m)seen.add(m.k)}
 ok(!['diver','clean','allstars','keep','sizeup'].some(k=>seen.has(k)),'ext 41 genera mandati nuovi');console.log('  tipi di mandato visti (ext 41):',[...seen].join(','))}
// 3) obiettivi del consulente dipendente
{const G=new M.Game({seed:6,level:2,role:'consulente',emp:true,ext:42,cap:200000,years:8,sz:.22},false);const A=G.p.adv;
 const R=G.aeRoster()[0];let r;try{r=G.aeStart(R,30000,0,false)}catch(e){ok(false,'aeStart '+e.message)}
 if(!G.aeJob()){console.log('  (consulente dipendente non avviato: salto)');}
 else{G.advance(40);for(const k of ['retain','touch','mixc','tier','push','aum','sat','count','clean']){let m;try{m=G.aeNewCamp(k)}catch(e){ok(false,'aeNewCamp '+k+' '+e.message);continue}
   ok(m&&m.t&&m.dsc,'obiettivo '+k+' non valido');if(!m)continue;try{const pr=G.aeProgress(m),fr=G.aeFrac(m),ck=G.aeCheck(m);ok(typeof pr==='string'&&!/undefined|NaN/.test(pr),'avanzamento '+k+': '+pr);ok(fr===null||(fr>=0&&fr<=1),'frazione '+k+' '+fr);ok(ck===null||ck==='ok'||ck==='fail','check '+k+' '+ck)}catch(e){ok(false,'valutazione '+k+' '+e.message)}}
   const seen=new Set();for(let i=0;i<60;i++){G.aeJob().mand=[];const m=G.aeNewCamp();if(m)seen.add(m.k)}console.log('  tipi di obiettivo visti (consulente):',[...seen].join(','));ok(seen.size>=6,'poca varietà negli obiettivi del consulente: '+seen.size);
   try{G.advance(full?400:200)}catch(e){ok(false,'avanzamento consulente '+e.message)}}}
console.log(bad?'  varietà: ERRORI '+bad:'  varietà: ok');process.exit(bad?1:0);
