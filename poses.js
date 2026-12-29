'use strict';
// How each weapon is held. Tune it in Settings > POSE LAB, then replace this file with the downloaded one.
// gun: grip position in front of the eyes (right, up, back). size: weapon scale.
// p: wrist offset from the grip. rot: extra wrist rotation. curl/trig: finger bend.
const POSE_VER=1;
let POSES={
 bow:  {gun:[.12,-.19,-.39],size:1,   r:{p:[.035,-.01,.065],rot:[0,0,0],curl:1.15,trig:.55},l:{p:[-.05,-.045,-.07],rot:[0,0,0],curl:.95}},
 flare:{gun:[.11,-.17,-.42],size:1,   r:{p:[.035,-.005,.065],rot:[0,0,0],curl:1.2,trig:.5},l:{p:[-.045,-.08,.05],rot:[0,0,0],curl:.6}},
 slug: {gun:[.17,-.23,-.36],size:1.25,r:{p:[.04,-.02,.07],rot:[0,0,0],curl:1.15,trig:.55},l:{p:[-.06,-.05,-.38],rot:[0,0,0],curl:1}}
};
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
  const b=a.bones['hand_'+d],[f,s]=HOLD[d],m=basis(V(...f),V(...s)).multiply(HAND[d]);
  const q=gunQ.clone().multiply(Q().setFromEuler(new T.Euler(...pose.rot))).multiply(Q().setFromRotationMatrix(m));
  b.parent.updateWorldMatrix(true,false);b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(q));
  for(const x of a.fingers)if(x.d==d){const c=x.index&&d=='r'?pose.trig:pose.curl;x.o.quaternion.copy(x.rest).multiply(Q().setFromAxisAngle(x.axis,x.sg*(c-.75)))}
}
