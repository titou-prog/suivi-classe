# Isolation, coffre, synchronisation. Depuis essai/_source : python3 tests/essai.py [dossier de captures]
from playwright.sync_api import sync_playwright as P
import http.server,threading,functools,json,os,sys,subprocess,time,re
RAC=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..'));NPM=os.environ.get('NPM','/tmp/npm');CAP=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
    def translate_path(s,p): return super().translate_path(p.replace('/suivi-classe','',1))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RAC));threading.Thread(target=srv.serve_forever,daemon=True).start()
O=f'http://127.0.0.1:{srv.server_port}/suivi-classe/';E=O+'essai/'
ps=subprocess.Popen([NPM+'/node_modules/.bin/peerjs','--port','9123','--path','/p','--host','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
KO=[]
def ck(c,m):
    print(('ok  ' if c else 'KO  ')+m,flush=True)
    if not c: KO.append(m)
EMPREINTE="""async()=>{const r={ls:{},db:{},caches:{}};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('classline-essai'))r.ls[k]=localStorage.getItem(k)}
for(const d of await indexedDB.databases()){if(d.name.startsWith('classline-essai'))continue;const x=await new Promise((a,b)=>{const q=indexedDB.open(d.name);q.onsuccess=()=>a(q.result);q.onerror=b});r.db[d.name]={v:x.version};for(const s of x.objectStoreNames){const o=x.transaction(s).objectStore(s);const g=q=>new Promise(a=>{q.onsuccess=()=>a(q.result)});r.db[d.name][s]=[await g(o.getAllKeys()),await g(o.getAll())]}x.close()}
for(const n of await caches.keys())if(!n.startsWith('classline-essai')){r.caches[n]=(await(await caches.open(n)).keys()).length}return JSON.stringify(r)}"""
MDP='chorale du lundi';ER=[]
with P() as p:
    b=p.chromium.launch(args=['--disable-features=WebRtcHideLocalIpsWithMdns'])
    def ctx(nom,mobile=False):
        c=b.new_context(viewport={'width':1080,'height':810} if not mobile else {'width':390,'height':844},locale='fr-FR');c.add_init_script("window.__peerEssai={host:'127.0.0.1',port:9123,path:'/p',secure:false,config:{iceServers:[]}}")
        c.on('weberror',lambda e:ER.append(nom+': '+str(e.error)));c.on('page',lambda g:g.on('dialog',lambda d:d.accept()));return c
    def creer(g,nom,fictifs=True,mdp=MDP):
        g.goto(E);g.wait_for_url('**/ouvrir.html');g.wait_for_selector('#a');g.fill('#a',mdp);g.fill('#b',mdp);g.fill('#n',nom)
        if not fictifs: g.uncheck('#f')
        g.click('button.p');g.wait_for_selector('.cle',timeout=60000);k=g.inner_text('.cle').strip()
        if CAP and nom=='iPad': g.screenshot(path=CAP+'/cle.png')
        g.fill('#c',k[-4:]);g.click('button.p');g.wait_for_url('**/essai/index.html',timeout=60000);g.wait_for_function("typeof render==='function'&&document.querySelector('#topBtns #lockBtn')");g.wait_for_timeout(500);return k
    A=ctx('A');g=A.new_page()
    # --- la « vraie » Classline, remplie, à la même adresse
    g.goto(O+'index.html');g.wait_for_timeout(900)
    g.evaluate("""async()=>{data.classes=[{id:'vrai1',name:'3e VRAIE',students:[{id:'v1',name:'Vrai ELEVE',photo:'data:image/png;base64,AAAA'}]}];data.events=[{id:'ev1',studentId:'v1',classId:'vrai1',type:'malus',label:'x',date:'2026-10-03T08:00:00Z'}];localStorage.setItem('trace_sessions','[{"id":1,"t":"vraie trace"}]');localStorage.setItem('sc_ai','{"geminiKey":"SECRET"}');data.lock=(await Verrou.create('1234',{startup:false,protectAdmin:false})).cfg;await persistNow()}""")
    g.goto(O+'progression.html');g.wait_for_timeout(900);g.evaluate("S.sessions.push({id:'s1',classId:'v-3bjork',date:'2026-10-03',contenu:'vraie séance'});persistNow()");g.wait_for_timeout(1200)
    g.goto('about:blank');g.goto(O+'LICENCE.txt');avant=g.evaluate(EMPREINTE);ck('vraie séance' in avant and 'Vrai ELEVE' in avant and 'suivi-classe-ipad' in avant,'témoin : vraie Classline remplie')
    # --- création de l'essai
    cleA=creer(g,'iPad');ck(len(cleA)==29,'clé de secours affichée');n=g.evaluate("[data.classes.length,data.classes.flatMap(c=>c.students).length,data.events.length]");ck(n[:2]==[2,12] and n[2]>10,'élèves fictifs présents '+str(n));ck('VRAIE' not in g.content(),'aucune donnée réelle visible')
    if CAP: g.screenshot(path=CAP+'/essai.png')
    # --- tout est chiffré
    brut=g.evaluate("""async()=>{let t='';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('classline-essai'))t+=k+localStorage.getItem(k)}const x=await new Promise(a=>{const q=indexedDB.open('classline-essai-coffre');q.onsuccess=()=>a(q.result)});for(const s of x.objectStoreNames){const o=x.transaction(s).objectStore(s);for(const v of await new Promise(a=>{const q=o.getAll();q.onsuccess=()=>a(q.result)}))t+=JSON.stringify(v,(k,z)=>z instanceof Uint8Array?new TextDecoder('latin1').decode(z):z)}return t}""")
    ck(len(brut)>3000 and not any(m in brut for m in('TESTARD','Bavardage','Mozart',MDP,cleA,cleA.replace('-',''))),'rien de lisible dans le stockage (noms, malus, mot de passe, clé)')
    # --- usage normal, persistance, fermeture immédiate
    g.evaluate("addEvent?0:0") if False else None
    ev="(l)=>{const s=data.classes[0].students[0];data.events.push({id:crypto.randomUUID(),studentId:s.id,classId:data.classes[0].id,type:'malus',label:l,emoji:'x',date:new Date().toISOString()});save()}"
    g.evaluate(ev,'essai-1');g.wait_for_timeout(700);g.reload();g.wait_for_timeout(900);ck(g.evaluate("data.events.some(e=>e.label==='essai-1')"),'malus conservé après rechargement')
    g.evaluate("(()=>{const s=data.classes[0].students[0];data.events.push({id:'vite1',studentId:s.id,classId:data.classes[0].id,type:'malus',label:'vite',date:new Date().toISOString()});save();location.assign('progression.html')})()");g.wait_for_url('**/progression.html');g.wait_for_timeout(900)
    ck(g.evaluate("suiviMalus.some(e=>e.id==='vite1')"),'malus saisi juste avant de quitter la page : conservé')
    g.evaluate("(()=>{S.sessions.push({id:'seA',classId:'v-3bjork',date:'2026-12-01',contenu:'séance iPad'});save();flushSave();Coffre.href='index.html'})()");g.wait_for_url('**/essai/index.html');g.wait_for_timeout(900);ck(g.evaluate("progIdb('get').then(x=>x.sessions.some(s=>s.id==='seA'))"),'séance conservée au changement de page')
    for i in range(6):
        g.evaluate("i=>{data.events.push({id:'r'+i,studentId:data.classes[0].students[1].id,classId:data.classes[0].id,type:'bonus',label:'r',date:new Date().toISOString()});save();location.reload()}",i);g.wait_for_timeout(700)
    ck(g.evaluate("data.events.filter(e=>/^r\\d$/.test(e.id)).length")==6,'6 rechargements immédiats : aucune perte')
    # --- deux onglets : pas d'écrasement
    g2=A.new_page();g2.goto(E+'index.html');g2.wait_for_url('**/ouvrir.html');ck(True,'nouvel onglet : mot de passe demandé');g2.fill('#a','mauvais mot');g2.click('button.p');g2.wait_for_function("/incorrect/.test(document.querySelector('.err').textContent)");ck(True,'mauvais mot de passe refusé');g2.fill('#a',MDP);g2.click('button.p');g2.wait_for_url('**/essai/index.html');g2.wait_for_timeout(900)
    g2.evaluate(ev,'onglet2');g2.wait_for_timeout(600);g.evaluate(ev,'onglet1');g.wait_for_timeout(700);g.evaluate(ev,'onglet1bis');g.wait_for_timeout(700);g.reload();g.wait_for_timeout(900)
    ck(g.evaluate("['onglet1','onglet1bis','onglet2'].every(l=>data.events.filter(e=>e.label===l).length===1)"),'deux onglets ouverts : rien n’est écrasé ni doublé');g2.close()
    # --- pages annexes
    for f in ('progression','trace','qcm','correction','sonometre','camtest','synchro'):
        k=len(ER);g.goto(E+f+'.html');g.wait_for_timeout(1000);ck(len(ER)==k and not g.query_selector('#coffrePanne'),f+'.html s’ouvre sans erreur '+str(ER[k:]))
    g.goto(E+'progression.html');g.wait_for_timeout(600);g.evaluate("fPut({id:'fA',name:'a.pdf',type:'application/pdf',size:5,data:new Uint8Array([1,2,3,4,5]).buffer,at:1})");g.wait_for_timeout(400);ck(g.evaluate("fGet('fA').then(r=>r.data instanceof ArrayBuffer&&[...new Uint8Array(r.data)].join())")=='1,2,3,4,5','fichier joint relu à l’identique')
    g.goto(E+'trace.html');g.wait_for_timeout(600);g.evaluate("audioDbPut('77',new Blob([new Uint8Array(200000).fill(7)],{type:'audio/mp4'})).then(()=>store.set('trace_sessions',JSON.stringify([{id:77,titre:'Trace iPad'}])))");g.wait_for_timeout(400);ck(g.evaluate("audioDbGet('77').then(b=>b instanceof Blob&&b.size===200000&&b.type==='audio/mp4')"),'audio relu à l’identique')
    # --- sauvegarde chiffrée puis import
    g.goto(E+'index.html');g.wait_for_timeout(800)
    r=g.evaluate("""async()=>{const x=JSON.parse(JSON.stringify(data));const ex=await collectExtras();return[x.classes.length,ex.stores.map(s=>s.db+':'+s.entries.length).join(),Object.keys(ex.ls).join()]}""");ck('progression-fichiers:1' in r[1] and 'trace_ecrite_audio:1' in r[1] and 'trace_sessions' in r[2],'la sauvegarde de Classline voit toutes les données '+str(r[1:]))
    # --- mot de passe : changement, clé de secours
    N2='une autre phrase 7';g.evaluate("p=>Coffre.changer(p)",N2);g.evaluate("Coffre.fermer()");g.wait_for_url('**/ouvrir.html');g.wait_for_selector('#a');g.fill('#a',MDP);g.click('button.p');g.wait_for_function("/incorrect/.test(document.querySelector('.err').textContent)");g.fill('#a',N2);g.click('button.p');g.wait_for_url('**/index.html');g.wait_for_timeout(700);ck(g.evaluate("data.classes.length")==2,'changement de mot de passe : ancien refusé, nouveau accepté')
    g.evaluate("Coffre.fermer()");g.wait_for_url('**/ouvrir.html');g.wait_for_selector('.lien');g.click('.lien');g.fill('#a',cleA.lower());g.click('button.p');g.wait_for_url('**/index.html');g.wait_for_selector('#lkPw1');ck(g.evaluate("data.classes.length")==2,'clé de secours : données retrouvées, nouveau mot de passe proposé');g.fill('#lkPw1',MDP);g.fill('#lkPw2',MDP);g.click('text=Enregistrer');g.wait_for_function("/changé/.test(document.querySelector('#toast').textContent)",timeout=20000)
    # --- mode classe
    g.evaluate("lockClassMode()");g.evaluate("CoffreSS.removeItem('sc-grace-until');Verrou.requireAdmin(()=>{window.__adm=1},'test')");g.fill('#vrPw',MDP);g.click('#vrGo');g.wait_for_function("window.__adm===1",timeout=20000);ck(True,'mode classe : même mot de passe')
    # --- donnée abîmée : arrêt, rien d'écrasé
    X=ctx('X');x=X.new_page();creer(x,'Abîmé');x.evaluate("""async()=>{const d=await new Promise(a=>{const q=indexedDB.open('classline-essai-coffre');q.onsuccess=()=>a(q.result)});const t=d.transaction('rec','readwrite'),o=t.objectStore('rec'),k='suivi-classe-db\\u0001kv\\u0001sdata';const r=await new Promise(a=>{const q=o.get(k);q.onsuccess=()=>a(q.result)});r.c[40]^=1;o.put(r,k);await new Promise(a=>t.oncomplete=a)}""");x.reload();x.wait_for_selector('#coffrePanne');x.evaluate("save()");x.wait_for_timeout(600)
    ck(x.evaluate("""async()=>{const d=await new Promise(a=>{const q=indexedDB.open('classline-essai-coffre');q.onsuccess=()=>a(q.result)});const r=await new Promise(a=>{const q=d.transaction('rec').objectStore('rec').get('suivi-classe-db\\u0001kv\\u0001sdata');q.onsuccess=()=>a(q.result)});return r.c.length>1000}"""),'donnée abîmée : écran d’arrêt, rien n’est écrasé');X.close();ER[:]=[e for e in ER if not e.startswith('X')]
    # ================= synchronisation
    T=ctx('T',True);t=T.new_page();creer(t,'Téléphone',False);ck(t.evaluate("data.classes.length")==0,'téléphone vide au départ')
    def relier(h,s):
        for q in(h,s):
            q.goto(E+'synchro.html');q.wait_for_function("document.querySelector('#h')||document.querySelector('#vrPw')")
            if q.query_selector('#vrPw'): q.fill('#vrPw',MDP);q.click('#vrGo');q.wait_for_selector('#h',timeout=20000)
        h.click('#h');h.wait_for_function("/attente/.test((document.querySelector('#e')||{}).textContent)",timeout=30000);c=h.inner_text('#code');s.click('#t');s.fill('#c',c);s.click('button.p')
    def fini(q):
        try: q.wait_for_function("/Synchronisé avec|Rien n’a été modifié/.test(document.body.innerText)",timeout=60000)
        except Exception: print('BLOQUÉ','| iPad :',g.inner_text('body')[:300],'| Tél :',t.inner_text('body')[:300] if not t.is_closed() else '',ER[-4:])
        return q.inner_text('main')
    relier(g,t);t.wait_for_selector('[data-m=copie]',timeout=40000);ck(t.locator('[data-m]').count()==1,'appareil vide : seule la copie dans le bon sens est proposée')
    if CAP: t.screenshot(path=CAP+'/choix.png',full_page=True)
    t.click('[data-m=copie]');a1,a2=fini(g),fini(t);ck('Synchronisé' in a1 and 'Synchronisé' in a2,'première copie réussie');ck('12 élèves en plus' in a2 and '2 fichiers' in a2 and 'Aucun' in a1,'bilan exact')
    if CAP: t.screenshot(path=CAP+'/bilan.png',full_page=True)
    TOUT="""async()=>{const e=await Coffre.synchroOutils.etat();const o={};for(const k in e.arbres)o[k]=e.arbres[k].v;const f=Object.entries(e.fichiers).filter(x=>!x[1].del).map(x=>x[0]).sort();const l={};for(const k in e.ls)if(!e.ls[k].del)l[k]=e.ls[k].v;return Coffre.canon([o,f,l])}"""
    def memes(m):
        for q in(g,t): q.goto(E+'synchro.html');q.wait_for_function("window.Coffre&&Coffre.synchroOutils")
        x,y=g.evaluate(TOUT),t.evaluate(TOUT);ck(x==y and len(x)>2000,m);return x
    memes('contenu identique sur les deux appareils')
    # changements des deux côtés
    for q in(g,t): q.goto(E+'index.html');q.wait_for_timeout(900)
    g.evaluate(ev,'malus-ipad');g.evaluate("(()=>{data.classes[0].students[2].name='Capucine RENOMMÉE';data.events=data.events.filter(e=>e.id!=='r0');save()})()")
    t.evaluate(ev,'malus-tel');t.evaluate("(()=>{data.classes[0].students[2].photo='data:,p';data.events=data.events.filter(e=>e.id!=='r1');data.classes[1].students.push({id:'neuf',name:'Nouvel ÉLÈVE',photo:''});data.theme='dark';save()})()");g.wait_for_timeout(600);t.wait_for_timeout(600)
    t.goto(E+'progression.html');t.wait_for_timeout(700);t.evaluate("(()=>{S.sessions.push({id:'seT',classId:'v-3bjork',date:'2026-12-08',contenu:'séance téléphone'});S.sessions.find(s=>s.id==='seA').contenu='séance iPad corrigée';save();fDel('fA')})()");t.wait_for_timeout(700)
    relier(t,g);r1,r2=fini(t),fini(g);ck('Synchronisé' in r1 and 'Synchronisé' in r2,'deuxième synchronisation sans question');x=memes('contenu identique après modifications des deux côtés')
    ck(all(m in x for m in('malus-ipad','malus-tel','Capucine RENOMMÉE','data:,p','Nouvel ÉLÈVE','séance téléphone','séance iPad corrigée')) and '"r0"' not in x and '"r1"' not in x and '"r2"' in x and 'progression-fichiers' not in x,'ajouts réunis, modifications croisées gardées, suppressions transmises')
    g.goto(E+'index.html');g.wait_for_timeout(800);ck(g.evaluate("data.theme")=='automatic' and g.evaluate("data.lock.hash")=='coffre','réglages propres à chaque appareil préservés')
    # coupure en plein échange
    g.evaluate(ev,'avant-coupure');g.wait_for_timeout(500);g.goto(E+'synchro.html');g.wait_for_function("Coffre.synchroOutils");av=g.evaluate(TOUT);t.goto(E+'synchro.html');t.add_init_script("if(window===top){const o=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=(...a)=>window.__fige?new Promise(()=>{}):o(...a);window.__fige=1}");relier(g,t);g.wait_for_function("/Vérification/.test(document.body.innerText)",timeout=30000);t.close();r=fini(g);t=T.new_page();ck(('Rien' in r) and (lambda:(g.goto(E+'synchro.html'),g.wait_for_function("Coffre.synchroOutils"),g.evaluate(TOUT)))()[2]==av,'coupure pendant l’échange : rien de modifié, message clair')
    t.goto(E+'index.html');t.wait_for_selector('#a');t.fill('#a',MDP);t.click('button.p');t.wait_for_url('**/index.html');t.wait_for_timeout(600)
    # retour en arrière
    g.goto(E+'synchro.html');g.wait_for_function("document.querySelector('#h')||document.querySelector('#vrPw')")
    if g.query_selector('#vrPw'): g.fill('#vrPw',MDP);g.click('#vrGo')
    g.wait_for_selector('[data-k]');g.locator('[data-k]').first.click();g.wait_for_selector('text=Retour en arrière effectué');g.goto(E+'synchro.html');g.wait_for_function("Coffre.synchroOutils");y=g.evaluate(TOUT);ck('malus-tel' not in y and 'malus-ipad' in y and '"r1"' in y and 'progression-fichiers' in y,'retour en arrière : état d’avant la synchronisation retrouvé, fichier compris')
    relier(g,t);r1,r2=fini(g),fini(t);y=memes('synchronisation après retour en arrière : appareils identiques');ck('malus-tel' not in y,'le retour en arrière est transmis')
    # code inconnu
    t.goto(E+'synchro.html');t.wait_for_function("document.querySelector('#h')||document.querySelector('#vrPw')")
    if t.query_selector('#vrPw'): t.fill('#vrPw',MDP);t.click('#vrGo')
    t.wait_for_selector('#t');t.click('#t');t.fill('#c','ZZZZ-ZZZZ-ZZZZ');t.click('button.p');ck('Code inconnu' in fini(t),'code inconnu signalé')
    # QR lisible par le lecteur intégré
    g.goto(E+'synchro.html');g.wait_for_function("document.querySelector('#h')||document.querySelector('#vrPw')")
    if g.query_selector('#vrPw'): g.fill('#vrPw',MDP);g.click('#vrGo')
    g.wait_for_selector('#h');g.click('#h');g.wait_for_selector('#qr svg')
    if CAP: g.screenshot(path=CAP+'/qr.png')
    lu=g.evaluate("""async()=>{const s=new XMLSerializer().serializeToString(document.querySelector('#qr svg')),i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(s);await i.decode();const c=document.createElement('canvas');c.width=c.height=400;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,400);x.drawImage(i,20,20,360,360);const r=jsQR(x.getImageData(0,0,400,400).data,400,400);return r&&r.data}""");ck(lu=='CLASSLINE:'+g.inner_text('#code').replace('-',''),'QR code lu correctement')
    U=ctx('U');u=U.new_page();creer(u,'PC');old=t;t=u;vieux=g.context.new_page();relier(g,u);u.wait_for_selector('[data-m=premier]',timeout=40000);ck(u.locator('[data-m]').count()==4,'deux appareils remplis : réunir ou copier, au choix');u.locator('[data-m=premier]').first.click();r1,r2=fini(g),fini(u);memes('réunion : contenu identique');ck(g.evaluate("(async()=>(await Coffre.synchroOutils.etat()).arbres['suivi-classe-db\\u0001kv\\u0001sdata'].v.classes.length)()")==4,'réunion : les classes des deux côtés sont là');vieux.close();U.close();t=old
    g.goto(E+'synchro.html');g.wait_for_selector('#h,#vrPw')
    # mise en page
    for w in(320,390,810): g.set_viewport_size({'width':w,'height':800});ck(g.evaluate("document.documentElement.scrollWidth")<=w,f'synchro {w}px : rien ne déborde')
    # mise à jour de l'appli d'essai : ne touche pas aux fichiers de la vraie
    g.set_viewport_size({'width':1080,'height':810});g.goto(E+'index.html');g.wait_for_timeout(700);g.evaluate("applyUpdate()");g.wait_for_timeout(2500)
    ck(not ER,'aucune erreur JavaScript '+str(ER[:4]))
    # --- le verdict : vraie Classline
    g.goto(O+'LICENCE.txt');apres=g.evaluate(EMPREINTE);a,z=json.loads(avant),json.loads(apres);ck(a['db']==z['db'],'VRAIE Classline : bases identiques, octet pour octet');ck(a['ls']==z['ls'],'VRAIE Classline : réglages identiques');ck(set(a['caches'])==set(z['caches']),'VRAIE Classline : fichiers hors ligne toujours là')
    g.goto(O+'index.html');g.wait_for_timeout(900);ck(g.evaluate("data.classes[0].students[0].name")=='Vrai ELEVE' and g.evaluate("APP_VERSION")=='V91','VRAIE Classline : s’ouvre normalement après tout ça')
ps.terminate();print('ÉCHECS',KO);sys.exit(bool(KO))
