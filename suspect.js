'use strict';
// ---- Compressed Suspect: floating extinguisher, CO2 foam ----
let susModel,foamParts={},hiss;const foam=[],NOZ=V(.31,.69,-.05),SK=.75,MID=.83;
function makeSus(a){
  const root=new T.Group(),model=susModel.clone(true);model.scale.setScalar(SK);model.position.y=-MID;model.rotation.y=Math.PI;root.add(model);S.add(root);
  const get=n=>model.getObjectByName(n),hands=['hand_left','hand_right'].map(n=>{const g=new T.Group(),m=get(n);m.removeFromParent();m.position.set(0,0,0);g.add(m);g.scale.setScalar(SK*.8);S.add(g);return g});
  return{root,model,hands,head:[get('helmet'),get('body_extinguisher'),get('knife')],thrust:get('foam_thrust'),emit:0,trail:a.p.clone(),hiss:0};
}
// on: true = Compressed Suspect, 'king' = The King, false = McKenzie
function setChar(a,on){
  const kn=a==me?cfg.char=='knight':on=='knight';if(kn)on=false;
  const king=on=='king'||(a==me&&cfg.char=='king');
  if(a.sus&&(!!a.sus.king!=king||!king&&!on)){S.remove(a.sus.root,...a.sus.hands);a.sus=null}
  if(!a.sus&&(king||on))a.sus=king?makeKing():makeSus(a);
  if(kn&&!a.kn)a.kn=makeKnight();
  if(!kn&&a.kn){S.remove(a.kn.root);a.kn=null}
  a.body.visible=!a.sus&&!a.kn;
}
function blob(kind,p,v,size,life,grav){
  if(foam.length>=50){const o=foam.shift();S.remove(o);o.material.dispose()}
  const src=foamParts[kind],m=new T.Mesh(src.geometry,src.material.clone());m.material.transparent=true;m.material.depthWrite=false;
  m.position.copy(p);m.rotation.set(rnd(.6),rnd(6),rnd(.6));if(kind=='foam_puddle')m.rotation.set(0,rnd(6),0);
  Object.assign(m,{v,size,life,t:life,grav,drop:grav>5});m.scale.setScalar(size);S.add(m);foam.push(m);
}
function foamBurst(p,n){for(let i=0;i<n;i++)blob('foam_puff',p,V(rnd(5),Math.random()*3,rnd(5)),.07+Math.random()*.12,1.2,12)}
function poseSus(a,dt,left,right,gq){
  if(a.sus.king)return poseKing(a);
  const s=a.sus,now=performance.now()/1000,speed=Math.hypot(a.v.x,a.v.z),lv=a.v.clone().applyAxisAngle(UP,-a.yaw),mine=a==me&&fps&&!menu;
  s.root.position.copy(a.p);s.root.position.y+=MID+.12+Math.sin(now*3+a.yaw)*.05;
  s.root.rotation.set(T.MathUtils.clamp(lv.z*.04,-.3,.3),a.yaw,T.MathUtils.clamp(-lv.x*.04,-.3,.3),'YXZ');s.root.updateMatrixWorld(true);
  for(const o of s.head)o.visible=!mine;
  s.thrust.scale.set(1+rnd(.15),.8+Math.random()*.35,1+rnd(.15));s.thrust.visible=!mine;
  const q=gq.clone().multiply(Q().setFromAxisAngle(V(1,0,0),Math.PI/2));
  [right,left].forEach((p,i)=>{const h=s.hands[i];h.visible=true;h.position.copy(p);h.quaternion.copy(q)});
  s.hiss-=dt;s.emit-=dt;
  if(s.emit<0){s.emit=speed>1?.07:.16;const out=V(1,-.5,0).applyQuaternion(s.root.quaternion).applyAxisAngle(UP,Math.PI);
    blob('foam_puff',s.model.localToWorld(NOZ.clone()),out.multiplyScalar(1.1).add(V(rnd(.4),-.4,rnd(.4))),.05+Math.random()*.05,.55,2)}
  if(a.ground&&a.p.distanceTo(s.trail)>.3){s.trail.copy(a.p);blob('foam_puddle',a.p.clone().add(V(0,.03,0)),V(),.22+Math.random()*.1,.7,0)}
}
// punctured: rockets around like a released balloon
function flySus(a,dt){
  if(a.sus.king)return flyKing(a,dt);
  const s=a.sus,g=a.rag,p=g.p.pelvis;s.hands.forEach(h=>h.visible=false);s.thrust.visible=false;for(const o of s.head)o.visible=true;
  const on=a.dead<3.2;g.t-=dt;
  if(on&&g.t<0){g.t=.08+Math.random()*.14;g.v.set(rnd(26),rnd(22)+4,rnd(26));g.spin.set(rnd(30),rnd(30),rnd(30))}
  if(!on){g.v.y-=20*dt;g.v.multiplyScalar(.96);g.spin.multiplyScalar(.93)}
  p.addScaledVector(g.v,dt);
  const h=oct.sphereIntersect(new T.Sphere(p,.35));
  if(h){p.addScaledVector(h.normal,h.depth);const into=g.v.dot(h.normal);if(into<0)g.v.addScaledVector(h.normal,-1.7*into)}
  for(const k of['x','z'])if(p[k]<box.min[k]+1||p[k]>box.max[k]-1){p[k]=T.MathUtils.clamp(p[k],box.min[k]+1,box.max[k]-1);g.v[k]*=-1}
  if(p.y>box.max.y+4)g.v.y=-Math.abs(g.v.y);if(p.y<box.min.y+.4){p.y=box.min.y+.4;g.v.y=Math.abs(g.v.y)*.6}
  s.root.position.copy(p);s.root.rotation.x+=g.spin.x*dt;s.root.rotation.y+=g.spin.y*dt;s.root.rotation.z+=g.spin.z*dt;s.root.updateMatrixWorld(true);
  if(on)for(let i=0;i<2;i++)blob('foam_puff',s.model.localToWorld(NOZ.clone()),g.v.clone().multiplyScalar(-.25).add(V(rnd(2),rnd(2),rnd(2))),.09+Math.random()*.1,.9,8);
}
function foamStep(dt){
  for(let i=foam.length;i--;){const m=foam[i];m.t-=dt;m.v.y-=m.grav*dt;m.position.addScaledVector(m.v,dt);
    if(m.drop&&m.v.y<0){const h=oct.rayIntersect(new T.Ray(m.position,V(0,-1,0)));if(h&&h.distance<.12){blob('foam_puddle',h.position.clone().add(V(0,.03,0)),V(),m.size*1.6,1.1,0);m.t=-1}}
    const k=Math.max(0,m.t/m.life);m.material.opacity=Math.min(.9,k*1.6);if(m.geometry!=foamParts.foam_puddle.geometry)m.scale.setScalar(m.size*(1.6-.6*k));
    const j=foam.indexOf(m);if(m.t<0&&j>=0){S.remove(m);m.material.dispose();foam.splice(j,1);if(j<i)i--}}
  if(!hiss)return;let vol=0;
  for(const a of actors){if(!a.sus||a.sus.king)continue;const lvl=a.dead&&a.dead<3.2?.7:0;
    vol=Math.max(vol,lvl/(1+C.position.distanceTo(a.sus.root.position)*.25))}
  hiss.gain.gain.setTargetAtTime(menu?0:vol*cfg.vol,hiss.ctx.currentTime,.05);
}
// "ffffffff": filtered white noise, no sound file needed
addEventListener('pointerdown',()=>{
  if(hiss)return getAC().resume().catch(()=>{});
  const ctx=getAC(),buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buf;src.loop=true;f.type='highpass';f.frequency.value=2500;gain.gain.value=0;
  src.connect(f).connect(gain).connect(ctx.destination);src.start();hiss={ctx,gain};
},true);

