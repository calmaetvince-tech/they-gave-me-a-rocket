import * as T from 'three'
import {group,mat,box,oval,tube,bake,rng,shape,maps,pbr,glow,decal} from '../cinematic/kit.js'
import {cast,parts} from '../models/library.js'
export function imported(root){
 const body=group(root),rocket=group(root)
 const finish=(color,metalness=.6)=>pbr(color,{normalMap:maps.metal.normalMap,normalScale:new T.Vector2(.19,.19),roughness:.78,metalness})
 const graphite=finish(0x303943),metal=finish(0x657077),wood=finish(0x514f43,.23),green=finish(0x666d39,.37),brass=finish(0x596052)
 const screw=pbr(0x777d84,{roughness:.7})
 const matrix=new T.Matrix4().makeRotationY(-Math.PI/2)
 matrix.multiply(new T.Matrix4().makeRotationZ(.119))
 matrix.premultiply(new T.Matrix4().makeScale(.00124,.00124,.00124))
 matrix.setPosition(0,.014,-.132)
 let tris=0
 for(const {geo,name} of parts('launcher')){
  const ammo=name.startsWith('Cylinder007')
  if(ammo){
   geo.applyMatrix4(new T.Matrix4().makeTranslation(0,119,-176.79))
   geo.applyMatrix4(new T.Matrix4().makeRotationZ(.031))
   geo.applyMatrix4(new T.Matrix4().makeRotationY(-Math.PI/2))
   geo.scale(.00144,.00144,.00144);geo.translate(0,0,-.644)
  }else geo.applyMatrix4(matrix)
  let m=ammo?green:name.startsWith('Sphere')?screw:name.startsWith('Cylinder001')?wood:name.startsWith('Cylinder005')?graphite:metal
  shape(ammo?rocket:body,geo,m,0,0,0)
  tris+=geo.index.count/3
 }
 const kit=group(body)
 for(const z of [-.276,-.059]){
  box(kit,graphite,0,-.137,z,.064,.162,.076,.014)
  for(let i=0;i<7;i++)box(kit,wood,0,-.089-.018*i,z,.066,.013,.081,.005)
 }
 for(let z of [-.525,-.394,-.227,.012,.147,.418,.631]){
  tube(kit,graphite,0,0,z,.054,.019,'z',36)
  tube(kit,metal,0,0,z+.009,.055,.003,'z',36)
 }
 for(let i=0;i<15;i++)tube(kit,wood,0,0,.181+i*.014,.056,.011,'z',32)
 box(kit,graphite,-.055,.052,-.067,.064,.11,.203,.009)
 tube(kit,graphite,-.08,.111,-.053,.046,.232,'z',42)
 for(let z of [-.153,-.04,.049,.084])tube(kit,metal,-.08,.111,z,.051,.021,'z',42)
 tube(kit,pbr(0x0b1212,{roughness:.72,metalness:.06}),-.08,.111,.096,.042,.006,'z',40)
 tube(kit,graphite,-.08,.165,-.006,.021,.045)
 box(kit,decal(' N H   /   2 7 6 ','#c5b893','#191b1d'),-.047,.015,-.296,.004,.025,.113).rotation.z=-.29
 const R=rng(1899)
 for(let i=0;i<118;i++){
  const t=R()*3.04-.64,z=R()*.94-.46,r=.001+R()*.00168
  oval(kit,screw,-.052*Math.cos(t),.052*Math.sin(t),z,r,r*1.3,r)
 }
 bake(kit)
 tube(rocket,brass,0,0,-.819,.077,.011,'z',48)
 tube(rocket,metal,0,0,-1.178,.021,.053,'z',24)
 return {body,rocket,tris}
}
