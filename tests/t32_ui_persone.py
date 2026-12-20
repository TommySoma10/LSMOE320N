# Persone e organizzazione: clima, politica salariale, formazione nella scheda società. Uso: python3 tests/t32_ui_persone.py [html [larghezza altezza]]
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
        chk(await pg.evaluate("G.st.ext>=48"),'ext 48 attivo di default')
        await pg.evaluate("G.p.cash=8e7; G.createCompany(0,'Alfa',0); G.advance(200); refresh(true)"); await pg.wait_for_timeout(400)
        await pg.locator('nav.tabs button',has_text='Imprese').first.click(); await pg.wait_for_timeout(500)
        await pg.locator('[data-co]').first.click(); await pg.wait_for_timeout(700)
        await pg.locator('[data-coo="pe"]').scroll_into_view_if_needed(); await pg.click('[data-coo="pe"]'); await pg.wait_for_timeout(400); await hov('persone')
        t=(await pg.locator('.ov').last.inner_text()).lower(); chk('clima' in t and 'politica salariale' in t and 'formazione' in t and 'ricambio' in t,'sezione persone incompleta')
        await pg.locator('[data-ppl="pay:1.2"]').scroll_into_view_if_needed(); await pg.screenshot(path='/tmp/t32_persone_%d.png'%await pg.evaluate('innerWidth'))
        await pg.click('[data-ppl="pay:1.2"]'); await pg.wait_for_timeout(500); chk(await pg.evaluate("G.p.companies[0].pay===1.2"),'politica salariale non applicata'); await hov('dopo stipendi')
        await pg.locator('[data-ppl="trb:3"]').scroll_into_view_if_needed(); await pg.click('[data-ppl="trb:3"]'); await pg.wait_for_timeout(500); chk(await pg.evaluate("G.p.companies[0].trb===3"),'formazione non applicata'); await hov('dopo formazione')
        await pg.evaluate("G.advance(100); refresh(true)"); await pg.wait_for_timeout(500); await hov('dopo 100 giorni')
        chk(not errs,'errori JS: '+'; '.join(errs[:3]))
        print('persone UI: ok' if ok else 'persone UI: ERRORI'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
