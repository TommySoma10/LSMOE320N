// ETF e fondi a leva e inversi (ext 43). Uso: node tests/t15_leva.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const mk=(ext,o)=>new M.Game(Object.assign({seed:4,level:2,ext,cap:2e6,years:8,sz:.22},o||{}),false);
// 1) il mondo: ext 42 senza prodotti a leva, ext 43 con 20 prodotti
{const a=mk(42),b=mk(43);ok(a.w.funds.filter(f=>f.lev).length===0,'ext 42 ha prodotti a leva');const L=b.w.funds.filter(f=>f.lev);ok(L.length===20,'prodotti a leva nel mondo: '+L.length);
 const tk=new Set(b.w.funds.map(f=>f.tk));ok(tk.size===b.w.funds.length,'ticker duplicati');
 for(const f of L){ok(M.cls(f.gid)==='e'&&f.kind==='e'&&f.ter>=.5,'prodotto non valido '+f.tk);ok(M.fundKind(f)==='Leva e inversi','categoria '+f.tk)}
 // il resto del mondo non cambia: prezzi di sistema e rng
 a.advance(120);b.advance(120);let dif=0;for(const f of a.w.funds){const g=f.gid;if(Math.abs(a.w.PX[g]-b.w.PX[g])>1e-9*Math.max(1,a.w.PX[g]))dif++}ok(dif===0,'prezzi di sistema diversi tra ext 42 e 43: '+dif);
 ok(JSON.stringify(a.w.rng.s)===JSON.stringify(b.w.rng.s),'rng del mondo diverso tra ext 42 e 43');}
// 2) la leva: pendenza giornaliera rispetto al paniere non levato, decadimento, tetto di perdita
{const G=mk(43),w=G.w,by=t=>w.funds.find(f=>f.tk===t);const pairs=[['MND2X','MV1000',2],['MND3X','MV1000',3],['MNDINV','MV1000',-1],['USA2X','NAM500',2]];const X={},Y={};for(const [a] of pairs){X[a]=[]}
 const base={};for(const [a,b] of pairs)base[a]=by(b);const rets={};for(const [a,b] of pairs){rets[a]=[]}const rb={};for(const [a,b] of pairs)rb[b]=[];
 for(let d=0;d<(process.env.MODE==='full'?500:300);d++){G.advance(1);for(const [a,b,l] of pairs){rets[a].push(w.TR[by(a).gid]);rb[b].length<=d&&rb[b].push(w.TR[by(b).gid])}}
 for(const [a,b,l] of pairs){const x=rb[b],y=rets[a],n=x.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=x[i];my+=y[i]}mx/=n;my/=n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)**2}const beta=sxy/sxx;console.log('  ',a,'pendenza giornaliera rispetto a',b,beta.toFixed(2));ok(Math.abs(beta-l)<.12*Math.abs(l)+.05,a+' pendenza '+beta.toFixed(2)+' attesa '+l);ok(Math.min(...y)>=-.9-1e-9,a+' perdita giornaliera oltre il 90%')}
 for(const f of w.funds.filter(f=>f.lev)){ok(isFinite(w.PX[f.gid])&&w.PX[f.gid]>0,'prezzo non valido '+f.tk)}}
// decadimento da volatilità: con un percorso laterale volatile il prodotto 2x perde rispetto al paniere
{const G=mk(43),w=G.w;const f=w.funds.find(x=>x.tk==='ORO2X'),b=w.funds.find(x=>x.tk==='ORO');let worse=0,tot=0;let nav0=w.PX[f.gid],nb0=w.PX[b.gid];
 for(let y=0;y<6;y++){G.advance(252);const r2=w.PX[f.gid]/nav0-1,rb=w.PX[b.gid]/nb0-1;nav0=w.PX[f.gid];nb0=w.PX[b.gid];tot++;if(Math.abs(rb)<.08&&r2<2*rb)worse++}console.log('  anni laterali con 2x sotto il doppio:',worse,'su',tot);}
