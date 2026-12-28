/* © 2026 Tristan Zanchi. Tous droits réservés. */
/* SYNCHRONISATION directe entre deux appareils (WebRTC). Un code éphémère, affiché en QR code, sert à se trouver et à chiffrer.
   Le serveur PeerJS ne sert qu'à la mise en relation : il ne voit ni le code, ni les données. Rien n'est écrit tant que les deux appareils n'ont pas obtenu exactement le même résultat. */
(()=>{const C=Coffre,{req,fin,lit,ecrit,clesDe,baseP,rid}=C._,S='\u0001',v=document.getElementById('v'),$=s=>v.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),TE=new TextEncoder(),TD=new TextDecoder();
const SUIVI=['suivi-classe-db','kv','sdata'].join(S),PROG=['progression-classe-db','kv','sdata'].join(S),QCM=['qcmscan','kv','sdata'].join(S);
/* ce qui voyage ; les copies scannées (correction) restent sur leur appareil */
const BASES={'suivi-classe-db':{kv:null},'progression-classe-db':{kv:null},'progression-fichiers':{files:'id'},'trace_ecrite_audio':{audios:null},'qcmscan':{kv:null}};
/* réglages propres à chaque appareil */
const LOCAL={[SUIVI]:[['lock'],['theme'],['cardSize']],[PROG]:[['config','ai'],['config','theme'],['config','notify']],[QCM]:[['settings'],['active']]};
const pris=(o,p)=>p.reduce((x,k)=>x==null?undefined:x[k],o);
const sansLocal=(rk,x)=>{const y=JSON.parse(JSON.stringify(x));for(const p of LOCAL[rk]||[]){const o=pris(y,p.slice(0,-1));if(o)delete o[p[p.length-1]]}return y};
const avecLocal=(rk,x,ici)=>{if(ici)for(const p of LOCAL[rk]||[]){const z=pris(ici,p),o=pris(x,p.slice(0,-1));if(z!==undefined&&o)o[p[p.length-1]]=z}return x};
const nettoie=(rk,m)=>{const L=(LOCAL[rk]||[]).map(p=>S+p.join(S));return Object.fromEntries(Object.entries(m).filter(([k])=>!L.some(l=>k===l||k.startsWith(l+S))))};

async function etat(){await C.pret;const arbres={},fichiers={};for(const b in BASES)for(const rk of await clesDe('rev',b+S)){const x=await lit('rec',rk);if(!x)continue;if(x.del){fichiers[rk]={m:x.m,del:1,rev:x.rev};continue}if(x.bin){fichiers[rk]={m:x.m,t:x.c.byteLength,rev:x.rev};continue}
  const r=await C.lireRec(x);arbres[rk]={v:sansLocal(rk,r.v),h:nettoie(rk,r.h),d:nettoie(rk,r.d),m:r.m,rev:x.rev}}
 const ls={};for(const k of C.clesLS())if(C.SYNC_LS.test(k)){const r=C.lireLS(k);let w=r.s;try{w=JSON.parse(r.s)}catch(e){}ls[k]={v:w,json:typeof w!=='string'||r.s[0]==='"',h:r.h||{},d:r.d||{},m:r.m,del:r.del}}
 return{arbres,fichiers,ls}}
const resume=e=>{const s=e.arbres[SUIVI]&&e.arbres[SUIVI].v||{},p=e.arbres[PROG]&&e.arbres[PROG].v||{};const c=s.classes||[];return{classes:c.length,eleves:c.reduce((n,x)=>n+(x.students||[]).length,0),evts:(s.events||[]).length,seances:(p.sessions||[]).length,fichiers:Object.values(e.fichiers).filter(x=>!x.del).length,maj:Math.max(0,...Object.values(e.arbres).map(x=>x.m||0))}};
const vide=r=>!r.classes&&!r.eleves&&!r.evts&&!r.seances&&!r.fichiers;

/* Calcul du résultat : identique sur les deux appareils */
function calculer(moi,lui,mode,refMoi){const R={arbres:{},fichiers:{},ls:{}};
 const deux=(a,b,f)=>{for(const k of new Set([...Object.keys(a),...Object.keys(b)]))f(k,a[k],b[k])};
 deux(moi.arbres,lui.arbres,(k,a,b)=>{if(mode==='copie'){const s=refMoi?a:b;if(s)R.arbres[k]=s;return}R.arbres[k]=a&&b?C.fusion(a,b,mode==='premier'?refMoi:a.m!==b.m?a.m>b.m:a.rev>b.rev):a||b});
 deux(moi.ls,lui.ls,(k,a,b)=>{if(mode==='copie'){const s=refMoi?a:b;if(s)R.ls[k]=s;return}if(!a||!b){R.ls[k]=a||b;return}if(a.del||b.del){R.ls[k]=a.m===b.m?(a.del?a:b):a.m>b.m?a:b;return}R.ls[k]={...C.fusion(a,b,mode==='premier'?refMoi:a.m!==b.m?a.m>b.m:C.canon(a.v)>C.canon(b.v)),json:a.json||b.json}});
 deux(moi.fichiers,lui.fichiers,(k,a,b)=>{if(mode==='copie'){const s=refMoi?a:b;R.fichiers[k]=s?{...s,de:refMoi?'moi':'lui'}:{m:(refMoi?b:a).m,del:1,rev:'!copie',de:'x'};return}const x=!a||(b&&(b.m>a.m||(b.m===a.m&&b.rev>a.rev)));R.fichiers[k]=x?{...b,de:'lui'}:{...a,de:'moi'}});
 /* une même clé peut être un texte d'un côté et une suppression de l'autre : la plus récente gagne */
 for(const k in R.arbres)if(R.fichiers[k]){if(R.fichiers[k].m>R.arbres[k].m&&mode!=='copie')delete R.arbres[k];else delete R.fichiers[k]}
 return R}
const empreinte=async R=>{const x={a:Object.fromEntries(Object.entries(R.arbres).map(([k,r])=>[k,[r.v,r.h,r.d,r.m]])),l:Object.fromEntries(Object.entries(R.ls).map(([k,r])=>[k,[r.del?'':r.v,r.h,r.d,r.m,r.del?1:0]])),f:Object.fromEntries(Object.entries(R.fichiers).map(([k,r])=>[k,[r.m,r.del?1:0]]))};return[...new Uint8Array(await crypto.subtle.digest('SHA-256',TE.encode(C.canon(x))))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const ids=(e,f)=>{const s=e.arbres[SUIVI]&&e.arbres[SUIVI].v||{},p=e.arbres[PROG]&&e.arbres[PROG].v||{};return new Map(f(s,p).map(x=>[x.id,C.canon(x)]))};
const bilan=(av,ap)=>[['élève',s=>(s.classes||[]).flatMap(c=>c.students||[])],['bonus ou malus',s=>s.events||[]],['séance',(s,p)=>p.sessions||[]]].map(([n,f])=>{const a=ids(av,f),b=ids(ap,f);let plus=0,mod=0,moins=0;for(const[k,x]of b)a.has(k)?a.get(k)!==x&&mod++:plus++;for(const k of a.keys())if(!b.has(k))moins++;return{n,plus,mod,moins}});

/* Retour en arrière : copie complète (chiffrée) de l'état avant la synchronisation */
async function photographier(motif,cles){const recs=[];for(const b in BASES)for(const rk of await clesDe('rev',b+S)){const x=await lit('rec',rk);if(x&&(!x.bin||cles.has(rk)))recs.push([rk,x])}const absents=[...cles].filter(k=>!recs.some(r=>r[0]===k)),ls={};for(const k of C.clesLS())if(C.SYNC_LS.test(k))ls[k]=localStorage.getItem(C.P+'l:'+k);
 await ecrit('snap',Date.now(),{motif,recs,absents,ls});const l=await clesDe('snap');for(const k of l.slice(0,-3)){const t=(await baseP).transaction('snap','readwrite');t.objectStore('snap').delete(k);await fin(t)}}
async function revenir(k){const s=await lit('snap',k),t0=Date.now();/* daté de maintenant : le retour en arrière gagnera aussi à la prochaine synchronisation */
 const P=[];for(const[rk,x]of s.recs){if(x.del){P.push([rk,{...x,m:t0,rev:'!'+rid()}]);continue}if(x.bin){P.push([rk,{...x,m:t0,rev:rid()}]);continue}const av=await C.lireRec(x),c=await C.lireRec(await lit('rec',rk)),n=c?C.dater(c,av.v,t0):{...av,m:t0};P.push([rk,await C.faireRec({v:n.v,h:n.h,d:n.d,m:t0})])}
 for(const rk of s.absents)P.push([rk,{rev:'!'+rid(),m:t0,del:1}]);
 const t=(await baseP).transaction(['rec','rev'],'readwrite');for(const[rk,x]of P){t.objectStore('rec').put(x,rk);t.objectStore('rev').put(x.rev,rk)}await fin(t);
 for(const x in s.ls){const a=C.lireLS(x);localStorage.setItem(C.P+'l:'+x,s.ls[x]);const b=C.lireLS(x);let w=b.s,z=a&&a.s;try{w=JSON.parse(w)}catch(e){}try{z=JSON.parse(z)}catch(e){}const n=a&&!a.del&&!b.del?C.dater({v:z,h:a.h||{},d:a.d||{},m:a.m},w,t0):{h:b.h,d:b.d};C.poserLS(x,{s:b.s,h:n.h,d:n.d,m:t0,del:b.del})}
 C.prevenir()}

/* --- Liaison chiffrée --- */
const PEER={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]}},BLOC=60000;
const cleDe=async c=>{const b=await crypto.subtle.importKey('raw',TE.encode(c),'PBKDF2',false,['deriveBits']),u=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:TE.encode('classline-essai-synchro'),iterations:300000},b,512));
 return{cle:await crypto.subtle.importKey('raw',u.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),nom:'clessai-'+[...u.slice(32,48)].map(x=>x.toString(16).padStart(2,'0')).join('')}};
