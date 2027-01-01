'use strict';
// damage by distance in metres: 1m kills, 2m medium, after 5m wound only
const HEAD_RANGE=5,CURVE=[[1,100],[2,50],[5,20],[12,5]];
function damage(d){if(d<=1)return 100;for(let i=1;i<CURVE.length;i++){const [a,x]=CURVE[i-1],[b,y]=CURVE[i];if(d<=b)return x+(y-x)*(d-a)/(b-a)}return 5}
// spread follows what you look at: tight up close (<=2m), wide far away (>=15m)
let spread=.14;
// shots start at the player's eye and go to whatever is under the crosshair,
// so damage and range are the same in first and third person
function aim(){
  const look=C.getWorldDirection(V()),from=me.p.clone().add(V(0,eyeH,0));
  const ray=new T.Ray(C.position.clone(),look);
  ray.origin.addScaledVector(look,Math.max(0,from.clone().sub(C.position).dot(look))); // ignore what is behind the player
  const wall=oct.rayIntersect(ray),q=V();
  let d=wall?wall.distance:60;
  for(const a of actors){if(a.team==me.team||a.dead)continue;
    const hb_=hitbox(a),c=hb_.head;
    if(c&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R){ray.closestPointToPoint(c,q);d=Math.min(d,q.distanceTo(ray.origin))}
    if(ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)d=Math.min(d,q.distanceTo(ray.origin))}
  const to=ray.at(d,V()).sub(from),dist=to.length();
  return{from,dist,dir:dist>.3?to.divideScalar(dist):look};
}
function aimSpread(){
  const d=aim().dist;
  return T.MathUtils.mapLinear(T.MathUtils.clamp(d,2,15),2,15,WEAPON.spreadNear,WEAPON.spreadFar);
}
// ---- flare-gun: blows up on every shot ----
let shellModel,flareModel,wreckModel;const debris=[];
const MUZ=()=>GRIP.clone().add(V(0,.17,-.37));
function fit(obj,pivot,k,q){const g=new T.Group(),w=new T.Group();obj.position.sub(pivot);w.add(obj);w.scale.setScalar(k);w.quaternion.copy(q);g.add(w);return g}
function makeFlare(scene){
  const k=.42/405,turn=Q().setFromAxisAngle(UP,-Math.PI/2),make=m=>{const g=fit(m,V(30,80,-292),k,turn);g.children[0].position.copy(GRIP);const o=new T.Group();o.add(g);return o};
  flareModel=make(scene.clone(true));
  const bad=scene.clone(true);bad.updateMatrixWorld(true);
  bad.traverse(o=>{if(!o.isMesh)return;o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,v=V(),inv=o.matrixWorld.clone().invert();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
      if(v.x<-110){v.x=-110+Math.sin(v.y*.11+v.z*.3)*45}           // barrel is gone, jagged edge
      v.x+=Math.sin(v.y*.07)*16;v.y+=Math.sin(v.x*.05+v.z*.2)*18;v.z+=Math.sin(v.x*.09)*14;
      v.applyMatrix4(inv);p.setXYZ(i,v.x,v.y,v.z)}
    o.geometry.computeVertexNormals();o.material=o.material.clone();o.material.color.multiplyScalar(.28)});
  wreckModel=make(bad);
}
const shellMesh=len=>fit(shellModel.clone(true),V(),len/1.25,Q().setFromUnitVectors(V(.76,0,-.65).normalize(),V(0,0,-1)));
const equip=(a,w)=>give(a,w,AMMO[w]);
function crosshair(w){
  $('x').setAttribute('viewBox',w=='twin'?'0 0 200 100':'0 0 100 100');
  if(w=='twin'){$('x').innerHTML=TWIN_X;return}
  $('x').innerHTML=w=='flare'?'<circle cx="50" cy="50" r="34" stroke="#141414" stroke-width="5"/><circle cx="50" cy="50" r="7" fill="#e0141c"/><path d="M50 4V30M50 70V96M4 50H30M70 50H96" stroke="#e0141c" stroke-width="7"/>':w=='slug'?'<circle cx="50" cy="50" r="38" stroke="#141414" stroke-width="3"/><path d="M50 2V98M2 50H98M44 26H56M46 34H54M44 66H56M46 74H54M26 44V56M34 46V54M66 46V54M74 44V56" stroke="#e0141c" stroke-width="2"/>':BOW_X;
}
function fireFlare(){
  busy=2.1;me.ammo--;me.ft=0;me.thrown=0;me.kv+=30;bang('flare');play('shot');play('pump');
  const {from,dir}=aim(),mz=me.gun.localToWorld(MUZ()),wall=oct.rayIntersect(new T.Ray(from,dir));
  for(const c of[0xffffff,0xffd23a,0xff5a1f,0xd8262c,0x555555])puff(mz,c,7);
  // blast jump: shooting a near surface launches you the opposite way
  if(wall&&wall.distance<3.2){me.v.addScaledVector(dir,-16);if(dir.y<-.5)me.v.y=-dir.y*16;me.ground=false;puff(wall.position,0xff8c00,14)}
  else me.v.addScaledVector(dir,-5);
  for(const a of actors){if(a.team==me.team||a.dead)continue;
    const to=a.p.clone().add(V(0,eyeH*.6,0)).sub(from),d=to.length();to.normalize();
    if(d>3.5||to.dot(dir)<.85||(wall&&wall.distance<d-.6))continue;
    const n=Math.round(d<=2?100:T.MathUtils.mapLinear(d,2,3.5,90,40)),pt=at(a,'spine_03');
    popup(pt,String(n),'#ff5a1f',.5);a.sus||juice(pt,dir,30);hurt(a,n,dir.clone().multiplyScalar(8).add(V(0,4,0)),me,'flare');
  }
  me.wreck.visible=true;me.gun.visible=false;hud();
}
function throwWreck(){
  const m=wreckModel.clone(),dir=aim().dir,p=me.wreck.localToWorld(GRIP.clone());
  m.children[0].position.copy(GRIP).negate();const g=new T.Group();g.add(m);g.position.copy(p);S.add(g);
  debris.push({g,v:dir.multiplyScalar(17).add(V(0,2.5,0)),t:0,bounced:false,hit:false});me.wreck.visible=false;
}
function flyDebris(dt){
  for(let i=debris.length;i--;){const d=debris[i];d.t+=dt;
    for(let n=0;n<3;n++){const h=dt/3;d.v.y-=20*h;d.g.position.addScaledVector(d.v,h);
      const c=oct.sphereIntersect(new T.Sphere(d.g.position,.14));
      if(c){d.g.position.addScaledVector(c.normal,c.depth);const into=d.v.dot(c.normal);if(into<0){d.v.addScaledVector(c.normal,-1.4*into).multiplyScalar(.7);d.bounced=true}}
      if(!d.hit&&d.v.length()>3)for(const a of actors){if(a.dead||(a==me&&!d.bounced)||(a!=me&&a.team==me.team))continue;
        if(new T.Line3(a.p.clone().add(V(0,.2,0)),a.p.clone().add(V(0,eyeH,0))).closestPointToPoint(d.g.position,true,V()).distanceTo(d.g.position)<.45){
          const dmg=5+Math.floor(Math.random()*11);popup(d.g.position.clone(),String(dmg),'#ffffff',.35);
          hurt(a,dmg,d.v.clone().multiplyScalar(.15),a==me?undefined:me,'flare');d.v.multiplyScalar(-.3);d.hit=true;break}}
    }
    d.g.rotation.x+=d.v.length()*dt*1.5;d.g.rotation.z+=d.v.length()*dt;
    if(d.t>4){S.remove(d.g);debris.splice(i,1)}
  }
}
function fire(){
  if(busy>0||!me||me.dead||!me.has)return;if(me.ammo<1)return throwGun();if(me.wep=='twin')return fireTwin();if(me.wep=='flare')return fireFlare();if(me.wep=='slug')return fireSlug();if(!me.mag)return reload();
  me.mag--;me.ammo--;busy=.35;me.kv+=16;play('shot');bang('bow');
  const {from,dir}=aim();me.v.addScaledVector(dir,-WEAPON.push);
  puff(me.gun.localToWorld(V(0,0,-.55)),0xffd23a,6);
  if(me.wep=='chess')spray(me,dir);
  const hits=new Map();
  for(let i=0;i<WEAPON.pellets;i++){
    const s=spread,ray=new T.Ray(from,dir.clone().add(V(rnd(s),rnd(s),rnd(s))).normalize()),wall=oct.rayIntersect(ray);
    let far=wall?wall.distance:60,got=null,point=V(),head=false;
    for(const a of actors){if(a.team==me.team||a.dead)continue;
      const q=V(),hb_=hitbox(a),c=hb_.head,onHead=!!c&&c.distanceTo(from)<=HEAD_RANGE&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R;
      if(onHead)ray.closestPointToPoint(c,q);
      if((onHead||ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)&&q.distanceTo(from)<far){far=q.distanceTo(from);got=a;point=q;head=onHead}}
    if(got){const h=hits.get(got)||{n:0,dist:far,push:V(),point,head:false};
      h.n++;h.dist=Math.min(h.dist,far);h.push.addScaledVector(ray.direction,damage(far)/100).y+=.25*damage(far)/100;if(head){h.head=true;h.point=point}hits.set(got,h)}
    else if(wall)puff(wall.position,0xeeeeee,1);
  }
  for(const [a,h] of hits){
    const d=Math.round(damage(h.dist)*Math.min(1,Math.max(.4,h.n/5)));
    if(h.head)popup(h.point,'999!!! HEAD SHOT','#ff1717',.55);
    else popup(h.point,String(d),d<20?'#ffffff':d<40?'#ffe100':d<65?'#ff8c00':'#ff4fd8',.3+Math.min(d,100)*.002);
    a.sus||juice(h.point,dir,h.head?50:8+Math.min(30,d/3|0));
    hurt(a,h.head?999:d,h.push,me,me.wep);
  }
  hud();if(!me.mag)me.wantReload=true;
}
