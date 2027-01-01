/* © 2026 Tristan Zanchi. Tous droits réservés. Voir LICENCE.txt */
/* ===== Signaler un bug — bloc commun à Sightline, Musicline, Classline et Tunework (© Tristan Zanchi) =====
   Le signalement part dans une base privée (Supabase, Paris). La clé ci-dessous est publique par nature :
   elle permet seulement d'ajouter un signalement, pas de lire, modifier ni effacer. Ne jamais mettre de clé secrète ici. */
window.Signaler=(function(){
 'use strict';
 var URL_='https://fiqphwlhjqjgvrlkooqy.supabase.co/rest/v1/signalements',CLE='sb_publishable_G3iVOidAwgJMWqkfbkP8xQ_NGuu_Hh3';
 var C={appli:'',nom:'',lien:'',contenu:'Un contenu est faux',aide:'',note:'',discret:false,couleurs:{},version:null,contexte:null,verifier:null};
 var MAX={version:40,ecran:80,contexte:700,appareil:450,erreurs:900},NOMS={version:'Version',ecran:'Écran',contexte:'Contexte',appareil:'Appareil',erreurs:'Dernières erreurs'};
 var hote=null,R=null,tech=null,envoi=false,avant=null,averti='';
 var lire=function(k,d){try{return JSON.parse(localStorage.getItem(C.appli+k))||d}catch(e){return d}};
 var ecrire=function(k,v){try{v==null?localStorage.removeItem(C.appli+k):localStorage.setItem(C.appli+k,JSON.stringify(v))}catch(e){}};
 var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
 var heberge=function(){return/^https?:$/.test(location.protocol)&&window.top===window&&!/claude/.test(location.hostname)};
 function version(){
  if(C.version)return String(C.version());
  var m=/^(\d\d)\/(\d\d)\/(\d{4}) (\d\d:\d\d)/.exec(document.lastModified);return m?m[3]+'-'+m[1]+'-'+m[2]+' '+m[4]:'';
 }
 function consigner(e,lieu){
  var page=location.pathname.split('/').pop()||'index.html',t;
  if(C.discret)t=(e&&e.name)||'Erreur';else t=e&&e.message?(e.name||'Erreur')+' : '+e.message:String(e);
  var j=lire('.err',[]);if(!Array.isArray(j))j=[];
  j.push({d:new Date().toISOString().slice(0,16),p:page,t:(t+(lieu?' ('+lieu+')':'')).slice(0,280)});ecrire('.err',j.slice(-5));
 }
 window.addEventListener('error',function(e){if(e.message)consigner(e.error||e.message,(e.filename||'').split('/').pop().split('?')[0]+':'+e.lineno+':'+e.colno)});
 window.addEventListener('unhandledrejection',function(e){
  var r=e.reason,l=/([\w.-]+\.(?:js|html)[^\s:)]*:\d+:\d+|\/:\d+:\d+)/.exec(r&&r.stack||'');consigner(r,l?l[1]:'');
 });
 function technique(sup){
  var c={},j=lire('.err',[]);try{c=C.contexte?C.contexte()||{}:{}}catch(e){c={contexte:'contexte illisible'}}
  var installee=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
  var t={version:version(),ecran:c.ecran||'accueil',contexte:[sup,c.contexte].filter(Boolean).join(' | '),
   appareil:navigator.userAgent.slice(0,250)+' | '+innerWidth+' × '+innerHeight+', densité '+(window.devicePixelRatio||1)+' | installée : '+(installee?'oui':'non'),
   erreurs:(Array.isArray(j)?j:[]).slice(-3).map(function(x){return x.d+', '+x.p+' : '+x.t}).join(' | ')};
  for(var k in MAX)t[k]=String(t[k]).replace(/\u0000/g,'').slice(0,MAX[k]);return t;
 }
 var CSS=':host{all:initial}*{box-sizing:border-box}'+
  '.f{position:fixed;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:rgba(10,12,25,.72);display:flex;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font:16px/1.45 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif;color:var(--t);-webkit-tap-highlight-color:transparent}'+
  '.c{margin:auto;width:100%;max-width:560px;background:var(--f);border:1px solid var(--l);border-radius:20px;padding:18px;text-align:left}'+
  '.h{display:flex;align-items:flex-start;gap:10px}h2{font-size:22px;line-height:1.2;margin:8px 0 0;flex:1}h3{font-size:16px;margin:18px 0 8px}p{margin:8px 0}'+
  'button,.a{font:inherit;font-weight:700;min-height:46px;border-radius:12px;border:2px solid var(--l);background:transparent;color:inherit;padding:9px 16px;cursor:pointer;touch-action:manipulation;text-decoration:none;display:inline-block}'+
  '.x{min-width:46px;padding:6px}.ch{display:grid;gap:8px}.ch button{text-align:left;width:100%;font-weight:600}.ch button[aria-pressed=true]{border-color:var(--p);box-shadow:inset 0 0 0 1px var(--p);background:var(--s)}'+
  '.ch button[aria-pressed=true]::after{content:"✓";float:right;font-weight:800}'+
  '.p{background:var(--p);border-color:var(--p);color:var(--pt)}button:disabled{opacity:.6}button:focus-visible,.a:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--p);outline-offset:2px}'+
  'textarea{display:block;width:100%;font:inherit;color:inherit;background:var(--s);border:2px solid var(--l);border-radius:12px;padding:10px 12px;resize:vertical;-webkit-user-select:text;user-select:text}'+
  '.r{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.n{font-size:14px;opacity:.85}.m{min-height:22px;font-weight:600}.ko{color:var(--e)}details{margin-top:12px;font-size:14px}summary{cursor:pointer;padding:8px 0}dl{margin:0}dt{font-weight:700;margin-top:6px}dd{margin:0;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}[hidden]{display:none!important}';
 var $=function(s){return R&&R.querySelector(s)};
 function mot(t,ko){var m=$('.m');if(m){m.textContent=t;m.className='m'+(ko?' ko':'')}}
 function brouillon(){var b=lire('.bug',{});return{t:b.t||'',m:b.m||''}}
 function noter(o){var b=brouillon();for(var k in o)b[k]=o[k];ecrire('.bug',b)}
 function ouvrir(o){
  o=o||{};fermer();avant=document.activeElement;averti='';tech=technique(o.contexte);if(o.type)noter({t:o.type});
  var b=brouillon(),k=C.couleurs,types=[['marche','Quelque chose ne marche pas'],['affichage','L’affichage est mauvais'],['contenu',C.contenu],['idee','Une idée d’amélioration']];
  hote=document.createElement('div');hote.id='signaler';hote.style.cssText='position:fixed;inset:0;z-index:9990';R=hote.attachShadow({mode:'open'});
  var dk=document.documentElement.classList.contains('dark');
  var v='--f:'+(k.fond||(dk?'#151b2e':'#fff'))+';--t:'+(k.texte||(dk?'#f4f7fb':'#172033'))+';--l:'+(k.ligne||(dk?'#46516b':'#cbd5e1'))+';--p:'+(k.principal||'#4f46e5')+';--pt:'+(k.surPrincipal||'#fff')+';--s:'+(k.champ||(dk?'#0f1528':'#f1f5f9'))+';--e:'+(k.erreur||(dk?'#fda4a4':'#b91c1c'));
  R.innerHTML='<style>'+CSS+'</style><div class="f" style="'+esc(v)+'"><div class="c" role="dialog" aria-modal="true" aria-labelledby="ti"><div class="h"><h2 id="ti" tabindex="-1" style="outline:0">Signaler un bug</h2><button class="x" data-a="x" aria-label="Fermer">✕</button></div><div id="z">'+
   (heberge()?'<p>Décris le problème en quelques mots, sans compte à créer. '+esc(C.nom)+' ajoute les informations techniques.</p><h3 id="qt">De quoi s’agit-il ?</h3><div class="ch" role="group" aria-labelledby="qt">'+
    types.map(function(x){return'<button data-t="'+x[0]+'" aria-pressed="'+(b.t===x[0])+'">'+esc(x[1])+'</button>'}).join('')+
    '</div><h3><label for="d">Ton message</label></h3><p id="ai">Ce que tu faisais, ce que tu attendais, ce que tu as vu. '+esc(C.aide||'N’indique ni nom ni information personnelle.')+'</p><textarea id="d" rows="5" maxlength="3000" aria-describedby="ai">'+esc(b.m)+'</textarea>'+
    '<div class="r"><button class="p" data-a="e">Envoyer</button><button data-a="c" hidden>Copier le message</button></div><p class="m" role="status"></p>'
   :'<p>Cette version ne peut pas envoyer de message. Passe par l’appli en ligne.</p><div class="r"><a class="a p" target="_blank" rel="noopener" href="'+esc(C.lien)+'#bug">Ouvrir l’appli en ligne</a></div>')+
   '<details><summary>Informations techniques jointes</summary><dl>'+Object.keys(NOMS).filter(function(x){return tech[x]}).map(function(x){return'<dt>'+NOMS[x]+'</dt><dd>'+esc(tech[x])+'</dd>'}).join('')+'</dl></details>'+
   (heberge()?'<p class="n">Ton message n’est pas public. Il sert seulement à corriger et améliorer l’appli.'+(C.note?' '+esc(C.note):'')+'</p>':'')+'</div></div></div>';
  // les raccourcis clavier et les gestes de l'appli ne doivent pas réagir à ce qui se passe dans le formulaire
  hote.addEventListener('keydown',clavier);['keyup','keypress','pointerdown','pointerup','click','touchstart','touchend'].forEach(function(n){hote.addEventListener(n,function(e){e.stopPropagation()})});
  R.addEventListener('click',clic);R.addEventListener('input',function(e){if(e.target.id==='d'){averti='';noter({m:e.target.value})}});
  document.body.appendChild(hote);$('#ti').focus({preventScroll:true});
 }
 function fermer(){if(!hote)return;hote.remove();hote=R=null;if(location.hash==='#bug')history.replaceState(null,'',location.pathname+location.search);try{avant&&avant.focus({preventScroll:true})}catch(e){}avant=null}
 function clavier(e){
  e.stopPropagation();if(e.key==='Escape'){e.preventDefault();return fermer()}
  if(e.key!=='Tab')return;var l=[].filter.call(R.querySelectorAll('button,a,textarea,summary'),function(x){return!x.hidden&&!x.disabled}),a=R.activeElement,i=l.indexOf(a);
  if(e.shiftKey&&i<=0){e.preventDefault();l[l.length-1].focus()}else if(!e.shiftKey&&i===l.length-1){e.preventDefault();l[0].focus()}
 }
 function clic(e){
  var b=e.target.closest('button');if(!b){if(e.target.className==='f'&&!brouillon().m)fermer();return}
  if(b.dataset.t){noter({t:b.dataset.t});[].forEach.call(R.querySelectorAll('[data-t]'),function(x){x.setAttribute('aria-pressed',x===b)});return mot('')}
  if(b.dataset.a==='x')fermer();if(b.dataset.a==='e')envoyer();if(b.dataset.a==='c')copier();
 }
 function copier(){
  var x=$('#d').value+'\n\n'+C.nom+'\n'+Object.keys(NOMS).filter(function(k){return tech[k]}).map(function(k){return NOMS[k]+' : '+tech[k]}).join('\n'),non=function(){mot('Copie refusée par le navigateur.',1)};
  try{navigator.clipboard.writeText(x).then(function(){mot('Message copié.')},non)}catch(e){non()}
 }
 async function envoyer(){
  if(envoi)return;var t=brouillon().t,m=$('#d').value.trim();
  if(!t){mot('Choisis d’abord le type de problème.',1);return $('[data-t]').focus()}
  if(m.length<10){mot('Décris le problème en quelques mots (10 caractères au moins).',1);return $('#d').focus()}
  var alerte='';try{alerte=C.verifier?C.verifier(m)||'':''}catch(e){}
  if(alerte&&averti!==m){averti=m;return mot(alerte,1)}
  envoi=true;var moi=hote,b=$('[data-a=e]'),stop=new AbortController(),mn=setTimeout(function(){stop.abort()},15000),code=0,corps={appli:C.appli,type:t,message:m.replace(/\u0000/g,'')};
  for(var k in tech)corps[k]=tech[k];b.disabled=true;b.textContent='Envoi…';mot('');
  try{code=(await fetch(URL_,{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',apikey:CLE,Prefer:'return=minimal'},body:JSON.stringify(corps)})).status}catch(e){}
  clearTimeout(mn);envoi=false;
  if(code===201){ecrire('.bug',null);ecrire('.err',null)}
  if(hote!==moi)return;
  if(code===201){$('#z').innerHTML='<p role="status"><b>Merci, ton signalement est envoyé.</b></p><p>Il sera étudié, et l’appli corrigée si besoin.</p><div class="r"><button class="p" data-a="x">Fermer</button></div>';return $('#z button').focus()}
  b.disabled=false;b.textContent='Envoyer';$('[data-a=c]').hidden=false;
  mot(code===429?'Trop de signalements ont été envoyés récemment. Réessaie dans une heure : ton message est gardé ici.':code?'Le service ne répond pas correctement. Réessaie plus tard : ton message est gardé ici.':'Pas de connexion au service. Vérifie internet, puis réessaie : ton message est gardé ici.',1);
 }
 function regler(o){for(var k in o)C[k]=o[k]}
 var adresse=function(){if(location.hash==='#bug'&&!hote&&!C.sansAdresse)ouvrir()};
 window.addEventListener('load',adresse);window.addEventListener('hashchange',adresse);
 return{regler:regler,ouvrir:ouvrir,fermer:fermer};
})();
/* Classline : aucune donnée d'élève n'est jointe. « discret » : le texte des erreurs n'est jamais gardé (il pourrait citer un nom),
   seulement leur type et leur emplacement dans le code. */
Signaler.regler({appli:'classline',nom:'Classline',lien:'https://titou-prog.github.io/suivi-classe/',contenu:'Un résultat est faux (compteur, rapport, note…)',discret:true,
 aide:'N’écris jamais le nom d’un élève ni d’information personnelle.',note:'Aucune donnée d’élève n’est jointe.',sansAdresse:!/\/(index\.html)?$/.test(location.pathname),
 couleurs:{fond:'var(--card,#fff)',texte:'var(--text,#172033)',ligne:'var(--line,#cbd5e1)',principal:'#4f46e5',champ:'var(--bg,#f5f7fb)',erreur:'var(--bad,#dc2626)'}});
/* dernier outil ouvert (nom de la page seulement) */
if(!/\/(index\.html)?$/.test(location.pathname))try{localStorage.setItem('classline.page',location.pathname.split('/').pop())}catch(e){}
