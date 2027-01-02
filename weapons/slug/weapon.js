'use strict';
weapon('slug',{
  shop:{n:'Peanut Slugger',d:7,s:2,r:9,info:'70 damage up to 20 m.',a:'Deafening blast; head shot up to 25 m',c:'Peanut butter: only one shell fits'},
  anim:'slug',
  // sticky peanut butter
  reloadFx:(a,u,left,breech)=>{if(u>.46&&u<.64){left.add(V(rnd(.07),rnd(.07),rnd(.05)));if(Math.random()<.25)puff(breech,0xc98a3c,1)}},
  name:'Peanut Slugger',
  info:'Sorry! Only ONE shell fits, because somebody stuffed the magazine with peanut butter!<br>70 damage up to 20 m<br>Headshots up to 25 m',
  bot:{sight:24,far:3.5,near:1.8,range:22,cool:3.5,kick:30},
  hud:()=>me.slug&&me.ammo?'●':'○',
  cross:()=>72,
  reloadTime:2,
  shellsOut:1,
  fire:()=>fireSlug(),
  reload:()=>{if(busy>0||me.slug||me.dead)return;const id=me.gid;busy=2;me.rel=0;me.ejected=0;play('reload');setTimeout(()=>{if(me.gid!=id)return;me.slug=1;play('pump');hud()},1700)}
});
