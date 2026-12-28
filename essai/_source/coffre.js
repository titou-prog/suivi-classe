/* © 2026 Tristan Zanchi. Tous droits réservés. */
/* COFFRE — stockage chiffré de Classline (version d'essai).
   Les pages de l'appli utilisent CoffreDB / CoffreLS / CoffreSS / CoffreCaches à la place des stockages du navigateur.
   - Tout est chiffré (AES-GCM 256) avant d'être enregistré, dans une base à part ; la vraie Classline n'est jamais ouverte.
   - La clé des données est aléatoire. Elle est elle-même chiffrée par le mot de passe, et une deuxième fois par la clé de secours.
   - Chaque élément modifié (élève, malus, séance…) est daté ici, au moment de l'enregistrement : la synchronisation s'appuie dessus. */
import {gcm} from '@noble/ciphers/aes';
const P='classline-essai:',BASE='classline-essai-coffre',ITER=600000;
const TE=new TextEncoder(),TD=new TextDecoder(),alea=n=>crypto.getRandomValues(new Uint8Array(n));
const LS=window.localStorage,SS=window.sessionStorage,IDB=window.indexedDB,SEP='\u0001';
const b64=u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
const unb64=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
const rid=()=>b64(alea(9));
const C={version:'essai-1',P,BASE};window.Coffre=C;

/* ---------- Pannes : au moindre doute, on n'écrit plus rien ---------- */
let bloque=false;
C.panne=(t,e)=>{console.error('Coffre :',t,e||'');if(bloque)return;bloque=true;const f=()=>{const d=document.createElement('div');d.id='coffrePanne';d.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#7f1d1d;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font:17px/1.5 system-ui,sans-serif;text-align:center';
 const b=document.createElement('div');b.innerHTML='<div style="font-size:44px">⛔</div><h2></h2><p>Rien n’a été écrasé et plus rien ne sera enregistré tant que cette page est ouverte.</p><button style="font:inherit;font-weight:700;padding:12px 20px;border-radius:12px;border:0">Recharger</button>';b.querySelector('h2').textContent=t;b.querySelector('button').onclick=()=>location.reload();d.append(b);document.body.append(d)};document.body?f():addEventListener('DOMContentLoaded',f)};

/* ---------- Clés ---------- */
const brute=(()=>{try{const t=SS.getItem(P+'cle');const u=t&&unb64(t);return u&&u.length===64?u:null}catch(e){return null}})();
C.ouvert=!!brute;
const cleLS=brute&&brute.slice(32),cleDB=brute&&brute.slice(0,32);
const aes=u=>crypto.subtle.importKey('raw',u,'AES-GCM',false,['encrypt','decrypt']);
const cleP=brute?aes(cleDB):new Promise(()=>{});
const ici=location.pathname.split('/').pop()||'index.html',PORTE=ici==='ouvrir.html';
if(!brute&&!PORTE){try{SS.setItem(P+'retour',ici+location.search+location.hash)}catch(e){}location.replace('ouvrir.html')}
const chiff=async(k,u)=>{const iv=alea(12);return{iv,c:new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,u))}};
const dechiff=async(k,r)=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv},k,r.c));

/* ---------- Vraie base (contenu chiffré) ---------- */
let vraieDB=null;
const baseP=new Promise((ok,ko)=>{const r=IDB.open(BASE,1);r.onupgradeneeded=()=>['meta','schema','rec','rev','snap','transit','attente'].forEach(s=>r.result.createObjectStore(s));r.onsuccess=()=>{vraieDB=r.result;ok(r.result)};r.onerror=()=>ko(r.error)});
baseP.catch(e=>C.panne('Stockage de l’appareil inaccessible',e));
const req=q=>new Promise((ok,ko)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
const fin=t=>new Promise((ok,ko)=>{t.oncomplete=()=>ok();t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error||new Error('écriture annulée'))});
const lit=async(s,k)=>req((await baseP).transaction(s).objectStore(s).get(k));
const ecrit=async(s,k,v)=>{const t=(await baseP).transaction(s,'readwrite');t.objectStore(s).put(v,k);return fin(t)};
const clesDe=async(s,prefixe)=>req((await baseP).transaction(s).objectStore(s).getAllKeys(prefixe===undefined?undefined:IDBKeyRange.bound(prefixe,prefixe+'\uffff')));
C._={req,fin,lit,ecrit,clesDe,baseP,rid};

