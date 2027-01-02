'use strict';
// every weapon registers itself here from weapons/<name>/weapon.js
const ARSENAL={},AMMO={},NAMES={};
function weapon(id,d){ARSENAL[id]=d;AMMO[id]=Infinity;NAMES[id]=d.name}
