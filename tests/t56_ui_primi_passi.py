# Primi minuti di gioco: schermata iniziale corta, guida e primi passi diversi per ruolo, pulsanti che portano nel posto giusto. Uso: python3 tests/t56_ui_primi_passi.py [html [larghezza altezza [dark]]]
import asyncio,sys,os,re
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else os.path.join(R,'dist','MercatoVivo.html')
W=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (360,780); DK=len(sys.argv)>4; ok=True
BAD=re.compile(r'\bNaN\b|undefined|Infinity|\[object')
def chk(c,m):
    global ok
    if not c: ok=False; print('  KO',m)
async def hov(pg,t0,*w):
    o=await pg.evaluate('document.documentElement.scrollWidth-window.innerWidth'); chk(o<=2,f'{t0}: scroll orizzontale {o}px')
    o=await pg.evaluate("(()=>{let m=0;document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+2&&!e.closest('.chips,table,svg,#tick,.tick,.ticker'))m=Math.max(m,r.right-innerWidth)});return m})()"); chk(o<=2,f'{t0}: elemento fuori dallo schermo {o}px')
    t=await pg.evaluate('document.body.innerText'); m=BAD.search(t); chk(not m,f'{t0}: testo sospetto «{t[max(0,m.start()-40):m.end()+20] if m else ""}»')
    for x in w: chk(x in t,f'{t0}: manca «{x}»')
    return t
# per ogni ruolo: testo della guida, dove deve portare il primo pulsante, come si completano i primi due passi
CASI=[('trader',0,'Compra un ETF',"ui.tab==='mer'&&ui.cls==='e'","G.buyEur(G.w.funds.find(f=>f.kind==='e').gid,5000);G.buyEur(0,3000)"),
 ('imprenditore',0,'Prendi la prima società',"ui.tab==='imp'","G.p.cash=5e6;const c=G.createCompany(0,'Bar Prova').c;G.hireCeo(c,1)"),
 ('gestore',0,'Crea il primo fondo',"ui.sheets.length===1","for(const k of [1,2])G.createFund({kind:'a',name:'Prova '+k,tk:'PRV'+k,ter:1.2,seed:3e5,rule:{u:'all',n:40,by:'cap'}})"),
 ('gestore',1,'Fai un colloquio',"ui.tab==='fin'",None),
 ('banchiere',0,'Assumi la squadra',"ui.b2tab==='sq'","G.advance(1);G.p.cash=5e7;G.bk2Hire('dg',0);G.bk2Net();G.bk2(G.p.bank).br=30"),
 ('assicuratore',0,'Sistema i prezzi',"ui.insTab==='rami'","G.insSet('pr',1.05,'aut')||0;G.p.ins.L.aut.pr=1.05;ppMark(2)"),
 ('private',0,'Studia un\'occasione',"ui.peTab==='occ'",None),
 ('consulente',0,'Accogli il primo cliente',"ui.adv==='pr'",None),
 ('consulente',1,'Fai un colloquio',"ui.tab==='fin'",None),
 ('ceo',0,'Assumi un direttore',"ui.tab==='imp'","G.advance(1);G.ceoHire('cfo',0);ppMark(2)"),
 ('libero',0,'Metti al lavoro',"ui.tab==='mer'&&ui.cls==='e'","G.buyEur(G.w.funds.find(f=>f.kind==='e').gid,5000);G.createCompany(0,'Bar Prova')")]
