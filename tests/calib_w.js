// rendimento annuo dell'indice mondiale (E_WORLD) e di qualche altro indice. Uso: node tests/calib_w.js seed ext anni [sz]
const M=require('./lib.js');const seed=+process.argv[2]||3,ext=+process.argv[3]||43,years=+process.argv[4]||20,sz=+process.argv[5]||.1;
const w=new M.World(seed,2,undefined,ext,sz);const ids=[w.E_WORLD,w.E_WORLD+1,w.E_WORLD+2,w.E_WORLD+3,w.E_WORLD+4].filter(g=>w.A[g]);
const last=ids.map(g=>w.PX[g]),tl=ids.map(g=>w.TI[g]),Y=ids.map(()=>[]),T=ids.map(()=>[]);
for(let d=1;d<=years*252;d++){w.step();if(d%252===0)ids.forEach((g,k)=>{Y[k].push(w.PX[g]/last[k]-1);last[k]=w.PX[g];T[k].push(w.TI[g]/tl[k]-1);tl[k]=w.TI[g]})}
console.log(JSON.stringify({seed,ext,names:ids.map(g=>w.A[g].name),px:Y.map(y=>y.map(x=>+x.toFixed(3))),tr:T.map(y=>y.map(x=>+x.toFixed(3)))}));
