'use strict';
// on: true = Compressed Suspect, 'king' = The King, false = McKenzie
function setChar(a,on){
  const kn=a==me?cfg.char=='knight':on=='knight';if(kn)on=false;
  const king=on=='king'||(a==me&&cfg.char=='king');
  if(a.sus&&(!!a.sus.king!=king||!king&&!on)){S.remove(a.sus.root,...a.sus.hands);a.sus=null}
  if(!a.sus&&(king||on))a.sus=king?makeKing():makeSus(a);
  if(kn&&!a.kn)a.kn=makeKnight();
  if(!kn&&a.kn){S.remove(a.kn.root);a.kn=null}
  a.body.visible=!a.sus&&!a.kn;
}
