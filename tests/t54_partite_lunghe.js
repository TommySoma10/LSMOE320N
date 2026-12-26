// Errori trovati facendo giocare ogni ruolo per 10-14 anni. Uso: node tests/t54_partite_lunghe.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  KO',m);}};
// 1) un'obbligazione in valuta estera a scadenza rimborsa 100 nella sua valuta, non 100 euro (titoli personali, delle società e dei clienti del consulente)
for(const ext of [51,52]){const G=new M.Game({seed:9,level:2,ext,years:0,sz:.1,role:'consulente'},false),w=G.w;G.p.cash=5e7;const cr=G.createCompany(24,'Prova Titoli');ok(cr.ok,'società '+cr.msg);const c=cr.c;
 for(let i=0;i<30&&!G.p.adv.clients.length;i++){G.advance(1);for(const pr of G.p.adv.prospects.slice())G.advAccept(pr.id,{aum:.2,fix:0,ent:0,perf:0},true);}const k=G.p.adv.clients[0];ok(k,'nessun cliente');
 const B=w.bonds.filter(b=>!b.def&&b.T>.5&&b.T<60).map(b=>({b,fx:w.fxL[b.cu]})),far=B.filter(x=>x.fx<.05)[0],usd=B.filter(x=>x.fx>.5&&x.fx<.99)[0],eur=B.filter(x=>x.fx===1)[0];ok(far&&eur,'titoli di prova');let n=0;
 for(const x of [far,usd,eur]){if(!x)continue;n++;const g=x.b.gid;x.b.T=.003;const q=1000;G.p.pos[g]={q,c:G.px(g)};c.pf=c.pf||{};c.pf[g]={q,c:G.px(g)};k.pos[g]=q;const v0=q*G.px(g),a=[G.p.cash,c.cash,k.cash];G.advance(1);const P=100*w.fxL[x.b.cu];const d=[G.p.cash-a[0],c.cash-a[1],k.cash-a[2]];
  ok(!G.p.pos[g]&&!c.pf[g]&&!k.pos[g],'titolo non rimborsato');for(let i=0;i<3;i++)ok(Math.abs(d[i]-q*P)<q*P*.02+6e4*(i===1?1:.05),'rimborso sbagliato ext '+ext+' '+((M.CUR[x.b.cu]||{}).k||'EUR')+' caso '+i+': incassati '+d[i].toFixed(0)+' attesi '+(q*P).toFixed(0)+' (valeva '+v0.toFixed(0)+')');}
 ok(n>=2,'poche valute');}
console.log(bad?bad+' errori':'ok errori delle partite lunghe');process.exit(bad?1:0);
