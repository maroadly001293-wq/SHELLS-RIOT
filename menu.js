'use strict';
const jump=()=>{if(me&&me.ground&&!me.dead)me.v.y=8};
let move={x:0,y:0},look,joy;const keys={};
const BOW_X=$('x').innerHTML;
const toggle=()=>throwGun();$('sw').textContent='THROW';
for(const [id,f] of[['sw',toggle],['fire',fire],['jump',jump],['rel',reload],['view',()=>fps=!fps],['res',()=>respawn()],['ko',()=>{if(!me.dead){me.sus||juice(at(me,'spine_03'),V(),40);hurt(me,999)}}]])$(id).onpointerdown=e=>{e.stopPropagation();f()};

R.domElement.onpointerdown=e=>{
  const fx=cfg.layout?.joy?.[0],near=fx&&Math.hypot(e.clientX-fx.x*innerWidth,e.clientY-fx.y*innerHeight)<75*fx.s;
  const mouse=e.pointerType=='mouse';
  if(mouse&&!LAB&&!menu&&!document.pointerLockElement){try{R.domElement.requestPointerLock()?.catch?.(()=>{})}catch{}}
  if(!mouse&&!joy&&(fx?near:e.clientX<innerWidth/2)){joy={id:e.pointerId,x:fx?fx.x*innerWidth:e.clientX,y:fx?fx.y*innerHeight:e.clientY,r:55*(fx?fx.s:1)};if(!fx)Object.assign($('joy').style,{display:'block',left:joy.x-59+'px',top:joy.y-59+'px'})}
  else{look={id:e.pointerId,x:e.clientX,y:e.clientY};if(mouse&&e.button==0)fire()}};
R.domElement.oncontextmenu=e=>e.preventDefault();
const turn=(dx,dy,k)=>{yaw-=dx*k*cfg.sens;pitch=T.MathUtils.clamp(pitch-dy*k*cfg.sens,-1.45,1.3)};
onpointermove=e=>{
  if(document.pointerLockElement&&e.pointerType=='mouse'){if(!menu)turn(e.movementX,e.movementY,.0025);return}
  if(joy&&e.pointerId==joy.id){move.x=T.MathUtils.clamp((e.clientX-joy.x)/joy.r,-1,1);move.y=T.MathUtils.clamp((e.clientY-joy.y)/joy.r,-1,1)}
  if(look&&e.pointerId==look.id){yaw-=(e.clientX-look.x)*.006*cfg.sens;pitch=T.MathUtils.clamp(pitch-(e.clientY-look.y)*.005*cfg.sens,-1.45,1.3);look.x=e.clientX;look.y=e.clientY}};
onpointerup=onpointercancel=e=>{if(joy&&e.pointerId==joy.id){joy=null;move={x:0,y:0};if(!cfg.layout?.joy)$('joy').style.display='none'}if(look&&e.pointerId==look.id)look=null};
onkeydown=e=>{if(menu)return;keys[e.code]=1;if(e.code=='Space')jump();if(e.code=='KeyR')reload();if(e.code=='KeyQ')toggle();if(e.code=='KeyV')fps=!fps;if(e.code=='KeyM')openMenu()};onkeyup=e=>keys[e.code]=0;
// leaving the window must not leave a key or the stick held down
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;joy=look=null;move={x:0,y:0};if(!cfg.layout?.joy)$('joy').style.display='none'});


let menu=false;const SKINS={Snow:null,'Cotton Candy':0xff9fd0,Midnight:0x55557a,Golden:0xffc83d};
let cfg={vol:1,sens:1,skin:'Snow',char:'mckenzie'};try{Object.assign(cfg,JSON.parse(localStorage.getItem('sr-cfg')))}catch{}
const save=()=>{try{localStorage.setItem('sr-cfg',JSON.stringify(cfg))}catch{}};
function skin(n){cfg.skin=n;save();me.body.traverse(o=>{if(o.isMesh&&o.material.name=='Material.001'){o.userData.base??=o.material.color.getHex();o.material.color.set(SKINS[n]??o.userData.base)}})}
function openMenu(){if(me.dead)respawn();menu=true;document.exitPointerLock?.();joy=look=null;move={x:0,y:0};if(!cfg.layout?.joy)$('joy').style.display='none';document.body.classList.add('menu')}
function closeMenu(){menu=false;C.clearViewOffset();document.body.classList.remove('menu')}
function menuCam(t){
  const w=innerWidth,h=innerHeight;w>h?C.setViewOffset(w,h,-w*.2,0,w,h):C.setViewOffset(w,h,0,h*.22,w,h);
  const a=me.yaw+(tab?spin:Math.sin(t*.35)*.5),far=tab=='guns'?1.8:2.8,to=me.p.clone().add(V(0,.8,0)),d=V(-Math.sin(a),.12,-Math.cos(a)).normalize(),hit=oct.rayIntersect(new T.Ray(to,d));
  C.position.copy(to).addScaledVector(d,hit?Math.max(.9,Math.min(far,hit.distance-.2)):far);C.lookAt(to);me.bones.head.scale.setScalar(1);
}
let tab=null,spin=0,drag=null;
function pane(html,isShop){const p=$('pane');p.innerHTML=html+'<button id="back">BACK</button>';p.className=isShop?'shop':'';p.style.display='block';$('side').style.visibility=isShop?'hidden':'';
  $('back').onclick=()=>{p.style.display='none';$('side').style.visibility='';tab=null;spin=0}}
