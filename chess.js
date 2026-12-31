'use strict';
// ---- Chess Gun + The King ----
// delay: seconds between the shout starting and the rook leaving the barrel
const ROOK={cd:30,hold:.8,delay:1.5,speed:8,life:5,radius:3};
const rooks=[],PIECES={},AMMOSET=[];let kingModel;
AMMO.chess=Infinity;NAMES.chess='Chess Gun';POSES.chess??={...structuredClone(POSES.bow),gun:[.23,-.25,-.5],size:.82};
const WHITE=new T.MeshStandardMaterial({color:0xf4efe2,roughness:.55}),BLACK=new T.MeshStandardMaterial({color:0x2c2a33,roughness:.45});
sfx.rook=new Audio(URLS['rook.mp3']);

// bake one mesh into world space, centred, 1 unit tall
function bake(node){
  const geos=[];node.traverse(o=>{if(o.isMesh){let g=o.geometry.clone().applyMatrix4(o.matrixWorld);geos.push(g.index?g.toNonIndexed():g)}});
  const pos=[],nor=[];for(const g of geos){for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.center();g.computeBoundingBox();const k=1/(g.boundingBox.max.y-g.boundingBox.min.y);return g.scale(k,k,k);
}
function piece(name,h,m){const o=new T.Mesh(PIECES[name],m||(name[0]=='W'?WHITE:BLACK));o.scale.setScalar(h);return o}
function makeChess(board,king){
  board.updateMatrixWorld(true);
  for(const c of'WB')for(const [n,key] of[['Pawn_1','P'],['Knight_1','N'],['Bishop_1','I'],['Rook_1','R'],['King','K'],['Queen','Q']]){
    PIECES[c+key]=bake(board.getObjectByName(c+'_'+n));if(key!='R')AMMOSET.push(c+key)}
  // the gun: two chessmen lying down as barrels (bases are the muzzles)
  const g=new T.Group(),add=(o,x,y,z,rx=0)=>{o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o};
  add(piece('WQ',.54),.055,0,-.15,Math.PI/2);add(piece('BK',.54),-.055,0,-.15,Math.PI/2);
  add(piece('BN',.2),0,.06,.13);add(piece('WI',.2),0,-.09,.15,-.35);
  add(piece('BP',.09),0,.08,-.36);add(piece('WP',.09),0,-.07,.02,Math.PI);
  gunModelChess=g;
  // the king: left half white, right half black
  king.updateMatrixWorld(true);const k=bake(king),p=k.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i+=3){const c=p.getX(i)+p.getX(i+1)+p.getX(i+2)<0?.9:.025;col.fill(c,i*3,i*3+9)}
  k.setAttribute('color',new T.BufferAttribute(col,3));
  kingModel=new T.Mesh(k,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide}));kingModel.scale.setScalar(1.5);
}
let gunModelChess;
const actor0=actor;
actor=()=>{const a=actor0();a.guns.chess=gunModelChess.clone();a.guns.chess.visible=false;S.add(a.guns.chess);
  a.ammoFx=new T.Group();for(let i=0;i<7;i++)a.ammoFx.add(piece(AMMOSET[i%AMMOSET.length],.09));a.ammoFx.visible=false;S.add(a.ammoFx);return a};

// The King reuses the "no body" slot of the Suspect
const setChar0=setChar;
setChar=(a,on)=>{
  const king=on=='king'||(a==me&&cfg.char=='king');
  if(a.sus&&!!a.sus.king!=king)setChar0(a,false);
  if(!king)return setChar0(a,on);
  if(!a.sus){const root=new T.Group();root.add(kingModel.clone());S.add(root);
    a.sus={king:true,root,model:root,hands:[new T.Group(),new T.Group()],head:[],thrust:{scale:V()},trail:V()}}
  a.body.visible=false;
};
const poseSus0=poseSus;
poseSus=(a,dt,...r)=>{
  if(!a.sus.king)return poseSus0(a,dt,...r);
  const s=a.sus.root,lv=a.v.clone().applyAxisAngle(UP,-a.yaw);
  s.visible=!(a==me&&fps&&!menu);
  s.position.copy(a.p);s.position.y+=.85+Math.sin(performance.now()/300+a.yaw)*.06;
  s.rotation.set(T.MathUtils.clamp(lv.z*.05,-.35,.35),a.yaw,T.MathUtils.clamp(-lv.x*.05,-.35,.35),'YXZ');s.updateMatrixWorld(true);
};
// defeated: topples like a captured piece
const flySus0=flySus;
flySus=(a,dt)=>{
  if(!a.sus.king)return flySus0(a,dt);
  const g=a.rag,p=g.p.pelvis,s=a.sus.root;s.visible=true;
  g.v.y-=18*dt;p.addScaledVector(g.v,dt);g.v.x*=.98;g.v.z*=.98;
  const h=oct.sphereIntersect(new T.Sphere(p,.3));if(h){p.addScaledVector(h.normal,h.depth);g.v.y=Math.max(0,g.v.y)}
  s.position.copy(p);s.rotation.z+=(Math.PI/2-s.rotation.z)*Math.min(1,dt*6);
};

