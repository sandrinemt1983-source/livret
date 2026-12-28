// Livret 2027 : version installée. Les notes restent sur l'appareil (IndexedDB) ;
// si Sandrine le demande, une copie va dans l'espace privé de l'appli sur son Google Drive.
(()=>{'use strict';
const NOM='livret-2027',CLIENT='130103167388-vqgosfbrtv75i4nv74e3n9pagltv0lhf.apps.googleusercontent.com',PORTEE='https://www.googleapis.com/auth/drive.appdata',FICH='https://www.googleapis.com/auth/drive.file',NW='Mon livret, widget.txt',AVC='livret-av';
const js=x=>JSON.parse(JSON.stringify(x)),lit=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},ecr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
// ---- stockage
let dbp=null;
const base=()=>dbp??=new Promise((ok,ko)=>{const r=indexedDB.open(NOM,1);r.onupgradeneeded=()=>r.result.createObjectStore('docs');r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;ko(r.error)}});
const T=new Map(),snaps=new Map(),abo=new Set();
const charge=async()=>{const d=await base();await new Promise((ok,ko)=>{const r=d.transaction('docs').objectStore('docs').openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return ok();T.set(c.key,c.value);photo(c.key);c.continue()};r.onerror=()=>ko(r.error)})};
const photo=k=>{const v=T.get(k),d=js(v.d);snaps.set(k,{id:k,data:()=>d,metadata:{fromCache:false,hasPendingWrites:false}})};
const garde=ks=>base().then(d=>new Promise((ok,ko)=>{const t=d.transaction('docs','readwrite'),s=t.objectStore('docs');for(const k of ks)s.put(T.get(k),k);t.oncomplete=()=>ok();t.onerror=t.onabort=()=>ko(t.error)}));
const annonce=()=>{const q={metadata:{fromCache:false,hasPendingWrites:false},docs:[...snaps.values()]};for(const f of abo)f(q)};
const canal='BroadcastChannel'in window?new BroadcastChannel(NOM):null;
if(canal)canal.onmessage=async()=>{await charge();annonce()};
// Chaque champ garde l'heure de sa dernière modification : le plus récent gagne, champ par champ.
// Dans les listes, chaque ligne a aussi son heure (négative si la ligne a été supprimée) : deux appareils réunissent leurs lignes.
const lst=v=>{const l=Array.isArray(v)?v:v&&Array.isArray(v.it)?v.it:null;return l&&l.every(z=>z&&typeof z==='object'&&typeof z.id==='string')?l:null};
const J=JSON.stringify,vide=v=>v===undefined||v===''||!!lst(v)&&!lst(v).length;
function reunit(a,b,ia,ib,bNeuf){const A=new Map(lst(a).map(z=>[z.id,z])),B=new Map(lst(b).map(z=>[z.id,z])),m={},g=new Map();
 for(const id of new Set([...A.keys(),...B.keys(),...Object.keys(ia),...Object.keys(ib)])){const x=A.get(id),y=B.get(id),ta=ia[id]??(x?0:null),tb=ib[id]??(y?0:null),pa=Math.abs(ta??-1),pb=Math.abs(tb??-1);
  const pB=ta===null?true:tb===null?false:pb!==pa?pb>pa:!x!==!y?!!y:x&&y&&bNeuf!==0?bNeuf>0:J(y??0)>J(x??0),t=pB?tb:ta,z=pB?y:x;if(t)m[id]=t;if(z&&!(t<0))g.set(id,z)}
 const prB=bNeuf>0||bNeuf===0&&J(b)>J(a),[p,q]=prB?[B,A]:[A,B],it=[...new Set([...p.keys(),...q.keys()])].filter(id=>g.has(id)).map(id=>g.get(id));
 return[Array.isArray(prB?b:a)?it:{...(prB?a:b),...(prB?b:a),it},m]}
