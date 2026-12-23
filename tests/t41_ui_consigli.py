# Interfaccia: «Cosa conviene fare» con guadagno stimato e pulsante, indice scelto dal concorrente. Uso: python3 tests/t41_ui_consigli.py [html [larghezza altezza]]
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
        ok=True; W=await pg.evaluate('innerWidth'); top=lambda: pg.locator('.ov').last
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; print('  KO',m)
        async def hov(tag):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{tag}: scroll orizzontale {o}px')
            t=await top().inner_text(); m=BAD.search(t); chk(not m,f'{tag}: testo sospetto «{m.group(0) if m else ""}»'); return t
        cid=await pg.evaluate("(()=>{G.p.cash=5e7;const r=G.createCompany(4,'Officina Prova',0),c=r.c;c.cash+=9e5;c.brand=45;c.quality=60;c.price*=.85;G.refreshCompany(c);openCompany(c.id);return c.id})()"); await pg.wait_for_timeout(500)
        await top().locator('[data-coo=ad]').click(); await pg.wait_for_timeout(500); t=await hov('consigli'); n=await top().locator('[data-cad]').count(); chk(n>=2,f'pochi consigli {n}'); chk('al mese' in t and 'Stime fatte con i conti di oggi' in t,'testo dei consigli')
        await top().locator('[data-cad]').first.scroll_into_view_if_needed(); await pg.screenshot(path=f'/tmp/t41_consigli_{W}.png')
        k=await top().locator('[data-cad]:not([disabled])').first.get_attribute('data-cad'); e0=await pg.evaluate(f"JSON.stringify(G.p.companies.find(c=>c.id==={cid}))"); await top().locator(f'[data-cad={k}]').first.click(); await pg.wait_for_timeout(500)
        e1=await pg.evaluate(f"JSON.stringify(G.p.companies.find(c=>c.id==={cid}))"); chk(e0!=e1,f'il consiglio {k} non ha cambiato nulla'); await hov('dopo la mossa'); chk(await pg.evaluate(f"!G.coBest(G.p.companies.find(c=>c.id==={cid})).slice(0,1).some(x=>x.k==='{k}'&&x.k!=='auto'&&x.k!=='site'&&x.k!=='line')"),'la stessa mossa resta in testa')
        for _ in range(12):
            q=top().locator('[data-cad]:not([disabled])')
            if await q.count()==0: break
            await q.first.click(); await pg.wait_for_timeout(120)
        await hov('società regolata')
        await pg.evaluate("(()=>{while(ui.sheets.length)ui.sheets[ui.sheets.length-1].close();G.createAM('Prova SGR',3e6,true);G.createFund({kind:'m',prod:'fc',name:'Mondo',tk:'MNDO',ter:1.2,seed:5e5,rule:{u:'all',n:30,by:'cap'}});G.advance(210);const R=G.p.am.riv.find(r=>r.bk!==undefined&&r.bkw!=='coerente')||G.p.am.riv.find(r=>r.bk!==undefined);openAMRival(R.id)})()"); await pg.wait_for_timeout(700)
        t=await hov('concorrente'); chk('scostamento annuo' in t.lower(),'motivo della scelta dell\'indice assente'); await pg.screenshot(path=f'/tmp/t41_rivale_{W}.png')
        chk(not errs,'errori JS: '+'; '.join(errs[:3])); print('consigli UI: ok' if ok else 'consigli UI: ERRORI',W); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
