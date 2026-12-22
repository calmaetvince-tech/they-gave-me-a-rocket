import * as T from 'three'
import {mat,pbr,box,group,tube,batch,glow,rng,bake} from '../cinematic/kit.js'
function scorch(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const d=canvas.getContext('2d'),rand=rng(4283)
 d.translate(256,256)
 const grad=d.createRadialGradient(0,0,20,0,0,210)
 for(const [x,c] of [[0,'#030304'],[.39,'#171514bf'],[.78,'#28222436'],[1,'#15141a00']])grad.addColorStop(x,c)
 d.fillStyle=grad;d.fillRect(-256,-256,512,512)
 d.lineJoin='round';d.lineCap='round'
 function fissure(x,y,angle,length,width,branch){
  const path=[[x,y]]
  let bend=0
  while(length>0){
   const step=Math.min(length,6+rand()*19)
   bend=.53*bend+(rand()-.5)*1.02
   x+=Math.cos(angle+bend)*step;y+=Math.sin(angle+bend)*step
   path.push([x,y]);length-=step
  }
  for(const [offset,w,colour] of [[1.1,width+1.4,'#99918488'],[0,width,'#050508fa']]){
   d.beginPath();d.strokeStyle=colour;d.lineWidth=w
   d.moveTo(path[0][0]+offset,path[0][1]+offset)
   for(let i=1;i<path.length;i++)d.lineTo(path[i][0]+offset,path[i][1]+offset)
   d.stroke()
  }
  if(branch)for(let i=3;i<path.length-2;i+=3+Math.floor(rand()*4)){
   const turn=(rand()<.5?-1:1)*(.56+rand()*.82)
   fissure(...path[i],angle+turn,14+rand()*49,width*.48,false)
  }
 }
 for(let i=0;i<17;i++){
  const angle=(i+rand()*.93)*Math.PI*2/17
  fissure(0,0,angle,104+rand()*138,2.1+rand()*3.4,true)
 }
 return new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(canvas),depthWrite:false})
}
export function surface(s){
 const stain=batch(s,scorch(),96,new T.PlaneGeometry()),rock=batch(s,mat(0x47474a),3000,new T.DodecahedronGeometry(1))
 const splash=batch(s,glow(0x94b6c8),1600)
 // The shockwave marks damaged glazing in front of the real lobby.
 // Keep the room behind it visible, with grazing reflections and chipped edges.
 const pane=pbr(0x86b9c9,{transparent:true,opacity:.22,roughness:.14,metalness:.42,
  side:T.DoubleSide,depthWrite:false,envMapIntensity:1.75})
 pane.forceSinglePass=true
 pane.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 paneUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n paneUV=uv;')
  shader.fragmentShader='varying vec2 paneUV;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 rim=min(paneUV,1.-paneUV);
   float edge=1.-smoothstep(.0,.012,min(rim.x,rim.y));
   float fres=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
   diffuseColor.a+=.4*fres+.22*edge;
   outgoingLight+=vec3(.16,.23,.27)*edge;
   #include <opaque_fragment>`)
 }
 const glass=batch(s,pane,900,new T.PlaneGeometry())
 stain.renderOrder=2
 const pool=[]
 function prop(item){
  const a=group(s),m=0x293941
  if(item==='cone'){tube(a,0xda571b,0,0,0,.24,.68,'y',12,.04);box(a,0x151b21,0,-.31,0,.56,.05,.56);tube(a,0xe5dfd0,0,.06,0,.15,.11)}
  if(item==='bin'){box(a,0x263e38,0,0,0,.82,1.08,.87);box(a,0x171e20,0,.5,0,.89,.12,.91)}
  if(item==='sign'){tube(a,m,0,0,0,.05,2.1);box(a,0xb7bdc1,0,.77,0,.58,.67,.06);tube(a,0xca381e,0,.77,0,.24,.073,'z');box(a,0xffffff,0,.77,0,.32,.08,.08)}
  if(item==='bench')for(let k of [-1,1]){
   box(a,m,0,-.22,.69*k,.51,.5,.09)
   box(a,0x795948,k*.168,0,0,.3,.11,1.77)
   box(a,0x795948,.31,.31+.115*k,0,.08,.17,1.77)
  }
  bake(a);return a
 }
 return (g,c)=>{
  for(let a of [stain,rock,splash,glass])a.reset()
  g.props.forEach((p,i)=>{
   const a=pool[i]??=prop(p.item)
   a.visible=Math.hypot(p.x-c.position.x,p.z-c.position.z)<84
   a.position.set(p.x,p.y,p.z)
   if(p.rot)a.quaternion.copy(p.rot);else a.rotation.set(p.angle||0,0,0)
  })
  for(let p of g.paving){
   const e=p.rot?new T.Euler().setFromQuaternion(new T.Quaternion().copy(p.rot)):new T.Euler(p.angle,0,0)
   rock.put(p.x,p.y,p.z,...p.dim,e.x,e.y,e.z)
  }
  for(let b of g.city)for(let p of b.parts)if(p.broken&&!p.loose){
   glass.put(b.side*15.93,p.y,p.z,3.54,2.46,1,0,-b.side*Math.PI/2)
   for(let j=0;j<20;j++){
    const t=(g.t-p.broken)/60; if(t>1.3)continue
    splash.put((15.56-t*(j%5))*b.side,Math.max(.22,p.y+Math.cos(j*11)*1.13-4.9*t*t),p.z+1.63*Math.sin(j*3),.02,.07,.08,j+t*7)
   }
  }
  for(let b of g.impacts)if(b.ground){
   stain.put(b.x,b.y+.021,b.z,8,8,1,-Math.PI/2,0,b.t)
   const t=(g.t-b.t)/60
   if(t>1.8)continue
   const rand=rng(g.particleSeed+b.t)
   for(let j=0;j<280;j++){
    const a=rand()*6.28,d=t*(3+rand()*9),v=rand()*8
    if(v*t>4.905*t*t)splash.put(b.x+d*Math.cos(a),b.y+v*t-4.905*t*t,b.z+d*Math.sin(a),.018,.092,.017,.8,a)
   }
  }
 }
}