// handful of pieces flying out of the muzzle (looks only; damage is in fire())
function spray(a,dir){
  const from=a.gun.localToWorld(V(0,0,-.5));
  for(let i=0;i<9;i++){const m=piece(AMMOSET[Math.random()*AMMOSET.length|0],.14);m.position.copy(from);S.add(m);
    debris.push({g:m,v:dir.clone().multiplyScalar(14+Math.random()*8).add(V(rnd(4),rnd(3)+1,rnd(4))),t:2.6,bounced:true,hit:true})}
}
// reload: a fistful of pieces stuffed into the muzzle
function stuffing(a){
  const on=a.wep=='chess'&&a.has&&a.rel>=0&&!a.dead&&actors.includes(a),u=a.rel/WEAPON.reload;
  if(a.wep=='chess'&&a.rel>=0){a.ejected=1;a.sh.visible=false}
  a.ammoFx.visible=on&&u>.25&&u<.82;if(!a.ammoFx.visible)return;
  const k=T.MathUtils.smoothstep(u,.3,.75),muzzle=a.gun.localToWorld(V(0,0,-.46)),start=a.gun.localToWorld(V(-.45,-.35,-.35));
  a.ammoFx.position.copy(start.lerp(muzzle,k));
  a.ammoFx.children.forEach((m,i)=>{m.position.set(Math.cos(i*.9),Math.sin(i*1.7),Math.sin(i*.9)).multiplyScalar(.08*(1-k*.75));m.rotation.set(i,i*2+u*5,i*.5)});
}

// ---- the ROOK ----
const rookReady=a=>a.wep=='chess'&&a.has&&!a.dead&&!(a.rook>0)&&!(a.stun>0)&&!(a.charge>0);
function callRook(a){
  if(!rookReady(a))return false;a.rook=ROOK.cd;a.charge=ROOK.delay;
  hush(a);const s=a.shout=sfx.rook.cloneNode();s.volume=loud(a);s.play().catch(()=>{});
  popup(a.p.clone().add(V(0,2,0)),'THE ROOOOOOK!!!','#ffd23a',.6);return true;
}
const hush=a=>{a.shout?.pause();a.shout=null};
function launchRook(a){
  const dir=a==me?aim().dir:V(0,0,-1).applyAxisAngle(UP,a.yaw);
  const eye=a.p.clone().add(V(0,eyeH,0)),w=oct.rayIntersect(new T.Ray(eye,dir));
  const g=piece('WR',.9,BLACK.clone());g.material.color.set(0xd8262c);g.material.emissive.set(0x551100);
  g.position.copy(eye).addScaledVector(dir,w?Math.max(.1,Math.min(1,w.distance-.45)):1);S.add(g);
  rooks.push({g,by:a,t:0,v:dir.multiplyScalar(ROOK.speed)});a.kv+=40;if(a==me)SHAKE=.1;play('pump');
}
function boomRook(i){
  const r=rooks[i],p=r.g.position;rooks.splice(i,1);S.remove(r.g);r.g.material.dispose();
  for(const c of[0xffffff,0xffd23a,0xff5a1f,0x333333])puff(p,c,14);
  popup(p.clone(),'CHECKMATE!','#ff5a1f',.7);voice(sfx.shot,cfg.vol,.45);
  if(C.position.distanceTo(p)<8)SHAKE=.12;
  for(const a of actors){if(a.dead||a==r.by||a.team==r.by.team)continue;
    const to=a.p.clone().add(V(0,.8,0)).sub(p),d=to.length();if(d>ROOK.radius)continue;to.normalize();
    const w=oct.rayIntersect(new T.Ray(p.clone(),to));if(w&&w.distance<d-.4)continue;
    hurt(a,d<=1.2?100:Math.round(T.MathUtils.mapLinear(d,1.2,ROOK.radius,90,35)),to.multiplyScalar(10).add(V(0,6,0)),r.by,'rook')}
}
function flyRooks(dt){
  for(let i=rooks.length;i--;){const r=rooks[i],p=r.g.position;r.t+=dt;
    let foe=null,near=1e9;for(const a of actors){if(a.dead||a==r.by||a.team==r.by.team)continue;const l=a.p.distanceTo(p);if(l<near){near=l;foe=a}}
    if(foe)r.v.lerp(foe.p.clone().add(V(0,.8,0)).sub(p).setLength(ROOK.speed),1-Math.exp(-dt*3));
    p.addScaledVector(r.v,dt);r.g.rotation.y+=dt*9;puff(p.clone().addScaledVector(r.v,-.06),0xffa020,1);
    const shot=foe&&foe!=me&&near<7&&Math.random()<dt*.5;
    if(shot)play('shot');
    if(shot||r.t>ROOK.life||near<1.1&&foe.p.clone().add(V(0,.8,0)).distanceTo(p)<.85||oct.sphereIntersect(new T.Sphere(p,.25)))boomRook(i);
  }
}
// any shot by the player can pop a rook
const bang0=bang;
bang=w=>{bang0(w=='chess'?'bow':w);
  const ray=new T.Ray(C.position.clone(),C.getWorldDirection(V())),wall=oct.rayIntersect(ray);
  for(let i=rooks.length;i--;){const p=rooks[i].g.position;
    if(ray.distanceSqToPoint(p)<.3&&(!wall||p.distanceTo(ray.origin)<wall.distance))boomRook(i)}
};
const clear0=clearItems;
clearItems=()=>{clear0();for(const r of rooks)S.remove(r.g);rooks.length=0;for(const a of everyone){a.charge=0;hush(a)}};
const die1=die;
die=(a,push)=>{a.charge=0;hush(a);if(a==me){a.rook=0;document.exitPointerLock?.()}die1(a,push)};

