/* ---------- modals ---------- */
function modal(title,body,foot,wide){
  const ov=$('#ov');ov.innerHTML=`<div class="mdl ${wide?'w':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button class="btn ic" data-act="close" aria-label="Fermer">${ic('x')}</button></header><div class="bd">${body}</div>${foot?`<footer>${foot}</footer>`:''}</div>`;ov.hidden=false;
  const f=ov.querySelector('input,select,textarea');f&&setTimeout(()=>f.focus(),30);
}
function closeModal(){const ov=$('#ov');ov.hidden=true;ov.innerHTML='';ov.className='ov'}
function createModal(o={}){
  const sp=o.space||ST.cur||'Kirving';
  const sps=Object.values(ST.spaces);
  const parents=s=>{const out=[];const walk=(k,d)=>{for(const id of ST.kids[k]||[]){const n=ST.all[id];out.push([id,'\u00a0\u00a0'.repeat(d)+(n.type==='folder'?'▸ ':'')+(n.title||'Sans titre')]);if(d<4)walk(id,d+1)}};walk('sp:'+s,0);return out};
  const pOpts=s=>`<option value="">— Racine de l'espace —</option>`+parents(s).map(([id,t])=>`<option value="${esc(id)}" ${id===o.parent?'selected':''}>${esc(t)}</option>`).join('');
  modal('Créer',`<div class="fr"><label class="fld"><span>Espace</span><select id="cr-sp">${sps.map(s=>`<option value="${esc(s.key)}" ${s.key===sp?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label><label class="fld"><span>Emplacement</span><select id="cr-pa">${pOpts(sp)}</select></label></div>
  <div class="fld"><span>Type</span></div><div class="tpls" id="cr-tp"><button class="tpl" type="button" data-act="crgo" data-type="folder"><span class="ci" style="background:var(--otint);color:var(--or)">${ic('folder')}</span><b>Dossier</b><span>Regrouper des pages</span></button>${TPL.map(t=>`<button class="tpl" type="button" data-act="crgo" data-tpl="${t.id}"><span class="ci">${ic(t.ic)}</span><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`).join('')}</div>`,'',true);
  $('#cr-sp').addEventListener('change',e=>{$('#cr-pa').innerHTML=pOpts(e.target.value)});
}
function spaceModal(S){
  const c=S?S.color:PAL[Math.floor(Math.random()*PAL.length)];
  modal(S?'Modifier l’espace':'Nouvel espace',`<label class="fld"><span>Nom</span><input id="sp-n" value="${esc(S?S.name:'')}" placeholder="Ex. Projet VCA"></label><label class="fld"><span>Description</span><textarea id="sp-d" rows="2">${esc(S?S.desc||'':'')}</textarea></label><div class="fld"><span>Couleur</span><div class="sw" id="sp-c">${PAL.map(p=>`<button type="button" data-act="pickcol" data-c="${p}" class="${p===c?'on':''}" style="background:${p}" aria-label="Couleur ${p}"></button>`).join('')}</div></div>`,`${S&&S.type!=='personal'&&S.key!=='Kirving'?`<button class="btn d" data-act="delspace" data-key="${esc(S.key)}" style="margin-right:auto">Supprimer</button>`:''}<button class="btn" data-act="close">Annuler</button><button class="btn p" data-act="savespace" data-key="${esc(S?S.key:'')}">${S?'Enregistrer':'Créer l’espace'}</button>`);
}
function moveModal(n){
  const opts=[];for(const s of Object.values(ST.spaces)){opts.push([s.key+'|','◆ '+s.name]);const walk=(k,d)=>{for(const id of ST.kids[k]||[]){if(id===n.id)continue;const m=ST.all[id];if(m.type==='folder'||m.type==='page'||m.type==='live_doc')opts.push([s.key+'|'+id,'\u00a0\u00a0'.repeat(d+1)+(m.title||'Sans titre')]);if(d<4)walk(id,d+1)}};walk('sp:'+s.key,0)}
  modal('Déplacer « '+(n.title||'')+' »',`<label class="fld"><span>Nouvel emplacement</span><select id="mv-to">${opts.map(([v,t])=>`<option value="${esc(v)}" ${v===n.space+'|'+(n.parent||'')?'selected':''}>${esc(t)}</option>`).join('')}</select></label><p style="color:var(--mut);font-size:14px;margin:0">Les pages enfants suivent la page.</p>`,`<button class="btn" data-act="close">Annuler</button><button class="btn p" data-act="domove" data-id="${esc(n.id)}">Déplacer</button>`);
}
async function historyModal(n){
  modal('Historique des versions',`<div id="hist"><div class="skel"></div><div class="skel" style="width:70%"></div></div>`,'',true);
  const vs=(await versionsOf(n.id)).sort((a,b)=>b.v-a.v);
  const cur=`<div class="row"><span class="ri">${ic('check','s')}</span><span class="rt"><b>Version ${esc(n.version||1)} — actuelle</b><span>${esc(author(n))} · ${n.updated?esc(fmtDT.format(new Date(n.updated))):''}</span></span></div>`;
  const box=$('#hist');if(!box)return;
  box.innerHTML=`<div class="rows">${cur}${vs.map(v=>`<div class="row"><span class="ri">${ic('history','s')}</span><span class="rt"><b>Version ${esc(v.v)} · ${esc(v.title)}</b><span>${esc((v.by&&ST.names[v.by])||v.byName||'')} ${v.at?esc(fmtDT.format(new Date(v.at))):''}</span></span><button class="btn" data-act="viewver" data-id="${esc(v.id)}">Voir</button><button class="btn" data-act="restorever" data-id="${esc(v.id)}">${ic('undo-2','s')}Restaurer</button></div>`).join('')}</div>${vs.length?'':'<p style="color:var(--mut);margin-top:14px">Aucune version antérieure enregistrée dans ce wiki.'+(n.src?' L’historique complet avant import reste disponible dans Confluence.':'')+'</p>'}`;
  ST.hist=vs;
}
function moreMenu(n,el){
  const rc=el.getBoundingClientRect();
  const it=(a,i,l,d)=>`<button class="it ${d?'d':''}" type="button" data-act="${a}" data-id="${esc(n.id)}"><span class="ci">${ic(i,'s')}</span>${l}</button>`;
  const p=document.createElement('div');p.className='pop';p.id='more';
  p.innerHTML=it('create','file-plus','Créer une sous-page')+it('history','history','Historique des versions')+it('locate','compass','Situer dans l’explorateur')+it('move','move','Déplacer')+it('dup','copy','Dupliquer')+it('share','link','Copier le lien')+(n.src?`<a class="it" href="${esc(CF+n.src)}" target="_blank" rel="noopener"><span class="ci">${ic('external-link','s')}</span>Ouvrir dans Confluence</a>`:'')+(ST.canWrite?it('del','trash-2','Mettre à la corbeille',1):'');
  document.body.append(p);p.style.top=(rc.bottom+6)+'px';p.style.left=Math.max(8,Math.min(rc.right-250,innerWidth-260))+'px';
  p.querySelector('[data-act=create]').dataset.parent=n.id;
}
const closePops=()=>{$$('#more').forEach(x=>x.remove())};
