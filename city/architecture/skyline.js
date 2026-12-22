import * as T from 'three'
import {box,rng,tube,glow} from '../../cinematic/kit.js'
export function skyline(parent){
 const R=rng(411)
 const glass=Array.from({length:5},(_,j)=>{
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=1024
  let d=canvas.getContext('2d')
  d.fillStyle=['#0c1520','#0f1721','#16202a'][j%3];d.fillRect(0,0,384,1024)
  for(let row=0;row<32+j*4;row++){
   if(R()<.31)continue
   const quality=R()**2,step=1024/(32+j*4)
   for(let x=0;x<380;){
    const w=10+6*(j%3)+Math.floor(R()*4)*9
    d.fillStyle=R()<quality*.73?(R()<.53?'#9c8b73':'#557487'):'#142330'
    d.fillRect(x,row*step,w-3,step*(.27+.38*R()))
    d.fillStyle='#18212e';for(let t=x+9;t<x+w;t+=10)d.fillRect(t,row*step,1,step*.74)
    x+=w
   }
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  return new T.MeshBasicMaterial({map})
 })
 const beacon=glow(0xf52c19)
 for(let i=0;i<110;i++){
  let h=24+R()*147,x=R()*370-185,z=R()*440-220
  if(Math.abs(x)<53&&Math.abs(z)<205)continue
  let w=12+R()*18
  box(parent,glass[i%5],x,h/2,z,w,h,13)
  if(i%3===0){
   box(parent,0x101c27,x,h+3,z,w*.68,6,9)
   tube(parent,0x1b2537,x,h+11,z,.16,10);box(parent,beacon,x,h+16,z,.57,.52,.52)
  }
 }
}