async def caso(b,r,emp,testo,dove,fai):
    n=r+('_dip' if emp else ''); cx=await b.new_context(viewport={'width':W[0],'height':W[1]},color_scheme='dark' if DK else 'light'); pg=await cx.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); await pg.goto('file://'+H)
    await pg.wait_for_function("()=>typeof ppStart==='function'&&document.querySelector('.start')"); await hov(pg,n+' inizio','Altre scelte','Inizia a giocare')
    chk(await pg.evaluate("(()=>{const r=document.querySelector('#go').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight+1})()"),n+': «Inizia» non è in vista'); chk(await pg.evaluate("!document.querySelector('.start [data-scen]').offsetParent||!document.querySelector('#more').open"),n+': scelte avanzate aperte')
    await pg.locator(f'.start [data-role={r}]').click()
    if emp: await pg.locator('.start [data-emp="1"]').click()
    if r=='trader': # le scelte avanzate restano aperte mentre le si cambia e valgono davvero
        await pg.locator('#more summary').click(); await pg.locator('.start [data-yr="5"]').click(); await pg.locator('.start [data-lev="2"]').click(); t=await hov(pg,'altre scelte','5 anni','leva 2x'); chk(await pg.evaluate("document.querySelector('#more').open"),'le scelte avanzate si chiudono da sole')
    await pg.locator('#go').click(); await pg.wait_for_function("()=>typeof G!=='undefined'&&G&&!document.querySelector('.start')&&ui.sheets.length",timeout=60000); await pg.wait_for_timeout(300)
    if r=='trader': chk(await pg.evaluate("[G.st.years,G.st.maxLev]")==[5,2],'scelte avanzate ignorate')
    await hov(pg,n+' guida','Benvenuto',testo); await pg.locator('[data-tp="1"]').click(); await hov(pg,n+' guida 2','Salta'); await pg.locator('[data-tp="1"]').click(); await hov(pg,n+' guida 3','Menu'); await pg.locator('[data-tp="1"]').click(); await pg.wait_for_timeout(700)
    chk(await pg.evaluate("ui.sheets.length")==0,n+': dopo la guida si apre altro'); await hov(pg,n+' schermata','Primi passi','0 su 3',testo); chk('Tu' not in (await pg.evaluate("(G.p.bank||G.p.am||G.p.ins||G.p.pe||{name:''}).name")).split(),n+': nome della società')
    await pg.locator('[data-pp="0"]').click(); await pg.wait_for_timeout(250); chk(await pg.evaluate(dove),n+': il pulsante non porta nel posto giusto'); await hov(pg,n+' primo passo')
    if r=='gestore' and not emp: # nome e sigla lasciati vuoti
        await pg.locator('.sheet #go').last.click(); await pg.wait_for_timeout(400); z=await pg.evaluate("G.p.am.funds.map(g=>[G.w.fundMap[g].name,G.w.fundMap[g].tk])"); chk(len(z)==1 and len(z[0][0])>2 and 3<=len(z[0][1])<=8,f'fondo senza nome non creato {z}'); await hov(pg,'fondo creato'); await pg.evaluate("()=>{while(ui.sheets.length)ui.sheets[ui.sheets.length-1].close();G.p.am.funds.slice().forEach(g=>G.closeFund(g));}")
    if r=='imprenditore': # le aziende che può comprare vengono prima; per le altre dice quanto manca
        z=await pg.evaluate("()=>{const c=G.p.cash;G.p.cash=G.p.offers.map(o=>o.ask).sort((a,b)=>a-b)[0]+1;refresh(true);const L=[...document.querySelectorAll('#main [data-offer]')].map(e=>G.p.offers[+e.dataset.offer].ask);openOffer(+[...document.querySelectorAll('#main [data-offer]')].pop().dataset.offer);const t=document.querySelector('.sheet').innerText;ui.sheets.pop().close();G.p.cash=c;return [L[0]===Math.min(...L),t.includes('ti mancano')];}"); chk(z==[True,True],f'aziende in vendita {z}')
    if fai:
        await pg.evaluate("s=>{while(ui.sheets.length)ui.sheets[ui.sheets.length-1].close();(0,eval)(s);ppGo(ppHome());}",fai); await hov(pg,n+' due passi','2 su 3','Fai passare un mese'); await pg.evaluate("()=>{G.advance(21);ppGo(ppHome());}"); chk(not await pg.evaluate("!!document.querySelector('#pp-card')"),n+': i primi passi non spariscono')
    else:
        await pg.evaluate("()=>{while(ui.sheets.length)ui.sheets[ui.sheets.length-1].close();ppGo(ppHome());}"); await pg.locator('[data-pp=off]').click(); await pg.wait_for_timeout(200); chk(not await pg.evaluate("!!document.querySelector('#pp-card')"),n+': i primi passi non si chiudono'); chk(await pg.evaluate("M.Game.load(G.serialize()).p.pp&1")==1,n+': la chiusura non si salva')
    if r=='imprenditore': await pg.evaluate("()=>{G.p.companies=[];refresh(true);}"); t=await hov(pg,'senza società','Conto in valute'); chk(t.upper().index('AZIENDE IN VENDITA')<t.upper().index('HOLDING'),'aziende in vendita sotto la holding')
    if r=='trader': # la guida non torna per lo stesso ruolo; una partita avanzata non mostra i primi passi
        await pg.evaluate("()=>{G.p.pp=0;G.p.pos={};G.w.day=400;}"); chk(not await pg.evaluate("ppOn()"),'primi passi in una partita avanzata'); await pg.evaluate("()=>{ui.tab='men';G.w.day=21;refresh(true);}"); await pg.locator('[data-tut]').click(); await hov(pg,'guida dal menu','Trader','Tutte le regole')
    chk(not er,f'{n}: errori {er[:2]}'); await cx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); S=asyncio.Semaphore(3)
        async def g(c):
            async with S: await caso(b,*c)
        r=await asyncio.gather(*[g(c) for c in CASI],return_exceptions=True); await b.close()
        for c,x in zip(CASI,r): chk(not isinstance(x,Exception),f'{c[0]} {c[1]}: {str(x)[:300]}')
    print('ok primi passi' if ok else 'primi passi: ERRORI',W[0]); sys.exit(0 if ok else 1)
asyncio.run(main())
