import {avenue} from './avenue.js'
import {skyline} from './architecture/skyline.js'
import * as T from 'three'
import {group,bake,box,mat,maps,tube,glow,pbr,decal,oval,rng} from '../cinematic/kit.js'
import {towersView} from './towers.js'
export function district(s){
 const grime=avenue(s),towers=towersView(s),R=rng(411)
 s.background=new T.Color(0x102239);s.fog=new T.FogExp2(0x112339,.009)
 s.environment=maps.sky;s.environmentIntensity=.58
 s.add(new T.HemisphereLight(0xb9d7ff,0x8791bd,1.08))
 let moon=new T.DirectionalLight(0xa6c9ff,1.43);moon.position.set(-18,40,9);s.add(moon)
 let mirror=new T.WebGLRenderTarget(440,248),cam=new T.PerspectiveCamera()
 let wet=mat(0x657a90,{map:maps.road.map,normalMap:maps.road.normalMap,specularMap:maps.road.roughnessMap,shininess:43,specular:0x788084})
 for(let m of Object.values(maps.road))m.repeat.set(32,32)
 let matrix=new T.Matrix4()
 wet.onBeforeCompile=shader=>{
 shader.uniforms.mirror={value:mirror.texture};shader.uniforms.refl={value:matrix}
 shader.vertexShader='uniform mat4 refl;varying vec4 proj;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nproj=refl*modelMatrix*vec4(position,1.);')
 shader.fragmentShader='uniform sampler2D mirror;varying vec4 proj;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 co=proj.xy/proj.w*.5+.5;
 float pool=smoothstep(.39,.74,texture2D(specularMap,vMapUv*.54).r);
 vec2 grain=texture2D(normalMap,vMapUv).xy-.5;
 float grit=fract(sin(dot(floor(vMapUv*1300.),vec2(16.34,67.17)))*138.47);
 vec2 delta=(grain+vec2(.03,.13)*(grit-.5))*vec2(.155,.49)*(1.-pool*.97);
 vec3 image=texture2D(mirror,co+delta).rgb;
 float fres=pow(1.-clamp(normalize(vViewPosition).z*.0+abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
 outgoingLight=outgoingLight*.48+image*(.062+pool*.53+fres*.27)*(.46+grit*.76);
 #include <opaque_fragment>`)
 }
 let road=new T.Mesh(new T.PlaneGeometry(480,480),wet)
 road.rotation.x=-Math.PI/2;s.add(road)
 let props=group(s),marks=group(s)
 let stripe=mat(0x9b9d92),amber=mat(0xc69640),bulb=glow(0xffdfae)
 let walk=mat(0x929caf,{map:maps.slabs.map,normalMap:maps.slabs.normalMap,specularMap:maps.slabs.roughnessMap})
 for(let m of Object.values(maps.slabs))m.repeat.set(1,38)
 for(let sign of [-1,1]){
 for(let j of [-1,1]){
 box(props,walk,sign*13.5,.04,j*107,5,.24,186)
 for(let k=0;k<93;k++)box(props,0x707785,sign*11,.09,j*(15+2*k),.28,.22,1.96)
 }
 for(let z=-195;z<200;z+=10)if(Math.abs(z)>13){
 box(marks,amber,sign*.18,.002,z,.104,.003,9.98)
 box(marks,stripe,sign*5.7,.002,z,.14,.003,3.8)
 if((z+195)%30===0){
 tube(props,0x263344,sign*11.4,4,z,.096,8)
 box(props,0x414853,sign*10,8,z,3,.12,.19)
 box(props,bulb,sign*9,7.89,z,1.2,.12,.45)
 box(props,0x273b3c,sign*12,.74,z+3,1.2,1.2,1.5)
 box(props,0x111618,sign*12,1.4,z+3,1.3,.14,1.6)
 }
 }
 for(let i=-10;i<=10;i+=2)box(marks,stripe,i,.005,sign*10,.83,.003,2.7)
 for(let z of [-14,14]){
 tube(props,0x323d42,sign*11.5,3.6,z,.11,7.2)
 box(props,0x2d3f48,sign*8,6.8,z,7,.14,.15)
 box(props,0x111619,sign*5,6,z,.63,1.75,.48)
 for(let k=-1;k<=1;k++)tube(props,k===sign?glow(k>0?0xff2806:0x28ff99):0x322424,sign*5,6+k*.5,z,.215,.52,'z')
 box(props,decal(sign>0?'  ELM   AVE':'  DOCK   ST','#11413e','#f2ffe8'),sign*9,6.25,z,3.42,.72,.15)
 }
 }
 skyline(props)
 bake(props);bake(marks)
 return {update:towers,reflect(r,c,cinematic){
 if(cinematic)mirror.setSize(880,496)
 cam.copy(c,false);cam.position.y=-c.position.y
 let v=c.getWorldDirection(new T.Vector3());v.y*=-1
 cam.lookAt(cam.position.clone().add(v));cam.updateMatrixWorld()
 matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 road.visible=grime.visible=marks.visible=false
 r.setRenderTarget(mirror);r.render(s,cam);r.setRenderTarget(null)
 road.visible=grime.visible=marks.visible=true
 }}
}
