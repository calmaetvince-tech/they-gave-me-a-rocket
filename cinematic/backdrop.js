import * as T from 'three'

// Cache the opaque, stationary part of the street with its own full-resolution
// depth during the 1/60 s shutter interval. Re-evaluate it every output frame.
// Moving bodies, atmospheric effects, traffic and glass are always re-rendered.
export function backdrop(){
 const back=new T.WebGLRenderTarget(1,1)
 back.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const fill=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({
  uniforms:{base:{value:back.texture},depth:{value:back.depthTexture}},
  depthFunc:T.AlwaysDepth,
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D base,depth;
   void main(){
    ivec2 at=ivec2(gl_FragCoord.xy);
    gl_FragColor=texelFetch(base,at,0);
    gl_FragDepth=texelFetch(depth,at,0).x;
   }`
 })
 fill.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (r,s,c,target,i)=>{
  const background=s.background
  const states=[]
  s.traverseVisible(o=>{
   if(o.isMesh||o.isLine||o.isPoints)states.push([o,o.userData.fixed&&!o.material.transparent])
  })
  if(i===0){
   back.setSize(target.width,target.height)
   for(let [o,still] of states)o.visible=!!still
   r.setRenderTarget(back);r.render(s,c)
  }
  for(let [o,still] of states)o.visible=!still
  r.setRenderTarget(target);r.render(fill,eye)
  r.autoClear=false;s.background=null
  r.render(s,c)
  s.background=background;r.autoClear=true
  for(let [o] of states)o.visible=true
 }
}
