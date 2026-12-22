import {Quaternion} from 'three'
import {step} from '../sim.js'
// One 60 Hz simulation interval = 180 degrees at 30 fps. Rendering fractional
// instants never feeds an interpolated position back into the physics solver.
export function expose(draw,g,mode){
 const tick=g.t
 g.shutterTick=tick
 const a=[...g.active,...g.people,...g.cars,...g.parked,...g.rockets,g.p]
 for(let b of g.city)if(b.frame)for(let f of b.frame)a.push(f,f.p)
 const keys=['x','y','z','yaw','pitch','angle','slab','roll','bow']
 const saved=Array.from(new Set(a),q=>[q,keys.map(k=>q[k]),q.rot])
 const times=[]
 let r
 function snap(idx){
  const begin=performance.now()
  r=draw(g,mode,idx)
  let gl=r.getContext()
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  times.push(+(performance.now()-begin).toFixed(2))
 }
 snap(0)
 step(g)
 const finish=g.t
 const rows=saved.map(([q,v,rot])=>[q,v,rot,keys.map(k=>q[k]),q.rot])
 function move(t){
  g.t=t===1?finish:tick+t
  for(let [q,v,rot,d,newRot] of rows){
   keys.forEach((k,i)=>{if(Number.isFinite(v[i])&&Number.isFinite(d[i]))q[k]=t===1?d[i]:v[i]+(d[i]-v[i])*t})
   if(rot&&newRot)q.rot=t===1?newRot:new Quaternion().copy(rot).slerp(new Quaternion().copy(newRot),t)
  }
 }
 try{move(1/3);snap(1);move(2/3);snap(2)}finally{move(1)}
 snap(3)
 delete g.shutterTick
 return {r,times}
}
