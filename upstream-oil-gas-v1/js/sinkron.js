// Penghubung model 3D dengan status aliran. Alat yang punya aliran di register hanya digambar mengalir bila salah satunya aktif.
import {EQUIP,EQ} from './data-equip.js';
import {aktif} from './gates.js';
const FL={};for(const e of EQUIP){const p=e.g?e.pa:e.id;for(const q of[...e.i,...e.ou])if(q[3])(FL[p]??=new Set()).add(q[3])}
export const alatJalan=id=>{const s=FL[EQ[id].g?EQ[id].pa:id];if(!s)return true;for(const f of s)if(aktif(f))return true;return false};
