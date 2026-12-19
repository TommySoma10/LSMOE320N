# Interfaccia: scheda con una richiesta su misura (difesa, fasce, ETF materie prime). Uso: python3 tests/t18_ui_richieste.py [file.html [larghezza altezza]]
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
        r=await pg.evaluate("""(()=>{G.p.cash=9e6;G.createAM('Richieste SGR',3e6,true);const S=G.instS();
          const a={id:0,k:'man',iss:1,rn:'Cassa Nord',rt:'prev',cat:'eq',cls:'eq',th:{t:'sub',s:6,b:1},size:3e6,want:3e6,P:1e9,fee:.4,req:{vol:.3,stars:3,days:70,rep:30,xc:[{k:'top',max:.05},{k:'reg',v:1,lo:.3,hi:.5}]},exp:G.w.day+150,cn:0,custom:1};
          const b2={id:0,k:'man',iss:2,rn:'Banca Sud',rt:'ban',cat:'gld',cls:'gld',th:{t:'cm',nm:'Energia',set:[0,1]},size:2e6,want:2e6,P:1e9,fee:.3,req:{vol:.45,stars:3,days:70,rep:30,xc:[]},exp:G.w.day+150,cn:0,custom:1,fk:'e'};
          G.instPush(a,'t');G.instPush(b2,'t');return JSON.stringify([G.instCatTxt?M.instCatTxt(a):'',M.instBenchTxt?G.instBenchTxt(b2):''])})()""")
        await pg.evaluate("(()=>{const x=document.getElementById('ov')||document.body;if(typeof openAM==='function')openAM();else if(typeof openManagement==='function')openManagement()})()"); await pg.wait_for_timeout(800)
        t=await pg.evaluate("typeof instCard==='function'?instCard():''")
        ok&=('Aerospazio e difesa' in t) and ('Su misura' in t) and ('Energia' in t) and ('serve un tuo ETF' in t) and ('nessun titolo oltre il 5%' in t)
        await pg.evaluate("(()=>{const d=document.createElement('div');d.id='tst';d.style.cssText='padding:12px;max-width:100%';d.innerHTML=instCard();document.body.appendChild(d)})()"); await pg.wait_for_timeout(400)
        o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); ok&=(o<=2)
        print('richieste ui','overflow',o,'ok',ok,r[:160],errs); await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
