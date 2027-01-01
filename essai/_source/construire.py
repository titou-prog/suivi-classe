"""Fabrique la version d'essai (essai/) à partir des fichiers actuels de Classline, sans modifier aucun d'eux.
Depuis essai/_source : python3 construire.py   (npm : esbuild @noble/ciphers@1 jsqr, dossier donné par NPM=...)"""
import re,os,subprocess,json,shutil,hashlib,io
ICI=os.path.dirname(os.path.abspath(__file__));ESSAI=os.path.dirname(ICI);VRAI=os.path.dirname(ESSAI);NPM=os.environ.get('NPM','/tmp/npm')
COPIES=['jszip.min.js','pdf.min.js','pdf.worker.min.js','peerjs.min.js','qrcode.js','picto.js']
PAGES=['index.html','progression.html','trace.html','qcm.html','correction.html','sonometre.html','camtest.html'];SCRIPTS=['app.js','verrou.js','signaler.js','chiffre.js','outils.js','theme.js','alarmes.js']
lire=lambda f:open(os.path.join(VRAI,f),encoding='utf-8',newline='').read()
def remplacer(f,s,a,b,n=1):
    assert s.count(a)==n,(f,s.count(a),a[:90]);return s.replace(a,b)
def stockage(s):
    for a,b in (('indexedDB','CoffreDB'),('localStorage','CoffreLS'),('sessionStorage','CoffreSS')): s=re.sub(r'\b%s\b'%a,b,s)
    s=re.sub(r'\bcaches\.(keys|delete)\b',r'CoffreCaches.\1',s)
    s=re.sub(r'\blocation\.href\s*=(?!=)','Coffre.href=',s);s=re.sub(r'\blocation\.reload\(\)','Coffre.recharger()',s);return s
def page(f):
    s=lire(f)
    if f=='progression.html': # le favori « report » tourne sur les pages de Pronote et de l'ENT : son code reste tel quel
        i=s.index('function cdtFill(){');j=s.index('\n}\n',i)+3;s=stockage(s[:i])+s[i:j]+stockage(s[j:])
    else: s=stockage(s)
    if f.endswith('.html'):
        assert 0<s.index('<head>')<200 and s.index('<head>')<s.index('<script'),f;s=s.replace('<head>','<head><script src="coffre.js"></script><meta name="robots" content="noindex">',1)
        s=re.sub(r'<title>(.*?)</title>',r'<title>\1 (essai)</title>',s,count=1);s=s.replace('apple-mobile-web-app-title" content="Classline"','apple-mobile-web-app-title" content="Classline essai"')
    return s
