// CAGR per indice (cls i) dopo N anni, ordinato. Uso: node tests/calib_i.js seed ext anni sz
const M=require('./lib.js');const seed=+process.argv[2]||3,ext=+process.argv[3]||43,years=+process.argv[4]||10,sz=+process.argv[5]||.1;
const w=new M.World(seed,2,undefined,ext,sz);const idx=[];for(let i=0;i<M.NG;i++){const a=w.A[i];if(a&&a.cls==='i')idx.push(i)}
const p0=idx.map(i=>w.PX[i]);for(let d=0;d<years*252;d++)w.step();
const r=idx.map((i,k)=>({n:w.A[i].name,c:Math.pow(w.PX[i]/p0[k],1/years)-1,reg:w.A[i].ct||''})).sort((a,b)=>b.c-a.c);
console.log(r.slice(0,12).map(x=>x.n.slice(0,30)+' '+(x.c*100).toFixed(1)).join('\n'));console.log('...');console.log(r.slice(-6).map(x=>x.n.slice(0,30)+' '+(x.c*100).toFixed(1)).join('\n'));
const m=r.map(x=>x.c).sort((a,b)=>a-b);console.log('mediana',m[m.length>>1].toFixed(3),'p25',m[m.length>>2].toFixed(3),'p75',m[m.length*3>>2].toFixed(3));
