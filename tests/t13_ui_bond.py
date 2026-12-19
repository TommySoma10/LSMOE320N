# Interfaccia: emissione obbligazioni dalla scheda società. Uso: python3 tests/t13_ui_bond.py [file.html [larghezza altezza]]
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
        cid=await pg.evaluate("(()=>{G.p.cash=5e7;const r=G.createCompany(0,'Beta Srl',0);G.advance(30);const c=r.c;c.book=c.book0=4e6;c.cash=2e6;G.refreshCompany&&G.refreshCompany(c);return c.id})()")
        ok=True
        await pg.evaluate("openCompany(%d)"%cid); await pg.wait_for_timeout(800)
        await pg.click('[data-cotab=fi]'); await pg.wait_for_timeout(400)
        t=await pg.inner_text('body'); ok&=('Emetti obbligazioni' in t)
        await pg.click('[data-newbond]'); await pg.wait_for_timeout(600)
        t=await pg.inner_text('body'); ok&=('ANTEPRIMA' in t.upper() and 'Rendimento di mercato' in t)
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o<=2)
        await pg.fill('#bf','1000000'); await pg.dispatch_event('#bf','change'); await pg.wait_for_timeout(300)
        await pg.click('#go'); await pg.wait_for_timeout(800)
        n=await pg.evaluate("G.pbList().length"); ok&=(n==1)
        await pg.wait_for_timeout(600)
        t=await pg.inner_text('body'); ok&=('Gestisci' in t)
        await pg.click('[data-mgbond]'); await pg.wait_for_timeout(600)
        t=await pg.inner_text('body'); ok&=('Riacquisto' in t.title() or 'RIACQUISTO' in t.upper())
        o2=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o2<=2)
        print('obbligazioni emesse',n,'overflow',o,o2,'ok',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
