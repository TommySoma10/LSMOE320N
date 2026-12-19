// Quote dei settori per numero di titoli (ext e sizing): node tests/calib_sec.js [ext]
const M=require('./lib.js');const ext=+process.argv[2]||45;const K=['tec','fin','san','ene','cic','dif','ind','mat','uti','imm','tel'];
const tot=new Array(11).fill(0);let n=0;const sub=new Array(44).fill(0);
for(const seed of [4,9,13,21,33]){const w=new M.World(seed,2,undefined,ext,.22);for(let i=0;i<M.NS;i++){if(!w.alive[i])continue;tot[w.sec[i]]++;sub[w.sec[i]*4+w.sub[i]]++;n++}}
console.log(K.map((k,i)=>k+' '+(100*tot[i]/n).toFixed(1)).join('  '),'n',n);
console.log(K.map((k,i)=>k+':'+[0,1,2,3].map(j=>(100*sub[i*4+j]/tot[i]).toFixed(0)).join('/')).join('  '));
