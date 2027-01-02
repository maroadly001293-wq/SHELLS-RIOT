
const REPO='maroadly001293-wq/SHELLS-RIOT',BRANCH='main',CACHE='shells-riot-files';
const ASSET=/\.(glb|gltf|bin|mp3|ogg|wav|png|jpe?g|webp|ktx2|json)$/i;
const FALLBACK=['map.glb','mckenzie.glb','bow.glb','flare_gun.glb','shell.glb','anims.glb','compressed_suspect.glb','foam.glb','ks23.glb','cqb.glb','shot.mp3','reload.mp3','pump.mp3','toy_hammer.glb','bonk.mp3','dizzy.mp3','chess_board.glb','chess_king.glb','rook.mp3','knight.glb','youdied.mp3','ps1_shotgun.glb','twinshot.mp3','shell_in.mp3','tavern.glb','jars.glb','snow.glb'];
const $=id=>document.getElementById(id);
const key=p=>new URL('__files__/'+p,location.href).href;
const MB=n=>(n/1048576).toFixed(1);

export function progress(f,text){
  $('fill').style.width=Math.round(f*100)+'%';$('pct').textContent=Math.round(f*100)+'%';
  if(text)$('msg').textContent=text;
}

async function gitSha(buf){
  if(!crypto.subtle)return null;
  const head=new TextEncoder().encode('blob '+buf.byteLength+'\0'),all=new Uint8Array(head.length+buf.byteLength);
  all.set(head);all.set(new Uint8Array(buf),head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1',all))].map(b=>b.toString(16).padStart(2,'0')).join('');
}
async function remoteList(){
  try{
    const r=await fetch(`https://api.github.com/repos/${REPO}/git/trees/${BRANCH}?recursive=1`,{cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!r.ok)return null;
    return (await r.json()).tree.filter(f=>f.type=='blob'&&ASSET.test(f.path)&&!f.path.startsWith('ref/')).map(f=>({path:f.path,sha:f.sha,size:f.size}));
  }catch{return null}
}
async function download(f,onBytes){
  const r=await fetch(f.path+'?v='+(f.sha||Date.now()),{cache:'no-store'});
  if(!r.ok)throw new Error(f.path+' ('+r.status+')');
  const rd=r.body.getReader(),parts=[];let got=0;
  for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onBytes(got)}
  return new Blob(parts);
}

export async function loadAssets(){
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.storage?.persist?.().catch(()=>{});
  let cache=null;try{cache=await caches.open(CACHE)}catch{}
  let saved={};try{saved=await (await cache.match(key('manifest'))).json()}catch{}
  progress(0,'Checking for updates…');
  let list=await remoteList();const online=!!list;
  if(!list){const names=[...new Set([...FALLBACK,...Object.keys(saved)])];list=names.map(p=>({path:p,sha:saved[p]?.sha,size:saved[p]?.size||500000}))}
  const blobs={},need=[];
  for(const f of list){
    const hit=cache&&await cache.match(key(f.path)),old=saved[f.path];
    if(hit&&old&&(!online||old.sha==f.sha))blobs[f.path]=await hit.blob();else need.push(f);
  }
  const total=need.reduce((s,f)=>s+f.size,0)||1;let done=0;
  for(const [i,f] of need.entries()){
    const show=n=>progress(.9*Math.min(1,(done+n)/total),`Downloading ${i+1}/${need.length}: ${f.path} (${MB(done+n)} of ${MB(total)} MB)`);
    show(0);
    let blob;
    try{blob=await download(f,show)}
    catch(e){const hit=cache&&await cache.match(key(f.path));if(!hit)throw e;blobs[f.path]=await hit.blob();continue}
    done+=f.size;blobs[f.path]=blob;
    if(cache)try{

      const sha=await gitSha(await blob.arrayBuffer())||f.sha;
      await cache.put(key(f.path),new Response(blob));saved[f.path]={sha,size:blob.size};
      await cache.put(key('manifest'),new Response(JSON.stringify(saved)));
    }catch(e){console.warn('Could not save',e)}
  }
  if(online&&cache){
    for(const p in saved)if(!list.some(f=>f.path==p)){delete saved[p];await cache.delete(key(p))}
    await cache.put(key('manifest'),new Response(JSON.stringify(saved))).catch(()=>{});
  }
  progress(.92,need.length?'Building the arena…':'All files saved! Building the arena…');
  return Object.fromEntries(Object.entries(blobs).map(([p,b])=>[p,URL.createObjectURL(b)]));
}

export async function repair(){
  await caches.delete(CACHE).catch(()=>{});location.reload();
}
export function ready(){
  progress(1,'Arena ready!');
  setTimeout(()=>$('load').remove(),600);
}
export function fail(e){
  $('msg').textContent='Error: '+e.message+' — check your connection';
  const b=$('go');b.textContent='Retry';b.style.display='inline-block';b.onclick=()=>location.reload();
}
