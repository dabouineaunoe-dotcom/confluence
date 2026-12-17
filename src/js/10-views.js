/* ---------- classification : types de contenu, clients, séries ---------- */
Object.assign(ST,{kind:{},cli:{},clients:{},ex:LS.get('ex',null)||{sp:'Kirving',path:[]},sel:{},cf:{},cq:{},top:null});
const COLL={
 kb:{t:'Base de connaissance',s:'Problèmes connus et solutions Audros / VPLM',ic:'lightbulb',u:['article','articles']},
 ticket:{t:'Tickets',s:'Analyses, développements et fiches de tickets',ic:'ticket',u:['ticket','tickets']},
 reunion:{t:'Réunions',s:'Points hebdo, comités et comptes rendus',ic:'users',u:['compte rendu','comptes rendus']},
 client:{t:'Clients',s:'Tout ce que le wiki contient sur chaque client',ic:'building-2',u:['client','clients']},
 formation:{t:'Formations',s:'Supports et sessions de formation',ic:'graduation-cap',u:['formation','formations']},
 doc:{t:'Documentation',s:'Guides, procédures et pages de référence',ic:'book-open',u:['document','documents']}
};
const KIC={kb:'lightbulb',ticket:'ticket',reunion:'users',formation:'graduation-cap',client:'building-2'};
const KLB={kb:'Article KB',ticket:'Ticket',reunion:'Réunion',formation:'Formation',client:'Fiche client'};
const RAYC=['#006ca3','#a3561a','#3f6f9a','#b84515','#4b4b4b','#08324c'];
const rcol=s=>{let h=0;for(const c of String(s||'?'))h=(h*31+c.charCodeAt(0))>>>0;return RAYC[h%RAYC.length]};
const isDoc=n=>['page','live_doc','blogpost'].includes(n.type);
const plural=(n,u)=>n+' '+(n>1?u[1]:u[0]);
function kindOf(n){
  if(n.type==='folder')return 'folder';
  if(!isDoc(n))return 'doc';
  if(n.kind)return n.kind;
  const t=norm(n.title),p=' '+path(n.id).map(x=>norm(x.title)).join(' / ')+' ';
  const W=w=>new RegExp('(^|[^a-z])'+w+'([^a-z]|$)');
  if(/^fiche client/.test(t))return 'client';
  if(W('formations?').test(t))return 'formation';
  if(/^\[kb/.test(t))return 'kb';
  if(W('tickets?').test(t)||/^#\d{5,}/.test(t))return 'ticket';
  if(/^\d{4}[.\-]\d{2}[.\-]\d{2}|point hebdo|^point |^cr |compte rendu|coproj|kcafe|workshop|echange|reunion/.test(t))return 'reunion';
  if(/base de connaissance/.test(p)||W('kbs?').test(p))return 'kb';
  if(W('formations?').test(p))return 'formation';
  return 'doc';
}
function classify(){
  const K={},CL={},CI={},ids=Object.keys(ST.vis);
  const ck=s=>norm(s).replace(/[^a-z0-9]+/g,' ').trim();
  const add=(name,o)=>{name=name.trim();const k=ck(name);if(k.length<2)return;const tk=k.split(' ');
    let c=Object.values(CL).find(c=>{const a=c.k.split(' ');return tk.every(x=>a.includes(x))||a.every(x=>tk.includes(x))});
    if(!c)c=CL[k.replace(/ /g,'-')]={id:k.replace(/ /g,'-'),k,name,items:[]};
    else if(k.length<c.k.length){c.k=k;c.name=name}
    Object.assign(c,o)};
  for(const id of ids){const m=/^fiche client\s*[-–:]\s*(.+)$/i.exec(ST.all[id].title||'');if(m)add(m[1],{fiche:id})}
  for(const id of ids){const n=ST.all[id];if(n.type==='folder'&&/referentiels? clients?/.test(norm(n.title)))for(const k of ST.kids[id]||[])if(ST.all[k].type==='folder')add(ST.all[k].title,{folder:k})}
  for(const id of ids){const m=/\(([^()]+?)\s+-\s+[\d\s\/]{6,}\)\s*$/.exec(ST.all[id].title||'');if(m)add(m[1],{})}
  const cl=Object.values(CL),byF={};
  for(const c of cl){const tk=c.k.split(' ');const mk=tk[0].length>=4?tk[0]:c.k;c.re=new RegExp('(^|[^a-z0-9])'+mk.replace(/ /g,'[^a-z0-9]+')+'([^a-z0-9]|$)');if(c.folder)byF[c.folder]=c}
  for(const id of ids){const n=ST.all[id];K[id]=kindOf(n);if(n.type==='folder')continue;
    let c=null;for(const p of path(id))if(byF[p.id])c=byF[p.id];
    if(!c){const t=norm(n.title);c=cl.find(c=>c.re.test(t))}
    if(c){CI[id]=c.id;c.items.push(id)}}
  ST.kind=K;ST.cli=CI;ST.clients=CL;
}
const cliOf=n=>ST.clients[ST.cli[n.id]];
const pathStr=n=>[(spaceOf(n.space)||{}).name,...path(n.id).map(x=>x.title)].filter(Boolean).join(' / ');
const kIcon=n=>n.type==='folder'?'folder':KIC[ST.kind[n.id]]||(TYPES[n.type]||TYPES.page)[1];
function descIds(id,out=[]){for(const k of ST.kids[id]||[]){out.push(k);descIds(k,out)}return out}
function dateOf(n){const t=n.title||'';let m=t.match(/(\d{4})[.\-](\d{2})[.\-](\d{2})/);if(m)return m[1]+'-'+m[2]+'-'+m[3];
  m=t.match(/(\d{2})\/(\d{2})\/(\d{4})/);if(m)return m[3]+'-'+m[2]+'-'+m[1];
  const y=(n.created||n.updated||'').slice(0,4);m=t.match(/(\d{2})\/(\d{2})(?!\d)/);if(m&&y)return y+'-'+m[2]+'-'+m[1];
  return (n.created||n.updated||'').slice(0,10)}
const SER={};
function serie(n){const t=(n.title||'').replace(/\d{4}[.\-]\d{2}[.\-]\d{2}/,'').replace(/\d{2}\/\d{2}(\/\d{4})?/,'').replace(/n°\s*\d+/i,'').replace(/^[\s.\-_:–]+|[\s.\-_:–]+$/g,'').replace(/\s+/g,' ');const k=norm(t);return SER[k]=SER[k]||t}
function shortTitle(n,c){let t=n.title||'Sans titre';
  if(c==='kb')t=t.replace(/^\[KB[^\]]*\]\s*/i,'').replace(/\s*\([^()]+-\s*[\d\s\/]{6,}\)\s*$/,'');
  if(c==='reunion')t=t.replace(/^\d{4}[.\-]\d{2}[.\-]\d{2}[\s_\-–]*/,'');
  return t||n.title}
function idxOf(id){const I=buildIdx();if(!I.m){I.m={};for(const e of I)I.m[e.n.id]=e}return I.m[id]}

/* ---------- briques communes ---------- */
const crumbsHTML=a=>a.map((c,i)=>(i?ic('chevron-right','s'):'')+(c[1]?`<a href="${c[1]}">${esc(c[0])}</a>`:`<span>${esc(c[0])}</span>`)).join('');
function setTop(cr,acts){ST.top={cr,acts:acts||''}}
const barHTML=()=>`<div class="pbar"><div class="crumbs">${crumbsHTML(ST.top.cr)}</div><div class="acts">${ST.top.acts}</div></div>`;
function sidebar(){chrome()}
function openTo(){}
const visible=()=>Object.keys(ST.vis).map(i=>ST.all[i]);
const byUpd=(a,b)=>String(b.updated||'').localeCompare(String(a.updated||''));
const empty=(t,s,b)=>`<div class="empty"><svg class="big" viewBox="0 0 120 120" aria-hidden="true"><rect x="26" y="22" width="60" height="78" rx="8" fill="var(--bg3)"/><rect x="36" y="14" width="60" height="78" rx="8" fill="var(--tint)" stroke="var(--blue2)" stroke-width="2"/><path d="M48 36h36M48 48h36M48 60h22" stroke="var(--blue2)" stroke-width="4" stroke-linecap="round"/><circle cx="92" cy="86" r="14" fill="var(--or)"/><path d="M86 86h12M92 80v12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg><h3>${t}</h3><p>${s}</p>${b||''}</div>`;
function nodeRow(n,extra){const p=path(n.id).map(x=>x.title).slice(-2).join(' / ');
  return `<a class="row" href="#p-${esc(n.id)}"><span class="ri ${n.type==='folder'?'f':''}">${ic(kIcon(n))}</span><span class="rt"><b>${n.emoji?esc(n.emoji)+' ':''}${esc(n.title||'Sans titre')}</b><span>${esc(p||(spaceOf(n.space)||{}).name||'')}${extra?', '+esc(extra):''}</span></span><time datetime="${esc(n.updated||'')}">${esc(ago(n.updated))}</time></a>`}
function nodeCard(n){const t=TYPES[n.type]||TYPES.page;const dc=n.type==='folder'?descCount(n.id):0;const ex=n.type==='folder'?plural(dc,['élément','éléments']):(n.excerpt||'');
  return `<a class="card" href="#p-${esc(n.id)}"><span class="ci ${n.type==='folder'?'f':''}">${ic(kIcon(n))}</span><b>${n.emoji?esc(n.emoji)+' ':''}${esc(n.title||'Sans titre')}</b>${ex?`<p>${esc(ex)}</p>`:''}<span class="meta">${esc(KLB[ST.kind[n.id]]||t[0])}, ${esc(ago(n.updated))}</span></a>`}
function byLine(n){const a=author(n);
  return `<div class="by"><span class="who"><span class="pav" style="background:${hcol(a)}">${esc(ini(a))}</span>${esc(a)}</span>${n.updated?`<span>Modifié ${esc(ago(n.updated))}</span>`:''}${n.status?`<span class="lz lz-${stCol(n.status)}">${esc(n.status.toUpperCase())}</span>`:''}${(n.labels||[]).length?`<span class="lbls">${n.labels.map(l=>`<span class="lbl">${esc(l)}</span>`).join('')}</span>`:''}</div>`}
function peek(n,lite){const st=ST.star.includes(n.id);
  const body=n.type==='folder'?`<div class="rows">${(ST.kids[n.id]||[]).map(i=>nodeRow(ST.all[i])).join('')||'<p class="mut">Dossier vide.</p>'}</div>`:n.html?`<div class="doc">${DP(n.html)}</div>`:`<p class="mut">${esc(n.excerpt||'Cette page est vide.')}</p>`;
  return `<article class="pk"><p class="pkp">${esc(pathStr(n))}</p><h2>${n.emoji?esc(n.emoji)+' ':''}${esc(n.title||'Sans titre')}</h2>${byLine(n)}${lite?'':`<div class="pka"><a class="btn p" href="#p-${esc(n.id)}">${ic('arrow-right','s')}Ouvrir la page</a>${isDoc(n)&&ST.canWrite?`<button class="btn" data-act="edit" data-id="${esc(n.id)}">${ic('pencil','s')}Modifier</button>`:''}<button class="btn ic ${st?'on':''}" data-act="star" data-id="${esc(n.id)}" aria-label="${st?'Retirer des favoris':'Ajouter aux favoris'}">${ic('star')}</button></div>`}${body}</article>`}
const TABS=[['home','house','Accueil'],['explorer','compass','Explorer'],['c-kb','lightbulb','Base de connaissance'],['c-ticket','ticket','Tickets'],['c-reunion','users','Réunions'],['c-client','building-2','Clients'],['c-formation','graduation-cap','Formations'],['starred','star','Favoris'],['trash','trash-2','Corbeille']];
function chrome(){const r=ST.route,k=ST.kind[r.id];
  const cur=r.v==='coll'?'c-'+r.c:r.v==='client'?'c-client':r.v==='space'?'explorer':r.v==='page'?(KLB[k]?'c-'+k:'explorer'):r.v;
  const cnt={starred:ST.star.filter(i=>ST.vis[i]).length,trash:Object.values(ST.over.pages).filter(p=>p.deleted).length};
  $('#tabs').innerHTML=TABS.map(([h,i,l])=>`<a href="#${h}" class="${cur===h?'on':''}"${cur===h?' aria-current="page"':''}>${ic(i,'s')}${l}${cnt[h]?`<span class="n">${cnt[h]}</span>`:''}</a>`).join('');
  const on=$('#tabs .on');on&&on.scrollIntoView({block:'nearest',inline:'nearest'})}

/* ---------- accueil ---------- */
function vHome(){
  const pages=visible().filter(isDoc),rec=[...pages].sort(byUpd);
  const seen=ST.recent.map(node).filter(Boolean).slice(0,5),quick=seen.length?seen:rec.slice(0,5);
  const who=ST.me.name&&ST.me.name!=='Vous'?', '+esc(ST.me.name.split(' ')[0]):'';
  const cnt=c=>c==='client'?Object.keys(ST.clients).length:pages.filter(n=>ST.kind[n.id]===c).length;
  const nums=Object.keys(COLL).map(c=>`<a class="num" href="#c-${c}">${ic(COLL[c].ic)}<b>${cnt(c)}</b><span>${COLL[c].t}</span></a>`).join('');
  const sps=Object.values(ST.spaces).filter(s=>s.type!=='personal');
  let ri=0,loose=[];
  const rays=sps.map(s=>(ST.kids['sp:'+s.key]||[]).map(id=>{const n=ST.all[id];const docs=descIds(id).map(x=>ST.all[x]).filter(isDoc).sort(byUpd);
    if(!docs.length){loose.push(n);return ''}
    const subs=(ST.kids[id]||[]).map(x=>ST.all[x]).filter(x=>(ST.kids[x.id]||[]).length).slice(0,5);
    return `<article class="ray" style="--c:${RAYC[ri++%RAYC.length]}"><a class="rh" href="#explorer" data-act="exgo" data-id="${esc(id)}"><b>${esc(n.title)}</b><span>${plural(docs.length,['page','pages'])}</span></a><ul>${docs.slice(0,3).map(x=>`<li><a href="#p-${esc(x.id)}">${esc(x.title)}</a><time>${esc(ago(x.updated))}</time></li>`).join('')}</ul>${subs.length?`<div class="rsub">${subs.map(x=>`<a href="#explorer" data-act="exgo" data-id="${esc(x.id)}">${esc(x.title)}</a>`).join('')}</div>`:''}</article>`}).join('')).join('');
  const dayLbl=iso=>{const d=new Date(iso),t=new Date();const diff=Math.round((new Date(t.getFullYear(),t.getMonth(),t.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);return diff<=0?"Aujourd'hui":diff===1?'Hier':diff<7?'Cette semaine':diff<31?'Ce mois-ci':'Plus tôt'};
  let lastL='';
  const feed=rec.slice(0,12).map(n=>{const l=dayLbl(n.updated),a=author(n),c=cliOf(n);const h=l!==lastL?`<h3 class="day">${l}</h3>`:'';lastL=l;
    return h+`<a class="act" href="#p-${esc(n.id)}"><span class="pav" style="background:${hcol(a)}">${esc(ini(a))}</span><span class="rt"><b>${esc(n.title||'Sans titre')}</b><span>${esc(a)}, ${esc((KLB[ST.kind[n.id]]||'page').toLowerCase())}${c?' '+esc(c.name):''}</span></span><time>${esc(ago(n.updated))}</time></a>`}).join('');
  const cls=Object.values(ST.clients).sort((a,b)=>b.items.length-a.items.length).slice(0,12);
  const stars=ST.star.map(node).filter(Boolean).slice(0,5);
  return `<section class="hero band"><div class="wrap"><h1>${new Date().getHours()<18?'Bonjour':'Bonsoir'}${who}</h1>
  <button class="omni big" type="button" data-act="pal">${ic('search')}<span>Que cherchez-vous ? Une erreur, un ticket, un client…</span><kbd>Ctrl K</kbd></button>
  <p class="lead">${seen.length?'Reprendre':'Dernières mises à jour'}</p><div class="chips">${quick.map(n=>`<a class="chip" href="#p-${esc(n.id)}">${ic(kIcon(n),'s')}<span>${esc(n.title||'Sans titre')}</span></a>`).join('')}</div></div></section>
  <nav class="nums" aria-label="Collections">${nums}</nav>
  <section class="band"><div class="wrap"><h2 class="sec">Les rayons du wiki<a class="more" href="#explorer">Tout explorer</a></h2><div class="rays">${rays}</div>${loose.length?`<div class="loose">${loose.map(n=>`<a href="#p-${esc(n.id)}">${esc(n.title)}</a>`).join('')}</div>`:''}</div></section>
  <section class="band alt"><div class="wrap grid2"><div><h2 class="sec">Activité récente</h2>${feed||'<p class="mut">Rien pour le moment.</p>'}</div>
  <div class="side"><h2 class="sec">Créer rapidement</h2><div class="qcs">${['cr','ticket','kb','client'].map(i=>{const t=TPL.find(x=>x.id===i);return `<button class="qc" type="button" data-act="newtpl" data-tpl="${i}">${ic(t.ic)}${esc(t.name)}</button>`}).join('')}</div>
  <h2 class="sec">Clients<a class="more" href="#c-client">Tous</a></h2><div class="cchips">${cls.map(c=>`<a class="cchip" href="#k-${c.id}"><span class="av" style="background:${rcol(c.k)}">${esc(ini(c.name))}</span>${esc(c.name)}<em>${c.items.length}</em></a>`).join('')}</div>
  ${stars.length?`<h2 class="sec">Favoris</h2><div class="rows">${stars.map(n=>nodeRow(n)).join('')}</div>`:''}</div></div></section>`;
}
function vStarred(){const s=ST.star.map(node).filter(Boolean);
  return `<section class="band"><div class="wrap"><h2 class="sec">Vos favoris</h2>${s.length?`<div class="cards">${s.map(nodeCard).join('')}</div>`:empty('Aucun favori','Cliquez sur l’étoile d’une page pour l’épingler ici.')}</div></section>`}
function vTemplates(){
  return `<section class="band"><div class="wrap"><h2 class="sec">Modèles Kirving</h2><p class="mut" style="margin:-6px 0 20px">Choisissez un modèle pour démarrer une page déjà structurée.</p><div class="tpls">${TPL.map(t=>`<button class="tpl" data-act="newtpl" data-tpl="${t.id}"><span class="ci">${ic(t.ic)}</span><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`).join('')}</div></div></section>`}
function vTrash(){
  const del=Object.entries(ST.over.pages).filter(([k,p])=>p.deleted).map(([k])=>({...ST.all[k],id:k})).sort((a,b)=>String(b.deletedAt||'').localeCompare(String(a.deletedAt||'')));
  return `<section class="band"><div class="wrap"><h2 class="sec">Corbeille</h2>${del.length?`<div class="rows">${del.map(n=>`<div class="row"><span class="ri">${ic((TYPES[n.type]||TYPES.page)[1])}</span><span class="rt"><b>${esc(n.title||'Sans titre')}</b><span>Supprimé ${esc(ago(n.deletedAt))}</span></span><button class="btn" data-act="restore" data-id="${esc(n.id)}">${ic('undo-2','s')}Restaurer</button>${n.src?'':`<button class="btn d" data-act="purge" data-id="${esc(n.id)}">${ic('trash-2','s')}<span class="lb">Supprimer définitivement</span></button>`}</div>`).join('')}</div>`:empty('La corbeille est vide','Les pages supprimées restent ici et peuvent être restaurées.')}</div></section>`}

/* ---------- collections : liste + lecteur ---------- */
function facetOf(n,c){if(c==='reunion')return serie(n);const cl=cliOf(n);if(cl)return cl.name;const p=path(n.id);return p.length?p[c==='doc'?0:p.length-1].title:''}
function collData(c){
  let items=visible().filter(n=>ST.kind[n.id]===c);const total=items.length,fc={};
  for(const n of items){const f=facetOf(n,c);if(f)fc[f]=(fc[f]||0)+1}
  const facets=Object.entries(fc).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const f=ST.cf[c]||'',toks=norm(ST.cq[c]||'').split(/\s+/).filter(Boolean);
  if(f)items=items.filter(n=>facetOf(n,c)===f);
  if(toks.length)items=items.filter(n=>{const e=idxOf(n.id);return e&&toks.every(t=>e.t.includes(t)||e.b.includes(t))});
  items.sort(c==='reunion'?(a,b)=>dateOf(b).localeCompare(dateOf(a)):byUpd);
  return {items,facets,total};
}
function collRow(n,c){const cl=cliOf(n);let lead;
  if(c==='reunion'){const d=dateOf(n);const dt=new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10)||1);lead=`<span class="dd"><b>${esc(d.slice(8,10)||'·')}</b>${esc(dt.toLocaleDateString('fr-FR',{month:'short'}))}</span>`}
  else lead=`<span class="ri">${ic(kIcon(n),'s')}</span>`;
  const sub=[cl&&cl.name,n.status,author(n),c==='reunion'?'':ago(n.updated)].filter(Boolean).join(', ');
  return `<a class="mr" href="#p-${esc(n.id)}" data-act="pick" data-id="${esc(n.id)}">${lead}<span class="rt"><b>${esc(shortTitle(n,c))}</b><span>${esc(sub)}</span>${c!=='reunion'&&n.excerpt&&!/^Nom /.test(n.excerpt)?`<span class="ex">${esc(n.excerpt.slice(0,120))}</span>`:''}</span></a>`}
function vColl(c){
  if(c==='client')return vClients();
  const D=COLL[c],{total}=collData(c);
  return `<div class="md"><div class="ml" data-keep="ml"><header class="mlh"><h1>${ic(D.ic,'l')}${D.t}</h1><p>${plural(total,D.u)}. ${D.s}.</p><input id="cq" type="search" value="${esc(ST.cq[c]||'')}" placeholder="Filtrer par mot-clé" aria-label="Filtrer ${esc(D.t)}" autocomplete="off"><div class="fchips" id="fch"></div></header><div id="mlr"></div></div><div class="mp" id="mp" data-keep="mp"></div></div>`;
}
function collDraw(){const c=ST.route.c;if(!$('#mlr'))return;const {items,facets}=collData(c),f=ST.cf[c]||'';
  $('#fch').innerHTML=facets.length?`<button type="button" class="${f?'':'on'}" data-act="facet" data-f="">Tout</button>`+facets.map(([l,k])=>`<button type="button" class="${f===l?'on':''}" data-act="facet" data-f="${esc(l)}">${esc(l)}<em>${k}</em></button>`).join(''):'';
  if(!items.some(n=>n.id===ST.sel[c]))ST.sel[c]=items[0]?items[0].id:null;
  let lm='';
  $('#mlr').innerHTML=items.length?items.map(n=>{let h='';if(c==='reunion'){const d=dateOf(n),m=d.slice(0,7);if(m!==lm){lm=m;h=`<h3 class="mon">${esc(new Date(+d.slice(0,4),+d.slice(5,7)-1,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'}))}</h3>`}}return h+collRow(n,c)}).join(''):empty('Aucun résultat','Essayez un autre mot-clé ou retirez le filtre.');
  collPane();
}
function collPane(){const c=ST.route.c,n=node(ST.sel[c]),mp=$('#mp');if(!mp)return;
  mp.innerHTML=n?peek(n):'';mp.scrollTop=0;const d=mp.querySelector('.doc');d&&enhanceDoc(d);
  $$('#mlr .mr').forEach(a=>a.classList.toggle('on',a.dataset.id===ST.sel[c]))}
function collPick(id,scroll){ST.sel[ST.route.c]=id;collPane();if(scroll){const a=$('#mlr .mr.on');a&&a.scrollIntoView({block:'nearest'})}}
function vClients(){const cs=Object.values(ST.clients).sort((a,b)=>b.items.length-a.items.length||coll.compare(a.name,b.name));
  return `<section class="band"><div class="wrap"><h2 class="sec">${ic('building-2','l')}Clients<span class="cnt">${cs.length}</span></h2><p class="mut" style="margin:-6px 0 20px">Chaque client rassemble sa fiche, ses tickets, ses articles et ses comptes rendus, où qu'ils soient rangés.</p><div class="cards">${cs.map(c=>{const by=k=>c.items.filter(i=>ST.kind[i]===k).length;const last=c.items.map(i=>ST.all[i]).sort(byUpd)[0];
    const parts=[[by('ticket'),['ticket','tickets']],[by('kb'),['article KB','articles KB']],[by('reunion'),['réunion','réunions']]].filter(x=>x[0]).map(x=>plural(x[0],x[1]));
    return `<a class="card cl" href="#k-${c.id}"><span class="av" style="background:${rcol(c.k)}">${esc(ini(c.name))}</span><b>${esc(c.name)}</b><p>${esc(parts.join(', ')||plural(c.items.length,['page','pages']))}</p><span class="meta">${plural(c.items.length,['page','pages'])}${last?', '+esc(ago(last.updated)):''}</span></a>`}).join('')}</div></div></section>`}
function vClient(id){const c=ST.clients[id];if(!c)return empty('Client introuvable','Il n’apparaît plus dans aucune page.',`<a class="btn" href="#c-client">Voir les clients</a>`);
  const its=c.items.map(i=>ST.all[i]).sort(byUpd),fiche=c.fiche&&node(c.fiche);
  const groups=[['ticket','Tickets'],['kb','Base de connaissance'],['reunion','Réunions'],['formation','Formations'],['doc','Documents']].map(([k,t])=>[t,its.filter(n=>ST.kind[n.id]===k)]).filter(x=>x[1].length);
  return `<section class="chd" style="--c:${rcol(c.k)}"><div class="wrap"><span class="av">${esc(ini(c.name))}</span><div><h1>${esc(c.name)}</h1><p>${plural(its.length,['page','pages'])}${its[0]?', dernière activité '+esc(ago(its[0].updated)):''}</p></div><div class="acts">${fiche?`<a class="btn" href="#p-${esc(fiche.id)}">${ic('file-text','s')}Fiche client</a>`:''}${c.folder&&node(c.folder)?`<a class="btn" href="#explorer" data-act="exgo" data-id="${esc(c.folder)}">${ic('folder-open','s')}Dossier</a>`:''}</div></div></section>
  <section class="band"><div class="wrap ${fiche?'grid2':''}"><div>${groups.map(([t,l])=>`<h2 class="sec">${t}<span class="cnt">${l.length}</span></h2><div class="rows">${l.map(n=>nodeRow(n)).join('')}</div>`).join('')||empty('Aucune page','Rien d’autre que la fiche pour ce client.')}</div>${fiche?`<div><h2 class="sec">Fiche client</h2><div class="fiche"><div class="doc">${DP(fiche.html)||'<p class="mut">Fiche vide.</p>'}</div></div></div>`:''}</div></section>`}

/* ---------- explorateur en colonnes ---------- */
function exFix(){let sp=(ST.ex||{}).sp,p=(ST.ex||{}).path||[];if(!spaceOf(sp))sp=(Object.values(ST.spaces)[0]||{}).key;
  const ok=[];let par='sp:'+sp;for(const id of p){if(!(ST.kids[par]||[]).includes(id))break;ok.push(id);par=id}ST.ex={sp,path:ok}}
function vExplorer(){exFix();const sp=ST.ex.sp,p=ST.ex.path,S=spaceOf(sp);ST.cur=sp;
  const sps=Object.values(ST.spaces).sort((a,b)=>(a.type==='personal')-(b.type==='personal')||coll.compare(a.name,b.name));
  const item=(id,d)=>{const n=ST.all[id],k=(ST.kids[id]||[]).length,on=p[d]===id;return `<a class="exi ${on?'on':''} ${on&&d===p.length-1?'cur':''}" href="#p-${esc(id)}" data-act="ex" data-d="${d}" data-id="${esc(id)}">${ic(kIcon(n),'s')}<span>${esc(n.title||'Sans titre')}</span>${k?`<em>${k}</em>${ic('chevron-right','s')}`:''}</a>`};
  const col=(key,d,title,pid,open)=>{const ks=ST.kids[key]||[];return `<div class="exc" data-keep="ex${d}"><div class="exh">${d?`<button class="tb bk" type="button" data-act="exback" aria-label="Retour">${ic('chevron-left')}</button>`:''}<b>${esc(title)}</b>${open?`<a class="op" href="#p-${esc(pid)}">Ouvrir</a>`:''}<button class="tb" type="button" data-act="create" ${pid?`data-parent="${esc(pid)}"`:'data-root'} aria-label="Créer ici" title="Créer ici">${ic('plus','s')}</button></div>${ks.length?ks.map(i=>item(i,d)).join(''):'<p class="mut">Rien ici pour l’instant.</p>'}</div>`};
  let h=`<div class="exc c0" data-keep="exs"><div class="exh"><b>Espaces</b><button class="tb" type="button" data-act="newspace" aria-label="Créer un espace" title="Créer un espace">${ic('plus','s')}</button></div>${sps.map(s=>`<a class="exi ${s.key===sp?'on':''}" href="#s-${sidOf(s.key)}"><span class="av" style="background:${esc(s.color||hcol(s.key))}">${esc(ini(s.name))}</span><span>${esc(s.name)}</span></a>`).join('')}</div>`;
  h+=col('sp:'+sp,0,S.name,null,false);
  p.forEach((id,d)=>{if((ST.kids[id]||[]).length)h+=col(id,d+1,ST.all[id].title,id,ST.all[id].type!=='folder')});
  const last=p.length?ST.all[p[p.length-1]]:null,home=Object.values(ST.all).find(n=>n.home&&n.space===sp);
  const intro=`<article class="pk"><p class="pkp">Espace</p><h2>${esc(S.name)}</h2><p class="mut">${esc(S.desc||'')}</p><div class="pka">${ST.canWrite?`<button class="btn o" type="button" data-act="create" data-root>${ic('plus','s')}Créer une page</button><button class="btn" type="button" data-act="editspace" data-key="${esc(S.key)}">${ic('pencil','s')}Modifier l’espace</button>`:''}</div>${home&&home.html&&textOf(home.html).trim().length>60?`<div class="doc">${DP(home.html)}</div>`:'<p class="mut">Choisissez un dossier ou une page dans les colonnes pour en voir le contenu ici.</p>'}</article>`;
  return `<div class="exw" id="exw">${h}<div class="exp" data-keep="exp">${last?peek(last):intro}</div></div>`}
function exAfter(){const w=$('#exw');if(!w)return;const cs=$$('.exc',w);cs[cs.length-1].classList.add('last');const d=w.querySelector('.exp .doc');d&&enhanceDoc(d);w.scrollLeft=w.scrollWidth}

/* ---------- lecture d'une page ---------- */
function vPage(n){
  ST.cur=n.space;
  const S=spaceOf(n.space),t=TYPES[n.type]||TYPES.page,p=path(n.id),st=ST.star.includes(n.id),k=ST.kind[n.id],cl=cliOf(n);
  const isF=n.type==='folder',canEd=['page','live_doc','blogpost','folder'].includes(n.type);
  setTop([[S?S.name:'Espace','#s-'+sidOf(n.space)],...p.map(x=>[x.title,'#p-'+x.id]),[n.title||'Sans titre']],
    `<button class="btn ic ${st?'on':''}" data-act="star" data-id="${esc(n.id)}" aria-label="${st?'Retirer des favoris':'Ajouter aux favoris'}" title="Favori">${ic('star')}</button><button class="btn ic" data-act="share" data-id="${esc(n.id)}" aria-label="Copier le lien" title="Copier le lien">${ic('link')}</button><button class="btn ic" data-act="more" data-id="${esc(n.id)}" aria-label="Plus d'actions">${ic('ellipsis')}</button>${canEd&&ST.canWrite?`<button class="btn p" data-act="edit" data-id="${esc(n.id)}">${ic('pencil','s')}<span class="lb">Modifier</span></button>`:''}`);
  const par=n.parent&&node(n.parent),sibs=(ST.kids[par?par.id:'sp:'+n.space]||[]).map(i=>ST.all[i]),kids=(ST.kids[n.id]||[]).map(i=>ST.all[i]);
  const ctx=`<aside class="ctx" aria-label="Dans ce dossier"><a class="up" href="${par?'#p-'+esc(par.id):'#s-'+sidOf(n.space)}">${ic('chevron-left','s')}${esc(par?par.title:(S||{}).name||'')}</a>${sibs.map(s=>{const kc=(ST.kids[s.id]||[]).length;return `<a class="${s.id===n.id?'on':''}" href="#p-${esc(s.id)}">${ic(kIcon(s),'s')}<span>${esc(s.title||'Sans titre')}</span>${kc&&s.id!==n.id?`<em>${kc}</em>`:''}</a>${s.id===n.id&&kids.length?`<div class="sub">${kids.map(c=>`<a href="#p-${esc(c.id)}">${ic(kIcon(c),'s')}<span>${esc(c.title||'Sans titre')}</span></a>`).join('')}</div>`:''}`}).join('')}</aside>`;
  const body=n.html?DP(n.html):'',words=textOf(n.html).split(/\s+/).filter(Boolean).length;
  const cms=Object.entries(ST.over.comments).filter(([i,c])=>c.page===n.id&&!c.deleted).map(([i,c])=>({...c,id:i})).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
  const a=author(n),ext=!canEd||(!n.html&&n.src&&!isF);
  const head=`<div class="kinds"><span class="kind ${isF?'f':''}">${ic(kIcon(n),'s')}${esc(KLB[k]||t[0])}</span>${cl?`<a class="kind f" href="#k-${cl.id}">${ic('building-2','s')}${esc(cl.name)}</a>`:''}</div><h1 class="pgt">${n.emoji?`<span class="em">${esc(n.emoji)}</span>`:''}${esc(n.title||'Sans titre')}</h1>
   <div class="by"><span class="who"><span class="pav" style="background:${hcol(a)}">${esc(ini(a))}</span>${esc(a)}</span><span>${n.updated?'Modifié '+esc(ago(n.updated)):''}</span>${n.version?`<span>v${esc(n.version)}</span>`:''}${!isF&&words>40?`<span>${Math.max(1,Math.round(words/220))} min de lecture</span>`:''}${n.status?`<span class="lz lz-${stCol(n.status)}">${esc(n.status.toUpperCase())}</span>`:''}${(n.labels||[]).length?`<span class="lbls">${n.labels.map(l=>`<span class="lbl">${esc(l)}</span>`).join('')}</span>`:''}</div>`;
  const extBox=ext&&n.src?`<div class="doc"><div class="panel info"><div><p>Ce contenu (${esc(t[0].toLowerCase())}) est conservé dans Confluence.${n.excerpt?' Aperçu : '+esc(n.excerpt):''}</p><p><a href="${esc(CF+n.src)}" target="_blank" rel="noopener">Ouvrir dans Confluence ${ic('external-link','s')}</a></p></div></div></div>`:'';
  const docH=!isF&&body?`<div class="doc" id="doc">${body}</div>`:'';
  const kidsH=kids.length?`<div class="${isF?'':'kids'}">${isF?'':'<h2 class="sec">Pages enfants</h2>'}<div class="cards">${kids.map(nodeCard).join('')}</div></div>`:(isF?empty('Dossier vide','Ajoutez une page ou un sous-dossier.',`<button class="btn o" data-act="create" data-parent="${esc(n.id)}">${ic('plus')}Créer ici</button>`):'');
  const also=cl?cl.items.filter(i=>i!==n.id).map(i=>ST.all[i]).sort(byUpd).slice(0,4):[];
  const alsoH=also.length?`<div class="also"><h2 class="sec">Aussi sur ${esc(cl.name)}<a class="more" href="#k-${cl.id}">Tout voir</a></h2><div class="rows">${also.map(x=>nodeRow(x)).join('')}</div></div>`:'';
  const i=sibs.findIndex(s=>s.id===n.id),pv=sibs[i-1],nx=sibs[i+1];
  const pnH=pv||nx?`<nav class="pn" aria-label="Pages voisines">${pv?`<a href="#p-${esc(pv.id)}"><small>Précédent</small><b>${esc(pv.title||'Sans titre')}</b></a>`:''}${nx?`<a class="nx" href="#p-${esc(nx.id)}"><small>Suivant</small><b>${esc(nx.title||'Sans titre')}</b></a>`:''}</nav>`:'';
  const cmH=isF?'':`<section class="cm"><h2 class="sec">${ic('message-square')}Commentaires${cms.length?`<span class="cnt">${cms.length}</span>`:''}</h2>${cms.map(c=>{const nm=(c.by&&ST.names[c.by])||(c.by===ST.me.id?ST.me.name:'')||c.byName||'Membre';return `<div class="cmi"><span class="pav" style="background:${hcol(c.by||nm)}">${esc(ini(nm))}</span><div class="bd"><div class="hd"><b>${esc(nm)}</b><time>${esc(ago(c.at))}</time></div><p>${esc(c.body)}</p>${c.by===ST.me.id?`<button class="x" data-act="delcm" data-id="${esc(c.id)}">Supprimer</button>`:''}</div></div>`}).join('')}
   ${ST.canWrite?`<form class="cmf" data-form="cm"><span class="pav" style="background:${hcol(ST.me.id)}">${esc(ini(ST.me.name))}</span><div style="flex:1"><textarea id="cm-${esc(n.id)}" placeholder="Ajouter un commentaire…" aria-label="Commentaire"></textarea><div class="r"><button class="btn p" type="submit">${ic('send','s')}Publier</button></div></div></form>`:''}</section>`;
  const hasToc=!isF&&/<h[23][\s>]/i.test(body);
  return `<div class="rd ${hasToc?'':'nt'}">${ctx}<article class="pg">${head}${extBox}${docH}${kidsH}${n.src&&!ext&&!isF?`<p class="mut" style="margin-top:36px;font-size:13.5px">Importé depuis Confluence, <a href="${esc(CF+n.src)}" target="_blank" rel="noopener">voir l'original</a></p>`:''}${alsoH}${pnH}${cmH}</article>${hasToc?'<nav class="toc" id="toc" aria-label="Sur cette page"></nav>':''}</div>`;
}

/* ---------- recherche rapide avec aperçu ---------- */
function palette(){
  const ov=$('#ov');ov.innerHTML=`<div class="mdl pal" role="dialog" aria-modal="true" aria-label="Recherche"><div class="pin">${ic('search','l')}<input id="pal-q" placeholder="Rechercher une page, un client, une action…" autocomplete="off" aria-label="Recherche"></div><div class="palb"><div class="res" id="pal-r"></div><div class="palp" id="pal-p"></div></div><div class="ft"><span><kbd>↑</kbd> <kbd>↓</kbd> naviguer</span><span><kbd>Entrée</kbd> ouvrir</span><span><kbd>Échap</kbd> fermer</span></div></div>`;ov.hidden=false;
  const q=$('#pal-q');let sel=0,items=[];
  const row=(i,href,icn,t,s,act)=>`<a class="it" href="${href}" data-pi="${i}"${act?` data-act="${act}"`:''}><span class="ci">${ic(icn,'s')}</span><span class="rt"><b>${t}</b>${s?`<span>${s}</span>`:''}</span></a>`;
  const mark=()=>{$$('#pal-r .it').forEach(a=>a.classList.toggle('on',+a.dataset.pi===sel));const x=items[sel],p=$('#pal-p');
    if(x&&x.n)p.innerHTML=peek(x.n,1);
    else if(x&&x.c)p.innerHTML=`<article class="pk"><p class="pkp">Client</p><h2>${esc(x.c.name)}</h2><div class="rows">${x.c.items.map(i=>ST.all[i]).sort(byUpd).slice(0,8).map(n=>nodeRow(n)).join('')}</div></article>`;
    else p.innerHTML='<p class="mut">Sélectionnez une page pour en voir l’aperçu.</p>';p.scrollTop=0};
  const draw=()=>{const v=q.value.trim(),nv=norm(v);
    let pages=v?search(v,'','',9).map(({e})=>e.n):ST.recent.map(node).filter(Boolean).slice(0,7);
    const fresh=!v&&!pages.length;if(fresh)pages=visible().filter(isDoc).sort(byUpd).slice(0,7);
    const cls=v?Object.values(ST.clients).filter(c=>norm(c.name).includes(nv)).slice(0,3):[];
    const navs=v?[['#home','house','Accueil'],['#explorer','compass','Explorer l’arborescence'],...Object.entries(COLL).map(([k,d])=>['#c-'+k,d.ic,d.t]),['#starred','star','Favoris'],['#trash','trash-2','Corbeille']].filter(a=>norm(a[2]).includes(nv)):[];
    const acts=[['create','plus','Créer une page'],['newspace','layers','Créer un espace']].filter(a=>!v||norm(a[2]).includes(nv));
    items=[...pages.map(n=>({n})),...cls.map(c=>({c})),...navs.map(a=>({a})),...acts.map(a=>({a,act:1})),...(v?[{s:v}]:[])];
    sel=Math.min(sel,Math.max(0,items.length-1));
    let h='',last='';const gh=t=>{if(t!==last){h+=`<div class="gh">${t}</div>`;last=t}};
    items.forEach((x,i)=>{
      if(x.n){gh(v?'Pages':fresh?'Dernières mises à jour':'Consulté récemment');h+=row(i,'#p-'+esc(x.n.id),kIcon(x.n),esc(x.n.title||'Sans titre'),esc(pathStr(x.n)))}
      else if(x.c){gh('Clients');h+=row(i,'#k-'+x.c.id,'building-2',esc(x.c.name),plural(x.c.items.length,['page','pages']))}
      else if(x.a&&!x.act){gh('Aller à');h+=row(i,x.a[0],x.a[1],esc(x.a[2]))}
      else if(x.a){gh('Actions');h+=row(i,'#',x.a[1],esc(x.a[2]),'',x.a[0])}
      else{gh('Recherche');h+=row(i,'#search','search','Rechercher « '+esc(x.s)+' » dans tout le contenu','','fullsearch')}});
    $('#pal-r').innerHTML=h;mark()};
  draw();q.focus();
  q.addEventListener('input',()=>{sel=0;draw()});
  $('#pal-r').addEventListener('mousemove',e=>{const a=e.target.closest('[data-pi]');if(a&&+a.dataset.pi!==sel){sel=+a.dataset.pi;mark()}});
  q.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+items.length)%Math.max(1,items.length);mark();const o=$('#pal-r .on');o&&o.scrollIntoView({block:'nearest'})}
    if(e.key==='Enter'){e.preventDefault();const a=$(`#pal-r [data-pi="${sel}"]`);a&&a.click()}});
}
