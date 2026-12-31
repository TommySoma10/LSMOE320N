#!/usr/bin/env python3
"""Mercato Vivo - build. Uso: python3 build.py [cartella_uscita]
Concatena src/*.js (ordine alfabetico), li inserisce nel modello HTML e produce:
  MercatoVivo.html, MercatoVivo_iPad.html, MercatoVivo_Mac.html,
  Da_caricare_su_GitHub/ (index.html, sw.js, manifest, icone) e Da_caricare_su_GitHub.zip
Anche: logic.js e ui.js (la parte senza/con interfaccia) in build/ per i test."""
import os,re,sys,glob,hashlib,shutil,zipfile
R=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'dist')
UI_MARK='interfaccia-parte-a'   # il primo modulo di interfaccia
files=sorted(glob.glob(os.path.join(R,'src','*.js')))
js=''.join(open(f,encoding='utf8').read() for f in files)
ui_i=next(i for i,f in enumerate(files) if UI_MARK in os.path.basename(f))
logic=''.join(open(f,encoding='utf8').read() for f in files[:ui_i])
assert logic.count('@LH@')==1; LH=hashlib.md5(logic.encode('utf8')).hexdigest()[:12]; logic=logic.replace('@LH@',LH); js=js.replace('@LH@',LH) # impronta del motore
head=open(R+'/assets/template_head.html',encoding='utf8').read(); tail=open(R+'/assets/template_tail.html',encoding='utf8').read()
pwa=head+js+tail
single=pwa
for pat in [r'<link rel="manifest" href="manifest.webmanifest">',r'<link rel="apple-touch-icon" href="apple-touch-icon.png">',r'<meta name="apple-mobile-web-app-title" content="Mercato Vivo">',r'<script>if\("serviceWorker"in navigator.*?</script>']:
    assert len(re.findall(pat,single,flags=re.S))==1,pat; single=re.sub(pat,'',single,count=1,flags=re.S)
assert single.count('<html lang="it">')==1
os.makedirs(out,exist_ok=True); w=lambda p,t:open(os.path.join(out,p),'w',encoding='utf8').write(t)
w('MercatoVivo.html',single); w('MercatoVivo_iPad.html',single.replace('<html lang="it">','<html lang="it" class="ipad">')); w('MercatoVivo_Mac.html',single.replace('<html lang="it">','<html lang="it" class="mac">'))
D=os.path.join(out,'Da_caricare_su_GitHub'); shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
h=hashlib.md5(pwa.encode('utf8')).hexdigest()[:10]
open(D+'/index.html','w',encoding='utf8').write(pwa)
open(D+'/sw.js','w',encoding='utf8').write(open(R+'/assets/sw.js',encoding='utf8').read().replace('@HASH@',h))
for f in ['manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png']: shutil.copy(R+'/assets/'+f,D+'/'+f)
with zipfile.ZipFile(out+'/Da_caricare_su_GitHub.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir(D)): z.write(D+'/'+f,f)
os.makedirs(R+'/build',exist_ok=True)
open(R+'/build/logic.js','w',encoding='utf8').write(logic); open(R+'/build/ui.js','w',encoding='utf8').write(js[len(logic):])
ver=re.search(r"M\.VER\s*=\s*'([^']+)'",js).group(1)
print('build',ver,len(files),'moduli',round(len(single)/1024),'KB hash',h)
