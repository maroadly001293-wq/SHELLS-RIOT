'use strict';
// building and switching maps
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
