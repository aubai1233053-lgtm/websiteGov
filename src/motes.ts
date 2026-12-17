import * as T from 'three'
import {seeded} from './stage'

// A lit column of air, animated by cue position. Pausing or reversing the show
// also stops or retraces the motes. No wall clock or independent render timer.
export function shaft(parent:T.Group,x:number,z:number,lean:number,seed:number,cool=false){
 const root=new T.Group(),rng=seeded(seed)
 root.position.set(x,0,z)
 const uniforms={phase:{value:0},slope:{value:lean},tint:{value:cool?new T.Vector3(.53,.79,1):new T.Vector3(1,.77,.46)}}
 const common={transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms}
 const veil=new T.Mesh(new T.PlaneGeometry(3.7,7).translate(0,3.5,0),new T.ShaderMaterial({...common,
   vertexShader:`varying vec2 st;uniform float slope;
    void main(){st=uv;vec3 p=position;p.x+=slope*(p.y-3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 st;uniform vec3 tint;
    void main(){
      float q=(st.x-.5)*mix(5.,10.,st.y);
      float feather=exp(-q*q)*(1.-smoothstep(.68,1.,st.y))*smoothstep(.0,.47,st.y);
      gl_FragColor=vec4(tint,.058*feather*(.87+.13*cos(10.*q)));
    }`}))
 const p=[]
 for(let j=0;j<245;j++)p.push((rng()-.5)*1.9,rng()*6.6+.13,rng()*1.6-.8)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)),new T.ShaderMaterial({...common,
   vertexShader:`uniform float phase,slope;varying float power;
    void main(){
      float id=position.z*126.;
      vec3 p=position;
      p.x+=.117*sin(id+phase*1.66);
      p.y+=.119*sin(id*2.+phase);
      power=exp(-3.5*p.x*p.x)*(.21+.79*pow(.5+.5*sin(id*7.+phase*1.6),4.));
      p.x+=slope*(p.y-3.);
      vec4 v=modelViewMatrix*vec4(p,1.);
      power*=smoothstep(1.,4.,-v.z)*(1.-smoothstep(12.,23.,-v.z));
      gl_PointSize=clamp((15.+12.*power)/max(1.,-v.z),1.,4.5);
      gl_Position=projectionMatrix*v;
    }`,
   fragmentShader:`uniform vec3 tint;varying float power;
    void main(){gl_FragColor=vec4(tint,power*.72*(1.-smoothstep(.04,.5,length(gl_PointCoord-.5))));}`}))
 root.add(veil,dust);parent.add(root)
 return {root,phase:uniforms.phase}
}
