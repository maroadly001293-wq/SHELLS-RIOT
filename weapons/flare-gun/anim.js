'use strict';
// flare-gun: recoil, throwing the wreck, drawing and loading a new pistol; returns the left hand position
function flareAnim(a,dt,{gq,grip,G,aimQ,P,pouch}){
  let left;const cl=T.MathUtils.clamp,sm=T.MathUtils.smoothstep;
    if(a.ft>=0){a.ft+=dt;if(a.ft>.8&&a==me&&a.ammo<1){lose(a)}else if(a.ft>2.1){a.ft=-1;if(a==me)setTimeout(hud,50)}}
    const t0=a.ft<0?9:a.ft,show=sm(t0,.08,.25)*(1-sm(t0,.62,.75)),f=t0<.75?t0*.3:t0-.3,draw=1-sm(f,.5,.9),open=sm(f,.8,1)*(1-sm(f,1.5,1.75)),swing=f<.55?Math.sin(cl((f-.2)/.35,0,1)*Math.PI):0;
    const fq=gq.clone().multiply(Q().setFromEuler(new T.Euler(f<.5?-swing*1.1+show*.5:-draw*1.2-open*.7,show*1.1,open*.5+show*.7)));
    const hand=grip.clone().add(V((t0<.62?rnd(.012):0)-show*.12,show*.08+swing*.12-(f<.5?0:draw*.3),-swing*.3).applyQuaternion(aimQ));
    const place_=o=>{o.quaternion.copy(fq);o.position.copy(hand).sub(G.clone().applyQuaternion(fq))};
    place_(a.gun);place_(a.wreck);
    a.wreck.visible=a.has&&a.ft>=0&&f<.38;a.gun.visible=a.has&&f>=.5;
    if(a==me&&f>=.38&&f<9&&!a.thrown){a.thrown=1;a.wreck.updateMatrixWorld(true);throwWreck()}
    const holdL=G.clone().add(V(...P.l.p)).applyQuaternion(fq).add(a.gun.position);
    const br=MUZ().add(V(0,0,.22)).applyQuaternion(fq).add(a.gun.position);
    left=f<.8||f>1.75?holdL:f<1.05?holdL.lerp(pouch,sm(f,.8,1.05)):f<1.45?pouch.clone().lerp(br,sm(f,1.1,1.45)):br.lerp(holdL,sm(f,1.5,1.75));
    a.big.visible=f>1.05&&f<1.48;a.big.position.copy(left).add(V(0,.05,0));a.big.quaternion.copy(fq);
    grip.copy(hand);
  return left;
}