/* ---------- Création, ouverture, mot de passe ---------- */
const ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
C.codeAlea=n=>[...alea(n)].map(x=>ABC[x&31]).join('');
C.joli=c=>c.match(/.{1,4}/g).join('-');
C.codeLu=t=>String(t).toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');
C.motFaible=p=>p.length<10?'10 caractères minimum':/^\d+$/.test(p)?'Ajoute au moins une lettre':new Set(p).size<5?'Mot de passe trop simple':'';
const derive=async(p,sel,iter)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:iter},await crypto.subtle.importKey('raw',TE.encode(p),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const emballer=async(p,u,iter=ITER)=>{const sel=alea(16);return{sel,iter,...await chiff(await derive(p,sel,iter),u)}};
const deballer=async(p,e)=>{try{return await dechiff(await derive(p,e.sel,e.iter),e)}catch(x){return null}};
C.meta=()=>lit('meta','coffre');
const garderCle=u=>SS.setItem(P+'cle',b64(u));
C.creer=async(mdp,nom)=>{if(await C.meta())throw Error('coffre déjà créé');const f=C.motFaible(mdp);if(f)throw Error(f);const u=alea(64),sec=C.codeAlea(24);
 await ecrit('meta','coffre',{v:1,id:rid(),nom,cree:Date.now(),mdp:await emballer(mdp,u),sec:await emballer(sec,u),pairs:{}});
 const m=await C.meta();if(!await deballer(mdp,m.mdp)||!await deballer(sec,m.sec))throw Error('vérification du coffre impossible');garderCle(u);return C.joli(sec)};
C.ouvrir=async(p,secours)=>{const m=await C.meta();if(!m)return false;const u=await deballer(secours?C.codeLu(p):p,secours?m.sec:m.mdp);if(!u)return false;garderCle(u);return true};
C.verifier=async(p,secours)=>{const m=await C.meta();return!!(m&&await deballer(secours?C.codeLu(p):p,secours?m.sec:m.mdp))};
const majMeta=async f=>{const m=await C.meta();await f(m);await ecrit('meta','coffre',m);return m};C.majMeta=majMeta;
C.changer=async p=>{const f=C.motFaible(p);if(f)throw Error(f);const e=await emballer(p,brute);await majMeta(m=>{m.mdp=e})};
C.nouvelleCle=async()=>{const sec=C.codeAlea(24),e=await emballer(sec,brute);await majMeta(m=>{m.sec=e});return C.joli(sec)};
C.fermer=async()=>{try{dispatchEvent(new Event('coffre-fermeture'))}catch(e){}await C.calme();SS.removeItem(P+'cle');for(const k of['sc-unlocked','sc-admin-until','sc-grace-until'])SS.removeItem(P+k);SS.setItem(P+'retour',PORTE?'index.html':ici+location.search);location.replace('ouvrir.html')};

/* ---------- Copie fidèle d'une valeur (avec fichiers) ---------- */
function copier(v,bins){if(v===null||typeof v!=='object')return v;
 if(v instanceof Blob){bins.push(v);return{$bin:bins.length-1,t:v.type||'',n:v.name}}
 if(v instanceof ArrayBuffer){bins.push(new Uint8Array(v.slice(0)));return{$bin:bins.length-1,ab:1}}
 if(ArrayBuffer.isView(v)){bins.push(new Uint8Array(v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength)));return{$bin:bins.length-1,vue:v.constructor.name}}
 if(v instanceof Date)return{$date:+v};
 if(Array.isArray(v))return v.map(x=>x===undefined?null:copier(x,bins));
 const o={};for(const k of Object.keys(v))if(v[k]!==undefined&&typeof v[k]!=='function')o[k]=copier(v[k],bins);return o}
function rendre(v,bins){if(v===null||typeof v!=='object')return v;
 if('$bin'in v){const u=bins[v.$bin];if(v.ab)return u.slice().buffer;if(v.vue)return new window[v.vue](u.slice().buffer);const b=new Blob([u],{type:v.t});return v.n?new File([b],v.n,{type:v.t}):b}
 if('$date'in v)return new Date(v.$date);
 if(Array.isArray(v))return v.map(x=>rendre(x,bins));const o={};for(const k of Object.keys(v))o[k]=rendre(v[k],bins);return o}
