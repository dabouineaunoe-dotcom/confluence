/* ---------- editor ---------- */
function vEdit(){
  const d=ST.draft;ST.cur=d.space;
  const S=spaceOf(d.space);const p=d.parent&&ST.all[d.parent];
  setTop([[S?S.name:'Espace','#s-'+sidOf(d.space)],...(p?[[p.title,'#p-'+p.id]]:[]),[d.isNew?'Nouvelle page':'Modification']],`<span class="edsave" id="edsave">${d.isNew?'Brouillon':'Modifications locales'}</span><button class="btn" data-act="cancel">Annuler</button><button class="btn p" data-act="publish">${ic('check','s')}<span class="lb">${d.isNew?'Publier':'Mettre à jour'}</span></button>`);
  const B=(c,i,t,v)=>`<button class="tb" type="button" data-cmd="${c}"${v?` data-v="${v}"`:''} title="${t}" aria-label="${t}">${ic(i)}</button>`;
  const isF=d.type==='folder';
  return `${isF?'':`<div class="edbar" id="edbar">${B('undo','undo-2','Annuler (Ctrl+Z)')}${B('redo','redo-2','Rétablir')}<span class="tsep"></span><select class="tsel" id="ed-fmt" aria-label="Style de paragraphe"><option value="P">Texte normal</option><option value="H1">Titre 1</option><option value="H2">Titre 2</option><option value="H3">Titre 3</option><option value="H4">Titre 4</option></select><span class="tsep"></span>${B('bold','bold','Gras (Ctrl+B)')}${B('italic','italic','Italique (Ctrl+I)')}${B('underline','underline','Souligné (Ctrl+U)')}${B('strikeThrough','strikethrough','Barré')}${B('icode','code','Code en ligne')}<span class="tsep"></span>${B('insertUnorderedList','list','Liste à puces')}${B('insertOrderedList','list-ordered','Liste numérotée')}${B('tasks','list-checks','Liste de tâches')}<span class="tsep"></span>${B('link','link','Lien (Ctrl+K)')}${B('image','image','Image')}${B('table','table','Tableau')}${B('panel','info','Panneau')}${B('quote','quote','Citation')}${B('hr','minus','Séparateur')}${B('slash','plus','Insérer… ( / )')}</div>`}
  <div class="edw"><div class="edm"><button class="btn" type="button" data-act="emoji">${d.emoji?esc(d.emoji):ic('smile','s')}<span>${d.emoji?'Changer':'Icône'}</span></button>
  ${isF?'':`<select class="btn" id="ed-st" aria-label="Statut">${STATUSES.map(s=>`<option value="${esc(s[0])}" ${d.status===s[0]?'selected':''}>${s[1]}</option>`).join('')}</select>`}
  <span class="lbls" id="ed-lbls">${(d.labels||[]).map((l,i)=>`<span class="lbl">${esc(l)}<button class="lblx" type="button" data-act="unlbl" data-i="${i}" aria-label="Retirer ${esc(l)}">×</button></span>`).join('')}</span><input class="lblin" id="ed-lbl" placeholder="+ étiquette" aria-label="Ajouter une étiquette"></div>
  <textarea id="ed-title" rows="1" placeholder="${isF?'Nom du dossier':'Titre de la page'}" aria-label="Titre">${esc(d.title)}</textarea>
  ${isF?'<p style="color:var(--mut)">Un dossier regroupe des pages et d’autres dossiers.</p>':`<div id="ed-body" class="doc" contenteditable="true" spellcheck="true" aria-label="Contenu de la page"></div>`}</div>`;
}
let saveT=0;
function edAfter(){
  const d=ST.draft,b=$('#ed-body'),ti=$('#ed-title');
  if(b){b.innerHTML=DP(d.html||'<p><br></p>')||'<p><br></p>';try{document.execCommand('defaultParagraphSeparator',false,'p')}catch(e){}}
  const grow=()=>{ti.style.height='auto';ti.style.height=ti.scrollHeight+'px'};grow();
  ti.addEventListener('input',()=>{d.title=ti.value;grow();queueSave()});
  ti.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();b&&placeEnd(b)}});
  const stS=$('#ed-st');if(stS)stS.addEventListener('change',()=>{d.status=stS.value;queueSave()});
  const li=$('#ed-lbl');li.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===',')&&li.value.trim()){e.preventDefault();d.labels=[...new Set([...(d.labels||[]),li.value.trim().toLowerCase().replace(/\s+/g,'-')])];li.value='';const y=$('#view').scrollTop;rerenderMeta();queueSave()}});
  if(b){
    b.addEventListener('input',()=>{d.html=b.innerHTML;queueSave();slashCheck()});
    b.addEventListener('keydown',edKey);
    b.addEventListener('paste',edPaste);
    b.addEventListener('click',e=>{const li=e.target.closest('ul.tasks>li');if(li&&e.offsetX<26){li.dataset.done=li.dataset.done==='1'?'0':'1';d.html=b.innerHTML;queueSave()}const a=e.target.closest('a');if(a&&(e.ctrlKey||e.metaKey))window.open(a.href,'_blank')});
    document.addEventListener('selectionchange',edSel);
  }
  if(!d.title)ti.focus();else if(b)b.focus();
}
function rerenderMeta(){const d=ST.draft;$('#ed-lbls').innerHTML=(d.labels||[]).map((l,i)=>`<span class="lbl">${esc(l)}<button class="lblx" type="button" data-act="unlbl" data-i="${i}" aria-label="Retirer ${esc(l)}">×</button></span>`).join('')}
function queueSave(){const s=$('#edsave');if(s)s.textContent='Enregistrement…';clearTimeout(saveT);saveT=setTimeout(()=>{if(!ST.draft)return;LS.set('draft.'+ST.draft.id,ST.draft);if(s)s.textContent='Brouillon enregistré'},500)}
function placeEnd(el){el.focus();const r=document.createRange();r.selectNodeContents(el);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}
const ex=(c,v)=>{$('#ed-body').focus();document.execCommand(c,false,v??null)};
function blockOf(n){const b=$('#ed-body');while(n&&n!==b){if(n.nodeType===1&&/^(P|H[1-6]|LI|PRE|BLOCKQUOTE|DIV|TD|TH)$/.test(n.tagName))return n;n=n.parentNode}return null}
function insBlock(h){ex('insertHTML',h+'<p><br></p>');sync()}
const sync=()=>{const b=$('#ed-body');if(b){ST.draft.html=b.innerHTML;queueSave()}};
let savedRange=null;
const keepRange=()=>{const s=getSelection();if(s.rangeCount&&$('#ed-body').contains(s.anchorNode))savedRange=s.getRangeAt(0).cloneRange()};
const restoreRange=()=>{const b=$('#ed-body');b.focus();if(savedRange){const s=getSelection();s.removeAllRanges();s.addRange(savedRange)}};
const CMDS={
  undo:()=>ex('undo'),redo:()=>ex('redo'),bold:()=>ex('bold'),italic:()=>ex('italic'),underline:()=>ex('underline'),strikeThrough:()=>ex('strikeThrough'),
  icode:()=>{const t=getSelection().toString();ex('insertHTML',`<code>${esc(t||'code')}</code>&#8203;`);sync()},
  insertUnorderedList:()=>ex('insertUnorderedList'),insertOrderedList:()=>ex('insertOrderedList'),
  tasks:()=>{ex('insertUnorderedList');const s=getSelection();let n=s.anchorNode;while(n&&n.nodeName!=='UL')n=n.parentNode;if(n)n.classList.add('tasks');sync()},
  quote:()=>ex('formatBlock','BLOCKQUOTE'),hr:()=>insBlock('<hr>'),
  link:()=>{keepRange();linkModal()},image:()=>{keepRange();$('#imgin').click()},
  table:()=>insBlock(`<table><thead><tr><th><br></th><th><br></th><th><br></th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table>`),
  panel:()=>insBlock('<div class="panel info"><div><p><br></p></div></div>'),
  slash:()=>{const b=$('#ed-body');b.focus();ex('insertText','/');slashCheck()}
};
const BLOCKS=[
 ['h1','heading-1','Titre 1','Grand titre de section',()=>ex('formatBlock','H1')],
 ['h2','heading-2','Titre 2','Titre de section',()=>ex('formatBlock','H2')],
 ['h3','heading-3','Titre 3','Sous-section',()=>ex('formatBlock','H3')],
 ['puces','list','Liste à puces','Liste simple',CMDS.insertUnorderedList],
 ['numerotee','list-ordered','Liste numérotée','Étapes ordonnées',CMDS.insertOrderedList],
 ['taches','list-checks','Liste de tâches','Cases à cocher, actions',CMDS.tasks],
 ['tableau','table','Tableau','3 × 3 avec en-tête',CMDS.table],
 ['info','info','Panneau info','Mettre une information en avant',()=>insBlock('<div class="panel info"><div><p><br></p></div></div>')],
 ['note','message-square','Panneau note','Remarque, aparté',()=>insBlock('<div class="panel note"><div><p><br></p></div></div>')],
 ['avertissement','triangle-alert','Panneau avertissement','Point d’attention',()=>insBlock('<div class="panel warn"><div><p><br></p></div></div>')],
 ['succes','circle-check','Panneau succès','Validation, bonne pratique',()=>insBlock('<div class="panel ok"><div><p><br></p></div></div>')],
 ['erreur','x','Panneau erreur','Erreur, à ne pas faire',()=>insBlock('<div class="panel err"><div><p><br></p></div></div>')],
 ['code','code','Bloc de code','Script AUPL, SQL, commandes',()=>insBlock('<pre><code><br></code></pre>')],
 ['citation','quote','Citation','Extrait, témoignage',CMDS.quote],
 ['developper','chevron-down','Développer','Contenu repliable',()=>insBlock('<details><summary>Cliquez pour développer</summary><p><br></p></details>')],
 ['statut','tag','Statut','Étiquette colorée',()=>statusPick()],
 ['date','calendar','Date du jour',todayFr(),()=>{ex('insertHTML',`<span class="dt" contenteditable="false">${esc(todayFr())}</span>&nbsp;`);sync()}],
 ['sommaire','list','Sommaire','Table des matières automatique',()=>insBlock('<div class="tocm" contenteditable="false"><b>Sommaire</b></div>')],
 ['image','image','Image','Depuis votre ordinateur',CMDS.image],
 ['lien','link','Lien','Vers une page ou un site',CMDS.link],
 ['separateur','minus','Séparateur','Ligne horizontale',CMDS.hr]
];
let slash=null;
function slashCheck(){
  const s=getSelection();if(!s.rangeCount||!s.isCollapsed){closeSlash();return}
  const n=s.anchorNode;if(!n||n.nodeType!==3){closeSlash();return}
  const before=n.textContent.slice(0,s.anchorOffset);const m=before.match(/(?:^|\s)\/([\p{L}\d]{0,20})$/u);
  if(!m){closeSlash();return}
  const q=norm(m[1]);const items=BLOCKS.filter(b=>!q||norm(b[0]+' '+b[2]).includes(q));
  if(!items.length){closeSlash();return}
  const r=s.getRangeAt(0).cloneRange();const rc=r.getBoundingClientRect();
  slash={node:n,off:s.anchorOffset,len:m[1].length+1,items,i:slash&&slash.q===q?Math.min(slash.i,items.length-1):0,q};
  let p=$('#slash');if(!p){p=document.createElement('div');p.id='slash';p.className='pop';p.setAttribute('role','listbox');document.body.append(p)}
  p.innerHTML='<div class="hd">Insérer</div>'+items.map((b,i)=>`<button class="it ${i===slash.i?'on':''}" type="button" data-si="${i}" role="option">${'<span class="ci">'+ic(b[1],'s')+'</span>'}<span><b style="font-weight:600">${esc(b[2])}</b><small>${esc(b[3])}</small></span></button>`).join('');
  const top=rc.bottom+8,h=Math.min(340,items.length*46+40);
  p.style.left=Math.min(rc.left,innerWidth-260)+'px';p.style.top=(top+h>innerHeight?Math.max(8,rc.top-h-8):top)+'px';
  const on=p.querySelector('.on');on&&on.scrollIntoView({block:'nearest'});
}
function closeSlash(){slash=null;const p=$('#slash');p&&p.remove()}
function slashRun(i){
  const sl=slash;if(!sl)return;const b=sl.items[i];closeSlash();
  try{const r=document.createRange();r.setStart(sl.node,Math.max(0,sl.off-sl.len));r.setEnd(sl.node,sl.off);const s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('delete')}catch(e){}
  b[4]();sync();
}
function edKey(e){
  if(slash){
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();slash.i=(slash.i+(e.key==='ArrowDown'?1:-1)+slash.items.length)%slash.items.length;slashCheck();return}
    if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();slashRun(slash.i);return}
    if(e.key==='Escape'){e.preventDefault();closeSlash();return}
  }
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();CMDS.link();return}
  if(mod&&e.key.toLowerCase()==='s'){e.preventDefault();publish();return}
  const s=getSelection();const blk=s.rangeCount?blockOf(s.anchorNode):null;
  if(e.key==='Enter'&&!e.shiftKey&&blk&&blk.closest('pre')){e.preventDefault();ex('insertText','\n');return}
  if(e.key==='Tab'&&blk&&blk.tagName==='LI'){e.preventDefault();ex(e.shiftKey?'outdent':'indent');return}
  if(e.key===' '&&blk&&s.isCollapsed){
    const pre=s.anchorNode.nodeType===3?s.anchorNode.textContent.slice(0,s.anchorOffset):'';
    if(blk.textContent.trim()!==pre.trim()&&s.anchorNode.nodeType===3&&blk.firstChild!==s.anchorNode)return;
    const map={'#':()=>ex('formatBlock','H1'),'##':()=>ex('formatBlock','H2'),'###':()=>ex('formatBlock','H3'),'-':CMDS.insertUnorderedList,'*':CMDS.insertUnorderedList,'1.':CMDS.insertOrderedList,'[]':CMDS.tasks,'>':CMDS.quote};
    if(map[pre]&&blk.tagName!=='LI'&&blk.tagName!=='PRE'){e.preventDefault();const r=document.createRange();r.setStart(s.anchorNode,0);r.setEnd(s.anchorNode,s.anchorOffset);s.removeAllRanges();s.addRange(r);document.execCommand('delete');map[pre]();sync()}
  }
  if(e.key==='`'&&blk&&s.isCollapsed&&s.anchorNode.nodeType===3&&s.anchorNode.textContent.slice(0,s.anchorOffset)==='``'&&blk.textContent==='``'){e.preventDefault();blk.textContent='';insBlock('<pre><code><br></code></pre>')}
}
async function edPaste(e){
  const cd=e.clipboardData;if(!cd)return;
  const f=[...cd.files||[]].find(x=>x.type.startsWith('image/'));
  if(f){e.preventDefault();insertImage(f);return}
  const h=cd.getData('text/html');
  if(h){e.preventDefault();const c=DOMPurify.sanitize(h,{...PURE,FORBID_ATTR:[...PURE.FORBID_ATTR,'class','id','width','height'],FORBID_TAGS:[...PURE.FORBID_TAGS,'meta','link','font','span']});ex('insertHTML',c);sync()}
}
function insertImage(file){
  const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1400/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);let u=cv.toDataURL('image/jpeg',.82);if(/png|gif|svg/.test(file.type)&&im.width*im.height<400000)u=cv.toDataURL('image/png');if(u.length>200000)u=cv.toDataURL('image/jpeg',.6);restoreRange();ex('insertHTML',`<img src="${u}" alt="${esc(file.name)}">`);sync();if(ST.draft.html.length>240000)toast('Attention : la page devient trop lourde pour être enregistrée. Réduisez les images.')};im.src=rd.result};rd.readAsDataURL(file)}
