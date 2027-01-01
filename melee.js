'use strict';
// ---- toy hammer: side weapon. No damage, launches and stuns ----
const HAM={cd:10,swing:.5,stun:2,trip:.5,range:2.3,safe:1};
let hammerModel=null;
sfx.bonk=new Audio(URLS['bonk.mp3']);
const locked=a=>a.stun>0||a.sw>=0||a.trip>0;
const loud=a=>cfg.vol/(1+(a==me?0:C.position.distanceTo(a.p)*.15));

// button: picture of the hammer itself + cooldown shade
const hb=document.createElement('button');hb.id='bonk';
hb.style.cssText='right:232px;bottom:128px;padding:0';
hb.innerHTML='<img alt="hammer" draggable="false" style="width:100%;height:100%;pointer-events:none"><i style="position:absolute;inset:0;border-radius:50%;pointer-events:none"></i>';
$('jump').after(hb);
hb.onpointerdown=e=>{e.stopPropagation();swing(me)};
addEventListener('keydown',e=>{if(e.code=='KeyF'&&!menu)swing(me)});
addEventListener('pointerdown',e=>{if(me&&locked(me)&&e.target.closest?.('#sw'))e.stopPropagation()},true);

const hammerReady=new GLTFLoader().loadAsync(URLS['toy_hammer.glb']).then(({scene})=>{
  scene.updateMatrixWorld(true);const pts=[];
  scene.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)pts.push(V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))}});
  const b=new T.Box3().setFromPoints(pts),s=b.getSize(V()),c=b.getCenter(V()),k=['x','y','z'].sort((i,j)=>s[j]-s[i])[0];
  const wide=sign=>{const q=new T.Box3().setFromPoints(pts.filter(p=>sign*(p[k]-c[k])>s[k]*.3)).getSize(V());q[k]=0;return q.length()};
  const sign=wide(1)>wide(-1)?1:-1,dir=V();dir[k]=sign;
  const turn=new T.Group();scene.position.sub(c);turn.add(scene);turn.quaternion.setFromUnitVectors(dir,UP);
  const size=new T.Group();size.add(turn);size.scale.setScalar(1.1/s[k]);size.position.y=.4; // hand near the handle end
  hammerModel=new T.Group();hammerModel.add(size);icon();
}).catch(e=>console.warn('hammer',e));

function icon(){
  const r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.setSize(192,192);
  const sc=new T.Scene(),m=hammerModel.clone();sc.add(new T.HemisphereLight(0xffffff,0x886644,3),m);
  m.rotation.set(0,Math.PI/2,0);const g=new T.Group();g.add(m);g.rotation.z=-.7;sc.add(g);
  const b=new T.Box3().setFromObject(g),c=b.getCenter(V()),s=b.getSize(V()),h=Math.max(s.x,s.y)*.6;
  const cam=new T.OrthographicCamera(-h,h,h,-h,.1,20);cam.position.set(c.x,c.y,c.z+5);
  r.render(sc,cam);const url=r.domElement.toDataURL();r.dispose();r.forceContextLoss();
  document.querySelectorAll('.ctl[data-k="bonk"] img,#bonk img').forEach(i=>i.src=url);
}

function swing(a){
  if(!a||!hammerModel||menu||a.dead||locked(a)||a.cd>0||a.rel>=0)return;
  a.sw=0;a.hit=false;a.cd=HAM.cd;
}
function strike(a){
  const f=V(0,0,-1).applyAxisAngle(UP,a.yaw);
  for(const o of actors){if(o==a||o.team==a.team||o.dead||o.stun>0||o.imm>0||o.safe>0||(TRAIN&&o==me))continue;
    const d=o.p.clone().sub(a.p),flat=V(d.x,0,d.z);
    if(flat.length()>HAM.range||Math.abs(d.y)>1.6||(flat.length()>.6&&flat.normalize().dot(f)<.45))continue;
    launch(o,a,f);return true}
  return false;
}
function launch(o,by,f){
  const push=f.clone().multiplyScalar(13).add(V(0,7.5,0));
  o.stun=HAM.stun;o.sw=-1;o.trip=0;o.rel=-1;o.ft=-1;o.insp=0;o.ground=false;o.by=by;o.how='bonk';
  popup(o.p.clone().add(V(0,1.6,0)),'BONK!','#ffd23a',.7);puff(o.p.clone().add(V(0,1,0)),0xffffff,10);
  limp(o,push);
  if(o.sus){o.rag.v.copy(push);o.rag.spin.set(rnd(14),rnd(14),rnd(14))}
  else if(o.rag.old.head)o.rag.old.head.addScaledVector(f,-.09); // head goes first: tumble
  o.v.set(0,0,0);
  voice(sfx.bonk,loud(o));
  quiet(o);o.song=o.dizzy??=new Audio(URLS['dizzy.mp3']);o.song.currentTime=0;o.song.volume=loud(o);o.song.play().catch(()=>{});o.songT=0;
  if(o==me||by==me)SHAKE=.1;
  if(by==me)hitMark(false);
}
const quiet=a=>{a.song?.pause();a.song=null};

