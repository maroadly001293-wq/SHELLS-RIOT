// loads libraries and saved files, then runs the game files in order
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Octree} from 'three/addons/math/Octree.js';
import {Capsule} from 'three/addons/math/Capsule.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadAssets,progress,ready,fail,repair} from './loader.js';
Object.assign(window,{T,GLTFLoader,Octree,Capsule,clone,progress,ready,fail,repair});
const FILES=['core','effects','suspect','modes','poses','players','knight','twin','items','weapons','menu','bots','feel','melee','chess','buttons','lab','tavern','shop','main'];
try{
  window.URLS=await loadAssets();
  for(const f of FILES)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'.js';s.onload=ok;s.onerror=()=>no(new Error(f+'.js is missing'));document.body.append(s)});
}catch(e){fail(e)}
