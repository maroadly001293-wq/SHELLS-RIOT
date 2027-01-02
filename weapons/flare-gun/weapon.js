'use strict';
weapon('flare',{
  shop:{n:'Flare gun',d:9,s:3,r:2,info:'100 damage up to 2 m, reaches 3.5 m.',a:'Shoot the floor to fly',c:'The barrel explodes on every shot'},
  animate:(a,dt,ctx)=>flareAnim(a,dt,ctx),
  name:'flare-gun',
  info:'Very short range<br>Explodes every shot<br>Shoot the floor to fly',
  bot:{sight:16,far:2.4,near:1.2,range:3.2,cool:1.8,kick:16},
  hud:()=>'●',
  cross:()=>54,
  fire:()=>fireFlare(),
  reload:()=>{}
});
