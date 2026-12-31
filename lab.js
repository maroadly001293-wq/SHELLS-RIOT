'use strict';
// POSE LAB: move hands and weapons with sliders, then download a new poses.js
let LAB=false,labPart='gun';
const DEFAULTS=JSON.stringify(POSES);
try{const s=JSON.parse(localStorage.getItem('sr-poses'));if(s?.ver==POSE_VER)POSES={...POSES,...s.poses}}catch{}
const lab=document.createElement('div');
lab.style.cssText='display:none;left:8px;top:44px;z-index:7;width:250px;max-height:80vh;overflow:auto;background:#1d0d30e6;border-radius:14px;padding:10px;font-size:14px';
document.body.append(lab);
function drawLab(){
  const P=POSES[me.wep],o=labPart=='gun'?P:P[labPart];
  const row=(label,key,i,min,max)=>`<label style="display:block">${label} <b>${(i<0?o[key]:o[key][i]).toFixed(2)}</b><input type="range" data-k="${key}" data-i="${i}" min="${min}" max="${max}" step=".005" value="${i<0?o[key]:o[key][i]}" style="width:100%"></label>`;
  const btn=(a,t,on)=>`<button data-a="${a}" style="position:static;width:auto;height:36px;border-radius:8px;margin:2px;padding:0 8px;font-size:13px;${on?'background:#fff':''}">${t}</button>`;
  let h=`<div style="position:static">${me.wep.toUpperCase()}<br>`+[['gun','Gun'],['r','Right hand'],['l','Left hand']].map(([a,t])=>btn(a,t,a==labPart)).join('')+'</div>';
  if(labPart=='gun')h+=['Right','Up','Back'].map((n,i)=>row(n,'gun',i,-.8,.5)).join('')+row('Size','size',-1,.5,2);
  else h+=['Right','Up','Back'].map((n,i)=>row(n,'p',i,-.6,.4)).join('')+['Tilt','Turn','Roll'].map((n,i)=>row(n,'rot',i,-3.14,3.14)).join('')+row('Fingers','curl',-1,0,1.7)+(labPart=='r'?row('Trigger finger','trig',-1,0,1.7):'');
  lab.innerHTML=h+btn('next','Next gun')+btn('reset','Reset gun')+btn('save','DOWNLOAD')+btn('done','DONE');
}
const keep=()=>{try{localStorage.setItem('sr-poses',JSON.stringify({ver:POSE_VER,poses:POSES}))}catch{}};
lab.oninput=e=>{const {k,i}=e.target.dataset,P=POSES[me.wep],o=labPart=='gun'?P:P[labPart],v=+e.target.value;
  if(+i<0)o[k]=v;else o[k][+i]=v;e.target.previousElementSibling.textContent=v.toFixed(2);keep()};
lab.onclick=e=>{const a=e.target.dataset.a;if(!a)return;
  if(a=='done'){LAB=false;lab.style.display='none';return openMenu()}
  if(a=='next'){equip(me,{bow:'flare',flare:'slug',slug:'chess',chess:'bow'}[me.wep])}
  else if(a=='reset'){POSES[me.wep]=JSON.parse(DEFAULTS)[me.wep];keep()}
  else if(a=='save'){
    // keep the game code, swap only the numbers
    fetch('poses.js',{cache:'no-store'}).then(r=>r.text()).then(t=>{
      const out=t.replace(/let POSES=\{[\s\S]*?\};\n/,()=>'let POSES='+JSON.stringify(POSES)+';\n');
      const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([out],{type:'text/javascript'}));l.download='poses.js';l.click()});
  }else labPart=a;
  drawLab();
};
const settings=$('opts').onclick;
$('opts').onclick=()=>{settings();const b=document.createElement('button');b.textContent='POSE LAB';b.style.cssText='max-width:260px;margin:10px auto;display:block';
  b.onclick=()=>{$('back').click();if(team)setMap(false);closeMenu();LAB=true;fps=true;lab.style.display='block';drawLab()};$('back').before(b)};
