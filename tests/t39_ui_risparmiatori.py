# Interfaccia: cosa chiedono i risparmiatori, richiesta -> creazione guidata già compilata, fondo monetario, blocco liquidità. Uso: python3 tests/t39_ui_risparmiatori.py [html [larghezza altezza]]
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
        ok=True; W=await pg.evaluate('innerWidth')
        def chk(c,m):
            nonlocal ok
            if not c: ok=False; print('  KO',m)
        top=lambda: pg.locator('.ov').last
        async def hov(tag):
            o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{tag}: scroll orizzontale {o}px')
            o=await pg.evaluate("(()=>{const o=[...document.querySelectorAll('.ov')].pop();if(!o)return 0;let m=0;o.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+2&&!e.closest('.chips,table,svg'))m=Math.max(m,r.right-innerWidth)});return m})()"); chk(o<=2,f'{tag}: elemento fuori dallo schermo {o}px')
            t=await pg.evaluate("(()=>{const o=[...document.querySelectorAll('.ov')].pop();return o?o.innerText:document.body.innerText})()"); m=BAD.search(t); chk(not m,f'{tag}: testo sospetto «{m.group(0) if m else ""}»'); return t
        clr=lambda: pg.evaluate("(()=>{while(ui.sheets&&ui.sheets.length)ui.sheets[ui.sheets.length-1].close();document.querySelectorAll('.ov').forEach(o=>o.remove())})()")
        r=await pg.evaluate("""(()=>{G.p.cash=9e7;G.createAM('Prova SGR',2e7,true);G.advance(25);Object.assign(G.p.am,{dist:2,mkt:40000,staff:5,rep:85});G.createFund({kind:'m',prod:'fc',name:'Mondo Prova',tk:'MPR',ter:1.2,seed:5e5,rule:{u:'all',n:30,by:'cap'}});
          let n=0;while(n<700&&!(G.rtS().rq||[]).some(q=>!q.end&&q.t==='sub')){G.advance(5);n+=5}ui.tab='fin';ui.fin='am';refresh(true);const q=G.rtS().rq.find(q=>!q.end&&q.t==='sub');return q?[q.id,q.k,M.SUBS[q.s][q.b],q.ter,n]:null})()""")
        await pg.wait_for_timeout(700); chk(r is not None,'nessuna richiesta su un micro-settore')
        await clr()
        t=await hov('società di gestione'); chk('cosa chiedono i risparmiatori' in t.lower() and r[2] in t,'scheda con la richiesta assente')
        await pg.evaluate("document.querySelector('[data-rt=all]').scrollIntoView({block:'end'})"); await pg.screenshot(path=f'/tmp/t39_scheda_{W}.png')
        await pg.locator('[data-rt=all]').first.click(); await pg.wait_for_timeout(500); t=await hov('elenco micro-settori'); chk(all(x in t for x in ['Semiconduttori','Aerospazio e difesa','Servizi idrici','Reti gas','Biotecnologie']),'elenco incompleto'); await pg.screenshot(path=f'/tmp/t39_elenco_{W}.png')
        await top().locator('[data-rv=cat]').click(); await pg.wait_for_timeout(300); t=await hov('tipi di fondo'); chk('Monetari' in t and 'Bilanciati' in t,'tipi di fondo')
        await top().locator('[data-rv=req]').click(); await pg.wait_for_timeout(300); t=await hov('richieste'); chk(r[2] in t,'richiesta non elencata')
        await clr(); await pg.evaluate('refresh(true)'); await pg.wait_for_timeout(300)
        await pg.locator(f'[data-rt=mk][data-a="{r[0]}"]').first.click(); await pg.wait_for_timeout(700); t=await hov('creazione da richiesta')
        chk(r[2] in await top().locator('#fn').input_value(),'nome non precompilato'); chk(await top().locator('[data-flt].on').count()>=2,'filtri non precompilati')
        await top().locator('#ft').fill('RTPRV'); await top().locator('#fsd').fill('500000'); await top().locator('#go').click(); await pg.wait_for_timeout(700)
        g=await pg.evaluate(f"(()=>{{const q=G.rtS().rq.find(q=>q.id==={r[0]});const g=G.p.am.funds.find(g=>G.w.fundMap[g].tk==='RTPRV');G.advance(12);return [g||0,g?G.rtWhy(g,q):'non creato',q.got]}})()"); chk(g[0] and g[1]=='' and g[2]>0,f'il fondo creato non risponde alla richiesta {g}')
        await clr(); await pg.evaluate(f"openFund({g[0]})"); await pg.wait_for_timeout(600); t=await hov('scheda del fondo'); chk('domanda dei risparmiatori' in t.lower() and 'sono arrivati' in t,'domanda nella scheda del fondo')
        # fondo monetario dalla creazione guidata
        await clr(); await pg.evaluate("openFundWizard()"); await pg.wait_for_timeout(500); await top().locator('[data-k=m]').first.click(); await pg.wait_for_timeout(200)
        i=await pg.evaluate("STR.findIndex(x=>x.k==='mon')"); await top().locator(f'[data-s="{i}"]').click(); await pg.wait_for_timeout(300); t=await hov('creazione monetario'); chk('netto l\'anno' in t and 'minimo 0,08%' in t,'costo minimo del monetario')
        await top().locator('[data-mon=p]').click(); await pg.wait_for_timeout(300); chk('Liquidità' in await hov('monetario con titoli brevi'),'anteprima liquidità'); await top().locator('[data-mon]').first.scroll_into_view_if_needed(); await pg.screenshot(path=f'/tmp/t39_monetario_{W}.png')
        await top().locator('#fn').fill('Liquidità Prova'); await top().locator('#ft').fill('LIQPR'); await top().locator('#fsd').fill('300000'); await top().locator('#go').click(); await pg.wait_for_timeout(600)
        m=await pg.evaluate("(()=>{const g=G.p.am.funds.find(g=>G.w.fundMap[g].tk==='LIQPR');return g?[g,G.w.fundMap[g].mon,G.w.fundMap[g].ter]:null})()"); chk(m and m[1]==1 and m[2]<.31,f'monetario non creato {m}')
        if m: await clr(); await pg.evaluate(f"openFund({m[0]})"); await pg.wait_for_timeout(500); t=await hov('scheda del monetario'); chk('Rendimento netto per il cliente' in t,'rendimento netto nella scheda')
        # blocco liquidità
        await clr(); await pg.evaluate("openFundWizard({sk:'blk'})"); await pg.wait_for_timeout(500); await top().locator('#bk1').select_option('mon'); await pg.wait_for_timeout(300); t=await hov('blocco liquidità'); chk('tasso di mercato monetario' in t,'blocco liquidità')
        chk(not errs,'errori JS: '+'; '.join(errs[:3])); print('risparmiatori UI: ok' if ok else 'risparmiatori UI: ERRORI',W); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
