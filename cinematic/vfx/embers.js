import * as T from 'three'
import {batch,glow,mat,rng} from '../kit.js'

export function residue(s,cinema){
 const scorch=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`
  varying vec2 v;
  float hash(vec2 p){return fract(sin(dot(p,vec2(17.231,411.72)))*12452.289);}
  float cloud(vec2 p){vec2 k=floor(p),a=smoothstep(.0,1.,fract(p));return mix(mix(hash(k),hash(k+vec2(1.,0.)),a.x),mix(hash(k+vec2(0.,1.)),hash(k+1.),a.x),a.y);}
  void main(){
   float f=.5*cloud(v*6.)+.28*cloud(v*17.)+.22*cloud(v*71.);
   float radius=length(v)+f*.48;
   float a=1.-smoothstep(.59,1.1,radius);
   if(a<.01)discard;
   gl_FragColor=vec4(vec3(.006,.003,.002)*(.55+f),a*.89);
  }`})
 const scars=batch(s,scorch,512,new T.PlaneGeometry())
 scars.renderOrder=1
 const hot=batch(s,glow(0xffedb5),2800),orange=batch(s,glow(0xff730a),2800)
 const shards=batch(s,mat(0x9fd6e9,{specular:0xffffff,shininess:82}),1400,new T.TetrahedronGeometry())
 const bits=batch(s,mat(0x302a29),760,new T.OctahedronGeometry())
 hot.renderOrder=40;orange.renderOrder=40
 return (g,impacts,sites,put)=>{
  for(let m of [hot,orange,bits,scars])m.reset()
  shards.reset()
  for(const car of [...g.cars,...g.parked])if(car.destroyed){
   const t=(g.t-car.destroyed)/60,o=car.ignition,R=rng(4137+car.destroyed)
   if(!o||t<0||t>1.41)continue
   for(let j=0;j<125;j++){
    const side=j%2?1:-1,y=1.22+t*R()*4.25-4.905*t*t
    if(y>.01)shards.put(o.x+side*(.83+t*R()*6),y,o.z+(R()-.5)*(2.4+t*8),.025,.017,.089,t*18,j,t*13)
   }
  }
  for(let [index,b] of impacts.entries()){
   let age=(g.t-b.t)/60
   if(age<0)continue
   let R=rng(g.particleSeed+579*index)
   const big=!b.auto
   const x=b.x,z=b.z,y=b.y
   const width=big?10:6.7
   scars.put(x,.014,z,width,1.19*width,1,-Math.PI/2,0,index*2.7)
   if(Math.abs(x)>11)scars.put(x,.18,z,width*.72,width*.88,1,-Math.PI/2,0,index*.5)
   if(age>2.65)continue
   const n=cinema?(big?190:90):(big?80:36)
   for(let j=0;j<n;j++){
    const a=R()*Math.PI*2,speed=(big?1:.73)*(4+R()**2*26)
    const vx=Math.sin(a)*speed,vz=Math.cos(a)*speed,vy=R()*18-2
    const t=age-R()*.17,life=.43+R()*1.97
    const p=t/(1+.38*t)
    const px=x+vx*p,py=y+vy*p-4.905*t*t,pz=z+vz*p
    const size=.017+R()*.037
    if(t<0||py<.06||t>life)continue
    if(j%13===0){
     bits.put(px,py,pz,size*4,size*3,size*7,t*4+j,a+t*4,t*12)
     for(let l=0;l<(cinema?4:2);l++){
      let m=t-l*.055,d=m/(1+.38*m)
      if(m>0)put(3,x+vx*d,y+vy*d-4.905*m*m,z+vz*d,.81+.32*l,1+l*.52,11+l*7,.53-l*.11,.69,t)
     }
    }else{
     let len=size*(2+10*(1-t/life))
     ;(j%5===0?hot:orange).put(px,py,pz,size*.54,len,size*.54,Math.atan2(vz,vy-9.81*t),0,-Math.atan2(vx,Math.hypot(vy-9.81*t,vz)))
    }
   }
  }
  for(const fire of sites){
   let rnd=rng(g.particleSeed+fire.id*571)
   for(let i=0;i<(cinema?42:16);i++){
    let duration=.75+rnd()*2.2,u=((fire.age+11*rnd())%duration)/duration
    let x=fire.x+(rnd()-.5)*fire.r*2.6-Math.pow(u,1.45)*(1+rnd()*3)+Math.sin(u*11+i)*.3
    let y=fire.y+u*fire.r*(2.5+rnd()*3.7),z=fire.z+(rnd()-.5)*fire.r*1.72+u*.44
    let r=(.011+rnd()*.029)*(1-u*.68)
    if(u*duration<=fire.age)(i%6?orange:hot).put(x,y,z,r,3.8*r,r,0,0,.28+.28*Math.sin(i+u*10))
   }
  }
 }
}

