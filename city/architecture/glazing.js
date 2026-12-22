import * as T from 'three'
import {maps,rng} from '../../cinematic/kit.js'

// Sixteen occupied bays, with separate rear and near planes for depth parallax.
function interiors(near) {
 const c=document.createElement('canvas'),d=c.getContext('2d'),rand=rng(8812)
 c.width=2048;c.height=2048
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  d.save();d.translate(col*512,row*512)
  const rect=(x,y,w,h,fill)=>{d.fillStyle=fill;d.fillRect(x,y,w,h)}
  const shadow='#141f2a'
  if(!near){
   let g=d.createLinearGradient(0,0,0,512)
   g.addColorStop(0,'#908882');g.addColorStop(.24,'#edeae7');g.addColorStop(.78,'#796c61');g.addColorStop(1,'#172331')
   rect(0,0,512,512,g)
   for(let j=0;j<5;j++)rect(j*105,0,3,512,'#13233144')
   if(col<2){
    rect(24,62,216,180,'#393733');rect(29,67,206,170,'#546a70')
    for(let i=0;i<38;i++)rect(40+rand()*172,79+rand()*125,12,28,'#9cc1b94c')
    rect(303,26,145,395,'#273540');rect(315,38,120,360,'#666960')
    rect(420,232,4,43,'#ccc')
   }else{
    rect(24,33,229,430,shadow)
    for(let j=0;j<5;j++){
     rect(30,97+j*78,216,6,'#98836c')
     for(let k=0;k<11;k++)rect(35+k*18,53+j*78,13,44,rand()<.52?'#776057':'#c6c1af')
    }
    rect(311,65,161,126,'#3f574c');rect(316,70,151,116,'#ede2c9')
    rect(327,88,77,83,'#b4815a')
   }
   rect(0,453,512,59,'#302e2e')
  }else{
   rect(26,353,460,13,'#604533');rect(38,366,11,146,shadow);rect(461,366,11,146,shadow)
   for(let x of [70,275]){
    rect(x,248,150,87,shadow);rect(x+63,334,21,19,shadow)
    if((row+col)%3){rect(x+6,254,138,75,'#406180');rect(x+10,257,72,65,'#bfdae1')
     for(let j=0;j<5;j++)rect(x+17,265+j*10,50,5,'#677389')}
   }
   rect(136,330,126,126,shadow);rect(190,450,17,62,shadow)
   rect(443,321,32,31,'#af9878')
   for(let j=0;j<15;j++){
    d.fillStyle='#243b30';d.beginPath();d.ellipse(459+rand()*43-22,310-rand()*45,6,26,rand()*3,0,Math.PI*2);d.fill()
   }
  }
  d.restore()
 }
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
export function curtain(){
 const uniforms={sky:{value:maps.sky},rear:{value:interiors(false)},desks:{value:interiors(true)},wear:{value:maps.metal.roughnessMap},
  blast:{value:new T.Vector4()},siren:{value:new T.Vector4()}}
 const material=new T.ShaderMaterial({uniforms,
 vertexShader:`
 varying float storey; varying vec2 serial;varying float power; varying vec2 uv0;varying vec3 wp,N;
 void main(){
  storey=floor(mod(length(instanceMatrix[2].xyz)+.0001,.5)*500.);serial=instanceMatrix[3].xz;power=step(.8,length(instanceMatrix[2].xyz));uv0=uv;
  wp=(instanceMatrix*vec4(position,1.)).xyz;
  N=normalize(instanceMatrix[2].xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:`
 varying float storey; varying vec2 serial;varying float power; varying vec2 uv0;varying vec3 wp,N;
 uniform sampler2D sky,rear,desks,wear;
 uniform vec4 blast,siren;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4321.678);}
 void main(){
  vec3 v=wp-cameraPosition;float dist=length(v);v/=dist;
  vec3 hori=vec3(N.z,0.,-N.x);
  float bay=dot(wp,hori);
  vec2 id=floor(vec2(dot(serial,hori.xz),storey*4.+.5)/4.);
  vec2 st=uv0;
  float k=hash(id),l=hash(vec2(floor(id.x*.37),id.y));
  float lit=step(.4,l+.18*(k-.5));
  vec3 tint=mix(vec3(.46,.79,1.),vec3(1.,.61,.30),step(.58,hash(id.yx*.34)));
  vec2 slot=floor(vec2(k,hash(id.yx+3.))*3.999);
  vec3 ray=vec3(dot(v,hori),v.y,max(.001,abs(dot(v,N))));
  vec3 orig=vec3(st,0.);
  vec3 farT=(step(vec3(0.),ray)-orig)/(ray+.00001);
  float t=min(farT.x,min(farT.y,farT.z));
  vec3 p=clamp(orig+ray*t,0.,1.);
  vec2 mapped=p.xy;
  if(t==farT.x)mapped=vec2(p.z,p.y);
  if(t==farT.y)mapped=vec2(p.x,p.z);
  vec3 room=texture2D(rear,(slot+.012+mapped*.976)*.25).rgb*.42;
  if(t==farT.y){
   vec2 panel=fract(mapped*vec2(3.,4.));
   float grid=step(.035,min(panel.x,panel.y));
   float fixture=step(.27,panel.x)*step(panel.x,.73)*step(.09,panel.y)*step(panel.y,.91)*step(.34,mapped.x)*step(mapped.x,.66);
   room=vec3(p.y>.5?.14*grid+.72*fixture:.041);
  }
  vec2 second=orig.xy+ray.xy*.29/ray.z;
  vec4 furniture=texture2D(desks,(slot+.01+clamp(second,0.,1.)*.98)*.25);
  if(t*ray.z>.29)room=mix(room,furniture.rgb*.48,furniture.a);
  float blind=.99-.78*pow(hash(id+9.),3.);
  if(st.y>blind)room=vec3(.11+.053*cos(st.y*311.)+.12*step(st.y,blind+.012));
  float angle=1.-abs(dot(N,v));
  // One world-space reflection direction across all coplanar bays.
  vec3 ref=reflect(v,normalize(N));
  float rain=texture2D(wear,vec2(st.x*1.35,st.y*.26)).r;
  vec2 envUv=vec2(atan(ref.z,ref.x)*.159155+.5,asin(clamp(ref.y,-1.,1.))*.31831+.5);
  vec3 env=texture2D(sky,envUv).rgb;
  vec3 col=room*tint*(power*lit*.94+.018)+vec3(.004,.013,.024);
  env=min(env,vec3(.56));
  col+=(.14+angle*angle*.54)*mix(env,vec3(dot(env,vec3(.32,.44,.24))),.55)*vec3(.62,.85,1.);
  float glass=min(st.y-.145,.974-st.y);
  if(glass<0.)col=vec3(.006,.015,.025)+min(env*.13,vec3(.085));
  if(abs(st.y-.77)<.006||abs(st.y-.155)<.009||min(st.x,1.-st.x)<.013||abs(st.x-.5)<.008)col=vec3(.008,.015,.023);
  col*=.92+.06*rain;
  col+=vec3(1.,.27,.05)*blast.w/(3.+dot(wp-blast.xyz,wp-blast.xyz));
  col+=mix(vec3(.07,.22,1.),vec3(1.,.01,.04),step(.01,siren.w))*abs(siren.w)/(1.+dot(wp-siren.xyz,wp-siren.xyz));
  gl_FragColor=vec4(mix(col,vec3(.0056,.0168,.041),1.-exp(-dist*dist*.000081)),1.);
 }`})
 return material
}
