import {backdrop} from '../backdrop.js'
import * as T from 'three'

// Smoke has a lower spatial bandwidth than glass, sparks and rain. Sample its
// extinction on a distinct grid for each shutter time, retaining all atlas
// frames. Test depth against the actual 1080p scene at every shutter sample.
export function layers(plumes){
 const scene=new T.Scene(),street=backdrop()
 const cloud=new T.Mesh(plumes.geometry,plumes.material.clone())
 cloud.frustumCulled=false
 // Share all original texture and dynamic lighting uniforms.
 cloud.material.uniforms={...plumes.material.uniforms,sceneZ:{value:null},shift:{value:new T.Vector2()},invSize:{value:new T.Vector2()}}
 cloud.material.defines={LAYER:1}
 scene.add(cloud)
 const targets=Array.from({length:4},()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
 return {targets, draw(r,s,c,target,i){
  if(!target.depthTexture)target.depthTexture=new T.DepthTexture(target.width,target.height,T.UnsignedIntType)
  plumes.visible=false
  street(r,s,c,target,i)
  plumes.visible=true
  let v=targets[i]
  v.setSize(Math.ceil(target.width/2),Math.ceil(target.height/2))
  const u=cloud.material.uniforms
  u.sceneZ.value=target.depthTexture
  u.invSize.value.set(1/target.width,1/target.height)
  u.shift.value.set(i%2?-1:1,i>=2?-1:1).multiplyScalar(.5)
  let bg=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
  r.setClearColor(0,0)
  r.setRenderTarget(v);r.render(scene,c)
  r.setClearColor(bg,alpha)
 }}
}