S={f:page(f) for f in PAGES+SCRIPTS}
R=lambda f,a,b,n=1:S.__setitem__(f,remplacer(f,S[f],a,b,n))
V='V97-essai1'
# --- mot de passe : celui du coffre
R('verrou.js',"if(opt.recovery)ok=!!cfg.recoveryHash&&(await hashPw(v.trim().toUpperCase().replace(/[^A-Z0-9]/g,''),cfg.salt))===cfg.recoveryHash;\n  else ok=(await hashPw(v,cfg.salt))===cfg.hash;","err.textContent='Vérification…';ok=await Coffre.verifier(v,!!opt.recovery);")
R('verrou.js','placeholder="XXXX-XXXX"','placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"')
R('verrou.js',"async function changePassword(oldCfg,pw){","async function changePassword(oldCfg,pw){await Coffre.changer(pw);return{...oldCfg,updatedAt:new Date().toISOString()};")
R('verrou.js',"async function newRecovery(oldCfg){","async function newRecovery(oldCfg){return{cfg:oldCfg,recoveryCode:await Coffre.nouvelleCle()};")
R('verrou.js',"cfg=lockCfg&&lockCfg.hash?lockCfg:null;onChange=","if(!lockCfg||lockCfg.hash!=='coffre'){const d={lock:lockCfg};Coffre.lock(d);lockCfg=d.lock}cfg=lockCfg;onChange=")
R('app.js',"init().catch(e=>console.error(e)).then(()=>{","init().catch(e=>console.error(e)).then(()=>{if(!blockSave&&Coffre.lock(data))save();if(CoffreSS.getItem('secours')){CoffreSS.removeItem('secours');toast('Clé de secours acceptée : choisis un nouveau mot de passe',5000);setTimeout(changeLockPw,300)}")
R('app.js',"if(a.length<4)return toast('4 caractères minimum');if(a!==b)return toast('Les deux mots de passe sont différents');data.lock=await Verrou.changePassword(data.lock,a);","if(Coffre.motFaible(a))return toast(Coffre.motFaible(a));if(a!==b)return toast('Les deux mots de passe sont différents');toast('Chiffrement de la clé…');data.lock=await Verrou.changePassword(data.lock,a);")
R('app.js','''<button class="danger" style="width:100%;margin-top:8px" onclick="removeLock()">🗑️ Supprimer le mot de passe</button>''','''<p class="small" style="margin-top:8px">Ce mot de passe chiffre aussi les données : il ne peut pas être supprimé.</p>''')
R('app.js','🛟 Nouveau code de secours','🛟 Nouvelle clé de secours')
R('app.js',"font-size:34px;font-weight:900;letter-spacing:.12em","font-size:23px;font-weight:900;letter-spacing:.05em;overflow-wrap:anywhere")
R('app.js','<span>min sans toucher l’écran</span></div>','<span>min sans toucher l’écran</span></div>\n <div class="row" style="margin:8px 0"><span class="grow">Refermer le coffre après</span>${num(\'lkCoffre\',Coffre.minutes(),5,480)}<span>min sans activité</span></div>')
R('app.js',"async function saveLock(){\n const o=readLockOpts();","async function saveLock(){\n const o=readLockOpts();Coffre.reglerMinutes(document.getElementById('lkCoffre').value);")
# --- synchronisation : entrée dans les réglages
R('app.js',"+setSec('💾 Sauvegarde',bk)","+setSec('🔄 Synchroniser mes appareils',`<p class=\"small\">Échange direct et chiffré entre deux appareils sur le même Wi-Fi. Pour chaque élément, le plus récent l’emporte.</p><button class=\"primary\" onclick=\"flushSave();Coffre.href='synchro.html'\">🔄 Synchroniser</button>`,true)+setSec('💾 Sauvegarde',bk)")
# --- mise à jour : uniquement les fichiers de l'essai
R('app.js',"const regs=await navigator.serviceWorker?.getRegistrations()||[];","const regs=navigator.serviceWorker?await Coffre.workers():[];")
R('app.js',"const APP_VERSION='V97';","const APP_VERSION='%s';"%V);R('index.html','Version V97','Version '+V)
R('app.js',"window.addEventListener('pagehide',flushSave);","window.addEventListener('pagehide',flushSave);window.addEventListener('coffre-fermeture',flushSave);")
R('progression.html',"window.addEventListener('pagehide',flushSave);","window.addEventListener('pagehide',flushSave);window.addEventListener('coffre-fermeture',flushSave);")
R('qcm.html',"function saveNow() {","window.addEventListener('coffre-fermeture', () => saveNow());\nfunction saveNow() {")
# --- contrôle : plus aucun accès direct au stockage du navigateur
for f,s in S.items():
    t=s
    if f=='progression.html': i=s.index('function cdtFill(){');t=s[:i]+s[s.index('\n}\n',i):]
    assert not re.search(r'\b(indexedDB|localStorage|sessionStorage)\b|\bcaches\.',t),f
    if f.endswith('.html'): assert s.index('coffre.js')<(s.index('<script',s.index('coffre.js'))),f
for f in os.listdir(ESSAI):
    if f!='_source':
        p=os.path.join(ESSAI,f);shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
def ecrire(f,s): open(os.path.join(ESSAI,f),'w',encoding='utf-8',newline='').write(s)
for f,s in S.items(): ecrire(f,s)
for f in COPIES: shutil.copy(os.path.join(VRAI,f),ESSAI)
shutil.copytree(os.path.join(VRAI,'picto'),os.path.join(ESSAI,'picto'))
for f in ['ouvrir.html','synchro.html','synchro.js','fictifs.js','style.css']: shutil.copy(os.path.join(ICI,f),ESSAI)
es=lambda *a:subprocess.run([NPM+'/node_modules/.bin/esbuild',*a],check=True,capture_output=True)
es(ICI+'/coffre.js','--bundle','--minify-syntax','--minify-whitespace','--charset=utf8','--format=iife','--target=safari15','--alias:@noble/ciphers/aes='+NPM+'/node_modules/@noble/ciphers/esm/aes.js','--outfile='+ESSAI+'/coffre.js')
es(NPM+'/node_modules/jsqr/dist/jsQR.js','--minify','--outfile='+ESSAI+'/jsqr.js')
m=json.loads(lire('manifest.webmanifest'));m.update(name='Classline (essai)',short_name='Essai Classline',start_url='./index.html',scope='./',id='classline-essai',theme_color='#c2410c');ecrire('manifest.webmanifest',json.dumps(m,ensure_ascii=False,indent=1))
from PIL import Image
for f in ['icon-192.png','icon-512.png','apple-touch-icon.png']:
    i=Image.open(os.path.join(VRAI,f)).convert('RGBA');w,h=i.size;b=Image.new('RGBA',(w,h),(0,0,0,0));b.paste((194,65,12,255),(0,int(h*.8),w,h));i.alpha_composite(b);i.save(os.path.join(ESSAI,f))
ecrire('version.json',json.dumps({'version':V}))
A=['./']+['./'+f for f in sorted(os.listdir(ESSAI)) if f not in('_source','picto','version.json')]
h=hashlib.sha1(b''.join(open(os.path.join(ESSAI,a[2:]),'rb').read() for a in A[1:])).hexdigest()[:8]
ecrire('sw.js',open(ICI+'/sw.js').read().replace('__V__',h).replace('__ASSETS__',json.dumps(A)))
print('essai',V,h)
