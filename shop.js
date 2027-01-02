'use strict';
// ---- full-screen shop and the Play screen ----
const css=document.createElement('style');css.textContent=`
#menu #arena{display:none}#side{background:#3a1d0fe6!important}
#scr{inset:0;z-index:8;display:none;background:radial-gradient(#5a3018,#1d0d08);overflow:auto;padding:14px;box-sizing:border-box;font-family:'Luckiest Guy',Impact,sans-serif}
#scr div,#scr button,#scr canvas{position:static}
#scr button{width:auto;height:auto;border-radius:14px;padding:10px 18px;font:18px 'Luckiest Guy',Impact,sans-serif;background:#d22626;color:#fff}
#scr .row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px}
#scr .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}
#scr .card{background:#8a5a34;color:#fff;min-height:150px}#scr .card img{display:block;width:100%;height:150px;object-fit:contain}
#scr .on{outline:5px solid #ffd23a}#scr button:disabled{opacity:.45}
#scr .view{display:flex;flex-wrap:wrap;gap:16px}#scr canvas{flex:1 1 380px;height:68vh;min-width:0;touch-action:none;background:#0004;border-radius:18px}
#scr .info{flex:1 1 260px;font:bold 17px sans-serif}#scr .stat{height:16px;background:#0006;border-radius:9px;margin:4px 0 12px}#scr .stat i{display:block;height:100%;border-radius:9px;background:#ffb02e}`;
document.head.append(css);
const scr=document.createElement('div');scr.id='scr';document.body.append(scr);
// d: damage, s: speed, r: range (bars out of 10)
const GUNS={
 bow:{n:'Bow',d:8,s:6,r:3,info:'100 damage at 1 m, 20 at 5 m. 2 shells.',a:'Head shot kills up to 5 m',c:'Coming soon'},
 flare:{n:'Flare gun',d:9,s:3,r:2,info:'100 damage up to 2 m, reaches 3.5 m.',a:'Shoot the floor to fly',c:'The barrel explodes on every shot'},
 slug:{n:'Peanut Slugger',d:7,s:2,r:9,info:'70 damage up to 20 m.',a:'Deafening blast; head shot up to 25 m',c:'Peanut butter: only one shell fits'},
 chess:{n:'Chess Gun',d:7,s:6,r:4,info:'2 handfuls of chessmen.',a:'Hold FIRE: THE ROOK, every 30 s',c:'Coming soon'},
 twin:{n:'Twin Trouble',d:10,s:4,r:3,info:'Two guns, 4 shells, 20 balls each.',a:'Hold FIRE: fire everything',c:'You see old VHS'}};
