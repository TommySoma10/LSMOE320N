// Bilanciamento prodotti a leva. Uso: node tests/bal_leva.js seed ext anni
const M=require('./lib.js');const seed=+process.argv[2]||4,ext=+process.argv[3]||43,yrs=+process.argv[4]||6;
const G=new M.Game({seed,level:2,ext,cap:2e6,years:yrs+2,sz:.22},false);G.p.cash=9e6;G.createAM('Bal SGR',3e6,true);
const mk=(lev,n,ter)=>{const r=G.createFund({kind:'e',name:'Bal '+n,tk:'BAL'+n,ter,seed:300000,rule:{u:'all',n:100,by:'cap'},lev});return r.ok?G.w.fundMap[r.gid]:(console.log('KO',r.msg),null)};
const P=[mk(0,0,.3),mk(2,2,.7),mk(3,3,.95),mk(-1,1,.8)];
const W=G.w,S={};for(const t of['MND2X','MND3X','MNDINV','USA3X','TEC3X']){const f=W.funds.find(x=>x.tk===t);if(f)S[t]=f}
const base=W.funds.find(f=>f.tk==='MV1000');const p0={};for(const k in S)p0[k]=W.PX[S[k].gid];const b0=W.PX[base.gid];
const keys=Object.keys(S);const rows=[];
const aumOf=f=>f.aum!==undefined?f.aum:(f.nav!==undefined?f.nav:0);
for(let y=1;y<=yrs;y++){G.advance(252);const r={y,idx:(W.PX[base.gid]/b0-1)};for(const k of keys)r[k]=W.PX[S[k].gid]/p0[k]-1;r.aum=P.map(f=>f?Math.round((f.aum||f.size||0)/1e6)+'M':'-').join('/');rows.push(r)}
console.log(JSON.stringify({seed,ext,keys:Object.keys(P[0]||{}).filter(k=>/aum|size|flow|nav|fee/i.test(k)),rows:rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(2):v])))}));
