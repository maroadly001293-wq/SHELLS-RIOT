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
  knightSrc=scene;knightK={k,hips,fix:bodyInv.multiply(face),hipH:(hips.y-low)*k+.065,bodyH:t.pelvis.getWorldPosition(V()).y};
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

// ---- one hitbox for every character ----
function hitbox(a){
  if(a.stun>0&&a.rag){const c=a.rag.p.pelvis.clone();return{head:null,lo:c,hi:c}}
  return{head:a.p.clone().add(V(0,eyeH+.05,0)),lo:a.p.clone().add(V(0,.3,0)),hi:a.p.clone().add(V(0,eyeH-.3,0))};
}

// ---- death screen (the knight only): a tombstone in the game's cartoon style ----
const died=document.createElement('div');
died.innerHTML=`<style>
#died{position:fixed;inset:0;z-index:4;pointer-events:none;display:none;overflow:hidden;background:radial-gradient(circle at 50% 45%,#5a2d7a55,#1d0d30ee 75%)}
#died.on{display:block;animation:dfade .5s both}
#died svg{position:absolute;left:50%;top:42%;width:min(70vw,62vh);transform:translate(-50%,-50%);font-family:'Luckiest Guy',Impact,sans-serif;text-shadow:none}
#died.on svg{animation:slam .9s .15s cubic-bezier(.3,1.5,.5,1) both}
@keyframes dfade{from{opacity:0}}
@keyframes slam{from{transform:translate(-50%,-220%) rotate(-14deg)}to{transform:translate(-50%,-50%) rotate(-3deg)}}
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
function youDied(){died.className='on';$('res').style.zIndex=5;diedSound.currentTime=0;diedSound.volume=Math.min(1,cfg.vol);diedSound.play().catch(()=>{})}
function aliveAgain(){died.className='';diedSound.pause()}
