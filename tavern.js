'use strict';
// ---- main menu: the tavern ----
const BY=200,bar=new T.Group();let patrons=null,focus=null,lastT=0,inBar=false;
const M=c=>new T.MeshLambertMaterial({color:c});
function part(geo,c,x,y,z,to=bar){const m=new T.Mesh(geo,M(c));m.position.set(x,y,z);to.add(m);return m}
const bx=(w,h,d,c,x,y,z,to)=>part(new T.BoxGeometry(w,h,d),c,x,y,z,to),cy=(r,h,c,x,y,z,to)=>part(new T.CylinderGeometry(r,r,h,14),c,x,y,z,to);
const SEATS={mckenzie:[-2.6,-.2,Math.PI*.85,'McKenzie'],knight:[2.7,-.4,Math.PI*1.18,'The Knight'],king:[.2,.9,Math.PI,'The King'],suspect:[4.3,-2.2,Math.PI*1.25,'Compressed Suspect']};
const GHOSTS=[[-4.8,-2.4],[-1.2,-2.5],[5.2,.4],[.9,-4.3]]; // last one: the bartender, behind the counter
let tavKit,jarKit;
function tavernPut(src,x,y,z,h,yaw=0){ // copy a model piece: base on (x,y,z), h metres tall
  src.updateWorldMatrix(true,false);const m=src.clone();src.matrixWorld.decompose(m.position,m.quaternion,m.scale);
  const g=new T.Group(),turn=new T.Group();turn.add(m);turn.rotation.y=yaw;g.add(turn);
  const b=new T.Box3().setFromObject(turn),s=b.getSize(V()),c=b.getCenter(V()),k=h/s.y;
  turn.position.set(-c.x,-b.min.y,-c.z);const o=new T.Group();g.scale.setScalar(k);o.add(g);o.position.set(x,y,z);bar.add(o);return o;
}
const prop=(n,...a)=>tavernPut(tavKit.getObjectByName(n),...a);
function buildBar(){
  bar.position.y=BY;S.add(bar);
  bx(14,.2,12,0x6b3f22,0,-.1,.5);for(let x=-6.5;x<7;x+=1)bx(.04,.01,12,0x4a2a16,x,.01,.5);
  for(const [w,d,x,z] of[[14,.3,0,-5.4],[.3,12,-7,.5],[.3,12,7,.5],[14,.3,0,6.6]]){bx(w,4.6,d,0x8a5a34,x,2.3,z);bx(w+.05,1.1,d+.05,0x4a2a16,x,.55,z)}
  bx(14,.2,12,0x3a1d0f,0,4.6,.5);for(const z of[-3,0,3])bx(14,.25,.3,0x2a140a,0,4.4,z);
  bx(6,1.05,.7,0x5a3018,0,.52,-3.5);bx(6.3,.12,.95,0xb5793f,0,1.1,-3.5);
  // props from the imported kits
  for(const y of[1.5,2.25,3]){bx(6,.08,.4,0x4a2a16,0,y,-5.1);for(let i=0;i<9;i++)prop('bottle'+(1+(i+y*4|0)%3),-2.6+i*.65,y+.04,-5.1,.42+i%2*.08)}
  const counter=prop('barCounter',0,0,-3.5,1.16,Math.PI/2);counter.scale.x=6/new T.Box3().setFromObject(counter).getSize(V()).x;
  for(const x of[-4.4,4.4])prop('cupboard',x,0,-4.9,2.4,-Math.PI/2);
  for(const [x,z] of[[-6,-3.4],[6,-3.4]])prop('barrel',x,0,z,1.1);prop('barrelCrane',-5.4,0,-4.6,1.2);
  for(const [x,z,n] of[[-2.6,.5,'table1'],[2.6,.3,'table1'],[.2,1.7,'table1'],[5,-1.6,'table2'],[-4.6,-1.7,'table2']]){prop(n,x,0,z,.77);if(x!=.2){prop('mug',x+.2,.77,z,.22);prop('candleBig',x-.2,.77,z+.1,.24)}}
  prop('pitcher',-4.6,.77,-1.2,.36);
  for(const [x,z] of[[-2.6,-.25],[2.7,-.45],[-2,-2.7],[-.6,-2.7],[2.1,-2.7]])prop('chair',x,0,z,.47);
  prop('bench',6.4,0,1.6,.5);
  for(const s of[-1,1]){for(const z of[-2,2.5])prop('torch',s*6.65,2,z,.8,s>0?Math.PI:0);prop('shield',s*6.8,2.2,.3,1.1)}
  for(const x of[-2.2,2.2])prop('flag',x,3.6,-5.15,.6);
  for(const x of[-3.5,3.5])prop('chandelier',x,3.2,-1,1.2);
  [...jarKit.children[0].getObjectsByProperty('isMesh',true)].forEach((j,i)=>{for(const x of[-1.9,1.3])tavernPut(j,x+i*.28,1.16,-3.45,.3)});
  // chessboard for the King
  bx(.7,.04,.7,0xeeddbb,.2,.79,1.7);for(let i=0;i<8;i++)cy(.04,.14,i%2?0x222222:0xffffff,-.05+i%4*.17,.88,1.5+(i/4|0)*.4);
  // foggy shadows: characters that are not in the game yet
  const fog=new T.MeshBasicMaterial({color:0x140a20,transparent:true,opacity:.55,depthWrite:false});
  bar.ghosts=GHOSTS.map(([x,z],i)=>{const g=new T.Group();g.position.set(x,0,z);
    for(const [r,y,o] of[[.32,.7,1],[.26,1.3,1],[.45,.75,.4],[.38,1.3,.4]]){const m=new T.Mesh(new T.SphereGeometry(r,12,10),fog);m.position.y=y;m.scale.y=o<1?1.5:1.25;g.add(m)}
    bar.add(g);g.tip=i==3?'The bartender':'Someone new';return g});
  bar.cup=cy(.07,.18,0xd9a441,0,1.35,-3.3);bar.mug=prop('mug',0,0,0,.2);
}
function makePatron(id,[x,z,yaw]){
  const a=actor();actors.splice(actors.indexOf(a),1);a.team=0;a.has=false;a.ground=true;a.id=id;
  a.p.set(x,BY,z);a.yaw=yaw;setChar(a,id=='suspect'?true:id=='mckenzie'?false:id);return a;
}
function showPatrons(on){
  inBar=on;bar.visible=on;if(!patrons)return;
  for(const a of patrons){hide(a);if(!on)continue;a.root.visible=true;if(a.sus){a.sus.root.visible=true;a.sus.hands.forEach(h=>h.visible=true)}if(a.kn)a.kn.root.visible=true}
}
const ahead=(a,f,s,y)=>V(s,y,-f).applyAxisAngle(UP,a.yaw).add(a.p);
function act(a,dt,t){
  pose(a,dt);
  if(a.id=='mckenzie'||a.id=='knight'){
    a.root.position.y-=.12;a.root.updateMatrixWorld(true);
    for(const s of'lr'){const side=s=='l'?-.08:.08;
      aimW(a,'thigh_'+s,'calf_'+s,ahead(a,1,side,-.05).sub(a.p));aimW(a,'calf_'+s,'foot_'+s,V(0,-1,0))}
    const down=V(0,-1,0);
    if(a.id=='mckenzie'){ // combs the tail
      const w=Math.sin(t*5)*.12;reach(a,'r',ahead(a,-.28,.28+w,.62),down.clone());reach(a,'l',ahead(a,-.3,-.05,.55),down.clone());
    }else{ // sips a drink now and then
      const up=T.MathUtils.smoothstep(Math.sin(t*1.3),.2,.8);reach(a,'r',ahead(a,.35-up*.17,.14,.75+up*.4),down);bar.mug.position.copy(at(a,'hand_r')).y-=BY+.02;
    }
  }else if(a.id=='king'){a.p.y=BY+Math.sin(t*2)*.05}
  else if(Math.random()<dt*.5)foamBurst(a.p.clone().add(V(0,.9,0)),5);
  if(a.kn)syncKnight(a);
}
function menuCam(t){
  const dt=Math.max(0,Math.min(.033,t-lastT));lastT=t;
  if(!patrons){buildBar();patrons=Object.entries(SEATS).map(([id,s])=>makePatron(id,s));inBar=false;tint()}
  if(!inBar){showPatrons(true);C.position.set(0,BY+2.6,5.8)}
  for(const a of patrons)act(a,dt,t);
  bar.ghosts.forEach((g,i)=>{g.position.y=Math.sin(t*1.2+i*2)*.04;g.scale.x=g.scale.z=1+Math.sin(t*2+i)*.05});
  bar.cup.position.x=.9+Math.sin(t*4)*.07;
  const w=innerWidth,h=innerHeight;w>h?C.setViewOffset(w,h,-w*.18,0,w,h):C.setViewOffset(w,h,0,h*.2,w,h);
  let pos=V(0,BY+2.5,5.4),to=V(0,BY+1,-1);
  if(focus){const p=focus.position||focus.p;to=V(p.x,BY+.9,p.z);pos=to.clone().add(V(-p.x*.15,.45,2.3))}
  C.position.lerp(pos,Math.min(1,dt*4));bar.look??=to.clone();bar.look.lerp(to,Math.min(1,dt*5));C.lookAt(bar.look);
}
const leaveMenu=closeMenu;closeMenu=()=>{focus=null;showPatrons(false);label_.style.display='none';leaveMenu()};
// tap a character to zoom in; tap a shadow to see what is coming
const label_=document.createElement('button');
label_.style.cssText="right:24px;bottom:24px;width:auto;height:auto;border-radius:16px;padding:14px 24px;font:24px 'Luckiest Guy';display:none;z-index:6";
$('menu').append(label_);
$('menu').addEventListener('pointerdown',e=>{
  if(e.target!=$('menu')||!patrons)return;
  const ray=new T.Raycaster();C.updateMatrixWorld();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),C);
  let best=null,near=.75;
  for(const o of[...patrons,...bar.ghosts]){const c=o.p?o.p.clone():o.position.clone().add(V(0,BY,0));c.y+=.85;const d=ray.ray.distanceToPoint(c);if(d<near){near=d;best=o}}
  focus=best;label_.style.display=best?'block':'none';if(!best)return;
  if(!best.id){label_.textContent=best.tip+': coming soon';label_.onclick=null;return}
  const name=SEATS[best.id][3],mine=cfg.char==best.id;label_.textContent=mine?name+' (selected)':'Choose '+name;
  label_.onclick=()=>{chooseChar(best.id);label_.textContent=name+' (selected)'};
});
function chooseChar(id){if(id!=cfg.char&&(me.dead||me.stun>0))respawn();cfg.char=id;save();setChar(me,id=='suspect')}
function tint(){patrons?.find(a=>a.id=='mckenzie').body.traverse(o=>{if(o.isMesh&&o.material.name=='Material.001'){o.userData.base??=o.material.color.getHex();o.material.color.set(SKINS[cfg.skin]??o.userData.base)}})}
