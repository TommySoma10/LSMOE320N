// MONDO: generazione e sanità per ext e dimensioni diverse; nomi e ticker.
const M=require('./lib.js');let fails=0;const fail=m=>{fails++;if(fails<20)console.log('  FAIL',m)};
const full=process.env.MODE==='full';
const cases=full?[[47,.22],[47,1],[46,.22],[46,1],[45,.22],[45,1],[44,.22],[44,1],[43,.22],[43,1],[42,.22],[42,1],[41,.22],[41,1],[40,.22],[40,1],[39,.5],[38,.5],[37,1],[36,.5],[35,.22],[34,.5],[20,1]]:[[47,.22],[46,.22],[45,.22],[44,.22],[43,.22],[42,.22],[41,.22],[40,.22],[37,1],[36,.5]];
for(const [ext,sz] of cases){const w=new M.World(7,2,undefined,ext,sz);
 for(const e of M.EXCH){const tk=new Set();let n=0;
  for(let g=e.s0;g<e.s1;g++){const a=w.A[g];if(!a)continue;n++;
   if(!a.name||!a.tk)fail(`${ext}/${sz} ${e.k}: nome o ticker vuoto g${g}`);
   else{if(tk.has(a.tk))fail(`${ext}/${sz} ${e.k}: ticker doppio ${a.tk}`);tk.add(a.tk);}
   if(!(w.PX[g]>0)||!isFinite(w.PX[g]))fail(`${ext}/${sz} prezzo non valido g${g}`);}
  if(n<14&&e.cnt>0)fail(`${ext}/${sz} ${e.k}: solo ${n} titoli`);}
 for(let d=0;d<(full?250:80);d++)w.step();
 let bad=0;for(let i=0;i<M.NG;i++){if(w.alive&&w.alive[i]===0)continue;const p=w.PX[i];if(p!==undefined&&(!isFinite(p)||p<0))bad++}
 if(bad)fail(`${ext}/${sz} ${bad} prezzi non validi dopo la simulazione`);
 if(ext>=34){const n3=M.EXCH_NEW3.map(e=>e.k+':'+(e.cnt-(e.res||0))).join(' ');console.log(`  ext${ext} sz${sz}: NS ${M.NS}, borse nuove ${n3}`)}}
console.log('mondo: '+(fails?fails+' errori':'ok'));process.exit(fails?1:0);
