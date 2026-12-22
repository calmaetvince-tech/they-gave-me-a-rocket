import {group,bake,box,tube,mat,glow,maps} from '../../cinematic/kit.js'
export function plantDeck(parent,b,i,brick=false){
 const roof=group(parent),fine=group(roof),strobe=glow(0xff1606),lamp=glow(0xffc882)
 const top=b.parts.filter(p=>p.f===b.floors-1)
 const cx=top.reduce((a,p)=>a+p.X,0)/top.length,cz=top.reduce((a,p)=>a+p.Z,0)/top.length
 const anchor=top.reduce((a,p)=>Math.hypot(p.X-cx,p.Z-cz)<Math.hypot(a.X-cx,a.Z-cz)?p:a)
 const edge=b.parts.some(p=>p.f===b.floors-1&&Math.abs(p.X)===18)?11.7:9.6
 const height=edge===11.7?19.65:17.65
 const metal=mat(0x8997a4,{map:maps.metal.map}),iron=0x293449
 const deck=mat(0x929caf,{map:maps.cement.map,normalMap:maps.cement.normalMap})
 box(roof,deck,0,.08,0,edge*2,.18,height*2)
 for(let sign of [-1,1]){
 box(roof,iron,edge*sign,.6,0,.29,1.14,height*2)
 box(roof,iron,0,.6,height*sign,edge*2,1.14,.29)
 for(let k=-15;k<16;k+=5){
 box(fine,0x646978,sign*(edge-.6),1.31,k,.045,1.27,.045)
 box(fine,lamp,sign*(edge-.3),1.13,k,.41,.13,.51)
 }
 box(fine,0x7d8086,sign*(edge-.6),1.94,0,.07,.07,32)
 for(let t of [-1,1])tube(roof,strobe,sign*edge,1.43,t*height,.19,.53)
 }
 box(roof,0x475161,1,2.1,8,7.3,4,8)
 box(roof,metal,1,4.24,8,7.7,.34,8.4)
 box(fine,0x18202d,1,1.59,3.96,1.84,2.9,.15)
 box(fine,lamp,1,3.27,3.79,1.66,.15,.25)
 for(let k=0;k<8;k++)box(fine,iron,4.7,1.8+k*.195,8,.27,.12,6)
 for(let k=0;k<4;k++){
 let x=k%2?5:-5,z=k<2?-12:-4
 box(roof,0x151d27,x,.46,z,5.6,.6,5.8)
 box(roof,0x687382,x,1.43,z,5.37,1.6,5.48)
 for(let sign of [-1,1]){
 for(let l=0;l<9;l++)box(fine,0x192331,x+sign*2.7,.88+.14*l,z,.11,.08,4.93)
 for(let l of [-1,1]){
 let a=x+sign*1.25,w=z+l*1.28
 tube(roof,iron,a,2.29,w,1.113,.18,'y',18)
 tube(fine,0x0d1523,a,2.4,w,1.01,.07,'y',18)
 for(let j=0;j<4;j++)box(fine,0x48515b,a,2.46,w,1.87,.072,.237).rotation.y=j*.785
 tube(fine,0x878d94,a,2.49,w,.21,.17)
 for(let j=-4;j<=4;j++)box(fine,0x73808b,a+.18*j,2.57,w,.022,.04,2*Math.sqrt(1-.032*j*j))
 }
 }
 }
 for(let k=0;k<5;k++){
 tube(fine,k%2?metal:0x8993a2,.4*k-1.6,.78,-6,.168,19,'z')
 for(let j=0;j<10;j++)tube(fine,iron,.4*k-1.6,.78,3-j*2,.196,.1,'z')
 }
 for(let k=0;k<3;k++){
 let x=-1.52+k*2.24,h=k===1?10:5.8
 tube(roof,0x626e80,x,4.4+h/2,8,.113,h)
 for(let j=0;j<3;j++){
 box(fine,iron,x,4.62+h-j*.92,8,2.23,.077,.065)
 box(fine,0x808594,x-.89,4.33+h-j*.92,8,.22,.78,.16)
 }
 tube(roof,strobe,x,4.52+h,8,.19,.32)
 }
 if(brick){
 let x=-5,z=13
 for(let side of [-2,2])for(let q of [-2,2])box(roof,iron,x+side,2,z+q,.22,4,.22)
 tube(roof,0x744831,x,5.2,z,3.32,4.8,'y',22)
 for(let k=0;k<5;k++)tube(roof,iron,x,3+k,z,3.38,.085,'y',22)
 tube(roof,0x293237,x,8.3,z,.06,1.65,'y',22,3.51)
 }
 bake(fine);bake(roof)
 const index=b.parts.indexOf(anchor)
 return (b,c,t)=>{
 let a=b.parts[index],d=c.position.distanceTo(roof.position)
 roof.visible=!a.sleep&&a.y>2&&d<274
 roof.scale.y=a.loose?Math.max(.06,Math.min(1,(a.y-2)/11)):1
 roof.position.set(cx+a.x-a.X,a.y+2,cz+a.z-a.Z)
 roof.rotation.z=(a.angle||0)*.32
 if(i===0){
 let q=b.anchor
 roof.visible=d<274
 roof.position.set(cx+a.x-a.X,q?.slab??b.floors*b.h,cz+a.z-a.Z)
 const crush=Math.min(1,Math.max(0,(t-(b.settled||Infinity))/41))
 roof.rotation.z=(q?.roll||0)*.62+crush*.07
 roof.rotation.x=-crush*.043
 roof.scale.y=1-crush*.73
 }
 fine.visible=d<85
 strobe.color.set((t+i*6)%86<18?0xff270d:0x501512)
 }
}
