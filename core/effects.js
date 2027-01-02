'use strict';
// ---- Rainbow juice, paw prints, comic damage numbers ----
const HUES=[0xff2d55,0xff9500,0xffe100,0x34e05a,0x22c8ff,0x7b5cff,0xff4fd8],drops=[],decals=[],pops=[],pick=a=>a[Math.random()*a.length|0];
function paint(draw){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');draw(g);
  g.globalCompositeOperation='source-in';const r=g.createConicGradient(rnd(6),64,64);HUES.forEach((h,i)=>r.addColorStop(i/7,'#'+h.toString(16).padStart(6,'0')));r.addColorStop(1,'#ff2d55');g.fillStyle=r;g.fillRect(0,0,128,128);
  g.globalCompositeOperation='source-atop';for(let i=0;i<9;i++){g.strokeStyle='#'+pick(HUES).toString(16).padStart(6,'0');g.lineWidth=5+Math.random()*8;g.beginPath();g.moveTo(Math.random()*128,0);g.bezierCurveTo(Math.random()*128,40,Math.random()*128,90,Math.random()*128,128);g.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const dot=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const SPLATS=[0,1,2,3].map(()=>paint(g=>{dot(g,64,64,32);for(let i=0;i<14;i++){const a=Math.random()*7,d=24+Math.random()*30;dot(g,64+Math.cos(a)*d,64+Math.sin(a)*d,3+Math.random()*(60-d)*.45+4)}}));
const PAW=paint(g=>{g.beginPath();g.ellipse(64,82,30,25,0,0,7);g.fill();for(const [x,y] of[[25,52],[48,28],[80,28],[103,52]])dot(g,x,y,14)});
const PLANE=new T.PlaneGeometry(1,1),DROP=new T.SphereGeometry(.055,6,4),Z=V(0,0,1);
function decal(tex,pos,q,size,life,paw){
  const m=new T.Mesh(PLANE,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  m.position.copy(pos);m.quaternion.copy(q);m.scale.setScalar(size);m.t=life;m.paw=paw;m.o=1;S.add(m);decals.push(m);
  if(decals.length>70){const d=decals.shift();S.remove(d);d.material.dispose()}return m}
function juice(p,dir,n){for(let i=0;i<n&&drops.length<70;i++){const m=new T.Mesh(DROP,mat(pick(HUES)));m.position.copy(p);
  m.v=V(rnd(4),1+Math.random()*4,rnd(4)).addScaledVector(dir,Math.random()*3);m.scale.setScalar(.6+Math.random());m.t=2;S.add(m);drops.push(m)}}
const LABELS=new Map(); // same text and colour reuse one picture instead of drawing and uploading it again
function label(text,color){
  const key=text+color;let l=LABELS.get(key);if(l)return l;
  const c=document.createElement('canvas'),g=c.getContext('2d'),font='900 90px "Arial Black",Impact,sans-serif';g.font=font;c.width=g.measureText(text).width+40;c.height=130;
  g.font=font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=18;g.strokeStyle='#2a1208';g.strokeText(text,c.width/2,65);g.fillStyle=color;g.fillText(text,c.width/2,65);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  if(LABELS.size>=80){const [old,o]=LABELS.entries().next().value;o.t.dispose();LABELS.delete(old)}
  LABELS.set(key,l={t,ratio:c.width/c.height});return l;
}
const labelMat=map=>new T.SpriteMaterial({map,depthTest:false,transparent:true,rotation:rnd(.5)});
function popup(p,text,color,size){
  const l=label(text,color),m=new T.Sprite(labelMat(l.t));
  m.position.copy(p).add(V(rnd(.4),.3+rnd(.2),rnd(.4)));m.w=l.ratio*size;m.h=size;m.t=0;m.renderOrder=9;S.add(m);pops.push(m)}
function walkPaint(a){
  if(!a.ground||a.dead||a.sus)return;
  if(decals.some(d=>!d.paw&&Math.hypot(d.position.x-a.p.x,d.position.z-a.p.z)<d.scale.x*.4&&Math.abs(d.position.y-a.p.y)<.4)){a.ink=14;a.last=a.p.clone();return}
  if(!a.ink||a.p.distanceTo(a.last)<.5)return;
  const head=Math.atan2(-a.v.x,-a.v.z),h=oct.rayIntersect(new T.Ray(a.p.clone().add(V(0,.5,0)),V(0,-1,0)));a.last.copy(a.p);a.foot=-(a.foot||1);
  if(!h||h.distance>1)return;
  const pos=h.position.clone().add(V(a.foot*.14,.02,0).applyAxisAngle(UP,head)),q=Q().setFromAxisAngle(UP,head).multiply(Q().setFromAxisAngle(V(1,0,0),-Math.PI/2));
  const m=decal(PAW,pos,q,.28,12,true);m.o=a.ink/14;m.material.opacity=m.o;a.ink--}
function effects(dt){
  for(let i=drops.length;i--;){const m=drops[i];m.t-=dt;m.v.y-=14*dt;m.position.addScaledVector(m.v,dt);
    const h=oct.sphereIntersect(new T.Sphere(m.position,.06));
    if(h){const n=h.normal,pos=m.position.clone().addScaledVector(n,h.depth-.045),old=decals.find(d=>!d.paw&&d.position.distanceTo(pos)<.3);
      if(old){old.t=25;old.scale.setScalar(Math.min(1.3,old.scale.x+.03))}
      else decal(pick(SPLATS),pos,Q().setFromUnitVectors(Z,n).multiply(Q().setFromAxisAngle(Z,rnd(6))),.3+Math.random()*.35,25)}
    if(h||m.t<0){S.remove(m);drops.splice(i,1)}}
  for(let i=decals.length;i--;){const m=decals[i];m.t-=dt;m.material.opacity=m.o*Math.min(1,m.t/4);if(m.t<0){S.remove(m);m.material.dispose();decals.splice(i,1)}}
  for(let i=pops.length;i--;){const m=pops[i];m.t+=dt;const k=m.t<.15?m.t/.15*1.4:Math.max(1,1.4-(m.t-.15)*3);
    m.position.y+=dt*.7;m.scale.set(m.w*k,m.h*k,1);m.material.opacity=Math.min(1,(1.2-m.t)*3);if(m.t>1.2){S.remove(m);m.material.dispose();pops.splice(i,1)}}
}
// Draw everything once while the loading screen is still up, so nothing is built in the middle of a fight.
// The kept materials are never disposed: that keeps their shaders ready.
const KEEP=new T.Group();
function warmUp(){
  decal(SPLATS[0],V(),Q(),.1,1);KEEP.add(decals.pop());
  KEEP.add(new T.Sprite(labelMat(label('0','#ffffff').t)));
  for(const k in foamParts){const m=new T.Mesh(foamParts[k].geometry,foamParts[k].material.clone());m.material.transparent=true;m.material.depthWrite=false;KEEP.add(m)}
  KEEP.add(halo(),piece('WQ',.1),piece('BK',.1),new T.Mesh(PUFF,mat(0xffffff)));
  S.add(KEEP);
  const was=[];S.traverse(o=>{was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});
  R.render(S,C);
  for(const [o,v,f] of was){o.visible=v;o.frustumCulled=f}
  S.remove(KEEP);
}
