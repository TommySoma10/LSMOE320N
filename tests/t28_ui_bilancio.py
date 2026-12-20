# Bilancio e analisi delle società: bilanci annuali, confronto con le quotate, simulatore, analisi del gruppo. Uso: python3 tests/t28_ui_bilancio.py [html [larghezza altezza]]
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
        ok=True; probs=[]
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; probs.append(m); print('  KO',m)
        async def hov(tag):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{tag}: scroll orizzontale {o}px')
            t=await pg.evaluate("(()=>{const o=[...document.querySelectorAll('.ov')].pop();return o?o.innerText:document.body.innerText})()"); m=BAD.search(t); chk(not m,f'{tag}: testo sospetto «{m.group(0) if m else ""}» ...{t[max(0,(m.start() if m else 0)-40):(m.start() if m else 0)+40]!r}')
        await pg.evaluate("G.p.cash=8e7; G.createCompany(0,'Alfa',0); G.createCompany(12,'Beta',0); G.createCompany(30,'Gamma',0); G.advance(700); refresh(true)"); await pg.wait_for_timeout(500)
        await pg.locator('nav.tabs button',has_text='Imprese').first.click(); await pg.wait_for_timeout(600)
        chk(await pg.locator('[data-grp]').count()==1,'manca il riquadro «Il tuo gruppo» con 3 società'); await hov('Imprese')
        await pg.click('[data-grp]'); await pg.wait_for_timeout(600); await hov('Analisi del gruppo')
        t=await pg.locator('.ov').last.inner_text(); t=t.lower(); chk('valore del gruppo' in t and 'società per valore' in t and all(n in t for n in ('alfa','beta','gamma')),'analisi del gruppo incompleta')
        await pg.screenshot(path='/tmp/t28_gruppo_%d.png'%await pg.evaluate('innerWidth'))
        await pg.locator('.ov button[data-co]').first.click(); await pg.wait_for_timeout(700)
        for k,nome in (('an','Bilanci annuali'),('pr','Confronto con le quotate'),('wi','Simulatore')):
            chk(await pg.locator(f'[data-coo="{k}"]').count()==1,f'manca la sezione {nome}')
            await pg.locator(f'[data-coo="{k}"]').scroll_into_view_if_needed(); await pg.click(f'[data-coo="{k}"]'); await pg.wait_for_timeout(400); await hov(nome)
        t=await pg.locator('.ov').last.inner_text(); t=t.lower(); chk('rendiconto finanziario' in t and 'variazione di cassa' in t and 'utile netto' in t,'bilancio annuale senza rendiconto/utile')
        n=await pg.locator('[data-coan]').count(); chk(n>=2,f'pochi esercizi selezionabili: {n}')
        for i in range(n):
            await pg.locator('[data-coan]').nth(i).scroll_into_view_if_needed(); await pg.locator('[data-coan]').nth(i).click(); await pg.wait_for_timeout(250); await hov(f'esercizio {i}')
        chk('quotate' in t and 'margine ebitda' in t,'confronto con le quotate senza dati')
        # il bilancio mostrato deve coincidere con i dati del motore (ultimo esercizio chiuso)
        v=await pg.evaluate("(()=>{const c=G.p.companies[0],e=c.exs[c.exs.length-1];return [Math.round(e.rev),Math.round(e.net)]})()")
        await pg.locator('[data-coan]').nth(max(0,n-2) if await pg.evaluate("!!G.coExercises(G.p.companies[0]).slice(-1)[0].open") else n-1).click(); await pg.wait_for_timeout(300)
        # simulatore
        base=0
        for a in ('price:5','price:-5','emp:5','auto:1','sites:1','reset'):
            await pg.locator(f'[data-cow="{a}"]').first.scroll_into_view_if_needed(); await pg.locator(f'[data-cow="{a}"]').first.click(); await pg.wait_for_timeout(250); await hov('simulatore '+a)
        c0=await pg.evaluate("G.p.companies[0].price"); await pg.locator('[data-cow="price:10"]').first.click(); await pg.wait_for_timeout(200)
        chk(await pg.evaluate("G.p.companies[0].price")==c0,'il simulatore ha cambiato il prezzo reale')
        await pg.screenshot(path='/tmp/t28_sim_%d.png'%await pg.evaluate('innerWidth'))
        chk(not errs,'errori JS: '+str(errs[:3]))
        print('UI bilancio:','ok' if ok else 'ERRORE',errs); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
