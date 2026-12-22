import * as T from 'three'
// World-anchored refractive distortion. A w of zero has no cost beyond
// the mask test. Y is shifted toward the top of the hot plume.
export const hotGlass=`
vec2 bend(vec2 uv,vec4 src,float clock){
 if(src.w<.001)return uv;
 vec2 p=(uv-src.xy)*vec2(1.77778,1.)/max(.026,src.z);
 float f=smoothstep(.04,1.,1.-dot(p,p));
 if(f>0.){
  float t=clock*3.1;
  vec2 flow=vec2( sin(37.*p.y-6.*t+sin(11.*p.x+t)*2.)+.54*sin(13.*p.x+19.*p.y-t),
   cos(28.*p.x+5.*p.y+t)+.39*sin(43.*p.y-8.*t));
  uv+=src.w*flow*f*vec2(.0016,.0023);
 }
 return uv;
}
`
export function projectHeat(g,c){
 const b=g.blast,source=c.userData.fire
 const age=b?Math.max(0,(g.t-b.t)/60):100
 const hot=b&&age<1.46
 if(!hot&&!source)return new T.Vector4()
 const q=hot?b:source
 const p=new T.Vector3(q.x,q.y+(hot?2.36:2.21*q.r),q.z)
 let dist=c.position.distanceTo(p)
 p.project(c)
 if(p.z>1||p.z< -1)return new T.Vector4()
 return new T.Vector4(.5*p.x+.5,.5*p.y+.5,Math.min(.6,(hot?6.28:2.39*q.r)/dist),
  hot?2.32*Math.exp(-age*1.67):.93)
}