// FIRE: tap = shoot, long press = rook (only while it is charged)
let held=null;
const fb=$('fire');fb.insertAdjacentHTML('beforeend','<i style="position:absolute;inset:-4px;border-radius:50%;pointer-events:none"></i>');
fb.onpointerdown=e=>{e.stopPropagation();
  if(!me||!rookReady(me))return fire();
  clearTimeout(held?.t);held={id:e.pointerId,t:setTimeout(()=>{held=null;if(!menu)callRook(me)},ROOK.hold*1000)}};
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(held&&e.pointerId==held.id){clearTimeout(held.t);held=null;if(n=='pointerup')fire()}},true);
addEventListener('blur',()=>{clearTimeout(held?.t);held=null});
addEventListener('keydown',e=>{if(e.code=='KeyE'&&!menu)callRook(me)});

let ringWas;
const step1=step;
step=(dt,t)=>{
  step1(dt,t);
  for(const a of everyone){
    if(!menu&&a.rook>0)a.rook-=dt;
    if(a.charge>0){a.charge-=dt;if(a.dead||a.stun>0||a.wep!='chess'||!a.has){a.charge=0;hush(a)}else if(a.charge<=0){a.charge=0;launchRook(a)}}
    if(a.shout&&(a.dead||a.stun>0))hush(a);
    stuffing(a);
  }
  flyRooks(dt);
  const state=me.wep+Math.ceil(Math.max(0,me.rook||0)*5);if(state==ringWas)return;ringWas=state;
  document.querySelectorAll('.ctl[data-k="fire"] i').forEach(i=>{i.style.display=me.wep=='chess'?'':'none';
    i.style.boxShadow=me.rook>0?'none':'0 0 14px 6px #ffd23a';i.style.background=me.rook>0?`conic-gradient(transparent ${100-me.rook/ROOK.cd*100}%,#0008 0)`:''});
};
// bots
const ai1=ai;
ai=(a,dt)=>{
  ai1(a,dt);
  if(TRAIN||LAB||!rookReady(a))return;
  for(const o of actors){if(o.team==a.team||o.dead||o.safe>0)continue;const to=o.p.clone().sub(a.p),d=to.length();
    if(d<4||d>18||oct.rayIntersect(new T.Ray(a.p.clone().add(V(0,eyeH,0)),to.normalize()))?.distance<d)continue;
    a.yaw=Math.atan2(-to.x,-to.z);callRook(a);break}
};
const place1=place;
place=(a,away)=>{place1(a,away);a.charge=0;
  if(a!=me&&a.sus?.king)equip(a,'chess');
  if(a!=me)a.rook=6+Math.random()*8};