class Lien{constructor(conn,cle,hote){this.c=conn;this.cle=cle;this.moi=hote?'H':'S';this.lui=hote?'S':'H';this.ne=0;this.nr=0;this.att=[];this.recus=[];this.morceaux=[];this.fil=Promise.resolve();this.mort=null;
  conn.on('data',d=>{this.fil=this.fil.then(()=>this._recoit(new Uint8Array(d))).catch(e=>this.coupe(e))});conn.on('close',()=>this.coupe(new Error('L’autre appareil s’est déconnecté')));conn.on('error',e=>this.coupe(e))}
 coupe(e){if(this.mort)return;this.mort=e||new Error('coupure');this.att.splice(0).forEach(a=>a.ko(this.mort))}
 async _recoit(u){const x=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12),additionalData:TE.encode(this.lui+this.nr++)},this.cle,u.subarray(12)));this.morceaux.push(x.subarray(1));if(this.progres)this.progres(x.length);if(!x[0])return;
  const n=this.morceaux.reduce((a,b)=>a+b.length,0),t=new Uint8Array(n);let p=0;for(const m of this.morceaux){t.set(m,p);p+=m.length}this.morceaux=[];const msg=C.separer(t);if(msg.t==='stop'){this.coupe(new Error(msg.m||'Annulé sur l’autre appareil'));return}const a=this.att.shift();a?a.ok(msg):this.recus.push(msg)}
 async dit(t,o={},bins=[]){if(this.mort)throw this.mort;const u=C.assembler({t,...o},bins);for(let i=0;i<u.length;i+=BLOC){const f=u.subarray(i,i+BLOC),x=new Uint8Array(1+f.length);x[0]=i+BLOC>=u.length?1:0;x.set(f,1);const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:TE.encode(this.moi+this.ne++)},this.cle,x)),z=new Uint8Array(12+c.length);z.set(iv);z.set(c,12);
   while(!this.mort&&((this.c.dataChannel&&this.c.dataChannel.bufferedAmount>500000)||this.c.bufferSize>8))await new Promise(r=>setTimeout(r,15));if(this.mort)throw this.mort;this.c.send(z.buffer)}}
 entend(...types){return new Promise((ok,ko)=>{const f=m=>types.includes(m.t)?ok(m):ko(new Error('échange inattendu ('+m.t+')'));if(this.recus.length)return f(this.recus.shift());if(this.mort)return ko(this.mort);const a={ok:m=>{clearTimeout(mn);f(m)},ko:e=>{clearTimeout(mn);ko(e)}},mn=setTimeout(()=>{this.coupe(new Error('L’autre appareil ne répond plus'))},180000);this.att.push(a)})}}

