import * as T from 'three'
import {group,bake,box,tube,mat,maps,glow,oval,rng} from '../../cinematic/kit.js'
import {glass,plant,label} from './office.js'

function neon(text,color,hand){
 const c=document.createElement('canvas');c.width=1024;c.height=180
 const d=c.getContext('2d')
 d.fillStyle='#0c131c';d.fillRect(0,0,c.width,c.height)
 d.font=hand?'italic bold 128px Georgia':'bold 96px Arial'
 d.textAlign='center';d.textBaseline='middle'
 d.lineWidth=3;d.strokeStyle=color;d.shadowColor=color;d.shadowBlur=18
 for(let j=0;j<4;j++)d.strokeText(text,512,94,953)
 d.lineWidth=2;d.strokeStyle='#ffffff';d.strokeText(text,512,94,953)
 d.fillStyle=color;d.fillRect(14,167,996,3)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}
function tag(a,x,y,z){
 let c=document.createElement('canvas');c.width=512;c.height=224
 let d=c.getContext('2d')
 d.translate(18,193);d.transform(1,-.12,-.29,1,0,0)
 d.font='italic 900 133px Arial';d.lineJoin='round'
 d.strokeStyle='#111627';d.lineWidth=19;d.strokeText('KOVA',0,0)
 d.lineWidth=8;d.strokeStyle='#de4f50';d.strokeText('KOVA',0,-9)
 d.fillStyle='#bbcdc5';d.fillText('KOVA',0,-12)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 let o=new T.Mesh(new T.PlaneGeometry(3.83,1.63),new T.MeshBasicMaterial({map:t,alphaTest:.5}))
 o.position.set(x,y,z);a.add(o)
}
const names=['RED    SIGNAL','Copperbird','N O R I   /   2 4','VANTA   AUDIO','BELL   &   ASH','Moonwell','FRAME    LAB','Basin Grill']
const shades=['#ff3357','#ff7a47','#46fbfa','#c569ff','#ffd97b','#eb3d60','#37d6ff','#ff8235']
function store(a,id){
 let R=rng(692+id)
 const ink=0x18202d,strip=glow(shades[id]),bar=id%2===1,lit=glow(bar?0xffbe6e:0xd9f8ff)
 box(a,ink,0,2,-3.85,7.99,4,.21)
 box(a,0x353639,0,.12,-1.92,8,.25,4)
 box(a,ink,0,3.54,-1.93,8,.19,4)
 for(let sign of [-1,1])box(a,0x33303c,3.954*sign,1.9,-1.93,.11,3.8,4)
 for(let i=0;i<4;i++){
 let x=i*1.72-2.6
 box(a,0x745744,x,1.4,-3.37,1.66,2.4,.51)
 for(let j=0;j<3;j++){
 box(a,ink,x,1+j*.53,-3.03,1.69,.062,.36)
 box(a,lit,x,1.02+j*.53,-3.11,1.6,.038,.16)
 for(let k=0;k<7;k++){
 let w=x-.69+k*.213
 box(a,[0xac5035,0xa88b5b,0x526848,0x405250][Math.floor(R()*4)],w,1.22+j*.53,-3.03,.139,.24+.11*R(),.135)
 }
 }
 tube(a,ink,x,2.95,-1.52,.012,.98)
 tube(a,lit,x,2.43,-1.52,.124,.23,'y',10,.238)
 if(bar){
 tube(a,0x9f7753,x,1.03,-1.17,.54,.08)
 tube(a,ink,x,.64,-1.17,.077,.82)
 for(let d of [-.67,.67]){
 tube(a,0x663333,x+d,.74,-1.17,.23,.09)
 tube(a,ink,x+d,.48,-1.17,.051,.51)
 }
 }else{
 box(a,0x4c4947,x,.71,-1,1.6,.94,.88)
 box(a,lit,x,1.19,-1,1.67,.034,.89)
 box(a,0x191c25,x,1.43,-1,1.04,.47,.29)
 }
 }
 for(let x=-4;x<=4;x+=1.6)box(a,ink,x,1.63,0,.074,3.22,.13)
 box(a,glass(),0,1.58,-.02,7.88,2.91,.042)
 box(a,ink,0,.354,0,8,.41,.19)
 box(a,strip,0,.61,.077,7.91,.029,.048)
 box(a,neon(names[id],shades[id],bar),0,3.45,.094,7.95,1.05,.27)
 if(id%3===0){
 for(let i=0;i<12;i++){
 let x=-3.6+i*.356
 box(a,i%2?0x8e3837:0xdbcda5,x,2.79,.65,.36,.078,1.37).rotation.x=.26
 }
 }
 if(id===4||id===0){
 for(let j=0;j<29;j++)box(a,0x4d565e,2.41,.2+.095*j,.179,3.05,.084,.085)
 tag(a,2.49,1.26,.24)
 }
 if(bar)label(a,'O P E N',-3.23,1.94,.09,1,.42,'#ff5773','#1c1720')
 return bake(a)
}
function hotel(a){
 const brass=0xb79464,warm=glow(0xffcb74)
 box(a,0x463738,0,3.84,-3.72,16,7.88,.41)
 box(a,0x594a44,0,.11,-1,16,.22,6)
 for(let x=-7;x<8;x+=2){
 box(a,brass,x,3.82,0,.22,7.63,.32)
 box(a,warm,x,3.82,.18,.042,7.6,.028)
 if(x<7)box(a,glass(),x+1,3.8,0,1.89,7.39,.06)
 if(Math.abs(x)>2)box(a,warm,x,2.72,-2,.4,3.6,.41)
 }
 for(let k=0;k<4;k++)box(a,0x776756,0,.13+k*.043,1.83-k*.53,12,.21,1)
 for(let sign of [-1,1]){
 tube(a,brass,sign*5.52,2.13,3.34,.116,4.24)
 plant(a,sign*4.06,.24,.63,1.2)
 }
 box(a,0x273c38,0,4.25,1.93,13.07,.68,4.41)
 box(a,brass,0,4.65,1.93,13.16,.11,4.53)
 label(a,'T H E    /    H A R L O W',0,4.27,4.18,11,.59)
 for(let x=-6;x<=6;x+=.5)for(let z=1;z<=4;z+=.8)oval(a,warm,x,3.87,z,.076,.067,.077)
 box(a,0x741f2b,0,.27,2.64,3.75,.033,4.72)
 return bake(a)
}
export function frontage(s,b,i,isHotel){
 const shops=[]
 for(let k=0;k<5;k++){
  if(isHotel&&k===2)continue
  let x=8*k-16+(isHotel&&k===1?4:0)
  let a=group(s,b.side*16,0,b.z+b.side*x);a.rotation.y=-b.side*Math.PI/2
  if(isHotel&&k===1)hotel(a);else store(a,(i+k)%8)
  let anchor=b.parts.findIndex(p=>p.f===0&&Math.abs(p.X)===18&&Math.abs(p.Z-a.position.z)<=2)
  shops.push({a,anchor})
 }
 let sign=group(s,b.side*14.23,11,b.z+13)
 if(isHotel){
 box(sign,0x46322d,0,0,0,2.62,13,.83)
 for(let k of [-1,1])box(sign,glow(0xffcf78),k*1.22,0,0,.05,12.76,.94)
 for(let [j,ch] of [...'HOTEL'].entries()){
 for(let q of [-1,1])label(sign,ch,0,4.56-j*2.28,q*.444,2.21,2.16,'#ffe7b0','#34272c').rotation.y=q>0?0:Math.PI
 }
 bake(sign)
 }
 return (b,d)=>{
 for(let {a,anchor} of shops)a.visible=d<112&&!b.parts[anchor]?.loose
 sign.visible=isHotel&&d<155&&!b.fall&&!b.hit
 }
}
