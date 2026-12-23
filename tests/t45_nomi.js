// Nomi doppi: un metodo o una funzione ridefiniti senza richiamare la versione precedente la spengono in silenzio (è successo con rbOn). Uso: node tests/t45_nomi.js
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '..', 'src'); let bad = 0; const D = new Map(), T = new Map();
const OLD = new Set(require('./nomi_noti.json')); // sostituzioni volute o vecchie, già provate
for (const f of fs.readdirSync(S).filter(x => x.endsWith('.js')).sort()) {
  const s = fs.readFileSync(path.join(S, f), 'utf8');
  for (const m of s.matchAll(/\b(GP\d?|W|WP|M|M\.Game\.prototype|M\.World\.prototype)\.([A-Za-z_]\w*) = (?:async )?(?:function|\()/g)) {
    const o = /^GP|Game/.test(m[1]) ? 'Gioco' : /^W|World/.test(m[1]) ? 'Mondo' : 'M', k = o + '.' + m[2], a = D.get(k) || []; const wr = new RegExp('= *(GP\\d?|W|WP|M|M\\.Game\\.prototype|M\\.World\\.prototype)\\.' + m[2] + '\\b').test(s.slice(0, m.index)) || new RegExp('\\.' + m[2] + '\\b[^;]*\\b' + m[2] + '\\b').test(s.slice(Math.max(0, m.index - 60), m.index));
    if (a.length && !wr && !OLD.has(k + '@' + f)) { bad++; console.log('  KO', k, 'ridefinito in', f, 'era in', a.join(', ')); } a.push(f); D.set(k, a);
  }
  if (+f.slice(0, 2) >= 50) for (const m of s.matchAll(/^(?:async )?(?:function|const|let|class) +([A-Za-z_$][\w$]*)/gm)) { const pre = s.slice(0, m.index); if ((pre.match(/^\(function/gm) || []).length > (pre.match(/^\}\)\(\)/gm) || []).length) continue; /* dentro un blocco chiuso */ if (T.has(m[1])) { bad++; console.log('  KO nome globale', m[1], 'in', f, 'e in', T.get(m[1])); } else T.set(m[1], f); }
}
console.log(bad ? 'KO nomi doppi: ' + bad : 'ok nomi (' + D.size + ' metodi, ' + T.size + ' funzioni dell\'interfaccia)'); process.exit(bad ? 1 : 0);
