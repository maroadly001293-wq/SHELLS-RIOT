'use strict';
(async()=>{
try{
  const L=new GLTFLoader(),load=f=>L.loadAsync(URLS[f]).then(g=>g.scene);
  const [m,h,w,fl,sl]=await Promise.all([load('map.glb'),load('mckenzie.glb'),load('bow.glb'),load('flare_gun.glb'),load('shell.glb')]);
  susModel=await load('compressed_suspect.glb');(await load('foam.glb')).traverse(o=>{if(o.isMesh)foamParts[o.name]=o});
  shellModel=sl;makeChess(await load('chess_board.glb'),await load('chess_king.glb'));makeSlug(await load('ks23.glb'));const cqb=await load('cqb.glb'),knight=await load('knight.glb');
  tavKit=await load('tavern.glb');jarKit=await load('jars.glb');
  window.loadSnow=async()=>{if(!maps.snow){const s=await load('snow.glb');s.rotation.y=MAPS.snow.turn;maps.snow=buildMap(s,MAPS.snow.len)}};
  lib=await L.loadAsync(URLS['anims.glb']);lib.scene.updateMatrixWorld(true);lib.hip=lib.scene.getObjectByName('DEF-hips').getWorldPosition(V()).y;
  maps={arena:buildMap(m,MAPS.arena.len),cqb:buildMap(cqb,MAPS.cqb.len)};oct=maps.arena.oct;box=maps.arena.box;
  h.updateMatrixWorld(true);const bone={};
  h.traverse(o=>{if(o.isBone){const n=o.name.match(/^((hand|foot|head|index_01|index_02|pinky_01)(_[lr])?)_/);if(n)bone[n[1]]=o}
    if(o.isSkinnedMesh&&o.material.name=='Material.001'){o.material.metalness=0;o.material.roughness=1;o.material.emissive.set(0x333333);

      const g=o.geometry,P=g.attributes.position,I=g.attributes.skinIndex,Wt=g.attributes.skinWeight,f=new Float32Array(P.count*2),cl=v=>T.MathUtils.clamp(v,0,1);
      for(let i=0;i<P.count;i++){let b=0;for(let k=1;k<4;k++)if(Wt.getComponent(i,k)>Wt.getComponent(i,b))b=k;
        const n=o.skeleton.bones[I.getComponent(i,b)].name,x=P.getX(i),y=P.getY(i),z=P.getZ(i);
        if(n.startsWith('pelvis'))f[i*2]=cl((-z-18)/65);
        if(n.startsWith('head'))f[i*2+1]=Math.max(cl((y-200)/38),cl((Math.abs(x)-27)/14)*.6)}
      g.setAttribute('aFlex',new T.BufferAttribute(f,2))}});
  const W=n=>bone[n].getWorldPosition(V());

  for(const d of'lr'){
    const axis=W('pinky_01_'+d).sub(W('index_01_'+d)).normalize(),dir=W('index_02_'+d).sub(W('index_01_'+d)),sg=axis.clone().cross(dir).y<0?1:-1,list=[];
    h.traverse(o=>{if(o.isBone&&new RegExp('^(index|middle|ring|pinky)_0[123]_'+d+'_').test(o.name))list.push([o,o.getWorldQuaternion(Q())])});
    for(const [o,q] of list)o.quaternion.multiply(Q().setFromAxisAngle(axis.clone().applyQuaternion(q.invert()),sg*.75));
  }
  measureHands(h,bone);
  const fwd=UP.clone().cross(W('hand_r').sub(W('hand_l')).setY(0)).normalize(),low=Math.min(W('foot_l').y,W('foot_r').y),tall=W('head').y-low,k=1.3/tall;
  template=new T.Group();const turn=new T.Group();h.position.y-=low-tall*.05;turn.add(h);turn.scale.setScalar(k);turn.rotation.y=Math.PI-Math.atan2(fwd.x,fwd.z);template.add(turn);
  eyeH=1.3+1.3*.05+.08;gunModel=fixGun(w);makeFlare(fl);
  makeKnightTemplate(knight);makeTwin(await load('ps1_shotgun.glb'));
  for(let i=0;i<8;i++)everyone.push(actor());actors.length=0;me=everyone[0];me.team=0;setChar(everyone[1],true);setChar(everyone[5],true);setChar(everyone[2],'king');setChar(everyone[6],'king');setChar(everyone[3],'knight');setChar(everyone[7],'knight');setChar(me,cfg.char=='suspect');setMap(false);
  let box_;const showError=e=>{ // one bad frame must not freeze the game; the tablet has no console, so show the text
    if(!box_){box_=document.createElement('div');box_.style.cssText='position:fixed;left:8px;bottom:22px;z-index:20;font-size:12px;color:#fff;background:#a00c;padding:4px 8px;pointer-events:none';document.body.append(box_)}
    if(box_.textContent!='ERROR: '+e.message){box_.textContent='ERROR: '+e.message;console.error(e)}};
  let last=performance.now();
  R.setAnimationLoop(now=>{const dt=Math.max(0,Math.min(.033,(now-last)/1000));last=now;try{step(dt,now/1000)}catch(e){showError(e)}R.render(S,C)});
  skin(cfg.skin);openMenu();warmUp();ready();
}catch(e){fail(e);$('hud').textContent='Error: '+e.message;console.error(e)}
})();