// 3) prodotti del giocatore
{const G=mk(43);G.p.cash=9e6;G.createAM('Leva SGR',3e6,true);const a=G.p.am;
 const mkf=(o)=>G.createFund(Object.assign({kind:'e',name:'Prova leva',tk:'PLV'+(o.n||0),ter:.05,seed:300000,rule:{u:'all',n:100,by:'cap'}},o));
 const r2=mkf({lev:3,n:1});ok(r2.ok,'ETF 3x non creato '+r2.msg);const f2=G.w.fundMap[r2.gid];ok(f2.lev===3&&f2.ter>=.7,'TER minimo non applicato '+f2.ter);
 const r3=mkf({lev:-1,n:2,tk:'PLVINV'});ok(r3.ok&&G.w.fundMap[r3.gid].ter>=.55,'ETF inverso');
 const r4=mkf({kind:'m',prod:'fc',lev:2,n:3,tk:'PLVFND',ter:.9});ok(r4.ok,'fondo 2x non creato '+r4.msg);
 const r5=mkf({kind:'m',prod:'fp',lev:2,n:4,tk:'PLVFP'});ok(!r5.ok,'fondo pensione a leva accettato');const r6=mkf({lev:5,n:5,tk:'PLV5'});ok(!r6.ok,'leva 5 accettata');
 const old=mk(42);old.p.cash=9e6;old.createAM('Vecchia SGR',3e6,true);const r7=old.createFund({kind:'e',name:'Prova',tk:'PLVOLD',ter:.3,seed:300000,rule:{u:'all',n:100,by:'cap'},lev:2});ok(!r7.ok,'leva accettata in partita ext 42');
 ok(G.terRange(r2.gid).min>=.7,'terRange senza leva');
 G.advance(160);const px0=G.w.PX[r2.gid];const js=G.serialize(),L=M.Game.load(typeof js==='string'?js:JSON.stringify(js));const lf=L.w.fundMap[r2.gid];ok(lf&&lf.lev===3,'leva persa dopo il ricarico');
 const f=x=>x.w.PX[r2.gid].toPrecision(7);ok(f(G)===f(L),'prezzo diverso dopo il ricarico');for(let i=0;i<90;i++){G.advance(1);L.advance(1)}ok(Math.abs(G.w.PX[r2.gid]/L.w.PX[r2.gid]-1)<1e-6,'evoluzione diversa dopo il ricarico '+f(G)+' '+f(L));ok(JSON.stringify(G.w.rng.s)===JSON.stringify(L.w.rng.s),'rng del mondo diverso');
 // consulente: idoneità
 const cA=new M.Game({seed:5,level:2,role:'consulente',ext:43,cap:2e5,years:6,sz:.22},false);const c=cA.advGen(10);c.rr=2;c.rs=2;const lf2=cA.w.funds.find(x=>x.tk==='MND3X');cA.advArrive&&0;
 const adv=cA.p.adv;adv.clients.push(c);const gid=lf2.gid;c.pos={};c.pos[gid]=Math.max(1,c.v0*.2/cA.w.PX[gid]);const v=cA.advViol(c);ok(v.some(x=>x.k==='lev'),'nessuna violazione per prodotto a leva in un cliente prudente');
 const e=cA.advEtfBy({kind:M.fundKind(cA.w.funds.find(x=>x.tk==='MV1000'))});ok(!e||!e.lev,'il consulente propone un ETF a leva');
 ok(M.ACF.etf.find(x=>x.k==='f1').o.some(x=>x[0]==='Leva e inversi'),'filtro mancante');
 const cat=G.advCatalog('etf',{f1:'Leva e inversi'});const arr=Array.isArray(cat)?cat:(cat&&cat.list)||[];ok(arr.length>=20,'filtro catalogo: '+arr.length);}
console.log(bad?'  leva: ERRORI '+bad:'  leva: ok');process.exit(bad?1:0);