function fusion(k,d,t,li={}){const a=T.get(k)||{d:{},t:{}};let ch=false;for(const f in d){const n=t[f]||0,o=f in a.t?a.t[f]:-1;
  if(o>=0&&lst(d[f])&&lst(a.d[f])&&Array.isArray(d[f])===Array.isArray(a.d[f])){const ia=a.i?.[f]||{},[v,m]=reunit(a.d[f],d[f],ia,li[f]||{},Math.sign(n-o)),x=Math.max(n,o),tr=q=>J(Object.entries(q).sort());if(J(v)===J(a.d[f])&&tr(m)===tr(ia)&&x===o)continue;a.d[f]=v;(a.i??={})[f]=m;a.t[f]=x;ch=true;continue}
  if(n<o)continue;const x=J(d[f]),y=J(a.d[f]);if(n===o&&(x===y||x<y))continue;a.d[f]=d[f];a.t[f]=n;if(li[f])(a.i??={})[f]=li[f];ch=true}if(ch){T.set(k,a);photo(k)}return ch}
// Écriture sur cet appareil : remplace le champ et note quelles lignes ont changé ou disparu
function pose(k,d){const a=T.get(k)||{d:{},t:{}};for(const f in d){const n=Math.max(Date.now(),(a.t[f]||0)+1),N=lst(d[f]);if(N){const O=new Map((lst(a.d[f])||[]).map(z=>[z.id,J(z)])),m={...a.i?.[f]};for(const z of N){if(O.get(z.id)!==J(z))m[z.id]=n;O.delete(z.id)}for(const id of O.keys())m[id]=-n;(a.i??={})[f]=m}a.d[f]=d[f];a.t[f]=n}T.set(k,a);photo(k)}
// Reprise d'une sauvegarde : complète ce qui manque, n'efface et ne remplace rien
function complete(k,d){const a=T.get(k)||{d:{},t:{}};let ch=false;for(const f in d){const v=d[f],w=a.d[f];if(vide(v))continue;const L=lst(v),W=lst(w);
  if(L&&W){const sig=z=>{const{id,...r}=z;return f==='cp_ar'&&r.d?r.d+'|'+(r.f||''):J(r)},vu=new Set(W.map(sig)),su=a.i?.[f]||{},pl=L.filter(z=>!W.some(y=>y.id===z.id)&&!vu.has(sig(z))&&!(su[z.id]<0));if(!pl.length)continue;const it=[...W,...pl],n=Math.max(Date.now(),(a.t[f]||0)+1);a.d[f]=Array.isArray(w)?it:{...v,...w,it};const m=(a.i??={})[f]={...su};for(const z of pl)m[z.id]=n;a.t[f]=n;ch=true}
  else if(vide(w)){a.d[f]=v;a.t[f]=f in a.t?Date.now():1;ch=true}}if(ch){T.set(k,a);photo(k)}return ch}
