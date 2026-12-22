import {cuff} from './cuff15.js'
import {loader} from './load12.js'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
const V=T.Vector3
function sample(asset,scene,name){
 const clip=asset.animations.find(c=>c.name===name)
 const mixer=new T.AnimationMixer(scene)
 const action=mixer.clipAction(clip).setLoop(T.LoopOnce,1)
 action.clampWhenFinished=true
 return t=>{action.reset().play();mixer.setTime(Math.min(t,clip.duration-.00001));scene.updateMatrixWorld(true)}
}
export function artist(camera,cast){
 const root=new T.Group(),arms=clone(cast.scar11.scene),gun=clone(cast.rpg11.scene)
 camera.add(root)
 sample(cast.scar11,arms,'ScarH_Rig')(0)
 const skin=arms.getObjectByName('Object_96')
 // Match the source vertices to the inverse-bind coordinate system.
 skin.geometry=skin.geometry.clone()
 const unit=-.040678729
 skin.geometry.scale(unit,unit,unit)
 skin.material=skin.material.clone();skin.material.side=T.DoubleSide
 skin.frustumCulled=false
 arms.scale.setScalar(.52);arms.rotation.y=Math.PI
 arms.updateMatrixWorld(true)
 // glTF bakes the pose, not Blender's IK constraints. Parent each intact
 // shoulder chain to its matching target with world transforms preserved.
 for(const side of ['L','R']){
  const target=arms.getObjectByName(side==='L'?'hand_IKL_04':'hand_IKR_03')
  const chain=arms.getObjectByName(side==='L'?'shoulderL_06':'shoulderR_032')
  target.attach(chain)
  const offset=side==='L'?new V(-.005,-.019,.084):new V(-.005,-.011,-.177)
  const point=target.getWorldPosition(new V()).add(offset)
  target.position.copy(target.parent.worldToLocal(point))
 }
 const mount=new T.Group(),stabilizer=new T.Group()
 root.add(mount,arms);mount.add(stabilizer);stabilizer.add(gun)
 mount.rotation.y=-Math.PI/2;mount.scale.setScalar(.245)
 mount.position.set(0,-.0305,.049)
 gun.traverse(m=>{if(m.isMesh)m.frustumCulled=false})
 // Use a single binding cache so seeks between clips always write the pose.
 const mixer=new T.AnimationMixer(gun)
 function at(name){
  const clip=cast.rpg11.animations.find(c=>c.name===name)
  const action=mixer.clipAction(clip).setLoop(T.LoopOnce,1)
  return t=>{
   mixer.stopAllAction()
   action.reset().play()
   mixer.setTime(t)
   gun.updateMatrixWorld(true)
  }
 }
 const shoot=at('shoot'),reload=at('shoot_relaod')
 const joint=gun.getObjectByName('root_2')
 stabilizer.matrixAutoUpdate=false
 function pose(sampleAt,time){
  sampleAt(time)
  gun.updateWorldMatrix(true,true)
  const rel=stabilizer.matrixWorld.clone().invert().multiply(joint.matrixWorld)
  stabilizer.matrix.copy(rest).multiply(rel.invert())
  stabilizer.matrixWorldNeedsUpdate=true
 }
 reload(0)
 const rest=joint.matrixWorld.clone()
 pose(reload,0)
 const updateCuff=cuff(skin,arms)
 const moveRound=loader(root,arms,gun)
 function update(g){
  const age=90-Math.max(0,g.ready-g.t),kick=Math.max(0,1-age/13)
  const load=T.MathUtils.smootherstep(age,0,15)*(1-T.MathUtils.smootherstep(age,66,90))
  const {delta,dip,turn,seat,regrip,anchors}=moveRound(age)
  if(age<16)pose(shoot,age/60)
  else pose(reload,age<45?.27+(age-16)*1.76/29:2.03+(age-45)*1.0116/45)
  const rise=g.sequence?.spec.raiseFrames?1-T.MathUtils.smoothstep(g.sequence.frame,0,g.sequence.spec.raiseFrames):0
  const wall=g.p?.close||0
  root.position.set(.196+.002*Math.sin(g.t*.034),-.081+.002*Math.cos(g.t*.044)-rise*.09-wall*.03+(g.p?.bob||0),-.421+.024*kick+.022*load)
  root.rotation.set(.064+.06*kick-.13*wall-.1*load,.32-.14*load+.005*Math.sin(g.t*.04),-.035+.19*load)
  if(turn){
   const palm=new V(.009292,-.003204,-.089605)
   const anchor=palm.clone().applyQuaternion(root.quaternion).add(root.position)
   root.rotation.y+=1.49*(T.MathUtils.smootherstep(age,0,10)-T.MathUtils.smootherstep(age,80,90))
   root.rotation.z-=.19*turn
   const goal=new V(-.19+.096*seat-.07*Math.sin(Math.PI*regrip),-.091-.065*dip-.08*Math.sin(Math.PI*regrip),-.54+.006*dip)
   anchor.lerp(goal,turn)
   const pivot=T.MathUtils.smootherstep(age,0,10)-T.MathUtils.smootherstep(age,80,90)
   anchor.z-=.046*Math.sin(Math.PI*pivot)**2
   root.position.copy(anchor).sub(palm.add(delta).applyQuaternion(root.quaternion))
  }
  const elbow=new V(-.79,-.27,.039).multiplyScalar(turn).applyQuaternion(root.quaternion.clone().invert())
  for(const a of anchors){
   a.matrix.copy(a.userData.origin)
   a.matrix.elements[12]+=elbow.x
   a.matrix.elements[13]+=elbow.y
   a.matrix.elements[14]+=elbow.z
   a.matrixWorldNeedsUpdate=true
  }
  root.traverse(n=>{if(n.isBone)n.scale.setScalar(1)})
  root.updateWorldMatrix(true,true)
  updateCuff(age)
 }
 return {root,update,skin,arms,gun}
}
