# Interfaccia cripto personali (default iPhone 360 px): lancio token e stablecoin, gestione, scheda, lista. Uso: python3 tests/t7_ui_crypto.py [file.html [larghezza altezza]]
import asyncio,sys,os
from playwright.async_api import async_playwright
ok_all=[True]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':int(sys.argv[2]) if len(sys.argv)>2 else 360,'height':int(sys.argv[3]) if len(sys.argv)>3 else 780})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)[:300]+' STACK '+str(getattr(e,'stack',''))[:900]))
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html'))+''); await pg.wait_for_timeout(3000)
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        await pg.evaluate("G.p.cash=3000000"); 
        await pg.get_by_role('button',name='Mercato',exact=True).first.click(); await pg.wait_for_timeout(500)
        await pg.get_by_role('button',name='Cripto',exact=True).first.click(); await pg.wait_for_timeout(900)
        t=await pg.inner_text('body'); print('barra cripto:', 'Le tue cripto' in t); ok_all[0]&=('Le tue cripto' in t)
        await pg.get_by_role('button',name='＋ Lancia una cripto').first.click(); await pg.wait_for_timeout(600)
        await pg.fill('#cn','Aurora Coin'); await pg.fill('#ct','auro'); await pg.wait_for_timeout(200)
        t=await pg.inner_text('body'); i=t.find('RIEPILOGO'); print(t[i:i+260].replace('\n',' | '))
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); print('overflow',o); ok_all[0]&=(o<=2)
        await pg.click('#go'); await pg.wait_for_timeout(800)
        if os.environ.get('SHOT'): await pg.screenshot(path=os.environ['SHOT']+'_tok.png')
        t=await pg.inner_text('body'); print('gestione token'); ok_all[0]&=('MARKETING' in t.upper() and 'LIQUIDITÀ DEL POOL' in t.upper())
        print(await pg.evaluate("(()=>{const t=G.p.tokens[0];return t.name+' '+t.tk+' px '+G.w.PX[t.gid].toFixed(3)})()"))
        await pg.fill('#mk','20000'); await pg.click('[data-cact=mk]'); await pg.wait_for_timeout(300)
        print('H dopo marketing', await pg.evaluate("G.p.tokens[0].H.toFixed(2)"))
        await pg.click('[data-ast]'); await pg.wait_for_timeout(700)
        t=await pg.inner_text('body'); print('scheda cripto aperta:', 'Aurora Coin' in t, '| Tua cripto' in t or 'Tua cripto' in t)
        print(await pg.evaluate("JSON.stringify(G.order(G.p.tokens[0].gid, 1000))").__str__()[:150] if False else '')
        r=await pg.evaluate("JSON.stringify(G.order(G.p.tokens[0].gid, 1000))"); print('acquisto',r[:140])
        # stablecoin
        await pg.evaluate("document.querySelectorAll('.ov [data-x]').forEach(e=>e.click())"); await pg.wait_for_timeout(300)
        await pg.evaluate("openCryptoWizard()"); await pg.wait_for_timeout(500)
        await pg.get_by_role('button',name='Stablecoin',exact=True).first.click(); await pg.wait_for_timeout(300)
        await pg.fill('#cn','Euro Sicuro'); await pg.fill('#ct','EUSIC'); await pg.evaluate("document.getElementById('go').click()"); await pg.wait_for_timeout(800); print('ERRBOX', await pg.evaluate("(document.getElementById('errbox')||{}).innerText"))
        if os.environ.get('SHOT'): await pg.screenshot(path=os.environ['SHOT']+'_stb.png')
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok_all[0]&=(o<=2)
        t=await pg.inner_text('body'); print('gestione stablecoin'); ok_all[0]&=('RISERVA TARGET' in t.upper())
        await pg.evaluate("G.advance(30)"); await pg.evaluate("refresh(true)")
        print(await pg.evaluate("G.p.tokens.map(t=>t.tk+':'+G.w.PX[t.gid].toFixed(3)).join(' ')"))
        # lista cripto mostra i token
        await pg.evaluate("document.querySelectorAll('.ov [data-x]').forEach(e=>e.click())"); await pg.wait_for_timeout(300)
        await pg.get_by_role('button',name='Cripto',exact=True).first.click(); await pg.wait_for_timeout(800)
        t=await pg.inner_text('body'); print('in lista:', 'AURO' in t, 'EUSIC' in t); ok_all[0]&=('AURO' in t and 'EUSIC' in t)
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); print('overflow',o); ok_all[0]&=(o<=2)
        print(errs); await b.close(); sys.exit(1 if errs or not ok_all[0] else 0)
asyncio.run(main())
