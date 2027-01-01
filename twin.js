'use strict';
// ---- Twin Trouble: one double-barrel in each hand, 4 shells, 20 steel balls per shell ----
const TWIN={gun:[.22,-.22,-.44],size:1,r:{p:[.035,-.01,.065],rot:[0,0,0],curl:1.15,trig:.49},
  l:{p:[-.035,-.01,.065],rot:[0,0,0],curl:1.15,hold:[[.35,0,-1],[0,-1,0]]}};
let twinModel,loads=[2,2],side=0,rl=null,trigger=null,vhsOn=false; // loads: [right, left]
sfx.twin=new Audio(URLS['twinshot.mp3']);sfx.shell=new Audio(URLS['shell_in.mp3']);
let inShell;
function makeTwin(scene){twinModel=new T.Group();twinModel.add(fixGun(scene));inShell=shellMesh(.09);inShell.visible=false;S.add(inShell)}
const left_=()=>loads[0]+loads[1];
const twinHud=()=>'L '+'●'.repeat(loads[1])+'○'.repeat(2-loads[1])+'  R '+'●'.repeat(loads[0])+'○'.repeat(2-loads[0]);
const SQ=x=>`<g transform="translate(${x},0)"><path d="M14 34V14H34M66 14H86V34M86 66V86H66M34 86H14V66" stroke="#141414" stroke-width="4"/><path d="M50 2V28M50 72V98M2 50H28M72 50H98" stroke="#e0141c" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#e0141c"/></g>`;
const TWIN_X=SQ(0)+SQ(100); // left crosshair, right crosshair
const muzzle=g=>g.localToWorld(V(0,.03,-.45));

// ---- shooting ----
function volley(shells,wide){
  const {from,dir}=aim(),s=wide?Math.max(.2,spread*1.8):spread,hits=new Map();
  for(let i=0;i<20*shells;i++){
    const ray=new T.Ray(from,dir.clone().add(V(rnd(s*2*.6),rnd(s*2*.6),rnd(s*2*.6))).normalize()),wall=oct.rayIntersect(ray);
    let far=wall?wall.distance:60,got=null,point=V(),head=false;
    for(const a of actors){if(a.team==me.team||a.dead)continue;
      const q=V(),hb_=hitbox(a),c=hb_.head,onHead=!!c&&c.distanceTo(from)<=HEAD_RANGE&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R;
      if(onHead)ray.closestPointToPoint(c,q);
      if((onHead||ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)&&q.distanceTo(from)<far){far=q.distanceTo(from);got=a;point=q;head=onHead}}
    if(got){const h=hits.get(got)||{n:0,dist:far,point,head:0};h.n++;h.dist=Math.min(h.dist,far);if(head){h.head++;h.point=point}hits.set(got,h)}
    else if(wall&&i%4==0)puff(wall.position,0xeeeeee,1);
  }
  for(const [a,h] of hits){
    const head=h.head>=3,d=Math.round(damage(h.dist)*Math.min(1,h.n/8));if(!d)continue;
    popup(h.point,head?'999!!! HEAD SHOT':String(d),head?'#ff1717':d<40?'#ffe100':'#ff4fd8',head?.55:.3+Math.min(d,100)*.002);
    a.sus||juice(h.point,dir,head?50:8+Math.min(30,d/3|0));
    hurt(a,head?999:d,dir.clone().multiplyScalar(3+shells*2).add(V(0,2,0)),me,'twin');
  }
  return dir;
}
function recoil(dir,shells){
  const k=shells>1?7*shells:5;me.v.addScaledVector(dir,-k);
  if(shells>1&&dir.y<-.5){me.v.y=-dir.y*6.5*shells;me.ground=false} // full blast into the floor: up you go
}
function fireTwin(){
  if(!left_())return twinReload();
  if(!loads[side])side=1-side;
  loads[side]--;const g=side?me.off:me.gun;side=1-side;
  busy=.25;me.kv+=18;play('twin');bang('bow');puff(muzzle(g),0xffd23a,8);
  recoil(volley(1,false),1);hud();if(!left_())me.wantReload=true;
}
function burstTwin(){
  const n=left_();if(!n||rl)return;
  puff(muzzle(me.gun),0xffd23a,16);puff(muzzle(me.off),0xffd23a,16);
  loads=[0,0];busy=.6;me.kv+=40;play('twin');voice(sfx.twin,cfg.vol,.7);bang('slug');
  recoil(volley(n,true),n);hud();me.wantReload=true;
}
// hold FIRE for half a second: everything left goes off at once
addEventListener('pointerdown',e=>{
  if(menu||document.body.classList.contains('edit'))return;
  if(e.target.closest?.('#fire,[data-k="fire"]')||(e.pointerType=='mouse'&&e.button==0&&e.target==R.domElement))trigger={id:e.pointerId,t:performance.now()};
},true);
for(const n of['pointerup','pointercancel','blur'])addEventListener(n,e=>{if(trigger&&(n=='blur'||e.pointerId==trigger.id))trigger=null},true);