const CHARS={mckenzie:{n:'McKenzie',info:'Proud owner of a very big tail.'},king:{n:'The King',info:'No hands needed.'},knight:{n:'The Knight',info:'Brave. Fragile. Dramatic.'},suspect:{n:'Compressed Suspect',info:'Floats on CO2 foam.'}};
let view=null;const icons={};
function studio(){
  if(view)return view;
  const cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
  const s=new T.Scene(),c=new T.PerspectiveCamera(35,1,.05,50),hold=new T.Group();
  const sun2=new T.DirectionalLight(0xffffff,1.6);sun2.position.set(2,3,4);s.add(hold,sun2,new T.HemisphereLight(0xffffff,0x886644,2.2));
  view={cv,r,s,c,hold,dist:3,id:0};
  const pts=new Map();let pinch=0;
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);view.spin=false};
  cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);pinch=0};
  cv.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,e);
    if(pts.size==1){hold.rotation.y+=(e.clientX-o.clientX)*.012;hold.rotation.x=T.MathUtils.clamp(hold.rotation.x+(e.clientY-o.clientY)*.012,-1.4,1.4)}
    else{const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)view.dist=T.MathUtils.clamp(view.dist*pinch/d,1.2,6);pinch=d}};
  cv.onwheel=e=>{e.preventDefault();view.dist=T.MathUtils.clamp(view.dist*(1+e.deltaY*.001),1.2,6)};
  return view;
}
// a centred copy of a weapon or character, about 1.6 units big
function model(id){
  let o;
  if(GUNS[id]){o=me.guns[id].clone();o.position.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);if(id=='twin'){const a=o,b=o.clone();a.position.x=-.16;b.position.x=.16;o=new T.Group();o.add(a,b)}}
  else{const p=patrons.find(a=>a.id==id);o=new T.Group();for(const x of p.sus?[p.sus.root,...p.sus.hands]:p.kn?[p.kn.root]:[p.root])o.add(clone(x))}
  o.traverse(x=>{x.visible=true;x.frustumCulled=false});
  o.updateMatrixWorld(true);const b=new T.Box3().setFromObject(o),size=b.getSize(V()),k=1.6/Math.max(size.x,size.y,size.z);
  o.position.sub(b.getCenter(V()));const g=new T.Group();g.add(o);g.scale.setScalar(k);return g;
}
function draw(w,h){const v=view;v.r.setSize(w,h,false);v.c.aspect=w/h;v.c.updateProjectionMatrix();v.c.position.set(0,.15,v.dist);v.c.lookAt(0,0,0);v.r.render(v.s,v.c)}
function thumb(id){
  if(icons[id])return icons[id];const v=studio();v.hold.clear();v.hold.add(model(id));
  v.hold.rotation.set(.15,GUNS[id]?Math.PI/2.4:Math.PI,0);v.dist=3;draw(300,220);return icons[id]=v.cv.toDataURL();
}
function open_(html){if(view)view.id++;scr.innerHTML=html;scr.style.display='block'}
const shut=()=>{if(view)view.id++;scr.style.display='none'};
function shop(next='guns'){
  const list=next=='guns'?GUNS:CHARS,mine=next=='guns'?me.wep:cfg.char;
  open_(`<div class="row"><button data-x>BACK</button><button data-t="guns" class="${next=='guns'?'on':''}">WEAPONS</button><button data-t="chars" class="${next=='chars'?'on':''}">CHARACTERS</button></div><div class="grid">`+
    Object.entries(list).map(([id,g])=>`<button class="card ${id==mine?'on':''}" data-i="${id}"><img src="${thumb(id)}" alt="">${g.n}</button>`).join('')+'</div>');
  scr.querySelector('[data-x]').onclick=shut;
  for(const b of scr.querySelectorAll('[data-t]'))b.onclick=()=>shop(b.dataset.t);
  for(const b of scr.querySelectorAll('[data-i]'))b.onclick=()=>showItem(b.dataset.i,next);
}
function showItem(id,tabName){
  const gun=tabName=='guns',g=(gun?GUNS:CHARS)[id],on=(gun?me.wep:cfg.char)==id;
  const stat=(n,v)=>`${n}<div class="stat"><i style="width:${v*10}%"></i></div>`;
  open_(`<div class="row"><button data-x>BACK</button></div><div class="view"><div class="info"><h2>${g.n}</h2><p>${g.info}</p>`+
    (gun?stat('Damage',g.d)+stat('Speed',g.s)+stat('Range',g.r)+`<p>Ability: ${g.a}</p><p>Curse: ${g.c}</p>`:'<p>Health 100</p><p>Ability: coming soon</p><p>Curse: coming soon</p>')+
    `<button data-eq>${on?'EQUIPPED':'EQUIP'}</button>`+(id=='mckenzie'?'<div class="row">'+Object.keys(SKINS).map(n=>`<button data-s="${n}" class="${n==cfg.skin?'on':''}">${n}</button>`).join('')+'</div>':'')+'<p>Drag to turn, pinch to zoom</p></div></div>');
  const v=studio(),mine=++v.id;scr.querySelector('.view').prepend(v.cv);
  v.hold.clear();v.hold.add(model(id));v.hold.rotation.set(0,gun?Math.PI/2:Math.PI,0);v.dist=3;v.spin=true;
  const loop=()=>{if(v.id!=mine)return;if(v.spin)v.hold.rotation.y+=.008;if(v.cv.clientWidth)draw(v.cv.clientWidth,v.cv.clientHeight);requestAnimationFrame(loop)};loop();
  scr.querySelector('[data-x]').onclick=()=>shop(tabName);
  scr.querySelector('[data-eq]').onclick=()=>{if(gun){cfg.weapon=id;save();equip(me,id)}else chooseChar(id);showItem(id,tabName)};
  for(const b of scr.querySelectorAll('[data-s]'))b.onclick=()=>{skin(b.dataset.s);tint();delete icons.mckenzie;showItem(id,tabName)};
}
// ---- Play: choose a mode, then a map ----
const MODES=[['FREE FOR ALL',false],['4v4 TEAMS',true],['ONE SHELL',null],['HAMMER PARTY',null]],PLACES=[['arena','Arena'],['cqb','CQB Arena'],['snow','Snow Arena']];
let lastMatch='';
function playScreen(mode){
  const back='<div class="row"><button data-x>BACK</button></div>';
  if(mode==null){
    open_(back+'<h2>Choose a mode</h2><div class="grid">'+MODES.map(([n,m],i)=>`<button class="card" data-m="${i}" ${m==null?'disabled':''}>${n}${m==null?'<br>coming soon':''}</button>`).join('')+'</div>');
    for(const b of scr.querySelectorAll('[data-m]'))b.onclick=()=>playScreen(MODES[b.dataset.m][1]);
    scr.querySelector('[data-x]').onclick=shut;return;
  }
  open_(back+'<h2>Choose a map</h2><div class="grid">'+PLACES.map(([id,n])=>`<button class="card" data-p="${id}">${n}</button>`).join('')+'</div>');
  scr.querySelector('[data-x]').onclick=()=>playScreen();
  for(const b of scr.querySelectorAll('[data-p]'))b.onclick=async()=>{
    if(b.dataset.p=='snow'){b.textContent='Loading…';await loadSnow()}
    const key=mode+b.dataset.p;window.mapPick=b.dataset.p;shut();
    if(TRAIN||key!=lastMatch){TRAIN=false;setMap(mode);lastMatch=key}
    closeMenu();document.documentElement.requestFullscreen?.().catch(()=>{});
  };
}
$('play').onclick=()=>playScreen();$('shop').onclick=()=>shop();
