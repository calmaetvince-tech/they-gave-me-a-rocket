import * as T from 'three'
import {group,bake,box,tube,mat,maps,shape} from '../../cinematic/kit.js'
function stair(a,level){
 const steel=0x202632
 for(let j=0;j<10;j++)box(a,steel,0,.16,.17+j*.154,6.1,.048,.095)
 for(let x of [-2.96,2.96]){
 box(a,steel,x,.09,.847,.105,.17,1.69)
 box(a,steel,x,-.5,.76,.072,1.85,.077).rotation.x=.87
 for(let j=0;j<7;j++)box(a,steel,x,.67,.23+j*.239,.042,1.08,.042)
 box(a,steel,x,1.23,.84,.065,.067,1.69)
 }
 for(let j=0;j<27;j++)box(a,steel,j*.22-2.86,.68,1.63,.036,1.06,.036)
 box(a,steel,0,1.23,1.63,6.1,.069,.069)
 for(let z of [.32,1.33]){
 box(a,steel,0,2.16,z,6.19,.115,.084).rotation.z=.703
 box(a,steel,0,3.07,z,6.18,.06,.06).rotation.z=.703
 }
 for(let j=0;j<18;j++){
 let x=j*.26-2.23,y=.26+j*.222
 box(a,steel,x,y,.81,.29,.05,1)
 if(j%2===0)box(a,steel,x,y+.51,1.34,.045,.93,.045)
 }
 if(level===1){
 for(let side of [-.36,.36])box(a,steel,side-1.6,-1.23,1.77,.066,4.36,.071)
 for(let i=0;i<13;i++)box(a,steel,-1.6,-3.3+i*.323,1.77,.75,.041,.046)
 }
 return bake(a)
}
export function escapes(s,b,i){
 let pieces=[]
 for(let f=1;f<Math.min(b.floors-1,10);f++){
  let a=group(s,16*b.side,f*4,b.z)
  a.rotation.y=-b.side*Math.PI/2
  stair(a,f)
  let p=b.parts.findIndex(p=>Math.abs(p.X)===18&&p.f===f&&p.Z===b.z+2)
  pieces.push([p,a])
 }
 let utilities=group(s,b.side*16,0,b.z)
 utilities.rotation.y=-b.side*Math.PI/2
 let oxidized=mat(0x926450,{map:maps.metal.map})
 for(let side of [-1,1]){
 for(let l=0;l<3;l++)tube(utilities,oxidized,side*(15.82+l*.216),16,.24,.073,32,'y',8)
 for(let h of [5,9,16,24,31]){
 box(utilities,0x444444,side*16,h,.22,.93,.086,.36)
 let curve=new T.CatmullRomCurve3([new T.Vector3(side*16,h,.41),new T.Vector3(side*11,h-1.18,.69),new T.Vector3(side*4,h+.54,.28)])
 shape(utilities,new T.TubeGeometry(curve,14,.034,5),0x11151e,0,0,0)
 }
 }
 bake(utilities)
 return (b,d)=>{
 for(let [ip,a] of pieces)a.visible=d<96&&!b.parts[ip]?.loose
 utilities.visible=d<83&&!b.fall&&!b.hit
 }
}
