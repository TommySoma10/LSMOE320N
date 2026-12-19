// Ripartizioni di riferimento GICS/MSCI ACWI (ext 46): quote dei settori e dei micro-settori. Uso: node tests/t20_riferimenti.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const TG=[13.3,19.2,7.4,3.9,9.1,6.4,17.2,9.0,5.3,4.2,4.9];
M.FB46.forEach((r,s)=>r.forEach((L,k)=>L.forEach(w=>ok(M.subOf(s,w)===k,'parola di riserva '+w+' nel sottosettore sbagliato'))));
for(const seed of [4,9,13]){const w=new M.World(seed,2,undefined,46,1);const t=new Array(11).fill(0),c={};let n=0;
 for(let i=0;i<M.NS;i++){if(!w.alive[i])continue;n++;t[w.sec[i]]++;const k=w.sec[i]*4+w.sub[i];c[k]=(c[k]||0)+1}
 const sh=t.map(x=>100*x/n);console.log('  seed',seed,'n',n,sh.map(x=>x.toFixed(1)).join(' '),'| difesa',(100*(c[25]||0)/n).toFixed(1)+'%','=',(100*(c[25]||0)/t[6]).toFixed(0)+'% industria','| banche',(100*(c[4]||0)/t[1]).toFixed(0)+'% finanza');
 sh.forEach((x,s)=>ok(Math.abs(x-TG[s])<=1.6,'settore '+M.SECT[s].k+' '+x.toFixed(1)+' lontano dal riferimento '+TG[s]));
 const df=100*(c[25]||0)/n;ok(df>=1.2&&df<=2.6,'difesa '+df.toFixed(2)+'% del totale fuori range');ok((c[25]||0)/t[6]>=.07&&(c[25]||0)/t[6]<=.15,'difesa/industria fuori range');
 const bk=(c[4]||0)/t[1];ok(bk>=.35&&bk<=.47,'banche/finanza '+bk.toFixed(2));
 for(let s=0;s<11;s++)for(let k=0;k<4;k++){const f=100*(c[s*4+k]||0)/t[s];const T=M.SUBT46[s][k];ok(Math.abs(f-T)<=Math.max(6,T*.35)||(s===1&&k===0),'micro-settore '+s+'.'+k+' '+f.toFixed(0)+'% vs '+T+'%')}
 const names=new Set();let d=0;for(let i=0;i<M.NS;i++){if(!w.A[i])continue;if(names.has(w.A[i].name))d++;names.add(w.A[i].name)}ok(d===0,'nomi duplicati '+d);
 const tk=new Set();let dt=0;for(let i=0;i<M.NS;i++){if(!w.A[i])continue;if(tk.has(w.A[i].tk))dt++;tk.add(w.A[i].tk)}ok(dt===0,'ticker duplicati '+dt);
}
const a=new M.World(4,2,undefined,45,.22),b=new M.World(4,2,undefined,45,.22);let diff=0;for(let i=0;i<M.NS;i++)if(a.sec[i]!==b.sec[i]||a.sub[i]!==b.sub[i])diff++;ok(diff===0,'ext 45 non deterministico');
console.log(bad?'  riferimenti: ERRORI '+bad:'  riferimenti: ok');process.exit(bad?1:0);