/* format : [longueur de l'entête][entête JSON][fichiers bout à bout] */
function assembler(tete,octets){const j=TE.encode(JSON.stringify({...tete,l:octets.map(b=>b.length)}));const u=new Uint8Array(4+j.length+octets.reduce((n,b)=>n+b.length,0));new DataView(u.buffer).setUint32(0,j.length);u.set(j,4);let p=4+j.length;for(const b of octets){u.set(b,p);p+=b.length}return u}
function separer(u){const n=new DataView(u.buffer,u.byteOffset).getUint32(0),t=JSON.parse(TD.decode(u.subarray(4,4+n)));let p=4+n;t.bins=t.l.map(l=>{const b=u.slice(p,p+l);p+=l;return b});return t}
C.assembler=assembler;C.separer=separer;
const octetsDe=async bins=>{const o=[];for(const b of bins)o.push(b instanceof Blob?new Uint8Array(await b.arrayBuffer()):b);return o};

/* ---------- Datation et fusion, élément par élément ---------- */
const genre=v=>{if(v===null||typeof v!=='object')return'f';if(!Array.isArray(v))return'o';if(!v.length)return'v';const s=new Set();for(const x of v){if(!x||typeof x!=='object'||(typeof x.id!=='string'&&typeof x.id!=='number'))return'f';s.add(String(x.id))}return s.size===v.length?'i':'f'};
const memeGenre=(a,b)=>a===b?a!=='f':(a==='i'||a==='v')&&(b==='i'||b==='v');
const enfants=(v,g)=>g==='o'?new Map(Object.entries(v)):new Map(v.map(x=>['#'+x.id,x]));
const trie=v=>Array.isArray(v)?v.map(trie):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,trie(v[k])])):v;
const canon=v=>JSON.stringify(trie(v));C.canon=canon;
const egal=(a,b)=>{if(a===b)return true;if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return false;if(Array.isArray(a)!==Array.isArray(b))return false;
 if(Array.isArray(a)){if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(!egal(a[i],b[i]))return false;return true}
 const k=Object.keys(a);if(k.length!==Object.keys(b).length)return false;for(const x of k)if(!(x in b)||!egal(a[x],b[x]))return false;return true};
const ORDRE='~ordre';
const sous=(m,p)=>{const q=p+SEP;for(const k of Object.keys(m))if(k===p||k.startsWith(q))delete m[k]};
/* rec = {v:valeur, h:{chemin:date de modification}, d:{chemin:date de suppression}, m:date du dernier enregistrement} */
function dater(rec,neuf,t){const h={...rec.h},d={...rec.d},otes=new Set();
 (function va(a,b,p){if(a===b)return;const ga=genre(a),gb=genre(b);
  if(!memeGenre(ga,gb)){if(!egal(a,b)){sous(h,p);h[p]=t}return}
  const A=enfants(a,ga),B=enfants(b,gb);
  for(const[k,x]of B){const c=p+SEP+k;if(!A.has(k)){h[c]=t;delete d[c]}else va(A.get(k),x,c)}
  for(const k of A.keys())if(!B.has(k)){const c=p+SEP+k;otes.add(c);d[c]=t}
  if(gb==='i'){const x=[...A.keys()].filter(k=>B.has(k)),y=[...B.keys()].filter(k=>A.has(k));if(x.some((k,i)=>k!==y[i]))h[p+SEP+ORDRE]=t}
 })(rec.v,neuf,'');
 if(otes.size)for(const k of Object.keys(h)){let q=k;for(;;){if(otes.has(q)){delete h[k];break}const i=q.lastIndexOf(SEP);if(i<0)break;q=q.slice(0,i)}}
 return{v:neuf,h,d,m:t}}