// called from step() instead of walking
function stunned(a,dt){
  a.stun-=dt;const h=Math.min(dt,.02),g=a.rag,p=g.p.pelvis;
  if(a.sus){
    g.v.y-=18*h;p.addScaledVector(g.v,h);
    const c=oct.sphereIntersect(new T.Sphere(p,.4));
    if(c){p.addScaledVector(c.normal,c.depth);const into=g.v.dot(c.normal);if(into<0)g.v.addScaledVector(c.normal,-1.4*into);g.v.multiplyScalar(.85);g.spin.multiplyScalar(.85)}
    const s=a.sus;s.root.position.copy(p);s.root.rotation.x+=g.spin.x*h;s.root.rotation.z+=g.spin.z*h;s.root.updateMatrixWorld(true);
    s.hands.forEach(x=>x.visible=false);s.thrust.visible=false;for(const x of s.head)x.visible=true;
  }else ragdoll(a,h);
  a.p.set(p.x,p.y-.7,p.z);a.v.set(0,0,0);a.tag.position.copy(a.p).y+=2.15;
  if(p.y<box.min.y-3||p.x<box.min.x||p.x>box.max.x||p.z<box.min.z||p.z>box.max.z){a.stun=0;hurt(a,999,V());return}
  if(a.stun<=0){ // get up
    const floor=oct.rayIntersect(new T.Ray(p.clone().add(V(0,.4,0)),V(0,-1,0)));
    if(floor&&floor.distance<1.6)a.p.copy(floor.position).y+=.05;
    a.stun=0;a.rag=null;a.imm=a.safe=HAM.safe;puff(a.p.clone().add(V(0,.3,0)),0xddccaa,8);
  }
}

// ---- dizzy stars and birds over the head ----
const starShape=new T.Shape();
for(let i=0;i<10;i++){const r=i%2?.045:.11,q=i*Math.PI/5+Math.PI/2;starShape[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r)}
const STAR=new T.ShapeGeometry(starShape),two=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide});
const BODY=new T.SphereGeometry(.07,8,6),BEAK=new T.ConeGeometry(.025,.06,5),WING=new T.BufferGeometry().setFromPoints([V(0,0,-.035),V(.13,.02,0),V(0,0,.035)]);
function halo(){
  const g=new T.Group();g.items=[];
  const colors=[0xff5a7a,0x3aa0ff,0x55d66b];
  for(let i=0;i<6;i++){const m=new T.Group();
    if(i%2){const c=colors[(i-1)/2],body=new T.Mesh(BODY,mat(c)),beak=new T.Mesh(BEAK,mat(0xff9a1f));
      beak.position.z=.085;beak.rotation.x=Math.PI/2;m.add(body,beak);m.wings=[1,-1].map(s=>{const w=new T.Mesh(WING,two(c));w.scale.x=s;m.add(w);return w});
      for(const s of[-1,1]){const eye=new T.Mesh(PUFF,mat(0x111111));eye.scale.setScalar(.18);eye.position.set(s*.03,.025,.06);m.add(eye)}
    }else m.add(new T.Mesh(STAR,two(0xffe13a)));
    g.add(m);g.items.push(m)}
  S.add(g);return g;
}
function spinHalo(a,now){
  a.halo??=halo();a.halo.visible=true;
  a.halo.position.copy(a.sus?a.sus.root.position:at(a,'head'));a.halo.position.y+=a.sus?.6:.35;
  a.halo.items.forEach((m,i)=>{const q=now*4+i*Math.PI/3;m.position.set(Math.cos(q)*.42,Math.sin(q*2)*.07,Math.sin(q)*.42);
    m.rotation.y=m.wings?-q:now*5;m.wings?.forEach((w,j)=>w.rotation.z=(j?-1:1)*Math.sin(now*22+i)*.7)});
}
// stars on the victim's screen
const star=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" stroke="#3a1d0f" stroke-width="2" d="M0-20L6-6L20-6L9 4L13 19L0 10L-13 19L-9 4L-20-6L-6-6Z"/></g>`;
const daze=document.createElement('div');
daze.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;display:none;overflow:hidden;box-shadow:inset 0 0 90px #ffd23a';
daze.innerHTML='<svg width="100%" height="100%" viewBox="-200 -100 400 200"></svg>';document.body.append(daze);
const stars=[...Array(8)].map((_,i)=>{daze.firstChild.insertAdjacentHTML('beforeend',star(0,0,1,i%2?'#fff':'#ffe13a'));return daze.firstChild.lastChild});
function screenStars(now){
  stars.forEach((s,i)=>{const q=now*2.5+i*Math.PI/4;s.setAttribute('transform',`translate(${Math.cos(q)*150} ${Math.sin(q)*68}) scale(${.5+.3*Math.sin(now*6+i)})`)});
}

