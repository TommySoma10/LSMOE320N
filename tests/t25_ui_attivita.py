# Schermata "Fonda una società": tipi raggruppati per settore, tutti i sottosettori, nessun errore. Uso: python3 tests/t25_ui_attivita.py [html] [larghezza] [altezza]
import asyncio,sys,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':int(sys.argv[2]) if len(sys.argv)>2 else 360,'height':int(sys.argv[3]) if len(sys.argv)>3 else 780})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html')))
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        await pg.evaluate("G.p.cash=5e7;openNewCompany()"); await pg.wait_for_timeout(600)
        n=await pg.locator('button[data-t]').count(); h=await pg.locator('.sheet h3, .ov h3').count()
        print('tipi',n,'intestazioni di settore',h)
        ok=(n==len(await pg.evaluate("M.CTYPES"))) and h>=11
        await pg.locator('button[data-t]').nth(30).scroll_into_view_if_needed(); await pg.locator('button[data-t]').nth(30).click(); await pg.wait_for_timeout(300)
        sel=await pg.evaluate("document.querySelectorAll('button[data-t].on').length"); ok&=sel==1
        cl=await pg.evaluate("document.body.innerText.includes('In Borsa:')"); ok&=cl
        tp=await pg.evaluate("document.querySelectorAll('.sheet [data-asset], .ov [data-asset]').length"); print('riga In Borsa',cl,'titoli simili mostrati',tp); ok&=tp>=1
        await pg.evaluate("document.querySelectorAll('.ov .x, .ov [data-close]').forEach(b=>b.click())")
        g=await pg.evaluate("(()=>{for(let i=0;i<M.NS;i++)if(G.w.alive[i]&&G.w.A[i]&&G.w.sec[i]===4&&G.w.sub[i]===2)return i;return -1})()")
        await pg.evaluate("openAsset(%d)"%g); await pg.wait_for_timeout(500)
        fb=await pg.locator('button[data-foundt]').count(); print('bottone attività simile',fb); ok&=fb==1
        if fb:
            await pg.locator('button[data-foundt]').click(); await pg.wait_for_timeout(500)
            on=await pg.evaluate("[...document.querySelectorAll('button[data-t].on')].map(b=>b.innerText.split('\\n')[0])"); print('preselezionata',on); ok&=len(on)==1 and 'Moda' in on[0]
        ov=await pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"); ok&=ov
        print('selezione',sel,'senza scroll orizzontale',ov,'errori',errs)
        ok&=not errs; print('UI attività:','ok' if ok else 'ERRORE'); sys.exit(0 if ok else 1)
asyncio.run(main())
