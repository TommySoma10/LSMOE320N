
/* ================= RIAPERTURA VELOCE E SALVATAGGI GRANDI (v3.43) =================
   La fotografia del mercato (src/49_zzz) sta nella memoria grande del dispositivo (IndexedDB). La scrive chi carica la partita e, mentre si gioca,
   un lavoratore in sottofondo ogni 126 giorni di gioco. Se qualcosa non è disponibile si torna al comportamento di prima.
   Nella stessa memoria finisce il salvataggio quando è troppo grande per quella normale del browser (circa 5 milioni di caratteri). */
const BIGK = 'mv_save_big', FRUN = 'mv_foto_run', FT = { db: null, d: 0, k: '', w: null, off: 0, seq: 0, every: 126 };
function bigDb() {
  if (FT.db) return Promise.resolve(FT.db); if (FT.op) return FT.op;
  return FT.op = new Promise(ok => {
    let end = 0; const fin = d => { if (end) { if (d) d.close(); return; } end = 1; FT.op = null; FT.db = d; if (d) { d.onversionchange = () => { d.close(); FT.db = null; }; d.onclose = () => { FT.db = null; }; } ok(d); };
    setTimeout(() => fin(null), 5000); try { const r = indexedDB.open('mercatovivo', 1); r.onupgradeneeded = () => { r.result.createObjectStore('x'); }; r.onsuccess = () => fin(r.result); r.onerror = r.onblocked = () => fin(null); } catch (e) { fin(null); }
  });
}
async function bigGet(k) { const d = await bigDb(); if (!d) return null; return new Promise(ok => { const t = setTimeout(() => ok(null), 15000), fin = v => { clearTimeout(t); ok(v); }; try { const r = d.transaction('x').objectStore('x').get(k); r.onsuccess = () => fin(r.result === undefined ? null : r.result); r.onerror = () => fin(null); } catch (e) { fin(null); } }); }
/* la copia dei dati avviene subito, prima che la funzione ritorni: serve a chi fotografa uno stato che sta per cambiare. La memoria deve essere già aperta */
function bigPut(o) { const d = FT.db; if (!d) return Promise.resolve(false); return new Promise(ok => { try { const t = d.transaction('x', 'readwrite'), s = t.objectStore('x'); t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); for (const k in o) s.put(o[k], k); } catch (e) { ok(false); } }); }

/* ---------- salvataggio ---------- */
/* chiamata all'avvio, prima che questo modulo sia pronto: niente costanti dichiarate qui */
function hasSaved() { try { return !!(localStorage.getItem('mv_save_big') || localStorage.getItem(KEY)); } catch (e) { return false; } }
/* mette via il testo della partita: prima la memoria normale, poi quella grande. Restituisce true, oppure una promessa */
function putSave(js) {
  const n = ++FT.seq; try { localStorage.setItem(KEY, js); localStorage.removeItem(BIGK); return true; } catch (e) { }
  return bigDb().then(() => bigPut({ save: { t: Date.now(), js } })).then(ok => {
    if (!ok) return false; if (n !== FT.seq) return true; /* intanto è arrivato un salvataggio più recente */
    try { localStorage.setItem(BIGK, String(Date.now())); } catch (e) { try { localStorage.removeItem(KEY); localStorage.setItem(BIGK, String(Date.now())); } catch (x) { return false; } } return true;
  });
}
async function getSave() {
  let big = null, js = null; try { big = localStorage.getItem(BIGK); } catch (e) { } if (big) { const s = await bigGet('save'); if (s && s.js) return s.js; }
  try { js = localStorage.getItem(KEY); } catch (e) { } if (js && big) toast('Ho recuperato una copia precedente della partita', true); return js;
}