let tbarFor=null;
function edSel(){
  const b=$('#ed-body');if(!b){document.removeEventListener('selectionchange',edSel);return}
  const s=getSelection();const n=s.rangeCount?s.anchorNode:null;
  const fmt=$('#ed-fmt');const blk=n&&b.contains(n)?blockOf(n):null;
  if(fmt&&blk){const t=blk.tagName;fmt.value=/^H[1-4]$/.test(t)?t:'P'}
  $$('#edbar .tb[data-cmd]').forEach(x=>{const c=x.dataset.cmd;if(['bold','italic','underline','strikeThrough','insertUnorderedList','insertOrderedList'].includes(c)){try{x.classList.toggle('on',document.queryCommandState(c))}catch(e){}}});
  const td=n&&b.contains(n)?(n.nodeType===1?n:n.parentElement).closest('td,th'):null;
  let bar=$('#tbar');
  if(!td){bar&&bar.remove();tbarFor=null;return}
  const tbl=td.closest('table');
  if(!bar){bar=document.createElement('div');bar.id='tbar';bar.className='tbar';bar.innerHTML=[['row','+ Ligne'],['col','+ Colonne'],['hrow','En-tête'],['delrow','− Ligne'],['delcol','− Colonne'],['deltbl','Supprimer']].map(([k,l])=>`<button type="button" data-tb="${k}" onmousedown="event.preventDefault()">${l}</button>`).join('');document.body.append(bar)}
  tbarFor=td;const rc=tbl.getBoundingClientRect();bar.style.left=Math.max(8,rc.left)+'px';bar.style.top=Math.max(70,rc.top-46)+'px';
}
function tableOp(k){
  const td=tbarFor;if(!td)return;const tr=td.parentElement,tbl=td.closest('table'),ci=[...tr.children].indexOf(td);
  const cell=tag=>{const c=document.createElement(tag);c.innerHTML='<br>';return c};
  if(k==='row'){const r=document.createElement('tr');[...tr.children].forEach(()=>r.append(cell('td')));if(tr.parentElement.tagName==='THEAD'){let tb=tbl.tBodies[0];if(!tb){tb=document.createElement('tbody');tbl.append(tb)}tb.prepend(r)}else tr.after(r)}
  if(k==='col'){[...tbl.rows].forEach(r=>{const ref=r.children[ci];const c=cell(ref&&ref.tagName==='TH'?'th':'td');ref?ref.after(c):r.append(c)})}
  if(k==='delrow'){if(tbl.rows.length>1)tr.remove()}
  if(k==='delcol'){if(tr.children.length>1)[...tbl.rows].forEach(r=>r.children[ci]&&r.children[ci].remove())}
  if(k==='hrow'){[...tr.children].forEach(c=>{const n=document.createElement(c.tagName==='TH'?'td':'th');n.innerHTML=c.innerHTML;c.replaceWith(n)})}
  if(k==='deltbl'){const w=tbl.closest('.tw2')||tbl;w.remove();const b=$('#tbar');b&&b.remove();tbarFor=null}
  sync();
}
function statusPick(){keepRange();modal('Insérer un statut',`<div class="lbls" style="gap:10px">${[['blue','EN COURS'],['green','TERMINÉ'],['yellow','EN ATTENTE'],['red','BLOQUÉ'],['grey','À FAIRE'],['orange','EN REVUE']].map(([c,l])=>`<button class="btn" type="button" data-act="putst" data-c="${c}" data-l="${l}"><span class="lz lz-${c}">${l}</span></button>`).join('')}</div><label class="fld" style="margin-top:16px"><span>Texte personnalisé</span><input id="st-custom" placeholder="Ex. LIVRÉ EN RECETTE"></label>`,'')}
function linkModal(){
  const t=savedRange?savedRange.toString():'';
  modal('Insérer un lien',`<label class="fld"><span>Adresse ou page du wiki</span><input id="ln-u" placeholder="https://… ou titre d'une page" autocomplete="off"></label><div id="ln-r" class="rows" style="max-height:220px;overflow:auto"></div><label class="fld" style="margin-top:12px"><span>Texte affiché</span><input id="ln-t" value="${esc(t)}"></label>`,`<button class="btn" data-act="close">Annuler</button><button class="btn p" data-act="putlink">Insérer</button>`);
  const u=$('#ln-u');u.focus();u.addEventListener('input',()=>{const v=u.value.trim();$('#ln-r').innerHTML=v&&!/^https?:|^www\./i.test(v)?search(v,'','',6).map(({e})=>`<button class="row" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" type="button" data-act="picklink" data-id="${esc(e.n.id)}"><span class="ri">${ic('file-text','s')}</span><span class="rt"><b>${esc(e.n.title)}</b></span></button>`).join(''):''});
}

