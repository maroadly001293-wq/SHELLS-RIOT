'use strict';
// every player shares one body and one set of animations
function actor(){
  const a={root:new T.Group(),bones:{},p:V(),v:V(),yaw:0,pitch:0,walk:0,hp:100,ground:false,dead:0,rag:null};
  a.body=clone(template);a.root.add(a.body);S.add(a.root);
  a.body.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false;if(o.isBone){const n=o.name.match(/^(pelvis|spine_03|head|(upperarm|lowerarm|hand|thigh|calf|foot)_[lr])_/);if(n){a.bones[n[1]]=o;o.userData.rest=o.quaternion.clone()}}});
  a.wind={value:V()};a.tail={value:V()};a.wv=V();a.tv=V();a.tt=1;a.flick=0;a.side=1;
  a.body.traverse(o=>{if(o.isMesh&&o.material.name=='Material.001'){o.material=o.material.clone();
    o.material.onBeforeCompile=sh=>{sh.uniforms.wind=a.wind;sh.uniforms.tail=a.tail;
      sh.vertexShader='uniform vec3 wind,tail;attribute vec2 aFlex;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=wind*max(aFlex.x*aFlex.x,aFlex.y*aFlex.y)+tail*aFlex.x*aFlex.x;')}}});
  findFingers(a);a.src=clone(lib.scene);a.mix=new T.AnimationMixer(a.src);a.act={};a.sb={};
  for(const c of lib.animations){const x=a.mix.clipAction(c);x.play();x.setEffectiveWeight(c.name=='Idle_Loop'?1:0);a.act[c.name]=x}
  a.src.traverse(o=>a.sb[o.name]=o);
  a.gun=gunModel.clone();a.kick=a.kv=a.run=a.lift=0;a.rel=-1;a.mag=WEAPON.shells;a.sh=new T.Group();a.sh.visible=false;S.add(a.sh);
  for(const x of[-.022,.022]){const c=shellMesh(.085);c.position.x=x;a.sh.add(c)}S.add(a.gun);
  a.wep='bow';a.ft=-1;a.guns={bow:a.gun,flare:flareModel.clone()};a.wreck=wreckModel.clone();a.big=shellMesh(.17);a.guns.slug=slugModel.clone();a.slug=1;a.team=1;
  a.guns.twin=twinModel.clone();a.off=twinModel.clone();for(const o of[a.guns.twin,a.off]){o.visible=false;S.add(o)}
  a.tag=new T.Mesh(new T.ConeGeometry(.12,.22,4),new T.MeshBasicMaterial());a.tag.rotation.x=Math.PI;a.tag.visible=false;S.add(a.tag);
  for(const o of[a.guns.flare,a.guns.slug,a.wreck,a.big]){o.visible=false;S.add(o)}actors.push(a);chessActor(a);return a;
}
const at=(a,n)=>{a.bones[n].updateWorldMatrix(true,false);return a.bones[n].getWorldPosition(V())};
function aimW(a,n,c,dir){
  const b=a.bones[n];b.updateWorldMatrix(true,true);
  const q=Q().setFromUnitVectors(at(a,c).sub(at(a,n)).normalize(),dir.clone().normalize()),pq=b.parent.getWorldQuaternion(Q());
  b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));
}
function reach(a,s,target,pole){
  const u='upperarm_'+s,l='lowerarm_'+s,h='hand_'+s,o=at(a,u);let x1=o.distanceTo(at(a,l)),x2=at(a,l).distanceTo(at(a,h));
  const D=target.clone().sub(o),d=D.length(),k=T.MathUtils.clamp(d/((x1+x2)*.97),1,1.6);
  a.bones[u].scale.setScalar(k);x1*=k;x2*=k;const c=Math.min(d,x1+x2-.001),n=D.normalize(),x=(x1*x1-x2*x2+c*c)/(2*c);
  const p=pole.addScaledVector(n,-pole.dot(n)).normalize(),el=o.clone().addScaledVector(n,x).addScaledVector(p,Math.sqrt(Math.max(0,x1*x1-x*x)));
  aimW(a,u,l,el.sub(o));aimW(a,l,h,target.clone().sub(at(a,l)));
}
const reset=a=>{for(const n in a.bones){a.bones[n].quaternion.copy(a.bones[n].userData.rest);a.bones[n].scale.setScalar(1)}for(const f of a.fingers)f.o.quaternion.copy(f.rest)};
function pose(a,dt){
  reset(a);const speed=Math.hypot(a.v.x,a.v.z),lv=a.v.clone().applyAxisAngle(UP,-a.yaw);
  let turn=speed>.3?Math.atan2(-lv.x,-lv.z):0,back=1;
  if(Math.abs(turn)>1.75){turn-=Math.sign(turn)*Math.PI;back=-1}turn=T.MathUtils.clamp(turn,-1,1);
  const air=a.ground?0:1,move=Math.min(1,speed/1.5),run=T.MathUtils.clamp((speed-2)/3,0,1);
  const want={Idle_Loop:(1-move)*(1-air),Walk_Loop:move*(1-run)*(1-air),Jog_Fwd_Loop:move*run*(1-air),Jump_Loop:air};
  for(const n in a.act){const x=a.act[n];x.setEffectiveWeight(T.MathUtils.lerp(x.getEffectiveWeight(),want[n],Math.min(1,dt*10)))}
  a.act.Walk_Loop.timeScale=back*T.MathUtils.clamp(speed/1.7,.6,1.8);a.act.Jog_Fwd_Loop.timeScale=back*T.MathUtils.clamp(speed/5,.6,1.4);
  a.mix.update(dt);a.src.updateMatrixWorld(true);
  const sp=n=>a.sb[n].getWorldPosition(V());
  a.root.position.copy(a.p);a.root.position.y+=a.ground?(sp('DEF-hips').y-lib.hip)*.6:0;a.root.quaternion.setFromAxisAngle(UP,a.yaw);a.root.updateMatrixWorld(true);
  for(const [t,S0] of[['l','L'],['r','R']])for(const [b,c,x,y] of[['thigh','calf','thigh','shin'],['calf','foot','shin','foot']])
    aimW(a,b+'_'+t,c+'_'+t,sp('DEF-'+y+S0).sub(sp('DEF-'+x+S0)).applyAxisAngle(UP,Math.PI+turn).applyQuaternion(a.root.quaternion));

  const step_=Math.min(dt,.033),spring=(cur,vel,goal,k,damp)=>{vel.addScaledVector(goal.sub(cur),k*step_).multiplyScalar(Math.exp(-damp*step_));cur.addScaledVector(vel,step_)};
  spring(a.wind.value,a.wv,V(lv.x*2,-a.v.y*1.5,lv.z*2).clampLength(0,16),90,9);

  a.tt-=dt;if(a.tt<0){a.flick=a.flick?0:(Math.random()<.5?-1:1)*(14+Math.random()*14);a.tt=a.flick?.8+Math.random()*2:1.5+Math.random()*4}
  spring(a.tail.value,a.tv,V(a.flick*(.6+.4*Math.sin(a.tt*4)),Math.abs(a.flick)*.15,0),14,3.5);

  const h=Math.min(dt,.033),cl=T.MathUtils.clamp,sm=T.MathUtils.smoothstep,now=performance.now()/1000;
  a.kv+=(-a.kick*180-a.kv*14)*h;a.kick+=a.kv*h;const kk=a.kick;
  a.draw=Math.min(1,(a.draw??1)+dt*2.4);const pull=(1-a.draw)**2;
  if(a.rel>=0){a.rel+=dt;if(a.rel>(a.wep=='slug'?2:WEAPON.reload))a.rel=-1}
  const u=a.rel<0?0:a.rel/(a.wep=='slug'?2:WEAPON.reload),e=a.rel<0?0:sm(u,0,.15)*(1-sm(u,.84,1)),snap=u>.8&&u<.95?Math.sin((u-.8)/.15*Math.PI):0;
  a.walk+=dt*speed*1.7;
  a.run+=((a.ground&&a.rel<0&&kk<.1?cl((speed-3.5)/2,0,1):0)-a.run)*Math.min(1,dt*8);
  a.lift+=(cl(-a.v.y*.008,-.06,.07)-a.lift)*Math.min(1,dt*10);
  const rn=a.run,bx=Math.sin(a.walk)*.025*rn,by=-Math.abs(Math.cos(a.walk))*.03*rn+Math.sin(now*2)*.004+a.lift;
  const aimQ=Q().setFromEuler(new T.Euler(a.pitch,a.yaw,0,'YXZ')),eye=a.p.clone().add(V(0,eyeH,0));
  const view=(x,y,z)=>V(x,y,z).applyQuaternion(aimQ).add(eye);
  if(a.insp>0){a.insp+=dt/2.5;if(a.insp>=1||a.rel>=0||!a.has)a.insp=0}
  const A=a.insp>0?keyframe('look',a.insp):keyframe(a.wep=='slug'?'slug':'bow',u);
  const gq=aimQ.clone().multiply(Q().setFromEuler(new T.Euler(kk*.7-rn*.3+A[4]-pull*1.6,rn*.75+bx*3+A[5],A[6]-kk*.18+pull*1.2,'YXZ')));
  const P=a.has?(a.wep=='twin'?TWIN:POSES[a.wep]):FISTS,G=GRIP.clone().multiplyScalar(P.size);a.gun.scale.setScalar(P.size);a.wreck.scale.setScalar(P.size);
  const front=a.sus?.king&&!(a==me&&fps&&!menu); // the King's gun floats right in front of him
  const grip=view((front?0:P.gun[0])-rn*.05+bx+A[1],P.gun[1]-rn*.07+by+kk*.05+A[2]-pull*.3,P.gun[2]+rn*.04+kk*.15+A[3]);
  a.gun.quaternion.copy(gq);a.gun.position.copy(grip).sub(G.clone().applyQuaternion(gq));
  const onGun=p=>p.clone().applyQuaternion(gq).add(a.gun.position),rt=V(1,0,0).applyQuaternion(a.root.quaternion);

  const fore=onGun(G.clone().add(V(...P.l.p))),pouch=view(-.2,-.34,-.36),breech=onGun(V(-.02,.03,.08));
  const keys_=[[0,fore],[.18,fore],[.4,pouch],[.46,pouch],[.64,breech],[.74,breech],[.9,fore],[1,fore]];
  let left=fore;for(let n=1;n<keys_.length;n++)if(u>=keys_[n-1][0]&&u<=keys_[n][0]){left=keys_[n-1][1].clone().lerp(keys_[n][1],sm(u,keys_[n-1][0],keys_[n][0]));break}
  a.sh.visible=u>.42&&u<.7;a.sh.position.copy(left).add(V(0,.04,0));a.sh.quaternion.copy(gq);
  if(a.rel>=0&&!a.ejected&&u>.2){a.ejected=1;puff(breech,0xbbbbbb,3);for(let i=0;i<(a.wep=='slug'?1:2);i++){const m=shellMesh(.09);m.position.copy(breech);S.add(m);debris.push({g:m,v:V(-1-i*.6,2.5,.3).applyQuaternion(aimQ),t:2.5,bounced:true,hit:true})}}
  a.big.visible=false;
  if(a.wep=='slug'&&u>.46&&u<.64){left.add(V(rnd(.07),rnd(.07),rnd(.05)));if(Math.random()<.25)puff(breech,0xc98a3c,1)} // sticky peanut butter
  if(a.wep=='flare'){
    if(a.ft>=0){a.ft+=dt;if(a.ft>.8&&a==me&&a.ammo<1){lose(a)}else if(a.ft>2.1){a.ft=-1;if(a==me)setTimeout(hud,50)}}
    const t0=a.ft<0?9:a.ft,show=sm(t0,.08,.25)*(1-sm(t0,.62,.75)),f=t0<.75?t0*.3:t0-.3,draw=1-sm(f,.5,.9),open=sm(f,.8,1)*(1-sm(f,1.5,1.75)),swing=f<.55?Math.sin(cl((f-.2)/.35,0,1)*Math.PI):0;
    const fq=gq.clone().multiply(Q().setFromEuler(new T.Euler(f<.5?-swing*1.1+show*.5:-draw*1.2-open*.7,show*1.1,open*.5+show*.7)));
    const hand=grip.clone().add(V((t0<.62?rnd(.012):0)-show*.12,show*.08+swing*.12-(f<.5?0:draw*.3),-swing*.3).applyQuaternion(aimQ));
    const place_=o=>{o.quaternion.copy(fq);o.position.copy(hand).sub(G.clone().applyQuaternion(fq))};
    place_(a.gun);place_(a.wreck);
    a.wreck.visible=a.has&&a.ft>=0&&f<.38;a.gun.visible=a.has&&f>=.5;
    if(a==me&&f>=.38&&f<9&&!a.thrown){a.thrown=1;a.wreck.updateMatrixWorld(true);throwWreck()}
    const holdL=G.clone().add(V(...P.l.p)).applyQuaternion(fq).add(a.gun.position);
    const br=MUZ().add(V(0,0,.22)).applyQuaternion(fq).add(a.gun.position);
    left=f<.8||f>1.75?holdL:f<1.05?holdL.lerp(pouch,sm(f,.8,1.05)):f<1.45?pouch.clone().lerp(br,sm(f,1.1,1.45)):br.lerp(holdL,sm(f,1.5,1.75));
    a.big.visible=f>1.05&&f<1.48;a.big.position.copy(left).add(V(0,.05,0));a.big.quaternion.copy(fq);
    grip.copy(hand);
  }
  let wr=grip.clone().add(V(...P.r.p).applyQuaternion(a.gun.quaternion)),lq=null;
  if(a.wep!='flare')a.gun.visible=a.has;
  if(!a.has)a.sh.visible=false;
  if(a.wep=='twin'&&a.has){const t=twinPose(a,aimQ,view,kk,bx);wr=t.r.wrist;left=t.l.wrist;lq=t.l.q}
  reach(a,'r',wr.clone(),rt.clone().add(V(0,-1,0)));
  reach(a,'l',left.clone(),rt.clone().negate().add(V(0,-1,0)));
  setHand(a,'r',a.gun.quaternion,P.r);setHand(a,'l',lq||a.gun.quaternion,P.l);
  if(a.sus)poseSus(a,dt,left,wr,gq);
}

