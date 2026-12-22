import * as T from 'three'
import {rng} from '../cinematic/kit.js'

// Local coordinates, +Z faces the street. A split along the floor joint,
// a narrow shear above it, and two independent bands of broken aggregate.
export function breach(seed){
 const R=rng(seed),N=96,xyz=[],rgb=[],rim=[]
 const V=T.Vector3
 function tri(a,b,c,k,l=k,m=k){
  for(const p of [a,b,c])xyz.push(...p.toArray())
  for(const f of [k,l,m])rgb.push(f*1.08,f,f*.88)
 }
 function strip(a,b,c,d,k,l=k){
  tri(a,b,c,k,k,l);tri(c,d,a,l,l,k)
 }
 function stroke(a,b,width,k){
  const n=new V(b.y-a.y,a.x-b.x,0).normalize().multiplyScalar(width)
  tri(a.clone().add(n),a.clone().sub(n),b,k)
 }
 const phase=R()*5
 const run=Array.from({length:24},()=>R())
 const band=i=>T.MathUtils.lerp(run[Math.floor(i/4)%24],run[(Math.floor(i/4)+1)%24],(i%4)/4)
 for(let i=0;i<N;i++){
  const t=i*Math.PI*2/N,x=Math.cos(t),y=Math.sin(t)
  const r=(1+.14*Math.sin(7*t+phase)+.1*Math.cos(11*t)+.085*(R()-.5)+.19*(band(i)-.5))/
   Math.hypot(x/(x>0?4.61:3.45),y/(y>0?1.75:1.32))
  const p=new V(x*r,y*r,.18+R()*.14)
  const outer=p.clone().add(new V(x,y,0).multiplyScalar(.29+band(i+16)*.65+R()*.11))
  outer.z=.095+R()*.08
  const lip=p.clone().lerp(outer,.29);lip.z+=band(i)*.19+R()*.08
  const inner=new V(p.x*.89,p.y*.91,-.73-R()*.88)
  const back=new V(p.x*.94,p.y*.95,-2.85-R()*.46)
  rim.push({p,outer,lip,inner,back})
 }
 for(let i=0;i<N;i++){
  const a=rim[i],b=rim[(i+1)%N],k=.031+band(i)*.044+R()*.016
  tri(a.back,b.back,new V(0,0,-3.44),.007,.009,.006)
  strip(a.back,b.back,b.inner,a.inner,.008,.014+R()*.012)
  strip(a.inner,b.inner,b.p,a.p,.012,k*.57)
  strip(a.p,b.p,b.lip,a.lip,k*.59,k)
  strip(a.lip,b.lip,b.outer,a.outer,k,.027+R()*.013)
  if(R()<.21){
   let p=a.lip.clone();p.z+=.08
   for(let j=0;j<5;j++){
    const q=p.clone().add(new V(a.p.x*.12+R()*.42-.21,a.p.y*.19+R()*.35-.17,0))
    q.z=Math.max(.24,p.z-.055)
    stroke(p,q,.039-j*.007,.005)
    if(R()<.4)stroke(p,p.clone().add(new V(R()-.5,R()-.5,0)),.016,.008)
    p=q
   }
  }
  if(a.outer.y>.8&&R()<.46){
   const q=a.outer.clone();q.z=.14
   stroke(q,q.clone().add(new V(R()*.41-.34,.38+R()**2*3.2,0)),.035+R()*.19,.018+R()*.024)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.userData.rim=rim.map(a=>a.p.toArray())
 return geo
}
export function charcoal(m,aggregate=false){
 const prev=m.onBeforeCompile
 m=m.clone()
 const key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-cinder'+aggregate
 m.onBeforeCompile=s=>{
  prev.call(m,s)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float ashL=dot(outgoingLight,vec3(.2126,.7152,.0722));
   outgoingLight=${aggregate?'vec3(.99,1.,.948)*(.145+.55*ashL/(ashL+.44))':'vec3(1.075,1.,.91)*(.008+.23*ashL/(ashL+.48))'};
   #include <opaque_fragment>`)
 }
 return m
}
