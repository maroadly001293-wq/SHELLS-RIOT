'use strict';
// ---- Peanut Slugger (KS-23) ----
let slugModel,team=false,maps={},wins='';const SFORE=GRIP.clone().add(V(0,0,-.36)),SCORE=[0,0],GOAL=20;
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
// ---- maps and 4v4 team mode ----
function hide(a){for(const o of[a.root,a.off,a.gun,a.sh,a.big,a.wreck,a.tag,...(a.kn?[a.kn.root]:[]),...(a.sus?[a.sus.root,...a.sus.hands]:[])])o.visible=false}
function ground(x,z){for(let i=0;i<24;i++){const px=x-Math.sign(x)*i*.7,h=oct.rayIntersect(new T.Ray(V(px,50,z),V(0,-1,0)));if(h&&h.position.y<box.min.y+.8)return h.position.clone().add(V(0,.1,0))}return spawn.clone()}
// stop the collision tree at 7 levels: three.js allows 16, which took over 1 GB of memory and crashed tablets
const splitTree=Octree.prototype.split;Octree.prototype.split=function(level){return level<7?splitTree.call(this,level):this};
function buildMap(mesh,len){
  let b=new T.Box3().setFromObject(mesh);const s=b.getSize(V());mesh.scale.multiplyScalar(len/Math.max(s.x,s.z));
  b.setFromObject(mesh);const c=b.getCenter(V());mesh.position.sub(V(c.x,b.min.y,c.z));mesh.updateMatrixWorld(true);
  const o=new Octree();o.fromGraphNode(mesh);return{mesh,oct:o,box:new T.Box3().setFromObject(mesh)};
}
function setMap(t){
  team=t;const m=maps[window.mapPick||(t?'cqb':'arena')];for(const k in maps)S.remove(maps[k].mesh);S.add(m.mesh);oct=m.oct;box=m.box;
  if(!m.spawn){let best=1e9;m.spawn=V();for(let x=-20;x<=20;x+=4)for(let z=-20;z<=20;z+=4){const g=oct.rayIntersect(new T.Ray(V(x,100,z),V(0,-1,0)));if(!g)continue;const y=100-g.distance,sc=y*4+Math.hypot(x,z);if(sc<best){best=sc;m.spawn.set(x,y+.1,z)}}}
  spawn.copy(m.spawn);actors.splice(0,actors.length,...everyone.slice(0,t?8:4));everyone.forEach(hide);
  SCORE[0]=SCORE[1]=score=0;wins='';for(const d of decals)d.t=0;
  actors.forEach((a,i)=>{a.team=t?(i<4?0:1):(i?1:0);a.home=t?ground((a.team?1:-1)*(box.max.x-4),(i%4-1.5)*3.5):null;
    a.root.visible=true;if(a.sus){a.sus.root.visible=true;a.sus.hands.forEach(h=>h.visible=true)}
    if(i)a.main=t&&(i==1||i==4)?'slug':'bow';
    place(a,!t&&i>0);a.tag.visible=t&&a!=me;a.tag.material.color.set(a.team?0xff3030:0x2f8bff)});
  yaw=t?-Math.PI/2:yaw;pitch=0;clearItems();$('res').style.display='none';hud();
}
function frag(a,by){
  if(by==me&&a!=me)score++;
  if(!team)return;const w=a.team?0:1;SCORE[w]++;
  if(SCORE[w]>=GOAL){wins=w?'RED TEAM WINS!':'BLUE TEAM WINS!';SCORE[0]=SCORE[1]=0;setTimeout(()=>{wins='';hud()},4000)}
}
