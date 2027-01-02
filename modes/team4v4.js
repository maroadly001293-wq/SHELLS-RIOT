'use strict';
// 4v4 team mode: state and scoring
let team=false,maps={},wins='';const SCORE=[0,0],GOAL=20;
function frag(a,by){
  if(by==me&&a!=me)score++;
  if(!team)return;const w=a.team?0:1;SCORE[w]++;
  if(SCORE[w]>=GOAL){wins=w?'RED TEAM WINS!':'BLUE TEAM WINS!';SCORE[0]=SCORE[1]=0;setTimeout(()=>{wins='';hud()},4000)}
}
