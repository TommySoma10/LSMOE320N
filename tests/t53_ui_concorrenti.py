# Interfaccia: concorrenti di una società (quote, scheda, acquisto, fedeltà, storia, consigli). Uso: python3 tests/t53_ui_concorrenti.py [html [larghezza altezza [dark]]]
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
            n[0]+=1; await pg.screenshot(path=f'/tmp/t53_{n[0]:02d}_{k}_{tag}.png')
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
        await pg.evaluate("""()=>{document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];G.p.cash=2e8;for(const t of [24,31]){const T=M.CTYPES[t],c=G.createCompany(t,'Prova '+T.n.split(' ')[0]).c;c.cash=4e7;c.born-=700;c.quality=60;c.brand=45;for(let i=0;i<3;i++)c.emp=G.strBest(c).emp;G.refreshCompany(c)}ui.tab='imp';refresh(true)}""")
        C='G.p.companies[0]'
        await hov('imprese'); await pg.evaluate("coTab[G.p.companies[0].id]='ov';openCompany(G.p.companies[0].id)"); t=await hov('quadro'); chk('concorrenti in zona' in t.lower() and 'guarda i concorrenti' in t.lower(),'scheda concorrenti assente'); await pg.locator('[data-rvopen]').first.scroll_into_view_if_needed(); await shot('quadro')
        await tap('[data-rvopen]'); t=await hov('concorrenti'); chk('chi sono' in t.lower() and 'programma fedelt' in t.lower() and 'la tua quota' in t.lower(),'pagina concorrenti'); await shot('elenco')
        chk(await pg.evaluate(f"(()=>{{const c={C},S=G.rvShare(c);return [...document.querySelectorAll('.ov:last-child [data-rvu*=\"|open|\"]')].length===c.rv.length}})()"),'manca qualche concorrente')
        await tap('.ov:last-child [data-rvu*="|open|"]'); t=await hov('concorrente aperto'); chk('comprarlo' in t.lower() and 'a regime' in t.lower() and 'rendimento' in t.lower(),'dettaglio'); await shot('uno')
        await tap('.ov:last-child [data-rvu*="|ask|"]'); t=await hov('conferma'); n0=await pg.evaluate(f'{C}.rv.length'); s0=await pg.evaluate(f'{C}.sites'); chk('confermi' in t.lower(),'manca la conferma'); await tap('.ov:last-child [data-rvu*="|buy|"]',f'{C}.rv.length'); chk(await pg.evaluate(f'{C}.rv.length')==n0-1 and await pg.evaluate(f'{C}.sites')>s0,'acquisto non riuscito'); await hov('comprato')
        await tap('.ov:last-child [data-rvu*="|open|"]'); t=await hov('secondo'); chk('meno di un anno' in t.lower(),'limite di un acquisto l\'anno'); await tap('.ov:last-child [data-rvu$="|fid|2"]',f'{C}.fid||0'); t=await hov('fedeltà'); chk('trattiene il 28%' in t.lower(),'effetto della fedeltà'); await shot('fedelta')
        await pg.evaluate("()=>{G.advance(420);for(const s of ui.sheets)s.render()}"); t=await hov('dopo venti mesi'); chk('la tua quota nel tempo' in t.lower() and 'cosa è successo' in t.lower() and 'fa' in t.lower(),'storia'); await pg.evaluate("document.querySelector('.ov:last-child .sh-b').scrollTop=9999"); await shot('storia')
        await pg.evaluate(f"()=>{{const c={C},R=c.rv[0];if(R){{R.w=3;R.h=12;R.p=.8}}G.refreshCompany(c);for(const s of ui.sheets)s.render()}}"); t=await hov('guerra e crisi'); chk('in difficoltà' in t.lower() and 'prezzi tagliati' in t.lower(),'segnali'); await pg.evaluate("document.querySelectorAll('.ov').forEach((o,i,a)=>{if(i===a.length-1)o.remove()});ui.sheets.pop();for(const s of ui.sheets)s.render()"); t=await hov('quadro 2'); chk('guerra sui prezzi' in t.lower(),'avviso nel quadro')
        await pg.evaluate("coOpen.ad=true;coOpen.mk=true;coOpen.wi=true;for(const s of ui.sheets)s.render()"); t=await hov('analisi'); chk('quota di mercato' in t.lower(),'quota nel mercato')
        await pg.evaluate("coTab[G.p.companies[0].id]='gr';for(const s of ui.sheets)s.render()"); await hov('crescita'); a=await pg.evaluate(f'{C}.sites'); await tap('[data-cx="site"]',f'{C}.sites'); await pg.evaluate("coTab[G.p.companies[0].id]='ov';for(const s of ui.sheets)s.render()"); t=await hov('sede nuova'); chk('sedi aperte da poco' in t.lower(),'avviamento non spiegato')
        await pg.evaluate("()=>{document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];refresh(true)}"); await tap('[data-grp]'); t=await hov('gruppo'); chk('concorrenza' in t.lower() and 'zona normale' in t.lower(),'concorrenza nel gruppo'); await pg.locator('.ov:last-child [data-rvopen]').first.scroll_into_view_if_needed(); await shot('gruppo'); await tap('.ov:last-child [data-rvopen]'); t=await hov('dal gruppo'); chk('chi sono' in t.lower() or 'nessun concorrente' in t.lower(),'apertura dal gruppo')
        await pg.evaluate("()=>{document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];refresh(true)}"); await pg.evaluate("()=>{const c=G.p.companies[1];c.cash=2e7;G.hireCeo(c,1,2,true);for(let i=0;i<3;i++)G.ceoRun(c);G.ceoLog(c,'prova');coTab[c.id]='gr';openCompany(c.id)}"); t=await hov('AD'); chk('se si dimette lo sostituisce il consiglio' in t.lower(),'opzione successore'); await tap('[data-ceos="X"]','G.p.companies[1].ceo.suc===0'); await pg.evaluate("()=>{const c=G.p.companies[1];c.ceo=null;coTab[c.id]='ov';for(const s of ui.sheets)s.render()}"); t=await hov('senza AD'); chk('se n\'è andato' in t.lower(),'avviso senza AD'); await shot('senza_ad')
        await pg.evaluate("()=>{document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];ui.tab='imp';refresh(true)}"); t=await hov('elenco senza AD'); chk('senza amministratore delegato' in t.lower(),'avviso nell\'elenco'); await hov('fine')
        if errs: ok=False; print('  KO errori:',errs[:4])
        print('ok ui concorrenti '+tag) if ok else print('KO'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
