// Richieste su misura dei clienti istituzionali (v3.24). Uso: node tests/t17_richieste.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const mk=(seed,ext)=>{const G=new M.Game({seed,level:2,ext:ext||44,cap:2e6,years:12,sz:.22},false);G.p.cash=9e6;G.createAM('Prova SGR',3e6,true);G.p.am.rep=70;G.amAum=()=>6e8;return G};
// 1) varietà: quante richieste, quali tipi
const seen=[],kinds={};
for(const seed of [4,5,6]){const G=mk(seed);const push=G.instPush;G.instPush=function(o,t){seen.push(o);return push.call(this,o,t)};
 for(let d=0;d<252*6;d++){G.advance(1);if(d%21===0){const S=G.p.am.inst;if(S){S.of=S.of.filter(x=>x.k!=='pl');G.p.am.rep=70}}}}
const cu=seen.filter(o=>o.custom);console.log('  richieste totali',seen.length,'su misura',cu.length);
ok(cu.length>=12,'poche richieste su misura: '+cu.length);
const key=o=>(o.cat)+'|'+(o.th?o.th.t+(o.th.nm||o.th.s+''+o.th.b||o.th.v):'-')+'|'+((o.req.xc||[]).map(c=>c.k).join('+')||'-');
const ks=new Set(cu.map(key));console.log('  combinazioni diverse',ks.size);ok(ks.size>=Math.min(10,cu.length*.5),'richieste troppo ripetitive: '+ks.size+' su '+cu.length);
const cats=new Set(cu.map(o=>o.cat));ok(cats.size>=4,'categorie poco varie: '+[...cats]);
ok(cu.some(o=>o.th&&o.th.t==='sub'),'nessun micro-settore');ok(cu.some(o=>o.th&&o.th.t==='cm'),'nessuna richiesta su materie prime');
ok(cu.some(o=>(o.req.xc||[]).some(c=>c.k==='bw'||c.k==='cmw'||c.k==='corp'||c.k==='reg'||c.k==='sec')),'nessuna fascia di percentuale');
ok(cu.some(o=>o.fk==='e'),'nessuna richiesta di ETF');
const df=cu.filter(o=>o.th&&o.th.t==='sub'&&o.th.s===6&&o.th.b===1).length;console.log('  difesa:',df,'su',cu.length);
const tx=cu.map(o=>M.instCatTxt(o)+' | '+Game_txt(o));function Game_txt(o){return mk(4).instReqTxt(o)}
console.log('  esempi:');for(const t of tx.slice(0,5))console.log('   ',t.slice(0,220));
// 2) il fondo giusto soddisfa i vincoli, quello sbagliato no (difesa)
{const G=mk(4);const w=G.w;const a=G.p.am;
 const r=G.createFund({kind:'m',prod:'fc',name:'Difesa Europa',tk:'DIFX',ter:.9,seed:3e5,rule:{u:'flt',sc:[6],sb:[1],n:40,by:'cap'}});ok(r.ok,'fondo difesa non creato '+(r.msg||''));
 const r2=G.createFund({kind:'m',prod:'fc',name:'Mondo',tk:'MNDX',ter:.9,seed:3e5,rule:{u:'all',n:100,by:'cap'}});ok(r2.ok,'fondo mondo non creato');
 const f=w.fundMap[r.gid],g=w.fundMap[r2.gid];const F=G.instFund(f);console.log('  fondo difesa: quota micro',(G.instThShare(F,{t:'sub',s:6,b:1})*100).toFixed(0)+'%','titoli',f.mem.length,'top',(F.top*100).toFixed(1)+'%');
 ok(G.instThShare(F,{t:'sub',s:6,b:1})>.9,'il fondo difesa non è in difesa');ok(G.instThShare(G.instFund(g),{t:'sub',s:6,b:1})<.2,'il fondo mondo risulta in difesa');
 for(let d=0;d<130;d++)G.advance(1);
 const o={cat:'eq',th:{t:'sub',s:6,b:1},req:{vol:.5,stars:1,days:70,xc:[{k:'top',max:.5},{k:'reg',v:2,lo:0,hi:1}]}};ok(G.instCheck(f,o).length===0,'fondo difesa respinto: '+G.instCheck(f,o).join(';'));
 ok(G.instCheck(g,o).length>0,'fondo mondo accettato per difesa');const o2={cat:'eq',req:{vol:.5,stars:1,days:70,xc:[{k:'top',max:.001}]}};ok(G.instCheck(f,o2).some(x=>/titolo/.test(x)),'tetto sul titolo non applicato');
 // accettazione di una richiesta su misura con il fondo giusto
 const S=G.instS();const off={id:0,k:'man',iss:99,rn:'Cassa Test',rt:'prev',cat:'eq',cls:'eq',th:{t:'sub',s:6,b:1},size:2e6,want:2e6,P:1e9,fee:.4,req:Object.assign({},o.req,{rep:30,ticket:1e6,noHy:false,esg:false}),exp:G.w.day+100,cn:0,custom:1};G.instPush(off,'x');
 const res=G.instAnswer(off.id,0);ok(res.ok,'accettazione rifiutata '+res.msg);
 const off2={id:0,k:'man',iss:98,rn:'Cassa Due',rt:'prev',cat:'gld',cls:'gld',th:{t:'cm',nm:'Energia',set:[0,1]},size:2e6,want:2e6,P:1e9,fee:.3,req:{vol:.5,stars:1,days:70,rep:30,xc:[]},exp:G.w.day+100,cn:0,custom:1};G.instPush(off2,'y');
 const r3=G.instAnswer(off2.id,0);ok(!r3.ok&&G.p.am.inst.of.some(x=>x.id===off2.id),'senza fondo adatto la richiesta su misura deve restare aperta: '+r3.msg);
 // fondo materie prime energia: creazione e verifica
 const r4=G.createFund({kind:'m',prod:'fc',name:'Energia comm',tk:'ENCM',ter:.9,seed:3e5,rule:{cls:'c',n:2}});console.log('  fondo commodity creato',r4.ok,r4.msg||'');
 const js=G.serialize(),L=M.Game.load(typeof js==='string'?js:JSON.stringify(js));ok(L.p.am.inst.ms.length===G.p.am.inst.ms.length,'mandati persi nel salvataggio');ok(L.p.am.inst.of.some(x=>x.id===off2.id&&x.custom),'proposta su misura persa nel salvataggio');
}
// 3) ext 44 e vecchie partite: nessun errore
{const G=mk(7,40);for(let d=0;d<252*3;d++)G.advance(1);ok(true,'')}
console.log(bad?'  richieste: ERRORI '+bad:'  richieste: ok');process.exit(bad?1:0);