/* ---------- create / publish ---------- */
function newDraft(o){
  const sp=o.space||ST.cur||'Kirving';const t=TPL.find(x=>x.id===(o.tpl||'blank'))||TPL[0];
  const d={id:uid(),isNew:true,tpl:o.type==='folder'?'':t.id,type:o.type||'page',title:o.type==='folder'?'':tv(t.title)||'',html:o.type==='folder'?'':tv(t.html),emoji:'',status:t.id==='ticket'?'En cours':'',labels:t.id==='kb'?['kb']:t.id==='cr'?['compte-rendu']:[],space:sp,parent:o.parent&&ST.all[o.parent]&&ST.all[o.parent].space===sp?o.parent:null};
  ST.draft=d;LS.set('draft.'+d.id,d);go('#e-'+d.id);
}
function editDraft(id){
  const n=node(id);if(!n)return;
  const saved=LS.get('draft.'+id,null);
  ST.draft=saved&&saved.base===(n.updated||'')?saved:{id,isNew:false,type:n.type,title:n.title||'',html:n.html||'',emoji:n.emoji||'',status:n.status||'',labels:[...(n.labels||[])],space:n.space,parent:n.parent,base:n.updated||''};
  go('#e-'+id);
}
async function publish(){
  const d=ST.draft;if(!d)return;
  const b=$('#ed-body');if(b)d.html=b.innerHTML;
  d.title=($('#ed-title').value||'').trim();
  if(!d.title){toast('Donnez un titre à la page.');$('#ed-title').focus();return}
  const html=d.type==='folder'?'':DP(d.html).replace(/&#8203;|\u200b/g,'');
  const prev=ST.all[d.id];const now=new Date().toISOString();
  const tx=textOf(html).replace(/\s+/g,' ').trim();
  const rec=Object.assign({},prev||{},{id:d.id,type:d.type,title:d.title,space:d.space,parent:d.parent||null,emoji:d.emoji||'',html,status:d.status||'',labels:d.labels||[],excerpt:tx.slice(0,260),updated:now,editorId:ST.me.id,version:((prev&&prev.version)||0)+1});
  if(!prev){const km={cr:'reunion',ticket:'ticket',kb:'kb',client:'client',training:'formation'};if(km[d.tpl])rec.kind=km[d.tpl];rec.created=now;rec.authorId=ST.me.id;const sib=ST.kids[d.parent||('sp:'+d.space)]||[];rec.pos=null}
  delete rec.home;
  if(JSON.stringify(rec).length>255000){toast('Page trop volumineuse (images ?) : allégez-la pour pouvoir publier.');return}
  const btn=$('[data-act=publish]');if(btn)btn.disabled=true;
  try{
    if(prev&&prev.html!==undefined&&(prev.html!==html||prev.title!==d.title))await saveVersion({page:d.id,v:prev.version||1,title:prev.title||'',html:prev.html||'',at:prev.updated||'',by:prev.editorId||null,byName:prev.editorId?null:(prev.author||null)});
    await put('pages',d.id,rec);
    LS.del('draft.'+d.id);ST.draft=null;
    toast(prev?'Page mise à jour':'Page publiée');openTo(d.id);go('#p-'+d.id);
  }catch(e){if(btn)btn.disabled=false}
}

