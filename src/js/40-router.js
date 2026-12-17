/* ---------- router & render ---------- */
function go(h){if(location.hash===h)route();else location.hash=h}
function parse(){const h=decodeURIComponent(location.hash.slice(1));
  if(!h||h==='home'||h==='recent')return {v:'home'};
  if(['starred','templates','trash','search','explorer'].includes(h))return {v:h};
  let m=h.match(/^p-([\w-]+)$/);if(m)return {v:'page',id:m[1]};
  m=h.match(/^e-([\w-]+)$/);if(m)return {v:'edit',id:m[1]};
  m=h.match(/^s-([\w-]+)$/);if(m)return {v:'space',sid:m[1]};
  m=h.match(/^c-(\w+)$/);if(m&&COLL[m[1]])return {v:'coll',c:m[1]};
  m=h.match(/^k-([\w-]+)$/);if(m)return {v:'client',id:m[1]};
  return {v:'home'};
}
function route(){
  const r=parse();
  if(ST.route.v==='edit'&&r.v!=='edit'&&ST.draft&&!ST.leaving){const d=ST.draft,n=ST.all[d.id];
    const dirty=d.isNew?(d.title||textOf(d.html).trim()):(n&&(d.title!==n.title||DP(d.html)!==DP(n.html||'')));
    if(dirty){const target=location.hash;history.replaceState(null,'','#e-'+d.id);confirmBox('Quitter sans publier ?','Votre brouillon reste enregistré sur cet appareil.','Quitter','leave',target);return}}
  ST.leaving=0;ST.route=r;closeSlash();closePops();const tb=$('#tbar');tb&&tb.remove();
  if(r.v==='space'){const S=spaceBySid(r.sid);if(S&&ST.ex.sp!==S.key){ST.ex={sp:S.key,path:[]};LS.set('ex',ST.ex)}}
  render();
  $('#view').scrollTop=0;$('#prog').style.width='0';
}
function render(soft){
  if(!ST.loaded)return;
  const r=ST.route,view=$('#view');let h='';ST.top=null;
  if(!ST.cur)ST.cur='Kirving';
  if(r.v==='edit'){
    if(!ST.draft||ST.draft.id!==r.id){const d=LS.get('draft.'+r.id,null);if(d)ST.draft=d;else if(node(r.id)){editDraft(r.id);return}else{go('#home');return}}
    if(soft&&$('#ed-title')){chrome();return}
  }
  const keep={};if(soft)$$('[data-keep]',view).forEach(e=>keep[e.dataset.keep]=e.scrollTop);
  document.body.classList.toggle('editing',r.v==='edit');
  if(r.v==='page'){const n=node(r.id);
    if(n){ST.recent=[n.id,...ST.recent.filter(x=>x!==n.id)].slice(0,30);LS.set('recent',ST.recent);h=vPage(n)}
    else h=empty('Page introuvable','Elle a peut-être été supprimée ou déplacée.',`<a class="btn" href="#trash">Voir la corbeille</a>`)}
  else if(r.v==='edit')h=vEdit();
  else if(r.v==='space'||r.v==='explorer')h=vExplorer();
  else if(r.v==='coll')h=vColl(r.c);
  else if(r.v==='client')h=vClient(r.id);
  else if(r.v==='starred')h=vStarred();
  else if(r.v==='templates')h=vTemplates();
  else if(r.v==='trash')h=vTrash();
  else if(r.v==='search')h=vSearch();
  else h=vHome();
  view.innerHTML=(ST.top?barHTML():'')+h;chrome();
  if(r.v==='page'){enhanceDoc($('#doc'),r.id);const c=$('.ctx'),on=c&&c.querySelector('.on');if(on)c.scrollTop=on.offsetTop-c.clientHeight/2}
  if(r.v==='edit')edAfter();
  if(r.v==='search'){runSearch();const q=$('#sq-q');q&&!soft&&q.focus()}
  if(r.v==='coll')collDraw();
  if(r.v==='client'){const d=$('.fiche .doc');d&&enhanceDoc(d)}
  if(r.v==='space'||r.v==='explorer')exAfter();
  if(soft)$$('[data-keep]',view).forEach(e=>{if(keep[e.dataset.keep])e.scrollTop=keep[e.dataset.keep]});
  hotSnap();resolveNames();
}
function confirmBox(t,s,ok,act,data){ST.pending=data;modal(t,`<p style="margin:0;color:var(--mut)">${esc(s)}</p>`,`<button class="btn" data-act="close">Annuler</button><button class="btn ${act==='leave'?'p':'d'}" data-act="${act}">${esc(ok)}</button>`)}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2600)}
async function copy(txt,msg){try{await navigator.clipboard.writeText(txt);toast(msg||'Copié')}catch(e){toast('Copie impossible dans cette vue')}}
function hotSnap(){const h=window.claude&&window.claude.hot;if(h&&h.snapshot)try{h.snapshot(()=>({draft:ST.route.v==='edit'?ST.draft:null,hash:location.hash}))}catch(e){}}