function plusRecent(rec){const m=new Map();for(const p in rec.h){let q=p;for(;;){if((m.get(q)||0)<rec.h[p])m.set(q,rec.h[p]);const i=q.lastIndexOf(SEP);if(i<0)break;q=q.slice(0,i)}}return m}
/* prefA : à dates égales, garder A. Le résultat est le même sur les deux appareils (A et B échangés, prefA inversé). */
function fusion(A,B,prefA){const h={},d={};for(const X of[A,B]){for(const k in X.h)h[k]=Math.max(h[k]||0,X.h[k]);for(const k in X.d)d[k]=Math.max(d[k]||0,X.d[k])}
 const ra=plusRecent(A),rb=plusRecent(B);
 const v=(function va(a,b,p,ta,tb){ta=Math.max(ta,A.h[p]||0);tb=Math.max(tb,B.h[p]||0);const ga=genre(a),gb=genre(b);
  if(!memeGenre(ga,gb))return ta>tb?a:tb>ta?b:prefA?a:b;
  const X=enfants(a,ga),Y=enfants(b,gb),R=new Map();
  for(const k of new Set([...X.keys(),...Y.keys()])){const c=p+SEP+k,x=X.has(k),y=Y.has(k);
   if(x&&y)R.set(k,va(X.get(k),Y.get(k),c,ta,tb));
   else{const mort=(x?B:A).d[c],vie=Math.max(x?ta:tb,(x?ra:rb).get(c)||0);if(mort!==undefined&&mort>=vie){sous(h,c);continue}R.set(k,x?X.get(k):Y.get(k))}
   delete d[c]}
  if(ga==='o')return Object.fromEntries(R);
  const oa=A.h[p+SEP+ORDRE]||0,ob=B.h[p+SEP+ORDRE]||0,aD=oa>ob||(oa===ob&&prefA),un=[...(aD?X:Y).keys()].filter(k=>R.has(k)),deux=[...(aD?Y:X).keys()].filter(k=>R.has(k)),mis=new Set(un);
  /* les éléments présents d'un seul côté se glissent après leur voisin d'origine */
  const apres=new Map([['',[]]]);let voisin='';for(const k of deux){if(mis.has(k))voisin=k;else{if(!apres.has(voisin))apres.set(voisin,[]);apres.get(voisin).push(k)}}
  const o=[...apres.get('')];for(const k of un){o.push(k);if(apres.has(k))o.push(...apres.get(k))}return o.map(k=>R.get(k))
 })(A.v,B.v,'',0,0);
 return{v,h,d,m:Math.max(A.m||0,B.m||0)}}
C.dater=dater;C.fusion=fusion;C.genre=genre;C.egal=egal;

/* ---------- Enregistrements chiffrés ---------- */
const lireRec=async brut=>{if(!brut||brut.del)return null;try{return separer(await dechiff(await cleP,brut))}catch(e){C.panne('Des données enregistrées sont illisibles',e);throw e}};
C.lireRec=lireRec;C.cle=()=>cleP;
C.faireRec=async(t,octets=[])=>{const e=await chiff(await cleP,assembler(t,octets));return{rev:rid(),m:t.m,bin:octets.length?1:0,...e}};
/* vue = ce que cette page a lu ou écrit en dernier ; sert à ne dater que ses propres changements */
const vues=new Map(),stock=new Map();
async function preparer(rk,w,t){ /* → {rk, brut, vue, stock} ou null si rien n'a changé */
 const db=await baseP,rev=await req(db.transaction('rev').objectStore('rev').get(rk));
 if(w.suppr)return rev===undefined||rev[0]==='!'?null:{rk,brut:{rev:'!'+rid(),m:t,del:1},oubli:1}; /* « ! » = supprimé */
 if(w.bins.length){const o=await octetsDe(w.bins);return{rk,brut:await C.faireRec({v:w.v,h:{},d:{},m:t},o),oubli:1}}
 let S=stock.get(rk);if(!S||S.rev!==rev){const r=await lireRec(await lit('rec',rk));S=r?{rev,...r}:null}
 let V=vues.get(rk),R;
 if(!S||S.l&&S.l.length){R=V?dater(V.r,w.v,t):{v:w.v,h:{},d:{},m:t};V={r:R,rev:null}}
 else if(!V||V.rev===S.rev){if(egal(S.v,w.v))return{rk,rien:1,vue:{r:S,rev:S.rev}};R=dater(S,w.v,t);V={r:R,rev:null}}
 else{ /* un autre onglet ou une synchronisation a écrit entre-temps : on fusionne au lieu d'écraser */
  if(egal(V.r.v,w.v))return{rk,rien:1,vue:V};const N=dater(V.r,w.v,t);R=fusion(N,S,true);V={r:N,rev:'divergent'}}
 const brut=await C.faireRec({v:R.v,h:R.h,d:R.d,m:t});if(V.rev===null)V.rev=brut.rev;return{rk,brut,vue:V,stock:{rev:brut.rev,v:R.v,h:R.h,d:R.d,m:t}}}
