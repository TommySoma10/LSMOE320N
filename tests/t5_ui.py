import asyncio,sys
from playwright.async_api import async_playwright
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else R+'/dist/MercatoVivo.html'; W=int(sys.argv[2]) if len(sys.argv)>2 else 360; H=int(sys.argv[3]) if len(sys.argv)>3 else 780; SZ=sys.argv[4] if len(sys.argv)>4 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':W,'height':H})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)[:150])); pg.on('console',lambda m: errs.append('CONS '+m.text[:150]) if m.type=='error' else None)
        await pg.goto('file://'+FILE); await pg.wait_for_timeout(3000)
        if SZ: await pg.get_by_role('button',name=SZ,exact=True).first.click()
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        async def ovf(tag):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); 
            if o>2: errs.append(f'OVERFLOW {tag} {o}px')
        async def body(): return await pg.inner_text('body')
        for t in ['Mercato','Portafoglio','Imprese','Finanza','Sfida','Menu']:
            await pg.get_by_role('button',name=t,exact=True).first.click(); await pg.wait_for_timeout(700); await ovf(t)
        await pg.get_by_role('button',name='Mercato',exact=True).first.click(); await pg.wait_for_timeout(500)
        for seg in ['Borse','Indici','Valute','Obbligazioni','ETF','Fondi','Azioni']:
            l=pg.get_by_role('button',name=seg,exact=True)
            if await l.count()==0: errs.append('manca segmento '+seg); continue
            await l.first.click(); await pg.wait_for_timeout(900); await ovf(seg)
            if seg=='Borse':
                t=await body(); 
                for k in ['Kuwait','Lagos','Nairobi','Casablanca','Buenos Aires','Lima','Karachi','Tallinn','Riga','Vilnius','Lussemburgo']:
                    if k not in t: errs.append('borsa non in lista: '+k)
            if seg=='Valute':
                t=await body()
                for k in ['Peso argentino','Naira','Scellino','Dirham marocchino','Dinaro kuwaitiano','Rupia pakistana','Sol peruviano','Euro']:
                    if k not in t: errs.append('valuta non in lista: '+k)
        # apri una borsa nuova e un titolo
        await pg.get_by_role('button',name='Borse',exact=True).first.click(); await pg.wait_for_timeout(700)
        try:
            await pg.get_by_text('Kuwait',exact=False).first.click(); await pg.wait_for_timeout(1200); await ovf('borsa kuwait')
            t=await body(); print('KUWAIT:',t[t.find('Kuwait City'):t.find('Kuwait City')+60].replace('\n',' | '))
        except Exception as e: errs.append('apri Kuwait '+str(e)[:100])
        await pg.screenshot(path=f'/tmp/ui_{W}.png')
        errs and print('\n'.join('  '+e for e in errs[:20])); print('interfaccia',W,'px:', 'ok' if not errs else str(len(errs))+' problemi'); await b.close(); sys.exit(1 if errs else 0)
asyncio.run(main())