const LINKS=[['pelvis','spine_03'],['spine_03','head']];
for(const s of'lr')LINKS.push(['spine_03','upperarm_'+s],['upperarm_'+s,'lowerarm_'+s],['lowerarm_'+s,'hand_'+s],['pelvis','thigh_'+s],['thigh_'+s,'calf_'+s],['calf_'+s,'foot_'+s],['pelvis','upperarm_'+s],['spine_03','thigh_'+s]);
LINKS.push(['upperarm_l','upperarm_r'],['thigh_l','thigh_r'],['head','upperarm_l'],['head','upperarm_r']);
const frame=p=>{const u=p.spine_03.clone().sub(p.pelvis).normalize(),r=p.upperarm_r.clone().sub(p.upperarm_l);r.addScaledVector(u,-r.dot(u)).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(r,u,r.clone().cross(u)))};
function die(a,push){
  chessDied(a);hammerEnd(a);
  drop(a,V(rnd(3),3,rnd(3)));a.off.visible=false;
  a.dead=.001;a.hp=0;limp(a,push);
  if(a.kn)startFall(a);
  if(a==me&&a.kn)youDied();
}
// go floppy (death, or a hammer hit)
function limp(a,push){
  a.sh.visible=a.off.visible=false;a.rel=-1;a.kick=a.kv=0;
  if(a.sus){a.wreck.visible=a.big.visible=a.gun.visible=false;a.rag={p:{pelvis:a.sus.root.position.clone()},v:V(),spin:V(),t:0};return}const p={};for(const n in a.bones)p[n]=at(a,n);
  const old={};for(const n in p)old[n]=p[n].clone().addScaledVector(push,-1/60).add(V(rnd(.04),rnd(.04),rnd(.04)));
  reset(a);a.root.position.set(0,0,0);a.root.quaternion.identity();a.root.updateMatrixWorld(true);
  const r={};for(const n in a.bones)r[n]=at(a,n);
  a.wreck.visible=a.big.visible=false;a.rag={p,old,len:LINKS.map(([i,j])=>p[i].distanceTo(p[j])),base:frame(r).invert(),hip:r.pelvis};a.gun.visible=false;
}
function ragdoll(a,dt){
  if(a.sus)return flySus(a,dt);
  const g=a.rag,p=g.p;
  for(const n in p){const c=p[n].clone(),v=c.clone().sub(g.old[n]).multiplyScalar(.99);p[n].add(v);p[n].y-=18*dt*dt;g.old[n]=c}
  for(let k=0;k<5;k++)LINKS.forEach(([i,j],m)=>{const d=p[j].clone().sub(p[i]),l=d.length()||1;d.multiplyScalar((l-g.len[m])/l*.5);p[i].add(d);p[j].sub(d)});
  for(const n in p){const h=oct.sphereIntersect(new T.Sphere(p[n],.1));if(h){p[n].addScaledVector(h.normal,h.depth);g.old[n].lerp(p[n],.3)}}
  reset(a);a.root.quaternion.copy(frame(p).multiply(g.base));a.root.position.copy(p.pelvis).sub(g.hip.clone().applyQuaternion(a.root.quaternion));a.root.updateMatrixWorld(true);
  for(const s of'lr')for(const [n,c] of[['upperarm','lowerarm'],['lowerarm','hand'],['thigh','calf'],['calf','foot']])aimW(a,n+'_'+s,c+'_'+s,p[c+'_'+s].clone().sub(p[n+'_'+s]));
}
function hurt(a,d,push=V(0,2,0),by,how){
  if(a.dead||wins||((TRAIN||menu)&&a==me))return;a.hp-=d;if(by)a.by=by,a.how=how;if(by==me&&a!=me)hitMark(a.hp<=0);a.v.add(push);
  if(a.sus&&!a.sus.king){foamBurst(a.p.clone().add(V(0,.9,0)),Math.min(24,4+d/4|0))}
  if(a.hp<=0){die(a,a.v);if(a==me)$('res').style.display='block';frag(a,a.by);killFeed(a,a.by,a.how)}hud();
}
function place(a,away){
  if(a==me)aliveAgain();
  hammerPlaced(a);
  a.p.copy(TRAIN&&a!=me&&a.post||a.home||spawn);a.by=a.how=null;a.insp=0;a.ink=0;a.slug=1;if(away&&!a.home){a.p.x+=rnd(10);a.p.z+=rnd(10);a.p.y+=1}equip(a,a==me?cfg.weapon||'bow':pick(['bow','flare','slug']));if(a==me){loads=[2,2];side=0;rl=null}a.v.set(0,0,0);a.hp=100;a.safe=3;a.dead=0;a.rag=null;a.yaw=a.home?(a.team?1:-1)*Math.PI/2:rnd(6);
  chessPlaced(a);
}
function respawn(){place(me);if(team)yaw=-Math.PI/2;$('res').style.display='none';hud()}
function move3(a,dt){
  a.ground=false;const cap=new Capsule(V(a.p.x,a.p.y+.3,a.p.z),V(a.p.x,a.p.y+eyeH-.15,a.p.z),.3);
  for(let i=0;i<4;i++){
    a.v.y-=20*dt/4;cap.translate(a.v.clone().multiplyScalar(dt/4));const h=oct.capsuleIntersect(cap);
    if(h){if(h.normal.y>.5)a.ground=true;const into=a.v.dot(h.normal);if(into<0)a.v.addScaledVector(h.normal,-into);cap.translate(h.normal.multiplyScalar(h.depth))}
  }
  a.p.set(cap.start.x,cap.start.y-.3,cap.start.z);
  if(a.p.y<box.min.y-3||a.p.x<box.min.x||a.p.x>box.max.x||a.p.z<box.min.z||a.p.z>box.max.z){
    if(a==me&&(TRAIN||wins||menu))respawn();else if(wins)place(a,true);else hurt(a,999,V()); // nobody falls forever while damage is off
  }
}
function reload(){
  if(me)me.insp=0;
  if(me?.has&&me.wep=='twin')return twinReload();
  if(!me||!me.has||me.ammo<1)return;const id=me.gid;
  if(me?.wep=='slug'){if(busy>0||me.slug||me.dead)return;busy=2;me.rel=0;me.ejected=0;play('reload');setTimeout(()=>{if(me.gid!=id)return;me.slug=1;play('pump');hud()},1700);return}
  if(me?.wep=='flare'||busy>0||me.mag>=Math.min(WEAPON.shells,me.ammo)||me.dead)return;busy=WEAPON.reload;me.rel=0;me.ejected=0;play('reload');setTimeout(()=>{if(me.gid!=id)return;me.mag=Math.min(WEAPON.shells,me.ammo);play('pump');hud()},1100)}
