# Interfaccia: percorso e carriera (striscia, scheda, altri percorsi, scelta). Uso: python3 tests/t51_ui_traguardi.py [html [larghezza altezza [dark]]]
import asyncio,sys,os,re
from playwright.async_api import async_playwright
BAD=re.compile(r'NaN|undefined|\[object Object\]|Infinity|\bnull\b')
async def main():
    async with async_playwright() as p:
        W=int(sys.argv[2]) if len(sys.argv)>2 else 360; H=int(sys.argv[3]) if len(sys.argv)>3 else 780; dark=len(sys.argv)>4 and sys.argv[4]=='dark'
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':W,'height':H},color_scheme='dark' if dark else 'light')
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html')))
        ok=True; tag=f"{W}{'_scuro' if dark else ''}"; n=[0]
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; print('  KO',m)
        async def hov(t0,*need):
            await pg.wait_for_timeout(150); o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{t0}: scroll orizzontale {o}px')
            t=await pg.evaluate('document.body.innerText'); m=BAD.search(t); chk(not m,f'{t0}: testo sospetto «{t[max(0,m.start()-40):m.end()+20] if m else ""}»')
            for k in need: chk(k.lower() in t.lower(),f'{t0}: manca «{k}»')
            n[0]+=1; await pg.screenshot(path=f'/tmp/t51_{n[0]:02d}_{t0.replace(" ","_")}_{tag}.png')
        await pg.locator('[data-sz="0.22"]').click(); await pg.locator('[data-role="imprenditore"]').click(); await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(5000)
        for _ in range(14):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(200)
        await pg.evaluate("ui.tab='imp';refresh(true)"); await hov('imprese','Agli inizi','Prossima tappa'); await pg.evaluate("G.p.cash=5e7;const c=G.createCompany(0,'Bar Prova').c;c.sites=6;for(let i=0;i<12;i++)c.hist.push({d:0,rev:9e4,eb:1e4,net:1e4});G.refreshCompany(c);G.carCheck();refresh(true)"); await hov('dopo tre tappe','Più insegne','3 di 10')
        await pg.locator('[data-car]').first.click(); await hov('scheda','Tutte le tappe','Altri percorsi','La tua storia','Grande gruppo mondiale'); await pg.locator('[data-carsee="inv"]').click(); await hov('altro percorso','Segui questo percorso','Leggenda'); await pg.locator('[data-carpin]').click(); chk(await pg.evaluate("G.carKey()")=='inv','percorso non scelto'); await hov('scelto'); await pg.locator('.ov [data-ach]').click(); await hov('vecchi traguardi','Riepilogo annuale')
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[]"); 
        for t in ['por','imp','fin','men']: await pg.evaluate(f"ui.tab='{t}';refresh(true)"); await hov('tab '+t)
        for k in ['ges','ged','ban','ass','pri','con','adl']: await pg.evaluate(f"document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];G.carPin('{k}');openCareer()"); await hov('percorso '+k)
        if errs: ok=False; print('  KO errori:',errs[:4])
        print('ok ui traguardi '+tag) if ok else print('KO'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