function shop(next){
  tab=next;const on=c=>c?'on':'';
  pane(`<div class="row"><button data-t="chars" class="${on(tab=='chars')}">CHARACTERS</button><button data-t="guns" class="${on(tab=='guns')}">WEAPONS</button></div>`+(tab=='chars'
    ?`<div class="row"><button data-c="mckenzie" class="${on(cfg.char=='mckenzie')}">McKenzie</button><button data-c="king" class="${on(cfg.char=='king')}">The King</button><button data-c="knight" class="${on(cfg.char=='knight')}">The Knight</button><button data-c="suspect" class="${on(cfg.char=='suspect')}">Compressed Suspect</button></div>`+(cfg.char=='knight'?'<p>Brave. Fragile. Dramatic.</p>':cfg.char=='king'?'<p>No hands needed. Long live the King!</p>':cfg.char=='suspect'?'<p>Floats on CO2 foam. ffffffff!</p>':'<p>Fur color</p><div class="row">'+Object.keys(SKINS).map(n=>`<button data-s="${n}" class="${on(n==cfg.skin)}">${n}</button>`).join('')+'</div>')
    :'<div class="row"><button data-w="bow" class="'+on(me.wep=='bow')+'">bow</button><button data-w="flare" class="'+on(me.wep=='flare')+'">flare-gun</button><button data-w="slug" class="'+on(me.wep=='slug')+'">Peanut Slugger</button><button data-w="chess" class="'+on(me.wep=='chess')+'">Chess Gun</button><button data-w="twin" class="'+on(me.wep=='twin')+'">Twin Trouble</button></div><p>'+(me.wep=='twin'?'Two guns, 4 shells, 20 balls each<br>Hold FIRE: fire everything<br>Curse: you see old VHS':me.wep=='chess'?'2 handfuls of chessmen<br>Hold FIRE: THE ROOK (every 30 s)':me.wep=='slug'?'Sorry! Only ONE shell fits, because somebody stuffed the magazine with peanut butter!<br>70 damage up to 20 m<br>Headshots up to 25 m':me.wep=='bow'?'2 shells<br>1 m: one-shot<br>Headshots up to 5 m':'Very short range<br>Explodes every shot<br>Shoot the floor to fly')+'</p>')+'<p>Drag the character to turn it</p>',true);
  for(const b of $('pane').querySelectorAll('[data-t]'))b.onclick=()=>shop(b.dataset.t);
  for(const b of $('pane').querySelectorAll('[data-w]'))b.onclick=()=>{cfg.weapon=b.dataset.w;save();equip(me,cfg.weapon);shop(tab)};
  for(const b of $('pane').querySelectorAll('[data-c]'))b.onclick=()=>{if(b.dataset.c!=cfg.char&&(me.dead||me.stun>0))respawn();cfg.char=b.dataset.c;save();setChar(me,cfg.char=='suspect');shop(tab)};
  for(const b of $('pane').querySelectorAll('[data-s]'))b.onclick=()=>{skin(b.dataset.s);shop(tab)};
}
$('menu').onpointerdown=e=>{if(tab&&e.target==$('menu'))drag=e.clientX};
addEventListener('pointermove',e=>{if(drag!=null){spin-=(e.clientX-drag)*.01;drag=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>drag=null);
function startMatch(arena){
  if(TRAIN||team!=arena){TRAIN=false;setMap(arena)}
  closeMenu();document.documentElement.requestFullscreen?.().catch(()=>{});
}
$('arena').onclick=()=>startMatch(true);
$('play').onclick=()=>startMatch(false);
const full=$('full');full.hidden=!document.documentElement.requestFullscreen;
full.onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})};
$('shop').onclick=()=>shop('chars');$('mb').onclick=openMenu;
$('opts').onclick=()=>{
  pane(`<h2>Sound</h2><input id="vol" type="range" min="0" max="1" step=".05" value="${cfg.vol}"><h2>Look speed</h2><input id="sens" type="range" min=".4" max="2" step=".1" value="${cfg.sens}"><br><br><button id="layout" style="max-width:260px;margin:10px auto;display:block">EDIT BUTTONS</button><button id="poselab" style="max-width:260px;margin:10px auto;display:block">POSE LAB</button>`);
  $('layout').onclick=editLayout;$('poselab').onclick=openLab;
  for(const k of['vol','sens'])$(k).oninput=e=>{cfg[k]=+e.target.value;save()};
};
$('quit').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();window.close();$('bye').style.display='block'};
$('again').onclick=()=>$('bye').style.display='none';

