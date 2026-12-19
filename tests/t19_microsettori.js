// Micro-settori ribilanciati (ext 45): più titoli di difesa, meno banche e servizi IT; ext 44 invariato. Uso: node tests/t19_microsettori.js
const M=require('./lib.js');let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('  ERRORE:',m)}};
const cnt=(seed,ext,sz)=>{const w=new M.World(seed,2,undefined,ext,sz);const c={};let tot=0;for(let i=0;i<M.NS;i++){if(!w.alive[i])continue;tot++;const k=w.sec[i]*4+w.sub[i];c[k]=(c[k]||0)+1}return{c,tot,w}};
for(const seed of [4,9,13]){const a=cnt(seed,44,.22),b=cnt(seed,45,.22);
 const d0=a.c[25]||0,d1=b.c[25]||0,k0=a.c[4]||0,k1=b.c[4]||0,it0=a.c[1]||0,it1=b.c[1]||0;console.log('  seed',seed,'difesa',d0,'→',d1,'banche',k0,'→',k1,'servizi IT',it0,'→',it1,'uffici',a.c[36]||0,'→',b.c[36]||0);
 ok(a.tot===b.tot,'numero di titoli cambiato');ok(d1>=2*d0&&d1>=55,'difesa non aumentata abbastanza '+d0+'→'+d1);ok(k1<=k0*.85,'banche non ridotte '+k0+'→'+k1);ok(it1<=it0*.75,'servizi IT non ridotti');
 ok((b.c[36]||0)>=(a.c[36]||0)&&(b.c[37]||0)>=(a.c[37]||0)*1.5,'immobiliare residenziale/uffici non aumentato');
 const names=new Set();let dup=0;for(let i=0;i<M.NS;i++){if(!b.w.A[i])continue;if(names.has(b.w.A[i].name))dup++;names.add(b.w.A[i].name)}ok(dup===0,'nomi duplicati '+dup);
 const tk=new Set();let dt=0;for(let i=0;i<M.NS;i++){if(!b.w.A[i])continue;if(tk.has(b.w.A[i].tk))dt++;tk.add(b.w.A[i].tk)}ok(dt===0,'ticker duplicati '+dt);
 for(const s of [0,1,2,3,4,5,6,7,8,9,10]){const tot=[0,1,2,3].reduce((x,y)=>x+(b.c[s*4+y]||0),0);const t0=[0,1,2,3].reduce((x,y)=>x+(a.c[s*4+y]||0),0);ok(Math.abs(tot-t0)/b.tot<.02,'peso del settore '+s+' cambiato troppo: '+t0+' → '+tot)}}
console.log(bad?'  micro-settori: ERRORI '+bad:'  micro-settori: ok');process.exit(bad?1:0);
