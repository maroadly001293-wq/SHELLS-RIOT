'use strict';
let kingModel;
function makeKingModel(king){
  // the king: left half white, right half black
  king.updateMatrixWorld(true);const k=bake(king),p=k.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i+=3){const c=p.getX(i)+p.getX(i+1)+p.getX(i+2)<0?.9:.025;col.fill(c,i*3,i*3+9)}
  k.setAttribute('color',new T.BufferAttribute(col,3));
  kingModel=new T.Mesh(k,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide}));kingModel.scale.setScalar(1.5);
}
// ---- The King (used by setChar, poseSus and flySus) ----
function makeKing(){
  const root=new T.Group();root.add(kingModel.clone());S.add(root);
  return{king:true,root,model:root,hands:[new T.Group(),new T.Group()],head:[],thrust:{scale:V()},trail:V()};
}
function poseKing(a){
  const s=a.sus.root,lv=a.v.clone().applyAxisAngle(UP,-a.yaw);
  s.visible=!(a==me&&fps&&!menu);
  s.position.copy(a.p);s.position.y+=.85+Math.sin(performance.now()/300+a.yaw)*.06;
  s.rotation.set(T.MathUtils.clamp(lv.z*.05,-.35,.35),a.yaw,T.MathUtils.clamp(-lv.x*.05,-.35,.35),'YXZ');s.updateMatrixWorld(true);
}
// defeated: topples like a captured piece
function flyKing(a,dt){
  const g=a.rag,p=g.p.pelvis,s=a.sus.root;s.visible=true;
  g.v.y-=18*dt;p.addScaledVector(g.v,dt);g.v.x*=.98;g.v.z*=.98;
  const h=oct.sphereIntersect(new T.Sphere(p,.3));if(h){p.addScaledVector(h.normal,h.depth);g.v.y=Math.max(0,g.v.y)}
  s.position.copy(p);s.rotation.z+=(Math.PI/2-s.rotation.z)*Math.min(1,dt*6);
}

// handful of pieces flying out of the muzzle (looks only; damage is in fire())
