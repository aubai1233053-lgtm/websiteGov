import {contact} from './finishes'
import * as T from 'three'
import {masonry,stone,fire,gold,halo,pi,seeded,worldVertex,finishColor} from './stage'
import {spot} from './palace'
import type {Planter} from './botanical'
const step=T.MathUtils.smoothstep
export function oasis(noise:T.Texture,plant:Planter){
 const root=new T.Group(),m=masonry(),rock=stone(noise,0x132737)
 const sky=new T.Mesh(new T.SphereGeometry(87,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:worldVertex,uniforms:{grain:{value:noise}},fragmentShader:`
 varying vec3 wp;uniform sampler2D grain;
 void main(){
  vec3 r=normalize(wp-cameraPosition);
  vec2 p=r.xy/max(.2,-r.z);
  float h=max(.0,r.y);
  float n=texture2D(grain,p*vec2(.6,3.)).r;
  float d=length(p-vec2(-.083,.112));
  vec3 col=vec3(.003,.009,.031)+vec3(.038,.191,.233)*exp(-h*14.);
  col+=vec3(.18,.4,.5)*exp(-d*10.)+vec3(.21,.24,.29)*exp(-h*54.);
  float layers=texture2D(grain,p*vec2(.61,4.2)+n*.14).r;
  col*=.62+n*.58+.24*layers;
  col+=vec3(.09,.18,.26)*pow(max(.0,layers+.03),3.)*exp(-h*7.);
  col+=vec3(.41,.56,.66)*exp(-d*29.);
  col+=vec3(1.75,1.85,1.79)*(1.-smoothstep(.023,.0245,d))*(.63+texture2D(grain,p*7.).r);
  `+finishColor}))
 root.add(sky)
 const rand=seeded(92),stars=[]
 for(let i=0;i<1250;i++)stars.push(rand()*110-55,rand()*24+1.2,-52)
 root.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:.061,color:0xa3bfce})))
 const patterned=stone(noise,0x635739)
 patterned.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pattern;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npattern=position;')
   shader.fragmentShader='varying vec3 pattern;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float dappling=texture2D(bumpMap,pattern.xz*1.7).r;
     diffuseColor.rgb*=.36+.35*smoothstep(.22,.71,dappling);`)
 }
 const pools:T.Sprite[]=[],leaves:ReturnType<Planter>[]=[]
 for(let j=0;j<8;j++){
   const x=(j%2?1:-1)*(4.21+rand()*.76),z=2.32-j*2.01,h=3.61+rand()*1.1
   m.cylinder(patterned,x,.11,z,1.42,1.53,.36,48)
   m.cylinder(gold,x,.28,z,1.44,1.44,.028,48)
   for(let r=0;r<65;r++){
     let a=rand()*2*pi,k=rand()*1.26,f=.045+rand()*.13
     m.add(new T.DodecahedronGeometry(f,1).scale(1,.67,1.51).rotateY(a),rock,x+k*Math.sin(a),.31,z+k*Math.cos(a))
     if(r%5===0)m.add(new T.SphereGeometry(.026,6,4),fire,x+k*Math.sin(a),.428,z+k*Math.cos(a))
   }
   contact(root,x,0,z,1.51)
   leaves.push(plant(root,j,x,.29,z,h-.19,true))
   pools.push(halo(root,x,.81,z+.47,2.83,5.62,0))
 }
 // Receding, irregular banks, stands of reeds and palm silhouettes.
 const tint=[0x416178,0x244259,0x142e3e]
 for(let layer=0;layer<3;layer++){
   const color=new T.MeshBasicMaterial({color:tint[layer],side:T.DoubleSide})
   const z=-56+layer*14
   const ridge=new T.Shape()
   ridge.moveTo(-85,-1)
   for(let i=-340;i<=340;i++){
     const x=i*.25
     const y=.23+(.45+.27*Math.sin(.38*x+layer)+.32*Math.sin(.88*x+layer*7)+.14*Math.cos(2.1*x)+.16*rand())*(2.4-layer*.85)
     ridge.lineTo(x,y)
     if(rand()<.064&&layer<2){
       const h=1.28+rand()*2.19
       m.cylinder(color,x,y+h/2-.11,z,.044,.092,h,6)
       for(let k=0;k<21;k++){
         const a=2.4*k,v=rand()*1.01-.26
         const leaf=new T.PlaneGeometry(1.4,.22,6,1)
         const p=leaf.attributes.position
         for(let l=0;l<p.count;l++){
           const t=p.getX(l)/1.4+.5
           p.setXYZ(l,t*1.33,(v*2.3-t*1.57)*t+p.getY(l)*Math.sin(t*pi),0)
         }
         m.add(leaf.rotateY(a),color,x,y+h-.13,z)
       }
     }
     if(layer===2){
       for(let n=0;n<3;n++)m.add(new T.ConeGeometry(.039,rand()*.49+.16,4).rotateZ(rand()-.5),color,x+.08*n,y,z+.12)
       if(rand()<.069){
         m.add(new T.SphereGeometry(.039,6,4),fire,x,.29,z+.41)
         halo(root,x,.31,z+.49,1.33,.93,.69)
       }
     }
   }
   ridge.lineTo(85,-1)
   m.add(new T.ShapeGeometry(ridge),color,0,0,z)
 }
 const light=spot(0,2,0,17,7),shaft=halo(root,0,3,0,2,9,.7)
 root.add(m.finish(),light)
 return {root,set:(i:number,c:T.PerspectiveCamera)=>{
    const j=Math.max(0,Math.round(i)-1),v=leaves[j].position
    const k=step(i,.11,.9)*(1-step(Math.abs(i-j-1),.1,.5))
    light.position.set(v.x*.83,.95,v.z+.5);light.intensity=24*k
    shaft.position.set(v.x*.91,3.2,v.z+.44);shaft.material.opacity=.54*k
    pools.forEach((s,n)=>{s.material.opacity=.16+.58*(n===j?k:0);leaves[n].set(.63+.29*step(i,n,n+1),n===j?k:.04)})
    const z=11-i*1.32,h=1.58-.19*step(i,7,8)
    c.position.set(.16*Math.sin(pi*i*.5),h,z);c.lookAt(0,h+1.11-.57*step(i,7,8),z-10);c.fov=41
 }}
}
