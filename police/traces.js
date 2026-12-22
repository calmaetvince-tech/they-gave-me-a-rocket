import * as T from 'three'
import {batch,glow} from '../cinematic/kit.js'
export function tracers(scene){
 const beam=batch(scene,glow(0xffcd6a),70),burst=batch(scene,glow(0xfff7a3),260,new T.OctahedronGeometry(1))
 const axis=new T.Vector3(0,0,1)
 return g=>{
  burst.reset();beam.reset()
  for(let p of g.traces||[]){
   const t=g.t-p.t
   if(t<0)continue
   const reach=p.long?1.09:.78
   const from=new T.Vector3(p.x+reach*Math.sin(p.aim),p.role===2?1.04:1.43,p.z+reach*Math.cos(p.aim))
   const to=new T.Vector3(...p.to),dir=to.clone().sub(from)
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(axis,dir.clone().normalize()))
   if(t<4){
    const center=from.clone().lerp(to,.16+.22*t)
    beam.put(...center,.01,.01,dir.length()*.31,e.x,e.y,e.z)
    if(t<2)for(let j=0;j<6;j++)burst.put(...from,.046,.16,.18,j*3,j*5,1.2*j)
   }else for(let j=0;j<16;j++){
    const r=(t-3)*.116
    burst.put(to.x+Math.sin(j)*r,to.y+r*(.9+.3*Math.cos(j*2))-.094*r*r,to.z+r*Math.cos(j),.014,.074,.014,j,j,1)
   }
  }
 }
}
