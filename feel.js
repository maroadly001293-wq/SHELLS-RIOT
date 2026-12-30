'use strict';
// shooting feel, kill feed, inspect, training range, FPS
let TRAIN=false,SHAKE=0,AC;
const NICK=['You','Bean','Waffle','Biscuit','Noodle','Pickle','Muffin','Tofu'];
const div=css=>{const d=document.createElement('div');d.style.cssText=css+';position:fixed;pointer-events:none;z-index:3';document.body.append(d);return d};
const mark=div('left:50%;top:50%;transform:translate(-50%,-50%);font-size:44px;opacity:0');mark.textContent='✕';
const feed=div('left:14px;top:40px;font-size:16px;white-space:nowrap');
const meter=div('right:8px;bottom:4px;font-size:12px');
const flash=new T.PointLight(0xffb340,0,9);S.add(flash);
function beep(freq,len){AC??=new AudioContext();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='square';o.frequency.value=freq;
  g.gain.setValueAtTime(.08*cfg.vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+len)}
function hitMark(kill){mark.style.color=kill?'#ff1717':'#fff';mark.style.opacity=1;clearTimeout(mark.t);mark.t=setTimeout(()=>mark.style.opacity=0,kill?350:130);beep(kill?520:1300,kill?.18:.05)}
function killFeed(v,by,how){
  const who=a=>NICK[everyone.indexOf(a)];
  const verb={bow:'got BOW-ked by',slug:'got peanut-buttered by',flare:'got flame-grilled by',bonk:'got BONKED by',chess:'got check-mated by',rook:'got ROOOOOKED by'};
  const line=document.createElement('div');
  line.textContent=by&&by!=v?`${who(v)} ${verb[how||by.wep]} ${who(by)}`:`${who(v)} forgot how floors work`;
  feed.append(line);while(feed.children.length>4)feed.firstChild.remove();setTimeout(()=>line.remove(),3500);
}
// called once per shot by the player
function bang(w){
  SHAKE={bow:.03,flare:.055,slug:.08}[w];me.insp=0;
  flash.position.copy(C.position).add(C.getWorldDirection(V()));flash.intensity=w=='bow'?25:50;
  for(let i=0;i<(w=='bow'?3:7);i++){const p=flash.position.clone().add(V(rnd(.3),rnd(.2)-.15,rnd(.3)));puff(p,0x999999,1);puffs[puffs.length-1].v.set(rnd(.6),.8,rnd(.6))}
}
function inspect(){if(me&&me.has&&!me.dead&&busy<=0&&me.rel<0&&!(me.insp>0))me.insp=.001}
let frames=0,since=performance.now(),ratio=R.getPixelRatio();
function feel(dt){
  flash.intensity*=Math.exp(-dt*18);
  if(SHAKE>.001){C.rotateX(rnd(SHAKE));C.rotateY(rnd(SHAKE));C.rotateZ(rnd(SHAKE));SHAKE*=Math.exp(-dt*9)}
  mark.style.display=feed.style.display=menu?'none':'';
  if(TRAIN&&me.has&&me.ammo<2)me.ammo=AMMO[me.wep];
  frames++;const now=performance.now();
  if(now-since>2000){const fps=Math.round(frames*1000/(now-since));frames=0;since=now;meter.textContent=fps+' FPS';
    // drop resolution when the device struggles
    if(fps<40&&ratio>.75&&!document.hidden){ratio=Math.max(.75,ratio-.1);R.setPixelRatio(ratio);size()}}
}
function training(){
  TRAIN=true;setMap(false);closeMenu();
  const f=V(0,0,-1).applyAxisAngle(UP,yaw),s=V(-f.z,0,f.x);
  actors.forEach((a,i)=>{if(i){a.post=me.p.clone().addScaledVector(f,i*3).addScaledVector(s,(i-2)*1.5).add(V(0,.5,0));a.p.copy(a.post);a.yaw=yaw+Math.PI}});
}
const tb=document.createElement('button');tb.id='train';tb.textContent='TRAINING';tb.style.background='#b86b00';tb.onclick=training;$('shop').before(tb);
for(const id of['play','arena']){const go=$(id).onclick;$(id).onclick=()=>{if(TRAIN){TRAIN=false;setMap(id=='arena')}go()}}
const ib=document.createElement('button');ib.id='ins';ib.textContent='LOOK';ib.style.cssText='right:232px;bottom:24px';ib.onpointerdown=e=>{e.stopPropagation();inspect()};$('jump').after(ib);