let peer=null,flux=null,lien=null,fini=false;
const fermer=()=>{if(flux){flux.getTracks().forEach(t=>t.stop());flux=null}};
const quitter=()=>{fermer();if(peer){try{peer.destroy()}catch(e){}peer=null}lien=null};
const raison=e=>({'peer-unavailable':'Code inconnu. Vérifie que l’autre appareil affiche toujours le code.','network':'Pas de connexion à Internet, nécessaire pour la mise en relation.','server-error':'Le service de mise en relation ne répond pas. Réessaie dans un moment.','socket-error':'Le service de mise en relation ne répond pas. Réessaie dans un moment.','browser-incompatible':'Ce navigateur ne permet pas l’échange direct.'}[e&&e.type]||e&&e.message||String(e));

async function accueil(msg){quitter();fini=false;const m=await C.meta(),sn=(await clesDe('snap')).reverse();
 v.innerHTML=`<h1>🔄 Synchroniser deux appareils</h1>${msg?`<p class="err" role="alert">${esc(msg)}</p>`:''}<p>Ouvre cet écran sur les deux appareils, reliés au même Wi-Fi ou au partage de connexion du téléphone. L’un affiche un code, l’autre le scanne.</p>
<div class="carte"><button class="p" id="h">Afficher un code</button><button id="s">📷 Scanner le code</button><button id="t">Taper le code</button><p class="gris" style="margin:12px 0 0">Cet appareil s’appelle «\u00a0${esc(m.nom)}\u00a0». Pour un PC sans caméra, affiche le code sur le PC.</p></div>
${sn.length?`<div class="carte"><h2>Revenir en arrière</h2><p class="gris">Une copie est gardée avant chaque synchronisation (les 3 dernières).</p>${sn.map(k=>`<button data-k="${k}">Avant la synchronisation du ${new Date(k).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}</button>`).join('')}</div>`:''}`;
 $('#h').onclick=()=>hote().catch(echec);$('#s').onclick=()=>scanner().catch(echec);$('#t').onclick=taper;
 v.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{if(!confirm('Remettre les données de cet appareil comme avant cette synchronisation ? Ce qui a été saisi depuis sera retiré.'))return;b.disabled=true;try{await revenir(+b.dataset.k);v.innerHTML='<h1>✅ Retour en arrière effectué</h1><a class="btn" href="index.html">Revenir à Classline</a>'}catch(e){echec(e)}})}
