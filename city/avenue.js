import * as T from 'three'
import {box,tube,group,bake,mat,glow,decal,rng,shape} from '../cinematic/kit.js'
export function avenue(s){
 const a=group(s),r=rng(1899),iron=mat(0x252931),bulb=glow(0xbde9ff)
 const leaves=[0x243b2c,0x405039,0x192f27].map(c=>mat(c)),crown=new T.DodecahedronGeometry(1,0)
 const line=decal('  17    /    MUSEUM    ','#10304b','#b9efff')
 for(let k of [-1,1]){
  for(let m of [-1,1])box(a,iron,k*10.66,.008,m*107,.41,.012,185)
  for(let z=-173;z<187;z+=26){
   if(Math.abs(z)<17)continue
   const x=k*7.37
   tube(a,iron,x,.009,z,.564,.015,'y',28)
   for(let j=-4;j<=4;j++)box(a,0x52545a,x,.018,z+j*.106,.96-.032*j*j,.01,.028)
   for(let j=0;j<12;j++)box(a,0x080c10,k*10.69,.019,z-.44+j*.086,.395,.012,.05)
   const tree=group(a,k*12.69,0,z+4)
   box(tree,0x151f25,0,.33,0,1.42,.51,1.42)
   tube(tree,0x342c28,0,2,0,.121,3.8,'y',8,.2)
   for(let i=0;i<9;i++){
    const u=r()*6.28,dx=Math.sin(u),dz=Math.cos(u)
    tube(tree,0x372d25,dx*.54,3.49,dz*.54,.047,1.95,'y',6).rotation.set(dz*.71,0,-dx*.71)
    const b=shape(tree,crown,leaves[i%3],dx,4.52+r()*1.8,dz)
    b.scale.set(.74+r()*.67,1+r(),.92);b.rotation.set(r(),u,r())
   }
   if((z+173)%78===0){
    const stop=group(a,13.07*k,0,z-4)
    for(let dz of [-2,2])box(stop,iron,.72*k,1.62,dz,.12,3,.12)
    box(stop,iron,0,3.07,0,2.14,.19,4.73)
    box(stop,bulb,0,2.96,0,1.32,.05,4.23)
    box(stop,line,-k,2.85,0,.1,.48,4.39)
    box(stop,0x334650,k*.74,1.69,0,.06,2.46,4)
    box(stop,0x60534b,0,.61,0,.66,.16,3.94)
   }
  }
 }
 // Branching seams and patches are generated once; no runtime texture requests.
 const cv=document.createElement('canvas');cv.width=cv.height=1024
 const d=cv.getContext('2d')
 for(let j=0;j<58;j++){
  const x=r()*1024,y=r()*1024
  d.beginPath();d.moveTo(x,y)
  for(let l=0;l<14;l++)d.lineTo(x+l*6+r()*7,y+l*4+r()*17)
  d.strokeStyle='#09090cd4';d.lineWidth=1+2*r();d.stroke()
  d.fillStyle=j%3?'#1318193c':'#53396539';d.beginPath();d.ellipse(x,y,7+r()*40,4+r()*17,r()*3,0,6.29);d.fill()
 }
 const stain=new T.CanvasTexture(cv);stain.wrapT=T.RepeatWrapping;stain.repeat.y=16
 const road=shape(s,new T.PlaneGeometry(21,400),new T.MeshBasicMaterial({map:stain,transparent:true,opacity:.67,depthWrite:false}),0,.003,0)
 road.rotation.x=-Math.PI/2
 for(const child of [...a.children])if(child.isGroup){child.updateMatrixWorld(true);for(let part of [...child.children])a.attach(part);a.remove(child)}
 bake(a)
 return road
}
