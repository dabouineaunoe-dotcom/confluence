const IC=__ICONS__;
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const LS={get(k,d){try{const v=localStorage.getItem('kw.'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('kw.'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('kw.'+k)}catch(e){}}};
const coll=new Intl.Collator('fr',{numeric:true,sensitivity:'base'});
const fmtD=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric'});
const fmtDT=new Intl.DateTimeFormat('fr-FR',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const uid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return d.getFullYear()+'.'+String(d.getMonth()+1).padStart(2,'0')+'.'+String(d.getDate()).padStart(2,'0')};
const todayFr=()=>new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
function ago(iso){if(!iso)return '';const d=new Date(iso),s=(Date.now()-d)/1000;if(isNaN(s))return '';if(s<60)return "à l'instant";if(s<3600)return 'il y a '+Math.floor(s/60)+' min';if(s<86400)return 'il y a '+Math.floor(s/3600)+' h';if(s<86400*7){const n=Math.floor(s/86400);return 'il y a '+n+' j'}return fmtD.format(d)}
const PAL=['#006ca3','#c07229','#5689b6','#cb511c','#2f7d6d','#7a5aa6','#4b4b4b','#b0398a'];
const hcol=s=>{let h=0;for(const c of String(s||'?'))h=(h*31+c.charCodeAt(0))>>>0;return PAL[h%PAL.length]};
const ini=s=>String(s||'?').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'?';
const TYPES={page:['Page','file-text'],live_doc:['Live doc','file-text'],blogpost:['Article de blog','book-open'],folder:['Dossier','folder'],whiteboard:['Tableau blanc','presentation'],database:['Base de données','database'],embed:['Lien intégré','link']};
const STATUSES=[['','Aucun statut','grey'],['Brouillon','Brouillon','grey'],['En cours','En cours','blue'],['En revue','En revue','yellow'],['Validé','Validé','green'],['Résolu','Résolu','green'],['Obsolète','Obsolète','red']];
const stCol=s=>(STATUSES.find(x=>x[0]===s)||[0,0,'blue'])[2];
const CF='https://kirving.atlassian.net/wiki';

/* ---------- templates ---------- */
const T=(h,rows)=>`<div class="tw2"><table><tbody>${rows.map(r=>`<tr><th>${r[0]}</th><td>${r[1]||'<br>'}</td></tr>`).join('')}</tbody></table></div>`;
const TPL=[
 {id:'blank',ic:'file-text',name:'Page vierge',desc:'Partez de zéro.',title:'',html:'<p><br></p>'},
 {id:'cr',ic:'users',name:'Compte rendu de réunion',desc:'Point hebdo, comité projet, échange client.',title:()=>today()+' - Point hebdo ',html:()=>T(0,[['Date',`<span class="dt" contenteditable="false">${todayFr()}</span>`],['Heure','10h00 - 10h30'],['Participants',''],['Type de réunion','Réunion de suivi hebdomadaire'],['Ressources','']])+'<h2>Ordre du jour</h2><ol><li><br></li></ol><h2>Notes</h2><p><br></p><h2>Décisions</h2><div class="tw2"><table><thead><tr><th>Décision</th><th>Porteur</th><th>Échéance</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table></div><h2>Actions</h2><ul class="tasks"><li><br></li></ul>'},
 {id:'ticket',ic:'layers',name:'Fiche ticket',desc:'Format Kirving : contexte, analyse, solution, déploiement.',title:'Ticket #',html:()=>T(0,[['Nom','Ticket '],['Date',`<span class="dt" contenteditable="false">${todayFr()}</span>`],['État','<span class="lz lz-blue" contenteditable="false">EN COURS D\'ANALYSE</span>'],['Rédacteur(s)',''],['Application','VPLM'],['Version','2025'],['Impact','Faible'],['Client(s)',''],['Tickets liés','']])+'<h2>Description et contexte</h2><p><br></p><h2>Analyse</h2><p><br></p><h2>Solution proposée</h2><p><br></p><div class="panel warn"><div><p><strong>Points d\'attention :</strong> </p></div></div><h2>Déploiement</h2><ul class="tasks"><li>Scripts AUPL à déposer</li><li>Paramétrage SE Manager</li><li>Tests en recette</li><li>Mise en production</li></ul>'},
 {id:'kb',ic:'lightbulb',name:'Article base de connaissance',desc:'Problème, cause, solution — pour le support.',title:'[KB - Audros/VPLM] ',html:'<div class="panel info"><div><p><strong>Résumé :</strong> </p></div></div><h2>Problème</h2><p><br></p><h2>Contexte</h2><ul><li>Version : </li><li>Client : </li><li>Module : </li></ul><h2>Cause</h2><p><br></p><h2>Solution</h2><ol><li><br></li></ol><h2>Pour aller plus loin</h2><p><br></p>'},
 {id:'client',ic:'users',name:'Fiche client',desc:'Identité, contacts, environnement technique.',title:'Fiche client - ',html:()=>T(0,[['Société',''],['Secteur',''],['Localisation',''],['Version VPLM',''],['Hébergement',''],['Contrat TMA','']])+'<h2>Contacts</h2><div class="tw2"><table><thead><tr><th>Nom</th><th>Rôle</th><th>Email</th><th>Téléphone</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td><td><br></td></tr></tbody></table></div><h2>Environnement technique</h2><p><br></p><h2>Historique</h2><ul><li><br></li></ul>'},
 {id:'training',ic:'book-open',name:'Formation',desc:'Objectifs, programme, supports, évaluation.',title:()=>today().slice(0,7).replace('.','-')+' - Formation ',html:'<h2>Objectifs</h2><ul><li><br></li></ul><h2>Public</h2><p><br></p><h2>Programme</h2><ol><li><br></li></ol><h2>Supports</h2><p><br></p><h2>Évaluation</h2><p><br></p>'},
 {id:'spec',ic:'code',name:'Documentation technique',desc:'Contexte, besoin, solution, tests.',title:'',html:'<div class="tocm" contenteditable="false"><b>Sommaire</b></div><h2>Contexte</h2><p><br></p><h2>Besoin</h2><p><br></p><h2>Solution technique</h2><p><br></p><pre><code>// code</code></pre><h2>Tests</h2><ul class="tasks"><li><br></li></ul><h2>Déploiement</h2><p><br></p>'},
 {id:'decision',ic:'circle-check',name:'Décision',desc:'Options, recommandation, décision prise.',title:'Décision : ',html:()=>T(0,[['Statut','<span class="lz lz-yellow" contenteditable="false">EN COURS</span>'],['Impact','Moyen'],['Décideur',''],['Date d\'échéance','']])+'<h2>Contexte</h2><p><br></p><h2>Options envisagées</h2><div class="tw2"><table><thead><tr><th>Option</th><th>Avantages</th><th>Inconvénients</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table></div><h2>Décision</h2><p><br></p>'}
];
const tv=v=>typeof v==='function'?v():v;

/* ---------- state ---------- */
const ST={seed:{spaces:[],nodes:[]},over:{pages:{},spaces:{},comments:{}},all:{},spaces:{},kids:{},vis:{},route:{v:'home'},me:{id:'local',name:'Vous'},mode:'',canWrite:true,user:null,db:null,names:{},open:LS.get('open',{}),draft:null,q:'',sq:{q:'',sp:'',ty:''},star:LS.get('star',[]),recent:LS.get('recent',[]),cur:''};

function rebuild(){
  const N={};
  for(const n of ST.seed.nodes)N[n.id]=n;
  for(const [id,o] of Object.entries(ST.over.pages))N[id]=Object.assign({},N[id]||{},o);
  const S={};
  for(const s of ST.seed.spaces)S[s.key]=s;
  for(const [k,s] of Object.entries(ST.over.spaces))S[k]=Object.assign({},S[k]||{},s);
  for(const k in S)if(S[k].deleted)delete S[k];
  const vis={},memo={};
  const ok=id=>{if(id in memo)return memo[id];memo[id]=false;const n=N[id];let r=!!n&&!n.deleted&&!!S[n.space];if(r&&n.parent&&N[n.parent]&&!N[n.parent].home)r=ok(n.parent);return memo[id]=r};
  const kids={};
  for(const id in N){if(!ok(id))continue;const n=N[id];if(n.home)continue;vis[id]=1;const p=(n.parent&&N[n.parent]&&!N[n.parent].home)?n.parent:'sp:'+n.space;(kids[p]=kids[p]||[]).push(id)}
  for(const k in kids)kids[k].sort((a,b)=>{const A=N[a],B=N[b];const fa=A.type==='folder'?0:1,fb=B.type==='folder'?0:1;return (A.pos??1e9)-(B.pos??1e9)||fa-fb||coll.compare(A.title||'',B.title||'')});
  ST.all=N;ST.spaces=S;ST.kids=kids;ST.vis=vis;ST.idx=null;classify();
}
const node=id=>ST.vis[id]?ST.all[id]:null;
const spaceOf=k=>ST.spaces[k];
const sidOf=k=>String(k).replace(/[^A-Za-z0-9]/g,'');
const spaceBySid=sid=>Object.values(ST.spaces).find(s=>sidOf(s.key)===sid);
function path(id){const out=[];let n=ST.all[id],g=0;while(n&&n.parent&&g++<40){const p=ST.all[n.parent];if(!p||p.home)break;out.unshift(p);n=p}return out}
function descCount(id){let c=0;for(const k of ST.kids[id]||[]){c++;c+=descCount(k)}return c}
const author=n=>(n.editorId&&ST.names[n.editorId])||(n.authorId&&ST.names[n.authorId])||n.author||(n.editorId===ST.me.id||n.authorId===ST.me.id?ST.me.name:'')||'Kirving';
const textOf=h=>{const d=document.createElement('div');d.innerHTML=DP(h||'');return d.textContent||''};

/* ---------- sanitize ---------- */
const PURE={FORBID_TAGS:['style','form','input','button','select','textarea','option','iframe','object','embed','script'],FORBID_ATTR:['style','color','bgcolor','onerror','onclick'],ADD_ATTR:['contenteditable','data-done','target'],ALLOW_DATA_ATTR:true};
const DP=h=>window.DOMPurify?DOMPurify.sanitize(h,PURE):new DOMParser().parseFromString(h,'text/html').body.textContent.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

/* ---------- backend ---------- */
async function initBackend(){
  const cl=window.claude;
  if(cl&&cl.use){
    let db=null,user=null;
    try{[db,user]=await Promise.all([cl.use('db'),cl.use('user')])}catch(e){}
    if(db){
      ST.db=db;ST.user=user;ST.mode='db';
      if(user){try{ST.me.id=(await user.id())||'anon';const p=await user.me();ST.me.name=(p&&p.name)||'Vous';const cw=await user.can('data.write');ST.canWrite=cw!==false}catch(e){}}
      const pend={pages:1,spaces:1,comments:1};
      const tm=setTimeout(()=>toast("Données partagées injoignables pour l'instant — affichage du contenu importé."),10000);
      for(const col of Object.keys(pend)){
        db.collection(col).onSnapshot(snap=>{
          const m={};for(const d of snap.docs)m[d.id]=d.data();ST.over[col]=m;
          if(!snap.metadata.fromCache){delete pend[col];if(!Object.keys(pend).length)clearTimeout(tm)}
          refresh(col);
        },e=>{clearTimeout(tm);if(e&&e.code==='revoked'){ST.canWrite=false}console.warn(e)});
      }
      meLine();return;
    }
  }
  ST.mode='local';
  for(const col of ['pages','spaces','comments'])ST.over[col]=LS.get('over.'+col,{});
  rebuild();meLine();render();
}
function meLine(){$('#me').innerHTML=`<span class="dot ${ST.mode==='db'?'':'off'}"></span><span>${esc(ST.me.name)} · ${ST.mode==='db'?'synchronisé avec l\'équipe':'enregistré sur cet appareil'}</span>`}
let rT=0;
function refresh(col){clearTimeout(rT);rT=setTimeout(()=>{rebuild();if(ST.route.v==='edit'){sidebar();return}const y=$('#view').scrollTop;render(true);$('#view').scrollTop=y},60)}
async function put(col,id,data){
  if(!ST.canWrite){toast("Vous n'avez pas les droits d'écriture sur ce wiki.");throw new Error('ro')}
  ST.over[col]=Object.assign({},ST.over[col],{[id]:data});
  if(ST.mode==='db'){
    try{await ST.db.collection(col).doc(id).set(data)}
    catch(e){
      if(e&&e.code==='unavailable'){await new Promise(r=>setTimeout(r,800+Math.random()*800));try{await ST.db.collection(col).doc(id).set(data);return}catch(e2){e=e2}}
      const m={invalid_argument:'Document trop volumineux ou droits insuffisants.',quota_exceeded:'Stockage plein : supprimez des éléments de la corbeille.',resource_exhausted:'Trop de requêtes, réessayez dans un instant.'}[e&&e.code]||"L'enregistrement a échoué.";
      toast(m);throw e;
    }
  }else{LS.set('over.'+col,ST.over[col])}
  rebuild();
}
async function drop(col,id){
  const o=Object.assign({},ST.over[col]);delete o[id];ST.over[col]=o;
  if(ST.mode==='db'){try{await ST.db.collection(col).doc(id).delete()}catch(e){toast('Suppression impossible.')}}else LS.set('over.'+col,o);
  rebuild();
}
async function versionsOf(id){
  if(ST.mode==='db'){try{const s=await ST.db.collection('versions').where('page','==',id).get();return s.docs.map(d=>({id:d.id,...d.data()}))}catch(e){return []}}
  const all=LS.get('over.versions',{});return Object.entries(all).filter(([k,v])=>v.page===id).map(([k,v])=>({id:k,...v}));
}
async function saveVersion(v){
  const id=v.page+'_'+v.v;
  if(JSON.stringify(v).length>250000)return;
  if(ST.mode==='db'){try{await ST.db.collection('versions').doc(id).set(v)}catch(e){}}
  else{const all=LS.get('over.versions',{});all[id]=v;LS.set('over.versions',all)}
}
async function resolveNames(){
  if(!ST.user||!ST.user.profiles)return;
  const ids=new Set();
  for(const id in ST.over.pages){const p=ST.over.pages[id];if(p.editorId)ids.add(p.editorId);if(p.authorId)ids.add(p.authorId)}
  for(const c of Object.values(ST.over.comments))if(c.by)ids.add(c.by);
  const miss=[...ids].filter(i=>!(i in ST.names));if(!miss.length)return;
  try{const ps=await ST.user.profiles(miss);let ch=0;for(const i of miss){ST.names[i]=(ps&&ps[i]&&ps[i].name)||'';if(ST.names[i])ch=1}if(ch&&ST.route.v!=='edit')render(true)}catch(e){for(const i of miss)ST.names[i]=''}
}

