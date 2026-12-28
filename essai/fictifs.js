/* Élèves inventés, pour l'essai uniquement */
window.Fictifs={async remplir(){const id=()=>crypto.randomUUID(),t=Date.now(),J=864e5;
const N={'5e Mozart (fictive)':['Alba TESTARD','Basile DÉMO','Capucine ESSAI','Dorian FICTIF','Elsa MODÈLE','Félix EXEMPLE'],'4e Ravel (fictive)':['Gaspard TESTARD','Héloïse DÉMO','Isaac ESSAI','Jade FICTIF','Kenzo MODÈLE','Louise EXEMPLE']};
const B=[['bonus','🙋',"Participe à l'oral"],['bonus','🤝','Aide un camarade'],['bonus','🎵','Très bon travail'],['bonus','✅','Matériel prêt'],['malus','🗣️','Parle sans lever la main'],['malus','📵','Téléphone sorti'],['malus','🎒','Oubli de matériel'],['malus','💬','Bavardage']].map(([type,emoji,label])=>({id:id(),type,emoji,label}));
const classes=Object.entries(N).map(([name,l])=>({id:id(),name,students:l.map(name=>({id:id(),name,photo:''}))})),events=[];
classes.forEach((c,i)=>c.students.forEach((s,j)=>{for(let k=0;k<(j%3)+1;k++){const b=B[(i+j*2+k*3)%8];events.push({id:id(),studentId:s.id,classId:c.id,behaviorId:b.id,type:b.type,label:b.label,emoji:b.emoji,date:new Date(t-(k+1)*3*J-j*36e5).toISOString()})}}));
const d={classes,behaviors:B,events,alerts:[],theme:'automatic'};Coffre.lock(d);
await new Promise((ok,ko)=>{const r=CoffreDB.open('suivi-classe-db',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onerror=()=>ko(r.error);r.onsuccess=()=>{const x=r.result.transaction('kv','readwrite');x.objectStore('kv').put(d,'data');x.oncomplete=ok;x.onerror=()=>ko(x.error)}});
CoffreLS.setItem('sc_tools',JSON.stringify({bm:true,edt:true,cdt:true,report:false,alarm:false,trace:true,qcm:true,correc:true,sono:false}))}};
