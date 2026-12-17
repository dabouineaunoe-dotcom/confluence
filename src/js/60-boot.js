/* ---------- boot ---------- */
async function loadSeed(){
  try{
    const r=await fetch('data/seed.json');if(!r.ok)throw new Error(r.status);
    const total=+r.headers.get('content-length')||0;const rd=r.body.getReader();let got=0,ch=[];
    for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);got+=value.length;$('#ldt')&&($('#ldt').textContent=(got/1048576).toFixed(1)+' Mo reçus'+(total?' sur '+(total/1048576).toFixed(1):''));$('#ldb')&&($('#ldb').style.width=(total?Math.min(100,got/total*100):Math.min(95,5+got/60000))+'%')}
    const buf=new Uint8Array(got);let o=0;for(const c of ch){buf.set(c,o);o+=c.length}
    return JSON.parse(new TextDecoder().decode(buf));
  }catch(e){console.warn('seed',e);return {spaces:[{key:'Kirving',name:'Kirving',color:'#006ca3',type:'global',desc:'Espace principal'}],nodes:[],failed:true}}
}
async function start(hot){
  if(hot&&hot.draft){ST.draft=hot.draft;LS.set('draft.'+hot.draft.id,hot.draft)}
  ST.seed=await loadSeed();rebuild();ST.loaded=true;ST.route=parse();
  if(ST.seed.failed)setTimeout(()=>toast('Contenu importé introuvable : servez ce dossier via un serveur web (voir README).'),400);
  render();
  initBackend();
}
const H=window.claude&&window.claude.hot;
H&&H.ready?H.ready(start):start((H&&H.data)||{});