import {charcoal} from "./breach16.js"
import {gravel,fractured} from '../city/fracture.js'
import * as T from 'three'
import {batch,mat,glow,maps} from '../cinematic/kit.js'
import {clamp} from './structure.js'

// Geometry is kept after sleep. All offsets are functions of the replay seed.
export function structureView(s){
 let layers=[]
 function make(m,n=3500,geo){const b=batch(s,m,n,geo);layers.push(b);return b}
 const slab=[0xc6c2bb,0xaaa79f,0x888781].map((col,i)=>make(gravel(col),3500,fractured(i+62)))
 const chalk=make(new T.MeshStandardMaterial({color:0xbab5ad,map:maps.cement.map,roughness:1,metalness:0,envMapIntensity:0})),rod=make(mat(0x4a4640),8000)
 const steel=make(mat(0x696761,{shininess:5,specular:0x161616}),7200)
 const black=make(mat(0x3e3a34)),wood=make(mat(0x655a4e))
 const pane=make(mat(0x6b6964,{specular:0x141414,shininess:3}))
 const glass=make(glow(0xb1deff),9000,new T.TetrahedronGeometry())
 const glint=make(glow(0xffefcf),4000,new T.TetrahedronGeometry())
 const paperMat=mat(0xe5e2ca);paperMat.side=T.DoubleSide
 const pages=make(paperMat,5000,new T.PlaneGeometry())
 const chips=make(mat(0x949696,{map:maps.cement.map}),7500,new T.DodecahedronGeometry(1,0))
 const led=make(glow(0xffdea6)),joint=make(mat(0x5c5148))
 for(const layer of [glass,glint,pages,chips,black,wood,steel,pane,led])layer.userData.loose=true
 for(const a of [slab[0],slab[1],slab[2],chalk,rod,steel,black,wood,pane,chips,joint])a.userData.debris=true
 for(const layer of [...slab,chalk,rod,steel,pane,chips,joint,black,wood])layer.material=charcoal(layer.material,slab.includes(layer)||layer===chalk||layer===chips)
 // Standing columns are in the unlit interior; only the exposed stack
 // receives the brighter diffuse light of the street.
 const supportMats=[chalk,slab[0]].map(layer=>({
  layer,stack:layer.material,inside:charcoal(mat(0x646464,{shininess:2}))
 }))
 const e=new T.Euler(),quat=new T.Quaternion(),v=new T.Vector3(),v2=new T.Vector3()
 function rodBetween(layer,a,b,r){
  v.subVectors(b,a)
  const l=v.length()
  if(l<.01)return
  e.setFromQuaternion(quat.setFromUnitVectors(up,v.normalize()))
  layer.put((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,l+.025,r,e.x,e.y,e.z)
 }
 const up=new T.Vector3(0,1,0),bottom=new T.Vector3(),knee=new T.Vector3(),head=new T.Vector3()
 function supports(b){
  const t=b.age||0
  for(let f=0;f<b.floors;f++){
   for(let j=0;j<4;j++)for(let k=0;k<6;k++){
    const sx=16.48+j*7.66,sz=b.z-19.35+k*7.74
    let idx=Math.round(j*5/3)*10+Math.round(k*9/5)
    let a=b.sections?.[f][idx],p=a?.p
    let prev=b.sections?.[f-1]?.[idx]
    let base=f?prev?.slab??f*b.h:.17,roof=a?.slab??(f+1)*b.h
    if(!b.fall&&b.scars?.some(h=>Math.hypot(sx-h.x,sz-h.z)<3.25&&base<h.y+1.17&&roof>h.y-1.04))continue
    const r=a?.skew??Math.sin(idx*3+f)*.35
    const breakAt=f===0?.8:(a?.hit||100)+.78
    const snap=clamp((t-breakAt)*2.8)
    const buck=a?.bow||0
    const side=(j<2?-1:1)
    if(f>0&&roof-base<.56&&j>0&&j<3&&k>0&&k<5)continue
    let dx=p?p.x-p.X:0,dz=p?p.z-p.Z:0
    let stump=f===0&&((k+j)%3===1||j===3)
    bottom.set(sx+dx,base,sz+dz)
    knee.set(sx+dx+side*buck*(1.36+r*.59),base+Math.max(.21,(roof-base)*(.49+r*.13)),sz+dz+(r+.51)*buck*1.18)
    head.set(sx+dx,roof,sz+dz)
    if(stump&&t>0){
     bottom.set(sx-3.52*clamp(t/2)*(j===0),.13,sz+clamp(t/2)*(k===5?3.11:k===0?-3:0))
     knee.copy(bottom).add(v2.set(side*(.21+buck*.35),1.87,r*.4))
     head.copy(bottom).add(v2.set(.25*r,Math.max(roof,2.88+r),.45*r))
    }
    const width=.68+r*.115
    rodBetween(chalk,bottom,knee,width)
    if(snap>0){
     for(let i=0;i<3;i++){
      let m=knee.clone().add(v2.set(i*.13-.14,0,.13*(i%2)))
      rodBetween(rod,m,m.clone().add(v2.set((r+i*.22)*snap,.38+snap*.4,side*.26*snap)),.032)
     }
     knee.x+=side*snap*(.54+r);knee.z+=r*snap
     knee.y-=snap*.23
    }
    rodBetween(slab[0],knee,head,width*.97)
    if(f<2||buck>.1)joint.put(knee.x,knee.y,knee.z,width*1.05,.15,width*1.05,0,r,.12*buck)
   }
  }
 }
 function panels(p){
  let x=p.x,y=p.y,z=p.z,r=p.r
  if(p.rot)quat.copy(p.rot)
  else quat.setFromEuler(e.set(p.angle||0,r,p.angle||0))
  function piece(m,u,vv,w,sx,sy,sz,bend=0){
   v.set(u,vv,w).applyQuaternion(quat)
   e.setFromQuaternion(quat)
   m.put(x+v.x,y+v.y,z+v.z,sx,sy,sz,e.x,e.y,e.z+bend)
  }
  if(p.kind==='panel'){
   if(p.sleep){
    // The settled glazing has shattered into irregular fragments with embedded aggregate.
    for(let i=0;i<4;i++){
     const u=(i%2?1:-1)*(.72+r*.15),vv=(i<2?-1:1)*(.57+r*.21),width=.22+1.91*((r+i*.37)%1)**2,height=.22+1.26*((r+i*.61)%1)**2,thick=.11+.59*((r+i*.43)%1)**2
     if(p.nx)piece(slab[i%3],0,vv,u,thick,height,width,(r-.5)*.24)
     else piece(slab[i%3],u,vv,0,width,height,thick,(r-.5)*.24)
    }
    if(r>.43){if(p.nx)piece(rod,.09,0,0,.045,.045,2.4,.15*r);else piece(rod,0,0,.09,2.4,.045,.045,-.15*r)}
    return
   }
   const frameMat=p.sleep?black:steel,panelMat=p.sleep?slab[1]:pane
   const cracked=p.contact||p.sleep||r<.6
   function bar(m,u,v,w,a,h,d,twist=0){if(p.nx)piece(m,w,v,u,d,h,a,twist);else piece(m,u,v,w,a,h,d,twist)}
   for(let i of [-1,1]){
    bar(frameMat,1.836*i,0,0,.091,3.16,.172,i*.041*r)
    bar(black,0,i*1.524,0,3.84,.12,.19,.035*i)
    bar(frameMat,0,i*.77,(1-r)*.098,.07,1.62,.116,.14*i)
   }
   bar(black,0,-1.329,0,3.59,.37,.135)
   bar(panelMat,-.92,.1,0,1.72,2.61,.062)
   if(!cracked)bar(panelMat,.91,.1,0,1.71,2.61,.062)
   else bar(panelMat,1.34,.88,.04,.86,.92,.07,.17)
  }else if(p.kind==='desk'){
   piece(wood,0,.32,0,1.62,.1,.79)
   for(let i of [-1,1])piece(black,i*.71,-.05,0,.078,.68,.72)
   piece(black,.1,.53,0,.53,.32,.065)
  }else if(p.kind==='lamp'){
   piece(steel,0,0,0,1.32,.081,.33);piece(p.sleep?chalk:led,0,-.055,0,1.24,.037,.27)
  }else{
   piece(black,0,0,0,.55,.13,.61);piece(black,0,.31,-.27,.55,.61,.09)
   piece(steel,0,-.19,0,.09,.43,.09);piece(steel,0,-.41,0,.57,.07,.18)
  }
 }
 return (g,c)=>{
  layers.forEach(a=>a.reset())
  const b=g.city[0]
  if(!b.hit)return
  for(const entry of supportMats)entry.layer.material=b.fall?entry.stack:entry.inside
  supports(b)
  if(b.frame)for(let a of b.frame){
   let {p,skew,crack,edge,roll,r}=a
   if(p.erased||p.loose&&!p.deck)continue
   let y=a.slab-.15,x=p.x,z=p.z
   const gap=a.landed?.26:.03
   slab[Math.floor(r*3)].put(x,y,z,4-gap+.08*skew,.31+skew*.068,4-gap,crack*.031,skew*gap*.44,roll)
   if(a.sheet&&edge){
   let u=clamp((g.t-a.sheet.born)/108)
   for(let j=0;j<5;j++){
    let dir=p.X===18?-1:p.X===38?1:0,nz=dir?0:Math.sign(p.Z-b.z)
    let spread=1.42+(.48+skew)*u*(j+2)*1.61,scale=.13+.33*((j*.287+r)%1)
    let height=Math.max(.15+scale*(1+skew),a.sheet.y-(g.t-a.sheet.born)*.04)
    chips.put(x+dir*spread-1.6+j*.71,height,z+nz*spread+crack*3+j*.31,scale*1.35,scale*.69,scale*1.36,r+j*u,u+j,skew*6)
   }
   }
   if(!edge||!a.sheet)continue
   let nx=p.X===18?-1:p.X===38?1:0,nz=nx?0:Math.sign(p.Z-b.z)
   for(let i=-1;i<=1;i++){
    let u=i*1.09+skew*.44,l=1.28+skew*.57
    rod.put(x+nx*2.21+nz*u,y+.034,z+nz*2.21+nx*u,.042,.041,l,crack*.44,nx*1.571+skew*.19,roll)
    if(i===1)chalk.put(x+nx*2,y+.023,z+nz*2,.76,.35,.64,crack,.25,skew)
   }
  }
  for(const p of g.extra)if(!p.erased)panels(p)
  for(const burst of g.fractures){
   const {x,y,z,t,r,nx,nz,paper}=burst,a=(g.t-t)/60
   if(a>10)continue
   for(let j=0;j<(paper?14:23);j++){
    const u=(r*9.38+j*.618)%1,w=(j*.351+r*5.61)%1,h=(r*13.8+j*.736)%1
    let time=a*(paper?.53:1)
    const py=y+u*3-1.42+time*(w*4.8-1)-4.905*time*time
    if(py<.046)continue
    const dx=(3.19+u*4.7)*time, dz=(w-.5)*(3+time*5),m=h*19+a*(3+u*4)
    const px=x+nx*dx+nz*dz+(paper?Math.sin(m)*.65:0),pz=z+nz*dx+nx*dz
    if(paper)pages.put(px,py,pz,.213,.296,1,m,w+m*.74,u*6.28+a)
    else (Math.sin(m*2)>.83?glint:glass).put(px,py,pz,.031+.066*w,.07+.143*u,.013,m,w*8,m*.8)
   }
  }
 }
}
