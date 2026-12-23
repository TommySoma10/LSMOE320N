// COMPATIBILITA': un mondo con un certo "ext" non deve MAI cambiare tra versioni.
// Confronta l'impronta di mondi generati con tests/baseline_fp.json. Con --update aggiunge solo le voci mancanti.
// Due metà indipendenti girano insieme (PART=0|1); con --update una sola, perché scrive il file.
if(!process.env.PART&&!process.argv.includes('--update')){const cp=require('child_process');Promise.all(['0','1'].map(p=>new Promise(r=>{const c=cp.spawn(process.execPath,[__filename],{env:Object.assign({},process.env,{PART:p}),stdio:'inherit'});c.on('exit',x=>r(x===0?0:1));}))).then(v=>process.exit(v.some(Boolean)?1:0));return;}
const M=require('./lib.js'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const BF=path.join(__dirname,'baseline_fp.json');const base=fs.existsSync(BF)?JSON.parse(fs.readFileSync(BF)):{};
function fp(seed,ext,lvl,days){const w=new M.World(seed,lvl,undefined,ext);const h=crypto.createHash('md5');
 h.update(JSON.stringify([M.NS,M.NG,w.A.slice(0,M.NG).map(a=>a&&[a.name,a.tk,a.cls])]));
 for(let d=0;d<days;d++)w.step();
 h.update(Buffer.from(new Float64Array(Array.from(w.PX.slice(0,M.NG),x=>x||0)).buffer));return h.digest('hex').slice(0,14)+' NS'+M.NS;}
const full=process.env.MODE==='full',upd=process.argv.includes('--update');
const exts=full?[2,6,13,14,20,26,30,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51]:[13,20,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51];
const seeds=full?[1,7]:[7];let bad=0,added=0,n=0,k=0;
for(const ext of exts)for(const seed of seeds){const key=`${ext}/${seed}/2`;if(process.env.PART&&(k++)%2!==+process.env.PART)continue;const v=fp(seed,ext,2,80);n++;
 if(!base[key]){if(upd){base[key]=v;added++}else console.log('  (nessuna baseline per',key,')')}
 else if(base[key]!==v){bad++;console.log('  DIVERSO',key,base[key],'->',v)}}
if(upd){fs.writeFileSync(BF,JSON.stringify(base,null,1));console.log('baseline aggiornata, nuove voci:',added)}
console.log(`compatibilità: ${n-bad}/${n} mondi identici`);process.exit(bad?1:0);
