'use strict';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),$=id=>document.getElementById(id),rnd=a=>(Math.random()-.5)*a,UP=V(0,1,0);
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.15));document.body.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color(0x7fd4ff);
const C=new T.PerspectiveCamera(75,1,.12,300);S.add(new T.HemisphereLight(0xffffff,0x886644,2.2));
const sun=new T.DirectionalLight(0xfff0cc,1.8);sun.position.set(20,40,10);S.add(sun);
const size=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()};onresize=size;size();
document.getElementById('fix').onclick=repair;
const sfx={};for(const n of['shot','reload','pump'])sfx[n]=new Audio(URLS[n+'.mp3']);
const voices=new Map(); // a few reusable players per sound instead of a new one every time
function voice(base,volume,rate=1){
  let list=voices.get(base);if(!list)voices.set(base,list=[]);
  let s=list.find(a=>a.paused||a.ended);
  if(!s){s=list.length<6?base.cloneNode():list.shift();list.push(s)}
  s.pause();s.currentTime=0;s.preservesPitch=rate==1;s.playbackRate=rate;s.volume=Math.min(1,volume);s.play().catch(()=>{});
}
const play=n=>voice(sfx[n],cfg.vol);
// per-weapon stats
const WEAPON={name:'bow',pellets:10,shells:2,spreadNear:.08,spreadFar:.18,push:4,reload:1.4};
const HEAD_UP=.14,HEAD_R=.23,everyone=[],puffs=[],actors=[];
let AC=null;
function getAC(){if(!AC)AC=new AudioContext();if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
let oct,lib,yaw=0,pitch=0,fps=true,busy=0,kick=0,me,box,eyeH=1.4,template,gunModel,score=0;
const spawn=V();
const GRIP=V(0,-.07,.17),FORE=V(0,-.06,-.04);
function fixGun(m){ // auto-orient the gun: muzzle forward
  m.updateMatrixWorld(true);const pts=[];
  m.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)pts.push(V().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld))}});
  const box=new T.Box3().setFromPoints(pts),s=box.getSize(V());
  const [a,b]=['x','y','z'].sort((i,j)=>s[j]-s[i]);
  const end=k=>{const q=pts.filter(p=>k<0?p[a]<box.min[a]+s[a]*.2:p[a]>box.max[a]-s[a]*.2).map(p=>p[b]);
    let lo=1e9,hi=-1e9,sum=0;for(const v of q){lo=Math.min(lo,v);hi=Math.max(hi,v);sum+=v}return{h:hi-lo,m:sum/q.length}};
  const n=end(-1),p=end(1),sign=p.h<n.h?1:-1,muz=sign>0?p:n,stock=sign>0?n:p;
  const f=V(),u=V();f[a]=sign;u[b]=muz.m>stock.m?1:-1;
  const rot=new T.Matrix4().makeBasis(f.clone().cross(u),u,f.clone().negate()).invert();
  const inner=new T.Group();m.position.sub(box.getCenter(V()));inner.add(m);inner.quaternion.setFromRotationMatrix(rot);
  const g=new T.Group();g.add(inner);inner.scale.setScalar(.85/s[a]);inner.position.set(0,0,0);return g;
}

const hud=()=>$('hud').textContent=`❤ ${Math.ceil(me.hp)}   ${!me.has?'EMPTY HANDS: grab a weapon!':NAMES[me.wep]+' '+(me.wep=='twin'?twinHud():me.wep=='slug'?(me.slug&&me.ammo?'●':'○'):me.wep=='bow'||me.wep=='chess'?'●'.repeat(Math.max(0,me.mag))+'○'.repeat(Math.max(0,WEAPON.shells-me.mag)):'●')}   💥 ${score}`+(team?`   BLUE ${SCORE[0]} : ${SCORE[1]} RED  ${wins}`:'');
const MATS={},mat=c=>MATS[c]??=new T.MeshBasicMaterial({color:c});
const PUFF=new T.SphereGeometry(.07,6,4);
function puff(p,color,n){for(let i=0;i<n;i++){const m=new T.Mesh(PUFF,mat(color));m.position.copy(p);m.v=V(rnd(7),rnd(7),rnd(7));m.t=.4;S.add(m);puffs.push(m)}}

