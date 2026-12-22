import * as T from 'three'

// The mirror shares the camera's x/z and heading. Reject instances outside
// both horizontal frusta, including a conservative radius for camera roll.
// Complete batches are rebuilt every draw before this optional compaction.
const projection=new T.Matrix4(),frustum=new T.Frustum(),mirror=new T.PerspectiveCamera()
const world=new T.Vector3(),v=new T.Vector3(),sphere=new T.Sphere()
const reflection=new T.Frustum()
export function compact(s,c){
 frustum.setFromProjectionMatrix(projection.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
 mirror.copy(c,false);mirror.position.y=-c.position.y
 c.getWorldDirection(v);v.y*=-1
 mirror.lookAt(world.copy(mirror.position).add(v));mirror.updateMatrixWorld()
 reflection.setFromProjectionMatrix(projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse))
 for(let a of s.children){
  // A single conservative bound covers the skinned body, lean and stride.
  // The crowd pool assigns visibility afresh on each shutter sample.
  if(a.userData.actor&&a.visible){
   sphere.center.copy(a.position);sphere.center.y+=.94;sphere.radius=1.79
   a.visible=frustum.intersectsSphere(sphere)||reflection.intersectsSphere(sphere)
  }
  if(!a.isInstancedMesh||a.count<48||a.frustumCulled)continue
  if(!a.geometry.boundingSphere)a.geometry.computeBoundingSphere()
  let src=a.instanceMatrix.array,initial=a.count,n=0
  for(let i=0;i<initial;i++){
   let at=i*16
   sphere.center.fromArray(src,at+12)
   let dx=src[at]**2+src[at+1]**2+src[at+2]**2
   let dy=src[at+4]**2+src[at+5]**2+src[at+6]**2
   let dz=src[at+8]**2+src[at+9]**2+src[at+10]**2
   sphere.radius=Math.sqrt(Math.max(dx,dy,dz))*a.geometry.boundingSphere.radius+.12
   if(!frustum.intersectsSphere(sphere)&&!reflection.intersectsSphere(sphere))continue
   if(n!==i)src.copyWithin(n*16,at,at+16)
   n++
  }
  a.count=n
 }
}
