# Temps avec un volume réaliste, processeur ralenti 4 fois
from playwright.sync_api import sync_playwright as P
import http.server,threading,functools,os
RAC=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','..'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=RAC));threading.Thread(target=srv.serve_forever,daemon=True).start();E=f'http://127.0.0.1:{srv.server_port}/essai/'
with P() as p:
    c=p.chromium.launch().new_context();g=c.new_page();g.goto(E);g.wait_for_selector('#a');g.fill('#a','chorale du lundi');g.fill('#b','chorale du lundi');g.click('button.p');g.wait_for_selector('.cle');k=g.inner_text('.cle');g.fill('#c',k[-4:]);g.click('button.p');g.wait_for_url('**/essai/index.html');g.wait_for_timeout(1000)
    k=c.new_cdp_session(g);k.send('Emulation.setCPUThrottlingRate',{'rate':4})
    m=lambda js:round(g.evaluate("async()=>{const t=performance.now();%s;return performance.now()-t}"%js))
    g.evaluate("()=>{const r=()=>Math.random().toString(36).slice(2),ph=()=>{let s='data:image/jpeg;base64,';while(s.length<20000)s+=r();return s};data.classes=[...Array(15)].map((_,i)=>({id:'c'+i,name:'Classe '+i,students:[...Array(28)].map((_,j)=>({id:i+'-'+j,name:'E '+r(),photo:ph()}))}));data.events=[...Array(8000)].map((_,i)=>({id:crypto.randomUUID(),studentId:(i%15)+'-'+(i%28),classId:'c'+(i%15),type:i%2?'malus':'bonus',label:'Bavardage',emoji:'x',date:new Date().toISOString()}))}")
    print('premier enregistrement',m("await persistNow()"),'ms ; un malus de plus',m("data.events.push({id:'z1',type:'malus'});await persistNow()"),'ms ; encore un',m("data.events.push({id:'z2',type:'malus'});await persistNow()"),'ms ; relecture',m("await idbGet()"),'ms ; mot de passe',m("await Coffre.verifier('chorale du lundi')"),'ms')
    g.reload();g.wait_for_function("data.events.length===8002");print('ouverture complète',round(g.evaluate("performance.now()")),'ms');print('voie rapide',m("dispatchEvent(new Event('pagehide'));data.events.push({id:'z3',type:'malus'});await persistNow().catch(()=>{})"),'ms')
