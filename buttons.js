'use strict';
// ---- button layout editor: move, resize, copy (max 2 per button) ----
const IDS=['fire','jump','rel','sw','view','ko','mb','ins','bonk'],MAX=2;
const base=Object.fromEntries([...IDS,'joy'].map(id=>[id,$(id).style.cssText]));
let sel=null,grab=null;
function put(el,p){Object.assign(el.style,{left:p.x*innerWidth+'px',top:p.y*innerHeight+'px',right:'auto',bottom:'auto',margin:0,transform:`translate(-50%,-50%) scale(${p.s})`})}
function spot(el){const r=el.getBoundingClientRect();return{x:(r.left+r.width/2)/innerWidth,y:(r.top+r.height/2)/innerHeight,s:+el.dataset.s||1}}
function applyLayout(){
  document.querySelectorAll('.copy').forEach(e=>e.remove());sel=null;
  for(const id of[...IDS,'joy']){
    const main=$(id),list=cfg.layout?.[id];main.classList.add('ctl');main.dataset.k=id;main.style.cssText=base[id];main.dataset.s=1;main.classList.remove('sel');
    (list||[]).slice(0,id=='joy'?1:MAX).forEach((p,i)=>{
      const el=i?addCopy(id):main;el.dataset.s=p.s;if(id=='joy')el.style.display='block';put(el,p)});
  }
}
function addCopy(id){const m=$(id),c=m.cloneNode(true);c.removeAttribute('id');c.classList.add('copy');c.classList.remove('sel');c.onpointerdown=m.onpointerdown;m.after(c);return c}
const all=id=>[...document.querySelectorAll(`.ctl[data-k="${id}"]`)];
function store(id){cfg.layout??={};cfg.layout[id]=all(id).map(spot);save()}
function select(el){sel?.classList.remove('sel');sel=el;el?.classList.add('sel');
  const b=n=>$('ed').querySelector(`[data-e="${n}"]`),k=el?.dataset.k;
  b('minus').disabled=b('plus').disabled=!el;
  b('copy').disabled=!el||k=='joy'||all(k).length>=MAX;
  b('del').disabled=!el?.classList.contains('copy');}
function editLayout(){
  $('back').click();document.body.classList.remove('menu');document.body.classList.add('edit');
  applyLayout();showJoy();
}
addEventListener('pointerdown',e=>{
  if(!document.body.classList.contains('edit'))return;
  const el=e.target.closest?.('.ctl');if(e.target.closest?.('#ed'))return;
  e.stopPropagation();e.preventDefault();select(el);
  if(el){const p=spot(el);grab={el,id:e.pointerId,dx:p.x*innerWidth-e.clientX,dy:p.y*innerHeight-e.clientY}}
},true);
addEventListener('pointermove',e=>{if(!grab||e.pointerId!=grab.id)return;
  const c=T.MathUtils.clamp;put(grab.el,{x:c((e.clientX+grab.dx)/innerWidth,.03,.97),y:c((e.clientY+grab.dy)/innerHeight,.05,.95),s:+grab.el.dataset.s});grab.moved=true});
addEventListener('pointerup',()=>{if(grab?.moved)store(grab.el.dataset.k);grab=null});
addEventListener('pointercancel',()=>grab=null);
$('ed').onclick=e=>{
  const act=e.target.dataset.e,k=sel?.dataset.k;if(!act)return;
  if(act=='done'){document.body.classList.remove('edit');select(null);applyLayout();openMenu();return}
  if(act=='reset'){delete cfg.layout;save();applyLayout();showJoy();return}
  if(!sel)return;
  if(act=='plus'||act=='minus'){const p=spot(sel);p.s=T.MathUtils.clamp(p.s+(act=='plus'?.15:-.15),.55,1.9);sel.dataset.s=p.s;put(sel,p);store(k)}
  if(act=='copy'&&k!='joy'&&all(k).length<MAX){const p=spot(sel),c=addCopy(k);c.dataset.s=p.s;put(c,{x:p.x>.5?p.x-.1:p.x+.1,y:p.y,s:p.s});store(k);select(c)}
  if(act=='del'&&sel.classList.contains('copy')){sel.remove();select(null);store(k)}
};
function showJoy(){if(!cfg.layout?.joy){$('joy').style.display='block';put($('joy'),{x:.14,y:.72,s:1})}select(null)}
addEventListener('resize',()=>{const on=document.body.classList.contains('edit');applyLayout();if(on)showJoy()});
applyLayout();
const openSettings=$('opts').onclick;
$('opts').onclick=()=>{openSettings();const b=document.createElement('button');b.textContent='EDIT BUTTONS';b.style.cssText='max-width:260px;margin:10px auto;display:block';b.onclick=editLayout;$('back').before(b)};
