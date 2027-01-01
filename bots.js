'use strict';
function ai(a,dt){
  if(botStumbling(a))return;
  think(a,dt);botHammer(a);botRook(a);
}
// walking, aiming and shooting
function think(a,dt){
  if(TRAIN){a.v.x=a.v.z=0;return}
  if(LAB){a.v.x=a.v.z=0;return}
  a.think=(a.think||0)-dt;a.cool=(a.cool??2)-dt;
  a.daze=(a.daze||0)-dt;let foe=me,near=1e9;for(const o of actors){if(o.team==a.team||o.dead)continue;const l=o.p.distanceTo(a.p);if(l<near){near=l;foe=o}}
  const to=foe.p.clone().sub(a.p),d=Math.hypot(to.x,to.z),eye=a.p.clone().add(V(0,eyeH,0)),line=foe.p.clone().add(V(0,eyeH,0)).sub(eye),len=line.length();
  const wall=oct.rayIntersect(new T.Ray(eye,line.normalize())),sees=near<1e9&&!foe.dead&&d<(a.wep=='slug'?24:16)&&!(wall&&wall.distance<len);
  if(a.think<=0){a.think=.6+Math.random()*1.2;a.side=Math.random()<.5?-1:1;a.head=rnd(6.3);if(sees&&a.ground&&Math.random()<.2)a.v.y=7}
  let dir,speed=2.2,loot=null;if(!a.has)for(const i of items)if(!loot||a.p.distanceTo(i.g.position)<a.p.distanceTo(loot))loot=i.g.position;
  if(loot){dir=V(loot.x-a.p.x,0,loot.z-a.p.z).normalize();speed=3.6;a.yaw=Math.atan2(-dir.x,-dir.z)}
  else if(sees&&a.has){const f=V(to.x,0,to.z).normalize(),s=V(-f.z,0,f.x).multiplyScalar(a.side),fl=a.wep=='flare',go=a.hp<40?-1:d>(fl?2.4:3.5)?1:d<(fl?1.2:1.8)?-.6:0;
    dir=f.clone().multiplyScalar(go).addScaledVector(s,go?.4:1).normalize();speed=3.4;a.yaw=Math.atan2(-to.x,-to.z);
    if(d<(a.wep=='slug'?22:fl?3.2:6)&&a.cool<=0&&foe.safe<=0&&!(a.daze>0)){const big=a.wep=='slug';if(fl)a.ft=0;a.cool=(big?3.5:1.8)+Math.random()*1.4;a.kv+=big?30:16;big?boom(a):play(a.wep=='twin'?'twin':'shot');if(a.wep=='chess')spray(a,f);puff(a.gun.localToWorld(V(0,0,-.55)),0xffd23a,5);
      if(Math.random()<(big?.4:.65)){const n=Math.round(big?slugDamage(len):fl?45:damage(len)*.5);popup(foe.p.clone().add(V(0,1,0)).addScaledVector(f,-.5),String(n),'#ff5555',.3);hurt(foe,n,f.clone().multiplyScalar(fl?7:-2),a,a.wep)}}
  }else{a.cool=Math.max(a.cool,.7);dir=V(-Math.sin(a.head||0),0,-Math.cos(a.head||0));if(team)dir.add(V(to.x,0,to.z).normalize()).normalize();a.yaw=Math.atan2(-dir.x,-dir.z)}
  const bump=oct.rayIntersect(new T.Ray(a.p.clone().add(V(0,.6,0)),dir));if(bump&&bump.distance<1)dir.applyAxisAngle(UP,a.side*1.6);
  const next=a.p.clone().addScaledVector(dir,1.2).add(V(0,1,0)),floor=oct.rayIntersect(new T.Ray(next,V(0,-1,0)));
  if(!floor||floor.distance>5||next.x<box.min.x+1||next.x>box.max.x-1||next.z<box.min.z+1||next.z>box.max.z-1){dir.set(-a.p.x,0,-a.p.z).normalize();a.head=Math.atan2(-dir.x,-dir.z)}
  const k=Math.min(1,dt*(a.ground?5:1));a.v.x+=(dir.x*speed-a.v.x)*k;a.v.z+=(dir.z*speed-a.v.z)*k;
}
function step(dt,t){
  if(me&&locked(me))busy=Math.max(busy,.1); // no shooting while swinging or stunned
  if(me&&!menu)for(const a of actors)a.safe-=dt;
  const ix=menu?0:move.x+(keys.KeyD||0)-(keys.KeyA||0),iz=menu?0:move.y+(keys.KeyS||0)-(keys.KeyW||0);
  for(const a of actors){
    if(a.dead){a.dead+=dt;ragdoll(a,Math.min(dt,.02));if(a!=me&&a.dead>(TRAIN&&!a.kn?2:5))place(a,true);continue}
    if(a.stun>0){stunned(a,dt);continue}
    if(a==me&&!menu){a.yaw=yaw;a.pitch=pitch;const w=V(ix,0,iz).clampLength(0,1).multiplyScalar(6).applyAxisAngle(UP,yaw),k=Math.min(1,dt*(a.ground?9:1.5));a.v.x+=(w.x-a.v.x)*k;a.v.z+=(w.z-a.v.z)*k}
    else if(a!=me&&!menu)ai(a,dt);
    else{a.v.x*=1-dt*4;a.v.z*=1-dt*4}
    move3(a,dt);if(!a.dead){pose(a,dt);walkPaint(a)}a.tag.position.copy(a.p).y+=2.15;
  }
  for(const a of actors)if(a.kn)syncKnight(a);
  effects(dt);stepItems(dt);flyDebris(dt);foamStep(dt);
  const aimQ=Q().setFromEuler(new T.Euler(pitch+kick*.05,yaw,0,'YXZ'));C.quaternion.copy(aimQ);
  if(menu)menuCam(t);
  else if(me.dead&&me.kn&&me.fall)fallCam(me);
  else if(me.dead){const c=me.rag.p.pelvis;C.position.copy(c).add(V(Math.sin(me.dead*.4)*3,1.8,Math.cos(me.dead*.4)*3));C.lookAt(c)}
  else{
    C.position.copy(me.p).add(V(0,eyeH,0));
    if(fps){C.position.add(V(0,.04,-.04).applyQuaternion(me.root.quaternion));me.bones.head.scale.setScalar(.001)}
    else{const off=V(.7,.3,2.6).applyQuaternion(aimQ),len=off.length(),h=oct.rayIntersect(new T.Ray(C.position.clone(),off.clone().normalize()));C.position.addScaledVector(off.normalize(),h&&h.distance<len?Math.max(.2,h.distance-.2):len)}
  }
  feel(dt);twinStep(dt);
  kick=Math.max(0,me.kick);busy-=dt;if(me.wantReload&&busy<=0){me.wantReload=false;reload()}if(!menu&&!me.dead)spread+=(aimSpread()-spread)*Math.min(1,dt*10);
  // ring radius on screen = pellet spread (36 of the 100 viewBox units)
  let ring=spread/2/Math.tan(T.MathUtils.degToRad(C.fov/2))*innerHeight/2,px=ring*100/36+kick*40;
  const flare=me.wep=='flare';if(flare)px=54+kick*40;if(me.wep=='slug')px=72+kick*40;
  // flare-gun: crosshair fades when the target is out of blast range
  $('x').style.opacity=flare&&spread>WEAPON.spreadNear+.015?.4:1;
  const two=me.has&&me.wep=='twin';if(two)px=56+kick*40;
  $('x').setAttribute('width',two?px*2:px);$('x').setAttribute('height',px);$('x').style.display=me.dead?'none':'';
  for(let i=puffs.length;i--;){const m=puffs[i];m.t-=dt;m.position.addScaledVector(m.v,dt);m.scale.setScalar(Math.max(.01,m.t*3));if(m.t<0){S.remove(m);puffs.splice(i,1)}}
  hammerStep(dt,t);chessStep(dt);
}
