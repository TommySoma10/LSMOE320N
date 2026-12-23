# Interfaccia: fondare la compagnia assicurativa, tutte le schede, decisioni, liquidazione, ruolo Assicuratore. Uso: python3 tests/t43_ui_assicurazione.py [html [larghezza altezza [dark]]]
import asyncio,sys,os,re
from playwright.async_api import async_playwright
BAD=re.compile(r'NaN|undefined|\[object Object\]|Infinity|\bnull\b')
async def main():
    async with async_playwright() as p:
        W=int(sys.argv[2]) if len(sys.argv)>2 else 360; H=int(sys.argv[3]) if len(sys.argv)>3 else 780; dark=len(sys.argv)>4 and sys.argv[4]=='dark'
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':W,'height':H},color_scheme='dark' if dark else 'light')
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html')))
        ok=True; tag=f"{W}{'_scuro' if dark else ''}"
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; print('  KO',m)
        async def hov(t0):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{t0}: scroll orizzontale {o}px')
            o=await pg.evaluate("(()=>{let m=0;document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+2&&!e.closest('.chips,table,svg,#tick,.tick,.ticker'))m=Math.max(m,r.right-innerWidth)});return m})()"); chk(o<=2,f'{t0}: elemento fuori dallo schermo {o}px')
            t=await pg.evaluate('document.body.innerText'); m=BAD.search(t); chk(not m,f'{t0}: testo sospetto «{t[max(0,m.start()-40):m.end()+20] if m else ""}»'); return t
        shot=lambda n: pg.screenshot(path=f'/tmp/t43_{n}_{tag}.png',full_page=True)
        # nuova partita come assicuratore, compagnia specialista danni
        await pg.locator('[data-role=assicuratore]').click(); await pg.wait_for_timeout(200); t=await hov('nuova partita'); chk('Tipo di compagnia' in t and 'compagnia da' in t,'scelte del ruolo'); await pg.locator('[data-inst=dan]').click()
        await pg.locator('#firmn').fill('Brianza Assicurazioni'); await pg.locator('[data-sz="0.22"]').click(); await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(5000)
        for _ in range(14):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(250)
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove());refresh(true)"); await pg.wait_for_timeout(300)
        t=await hov('apertura'); chk('Brianza Assicurazioni' in t and 'Specialista danni' in t and 'Solvibilità' in t,'compagnia iniziale non mostrata'); await shot('rami0')
        r=await pg.evaluate("(()=>{G.advance(400);refresh(true);return [G.p.ins.hist.length,G.insPnl(G.p.ins),G.nwParts().ins,G.nw().total]})()"); chk(r[0]>=18 and r[1]>1e6 and r[2]>1e6 and r[3]>r[2],f'dopo 400 giorni {r}')
        for k,need in [('rami','Prezzo rispetto al mercato'),('rete','Liquidatori'),('prot','Prove di stress'),('inv','Durata dei titoli'),('vita','Avvia il ramo risparmio'),('conti','Conto economico'),('cap','Versa')]:
            await pg.locator(f'[data-ix="tab|{k}|"]').click(); await pg.wait_for_timeout(250); t=await hov('scheda '+k); chk(need.lower() in t.lower(),f'scheda {k}: manca «{need}»'); await shot(k)
        # ogni tasto funziona e cambia davvero lo stato
        async def tap(tab,sel,js):
            await pg.locator(f'[data-ix="tab|{tab}|"]').click(); await pg.wait_for_timeout(120); a=await pg.evaluate(js); l=pg.locator(sel)
            if await l.count()==0: chk(False,f'{tab}: tasto assente {sel}'); return
            await l.last.click(); await pg.wait_for_timeout(150); z=await pg.evaluate(js); chk(a!=z,f'{tab} {sel}: nessun effetto ({a})')
        P='G.p.ins.'
        await tap('rami','[data-ix^="pr|"][data-ix$="|cas"][aria-label="più"]',P+'L.cas.pr'); await tap('rami','[data-ix="line|1|aut"]',P+'L.aut.on'); await tap('rami','[data-ix="line|0|aut"]',P+'L.aut.on'); await tap('rami','[data-ix^="und|"]',P+'und'); await tap('rami','[data-ix^="prd|"]',P+'prd')
        for k in ['stf','ag','br','on','mkt']: await tap('rete',f'[data-ix^="{k}|"][aria-label="più"]',P+k)
        await tap('rete','[data-ix^="dig|"]',P+'dig'); await tap('prot','[data-ix="xl|0|"]',P+'xl'); await tap('prot','[data-ix^="qs|"][aria-label="più"]',P+'qs')
        for k in ['b','c','e']: await tap('inv',f'[data-ix^="{k}|"][aria-label="meno"]',P+'al.'+k)
        await tap('inv','[data-ix^="dur|"][aria-label="più"]',P+'dur'); await tap('vita','[data-ix="lon|1|"]',P+'lon'); await pg.evaluate('G.advance(63);refresh(true)'); chk(await pg.evaluate(P+'V')>0,'il ramo risparmio non raccoglie')
        t=await hov('risparmio aperto'); await shot('vita1'); await tap('vita','[data-ix^="fee|"][aria-label="più"]',P+'fee'); await tap('vita','[data-ix^="gn|"][aria-label="più"]',P+'gn')
        await tap('cap','[data-ix^="pay|"][aria-label="più"]',P+'pay'); await tap('cap','[data-ix="aut|1|"]',P+'aut'); await tap('cap','[data-ix^="cap|"]',P+'cap')
        await pg.locator('[data-ix="tab|cap|"]').click(); await pg.locator('#inamt').fill('100.000'); a=await pg.evaluate('[G.p.cash,G.p.ins.invested]'); await pg.locator('[data-ix="dep||"]').click(); await pg.wait_for_timeout(150); z=await pg.evaluate('[G.p.cash,G.p.ins.invested]'); chk(abs(a[0]-z[0]-1e5)<1 and abs(z[1]-a[1]-1e5)<1,f'versamento {a} {z}')
        # vendita in due tocchi, poi fondazione dalla scheda
        await pg.locator('[data-ix="ask|1|"]').click(); await pg.wait_for_timeout(150); chk(await pg.evaluate('!!G.p.ins'),'venduta senza conferma'); await pg.locator('[data-ix="sell|1|"]').click(); await pg.wait_for_timeout(300); chk(await pg.evaluate('G.p.ins===null'),'vendita non riuscita')
        t=await hov('nessuna compagnia'); chk("Chiedi l'autorizzazione" in t,'scheda di fondazione'); await shot('fonda')
        await pg.evaluate('G.p.cash=5e7;refresh(true)'); await pg.locator('[data-ix="type|vit|"]').click(); await pg.wait_for_timeout(150); await pg.locator('#incap').fill('3.000.000'); await pg.locator('[data-ix="new||"]').click(); await pg.wait_for_timeout(200); chk(await pg.evaluate('!G.p.ins'),'accettato un capitale sotto il minimo')
        await pg.locator('#incap').fill('20.000.000'); await pg.locator('#innm').fill('Vita Serena'); await pg.locator('[data-ix="new||"]').click(); await pg.wait_for_timeout(300); chk(await pg.evaluate("G.p.ins&&G.p.ins.type==='vit'&&G.p.ins.name==='Vita Serena'&&G.p.ins.invested===2e7"),'fondazione dalla scheda')
        await pg.locator('[data-ix="tab|vita|"]').click(); await pg.wait_for_timeout(200); await hov('compagnia vita'); await shot('vita2')
        await pg.evaluate("ui.tab='por';refresh(true)"); await pg.wait_for_timeout(300); t=await hov('portafoglio'); chk('Assicurazione' in t,'assicurazione assente dal patrimonio')
        # liquidazione
        await pg.evaluate("G.p.ins.cash-=3e7;G.advance(25);ui.tab='fin';ui.fin='as';refresh(true)"); await pg.wait_for_timeout(300); t=await hov('liquidazione'); chk(await pg.evaluate('G.p.ins.failed===true') and 'liquidazione' in t,'liquidazione non mostrata')
        if errs: ok=False; print('  KO errori:',errs[:4])
        print('ok ui assicurazione',tag if ok else '') if ok else print('KO'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