export function rain(s,cinema){
 const N=cinema?7800:3100,R=rng(491)
 const p=new Float32Array(N*6),tops=new Float32Array(N*2)
 for(let i=0;i<N;i++){
  const x=R()*60-30,y=R()*30,z=R()*60-30
  tops[2*i]=tops[2*i+1]=y
  p.set([x,y,z,x+.054,y-.29-R()*.29,z],6*i)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('top',new T.BufferAttribute(tops,1))
 geo.setAttribute('position',new T.BufferAttribute(p,3))
 const U={tick:{value:0},flash:{value:new T.Vector4()},fire:{value:new T.Vector4()},bar:{value:new T.Vector4()}}
 const lines=new T.LineSegments(geo,new T.ShaderMaterial({uniforms:U,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`
  varying vec3 color0;
  uniform vec4 flash,fire,bar;
  attribute float top;
  uniform float tick;
  float influence(vec3 p,vec4 q){return q.w/(1.+dot(p-q.xyz,p-q.xyz));}
  void main(){
   vec3 w=position+vec3(cameraPosition.x,0.,cameraPosition.z);
   float t=tick/60.;
   float y=mod(top-t*14.1,30.)+w.y-top;
   w.x-=y*.135;
   w.y=y+max(0.,cameraPosition.y-13.);
   float a=.014+.052*fract(position.z*14.);
   vec3 nearLamp=vec3(9.*sign(w.x),7.8,30.*round((w.z+15.)/30.)-15.);
   float l=influence(w,vec4(nearLamp,6.6));
   color0=vec3(.39,.55,.78)*a+vec3(1.,.51,.165)*(l*.28+influence(w,fire)+influence(w,flash));
   color0+=(bar.w<0.?vec3(.1,.26,1.):vec3(1.,.03,.02))*abs(influence(w,bar));
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   if(abs(mod(w.y,30.)-15.)>14.73)color0*=.1;
  }`,
 fragmentShader:`varying vec3 color0;void main(){gl_FragColor=vec4(min(color0,vec3(.96)),.37);}`
 }))
 lines.frustumCulled=false;lines.renderOrder=40;s.add(lines)
 const circles=batch(s,new T.MeshBasicMaterial({color:0xb8cfe9,transparent:true,opacity:.27,depthWrite:false}),480,new T.RingGeometry(.81,1,8))
 return(g,c,fire)=>{
  let b=g.blast,q=g.cars.find(car=>!car.destroyed)
  U.tick.value=g.t
  U.flash.value.set(b?.x||0,b?.y||0,b?.z||0,b?55*Math.exp(-.097*Math.max(0,g.t-b.t)):0)
  U.fire.value.set(fire?.x||0,fire?.y||0,fire?.z||0,fire?2.1:0)
  U.bar.value.set(q?.x||0,2,q?.z||0,q?(g.t%16<8?-3:3):0)
  let r=rng(g.particleSeed);circles.reset()
  for(let j=0;j<(cinema?480:210);j++){
   let f=(g.t+j*17)%19/19,size=.009+.127*f
   circles.put(c.position.x+22*r()-11,.016,c.position.z+22*r()-11,size,size,size,-1.571)
  }
 }
}
