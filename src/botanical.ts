import * as T from 'three'
import {seeded,finishColor} from './stage'

// Local geometry from tools/grove.py. Share buffers across both gardens.
export async function grove(noise:T.Texture){
 const file=await fetch('/trees.bin')
 if(!file.ok)throw Error('Missing palm studies')
 const bytes=await file.arrayBuffer(),d=new DataView(bytes)
 let o=0
 function read(){
   const n=d.getUint32(o,true),count=d.getUint32(o+4,true);o+=8
   const positions=new Float32Array(n*3),normals=new Int8Array(n*3),colors=new Uint8Array(n*3)
   for(let i=0;i<n;i++,o+=12)for(let k=0;k<3;k++){
     positions[3*i+k]=d.getInt16(o+k*2,true)/5500
     normals[3*i+k]=d.getInt8(o+6+k)
     colors[3*i+k]=d.getUint8(o+9+k)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(positions,3))
   g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
   g.setAttribute('color',new T.BufferAttribute(colors,3,true))
   g.setIndex(new T.BufferAttribute(new Uint32Array(bytes,o,count),1));o+=4*count
   return g
 }
 // A second, finer layer of bent leaves breaks up the uniform planter silhouette.
 function sedges(seed:number){
   const rnd=seeded(seed),verts:number[]=[],rgb:number[]=[],indices:number[]=[]
   for(let clump=0;clump<21;clump++){
     const a=clump*2.4,r=.28+.46*rnd(),h=.14+.34*rnd()
     for(let j=0;j<14;j++){
       const b=j*2.4+a,w=.009+rnd()*.018,len=h*(.58+.58*rnd()),bend=rnd()*.67
       const x=r*Math.cos(a)+.08*rnd(),z=r*Math.sin(a)+.08*rnd()
       const gold=rnd()<.13
       for(let k=0;k<=5;k++){
         const t=k/5,s=verts.length/3,d=len*t*(.125+bend*t)
         for(let edge=-1;edge<=1;edge++){
           const u=edge*w*(1-t*t)
           verts.push(x+Math.cos(b)*d-u*Math.sin(b),len*(t-.67*bend*t*t*t)-Math.abs(u)*.46,z+Math.sin(b)*d+u*Math.cos(b))
           const l=(.24+.86*t)*(edge===0?1.14:.92)
           rgb.push(l*(gold?.34:.087),l*(gold?.22:.256),l*.095)
           const i=s+edge+1
           if(k&&edge<1)indices.push(i-3,i,i+1,i-3,i+1,i-2)
         }
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setIndex(indices);g.computeVertexNormals()
   return g
 }
 const grasses=[sedges(46),sedges(591)]
 const [a,b,c,e,flowers]=Array.from({length:5},read)
 function finish(part:number,night:boolean){
   return new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    uniforms:{surface:{value:noise},part:{value:part},moon:{value:+night},accent:{value:0}},
    vertexShader:`
     varying vec3 localP,wp,n,tone;
     void main(){
       localP=position;
       tone=color;
       wp=(modelMatrix*vec4(position,1.)).xyz;
       n=normalize(mat3(modelMatrix)*normal);
       gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
     }`,
    fragmentShader:`
     varying vec3 localP,wp,n,tone;
     uniform float part,moon,accent;
     uniform sampler2D surface;
     void main(){
       vec3 v=normalize(cameraPosition-wp);
       vec3 nn=normalize(n);
       vec3 sky=normalize(vec3(-.55,.8,-.7));
       float rim=pow(1.-abs(dot(nn,v)),3.);
       vec3 key=normalize(vec3(-sign(wp.x)*.72,-1.,.48));
       float fine=texture2D(surface,localP.xz*1.47+localP.y*vec2(.35,1.87)).r;
       vec3 col;
       if(part<.5){
          float exposed=.37+.63*smoothstep(-.95,1.45,localP.y);
          float glint=pow(abs(dot(normalize(v+sky),nn)),18.);
          float sun=.054+.34*abs(dot(nn,sky))*exposed;
          float lift=(.10+.65*accent+.21*(1.-moon))*(1.-smoothstep(-1.5,.85,localP.y));
          col=tone*(vec3(.47,.93,1.18)*sun+vec3(1.45,.91,.27)*lift*abs(dot(nn,key)));
          col+=vec3(.26,.57,.68)*glint*.163*exposed+vec3(.015,.041,.056)*rim*exposed;
          // Transmitted sky light is strongest near the thin leaflet tips.
          float tips=smoothstep(.32,2.43,length(localP.xz));
          float occlusion=mix(.48,1.,tips)*(.72+.28*exposed);
          float through=pow(max(.0,dot(-v,sky)),3.)+.27*abs(dot(nn,sky));
          vec3 wax=vec3(.46,.75,.73)*pow(abs(dot(normalize(v+sky),nn)),33.);
          col+=tone*(vec3(.33,.67,.62)*(.32+exposed*.37)+vec3(.94,1.04,.46)*through);
          col+=vec3(.058,.099,.088)*tips*rim*exposed+wax*.17;
          col+=tone*vec3(.68,.46,.15)*exp(-abs(localP.y+.68)*2.)*(.32+accent);
          col*=occlusion*(.46+.63*fine)*mix(.82,1.,exposed);
       }else{
          float h=part>1.5?.34:localP.y;
          float light=pow(max(.0,dot(nn*sign(dot(nn,v)),normalize(vec3(key.x,-.36,key.z)))),1.45);
          float power=part>1.5?.49:exp(-abs(h-.72)*.83);
          float g=texture2D(surface,localP.xy*vec2(6.,2.)+localP.z).r;
          col=tone*(vec3(.053,.105,.17)+vec3(1.23,.66,.25)*(light+.07)*power*(1.1+accent*3.9));
          col+=tone*rim*vec3(.13,.32,.46);
          col*=.47+.77*fine+.4*g;
          if(part>1.5){
             col+=tone*vec3(.19,.38,.29)*(.58+rim);
             col*=.39+.61*smoothstep(.0,.23,localP.y);
          }else{
             col*=.49+.51*smoothstep(.08,.54,h);
             col+=tone*vec3(.23,.33,.41)*smoothstep(.65,3.9,h);
          }
       }
       col=mix(col,vec3(.029,.047,.069),smoothstep(10.,46.,distance(cameraPosition,wp))*.72);
       `+finishColor
   })
 }
 return (root:T.Group,index:number,x:number,y:number,z:number,h:number,night=false)=>{
   const rotation=index*2.4
   const trunk=new T.Mesh(index%2?e:b,finish(1,night))
   trunk.position.set(x,y,z);trunk.scale.set(1,h/5,1);trunk.rotation.y=rotation
   const crown=new T.Mesh(index%2?c:a,finish(0,night))
   crown.position.set(.076,h,-.12).applyAxisAngle(new T.Vector3(0,1,0),rotation).add(trunk.position)
   crown.rotation.set(.11*Math.sin(index*2),rotation,.085*Math.sin(index))
   const bed=new T.Mesh(flowers,finish(2,night))
   bed.position.copy(trunk.position);bed.rotation.y=rotation
   bed.scale.setScalar(night?1.44:.94)
   const fringe=new T.Mesh(grasses[index%2],bed.material)
   fringe.position.copy(trunk.position);fringe.rotation.y=rotation+.37
   fringe.scale.setScalar(night?1.46:1.02)
   root.add(crown,trunk,bed,fringe)
   function set(scale:number,power:number){
     crown.scale.setScalar(scale*(.94+.08*Math.sin(index*3.48)))
     trunk.material.uniforms.accent.value=crown.material.uniforms.accent.value=bed.material.uniforms.accent.value=power
   }
   set(.93,.16)
   return {position:crown.position,set}
 }
}
export type Planter=Awaited<ReturnType<typeof grove>>
