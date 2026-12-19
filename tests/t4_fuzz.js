const M=require('./lib.js');
const full=process.env.MODE==='full';const seed=+(process.argv[2]||5),months=+(process.argv[3]||(full?18:6));
let fails=0;const fail=(m)=>{fails++;if(fails<15)console.log('FAIL',m)};
const roles=full?Object.keys(M.ROLES):['trader','gestore','consulente'];
function rnd(s){let x=s>>>0||1;return()=>((x=Math.imul(x^x>>>15,0x2c1b3c6d)>>>0,x=Math.imul(x^x>>>12,0x297a2d39)>>>0,(x^x>>>15)>>>0)/4294967296)}
for(const role of roles){
 const R=rnd(seed*31+role.length);let G;
 try{G=new M.Game({seed,level:2,role,years:4});}catch(e){fail('ctor '+role+' '+e.message);continue}
 const n3=M.EXCH_NEW3.map(e=>e.k);
 for(let m=0;m<months;m++){
  for(let k=0;k<6;k++){const g=Math.floor(R()*M.NG);const q=Math.ceil(R()*40)*(R()<.3?-1:1);
   try{G.order(g,q,true);}catch(e){fail(role+' order '+g+' '+e.message.slice(0,80))}}
  try{const e=M.EXCH[Math.floor(R()*M.EXCH.length)];G.order(e.s0+Math.floor(R()*(e.s1-e.s0)),5,true);}catch(e){fail(role+' order borsa '+e.message.slice(0,80))}
  try{const cu=M.CUR[Math.floor(R()*M.CUR.length)];if(cu&&cu.k!=='EUR'){const i=M.CUR.indexOf(cu);R()<.6?G.fxBuy(i,500):G.fxSell(i,50);}}catch(e){fail(role+' fx '+e.message.slice(0,80))}
  try{G.advance(21);}catch(e){fail(role+' advance m'+m+' '+e.message.slice(0,100));break}
  if(m%6===5){let js,L;try{js=G.serialize();L=M.Game.load(typeof js==='string'?js:JSON.stringify(js));}catch(e){fail(role+' save/load '+e.message.slice(0,100));continue}
   const c1=G.p.cash,c2=L.p.cash;if(Math.abs(c1-c2)>1e-6*Math.max(1,Math.abs(c1)))fail(role+' cash diverso dopo load '+c1+' vs '+c2);
   try{L.advance(10);G.advance(10);if(Math.abs(L.p.cash-G.p.cash)>1e-3*Math.max(1,Math.abs(G.p.cash)))fail(role+' divergenza dopo load+10gg '+L.p.cash+' '+G.p.cash)}catch(e){fail(role+' dopo load '+e.message.slice(0,100))}}
  if(!isFinite(G.p.cash))fail(role+' cash non finito');
 }
 console.log('  ruolo',role,'ok');
}
console.log('giocatore casuale: '+(fails?fails+' errori':'ok'));process.exit(fails?1:0);
