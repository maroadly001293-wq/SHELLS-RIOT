'use strict';
// ---- The Knight: his skeleton follows the shared (hidden) body, so hitbox, grip and ragdoll stay the same ----
let knightSrc=null,knightK=null;
const KMAP={pelvis:'Hips',spine_03:'UpperChest',head:'Head'};
for(const [s,S_] of[['l','Left'],['r','Right']])for(const [a,b] of[['upperarm','UpperArm'],['lowerarm','LowerArm'],['hand','Hand'],['thigh','UpperLeg'],['calf','LowerLeg'],['foot','Foot']])KMAP[a+'_'+s]=S_+b;
const knightBones=m=>{const b={};for(const n in KMAP)b[n]=m.getObjectByName(KMAP[n]);return b};
const points=a=>Object.fromEntries(['pelvis','spine_03','upperarm_l','upperarm_r'].map(n=>[n,at(a,n)]));
function makeKnightTemplate(scene){
  scene.updateMatrixWorld(true);const b=knightBones(scene),W=n=>b[n].getWorldPosition(V());
  const low=Math.min(W('foot_l').y,W('foot_r').y),tall=W('head').y-low,k=1.3/tall,hips=W('pelvis');
  // the shared body is hunched: measure its standing pose, so only changes from it are copied to the knight
  template.updateMatrixWorld(true);const t={};
  template.traverse(o=>{if(o.isBone){const n=o.name.match(/^(pelvis|spine_03|upperarm_[lr])_/);if(n)t[n[1]]=o}});
  const bodyInv=frame(points({bones:t})).invert();
  const right=W('upperarm_r').sub(W('upperarm_l')).setY(0),fwd=UP.clone().cross(right).normalize();
  const face=Q().setFromAxisAngle(UP,Math.PI-Math.atan2(fwd.x,fwd.z)); // turn the knight to face forward
  knightSrc=scene;knightK={k,hips,face:face.clone(),fix:bodyInv.multiply(face),hipH:(hips.y-low)*k+.065,bodyH:t.pelvis.getWorldPosition(V()).y};
}
function makeKnight(){
  const model=clone(knightSrc),root=new T.Group(),inner=new T.Group();
  inner.add(model);inner.scale.setScalar(knightK.k);inner.position.copy(knightK.hips).multiplyScalar(-knightK.k);root.add(inner);S.add(root);
  model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.material.metalness=Math.min(o.material.metalness,.3)}});
  const bones=knightBones(model);for(const n in bones)bones[n].userData.rest=bones[n].quaternion.clone();
  return{root,bones};
}
function syncKnight(a){
  const K=a.kn,down=a.dead||a.stun>0;K.root.visible=true;
  if(!a.dead)a.fall=null;else if(a.fall)return kneelAndFall(a);
  for(const n in K.bones){K.bones[n].quaternion.copy(K.bones[n].userData.rest);K.bones[n].scale.setScalar(1)}
  const p=points(a);K.root.quaternion.copy(frame(p).multiply(knightK.fix));
  if(down)K.root.position.copy(p.pelvis);else K.root.position.set(a.p.x,a.p.y+(p.pelvis.y-a.p.y)*knightK.hipH/knightK.bodyH,a.p.z);
  K.root.updateMatrixWorld(true);
  const dir=(from,to)=>at(a,to).sub(at(a,from));
  for(const s of'lr'){
    aimW(K,'thigh_'+s,'calf_'+s,dir('thigh_'+s,'calf_'+s));aimW(K,'calf_'+s,'foot_'+s,dir('calf_'+s,'foot_'+s));
    if(down){aimW(K,'upperarm_'+s,'lowerarm_'+s,dir('upperarm_'+s,'lowerarm_'+s));aimW(K,'lowerarm_'+s,'hand_'+s,dir('lowerarm_'+s,'hand_'+s))}
    else reach(K,s,at(a,'hand_'+s),dir('upperarm_'+s,'lowerarm_'+s));
  }
  if(a==me&&fps&&!menu&&!down)K.bones.head.scale.setScalar(.001);
}

