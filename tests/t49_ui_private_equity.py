# Interfaccia: private equity (ruolo, occasioni, offerta, aziende, fondi, società). Uso: python3 tests/t49_ui_private_equity.py [html [larghezza altezza [dark]]]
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
            o=await pg.evaluate("(()=>{let m=0,n='';document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+2&&!e.closest('.chips,table,svg,#tick,.tick,.ticker')&&r.right-innerWidth>m){m=r.right-innerWidth;n=e.outerHTML.slice(0,90)}});return [m,n]})()"); chk(o[0]<=2,f'{t0}: elemento fuori di {o}')
            t=await pg.evaluate('document.body.innerText'); m=BAD.search(t); chk(not m,f'{t0}: testo sospetto «{t[max(0,m.start()-40):m.end()+20] if m else ""}»')
            for k in need: chk(k.lower() in t.lower(),f'{t0}: manca «{k}»')
            n[0]+=1; await pg.screenshot(path=f'/tmp/t49_{n[0]:02d}_{t0.replace(" ","_")}_{tag}.png'); return t
        async def tap(sel,js=None):
            a=await pg.evaluate(js) if js else None; l=pg.locator(sel)
            if await l.count()==0: chk(False,f'tasto assente {sel}'); return
            await l.first.scroll_into_view_if_needed(); await l.first.click(); await pg.wait_for_timeout(150)
            if js: chk(a!=await pg.evaluate(js),f'{sel}: nessun effetto ({str(a)[:80]})')
        await pg.locator('[data-sz="0.22"]').click(); await pg.locator('[data-role="private"]').click(); await hov('nuova partita','un fondo da'); await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(5000)
        for _ in range(14):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(200)
        await hov('occasioni','Occasioni','Reputazione'); P='G.p.pe'
        await tap('[data-pe^="deal|"]','ui.peD||0'); await hov('occasione','Quanto offri','Se va male','Probabilità'); await pg.evaluate("document.querySelector('[data-pe^=\"x|\"]').scrollIntoView()"); await hov('offerta')
        await tap('[data-pe^="dd|"]',f'{P}.cash'); await tap('[data-pe^="x|"]:not(.on)','JSON.stringify(peUi.b)'); await tap('[data-pe^="l|"]:not(.on)','JSON.stringify(peUi.b)'); await tap('[data-pe^="p|"]:not(.on)','JSON.stringify(peUi.b)'); await hov('verificata','Verifica dei conti')
        await pg.evaluate(f"()=>{{const F={P}.funds[0];let i=0;while(F.co.length<3&&i++<60){{const D={P}.deals.find(d=>G.peQuote(d,1.1,2,[]).eq<Math.min(G.peFree(F),.3*F.size));if(D)G.peBid(D.id,1.1,Math.min(2,G.peMaxLev(D)),['eff']);else{{G.w.day+=0;{P}.deals.push(G.peNewDeal(F))}}}}ui.peD=0;refresh(true)}}"); a=await pg.evaluate(f'{P}.funds[0].co.length'); chk(a==3,f'acquisti {a}')
        await tap('[data-pe="tab|az|"]','ui.peTab'); await tap('[data-pe^="co|"]','ui.peK||0'); await hov('azienda','Avvia un progetto','Amministratore delegato','Vendere'); K=f'{P}.funds[0].co[0]'
        await tap('[data-pe^="lev|"]',f'{K}.pl.length'); await tap('[data-pe^="ceo|"]',f'{K}.ceo'); await pg.evaluate("G.advance(330);refresh(true)"); await hov('dopo un anno','Progetti'); await tap('[data-pe^="sell|"]:not([disabled])',f'JSON.stringify({K}.sell||0)'); await hov('in vendita','Trattativa'); await tap('[data-pe^="stop|"]',f'JSON.stringify({K}.sell||0)')
        await pg.evaluate(f"()=>{{const k={K};k.debt=8*k.eb;k.brk=3;refresh(true)}}"); await hov('difficolta','Il debito è troppo alto'); await tap('[data-pe^="inj|"]',f'{K}.debt')
        await tap('[data-pe="tab|fon|"]','ui.peTab'); await hov('fondi','l\'anno agli investitori','Nuovo fondo'); await pg.evaluate(f"()=>{{const F={P}.funds[0];F.d0-=1300;refresh(true)}}"); await hov('raccolta','Strategia','Quanto metti tu'); await tap('[data-pe^="rt|"]:not(.on)','JSON.stringify(peUi.r)'); await tap('[data-pe^="rs|"]:not(.on)','JSON.stringify(peUi.r)'); await tap('[data-pe^="rg|"]:not(.on)','JSON.stringify(peUi.r)'); await tap('[data-pe="raise||"]',f'!!{P}.raise'); await hov('raccolta avviata','Raccolta in corso')
        await tap('[data-pe="tab|soc|"]','ui.peTab'); await hov('societa','Squadra','Socio esperto','Conto degli ultimi'); await tap('[data-pe="team|1|"]',f'{P}.team'); await tap('[data-pe="team|-1|"]',f'{P}.team'); await tap('[data-pe="aut|1|"]',f'{P}.aut||0'); await pg.evaluate("G.p.cash+=1e6;refresh(true)"); await tap('[data-pe="dep||"]',f'{P}.cash'); await hov('societa 2','Riprendi tu')
        await pg.evaluate("G.advance(400);document.querySelectorAll('.ov').forEach(o=>o.remove());ui.sheets=[];ui.tab='por';refresh(true)"); await hov('portafoglio','Private equity'); await pg.evaluate("ui.tab='fin';ui.peTab='fon';refresh(true)"); await hov('dopo due anni'); await pg.evaluate("ui.peTab='az';ui.peK=0;refresh(true)"); await hov('aziende dopo'); await pg.evaluate("ui.peTab='soc';refresh(true)"); await hov('societa dopo')
        await pg.evaluate(f"()=>{{for(const F of {P}.funds){{F.co=[];F.end=G.w.day;F.res={{irr:.1,tvpi:1.4,mk:.05}}}}{P}.raise=null;{P}.cash=2e6;ui.peTab='soc';refresh(true)}}"); await tap('[data-pe="ask||"]','!!ui.peCf'); chk(not await pg.evaluate(f'!!{P}.shut'),'chiusa senza conferma'); await tap('[data-pe="close||"]',f'!!{P}.shut'); await hov('chiusa','Apri una nuova società'); await pg.evaluate("G.p.cash+=5e6;refresh(true)"); await tap('[data-pe="new||"]',f'!!{P}.shut'); await hov('rifondata','Comincia la raccolta')
        if errs: ok=False; print('  KO errori:',errs[:4])
        print('ok ui private equity '+tag) if ok else print('KO'); await b.close(); sys.exit(0 if ok else 1)
asyncio.run(main())
