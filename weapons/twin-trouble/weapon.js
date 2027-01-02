'use strict';
weapon('twin',{
  shop:{n:'Twin Trouble',d:10,s:4,r:3,info:'Two guns, 4 shells, 20 balls each.',a:'Hold FIRE: fire everything',c:'You see old VHS'},
  pose:()=>TWIN,
  hands:(...x)=>twinPose(...x),
  name:'Twin Trouble',
  info:'Two guns, 4 shells, 20 balls each<br>Hold FIRE: fire everything<br>Curse: you see old VHS',
  bot:{sight:16,far:3.5,near:1.8,range:6,cool:1.8,kick:16},
  hud:()=>twinHud(),
  cross:()=>56,
  wide:true,
  fire:()=>fireTwin(),
  reload:()=>twinReload()
});
