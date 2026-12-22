import * as T from 'three'
// Both arms share one primitive. Identify the sleeve before IK replaces anchors.
export function cuff(skin,arms){
 const ids=skin.geometry.attributes.skinIndex, sleeve=[]
 const distance=new T.BufferAttribute(new Float32Array(ids.count),1).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<ids.count;i++){
  const name=skin.skeleton.bones[ids.getX(i)].name
  if(/^(upper_arm|forearm).*L_/.test(name))sleeve.push(i)
 }
 skin.geometry.setAttribute('cuffDistance',distance)
 const original=skin.material, clipped=original.clone(), fade={value:0}
 clipped.customProgramCacheKey=()=> 'left-cuff-15'
 clipped.onBeforeCompile=s=>{
  s.uniforms.cuffFade=fade
  s.vertexShader='attribute float cuffDistance; varying float cuffD;\n'+s.vertexShader.replace(
   '#include <begin_vertex>', '#include <begin_vertex>\n cuffD=cuffDistance;')
  // Stable screen-door coverage preserves the opaque depth pass.
  s.fragmentShader='uniform float cuffFade; varying float cuffD;\n'+s.fragmentShader.replace(
   '#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(cuffD>0.06){
    float threshold=fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    if(cuffFade*smoothstep(.06,.08,cuffD)>threshold) discard;
   }`)
 }
 const wrist=arms.getObjectByName('handL_011'), origin=new T.Vector3(),axis=new T.Vector3(),v=new T.Vector3()
 function relative(i){return skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld).sub(origin)}
 return age=>{
  fade.value=T.MathUtils.smootherstep(Math.min(age,90-age),0,6)
  skin.material=fade.value?clipped:original
  if(!fade.value)return
  skin.updateMatrixWorld(true)
  origin.setFromMatrixPosition(wrist.matrixWorld)
  axis.set(0,0,0)
  for(let n=0;n<sleeve.length;n+=8)axis.add(relative(sleeve[n]))
  axis.normalize()
  for(const i of sleeve){
   relative(i)
   distance.setX(i,Math.max(axis.dot(v),v.length()-.02))
  }
  distance.needsUpdate=true
 }
}