async function ecrireLot(W){if(bloque)throw Object.assign(new Error('coffre bloqué'),{name:'InvalidStateError'});const t=Date.now(),L=[];for(const[rk,w]of W){const x=await preparer(rk,w,t);if(x)L.push(x)}
 const E=L.filter(x=>x.brut);if(E.length){const tx=(await baseP).transaction(['rec','rev'],'readwrite'),a=tx.objectStore('rec'),b=tx.objectStore('rev');for(const x of E){a.put(x.brut,x.rk);b.put(x.brut.rev,x.rk)}await fin(tx)}
 for(const x of L){if(x.oubli){vues.delete(x.rk);stock.delete(x.rk)}else{vues.set(x.rk,x.vue);if(x.stock)stock.set(x.rk,x.stock)}}}
/* Voie rapide quand la page se ferme : chiffrement immédiat, sans attendre, pour ne pas perdre la dernière modification */
let depart=false;
function ecrireVite(rk,w){const V=vues.get(rk);if(bloque||!vraieDB||!brute||w.suppr||w.bins.length||!V)return false;try{if(egal(V.r.v,w.v))return true;const t=Date.now(),R=dater(V.r,w.v,t),iv=alea(12),c=gcm(cleDB,iv).encrypt(assembler({v:R.v,h:R.h,d:R.d,m:t},[])),tx=vraieDB.transaction('attente','readwrite');
 /* une seule écriture, sans lecture préalable : c'est la seule chose qu'un navigateur termine quand la page disparaît */
 tx.objectStore('attente').put({rev:rid(),m:t,bin:0,iv,c},rk);if(tx.commit)tx.commit();return true}catch(e){console.warn('Coffre, voie rapide :',e);return false}}
/* au chargement : intègre ce qui a été mis de côté par la voie rapide */
const pret=(async()=>{if(!brute)return new Promise(()=>{});for(const rk of await clesDe('attente')){const n=await lireRec(await lit('attente',rk)),b=await lit('rec',rk),s=await lireRec(b),R=s?fusion(n,s,n.m>=s.m):n,z=await C.faireRec({v:R.v,h:R.h,d:R.d,m:R.m});const tx=(await baseP).transaction(['rec','rev','attente'],'readwrite');tx.objectStore('rec').put(z,rk);tx.objectStore('rev').put(z.rev,rk);tx.objectStore('attente').delete(rk);await fin(tx)}})();
pret.catch(e=>C.panne('Ouverture des données impossible',e));C.pret=pret;

/* ---------- CoffreDB : même mode d'emploi qu'indexedDB ---------- */
const files=new Map();let actifs=0;const encours=new Set();
const enFile=(nom,ecr,f)=>{const p=(files.get(nom)||Promise.resolve()).then(()=>ecr&&navigator.locks?navigator.locks.request(P+nom,f):f());files.set(nom,p.catch(()=>{}));return p};
C.calme=async()=>{for(let i=0;i<2;){await new Promise(r=>setTimeout(r,i?20:0));i=actifs?0:i+1}};
const kc=k=>(typeof k==='number'?'n'+k:'s'+k),kd=t=>t[0]==='n'?+t.slice(1):t.slice(1);
const pre=(d,s)=>d+SEP+s+SEP;
const erreur=(n,m)=>{try{return new DOMException(m||n,n)}catch(e){return Object.assign(new Error(m||n),{name:n})}};
const tirer=(o,n,x)=>{const f=o['on'+n];if(typeof f==='function')f.call(o,{type:n,target:o,...x})};
const liste=a=>{const l=[...a];l.contains=x=>l.includes(x);l.item=i=>l[i];return l};
class Demande{constructor(t){this.transaction=t;this.result=undefined;this.error=null;this.onsuccess=null;this.onerror=null}}
class Magasin{constructor(tx,nom,sch){this.transaction=tx;this.name=nom;this.keyPath=sch.keyPath===undefined?null:sch.keyPath}
 _k(v,k){const x=this.keyPath?v[this.keyPath]:k;if(typeof x!=='string'&&typeof x!=='number')throw erreur('DataError','clé invalide');return x}
 _rk(k){return pre(this.transaction.db.name,this.name)+kc(k)}
 get(k){return this.transaction._op(async t=>t._lire(this._rk(k)))}
 put(v,k){const x=this._k(v,k);if(this.transaction.mode!=='readwrite')throw erreur('ReadOnlyError');const bins=[],w={v:copier(v,bins),bins},rk=this._rk(x);if(depart)w.vite=ecrireVite(rk,w);encours.add(this.transaction);this.transaction._w.set(rk,w);return this.transaction._op(async()=>x)}
 add(v,k){return this.put(v,k)}
 delete(k){this.transaction._w.set(this._rk(k),{suppr:1});return this.transaction._op(async()=>undefined)}
 clear(){return this.transaction._op(async t=>{for(const rk of await t._cles(this.name))t._w.set(rk,{suppr:1})})}
 count(){return this.transaction._op(async t=>(await t._cles(this.name)).length)}
 getAllKeys(){return this.transaction._op(async t=>(await t._cles(this.name)).map(rk=>kd(rk.slice(pre(t.db.name,this.name).length))))}
 getAll(){return this.transaction._op(async t=>{const o=[];for(const rk of await t._cles(this.name))o.push(await t._lire(rk));return o})}
 openCursor(){const n=pre(this.transaction.db.name,this.name).length;let L=null,i=0;const pas=async t=>{L=L||await t._cles(this.name);if(i>=L.length)return null;const rk=L[i++],value=await t._lire(rk),key=kd(rk.slice(n));return{key,primaryKey:key,value,continue:()=>this.transaction._op(pas,d)}};const d=this.transaction._op(pas);return d}}
