import * as T from 'three'
import {group,oval,box} from '../cinematic/kit.js'
// Near-camera corrective pose on top of the original walk. Restore the authored
// joint values before seeking the clip, including on repeated shutter samples.
export function sprint(model,root,kind){
 const limbs=[],authored=new Map()
 for(const side of ['L','R']){
  function bone(human,cc){
   const part=kind==='man'?'walking_'+human+'_'+side.toLowerCase()+'_':'CC_Base_'+side+'_'+cc+'_'
   let found
   model.traverse(o=>{if(o.isBone&&o.name.includes(part)&&/^[0-9]+$/.test(o.name.split(part)[1]))found=o})
   return found
  }
  const upper=bone('upperarm','Upperarm'),lower=bone('lowerarm','Forearm'),hip=bone('upperleg','Thigh'),knee=bone('lowerleg','Calf')
  const foot=bone('foot','Foot'),toe=bone('foot_end','ToeBase')
  const shoe=group(root)
  oval(shoe,0x1a2430,0,-.006,.064,.06,.076,.165)
  oval(shoe,0x3e474f,0,-.065,.069,.061,.029,.173)
  for(let i=0;i<3;i++)box(shoe,0x75818c,0,.061,.049+i*.019,.07,.009,.009)
  shoe.visible=false
  limbs.push({upper,lower,hip,knee,foot,toe,shoe,sign:side==='L'?1:-1})
 }
 const v=new T.Vector3(),w=new T.Vector3(),rot=new T.Quaternion(),axis=new T.Vector3()
 function rotate(bone,amount){
  if(!bone)return
  authored.set(bone,bone.quaternion.clone())
  bone.parent.getWorldQuaternion(rot).invert()
  axis.set(1,0,0).applyQuaternion(root.quaternion).applyQuaternion(rot)
  bone.quaternion.premultiply(rot.setFromAxisAngle(axis,amount))
  bone.updateWorldMatrix(false,true)
 }
 return {
  reset(){
   for(let [bone,value] of authored)bone.quaternion.copy(value)
   authored.clear()
   for(let l of limbs)l.shoe.visible=false
  },
  apply(run,dist){
   const weight=1-T.MathUtils.smoothstep(dist,6,9)
   if(!weight)return
   root.updateMatrixWorld(true)
   for(let {upper,lower,hip,knee,foot,toe,shoe,sign} of limbs){
    if(!foot||!toe)continue
    if(run){
     const stride=T.MathUtils.clamp(root.worldToLocal(foot.getWorldPosition(v)).z*2.7,-1,1)
     rotate(upper,(.23+stride*.49)*weight)
     rotate(lower,-1.03*weight)
     rotate(hip,(-.23-.15*stride)*weight)
     rotate(knee,(.21+.53*Math.max(0,-stride))*weight)
    }
    if(kind==='woman'){
     shoe.visible=true
     shoe.position.copy(root.worldToLocal(foot.getWorldPosition(v)))
     const tip=root.worldToLocal(toe.getWorldPosition(w))
     shoe.rotation.x=Math.atan2(shoe.position.y-tip.y,tip.z-shoe.position.z)-.25
     shoe.rotation.y=sign*.074
     shoe.scale.setScalar(weight)
    }
   }
  }
 }
}
