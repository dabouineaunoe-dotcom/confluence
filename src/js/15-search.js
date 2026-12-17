function enhanceDoc(root,id){
  if(!root)return;
  const hs=$$('h2,h3',root);hs.forEach((h,i)=>{h.id='h-'+i});
  const toc=$('#toc');
  if(toc)toc.innerHTML='<b>Sur cette page</b>'+hs.map(h=>`<a href="#" data-act="goto" data-h="${h.id}" class="${h.tagName.toLowerCase()}">${esc(h.textContent)}</a>`).join('');
  $$('.tocm',root).forEach(t=>{t.innerHTML='<b>Sommaire</b>'+hs.map(h=>`<a href="#" data-act="goto" data-h="${h.id}" class="${h.tagName.toLowerCase()}">${esc(h.textContent)}</a>`).join('')});
  $$('table',root).forEach(t=>{if(!t.parentElement.classList.contains('tw2')){const w=document.createElement('div');w.className='tw2';t.before(w);w.append(t)}});
  $$('pre',root).forEach(p=>{const b=document.createElement('button');b.className='cpy';b.type='button';b.textContent='Copier';b.dataset.act='copycode';p.append(b)});
  $$('a[href]',root).forEach(a=>{const h=a.getAttribute('href')||'';if(/^https?:/i.test(h)){a.target='_blank';a.rel='noopener'}});
  if(id)$$('ul.tasks>li',root).forEach((li,i)=>{li.dataset.ti=i});
}
function vSearch(){
  setTop([['Accueil','#home'],['Recherche']]);
  const q=ST.sq;
  const sps=Object.values(ST.spaces);
  return `<section class="band"><div class="wrap" style="max-width:900px"><form class="sform" data-form="sq"><input id="sq-q" value="${esc(q.q)}" placeholder="Rechercher dans tout le wiki" aria-label="Recherche" autocomplete="off"><select id="sq-sp" aria-label="Espace"><option value="">Tous les espaces</option>${sps.map(s=>`<option value="${esc(s.key)}" ${q.sp===s.key?'selected':''}>${esc(s.name)}</option>`).join('')}</select><select id="sq-ty" aria-label="Type"><option value="">Tous les types</option>${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${q.ty===k?'selected':''}>${v[0]}</option>`).join('')}</select></form><div id="sres"></div></div></section>`;
}
function buildIdx(){if(ST.idx)return ST.idx;ST.idx=visible().map(n=>{const tx=n.html?textOf(n.html):(n.excerpt||'');return {n,t:norm(n.title),b:norm(tx),raw:tx,lb:norm((n.labels||[]).join(' '))}});return ST.idx}
function search(q,sp,ty,lim){
  const toks=norm(q).split(/\s+/).filter(Boolean);if(!toks.length)return [];
  const out=[];
  for(const e of buildIdx()){
    if(sp&&e.n.space!==sp)continue;if(ty&&e.n.type!==ty)continue;
    let s=0,ok=true;
    for(const t of toks){const inT=e.t.includes(t),inB=e.b.includes(t),inL=e.lb.includes(t);if(!inT&&!inB&&!inL){ok=false;break}s+=(inT?(e.t.startsWith(t)?14:10):0)+(inL?6:0)+(inB?Math.min(6,e.b.split(t).length-1):0)}
    if(ok)out.push({e,s:s+(e.n.updated?Date.parse(e.n.updated)/1e13:0)});
  }
  return out.sort((a,b)=>b.s-a.s).slice(0,lim||200);
}
function snip(raw,q){
  const toks=norm(q).split(/\s+/).filter(Boolean);const nr=norm(raw);let i=-1;for(const t of toks){i=nr.indexOf(t);if(i>=0)break}
  const st=Math.max(0,i-70),txt=(st?'… ':'')+raw.slice(st,st+220).replace(/\s+/g,' ')+(raw.length>st+220?' …':'');
  let h=esc(txt);for(const t of toks){if(t.length<2)continue;const rx=new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').split('').map(c=>c==='e'?'[eéèêë]':c==='a'?'[aàâä]':c==='i'?'[iîï]':c==='o'?'[oôö]':c==='u'?'[uùûü]':c==='c'?'[cç]':c).join('')+')','gi');h=h.replace(rx,'<mark>$1</mark>')}
  return h;
}
function runSearch(){
  const box=$('#sres');if(!box)return;const q=ST.sq;
  if(!q.q.trim()){box.innerHTML=empty('Que cherchez-vous ?','Titres, contenu des pages et étiquettes sont pris en compte.');return}
  const r=search(q.q,q.sp,q.ty);
  box.innerHTML=`<p style="color:var(--mut);font-size:14px;margin:0 0 6px">${r.length} résultat${r.length>1?'s':''}</p>`+(r.length?r.map(({e})=>{const n=e.n,S=spaceOf(n.space);const p=[S?S.name:'',...path(n.id).map(x=>x.title)].filter(Boolean).join(' / ');return `<a class="hit" href="#p-${esc(n.id)}"><div class="pth">${esc(p)}</div><b>${snip(n.title||'Sans titre',q.q)}</b><p>${snip(e.raw||'',q.q)}</p></a>`}).join(''):empty('Aucun résultat','Essayez d’autres mots-clés ou retirez un filtre.'));
}