async function ecrit(k,d){d=js(d);const a=T.get(k),n={};for(const f in d)if(!a||J(a.d[f])!==J(d[f]))n[f]=d[f];if(!Object.keys(n).length&&a)return;pose(k,n);await garde([k]);canal?.postMessage(1);setTimeout(annonce);prevoit();if(k.startsWith('m-'))viteW()}
async function integre(docs,reprise){const ks=[];for(const k in docs){if(!/^[\w.-]{1,80}$/.test(k)||k==='__proto__')continue;const x=docs[k];if(!x||typeof x!=='object')continue;if(reprise?complete(k,x):x.d&&x.t&&fusion(k,x.d,x.t,x.i))ks.push(k)}if(ks.length){await garde(ks);canal?.postMessage(1);annonce()}return ks.length}
const pret=charge().then(()=>navigator.storage?.persist?.().catch(()=>{})).then(()=>true);
const db={collection:()=>({doc:k=>({set:d=>ecrit(k,d),update:d=>ecrit(k,d)}),onSnapshot(f){abo.add(f);pret.then(annonce);return()=>abo.delete(f)}})};
// ---- images de l'avatar : jamais dans le site, elles arrivent avec la sauvegarde
const adr=n=>new URL(`av/${n}.webp`,document.baseURI).href;
let avp=null,avn=0;
const baseAv=()=>avp??=new Promise((ok,ko)=>{const r=indexedDB.open(NOM+'-av',1);r.onupgradeneeded=()=>r.result.createObjectStore('av');r.onsuccess=()=>ok(r.result);r.onerror=()=>{avp=null;ko(r.error)}});
const copieAv=o=>baseAv().then(d=>new Promise((ok,ko)=>{const t=d.transaction('av','readwrite');for(const k in o)t.objectStore('av').put(o[k],k);t.oncomplete=ok;t.onerror=t.onabort=()=>ko(t.error)}));
const relisAv=()=>baseAv().then(d=>new Promise((ok,ko)=>{const o={},r=d.transaction('av').objectStore('av').openCursor();r.onsuccess=()=>{const c=r.result;if(!c)return ok(o);o[c.key]=c.value;c.continue()};r.onerror=()=>ko(r.error)}));
async function veilleAv(){const c=await lisAv(),b=await relisAv().catch(()=>({})),m={},n={};for(const k in b)if(!c[k])m[k]=b[k];for(const k in c)if(!b[k])n[k]=c[k];if(Object.keys(m).length)await rangeAv(m,1);if(Object.keys(n).length)await copieAv(n).catch(()=>{});avn=Object.keys({...b,...c}).length;return Object.keys(m).length}
async function rangeAv(av,deja){if(!av||!window.caches)return 0;const c=await caches.open(AVC);let n=0;for(const k in av)if(/^[a-z]{2,20}$/.test(k)&&/^data:image\/(webp|png);base64,/.test(av[k])){const[h,b]=av[k].split(','),o=Uint8Array.from(atob(b),x=>x.charCodeAt(0));await c.put(adr(k),new Response(o,{headers:{'Content-Type':h.slice(5,-7)}}));n++}if(n&&!deja){await copieAv(await lisAv()).catch(()=>{});avn=Math.max(avn,n)}return n}
const versURL=b=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>ko(r.error);r.readAsDataURL(b)});
async function lisAv(){const o={};if(!window.caches)return o;const c=await caches.open(AVC);for(const q of await c.keys()){const n=q.url.match(/av\/([a-z]+)\.webp$/)?.[1],r=await c.match(q);if(n&&r)o[n]=await versURL(await r.blob())}return o}
// ---- sauvegarde et reprise
function telecharge(nom,data){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'})),a=document.createElement('a');a.href=u;a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
async function reprend(txt){let o;try{o=JSON.parse(txt)}catch{throw Error("Ce fichier n'est pas une sauvegarde du livret.")}
 if(o?.app!==NOM||!o.docs||typeof o.docs!=='object')throw Error("Ce fichier n'est pas une sauvegarde du livret.");
 const n=await integre(o.docs,true),v=await rangeAv(o.av);if(v){ecr('livret-av-envoi',0)}if(n||v)prevoit();return{n,v}}
async function copie(){const docs={};for(const[k,v]of T)docs[k]=v.d;return JSON.stringify({app:NOM,v:1,at:Date.now(),docs,av:await lisAv()})}
// ---- Google Drive, dossier privé de l'appli
let jeton=null,gis=null,tmr=null,enc=false,etat='';
const TK='livret-gtok',G='livret-g',W='livret-wg',val=()=>{jeton??=lit(TK);return!!jeton&&Date.now()<jeton.exp-6e4&&(!lit(W)?.on||!!jeton.f)};let ecW=null;
const gdispo=()=>location.protocol==='https:'&&location.hostname.endsWith('.github.io');
const charGis=()=>window.google?.accounts?.oauth2?Promise.resolve():gis??=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>ok();s.onerror=()=>{gis=null;s.remove();ko(Error('Google ne répond pas. Vérifie ta connexion internet.'))};document.head.append(s)});
const demande=()=>val()?Promise.resolve():charGis().then(()=>new Promise((ok,ko)=>{const g=google.accounts.oauth2;g.initTokenClient({client_id:CLIENT,scope:lit(W)?.on?PORTEE+' '+FICH:PORTEE,callback:r=>{if(r.error)return ko(Error('Google a refusé la connexion.'));if(!g.hasGrantedAllScopes(r,PORTEE))return ko(Error("Coche l'accès aux données de l'application, puis recommence."));const f=g.hasGrantedAllScopes(r,FICH);if(lit(W)?.on&&!f)return ko(Error("Pour le widget, coche aussi l'accès aux fichiers créés par l'application, puis recommence."));jeton={t:r.access_token,f,exp:Date.now()+(r.expires_in||3600)*1e3};ecr(TK,jeton);ok()},error_callback:e=>ko(Error(e?.type==='popup_closed'?'Connexion annulée.':'La fenêtre de Google est bloquée. Autorise les fenêtres pour ce site.'))}).requestAccessToken({prompt:lit(G)?.ok&&(!lit(W)?.on||lit(W).vu)?'':'consent'})}));
async function api(u,o={}){const r=await fetch(u,{...o,headers:{Authorization:'Bearer '+jeton.t,...o.headers}});if(r.status===401){jeton=null;localStorage.removeItem(TK);throw Error('La connexion à Google a expiré. Touche de nouveau « Synchroniser ».')}if(!r.ok)throw Error(`Google a refusé la demande (${r.status}).`);return r}
const DRV='https://www.googleapis.com/drive/v3/files',UPL='https://www.googleapis.com/upload/drive/v3/files';
const moi=()=>{let d=lit('livret-app');if(!d){d=Math.random().toString(36).slice(2,10);ecr('livret-app',d)}return`livret-${d}.json`};
// Petit fichier visible du Drive, lu par le widget : seulement ce que la page fournit (tâches et rendez-vous)
const cherW=async()=>((await(await api(`${DRV}?${new URLSearchParams({q:`name='${NW}' and trashed=false`,fields:'files(id)',orderBy:'modifiedTime desc',pageSize:'5'})}`)).json()).files||[])[0]?.id;
// Un envoi à la fois. Une coche part après 2 s, ou tout de suite si l'application passe en arrière-plan.
let fileW=Promise.resolve(),tmW=null;const envoieW=()=>fileW=fileW.catch(()=>{}).then(poseW),videW=()=>{clearTimeout(tmW);tmW=null;if(lit(W)?.on&&val())envoieW().catch(()=>{})},viteW=()=>{if(!lit(W)?.on||!val())return;clearTimeout(tmW);tmW=setTimeout(videW,2e3)};
async function poseW(){const w=lit(W);if(!w?.on||!ecW||!jeton?.f)return;const t=ecW(),h=await hache(t);if(w.h===h&&w.vu)return;
 const va=id=>{const c=JSON.stringify(id?{}:{name:NW,mimeType:'text/plain'}),b='livret'+Math.random().toString(36).slice(2);return api(`${UPL}${id?'/'+id:''}?uploadType=multipart&fields=id,trashed`,{method:id?'PATCH':'POST',keepalive:true,headers:{'Content-Type':'multipart/related; boundary='+b},body:`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${c}\r\n--${b}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${t}\r\n--${b}--`}).then(x=>x.json())};
 let o=null;if(w.id)o=await va(w.id).catch(e=>{if(/\((404|403)\)/.test(e.message))return null;throw e});if(!o?.id||o.trashed)o=await va(await cherW());
 if(lit(W)?.on)ecr(W,{on:1,vu:1,h,id:o.id,le:Date.now()})}
