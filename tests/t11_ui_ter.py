# Interfaccia: modifica del TER dalla scheda di un fondo del giocatore. Uso: python3 tests/t11_ui_ter.py [file.html [larghezza altezza]]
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
        gid=await pg.evaluate("(()=>{G.p.cash=9e6;G.createAM('Prova SGR',3000000,true);let tk='FTER',i=0;while(G.tkTaken(tk))tk='FTE'+(i++);const r=G.createFund({kind:'a',name:'Fondo TER',tk,ter:1.2,seed:500000,rule:{u:'all',n:30,by:'cap'}});G.advance(5);return r.gid})()")
        await pg.evaluate("openFund(%d)"%gid); await pg.wait_for_timeout(800)
        t=await pg.inner_text('body'); ok=('COSTI (TER)' in t.upper())
        await pg.fill('#terv','2,10'); await pg.click('[data-ter]'); await pg.wait_for_timeout(500)
        ter=await pg.evaluate("G.w.fundMap[%d].ter"%gid); t=await pg.inner_text('body'); ok&=(ter==2.1 and 'Prossima modifica' in t)
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o<=2)
        print('TER dopo modifica',ter,'overflow',o,'ok',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
