import {reflectionScale} from './device'
import {calcite} from './finishes'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

export function pavement(noise:T.Texture){
 const shader={
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},stone:{value:null},palace:{value:0},closing:{value:0},reveal:{value:0}},
 vertexShader:`
 uniform mat4 textureMatrix;
 varying vec4 ref;
 varying vec3 wp;
 void main(){
   wp=(modelMatrix*vec4(position,1.)).xyz;
   ref=textureMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }`,
 fragmentShader:calcite+`
 varying vec4 ref;
 varying vec3 wp;
 uniform sampler2D tDiffuse,stone;
 uniform float palace,closing,reveal;
 float channel(float dist,float w){
   float edge=max(.0005,fwidth(dist)*.52);
   return min(1.,w/edge)*(1.-smoothstep(w-edge,w+edge,abs(dist)));
 }
 void main(){
   vec2 st=wp.xz;
   float n=texture2D(stone,st*.15).r-.5;
   float a=texture2D(stone,st*.53).r-.5;
   float r=texture2D(stone,st*vec2(.23,1.3)).r-.5;
   vec2 uv=ref.xy/ref.w;
   float fresnel=1.-abs(normalize(cameraPosition-wp).y);
   vec2 scatter=vec2(a*.008,(n+r)*.055);
   vec3 mirror=textureLod(tDiffuse,uv+scatter,1.3+abs(n)*3.5).rgb;
   vec3 col=vec3(.009,.018,.034)*(1.+n*.95+a*.2)+mirror*(.18+.55*pow(fresnel,3.))*(1.+r*.8);
   col+=vec3(.046,.056,.069)*veins(stone,st)*(.58+.42*fresnel);
   float z=wp.z-12.*(1.-palace);
   float x=wp.x;
   vec2 joints=abs(fract(st/vec2(3.6,2.4)+.5)-.5);
   col*=1.-.48*(channel(joints.x,.0012)+channel(joints.y,.0016));
   float d=length(vec2(x,z));
   col*=.36+.64*smoothstep(1.1,2.3,d);
   for(int i=0;i<2;i++){
     float signX=i==0?-1.:1.;
     float side=signX*x;
     float path=1.35+.13*z+.64*sin(z*.84+signX*.75)+.27*sin(z*1.34+signX*.44);
     path+=.27*.5*(z-4.+sqrt((z-4.)*(z-4.)+.38))-.35*closing;
     float dist=(side-path);
     float streak=exp(-pow(abs(dist)*2.,1.4));
     float sun=pow(.5+.5*sin(z*1.65+signX),6.);
     vec3 brass=vec3(1.,.51,.14)*(.61+sun*2.1+a*1.5);
     float join=smoothstep(-4.3,-.2,z);
     col+=join*brass*(channel(dist,.026)+.65*channel(dist-.068,.006)+.24*exp(-abs(dist)*14.)+.052*streak);
     float echo=dist-.131-.048*sin(3.*z+signX);
     col+=join*brass*(.37*channel(echo,.007)+.18*channel(dist+.08,.005))*(.43+closing);
     col+=join*vec3(1.37,.56,.116)*reveal*(.36*exp(-abs(dist)*4.)+channel(dist,.044));
     float pools=exp(-pow(abs(side-3.95)*.95,2.)-pow(abs(z-1.)*.4,2.));
     col+=vec3(.17,.078,.027)*pools*(.94+n*2.);
   }
   col+=vec3(.84,.42,.11)*channel(x,.021)*closing*smoothstep(0.,2.,z);
   if(reveal>.01){
     vec2 q=vec2(x,z+3.);
     float r=length(q);
     float theta=atan(q.x,q.y);
     float arc=theta+.11*r+.067*sin(theta*5.);
     float taper=.56+.44*cos(7.*arc);
     float longleaf=smoothstep(.27,.69,pow(abs(cos(7.*arc)),4.)+.07)*(.65+.35*sin(52.*r+72.*abs(sin(7.*arc))))*taper;
     float leaf=longleaf*(1.-smoothstep(.3,3.4,r))*smoothstep(.1,.46,r);
     float stem=(1.-smoothstep(.02,.19,abs(x)))*smoothstep(-.6,.0,q.y)*(1.-smoothstep(2.,3.,q.y));
     float rings=channel(r-2.95,.018)+channel(r-3.07,.01);
     float radial=.5+.5*cos(42.*theta);
     col+=vec3(.56,.275,.082)*reveal*(.33*exp(-.17*r*r)+rings*radial);
     col*=1.-.86*reveal*clamp(stem+leaf,0.,1.);
   }
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`}
 const floor=new Reflector(new T.PlaneGeometry(100,100),{textureWidth:1536*reflectionScale,textureHeight:768*reflectionScale,multisample:0,shader})
 floor.rotation.x=-Math.PI/2
 const target=floor.getRenderTarget()
 target.texture.generateMipmaps=true
 target.texture.minFilter=T.LinearMipmapLinearFilter
 const uniforms=(floor.material as T.ShaderMaterial).uniforms
 uniforms.stone.value=noise
 return {floor,uniforms}
}
