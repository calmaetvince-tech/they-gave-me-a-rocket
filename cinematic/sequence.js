import * as T from 'three'
export function clock(path,frame){
 const i=path.findIndex(q=>q[0]>frame)
 const [a,t]=path[i-1],[b,u]=path[i]
 return Math.floor(t+(u-t)*(frame-a)/(b-a))
}
export function cameraPath(g,c){
 const {spec,frame}=g.sequence
 const i=spec.camera.findLastIndex(q=>q.frame<=frame),cut=spec.camera[i]
 const w=(frame-cut.frame)/((spec.camera[i+1]?.frame??spec.seconds*30)-cut.frame)
 const lerp=(a,b)=>new T.Vector3(...a).lerp(new T.Vector3(...b),w)
 const focus=lerp(cut.target,cut.finish)
 const fp=cut.track==='player'
 if(!fp){
  c.position.copy(lerp(cut.eye,cut.to))
  const q=cut.track==='heli'?g.air[0]:cut.track==='armor'?g.cars[4]:null
  if(q){
   const v=new T.Vector3(q.x,q.y||0,q.z)
   c.position.add(v);focus.add(v)
  }
  c.lookAt(focus)
  const shake=.022*Math.exp(-Math.max(0,g.t-(g.blast?.t??-999))* .094)
  c.rotateX(.0016*Math.sin(frame*.08)+shake*Math.cos(frame*2.7))
  c.rotateY(.0011*Math.cos(frame*.07)+shake*Math.sin(frame*3.1))
 }
 c.near=fp?.035:.25;c.fov=fp?(spec.push?68-spec.push*frame/(spec.seconds*30):68):360/Math.PI*Math.atan(10.125/cut.lens)
 c.updateProjectionMatrix()
 return {fp,dist:fp?(spec.focus??3.7):c.position.distanceTo(focus),street:c.position.y<5}
}