async function envoie(id,nom,txt){const r=await api(`${UPL}${id?'/'+id:''}?uploadType=resumable&fields=id`,{method:id?'PATCH':'POST',headers:{'Content-Type':'application/json','X-Upload-Content-Type':'application/json'},body:JSON.stringify(id?{}:{name:nom,parents:['appDataFolder']})}),u=r.headers.get('Location');if(!u)throw Error("L'envoi vers Google a échoué.");const p=await fetch(u,{method:'PUT',headers:{'Content-Type':'application/json'},body:txt});if(!p.ok)throw Error("L'envoi vers Google a échoué.")}
async function synchro(auto){if(enc||auto&&!val())return;enc=true;etat='Synchronisation en cours…';dis();
 try{await pret;await demande();const g=lit(G,{}),vu=g.vu||{},q=new URLSearchParams({spaces:'appDataFolder',q:"name contains 'livret' and trashed=false",fields:'files(id,name,modifiedTime)',pageSize:'100'}),l=(await(await api(`${DRV}?${q}`)).json()).files||[],f=l.filter(x=>/^livret-[a-z0-9]+\.json$/.test(x.name)&&x.name!=='livret-av.json');
  for(const x of f)if(x.name!==moi()&&vu[x.name]!==x.modifiedTime){const o=await(await api(`${DRV}/${x.id}?alt=media`)).json();if(o?.app===NOM&&o.docs)await integre(o.docs);vu[x.name]=x.modifiedTime}
  const av=l.find(x=>x.name==='livret-av.json'),ici=await lisAv();
  if(Object.keys(ici).length){if(!av||lit('livret-av-envoi')===0)await envoie(av?.id,'livret-av.json',JSON.stringify(ici))}else if(av&&await rangeAv(await(await api(`${DRV}/${av.id}?alt=media`)).json()))surAvF();
  ecr('livret-av-envoi',1);
  const docs=Object.fromEntries([...T].sort((a,b)=>a[0]<b[0]?-1:1)),txt=JSON.stringify({app:NOM,docs}),h=await hache(txt);
  if(h!==g.h||!f.some(x=>x.name===moi()))await envoie(f.find(x=>x.name===moi())?.id,moi(),txt);
  ecr(G,{ok:1,vu,h,le:Date.now()});await envoieW();etat=''}
 catch(e){etat=e?.message&&!/fetch|network|load failed/i.test(e.message)?e.message:'Pas de connexion. Tes notes restent sur cet appareil.'}
 enc=false;dis()}
