import * as T from 'three'
import {group,bake,box,mat,glow,batch} from '../../cinematic/kit.js'
import {curtain} from './glazing.js'
import {lobby,officeBay,label} from './office.js'
import {plantDeck} from './roof.js'

export function exchange(s){
 const m=curtain(),glass=batch(s,m,12000,new T.PlaneGeometry())
 const exchangeGlass=batch(s,m,1800,glass.geometry)
 glass.userData.staticFacade=true
 const edge=batch(s,mat(0x455664),16000),belt=batch(s,mat(0x152637),9000)
 const cove=batch(s,glow(0xf6c77e),2200)
 let data={}
 function build(b,i){
 let base=group(s,16*b.side,0,b.z);base.rotation.y=-b.side*Math.PI/2
 let door=lobby(base,i)
 base.scale.y=b.h/4;door.scale.y/=base.scale.y;door.position.y/=base.scale.y
 let rooms=new Map()
 let faces=new Map(),cells=new Set(b.parts.map(p=>[p.X,p.Y,p.Z].join()))
 let frontRoom=0
 for(let [index,p] of b.parts.entries()){
  let sides=[]
  for(let [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]])if(!cells.has([p.X+dx*4,p.Y,p.Z+dz*4].join()))sides.push([dx,dz,Math.atan2(dx,dz)])
  faces.set(index,sides)
  if(i===0&&p.X===18&&p.f>=2&&p.f<=6&&Math.abs(p.Z-b.z)<16){
   let a=group(s,16,p.Y-b.h/2,p.Z);a.scale.y=b.h/4;a.rotation.y=-Math.PI/2
   rooms.set(index,officeBay(a,frontRoom++))
  }
 }
 let crest=group(s,28*b.side,b.floors*b.h-2,b.z+20.1)
 label(crest,'A U R E L',0,0,0,10.8,1.98,'#ffeac9','#122434','bold 71px Arial')
 return {base,door,rooms,faces,crest,roof:plantDeck(s,b,i)}
 }
 function begin(g){
 for(let f of [glass,exchangeGlass,edge,belt,cove])f.reset()
 let b=g.blast,q=g.cars[0]
 m.uniforms.blast.value.set(b?.x||0,b?.y||0,b?.z||0,b?Math.max(0,60-(g.t-b.t)*2):0)
 m.uniforms.siren.value.set(q?.x||0,2,q?.z||0,q&&!q.destroyed?(g.t%16>7?34:-34):0)
 }
 function update(b,i,g,c,dist){
 let d=data[i]??=build(b,i)
 d.roof(b,c,g.t)
 d.door.rotation.y=g.t*.009
 d.base.visible=(!b.hit||i===0)&&dist<105
 if(i===0){
 let blast=b.first?Math.min(1,(g.t-b.first)/26):0
 let buckle=Math.min(1,(b.age||0)/1.92)
 d.base.scale.y=.875*(1-blast*.91-buckle*.064)
 d.base.rotation.order="YXZ";d.base.rotation.x=.026*blast+buckle*.05
 d.base.position.x=16-1.6*blast-buckle*.63
 }
 d.crest.visible=i===0
 if(i===0){let a=b.anchor;d.crest.position.set(28+(a?a.p.x-a.p.X:0),(a?.slab??56)-1.75,b.z+20.1+(a?a.p.z-a.p.Z:0));d.crest.rotation.z=a?.roll||0}
 for(let [index,a] of d.rooms){
 let p=b.parts[index],l=b.frame?.[index]
 a.position.set(p.x-2,p.y-b.h*.5,p.z)
 a.visible=(!p.loose||!!p.deck)&&!l?.sheet&&l?.power!==0&&c.position.distanceTo(a.position)<23
 }
 }
 function put(p,b,i,index,c,dist){
 const panel=i===0?exchangeGlass:glass
 let state=b.frame?.[index],h=b.h,off=state?.power===0
 let d=data[i],sides=d.faces.get(index),real=d.rooms.get(index)?.visible
 for(let [dx,dz,rot] of sides){
 let x=p.x+dx*2,z=p.z+dz*2,y=p.y,front=dx===-b.side
 if(front&&p.f<2&&d.base.visible&&!b.hit)continue
 if(!real||!front)panel.put(x,y,z,4,h,(off?.5:1)+p.f*.002,0,rot)
 if(dist>100)continue
 let a=x+dx*.078,w=z+dz*.078
 let rib=i===0&&p.f%4===0
 belt.put(a,y-h/2+.18,w,4,.38,.16,0,rot)
 edge.put(a+dz*1.98,y,w-dx*1.98,.11,h,.3,0,rot)
 edge.put(a,y,w,.058,h,.158,0,rot)
 if(rib&&!off) cove.put(a+dx*.093,y-h/2+.35,w+dz*.093,3.98,.042,.032,0,rot)
 if((front&&Math.abs(z-b.z)>17||dz!==0&&Math.abs(x)===18)&&i===0&&!off)
 cove.put(a+dx*.164,y,w+dz*.164,.078,h,.08,0,rot)
 if(dist<54)edge.put(a,y+1.08,w,4,.049,.103,0,rot)
 }
 }
 return {begin,update,put}
}
