import * as T from 'three'

// Stone cut across folded strata. Keep narrow mineral seams filtered at grazing angles.
export const calcite=`
float veins(sampler2D grain,vec2 q){
  vec2 cut=mat2(.87,-.49,.49,.87)*q;
  float fold=texture2D(grain,cut*.078).r-.5;
  float grit=texture2D(grain,cut*.47).r-.5;
  float layer=cut.y*.54+fold*1.65+grit*.22+.14*sin(cut.x*1.65+fold);
  float d=abs(fract(layer)-.5);
  float aa=max(.002,fwidth(layer));
  float seam=(1.-smoothstep(.003,.012+aa,d))*.013/(.013+aa);
  float halo=exp(-d*23.);
  return (.86*seam+.34*halo)*smoothstep(-.18,.14,grit+fold);
}`

export function brush(m:T.MeshStandardMaterial,grain:T.Texture){
 m.onBeforeCompile=s=>{
   s.uniforms.finishGrain={value:grain}
   s.vertexShader='varying vec3 alloyP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nalloyP=position;')
   s.fragmentShader='uniform sampler2D finishGrain;varying vec3 alloyP;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 cut=alloyP.xy+alloyP.z*vec2(.61,.48);
    float tarnish=texture2D(finishGrain,cut*.63).r-.5;
    float brush=texture2D(finishGrain,cut*vec2(.16,5.3)).r-.5;
    diffuseColor.rgb*=vec3(1.,.992,.973)+.41*brush+.34*tarnish;`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.27*brush+.16*tarnish,.205,.59);`)
 }
 return m
}

// Soft, occlusion-only footprints follow their parent in the scene and its reflection.
const patch=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
const shade=new T.ShaderMaterial({
 transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;void main(){
   float d=length(p);
   float shadow=.56*(1.-smoothstep(.49,.63,d))+.38*(1.-smoothstep(.42,1.,d));
   gl_FragColor=vec4(.004,.008,.016,shadow);
 }`
})
export function contact(parent:T.Object3D,x:number,y:number,z:number,r:number,depth=r){
 const mesh=new T.Mesh(patch,shade)
 mesh.position.set(x,y+.003,z)
 mesh.scale.set(r*1.86,1,depth*1.86)
 mesh.renderOrder=-3
 parent.add(mesh)
}
