// Misura completa: rendimenti/volatilità di indice mondiale, settori (cap), regioni e singoli titoli. Uso: node tests/calib_full.js seed ext anni sz
const M=require('./lib.js');const seed=+process.argv[2]||3,ext=+process.argv[3]||46,years=+process.argv[4]||20,sz=+process.argv[5]||.22;
const w=new M.World(seed,2,undefined,ext,sz);const N=M.NS;
const alive=()=>{const a=[];for(let i=0;i<N;i++)if(w.alive[i]&&w.A[i])a.push(i);return a};
let ids=alive();const cap0=ids.map(i=>w.capM(i)),p0=ids.map(i=>w.TI[i]);
const last=ids.map(i=>w.PX[i]);const lastC={};const ann=[];
// serie annuali di settore/regione cap-weighted da prezzi (senza dividendi), ritorni titolo annui
const secR=Array.from({length:11},()=>[]),regR={},wR=[],stockY=[];let prev=ids.map(i=>w.TI[i]);let prevCap=ids.map(i=>w.capM(i));
for(let d=1;d<=years*252;d++){w.step();if(d%252===0){const sr=new Array(11).fill(0),sw=new Array(11).fill(0),rr={},rw={};let tw=0,tr=0;const y=[];
 ids.forEach((i,k)=>{if(!w.alive[i]){y.push(null);return}const r=w.TI[i]/prev[k]-1;y.push(r);const c=prevCap[k]||1;const s=w.sec[i];sr[s]+=r*c;sw[s]+=c;const g=w.reg_[i];rr[g]=(rr[g]||0)+r*c;rw[g]=(rw[g]||0)+c;tw+=c;tr+=r*c;prev[k]=w.TI[i];prevCap[k]=w.capM(i)});
 for(let s=0;s<11;s++)secR[s].push(sw[s]?sr[s]/sw[s]:0);for(const g in rr){(regR[g]=regR[g]||[]).push(rr[g]/rw[g])}wR.push(tr/tw);stockY.push(y)}}
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))},geo=a=>Math.exp(mean(a.map(x=>Math.log(1+x))))-1;
// volatilità titolo: sd dei ritorni annui per titolo, mediana per settore
const K=['tec','fin','san','ene','cic','dif','ind','mat','uti','imm','tel'];const secVol=Array.from({length:11},()=>[]),secMean=Array.from({length:11},()=>[]);let blow=0,tot=0,x10=0;
ids.forEach((i,k)=>{const s=stockY.map(y=>y[k]).filter(v=>v!==null);if(s.length<years*.8)return;secVol[w.sec[i]].push(sd(s));secMean[w.sec[i]].push(geo(s));tot++;if(s.some(v=>v<-.8))blow++;if(Math.pow(w.TI[i]/p0[k],1/years)-1>.25)x10++});
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]||0};
console.log(JSON.stringify({seed,ext,world:{geo:geo(wR),mean:mean(wR),sd:sd(wR),min:Math.min(...wR),max:Math.max(...wR)},
 sec:K.map((k,s)=>({k,geo:+geo(secR[s]).toFixed(3),sd:+sd(secR[s]).toFixed(3),stockVol:+med(secVol[s]).toFixed(3),stockGeo:+med(secMean[s]).toFixed(3)})),
 reg:Object.keys(regR).map(g=>({g,geo:+geo(regR[g]).toFixed(3),sd:+sd(regR[g]).toFixed(3)})),
 stock:{n:tot,blowup:+(blow/tot).toFixed(3),cagr25:+(x10/tot).toFixed(3)}}));