function echec(e){if(fini)return;console.error(e);const l=lien;if(l&&!l.mort)l.dit('stop',{m:'Interrompu sur l’autre appareil'}).catch(()=>{});setTimeout(()=>accueil(raison(e)+' Rien n’a été modifié ici.'),l?200:0)}
const pair=nom=>new Promise((ok,ko)=>{const o={...PEER,...(window.__peerEssai||{})};peer=nom?new Peer(nom,o):new Peer(o);const mn=setTimeout(()=>ko(new Error('Le service de mise en relation ne répond pas. Vérifie Internet.')),20000);peer.on('open',()=>{clearTimeout(mn);ok(peer)});peer.on('error',e=>{clearTimeout(mn);ko(e)})});
async function hote(){const code=C.codeAlea(12);v.innerHTML=`<h1>Scanne ce code avec l’autre appareil</h1><div class="carte"><div id="qr"></div><div class="cle" id="code">${C.joli(code)}</div><p class="gris">Ce code ne sert qu’une fois. Sur l’autre appareil : Synchroniser, puis « Scanner le code ».</p><p id="e" role="status">Préparation…</p><button id="x">Annuler</button></div>`;$('#x').onclick=()=>accueil();
 const q=qrcode(0,'M');q.addData('CLASSLINE:'+code);q.make();$('#qr').innerHTML=q.createSvgTag({cellSize:5,margin:3,scalable:true});
 const{cle,nom}=await cleDe(code),p=await pair(nom);if(p!==peer)return;$('#e').textContent='En attente de l’autre appareil…';
 p.on('connection',c=>{if(lien){c.close();return}const l=new Lien(c,cle,true);/* un inconnu qui n'a pas le code est écarté au premier message */lien=l;c.on('open',()=>echange(l,false).catch(echec))})}
