// CALIBRAZIONE: confronta il mercato simulato con ordini di grandezza reali. Uso: node tests/calib.js seed ext anni [sz]
const M=require('./lib.js');const seed=+process.argv[2]||3,ext=+process.argv[3]||37,years=+process.argv[4]||10,sz=+process.argv[5]||.22;
const w=new M.World(seed,2,undefined,ext,sz);
const idx=[];for(let i=0;i<M.NG;i++){const a=w.A[i];if(a&&a.cls==='i')idx.push(i)}
const stk=[];for(const e of M.EXCH)for(let g=e.s0;g<e.s1;g++)if(w.A[g]&&w.A[g].cls==='s')stk.push(g);
const days=years*252;const yrI=idx.map(()=>[]),yrS=[];const startI=idx.map(i=>w.PX[i]);let lastI=startI.slice();
const sLast=new Map(stk.map(g=>[g,w.PX[g]])),sPk=new Map(stk.map(g=>[g,w.PX[g]])),sDD=new Map(stk.map(g=>[g,0])),sRet=new Map(stk.map(g=>[g,[]]));
const stkYear=[];let sY0=new Map(stk.map(g=>[g,w.PX[g]]));
for(let d=1;d<=days;d++){w.step();
 if(d%5===0)for(const g of stk){const p=w.PX[g];if(!(p>0))continue;const l=sLast.get(g);if(l>0)sRet.get(g).push(Math.log(p/l));sLast.set(g,p);const pk=Math.max(sPk.get(g),p);sPk.set(g,pk);sDD.set(g,Math.max(sDD.get(g),1-p/pk))}
 if(d%252===0){idx.forEach((i,k)=>{const p=w.PX[i];yrI[k].push(p/lastI[k]-1);lastI[k]=p});
  const ys=[];for(const g of stk){const p=w.PX[g],a=sY0.get(g);if(p>0&&a>0)ys.push(p/a-1);sY0.set(g,p)}stkYear.push(ys)}}
const q=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(p*a.length))]};
const allY=[].concat(...yrI);const volS=[],dds=[];for(const g of stk){const a=sRet.get(g);if(a.length<100)continue;const m=a.reduce((x,y)=>x+y,0)/a.length;volS.push(Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)*Math.sqrt(52));dds.push(sDD.get(g))}
const cagr=idx.map((i,k)=>Math.pow(w.PX[i]/startI[k],1/years)-1);
const sy=[].concat(...stkYear);
const out={seed,ext,sz,anni:years,
 indici_n:idx.length,indice_rend_annuo_med:q(cagr,.5),indice_anno_p5:q(allY,.05),indice_anno_p95:q(allY,.95),
 indice_anni_sopra35:allY.filter(x=>x>.35).length/allY.length,indice_anni_sotto_m25:allY.filter(x=>x<-.25).length/allY.length,indice_anno_min:Math.min(...allY),indice_anno_max:Math.max(...allY),
 titolo_vol_p25:q(volS,.25),titolo_vol_med:q(volS,.5),titolo_vol_p75:q(volS,.75),titolo_ribasso_med:q(dds,.5),titolo_ribasso_p90:q(dds,.9),
 titolo_anno_med:q(sy,.5),titolo_anno_p5:q(sy,.05),titolo_anno_p95:q(sy,.95),titolo_anni_sopra100:sy.filter(x=>x>1).length/sy.length,titolo_anni_sotto_m60:sy.filter(x=>x<-.6).length/sy.length};
console.log(JSON.stringify(out));
