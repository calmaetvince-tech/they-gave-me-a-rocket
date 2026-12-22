import * as T from 'three'
const V=T.Vector3
// The tail shares a primitive with the trigger. Partition by bone, not material.
export function loader(root,arms,gun){
 const hand=arms.getObjectByName('hand_IKL_04'),home=hand.position.clone()
 // Anchor the sleeve at its original shoulder. Only the IK target moves.
 const skin=arms.getObjectByName('Object_96')
 const sk=skin.skeleton
 const {skinIndex:ids,skinWeight:weights}=skin.geometry.attributes
 root.updateMatrixWorld(true)
 const anchors=new Map()
 for(let i=0;i<ids.count;i++){
  const influences=[]
  for(let j=0;j<4;j++){
   const k=ids.getComponent(i,j),w=weights.getComponent(i,j)
   if(!w)continue
   const bone=sk.bones[k],name=bone.name
   const fixed=name.startsWith('upper_armL')?1:name.startsWith('forearm02L')?.54:0
   if(fixed){
    if(!anchors.has(k)){
     const anchor=new T.Bone()
     anchor.matrixAutoUpdate=false
     anchor.matrix.copy(root.matrixWorld).invert().multiply(bone.matrixWorld)
     anchor.userData.origin=anchor.matrix.clone()
     root.add(anchor)
     anchors.set(k,sk.bones.length)
     sk.bones.push(anchor);sk.boneInverses.push(sk.boneInverses[k].clone())
    }
    influences.push([anchors.get(k),w*fixed])
   }
   if(fixed<1)influences.push([k,w*(1-fixed)])
  }
  influences.sort((a,b)=>b[1]-a[1])
  for(let j=0;j<4;j++){
   ids.setComponent(i,j,influences[j]?.[0]||0)
   weights.setComponent(i,j,influences[j]?.[1]||0)
  }
 }
 skin.normalizeSkinWeights()
 skin.skeleton=new T.Skeleton(sk.bones,sk.boneInverses)
 const round=new T.Group()
 round.name='carried12'
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert()
 gun.traverse(m=>{
  if(!m.isSkinnedMesh)return
  const mesh=m.geometry,idx=mesh.index.array,keep=[],take=[]
  const bone=m.skeleton.bones.findIndex(b=>b.name==='missile_0')
  for(let i=0;i<idx.length;i+=3){
   const list=mesh.attributes.skinIndex.getX(idx[i])===bone?take:keep
   list.push(idx[i],idx[i+1],idx[i+2])
  }
  if(!take.length)return
  const geo=mesh.clone(),p=geo.attributes.position
  const mat=inv.clone().multiply(m.matrixWorld)
  for(const i of new Set(take)){
   const v=m.getVertexPosition(i,new V()).applyMatrix4(mat)
   p.setXYZ(i,v.x,v.y,v.z)
  }
  for(const k of ['skinIndex','skinWeight','tangent'])geo.deleteAttribute(k)
  geo.setIndex(take)
  const baked=geo.toNonIndexed()
  baked.computeVertexNormals()
  round.add(new T.Mesh(baked,m.material))
  if(keep.length){m.geometry=mesh.clone();m.geometry.setIndex(keep)}
  else m.visible=false
 })
 const seated=round.clone()
 seated.name='seated12'
 root.add(seated,round)
 // Target-local displacement for a unit vector in launcher space.
 const basis=new T.Matrix3().setFromMatrix4(hand.parent.matrixWorld.clone().invert().multiply(root.matrixWorld))
 const grip=new V(.011,-.016,-.386)
 hand.position.copy(home).add(grip.clone().applyMatrix3(basis))
 root.updateMatrixWorld(true)
 hand.attach(round)
 const ease=T.MathUtils.smootherstep
 const rest=hand.quaternion.clone()
 const axis=new V(0,0,1).applyMatrix3(basis).normalize()
 const wrist=angle=>new T.Quaternion().setFromAxisAngle(axis,angle).multiply(rest)
 const inward=wrist(-.08)
 // All pose samples are absolute. Keep the thumb above the round.
 return age=>{
  const delta=new V(),enter=ease(age,0,15),raise=ease(age,15,33)
  const seat=ease(age,33,63),exit=ease(age,66,90)
  const regrip=ease(age,73,86),off=ease(age,66,72)
  const dip=enter-raise
  hand.quaternion.copy(rest).slerp(inward,dip)
  delta.copy(grip).multiplyScalar(enter-regrip)
  delta.z-=.294*(enter-seat)+.158*off*(1-regrip)
  delta.z+=.006*Math.sin(Math.PI*ease(age,61,66))
  delta.y-=.083*dip+.122*ease(age,70,75)*(1-ease(age,85,90))
  hand.position.copy(home).add(delta.clone().applyMatrix3(basis))
  round.visible=age>=15&&age<66
  seated.visible=age>=66
  return {delta,dip,turn:enter-exit,seat,regrip,anchors:[...anchors.values()].map(i=>sk.bones[i])}
 }
}
