/* © 2026 Tristan Zanchi. Tous droits réservés. Voir LICENCE.txt */
/* Thème clair / sombre / auto commun à toutes les pages de Classline.
   Choisi dans Réglages › Thème (ou avec 🌓 dans Progression) ; chaque page pose la classe « dark » sur <html>.
   Les pages faites avec Tailwind (<html class="tw">) reçoivent en plus les couleurs sombres ci-dessous. */
(function(){
 'use strict';
 var KEY='sc_theme',H=document.documentElement,mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
 function get(){try{var v=localStorage.getItem(KEY);return v==='dark'||v==='light'||v==='automatic'?v:null;}catch(e){return null;}}
 function isDark(v){v=v||get()||'automatic';return v==='dark'||(v==='automatic'&&!!mq&&mq.matches);}
 function apply(v){H.classList.toggle('dark',isDark(get()||v));}
 function set(v){try{localStorage.setItem(KEY,v);}catch(e){}H.classList.toggle('dark',isDark(v));}
 window.SCTheme={get:get,set:set,apply:apply,isDark:isDark};
 if(H.classList.contains('tw')){
  var P='html.dark.tw ',css='',
   r=function(sel,decl){css+=sel.split(',').map(function(s){return P+s;}).join(',')+'{'+decl+'}';},
   map=function(prop,o){for(var k in o)r(k.split(' ').map(function(c){return '.'+c.replace(/[\/:]/g,'\\$&');}).join(','),prop+':'+o[k]);};
  css+='html.dark.tw{color-scheme:dark;--bg:#0b1020;--card:#151b2e;--text:#f4f7fb;--muted:#a8b0c0;--line:#2a3247;background:#0b1020}';
  r('.border,.border-b,.border-t,.border-l,.border-r,.border-2','border-color:#2a3247');
  map('background-color',{'bg-white':'#151b2e','bg-slate-50':'#10162a','bg-slate-100':'#222a40','bg-slate-200':'#2f3950','bg-slate-800':'#3a4560','bg-slate-100/95':'rgba(11,16,32,.95)','bg-white/95':'rgba(21,27,46,.96)',
   'bg-indigo-50':'#1c2148','bg-indigo-100':'#2a2f66','bg-blue-50':'#14263f','bg-amber-50':'#2d230f','bg-amber-100':'#45340f','bg-green-100 bg-emerald-100':'#143a26','bg-red-50':'#34181c','bg-red-100 bg-rose-100':'#4a1d24'});
  map('color',{'text-slate-800':'#f4f7fb','text-slate-700':'#dbe2ec','text-slate-600':'#c3cbd8','text-slate-500':'#a8b0c0','text-indigo-700 text-indigo-800 text-indigo-900':'#b4bcff',
   'text-red-600 text-red-700 text-red-800 text-rose-600 text-rose-700':'#fda4a4','text-green-700 text-green-800 text-emerald-700':'#86efac','text-amber-700 text-amber-800 text-amber-900':'#fcd34d'});
  map('border-color',{'border-transparent':'transparent','border-slate-100 border-slate-200':'#2a3247','border-slate-300':'#46516b','border-indigo-200':'#3d4690','border-blue-200':'#28507f','border-amber-200 border-amber-300':'#6b5116','border-amber-400 border-amber-500':'#d97706',
   'border-red-200 border-red-300':'#7f2d35','border-red-400':'#f87171','border-indigo-500 border-indigo-600':'#818cf8','border-emerald-500 border-emerald-600':'#10b981','border-rose-500 border-rose-600':'#f43f5e'});
  r('body.bg-slate-100','background-color:#0b1020');
  r('.from-indigo-50','background-image:none;background-color:#1c2148');
  r('.hover\\:bg-slate-50:hover','background-color:#1b2238');
  r('.inp,.stepper button,.stepper input','background-color:#0f1528;color:#f4f7fb;border-color:#46516b');
  r('.btn:not(.pri):not(.ok):not(.warn):not(.dang):not(.btn-blue):not(.btn-red):not(.btn-green):not(.btn-amber):not(.btn-ghost)','background-color:#1d2540;color:#f4f7fb;border-color:#46516b');
  r('.btn.warn','background-color:#3a2410;color:#fdba74;border-color:#9a5518');
  r('.btn.dang','background-color:#2a171d;color:#fda4a4;border-color:#7f2d35');
  r('.btn-ghost','color:#f4f7fb');r('.lbl','color:#c3cbd8');r('.tab','color:#a8b0c0');r('.tab.tab-on','background-color:#2a2f66;color:#c7cdff');
  r('.card-svg','background-color:#fff;border-radius:6px'); /* cartes des élèves : toujours noir sur blanc */
  r('.card,.panel','background-color:#151b2e;border-color:#2a3247;box-shadow:none');
  r('.sheet','background-color:#0f1426');
  r('table.notes td,table.notes th','border-color:#2a3247');r('table.notes tbody tr:nth-child(even)','background-color:#1a2136');
  r('#pair','background-color:#0b1020');r('#pair .pbar','background-color:#151b2e;border-color:#2a3247');r('#pair .pimg','background-color:#10162a');
  r('#pair .pt span,#pair .ptip,#pair h3,#pair .ptog','color:#a8b0c0');
  var st=document.createElement('style');st.textContent='@media screen{'+css+'}';document.head.appendChild(st);
 }
 apply();
 if(mq){var f=function(){apply();};mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f);}
 window.addEventListener('storage',function(e){if(e.key===KEY)apply();});
 window.addEventListener('pageshow',function(){apply();});
})();
