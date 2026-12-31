# Riapertura veloce e salvataggi grandi: fotografia del mercato in sottofondo, stesso risultato del ricalcolo intero, ritorni al comportamento di prima. Uso: python3 tests/t55_ui_riapertura.py [html [larghezza altezza]]
import asyncio,sys,os,functools,threading,http.server,socketserver
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(R,'dist','MercatoVivo.html')
W=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (360,780)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.dirname(H))); threading.Thread(target=srv.serve_forever,daemon=True).start()
WEB=f'http://127.0.0.1:{srv.server_address[1]}/{os.path.basename(H)}'; ok=True
def chk(c,m):
    global ok
    if not c: ok=False; print('  KO',m)
READY="()=>typeof G!=='undefined'&&G&&!document.querySelector('#ld-b')"
START="r=>{const g=new M.Game({seed:77,level:2,years:0,sz:.1,role:r,name:'Tu'},false);document.querySelectorAll('.start').forEach(e=>e.remove());setGame(g);}"
async def page(b,url,init=None):
    cx=await b.new_context(viewport={'width':W[0],'height':W[1]}); pg=await cx.new_page(); pg.errs=[]; pg.on('pageerror',lambda e:pg.errs.append(str(e)[:200]))
    if init: await pg.add_init_script(init)
    await pg.goto(url); await pg.wait_for_function("()=>typeof FT!=='undefined'&&document.querySelector('.start')"); return pg
async def again(pg):
    await pg.reload(); await pg.wait_for_function(READY,timeout=90000); return await pg.evaluate("[ui.ldFoto,ui.ldMs,G.w.day]")
async def normale(b,url,tag):
    pg=await page(b,url); await pg.evaluate(START,'gestore')
    await pg.evaluate("()=>{G.advance(130);saveLocal(true);}"); chk(await pg.evaluate("!!FT.w"),tag+': la fotografia non parte')
    await pg.wait_for_function("()=>!FT.w",timeout=60000); s=await pg.evaluate("[FT.d,FT.off,FT.err||'']"); chk(s[0]==130 and not s[1],f'{tag}: fotografia in sottofondo {s}')
    await pg.evaluate("()=>{G.advance(12);saveLocal(true);}"); a=await pg.evaluate("G.serialize()"); chk(not await pg.evaluate("!!FT.w"),tag+': fotografia ripetuta troppo presto')
    r=await again(pg); chk(r[0]==130 and r[2]==142,f'{tag}: riapertura senza fotografia {r}'); chk(await pg.evaluate("G.serialize()")==a,tag+': partita diversa dopo la riapertura')
    # il ricalcolo intero dà la stessa partita, anche 25 giorni dopo
    e=await pg.evaluate("async js=>{const g=await M.Game.loadAsync(js),h=await openGame(js);const f=ui.ldFoto;g.advance(25);h.advance(25);return [f,g.serialize()===h.serialize()];}",a); chk(e[0]==130 and e[1],f'{tag}: diversa dal ricalcolo intero {e}')
    # un'altra storia con lo stesso seme non deve usare la fotografia
    e=await pg.evaluate("async js=>{const o=JSON.parse(js);o.p.wmods.push({d:50,g:3,j:.05});const t=JSON.stringify(o),g=await openGame(t);return [ui.ldFoto,g.w.day];}",a); chk(e==[0,142],f'{tag}: usata la fotografia di un\'altra partita {e}')
    chk(not pg.errs,f'{tag}: errori {pg.errs[:2]}'); await pg.context.close(); return r[1]
async def grande(b):
    pg=await page(b,WEB); await pg.evaluate(START,'trader'); await pg.evaluate("()=>{G.advance(5);saveLocal(true);for(let n=4e6,i=0;n>500;){try{localStorage.setItem('pieno'+i,'x'.repeat(n));i++;}catch(e){n=n>>1;}}G.advance(30);saveLocal(true);}")
    await pg.wait_for_function("()=>localStorage.getItem('mv_save_big')",timeout=20000); a=await pg.evaluate("G.serialize()"); r=await again(pg); chk(r[2]==35,f'salvataggio grande non riaperto: giorno {r[2]}'); chk(await pg.evaluate("G.serialize()")==a,'salvataggio grande diverso')
    chk(not await pg.evaluate("!!ui.saveWarn"),'avviso di spazio pieno senza motivo')
    await pg.evaluate("()=>{for(const k of Object.keys(localStorage))if(k.startsWith('pieno'))localStorage.removeItem(k);G.advance(3);saveLocal(true);}"); chk(await pg.evaluate("[localStorage.getItem('mv_save_big'),JSON.parse(localStorage.getItem(KEY)).day]")==[None,38],'non torna alla memoria normale')
    r=await again(pg); chk(r[2]==38,f'riaperta la copia sbagliata: giorno {r[2]}')
    # memoria grande svuotata dal sistema: si riparte dall'ultima copia normale
    await pg.evaluate("()=>{stopRun();localStorage.setItem('mv_save_big','1');return new Promise(ok=>{const t=FT.db.transaction('x','readwrite');t.objectStore('x').clear();t.oncomplete=ok;});}"); r=await again(pg); chk(r[2]==38,f'copia normale non recuperata {r}'); chk(not pg.errs,f'grande: errori {pg.errs[:2]}'); await pg.context.close()
async def senza(b):
    pg=await page(b,WEB,"Object.defineProperty(window,'indexedDB',{value:undefined});"); await pg.evaluate(START,'trader'); await pg.evaluate("()=>{G.advance(130);saveLocal(true);}"); a=await pg.evaluate("G.serialize()"); r=await again(pg); chk(r[0]==0 and r[2]==130 and await pg.evaluate("G.serialize()")==a,f'senza memoria grande {r}'); chk(not pg.errs,f'senza: errori {pg.errs[:2]}'); await pg.context.close()
    pg=await page(b,WEB,"window.Worker=undefined;"); await pg.evaluate(START,'trader'); await pg.evaluate("()=>{G.advance(60);saveLocal(true);}"); r=await again(pg); chk(r[0]==0,'fotografia inattesa'); await pg.wait_for_function("()=>FT.d===60",timeout=20000); await pg.evaluate("()=>{G.advance(4);saveLocal(true);}"); r=await again(pg); chk(r[0]==60 and r[2]==64,f'senza lavoratore: la fotografia di chi carica non serve {r}'); chk(not pg.errs,f'senza lavoratore: errori {pg.errs[:2]}'); await pg.context.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); r=await asyncio.gather(normale(b,WEB,'sito'),grande(b),return_exceptions=True); r+=await asyncio.gather(normale(b,'file://'+H,'file'),senza(b),return_exceptions=True); await b.close()
        for x in r: chk(not isinstance(x,Exception),str(x)[:400])
    print('ok riapertura' if ok else 'riapertura: ERRORI',W[0]); sys.exit(0 if ok else 1)
asyncio.run(main())