// ---- knight's death: stagger, sink to his knees, bow the head, fall on his face (timed by the clock, like the sound) ----
function startFall(a){
  const hit=oct.rayIntersect(new T.Ray(a.p.clone().add(V(0,.5,0)),V(0,-1,0)));
  a.fall=hit?{t:performance.now(),yaw:a.yaw,p:a.p.clone(),floor:hit.position.y}:null;
}
const ease=(t,from,to)=>{const x=Math.min(1,Math.max(0,(t-from)/(to-from)));return x*x*(3-2*x)};
function kneelAndFall(a){
  const K=a.kn,F=a.fall,t=(performance.now()-F.t)/1000,B=K.bones;
  for(const n in B){B[n].quaternion.copy(B[n].userData.rest);B[n].scale.setScalar(1)}
  const yawQ=Q().setFromAxisAngle(UP,F.yaw),right=V(1,0,0).applyQuaternion(yawQ),d=(x,y,z)=>V(x,y,z).normalize().applyQuaternion(yawQ);
  const kneel=ease(t,.5,2.4),bow=ease(t,1.8,3.1),tip=Math.min(1,Math.max(0,(t-3.4)/1))**2;
  const floor=F.p.y+(F.floor-F.p.y)*ease(t,0,.4);
  K.root.quaternion.copy(yawQ).multiply(knightK.face);K.root.position.set(F.p.x,floor+knightK.hipH,F.p.z);K.root.updateMatrixWorld(true);
  const len=(x,y)=>at(K,x).distanceTo(at(K,y)),thigh=len('thigh_l','calf_l');
  // hips sink as the knees bend
  K.root.position.y=floor+knightK.hipH+(thigh*.96+.1-knightK.hipH)*kneel;K.root.updateMatrixWorld(true);
  const legs=()=>{for(const s of'lr'){
    const side=s=='l'?-.08:.08;
    aimW(K,'thigh_'+s,'calf_'+s,d(side,-1,-.04-.3*Math.sin(kneel*Math.PI)));
    const h=at(K,'calf_'+s).y-floor,L=len('calf_'+s,'foot_'+s),dy=Math.max(-1,(.07-h)/L);
    aimW(K,'calf_'+s,'foot_'+s,d(0,dy,Math.sqrt(1-dy*dy)));
  }};
  legs();
  // tip forward around the knees
  if(tip){
    const knee=at(K,'calf_l').add(at(K,'calf_r')).multiplyScalar(.5),R=Q().setFromAxisAngle(right,-1.45*tip);
    const off=K.root.position.clone().sub(knee).applyQuaternion(R);knee.y+=.09*tip;
    K.root.position.copy(knee).add(off);K.root.quaternion.premultiply(R);
    if(t>4.4&&t<4.75)K.root.position.y+=Math.sin((t-4.4)/.35*Math.PI)*.05; // thud
    K.root.updateMatrixWorld(true);
    for(const s of'lr'){aimW(K,'calf_'+s,'foot_'+s,d(s=='l'?-.08:.08,-.03,1))}
  }
  for(const s of'lr'){
    const x=s=='l'?-1:1,hang=d(x*.18,-1,-.05),flat=d(x*.35,-.08,.9);
    aimW(K,'upperarm_'+s,'lowerarm_'+s,hang.clone().lerp(flat,tip).normalize());
    aimW(K,'lowerarm_'+s,'hand_'+s,hang.lerp(flat,tip).normalize());
  }
  const h=B.head,pq=h.parent.getWorldQuaternion(Q()),nod=Q().setFromAxisAngle(right,-.55*bow*(1-tip)+.25*tip);
  h.quaternion.premultiply(pq.clone().invert().multiply(nod).multiply(pq));h.updateMatrixWorld(true);
  if(a.rag)a.rag.p.pelvis.copy(at(K,'pelvis'));
}
function fallCam(a){
  const F=a.fall,t=(performance.now()-F.t)/1000,look=V(F.p.x,F.floor+.5,F.p.z);
  if(!F.way){ // once: pick the clearest side to watch from, front first
    let best=-1;
    for(const turn of[.8,-.8,1.6,-1.6,0,2.4,-2.4,Math.PI]){
      const way=V(0,1,-2.6).applyAxisAngle(UP,F.yaw+turn),far=way.length();way.normalize();
      const wall=oct.rayIntersect(new T.Ray(look,way)),free=wall?Math.min(far,wall.distance-.25):far;
      if(free>best+.2){best=free;F.way=way;F.far=Math.max(.7,free)}
    }
  }
  C.position.copy(look).addScaledVector(F.way,F.far*(1-.12*ease(t,0,5)));
  C.lookAt(look.x,look.y+.35,look.z); // knight low in the picture, the tombstone above him
}

