'use strict';
// damage by distance in metres: 1m kills, 2m medium, after 5m wound only
const HEAD_RANGE=5,CURVE=[[1,100],[2,50],[5,20],[12,5]];
function damage(d){if(d<=1)return 100;for(let i=1;i<CURVE.length;i++){const [a,x]=CURVE[i-1],[b,y]=CURVE[i];if(d<=b)return x+(y-x)*(d-a)/(b-a)}return 5}
// spread follows what you look at: tight up close (<=2m), wide far away (>=15m)
let spread=.14;
// shots start at the player's eye and go to whatever is under the crosshair,
// so damage and range are the same in first and third person
function aim(){
  const look=C.getWorldDirection(V()),from=me.p.clone().add(V(0,eyeH,0));
  const ray=new T.Ray(C.position.clone(),look);
  ray.origin.addScaledVector(look,Math.max(0,from.clone().sub(C.position).dot(look))); // ignore what is behind the player
  const wall=oct.rayIntersect(ray),q=V();
  let d=wall?wall.distance:60;
  for(const a of actors){if(a.team==0||a.dead)continue;
    const hb_=hitbox(a),c=hb_.head;
    if(c&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R){ray.closestPointToPoint(c,q);d=Math.min(d,q.distanceTo(ray.origin))}
    if(ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)d=Math.min(d,q.distanceTo(ray.origin))}
  const to=ray.at(d,V()).sub(from),dist=to.length();
  return{from,dist,dir:dist>.3?to.divideScalar(dist):look};
}
function aimSpread(){
  const d=aim().dist;
  return T.MathUtils.mapLinear(T.MathUtils.clamp(d,2,15),2,15,WEAPON.spreadNear,WEAPON.spreadFar);
}
function fire(){
  if(busy>0||!me||me.dead||!me.has)return;if(me.ammo<1)return throwGun();if(ARSENAL[me.wep].fire)return ARSENAL[me.wep].fire();if(!ammo)return reload();
  ammo--;me.ammo--;busy=.35;me.kv+=16;play('shot');bang('bow');
  const {from,dir}=aim();me.v.addScaledVector(dir,-WEAPON.push);
  puff(me.gun.localToWorld(V(0,0,-.55)),0xffd23a,6);
  ARSENAL[me.wep].onShot?.(me,dir);
  const hits=new Map();
  for(let i=0;i<WEAPON.pellets;i++){
    const s=spread,ray=new T.Ray(from,dir.clone().add(V(rnd(s),rnd(s),rnd(s))).normalize()),wall=oct.rayIntersect(ray);
    let far=wall?wall.distance:60,got=null,point=V(),head=false;
    for(const a of actors){if(a.team==0||a.dead)continue;
      const q=V(),hb_=hitbox(a),c=hb_.head,onHead=!!c&&c.distanceTo(from)<=HEAD_RANGE&&ray.distanceSqToPoint(c)<HEAD_R*HEAD_R;
      if(onHead)ray.closestPointToPoint(c,q);
      if((onHead||ray.distanceSqToSegment(hb_.lo,hb_.hi,q)<.1)&&q.distanceTo(from)<far){far=q.distanceTo(from);got=a;point=q;head=onHead}}
    if(got){const h=hits.get(got)||{n:0,dist:far,push:V(),point,head:false};
      h.n++;h.dist=Math.min(h.dist,far);h.push.addScaledVector(ray.direction,damage(far)/100).y+=.25*damage(far)/100;if(head){h.head=true;h.point=point}hits.set(got,h)}
    else if(wall)puff(wall.position,0xeeeeee,1);
  }
  for(const [a,h] of hits){
    const d=Math.round(damage(h.dist)*Math.min(1,Math.max(.4,h.n/5)));
    if(h.head)popup(h.point,'999!!! HEAD SHOT','#ff1717',.55);
    else popup(h.point,String(d),d<20?'#ffffff':d<40?'#ffe100':d<65?'#ff8c00':'#ff4fd8',.3+Math.min(d,100)*.002);
    a.sus||juice(h.point,dir,h.head?50:8+Math.min(30,d/3|0));
    hurt(a,h.head?999:d,h.push,me,me.wep);
  }
  hud();if(!ammo)me.wantReload=true;
}