class Transaction{constructor(db,noms,mode){this.db=db;this.mode=mode||'readonly';this._n=noms;this._w=new Map();this._q=[];this.error=null;this._etat='ouverte';this.oncomplete=this.onerror=this.onabort=null;actifs++;
  enFile(db.name,this.mode==='readwrite',()=>this._va()).catch(e=>console.error(e)).then(()=>{actifs--;encours.delete(this)})}
 objectStore(n){const s=this.db._sch.stores[n];if(!s||!this._n.includes(n))throw erreur('NotFoundError');return new Magasin(this,n,s)}
 abort(){if(this._etat!=='ouverte')return;this._etat='annulee';this._w.clear()}
 _op(f,d){if(this._etat!=='ouverte')throw erreur('TransactionInactiveError');d=d||new Demande(this);this._q.push([f,d]);return d}
 async _cles(s){const p=pre(this.db.name,s),K=new Set(),o=(await baseP).transaction('rev').objectStore('rev'),z=IDBKeyRange.bound(p,p+'\uffff'),[ks,vs]=await Promise.all([req(o.getAllKeys(z)),req(o.getAll(z))]);ks.forEach((k,i)=>{if(vs[i][0]!=='!')K.add(k)});for(const[k,w]of this._w)if(k.startsWith(p))w.suppr?K.delete(k):K.add(k);return[...K].sort()}
 async _lire(rk){const w=this._w.get(rk);if(w)return w.suppr?undefined:rendre(w.v,await octetsDe(w.bins));const b=await lit('rec',rk),r=await lireRec(b);if(!r)return undefined;if(!r.l.length){vues.set(rk,{r:{v:r.v,h:r.h,d:r.d,m:r.m},rev:b.rev});stock.set(rk,{rev:b.rev,v:r.v,h:r.h,d:r.d,m:r.m})}return rendre(r.v,r.bins)}
 async _va(){try{await pret;for(;;){while(this._q.length&&this._etat==='ouverte'){const[f,d]=this._q.shift();try{d.result=await f(this)}catch(e){d.error=e;this.error=e;tirer(d,'error');this._etat='echec';throw e}tirer(d,'success')}
   if(this._etat!=='ouverte')break;await new Promise(r=>setTimeout(r,0));if(!this._q.length)break}
   if(this._etat==='annulee'){tirer(this,'abort');return}
   this._etat='ecriture';if(this._w.size)await ecrireLot(this._w);this._etat='finie';tirer(this,'complete')
  }catch(e){this.error=e;this._etat='echec';tirer(this,'error');tirer(this,'abort')}}}
