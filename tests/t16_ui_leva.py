# Interfaccia: creazione di un ETF a leva dalla società di gestione. Uso: python3 tests/t16_ui_leva.py [file.html [larghezza altezza]]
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
        await pg.evaluate("(()=>{G.p.cash=9e6;G.createAM('Leva SGR',3e6,true);openFundWizard()})()"); await pg.wait_for_timeout(800)
        ok&=(await pg.locator('[data-lev]').count()==5)
        await pg.click('[data-lev="3"]'); await pg.wait_for_timeout(400)
        t=await pg.inner_text('body'); ok&=('si riazzera ogni giorno' in t)
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o<=2)
        await pg.fill('#fn','Tecnologia tripla'); await pg.fill('#ft','TRIP3X') if await pg.locator('#ft').count() else None
        ter=await pg.evaluate("+document.querySelector('#fter').min"); ok&=(ter>=.7)
        r=await pg.evaluate("(()=>{const r=G.createFund({kind:'e',name:'Tecnologia tripla',tk:'TRIP3X',ter:.9,seed:300000,rule:{u:'sec',v:0,n:30,by:'cap'},lev:3,prod:'etf'});return JSON.stringify([r.ok,r.msg,r.gid])})()"); ok&=('true' in r.split(',')[0])
        gid=int(r.strip('[]"').split(',')[-1]); await pg.evaluate("openFund(%d)"%gid); await pg.wait_for_timeout(600)
        t=await pg.inner_text('body'); ok&=('Leva 3x' in t)
        await pg.evaluate("openAsset(%d)"%gid); await pg.wait_for_timeout(600)
        t=await pg.inner_text('body'); ok&=('rischio molto alto' in t)
        o2=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o2<=2)
        print('leva ui','overflow',o,o2,'ter min',ter,'ok',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
