// Quote di settore per borsa: node tests/calib_exch.js [ext] [sz]
const M=require('./lib.js');const ext=+process.argv[2]||46,sz=+process.argv[3]||1;const K=['tec','fin','san','ene','cic','dif','ind','mat','uti','imm','tel'];
const agg={};for(const seed of [4,9,13]){const w=new M.World(seed,2,undefined,ext,sz);for(let i=0;i<M.NS;i++){if(!w.alive[i])continue;const e=M.EXCH[w.exch[i]].k;const a=agg[e]=agg[e]||{n:0,s:new Array(11).fill(0),b:0,d:0};a.n++;a.s[w.sec[i]]++;if(w.sec[i]===1&&w.sub[i]===0)a.b++;if(w.sec[i]===6&&w.sub[i]===1)a.d++}}
console.log('borsa   n   '+K.join('  '));
for(const e of Object.keys(agg)){const a=agg[e];console.log(e.padEnd(5),String(Math.round(a.n/3)).padStart(5),a.s.map(x=>String(Math.round(100*x/a.n)).padStart(3)).join(' '),' banche/fin',(a.s[1]?Math.round(100*a.b/a.s[1]):0)+'%','dif',Math.round(a.d/3))}
