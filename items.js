'use strict';
// one weapon per life: unlimited ammo, throw it, loot the fallen
const AMMO={bow:Infinity,flare:Infinity,slug:Infinity,twin:Infinity},NAMES={twin:'Twin Trouble',bow:'bow',flare:'flare-gun',slug:'Peanut Slugger'},items=[];
const FISTS={gun:[.17,-.27,-.4],size:1,r:{p:[.03,0,.06],rot:[0,0,0],curl:1.5,trig:1.5},l:{p:[-.34,0,.06],rot:[0,0,0],curl:1.5}};
function give(a,w,n){
  a.gun.visible=a.wreck.visible=a.sh.visible=a.big.visible=false;a.gid=(a.gid||0)+1;
  a.wep=w;a.gun=a.guns[w];a.gun.visible=a.has=true;a.ammo=n;a.ft=a.rel=-1;a.draw=0;
  if(a!=me)return;loads=[2,2];side=0;rl=null;a.mag=Math.min(WEAPON.shells,n);a.slug=1;busy=.45;crosshair(w);hud();
}
function lose(a){
  a.gun.visible=a.wreck.visible=a.sh.visible=a.big.visible=false;a.gid++;
  a.has=false;a.wep='bow';a.gun=a.guns.bow;a.gun.visible=false;a.ft=a.rel=-1;if(a==me){busy=.3;hud()}
}
function drop(a,v){
  if(!a.has)return;
  if(a.ammo>0){const g=a.gun.clone();g.visible=true;if(a.wep=='twin'){const o=twinModel.clone();o.position.x=.25;g.add(o)}g.position.copy(a.p).y+=1.1;
    g.position.add(V(0,0,-.5).applyAxisAngle(UP,a.yaw));S.add(g);items.push({g,v,w:a.wep,n:a.ammo,t:0,by:a,hit:false})}
  lose(a);
}
function throwGun(){
  if(!me||me.dead||!me.has)return;
  drop(me,C.getWorldDirection(V()).multiplyScalar(14).add(V(0,2,0)));play('pump');
}
function stepItems(dt){
  for(let i=items.length;i--;){const d=items[i],p=d.g.position;d.t+=dt;
    const speed=d.v.length();
    if(speed>.6){d.v.y-=18*dt;p.addScaledVector(d.v,dt);d.g.rotation.x+=speed*dt;d.g.rotation.y+=speed*dt*.6}
    else d.g.rotation.y+=dt*2;
    const c=oct.sphereIntersect(new T.Sphere(p,.2));
    if(c){p.addScaledVector(c.normal,c.depth);const into=d.v.dot(c.normal);if(into<0)d.v.addScaledVector(c.normal,-1.5*into).multiplyScalar(.6)}
    let gone=d.t>20||p.y<box.min.y-3;
    for(const a of actors){if(a.dead||gone)continue;
      const near=Math.hypot(a.p.x-p.x,a.p.z-p.z),dy=p.y-a.p.y;if(near>.9||dy<-.3||dy>1.8)continue;
      if(speed>5&&!d.hit&&a!=d.by&&a.team!=d.by.team){const n=5+Math.random()*8|0;d.hit=true;popup(p.clone(),String(n),'#ffffff',.3);d.v.multiplyScalar(-.3);hurt(a,n,undefined,d.by,'bonk')}
      else if(!a.has&&!a.sus?.flying&&(a!=d.by||d.t>.8)){give(a,d.w,d.n);gone=true}
    }
    d.g.visible=d.t<17||(d.t*6|0)%2==0;
    if(gone){S.remove(d.g);items.splice(i,1)}
  }
}
function clearItems(){for(const d of items)S.remove(d.g);items.length=0;clearRooks()}
// ---- reload keyframes: time, right, up, back, tilt, turn, roll ----
const ANIM={
 bow:[[0,0,0,0,0,0,0],[.15,-.1,.06,-.02,-.55,.5,.9],[.35,-.11,.07,-.02,-.7,.55,1],[.7,-.1,.05,-.02,-.5,.5,.85],[.8,-.02,.05,0,.6,0,-.25],[.9,0,-.02,0,-.15,0,.08],[1,0,0,0,0,0,0]],
 look:[[0,0,0,0,0,0,0],[.2,-.12,.07,-.02,.15,1.2,-.6],[.55,-.12,.07,-.02,.15,1.2,.8],[.8,-.08,.05,0,-.35,-.4,.3],[1,0,0,0,0,0,0]],
 slug:[[0,0,0,0,0,0,0],[.18,-.12,.04,-.04,.45,.45,-.7],[.55,-.12,.05,-.04,.5,.45,-.75],[.63,-.12,.01,-.04,.35,.45,-.7],[.72,-.05,.02,0,.1,.1,-.2],[.8,0,0,.1,.2,0,0],[.88,0,0,-.05,-.12,0,0],[1,0,0,0,0,0,0]]
};
function keyframe(w,u){
  const k=ANIM[w];for(let i=1;i<k.length;i++)if(u<=k[i][0]){const a=k[i-1],b=k[i],t=T.MathUtils.smoothstep(u,a[0],b[0]);return b.map((v,j)=>a[j]+(v-a[j])*t)}
  return k[0];
}
