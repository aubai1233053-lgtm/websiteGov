import {handheld} from './device'
import * as T from 'three'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'

// Both the grains and the bronze use the same position-dependent arrival front.
// It sweeps up the shaft and curls around the two sides of the crown.
const front = `
float castTime(vec3 p) {
  return .585 + .071*p.y + .009*sin(9.*p.x+5.*p.y)
     + .008*sin(13.*p.z-7.*p.y) + .004*sin(38.*p.x+17.*p.y+9.*p.z);
}
`

function cast(material:T.Material,phase:T.IUniform<number>){
  material.onBeforeCompile=shader=>{
    shader.uniforms.phase=phase
    shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n site=(modelMatrix*vec4(transformed,1.)).xyz;'
    )
    shader.fragmentShader='varying vec3 site; uniform float phase;\n'+front+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float age=phase-castTime(site);
      float grain=fract(sin(dot(floor(site*136.),vec3(12.9898,78.233,42.17)))*43758.5453);
      if(age<.023*(grain-.5)) discard;
      `
    ).replace('#include <opaque_fragment>',`
      outgoingLight+=vec3(2.35,.89,.19)*(1.-smoothstep(-.01,.044,age))*(.32+.68*grain);
      #include <opaque_fragment>
    `)
  }
}

const vertexShader=`
uniform float phase, pixels, returning;
attribute vec4 seed;
varying vec3 hue;
varying float energy;
${front}
void main(){
  float side=seed.z<.5?-1.:1.;
  float a=fract(seed.z*2.);
  float b=seed.w;
  float pi=3.14159265;
  float turn=6.2831853*b;
  float tip=smoothstep(3.60,4.09,position.y);
  float solid=castTime(position);
  float arrival=mix(.29+.245*seed.x,.12+.17*seed.x,tip);
  // The first grains map out the relief. Two longer streams feed the casting edge.
  bool stream=seed.y>.43 || returning>.5;
  if(stream)arrival=mix(returning>.5?.255:.415,solid-.013,seed.x);
  float travel=clamp((arrival-phase)/(stream?.32:.29),0.,1.);
  float u=travel*travel*(2.-travel);
  float radiant=smoothstep(0.,.09,travel)*(1.-smoothstep(.77,1.,travel));
  vec3 p=position;
  if(stream){
    float lane=floor(a*3.);
    float radius=(.018+.37*pow(fract(a*3.),4.))*sqrt(u);
    float twist=turn+u*5.+side*phase*3.;
    float wave=sin(u*6.+phase*3.8-2.2+(lane-1.)*.16+side*.48);
    vec3 path=vec3(
        side*(6.1*u+.42*sin(5.*u)),
        2.26+1.03*wave+.12*lane+.28*side,
        -.15+.93*cos(u*5.5+lane*.67+phase*4.));
    path.x+=side*sin(6.*u+lane*.26)*.32;
    path.z+=side*.9*sin(4.8*u+phase*2.+.33*lane);
    if(returning>.5){
       float bend=u*4.6+phase*3.+lane*.09;
       path=vec3(side*(.96+u*4.75+.66*sin(bend)),.35+2.58*(1.-u)*(1.-u),5.9*u-1.1+.84*side*cos(bend));
    }
    path.y+=radius*sin(twist);
    path.z+=radius*cos(twist);
    p=mix(p,path,smoothstep(.0,.235,u));
    p.x+=side*u*1.55;
    p.y+=sin(turn+u*4.)*.056*sin(pi*travel);
  }else{
    float curl=turn+side*travel*3.7;
    float radius=(.34+2.45*a*a)*u;
    p+=vec3(cos(curl)*radius, u*(b-.46)*2.,sin(curl)*radius);
    p.x+=side*1.85*u;
    p.y+=.43*sin(4.*u+turn)*sin(pi*travel);
  }
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vec3 n=normalMatrix*normal;
  float key=max(0.,dot(n,normalize(vec3(-.64,.74,.48))));
  float facing=smoothstep(-.35,.24,n.z);
  float light=mix((.28+.79*key)*(.08+.92*facing),stream?1.05:.56,radiant);
  float sparkle=fract(73.73*seed.x+17.17*a);
  float fire=pow(sparkle,12.);
  float twinkle=.65+.35*sin(phase*17.+turn*2.);
  float fadeIn=(1.-smoothstep(.79,1.,travel))*smoothstep(.17,.29,p.y);
  float fadeOut=1.-smoothstep(-.032,.012,phase-solid);
  energy=.61*fadeIn*fadeOut*(.31+.69*sparkle+fire*twinkle)*light;
  hue=mix(vec3(1.,.36,.043),vec3(1.,.81,.41),.09+fire*.68+key*.31);
  energy*=mix(1.-.74*abs(normal.y),1.,max(radiant,smoothstep(.9,1.2,position.y)));
  float magnify=clamp(8.6/max(.1,-eye.z),.66,3.2);
  gl_PointSize=max(1.6,(pixels/1080.)*(2.7+2.8*sparkle+fire*6.5)*pow(magnify,.7));
  gl_Position=projectionMatrix*eye;
  if(energy<.002)gl_Position=vec4(2.,2.,2.,1.);
}`
const fragmentShader=`
varying vec3 hue;
varying float energy;
void main(){
  vec2 uv=gl_PointCoord*2.-1.;
  float r=dot(uv,uv);
  float light=exp(-13.*r)+.145*exp(-4.5*r);
  float glint=exp(-abs(uv.x*uv.y)*102.)*exp(-3.*r);
  gl_FragColor=vec4(hue,energy*(light+.32*glint*smoothstep(.66,1.02,energy)));
}`

export function formation(model:T.Group,badge:T.Mesh){
  const phase={value:1},returning={value:0},pixels={value:1080}
  let state=2026
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const parts:{mesh:T.Mesh,area:number,sampler:MeshSurfaceSampler}[]=[]
  const materials=new Set<T.Material>()
  let total=0
  function register(mesh:T.Object3D){
    if(!(mesh instanceof T.Mesh))return
    const sampler=new MeshSurfaceSampler(mesh)
    // The Three r180 declaration omits this method.
    ;(sampler as MeshSurfaceSampler & {setRandomGenerator:(r:()=>number)=>void}).setRandomGenerator(random)
    // The overlapping plinth terraces have hidden horizontal faces.
    const weight=mesh.name.startsWith('terrace') ? .36 : 1
    const area=sampler.build().distribution!.at(-1)!*weight
    parts.push({mesh,area,sampler})
    materials.add(mesh.material)
    total+=area
  }
  model.updateMatrixWorld(true)
  badge.updateMatrixWorld(true)
  model.traverse(register)
  register(badge)
  for(const m of materials)cast(m,phase)

  const count=handheld?68000:180000
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3)
  const seeds=new Float32Array(count*4)
  const p=new T.Vector3(),n=new T.Vector3()
  let i=0,areaSum=0
  for(const part of parts){
    areaSum+=part.area
    const end=Math.round(areaSum/total*count)
    for(;i<end;i++){
      part.sampler.sample(p,n)
      p.applyMatrix4(part.mesh.matrixWorld).toArray(positions,i*3)
      n.transformDirection(part.mesh.matrixWorld).toArray(normals,i*3)
      for(let k=0;k<4;k++)seeds[4*i+k]=random()
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3))
  geometry.setAttribute('seed',new T.BufferAttribute(seeds,4))
  const points=new T.Points(geometry,new T.ShaderMaterial({
    uniforms:{phase,pixels,returning},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
  }))
  points.name='Bronze grains'
  points.frustumCulled=false
  points.renderOrder=3
  const viewport=new T.Vector4()
  points.onBeforeRender=renderer=>{pixels.value=renderer.getCurrentViewport(viewport).w}
  return {points,phase,returning}
}