/* ---------- apertura ---------- */
function loadOv(t) {
  const ov = document.createElement('div'); ov.className = 'ov'; ov.style.alignItems = 'center'; ov.innerHTML = `<div class="card" style="margin:20px;min-width:240px"><b>${t}</b><div class="note" id="ld-n">Preparo il mercato</div><div style="height:6px;background:var(--line);border-radius:3px;margin-top:8px"><div id="ld-b" style="height:6px;width:0;background:var(--ac);border-radius:3px"></div></div><div class="note" id="ld-w"></div></div>`;
  document.body.appendChild(ov); return ov;
}
/* carica una partita ripartendo, se si può, dalla fotografia; alla fine ne lascia una nuova */
async function openGame(js) {
  let foto = null; await new Promise(r => setTimeout(r, 40)); try { const m = await bigGet('fotom'); if (m) { const o = JSON.parse(js); if (M.fotoOk(m, o)) foto = await bigGet('foto'); } } catch (e) { }
  const t0 = Date.now(), slow = (f, ms) => { ldProg(f, ms); const w = document.getElementById('ld-w'); if (w && !w.textContent && !foto && ms > 2500 && f < .6) w.textContent = 'Ricostruisco il mercato dal primo giorno: succede solo la prima volta e dopo un aggiornamento.'; };
  const g = await M.Game.loadAsync(js, slow, { foto, base: (w, o, d0) => { FT.k = M.fotoKey(o.st); FT.d = d0; if (o.day - d0 >= 21) fotoPut(M.fotoMake(w, o.st, o.p.wmods)); } });
  ui.ldMs = Date.now() - t0; ui.ldFoto = foto ? foto.m.d : 0; return g;
}
function fotoPut(f) { if (!f || FT.off || !FT.db) return; const d = f.m.d, k = f.m.k; bigPut({ fotom: f.m, foto: f }).then(ok => { if (ok) { if (FT.k === k) FT.d = Math.max(FT.d, d); } else FT.off = 1; }); }

/* ---------- fotografia in sottofondo ---------- */
function fotoSrc() { const e = document.getElementById('mvsrc'), s = e && e.textContent, i = s ? s.indexOf('/*@@FINE-MOTORE@@*/') : -1; return i > 0 ? s.slice(0, i) : null; }
const FOTO_JOB = `
self.onmessage=async e=>{let d=null;try{
d=await new Promise((ok,ko)=>{const r=indexedDB.open('mercatovivo',1);r.onupgradeneeded=()=>{r.result.createObjectStore('x');};r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);});
const get=k=>new Promise((ok,ko)=>{const r=d.transaction('x').objectStore('x').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);});
const o=e.data,m=await get('fotom'),f=m&&M.fotoOk(m,o)?await get('foto'):null,z=M.fotoAdvance(o,f);if(!z)throw new Error('non copiabile');
await new Promise((ok,ko)=>{const t=d.transaction('x','readwrite'),s=t.objectStore('x');t.oncomplete=ok;t.onerror=t.onabort=()=>ko(t.error);s.put(z.m,'fotom');s.put(z,'foto');});
d.close();self.postMessage({d:z.m.d,from:f?f.m.d:0});}catch(x){try{d&&d.close();}catch(y){}self.postMessage({err:String(x&&x.message||x)});}};`;
/* parte solo se mancano almeno 126 giorni all'ultima fotografia; se per tre volte di fila non arriva in fondo (memoria del dispositivo scarsa) si ferma per una settimana */
function fotoRun() {
  if (!G || FT.w || FT.off || document.hidden || typeof Worker === 'undefined' || typeof indexedDB === 'undefined') return false;
  const k = M.fotoKey(G.st); if (FT.k !== k || FT.d > G.w.day) { FT.k = k; FT.d = 0; } if (G.w.day - FT.d < FT.every) return false;
  let c = { n: 0, t: 0 }; try { c = JSON.parse(localStorage.getItem(FRUN)) || c; } catch (e) { } if (c.n >= 3 && Date.now() - c.t < 6048e5) return false;
  const src = fotoSrc(); if (!src) { FT.off = 1; return false; }
  const day = G.w.day, end = x => { clearTimeout(tm); try { w.terminate(); } catch (e) { } FT.w = null; if (x && x.d) { if (FT.k === k) FT.d = x.d; FT.from = x.from; try { localStorage.removeItem(FRUN); } catch (e) { } } else { FT.off = 1; FT.err = x && x.err || 'fermo'; } };
  let w, tm; try {
    const u = URL.createObjectURL(new Blob(['self.window=self;self.document={querySelector(){return null},getElementById(){return null},addEventListener(){}};self.localStorage={getItem(){return null},setItem(){},removeItem(){}};\n', src, FOTO_JOB], { type: 'text/javascript' }));
    w = new Worker(u); FT.w = w; URL.revokeObjectURL(u); w.onmessage = e => end(e.data); w.onerror = e => { end({ err: e.message || 'errore' }); if (e.preventDefault) e.preventDefault(); }; tm = setTimeout(() => end(null), 18e4);
    try { localStorage.setItem(FRUN, JSON.stringify({ n: c.n + 1, t: Date.now() })); } catch (e) { }
    w.postMessage({ st: G.st, day, p: { wmods: G.p.wmods || [] } });
  } catch (e) { FT.w = null; FT.off = 1; FT.err = String(e && e.message || e); return false; } return true;
}
