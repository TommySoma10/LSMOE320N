# Interfaccia: prodotti della banca visibili nel catalogo del consulente dipendente. Uso: python3 tests/t23_ui_scaffale.py [file.html [larghezza altezza]]
import asyncio,sys,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':int(sys.argv[2]) if len(sys.argv)>2 else 360,'height':int(sys.argv[3]) if len(sys.argv)>3 else 780})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html'))); await pg.wait_for_timeout(3000)
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        ok=True
        r=await pg.evaluate("""(()=>{G=new M.Game({seed:6,level:2,role:'consulente',emp:true,ext:47,cap:200000,years:8,sz:.22},false);const R=G.aeRoster()[0];G.aeStart(R,30000,0,false);G.aePrefs(true);G.advance(40);
          const c=G.p.adv.clients[0];return JSON.stringify({job:!!G.aeJob(),sh:G.aeShelf().map(x=>x.nm),cid:c?c.id:null})})()"""); import json; o=json.loads(r); print(o)
        ok&=o['job'] and len(o['sh'])>=3
        if o['cid'] is not None:
            await pg.evaluate("openCatalog(%d)"%o['cid']); await pg.wait_for_timeout(800)
            t=await pg.inner_text('body'); ok&=('★ Banca' in t) and ('linea' in t) and ('Prodotto della banca' in t)
            n=await pg.locator('[data-ad="instr"]').count(); ok&=n==len(o['sh'])
            await pg.locator('[data-ad="instr"]').first.click(); await pg.wait_for_timeout(600)
            t=await pg.inner_text('body'); ok&=('Prodotto della banca:' in t)
            html=await pg.evaluate("viewAdvCareer()"); ok&=('linea' in html and 'Strumento:' in html)
            ov=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=ov<=2
        print('scaffale ui ok',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
