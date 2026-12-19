// Carica la parte logica del gioco (senza interfaccia) in un contesto isolato.
const vm=require('vm'),fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'..','build','logic.js'),'utf8');
const ctx={console,Math,Date,JSON,Object,Array,Map,Set,Uint8Array,Float64Array,Float32Array,Int32Array,Uint32Array,Uint16Array,Int16Array,Int8Array,String,Number,Boolean,RegExp,Error,Symbol,BigInt,parseInt,parseFloat,isFinite,isNaN,setTimeout,clearTimeout,Intl,
 window:{addEventListener(){}},localStorage:{getItem(){return null},setItem(){},removeItem(){}},document:{querySelector(){return null},getElementById(){return null},addEventListener(){}},navigator:{userAgent:'node'},performance:{now:()=>Date.now()}};
ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(src+'\n;globalThis.M=M;',ctx,{filename:'logic'});
module.exports=ctx.M;
module.exports.__quick=process.env.MODE!=='full';
