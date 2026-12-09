(() => {
const rb=[...document.querySelectorAll('.mj-filter button')], ib=[...document.querySelectorAll('.mj-chips button')], cs=[...document.querySelectorAll('.mj')], empty=document.querySelector('.mj-empty');
const row=document.querySelector('.mj-chips'), dd=document.querySelector('.mj-dd'), ddb=dd.querySelector('.mj-ddb'), menu=dd.querySelector('.mj-menu'), ddt=ddb.querySelector('.t');
const allB=ib.find(b=>b.dataset.i==='all'), inds=ib.filter(b=>b!==allB);
let role='all', ind='all'; const STEP=16; let lim=STEP; const more=document.querySelector('.mj-more');
const okR=(c,r)=>r==='all'||c.dataset.roles.split(' ').includes(r), okI=(c,i)=>i==='all'||c.dataset.ind===i;
const cnt=(r,i)=>cs.filter(c=>okR(c,r)&&okI(c,i)).length;
const mq=matchMedia('(max-width:860px)');
function closeMenu(){menu.hidden=true;ddb.setAttribute('aria-expanded','false');}
function layout(){
  const k=new Map(inds.map(b=>[b,cnt(role,b.dataset.i)]));
  const vis=inds.filter(b=>k.get(b)>0).sort((a,b)=>(a.dataset.i==='otros')-(b.dataset.i==='otros')||k.get(b)-k.get(a)||a.textContent.localeCompare(b.textContent));
  inds.forEach(b=>{b.hidden=k.get(b)===0; b.querySelector('span').textContent=k.get(b);});
  allB.querySelector('span').textContent=cnt(role,'all');
  row.append(allB,...vis); inds.filter(b=>b.hidden).forEach(b=>row.append(b));
  closeMenu(); dd.hidden=true;
  if(!mq.matches){
    dd.hidden=false;
    const inRow=()=>vis.filter(b=>b.parentNode===row);
    while(row.scrollWidth>row.clientWidth+1 && inRow().length>1){ menu.prepend(inRow().pop()); }
    if(!menu.querySelector('button:not([hidden])')) dd.hidden=true;
  }
  ib.forEach(b=>{const on=b.dataset.i===ind; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); if(b.parentNode===menu) b.setAttribute('role','menuitemradio'); else b.removeAttribute('role');});
  const sel=menu.querySelector('button.on');
  ddb.classList.toggle('on',!!sel); ddt.textContent=sel?sel.firstChild.textContent.trim():'Más';
}
function apply(){
  if(ind!=='all'&&cnt(role,ind)===0) ind='all';
  let n=0; cs.forEach(c=>{const m=okR(c,role)&&okI(c,ind); if(m) n++; const v=m&&n<=lim; c.hidden=!v; if(!v) c.classList.remove('open');});
  const rest=n-lim; more.hidden=rest<=0; if(rest>0) more.querySelector('span').textContent=rest;
  empty.hidden=n>0;
  rb.forEach(b=>{b.querySelector('span').textContent=cs.filter(c=>okR(c,b.dataset.f)&&okI(c,ind)).length; const on=b.dataset.f===role; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);});
  layout();
}
rb.forEach(b=>b.addEventListener('click',()=>{lim=STEP;role=b.dataset.f;apply();}));
ib.forEach(b=>b.addEventListener('click',()=>{lim=STEP;ind=(ind===b.dataset.i&&b.dataset.i!=='all')?'all':b.dataset.i;apply();}));
ddb.addEventListener('click',e=>{e.stopPropagation();const o=menu.hidden;menu.hidden=!o;ddb.setAttribute('aria-expanded',o);if(o)(menu.querySelector('button.on')||menu.querySelector('button:not([hidden])')).focus();});
document.addEventListener('click',e=>{if(!dd.contains(e.target))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();ddb.focus();}});
let rt; addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,120);});
more.addEventListener('click',()=>{lim+=STEP;apply();});
const touch=matchMedia('(hover:none)');
cs.forEach(c=>{
  c.addEventListener('click',e=>{ if(!touch.matches||e.target.closest('a')) return; const o=!c.classList.contains('open'); cs.forEach(x=>x.classList.remove('open')); c.classList.toggle('open',o); });
  c.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ if(e.target!==c) return; e.preventDefault(); c.classList.toggle('open'); } if(e.key==='Escape'){c.classList.remove('open');} });
});
apply();
if(document.fonts) document.fonts.ready.then(layout);
})();
