'use strict';
weapon('bow',{
  shop:{n:'Bow',d:8,s:6,r:3,info:'100 damage at 1 m, 20 at 5 m. 2 shells.',a:'Head shot kills up to 5 m',c:'Coming soon'},
  name:'bow',
  info:'2 shells<br>1 m: one-shot<br>Headshots up to 5 m',
  bot:{sight:16,far:3.5,near:1.8,range:6,cool:1.8,kick:16},
  hud:()=>'●'.repeat(ammo)+'○'.repeat(WEAPON.shells-ammo),
  cross:()=>0
});
