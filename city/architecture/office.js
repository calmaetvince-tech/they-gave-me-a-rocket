import * as T from 'three'
import {group,bake,box,tube,oval,mat,glow,pbr,decal,maps,rng} from '../../cinematic/kit.js'
const graphite=0x202935,brass=0xb48b56
export function label(a,text,x,y,z,w,h,fg='#ffe6ad',bg='#121f29',font){
 let m=decal(text,bg,fg,font)
 let p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);a.add(p);return p
}
export function plant(a,x,y,z,k=1){
 tube(a,0x676059,x,y+.31*k,z,.32*k,.61*k,'y',10,.21*k)
 for(let i=0;i<13;i++){
 let t=i*2.39
 oval(a,i%2?0x385b43:0x27463b,x+.25*k*Math.sin(t),y+k*(.8+i*.055),z+.25*k*Math.cos(t),.077*k,.39*k,.107*k).rotation.set(Math.sin(t),t,Math.cos(t))
 }
}
export function glass(){
 return pbr(0x739ab9,{transparent:true,opacity:.085,roughness:.17,metalness:.64,depthWrite:false,envMapIntensity:1.04,side:T.DoubleSide})
}
export function lobby(a,i){
 let gold=glow(0xffcc82),wood=mat(0x9e6643,{map:maps.brick.map}),pane=glass(),polished=pbr(0x474747)
 box(a,polished,0,.03,-1,40,.35,9)
 box(a,0x22272b,0,7.88,-1,40,.24,7)
 box(a,wood,0,3.98,-4.5,40,8,.35)
 for(let i=-19;i<=19;i+=.4)box(a,0x6a4836,i,3.9,-4.24,.059,7.6,.18)
 for(let x=-20;x<=20;x+=2){
 box(a,graphite,x,4,0,.11,8,.22)
 if(Math.abs(x+1)>2)box(a,pane,x+1,4,0,1.94,7.64,.032)
 if(x%4===0){
 box(a,0x54616e,x,4,-2.36,.56,7.85,.61)
 box(a,gold,x,4,-2,.07,7.45,.07)
 }
 box(a,gold,x,7.7,-2.25,.062,.05,4.31)
 }
 for(let y of [3.7,5.84,7.8])box(a,graphite,0,y,.04,40,.123,.16)
 for(let side of [-1,1]){
 for(let k=0;k<3;k++){
 let x=side*(8+k*4)
 box(a,0x865637,x,.62,-2.4,2.52,.47,.86,.09)
 box(a,0x574034,x,1,-2.73,2.52,.73,.23,.09)
 tube(a,graphite,x,5.82,-1.8,.025,3.8)
 oval(a,gold,x,3.97,-1.8,.25,.25,.25)
 }
 plant(a,side*5,.22,-1.4,1.45)
 plant(a,side*17.9,.22,-2,1.64)
 box(a,brass,side*2.12,2,0,.19,4,.37)
 }
 box(a,0x5d493c,0,.78,-3.22,7,1.28,1)
 box(a,gold,0,1.42,-3.22,7.15,.058,1)
 for(let j=0;j<4;j++)box(a,0x474744,0,.12-j*.05,2+j*.45,12,.17,.62)
 box(a,graphite,0,4.24,1.29,13,.4,3.73)
 box(a,brass,0,4.26,3.19,13,.47,.03)
 box(a,gold,0,4.03,3.18,13,.053,.054)
 for(let j=-6;j<=6;j++)box(a,gold,j,4,1.58,.078,.044,2.81)
 label(a,['A U R E L   /   E X C H A N G E','','','P A L L A D E','W E S T   /   H A R B O R','','S I X T E E N','','A L D E N   &   C O','','','C I V I C    H A L L','B A Y   /   4 2'][i],0,4.65,3.2,12.4,.86,'#fff6d0','#142333','600 62px Arial')
 tube(a,brass,0,2.50,.26,1.68,.22,'y',44)
 tube(a,gold,0,2.37,.26,1.64,.054,'y',44)
 let door=group(a,0,1.27,.26);door.scale.y=2.1/3.21
 tube(door,brass,0,0,0,.087,3.3)
 for(let j=0;j<3;j++){
 let q=group(door);q.rotation.y=j*2.094
 box(q,pane,.79,0,0,1.52,3.21,.04)
 box(q,brass,1.54,0,0,.048,3.22,.048)
 for(let y of [-1.57,-.55,1.57])box(q,brass,.79,y,0,1.5,.053,.053)
 }
 bake(a)
 return door
}
// A solid, furnished 4 m office bay. It occupies the footprint of one intact cell.
export function officeBay(a,id){
 let R=rng(1134+id*57),lit=id%5!==1
 let light=glow(lit?(id%3?0xffdfa6:0xbfe5ff):0x243b51)
 let walls=mat(lit?(id%3?0xa78a69:0x738a99):0x172b38)
 let tint=mat(lit?0x47372f:0x111823)
 box(a,tint,0,.12,-2,4,.24,4)
 box(a,walls,0,2,-3.96,4,3.7,.06)
 box(a,mat(lit?0x726552:0x121e2c),0,3.78,-2,4,.22,4)
 box(a,tint,-1.985,2,-2,.03,3.9,4)
 for(let j=-1.85;j<2;j+=.55)box(a,0x2d3536,j,3.65,-2,.019,.027,4)
 for(let j of [-.98,.98])box(a,light,j,3.61,-2,.19,.042,2.92)
 for(let j=0;j<3;j++){
 box(a,graphite,-1.65,1.5,-3.5,.093,2.5,.7)
 box(a,0x755039,-.94,.76+.72*j,-3.5,1.6,.061,.67)
 for(let k=0;k<8;k++)box(a,k%3?0x3f4a50:0x986837,-1.52+k*.164,1+.72*j,-3.41,.135,.44,.38)
 }
 box(a,0x162732,.84,2.25,-3.87,1.27,.91,.05)
 box(a,light,.84,2.25,-3.82,1.12,.76,.04)
 box(a,0x284053,.76,2.25,-3.76,.87,.55,.048)
 box(a,0x9c7550,0,1.03,-1.73,2.72,.085,1.02)
 for(let k of [-1,1]){
 box(a,graphite,k*1.21,.64,-1.74,.073,.87,.87)
 box(a,graphite,k*.49,1.28,-1.98,.054,.4,.065)
 box(a,0x141d2a,k*.49,1.57,-1.95,.94,.55,.069)
 box(a,glow(lit?0x6796aa:0x182634),k*.49,1.57,-1.91,.86,.47,.014)
 for(let l=0;l<4;l++)box(a,glow(lit?0xaadcff:0x151821),k*.49-.13,1.43+l*.08,-1.89,.39*R()+.12,.02,.004)
 }
 let cx=R()-.5
 box(a,graphite,cx,1.19,-.76,.64,.92,.116,.052)
 box(a,graphite,cx,.79,-1.06,.64,.107,.63,.04)
 tube(a,graphite,cx,.52,-1,.064,.48)
 for(let k of [-1,1])box(a,graphite,cx,.32,-1,.79,.06,.04).rotation.y=k*.78
 if(id%3===0)plant(a,1.58,.2,-1,.79)
 let n=Math.floor(R()**2*24)
 for(let k=0;k<n;k++)box(a,0xb6b5aa,0,3.5-k*.086,-.14,3.88,.059,.054)
 box(a,glass(),0,1.99,0,3.98,3.95,.026)
 return bake(a)
}