async function rejoindre(code){v.innerHTML='<h1>Connexion…</h1><div class="carte"><p id="e" role="status">Recherche de l’autre appareil…</p><button id="x">Annuler</button></div>';$('#x').onclick=()=>accueil();const{cle,nom}=await cleDe(code),p=await pair();
 await new Promise((ok,ko)=>{p.on('error',ko);const c=p.connect(nom,{reliable:true}),mn=setTimeout(()=>ko(new Error('Les deux appareils n’arrivent pas à se joindre. Mets-les sur le même Wi-Fi, ou utilise le partage de connexion du téléphone.')),25000);const l=lien=new Lien(c,cle,false);c.on('open',()=>{clearTimeout(mn);echange(l,true).then(ok,ko)})})}
function taper(){v.innerHTML='<h1>Taper le code</h1><form class="carte" novalidate><label for="c">Code affiché sur l’autre appareil</label><input id="c" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"><div class="err" role="alert"></div><button class="p">Continuer</button><button type="button" id="x">Annuler</button></form>';$('#x').onclick=()=>accueil();$('#c').focus();$('form').onsubmit=e=>{e.preventDefault();const c=C.codeLu($('#c').value);if(c.length!==12){$('.err').textContent='Le code compte 12 caractères';return}rejoindre(c).catch(echec)}}
async function scanner(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return taper();v.innerHTML='<h1>Scanner le code</h1><div class="carte"><video playsinline muted autoplay></video><p id="e" role="status">Vise le code affiché sur l’autre appareil.</p><button id="t">Taper le code</button><button id="x">Annuler</button></div>';$('#x').onclick=()=>accueil();$('#t').onclick=()=>{fermer();taper()};
 let f;try{f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'environment'}})}catch(e){$('#e').textContent='Caméra refusée ou absente : tape le code à la place.';return}const w=$('video');if(!w){f.getTracks().forEach(t=>t.stop());return}flux=f;w.srcObject=f;await w.play().catch(()=>{});
 const cv=document.createElement('canvas'),x=cv.getContext('2d',{willReadFrequently:true});const voir=()=>{if(flux!==f)return;if(w.videoWidth){const k=Math.min(1,640/w.videoWidth);cv.width=w.videoWidth*k;cv.height=w.videoHeight*k;x.drawImage(w,0,0,cv.width,cv.height);const r=jsQR(x.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:'dontInvert'}),m=r&&/^CLASSLINE:([0-9A-Z]{12})$/.exec(r.data);if(m){fermer();rejoindre(m[1]).catch(echec);return}if(r&&$('#e'))$('#e').textContent='Ce n’est pas un code Classline.'}setTimeout(voir,120)};voir()}

