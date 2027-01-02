'use strict';
// ---- Peanut Slugger (KS-23) ----
let slugModel;const SFORE=GRIP.clone().add(V(0,0,-.36));
function makeSlug(s){
  // ks23.glb is skinned: bake its posed shape into plain meshes so it can be cloned and placed
  s.updateMatrixWorld(true);const flat=new T.Group(),v=V();
  s.traverse(o=>{if(!o.isSkinnedMesh)return;o.skeleton.update();const geo=o.geometry.clone(),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){o.applyBoneTransform(i,v.fromBufferAttribute(p,i));v.applyMatrix4(o.matrixWorld);p.setXYZ(i,v.x,v.y,v.z)}
    geo.deleteAttribute('skinIndex');geo.deleteAttribute('skinWeight');geo.computeVertexNormals();flat.add(new T.Mesh(geo,o.material))});
  const g=fit(flat,V(-180,25,0),1.15/1161,Q().setFromAxisAngle(UP,Math.PI/2));g.children[0].position.copy(GRIP);slugModel=new T.Group();slugModel.add(g);
}
function boom(a){
  const vol=cfg.vol/(1+(a==me?0:C.position.distanceTo(a.p)*.12));
  for(const r of[.62,.45]){voice(sfx.shot,vol,r)}
  for(const o of actors){if(o==a||o.dead||o.p.distanceTo(a.p)>8)continue;
    if(o==me)ring();else{o.daze=.7;popup(at(o,'head'),'EEEE','#bfefff',.25)}}
}
const deaf=document.createElement('div');
deaf.style.cssText='position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:1';document.body.append(deaf);
function ring(){
  deaf.style.opacity=.45;clearTimeout(deaf.t);deaf.t=setTimeout(()=>deaf.style.opacity=0,350);
  if(!hiss)return;const c=hiss.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.value=4300;
  g.gain.setValueAtTime(.12*cfg.vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.7);
}
const slugDamage=d=>d<=20?70:Math.max(40,70-(d-20)*1.5);
function fireSlug(){
  if(!me.slug)return reload();me.ammo--;
  me.slug=0;busy=.5;me.kv+=34;boom(me);bang('slug');
  const {from,dir}=aim(),ray=new T.Ray(from,dir.clone().add(V(rnd(.006),rnd(.006),rnd(.006))).normalize()),wall=oct.rayIntersect(ray);
  me.v.addScaledVector(dir,-12);puff(me.gun.localToWorld(GRIP.clone().add(V(0,.06,-.84))),0xffd23a,14);
  let far=wall?wall.distance:80,got=null,head=false,point;
  for(const a of actors){if(a.team==0||a.dead)continue;
    const q=V(),hb_=hitbox(a),c=hb_.head,h=!!c&&c.distanceTo(from)<=25&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R;
    if(h)ray.closestPointToPoint(c,q);
    if((h||ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)&&q.distanceTo(from)<far){far=q.distanceTo(from);got=a;head=h;point=q}}
  if(got){const d=head?999:Math.round(slugDamage(far));popup(point,head?'999!!! HEAD SHOT':String(d),head?'#ff1717':'#ff8c00',.55);got.sus||juice(point,dir,head?50:30);hurt(got,d,dir.clone().multiplyScalar(9).add(V(0,3,0)),me,'slug')}
  else if(wall)puff(wall.position,0xc98a3c,8);
  hud();me.wantReload=true;
}
