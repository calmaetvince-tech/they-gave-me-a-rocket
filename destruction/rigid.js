let R
export async function enable(){
 R=(await import('@dimforge/rapier3d-deterministic-compat')).default
 await R.init()
}
export function bodies(fault){
 if(!R)return null
 let world=new R.World({x:0,y:-9.81,z:0})
 world.timestep=1/60
 if(fault!=="noGround")world.createCollider(R.ColliderDesc.cuboid(280,.5,280).setTranslation(0,-.5,0))
 let live=new Map(),rest=[]
 return {
 free(){world.free()},
 get count(){return live.size},
 tick(g){
 for(let p of g.active){
 if(p.body){if(p.bounce&&live.has(p)){live.get(p).setLinvel({...p.bounce,y:-2},true);p.bounce=null}continue}
 if(p.structural&&(p.y>p.stop+1.6||p.shape<.72))continue
 let body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setLinvel(p.vx,Math.max(-5,p.vy),p.vz).setAngvel({x:p.wx??p.spin,y:p.wy??p.spin*.6,z:p.wz??p.spin*.7}).setAngularDamping(.67).setCcdEnabled(true))
 world.createCollider(R.ColliderDesc.cuboid(...(p.dim||[.5+p.shape,.26,.88])).setFriction(.87),body)
 p.body=true;live.set(p,body)
 }
 for(let q of [...g.cars,...(g.blocks||[]),...g.parked])if(q.destroyed===g.t){
 let body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(q.x-q.dx,.85,q.z-q.dz).setLinvel(q.dx*1.6,q.power==null?6:11*q.power,q.dz*1.6).setAngvel({x:.47,y:.88,z:q.power==null?2.48:3.37*q.power}))
 world.createCollider(R.ColliderDesc.cuboid(1,.7,2.25).setDensity(10),body)
 q.body=true;live.set(q,body)
 }
 if(!live.size)return
 world.step()
 for(let [p,b] of live){
 let v=b.translation()
 p.x=v.x;p.z=v.z;p.y=v.y;p.rot=b.rotation()
 p.angle=2*Math.atan2(p.rot.x,p.rot.w)
 if(b.isSleeping()||p.sleep||g.t-(p.born??p.destroyed)>270&&v.y<7.5&&Math.abs(b.linvel().y)<.28){
 p.sleep=true;live.delete(p);b.setBodyType(R.RigidBodyType.Fixed,false)
 rest.push(b);if(rest.length>1300)world.removeRigidBody(rest.shift())
 }
 }
 }
 }
}
