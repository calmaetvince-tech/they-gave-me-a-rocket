export function towers(){
 let list=[]
 for(let side of [1,-1])for(let [i,z] of [-36,36,-84,84,-132,132,-180].entries()){
 let floors=[16,26,34,11,37,21,29][(i+(side<0?3:0))%7]
 let h=list.length===0?3.5:4,b={h,side,z,floors,parts:[],hit:0,fall:0}
 for(let f=0;f<floors;f++)for(let j=0;j<6;j++)for(let k=0;k<10;k++){
 if(f>floors*.72&&i%3===1&&(j===0||k===9)||i%3===2&&k<3&&j>=4)continue
 let x=side*(18+j*4),y=(f+.5)*h,w=z-18+k*4
 b.parts.push({x,y,z:w,X:x,Y:y,Z:w,f})
 }
 list.push(b)
 }
 return list
}
export function inside(b,x,z,r=0){return !b.gone&&x*b.side>=16-r&&x*b.side<=40+r&&Math.abs(z-b.z)<20+r}
export function blocked(g,x,z){
 return Math.abs(z)>199||Math.abs(x)>95||g.city.some(b=>inside(b,x,z,.45))||g.cars.some(c=>Math.abs(x-c.x)<1.4&&Math.abs(z-c.z)<2.7)||g.level>=3&&Math.abs(Math.abs(z)-12)<1&&Math.abs(x)<8
}
