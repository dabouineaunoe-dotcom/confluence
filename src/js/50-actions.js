/* ---------- actions ---------- */
const ACT={
  opennav:()=>document.body.classList.add('nav'),closenav:()=>document.body.classList.remove('nav'),
  tog:el=>{const id=el.dataset.id;ST.open[id]=!ST.open[id];LS.set('open',ST.open);sidebar()},
  create:el=>{closePops();if(!ST.canWrite){toast('Lecture seule');return}const r=ST.route;let parent=el.dataset.parent||(r.v==='page'?(node(r.id)&&(node(r.id).type==='folder'?r.id:node(r.id).parent)):null);createModal({parent,space:parent&&ST.all[parent]?ST.all[parent].space:ST.cur})},
  crgo:el=>{const space=$('#cr-sp').value,parent=$('#cr-pa').value||null;closeModal();newDraft({space,parent,tpl:el.dataset.tpl,type:el.dataset.type})},
  newtpl:el=>{if(!ST.canWrite){toast('Lecture seule');return}newDraft({tpl:el.dataset.tpl})},
  edit:el=>editDraft(el.dataset.id),
  cancel:()=>{const d=ST.draft;go(d&&!d.isNew?'#p-'+d.id:(d&&d.parent?'#p-'+d.parent:'#home'))},
  leave:()=>{const h=ST.pending;closeModal();ST.draft=null;ST.leaving=1;location.hash=h},
  publish:()=>publish(),
  star:el=>{const id=el.dataset.id;ST.star=ST.star.includes(id)?ST.star.filter(x=>x!==id):[id,...ST.star];LS.set('star',ST.star);toast(ST.star.includes(id)?'Ajouté aux favoris':'Retiré des favoris');render(true)},
  share:el=>{closePops();copy(location.href.split('#')[0]+'#p-'+el.dataset.id,'Lien copié')},
  more:el=>{const open=$('#more');closePops();if(!open)moreMenu(ST.all[el.dataset.id],el)},
  history:el=>{closePops();historyModal(ST.all[el.dataset.id])},
  move:el=>{closePops();moveModal(ST.all[el.dataset.id])},
  domove:async el=>{const n=ST.all[el.dataset.id];const [sp,pa]=$('#mv-to').value.split('|');closeModal();
    const moveSpace=async(id,s)=>{for(const k of ST.kids[id]||[]){const c=ST.all[k];if(c.space!==s){await put('pages',k,Object.assign({},c,{space:s}));await moveSpace(k,s)}}};
    await put('pages',n.id,Object.assign({},n,{space:sp,parent:pa||null,pos:null}));if(sp!==n.space)await moveSpace(n.id,sp);toast('Page déplacée');render(true)},
  dup:async el=>{closePops();const n=ST.all[el.dataset.id];const id=uid();const now=new Date().toISOString();await put('pages',id,Object.assign({},n,{id,title:'Copie de '+(n.title||''),created:now,updated:now,version:1,authorId:ST.me.id,editorId:ST.me.id,src:null,author:null,deleted:false,home:false}));toast('Page dupliquée');go('#p-'+id)},
  del:el=>{closePops();const n=ST.all[el.dataset.id];confirmBox('Mettre « '+(n.title||'')+' » à la corbeille ?',descCount(n.id)?'Ses '+descCount(n.id)+' sous-pages seront masquées avec elle. Vous pourrez la restaurer.':'Vous pourrez la restaurer depuis la corbeille.','Mettre à la corbeille','dodel',n.id)},
  dodel:async()=>{const n=ST.all[ST.pending];closeModal();await put('pages',n.id,Object.assign({},n,{deleted:true,deletedAt:new Date().toISOString()}));toast('Page mise à la corbeille');go(n.parent&&node(n.parent)?'#p-'+n.parent:'#s-'+sidOf(n.space))},
  restore:async el=>{const n=ST.all[el.dataset.id];const r=Object.assign({},n,{deleted:false});delete r.deletedAt;await put('pages',n.id,r);toast('Page restaurée');render(true)},
  purge:el=>{confirmBox('Supprimer définitivement ?','Cette action est irréversible.','Supprimer','dopurge',el.dataset.id)},
  dopurge:async()=>{closeModal();await drop('pages',ST.pending);toast('Supprimé');render(true)},
  goto:(el,e)=>{e.preventDefault();const h=document.getElementById(el.dataset.h);h&&h.scrollIntoView({block:'start'})},
  copycode:el=>{const p=el.parentElement;copy(p.innerText.replace(/Copier$/,'').trimEnd(),'Code copié')},
  close:()=>closeModal(),
  newspace:()=>ST.canWrite?spaceModal(null):toast('Lecture seule'),
  editspace:el=>spaceModal(ST.spaces[el.dataset.key]),
  pickcol:el=>{$$('#sp-c button').forEach(b=>b.classList.toggle('on',b===el))},
  savespace:async el=>{const name=$('#sp-n').value.trim();if(!name){toast('Nommez l’espace');return}const key=el.dataset.key||('S'+Date.now().toString(36));const prev=ST.spaces[key]||{};
    const s=Object.assign({},prev,{key,name,desc:$('#sp-d').value.trim(),color:($('#sp-c .on')||{}).dataset?.c||PAL[0],type:prev.type||'global',created:prev.created||new Date().toISOString()});closeModal();await put('spaces',key,s);toast(prev.key?'Espace mis à jour':'Espace créé');go('#s-'+sidOf(key));render(true)},
  delspace:el=>{const k=el.dataset.key;confirmBox('Supprimer l’espace ?','Ses pages ne seront plus affichées.','Supprimer','dodelspace',k)},
  dodelspace:async()=>{const k=ST.pending;closeModal();await put('spaces',k,Object.assign({},ST.spaces[k],{deleted:true}));ST.cur='Kirving';go('#home')},
  emoji:()=>{const E='📄 📘 📗 📙 📕 📒 📝 📌 📎 🗂️ 📁 🧭 🚀 ✅ ⚠️ 💡 🔧 🛠️ ⚙️ 🧩 🔍 📊 📈 🗓️ 🤝 👥 🏭 🏗️ 🧪 🖥️ 💾 🔒 🔑 🌐 ☁️ 🐛 🎯 🏁 ⭐ 🔥 💬 📣 🎓 📦 🧾 💶 ☕ 🤖'.split(' ');modal('Icône de la page',`<div class="emo">${E.map(x=>`<button type="button" data-act="setemo" data-e="${x}">${x}</button>`).join('')}</div>`,`<button class="btn" data-act="setemo" data-e="">Retirer l’icône</button>`)},
  setemo:el=>{ST.draft.emoji=el.dataset.e;closeModal();const b=$('[data-act=emoji]');b.innerHTML=(ST.draft.emoji?esc(ST.draft.emoji):ic('smile','s'))+`<span>${ST.draft.emoji?'Changer':'Icône'}</span>`;queueSave()},
  unlbl:el=>{ST.draft.labels.splice(+el.dataset.i,1);rerenderMeta();queueSave()},
  putst:el=>{const l=($('#st-custom').value.trim()||el.dataset.l).toUpperCase();closeModal();restoreRange();ex('insertHTML',`<span class="lz lz-${el.dataset.c}" contenteditable="false">${esc(l)}</span>&nbsp;`);sync()},
  picklink:el=>{$('#ln-u').value='#p-'+el.dataset.id;if(!$('#ln-t').value)$('#ln-t').value=ST.all[el.dataset.id].title;$('#ln-r').innerHTML=''},
  putlink:()=>{let u=$('#ln-u').value.trim();const t=$('#ln-t').value.trim();closeModal();if(!u)return;if(/^www\./i.test(u))u='https://'+u;if(!/^(https?:|#p-|mailto:)/i.test(u))u='https://'+u;restoreRange();const s=getSelection();if(t&&(!s.toString()||s.toString()!==t))ex('insertHTML',`<a href="${esc(u)}">${esc(t)}</a>&nbsp;`);else ex('createLink',u);sync()},
  viewver:el=>{const v=(ST.hist||[]).find(x=>x.id===el.dataset.id);if(!v)return;modal('Version '+v.v+' · '+v.title,`<div class="doc" style="max-height:60vh;overflow:auto">${DP(v.html)}</div>`,`<button class="btn" data-act="close">Fermer</button><button class="btn p" data-act="restorever" data-id="${esc(v.id)}">Restaurer cette version</button>`,true)},
  restorever:async el=>{const v=(ST.hist||[]).find(x=>x.id===el.dataset.id);const n=ST.all[v.page];closeModal();await saveVersion({page:n.id,v:n.version||1,title:n.title,html:n.html||'',at:n.updated||'',by:n.editorId||null,byName:n.editorId?null:(n.author||null)});await put('pages',n.id,Object.assign({},n,{title:v.title,html:v.html,updated:new Date().toISOString(),editorId:ST.me.id,version:(n.version||1)+1}));toast('Version '+v.v+' restaurée');render(true)},
  delcm:async el=>{await drop('comments',el.dataset.id);render(true)},
  fullsearch:(el,e)=>{e.preventDefault();ST.sq.q=$('#pal-q').value.trim();closeModal();go('#search')}
};
document.addEventListener('click',e=>{
  const pi=e.target.closest('#pal-r a[href^="#"]:not([data-act])');if(pi){closeModal();return}
  const sl=e.target.closest('#slash [data-si]');if(sl){e.preventDefault();slashRun(+sl.dataset.si);return}
  const tb=e.target.closest('[data-tb]');if(tb){tableOp(tb.dataset.tb);return}
  const c=e.target.closest('[data-cmd]');if(c){e.preventDefault();CMDS[c.dataset.cmd]&&CMDS[c.dataset.cmd]();return}
  const a=e.target.closest('[data-act]');
  if(!e.target.closest('#more')&&!(a&&a.dataset.act==='more'))closePops();
  if(!e.target.closest('#slash')&&!e.target.closest('#ed-body'))closeSlash();
  if(a&&ACT[a.dataset.act]){if(a.tagName==='A'&&a.getAttribute('href')==='#')e.preventDefault();ACT[a.dataset.act](a,e);return}
  if(e.target.id==='ov'&&!e.target.querySelector('#ed-body'))closeModal();
  const li=e.target.closest('#doc ul.tasks>li');
  if(li&&e.offsetX<26&&ST.route.v==='page'&&ST.canWrite){const n=node(ST.route.id);li.dataset.done=li.dataset.done==='1'?'0':'1';const d=$('#doc').cloneNode(true);$$('.cpy',d).forEach(x=>x.remove());$$('[data-ti]',d).forEach(x=>x.removeAttribute('data-ti'));$$('.tw2',d).forEach(w=>{});put('pages',n.id,Object.assign({},n,{html:DP(d.innerHTML),updated:new Date().toISOString(),editorId:ST.me.id}))}
  if(e.target.closest('#nav a,#spl a,#tree a'))document.body.classList.remove('nav');
});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-cmd],#slash'))e.preventDefault()});
document.addEventListener('change',e=>{
  if(e.target.id==='ed-fmt'){ex('formatBlock',e.target.value);sync()}
  if(e.target.id==='sq-sp'||e.target.id==='sq-ty'){ST.sq.sp=$('#sq-sp').value;ST.sq.ty=$('#sq-ty').value;runSearch()}
  if(e.target.id==='imgin'){const f=e.target.files[0];if(f)insertImage(f);e.target.value=''}
});
let sqT=0;
document.addEventListener('input',e=>{if(e.target.id==='sq-q'){ST.sq.q=e.target.value;clearTimeout(sqT);sqT=setTimeout(runSearch,120)}});
document.addEventListener('submit',async e=>{
  e.preventDefault();const f=e.target.dataset.form;
  if(f==='hs'){ST.sq={q:$('#hs-q').value.trim(),sp:'',ty:''};go('#search')}
  if(f==='sq')runSearch();
  if(f==='cm'){const n=node(ST.route.id);const ta=e.target.querySelector('textarea');const t=ta.value.trim();if(!t)return;const id=uid();try{await put('comments',id,{page:n.id,body:t.slice(0,5000),at:new Date().toISOString(),by:ST.me.id,byName:ST.mode==='local'?ST.me.name:null});ta.value='';render(true)}catch(err){}}
});
document.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='k'&&!e.target.closest('#ed-body')){e.preventDefault();palette()}
  if(e.key==='Escape'){if(!$('#ov').hidden)closeModal();closePops();closeSlash()}
  if(e.key==='/'&&!e.target.closest('input,textarea,[contenteditable]')&&$('#ov').hidden){e.preventDefault();palette()}
  if(e.key==='e'&&!mod&&!e.target.closest('input,textarea,select,[contenteditable]')&&ST.route.v==='page'&&$('#ov').hidden){e.preventDefault();editDraft(ST.route.id)}
});
$('#open-pal').addEventListener('click',palette);
addEventListener('hashchange',route);
addEventListener('beforeunload',()=>{if(ST.draft)LS.set('draft.'+ST.draft.id,ST.draft)});
$('#view').addEventListener('scroll',()=>{const t=$('#toc');if(!t)return;let on=null;for(const h of $$('#doc h2,#doc h3'))if(h.getBoundingClientRect().top<$('#view').getBoundingClientRect().top+90)on=h.id;$$('#toc a').forEach(a=>a.classList.toggle('on',a.dataset.h===on))},{passive:true});
addEventListener('resize',()=>{const b=$('#tbar');b&&b.remove()});