// ---- per frame ----
const HQ=(yaw_,x,z=0)=>Q().setFromEuler(new T.Euler(x,yaw_,z,'YXZ'));
function hammerFrame(a,dt,now){
  if(!menu)a.cd=Math.max(0,(a.cd||0)-dt);a.imm=(a.imm||0)-dt;a.sw??=-1;a.trip=Math.max(0,(a.trip||0)-dt);
  if(a.song){a.songT+=dt;const after=a.songT-HAM.stun;
    a.song.volume=Math.min(1,loud(a)*(after<0?1:Math.max(0,.45*(1-after/1.2))));if(after>1.2)quiet(a)}
  if(hammerModel&&!a.ham){a.ham=hammerModel.clone();S.add(a.ham)}
  if(a.sw>=0&&!a.dead){
    a.sw+=dt;const t=a.sw,mine=a==me&&fps;
    const ang=t<.35?t/.35*.9:t<HAM.swing?.9-(t-.35)/.15*2.7:-1.8;
    const base=a.p.clone().add(V(0,eyeH,0)),q=HQ(a.yaw,mine?a.pitch:0);
    const grip=V(.28,mine?-.38:-.42,mine?-.55:-.35).applyQuaternion(q).add(base);
    if(a.ham){a.ham.visible=true;a.ham.position.copy(grip);a.ham.quaternion.copy(q).multiply(HQ(0,ang,-.15))}
    a.gun.visible=a.wreck.visible=a.sh.visible=a.big.visible=false;
    if(a.sus)a.sus.hands[0].position.copy(grip);
    else reach(a,'r',grip.clone(),V(1,-1,0).applyQuaternion(a.root.quaternion));
    if(t>=HAM.swing&&!a.hit){a.hit=true;if(!strike(a)){a.trip=HAM.trip;a.sw=-1;puff(a.p.clone().add(V(0,.2,0)).add(V(0,0,-1).applyAxisAngle(UP,a.yaw)),0xbbaa88,8)}}
    if(a.sw>.7)a.sw=-1;
  }else if(a.ham)a.ham.visible=false;
  if(a.trip>0&&!a.dead){const k=Math.sin((1-a.trip/HAM.trip)*Math.PI);if(a.sus)a.sus.root.rotateX(-k*.7);else a.root.rotateX(-k*.55)}
  if(a.stun>0&&!a.dead&&actors.includes(a))spinHalo(a,now);else if(a.halo)a.halo.visible=false;
}
let shadeWas;
// per frame (called at the end of step())
function hammerStep(dt,t){
  for(const a of everyone)hammerFrame(a,dt,t);
  const hit=me.stun>0&&!me.dead&&!menu;
  daze.style.display=hit?'block':'none';
  if(hit){screenStars(t);me.bones.head.scale.setScalar(1);
    const c=me.rag.p.pelvis,back=V(Math.sin(me.yaw),0,Math.cos(me.yaw)).multiplyScalar(3).add(V(0,1.6,0)),len=back.length(),n=back.normalize(),w=oct.rayIntersect(new T.Ray(c.clone(),n));
    C.position.copy(c).addScaledVector(n,w&&w.distance<len?Math.max(.3,w.distance-.2):len);C.lookAt(c);$('x').style.display='none'}
  else if(me.trip>0&&!me.dead){const k=Math.sin((1-me.trip/HAM.trip)*Math.PI);C.position.y-=k*.5;C.rotateX(-k*.5);C.rotateZ(k*.25)}
  const state=Math.ceil((me.cd||0)*5);if(state==shadeWas)return;shadeWas=state;
  const shade=`conic-gradient(transparent ${100-(me.cd||0)/HAM.cd*100}%,#000a 0)`;
  document.querySelectorAll('.ctl[data-k="bonk"] i').forEach(i=>i.style.background=shade);
}
// bots: true while swinging or stumbling (no other thinking then)
function botStumbling(a){if(!(a.sw>=0||a.trip>0))return false;a.v.x*=.85;a.v.z*=.85;return true}
function botHammer(a){
  if(TRAIN||LAB||!hammerModel||a.cd>0||me.dead&&!team)return;
  let foe=null,near=6;for(const o of actors){if(o.team==a.team||o.dead||o.stun>0||o.imm>0||o.safe>0)continue;const l=o.p.distanceTo(a.p);if(l<near){near=l;foe=o}}
  if(!foe)return;
  const to=foe.p.clone().sub(a.p).setY(0),d=to.length();to.normalize();
  if(oct.rayIntersect(new T.Ray(a.p.clone().add(V(0,1,0)),to))?.distance<d)return;
  a.yaw=Math.atan2(-to.x,-to.z);a.v.x=to.x*4;a.v.z=to.z*4;
  if(d<1.9){a.cool=Math.max(a.cool,.8);swing(a)}
}
function hammerEnd(a){a.stun=a.trip=0;a.sw=-1;quiet(a)}
function hammerPlaced(a){hammerEnd(a);a.imm=0;a.cd=a==me?0:3+Math.random()*5}
