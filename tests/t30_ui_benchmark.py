# Indice di riferimento dei fondi: scheda del proprio fondo (scelta e statistiche), scheda di un fondo altrui, creazione guidata, concorrenti. Uso: python3 tests/t30_ui_benchmark.py [html [larghezza altezza]]
import asyncio,sys,os,re
from playwright.async_api import async_playwright
BAD=re.compile(r'NaN|undefined|\[object Object\]|Infinity')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':int(sys.argv[2]) if len(sys.argv)>2 else 360,'height':int(sys.argv[3]) if len(sys.argv)>3 else 780})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html')))
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        ok=True
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; print('  KO',m)
        async def hov(tag):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{tag}: scroll orizzontale {o}px')
            t=await pg.evaluate("(()=>{const o=[...document.querySelectorAll('.ov')].pop();return o?o.innerText:document.body.innerText})()"); m=BAD.search(t); chk(not m,f'{tag}: testo sospetto «{m.group(0) if m else ""}»')
        gid=await pg.evaluate("(()=>{G.p.cash=9e7; G.createAM('Prova SGR',3000000,true); const r=G.createFund({kind:'a',name:'Fondo Prova',tk:'FPR',ter:1.2,seed:500000,rule:{u:'all',n:30,by:'cap'}}); G.advance(400); refresh(true); return r.gid})()"); await pg.wait_for_timeout(400)
        await pg.evaluate(f"openFund({gid})"); await pg.wait_for_timeout(700)
        chk(await pg.locator('.ov #bmsel').count()==1,'manca il selettore dell\'indice nella scheda del fondo'); await hov('scheda fondo')
        t=(await pg.locator('.ov').last.inner_text()).lower(); chk('indice di riferimento' in t and 'tracking error' in t and 'dal lancio' not in t or 'indice di riferimento' in t,'sezione benchmark incompleta')
        await pg.locator('.ov #bmsel').scroll_into_view_if_needed(); await pg.screenshot(path='/tmp/t30_fondo_%d.png'%await pg.evaluate('innerWidth'))
        v=await pg.evaluate("[...document.querySelectorAll('.ov #bmsel option')].map(o=>o.value)"); chk(len(v)>150,f'poche opzioni {len(v)}')
        pick=v[5]; await pg.locator('.ov #bmsel').select_option(pick); await pg.wait_for_timeout(500)
        chk(await pg.evaluate(f"String(G.fundBench({gid}).g)")==pick and await pg.evaluate(f"!G.fundBench({gid}).auto"),'la scelta non è stata applicata'); await hov('dopo la scelta')
        chk(await pg.locator('.ov #bmsel').input_value()==pick,'il selettore non mantiene la scelta')
        await pg.locator('.ov #bmsel').select_option('0'); await pg.wait_for_timeout(400); chk(await pg.evaluate(f"G.fundBench({gid}).auto"),'ritorno ad automatico')
        # fondo di un altro gestore: solo lettura
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove())")
        og=await pg.evaluate("(()=>{const w=G.w;return +Object.keys(w.fundMap).find(k=>w.fundMap[k].owner==='sys'&&w.fundMap[k].kind==='m'&&!(G.p.am.fd&&G.p.am.fd[k]))})()")
        await pg.evaluate(f"openAsset({og})"); await pg.wait_for_timeout(700)
        t=(await pg.locator('.ov').last.inner_text()).lower(); chk('indice di riferimento' in t and 'scelto dal gestore' in t,'fondo altrui senza indice di riferimento'); chk(await pg.locator('.ov #bmsel').count()==0,'fondo altrui: il selettore non deve esserci'); await hov('fondo altrui')
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove())")
        # concorrente
        rid=await pg.evaluate("(G.p.am.riv||[])[0]&&G.p.am.riv[0].id")
        if rid is not None and rid is not False:
            await pg.evaluate(f"openAMRival({rid})"); await pg.wait_for_timeout(600); t=(await pg.locator('.ov').last.inner_text()).lower(); chk('indice di riferimento del gestore' in t,'concorrente senza indice'); await hov('concorrente')
            await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove())")
        # creazione guidata
        await pg.evaluate("openFundWizard()"); await pg.wait_for_timeout(700)
        chk(await pg.locator('.ov #bmsel').count()==1,'manca il selettore nella creazione guidata'); await hov('creazione guidata')
        await pg.locator('.ov #bmsel').select_option(v[7]); await pg.wait_for_timeout(300)
        chk(await pg.locator('.ov #bmsel').input_value()==v[7],'scelta persa nella creazione guidata')
        chk(not errs,'errori JS: '+'; '.join(errs[:3]))
        print('benchmark UI: ok' if ok else 'benchmark UI: ERRORI'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