class Base{constructor(nom,sch){this.name=nom;this._sch=sch;this._ferme=false}get version(){return this._sch.version}get objectStoreNames(){return liste(Object.keys(this._sch.stores))}
 transaction(n,mode){const N=Array.isArray(n)?n:[n];for(const x of N)if(!this._sch.stores[x])throw erreur('NotFoundError','magasin '+x);return new Transaction(this,N,mode)}
 createObjectStore(n,o){if(!this._maj)throw erreur('InvalidStateError');this._sch.stores[n]={keyPath:o&&o.keyPath||null};return this._maj.objectStore(n)}
 close(){this._ferme=true}}
window.CoffreDB={open(nom,version){const d=new Demande(null);actifs++;(async()=>{try{if(!brute)return new Promise(()=>{});await pret;await enFile(nom,true,async()=>{
   const sch=await lit('schema',nom)||{version:0,stores:{}},v=version===undefined?Math.max(1,sch.version):version,db=new Base(nom,sch);if(v<sch.version)throw erreur('VersionError');
   if(v>sch.version){const old=sch.version;sch.version=v;let abandon=false;const faux={abort(){abandon=true},objectStore:n=>({name:n,put(){throw erreur('InvalidStateError','écriture pendant la création')}})};db._maj=faux;d.transaction=faux;d.result=db;tirer(d,'upgradeneeded',{oldVersion:old,newVersion:v});db._maj=null;d.transaction=null;if(abandon)throw erreur('AbortError');await ecrit('schema',nom,{version:sch.version,stores:sch.stores})}
   d.result=db});tirer(d,'success')}catch(e){d.result=undefined;d.error=e;tirer(d,'error')}finally{actifs--}})();return d},
 deleteDatabase(){throw erreur('NotSupportedError')}};

/* ---------- CoffreLS : même mode d'emploi que localStorage (lecture immédiate) ---------- */
const PL=P+'l:',SYNC_LS=/^(trace_sessions|trace_classes|trace_tombstones|trace_classes_updated|qcm_inbox)$/;C.SYNC_LS=SYNC_LS;
const vuesLS=new Map();
const lireLS=k=>{const b=LS.getItem(PL+k);if(b===null)return null;try{const u=unb64(b);return{brut:b,...JSON.parse(TD.decode(gcm(cleLS,u.subarray(0,12)).decrypt(u.subarray(12))))}}catch(e){C.panne('Un réglage enregistré est illisible',e);throw e}};
const poserLS=(k,r)=>{const iv=alea(12),c=gcm(cleLS,iv).encrypt(TE.encode(JSON.stringify({s:r.s,h:r.h,d:r.d,m:r.m,del:r.del}))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);const b=b64(u);
 let n=b.length;for(let i=0;i<LS.length;i++){const x=LS.key(i);if(x.startsWith(P)&&x!==PL+k)n+=LS.getItem(x).length}if(n>1500000)throw erreur('QuotaExceededError','limite de la version d’essai');LS.setItem(PL+k,b);return b};
C.lireLS=lireLS;C.poserLS=poserLS;C.clesLS=()=>{const o=[];for(let i=0;i<LS.length;i++){const k=LS.key(i);if(k.startsWith(PL))o.push(k.slice(PL.length))}return o};
const parse=s=>{try{return JSON.parse(s)}catch(e){return s}};
window.CoffreLS={getItem(k){if(!brute)return null;const r=lireLS(k);if(!r||r.del)return null;if(SYNC_LS.test(k))vuesLS.set(k,{brut:r.brut,r:{v:parse(r.s),h:r.h||{},d:r.d||{},m:r.m}});return r.s},
 setItem(k,s){if(!brute||bloque)return;s=String(s);k=String(k);const t=Date.now();if(!SYNC_LS.test(k)){poserLS(k,{s,m:t});return}
  const v=parse(s),S=lireLS(k),V=vuesLS.get(k);if(!S||S.del){const r={v,h:{},d:{},m:t};if(S&&S.del)r.h['']=t;vuesLS.set(k,{brut:poserLS(k,{s,...r}),r});return}
  const R0={v:parse(S.s),h:S.h||{},d:S.d||{},m:S.m},neuf=!V||V.brut===S.brut,N=dater(neuf?R0:V.r,v,t),R=neuf?N:fusion(N,R0,true),b=poserLS(k,{s:neuf?s:(typeof R.v==='string'?R.v:JSON.stringify(R.v)),h:R.h,d:R.d,m:t});vuesLS.set(k,{brut:neuf?b:'divergent',r:N})},
 removeItem(k){if(!brute||bloque)return;if(SYNC_LS.test(k)&&LS.getItem(PL+k)!==null)poserLS(k,{s:'',m:Date.now(),del:1});else LS.removeItem(PL+k);vuesLS.delete(k)},
 _k(){return brute?C.clesLS().filter(k=>!SYNC_LS.test(k)||!lireLS(k).del):[]},key(i){const l=this._k();return i<l.length?l[i]:null},get length(){return this._k().length},clear(){for(const k of C.clesLS())this.removeItem(k)}};
