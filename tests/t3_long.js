// STABILITA' E CALIBRAZIONE: simulazione lunga, volatilita' e ribassi per gruppo. Stampa i numeri (utili per la taratura).
const M=require('./lib.js');const full=process.env.MODE==='full';
const seed=+(process.argv[2]||3),ext=+(process.argv[3]||36),years=+(process.argv[4]||(full?6:2));
const t0=Date.now();const w=new M.World(seed,2,undefined,ext);
const n3=new Set((M.EXCH_NEW3||[]).map(e=>e.k));const G={};for(const e of M.EXCH)for(let i=e.s0;i<e.s1;i++)(G[n3.has(e.k)?'NUOVE':e.k==='mi'?'MI':e.k==='ny'?'NY':'ALTRE']=G[n3.has(e.k)?'NUOVE':e.k==='mi'?'MI':e.k==='ny'?'NY':'ALTRE']||[]).push(i);
const cls={};for(let i=0;i<M.NG;i++){const a=w.A[i];if(a&&'ieb'.includes(a.cls))(cls[a.cls]=cls[a.cls]||[]).push(i)}
const sample=[];for(const k in G)sample.push(...G[k]);for(const k in cls)sample.push(...cls[k].slice(0,300));
const last=new Map(),rets=new Map(),peak=new Map(),dd=new Map();let bad=0;const days=Math.round(years*252);const t1=Date.now();
for(let d=0;d<days;d++){w.step();if(d%5===4)for(const i of sample){const p=w.PX[i];if(!(p>0)||!isFinite(p)){if(w.alive&&w.alive[i]===0)continue;bad++;continue}
 const l=last.get(i);if(l>0){let a=rets.get(i);if(!a){a=[];rets.set(i,a)}a.push(Math.log(p/l))}last.set(i,p);
 const pk=Math.max(peak.get(i)||0,p);peak.set(i,pk);dd.set(i,Math.max(dd.get(i)||0,1-p/pk))}}
const med=x=>{x=x.slice().sort((p,q)=>p-q);return x[x.length>>1]};
const st=ids=>{const v=[],dds=[];for(const i of ids){const a=rets.get(i);if(!a||a.length<40)continue;const m=a.reduce((x,y)=>x+y,0)/a.length;v.push(Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)*Math.sqrt(52));dds.push(dd.get(i))}return{n:v.length,vol:med(v),dd:med(dds)}};
const R={};for(const k in G)R['titoli '+k]=st(G[k]);for(const k in cls)R['classe '+k]=st(cls[k].slice(0,300));
console.log(`  seed${seed} ext${ext} ${years}a  gen ${Date.now()-t0}ms  passo ${((Date.now()-t1)/days).toFixed(0)}ms  non validi ${bad}`);
for(const k in R)console.log(`   ${k.padEnd(14)} n${String(R[k].n).padEnd(6)} vol ${(100*R[k].vol).toFixed(0)}%  ribasso mediano ${(100*R[k].dd).toFixed(0)}%`);
const ok=bad===0&&R['titoli ALTRE']&&R['titoli ALTRE'].vol>.12&&R['titoli ALTRE'].vol<.7&&R['classe i'].vol>.05&&R['classe i'].vol<.35;
console.log('stabilità: '+(ok?'ok':'FALLITO'));process.exit(ok?0:1);