const hache=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(x=>x.toString(16).padStart(2,'0')).join('');
function prevoit(){if(!lit(G)?.ok)return;clearTimeout(tmr);tmr=setTimeout(()=>synchro(true),45e3)}
let dis=()=>{},surAvF=()=>{};const avPret=veilleAv().catch(()=>0).then(n=>{if(n)surAvF();else dis()});
addEventListener('online',prevoit);
// La connexion à Google dure une heure : à la réouverture, elle se refait au premier bouton touché, comme dans l'agenda
let essai=0;const repr=()=>Date.now()-essai>3e6&&!enc&&gdispo()&&navigator.onLine&&lit(G)?.ok&&!val()&&Date.now()-(lit(G).le||0)>9e5;
if(lit(G)?.ok&&!val()&&gdispo()&&navigator.onLine)charGis().catch(()=>{});
document.addEventListener('click',e=>{if(repr()&&window.google?.accounts?.oauth2&&(e.target.closest?.('nav [data-a]')||lit(W)?.on&&e.target.matches?.('main input[type=checkbox]:not(#apwg)'))){essai=Date.now();synchro(false)}});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(tmr||tmW)setTimeout(videW)}else if(lit(G)?.ok&&!val()&&gdispo()&&navigator.onLine)charGis().catch(()=>{});if(!document.hidden&&lit(G)?.ok&&Date.now()-(lit(G).le||0)>12e4)synchro(true)});
// ---- écriture au stylet vers texte : lecture par l'appareil si possible, sinon par le service de Google, seulement sur demande
function lignes(tr){const b=tr.filter(s=>s.length).map(s=>{const x=s.map(p=>p[0]),y=s.map(p=>p[1]);return{s,x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)}}).sort((a,b)=>a.y0+a.y1-b.y0-b.y1),L=[];
 for(const z of b){const c=(z.y0+z.y1)/2,l=L.find(l=>c>l.y0-10&&c<l.y1+10&&z.y1-z.y0<(l.y1-l.y0)*3+50);if(l){l.i.push(z);l.y0=Math.min(l.y0,z.y0);l.y1=Math.max(l.y1,z.y1)}else L.push({i:[z],y0:z.y0,y1:z.y1})}
 L.sort((a,b)=>a.y0-b.y0);const M=[];for(const l of L){const p=M.at(-1);if(p&&l.y1-l.y0<14&&l.y0-p.y1<30){p.i.push(...l.i);p.y1=Math.max(p.y1,l.y1)}else M.push(l)}for(const l of M)l.i.sort((a,b)=>a.x0-b.x0);return M}
