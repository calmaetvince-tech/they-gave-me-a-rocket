import * as T from 'three'
import {projectHeat,hotGlass} from './vfx/heat.js'

// All optical operations happen after the replay step. Four shutter samples are
// mixed in linear light; SSAO and light scattering use the closing depth.
const quad='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const common=`
varying vec2 v;
uniform sampler2D adapt, exposureImage;
uniform sampler2D openImage,middleA,middleB,closeImage,depth,lighting;
uniform mat4 invProjection,toWorld;
uniform vec3 eye,spot,tip,fire,epicentre;
uniform vec2 px;
uniform float time,focus,nearShot,flash,aperture,hasAir,hasFire,dust;
uniform vec2 ghost;
uniform vec4 thermal;
float noise(vec2 p){
 vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
vec3 positionAt(vec2 uv){
 float z=texture2D(depth,uv).r;
 vec4 q=invProjection*vec4(uv*2.-1.,z*2.-1.,1.);
 return q.xyz/q.w;
}
`
const scattering=common+`
float cone(vec3 p,vec3 source,vec3 axis,float angle){
 vec3 w=p-source;
 float along=dot(w,axis);
 float radius=angle*max(.001,along);
 float d2=dot(w,w)-along*along;
 return smoothstep(.01,.65,along)*(1.-smoothstep(.0,radius*radius+.2,d2))/(1.+.085*along*along);
}
void main(){
 vec3 hit=positionAt(v);
 float d=length(hit);
 vec3 N=normalize(cross(dFdx(hit),dFdy(hit)));
 if(dot(N,hit)>0.)N*=-1.;
 float ao=0.;
 float seed=noise(floor(gl_FragCoord.xy));
 vec2 axis=vec2(cos(seed*6.283),sin(seed*6.283));
 // Rotated 24-tap spiral, view-space radius gradient with a contact bias.
 float radius=clamp(1250./max(2.,-hit.z),5.,68.);
 for(int i=0;i<24;i++){
  float f=(float(i)+.5)/24.;
  vec3 delta=positionAt(v+axis*px*max(2.,f*f*radius))-hit;
  float dd=dot(delta,delta)+.0001;
  ao+=max(dot(N,delta)*inversesqrt(dd)-.12,0.)/(1.+dd*.94);
  axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 ao=clamp(1.-ao*.122,.42,1.);
 vec3 ray=mat3(toWorld)*(hit/d);
 float len=min(105.,d);
 vec3 haze=vec3(0.);
 vec3 beam=normalize(tip-spot+vec3(.00001));
 for(int j=0;j<14;j++){
  float s=(float(j)+seed)*len/14.;
  vec3 w=eye+ray*s;
  float fog=.012+.012*dust*exp(-abs(w.y-4.)*.144)*smoothstep(0.,1.,1.-length(w.xz-vec2(13.,-28.))/46.);
  vec3 inLight=vec3(0.);
  if(hasAir>.5)inLight+=vec3(.64,.82,1.)*7.*cone(w,spot,beam,.157);
  vec3 lamp=vec3(9.*sign(w.x),7.92,30.*round((w.z+15.)/30.)-15.);
  inLight+=vec3(1.,.72,.38)*1.25*cone(w,lamp,vec3(0.,-1.,0.),.49);
  vec3 df=w-fire;
  inLight+=hasFire*vec3(1.,.245,.046)*3.2/(3.+dot(df,df));
  vec3 fl=w-epicentre;
  inLight+=vec3(1.,.42,.09)*flash*15./(6.+dot(fl,fl));
  haze+=inLight*fog*(len/14.)*exp(-s*.011);
 }
 gl_FragColor=vec4(haze,ao);
}`
const develop=common+hotGlass+`
vec3 film(vec2 uv,float lod){
 return textureLod(exposureImage,uv,lod).rgb;
}
vec2 bead(vec2 uv){
 vec2 p=uv*vec2(32.,18.);
 vec2 id=floor(p);
 float n=noise(id);
 vec2 q=fract(p)-.25-.5*vec2(noise(id+4.),noise(id+7.));
 q.y*=.64+.27*n;
 float drop=(1.-smoothstep(.062,.132,length(q)))*step(.81,n);
 return q*drop;
}
void main(){
 vec2 uv=bend(v,thermal,time);
 vec2 radial=uv-.5;
 float r2=dot(radial,radial);
 vec2 water=vec2(0.);
 if(nearShot>.5||flash>.02)water=bead(uv+vec2(0.,.009*time))+.57*bead(uv*1.52-vec2(.02,-.004*time));
 uv+=water*.078;
 float z=max(.1,-positionAt(uv).z);
 // Geometry behind optically thick dust must not imprint its own
 // occlusion or focal silhouette on the near side of the wave.
 float coverage=dust>0.?textureLod(exposureImage,uv,0.).a:0.;
 float transmittance=1.-smoothstep(.0,.93,coverage);
 float coc=clamp(abs(focus-z)/z*.84-.11,0.,4.6)*transmittance;
 float lod=log2(1.+coc)+length(water)*16.;
 vec3 image=film(uv,lod);
 vec2 prism=radial*r2*.004;
 image.r=film(uv+prism,lod).r;
 image.b=film(uv-prism,lod).b;
 vec4 fog=texture2D(lighting,uv)*.4;
 vec2 halfStep=px*1.7;
 fog+=.15*(texture2D(lighting,uv+halfStep)+texture2D(lighting,uv-halfStep)
           +texture2D(lighting,uv+vec2(halfStep.x,-halfStep.y))+texture2D(lighting,uv+vec2(-halfStep.x,halfStep.y)));
 image=image*mix(1.,fog.a,transmittance)+fog.rgb*(.43+.57*transmittance);
 vec3 hot=film(uv,3.2)+.61*film(uv,5.2);
 image+=max(hot-.23,vec3(0.))*.43;
 vec2 delta=(uv-ghost)*vec2(1.778,1.);
 float flare=.026/(.044+dot(delta,delta)*11.)+.23*exp(-abs(delta.y)*156.-abs(delta.x)*4.);
 vec2 echo=uv-(.5+(.5-ghost)*.61);
 flare+=.09*exp(-dot(echo,echo)*461.);
 image+=vec3(1.,.47,.17)*flare*(flash*.43+.041*hasFire);
 image+=max(film(uv+vec2(.018,0.),3.)+film(uv-vec2(.018,0.),3.)-1.24,vec3(0.))*.064;
 image*=aperture*(1.-r2*.87)*mix(.77,1.34,texture2D(adapt,vec2(.5)).r);
 image=image*vec3(1.02,1.052,1.116)+vec3(.0009,.0025,.005);
 image+=max(0.,-water.y)*.45;
 // Soft shoulder retains the warm highlights while lifting the wet shadows.
 image=1.38*image/(1.+.64*image);
 gl_FragColor=vec4(image,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(noise(gl_FragCoord.xy+floor(time*60.))-.5)*.026;
}`
function pass(uniforms,fragmentShader){
 const scene=new T.Scene()
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:quad,fragmentShader,depthTest:false,depthWrite:false})))
 return scene
}
export function optics(r,close,flat){
 const open=close.clone(),a=close.clone(),bmid=close.clone()
 for(let item of [open,a,bmid]){item.texture.generateMipmaps=false;item.texture.minFilter=T.LinearFilter}
 close.depthTexture=new T.DepthTexture(close.width,close.height,T.UnsignedIntType)
 const light=new T.WebGLRenderTarget(Math.floor(close.width/2),Math.floor(close.height/2),{depthBuffer:false})
 let u={}
 for(let key of 'thermal invProjection toWorld eye spot tip fire epicentre px time focus nearShot flash aperture hasAir hasFire dust ghost'.split(' '))u[key]={value:0}
 for(let [key,t] of Object.entries({openImage:open.texture,middleA:a.texture,middleB:bmid.texture,closeImage:close.texture,depth:close.depthTexture,lighting:light.texture}))u[key]={value:t}
 // Develop a single, prefiltered linear exposure. This avoids evaluating
 // all four textures at every tap of the lens, flare and bloom filters.
 const blended=close.clone()
 blended.depthTexture=null;blended.depthBuffer=false
 close.texture.generateMipmaps=false;close.texture.minFilter=T.LinearFilter
 for(let i=0;i<4;i++)u['gas'+i]={value:null}
 const exposure=pass(u,common+`
 uniform sampler2D gas0,gas1,gas2,gas3;
 vec4 over(vec3 background,vec4 particles){
  return vec4(particles.rgb+background*(1.-particles.a),particles.a);
 }
 void main(){
  vec2 delta=px*.5;
  vec4 radiance=.25*(over(texture2D(openImage,v).rgb,texture2D(gas0,v+delta))+
   over(texture2D(middleA,v).rgb,texture2D(gas1,v+vec2(-delta.x,delta.y)))+
   over(texture2D(middleB,v).rgb,texture2D(gas2,v+vec2(delta.x,-delta.y)))+
   over(texture2D(closeImage,v).rgb,texture2D(gas3,v-delta)));
  gl_FragColor=radiance;
 }`)
 u.exposureImage={value:blended.texture}
 // Photometry and deterministic flash recovery are functions of this
 // shutter interval, never of the previous GPU framebuffer.
 const meterTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const meter=pass({img:u.exposureImage},`
 uniform sampler2D img;
 void main(){
  float mean=0.;
  for(int j=0;j<4;j++)for(int i=0;i<6;i++){
   vec2 st=(vec2(i,j)+.5)/vec2(6.,4.);
   mean+=dot(textureLod(img,st,7.).rgb,vec3(.2126,.7152,.0722))/24.;
  }
  float aim=clamp(.055/(.055+mean),.15,.84);
  gl_FragColor=vec4(vec3(aim),1.);
 }`)
 u.adapt={value:meterTarget.texture}
 let occlusion=pass(u,scattering),process=pass(u,develop)
 return {targets:[open,a,bmid,close],finish(g,c,lens,targets){
  for(let i=0;i<4;i++)u['gas'+i].value=targets[i].texture
  let b=g.blast,h=g.air[0],root=g.city[0]
  let age=b?Math.max(0,(g.t-b.t)/60):55
  let energy=Math.exp(-6.14*age)
  let active=c.userData.fire
  let fire=active?new T.Vector3(active.x,active.y+1,active.z):new T.Vector3(13,4,-35)
  let epicentre=b?new T.Vector3(b.x,b.y,b.z):fire.clone()
  let spot=h?new T.Vector3(h.x+(g.p.x-h.x)*.1475,h.y-1.99,h.z+(g.p.z-h.z)*.1475):new T.Vector3()
  let point=(energy>.05?epicentre:fire).clone().project(c)
  let ghost=new T.Vector2(point.x*.5+.5,point.y*.5+.5)
  let values={thermal:projectHeat(g,c),invProjection:c.projectionMatrixInverse,toWorld:c.matrixWorld,eye:c.position,spot,ghost,fire,epicentre,tip:new T.Vector3(g.p.x,.7,g.p.z),px:new T.Vector2(1/close.width,1/close.height),
   time:g.t/60,focus:lens.dist,nearShot:+lens.street,flash:energy,
   aperture:1.04-energy*.08-.12*Math.exp(-age*1.71),hasAir:+!!h,hasFire:+!!active,
   dust:root.fall?T.MathUtils.smoothstep(root.age,1.3,4)*Math.exp(-Math.max(0,g.t-root.fall-366)/152):0}
  for(let key in values)u[key].value=values[key]
  blended.setSize(close.width,close.height)
  r.setRenderTarget(blended);r.render(exposure,flat)
  r.setRenderTarget(meterTarget);r.render(meter,flat)
  light.setSize(Math.floor(close.width/2),Math.floor(close.height/2))
  const gl=r.getContext()
  // Synchronize the closing scene for a separate, inclusive lens cost.
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
  r.effectsStart=performance.now()
  r.setRenderTarget(light);r.render(occlusion,flat)
  r.setRenderTarget(null);r.render(process,flat)
 }}
}
