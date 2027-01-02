// loads libraries and saved files, then runs the game files in order
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Octree} from 'three/addons/math/Octree.js';
import {Capsule} from 'three/addons/math/Capsule.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {loadAssets,progress,ready,fail,repair} from './loader.js';
Object.assign(window,{T,GLTFLoader,Octree,Capsule,clone,progress,ready,fail,repair});
const FILES=['core/core','weapons/shared/registry','characters/shared/registry','characters/mckenzie/character','characters/the-king/character','characters/knight/character','characters/suspect/character','characters/the-king/king','characters/shared/switch','weapons/bow/weapon','weapons/flare-gun/weapon','weapons/slug/weapon','weapons/chess-gun/weapon','weapons/twin-trouble/weapon','core/effects','characters/suspect/suspect','weapons/slug/slug','modes/team4v4','maps/shared/registry','maps/arena/map','maps/cqb/map','maps/snow/map','maps/shared/maps','characters/shared/poses','characters/shared/players','characters/knight/knight','weapons/twin-trouble/twin','core/items','weapons/shared/weapons','weapons/flare-gun/flare','weapons/flare-gun/anim','ui/menu','characters/shared/bots','core/feel','weapons/hammer/melee','weapons/chess-gun/chess','ui/buttons','core/lab','maps/tavern/tavern','ui/shop','core/main'];
try{
  window.URLS=await loadAssets();
  for(const f of FILES)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=f+'.js';s.onload=ok;s.onerror=()=>no(new Error(f+'.js is missing'));document.body.append(s)});
}catch(e){fail(e)}
