/* ---------- actions des nouvelles vues ---------- */
{
const create0=ACT.create;
const exSet=n=>{ST.ex={sp:n.space,path:[...path(n.id).map(x=>x.id),n.id]};LS.set('ex',ST.ex)};
Object.assign(ACT,{
  create:(el,e)=>{
    if(el.dataset.root!==undefined){closePops();if(!ST.canWrite){toast('Lecture seule');return}createModal({space:ST.ex.sp});return}
    if(!el.dataset.parent&&(ST.route.v==='explorer'||ST.route.v==='space')){const p=[...ST.ex.path].reverse().find(i=>ST.all[i]&&ST.all[i].type==='folder');if(p)el={dataset:{parent:p}}}
    create0(el,e)},
  pal:()=>palette(),
  pick:(el,e)=>{if(!matchMedia('(min-width:1000px)').matches)return;e.preventDefault();collPick(el.dataset.id)},
  facet:el=>{ST.cf[ST.route.c]=el.dataset.f||'';collDraw()},
  ex:(el,e)=>{const id=el.dataset.id,n=ST.all[id];
    if(!matchMedia('(min-width:800px)').matches&&!(ST.kids[id]||[]).length&&n.type!=='folder')return;
    e.preventDefault();ST.ex={sp:ST.ex.sp,path:[...ST.ex.path.slice(0,+el.dataset.d),id]};LS.set('ex',ST.ex);render(true)},
  exback:()=>{ST.ex.path.pop();LS.set('ex',ST.ex);render(true)},
  exgo:(el,e)=>{e&&e.preventDefault();closePops();const n=ST.all[el.dataset.id];if(!n)return;exSet(n);go('#explorer')},
  locate:(el,e)=>ACT.exgo(el,e)
});
let cqT=0;
document.addEventListener('input',e=>{if(e.target.id==='cq'){ST.cq[ST.route.c]=e.target.value;clearTimeout(cqT);cqT=setTimeout(collDraw,100)}});
document.addEventListener('keydown',e=>{
  if(ST.route.v!=='coll'||!$('#ov').hidden||!$('#mlr'))return;
  const inF=e.target.closest('input,textarea,select,[contenteditable]');if(inF&&e.target.id!=='cq')return;
  const c=ST.route.c,dn=e.key==='ArrowDown'||(!inF&&e.key==='j'),up=e.key==='ArrowUp'||(!inF&&e.key==='k');
  if(dn||up){const rows=$$('#mlr .mr');if(!rows.length)return;const i=rows.findIndex(a=>a.dataset.id===ST.sel[c]);const nx=rows[Math.max(0,Math.min(rows.length-1,i+(dn?1:-1)))];e.preventDefault();collPick(nx.dataset.id,1)}
  if(e.key==='Enter'&&ST.sel[c]&&!e.target.closest('a,button')){e.preventDefault();go('#p-'+ST.sel[c])}
});
$('#view').addEventListener('dblclick',e=>{const a=e.target.closest('[data-act=ex],[data-act=pick]');if(a)go('#p-'+a.dataset.id)});
$('#view').addEventListener('scroll',()=>{const v=$('#view'),max=v.scrollHeight-v.clientHeight;$('#prog').style.width=ST.route.v==='page'&&max>300?Math.min(100,v.scrollTop/max*100)+'%':'0'},{passive:true});
}