async function lire(tr,signal){const L=lignes(tr);if(!L.length)return'';let r=null;
 if('createHandwritingRecognizer'in navigator)try{const n=await navigator.createHandwritingRecognizer({languages:['fr']});r=[];for(const l of L){const d=n.startDrawing({recognitionType:'text',inputType:'stylus'});let t=0;for(const z of l.i){const s=new HandwritingStroke();for(const p of z.s)s.addPoint({x:p[0],y:p[1],t:t+=8});t+=100;d.addStroke(s)}r.push((await d.getPrediction())?.[0]?.text||'');d.clear()}n.finish?.()}catch{r=null}
 if(r?.some(Boolean))return r.filter(Boolean).join('\n');
 if(!navigator.onLine)throw{code:'hors_ligne'};r=[];
 for(const l of L){let t=0;const ink=l.i.map(z=>{const o=[[],[],[]];for(const p of z.s){o[0].push(Math.round(p[0]));o[1].push(Math.round(p[1]));o[2].push(t+=8)}t+=100;return o}),q=await fetch('https://inputtools.google.com/request?ime=handwriting&app=mobilesearch&cs=1&oe=UTF-8',{method:'POST',signal,referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({options:'enable_pre_space',requests:[{writing_guide:{writing_area_width:1000,writing_area_height:1414},ink,language:'fr'}]})}),j=q.ok&&await q.json();if(!j||j[0]!=='SUCCESS')throw{code:'lecture'};r.push((j[1]?.[0]?.[1]?.[0]||'').trim())}
 return r.filter(Boolean).join('\n')||'[?]'}
const sample=async(_,o)=>{try{return{text:await lire(o.traits||[],o.signal)}}catch(e){throw e?.name==='AbortError'?{code:'cancelled'}:e}};sample.limits=async()=>({images:true});
const caps={db:()=>pret.then(()=>db),user:()=>({id:async()=>'appareil'}),sample:()=>sample,downloads:()=>({save:async o=>telecharge(o.filename,o.data)})};
window.claude={use:async n=>caps[n]?caps[n]():null};
window.livretApp={
 etat(){const g=lit(G);return{enc,etat,w:lit(W),ok:!!g?.ok,le:g?.le,g:gdispo(),n:T.size,av:avn}},surAv(f){surAvF=f},avPret,
 surEtat(f){dis=f},surWidget(f){ecW=f},widget(on){if(on){ecr(W,{on:1});return synchro(false)}const ok=val();ecr(W,{});dis();if(ok)cherW().then(id=>id&&api(`${DRV}/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"trashed":true}'})).catch(()=>{})},synchro:()=>synchro(false),reprend,
 async sauve(){telecharge(`livret-2027-sauvegarde-${new Date().toLocaleDateString('sv')}.json`,await copie())},
 delie(){const t=jeton?.t;jeton=null;clearTimeout(tmr);for(const k of[TK,G,W])localStorage.removeItem(k);etat='';dis();return t}};
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
if(lit(G)?.ok)pret.then(()=>synchro(true));
})();
