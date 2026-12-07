/* © 2026 Tristan Zanchi. Tous droits réservés. Voir LICENCE.txt */
/* Alarmes de cours (outil « alarm » de Classline) — chargé par toutes les pages de l'appli.
   S'appuie sur l'emploi du temps (module Progression : iCal Pronote ou emploi du temps type).
   Par défaut : 25 min après le début du cours (changement d'activité) et 5 min avant la fin (devoirs, clôture).
   On peut ajouter des alarmes régulières (tous les jours de cours) ou ponctuelles (aujourd'hui seulement).
   Limite d'iOS : les alarmes ne sonnent que si Classline est ouverte à l'écran (l'iPad ne fait rien tourner en arrière-plan). */
(function(){
 'use strict';
 var KEY='sc_alarms',FIRED='sc_alarms_fired';
 var DEF=[{id:'d25',label:'Changement d’activité',ref:'start',min:25,repeat:'always',cls:'',on:true,builtin:true},
          {id:'d5',label:'Devoirs et clôture de la séance',ref:'end',min:5,repeat:'always',cls:'',on:true,builtin:true}];
 function pad(n){return String(n).padStart(2,'0');}
 function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
 function toMin(t){var p=String(t||'').split(':');return (+p[0])*60+(+p[1]||0);}
 function fmt(m){m=Math.round(m);return Math.floor(m/60)+'h'+pad(m%60);}
 function cfg(){var c=null;try{c=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
  if(!c||typeof c!=='object')c={};if(!Array.isArray(c.rules))c.rules=DEF.map(function(r){return Object.assign({},r);});
  if(c.sound===undefined)c.sound=true;if(c.wake===undefined)c.wake=true;
  var today=ymd(new Date());c.rules=c.rules.filter(function(r){return r.repeat!=='once'||!r.date||r.date>=today;});return c;}
 function save(c){try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}}
 function enabled(){return !!(window.SCTools&&SCTools.on('alarm'));}

 /* ---- emploi du temps (même logique que Progression) ---- */
 var conf=null,confAt=0;
 function loadConf(){return new Promise(function(res){var r;try{r=indexedDB.open('progression-classe-db');}catch(e){return res(null);}
  r.onupgradeneeded=function(){try{r.transaction.abort();}catch(_){}res(null);};
  r.onsuccess=function(){var db=r.result;if(!db.objectStoreNames.contains('kv')){db.close();return res(null);}
   try{var q=db.transaction('kv','readonly').objectStore('kv').get('data');q.onsuccess=function(){db.close();res(q.result&&q.result.config||null);};q.onerror=function(){db.close();res(null);};}catch(e){db.close();res(null);}};
  r.onerror=function(){res(null);};});}
 async function getConf(){if(!conf||Date.now()-confAt>5*60000){conf=await loadConf();confAt=Date.now();}return conf;}
 function weekKey(date){var d=new Date(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()));var day=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-day);var y=d.getUTCFullYear();var w=Math.ceil(((d-Date.UTC(y,0,1))/864e5+1)/7);return{key:y+'-W'+pad(w),w:w};}
 function weekType(c,s){var p=s.split('-').map(Number),d=new Date(p[0],p[1]-1,p[2]),k=weekKey(d);if(c.weekMap&&c.weekMap[k.key])return c.weekMap[k.key];var m=d.getMonth();if(m===7||(m===6&&d.getDate()>4))return 'F';return k.w%2===0?'Q1':'Q2';}
 function cls(c,id){return (c.classes||[]).find(function(x){return x.id===id;});}
 function slots(c,s){if(!c)return[];var p=s.split('-').map(Number),wd=new Date(p[0],p[1]-1,p[2]).getDay();if(wd===0||wd===6)return[];
  var wt=weekType(c,s),off=wt==='F'||(c.feries||[]).indexOf(s)>=0,out=[],ics=c.ics||{};
  (c.etabs||[]).forEach(function(e){var x=ics[e.id];
   if(x&&Array.isArray(x.events)&&x.from&&s>=x.from&&s<=x.to){x.events.forEach(function(v){if(v.d===s&&!v.x&&cls(c,v.c))out.push({id:'ics~'+s+'~'+v.s+'~'+v.c,start:v.s,end:v.e,classId:v.c});});}
   else if(!off){(c.slots||[]).forEach(function(x){var k=cls(c,x.classId);if(k&&k.etab===e.id&&x.day===wd&&(x.weeks==='all'||x.weeks===wt))out.push({id:x.id,start:x.start,end:x.end,classId:x.classId});});}});
  return out.sort(function(a,b){return toMin(a.start)-toMin(b.start);});}

 /* ---- calcul des alarmes du jour ---- */
 function todayAlarms(c,C){var t=ymd(new Date()),l=slots(C,t),out=[];
  c.rules.forEach(function(r){if(!r.on)return;if(r.repeat==='once'&&r.date!==t)return;
   if(r.ref==='time'){if(r.time)out.push({key:t+'|'+r.id+'|time',at:toMin(r.time),label:r.label,cls:'',rule:r});return;}
   l.forEach(function(s){if(r.cls&&r.cls!==s.classId)return;if(r.slot&&r.slot!==s.id)return;
    var at=r.ref==='end'?toMin(s.end)-(+r.min||0):toMin(s.start)+(+r.min||0);
    if(at<toMin(s.start)||at>toMin(s.end))return;
    var k=cls(C,s.classId);out.push({key:t+'|'+r.id+'|'+s.id,at:at,label:r.label,cls:k?k.label||k.name:'',start:s.start,end:s.end,rule:r});});});
  return out.sort(function(a,b){return a.at-b.at;});}
 function fired(){var f={};try{f=JSON.parse(localStorage.getItem(FIRED)||'{}')||{};}catch(e){}var t=ymd(new Date());Object.keys(f).forEach(function(k){if(k.slice(0,10)!==t)delete f[k];});return f;}
 function markFired(k){var f=fired();f[k]=Date.now();try{localStorage.setItem(FIRED,JSON.stringify(f));}catch(e){}}

 /* ---- son (élément audio : fonctionne même avec le mode silencieux de l'iPad, après un premier toucher) ---- */
 var audio=null,unlocked=false;
 function wav(){var R=22050,notes=[[1046.5,0,.35],[784,.38,.35],[1046.5,.76,.6]],len=Math.ceil(R*1.5),b=new Int16Array(len);
  notes.forEach(function(n){var s0=Math.floor(n[1]*R),s1=Math.min(len,s0+Math.floor(n[2]*R));for(var i=s0;i<s1;i++){var t=(i-s0)/R,env=Math.min(1,t*40)*Math.exp(-t*4);b[i]+=Math.round(9000*env*(Math.sin(2*Math.PI*n[0]*t)+.4*Math.sin(4*Math.PI*n[0]*t)));}});
  var buf=new ArrayBuffer(44+len*2),v=new DataView(buf);function w(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
  w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
  for(var i=0;i<len;i++)v.setInt16(44+i*2,b[i],true);var bin='',u=new Uint8Array(buf);for(var j=0;j<u.length;j+=0x8000)bin+=String.fromCharCode.apply(null,u.subarray(j,j+0x8000));return 'data:audio/wav;base64,'+btoa(bin);}
 /* Déverrouillage : on joue un son SILENCIEUX au premier toucher (exigence de l'iPad), puis on met la vraie sonnerie sur le même élément. */
 var chime=null;
 function silentWav(){var R=8000,len=800,buf=new ArrayBuffer(44+len*2),v=new DataView(buf);function w(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
  w(0,'RIFF');v.setUint32(4,36+len*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,R*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*2,true);
  var bin='',u=new Uint8Array(buf);for(var j=0;j<u.length;j++)bin+=String.fromCharCode(u[j]);return 'data:audio/wav;base64,'+btoa(bin);}
 function getAudio(){if(!audio){audio=new Audio(silentWav());audio.preload='auto';}return audio;}
 /* Pages caméra (Correction de copies, QCM en direct) : sur iPad, jouer un son par un élément audio coupe la caméra
    (piste « muette », image noire). On n'y déverrouille donc pas le son : l'alarme s'y affiche sans sonner. */
 function camPage(){return !!window.SC_CAMERA_PAGE;}
 function unlock(){if(unlocked||camPage()||!enabled()||!cfg().sound)return;var a=getAudio();try{a.volume=0;}catch(e){}var p=a.play();
  var ok=function(){try{a.pause();a.currentTime=0;}catch(e){}unlocked=true;};if(p&&p.then)p.then(ok).catch(function(){});else ok();}
 ['pointerdown','touchend','keydown'].forEach(function(ev){document.addEventListener(ev,unlock,{passive:true,capture:true});});
 function ring(times){if(camPage())return;var a=getAudio(),n=0;if(!chime)chime=wav();if(a.src!==chime){a.src=chime;try{a.load();}catch(e){}}try{a.volume=1;}catch(e){}function one(){try{a.currentTime=0;var p=a.play();if(p&&p.catch)p.catch(function(){});}catch(e){}if(++n<times)setTimeout(one,1700);}one();}

 /* ---- affichage ---- */
 function show(al){var old=document.getElementById('scAlarm');if(old)old.remove();
  var d=document.createElement('div');d.id='scAlarm';d.style.cssText='position:fixed;inset:0;z-index:2147483640;background:rgba(15,23,42,.72);display:flex;align-items:center;justify-content:center;padding:16px;font-family:-apple-system,system-ui,sans-serif';
  d.innerHTML='<div style="background:#fff;color:#0f172a;border-radius:22px;max-width:520px;width:100%;padding:26px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4)"><div style="font-size:64px;line-height:1">⏰</div><div style="font-size:28px;font-weight:900;margin:10px 0 4px">'+esc(al.label||'Alarme')+'</div><div style="font-size:18px;color:#475569">'+(al.cls?esc(al.cls)+' · ':'')+fmt(al.at)+(al.end?' · fin du cours à '+fmt(toMin(al.end)):'')+'</div><button id="scAlarmOk" style="margin-top:20px;font-size:20px;font-weight:800;padding:14px 34px;border-radius:14px;border:0;background:#4f46e5;color:#fff">OK</button></div>';
  document.body.appendChild(d);d.querySelector('#scAlarmOk').onclick=function(){d.remove();};setTimeout(function(){if(d.isConnected)d.remove();},90000);}
 function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

 /* ---- écran allumé pendant les cours ---- */
 var lock=null;async function wake(on){try{if(on&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',function(){lock=null;});}else if(!on&&lock){lock.release();lock=null;}}catch(e){}}

 /* ---- boucle ---- */
 var last=null;
 async function tick(){if(!enabled()){wake(false);return;}var c=cfg(),C=await getConf();if(!C)return;
  var n=new Date(),m=n.getHours()*60+n.getMinutes()+n.getSeconds()/60,list=todayAlarms(c,C),f=fired();
  for(var i=0;i<list.length;i++){var a=list[i];if(f[a.key])continue;if(m>=a.at&&m<a.at+1.5){markFired(a.key);last=a;if(c.sound)ring(3);show(a);break;}if(m>=a.at+1.5)markFired(a.key);}
  var inCourse=slots(C,ymd(n)).some(function(s){return m>=toMin(s.start)-5&&m<=toMin(s.end);});wake(c.wake&&inCourse&&document.visibilityState==='visible');}
 setInterval(tick,10000);setTimeout(tick,1500);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')tick();});

 async function next(){var c=cfg(),C=await getConf();if(!C)return null;var n=new Date(),m=n.getHours()*60+n.getMinutes();return todayAlarms(c,C).find(function(a){return a.at>=m;})||null;}
 async function current(){var C=await getConf();if(!C)return null;var n=new Date(),m=n.getHours()*60+n.getMinutes();var s=slots(C,ymd(n)).find(function(x){return m>=toMin(x.start)-10&&m<toMin(x.end);});if(!s)return null;var k=cls(C,s.classId);return {slot:s,label:k?k.label||k.name:''};}
 async function classes(){var C=await getConf();return C?(C.classes||[]).map(function(k){return {id:k.id,label:k.label||k.name};}):[];}
 window.SCAlarms={cfg:cfg,save:save,next:next,current:current,classes:classes,today:async function(){var C=await getConf();return C?todayAlarms(cfg(),C):[];},test:function(){var c=cfg();if(c.sound)ring(1);show({label:'Test de l’alarme',at:new Date().getHours()*60+new Date().getMinutes(),cls:''});},fmt:fmt,ymd:ymd,reload:function(){conf=null;}};
})();