// ---- one hitbox for every character ----
function hitbox(a){
  if(a.stun>0&&a.rag){const c=a.rag.p.pelvis.clone();return{head:null,lo:c,hi:c}}
  return{head:a.p.clone().add(V(0,eyeH+.05,0)),lo:a.p.clone().add(V(0,.3,0)),hi:a.p.clone().add(V(0,eyeH-.3,0))};
}

// ---- death screen (the knight only): a tombstone in the game's cartoon style ----
const died=document.createElement('div');
died.innerHTML=`<style>
#died{position:fixed;inset:0;z-index:4;pointer-events:none;display:none;overflow:hidden;background:radial-gradient(circle at 50% 65%,#5a2d7a22,#1d0d30cc 80%)}
#died.on{display:block;animation:dfade 8s both}
#died svg{position:absolute;left:50%;top:27%;width:min(40vw,42vh);transform:translate(-50%,-50%);font-family:'Luckiest Guy',Impact,sans-serif;text-shadow:none}
#died.on svg{animation:rise 8s both}
@keyframes dfade{0%{opacity:0}45%,75%{opacity:1}100%{opacity:0}}
@keyframes rise{0%,10%{opacity:0;transform:translate(-50%,-20%) rotate(-3deg) scale(.9)}55%,75%{opacity:1;transform:translate(-50%,-50%) rotate(-3deg) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) rotate(-3deg) scale(1.06)}}
#res.wait{top:80%!important;animation:wait 5s step-end both}
@keyframes wait{from{visibility:hidden}to{visibility:visible}}
</style>
<svg viewBox="0 0 300 260">
<path d="M45 225V105C45 45 92 14 150 14S255 45 255 105V225Z" fill="#b9b4c7" stroke="#3a1d0f" stroke-width="8"/>
<path d="M215 40C238 58 247 80 247 105V221H220V105C220 78 219 58 215 40Z" fill="#8f89a3"/>
<path d="M150 18L138 44L154 58L144 78" fill="none" stroke="#3a1d0f" stroke-width="4"/>
<g text-anchor="middle" fill="#d22626" stroke="#3a1d0f" stroke-width="7" paint-order="stroke"><text x="145" y="138" font-size="64">YOU</text><text x="145" y="200" font-size="64">DIED</text></g>
<path d="M12 232Q75 205 150 222T288 232V248H12Z" fill="#2f9e44" stroke="#3a1d0f" stroke-width="7"/>
</svg>`;
died.id='died';document.body.append(died);
const diedSound=new Audio(URLS['youdied.mp3']);
function youDied(){died.className='on';$('res').style.zIndex=5;$('res').classList.add('wait');diedSound.currentTime=0;diedSound.volume=Math.min(1,cfg.vol);diedSound.play().catch(()=>{})}
function aliveAgain(){died.className='';$('res').classList.remove('wait');diedSound.pause()}
