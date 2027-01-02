'use strict';
weapon('chess',{
  shop:{n:'Chess Gun',d:7,s:6,r:4,info:'2 handfuls of chessmen.',a:'Hold FIRE: THE ROOK, every 30 s',c:'Coming soon'},
  name:'Chess Gun',
  info:'2 handfuls of chessmen<br>Hold FIRE: THE ROOK (every 30 s)',
  bot:{sight:16,far:3.5,near:1.8,range:6,cool:1.8,kick:16},
  hud:()=>'●'.repeat(ammo)+'○'.repeat(WEAPON.shells-ammo),
  cross:()=>0,
  onShot:(a,dir)=>spray(a,dir)
});
