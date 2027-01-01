'use strict';
// How each weapon is held. Tune it in Settings > POSE LAB, then replace this file with the downloaded one.
// gun: grip position in front of the eyes (right, up, back). size: weapon scale.
// p: wrist offset from the grip. rot: extra wrist rotation. curl/trig: finger bend.
const POSE_VER=1;
let POSES={"bow":{"gun":[0.205,-0.19,-0.425],"size":1,"r":{"p":[0.035,-0.01,0.065],"rot":[0,0,0],"curl":1.15,"trig":0.49},"l":{"p":[-0.02,0.055,-0.27],"rot":[-0.1,-0.01,-0.6],"curl":0.345}},"flare":{"gun":[0.11,-0.23,-0.42],"size":1,"r":{"p":[0.03,-0.005,0.065],"rot":[0,0,0],"curl":1.2,"trig":0.5},"l":{"p":[-0.03,-0.025,0.05],"rot":[0.24,0.065,-0.385],"curl":0.25}},"slug":{"gun":[0.165,-0.255,-0.38],"size":2,"r":{"p":[0.04,0.005,-0.025],"rot":[0,0,0],"curl":1.15,"trig":0.55},"l":{"p":[-0.055,-0.04,-0.6],"rot":[0,-0.025,-0.24],"curl":0.205}}};
// wrist directions in gun space: [fingers, index-to-pinky]
const HOLD={r:[[-.35,0,-1],[0,-1,0]],l:[[.75,.1,-.65],[.65,0,.75]]},HAND={},FING=[];
const basis=(f,s)=>{const x=f.clone().normalize(),y=s.clone().addScaledVector(x,-s.dot(x)).normalize();return new T.Matrix4().makeBasis(x,y,x.clone().cross(y))};
function measureHands(h,bone){
  h.updateMatrixWorld(true);const W=n=>bone[n].getWorldPosition(V());
  for(const d of'lr'){
    const inv=bone['hand_'+d].getWorldQuaternion(Q()).invert(),axis=W('pinky_01_'+d).sub(W('index_01_'+d));
    const f=W('index_01_'+d).add(W('pinky_01_'+d)).multiplyScalar(.5).sub(W('hand_'+d));
    HAND[d]=basis(f.applyQuaternion(inv),axis.clone().applyQuaternion(inv)).invert();
    // fingers were already curled by .75, so the curl axis and side are known
    const dir=W('index_02_'+d).sub(W('index_01_'+d)),n=axis.normalize();
    const sg=dir.clone().applyAxisAngle(n,.1).y<dir.y?1:-1;
    h.traverse(o=>{if(o.isBone&&new RegExp('^(index|middle|ring|pinky)_0[123]_'+d+'_').test(o.name))
      FING.push({name:o.name,d,index:o.name.startsWith('index'),sg,axis:n.clone().applyQuaternion(o.getWorldQuaternion(Q()).invert())})});
  }
}
function findFingers(a){
  a.fingers=FING.map(f=>{const o=a.body.getObjectByName(f.name);return{...f,o,rest:o.quaternion.clone()}});
}
function setHand(a,d,gunQ,pose){
  const b=a.bones['hand_'+d],[f,s]=pose.hold||HOLD[d],m=basis(V(...f),V(...s)).multiply(HAND[d]);
  const q=gunQ.clone().multiply(Q().setFromEuler(new T.Euler(...pose.rot))).multiply(Q().setFromRotationMatrix(m));
  b.parent.updateWorldMatrix(true,false);b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));
  for(const x of a.fingers)if(x.d==d){const c=x.index&&d=='r'?pose.trig:pose.curl;x.o.quaternion.copy(x.rest).multiply(Q().setFromAxisAngle(x.axis,x.sg*(c-.75)))}
}