// ---- reload: one gun at a time, one shell at a time ----
function twinReload(){
  if(rl||me.dead||busy>0||left_()==4)return;
  rl={id:me.gid,t:0,queue:[0,1].filter(s=>loads[s]<2),put:0,out:false};
}
function stepReload(dt){
  if(!rl)return;
  if(me.gid!=rl.id||me.dead||me.stun>0){rl=null;return}
  busy=Math.max(busy,.08);rl.t+=dt;
  const s=rl.queue[0],g=s?me.off:me.gun,need=2-loads[s];
  if(!rl.out&&rl.t>.2){rl.out=true; // the empties jump out
    const back=g.localToWorld(V(0,.06,.02));puff(back,0xbbbbbb,4);
    for(let i=0;i<need;i++){const m=shellMesh(.09);m.position.copy(back);S.add(m);debris.push({g:m,v:V((s?-1:1)*(1+i*.7),3,.5+i*.4).applyQuaternion(C.quaternion),t:2.5,bounced:true,hit:true})}
  }
  if(rl.t>.55+rl.put*.32&&loads[s]<2){loads[s]++;rl.put++;voice(sfx.shell,cfg.vol);hud()}
  if(loads[s]==2&&rl.t>.55+rl.put*.32){rl.queue.shift();rl.t=0;rl.put=0;rl.out=false;if(!rl.queue.length){rl=null;side=0}}
}
const openAmount=s=>rl&&rl.queue[0]==s?Math.min(1,rl.t/.25):0;

// ---- both arms ----
function twinPose(a,aimQ,view,kk,bx){
  const G=GRIP.clone(),mine=a==me;
  const place_=(g,s)=>{
    const sx=s?-1:1,o=mine?openAmount(s):0,q=aimQ.clone().multiply(Q().setFromEuler(new T.Euler((mine?0:kk*.7)+(mine&&side!=s?kk*.7:0)-o*.75,sx*o*.35,sx*o*.6,'YXZ')));
    const grip=view(sx*(TWIN.gun[0]-o*.1)+bx,TWIN.gun[1]-o*.04,TWIN.gun[2]+kk*.08+o*.06);
    g.quaternion.copy(q);g.position.copy(grip).sub(G.clone().applyQuaternion(q));
    return{q,wrist:grip.add(V(...TWIN[s?'l':'r'].p).applyQuaternion(q))};
  };
  const r=place_(a.gun,0),l=place_(a.off,1);
  a.gun.visible=a.off.visible=true;
  if(mine){
    const s=rl?rl.queue[0]:0,t=rl?(rl.t-.55-rl.put*.32+.24)/.24:0;
    inShell.visible=!!rl&&t>0&&t<1&&loads[s]<2;
    if(inShell.visible){const g=s?a.off:a.gun,q=g.quaternion;inShell.position.copy(g.position).add(V(0,.06+(1-t)*.16,.03+(1-t)*.08).applyQuaternion(q));inShell.quaternion.copy(q)}
  }
  return{r,l};
}

// ---- the curse: the holder sees the world like an old PS1 tape ----
const vhs=document.createElement('div');vhs.id='vhs';
vhs.innerHTML=`<style>
#vhs{position:fixed;inset:0;pointer-events:none;display:none;overflow:hidden;z-index:0}
#vhs i{position:absolute;display:block}
#vhs .lines{inset:0;background:repeating-linear-gradient(#0000 0 2px,#0006 2px 4px)}
#vhs .edge{inset:0;box-shadow:inset 0 0 18vh #000c;background:linear-gradient(90deg,#ff004418,#0000 12% 88%,#00d0ff18)}
#vhs .noise{inset:-64px;opacity:.16;animation:vnoise .4s steps(6) infinite}
#vhs .band{left:0;right:0;height:9vh;background:linear-gradient(#0000,#fff3,#0000);animation:vband 3.5s linear infinite}
#vhs b{position:absolute;left:16px;top:18vh;font:bold 22px monospace;color:#eee;text-shadow:2px 0 #f04,-2px 0 #0cf}
@keyframes vband{from{top:-12vh}to{top:110vh}}
@keyframes vnoise{0%{transform:translate(0,0)}25%{transform:translate(31px,-17px)}50%{transform:translate(-23px,29px)}75%{transform:translate(13px,41px)}100%{transform:translate(-37px,-11px)}}
body.vhs canvas{image-rendering:pixelated}
body.vhs>canvas{filter:saturate(.65) contrast(1.25) sepia(.18)}
</style><i class="noise"></i><i class="band"></i><i class="lines"></i><i class="edge"></i><b>PLAY ▶</b>`;
R.domElement.after(vhs);
{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),d=x.createImageData(64,64);
  for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data.set([v,v,v,255],i)}x.putImageData(d,0,0);
  vhs.querySelector('.noise').style.background=`url(${c.toDataURL()}) 0 0/128px`}
function setVhs(on){
  if(on!=vhsOn){vhsOn=on;vhs.style.display=on?'block':'none';document.body.classList.toggle('vhs',on);if(!on){R.setPixelRatio(ratio);size()}}
  if(on&&R.getPixelRatio()!=.4){R.setPixelRatio(.4);size()}
}
function twinStep(dt){
  const holding=!!me&&me.has&&me.wep=='twin'&&!me.dead&&!menu;
  setVhs(holding);stepReload(dt);
  if(!holding)inShell.visible=false;
  if(trigger&&holding&&performance.now()-trigger.t>500){trigger=null;burstTwin()}
  if(me.off&&(!me.has||me.wep!='twin'||me.dead||me.stun>0))me.off.visible=false;
  for(const a of actors)if(a!=me&&(!a.has||a.wep!='twin'||a.dead||a.stun>0))a.off.visible=false;
}
