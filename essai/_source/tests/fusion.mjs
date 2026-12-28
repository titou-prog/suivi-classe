// moteur : datation + fusion, essais aléatoires
import {readFileSync} from 'fs';
const s=readFileSync(new URL('../coffre.js',import.meta.url),'utf8');
const a=s.indexOf('/* ---------- Datation'),b=s.indexOf('C.dater=dater');
const M=new Function("const C={},SEP='\\u0001';"+s.slice(a,b)+";return{dater,fusion,egal,canon}")();
const R=v=>({v,h:{},d:{},m:0});let ko=0;const ck=(c,m)=>{if(!c){ko++;console.log('KO',m)}};
const base=()=>({classes:[{id:'c1',name:'5e',students:[{id:'a',name:'Ana',photo:''},{id:'b',name:'Bo',photo:''}]}],events:[{id:'e1',s:'a'}],feries:['x'],o:{}});
const mod=(r,t,f)=>{const v=JSON.parse(JSON.stringify(r.v));f(v);return M.dater(r,v,t)};
const deux=(x,y)=>{const p=M.fusion(x,y,true),q=M.fusion(y,x,false);ck(M.canon(p.v)===M.canon(q.v)&&M.canon([p.h,p.d])===M.canon([q.h,q.d]),'symétrie');return p};
let A=R(base()),B=R(base());
let r=deux(mod(A,5,v=>v.events.push({id:'e2',s:'a'})),mod(B,9,v=>v.events.push({id:'e3',s:'b'})));ck(r.v.events.length===3,'malus des deux côtés');
r=deux(mod(A,5,v=>v.classes[0].students[0].photo='P'),mod(B,9,v=>v.classes[0].students[0].name='Anna'));ck(r.v.classes[0].students[0].photo==='P'&&r.v.classes[0].students[0].name==='Anna','champs différents');
r=deux(mod(A,5,v=>v.classes[0].students[0].name='X'),mod(B,9,v=>v.classes[0].students[0].name='Y'));ck(r.v.classes[0].students[0].name==='Y','plus récent');
r=deux(mod(A,5,v=>v.events=[]),B);ck(r.v.events.length===0,'suppression transmise');
r=deux(mod(A,5,v=>v.classes[0].students.splice(0,1)),mod(B,9,v=>v.classes[0].students[0].name='Z'));ck(r.v.classes[0].students.length===2,'modifié après suppression : gardé');
r=deux(mod(A,9,v=>v.classes=[]),mod(B,5,v=>v.classes[0].students[0].name='Z'));ck(r.v.classes.length===0,'supprimé après modification');
{let x=mod(A,5,v=>v.events=[]);x=mod(x,7,v=>v.events.push({id:'e1',s:'a'}));r=deux(x,B);ck(r.v.events.length===1,'supprimé puis recréé')}
// aléatoire : convergence de 3 appareils, sans perte d'ajout
let g=1;const al=n=>{g=(g*1103515245+12345)&0x7fffffff;return g%n};
for(let n=0;n<3000;n++){let D=[R(base()),R(base()),R(base())],t=1,id=0,vivants=new Set(['e1']);
 for(let k=0;k<14;k++){t++;const i=al(3);const op=al(6);
  if(op===0){const j=al(3);if(i!==j){const p=deux(D[i],D[j]);D[i]=p;D[j]=JSON.parse(JSON.stringify(p))}}
  else if(op===1){const x=D[i].v.events;if(x.length){const e=x[al(x.length)].id;vivants.delete(e);D[i]=mod(D[i],t,v=>v.events=v.events.filter(z=>z.id!==e))}}
  else if(op===2)D[i]=mod(D[i],t,v=>v.o['k'+al(3)]=t);
  else if(op===3)D[i]=mod(D[i],t,v=>v.events.reverse());
  else{const e='n'+(++id);vivants.add(e);D[i]=mod(D[i],t,v=>v.events.push({id:e,s:'a'}))}}
 for(const[i,j]of[[0,1],[1,2],[0,1],[0,2]]){const p=deux(D[i],D[j]);D[i]=p;D[j]=p}
 ck(D.every(x=>M.egal(x.v,D[0].v)),'convergence '+n);const E=new Set(D[0].v.events.map(e=>e.id));ck(E.size===vivants.size&&[...vivants].every(e=>E.has(e)),'contenu '+n+' '+[...E]+' / '+[...vivants]);if(ko>5)break}
console.log(ko?'ÉCHECS '+ko:'TOUT PASSE');
