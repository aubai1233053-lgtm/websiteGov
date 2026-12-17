import {calcite} from './finishes'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const pi=Math.PI
export const flat=(color:number)=>new T.MeshBasicMaterial({color})
export const gold=new T.MeshStandardMaterial({color:0xba8042,roughness:.33,metalness:.88})
export const fire=new T.MeshBasicMaterial({color:new T.Color(5,1.85,.52)})
export function seeded(n:number){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
export function stone(texture:T.Texture,color=0x192635){
 const material=new T.MeshStandardMaterial({color,bumpMap:texture,bumpScale:.009,metalness:.2,roughness:.5})
 material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 slab;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nslab=position;')
   s.fragmentShader=calcite+'varying vec3 slab;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 uvStone=slab.xy+slab.z*vec2(.41,.91);
     float aggregate=texture2D(bumpMap,uvStone*.51).r;
     float strata=texture2D(bumpMap,uvStone*.14+aggregate*.026).r;
     float mineral=veins(bumpMap,uvStone);
     float chalk=texture2D(bumpMap,uvStone*2.31).r;
     diffuseColor.rgb*=.51+.67*aggregate+.32*strata+.17*chalk;
     diffuseColor.rgb+=vec3(.096,.101,.093)*mineral;`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughness-.09+.32*(aggregate-.44)+.1*chalk-.12*mineral,.26,.66);`)
 }
 return material
}
// Collapse fixed architectural parts into one draw per finish.
export function masonry(){
 const batches=new Map<T.Material,T.BufferGeometry[]>()
 function add(g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
   const a=g.index?g.toNonIndexed():g
   if(!batches.has(m))batches.set(m,[])
   batches.get(m)!.push(a.translate(x,y,z))
 }
 function box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=0){
   add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function cylinder(m:T.Material,x:number,y:number,z:number,top:number,bottom:number,h:number,s=20){
   add(new T.CylinderGeometry(top,bottom,h,s),m,x,y,z)
 }
 function finish(){
   const group=new T.Group()
   batches.forEach((list,m)=>group.add(new T.Mesh(mergeGeometries(list),m)))
   return group
 }
 return {add,box,cylinder,finish}
}
let glowMap:T.CanvasTexture
export function halo(parent:T.Object3D,x:number,y:number,z:number,w:number,h=w,power=.7,color=0xff9a41){
 if(!glowMap){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=128
   const c=canvas.getContext('2d')!,g=c.createRadialGradient(64,64,0,64,64,64)
   for(const [r,a] of [[0,1],[.065,.62],[.16,.27],[.35,.094],[.6,.028],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
   c.fillStyle=g;c.fillRect(0,0,128,128)
   glowMap=new T.CanvasTexture(canvas)
 }
 const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,blending:T.AdditiveBlending,opacity:power,depthWrite:false,transparent:true,toneMapped:false}))
 sprite.position.set(x,y,z);sprite.scale.set(w,h,1)
 parent.add(sprite)
 return sprite
}
export const worldVertex=`
 varying vec3 wp;
 void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`
export const finishColor=`
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