const fiche=(n,r)=>`<div><b>${esc(n)}</b>${r.classes} classe${r.classes>1?'s':''}, ${r.eleves} élèves<br>${r.evts} bonus/malus<br>${r.seances} séances, ${r.fichiers} fichiers<br><span class="gris">${r.maj?'Modifié le '+new Date(r.maj).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'Jamais utilisé'}</span></div>`;
async function echange(l,chef){const meta=await C.meta(),moi=await etat(),rm=resume(moi);await l.dit('bonjour',{v:1,id:meta.id,nom:meta.nom,r:rm,h:Date.now(),connus:Object.keys(meta.pairs||{})});const b=await l.entend('bonjour');if(b.v!==1)throw Error('Les deux appareils n’ont pas la même version. Recharge la page des deux côtés.');if(b.id===meta.id)throw Error('C’est le même appareil.');
 const ecart=Math.abs(b.h-Date.now());if(ecart>120000)throw Error('Les horloges des deux appareils diffèrent de '+Math.round(ecart/60000)+' min. Règle l’heure automatique des deux côtés, puis réessaie.');
 const connus=(meta.pairs||{})[b.id]&&b.connus.includes(meta.id);let ch;
 if(connus)ch={mode:'fusion'};else if(!chef){v.innerHTML=`<h1>Relié à «\u00a0${esc(b.nom)}\u00a0»</h1><div class="carte"><p>Fais ton choix sur «\u00a0${esc(b.nom)}\u00a0».</p></div>`;ch=await l.entend('choix')}
 else{ch=await new Promise((ok,ko)=>{l.att.push({ok:()=>{},ko});const vm=vide(rm),vl=vide(b.r),fu=!vm&&!vl;v.innerHTML=`<h1>Première synchronisation</h1><div class="duo">${fiche(meta.nom+' (ici)',rm)}${fiche(b.nom,b.r)}</div><div class="carte"><h2>Quelles données garder ?</h2>${fu?`<button data-m="premier" data-r="1">Réunir les deux, priorité à «\u00a0${esc(meta.nom)}\u00a0»</button><button data-m="premier" data-r="0">Réunir les deux, priorité à «\u00a0${esc(b.nom)}\u00a0»</button><p class="gris" style="margin-top:12px">Réunir garde tout. Si les classes ont été créées séparément sur chaque appareil, elles apparaîtront en double : choisis alors une copie.</p>`:''}
${vl?'':`<button class="${vm?'p':''}" data-m="copie" data-r="0">Copier «\u00a0${esc(b.nom)}\u00a0» vers «\u00a0${esc(meta.nom)}\u00a0»</button>`}${vm?'':`<button class="${vl?'p':''}" data-m="copie" data-r="1">Copier «\u00a0${esc(meta.nom)}\u00a0» vers «\u00a0${esc(b.nom)}\u00a0»</button>`}${vm&&vl?'<p>Les deux appareils sont vides.</p>':''}<p class="gris" style="margin-top:12px">Une copie remplace les données de l’appareil qui la reçoit. Un retour en arrière reste possible.</p><button id="x">Annuler</button></div>`;
   $('#x').onclick=()=>ko(new Error('Synchronisation annulée.'));v.querySelectorAll('[data-m]').forEach(z=>z.onclick=()=>{const o={mode:z.dataset.m,ref:z.dataset.r==='1'?meta.id:b.id};if(o.mode==='copie'&&fu&&!confirm('Remplacer toutes les données de « '+(z.dataset.r==='1'?b.nom:meta.nom)+' » ?'))return;ok(o)})});l.att.length=0;await l.dit('choix',ch)}
 v.innerHTML=`<h1>Synchronisation avec «\u00a0${esc(b.nom)}\u00a0»</h1><div class="carte"><p id="e" role="status">Échange des données…</p><progress></progress><p class="gris">Garde les deux écrans allumés.</p></div>`;const dis=t=>{const e=$('#e');if(e)e.textContent=t};
 const env=l.dit('etat',{e:moi});const lui=(await l.entend('etat')).e;await env;
 const refMoi=ch.ref===meta.id,R=calculer(moi,lui,ch.mode,refMoi);dis('Vérification…');const em=await empreinte(R),e1=l.dit('empreinte',{x:em});const eb=(await l.entend('empreinte')).x;await e1;if(em!==eb)throw Error('Les deux appareils n’ont pas obtenu le même résultat.');
 /* fichiers joints et audios : seulement ceux qui manquent */
 const veux=Object.keys(R.fichiers).filter(k=>{const f=R.fichiers[k],a=moi.fichiers[k];return f.de==='lui'&&!f.del&&!(a&&!a.del&&a.m===f.m&&a.rev===f.rev)}),transit=new Map();
 const e2=l.dit('veux',{k:veux});const dem=(await l.entend('veux')).k;await e2;const envoi=(async()=>{for(const k of dem){if(!moi.fichiers[k]||moi.fichiers[k].del)throw Error('fichier demandé introuvable');const r=await C.lireRec(await lit('rec',k));await l.dit('fichier',{k,v:r.v,m:r.m,rev:moi.fichiers[k].rev},r.bins)}})();envoi.catch(()=>{});
 for(let i=0;i<veux.length;i++){dis(`Réception des fichiers : ${i+1} sur ${veux.length}`);const f=await l.entend('fichier');if(f.k!==veux[i])throw Error('fichier inattendu');const x=await C.faireRec({v:f.v,h:{},d:{},m:f.m},f.bins);x.rev=f.rev;transit.set(f.k,x)}await envoi;
 const e3=l.dit('pret');await l.entend('pret');await e3;
 /* --- tout est reçu et vérifié : on enregistre, d'un seul bloc --- */
 dis('Enregistrement…');for(const[k,x]of[...Object.entries(moi.arbres),...Object.entries(moi.fichiers)])if((await req((await baseP).transaction('rev').objectStore('rev').get(k)))!==x.rev)throw Error('Classline est ouverte dans un autre onglet et vient d’enregistrer. Ferme-le, puis réessaie.');
 const P=[],touches=new Set();for(const k in R.arbres){const r=R.arbres[k],a=moi.arbres[k];if(a&&C.canon([a.v,a.h,a.d])===C.canon([r.v,r.h,r.d]))continue;const brut=await lit('rec',k),ici=brut&&!brut.del&&!brut.bin?(await C.lireRec(brut)).v:null;const w=avecLocal(k,JSON.parse(JSON.stringify(r.v)),ici);if(k===SUIVI&&!w.lock)C.lock(w);if(k===SUIVI&&!w.theme)w.theme='automatic';P.push([k,await C.faireRec({v:w,h:r.h,d:r.d,m:r.m})]);touches.add(k)}
 if(ch.mode==='copie'&&!refMoi)for(const k in moi.arbres)if(!R.arbres[k]){P.push([k,{rev:'!'+rid(),m:Date.now(),del:1}]);touches.add(k)}
 for(const k in R.fichiers){const f=R.fichiers[k],a=moi.fichiers[k];if(transit.has(k))P.push([k,transit.get(k)]);else if(f.del&&(moi.arbres[k]||(a&&!a.del)||(!a&&f.de==='lui')))P.push([k,{rev:'!'+rid(),m:f.m,del:1}]);else continue;touches.add(k)}
 await photographier('avant synchronisation avec '+b.nom,touches);
 const avLS={};try{for(const k in R.ls){const r=R.ls[k];avLS[k]=localStorage.getItem(C.P+'l:'+k);C.poserLS(k,{s:r.del?'':r.json?JSON.stringify(r.v):String(r.v),h:r.h,d:r.d,m:r.m,del:r.del})}
  const noms=[...new Set(P.map(([k])=>k.split(S)[0]))];const t=(await baseP).transaction(['rec','rev','schema','meta'],'readwrite');const sc=t.objectStore('schema');for(const n of noms){const q=sc.get(n);q.onsuccess=()=>{if(!q.result)sc.put({version:1,stores:Object.fromEntries(Object.entries(BASES[n]).map(([s,kp])=>[s,{keyPath:kp}]))},n)}}
  for(const[k,x]of P){t.objectStore('rec').put(x,k);t.objectStore('rev').put(x.rev,k)}const m2={...meta,pairs:{...meta.pairs,[b.id]:{nom:b.nom,t:Date.now()}}};t.objectStore('meta').put(m2,'coffre');await fin(t)
 }catch(e){for(const k in avLS)avLS[k]===null?localStorage.removeItem(C.P+'l:'+k):localStorage.setItem(C.P+'l:'+k,avLS[k]);throw e}
 fini=true;C.prevenir();try{await l.dit('fini')}catch(e){}
 const B=bilan(moi,R).filter(x=>x.plus||x.mod||x.moins),pl=(n,s)=>s==='bonus ou malus'?s:s+(n>1?'s':'');
 v.innerHTML=`<h1>✅ Synchronisé avec «\u00a0${esc(b.nom)}\u00a0»</h1><div class="carte"><p>Les deux appareils ont maintenant les mêmes données.</p><h2>Changements sur cet appareil</h2>${B.length||veux.length?`<ul>${B.map(x=>`<li>${[x.plus&&`${x.plus} ${pl(x.plus,x.n)} en plus`,x.mod&&`${x.mod} modifié${x.n==='séance'?'e':''}${x.mod>1?'s':''} (${pl(x.mod,x.n)})`,x.moins&&`${x.moins} ${pl(x.moins,x.n)} en moins`].filter(Boolean).join(', ')}</li>`).join('')}${veux.length?`<li>${veux.length} fichier${veux.length>1?'s':''} reçu${veux.length>1?'s':''}</li>`:''}</ul>`:'<p>Aucun : il était déjà à jour.</p>'}<a class="btn" href="index.html">Revenir à Classline</a></div>`;
 setTimeout(quitter,1500)}
/* garde l'écran allumé pendant l'échange */
try{navigator.wakeLock&&navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}
C.synchroOutils={etat,calculer,empreinte};
if(C.ouvert)(async()=>{await C.pret;const x=await C.lireRec(await lit('rec',SUIVI));const lock=x&&x.v.lock||(()=>{const d={};C.lock(d);return d.lock})();Verrou.boot(lock);
 if(Verrou.isAdmin())accueil();else Verrou.requireAdmin(()=>accueil(),'Synchroniser',()=>{C.href='index.html'})})().catch(e=>C.panne('Ouverture impossible',e));
addEventListener('pagehide',quitter)})();