window.CoffreSS={getItem:k=>SS.getItem(P+k),setItem:(k,v)=>SS.setItem(P+k,v),removeItem:k=>SS.removeItem(P+k)};
const PC='classline-essai-';window.CoffreCaches={keys:async()=>window.caches?(await caches.keys()).filter(k=>k.startsWith(PC)):[],delete:async k=>k.startsWith(PC)&&caches.delete(k)};
C.workers=async()=>{const l=await navigator.serviceWorker.getRegistrations();const ici=new URL('./',location.href).href;return l.filter(r=>r.scope===ici)};

/* ---------- Changer de page sans perdre l'enregistrement en cours ---------- */
let enRoute=false;const aller=f=>{if(enRoute)return;enRoute=true;C.calme().then(()=>{enRoute=false;f()})};
C.recharger=()=>aller(()=>location.reload());
Object.defineProperty(C,'href',{set(u){aller(()=>{location.href=u})},get(){return location.href}});
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||a.target||a.hasAttribute('download')||e.ctrlKey||e.metaKey||e.shiftKey)return;const h=a.getAttribute('href');if(/^[a-z]+\.html/.test(h)){e.preventDefault();C.href=h}});
const quitte=()=>{depart=true;for(const t of encours)for(const[rk,w]of t._w)if(!w.vite&&!w.suppr&&t._etat!=='finie')w.vite=ecrireVite(rk,w)};
addEventListener('pagehide',quitte,true);addEventListener('pageshow',()=>{depart=false});document.addEventListener('visibilitychange',()=>{if(document.hidden)quitte();else depart=false},true);

/* ---------- Fermeture automatique du coffre ---------- */
C.minutes=()=>{const n=Number(brute&&CoffreLS.getItem('coffre_min'));return n>=5?n:60};
C.reglerMinutes=n=>CoffreLS.setItem('coffre_min',String(Math.max(5,Math.min(480,Math.round(Number(n)||60)))));
if(brute&&!PORTE){let dernier=Date.now(),masque=0;const bouge=()=>{dernier=Date.now()};['pointerdown','keydown','input'].forEach(x=>document.addEventListener(x,bouge,{passive:true,capture:true}));
 /* pages affichées ou projetées sans qu'on y touche : seul le temps passé hors de l'appli compte */
 const projetee=/^(trace|sonometre|correction|qcm|camtest|synchro)\.html$/.test(ici);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)masque=Date.now();else{if(masque&&Date.now()-masque>=C.minutes()*60000)C.fermer();masque=0;bouge()}});
 setInterval(()=>{if(!document.hidden&&!projetee&&Date.now()-dernier>=C.minutes()*60000)C.fermer()},15000)}
/* après une synchronisation, les autres onglets se rechargent */
try{const bc=new BroadcastChannel(P+'maj');bc.onmessage=()=>{if(brute&&!PORTE&&ici!=='synchro.html')location.reload()};C.prevenir=()=>bc.postMessage(1)}catch(e){C.prevenir=()=>{}}
/* options de verrouillage de l'appli : le mot de passe est celui du coffre */
C.lock=d=>{const l=d.lock||{};if(l.hash==='coffre')return false;d.lock={startup:true,protectAdmin:true,relockMin:5,adminMin:5,createdAt:new Date().toISOString(),hash:'coffre',salt:'',recoveryHash:'coffre'};return true};
/* bandeau « essai » */
addEventListener('DOMContentLoaded',()=>{const b=document.createElement('div');b.className='noprint';b.textContent='ESSAI · élèves fictifs';b.style.cssText='position:fixed;right:8px;bottom:8px;z-index:9998;background:#c2410c;color:#fff;font:700 12px system-ui,sans-serif;padding:4px 9px;border-radius:999px;pointer-events:none;opacity:.92';document.body.append(b)});
