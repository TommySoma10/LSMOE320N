# Interfaccia: estero di una società (entrare, studiare, crescere, uscire, AD), sede centrale, conti del gruppo. Uso: python3 tests/t47_ui_multinazionale.py [html [larghezza altezza [dark]]]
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
            await pg.wait_for_timeout(150); o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{t0}: scroll orizzontale {o}px')
            o=await pg.evaluate("(()=>{let m=0,n='';document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+2&&!e.closest('.chips,table,svg,#tick,.tick,.ticker')&&r.right-innerWidth>m){m=r.right-innerWidth;n=e.outerHTML.slice(0,90)}});return [m,n]})()"); chk(o[0]<=2,f'{t0}: elemento fuori di {o}')
            t=await pg.evaluate('document.body.innerText'); m=BAD.search(t); chk(not m,f'{t0}: testo sospetto «{t[max(0,m.start()-40):m.end()+20] if m else ""}»'); return t
        n=[0]
        async def shot(k):
            n[0]+=1; await pg.screenshot(path=f'/tmp/t47_{n[0]:02d}_{k}_{tag}.png')
        async def tap(sel,js=None,what=''):
            a=await pg.evaluate(js) if js else None; l=pg.locator(sel)
            if await l.count()==0: chk(False,f'tasto assente {sel}'); return
            await l.first.scroll_into_view_if_needed(); await l.first.click(); await pg.wait_for_timeout(180)
            if js: z=await pg.evaluate(js); chk(a!=z,f'{sel}: nessun effetto ({a}) {what}')
        await pg.locator('[data-sz="0.22"]').click(); await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(5000)
        for _ in range(14):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(200)
        await pg.evaluate("""()=>{document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];G.p.cash=5e8;for(const t of [28,37,31]){const T=M.CTYPES[t],c=G.createCompany(t,'Prova '+T.n.split(' ')[0]).c;c.born-=800;c.cash=3e7;c.quality=66;c.brand=50;c.sites=3;for(let i=0;i<3;i++)c.emp=G.strBest(c).emp;G.refreshCompany(c)}ui.tab='imp';refresh(true)}""")
        t=await hov('imprese'); chk('sede centrale' in t.lower(),'scheda sede centrale assente')
        await pg.evaluate("coTab[G.p.companies[0].id]='gr';openCompany(G.p.companies[0].id)"); t=await hov('crescita'); chk('guarda dove conviene' in t.lower(),'scheda estero assente'); await shot('crescita')
        await tap('[data-foopen]'); t=await hov('estero vuoto'); chk('dove puoi andare' in t.lower() and 'rientro in' in t.lower(),'elenco paesi'); await shot('elenco')
        C='G.p.companies[0]'
        await tap('.ov:last-child [data-fo*="|open|"]'); t=await hov('paese aperto'); chk('studio di mercato' in t.lower() and 'ingresso' in t.lower(),'dettaglio paese'); await shot('paese')
        await tap('[data-fo*="|study|"]',f'JSON.stringify({C}.fok||0)'); t=await hov('dopo lo studio'); chk('hai studiato il mercato' in t.lower(),'esito dello studio')
        await tap('.ov:last-child [data-fo*="|enter|"]',f'({C}.fo||[]).length'); t=await hov('entrato'); chk('dove sei' in t.lower() and 'in preparazione' in t.lower(),'presenza non mostrata'); await shot('entrato')
        await pg.evaluate(f"()=>{{const c={C};for(const x of [4,5,7])if(!G.foFind(c,x)){{G.foEnter(c,x,x===4?0:x===5?1:2)}}G.advance(320);for(const s of ui.sheets)s.render()}}"); t=await hov('dopo un anno'); chk('avviamento' in t.lower() and 'copertura dei cambi' in t.lower(),'dati delle presenze'); await shot('attivo')
        await tap('[data-fo*="|push|"]:not(.on)',f'JSON.stringify({C}.fo.map(o=>o.push))'); await tap('[data-fo*="|site|"][data-fo$=":1"]',f'JSON.stringify({C}.fo.map(o=>o.n))'); await tap('[data-fo*="|hedge|"]',f'{C}.foh||0'); await tap('[data-fo*="|all|"]','document.querySelectorAll(".opt").length'); await hov('tutti i paesi'); await shot('tutti')
        a=await pg.evaluate(f'{C}.fo.length'); await tap('[data-fo*="|ask|"]'); chk(await pg.evaluate(f'{C}.fo.length')==a,'uscita senza conferma'); await tap('[data-fo*="|close|"]',f'{C}.fo.length')
        await pg.evaluate(f"()=>{{G.hireCeo({C},1,0,true);for(const s of ui.sheets)s.render()}}"); await hov('con AD'); await tap('[data-fo*="|auto|"]',f'(G.ceoPw({C}.ceo).es)'); t=await hov('AD estero'); chk('decide lui' in t.lower(),'delega all\'AD')
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];refresh(true)")
        await tap('[data-hqopen]'); t=await hov('sede da aprire'); chk('apri con i tuoi soldi' in t.lower(),'apertura sede'); await shot('hq0'); await tap('[data-hq^="new|"]','!!G.p.hq'); t=await hov('sede aperta'); chk('acquisti comuni' in t.lower() and 'responsabili' in t.lower(),'servizi'); await shot('hq1')
        for k in ['aq','rd','mk','te','am','fi']: await tap(f'[data-hq="sv|{k}:1"]','JSON.stringify(G.p.hq.sv)'); await hov('servizio '+k)
        t=await hov('servizi'); chk('forniture interne' in t.lower() and '→' in t.lower(),'collegamenti tra società'); await shot('hq2'); await tap('[data-hq="sv|te:0"]','JSON.stringify(G.p.hq.sv)'); await tap('[data-hq^="mg|"]'); await hov('candidati'); await shot('hq3'); await tap('[data-hq^="hire|"]','G.p.hq.mg.length'); await hov('nominato'); await tap('[data-hq^="fire|"]','G.p.hq.mg.length'); await tap('[data-hq="au|1"]','G.p.hq.au||0')
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];refresh(true)"); await hov('imprese 2'); await shot('imprese'); await tap('[data-grp]'); t=await hov('gruppo'); chk('per paese' in t.lower() and '(casa)' in t.lower() and 'per settore' in t.lower(),'conti per paese e settore'); await pg.evaluate("document.querySelector('.ov:last-child .sh-b').scrollTop=9999"); await shot('gruppo')
        await pg.evaluate("document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];coTab[G.p.companies[0].id]='ov';openCompany(G.p.companies[0].id)"); await hov('quadro'); await pg.evaluate("document.querySelectorAll('[data-coo]').forEach((b,i)=>0)"); await shot('quadro')
        await tap('.ov:last-child [data-x]'); await tap('[data-hqopen]'); await tap('[data-hq="close|"]'); chk(await pg.evaluate('!!G.p.hq'),'chiusa senza conferma'); await tap('[data-hq="close|"]','!!G.p.hq')
        if errs: ok=False; print('  KO errori:',errs[:4])
        print('ok ui multinazionale '+tag) if ok else print('KO'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
