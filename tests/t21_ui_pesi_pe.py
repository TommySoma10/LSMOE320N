# Pesi dei profili dell'algoritmo (limiti, somma 100%, niente esplosioni) e ordinamento per P/E nella scelta dei titoli. Uso: python3 tests/t21_ui_pesi_pe.py [file.html [larghezza altezza]]
import asyncio,sys,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':int(sys.argv[2]) if len(sys.argv)>2 else 360,'height':int(sys.argv[3]) if len(sys.argv)>3 else 780})
        errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('file://'+(os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'dist','MercatoVivo.html'))); await pg.wait_for_timeout(3000)
        await pg.get_by_role('button',name='Inizia').first.click(); await pg.wait_for_timeout(6000)
        for _ in range(12):
            l=pg.locator('.ov button.ac')
            if await l.count()==0: break
            await l.first.click(); await pg.wait_for_timeout(300)
        ok=True
        r=await pg.evaluate("""(()=>{const w=G.w,ids=[];for(let g=0;g<M.NS&&ids.length<40;g+=Math.max(1,(M.NS/40)|0))if(w.alive[g]&&w.A[g])ids.push(g);
          const out={};for(const m of ['eq','sqrt','cap','ap','ab','ad','aa','ay','rk']){const st={items:ids.map(g=>({g,w:0})),cash:0,auto:true,risk:50};wApply(st,m);const s=st.items.reduce((q,x)=>q+x.w,0)+st.cash;out[m]=[+s.toFixed(4),+Math.max(...st.items.map(x=>x.w)).toFixed(3),+Math.min(...st.items.map(x=>x.w)).toFixed(4)]}return JSON.stringify(out)})()""")
        import json; o=json.loads(r); print(o)
        for m,(s,mx,mn) in o.items():
            ok&=abs(s-1)<.002 and mn>=0
            if m in ('ap','ab','ad','aa','ay'): ok&=mx<=.13
        # ordinamento P/E
        r=await pg.evaluate("""(()=>{let res=null;pickAsset(()=>{},false,[]);return 1})()"""); await pg.wait_for_timeout(600)
        await pg.click('[data-pcat="s"]'); await pg.wait_for_timeout(300)
        opts=await pg.evaluate("[...document.querySelectorAll('select[data-pf=sort] option')].map(o=>o.value)"); ok&=('pel' in opts and 'peh' in opts)
        for v,asc in (('pel',True),('peh',False)):
            await pg.select_option('select[data-pf=sort]',v); await pg.wait_for_timeout(400)
            pes=await pg.evaluate("""[...document.querySelectorAll('#pl [data-pick]')].map(b=>{const m=b.innerText.match(/P\\/E ([0-9.,]+)/);return m?parseFloat(m[1].replace('.','').replace(',','.')):null})""")
            pes=[x for x in pes if x is not None]
            ok&=len(pes)>5 and all((pes[i]<=pes[i+1]+.011) if asc else (pes[i]>=pes[i+1]-.011) for i in range(len(pes)-1))
            print(v,pes[:8])
        # euro nel selettore valute e nella pagina Valute
        await pg.evaluate("pickAsset(()=>{},true,[])"); await pg.wait_for_timeout(600)
        await pg.click('[data-pcat="y"]'); await pg.wait_for_timeout(300)
        ok&=await pg.locator('[data-peur]').count()==1
        await pg.click('[data-peur]'); await pg.wait_for_timeout(500)
        k=await pg.evaluate("document.querySelector('#pl')?document.querySelector('#pl').innerText:''"); ok&=('onetar' in k or 'MON' in k.upper() or len(k)>20)
        mk=await pg.evaluate("(ui.cls='y',ui.page=1,viewMarket())"); ok&=('Euro (EUR)' in mk and 'Migliori ETF monetari' in mk)
        o2=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o2<=2)
        print('pesi/pe ui ok',ok,errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
